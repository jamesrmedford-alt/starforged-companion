/* global silenceConsoleErrors, structuredClone */
/**
 * RLY08.2 · VOW-RECOMMIT-TWIN-DRIFT-REPORTED-OK — fifteenth bug audit probe
 *
 * Scenario: a vow exists as an Item (12 ticks, dangerous) and as a same-named
 * journal-track twin (12 ticks, dangerous). The GM presses Recommit; the Item
 * write succeeds, then the journal-track write is refused (setFlag rejects).
 *
 * Correct: the two stores must not silently disagree: either the recommit
 *   reports a non-ok / partial result, or the twin matches the Item.
 * Today:   performVowRecommit warns only (`primary` exists), posts the
 *   "Recommitted" card and returns {ok:true}; Item is 4/formidable, twin still
 *   12/dangerous, nobody is told.
 *
 * Real path: vow.recommit -> applyVowRecommitOffer -> performVowRecommit
 * (src/index.js), resolveVowItemCopies, setVowItemTrack, updateTrackFields.
 */
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';
import { simulateTable, USERS, MODULE_ID } from '../../helpers/multiClient.js';
import { CampaignStateSchema } from '../../../src/schemas.js';

let table, vow, journal, failWrites;

function makeTracksJournal(tracks = []) {
  const store = { [`${MODULE_ID}.tracks`]: structuredClone(tracks) };
  return {
    id: 'tracks-journal', name: 'Starforged Progress Tracks',
    getFlag: (mod, key) => store[`${mod}.${key}`],
    setFlag: async (mod, key, value) => {
      if (failWrites) throw new Error('permission denied');
      store[`${mod}.${key}`] = structuredClone(value);
    },
    tracks: () => store[`${MODULE_ID}.tracks`],
  };
}

function makeVow(id, name, current = 12) {
  const item = {
    id, type: 'progress', name, flags: { [MODULE_ID]: { vowId: `vid-${id}` } },
    system: { subtype: 'vow', rank: 'dangerous', current, completed: false },
    async update(changes) {
      for (const [k, v] of Object.entries(changes)) {
        const parts = k.split('.'); let t = item;
        for (const p of parts.slice(0, -1)) t = (t[p] ??= {});
        t[parts.at(-1)] = v;
      }
      return item;
    },
  };
  return item;
}

async function recommit(args) {
  const gm = table.client('gm-1');
  const rng = vi.spyOn(Math, 'random');
  rng.mockReturnValueOnce(0.15).mockReturnValueOnce(0.55);
  try {
    const res = await gm.run(() => gm.index.performVowRecommit(args));
    await table.settle(); await table.drain();
    return res;
  } finally { rng.mockRestore(); }
}

const twin = () => journal.tracks().find(t => t.id === 'jt-2');

beforeAll(async () => { table = await simulateTable({ users: [USERS.GM, USERS.P1] }); }, 30_000);
afterAll(() => table?.teardown());

beforeEach(async () => {
  failWrites = false;
  await table.reset({ world: { settings: {
    chronicleAutoEntry: false, narratorSessionSummary: false,
    campaignState: { ...CampaignStateSchema, sessionActive: true, currentSessionId: 'js-s1', sessionNumber: 1 },
  } } });
  vow = makeVow('vow-kira', 'Find Chen');
  table.addActor({ id: 'pc-kira', name: 'Kira', ownership: { 'pl-1': 3 }, hasPlayerOwner: true, items: { contents: [vow] } });
  silenceConsoleErrors();
  journal = makeTracksJournal([{ id: 'jt-2', label: 'Find Chen', type: 'vow', rank: 'dangerous', ticks: 12, completed: false }]);
  table.journal._set(journal);
});

describe('RLY08.2 — a refused journal-twin write is not reported as a clean recommit', () => {
  it('control: with the twin write allowed, Item and twin both recommit', async () => {
    const res = await recommit({ vowName: 'Find Chen', itemId: 'vow-kira', actorId: 'pc-kira' });
    expect(res).toMatchObject({ ok: true });
    expect(vow.system).toMatchObject({ current: 4, rank: 'formidable' });
    expect(twin()).toMatchObject({ ticks: 4, rank: 'formidable' });
  }, 30_000);

  it('twin write refused: either not ok, or the twin matches the Item', async () => {
    failWrites = true;
    const res = await recommit({ vowName: 'Find Chen', itemId: 'vow-kira', actorId: 'pc-kira' });
    expect(vow.system, 'the Item was recommitted (setup)').toMatchObject({ current: 4, rank: 'formidable' });
    const drifted = twin().ticks !== vow.system.current || twin().rank !== vow.system.rank;
    // Fails today: ok:true with a drifted twin.
    expect({ ok: res.ok, drifted }).not.toEqual({ ok: true, drifted: true });
  }, 30_000);
});
