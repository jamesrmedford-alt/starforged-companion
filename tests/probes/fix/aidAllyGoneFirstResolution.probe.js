/* global makeTestActor */
/**
 * FIX19.1 · AID-ALLY-GONE-FIRST-RESOLUTION-MOMENTUM-TO-ROLLER — fifteenth bug audit probe
 * (INCOMPLETE-FIX of AID-ALLY-GONE-BENEFIT-TO-ROLLER)
 *
 * Scenario: Player A rolls Aid Your Ally on B. The move is interpreted with
 * targets.allyActorId = B; during the confirm dialog and narrator call B's
 * actor is deleted. The hit has consequences.beneficiary 'ally', momentum +2.
 *
 * Correct: decisions.md "A benefit for a character who is gone goes to nobody":
 *   the roller's momentum is untouched (the share is nobody's).
 * Today:   persistResolution looks the ally up, gets null, skips the ally
 *   branch, leaves meterChanges.momentum set, and writes it to the roller.
 *
 * Real path: persistResolution (movePipeline's gated persist after narration).
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { persistResolution } from '../../../src/moves/persistResolution.js';

const pc = (id, momentum = 2) => makeTestActor({
  id, type: 'character', hasPlayerOwner: true,
  system: { momentum: { value: momentum, max: 10, min: -6, resetValue: 2 } },
});
const res = () => ({
  _id: 'res-1', moveId: 'aid_your_ally', moveName: 'Aid Your Ally', statUsed: 'heart', statValue: 2,
  adds: 0, actionDie: 4, actionScore: 6, challengeDice: [2, 3], outcome: 'strong_hit', outcomeLabel: 'Strong Hit',
  isMatch: false, isProgressMove: false, momentumBurned: false, momentumBurnedFrom: 0,
  consequences: { beneficiary: 'ally', momentumChange: 2, healthChange: 0, spiritChange: 0, supplyChange: 0 },
});
const momentumOf = (a) => a._updateHistory.map(h => h['system.momentum.value']).filter(v => v !== undefined).at(-1);

beforeEach(() => {
  game.actors._reset();
  game.user.character = null;
  game.settings._store.clear();
});

describe('Aid Your Ally first resolution with the ally deleted', () => {
  it('control: a living ally gets the momentum and the roller gets none', async () => {
    const a = pc('pc-a'), b = pc('pc-b');
    game.actors._set('pc-a', a); game.actors._set('pc-b', b);
    await persistResolution(res(), { currentSessionId: 's' }, 'pc-a', { allyActorId: 'pc-b' });
    expect(momentumOf(b)).toBe(4);
    expect(momentumOf(a)).toBeUndefined();
  });

  it('a deleted ally: the roller does not receive the ally\'s momentum', async () => {
    const a = pc('pc-a');
    game.actors._set('pc-a', a);
    await persistResolution(res(), { currentSessionId: 's' }, 'pc-a', { allyActorId: 'gone-id' });
    // Fails today: 4 — the roller took the ally's +2.
    expect(momentumOf(a)).toBeUndefined();
  });
});
