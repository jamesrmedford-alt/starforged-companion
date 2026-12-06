/**
 * FIX13.1 · PLAN-CLOCK-STUCK-FULL-LOOP-ABORT — fifteenth bug audit probe
 * (INCOMPLETE-FIX of AC08 PLAN-CLOCK-STUCK-FULL)
 *
 * Scenario: two hidden-plan tension clocks A and B each sit one segment short
 * of full. One Pay the Price fills both, so justTriggered = [A, B]. The
 * narrator answers A's vignette, then the world refuses A's card post
 * (ChatMessage.create rejects).
 *
 * Correct: every triggered plan clock whose vignette did not reach the table is
 *   re-armed one short of full (AC08), B included: its step is still owed and
 *   the next price plays it.
 * Today:   the rejection leaves advanceClocksOnPayThePrice's for-loop and lands
 *   in the outer catch, which only warns. B is never narrated, so
 *   narrateClockAdvancement's finally (the only re-arm site) never runs for it:
 *   B stays full, turned by no later price, holding a plan-clock slot.
 *
 * Real path: advanceClocksOnPayThePrice (payThePriceClocks.js) -> loop over
 *   justTriggered -> narrateClockAdvancement -> ChatMessage.create.
 */

/* global expectConsoleError */
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';
import { simulateTable, USERS } from '../../helpers/multiClient.js';
import { failWrites } from '../../helpers/faults.js';
import {
  MODULE_ID, resetSkeletonTable, gmOf, plansOf, onGm, narrateMoveOn, moveResolution,
} from '../../helpers/skeletonTable.js';
import { withPayThePriceSeed } from '../../../src/moves/resolver.js';

let table;
let restore;
beforeAll(async () => { table = await simulateTable({ users: [USERS.GM, USERS.P1] }); }, 30_000);
afterAll(() => table?.teardown());
beforeEach(async () => { restore = await resetSkeletonTable(table); });
afterEach(() => restore?.());

const stored = () => gmOf(table).run(() => game.settings.get(MODULE_ID, 'campaignState'));
const clockOf = (id) => (stored().clocks ?? []).find(c => c._id === id);
const isVignetteCard = (w) => w.kind === 'message.create' && w.data?.flags?.[MODULE_ID]?.clockVignetteCard === true;
const plain = () => ({ prose: 'The escort drifts closer and asks again.', sidecar: { newTruths: [], stateChanges: [] } });

/** A decided threat with escalation steps and its pacing clock, `filled` segments in. */
async function decidedThreat(subject, filled) {
  const known = new Set(plansOf(table).map(p => p.id));
  table.replies = (call) => {
    const ref = /- id (plan-[\w-]+-enemy):/.exec(call.system ?? '')?.[1];
    return { prose: 'An escort detaches from the dark.', sidecar: { newTruths: [], stateChanges: [],
      ...(ref && !known.has(ref) ? { plans: [{ id: ref, subject, truth: 'A Keeper drone collecting names.',
        escalation: ['It asks again, closer', 'It seals the corridor'], clues: ['A pulse that counts down'] }] } : {}) } };
  };
  await narrateMoveOn(table, moveResolution({ oracleSeeds: withPayThePriceSeed(null, 'face_danger', 'A new enemy is revealed') }));
  const plan = plansOf(table).find(p => p.kind === 'threat' && !known.has(p.id));
  expect(plan, `plan for ${subject} (setup)`).toBeTruthy();
  const clocks = await gmOf(table).import('../../src/clocks/clocks.js');
  await onGm(table, () => clocks.adjustClockSegments(plan.clockId, filled));
  table.replies = plain;
  return plan;
}

async function payThePrice() {
  const { advanceClocksOnPayThePrice, triggerVignettesSettled } = await gmOf(table).import('../../src/clocks/payThePriceClocks.js');
  return onGm(table, async () => { const r = await advanceClocksOnPayThePrice(); await triggerVignettesSettled(); return r; });
}

describe('FIX13.1 — a refused vignette card must not strand the other plan clocks full', () => {
  it('control: both vignettes post, both clocks played their step and run again', async () => {
    const a = await decidedThreat('the escort', 3);
    const b = await decidedThreat('the pursuers', 3);
    const advanced = await payThePrice();
    expect(advanced.filter(c => c.triggered)).toHaveLength(2);
    expect(table.cards(f => f.clockVignetteCard === true)).toHaveLength(2);
    expect(clockOf(a.clockId)).toMatchObject({ filled: 0 });
    expect(clockOf(b.clockId)).toMatchObject({ filled: 0 });
  }, 90_000);

  it('the first vignette card is refused: the second clock is re-armed, not left full', async () => {
    expectConsoleError(/trigger vignette failed|card post failed/);
    const a = await decidedThreat('the escort', 3);
    const b = await decidedThreat('the pursuers', 3);
    const refused = failWrites(table, isVignetteCard, { times: 1 });
    const advanced = await payThePrice();
    await table.settle(); await table.drain();

    expect(advanced.filter(c => c.triggered).map(c => c._id).sort()).toEqual([a.clockId, b.clockId].sort());
    expect(refused.refused).toBe(1);
    const stuck = [a, b].map(p => clockOf(p.clockId)).filter(c => c.filled >= c.segments).map(c => c.name);
    // Fails today: the second clock is never narrated nor re-armed and stays full.
    expect(stuck, 'plan clocks left full').toEqual([]);
  }, 90_000);
});
