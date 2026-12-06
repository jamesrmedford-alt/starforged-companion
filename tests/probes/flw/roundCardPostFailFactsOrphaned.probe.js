/**
 * FLW10.2 · ROUND-CARD-POST-FAIL-FACTS-ORPHANED — fifteenth bug audit probe
 *
 * Scenario: narrateRound gets prose plus a fact block (one truth). The sidecar
 * is applied, stamping the truth with the round's narrationId. Then posting
 * the round narration card rejects (ChatMessage.create refused). The catch
 * posts the round's fallback card instead.
 *
 * Correct: a fact is never left stamped with an id no card carries (narrator-
 * memory invariant 1; the comment at narrator.js applyNarratorSidecar: a
 * fallback card carries no narrationId, so nothing of its fact block is
 * recorded). Either the truth is not on the ledger, or a card carrying its
 * narrationId exists for the X-Card to retract.
 * Today:   the truth stays on the ledger stamped with a narrationId, and the
 * only card posted is the fallback, which carries none.
 *
 * Real path: narrateRound -> applyNarratorSidecar -> postRoundNarrationCard
 * (throws) -> postRoundFallbackCard (src/batch/driver.js calls narrateRound).
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('../../../src/api-proxy.js', () => ({ apiPost: vi.fn() }));

import { apiPost } from '../../../src/api-proxy.js';
import { narrateRound } from '../../../src/narration/narrator.js';

const MODULE_ID = 'starforged-companion';
const KEY = `${MODULE_ID}.campaignState`;
const REPLY = 'The hatch groans open on a dim corridor.\n```json\n'
  + JSON.stringify({ newTruths: [{ subject: 'Hatch', fact: 'Groans when it opens' }] })
  + '\n```';

const ROUND = {
  id: 'round-1', number: 1, sessionId: 's1', acting: ['pl-1'],
  entries: { 'pl-1': { userId: 'pl-1', actorId: 'pc-kira', actorName: 'Kira', text: 'I open the hatch.',
    rolled: { narrationInput: { kind: 'move', moveId: 'face_danger', moveName: 'Face Danger', outcome: 'strong_hit', outcomeLabel: 'Strong Hit' } } } },
};
const STATE = () => ({ currentSessionId: 's1', sessionNumber: 2, currentSceneId: 'sc-1', sceneTruths: [],
  sceneState: { bySubject: {}, sceneId: 'sc-1' }, sceneFrame: null });
const stored = () => game.settings.get(MODULE_ID, 'campaignState');
const flagsOf = (m) => m?.flags?.[MODULE_ID] ?? {};

let realCreate;
beforeEach(() => {
  ChatMessage._reset();
  global.game.messages = { contents: [] };
  global.game.users = Object.assign([{ id: 'gm-1', isGM: true, active: true }], {
    get: (id) => (id === 'gm-1' ? { id: 'gm-1', isGM: true, active: true } : null),
  });
  global.game.user = global.game.users[0];
  game.settings._store.set(`${MODULE_ID}.claudeApiKey`, 'sk-ant-test');
  game.settings._store.set(KEY, STATE());
  vi.mocked(apiPost).mockResolvedValue({ content: [{ type: 'text', text: REPLY }] });
  realCreate = ChatMessage.create;
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  ChatMessage.create = realCreate;
  vi.restoreAllMocks();
  game.settings._store.clear();
  vi.mocked(apiPost).mockReset();
});

function refuseNarrationCard() {
  ChatMessage.create = vi.fn(async (data) => {
    if (flagsOf(data).narrationCard && !flagsOf(data).narrationFallback) throw new Error('ChatMessage.create refused');
    return realCreate.call(ChatMessage, data);
  });
}

describe('round narration card post failure', () => {
  it('control: card posts normally, its truth is stamped with the card\'s narrationId', async () => {
    const told = await narrateRound({ round: ROUND, campaignState: STATE() });
    expect(told.posted).toBe('card');
    await new Promise(r => setTimeout(r, 0));
    const ids = ChatMessage._created.map(m => flagsOf(m).narrationId).filter(Boolean);
    const truths = stored().sceneTruths;
    expect(truths.length).toBe(1);
    expect(ids).toContain(truths[0].narrationId);
  });

  it('a truth is never left stamped with a narrationId that no posted card carries', async () => {
    refuseNarrationCard();
    const told = await narrateRound({ round: ROUND, campaignState: STATE() });
    expect(told.posted).toBe('fallback');
    await new Promise(r => setTimeout(r, 0));
    const cardIds = new Set(ChatMessage._created.map(m => flagsOf(m).narrationId).filter(Boolean));
    const orphaned = (stored().sceneTruths ?? []).filter(t => t.narrationId && !cardIds.has(t.narrationId));
    expect(orphaned).toEqual([]);
  });
});
