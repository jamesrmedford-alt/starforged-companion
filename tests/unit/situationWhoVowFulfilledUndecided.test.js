/**
 * STARFORGED COMPANION
 * tests/unit/situationWhoVowFulfilledUndecided.test.js
 *
 * Situation S25, "A who-vow fulfilled before any milestone was narrated", at
 * depth 1 (issue #405): played on a booted table through the module's
 * pipeline, its contract read from test/ci/playwright/situations/list.json.
 *
 * Issue #410's D3 moved the decision of who is behind a who-vow from its oath
 * to the narration of its first milestone. A vow's track can be filled with
 * no milestone narrated — a won fight's ⚑, the milestone picker — so a vow
 * can be fulfilled with no one decided behind it. Its fulfilment is then asked
 * to decide the plan and tell it in the same narration, and the code files it
 * as ended, revealed when the prose told it. No kept run reached this: the
 * reply here is written for the test, and depth 2 asks the request live.
 *
 * Played here: Tamsin Vey met in play and on record, the vow sworn with no
 * plan and its track full, and the vow card's 🏁 posting Fulfill Your Vow by
 * the vow's id — a strong hit.
 */

import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { situation, sectionOf } from '../../test/ci/playwright/lib/situations.mjs';
import { bootSituationTable, SituationTable, expectContract, expectKeptRequests, MODULE_ID } from '../helpers/situationTable.js';
import { progressDice } from '../helpers/scriptedDice.js';

const S = situation('S25');
const { vow: VOW, met: MET } = S.values;
const TRUTH = `${MET} sold the lane schedules to the raiders from her ledger stall, to clear a debt.`;
const REF = /- id (plan-[\w-]+-vow):/;

let table;
let sit;
beforeAll(async () => { table = await bootSituationTable(); sit = new SituationTable(table); }, 30_000);
afterAll(() => table?.teardown());
afterEach(() => sit.unstage());

/** The situation's start: the vow with no plan, its track full, and one person met. */
async function stage() {
  await sit.stage({
    state: { connectionIds: ['conn-tamsin'],
      sceneFrame: { location: 'the customs office, Bleakhold Station', present: ['Mira Kestrel', 'the clerk'], situation: 'The clerk has the ledger open' } },
    actors: [{ id: 'conn-tamsin', name: MET, type: 'character', flags: { [MODULE_ID]: { entityType: 'connection', entityId: 'rec-tamsin',
      connection: { _id: 'rec-tamsin', name: MET, role: 'salvage broker', rank: 'dangerous', relationshipTicks: 0, active: true, history: [] } } } }],
  });
  table.addItem('pc-mira', { id: 'vow-lanes', name: VOW, type: 'progress', system: { subtype: 'vow', rank: 3, current: 40, completed: false },
    flags: { [MODULE_ID]: { vowId: 'vow-lanes', vowSetupOffered: true } } });
  await sit.quiet();
}

/** The narrator's answer: the plan under the request's id, and — `told` — the prose saying who. */
const replyOf = (told) => (call) => {
  const ref = REF.exec(call.system ?? '')?.[1] ?? null;
  const block = { newTruths: told ? [{ subject: MET, fact: 'She sold the lane schedules from her ledger stall, to clear a debt.' }] : [], stateChanges: [],
    plans: ref ? [{ id: ref, truth: TRUTH, wants: 'To clear her debt.' }] : [] };
  const prose = told
    ? `You lay the page before the harbour board. It was ${MET}: she sold the lane schedules to the raiders from her ledger stall, to clear a debt.`
    : 'You lay the page before the harbour board, and the answer is known at last.';
  return `${prose}\n\`\`\`json\n${JSON.stringify(block)}\n\`\`\``;
};

const fulfil = (reply) => sit.forced('fulfil', 'fulfill_your_vow', 'Attempt to fulfill your vow.',
  { target: VOW, targetId: 'vow-lanes', dice: progressDice([1, 2]), reply });

describe(`${S.id} — ${S.title} (issue #405, depth 1)`, () => {
  it('played through the pipeline, its contract holds: the fulfilment is asked to decide and tell, and the plan is filed ended and revealed', async () => {
    await stage();
    expect(sit.plans().filter(p => p.kind === 'vow'), 'the vow has no plan before its fulfilment').toEqual([]);
    await fulfil(replyOf(true));
    expect(table.actors.get('pc-mira').items.get('vow-lanes').system.completed, 'the vow is fulfilled').toBe(true);
    const plans = sit.plans().filter(p => p.kind === 'vow');
    expect(plans).toHaveLength(1);
    expect(plans[0]).toMatchObject({ status: 'resolved', truth: TRUTH, truthRevealed: true, subject: { id: 'vow-lanes' } });
    expect(sectionOf(sit.views().request.fulfil, '### THIS BEAT ENDS A VOW — DECIDE IT AND TELL IT'))
      .toContain('State the truth you decide in the prose itself');
    expectContract(S, sit.views(), { depth: 1 });
    expectKeptRequests(S, sit);
  }, 60_000);

  it('control: a reply that decides the plan and does not say who files it ended with its truth untold', async () => {
    await stage();
    await fulfil(replyOf(false));
    const plans = sit.plans().filter(p => p.kind === 'vow');
    expect(plans).toHaveLength(1);
    expect(plans[0]).toMatchObject({ status: 'resolved', truth: TRUTH, truthRevealed: false });
    expect(sit.record()).not.toContain(`plan vow ${VOW}: truth revealed`);
  }, 60_000);
});
