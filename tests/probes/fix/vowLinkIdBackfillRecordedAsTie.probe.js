/* global makeTestActor */
/**
 * FIX06.1 · VOW-LINK-ID-BACKFILL-RECORDED-AS-A-TIE — fifteenth bug audit probe
 * (INCOMPLETE-FIX of RENAME-RECORDED-AS-A-TIE)
 *
 * Scenario: a vow was linked to Tamsin by name alone (made before links carried
 * a card id). At world load the canonical GM runs reconcileVowLinks, whose
 * actorBridge half stamps linkedConnectionId onto the vow whose name matches
 * the one card of that name. The sheet watch is registered by then.
 *
 * Correct: nothing new was tied; the name-only link just gained its card's id.
 *   No 'vow.linked' event is recorded (as for a rename carried by the link).
 * Today:   recordVowChanges sees before.linkedConnectionId = null and
 *   after.linkedConnectionId = 'npc-tamsin', calls it a changed tie and records
 *   vow.linked, so the log and recap say the vow was tied to Tamsin again.
 *
 * Real path: reconcileVowConnectionLinks (actorBridge.js) -> item.setFlag ->
 *   preUpdateItem / updateItem -> sheetWatch onUpdateItem -> recordVowChanges.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { registerSheetWatch } from '../../../src/record/sheetWatch.js';
import { registerRecordCardHook } from '../../../src/record/cards.js';
import { recordSettled, _resetRecordForTests } from '../../../src/record/record.js';
import { narratorMemoryCard } from '../../../src/narration/narrator.js';
import { reconcileVowConnectionLinks, setVowLinkedConnection } from '../../../src/character/actorBridge.js';
import { JOURNAL_NAMES } from '../../../src/world/worldJournal.js';
import { installJournalMock } from '../../helpers/fullStateFixture.js';

const MODULE_ID = 'starforged-companion';
const KEY = `${MODULE_ID}.campaignState`;
const SESSION = 'sess-5';

let journals;
const stored = () => Object.values(journals.journals.get(JOURNAL_NAMES.sessionLog)?.pages.contents
  .find(p => p.flags?.[MODULE_ID]?.sessionLogPage?.sessionId === SESSION)?.flags?.[MODULE_ID]?.sessionRecord?.events ?? {})
  .sort((a, b) => a.seq - b.seq);

beforeEach(() => {
  journals = installJournalMock();
  _resetRecordForTests();
  game.user = { isGM: true, id: 'test-user-gm' };
  game.users._set([{ id: 'test-user-gm', isGM: true, active: true }]);
  game.settings._store.set(KEY, { currentSessionId: SESSION, sessionNumber: 5, currentSceneId: 'sc-1', sceneTruths: [], clocks: [] });
  registerSheetWatch();
  registerRecordCardHook({ inMemory: narratorMemoryCard });
});
afterEach(() => {
  journals.restore();
  game.settings._store.delete(KEY);
  game.actors._reset?.();
});

/** An Item update as Foundry runs it: preUpdate, the change, update. */
async function itemEdit(item, change, options = {}) {
  Hooks.call('preUpdateItem', item, change, options, 'test-user-gm');
  const set = (obj, path, value) => { const parts = path.split('.'); let cur = obj; for (const p of parts.slice(0, -1)) cur = (cur[p] ??= {}); cur[parts.at(-1)] = value; };
  const flat = (o, pre = '') => Object.entries(o).reduce((acc, [k, v]) => (v && typeof v === 'object' && !Array.isArray(v)
    ? { ...acc, ...flat(v, `${pre}${k}.`) } : { ...acc, [`${pre}${k}`]: v }), {});
  for (const [path, value] of Object.entries(flat(change))) set(item, path, value);
  Hooks.call('updateItem', item, change, options, 'test-user-gm');
  await recordSettled();
}

function vowWithLink(flags) {
  const kira = makeTestActor({ id: 'pc-kira', name: 'Kira' });
  game.actors._set('pc-kira', kira);
  const item = { id: 'it-a', type: 'progress', name: 'Find the lost ark', parent: kira,
    system: { subtype: 'vow', rank: 2, current: 0, completed: false },
    flags: { [MODULE_ID]: { vowId: 'vow-dock', ...flags } } };
  item.update = (change) => itemEdit(item, Object.entries(change).reduce((acc, [path, value]) => {
    const parts = path.split('.'); let cur = acc;
    for (const p of parts.slice(0, -1)) cur = (cur[p] ??= {});
    cur[parts.at(-1)] = value;
    return acc;
  }, {}));
  item.setFlag = (mod, key, value) => item.update({ [`flags.${mod}.${key}`]: value });
  kira.items.contents.push(item);
  return item;
}

describe('FIX06.1 — a name-only vow link given its card id at world load is not a new tie', () => {
  it('control: a fresh link by id is recorded as a tie', async () => {
    const a = vowWithLink({});
    expect(await setVowLinkedConnection('vow-dock', 'Tamsin Okoro', 'npc-tamsin')).toEqual({ ok: true });
    expect(stored().filter(e => e.k === 'vow.linked').map(e => [e.ref.conn, e.d.connectionName])).toEqual([['npc-tamsin', 'Tamsin Okoro']]);
    expect(a.flags[MODULE_ID].linkedConnectionId).toBe('npc-tamsin');
  });

  it('the world-load id backfill records no vow.linked', async () => {
    const a = vowWithLink({ linkedConnectionName: 'Tamsin Okoro' });
    const out = await reconcileVowConnectionLinks({
      idNamed: (name) => (name === 'Tamsin Okoro' ? 'npc-tamsin' : null),
      nameOf: (id) => (id === 'npc-tamsin' ? 'Tamsin Okoro' : null),
    });
    await recordSettled();
    expect(out.stamped, 'the backfill ran (setup)').toBe(1);
    expect(a.flags[MODULE_ID].linkedConnectionId).toBe('npc-tamsin');
    // Fails today: one vow.linked event for a tie that already existed.
    expect(stored().filter(e => e.k === 'vow.linked').map(e => [e.ref.conn, e.d.connectionName])).toEqual([]);
  });
});
