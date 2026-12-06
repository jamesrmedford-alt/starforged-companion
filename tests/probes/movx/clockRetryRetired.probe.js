/**
 * MOVX04.1 · CLOCK-RETRY-ADVANCE-IGNORES-RETIRED — fifteenth bug audit probe
 *
 * Scenario: Begin a Session rolled YES for campaign clock C (3/4) but the world
 * write was refused, so the result carries saved:false and filled 4. Before the
 * GM presses Retry, C is retired (retireClock: active:false, kept on the list).
 *
 * Correct: a retired clock is out of play ("an inactive clock is skipped by
 *   every automatic advance", clocks.js retireClock doc; decisions.md T03).
 *   The Retry leaves it at 3/4 and names it as skipped/missing.
 * Today:   applyClockAdvances finds the clock by id only, never looks at
 *   `active`, sets filled to 4 on the retired clock and reports it applied
 *   (a full clock also queues its trigger vignette).
 *
 * Real path: advanceCampaignClocksForBeginSession (refused write) ->
 *   retireClock -> applyClockAdvances (index.js runPayoffStep "clocks" Retry).
 */

import { vi, describe, it, expect, beforeEach } from 'vitest';

vi.mock('../../../src/oracles/roller.js', () => ({
  rollYesNo: vi.fn(),
}));

import { rollYesNo } from '../../../src/oracles/roller.js';
import { advanceCampaignClocksForBeginSession, applyClockAdvances, retireClock } from '../../../src/clocks/clocks.js';

const KEY = 'starforged-companion.campaignState';
const stored = () => game.settings.get('starforged-companion', 'campaignState').clocks;

function seed() {
  game.settings._store.set(KEY, { clocks: [
    { _id: 'a', name: 'Countdown', type: 'campaign', segments: 4, filled: 3, active: true, advanceOdds: 'likely' },
  ] });
}

beforeEach(() => {
  game.settings._store.clear();
  vi.clearAllMocks();
});

describe('MOVX04.1 — Retry of a refused session-start advance leaves a retired clock alone', () => {
  it('control: an active clock takes the recorded fill on Retry', async () => {
    seed();
    rollYesNo.mockReturnValue({ answer: 'yes', roll: 30 });
    vi.spyOn(game.settings, 'set').mockRejectedValueOnce(new Error('refused'));
    const [r] = await advanceCampaignClocksForBeginSession();
    expect(r).toMatchObject({ _id: 'a', advanced: true, filled: 4, saved: false });
    const res = await applyClockAdvances([{ _id: 'a', filled: r.filled }]);
    expect(res.applied).toHaveLength(1);
    expect(stored()[0].filled).toBe(4);
  });

  it('a clock retired after the refused write is not filled by the Retry', async () => {
    seed();
    rollYesNo.mockReturnValue({ answer: 'yes', roll: 30 });
    const setSpy = vi.spyOn(game.settings, 'set').mockRejectedValueOnce(new Error('refused'));
    const [r] = await advanceCampaignClocksForBeginSession();
    expect(r).toMatchObject({ saved: false, filled: 4 });
    setSpy.mockRestore();

    await retireClock('a');
    expect(stored()[0].active, 'retired (setup)').toBe(false);

    const res = await applyClockAdvances([{ _id: 'a', filled: r.filled }]);

    // Fails today: filled is 4 and applied has the retired clock.
    expect(stored()[0].filled, 'the retired clock stays at 3').toBe(3);
    expect(res.applied, 'nothing applied to a retired clock').toEqual([]);
  });
});
