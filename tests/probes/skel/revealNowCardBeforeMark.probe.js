/**
 * SKEL01.2 · REVEAL-NOW-CARD-BEFORE-MARK — fifteenth bug audit probe
 *
 * Scenario: a GM has a decided, unrevealed plan (truth hidden, in the
 * narrator's UNREVEALED block). The GM clicks Reveal now and confirms, but the
 * write that marks the plan revealed is refused (the page flag write rejects).
 *
 * Correct: nothing reaches the table for a reveal that could not be recorded —
 *   no truth card in chat, no confirmed lore entry — so the plan is still a
 *   secret both on screen and in the record, and the GM can retry.
 * Today:   revealSkeletonNow posts the truth card (postSecretCard) and files
 *   confirmed lore (recordLoreDiscovery) BEFORE updateSkeleton marks the plan
 *   truthRevealed. The mark fails, null is returned, the panel only warns —
 *   and the table already has the truth while the plan says truthRevealed:false.
 *
 * Real path: worldJournalPanel #onRevealSecret -> secrets.js revealSkeletonNow
 *   -> postSecretCard, recordLoreDiscovery, updateSkeleton -> writeEntryPage.
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';
import { simulateTable, USERS } from '../../helpers/multiClient.js';
import { MODULE_ID, resetSkeletonTable, gmOf, plansOf } from '../../helpers/skeletonTable.js';

const TRUTH = 'The escort is a Keeper drone collecting names for the Pale Choir.';

let table;
let restore;
beforeAll(async () => { table = await simulateTable({ users: [USERS.GM, USERS.P1] }); }, 30_000);
afterAll(() => table?.teardown());
beforeEach(async () => { restore = await resetSkeletonTable(table); });
afterEach(() => restore?.());

const secretsOn = (id) => table.client(id).import('../../src/world/secrets.js');

async function decidedPlan() {
  const secrets = await secretsOn('gm-1');
  const plan = await gmOf(table).run(() => secrets.createSkeleton({
    kind: 'threat', subject: { type: 'name', id: null, name: 'the escort' }, truth: TRUTH,
  }, { byGm: true }));
  await table.settle();
  return { secrets, plan };
}

const revealCards = () => table.cards(f => f.secretRevealCard === true);
const planRecord = (id) => plansOf(table).find(p => p.id === id);

function refusePlanFlagWrites() {
  const journal = gmOf(table).run(() => game.journal.find(j => j.flags?.[MODULE_ID]?.worldJournalCategory === 'secrets'));
  for (const page of journal.pages.contents) {
    page.setFlag = async () => { throw new Error('refused: page flag write'); };
  }
}

describe('SKEL01.2 — Reveal now when the plan cannot be marked revealed', () => {
  it('control: a Reveal now whose mark lands posts one card and marks the plan revealed', async () => {
    const { secrets, plan } = await decidedPlan();
    const res = await gmOf(table).run(() => secrets.revealSkeletonNow(plan.id));
    await table.settle();
    expect(res?.truthRevealed).toBe(true);
    expect(revealCards()).toHaveLength(1);
    expect(planRecord(plan.id).truthRevealed).toBe(true);
  }, 40_000);

  it('a refused mark posts no truth card to the table', async () => {
    const { secrets, plan } = await decidedPlan();
    refusePlanFlagWrites();
    const res = await gmOf(table).run(() => secrets.revealSkeletonNow(plan.id));
    await table.settle();
    expect(res, 'the reveal reports failure (setup)').toBeNull();
    expect(planRecord(plan.id).truthRevealed, 'plan still unrevealed (setup)').toBeFalsy();
    // Fails today: the card with the full truth is already in chat.
    expect(revealCards()).toHaveLength(0);
  }, 40_000);
});
