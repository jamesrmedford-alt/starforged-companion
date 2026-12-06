/* global makeTestActor */
/**
 * FLW27.1 · ROUND-FOE-LINE-SKIPPED — fifteenth bug audit probe
 * (INCOMPLETE-FIX of FIGHT-PAST-ITS-END)
 *
 * Scenario: a combat track is open and full (40 ticks). A Strike is narrated.
 * Alone (narrateResolution) the request carries NOT SO [foe]: the foe is never
 * told destroyed; only Take Decisive Action ends the fight.
 * Correct: the same Strike as a Batch Mode round entry carries the same [foe]
 *   line in the narrator's user message.
 * Today: narrateRound never calls fightStandingOf, so the entry's input has no
 *   fightStanding and resultObligations skips the [foe] line.
 *
 * Real path: narrateRound -> roundObligationsFor / buildRoundUserMessage ->
 * obligationsFor('round-entry') -> resultObligations (obligations.js);
 * narrateResolution -> fightStandingOf.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';

const sent = [];
vi.mock('../../../src/api-proxy.js', () => ({
  apiPost: vi.fn(async (_url, _headers, body) => {
    const model = String(body?.model ?? '');
    if (model.includes('haiku')) return { content: [{ type: 'text', text: '{}' }], stop_reason: 'end_turn', usage: { input_tokens: 1, output_tokens: 1 } };
    sent.push(JSON.stringify(body?.messages ?? ''));
    const text = 'The deck hums underfoot.\n```json\n{"newTruths":[],"stateChanges":[]}\n```';
    return { content: [{ type: 'text', text }], stop_reason: 'end_turn', usage: { input_tokens: 1, output_tokens: 1 } };
  }),
}));
vi.mock('../../../src/system/campaignTruths.js', async () => {
  const actual = await vi.importActual('../../../src/system/campaignTruths.js');
  return { ...actual, buildCampaignTruthsBlock: vi.fn(async () => '') };
});

import { narrateResolution, narrateRound } from '../../../src/narration/narrator.js';
import { CampaignStateSchema } from '../../../src/schemas.js';

const MODULE_ID = 'starforged-companion';
const KEY = `${MODULE_ID}.campaignState`;
const state = () => game.settings.get(MODULE_ID, 'campaignState');
const FOE = 'NOT SO';

function fullFight(ticks) {
  const tracks = [{ id: 'fight-1', type: 'combat', label: 'The Ashen Wake', ticks, completed: false, positions: {} }];
  game.journal = [{ name: 'Starforged Progress Tracks', getFlag: (m, k) => (m === MODULE_ID && k === 'tracks' ? tracks : null) }];
}

beforeEach(() => {
  sent.length = 0;
  ChatMessage._reset();
  game.actors._reset();
  global.game.messages = { get contents() { return ChatMessage._created; } };
  global.game.users = Object.assign([{ id: 'gm-1', isGM: true, active: true }], {
    get: (id) => (id === 'gm-1' ? { id: 'gm-1', isGM: true, active: true } : null),
  });
  global.game.user = global.game.users[0];
  const store = game.settings._store;
  store.clear();
  store.set(`${MODULE_ID}.claudeApiKey`, 'sk-ant-test');
  store.set(`${MODULE_ID}.chronicleAutoEntry`, false);
  store.set(`${MODULE_ID}.worldSnapshot`, false);
  store.set(KEY, { ...CampaignStateSchema, sessionActive: true, currentSessionId: 'sess-1', sessionNumber: 1, currentSceneId: 'sc-1', sceneTruths: [] });
  game.actors._set('a-actor', makeTestActor({ id: 'a-actor', name: 'Isaac Sutton' }));
});

const roundOf = (moveId) => ({
  id: 'round-1', number: 1, sessionId: 'sess-1', acting: ['gm-1'],
  entries: { 'gm-1': { userId: 'gm-1', actorId: 'a-actor', actorName: 'Isaac Sutton', userName: 'GM', text: 'I fire on the raider.',
    rolled: { narrationInput: { kind: 'move', moveId, moveName: moveId, outcome: 'strong_hit', outcomeLabel: 'Strong hit', resolutionId: 'res-r',
      isMatch: false, oracleSeeds: null, skeletonRequests: [], endingTrackIds: [],
      relevance: { resolvedClass: 'interaction', entityIds: [], entityTypes: [] } } } } },
});

describe('FLW27.1 — a Strike in a Batch Mode round is told NOT SO [foe] on an open fight', () => {
  it('control: the same Strike made alone carries the [foe] line', async () => {
    fullFight(40);
    await narrateResolution({ _id: 'res-1', moveId: 'strike', moveName: 'Strike', outcome: 'strong_hit', outcomeLabel: 'Strong hit', playerNarration: 'I fire on the raider.' },
      state(), { actorId: 'a-actor' });
    expect(sent.length).toBeGreaterThan(0);
    expect(sent.at(-1)).toContain('[foe]');
  });

  it('control: a round entry for a move that does not oblige [foe] sends a round message', async () => {
    fullFight(40);
    const res = await narrateRound({ round: roundOf('face_danger'), campaignState: state() });
    expect(res?.posted).toBe('card');
    expect(sent.at(-1)).not.toContain('[foe]');
  });

  it('a Strike round entry on a full open fight carries the [foe] line', async () => {
    fullFight(40);
    const res = await narrateRound({ round: roundOf('strike'), campaignState: state() });
    expect(res?.posted, 'the round was narrated (setup)').toBe('card');
    // Fails today: no [foe] line is built for the round entry.
    expect(sent.at(-1)).toContain('[foe]');
  });
});
