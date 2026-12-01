/**
 * STARFORGED COMPANION
 * tests/unit/narrationSeamsRound11.test.js
 *
 * Issue #404, on round 11's recording — what the narration is told, and how
 * its cards read:
 *
 * - PLAYERS-SHOTS-UNDONE (finding 4). a29 and a31 fired the point guns at the
 *   cutter; the narrations fired nothing, and a32, after Enter the Fray's
 *   roll, told "Nobody has fired yet." The [fight] line said "no shot is
 *   fired", and the paced beats' [state] read backwards under NOT SO ("No
 *   fight is under way."). The player's own shots are now told, their effect
 *   left open.
 * - STAKES-NEVER-SHOWN (finding 11). a9's and a36's Pay the Price cards said
 *   "As stated before the roll" of stakes only the GM's Confirm dialog showed.
 * - STRAY-REPEAT-IN-A-NARRATION (finding 14). a17 ended on its own quote again.
 * - DEADLINE-NEVER-PASSES (finding 13). A deadline set before time passed.
 * - XCARD-IMAGE-RETURNS (finding 10). The removed beat's image came back.
 */

import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { obligationsFor, formatObligationsBlock } from '../../src/moves/contracts/obligations.js';
import { stakesSeenByRoller, statedPricePreface, statedPrice } from '../../src/moves/stakes.js';
import { rollChoicePrice, withChoicePrice } from '../../src/moves/resolver.js';
import { withoutEchoedQuote } from '../../src/narration/proseVariety.js';
import { buildLedgerBlock, buildNarratorSystemBlocks } from '../../src/narration/narratorPrompt.js';

const EXPLORATIONS = fileURLToPath(new URL('../../test/ci/playwright/explorations/', import.meta.url));
const recording = (dir) => JSON.parse(readFileSync(`${EXPLORATIONS}${dir}/replay.json`, 'utf8')).recording;
const R11 = recording('long-haul-live-20261128-052235');
const TRANSCRIPT = readFileSync(`${EXPLORATIONS}long-haul-live-20261128-052235/transcript.md`, 'utf8');
const at = (step, kind) => R11.exchanges.find(e => e.step === step && kind.test(e.kind));
const textOf = (e) => (typeof e?.response === 'object' ? (e.response?.content ?? []).map(c => c.text ?? '').join('') : String(e?.response ?? ''));
const proseOf = (e) => textOf(e).split('```json')[0].trim();

describe('PLAYERS-SHOTS-UNDONE — the player\'s own shots are told (issue #404)', () => {
  const A29_LINE = 'Alarms hammer along the ring as the Ashen Wake slides in and opens fire on the Kobayashi IV; from her berth I swing the point guns round and fire back at the cutter.';
  const situation = { roller: { name: 'Mira Kestrel', connections: [] }, tracks: { fights: [] } };

  it('reads the kept run (setup): told "no shot is fired", a32 told "Nobody has fired yet"', () => {
    const a29 = at('a29', /^callNarratorAPI>narratePacedInput$/);
    expect(a29.user).toContain(A29_LINE);
    expect(a29.user).toContain('NOT SO — never tell it as true:\n- [state] No fight is under way.');
    const a32 = at('a32', /^callNarratorAPI>narrateResolution$/);
    expect(a32.user).toContain('Nobody has struck yet: no shot is fired, no blow lands');
    expect(proseOf(a32)).toMatch(/Nobody has fired yet\.$/);
  });

  it('a paced line that fires is told the fight as what is not so, its own shots made, their effect open', () => {
    const block = formatObligationsBlock(obligationsFor({ mode: 'paced', line: A29_LINE, situation }));
    expect(block).toContain('NOT SO — never tell it as true:\n- [state] A fight already under way — blows landing, a foe hit, damaged or hurt: the sheet holds no fight, and a fight is begun by a move. A shot or a blow the player\'s own line makes is made, as the line says, its effect left open.');
    expect(block).not.toContain('- [state] No fight is under way.');
  });

  it('Enter the Fray rolled, its fight only offered: no blow lands, but the line\'s shots are made — never "no shot is fired"', () => {
    const resolution = { moveId: 'enter_the_fray', moveName: 'Enter the Fray', outcome: 'weak_hit', fightOffer: { status: 'offered', position: 'in_control' } };
    const fight = obligationsFor({ mode: 'move', resolution, situation }).find(o => o.kind === 'fight');
    expect(fight.text).toContain('No blow lands yet: nothing and no one is hit, damaged or hurt');
    expect(fight.text).toContain('A shot or a blow the player\'s own line makes is made, as the line says — told with its effect left open, never undone, and never that no one has fired.');
    expect(fight.text).not.toContain('no shot is fired');
    // Declined — the player chose a way out — is unchanged: no shot is fired.
    const declined = obligationsFor({ mode: 'move', resolution: { ...resolution, fightOffer: { status: 'declined', position: 'in_control' } }, situation }).find(o => o.kind === 'fight');
    expect(declined.text).toContain('No blow is struck by either side: no shot is fired');
  });
});

describe('STAKES-NEVER-SHOWN — "As stated before the roll" only where the roller saw them (issue #404)', () => {
  it('reads the kept run (setup): a9\'s card claimed stakes the player never saw', () => {
    expect(TRANSCRIPT).toContain('Pay the Price Gather Information As stated before the roll: The dockhands stay shut-mouthed and your questions draw unwelcome notice.');
    expect(TRANSCRIPT).not.toMatch(/At stake|On a hit:/);
  });

  it('seen: a round\'s reading, or a character no player owns (the GM confirming is the roller); else not', () => {
    expect(stakesSeenByRoller({ hasPlayerOwner: true })).toBe(false);
    expect(stakesSeenByRoller({ hasPlayerOwner: false })).toBe(true);
    expect(stakesSeenByRoller({ hasPlayerOwner: true }, { round: true })).toBe(true);
    expect(stakesSeenByRoller(null)).toBe(true);
    expect(statedPricePreface({ seen: false })).toBe('The price');
    expect(statedPricePreface({})).toBe('As stated before the roll');
  });

  it('it rides with the stated price — the card, a choice\'s price, and the narrator\'s [stakes] line', () => {
    const stakes = { hit: 'They tell you who saw the raiders.', miss: 'The dockhands stay shut-mouthed.', priceStated: true, seen: false };
    expect(statedPrice(stakes)).toMatchObject({ price: 'The dockhands stay shut-mouthed.', seen: false });
    expect(statedPrice({ ...stakes, seen: true })).not.toHaveProperty('seen');
    // Sojourn's miss offers the price as a choice: the option carries it, seen or not.
    const sufferPrompt = { kind: 'enumerated', options: [{ route: 'pay_the_price', label: 'No relief — Pay the Price' }] };
    const price = rollChoicePrice('sojourn', 'miss', { sufferPrompt }, { stated: statedPrice(stakes) });
    expect(price).toMatchObject({ stated: true, seen: false, result: 'The dockhands stay shut-mouthed.' });
    expect(withChoicePrice(sufferPrompt, price).options[0].price).toMatchObject({ stated: true, seen: false });
    const told = (s) => obligationsFor({ mode: 'move', resolution: { moveId: 'gather_information', outcome: 'miss', stakes: s } }).find(o => o.kind === 'stakes').text;
    expect(told(stakes)).toMatch(/^Set before the roll:/);
    expect(told({ ...stakes, seen: true })).toMatch(/^The player saw these before rolling:/);
  });
});

describe('STRAY-REPEAT-IN-A-NARRATION — a closing line said again on its own is dropped (issue #404)', () => {
  const A17 = proseOf(at('a17', /^callNarratorAPI>narrateSessionVignette$/));

  it('reads the kept run (setup), and a17 loses its echo and nothing else', () => {
    expect(A17).toMatch(/"It does that," Tamsin says, not looking up, and the ledger stays shut\.\n\n<npc>"It does that,"<\/npc>$/);
    const mended = withoutEchoedQuote(A17);
    expect(mended).toBe(A17.slice(0, A17.lastIndexOf('\n\n')));
    expect(mended).toMatch(/and the ledger stays shut\.$/);
  });

  it('measured: of the kept runs\' narrator replies, a17 is the only one it changes', () => {
    const changed = [];
    for (const dir of readdirSync(EXPLORATIONS).filter(d => existsSync(`${EXPLORATIONS}${d}/replay.json`))) {
      for (const e of recording(dir).exchanges ?? []) {
        if (!/^callNarratorAPI>/.test(e.kind ?? '')) continue;
        const prose = proseOf(e);
        if (withoutEchoedQuote(prose) !== prose) changed.push(`${dir} ${e.step}`);
      }
    }
    expect(changed).toEqual(['long-haul-live-20261128-052235 a17']);
    // A closing line that says something new, or a lone quote said nowhere before, stands.
    expect(withoutEchoedQuote('She looks up.\n\n"Not today."')).toBe('She looks up.\n\n"Not today."');
  });
});

// Issue #404 gave the first beat after time passes one more sentence: "Whatever
// the story set to happen by a time before now — a promise, a deadline — may
// have come and gone." It never reached a live request, and measured it moved
// nothing (issue #410 D5: measures/deadline-line — no narration spoke of the
// promise in 45 askings with it or without; measures/deadline-answer — kept on
// the head for the whole scene, no answer about the promise changed in 45).
// The sentence is out; the head still says the scene begins with this beat.
describe('DEADLINE-NEVER-PASSES — the first beat after time passes is told the scene begins, and no more (issues #404, #410 D5)', () => {
  const state = (cause) => ({
    currentSessionId: 's-1', currentSceneId: 'sc-2', sceneTruths: [], sceneState: { bySubject: {}, sceneId: 'sc-2' }, sceneFrame: null,
    sceneBegan: { sceneId: 'sc-2', cause, what: cause === 'time' ? 'time has passed: "I rest aboard until the next morning."' : 'the characters have reached Hollow Spire' },
  });
  const sceneLine = (cause, beats) => buildLedgerBlock(state(cause), { sceneBeats: beats, maxTokens: 400 }).scene.split('\n')[0];

  it('the head names the turn on its first beat; no sentence about a deadline rides on it', () => {
    expect(sceneLine('time', 0)).toBe('THE SCENE — begins with this beat: time has passed: "I rest aboard until the next morning.".');
    expect(sceneLine('time', 1)).toBe('THE SCENE — began 1 beat ago, when time has passed: "I rest aboard until the next morning.".');
    expect(sceneLine('place', 0)).toBe('THE SCENE — begins with this beat: the characters have reached Hollow Spire.');
    for (const line of [sceneLine('time', 0), sceneLine('time', 1), sceneLine('place', 0)]) expect(line).not.toMatch(/deadline|come and gone/);
  });
});

describe('XCARD-IMAGE-RETURNS — the redirect names nothing of the first image (issues #404, #407)', () => {
  it('reads the kept run (setup): a46 brought back a41\'s hand at a cracked port', () => {
    expect(proseOf(at('a41', /^callNarratorAPI>narrateResolution$/))).toContain('Through a cracked port, a hand moves.');
    expect(proseOf(at('a46', /^callNarratorAPI>narrateOracleFollowup$/))).toContain('A hand, gloved and unsteady, slaps once against her cracked viewport');
  });

  it('the redirect does not name the risk (#407 cut #404\'s sentence: measured, it brought the image back) — and names nothing of what was removed', () => {
    const { mode, beat } = buildNarratorSystemBlocks({ currentSessionId: 's-2', currentSceneId: 'sc-2', sceneTruths: [] }, {}, null, '', { mode: 'oracle_followup', xCardRedirect: true });
    const block = `${mode}\n${beat}`;
    const at = block.indexOf('## X-CARD — REDIRECT');
    expect(at).toBeGreaterThanOrEqual(0);
    const redirect = block.slice(at, block.indexOf('\n## ', at + 5) > 0 ? block.indexOf('\n## ', at + 5) : undefined);
    expect(redirect).toContain('Do not mention the X-Card or that anything was removed.');
    expect(redirect).not.toContain('the first image');
    expect(redirect).not.toMatch(/hand|cracked|port/i);
  });
});
