/**
 * FLW07.1 · FORGE-PIPELINE-FORGEBOND-FAILURE-SWALLOWED — fifteenth bug audit probe
 * (INCOMPLETE-FIX of issue #306 R04 NATIVE-PAYOFF-NO-RETRY, native forge path only)
 *
 * Scenario: Pat's Forge a Bond (a pressed picker's forced move) hits, but the
 * write that marks the connection's record `bonded` is refused (the world
 * refuses the NPC card's flag write).
 *
 * Correct: nothing is paid or announced for a bond that was not forged — no
 *   bonds legacy ticks, no "Bond Forged" card — so the same Forge a Bond can
 *   be made again (the native sheet path lets the throw reach its catch).
 * Today:   forgeBond's rejection is turned into a resolved promise by
 *   `.catch(console.warn)`, so the pipeline still runs addLegacyTicks(bonds)
 *   and queues postForgeABondCard: legacy marked and a forged-bond card, while
 *   record.bonded stays false and a second Forge a Bond pays again.
 *
 * Real path: movePipeline forge branch (forcedMoveId forge_a_bond),
 * connection.js forgeBond -> updateConnection -> writeEntityFlag.
 */
import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';

const control = vi.hoisted(() => ({ dice: [0.25, 0.35, 0.65] }));
vi.mock('../../../src/moves/abilityScanner.js', async (importOriginal) => ({
  ...(await importOriginal()),
  scanForApplicableAbilities: vi.fn(async () => []),
}));
vi.mock('../../../src/ui/settingsPanel.js', async (importOriginal) => ({
  ...(await importOriginal()),
  confirmInterpretation: vi.fn(async () => true),
}));
vi.mock('../../../src/moves/resolver.js', async (importOriginal) => {
  const original = await importOriginal();
  return {
    ...original,
    resolveMove: vi.fn((...args) => {
      const dice = vi.spyOn(Math, 'random');
      for (const d of control.dice) dice.mockReturnValueOnce(d);
      try { return original.resolveMove(...args); } finally { dice.mockRestore(); }
    }),
  };
});

import { simulateTable, USERS, MODULE_ID } from '../../helpers/multiClient.js';
import { scriptClaude, failWrites } from '../../helpers/faults.js';
import { CampaignStateSchema } from '../../../src/schemas.js';

let table, sable;

beforeAll(async () => { table = await simulateTable({ users: [USERS.GM, USERS.P1] }); }, 30_000);
afterAll(() => table?.teardown());

async function seed() {
  control.dice = [0.25, 0.35, 0.65];
  await table.reset({ world: { settings: { campaignState: {
    ...CampaignStateSchema, sessionActive: true, currentSessionId: 'sess-1', sessionNumber: 2,
    connectionIds: ['conn-sable'],
  } } } });
  await table.setClaudeKey('gm-1', 'sk-ant-gina');
  table.addActor({ id: 'pc-bex', name: 'Bex', ownership: { 'pl-1': 3 }, items: { contents: [{
    id: 'bond-sable', name: 'Sable', type: 'progress',
    system: { subtype: 'bond', rank: 'dangerous', progress: 32, completed: false },
    flags: { [MODULE_ID]: { connectionId: 'rec-sable' } },
  }] } });
  sable = table.addActor({ id: 'conn-sable', name: 'Sable', type: 'character', flags: { [MODULE_ID]: {
    entityType: 'connection',
    connection: { _id: 'rec-sable', name: 'Sable', rank: 'dangerous', role: 'Pilot', relationshipTicks: 32, bonded: false, active: true, history: [] },
  } } });
  await table.settle();
  scriptClaude(table);
  vi.spyOn(console, 'warn').mockImplementation(() => {});
}

async function forge() {
  await table.client('pl-1').chat('I ask Sable to forge a bond.', {
    speaker: { actor: 'pc-bex', alias: 'Bex' },
    flags: { [MODULE_ID]: { bypassPacing: true, forcedMoveId: 'forge_a_bond', forcedMoveTarget: 'Sable', forcedMoveTargetId: 'conn-sable' } },
  });
  await table.settle(); await table.drain();
}

const bondsTicks = () => table.world.campaignState().legacyTracks?.bonds?.ticks ?? 0;
const record = () => sable.flags[MODULE_ID].connection;

describe('Forge a Bond whose record write is refused', () => {
  it('pays no bonds legacy and posts no Bond Forged card', async () => {
    await seed();
    const refused = failWrites(table, w => w.kind === 'actor.update' && w.id === 'conn-sable', { times: 20 });
    await forge();
    refused.off();
    expect(refused.refused, 'the record write was refused').toBeGreaterThan(0);
    expect(record().bonded).toBe(false);
    expect(bondsTicks()).toBe(0);
    expect(table.cards(f => f.forgeABondCard)).toHaveLength(0);
  }, 30_000);

  it('control: when the write lands, the bond is forged, legacy paid and the card posted', async () => {
    await seed();
    await forge();
    expect(record().bonded).toBe(true);
    expect(bondsTicks()).toBeGreaterThan(0);
    expect(table.cards(f => f.forgeABondCard)).toHaveLength(1);
  }, 30_000);
});
