/**
 * MOVX01.1 · COMBAT-DOC-ORPHANED-BY-PANEL-END — fifteenth bug audit probe
 *
 * Scenario: Enter the Fray makes a fight track and enterCombatTracker makes a
 * Foundry Combat linked to it by flag trackId. The GM ends the fight from the
 * Progress Tracks panel: the row's Complete, or its Remove.
 *
 * Correct: closing the fight's track by any path closes its Combat too
 *   (combat-flow.md: the Combat doc is "created/deleted alongside the track").
 * Today:   applyProgressTrackEditFromRelay 'complete' / 'remove' never call
 *   endCombatTracker (its only production caller is the endCombat move path,
 *   index.js), so the Combat stays open, bound to a completed / deleted track.
 *
 * Real path: applyProgressTrackEditFromRelay (panel relay handler),
 * enterCombatTracker / endCombatTracker / findCombatForTrack.
 */

import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';

const MODULE_ID = 'starforged-companion';

let store, tracker, journal, savedJournal, savedCombats, savedCombatCls, combats;

function makeJournal(tracks) {
  const flags = { [`${MODULE_ID}.tracks`]: structuredClone(tracks) };
  return {
    id: 'pt', name: 'Starforged Progress Tracks',
    getFlag: (m, k) => flags[`${m}.${k}`],
    setFlag: async (m, k, v) => { flags[`${m}.${k}`] = structuredClone(v); },
  };
}

function fakeCombatClass() {
  return {
    async create() {
      const flags = {};
      const c = {
        id: `combat-${combats.length + 1}`, deleted: false,
        getFlag: (m, k) => flags[m]?.[k] ?? null,
        setFlag: async (m, k, v) => { (flags[m] ??= {})[k] = v; },
        createEmbeddedDocuments: async () => [],
        delete: async () => { c.deleted = true; const i = combats.indexOf(c); if (i >= 0) combats.splice(i, 1); },
      };
      combats.push(c);
      return c;
    },
  };
}

const fight = (id) => ({ id, label: `Fight ${id}`, type: 'combat', rank: 'dangerous', ticks: 0, completed: false, combatState: null });
const tracks = () => journal.getFlag(MODULE_ID, 'tracks');
const gmCtx = { requesterIsGM: true, requesterId: 'gm-1' };

beforeAll(async () => {
  store = await import('../../../src/ui/progressTracks.js');
  tracker = await import('../../../src/moves/combatTracker.js');
});

beforeEach(() => {
  journal = makeJournal([fight('f-1'), fight('f-2')]);
  savedJournal = game.journal;
  game.journal = { ...savedJournal, find: (fn) => (fn(journal) ? journal : null) };
  combats = [];
  savedCombats = game.combats;
  game.combats = Object.assign(combats, {});
  savedCombatCls = globalThis.Combat;
  globalThis.Combat = fakeCombatClass();
  game.settings._store.set(`${MODULE_ID}.combatTrackerEnabled`, true);
});

afterEach(() => {
  game.journal = savedJournal;
  game.combats = savedCombats;
  globalThis.Combat = savedCombatCls;
});

describe('MOVX01.1 — a fight ended from the Progress Tracks panel closes its Combat', () => {
  it('control: endCombatTracker (the endCombat move path) deletes the linked Combat', async () => {
    const c = await tracker.enterCombatTracker('f-1', []);
    expect(tracker.findCombatForTrack('f-1')).toBe(c);
    await tracker.endCombatTracker('f-1');
    expect(c.deleted).toBe(true);
    expect(tracker.findCombatForTrack('f-1')).toBeNull();
  });

  it('control: the panel Complete on a fight completes its track', async () => {
    const res = await store.applyProgressTrackEditFromRelay({ op: 'complete', trackId: 'f-1' }, gmCtx);
    expect(res).toMatchObject({ applied: true });
    expect(tracks().find(t => t.id === 'f-1').completed).toBe(true);
  });

  it('panel Complete: the fight\'s Combat is deleted', async () => {
    const c = await tracker.enterCombatTracker('f-1', []);
    await store.applyProgressTrackEditFromRelay({ op: 'complete', trackId: 'f-1' }, gmCtx);
    expect(tracks().find(t => t.id === 'f-1').completed, 'track completed (setup)').toBe(true);
    expect({ deleted: c.deleted, linked: tracker.findCombatForTrack('f-1') !== null }).toEqual({ deleted: true, linked: false });
  });

  it('panel Remove: the fight\'s Combat is deleted', async () => {
    const c = await tracker.enterCombatTracker('f-2', []);
    await store.applyProgressTrackEditFromRelay({ op: 'remove', trackId: 'f-2' }, gmCtx);
    expect(tracks().find(t => t.id === 'f-2'), 'track removed (setup)').toBeUndefined();
    expect({ deleted: c.deleted, linked: tracker.findCombatForTrack('f-2') !== null }).toEqual({ deleted: true, linked: false });
  });
});
