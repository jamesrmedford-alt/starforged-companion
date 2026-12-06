/* global makeTestActor */
/**
 * FLW01.1 · ACTOR-COMBAT-POSITION-MIRROR-NEVER-CLEARED — fifteenth bug audit probe
 *
 * Scenario: a PC ends fight A in a bad spot (applyCombatPositionToTrack mirrored
 * it to actor.system.combatPosition). Fight A completes (completeProgressTrack,
 * endCombatTracker). A new fight B opens (enterCombatTracker) with that PC, who
 * has no position in B: the track holds none.
 *
 * Correct: the track is canonical and the sheet field and badge mirror it
 *   (decisions.md "Combat position is per character"); a position "ends with its
 *   fight", so once A is over the PC's sheet field is neutral and B's badge opens
 *   on "none" (the track holds none).
 * Today:   nothing clears actor.system.combatPosition at fight end, so the sheet
 *   still says inABadSpot out of combat and B's badge (combatant flag ?? actor
 *   field ?? 'none') opens on "In a bad spot" while track B holds no position.
 *
 * Real path: applyCombatPositionToTrack, completeProgressTrack, endCombatTracker,
 * enterCombatTracker, registerCombatTrackerHooks (renderCombatTracker badge),
 * setCombatTrackPosition / combatPositionFor.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { StubElement, parseHTML } from '../../helpers/cardDom.js';
import {
  applyCombatPositionToTrack, enterCombatTracker, endCombatTracker, registerCombatTrackerHooks,
} from '../../../src/moves/combatTracker.js';
import { completeProgressTrack } from '../../../src/ui/progressTracks.js';
import { combatPositionFor } from '../../../src/moves/combat.js';

const MODULE_ID = 'starforged-companion';

function makeTracksJournal(tracks) {
  const store = { [`${MODULE_ID}.tracks`]: structuredClone(tracks) };
  return {
    id: 'tracks-journal', name: 'Starforged Progress Tracks',
    getFlag: (m, k) => store[`${m}.${k}`],
    setFlag: async (m, k, v) => { store[`${m}.${k}`] = structuredClone(v); },
  };
}
const fight = (id) => ({ id, label: id, type: 'combat', rank: 'dangerous', ticks: 0, completed: false, combatState: null });

/** A minimal Combat class: documents with flags and embedded combatants. */
function installCombat() {
  const all = [];
  class FakeCombat {
    constructor() {
      this.id = `combat-${all.length + 1}`; this._flags = {}; this.combatants = [];
      all.push(this);
    }
    static async create() { return new FakeCombat(); }
    getFlag(m, k) { return this._flags[`${m}.${k}`]; }
    async setFlag(m, k, v) { this._flags[`${m}.${k}`] = v; }
    async createEmbeddedDocuments(_t, rows) {
      for (const r of rows) {
        const flags = {};
        const actor = game.actors.get(r.actorId);
        this.combatants.push({
          id: `cmb-${r.actorId}`, actorId: r.actorId, actor,
          getFlag: (m, k) => flags[`${m}.${k}`],
          setFlag: async (m, k, v) => { flags[`${m}.${k}`] = v; },
        });
      }
    }
    async delete() { all.splice(all.indexOf(this), 1); }
  }
  globalThis.Combat = FakeCombat;
  game.combats = { find: (fn) => all.find(fn) ?? null };
  return all;
}

let saved, journal, pc;
beforeEach(() => {
  saved = {
    HTMLElement: globalThis.HTMLElement, document: globalThis.document, Combat: globalThis.Combat,
    combats: game.combats, combat: game.combat, journal: game.journal, isGM: game.user.isGM,
    setting: game.settings._store.get(`${MODULE_ID}.combatTrackerEnabled`),
  };
  globalThis.HTMLElement = StubElement;
  globalThis.document = { createElement: (tag) => new StubElement(tag) };
  game.user.isGM = true;
  game.settings._store.set(`${MODULE_ID}.combatTrackerEnabled`, true);
  journal = makeTracksJournal([fight('fight-A'), fight('fight-B')]);
  game.journal = { ...saved.journal, find: (fn) => (fn(journal) ? journal : null) };
  game.actors._reset();
  pc = makeTestActor({ id: 'pc-kira', type: 'character', name: 'Kira' });
  game.actors._set('pc-kira', pc);
  installCombat();
});
afterEach(() => {
  globalThis.HTMLElement = saved.HTMLElement; globalThis.document = saved.document;
  globalThis.Combat = saved.Combat; game.combats = saved.combats; game.combat = saved.combat;
  game.journal = saved.journal; game.user.isGM = saved.isGM;
  game.settings._store.set(`${MODULE_ID}.combatTrackerEnabled`, saved.setting);
});

const tracks = () => journal.getFlag(MODULE_ID, 'tracks');

function badgeText(combat) {
  game.combat = combat;
  Hooks._handlers.delete('renderCombatTracker');
  registerCombatTrackerHooks();
  const root = parseHTML(`<ol><li data-combatant-id="cmb-pc-kira"><div class="combatant-controls"></div></li></ol>`);
  Hooks.call('renderCombatTracker', { viewed: combat }, root);
  return root.querySelector('.sf-pos-badge')?.textContent;
}

describe('FLW01.1 — the sheet mirror of a fight\'s position does not outlive the fight', () => {
  it('control: during fight A the bad spot is on the track, the sheet and the badge', async () => {
    const combatA = await enterCombatTracker('fight-A', [pc]);
    await applyCombatPositionToTrack('fight-A', 'bad_spot', pc);
    expect(combatPositionFor(tracks()[0], 'pc-kira')).toBe('bad_spot');
    expect(pc.system.combatPosition).toBe('inABadSpot');
    expect(badgeText(combatA)).toBe('In a bad spot');
  });

  it('control: a fresh PC with no position opens a fight on the neutral badge', async () => {
    const combatB = await enterCombatTracker('fight-B', [pc]);
    expect(badgeText(combatB)).toBe('—');
  });

  it('after fight A ends, the PC\'s sheet position is neutral', async () => {
    await enterCombatTracker('fight-A', [pc]);
    await applyCombatPositionToTrack('fight-A', 'bad_spot', pc);
    await completeProgressTrack('fight-A');
    await endCombatTracker('fight-A');
    expect(tracks()[0].completed).toBe(true);
    // Fails today: 'inABadSpot' — nothing clears the mirror.
    expect(pc.system.combatPosition).toBe('none');
  });

  it('fight B (no position on its track) opens on the neutral badge, not fight A\'s bad spot', async () => {
    await enterCombatTracker('fight-A', [pc]);
    await applyCombatPositionToTrack('fight-A', 'bad_spot', pc);
    await completeProgressTrack('fight-A');
    await endCombatTracker('fight-A');

    const combatB = await enterCombatTracker('fight-B', [pc]);
    expect(combatPositionFor(tracks()[1], 'pc-kira'), 'track B holds none (setup)').toBeNull();
    // Fails today: 'In a bad spot'.
    expect(badgeText(combatB)).toBe('—');
  });
});
