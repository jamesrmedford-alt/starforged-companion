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
 * (step 5, one run each, cut short by the API credit), 0.73 to 0.64.
 */

/* global makeTestActor */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { keptShowing, KEPT_SHOWING_WINDOW } from '../../src/narration/proseVariety.js';
import { withKeptShowing } from '../../src/narration/narratorPrompt.js';
import { buildNarratorExtras } from '../../src/narration/narrator.js';
import { narrationsOf, lockedIn, armRequest, WINDOW } from '../../test/ci/playwright/lib/arms.mjs';

const MODULE_ID = 'starforged-companion';
const recording = (dir) => JSON.parse(readFileSync(fileURLToPath(new URL(`../../test/ci/playwright/explorations/${dir}/replay.json`, import.meta.url)), 'utf8')).recording;
const STANDING = narrationsOf(recording('standing-scene-live-20261128-041322'));
const ROUND_11 = narrationsOf(recording('long-haul-live-20261128-052235'));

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
});
