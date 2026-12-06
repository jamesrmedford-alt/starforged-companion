/**
 * FLW14.1 · ORACLE-FOLLOWUP-XCARD-INTERRUPT-DROPS-PLAN-REQUESTS — fifteenth bug audit probe
 * (INCOMPLETE-FIX of XCARD-PAUSED-NARRATION-PLAN-REQUESTS)
 *
 * Scenario: a Pay the Price oracle roll reveals "A new enemy is revealed".
 * narrateOracleFollowup rolls the enemy's hidden Role/Goal/Disposition once
 * and asks the narration to decide a threat plan (extras.planRequests). While
 * the call is in flight a player plays the X-Card.
 *
 * Correct: like narrateResolution and narrateRound on the same exit, the
 *   interrupted follow-up files the plan request with its rolls alone, so the
 *   enemy has a plan waiting for the next narration.
 * Today:   the interrupted exit returns forgetInterruptedOracleResult(...)
 *   and files nothing; the rolls vanish and no plan exists.
 *
 * Real path: narrateOracleFollowup (narrator.js) -> priceRevealsNewEnemy,
 *   planRequestsFromSeeds, xCard.interrupted, fileUnansweredPlanRequests.
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';
import { simulateTable, USERS } from '../../helpers/multiClient.js';
import {
  NARRATION_MODEL, resetSkeletonTable, gmOf, plansOf, narrationCallsOf, playXCard,
} from '../../helpers/skeletonTable.js';

let table;
let restore;
beforeAll(async () => { table = await simulateTable({ users: [USERS.GM, USERS.P1, USERS.P2] }); }, 30_000);
afterAll(() => table?.teardown());
beforeEach(async () => { restore = await resetSkeletonTable(table); });
afterEach(() => restore?.());

const isNarration = (call) => call.model === NARRATION_MODEL;
const MODULE_ID = 'starforged-companion';

function followupArgs(rolledLine) {
  return (state) => ({
    kind: 'pay_the_price', oracleName: 'Pay the Price', rolledLine, campaignState: state, speakerActorId: 'pc-kira',
  });
}

async function runFollowup(rolledLine, { xCardMidReply }) {
  const { narrateOracleFollowup } = await gmOf(table).import('../../src/narration/narrator.js');
  const held = xCardMidReply ? table.script.hold(isNarration) : null;
  const pending = gmOf(table).run(() => narrateOracleFollowup(
    followupArgs(rolledLine)(foundry.utils.deepClone(game.settings.get(MODULE_ID, 'campaignState')))));
  if (held) {
    await held.arrived;
    await table.settle();
    await playXCard(table);
    held.release();
  }
  const result = await pending;
  for (let i = 0; i < 3; i += 1) { await table.settle(); await table.drain(); }
  return result;
}

describe('FLW14.1 oracle follow-up interrupted by the X-Card', () => {
  it('control: an uninterrupted follow-up whose price reveals no enemy files no plan and posts', async () => {
    table.replies = () => ({ prose: 'The hull groans.', sidecar: { newTruths: [], stateChanges: [] } });
    const result = await runFollowup('d100 = 12 -> You lose something of value', { xCardMidReply: false });
    expect(narrationCallsOf(table)).toHaveLength(1);
    expect(typeof result).toBe('string');
    expect(plansOf(table)).toEqual([]);
  }, 60_000);

  it('control: a new-enemy price interrupted while the reply is on its way discards the reply', async () => {
    const result = await runFollowup('d100 = 50 -> A new enemy is revealed', { xCardMidReply: true });
    expect(narrationCallsOf(table)).toHaveLength(1);
    expect(result).toBeNull();
  }, 60_000);

  it('a new-enemy price interrupted mid-reply files its plan request with its rolls alone', async () => {
    await runFollowup('d100 = 50 -> A new enemy is revealed', { xCardMidReply: true });
    const plans = plansOf(table);
    expect(plans.map(p => p.kind)).toEqual(['threat']);
    expect(plans[0].oracleSeeds.some(s => s.startsWith('Character Role: '))).toBe(true);
  }, 60_000);
});
