/* global expectConsoleError */
/**
 * NAR04.1 · ORACLE-FOLLOWUP-CARD-POST-FAIL-AFTER-SIDECAR — fifteenth bug audit probe
 *
 * Scenario: a decided threat plan is in the scene with two escalation steps. A
 * chosen complication's oracle follow-up is narrated: the narrator replies, the
 * sidecar is applied (the plan's first step is marked played), and then the
 * ChatMessage.create for the narration card is refused.
 *
 * Correct: the table is not left with a step marked played that nobody was told:
 *   either the step is not left done (undone or deferred), or the table gets a
 *   notice that the narration failed (narratePacedInput/narrateRound post a
 *   fallback card for the same failure).
 * Today:   the step stays done, no card and no notice are posted; the catch only
 *   console.errors and returns null.
 *
 * Real path: narrateOracleFollowup (src/narration/narrator.js) →
 *   applyNarratorSidecar (reveals: stepReveals) → postOracleNarrationCard.
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';
import { simulateTable, USERS } from '../../helpers/multiClient.js';
import {
  MODULE_ID, resetSkeletonTable, gmOf, plansOf, onGm, moveResolution, narrateMoveOn,
} from '../../helpers/skeletonTable.js';
import { failWrites } from '../../helpers/faults.js';
import { withPayThePriceSeed } from '../../../src/moves/resolver.js';

let table;
let restore;
beforeAll(async () => { table = await simulateTable({ users: [USERS.GM, USERS.P1] }); }, 30_000);
afterAll(() => table?.teardown());
beforeEach(async () => { restore = await resetSkeletonTable(table); });
afterEach(() => restore?.());

async function decidedThreat() {
  table.replies = (call) => {
    const ref = /- id (plan-[\w-]+-enemy):/.exec(call.system ?? '')?.[1];
    return { prose: 'An escort detaches from the dark.', sidecar: { newTruths: [], stateChanges: [],
      ...(ref ? { plans: [{ id: ref, subject: 'the escort', truth: 'A Keeper drone collecting names.',
        escalation: ['It asks again, closer', 'It seals the corridor'], clues: ['A pulse that counts down'] }] } : {}) } };
  };
  await narrateMoveOn(table, moveResolution({ oracleSeeds: withPayThePriceSeed(null, 'face_danger', 'A new enemy is revealed') }));
  return plansOf(table).find(p => p.kind === 'threat');
}

async function followup() {
  const { narrateOracleFollowup } = await gmOf(table).import('../../src/narration/narrator.js');
  table.replies = () => ({ prose: 'The drone turns toward you.', sidecar: { newTruths: [], stateChanges: [] } });
  return onGm(table, () => narrateOracleFollowup({
    kind: 'complication', oracleName: 'Complication at destination', rolledLine: '', scope: 'destination',
    campaignState: game.settings.get(MODULE_ID, 'campaignState'), speakerActorId: null,
  }));
}

describe('NAR04.1 — an oracle follow-up whose card cannot post does not strand its plan step', () => {
  it('control: with the card posting, the step is marked played and the card is posted', async () => {
    const plan = await decidedThreat();
    const text = await followup();
    expect(text).toContain('The drone turns toward you.');
    expect(table.cards(f => f.oracleNarrationCard === true)).toHaveLength(1);
    expect(plansOf(table).find(p => p.id === plan.id).escalation[0].done).toBe(true);
  }, 60_000);

  it('the narration card refused: the step is not left played unannounced, or the table is told', async () => {
    const plan = await decidedThreat();
    expectConsoleError(/narrateOracleFollowup failed/);
    const before = table.cards(() => true).length;
    const refuse = failWrites(table, (w) => w.kind === 'message.create' && w.data?.flags?.[MODULE_ID]?.oracleNarrationCard === true);
    const text = await followup();
    refuse.off();
    expect(refuse.refused).toBe(1);
    expect(text).toBeNull();
    const done = plansOf(table).find(p => p.id === plan.id).escalation[0].done;
    const notices = table.cards(() => true).length - before;
    // Correct: step not done, OR a notice reached the table.
    expect(done === false || notices > 0, `step done=${done}, cards posted after failure=${notices}`).toBe(true);
  }, 60_000);
});
