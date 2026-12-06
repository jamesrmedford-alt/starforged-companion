/**
 * IDX05.1 · NATIVE-FORGE-FAILURE-SILENT — fifteenth bug audit probe
 *
 * Scenario: a PC hits Forge a Bond on the sheet. payForgedBondNative calls
 * forgeBond, which writes bonded:true and then awaits addHistoryEntry (no
 * try/catch). The history write is refused by the world.
 *
 * Correct: the failure goes to the GMs on a payoff failure card (source
 *   "forge"), as the section header says every payoff failure does, so the
 *   bonds legacy is not lost silently.
 * Today:   the outer catch only console.warns; no card, runLegacyStep never
 *   runs, the connection is already bonded:true so a re-roll pays nothing.
 *
 * Real path: payForgedBondNative (src/index.js), forgeBond / addHistoryEntry
 *   (src/entities/connection.js), registered by registerNativeFulfilConsequenceHook.
 */
import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { simulateTable, USERS, MODULE_ID } from '../../helpers/multiClient.js';
import { CampaignStateSchema } from '../../../src/schemas.js';

let table, rook;
const bonds = () => table.world.campaignState().legacyTracks?.bonds?.ticks ?? 0;
const failCards = () => table.cards(f => f.payoffFailureCard);

function refuseNext(match) {
  let spent = false;
  return table.interceptWrites((w) => {
    if (spent || !match(w)) return undefined;
    spent = true;
    return new Error('refused by the test');
  });
}
const historyWrite = (w) => w.kind === 'actor.update' && w.id === 'npc-rook'
  && JSON.stringify(w.changes ?? {}).includes('Bond forged');

beforeAll(async () => { table = await simulateTable({ users: [USERS.GM, USERS.P1] }); }, 30_000);
afterAll(() => table?.teardown());

beforeEach(async () => {
  await table.reset({ world: { settings: {
    chronicleAutoEntry: false,
    campaignState: {
      ...CampaignStateSchema,
      sessionActive: true, currentSessionId: 'sess-1', sessionNumber: 1, currentSceneId: 'sc-1', sceneTruths: [],
      connectionIds: ['npc-rook'],
      legacyTracks: { bonds: { ticks: 0, cleared: false } },
    },
  } } });
  table.addActor({ id: 'pc-pat', name: 'Kira', ownership: { 'pl-1': 3 }, items: { contents: [] } });
  rook = table.addActor({ id: 'npc-rook', name: 'Rook', flags: { [MODULE_ID]: {
    entityType: 'connection',
    connection: { _id: 'npc-rook', name: 'Rook', rank: 'dangerous', relationshipTicks: 0, bonded: false, active: true, history: [] },
  } } });
});

describe('Forge a Bond on the sheet: a failed record write', () => {
  it('control: every write lands, the bond is forged and the legacy paid, no failure card', async () => {
    const gm = table.client('gm-1');
    const { payForgedBondNative } = await gm.import('../../src/index.js');
    await gm.run(() => payForgedBondNative('Rook', { actorId: 'pc-pat' }));
    await table.settle();
    expect(rook.flags[MODULE_ID].connection.bonded).toBe(true);
    expect(bonds()).toBe(2);
    expect(failCards()).toHaveLength(0);
  });

  it('a refused history write after bonded:true is told to the GMs on a forge failure card', async () => {
    const gm = table.client('gm-1');
    const { payForgedBondNative } = await gm.import('../../src/index.js');
    refuseNext(historyWrite);
    await gm.run(() => payForgedBondNative('Rook', { actorId: 'pc-pat' }));
    await table.settle();
    expect(bonds(), 'the refusal fired: the legacy was never reached').toBe(0);
    const cards = failCards();
    expect(cards.map(c => c.flags[MODULE_ID].source)).toEqual(['forge']);
  });
});
