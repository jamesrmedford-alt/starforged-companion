/**
 * BATCH03.2 · ROUND-PARTICIPANTS-SAME-PC-TWICE — fifteenth bug audit probe
 *
 * Scenario: two connected players with no assigned character both own the same
 * PC (a shared party PC, or both have User Configuration -> Character pointing
 * at it). A round opens with participantsFrom({ users, pcs }).
 *
 * Correct: "every connected user with a PC of their own" (round.js doc) - one
 *   PC takes at most one entry in a round, so it cannot act, roll and be paid
 *   twice.
 * Today:   participantsFrom returns two participants with actorId pc-kira; the
 *   round keys entries by userId, so both entries exist and both are rolled.
 *
 * Real path: driver.js currentParticipants -> participantsFrom -> createRound.
 */
import { describe, it, expect } from 'vitest';
import { participantsFrom, createRound } from '../../../src/batch/round.js';

const NOW = '2026-11-06T10:00:00.000Z';
const actorIds = (list) => list.map(p => p.actorId);

describe('ROUND-PARTICIPANTS-SAME-PC-TWICE', () => {
  it('control: two players with different PCs get one entry each', () => {
    const users = [{ id: 'u1', active: true }, { id: 'u2', active: true }];
    const pcs = [{ id: 'pc-kira', ownerIds: ['u1'] }, { id: 'pc-ren', ownerIds: ['u2'] }];
    expect(actorIds(participantsFrom({ users, pcs }))).toEqual(['pc-kira', 'pc-ren']);
  });

  it('a PC co-owned by two players appears in the round once', () => {
    const users = [{ id: 'u1', active: true }, { id: 'u2', active: true }];
    const pcs = [{ id: 'pc-kira', ownerIds: ['u1', 'u2'] }];
    const participants = participantsFrom({ users, pcs });
    const round = createRound({ id: 'r1', number: 1, sessionId: 's1', now: NOW, participants });
    const acting = Object.values(round.entries).map(e => e.actorId);
    expect(acting).toEqual(['pc-kira']);
  });

  it('two users assigned the same character give that PC one participant', () => {
    const users = [{ id: 'u1', active: true, characterId: 'pc-kira' }, { id: 'u2', active: true, characterId: 'pc-kira' }];
    const pcs = [{ id: 'pc-kira', ownerIds: [] }];
    expect(actorIds(participantsFrom({ users, pcs }))).toEqual(['pc-kira']);
  });
});
