/**
 * BATCH01.1 · ROUND-LINE-RECORDED-TWICE-ON-RETRY — fifteenth bug audit probe
 * (INCOMPLETE-FIX of ROUND-ENTRY-THROW-BEFORE-DICE)
 *
 * Scenario: two acting players. rollRound records Ren's line (recordEvent
 * "line"), then rollEntry(Ren) throws before onDiceRolled. The round stops;
 * a GM presses Send now and the round rolls Ren again.
 *
 * Correct: Ren's action line is on the session record once.
 * Today:   rollRound's guard (!rollBegun(entry) && !entry.rolled?.cardId) is
 *   true again for the unstamped entry, so the same line is recorded a second
 *   time with the same round and user.
 *
 * Real path: batch.submit/confirm relays -> advanceRound -> rollRound
 * (src/batch/driver.js) -> recordEvent (src/record/record.js); batch.sendNow.
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';

const control = vi.hoisted(() => ({ calls: 0, failOnCall: 0, lines: [] }));

vi.mock('../../../src/record/record.js', async (importOriginal) => {
  const original = await importOriginal();
  return {
    ...original,
    recordEvent: (kind, ...rest) => {
      if (kind === 'line') control.lines.push(rest[0]);
      return original.recordEvent(kind, ...rest);
    },
  };
});
vi.mock('../../../src/pacing/router.js', async (importOriginal) => ({
  ...(await importOriginal()),
  decidePacing: vi.fn(async () => ({ runMove: true, decision: 'MOVE', suggestedMove: null })),
}));
vi.mock('../../../src/moves/interpreter.js', async (importOriginal) => ({
  ...(await importOriginal()),
  interpretMove: vi.fn(async () => ({ moveId: 'face_danger', moveName: 'Face Danger', statUsed: 'edge', adds: 0, rationale: 't', mischiefApplied: false })),
}));
vi.mock('../../../src/moves/abilityScanner.js', async (importOriginal) => ({
  ...(await importOriginal()),
  scanForApplicableAbilities: vi.fn(async () => []),
}));
vi.mock('../../../src/entities/entityExtractor.js', async (importOriginal) => ({
  ...(await importOriginal()),
  runCombinedDetectionPass: vi.fn(async () => ({ worldJournal: [], entities: [], renames: [] })),
  appendGenerativeTierUpdates: vi.fn(async () => {}),
}));
vi.mock('../../../src/moves/resolver.js', async (importOriginal) => {
  const original = await importOriginal();
  return {
    ...original,
    // challenge 9 and 10, action die 1: every roll a miss (it pays the price).
    resolveMove: vi.fn((...args) => {
      // A failure before the dice are rolled (the roll's enrichment, a +1's
      // claim): nothing is rolled or applied.
      control.calls += 1;
      if (control.calls === control.failOnCall) throw new Error('enrichment failed (test fault)');
      const dice = vi.spyOn(Math, 'random').mockReturnValueOnce(0.85).mockReturnValueOnce(0.95).mockReturnValueOnce(0.0);
      try { return original.resolveMove(...args); } finally { dice.mockRestore(); }
    }),
  };
});

import { simulateTable, USERS, MODULE_ID } from '../../helpers/multiClient.js';
import { scriptClaude} from '../../helpers/faults.js';
import { CampaignStateSchema } from '../../../src/schemas.js';
import { resolveMove } from '../../../src/moves/resolver.js';

const NARRATION_MODEL = 'claude-sonnet-5-5';
let table;
const round = () => table.world.getSetting('batchMode.round');
const roundNarrations = () => table.claude.calls.filter(c => c.model === NARRATION_MODEL && /THIS ROUND/.test(c.userText ?? ''));
const priceCards = () => table.cards(f => f.payThePriceCard);

beforeAll(async () => {
  table = await simulateTable({ users: [USERS.GM, USERS.GM2, USERS.P1, USERS.P2] });
}, 30_000);
afterAll(() => table?.teardown());

beforeEach(async () => {
  control.calls = 0;
  control.lines.length = 0;
  control.failOnCall = 0;
  resolveMove.mockClear();
  await table.reset({ world: { settings: {
    chronicleAutoEntry: false, narratorSessionSummary: false, combatTrackerEnabled: false,
    campaignState: { ...CampaignStateSchema, sessionActive: true, currentSessionId: 'sess-1', sessionNumber: 1, currentSceneId: 'sc-1', sceneTruths: [] },
  } } });
  await table.setClaudeKey('gm-1', 'sk-ant-gina');
  await table.setClaudeKey('gm-2', 'sk-ant-gus');
  table.addActor({ id: 'pc-kira', name: 'Kira', ownership: { 'pl-1': 3 }, items: { contents: [] } });
  table.addActor({ id: 'pc-ren',  name: 'Ren',  ownership: { 'pl-2': 3 }, items: { contents: [] } });
  scriptClaude(table, { fallback: () => 'The round turns.\n```json\n{"newTruths":[],"stateChanges":[]}\n```' });
  silenceConsoleErrors();
  await table.client('gm-1').setSetting('batchMode.enabled', true);
  await table.settle();
});

async function relay(userId, kind, payload) {
  const c = table.client(userId);
  const gmRelay = await c.import('../../src/multiplayer/gmRelay.js');
  const res = await c.run(() => gmRelay.requestGmAction(kind, payload));
  await table.settle();
  return res;
}

async function bothConfirm() {
  await relay('pl-1', 'batch.submit', { roundId: round().id, text: 'I slip through the vent.', submissionId: 'k1' });
  await relay('pl-2', 'batch.submit', { roundId: round().id, text: 'I vault the barricade.', submissionId: 'r1' });
  await relay('pl-1', 'batch.confirm', { roundId: round().id, submissionId: 'k1', choices: {} });
  await relay('pl-2', 'batch.confirm', { roundId: round().id, submissionId: 'r1', choices: {} });
}

const linesOf = (userId) => control.lines.filter(l => l?.who?.user === userId);

describe('BATCH01.1 — a line is on the session record once, even when its roll is retried', () => {
  it('control: with no failure each acting line is recorded once', async () => {
    await bothConfirm();
    await table.drain();
    expect(linesOf('pl-1')).toHaveLength(1);
    expect(linesOf('pl-2')).toHaveLength(1);
  }, 30_000);

  it('an entry whose roll failed before its dice, rolled again by Send now, records its line once', async () => {
    control.failOnCall = 2;
    await bothConfirm();
    await table.drain();
    expect(round()).toMatchObject({ phase: 'rolling' });
    expect(linesOf('pl-2'), 'recorded before the failed roll (setup)').toHaveLength(1);

    await relay('gm-1', 'batch.sendNow', { roundId: round().id });
    await table.drain();

    expect(table.cards(f => f.moveResolution && f.roundUserId === 'pl-2'), 'Ren was rolled on retry (setup)').toHaveLength(1);
    expect(linesOf('pl-2').map(l => l.text)).toEqual(['I vault the barricade.']);
  }, 30_000);
});
