/**
 * STARFORGED COMPANION
 * tests/unit/keptShowingLine.test.js
 *
 * The refrain correction (issue #404, at the maintainer's word): issue #402
 * Part 7's arm 4, "the code-written line", built in the module. A narration of
 * play is told, just above the player's line, what the last six narrations of
 * play kept showing — in five or six of them, the scene's people and things
 * included — and to leave it out unless it acts (proseVariety.js keptShowing,
 * narratorPrompt.js withKeptShowing).
 *
 * The line is the measured arm's: the same list (lib/arms.mjs lockedIn) and
 * the same words (armRequest arm 4), checked on the kept standing scene and on
 * round 11. Measured: replayed on the standing scene (Part 7's step 2) the
 * share of locked-in details written again fell from 0.69 to 0.18; live
 * (step 5, three runs each), 0.79 to 0.63 — arm 3 left it at 0.79.
 */

/* global makeTestActor */
import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

vi.mock('../../src/api-proxy.js', () => ({ apiPost: vi.fn() }));

import { apiPost } from '../../src/api-proxy.js';
import { keptShowing, KEPT_SHOWING_WINDOW } from '../../src/narration/proseVariety.js';
import { withKeptShowing } from '../../src/narration/narratorPrompt.js';
import { buildNarratorExtras, narrateOracleFollowup } from '../../src/narration/narrator.js';
import { narrationsOf, lockedIn, armRequest, WINDOW } from '../../test/ci/playwright/lib/arms.mjs';

const MODULE_ID = 'starforged-companion';
const recording = (dir) => JSON.parse(readFileSync(fileURLToPath(new URL(`../../test/ci/playwright/explorations/${dir}/replay.json`, import.meta.url)), 'utf8')).recording;
const STANDING = narrationsOf(recording('standing-scene-live-20261128-041322'));
const ROUND_11 = narrationsOf(recording('long-haul-live-20261128-052235'));
const LONG_HAUL_12 = narrationsOf(recording('long-haul-live-20261128-234159'));

describe('the refrain correction: Part 7\'s arm 4, built in the module (issue #404)', () => {
  it('its window and bar are the measured arm\'s', () => {
    expect(KEPT_SHOWING_WINDOW).toBe(WINDOW);
    expect(keptShowing(['one', 'two', 'three', 'four', 'five'])).toEqual([]);
  });

  it('the list at every beat is the measured arm\'s, capped at eight — the standing scene and round 11', () => {
    let listed = 0;
    for (const [name, run] of [['standing scene', STANDING], ['round 11', ROUND_11]]) {
      for (let i = WINDOW; i < run.length; i += 1) {
        const module = keptShowing(run.slice(0, i).map(n => n.prose));
        expect(module, `${name} ${run[i].step}`).toEqual(lockedIn(run, i).slice(0, 8));
        listed += module.length ? 1 : 0;
      }
    }
    expect(listed, 'beats the line was written for').toBeGreaterThan(10);
  });

  it('its words are the measured arm\'s, above the player\'s line; a message with none carries it at its end', () => {
    const at = STANDING.findIndex(n => n.step === 'a12');
    const locked = lockedIn(STANDING, at);
    expect(locked.length).toBeGreaterThan(0);
    const user = STANDING[at].user;
    expect(withKeptShowing(user, locked)).toBe(armRequest({ system: '', user }, 4, { locked }).user);
    expect(withKeptShowing(user, locked)).toContain(`## WHAT THE LAST NARRATIONS KEPT SHOWING\n\nShown in each of the last 6 narrations and doing nothing new: ${locked.join(', ')} — leave them out of this beat unless they act.\n\n## PLAYER NARRATION`);
    expect(withKeptShowing('## ORACLE RESULT\n\nYes.', ['hook man'])).toBe('## ORACLE RESULT\n\nYes.\n\nShown in each of the last 6 narrations and doing nothing new: hook man — leave them out of this beat unless they act.');
    expect(withKeptShowing(user, [])).toBe(user);
    // The runner's arm leaves a request that already holds it as it is.
    const told = withKeptShowing(user, locked);
    expect(armRequest({ system: '', user: told }, 4, { locked }).user).toBe(told);
  });

  it('a beat of play is handed it from the session\'s last six narrations of play — not its vignettes', async () => {
    ChatMessage._reset();
    game.actors._reset();
    game.actors._set('pc-mira', makeTestActor({ id: 'pc-mira', name: 'Mira Kestrel' }));
    const card = (i, text, flags) => ({ id: `card-${i}`, timestamp: 1_000 + i, content: text,
      flags: { [MODULE_ID]: { narratorCard: true, sessionId: 'sess-3', narrationText: text, ...flags } } });
    const six = STANDING.slice(0, 6);
    global.game.messages = { contents: six.map((n, i) => card(i, n.prose, i % 2 ? { narrationCard: true } : { narrationCard: true, pacedNarrative: true })) };
    const state = { currentSessionId: 'sess-3', sessionNumber: 3, currentSceneId: 'sc-3', sceneTruths: [],
      sceneFrame: { location: 'the berth, Bleakhold Station', present: ['Mira Kestrel'], situation: 'a call', sceneId: 'sc-3' } };
    game.settings._store.set(`${MODULE_ID}.campaignState`, state);
    const extras = await buildNarratorExtras('paced_narrative', state, { playerNarration: 'I wait by the hatch.' });
    expect(extras.keptShowing).toEqual(lockedIn(STANDING, 6).slice(0, 8));
    expect(extras.keptShowing.length).toBeGreaterThan(0);
    // A vignette in the six is not a narration of play: five of play are too few.
    global.game.messages.contents[2].flags[MODULE_ID] = { narratorCard: true, sessionId: 'sess-3', narrationText: six[2].prose, sessionVignetteCard: true };
    expect((await buildNarratorExtras('paced_narrative', state, { playerNarration: 'I wait by the hatch.' })).keptShowing).toEqual([]);
  });

  // Issue #407 (KEPT-SHOWING-NAMES-A-PERSON): "proper names excepted" read a
  // name only where the prose wrote it with a capital mid-sentence; in a56–a61
  // "Tamsin" came at a sentence's start or after a closing quote, and a62 and
  // a63 were told to leave her out "unless they act".
  it('long haul 12\'s a62: the six before it list "tamsin" with no names given, and nothing with the story\'s', () => {
    const at = LONG_HAUL_12.findIndex(n => n.step === 'a62');
    const before = LONG_HAUL_12.slice(at - WINDOW, at);
    expect(before.map(n => n.step)).toEqual(['a56', 'a57', 'a58', 'a59', 'a60', 'a61']);
    expect(LONG_HAUL_12[at].user, 'the run told a62 so').toContain('doing nothing new: tamsin — leave them out of this beat unless they act.');
    const six = before.map(n => n.prose);
    expect(keptShowing(six)).toEqual(['tamsin']);
    expect(keptShowing(six, { names: ['Tamsin Okoro'] })).toEqual([]);
    // The measured arm named no one either way (lib/arms.mjs lockedIn): the module's list with no names.
    expect(lockedIn(LONG_HAUL_12, at)).toEqual(keptShowing(six));
  });

  it('a beat of play is handed it without the story\'s names: a character named only at a sentence\'s start or after a quote is not listed', async () => {
    ChatMessage._reset();
    game.actors._reset();
    game.actors._set('pc-mira', makeTestActor({ id: 'pc-mira', name: 'Mira Kestrel' }));
    const SIX = [
      'Mira sets the cup down by the hatch. The berth hums under the deck plates.',
      '"Not yet," Mira says, and the hatch light stays red.',
      'Mira counts the crates again beside the hatch while the clerk waits.',
      '"Again," Mira says. The clerk shrugs at the hatch.',
      'Mira waits by the hatch. The deck plates tick as they cool.',
      'The clerk taps his ledger. Mira keeps her eyes on the hatch.',
    ];
    const card = (i, text) => ({ id: `card-${i}`, timestamp: 1_000 + i, content: text,
      flags: { [MODULE_ID]: { narratorCard: true, sessionId: 'sess-3', narrationText: text, narrationCard: true } } });
    global.game.messages = { contents: SIX.map((t, i) => card(i, t)) };
    const state = { currentSessionId: 'sess-3', sessionNumber: 3, currentSceneId: 'sc-3', sceneTruths: [],
      sceneFrame: { location: 'the berth, Bleakhold Station', present: ['Mira Kestrel'], situation: 'a call', sceneId: 'sc-3' } };
    game.settings._store.set(`${MODULE_ID}.campaignState`, state);
    // Read from the prose alone, she is a refrain (as before issue #407).
    expect(keptShowing(SIX)).toEqual(expect.arrayContaining(['mira', 'hatch']));
    const extras = await buildNarratorExtras('paced_narrative', state, { playerNarration: 'I look around the berth.' });
    // The line is still written for the thing the beats kept showing, and names no one.
    expect(extras.keptShowing).toContain('hatch');
    expect(extras.keptShowing).not.toContain('mira');
  });

  // Issue #407 (ORACLE-FOLLOWUP-KEPT-SHOWING-UNWIRED): the follow-up wrapped
  // its message in withKeptShowing, but only the beat modes ran beatVariety,
  // so it was never handed a list — though the line reads its narrations, and
  // the measured arm's rewrite takes its requests too (lib/arms.mjs PLAY_KINDS).
  it('an oracle follow-up is handed it too, and carries it at its message\'s end; it is given no shape', async () => {
    ChatMessage._reset();
    game.actors._reset();
    game.actors._set('pc-mira', makeTestActor({ id: 'pc-mira', name: 'Mira Kestrel' }));
    global.game.user = { id: 'gm-1', isGM: true };
    const card = (i, text) => ({ id: `card-${i}`, timestamp: 1_000 + i, content: text,
      flags: { [MODULE_ID]: { narratorCard: true, sessionId: 'sess-3', narrationText: text, narrationCard: true } } });
    global.game.messages = { contents: STANDING.slice(0, 6).map((n, i) => card(i, n.prose)) };
    const state = { currentSessionId: 'sess-3', sessionNumber: 3, currentSceneId: 'sc-3', sceneTruths: [],
      sceneFrame: { location: 'the berth, Bleakhold Station', present: ['Mira Kestrel'], situation: 'a call', sceneId: 'sc-3' } };
    game.settings._store.set(`${MODULE_ID}.campaignState`, state);
    game.settings._store.set(`${MODULE_ID}.claudeApiKey`, 'sk-ant-test');
    const locked = lockedIn(STANDING, 6).slice(0, 8);
    expect(locked.length).toBeGreaterThan(0);
    const extras = await buildNarratorExtras('oracle_followup', state, { playerNarration: 'Is anyone aboard?' });
    expect(extras.keptShowing).toEqual(locked);
    expect(extras.beatShape, 'a shape is the beat modes\' alone').toBeUndefined();
    apiPost.mockReset();
    apiPost.mockResolvedValue({ content: [{ type: 'text', text: 'You watch the hatch.\n```json\n{"newTruths":[],"stateChanges":[]}\n```' }],
      usage: { input_tokens: 1, output_tokens: 1 }, stop_reason: 'end_turn' });
    await narrateOracleFollowup({ kind: 'oracle_yes_no', oracleName: 'Ask the Oracle (likely)', question: 'Is anyone aboard?',
      rolledLine: 'd100 = 3 → YES', campaignState: state });
    const call = apiPost.mock.calls.find(c => c[3]?.label === 'narrator:narrateOracleFollowup');
    expect(call, 'the follow-up was narrated').toBeTruthy();
    // At its message's end, as the measured arm put it on a request with no PLAYER NARRATION.
    expect(String(call[2].messages[0].content).endsWith(`\n\nShown in each of the last 6 narrations and doing nothing new: ${locked.join(', ')} — leave them out of this beat unless they act.`)).toBe(true);
  });
});
