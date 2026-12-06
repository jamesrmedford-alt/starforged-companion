/**
 * FLW14.2 · RELAYED-SIDECAR-SCENE-MISMATCH-DROPS-OWED-PLAN-REQUESTS — fifteenth bug audit probe
 *
 * Scenario: a non-canonical GM or keyed client narrates an oracle follow-up (a price that
 *   reveals a new enemy); the narrator was asked to decide a plan, so the relayed payload
 *   carries planRequests (with their oracle rolls) and sceneId = the scene it was written in.
 *   Before the canonical GM handles it, the scene has turned (stored currentSceneId differs).
 * Correct: the plan requests are still filed; only ledger facts are scene-bound. The rolls
 *   exist only in the payload, and the canonical GM's own exits file requests unconditionally.
 * Today:   applyRelayedNarratorSidecar returns at the scene check ("belongs to a scene that
 *   has ended — dropped") before applyPlanSideData is reached; no plan is filed.
 *
 * Real path: relayNarratorSidecar -> requestGmAction('narrator.sidecar') -> gmRelay.js:204
 *   -> applyRelayedNarratorSidecar (src/narration/narrator.js).
 */
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';
import { simulateTable, USERS } from '../../helpers/multiClient.js';
import { resetSkeletonTable, plansOf } from '../../helpers/skeletonTable.js';

let table; let restore;
beforeAll(async () => { table = await simulateTable({ users: [USERS.GM, USERS.GM2, USERS.P1] }); }, 30_000);
afterAll(() => table?.teardown());
beforeEach(async () => { restore = await resetSkeletonTable(table); });
afterEach(() => restore?.());

async function relayFrom(userId, payload) {
  const { requestGmAction } = await table.client(userId).import('../../src/multiplayer/gmRelay.js');
  await table.client(userId).run(() => requestGmAction('narrator.sidecar', payload));
  await table.settle();
  await table.drain();
}
const request = () => ({ ref: 'plan-flw142-enemy', kind: 'threat', trigger: 'new_enemy',
  label: 'the new enemy this price reveals', oracleSeeds: ['Character Role: Scout'] });
const threats = () => plansOf(table).filter(p => p.kind === 'threat');

describe('FLW14.2 relayed plan requests survive a scene mismatch', () => {
  it('control: relayed in the current scene, the plan request is filed', async () => {
    await relayFrom('pl-1', { sceneId: 'sc-1', narrationId: 'n-flw-ctl',
      sidecar: { newTruths: [], stateChanges: [] }, planRequests: [request()] });
    expect(threats().length).toBe(1);
  }, 40_000);

  it('relayed from a scene that has since ended, the plan request is still filed', async () => {
    await relayFrom('pl-1', { sceneId: 'sc-old', narrationId: 'n-flw-old',
      sidecar: { newTruths: [], stateChanges: [] }, planRequests: [request()] });
    expect(threats().length).toBe(1);
  }, 40_000);
});
