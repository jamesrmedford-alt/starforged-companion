/**
 * STARFORGED COMPANION
 * tests/unit/statEnrichment.test.js
 *
 * Regression coverage for the long-standing "all rolls register stats
 * as 0" bug. The interpreter system prompt told Claude to return
 * statValue:0 and have the calling code fill it in; the calling code
 * never did, so every action move resolved as actionDie + 0 + adds.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { resolveStatValue, enrichInterpretationStatValue, resolveCompanionHealth, enrichProgressTicks, enrichBondedDevelop, enrichForcedMoveStat } from '../../src/moves/statEnrichment.js';
import { invalidateActorCache } from '../../src/character/actorBridge.js';

const MODULE_ID = 'starforged-companion';

let _actorIdSeq = 0;
function makeActor({
  iron = 0, edge = 0, heart = 0, shadow = 0, wits = 0,
  health = 5, spirit = 5, supply = 5, momentum = 2,
} = {}) {
  // Unique id per call — readCharacterSnapshot caches by actor.id, and
  // tests in this file create many actors with different stats. Reusing
  // an id (e.g. 'pc-1') would return the first-built snapshot every time.
  const id = `pc-${++_actorIdSeq}`;
  return {
    id,
    name:   'Iaa',
    type:   'character',
    system: {
      iron, edge, heart, shadow, wits,
      health:   { value: health,   max: 5 },
      spirit:   { value: spirit,   max: 5 },
      supply:   { value: supply,   max: 5 },
      momentum: { value: momentum, max: 10, min: -6, resetValue: 2 },
      debility: { wounded: false, shaken: false, unprepared: false,
                  encumbered: false, maimed: false, corrupted: false,
                  cursed: false, tormented: false },
      xp: 0,
    },
    items:  { contents: [] },
    getFlag: () => undefined,
  };
}

beforeEach(() => {
  global.game.actors._reset();
  _actorIdSeq = 0;
  // Defensive: clear the snapshot cache between tests in case prior
  // test runs (in any file) hydrated the same ids.
  for (let i = 0; i < 20; i++) invalidateActorCache(`pc-${i}`);
});


describe('resolveStatValue — action stats', () => {
  it('reads iron from the character snapshot', () => {
    const actor = makeActor({ iron: 3 });
    expect(resolveStatValue(actor, 'iron', {})).toBe(3);
  });

  it('reads each of edge/heart/iron/shadow/wits independently', () => {
    const actor = makeActor({ edge: 1, heart: 2, iron: 3, shadow: 4, wits: 0 });
    expect(resolveStatValue(actor, 'edge'  , {})).toBe(1);
    expect(resolveStatValue(actor, 'heart' , {})).toBe(2);
    expect(resolveStatValue(actor, 'iron'  , {})).toBe(3);
    expect(resolveStatValue(actor, 'shadow', {})).toBe(4);
    expect(resolveStatValue(actor, 'wits'  , {})).toBe(0);
  });

  it('returns 0 with a warn when actor is null (no speaker resolved)', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(resolveStatValue(null, 'iron', {})).toBe(0);
    expect(warn).toHaveBeenCalled();
  });
});


describe('resolveStatValue — player meters', () => {
  it('reads health (endure_harm)', () => {
    const actor = makeActor({ health: 3 });
    expect(resolveStatValue(actor, 'health', {})).toBe(3);
  });

  it('reads spirit (endure_stress)', () => {
    const actor = makeActor({ spirit: 4 });
    expect(resolveStatValue(actor, 'spirit', {})).toBe(4);
  });

  it('reads supply (resupply)', () => {
    const actor = makeActor({ supply: 2 });
    expect(resolveStatValue(actor, 'supply', {})).toBe(2);
  });

  it('reads momentum', () => {
    const actor = makeActor({ momentum: 5 });
    expect(resolveStatValue(actor, 'momentum', {})).toBe(5);
  });
});


describe('resolveStatValue — vehicle integrity', () => {
  it('reads integrity off the command vehicle Actor flag', () => {
    const ship = {
      id:    'ship-1',
      type:  'starship',
      flags: { [MODULE_ID]: { ship: { isCommandVehicle: true, integrity: 4 } } },
      system: {},
    };
    global.game.actors._set('ship-1', ship);

    const state = { shipIds: ['ship-1'] };
    expect(resolveStatValue(makeActor(), 'integrity', state)).toBe(4);
  });

  it('returns 0 + warns when no command vehicle is registered', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(resolveStatValue(makeActor(), 'integrity', { shipIds: [] })).toBe(0);
    expect(warn).toHaveBeenCalled();
  });

  // Issue #309 N02: the roll's vehicle rides to its consequence card.
  it('an integrity roll names the vehicle it was made against', () => {
    global.game.actors._set('ship-2', { id: 'ship-2', type: 'starship', system: {},
      flags: { [MODULE_ID]: { ship: { isCommandVehicle: true, integrity: 3 } } } });
    const interp = { moveId: 'withstand_damage', statUsed: 'integrity' };
    enrichInterpretationStatValue(makeActor(), interp, { shipIds: ['ship-2'] });
    expect(interp).toMatchObject({ statValue: 3, vehicleActorId: 'ship-2' });

    const none = { moveId: 'withstand_damage', statUsed: 'integrity' };
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    enrichInterpretationStatValue(makeActor(), none, { shipIds: [] });
    expect(none.vehicleActorId).toBeNull();
  });

  // Issue #309 N03: the roll's companion rides to its consequences.
  it('a companion_health roll names the companion it was made for — the one it read', () => {
    const actor = makeActor();
    actor.items = { contents: [
      { id: 'c-low',  name: 'Drone',   type: 'asset', system: { category: 'Companion', track: { enabled: true, value: 1 } } },
      { id: 'c-high', name: 'Glowcat', type: 'asset', system: { category: 'Companion', track: { enabled: true, value: 3 } } },
    ] };
    const interp = { moveId: 'companion_takes_a_hit', statUsed: 'companion_health' };
    enrichInterpretationStatValue(actor, interp, {});
    expect(interp).toMatchObject({ statValue: 3, companionItemId: 'c-high' });
  });
});


describe('resolveStatValue — companion_health', () => {
  function actorWithCompanions(companions) {
    const base = makeActor();
    base.items = {
      contents: companions.map((c, idx) => ({
        type: 'asset',
        name: c.name ?? `Companion-${idx}`,
        system: {
          category: c.category ?? 'Companion',
          track:    { enabled: c.enabled ?? true, value: c.value ?? 0, name: 'health', min: 0, max: 5 },
          abilities: [],
        },
      })),
    };
    return base;
  }

  it('returns the single Companion asset track value', () => {
    const actor = actorWithCompanions([{ name: 'Rover', value: 4 }]);
    expect(resolveStatValue(actor, 'companion_health', {})).toBe(4);
  });

  it('picks the highest track value across multiple companions and notifies', () => {
    const info = vi.fn();
    global.ui.notifications.info = info;
    const actor = actorWithCompanions([
      { name: 'Rover', value: 2 },
      { name: 'Kestrel', value: 5 },
      { name: 'Drake', value: 3 },
    ]);
    expect(resolveStatValue(actor, 'companion_health', {})).toBe(5);
    expect(info).toHaveBeenCalledWith(expect.stringContaining('Kestrel'));
    expect(info.mock.calls[0][0]).toMatch(/track 5/);
  });

  it('does NOT notify when there is exactly one companion (no ambiguity)', () => {
    const info = vi.fn();
    global.ui.notifications.info = info;
    const actor = actorWithCompanions([{ name: 'Rover', value: 4 }]);
    resolveStatValue(actor, 'companion_health', {});
    expect(info).not.toHaveBeenCalled();
  });

  it('skips Companion assets with track.enabled === false', () => {
    const actor = actorWithCompanions([
      { name: 'Disabled', value: 5, enabled: false },
      { name: 'Active',   value: 2, enabled: true  },
    ]);
    expect(resolveStatValue(actor, 'companion_health', {})).toBe(2);
  });

  it('matches category case-insensitively (covers user-renamed or localised categories)', () => {
    const actor = actorWithCompanions([
      { name: 'Rover', value: 3, category: 'COMPANION' },
    ]);
    expect(resolveStatValue(actor, 'companion_health', {})).toBe(3);
  });

  it('ignores non-Companion assets that happen to have a track', () => {
    const actor = actorWithCompanions([
      { name: 'Module', value: 9, category: 'Module' },
    ]);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(resolveStatValue(actor, 'companion_health', {})).toBe(0);
    expect(warn).toHaveBeenCalled();
  });

  it('returns 0 + warns when the actor has no Companion assets', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(resolveStatValue(makeActor(), 'companion_health', {})).toBe(0);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('companion_health'));
  });

  it('returns 0 + warns when actor is null', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(resolveCompanionHealth(null)).toBe(0);
  });
});


describe('resolveStatValue — unknown', () => {
  it('returns 0 + warns on an unknown statUsed', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(resolveStatValue(makeActor(), 'fictitious_stat', {})).toBe(0);
    expect(warn).toHaveBeenCalled();
  });
});


describe('enrichInterpretationStatValue', () => {
  it('mutates interpretation.statValue with the resolved value', () => {
    const actor = makeActor({ iron: 3 });
    const interpretation = { statUsed: 'iron', statValue: 0, isProgressMove: false };
    enrichInterpretationStatValue(actor, interpretation, {});
    expect(interpretation.statValue).toBe(3);
  });

  it('returns the resolved value as well', () => {
    const actor = makeActor({ wits: 2 });
    const interp = { statUsed: 'wits', statValue: 0, isProgressMove: false };
    expect(enrichInterpretationStatValue(actor, interp, {})).toBe(2);
  });

  it('leaves progress-move statValue alone (resolver reads progressTicks separately)', () => {
    const actor = makeActor({ iron: 99 });
    const interp = {
      statUsed:       'iron',
      statValue:      7,      // pre-populated by interpreter as ticks (legacy)
      isProgressMove: true,
      progressTicks:  7,
    };
    enrichInterpretationStatValue(actor, interp, {});
    expect(interp.statValue).toBe(7);
  });

  it('warns and zeros when statUsed is missing entirely', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const interp = { moveId: 'face_danger', statValue: 0, isProgressMove: false };
    enrichInterpretationStatValue(makeActor({ iron: 3 }), interp, {});
    expect(interp.statValue).toBe(0);
    expect(warn).toHaveBeenCalled();
  });

  // Aid Your Ally is a rolled action move (Secure an Advantage / Gain Ground);
  // now that it carries a stat set, the interpreter supplies a real statUsed
  // and enrichment resolves it without the "no statUsed" warning that used to
  // leave the assist roll at action-die-only.
  it('resolves aid_your_ally with a supplied stat and does not warn', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const interp = { moveId: 'aid_your_ally', statUsed: 'iron', statValue: 0, isProgressMove: false };
    enrichInterpretationStatValue(makeActor({ iron: 3 }), interp, {});
    expect(interp.statValue).toBe(3);
    expect(warn).not.toHaveBeenCalled();
  });

  // ── Play-kit "whichever is higher" rule (Endure Harm / Stress) ──────────
  describe('higher-of-two-stat for Endure Harm / Stress', () => {
    it('picks +iron over +health for Endure Harm when iron is higher', () => {
      const actor = makeActor({ iron: 4, health: 2 });
      const interp = { moveId: 'endure_harm', statUsed: 'health', statValue: 0, isProgressMove: false };
      enrichInterpretationStatValue(actor, interp, {});
      expect(interp.statUsed).toBe('iron');
      expect(interp.statValue).toBe(4);
    });

    it('picks +health over +iron for Endure Harm when health is higher', () => {
      const actor = makeActor({ iron: 1, health: 5 });
      const interp = { moveId: 'endure_harm', statUsed: 'iron', statValue: 0, isProgressMove: false };
      enrichInterpretationStatValue(actor, interp, {});
      expect(interp.statUsed).toBe('health');
      expect(interp.statValue).toBe(5);
    });

    it('picks +heart over +spirit for Endure Stress when heart is higher', () => {
      const actor = makeActor({ heart: 3, spirit: 1 });
      const interp = { moveId: 'endure_stress', statUsed: 'spirit', statValue: 0, isProgressMove: false };
      enrichInterpretationStatValue(actor, interp, {});
      expect(interp.statUsed).toBe('heart');
      expect(interp.statValue).toBe(3);
    });

    it('breaks ties by keeping the first stat in the play-kit ordering', () => {
      // Endure Harm: ["health", "iron"] — both equal → health (the first listed)
      const actor = makeActor({ iron: 3, health: 3 });
      const interp = { moveId: 'endure_harm', statUsed: 'iron', statValue: 0, isProgressMove: false };
      enrichInterpretationStatValue(actor, interp, {});
      expect(interp.statUsed).toBe('health');
      expect(interp.statValue).toBe(3);
    });

    it('does NOT override stat for moves without the rule (Face Danger)', () => {
      const actor = makeActor({ iron: 5, heart: 1 });
      const interp = { moveId: 'face_danger', statUsed: 'heart', statValue: 0, isProgressMove: false };
      enrichInterpretationStatValue(actor, interp, {});
      expect(interp.statUsed).toBe('heart');
      expect(interp.statValue).toBe(1);
    });
  });
});


// ---------------------------------------------------------------------------
// enrichProgressTicks — progress moves score from live module data.
// Regression for the "pipeline progress rolls always score 0" defect: nothing
// ever copied a track's ticks into statValue, so Take Decisive Action and the
// victory card's Attempt to Fulfill could never hit.
// ---------------------------------------------------------------------------

describe('enrichProgressTicks', () => {
  const track = (over = {}) => ({
    id: 't1', label: 'The pirate boarding party', type: 'combat', rank: 'dangerous',
    ticks: 0, completed: false, combatState: null, ...over,
  });
  const interpFor = (moveId, moveTarget = null) =>
    ({ moveId, moveTarget, isProgressMove: true, statValue: 0, progressTicks: 0 });

  it('take_decisive_action: fills statValue/progressTicks from the open combat track and returns its combatState', async () => {
    const interp = interpFor('take_decisive_action');
    const info = await enrichProgressTicks(interp, {
      listTracks: async () => [track({ ticks: 24, combatState: 'bad_spot' })],
    });
    expect(interp.statValue).toBe(24);
    expect(interp.progressTicks).toBe(24);
    expect(info).toMatchObject({ source: 'combat', ticks: 24, combatState: 'bad_spot', trackId: 't1' });
  });

  it('take_decisive_action: a labeled target picks the right row among several open fights', async () => {
    const interp = interpFor('take_decisive_action', 'The rogue combat drone');
    await enrichProgressTicks(interp, {
      listTracks: async () => [
        track({ id: 'a', ticks: 8 }),
        track({ id: 'b', label: 'The rogue combat drone', ticks: 16 }),
      ],
    });
    expect(interp.statValue).toBe(16);
  });

  it('take_decisive_action: two open fights and no target → ambiguous, warn, score stays 0', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const interp = interpFor('take_decisive_action');
    const info = await enrichProgressTicks(interp, {
      listTracks: async () => [track({ id: 'a' }), track({ id: 'b', label: 'Other fight' })],
    });
    expect(interp.statValue).toBe(0);
    expect(info.ticks).toBe(0);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('no open combat matched'));
    warn.mockRestore();
  });

  it('fulfill_your_vow: the live vow ITEM beats a stale journal twin of the same name', async () => {
    const interp = interpFor('fulfill_your_vow', 'Find the root cause of the sickness');
    await enrichProgressTicks(interp, {
      readAllVows: async () => [
        { id: 'v1', name: 'Find the root cause of the sickness', rank: 'formidable', ticks: 22, completed: false },
      ],
      // Journal mirror created at swear time and never tick-synced since.
      listTracks: async () => [track({ type: 'vow', label: 'Find the root cause of the sickness', ticks: 4 })],
    });
    expect(interp.statValue).toBe(22);
  });

  it('fulfill_your_vow: falls back to the journal vow track when no item matches', async () => {
    const interp = interpFor('fulfill_your_vow', 'Rescue the settlers');
    await enrichProgressTicks(interp, {
      readAllVows: async () => [],
      listTracks:  async () => [track({ type: 'vow', label: 'Rescue the settlers', ticks: 12 })],
    });
    expect(interp.statValue).toBe(12);
  });

  it('fulfill_your_vow: matches the forcedMoveTarget by substring, case-insensitively', async () => {
    const interp = interpFor('fulfill_your_vow', 'root cause');
    await enrichProgressTicks(interp, {
      readAllVows: async () => [
        { id: 'v1', name: 'Find the Root Cause of the Sickness', rank: 'formidable', ticks: 30, completed: false },
      ],
    });
    expect(interp.statValue).toBe(30);
  });

  it('fulfill_your_vow: completed vows are excluded (repeat fulfil warns, scores 0)', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const interp = interpFor('fulfill_your_vow', 'Rescue the settlers');
    await enrichProgressTicks(interp, {
      readAllVows: async () => [{ id: 'v1', name: 'Rescue the settlers', ticks: 40, completed: true }],
      listTracks:  async () => [],
    });
    expect(interp.statValue).toBe(0);
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it('forge_a_bond: scores from the connection record\'s relationshipTicks', async () => {
    const interp = interpFor('forge_a_bond', 'Ash Barlowe');
    await enrichProgressTicks(interp, {
      listConnections: async () => [
        { _id: 'c1', name: 'Ash Barlowe', rank: 'dangerous', relationshipTicks: 16, active: true },
      ],
    });
    expect(interp.statValue).toBe(16);
  });

  it('forge_a_bond: no target falls back to the sole active connection', async () => {
    const interp = interpFor('forge_a_bond');
    await enrichProgressTicks(interp, {
      listConnections: async () => [
        { _id: 'c1', name: 'Ash Barlowe', relationshipTicks: 8, active: true },
      ],
    });
    expect(interp.statValue).toBe(8);
  });

  // Issue #301 B01: a picker's host id scores THAT connection; with no target,
  // forge never scores the sole bonded connection's (full) track.
  const KIRA_SABLE_ROOK = async () => [
    { _id: 'c1', __hostId: 'h-kira',  name: 'Kira',  relationshipTicks: 40, bonded: true,  active: true },
    { _id: 'c2', __hostId: 'h-sable', name: 'Sable', relationshipTicks: 32, bonded: false, active: true },
    { _id: 'c3', __hostId: 'h-rook',  name: 'Rook',  relationshipTicks: 8,  bonded: false, active: true },
  ];

  it('forge_a_bond: the picker\'s host id scores the picked connection', async () => {
    const interp = { ...interpFor('forge_a_bond'), moveTargetId: 'h-sable' };
    const info = await enrichProgressTicks(interp, { listConnections: KIRA_SABLE_ROOK });
    expect(info).toMatchObject({ label: 'Sable', ticks: 32 });
    expect(interp.statValue).toBe(32);
  });

  it('forge_a_bond: no target and several un-bonded connections scores nothing — not the bonded one', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const interp = interpFor('forge_a_bond');
    await enrichProgressTicks(interp, { listConnections: KIRA_SABLE_ROOK });
    expect(interp.statValue).toBe(0);
    warn.mockRestore();
  });

  it('finish_an_expedition: completed expedition tracks are excluded', async () => {
    const interp = interpFor('finish_an_expedition', 'The Vault');
    await enrichProgressTicks(interp, {
      listTracks: async () => [
        track({ id: 'done', type: 'expedition', label: 'The Vault', ticks: 40, completed: true }),
        track({ id: 'open', type: 'expedition', label: 'The Vault approach', ticks: 20 }),
      ],
    });
    expect(interp.statValue).toBe(20);
  });

  it('continue_a_legacy naming no legacy track scores 0, and the GM console says why (issue #330 D6)', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const interp = interpFor('continue_a_legacy');
    const info = await enrichProgressTicks(interp, { readLegacyTracks: async () => ({ quests: { ticks: 20 } }) });
    expect(info).toMatchObject({ ticks: 0, source: 'legacy' });
    expect(interp.statValue).toBe(0);
    expect(warn).toHaveBeenCalledWith(expect.stringMatching(/continue_a_legacy/));
    warn.mockRestore();
  });

  it('leaves non-progress moves untouched', async () => {
    const interp = { moveId: 'strike', moveTarget: null, isProgressMove: false, statValue: 3 };
    const info = await enrichProgressTicks(interp, { listTracks: async () => [track({ ticks: 24 })] });
    expect(info).toBeNull();
    expect(interp.statValue).toBe(3);
  });
});


// ─────────────────────────────────────────────────────────────────────────────
// Fulfill Your Vow naming no vow (issue #321 U02): the "🏁 Attempt to Fulfill
// Vow" button sends no target, and the "sole open vow" fallback scored 0 — a
// certain miss — whenever more than one vow copy was open. The pipeline hands
// enrichment the roller (credit the roller), and each copy its vowId.
// ─────────────────────────────────────────────────────────────────────────────

describe('enrichProgressTicks — Fulfill Your Vow naming no vow (issue #321 U02)', () => {
  const shared = (actorId, id) => ({
    id, name: 'Rescue Dani', rank: 'formidable', ticks: 32, completed: false, actorId, vowId: 'vid-dani',
  });
  const fulfil = (over = {}) => ({ moveId: 'fulfill_your_vow', isProgressMove: true, moveTarget: null, statValue: 0, ...over });

  it('control: one PC, one open vow — the unnamed fulfil scores it', async () => {
    const interp = fulfil();
    const info = await enrichProgressTicks(interp, {
      readAllVows: async () => [shared('pc1', 'v1')], listTracks: async () => [], rollerActorId: 'pc1',
    });
    expect(info.ticks).toBe(32);
  });

  it('two PCs whose only vow is their shared vow — the unnamed fulfil scores that vow, not 0', async () => {
    const interp = fulfil();
    const info = await enrichProgressTicks(interp, {
      readAllVows: async () => [shared('pc1', 'v1'), shared('pc2', 'v2')], listTracks: async () => [], rollerActorId: 'pc1',
    });
    expect(info).toMatchObject({ ticks: 32, trackId: 'v1' });
    expect(interp.statValue).toBe(32);
  });

  it('two PCs, each with their own single vow — the roller\'s vow is scored, not 0', async () => {
    const interp = fulfil();
    const info = await enrichProgressTicks(interp, {
      readAllVows: async () => [
        { id: 'v1', name: 'Find my sister',      rank: 'dangerous', ticks: 24, completed: false, actorId: 'pc1', vowId: 'vid-sis' },
        { id: 'v9', name: 'Repay the Syndicate', rank: 'extreme',   ticks: 4,  completed: false, actorId: 'pc2', vowId: 'vid-debt' },
      ],
      listTracks: async () => [],
      rollerActorId: 'pc1',
    });
    expect(info.ticks).toBe(24);
  });

  it('a "Which vow?" pick scores the copy it names, by id', async () => {
    const interp = fulfil({ moveTargetId: 'v2', moveTarget: 'Rescue Dani' });
    const info = await enrichProgressTicks(interp, {
      readAllVows: async () => [shared('pc1', 'v1'), { ...shared('pc2', 'v2'), ticks: 36 }], listTracks: async () => [], rollerActorId: 'pc1',
    });
    expect(info).toMatchObject({ ticks: 36, trackId: 'v2' });
  });

  it('a picked vow fulfilled meanwhile scores nothing — and no journal track stands in for it', async () => {
    const interp = fulfil({ moveTargetId: 'v1', moveTarget: 'Rescue Dani' });
    const info = await enrichProgressTicks(interp, {
      readAllVows: async () => [{ ...shared('pc1', 'v1'), completed: true }],
      listTracks: async () => [{ id: 'j1', type: 'vow', label: 'Rescue Dani', rank: 'formidable', ticks: 40, completed: false }],
      rollerActorId: 'pc1',
    });
    expect(info).toMatchObject({ ticks: 0, trackId: null });
  });

  it('several of the roller\'s vows open: nothing scored — the pipeline asks which vow first', async () => {
    const interp = fulfil();
    const info = await enrichProgressTicks(interp, {
      readAllVows: async () => [shared('pc1', 'v1'), { ...shared('pc1', 'bg'), name: 'Background Vow', vowId: 'vid-bg' }],
      listTracks: async () => [{ id: 'j1', type: 'vow', label: 'Old journal vow', rank: 'formidable', ticks: 40, completed: false }],
      rollerActorId: 'pc1',
    });
    expect(info).toMatchObject({ ticks: 0, trackId: null });
  });
});


// ─────────────────────────────────────────────────────────────────────────────
// enrichBondedDevelop — a bonded Develop Your Relationship rolls +rank
// (issue #314 Q06: the schema lists no stat, so the pipeline rolled +0)
// ─────────────────────────────────────────────────────────────────────────────

describe('enrichBondedDevelop', () => {
  const vega  = { _id: 'rec-vega',  __hostId: 'npc-vega',  name: 'Vega',  rank: 'epic',      bonded: true,  active: true };
  const sable = { _id: 'rec-sable', __hostId: 'npc-sable', name: 'Sable', rank: 'dangerous', bonded: false, active: true };
  const deps  = { listConnections: async () => [vega, sable] };
  const develop = (over = {}) => ({ moveId: 'develop_your_relationship', statUsed: null, statValue: 0, adds: 0, moveTarget: null, moveTargetId: null, ...over });

  it("a picker's host id resolves the bonded connection: the rank is the stat, worth its adds", async () => {
    const interp = develop({ moveTargetId: 'npc-vega' });
    const res = await enrichBondedDevelop(interp, deps);
    expect(res).toMatchObject({ bonded: true, adds: 5 });
    expect(interp).toMatchObject({ statUsed: 'epic', statValue: 5, moveTargetId: 'npc-vega', moveTarget: 'Vega' });
  });

  it('a typed name resolves it too, and stamps the host id for the branch after the roll', async () => {
    const interp = develop({ moveTarget: 'vega' });
    await enrichBondedDevelop(interp, deps);
    expect(interp).toMatchObject({ statUsed: 'epic', statValue: 5, moveTargetId: 'npc-vega', moveTarget: 'Vega' });
  });

  it('an un-bonded connection leaves the stat alone — its development is no roll', async () => {
    const interp = develop({ moveTargetId: 'npc-sable' });
    const res = await enrichBondedDevelop(interp, deps);
    expect(res).toMatchObject({ bonded: false, adds: 0 });
    expect(interp).toMatchObject({ statUsed: null, statValue: 0, moveTargetId: 'npc-sable', moveTarget: 'Sable' });
  });

  it('no connection resolves (an unknown name, two bonded to fall back on): nothing changes', async () => {
    const rook = { ...sable, _id: 'rec-rook', __hostId: 'npc-rook', name: 'Rook', bonded: true };
    const interp = develop({ moveTarget: 'Nobody' });
    const res = await enrichBondedDevelop(interp, { listConnections: async () => [vega, rook] });
    expect(res).toEqual({ connection: null, bonded: false, adds: 0 });
    expect(interp).toMatchObject({ statUsed: null, statValue: 0, moveTargetId: null, moveTarget: 'Nobody' });
  });

  it('an unknown name with one bonded connection falls back to it, as selectConnection always has', async () => {
    const interp = develop({ moveTarget: 'Nobody' });
    await enrichBondedDevelop(interp, deps);
    expect(interp).toMatchObject({ statUsed: 'epic', statValue: 5, moveTargetId: 'npc-vega', moveTarget: 'Vega' });
  });

  it('a stat the interpreter guessed gives way to the rank', async () => {
    const interp = develop({ moveTargetId: 'npc-vega', statUsed: 'heart', statValue: 2 });
    await enrichBondedDevelop(interp, deps);
    expect(interp).toMatchObject({ statUsed: 'epic', statValue: 5 });
  });

  it('every other move is left as it is', async () => {
    const interp = { moveId: 'test_your_relationship', statUsed: 'heart', statValue: 2, moveTarget: 'Vega' };
    expect(await enrichBondedDevelop(interp, deps)).toBeNull();
    expect(interp).toEqual({ moveId: 'test_your_relationship', statUsed: 'heart', statValue: 2, moveTarget: 'Vega' });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// enrichForcedMoveStat — a forced move rolls the stat its narration fits
// (issue #321 U04: every forced move rolled its first listed stat — a forced
// Face Danger always +edge, a forced Heal always +iron)
// ─────────────────────────────────────────────────────────────────────────────

describe('enrichForcedMoveStat', () => {
  const forced = (moveId, statUsed, over = {}) => ({
    moveId, statUsed, statValue: 0, playerNarration: 'I melt into the shadows and slip past the sentries.',
    rationale: 'Move nominated by pacing classifier; player confirmed via suggestion button.', ...over,
  });
  const reads = (statUsed, rationale = 'Slipping past unseen is stealth.') =>
    vi.fn(async () => ({ moveId: 'face_danger', statUsed, rationale }));

  it('a move with several stats rolls the one the stat-only reading picks, and says why', async () => {
    const interpret = reads('shadow');
    const interp = forced('face_danger', 'edge');
    expect(await enrichForcedMoveStat(interp, { interpret })).toBe('shadow');
    expect(interpret).toHaveBeenCalledWith('I melt into the shadows and slip past the sentries.', 'face_danger');
    expect(interp.statUsed).toBe('shadow');
    expect(interp.rationale).toBe('Move nominated by pacing classifier; player confirmed via suggestion button. Slipping past unseen is stealth.');
  });

  it('every forced move whose stat is a choice is read — the examples that always rolled +edge or +iron', async () => {
    for (const [moveId, first, picked] of [
      ['secure_an_advantage', 'edge', 'wits'], ['enter_the_fray', 'edge', 'heart'], ['gain_ground', 'edge', 'iron'],
      ['battle', 'edge', 'shadow'], ['heal', 'iron', 'wits'], ['compel', 'heart', 'shadow'], ['strike', 'iron', 'edge'],
    ]) {
      const interp = forced(moveId, first);
      await enrichForcedMoveStat(interp, { interpret: reads(picked) });
      expect(interp.statUsed, moveId).toBe(picked);
    }
  });

  it('no Claude key (no interpreter): the listed stat stays', async () => {
    const interp = forced('face_danger', 'edge');
    expect(await enrichForcedMoveStat(interp, { interpret: null })).toBeNull();
    expect(interp.statUsed).toBe('edge');
  });

  it('nothing to read — a progress or no-roll move, or "whichever is higher" — makes no reading', async () => {
    const interpret = reads('wits');
    for (const [moveId, statUsed] of [
      ['take_decisive_action', null], ['reach_a_milestone', null], ['endure_harm', 'health'], ['endure_stress', 'spirit'],
    ]) {
      const interp = forced(moveId, statUsed);
      expect(await enrichForcedMoveStat(interp, { interpret }), moveId).toBeNull();
      expect(interp.statUsed, moveId).toBe(statUsed);
    }
    expect(interpret).not.toHaveBeenCalled();
  });

  it('one stat to roll: read for its stakes alone (issue #362 D11), the listed stat kept', async () => {
    for (const [moveId, statUsed] of [['gather_information', 'wits'], ['swear_an_iron_vow', 'heart']]) {
      const interpret = reads('shadow');
      const interp = forced(moveId, statUsed);
      expect(await enrichForcedMoveStat(interp, { interpret }), moveId).toBeNull();
      expect(interpret, moveId).toHaveBeenCalledTimes(1);
      expect(interp.statUsed, moveId).toBe(statUsed);
    }
  });

  it('an Enter the Fray its card named no foe takes the reading\'s foe and rank; a foe the card named stands (issue #407, FIGHT-FOE-UNNAMED)', async () => {
    // Long haul 12's a28: the Roll on a27's offer read the line again — "target": "Ashen Wake" — and the fight was begun as "the enemy".
    const interpret = vi.fn(async () => ({ moveId: 'enter_the_fray', statUsed: 'edge', moveTarget: 'Ashen  Wake ', combatRank: 'formidable' }));
    const unnamed = forced('enter_the_fray', 'heart', { moveTarget: null, moveTargetId: null });
    expect(await enrichForcedMoveStat(unnamed, { interpret })).toBe('edge');
    expect(unnamed).toMatchObject({ statUsed: 'edge', moveTarget: 'Ashen Wake', combatRank: 'formidable' });
    const named = forced('enter_the_fray', 'heart', { moveTarget: 'the raider', combatRank: 'dangerous' });
    await enrichForcedMoveStat(named, { interpret });
    expect(named).toMatchObject({ moveTarget: 'the raider', combatRank: 'dangerous' });
    const byId = forced('enter_the_fray', 'heart', { moveTarget: null, moveTargetId: 'track-cutter' });
    await enrichForcedMoveStat(byId, { interpret });
    expect(byId.moveTarget).toBeNull();
    // Another move's target is its card's: a forced Face Danger takes none from its reading.
    const other = forced('face_danger', 'edge', { moveTarget: null });
    await enrichForcedMoveStat(other, { interpret: vi.fn(async () => ({ statUsed: 'wits', moveTarget: 'the sentries', combatRank: 'extreme' })) });
    expect(other).toMatchObject({ statUsed: 'wits', moveTarget: null });
    expect(other.combatRank).toBeUndefined();
  });

  it('a stat the move does not list keeps the listed one', async () => {
    const interp = forced('compel', 'heart');
    expect(await enrichForcedMoveStat(interp, { interpret: reads('wits') })).toBeNull();
    expect(interp.statUsed).toBe('heart');
  });

  it('a failed reading keeps the listed stat and says so', async () => {
    expectConsoleError(/reading the line failed/);
    const interp = forced('face_danger', 'edge');
    const interpret = vi.fn(async () => { throw new Error('overloaded'); });
    expect(await enrichForcedMoveStat(interp, { interpret })).toBeNull();
    expect(interp.statUsed).toBe('edge');
  });
});
