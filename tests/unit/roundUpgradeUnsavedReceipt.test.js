/* global silenceConsoleErrors -- tests/setup.js */
// tests/unit/roundUpgradeUnsavedReceipt.test.js
//
// Issue #344 A01 — a Batch Mode round's Burn Momentum is committed (momentum
// spent, card upgraded), but the round write that records the decision is
// refused. acceptRoundUpgrade logged it and still told the upgrade path "the
// round took it", so no separate narration ran; the entry stayed undecided,
// its card "in flight", and the GM's Send now kept the result the burn
// replaced — the round narrated the weak hit the player paid to leave.
//
// Now the committed upgrade leaves a receipt (on its result card and the
// canonical GM's page), the GMs are told, and the round decides the entry from
// it — on its next pass, or at Send now — never as Keep on the original.
//
// Production entry point on two GMs and two players (the multi-client
// harness): the real relay handlers, round transitions, persistence, burn and
// narration. Pacing, the interpreter, ability detection and dice are
// controlled at their boundaries (the probe's setup, issue #344 Appendix A).

import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';

vi.mock('../../src/pacing/router.js', async (importOriginal) => ({
  ...(await importOriginal()),
  routePacedInput: vi.fn(async () => ({ runMove: true, decision: 'MOVE', suggestedMove: null })),
  decidePacing: vi.fn(async () => ({ runMove: true, decision: 'MOVE', suggestedMove: null })),
}));
vi.mock('../../src/moves/interpreter.js', async (importOriginal) => ({
  ...(await importOriginal()),
  interpretMove: vi.fn(async (narration) => ({
    moveId: 'face_danger', moveName: 'Face Danger', statUsed: 'edge', adds: 0, rationale: 'test',
    mischiefApplied: false, playerNarration: narration, inputMethod: 'chat',
  })),
}));
vi.mock('../../src/ui/settingsPanel.js', async (importOriginal) => ({
  ...(await importOriginal()),
  confirmInterpretation: vi.fn(async () => true),
}));
vi.mock('../../src/moves/abilityScanner.js', async (importOriginal) => ({
  ...(await importOriginal()),
  scanForApplicableAbilities: vi.fn(async () => []),
}));
vi.mock('../../src/entities/entityExtractor.js', async (importOriginal) => ({
  ...(await importOriginal()),
  runCombinedDetectionPass: vi.fn(async () => ({ worldJournal: [], entities: [], renames: [] })),
  appendGenerativeTierUpdates: vi.fn(async () => {}),
}));
vi.mock('../../src/moves/resolver.js', async (importOriginal) => {
  const original = await importOriginal();
  return {
    ...original,
    // A weak hit that a burn of 9 raises to a strong hit: the round waits on Kira's decision.
    resolveMove: vi.fn((...args) => {
      const dice = vi.spyOn(Math, 'random').mockReturnValueOnce(0.35).mockReturnValueOnce(0.75).mockReturnValueOnce(0.4);
      try { return original.resolveMove(...args); } finally { dice.mockRestore(); }
    }),
  };
});

import { simulateTable, USERS, MODULE_ID } from '../helpers/multiClient.js';
import { scriptClaude, failWrites } from '../helpers/faults.js';
import { CampaignStateSchema } from '../../src/schemas.js';

const REPLY = 'Kira slips through the vent.\n```json\n{"newTruths":[],"stateChanges":[]}\n```';
const SESSION = { ...CampaignStateSchema, sessionActive: true, currentSessionId: 'sess-1', sessionNumber: 1, currentSceneId: 'sc-1', sceneTruths: [] };

let table;
const round = () => table.world.getSetting('batchMode.round');
const momentum = () => table.actors.get('pc-kira').system.momentum.value;
const roundCards = (roundId) => table.cards(f => f.narratorCard && f.roundId === roundId);
const unsavedNotices = () => table.cards(f => f.batchUpgradeUnsavedNotice);
// The round save that records Kira's burn.
const burnDecision = (w) => w.kind === 'setting' && w.key === `${MODULE_ID}.batchMode.round`
  && w.value?.entries?.['pl-1']?.upgrade?.decided === 'burn';

beforeAll(async () => {
  table = await simulateTable({ users: [USERS.GM, USERS.GM2, USERS.P1, USERS.P2] });
}, 30_000);
afterAll(() => table?.teardown());

beforeEach(async () => {
  await table.reset({ world: { settings: {
    chronicleAutoEntry: false, narratorSessionSummary: false, combatTrackerEnabled: false, campaignState: SESSION,
  } } });
  await table.setClaudeKey('gm-1', 'test-fixture-key');
  await table.setClaudeKey('gm-2', 'test-fixture-key');
  table.addActor({ id: 'pc-kira', name: 'Kira', ownership: { 'pl-1': 3 }, items: { contents: [] } });
  table.addActor({ id: 'pc-ren',  name: 'Ren',  ownership: { 'pl-2': 3 }, items: { contents: [] } });
  table.actors.get('pc-kira').system.momentum.value = 9;
  scriptClaude(table, { fallback: () => REPLY });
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
  expect(round()).toMatchObject({ number: 1, phase: 'upgrading' });
}

describe('issue #344 A01 — a burn the round did not save is still the round\'s', () => {
  it('control: a burn the round saves narrates the upgraded outcome once', async () => {
    await weakHitWaitingForKira();
    const r = round();
    await relay('pl-1', 'move.burnMomentum', { messageId: r.entries['pl-1'].rolled.cardId });
    await table.drain();
    expect(round().number).toBe(2);
    expect(roundCards(r.id)).toHaveLength(1);
    expect(roundCards(r.id)[0].flags[MODULE_ID].roundEntries[0].outcome).toBe('strong_hit');
    expect(unsavedNotices()).toHaveLength(0);
  }, 30_000);

  it('the round\'s save of the burn refused once: the round narrates the strong hit, momentum spent once, the GMs told', async () => {
    await weakHitWaitingForKira();
    const r = round();
    const cardId = r.entries['pl-1'].rolled.cardId;
    const fault = failWrites(table, burnDecision);
    await relay('pl-1', 'move.burnMomentum', { messageId: cardId });
    await table.drain();

    expect(fault.refused).toBe(1);
    expect(table.world.message(cardId).flags[MODULE_ID].burn.consumed).toBe(true);
    expect(momentum()).toBe(3);
    // It was: still upgrading, decided null — and Send now narrated the weak hit.
    expect(round().number).toBe(2);
    expect(roundCards(r.id)).toHaveLength(1);
    expect(roundCards(r.id)[0].flags[MODULE_ID].roundEntries[0].outcome).toBe('strong_hit');
    expect(table.world.message(cardId).flags[MODULE_ID].roundUpgradeReceipt).toMatchObject({ roundId: r.id, userId: 'pl-1', decision: 'burn' });
    expect(unsavedNotices().map(m => m.whisper)).toEqual([expect.arrayContaining(['gm-1', 'gm-2'])]);
  }, 30_000);

  it('while the world keeps refusing it, Send now never keeps the weak hit; once it lets the save through, the round narrates the strong hit', async () => {
    await weakHitWaitingForKira();
    const r = round();
    const cardId = r.entries['pl-1'].rolled.cardId;
    const fault = failWrites(table, burnDecision, { times: 1_000 });
    await relay('pl-1', 'move.burnMomentum', { messageId: cardId });
    await table.drain();
    expect(fault.refused).toBeGreaterThanOrEqual(1);
    expect(round()).toMatchObject({ id: r.id, phase: 'upgrading' });

    // Send now during the refusal: it kept the in-flight burn as the weak hit.
    await relay('gm-1', 'batch.sendNow', { roundId: r.id });
    await table.drain();
    expect(round()).toMatchObject({ id: r.id, phase: 'upgrading' });
    expect(roundCards(r.id)).toHaveLength(0);

    fault.off();
    await relay('gm-1', 'batch.sendNow', { roundId: r.id });
    await table.drain();

    expect(round().number).toBe(2);
    expect(roundCards(r.id)).toHaveLength(1);
    expect(roundCards(r.id)[0].flags[MODULE_ID].roundEntries[0].outcome, 'the burn the player paid for').toBe('strong_hit');
    expect(momentum()).toBe(3);
  }, 30_000);
});

// ROUND-RECEIPTS-PAGE-ONLY (issue #407, A01) — the burn's receipt was kept on
// its result card and the canonical GM's page alone. With the card's write
// refused too, a reload of that page — or the other GM taking the round over
// — before the round decided read the burn as not there: the round waited on
// it as an upgrade in flight, and Send now kept the weak hit, though the GMs
// were told the burn stands. Now a receipt its card refuses is kept on a
// GM-only world setting by round, cleared once the round decides the entry.
describe('ROUND-RECEIPTS-PAGE-ONLY (A01) — a burn its round and its card both refused outlives the page', () => {
  const receipts = () => table.world.getSetting('batchMode.upgradeReceipts');
  // The card's copy of the receipt.
  const receiptOnCard = (w) => w.kind === 'message.update' && w.changes?.[`flags.${MODULE_ID}.roundUpgradeReceipt`] !== undefined;

  beforeEach(async () => {
    // A session in play: a page reload does not take it for an idle one and begin another.
    await table.client('gm-1').setSetting('campaignState', { ...SESSION, lastSessionTimestamp: new Date().toISOString() });
    await table.settle();
  });

  /** Kira's burn committed; the round's save of it and its card's receipt refused — then the world lets the round's saves through. */
  async function burnKeptOnlyOnTheWorld() {
    // A receipt an earlier round left: dropped when this one is kept.
    await table.client('gm-1').setSetting('batchMode.upgradeReceipts', { 'round-gone': { 'pl-2': { roundId: 'round-gone', userId: 'pl-2', decision: 'burn' } } });
    await weakHitWaitingForKira();
    const r = round();
    const cardId = r.entries['pl-1'].rolled.cardId;
    const decision = failWrites(table, burnDecision, { times: 1_000 });
    const onCard = failWrites(table, receiptOnCard, { times: 1_000 });
    await relay('pl-1', 'move.burnMomentum', { messageId: cardId });
    await table.drain();
    expect(onCard.refused, 'setup: the card refused the receipt').toBe(1);
    expect(round()).toMatchObject({ id: r.id, phase: 'upgrading' });
    expect(round().entries['pl-1'].upgrade.decided).toBeNull();
    expect(table.world.message(cardId).flags[MODULE_ID].roundUpgradeReceipt).toBeUndefined();
    expect(momentum()).toBe(3);
    expect(unsavedNotices()).toHaveLength(1);
    expect(receipts()).toEqual({ [r.id]: { 'pl-1': expect.objectContaining({ roundId: r.id, userId: 'pl-1', decision: 'burn' }) } });
    decision.off();
    onCard.off();
    return r;
  }

  async function burnNarratedAndReceiptCleared(r) {
    // It was: still upgrading, the burn waited on as in flight — and Send now kept the weak hit.
    expect(round().number).toBe(2);
    expect(roundCards(r.id)).toHaveLength(1);
    expect(roundCards(r.id)[0].flags[MODULE_ID].roundEntries[0].outcome, 'the burn the player paid for').toBe('strong_hit');
    expect(momentum()).toBe(3);
    expect(receipts(), 'cleared once the round decided the entry').toEqual({});
  }

  it('the canonical GM\'s page reloads before the round decides: the round narrates the strong hit, and the receipt is cleared', async () => {
    const r = await burnKeptOnlyOnTheWorld();
    await table.reload('gm-1');
    await table.settle(); await table.drain();
    await burnNarratedAndReceiptCleared(r);
  }, 30_000);

  it('the other GM takes the round over before it decides: the same', async () => {
    const r = await burnKeptOnlyOnTheWorld();
    await table.leave('gm-1');
    await table.settle(); await table.drain();
    await burnNarratedAndReceiptCleared(r);
  }, 30_000);

  it('control: a receipt its card kept writes nothing to the world', async () => {
    await weakHitWaitingForKira();
    const r = round();
    const fault = failWrites(table, burnDecision);
    await relay('pl-1', 'move.burnMomentum', { messageId: r.entries['pl-1'].rolled.cardId });
    await table.drain();
    expect(fault.refused).toBe(1);
    expect(round().number).toBe(2);
    expect(receipts(), 'never written').toBeUndefined();
  }, 30_000);
});
