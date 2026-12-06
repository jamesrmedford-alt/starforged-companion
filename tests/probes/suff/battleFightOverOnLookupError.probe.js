/**
 * SUFF05.1 · BATTLE-FIGHT-OVER-ON-LOOKUP-ERROR — fifteenth bug audit probe
 *
 * Scenario: the GM presses "Battle instead" on a combat-track card that carries
 * a trackId. The progress-track listing rejects (a transient failure).
 *
 * Correct: the fight is not known to be over, so the button stays armed: the
 *   card is not stamped battleClaimed "fight-over" and the press is not
 *   reported as "fight-over" (a retry stays possible).
 * Today:   `(await listProgressTracks().catch(() => []))` turns the failure
 *   into an empty list, find() gives undefined, and `!fight` is read as "fight
 *   over": the card is stamped battleClaimed "fight-over" for good, nothing
 *   is posted, and the open fight can never be Battled from that card.
 *
 * Real path: relay handler "combatTrack.battle" -> applyCombatTrackBattle
 * (src/moves/cardActions.js).
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';

const listMock = vi.fn();
vi.mock('../../../src/ui/progressTracks.js', async (original) => ({
  ...(await original()), listProgressTracks: (...a) => listMock(...a),
}));

import { applyCombatTrackBattle } from '../../../src/moves/cardActions.js';

const MODULE_ID = 'starforged-companion';

function makeCard() {
  const msg = {
    id: 'card-1',
    flags: { [MODULE_ID]: { combatTrackCard: true, created: true, trackId: 'fight-1', trackLabel: 'Raiders' } },
    updates: [],
    async update(changes) { this.updates.push(changes); return this; },
  };
  globalThis.game.messages = { get: (id) => (id === 'card-1' ? msg : null) };
  return msg;
}
const stamps = (msg) => msg.updates.map(u => u[`flags.${MODULE_ID}.battleClaimed`]);
const ctx = { requesterId: 'gm-1', requesterIsGM: true };

describe('SUFF05.1 battle press when the track listing fails', () => {
  beforeEach(() => { listMock.mockReset(); });

  it('control: an open fight is claimed and Battle is posted', async () => {
    listMock.mockResolvedValue([{ id: 'fight-1', label: 'Raiders', completed: false }]);
    const msg = makeCard();
    const r = await applyCombatTrackBattle({ messageId: 'card-1' }, ctx);
    expect(r).toMatchObject({ posted: true });
    expect(stamps(msg)).toEqual([true]);
  });

  it('control: a completed fight closes the button as fight-over', async () => {
    listMock.mockResolvedValue([{ id: 'fight-1', label: 'Raiders', completed: true }]);
    const msg = makeCard();
    const r = await applyCombatTrackBattle({ messageId: 'card-1' }, ctx);
    expect(r).toMatchObject({ posted: false, reason: 'fight-over' });
    expect(stamps(msg)).toEqual(['fight-over']);
  });

  it('a failed track listing does not close the button as "fight-over"', async () => {
    listMock.mockRejectedValue(new Error('journal unavailable'));
    const msg = makeCard();
    const r = await applyCombatTrackBattle({ messageId: 'card-1' }, ctx);
    expect(stamps(msg)).not.toContain('fight-over');
    expect(r.reason).not.toBe('fight-over');
  });
});
