/* global makeTestActor */
/**
 * FLW06.1 · BURN-IMPROVE-MAKE-CONNECTION-TARGET-LOST — fifteenth bug audit probe
 *
 * Scenario: a player's Make a Connection against a known NPC ("Sable Ortiz")
 * misses; the card's burn / improve state carries the interpreter's target
 * (`move.moveTarget`, movePipeline.js moveContext). The GM burns momentum or
 * improves the result; the hit is re-narrated through the narrator the hook
 * was registered with (index.js narrateUpgradedResolution).
 *
 * Correct: the re-narration is told the move's target, so a narration naming
 *   two known NPCs still connects Sable (KNOWN-NPC-CONNECTION-NO-TARGET).
 * Today:   renarrateUpgrade hands the narrator only { speakerActorId,
 *   upgradeOf, kind }; the upgraded resolution's playerNarration is the
 *   placeholder and carries no moveTarget; index.js narrateUpgradedResolution
 *   calls narrateResolution with { speakerActorId } alone, so targetName is
 *   null and "several" NPCs means no connection, only a GM whisper.
 *
 * Real path: applyBurnFromRelay / applyImproveFromRelay -> renarrateUpgrade
 * (resultUpgrade.js) -> the registered narrate hook.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { applyBurnFromRelay, registerBurnMomentumHook } from '../../../src/moves/burnMomentum.js';
import { applyImproveFromRelay, registerImproveResultHook } from '../../../src/moves/improveResult.js';
import { invalidateActorCache } from '../../../src/character/actorBridge.js';

const MODULE_ID = 'starforged-companion';
const GM_CTX = { requesterId: 'gm-1', requester: { id: 'gm-1', isGM: true }, requesterIsGM: true, local: true };
const ORIGINAL = { momentumChange: 0, healthChange: 0, spiritChange: 0, supplyChange: 0 };

function installPc() {
  const pc = makeTestActor({ id: 'pc-roller', type: 'character', name: 'Kira', hasPlayerOwner: true,
    system: { momentum: { value: 8, max: 10, min: -6, resetValue: 2 } } });
  game.actors._set('pc-roller', pc);
  invalidateActorCache('pc-roller');
}

function makeCard(flags) {
  const msg = {
    id: 'm1', content: '<div class="sf-move-card"></div>', flags: { [MODULE_ID]: flags },
    update: vi.fn(async (changes) => {
      for (const [path, val] of Object.entries(changes)) {
        if (path === 'content') { msg.content = val; continue; }
        const parts = path.split('.');
        let t = msg;
        for (let i = 0; i < parts.length - 1; i++) t = (t[parts[i]] ??= {});
        t[parts.at(-1)] = val;
      }
    }),
  };
  game.messages = { contents: [msg], get: (id) => (id === 'm1' ? msg : null) };
}

const MOVE = { moveTarget: 'Sable Ortiz', moveTargetId: null, combatRank: null, expeditionRank: null };
const narrate = vi.fn(async () => {});
const targetTold = () => {
  const [resolution, , options] = narrate.mock.calls[0];
  return options?.moveTarget ?? resolution?.moveTarget ?? null;
};

beforeEach(() => {
  game.actors._reset();
  game.settings._store.clear();
  game.settings._store.set(`${MODULE_ID}.campaignState`, { currentSessionId: 's1' });
  ChatMessage._reset();
  narrate.mockClear();
  registerBurnMomentumHook({ narrate });
  registerImproveResultHook({ narrate });
  installPc();
});

const burnFlags = (move) => ({ burn: {
  canBurn: true, challengeDice: [2, 6], momentum: 7, outcomeMomentum: 0, markedImpactCount: 0,
  moveId: 'make_a_connection', originalOutcome: 'miss', originalConsequences: ORIGINAL, previewOutcome: 'strong_hit',
  originalApplied: true, actorId: 'pc-roller', resolutionId: null, ptpReversals: null, move,
} });
const improveFlags = (move) => ({ improve: {
  canImprove: true, improveTo: 'weak_hit', moveId: 'make_a_connection', isMatch: false,
  originalOutcome: 'miss', originalConsequences: ORIGINAL, originalApplied: true,
  actorId: 'pc-roller', resolutionId: null, assetId: null, abilityIndex: null,
  assetName: 'Fugitive', abilityName: '', hasClock: false, clockMax: 4, consumed: false, move,
} });

describe('Burn / Improve re-narration of a Make a Connection keeps the move target', () => {
  it('control: the burn re-narrates the upgraded hit for the burning PC', async () => {
    makeCard(burnFlags(MOVE));
    expect(await applyBurnFromRelay({ messageId: 'm1' }, GM_CTX)).toEqual({ applied: true });
    const [resolution, , options] = narrate.mock.calls[0];
    expect(resolution.moveId).toBe('make_a_connection');
    expect(resolution.outcome).toBe('strong_hit');
    expect(options.speakerActorId).toBe('pc-roller');
  });

  it('Burn Momentum hands the narrator the move target (Sable Ortiz)', async () => {
    makeCard(burnFlags(MOVE));
    await applyBurnFromRelay({ messageId: 'm1' }, GM_CTX);
    expect(targetTold()).toBe('Sable Ortiz');
  });

  it('Improve Result hands the narrator the move target (Sable Ortiz)', async () => {
    makeCard(improveFlags(MOVE));
    expect(await applyImproveFromRelay({ messageId: 'm1' }, GM_CTX)).toEqual({ applied: true });
    expect(targetTold()).toBe('Sable Ortiz');
  });
});
