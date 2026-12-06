/**
 * FLW05.1 · PIPELINE-LEGACY-IGNORES-LEDGER-WHEN-UNCLAIMED — fifteenth bug audit probe
 * (INCOMPLETE-FIX of issue #325 W28 FULFIL-LEGACY-TWICE)
 *
 * Scenario: a vow fulfilled on the sheet whose `fulfilPaid` claim was refused
 * had its Quests legacy paid by the GM's Retry, which records
 * `fulfilPayoff.legacy = true` on the copy (never `fulfilPaid`). The vendor
 * leaves the Item open, so the player then fulfils the same vow by typing.
 *
 * Correct: the legacy is not paid again (payFulfilledVowCopies' own rule: "A
 *   step the vow's ledger records as landed is never paid again").
 * Today:   the pipeline's guard `legacyPaid` reads only `fulfilPaid`, so
 *   addLegacyTicks pays the Quests legacy a second time.
 *
 * Real path: movePipeline fulfil branch (forcedMoveId fulfill_your_vow),
 * payFulfilledVowNative's ledger (fulfilPayoff) as the state it leaves.
 */
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';

const control = vi.hoisted(() => ({ dice: [0.25, 0.35] }));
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
import { scriptClaude } from '../../helpers/faults.js';
import { CampaignStateSchema } from '../../../src/schemas.js';

let table, vow;

function vowItem(flags = {}) {
  const item = {
    id: 'v-kade', name: 'Avenge Kade', type: 'progress',
    system: { subtype: 'vow', rank: 'dangerous', current: 40, completed: false },
    flags: { [MODULE_ID]: { vowId: 'vid-kade', ...flags } },
    update: async (changes) => {
      if ('system.completed' in changes) item.system.completed = changes['system.completed'];
      if ('system.current' in changes) item.system.current = changes['system.current'];
    },
    setFlag: async (mod, key, val) => { (item.flags[mod] ??= {})[key] = val; },
  };
  return item;
}

const quests = () => table.world.campaignState().legacyTracks?.quests?.ticks ?? 0;

async function seed(flags, questTicks) {
  control.dice = [0.25, 0.35];
  await table.reset({ world: { settings: {
    chronicleAutoEntry: false,
    campaignState: { ...CampaignStateSchema, sessionActive: true, currentSessionId: 'sess-1', sessionNumber: 2, currentSceneId: 'sc-1', sceneTruths: [],
      legacyTracks: { quests: { ticks: questTicks, cleared: false } } },
  } } });
  vow = vowItem(flags);
  table.addActor({ id: 'pc-kira', name: 'Kira', ownership: { 'pl-1': 3 }, items: { contents: [vow] } });
  await table.setClaudeKey('gm-1', 'sk-ant-gina');
  scriptClaude(table);
  silenceConsoleErrors();
}

async function typedFulfil() {
  await table.client('pl-1').chat('Attempt to fulfill your vow.', {
    speaker: { actor: 'pc-kira', alias: 'Kira' },
    flags: { [MODULE_ID]: { bypassPacing: true, forcedMoveId: 'fulfill_your_vow', forcedMoveTarget: 'Avenge Kade' } },
  });
  await table.settle(); await table.drain();
}

beforeAll(async () => { table = await simulateTable({ users: [USERS.GM, USERS.P1] }); }, 30_000);
afterAll(() => table?.teardown());

describe('typed fulfilment after a Retry-paid sheet fulfilment', () => {
  it('does not pay the Quests legacy again when the ledger records it landed', async () => {
    // State the Retry leaves: legacy paid (2 ticks already on the track),
    // ledger stamped, fulfilPaid never set.
    await seed({ fulfilPayoff: { legacy: true } }, 2);
    await typedFulfil();
    expect(vow.system.completed).toBe(true);
    expect(quests()).toBe(2);
  }, 30_000);

  it('control: a vow with no ledger and no paid flag pays its legacy once', async () => {
    await seed({}, 0);
    await typedFulfil();
    expect(quests()).toBe(2);
  }, 30_000);

  it('control: a vow stamped fulfilPaid does not pay again', async () => {
    await seed({ fulfilPaid: true }, 2);
    await typedFulfil();
    expect(quests()).toBe(2);
  }, 30_000);
});
