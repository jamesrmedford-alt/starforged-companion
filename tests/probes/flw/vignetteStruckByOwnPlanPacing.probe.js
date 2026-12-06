/**
 * FLW24.2 · VIGNETTE-STRUCK-BY-OWN-PLAN-PACING — fifteenth bug audit probe
 *
 * Scenario: a hidden plan's tension clock fills on a Pay the Price. Its trigger
 * vignette plays the plan's next step; the sidecar's plan write paces the
 * clock back to empty (pacePlanClock, stamped pacedBy = the vignette's own
 * narration id). No Burn Momentum happens.
 *
 * Correct: the vignette card stays live (no burnSuperseded, not struck).
 * Today:   strikeIfRewoundWhilePosting re-reads the clock after the card posts
 *   (clockStillTriggered: filled >= segments); if the clock's own pacing has
 *   emptied it by then the card is struck as burn-superseded.
 *
 *   Timing-dependent: the stub's instant ChatMessage.create hides it; the
 *   probe makes create take a server round trip (as Foundry's does).
 *
 * Real path: advanceClocksOnPayThePrice -> narrateClockAdvancement ->
 *   applyNarratorSidecar -> applyPlanSideData -> paceAfterReveal ->
 *   pacePlanClock; then strikeIfRewoundWhilePosting -> clockStillTriggered.
 */
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';
import { simulateTable, USERS } from '../../helpers/multiClient.js';
import {
  MODULE_ID, resetSkeletonTable, gmOf, plansOf, onGm, moveResolution, narrateMoveOn,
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
const vignettesOf = (clockId) => table.cards(f => f.clockVignetteCard === true && f.clockId === clockId);
const flagsOf = (card) => table.world.message(card._id ?? card.id).flags[MODULE_ID];
const plain = () => ({ prose: 'It happens.', sidecar: { newTruths: [], stateChanges: [] } });

async function decidedThreat(steps = ['It asks again, closer', 'It seals the corridor', 'It calls the Choir']) {
  table.replies = (call) => {
    const ref = /- id (plan-[\w-]+-enemy):/.exec(call.system ?? '')?.[1];
    return { prose: 'An escort detaches from the dark.', sidecar: { newTruths: [], stateChanges: [],
      ...(ref ? { plans: [{ id: ref, subject: 'the escort', truth: 'A Keeper drone collecting names.', escalation: steps }] } : {}) } };
  };
  await narrateMoveOn(table, moveResolution({ oracleSeeds: withPayThePriceSeed(null, 'face_danger', 'A new enemy is revealed') }));
  table.replies = plain;
  return plansOf(table).find(p => p.kind === 'threat');
}
async function setFilled(clockId, n) {
  const clocks = await gmOf(table).import('../../src/clocks/clocks.js');
  const now = clockOf(clockId)?.filled ?? 0;
  await onGm(table, () => clocks.adjustClockSegments(clockId, n - now));
}
async function payThePrice() {
  const { advanceClocksOnPayThePrice } = await gmOf(table).import('../../src/clocks/payThePriceClocks.js');
  return onGm(table, () => advanceClocksOnPayThePrice());
}

/** A real ChatMessage.create is a server round trip: the vignette's card is not "posted" for a while after it is sent. */
let origCreate;
let slowCreate = false;
beforeEach(() => {
  slowCreate = false;
  origCreate = table._createMessage;
  table._createMessage = async function (client, data, options) {
    if (slowCreate && data?.flags?.[MODULE_ID]?.clockVignetteCard) for (let i = 0; i < 300; i++) await Promise.resolve();
    return origCreate.call(this, client, data, options);
  };
});
afterEach(() => { table._createMessage = origCreate; });

describe('FLW24.2 — a plan clock\'s own pacing does not strike its trigger vignette', () => {
  it('control: a plan clock that fills is paced and its vignette posts', async () => {
    const plan = await decidedThreat();
    await setFilled(plan.clockId, 3);
    const advanced = await payThePrice();
    expect(advanced.find(c => c._id === plan.clockId).triggered).toBe(true);
    expect(vignettesOf(plan.clockId).length).toBe(1);
    expect(clockOf(plan.clockId)).toMatchObject({ filled: 0, active: true });
  }, 90_000);

  it('the vignette stays live after its own plan pacing emptied the clock (create takes a server round trip)', async () => {
    slowCreate = true;
    const plan = await decidedThreat();
    await setFilled(plan.clockId, 3);
    await payThePrice();
    const card = vignettesOf(plan.clockId).at(-1);
    expect(flagsOf(card).burnSuperseded ?? false, 'no burn happened, yet the card is struck').toBe(false);
    expect(clockOf(plan.clockId), 'and the step it played stays played').toMatchObject({ filled: 0, active: true });
  }, 90_000);
});
