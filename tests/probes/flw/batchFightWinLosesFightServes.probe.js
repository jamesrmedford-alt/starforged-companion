/**
 * FLW04.2 · BATCH-FIGHT-WIN-LOSES-FIGHTSERVES — fifteenth bug audit probe
 *
 * Scenario: Take Decisive Action (or Battle) ends a fight linked to a vow with
 * a hit, in Batch Mode. The pipeline's applyOutcomeEffects (index.js) sets
 * `resolution.fightServes = {vowId, vowName}` and `resolution.endingTrackIds`
 * on the live resolution. The batch driver then keeps the round entry's
 * narration input as `narrationInputFrom(resolution, relevance)`.
 *
 * Correct: the narration input carries `fightServes` (as it does
 * `endingTrackIds`), so roundWhoVowDecisions -> vowPlanOwedFor(e.input) sees
 * the winning blow as the vow's first milestone and asks for the plan.
 * Today:   narrationInputFrom copies a fixed field list with no `fightServes`;
 * the entry's input loses it and vowPlanOwedFor's `served` is null.
 *
 * Real path: batch/driver.js rolledInfoFrom / acceptRoundUpgrade / joinSheetRoll
 * -> movePipeline.narrationInputFrom -> narrator.js roundWhoVowDecisions
 * -> vowPlanOwedFor (resolution?.fightServes).
 */

import { describe, it, expect } from 'vitest';
import { narrationInputFrom } from '../../../src/moves/movePipeline.js';

const winningBlow = (over = {}) => ({
  _id: 'res-1', moveId: 'take_decisive_action', moveName: 'Take Decisive Action',
  outcome: 'strong_hit', outcomeLabel: 'Strong Hit',
  endingTrackIds: ['fight-1'],
  fightServes: { vowId: 'vid-kira', vowName: 'Find who is raiding the lanes' },
  ...over,
});

describe('narrationInputFrom keeps what a fight win owes its narration', () => {
  it('control: the ending track ids ride the narration input', () => {
    const input = narrationInputFrom(winningBlow());
    expect(input.endingTrackIds).toEqual(['fight-1']);
    expect(input.moveId).toBe('take_decisive_action');
  });

  it('a fight win that serves a vow keeps fightServes on the narration input', () => {
    const input = narrationInputFrom(winningBlow());
    expect(input.fightServes).toEqual({ vowId: 'vid-kira', vowName: 'Find who is raiding the lanes' });
  });

  it('a Battle win keeps fightServes too (the upgrade path builds its input the same way)', () => {
    const input = narrationInputFrom(winningBlow({ moveId: 'battle', moveName: 'Battle' }));
    expect(input.fightServes?.vowId).toBe('vid-kira');
  });
});
