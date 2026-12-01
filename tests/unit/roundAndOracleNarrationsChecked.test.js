/**
 * STARFORGED COMPANION
 * tests/unit/roundAndOracleNarrationsChecked.test.js
 *
 * Overhaul 4: the round's narration and the oracle follow-up's are checked
 * against their obligations block before they post, as the move's and the
 * paced line's are (moves/contracts/checks.js narrateKeepingObligations). A
 * round told with an outcome's name is asked once more ([apparatus],
 * certain). An oracle's answer was told ([oracle]) and read by no judge since
 * issue #407 (ORACLE-JUDGE-TRIPS-ON-QUESTION): its NOT SO line tripped on the
 * question's own words on nearly every yes/no follow-up, for a verdict that
 * acted on nothing. Issue #410 D2 then measured the narrator's two [oracle]
 * lines and cut them (test/ci/playwright/measures/oracle-line,
 * oracle-against-scene): the follow-up's own block gives the answer and the
 * mode's role says it binds; its narration is still checked against the
 * lines it has ([apparatus], [person]).
 *
 * Each call's kind, as the scripted playthroughs' strict replay files it
 * (test/ci/playwright/lib/claude.mjs callerKind — the two named module frames
 * above apiPost, looking through the check), read off the real stack: the
 * narration and its re-ask are the narrator function's
 * (`callNarratorAPI>narrateRound`, `>narrateOracleFollowup`), the judge is
 * `judgeNarration>` the narration it judges.
 */

/* global makeTestActor */
import path from 'node:path';
import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../../src/api-proxy.js', () => ({ apiPost: vi.fn() }));

import { callerKind } from '../../test/ci/playwright/lib/claude.mjs';
import { apiPost } from '../../src/api-proxy.js';
import { narrateOracleFollowup, narrateRound, narrateSessionVignette } from '../../src/narration/narrator.js';

const MODULE_ID = 'starforged-companion';
const KEY = `${MODULE_ID}.campaignState`;
const SIDECAR = '\n```json\n{"newTruths":[],"stateChanges":[]}\n```';
const ROOT = path.resolve(__dirname, '../..');
const reply = (text) => ({ content: [{ type: 'text', text }], usage: { input_tokens: 1, output_tokens: 1 }, stop_reason: 'end_turn' });
const userOf = (call) => String(call[2]?.messages?.[0]?.content ?? '');
const systemOf = (call) => (Array.isArray(call[2]?.system) ? call[2].system.map(b => b?.text ?? '').join('\n') : String(call[2]?.system ?? ''));
const labelOf = (call) => call[3]?.label ?? null;

/** The stack as the browser has it: the module's files under /modules/starforged-companion/. */
// vite-node calls an imported function through its module namespace — "at Module.narrateRound" — where the browser says "at narrateRound".
const asModuleStack = (stack) => String(stack).split(`${ROOT}/src/`).join('http://foundry:30000/modules/starforged-companion/src/')
  .replace(/^(\s+at (?:async )?)Module\./gm, '$1');

let kinds = [];
/** apiPost answers `texts` in turn, noting each call's kind from the stack at the call. */
function answer(...texts) {
  const queue = texts.map(reply);
  apiPost.mockImplementation(async () => {
    kinds.push(callerKind(asModuleStack(new Error().stack)));   // read before any await
    return queue.shift() ?? reply('');
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  kinds = [];
  ChatMessage._reset();
  game.settings._store.clear();
  game.actors._reset();
  global.game.messages = { contents: [] };
  global.game.user = { id: 'gm-1', isGM: true };
  game.settings._store.set(`${MODULE_ID}.claudeApiKey`, 'sk-ant-test');
  game.settings._store.set(KEY, {
    currentSessionId: 'sess-3', sessionNumber: 3, currentSceneId: 'sc-3',
    sceneTruths: [], sceneState: { bySubject: {}, sceneId: 'sc-3' }, sceneFrame: null,
  });
});

describe("the oracle follow-up's narration is checked", () => {
  // Issue #407 (ORACLE-JUDGE-TRIPS-ON-QUESTION): [oracle] passed the labelled
  // set (issue #399 D7), but live it tripped on the question's own words on
  // nearly every yes/no follow-up — 15 of 15 at depth 2 — and of the 18 live
  // follow-ups judged, its two flags were both wrong. No verdict acted (issue
  // #402, change 5): each was a call for a log line. Retired from the judge,
  // and still told to the narrator: "- [oracle] The answer is NO: to "Is anyone
  // left alive aboard the wreck?", the oracle says no. …" and "- [oracle]
  // Nothing in the prose may say, show or imply yes, or leave it open."
  // Issue #410 D2 measured those two lines and cut them: the answer was told
  // as given in 45 of 45 replies with them and without, and again on a NO
  // rolled against a scene that had shown someone aboard
  // (test/ci/playwright/measures/oracle-line, oracle-against-scene).
  it('a NO told as a yes, in the question\'s own words: no [oracle] line is sent and no judge reads it — one call, and the narration posts as written', async () => {
    answer('A thin voice answers — someone is left alive aboard the wreck.' + SIDECAR);
    const text = await narrateOracleFollowup({
      kind: 'oracle_yes_no', oracleName: 'Ask the Oracle (likely)', question: 'Is anyone left alive aboard the wreck?',
      rolledLine: 'd100 = 97 → NO', campaignState: game.settings.get(MODULE_ID, 'campaignState'),
    });
    expect(apiPost.mock.calls.map(labelOf)).toEqual(['narrator:narrateOracleFollowup']);
    // The narrator is given the answer by the follow-up's own block, with the question, and the mode's role says it binds…
    expect(userOf(apiPost.mock.calls[0])).toContain('Question or context: Is anyone left alive aboard the wreck?\nMechanical result: d100 = 97 → NO\n');
    expect(systemOf(apiPost.mock.calls[0])).toMatch(/The oracle's answer is the table's, not yours, and it binds the story from here/);
    // …and is no longer told it again as TELL [oracle], nor its opposite as NOT SO [oracle].
    expect(userOf(apiPost.mock.calls[0])).not.toContain('[oracle]');
    expect(userOf(apiPost.mock.calls[0])).not.toMatch(/The answer is NO|say, show or imply yes/);
    expect(userOf(apiPost.mock.calls[0])).toContain('- [apparatus] ');
    expect(text).toBe('A thin voice answers — someone is left alive aboard the wreck.');
    expect(kinds).toEqual(['callNarratorAPI>narrateOracleFollowup']);
  });

  // Issue #407 (ORACLE-FOLLOWUP-THIRD-PERSON): the follow-up's request had no
  // [person] line, and all five live replies to situation S8's named her
  // outside speech ("Mira Kestrel, customs clerk, watches it from the dock window").
  it('told in the second person, a draft that names the roller\'s character outside speech is asked once more ([person])', async () => {
    game.actors._set('pc-mira', makeTestActor({ id: 'pc-mira', name: 'Mira Kestrel', hasPlayerOwner: true }));
    answer('Mira Kestrel watches the running light stutter on along the hull.' + SIDECAR,
      'You watch the running light stutter on along the hull.' + SIDECAR);
    const text = await narrateOracleFollowup({
      kind: 'oracle_yes_no', oracleName: 'Ask the Oracle (likely)', question: 'Is anyone left alive aboard the wreck?',
      rolledLine: 'd100 = 3 → YES', campaignState: game.settings.get(MODULE_ID, 'campaignState'), speakerActorId: 'pc-mira',
    });
    expect(userOf(apiPost.mock.calls[0])).toContain('- [person] The player\'s character is "you", for the whole narration: never "Mira Kestrel" or "Mira" outside quoted speech');
    expect(apiPost.mock.calls.map(labelOf)).toEqual(['narrator:narrateOracleFollowup', 'narrator:narrateOracleFollowup:reask']);
    expect(userOf(apiPost.mock.calls[1])).toContain('## YOUR DRAFT — NOT POSTED');
    expect(userOf(apiPost.mock.calls[1])).toContain('Mira Kestrel watches the running light');
    expect(text).toBe('You watch the running light stutter on along the hull.');
  });

  it('control: no [person] line for a roller with no character of their own, nor in the third person', async () => {
    answer('Mira Kestrel watches the running light stutter on along the hull.' + SIDECAR);
    await narrateOracleFollowup({
      kind: 'oracle_yes_no', oracleName: 'Ask the Oracle (likely)', question: 'Is anyone left alive aboard the wreck?',
      rolledLine: 'd100 = 3 → YES', campaignState: game.settings.get(MODULE_ID, 'campaignState'),
    });
    expect(userOf(apiPost.mock.calls[0])).not.toContain('[person]');
    expect(apiPost.mock.calls.map(labelOf)).toEqual(['narrator:narrateOracleFollowup']);

    vi.clearAllMocks();
    game.actors._set('pc-mira', makeTestActor({ id: 'pc-mira', name: 'Mira Kestrel', hasPlayerOwner: true }));
    game.settings._store.set(`${MODULE_ID}.narrationPerspective`, 'third_person');
    answer('Mira Kestrel watches the running light stutter on along the hull.' + SIDECAR);
    await narrateOracleFollowup({
      kind: 'oracle_yes_no', oracleName: 'Ask the Oracle (likely)', question: 'Is anyone left alive aboard the wreck?',
      rolledLine: 'd100 = 3 → YES', campaignState: game.settings.get(MODULE_ID, 'campaignState'), speakerActorId: 'pc-mira',
    });
    expect(userOf(apiPost.mock.calls[0])).not.toContain('[person]');
    expect(apiPost.mock.calls.map(labelOf)).toEqual(['narrator:narrateOracleFollowup']);
  });
});

describe("the round's narration is checked", () => {
  it("told with an outcome's name: asked once more, and the second reply is the one posted", async () => {
    game.actors._set('pc-kira', makeTestActor({ id: 'pc-kira', name: 'Kira', hasPlayerOwner: true }));
    answer('It is a strong hit: Kira holds the lock.' + SIDECAR, 'Kira braces, and the lock holds.' + SIDECAR);
    const round = {
      id: 'round-1', number: 1, phase: 'narrating', acting: ['pl-1'],
      entries: { 'pl-1': { userId: 'pl-1', actorId: 'pc-kira', actorName: 'Kira', userName: 'Kira', text: 'I hold the lock.',
        rolled: { narrationInput: {
          kind: 'move', resolutionId: 'res-1', moveId: 'face_danger', moveName: 'Face Danger', statUsed: 'iron',
          outcome: 'strong_hit', outcomeLabel: 'Strong hit', isMatch: false, endingTrackIds: [],
          relevance: { resolvedClass: 'interaction', entityIds: [], entityTypes: [] },
        } } } },
    };
    const res = await narrateRound({ round, campaignState: game.settings.get(MODULE_ID, 'campaignState') });
    expect(res.posted).toBe('card');
    expect(apiPost.mock.calls.slice(0, 2).map(labelOf)).toEqual(['narrator:narrateRound', 'narrator:narrateRound:reask']);
    expect(userOf(apiPost.mock.calls[1])).toContain('## YOUR DRAFT — NOT POSTED');
    expect(kinds.slice(0, 2)).toEqual(['callNarratorAPI>narrateRound', 'callNarratorAPI>narrateRound']);
    expect(ChatMessage._created.some(m => /sf-narration-prose">Kira braces, and the lock holds\.</.test(m.content ?? ""))).toBe(true);
  });
});

// Issue #397, Code fix 4 (TABLE-WORDS-IN-THE-FICTION): round 1's a15 opening
// said "because Wits 3 is a lot of thinking to do on bland food", and session
// set-pieces and oracle follow-ups carried no [apparatus] line.
describe('a set-piece and an oracle follow-up are held to the table\'s words', () => {
  it('an opening that says a stat with its number is asked once more', async () => {
    answer('You stir the paste, because Wits 3 is a lot of thinking to do on bland food.' + SIDECAR,
      'You stir the paste and watch the station lights wink through the porthole.' + SIDECAR);
    const text = await narrateSessionVignette({ userMessage: 'OPENING VIGNETTE — the galley, before the session begins.',
      campaignState: game.settings.get(MODULE_ID, 'campaignState') });
    expect(apiPost.mock.calls.map(labelOf)).toEqual(['narrator:narrateSessionVignette', 'narrator:narrateSessionVignette:reask']);
    expect(userOf(apiPost.mock.calls[1])).toContain('## YOUR DRAFT — NOT POSTED');
    expect(text).toBe('You stir the paste and watch the station lights wink through the porthole.');
  });

  it('a follow-up that reads a track out is asked once more', async () => {
    answer('The voice laughs. "Still counting your boxes? Two of ten." Then the channel dies.' + SIDECAR,
      'The voice laughs once, and the channel dies.' + SIDECAR);
    const text = await narrateOracleFollowup({
      kind: 'oracle_yes_no', oracleName: 'Ask the Oracle (likely)', question: 'Does the voice answer?',
      rolledLine: 'd100 = 12 → YES', campaignState: game.settings.get(MODULE_ID, 'campaignState'),
    });
    // A certain check: asked again. The draft that posts says the question's
    // "voice", and no judge reads it — [oracle] tripped nothing since issue
    // #407, and is no line at all since issue #410 D2.
    expect(apiPost.mock.calls.map(labelOf)).toEqual(['narrator:narrateOracleFollowup', 'narrator:narrateOracleFollowup:reask']);
    expect(kinds).toEqual(['callNarratorAPI>narrateOracleFollowup', 'callNarratorAPI>narrateOracleFollowup']);
    expect(text).toBe('The voice laughs once, and the channel dies.');
  });
});
