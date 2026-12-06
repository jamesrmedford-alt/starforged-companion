/* global silenceConsoleErrors -- tests/setup.js */
/**
 * BATCH02.1 · RECOVERY-CLOSE-SKIPS-MODE-OFF-AND-HELD-MOVES — fifteenth bug audit probe
 * (INCOMPLETE-FIX of Z29 / BATCH-OFF-DIALOG-HANDOVER-WINDOW)
 *
 * Scenario: a round is resolving (its narration held at the Claude call) and
 * the GM pressed "Send now, then turn off", so modeOffAfter is stamped on it.
 * The session ends, then the resolving GM leaves: the other GM's
 * recoverRound("resolver-left") closes the round as "session-ended".
 *
 * Correct: the GM asked for the mode off after this round; the round is now
 *   closed, so Batch Mode is switched off (as finishRound does).
 * Today:   the recovery close is a bare closeRound() — finishRound's
 *   modeOffAfter branch never runs, onRoundWritten returns early on
 *   modeOffAfter, so batchMode.enabled stays true.
 *
 * Real path: requestSendNow({ modeOffAfter }) -> recoverRound("resolver-left")
 *   (driver.js onUserConnected) -> CLOSES_RESOLVING_ROUND branch.
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';

vi.mock('../../../src/pacing/router.js', async (importOriginal) => ({
  ...(await importOriginal()),
  routePacedInput: vi.fn(async () => ({ runMove: true, decision: 'MOVE', suggestedMove: null })),
  decidePacing: vi.fn(async () => ({ runMove: true, decision: 'MOVE', suggestedMove: null })),
}));
vi.mock('../../../src/moves/interpreter.js', async (importOriginal) => ({
  ...(await importOriginal()),
  interpretMove: vi.fn(async (narration) => ({
    moveId: 'face_danger', moveName: 'Face Danger', statUsed: 'edge', adds: 0, rationale: 'test',
    mischiefApplied: false, playerNarration: narration, inputMethod: 'chat',
  })),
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
    resolveMove: vi.fn((...args) => {
      const dice = vi.spyOn(Math, 'random').mockReturnValueOnce(0.35).mockReturnValueOnce(0.75).mockReturnValueOnce(0.4);
      try { return original.resolveMove(...args); } finally { dice.mockRestore(); }
    }),
  };
});

import { simulateTable, USERS } from '../../helpers/multiClient.js';
import { scriptClaude } from '../../helpers/faults.js';
import { CampaignStateSchema } from '../../../src/schemas.js';

const NARRATION_MODEL = 'claude-sonnet-5-5';
const REPLY = 'Kira slips through the vent, scraped and late.\n```json\n{"newTruths":[],"stateChanges":[]}\n```';

let table, claude;
const world = () => table.world.campaignState();
const round = () => table.world.getSetting('batchMode.round');
const enabled = () => table.world.getSetting('batchMode.enabled');

beforeAll(async () => {
  table = await simulateTable({ users: [USERS.GM, USERS.GM2, USERS.P1, USERS.P2] });
}, 30_000);
afterAll(() => table?.teardown());

beforeEach(async () => {
  await table.reset({ world: { settings: {
    chronicleAutoEntry: false, narratorSessionSummary: false, combatTrackerEnabled: false,
    campaignState: { ...CampaignStateSchema, sessionActive: true, currentSessionId: 'sess-1', sessionNumber: 1, currentSceneId: 'sc-1', sceneTruths: [] },
  } } });
  await table.setClaudeKey('gm-1', 'sk-ant-gina');
  await table.setClaudeKey('gm-2', '');
  table.addActor({ id: 'pc-kira', name: 'Kira', ownership: { 'pl-1': 3 }, items: { contents: [] } });
  table.addActor({ id: 'pc-ren',  name: 'Ren',  ownership: { 'pl-2': 3 }, items: { contents: [] } });
  table.actors.get('pc-kira').system.momentum.value = 9;
  claude = scriptClaude(table, { fallback: () => REPLY });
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

async function weakHitWaitingForKira() {
  await relay('pl-1', 'batch.submit', { roundId: round().id, text: 'I slip through the vent before the drones turn.', submissionId: 'k1' });
  await relay('pl-1', 'batch.confirm', { roundId: round().id, submissionId: 'k1', choices: {} });
  await relay('pl-2', 'batch.pass', { roundId: round().id });
  await table.drain();
  expect(round()).toMatchObject({ number: 1, phase: 'upgrading', resolverId: 'gm-1' });
}

async function narratingWithSessionEnded({ modeOffAfter }) {
  await weakHitWaitingForKira();
  const held = claude.hold(c => c.model === NARRATION_MODEL);
  await table.client('gm-1').setSetting('campaignState', { ...world(), sessionActive: false, sessionEndedId: 'sess-1' });
  await table.settle();
  await held.arrived;
  await table.settle();
  expect(round(), 'setup: narrating').toMatchObject({ number: 1, phase: 'narrating' });
  if (modeOffAfter) {
    const c = table.client('gm-1');
    const driver = await c.import('../../src/batch/driver.js');
    const res = await c.run(() => driver.requestSendNow({ modeOffAfter: true }));
    await table.settle();
    expect(res, 'setup: mode-off-after accepted').toMatchObject({ ok: true, reason: 'mode-off-after' });
    expect(round().modeOffAfter, 'setup: stamped').toBe(true);
  }
  return held;
}

describe('RECOVERY-CLOSE-SKIPS-MODE-OFF', () => {
  it('control: resolving GM leaves, no modeOffAfter — round closed session-ended and the mode stays on', async () => {
    const held = await narratingWithSessionEnded({ modeOffAfter: false });
    try {
      await table.leave('gm-1');
      await table.settle();
      expect(round()).toMatchObject({ number: 1, phase: 'closed', closeReason: 'session-ended' });
      expect(enabled()).toBe(true);
    } finally {
      held.release();
      await table.settle();
      await table.join('gm-1');
      await table.settle(); await table.drain();
    }
  }, 30_000);

  it('Send now then turn off, then the resolving GM leaves after the session ended: the mode is turned off', async () => {
    const held = await narratingWithSessionEnded({ modeOffAfter: true });
    try {
      await table.leave('gm-1');
      await table.settle();
      expect(round(), 'round closed by the recovery').toMatchObject({ number: 1, phase: 'closed', closeReason: 'session-ended' });
      expect(enabled(), 'Batch Mode was asked to turn off after this round').toBe(false);
    } finally {
      held.release();
      await table.settle();
      await table.join('gm-1');
      await table.settle(); await table.drain();
    }
  }, 30_000);
});
