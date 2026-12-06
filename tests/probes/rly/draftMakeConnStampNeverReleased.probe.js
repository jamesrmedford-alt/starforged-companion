/**
 * RLY04.1 · DRAFT-MAKECONN-STAMP-NEVER-RELEASED — fifteenth bug audit probe
 * (INCOMPLETE-FIX of issue #347 AB06 sourceCardFlag release)
 *
 * Scenario: the GM presses 🤝 Make a Connection (Mira) on a draft row. The relay
 * stamps connectionMoves=[pc-mira] on the row and posts the forced Make a
 * Connection line. The pipeline then does not roll it (the interpretation
 * confirm dialog is cancelled).
 *
 * Correct: a move that was not rolled hands its card back (AB06): the row's
 * press is released and Mira's 🤝 button is on the card again.
 * Today:   the draft path posts no sourceCard flag, and releaseSourceCard only
 * writes a flag path (never an array entry in drafts), so the row keeps
 * connectionMoves=[pc-mira] and the button is gone for good.
 *
 * Real path: sf-draft-make-connection click -> relayCardAction ->
 * applyDraftMakeConnectionFromRelay -> ChatMessage.create(forcedMoveId) ->
 * index.js pipeline -> moveNotRolled -> releaseSourceCard.
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';

const confirmMock = vi.hoisted(() => ({ answer: true }));

vi.mock('../../../src/moves/abilityScanner.js', async (importOriginal) => ({
  ...(await importOriginal()),
  scanForApplicableAbilities: vi.fn(async () => []),
}));
vi.mock('../../../src/ui/settingsPanel.js', async (importOriginal) => ({
  ...(await importOriginal()),
  confirmInterpretation: vi.fn(async () => confirmMock.answer),
}));
vi.mock('../../../src/moves/resolver.js', async (importOriginal) => {
  const original = await importOriginal();
  return {
    ...original,
    resolveMove: vi.fn((...args) => {
      const dice = vi.spyOn(Math, 'random').mockReturnValueOnce(0.25).mockReturnValueOnce(0.35).mockReturnValueOnce(0.9);
      try { return original.resolveMove(...args); } finally { dice.mockRestore(); }
    }),
  };
});

import { simulateTable, USERS, MODULE_ID } from '../../helpers/multiClient.js';
import { scriptClaude } from '../../helpers/faults.js';
import { CampaignStateSchema } from '../../../src/schemas.js';

const NARRATION_MODEL = 'claude-sonnet-5-5';
const TAMSIN = { type: 'connection', name: 'Tamsin Vey', description: 'The quartermaster of the Hollow Spire.',
  pronouns: 'she/her', role: 'quartermaster', goal: null, confidence: 'high' };
const DETECTION = (entities) => JSON.stringify({
  entities, renames: [],
  worldJournal: { lore: [], threats: [], factionUpdates: [], locationUpdates: [], stateTransitions: [] },
});
const sidecar = '\n```json\n{"newTruths":[],"stateChanges":[]}\n```';
const MIRA_BTN = /data-action="sf-draft-make-connection"[^>]*data-actor-id="pc-mira"/;

let table;
beforeAll(async () => { table = await simulateTable({ users: [USERS.GM, USERS.P1] }); }, 30_000);
afterAll(() => table?.teardown());

beforeEach(async () => {
  confirmMock.answer = true;
  await table.reset({ world: { settings: {
    chronicleAutoEntry: false, autoSeedConnection: false, narratorSessionSummary: false,
    campaignState: {
      ...CampaignStateSchema,
      sessionActive: true, currentSessionId: 'sess-4', sessionNumber: 4, currentSceneId: 'sc-1', sceneTruths: [],
      connectionIds: [],
    },
  } } });
  await table.setClaudeKey('gm-1', 'sk-ant-gina');
  table.addActor({ id: 'pc-mira', name: 'Mira Kestrel', ownership: { 'pl-1': 3 } });
  scriptClaude(table, { fallback: (call) => {
    if (/ENTITY TYPES TO DETECT/.test(call.userText)) return DETECTION([]);
    if (call.model === NARRATION_MODEL && /SIDECAR|NARRATOR ROLE/.test(call.system ?? '')) {
      return 'Tamsin Vey sets down the manifest.' + sidecar;
    }
    return '{}';
  } });
});

async function tamsinsDraft() {
  const gm = table.client('gm-1');
  const { routeEntityDrafts } = await gm.import('../../src/entities/entityExtractor.js');
  await gm.run(() => routeEntityDrafts([{ ...TAMSIN }], game.settings.get(MODULE_ID, 'campaignState'),
    { autoCreateConnection: false, actorId: 'pc-mira' }));
  await table.settle();
  return table.cards(f => f.draftEntityCard).at(-1);
}

describe('RLY04.1 draft Make a Connection press', () => {
  it('control: a press the pipeline rolls leaves the button spent (one bond move posted)', async () => {
    const card = await tamsinsDraft();
    expect(table.world.message(card._id).content).toMatch(MIRA_BTN);
    table.client('gm-1').click(card._id, '[data-action="sf-draft-make-connection"][data-actor-id="pc-mira"]');
    await table.drain();
    expect(table.cards(f => f.forcedMoveId === 'make_a_connection')).toHaveLength(1);
    expect(table.world.message(card._id).content).not.toMatch(MIRA_BTN);
  }, 60_000);

  it('a press the pipeline does not roll (confirm cancelled) hands the button back to Mira', async () => {
    const card = await tamsinsDraft();
    confirmMock.answer = false;
    table.client('gm-1').click(card._id, '[data-action="sf-draft-make-connection"][data-actor-id="pc-mira"]');
    await table.drain();
    expect(table.cards(f => f.forcedMoveId === 'make_a_connection'), 'the forced line was posted').toHaveLength(1);
    const row = table.world.message(card._id).flags[MODULE_ID].drafts[0];
    expect(row.connectionMoves ?? []).not.toContain('pc-mira');
    expect(table.world.message(card._id).content).toMatch(MIRA_BTN);
  }, 60_000);
});
