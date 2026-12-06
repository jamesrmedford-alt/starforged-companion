/**
 * BATCH03.1 · ROUND-SUBMIT-DROPS-CARD-MOVE — fifteenth bug audit probe
 * (INCOMPLETE-FIX of issue #345 AA37 CARD-MOVE-ENTRY-DROPPED-BY-PASS / ROUND-ONE-OFFER-SLOT)
 *
 * Scenario: a player presses a card button before writing anything; offerForcedMove
 *   makes the card's move the entry (readAs.messageId = the card's chat message).
 *   Its reading fails, so the entry carries an error and the round window shows the
 *   text box (roundWindow: `writing = ... || own.error`). The player types a line
 *   and submits it (relay applyBatchSubmit -> submitEntry).
 *
 * Correct: the card's move is not dropped: like Withdraw / Pass / Edit it is kept
 *   as the offer (offerKept) and, when the round resolves without it, takeCardMoves
 *   hands it back to be held for the next round.
 * Today:   submitEntry writes `readAs: null` with no offerKept, so the card's
 *   message id is gone: neither offered, nor held; its card stays claimed.
 *
 * Real path: offerForcedMove, readingFailed, submitEntry, withdrawEntry, takeCardMoves.
 */
import { describe, it, expect } from 'vitest';
import * as R from '../../../src/batch/round.js';

const NOW = '2026-01-01T00:00:00.000Z';
const U = 'u1';
const open = () => R.createRound({ id: 'r1', number: 1, sessionId: 's1', now: NOW, participants: [
  { userId: U, userName: 'Kira', actorId: 'a1', characterName: 'Kira' },
] });

function cardEntryWithFailedReading() {
  let r = open();
  const res = R.offerForcedMove(r, { userId: U, text: 'Roll', forced: { moveId: 'x' }, submissionId: 's1', now: NOW, messageId: 'm1' });
  expect(res.read).toBe(true);
  r = R.readingFailed(res.round, { userId: U, submissionId: 's1', error: 'x' });
  expect(r.entries[U].error).toBe('x');
  return r;
}

describe('BATCH03.1 — rewriting after a failed card-move reading keeps the card move', () => {
  it('control: withdrawing the failed card-move entry holds the card move', () => {
    const r = R.withdrawEntry(cardEntryWithFailedReading(), { userId: U });
    expect(R.takeCardMoves(r, { acting: [] }).held).toEqual([{ userId: U, messageId: 'm1' }]);
  });

  it('control: a failed card-move entry left alone is held', () => {
    expect(R.takeCardMoves(cardEntryWithFailedReading(), { acting: [] }).held).toEqual([{ userId: U, messageId: 'm1' }]);
  });

  it('submitting a rewritten line keeps the card move for the next round', () => {
    const r = R.submitEntry(cardEntryWithFailedReading(), { userId: U, text: 'I wait', submissionId: 's2', now: NOW });
    expect(r.entries[U].text).toBe('I wait');
    // Fails today: held is [] — the card move's id was discarded.
    expect(R.takeCardMoves(r, { acting: [] }).held).toEqual([{ userId: U, messageId: 'm1' }]);
  });
});
