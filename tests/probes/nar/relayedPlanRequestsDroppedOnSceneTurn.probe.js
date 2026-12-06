/**
 * NAR05.1 · RELAYED-PLAN-REQUESTS-DROPPED-ON-SCENE-TURN — fifteenth bug audit probe
 *
 * Scenario: a player narrates on their own key; the narrator was asked to DECIDE a
 * plan (a price's new enemy). The reply is relayed to the GM with the scene it was
 * written in (sc-old) and planRequests carrying the oracle rolls. Before the GM
 * handles it the scene has turned (stored currentSceneId is sc-1).
 * Correct: the plan requests are still filed with their rolls (their rolls exist
 *   nowhere else; the local path and fileUnansweredPlanRequests file them whatever
 *   happens to the fact block). Only the ledger facts are scene-bound.
 * Today:   applyRelayedNarratorSidecar returns at the scene check, before
 *   applyPlanSideData; no plan is filed.
 * Real path: relayNarratorSidecar -> requestGmAction('narrator.sidecar') ->
 *   gmRelay.js -> applyRelayedNarratorSidecar.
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
const request = () => ({ ref: 'plan-n-relay-enemy', kind: 'threat', trigger: 'new_enemy',
  label: 'the new enemy this price reveals', oracleSeeds: ['Character Role: Scout'] });
const threats = () => plansOf(table).filter(p => p.kind === 'threat');

describe('NAR05.1 relayed plan requests survive a scene turn', () => {
  it('control: relayed in the current scene, the plan request is filed', async () => {
    await relayFrom('pl-1', { sceneId: 'sc-1', narrationId: 'n-ctl',
      sidecar: { newTruths: [], stateChanges: [] }, planRequests: [request()] });
    expect(threats().length).toBe(1);
  }, 40_000);

  it('relayed from a scene that has since turned, the plan request is still filed', async () => {
    await relayFrom('pl-1', { sceneId: 'sc-old', narrationId: 'n-old',
      sidecar: { newTruths: [], stateChanges: [] }, planRequests: [request()] });
    expect(threats().length).toBe(1);
  }, 40_000);
});
