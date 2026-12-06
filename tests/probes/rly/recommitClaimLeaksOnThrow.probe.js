/**
 * RLY08.1 · RECOMMIT-CLAIM-LEAKS-ON-THROW — fifteenth bug audit probe
 *
 * Scenario: a Fulfill Your Vow miss offers "Recommit". The roller presses it;
 * the canonical GM claims the offer card (`recommitted: true`) and runs
 * performVowRecommit, which throws (resolveVowItemCopies / setVowItemTrack are
 * not try-wrapped). The throw is not a {ok:false, reason:'write-refused'} return.
 *
 * Correct: nothing was recommitted, so the claim is released (as a refused
 *   write's is, and as applyMilestoneSuggestion's failed post's is): the
 *   card's flag is not left true and the press can be made again.
 * Today:   only `_inFlight` is cleared in the finally; the claim flag stays
 *   true, every later press answers already-recommitted and the button is
 *   disabled for good, with nothing recommitted and nothing told.
 *
 * Real path: cardActions.applyVowRecommitOffer -> applyRollerRecommit (gmRelay
 *   "vow.recommit"); index.js performVowRecommit is the stubbed perform.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';

vi.mock('../../../src/index.js', () => ({
  performVowRecommit: vi.fn(async () => ({ ok: true })),
}));

import { applyVowRecommitOffer } from '../../../src/moves/cardActions.js';
import { performVowRecommit } from '../../../src/index.js';

const MODULE_ID = 'starforged-companion';
const GM_CTX = { requesterId: 'gm-1', requester: { id: 'gm-1', isGM: true, active: true }, requesterIsGM: true };

function makeCard(id, flags) {
  const msg = {
    id, content: '', author: null,
    flags: { [MODULE_ID]: { ...flags } },
    update: vi.fn(async (changes) => {
      for (const [path, val] of Object.entries(changes)) {
        const parts = path.split('.').slice(2);
        let cur = msg.flags[MODULE_ID];
        for (const p of parts.slice(0, -1)) cur = (cur[p] ??= {});
        cur[parts[parts.length - 1]] = val;
      }
    }),
  };
  return msg;
}

let offer;
beforeEach(() => {
  performVowRecommit.mockReset();
  performVowRecommit.mockResolvedValue({ ok: true });
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  vi.spyOn(console, 'debug').mockImplementation(() => {});
  offer = makeCard('vr-1', { vowRecommitOfferCard: true, vowName: 'Find the Beacon' });
  game.messages = { get: (id) => (id === 'vr-1' ? offer : null) };
});

describe('RLY08.1 — a recommit that throws releases its claim', () => {
  it('control: a refused write releases the claim and the press can be made again', async () => {
    performVowRecommit.mockResolvedValueOnce({ ok: false, reason: 'write-refused' });
    expect(await applyVowRecommitOffer({ messageId: 'vr-1' }, GM_CTX)).toEqual({ applied: false, reason: 'write-refused' });
    expect(offer.flags[MODULE_ID].recommitted).toBe(false);
    expect(await applyVowRecommitOffer({ messageId: 'vr-1' }, GM_CTX)).toEqual({ applied: true });
  });

  it('a thrown perform leaves the offer unclaimed', async () => {
    performVowRecommit.mockRejectedValueOnce(new Error('setVowItemTrack blew up'));
    await applyVowRecommitOffer({ messageId: 'vr-1' }, GM_CTX).catch(() => {});
    // Fails today: true — the card is claimed though nothing was recommitted.
    expect(offer.flags[MODULE_ID].recommitted).not.toBe(true);
  });

  it('...and the press can be made again', async () => {
    performVowRecommit.mockRejectedValueOnce(new Error('setVowItemTrack blew up'));
    await applyVowRecommitOffer({ messageId: 'vr-1' }, GM_CTX).catch(() => {});
    // Fails today: { applied: false, reason: 'already-recommitted' }
    expect(await applyVowRecommitOffer({ messageId: 'vr-1' }, GM_CTX)).toEqual({ applied: true });
  });
});
