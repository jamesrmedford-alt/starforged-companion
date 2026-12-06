/* global makeTestActor, game */
/**
 * IDX05.2 · RETRY-LEGACY-NO-CAUSE-ATTRIBUTION — fifteenth bug audit probe
 *
 * Scenario: Fulfil Your Vow's Quests-legacy write was refused, so the GMs got a
 * payoff failure card with a `legacy` step (track quests, 4 ticks) for Kira's
 * vow. The GM presses Retry; the shared track is saved and mirrored onto the
 * sheets of Kira and Ren.
 *
 * Correct: as on the first attempt (index.js settleFulfilPayoff:
 *   runLegacyStep("quests", ticks, { cause: recordCause({kind:"move",
 *   move:"fulfill_your_vow", res}), creditedTo: actorId })) the roller's sheet
 *   write carries the move's cause, so the session record tells the mark as
 *   Fulfil Your Vow's on Kira's sheet (LEGACY-MARK-REACHES-NO-VIEW).
 * Today:   retryPayoffSteps -> runPayoffStep case "legacy" calls
 *   runLegacyStep(s.track, ticks) with no mark: every sheet write is the
 *   mirror's, which every view of the record drops.
 *
 * Real path: retryPayoffSteps (card.actorId = the roller) -> runPayoffStep ->
 *   runLegacyStep -> writeLegacyTicks -> payLegacyMark -> mirrorLegacyToSheets.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';

vi.mock('../../../src/moves/interpreter.js', () => ({ interpretMove: vi.fn() }));
vi.mock('../../../src/pacing/router.js', () => ({ routePacedInput: vi.fn() }));

import { retryPayoffSteps } from '../../../src/index.js';

const MODULE_ID = 'starforged-companion';

function pc(id, name) {
  const actor = makeTestActor({ id, name, type: 'character', system: { legacies: { quests: 0, bonds: 0, discoveries: 0 } } });
  actor.update = vi.fn(async (changes, options) => {
    for (const [k, v] of Object.entries(changes)) {
      const parts = k.split('.');
      let at = actor;
      for (const p of parts.slice(0, -1)) at = (at[p] ??= {});
      at[parts.at(-1)] = v;
    }
    return actor;
  });
  return actor;
}

let kira, ren;
beforeEach(() => {
  game.actors._reset();
  game.settings._store.clear();
  game.user = { isGM: true, id: 'gm-1' };
  game.users._set([{ id: 'gm-1', isGM: true, active: true }]);
  game.settings._store.set(`${MODULE_ID}.campaignState`, { legacyTracks: {}, characterIds: [], shipIds: [] });
  kira = pc('pc-kira', 'Kira');
  ren = pc('pc-ren', 'Ren');
  game.actors._set('pc-kira', kira);
  game.actors._set('pc-ren', ren);
});

const card = () => ({ source: 'fulfil', actorId: 'pc-kira', vowName: 'Find the Archive', outcome: 'strong_hit',
  steps: [{ step: 'legacy', track: 'quests', ticks: 4 }] });

describe('a Retry of a failed legacy step keeps its attribution', () => {
  it('control: the Retry marks the shared track and mirrors it onto both sheets', async () => {
    await retryPayoffSteps(card());
    expect(kira.update).toHaveBeenCalled();
    expect(ren.update).toHaveBeenCalled();
    expect(kira.system.legacies.quests).toBe(4);
    expect(ren.system.legacies.quests).toBe(4);
  });

  it("the roller's sheet write carries the move's cause", async () => {
    await retryPayoffSteps(card());
    const opts = kira.update.mock.calls.find(c => 'system.legacies.quests' in c[0])?.[1];
    expect(opts?.[MODULE_ID]?.recordCause?.kind, 'cause kind on the roller\'s write').toBe('move');
    expect(opts?.[MODULE_ID]?.recordCause?.move).toBe('fulfill_your_vow');
  });
});
