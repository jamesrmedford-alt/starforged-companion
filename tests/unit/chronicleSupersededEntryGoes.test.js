/**
 * STARFORGED COMPANION
 * tests/unit/chronicleSupersededEntryGoes.test.js
 *
 * Known-issues CHRONICLE-SUPERSEDED-ENTRY-STAYS (and CHRONICLE-SOURCE-HASH-
 * UNREAD, folded into it): a narration that Burn Momentum or Improve Result
 * superseded after its scribe ran (~2 s after it posts — a burn later than
 * that is the normal case) kept its Chronicle entry beside the
 * re-narration's, which may tell the other outcome. The entry's `sourceHash`
 * — a hash of what the scribe was given, design 8.4's "cached view" — had no
 * reader. Nor was it kept: the canonical GM's add (`addableEntry`,
 * `buildEntry`) stored the entry's narration id alone, so the entry never had
 * its `eventId` or its `sourceHash`.
 *
 * Now the entry keeps both, and they are read (record/chronicleView.js):
 *   - a supersede on the record (`narration.removed`, by "superseded") takes
 *     back the superseded narrations' automatic entries whose beat no longer
 *     reads as they were written from — save one the table pinned or edited,
 *     as a strike leaves one — on the canonical GM;
 *   - an entry whose narration no longer tells its beat is not written, at
 *     the add's turn on the actor's chain: the scribe's call may be out when
 *     the supersede lands.
 * Through the canonical GM's real add (`requestChronicleEdit` →
 * `applyChronicleEditFromRelay`), the record's real writer and the scribe's
 * real listener.
 */

/* global makeTestActor */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

const scribe = vi.hoisted(() => ({ requests: [], hold: null, text: 'Vance limps since the crash.' }));
vi.mock('../../src/api-proxy.js', () => ({
  apiPost: vi.fn(async (_url, _headers, body) => {
    scribe.requests.push({ message: body.messages[0].content });
    if (scribe.hold) await scribe.hold;
    return { content: [{ type: 'text', text: JSON.stringify({ type: 'moment', salience: 'notable', text: scribe.text }) }] };
  }),
}));

import { getChronicleEntries, setChronicleEntryPinned, updateChronicleEntry, addChronicleEntry } from '../../src/character/chronicle.js';
import { writeChronicleEntry } from '../../src/character/chronicleWriter.js';
import { scribeArgsFor, registerChronicleScribe } from '../../src/record/chronicleView.js';
import { readRecord } from '../../src/record/read.js';
import { recordEvent, recordNarrationsRemoved, recordSettled, _resetRecordForTests } from '../../src/record/record.js';
import { _resetSummaryViewForTests } from '../../src/record/summaryView.js';
import { seedSessionRecord, recordedEvent, playedBeats } from '../helpers/sessionRecordSeed.js';

const MODULE_ID = 'starforged-companion';
const SESSION = 'sess-1';
let journals, saved;

/** Journals that keep their pages, found by name, id and contents. */
function installJournals() {
  journals = [];
  saved = { journal: game.journal, create: global.JournalEntry?.create };
  game.journal = {
    get contents() { return [...journals]; },
    getName: (n) => journals.find(j => j.name === n) ?? null,
    get: (id) => journals.find(j => j.id === id) ?? null,
    find: (fn) => journals.find(fn) ?? null,
    filter: (fn) => journals.filter(fn),
    [Symbol.iterator]: () => journals[Symbol.iterator](),
  };
  global.JournalEntry = { create: async (data) => {
    const journal = {
      id: `j-${journals.length + 1}`, name: data.name, flags: data.flags ?? {},
      pages: { contents: [], find: (fn) => journal.pages.contents.find(fn) },
      setFlag: async (mod, key, val) => { (journal.flags[mod] ??= {})[key] = val; },
      getFlag: (mod, key) => journal.flags?.[mod]?.[key],
      update: async (changes) => Object.assign(journal, changes),
      createEmbeddedDocuments: async (_type, docs) => docs.map(d => {
        const page = { id: `p-${Math.random().toString(36).slice(2, 8)}`, ...d, flags: JSON.parse(JSON.stringify(d.flags ?? {})),
          setFlag: async (mod, key, val) => { (page.flags[mod] ??= {})[key] = val; },
          getFlag: (mod, key) => page.flags?.[mod]?.[key],
          update: async (changes) => {
            for (const [key, value] of Object.entries(changes)) {
              const path = key.split('.');
              let at = page;
              for (const p of path.slice(0, -1)) at = (at[p] ??= {});
              at[path.at(-1)] = value;
            }
            return page;
          } };
        journal.pages.contents.push(page);
        return page;
      }),
    };
    journals.push(journal);
    return journal;
  } };
}

beforeEach(() => {
  installJournals();
  _resetRecordForTests();
  _resetSummaryViewForTests();
  scribe.requests.length = 0;
  scribe.hold = null;
  scribe.text = 'Vance limps since the crash.';
  game.settings._store.clear();
  game.settings._store.set(`${MODULE_ID}.claudeApiKey`, 'sk-ant-stub');
  game.actors._reset();
  game.actors._set('pc-1', makeTestActor({ id: 'pc-1', name: 'Kira' }));
  global.game.users = Object.assign([{ id: 'gm-1', isGM: true, active: true }], {
    get: (id) => (id === 'gm-1' ? { id: 'gm-1', isGM: true, active: true } : null),
  });
  global.game.user = global.game.users[0];
  game.settings._store.set(`${MODULE_ID}.campaignState`, { currentSessionId: SESSION, sessionNumber: 2, sessionStartedId: SESSION });
  registerChronicleScribe();
});
afterEach(() => {
  game.journal = saved.journal;
  global.JournalEntry = { create: saved.create };
});

const who = { actor: 'pc-1' };
const LIMP = 'Vance limps since the crash.';
const stored = () => journals.find(j => j.name.startsWith('Chronicle'))?.pages.contents[0]?.flags?.[MODULE_ID]?.chronicle ?? [];
const texts = async () => (await getChronicleEntries('pc-1')).map(e => e.text);
const recordPage = () => journals.find(j => j.name.includes('Session Log')).pages.contents[0];
const eventOf = (nar) => Object.values(recordPage().flags[MODULE_ID].sessionRecord.events).find(e => e.k === 'narration' && e.ref.nar === nar);

/** The session: a Face Danger whose narration set a truth (a weak hit, to be burned), and a second beat. */
async function sessionPlayed() {
  return seedSessionRecord(SESSION, [
    recordedEvent(SESSION, 'session.begun', { d: { number: 2 } }),
    recordedEvent(SESSION, 'line', { who, ref: { line: 'm1' }, d: { via: 'typed' }, text: 'I ask Vance about the crash.' }),
    recordedEvent(SESSION, 'move.resolved', { who, ref: { res: 'r1' }, d: { moveId: 'gather_information', moveName: 'Gather Information', statUsed: 'wits', outcome: 'weak_hit' } }),
    recordedEvent(SESSION, 'truth.set', { ref: { truth: 'tr-limp', nar: 'nar-limp' }, d: { subject: { kind: 'text', text: 'Vance' }, fact: 'walks with a limp', by: 'narrator', basis: 'dice' } }),
    recordedEvent(SESSION, 'narration', { who, ref: { nar: 'nar-limp', res: 'r1' }, d: { mode: 'move', actorId: 'pc-1' }, text: 'Vance limps to the window.' }),
    ...playedBeats(SESSION, [{ said: 'I thank him.', told: 'Vance nods once.', actor: 'pc-1' }], { begun: false }),
  ], { number: 2 });
}

/**
 * The burn, as the record has it: the re-narration (what the card hook
 * records, put on the page here so no scribe is scheduled for it) and the
 * supersede through the record's real writer — which the scribe's listener hears.
 */
async function burned() {
  const renarration = recordedEvent(SESSION, 'narration', { who, ref: { nar: 'nar-hit', res: 'r1' }, d: { mode: 'move', actorId: 'pc-1', upgradeOf: 'r1' },
    text: 'Vance straightens, the limp forgotten.' });
  await recordPage().update({ [`flags.${MODULE_ID}.sessionRecord.events.${renarration.id}`]: renarration });
  await recordNarrationsRemoved(['nar-limp'], { by: 'superseded', res: 'r1' });
  await recordSettled();
  return renarration;
}

describe('CHRONICLE-SUPERSEDED-ENTRY-STAYS — the entry keeps what it was written from', () => {
  it('the canonical GM stores an automatic entry with its narration event and the hash of what the scribe was given', async () => {
    await sessionPlayed();
    const args = scribeArgsFor(eventOf('nar-limp'), readRecord({ session: SESSION }));
    await writeChronicleEntry(args);
    expect(stored()).toHaveLength(1);
    expect(stored()[0]).toMatchObject({ text: LIMP, narrationId: 'nar-limp', eventId: eventOf('nar-limp').id, sourceHash: args.sourceHash });   // was: narrationId alone
    expect(args.sourceHash).toMatch(/^[0-9a-f]{8}$/);
  });
});

describe('CHRONICLE-SUPERSEDED-ENTRY-STAYS — a supersede after the scribe ran takes the entry back', () => {
  it('a burn after the scribe wrote: the superseded telling\'s entry goes; pinned, edited and another beat\'s stay', async () => {
    await sessionPlayed();
    await writeChronicleEntry(scribeArgsFor(eventOf('nar-limp'), readRecord({ session: SESSION })));
    scribe.text = 'Kira saw the limp.';
    await writeChronicleEntry(scribeArgsFor(eventOf('nar-limp'), readRecord({ session: SESSION })));
    scribe.text = 'Vance walks with a limp, Kira noted.';
    await writeChronicleEntry(scribeArgsFor(eventOf('nar-limp'), readRecord({ session: SESSION })));
    scribe.text = 'Vance nodded once.';
    await writeChronicleEntry(scribeArgsFor(eventOf(`nar-${SESSION}-1`), readRecord({ session: SESSION })));
    const [, pinned, edited] = await getChronicleEntries('pc-1');
    await setChronicleEntryPinned('pc-1', pinned.id, true);
    await updateChronicleEntry('pc-1', edited.id, 'Vance limps — Kira wrote it down.');

    await burned();
    await vi.waitFor(async () => expect(await texts()).not.toContain(LIMP));          // was: it stayed beside the re-narration's
    expect(await texts()).toEqual(['Kira saw the limp.', 'Vance limps — Kira wrote it down.', 'Vance nodded once.']);
  });

  it('the re-narration\'s own entry is written from its beat, which it now tells', async () => {
    await sessionPlayed();
    const renarration = await burned();
    scribe.text = 'Vance stands straight again.';
    await writeChronicleEntry(scribeArgsFor(renarration, readRecord({ session: SESSION })));
    expect(stored().map(e => [e.text, e.narrationId, e.eventId])).toEqual([['Vance stands straight again.', 'nar-hit', renarration.id]]);
  });

  it('the supersede lands while the scribe\'s call is out: its entry is not written, at the add\'s turn', async () => {
    await sessionPlayed();
    const args = scribeArgsFor(eventOf('nar-limp'), readRecord({ session: SESSION }));
    let release;
    scribe.hold = new Promise(r => { release = r; });
    const writing = writeChronicleEntry(args);
    await vi.waitFor(() => expect(scribe.requests).toHaveLength(1));
    await burned();
    release();
    expect(await writing).toBeNull();                                                  // was: written, the superseded telling's
    expect(stored()).toEqual([]);
  });

  it('controls: a name changed after the entry was written takes nothing back, and an entry whose telling stands is written after one', async () => {
    await sessionPlayed();
    const args = scribeArgsFor(eventOf('nar-limp'), readRecord({ session: SESSION }));
    recordEvent('name.changed', { session: SESSION, d: { from: 'Vance', to: 'Vance Okafor', how: 'renamed', about: 'the mechanic' } });
    await recordSettled();
    await writeChronicleEntry(args);
    expect(stored().map(e => e.text)).toEqual([LIMP]);
    // A supersede of another narration leaves it.
    await recordNarrationsRemoved(['nar-elsewhere'], { by: 'superseded', res: 'r9' });
    await recordSettled();
    await new Promise(r => setTimeout(r, 20));
    expect(stored().map(e => e.text)).toEqual([LIMP]);
    // A player's own note on that narration is theirs.
    await addChronicleEntry('pc-1', { type: 'annotation', text: 'Ask about the limp.', automated: false, sessionId: SESSION, narrationId: 'nar-limp' });
    expect(stored().map(e => e.text)).toEqual([LIMP, 'Ask about the limp.']);
  });
});
