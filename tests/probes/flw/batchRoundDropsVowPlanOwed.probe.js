/**
 * FLW04.1 · BATCH-ROUND-DROPS-VOW-PLAN-OWED — fifteenth bug audit probe
 *
 * Scenario: a vow with a decided hidden plan (four clues, none shown). The
 * player's Reach a Milestone is narrated. Once as a single move, once as an
 * entry of a Batch Mode round.
 *
 * Correct: the round's narration is asked for the plan's next clue (TELL
 *   [clue]) exactly as a single move's is, and the clue is marked shown
 *   (revealedBy) when the narration is applied.
 * Today:   narrateRound's roundWhoVowDecisions keeps only decide/request from
 *   vowPlanOwedFor and discards `lines` and `reveals`; narrationInputFrom
 *   carries no planOwed. The round's user message has no [clue] line and the
 *   clue stays unshown.
 *
 * Real path: narrateRound -> roundWhoVowDecisions -> vowPlanOwedFor (narrator.js);
 *   control: narrateResolution -> vowPlanOwedFor -> obligations.resultObligations.
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { extractSidecar } from '../../../src/factContinuity/sidecarParser.js';
import { simulateTable, USERS } from '../../helpers/multiClient.js';
import { MODULE_ID, resetSkeletonTable, gmOf, plansOf, onGm, narrationCallsOf } from '../../helpers/skeletonTable.js';

const VOW = 'Find who is raiding the Cinder Expanse lanes';
const RUN = fileURLToPath(new URL('../../../test/ci/playwright/explorations/long-haul-live-20261127-202557/replay.json', import.meta.url));
const A3 = (() => {
  const exchanges = JSON.parse(readFileSync(RUN, 'utf8')).recording.exchanges;
  const reply = exchanges.find(e => e.step === 'a3' && e.kind === 'callNarratorAPI>call');
  const text = typeof reply.response === 'object' ? reply.response.content[0].text : reply.response;
  return extractSidecar(text).sidecar.plans[0];
})();

describe('FLW04.1 — a milestone entry in a Batch Mode round owes the plan\'s clue', () => {
  let table;
  let restore;
  beforeAll(async () => { table = await simulateTable({ users: [USERS.GM, USERS.P1] }); }, 30_000);
  afterAll(() => table?.teardown());
  beforeEach(async () => {
    restore = await resetSkeletonTable(table);
    table.actors.get('pc-kira').items.contents.push({
      id: 'vow-kira', type: 'progress', name: VOW, flags: { [MODULE_ID]: { vowId: 'vid-kira' } },
      system: { subtype: 'vow', rank: 'dangerous', current: 8, completed: false },
    });
  });
  afterEach(() => restore?.());

  async function filePlan() {
    const secrets = await gmOf(table).import('../../src/world/secrets.js');
    return onGm(table, () => secrets.createSkeleton({
      kind: 'vow', subject: { type: 'vow', id: 'vid-kira', name: VOW }, truth: A3.truth,
      escalation: A3.escalation, clues: A3.clues, resolutions: A3.resolutions, sceneId: 'sc-old', sessionId: 's-0',
    }));
  }
  const planNow = (id) => plansOf(table).find(p => p.id === id);
  const stateNow = () => foundry.utils.deepClone(game.settings.get(MODULE_ID, 'campaignState'));

  const round = (input) => ({ id: 'round-1', number: 1, phase: 'narrating', acting: ['pl-1'], entries: { 'pl-1': {
    userId: 'pl-1', actorId: 'pc-kira', actorName: 'Kira', userName: 'Pat', text: 'I lay out what the ledger page proves.',
    rolled: { narrationInput: { kind: 'move', resolutionId: 'res-pl-1', statUsed: null, isMatch: false, oracleSeeds: null, skeletonRequests: [],
      endingTrackIds: [], relevance: { resolvedClass: 'interaction', entityIds: [], entityTypes: [] }, ...input } } } } });
  const MILESTONE = { moveId: 'reach_a_milestone', moveName: 'Reach a Milestone', outcome: null, outcomeLabel: null,
    loremasterContext: '[MOVE: Reach a Milestone]' };

  async function narrateTheRound() {
    const { narrateRound } = await gmOf(table).import('../../src/narration/narrator.js');
    return onGm(table, () => narrateRound({ round: round(MILESTONE), campaignState: stateNow() }));
  }
  async function narrateSingle() {
    const { narrateResolution } = await gmOf(table).import('../../src/narration/narrator.js');
    return onGm(table, () => narrateResolution({ _id: 'res-single', oracleSeeds: null, playerNarration: '', ...MILESTONE },
      stateNow(), { speakerActorId: 'pc-kira', moveTarget: VOW }));
  }

  it('control: a single-move milestone is asked for the clue and marks it shown', async () => {
    const filed = await filePlan();
    await narrateSingle();
    const asked = narrationCallsOf(table).at(-1).userText;
    expect(asked).toContain('[clue] THE HEADWAY TURNS SOMETHING UP.');
    expect(planNow(filed.id).clues[0].revealed).toBe(true);
  }, 60_000);

  it('the round\'s milestone entry is asked for the plan\'s clue', async () => {
    await filePlan();
    const res = await narrateTheRound();
    expect(res.posted, 'the round narrated (setup)').toBe('card');
    const asked = narrationCallsOf(table).at(-1).userText;
    expect(asked).toContain('[clue] THE HEADWAY TURNS SOMETHING UP.');
  }, 60_000);

  it('…and the clue is marked shown by the round\'s narration', async () => {
    const filed = await filePlan();
    await narrateTheRound();
    expect(planNow(filed.id).clues[0].revealed).toBe(true);
  }, 60_000);
});
