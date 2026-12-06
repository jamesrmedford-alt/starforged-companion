/**
 * REC01.2 · RESUMED-OPEN-MARKED-BEFORE-WRITE — fifteenth bug audit probe
 *
 * Scenario: a world upgraded mid-session (currentSessionId === sessionStartedId,
 * no record on the session's page yet). The first record batch's page.update is
 * refused once (a network blip); the batch is dropped with a warning. A second
 * event is then recorded and written successfully.
 *
 * Correct: the record's first successful write still opens the session with the
 *   resumed `session.begun` (the "table as it stood" snapshot), since the first
 *   batch, with its opening, never landed.
 * Today:   resumedSessionEvents adds the session to _recordOpen before the write;
 *   the failed batch took the opening with it and every later batch skips it, so
 *   the stored record has no `session.begun` for the whole session.
 *
 * Real path: recordEvent -> queueEvents -> flush -> resumedSessionEvents ->
 *   appendRecordEvents (record.js:200-249, store.js:79).
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

const stale = vi.hoisted(() => ({ value: false }));
vi.mock('../../../src/multiplayer/connectionWatch.js', async (importOriginal) => ({
  ...(await importOriginal()),
  pageIsStale: () => stale.value,
}));
import { recordEvent, recordSettled, _resetRecordForTests } from '../../../src/record/record.js';
import { _resetRecordStoreForTests } from '../../../src/record/store.js';
import { JOURNAL_NAMES } from '../../../src/world/worldJournal.js';
import { installJournalMock } from '../../helpers/fullStateFixture.js';

const MODULE_ID = 'starforged-companion';
const KEY = `${MODULE_ID}.campaignState`;
const SESSION = 'sess-7';

let journals;
const logPages = () => journals.journals.get(JOURNAL_NAMES.sessionLog)?.pages.contents ?? [];
const pageOf = () => logPages().find(p => p.flags?.[MODULE_ID]?.sessionLogPage?.sessionId === SESSION) ?? null;
const eventsOn = (page) => Object.values(page?.flags?.[MODULE_ID]?.sessionRecord?.events ?? {});

beforeEach(async () => {
  journals = installJournalMock();
  _resetRecordForTests();
  _resetRecordStoreForTests();
  stale.value = false;
  game.settings._store.clear();
  game.user = { isGM: true, id: 'test-user-gm' };
  game.users._set([{ id: 'test-user-gm', isGM: true, active: true }]);
  game.socket._reset();
  game.settings._store.set(KEY, {
    currentSessionId: SESSION, sessionNumber: 7, currentSceneId: 'sc-1',
    sessionStartedId: SESSION, sessionActive: true, xCardedNarrationIds: [],
  });
  const { getOrCreateSessionLogPage } = await import('../../../src/world/worldJournal.js');
  await getOrCreateSessionLogPage({ currentSessionId: SESSION, sessionNumber: 7 });
});
afterEach(() => { journals.restore(); });

function failNextUpdate() {
  const page = pageOf();
  const update = page.update;
  let failed = false;
  page.update = async (...a) => {
    if (!failed) { failed = true; throw new Error('refused'); }
    return update(...a);
  };
}

describe('REC01.2 — a refused first write does not lose the resumed session.begun', () => {
  it('control: with no failed write the resumed session.begun opens the record', async () => {
    recordEvent('line', { d: { via: 'typed' }, text: 'first' });
    await recordSettled();
    expect(eventsOn(pageOf()).map(e => e.k).sort()).toEqual(['line', 'session.begun']);
  });

  it('the first write refused, the next lands: the stored record still has the resumed session.begun', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    failNextUpdate();
    recordEvent('line', { d: { via: 'typed' }, text: 'lost with the refused write' });
    await recordSettled();
    recordEvent('line', { d: { via: 'typed' }, text: 'lands' });
    await recordSettled();
    warn.mockRestore();
    const events = eventsOn(pageOf());
    expect(events.map(e => e.text).filter(Boolean)).toEqual(['lands']);   // setup: the first batch was dropped
    // Fails today: no session.begun was ever stored.
    expect(events.some(e => e.k === 'session.begun' && e.d?.resumed === true)).toBe(true);
  });
});
