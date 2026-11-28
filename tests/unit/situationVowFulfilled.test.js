/**
 * STARFORGED COMPANION
 * tests/unit/situationVowFulfilled.test.js
 *
 * Situation S3, "A vow fulfilled from its button", at depth 1 (issue #405):
 * played on a booted table through the module's pipeline, its contract read
 * from test/ci/playwright/situations/list.json.
 *
 * Round 11's a79 (REVEAL-FACTS-NOT-FILED): the fulfilment told the culprit
 * ("The man who signs for the empty crates is Foreman…"), its fact block gave
 * two truths about him with no `from` tag, and #402's D1 filed them as the
 * narrator's colour — shown back to no later call, and neither recap after it
 * could say who ran the raids. Played here: the who-vow's plan filed as the
 * oath filed it (its truth as a79's request carried it), the vow card's 🏁
 * posting Fulfill Your Vow by the vow's id, a strong hit, the narrator
 * answering with a79's recorded reply (its reveal pointed at this table's
 * plan); then a line of play, and `!recap`.
 */

import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { situation } from '../../test/ci/playwright/lib/situations.mjs';
import { bootSituationTable, SituationTable, keptReply, keptRun, expectContract, expectKeptRequests, GM, MODULE_ID } from '../helpers/situationTable.js';
import { progressDice } from '../helpers/scriptedDice.js';
import { readerReply } from '../helpers/faults.js';

const S = situation('S3');
const FULFIL = S.beats.find(b => b.id === 'fulfil').kept;
const R11 = keptRun(FULFIL.run);
const A79 = R11.exchanges.find(e => e.step === FULFIL.step && e.kind === FULFIL.kind);
const A79_SYSTEM = A79.system.map(id => R11.systemSections[id]).join('\n');
// The vow's plan as a79's request carried it, and the plan id its reply revealed.
const TRUTH = new RegExp(`Truth: (${S.values.truthStart}[^\\n]+)`).exec(A79_SYSTEM)?.[1] ?? '';
const KEPT_PLAN = /"reveals":\s*\[\s*\{\s*"id":\s*"([^"]+)"/.exec(keptReply(FULFIL.run, FULFIL.step, 'narrateResolution'))?.[1] ?? '';

let table;
let sit;
beforeAll(async () => { table = await bootSituationTable(); sit = new SituationTable(table); }, 30_000);
afterAll(() => table?.teardown());
afterEach(() => sit.unstage());

describe(`${S.id} — ${S.title} (issue #405, depth 1)`, () => {
  it('reads the kept run (setup): a79 fulfilled the vow on a strong hit, its plan naming the culprit, its reply revealing it', () => {
    expect(A79.user).toContain('[MOVE: Fulfill Your Vow]');
    expect(A79.user).toContain('[OUTCOME: Strong Hit]');
    expect(TRUTH).toContain(S.values.untold);
    expect(KEPT_PLAN).toMatch(/^sk-/);
  });

  it('played through the pipeline, its contract holds: the answer binds, is shown back and recapped, and nothing hidden is copied', async () => {
    await sit.stage({
      state: { sceneFrame: { location: 'the customs office, Bleakhold Station', present: ['Mira Kestrel', 'the clerk'], situation: 'The clerk has the ledger open' } },
    });
    table.addItem('pc-mira', { id: 'vow-lanes', name: S.values.vow, type: 'progress', system: { subtype: 'vow', rank: 3, current: 40, completed: false },
      flags: { [MODULE_ID]: { vowId: 'vow-lanes', vowSetupOffered: true } } });
    const { createSkeleton } = await table.client(GM).import('../../src/world/secrets.js');
    const plan = await table.client(GM).run(() => createSkeleton({
      kind: 'vow', subject: { type: 'vow', id: 'vow-lanes', name: S.values.vow }, truth: TRUTH, sceneId: 'sc-0', sessionId: 's-1',
    }, { byGm: true }));
    expect(plan?.id, 'the vow\'s plan is filed').toBeTruthy();
    await sit.quiet();
    const reply = keptReply(FULFIL.run, FULFIL.step, 'narrateResolution').replace(KEPT_PLAN, plan.id);
    await sit.forced('fulfil', 'fulfill_your_vow', 'Attempt to fulfill your vow.',
      { target: S.values.vow, targetId: 'vow-lanes', dice: progressDice([1, 2]), reply });
    await sit.line('next', 'I wait by the hatch.', { reading: readerReply({ category: 'social' }) });
    await sit.recap();
    expectContract(S, sit.views(), { depth: 1 });
    expectKeptRequests(S, sit);
  }, 60_000);
});
