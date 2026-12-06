/**
 * FLW17.1 · UPGRADE-RECORDED-IN-CURRENT-SESSION-NOT-ITS-MOVES — fifteenth bug audit probe
 *
 * Scenario: a move is rolled in session A and recorded as a miss. Session A is
 *   over and session B is current when the player presses Burn (or Improve) on
 *   the old card, so burnMomentum.js / improveResult.js call
 *   recordEvent("move.upgraded", { ref: { res }, d: {...} }) with no `session`.
 * Correct: the upgrade belongs to the move's own session: session A's beat for
 *   that move reads the upgrade (its outcome is the burned one), and session B
 *   holds no unjoined upgrade event.
 * Today:   buildEvent stamps the event with currentSessionId (B). Read per
 *   session, B has no beat for the resolution, so the event is dropped there;
 *   A's beat still says a miss, with upgraded null.
 *
 * Real path: recordEvent (record.js buildEvent) -> store -> readRecord
 *   (read.js sessionBeats, per-session byRes).
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { recordEvent, recordSettled, _resetRecordForTests } from '../../../src/record/record.js';
import { readRecord } from '../../../src/record/read.js';
import { installJournalMock } from '../../helpers/fullStateFixture.js';
import { recordedEvent, seedSessionRecord } from '../../helpers/sessionRecordSeed.js';

const MODULE_ID = 'starforged-companion';
let journals;

beforeEach(async () => {
  journals = installJournalMock();
  game.settings._store.clear();
  game.user.isGM = true;
  _resetRecordForTests?.();
  await seedSessionRecord('sess-A', [
    recordedEvent('sess-A', 'session.begun', { d: { number: 1, table: {} } }),
    recordedEvent('sess-A', 'move.resolved', { who: { actor: 'pc-kira' }, ref: { res: 'res-1' },
      d: { moveId: 'face_danger', moveName: 'Face Danger', outcome: 'miss' } }),
    recordedEvent('sess-A', 'session.ended', { d: {} }),
  ], { number: 1 });
  await seedSessionRecord('sess-B', [
    recordedEvent('sess-B', 'session.begun', { d: { number: 2, table: {} } }),
  ], { number: 2, createdAt: Date.now() - 1_000_000 });
});
afterEach(() => { journals.restore(); });

const setCurrent = (id) => game.settings._store.set(`${MODULE_ID}.campaignState`, { currentSessionId: id, characterIds: [] });
const movesOf = (id) => readRecord({ session: id }).sessions[0].beats.filter(b => b.move);

describe('FLW17.1 — an upgrade of an earlier session\'s move', () => {
  it('control: an upgrade pressed in the move\'s own session is on that move', async () => {
    setCurrent('sess-A');
    recordEvent('move.upgraded', { ref: { res: 'res-1' }, d: { how: 'burn', from: 'miss', to: 'strong_hit' } });
    await recordSettled();
    const [beat] = movesOf('sess-A');
    expect(beat.move.upgraded).toMatchObject({ how: 'burn', to: 'strong_hit' });
    expect(beat.move.outcome).toBe('strong_hit');
  });

  it('an upgrade pressed after the session turned is on the move\'s own session', async () => {
    setCurrent('sess-B');
    recordEvent('move.upgraded', { ref: { res: 'res-1' }, d: { how: 'burn', from: 'miss', to: 'strong_hit' } });
    await recordSettled();
    const [beat] = movesOf('sess-A');
    expect({ upgraded: beat.move.upgraded?.to ?? null, outcome: beat.move.outcome }).toEqual({ upgraded: 'strong_hit', outcome: 'strong_hit' });
  });
});
