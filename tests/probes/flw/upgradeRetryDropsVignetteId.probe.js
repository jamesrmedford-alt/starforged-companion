/**
 * FLW11.1 · UPGRADE-RETRY-DROPS-VIGNETTE-NARRATION-ID — fifteenth bug audit probe
 * (INCOMPLETE-FIX of issue #364 PLAN-CLOCK-BURN-AFTER-LATER-PRICE)
 *
 * Scenario: a plan clock was filled by price A (trigger vignette V1), then
 * filled again by price B (V2). The player burns on A's move; revertPayThePrice
 * builds a tensionClocks step carrying vignetteNarrationId V1. The world
 * refuses the clock write, so the step lands on the GMs' Retry card, whose
 * record is built by upgradeStepRecord (index.js payoff step record).
 *
 * Correct: the Retry record keeps each clock's vignetteNarrationId, so
 *   retryUpgradeStep strikes V1 (its validator already accepts the field).
 * Today:   upgradeStepRecord copies only {_id, name, triggered}; the id is
 *   dropped and Retry falls back to the clock's standing stamp V2.
 *
 * Real path: revertPayThePrice -> applyUpgradeStep failure -> index.js
 *   upgradeStepRecord(f) -> retryUpgradeStep -> applyUpgradeStep.
 */
import { describe, it, expect } from 'vitest';
import { upgradeStepRecord } from '../../../src/moves/resultUpgrade.js';

describe('FLW11.1 upgradeStepRecord keeps the trigger vignette id of a clock step', () => {
  it('control: the record keeps _id, name, triggered and kind', () => {
    const r = upgradeStepRecord({ effect: 'tensionClocks', kind: 'burn',
      clocks: [{ _id: 'c1', name: 'x', triggered: true }] });
    expect(r.clocks).toEqual([{ _id: 'c1', name: 'x', triggered: true }]);
    expect(r.kind).toBe('burn');
  });

  it('a triggered clock keeps its vignetteNarrationId on the Retry record', () => {
    const r = upgradeStepRecord({ effect: 'tensionClocks', kind: 'burn',
      clocks: [{ _id: 'c1', name: 'x', triggered: true, vignetteNarrationId: 'v1' }] });
    expect(r.clocks[0].vignetteNarrationId).toBe('v1');
  });
});
