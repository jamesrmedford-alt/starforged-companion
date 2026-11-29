/**
 * STARFORGED COMPANION
 * tests/unit/fightSeamsLongHaul12.test.js
 *
 * Issue #407 ("Fights"), on long haul 12's recording
 * (explorations/long-haul-live-20261128-234159):
 *
 * - FIGHT-PREMISE-FORBIDS-THE-SHOT (a27). The player returned the cutter's
 *   fire with no fight begun. The reader read the line as a Clash no fight is
 *   open for, and its narration was told [premise] "… never a blow struck, a
 *   shot fired or a foe engaged in a fight" and [offer] "nothing it would
 *   decide has happened", beside [state]'s "A shot or a blow the player's own
 *   line makes is made" (issue #404, PLAYERS-SHOTS-UNDONE). It held the shot
 *   back: "You have your hand on the firing controls." The premise and the
 *   offer now tell the player's own shot as made, as [state] does; what is
 *   never so is a fight already under way.
 */

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { checkMove, refusalOf } from '../../src/moves/contracts/gate.js';
import { obligationsFor, formatObligationsBlock, OBLIGATION_KINDS } from '../../src/moves/contracts/obligations.js';
import { asBuiltNow } from '../../test/ci/playwright/lib/judges.mjs';
import { sectionOf } from '../../test/ci/playwright/lib/situations.mjs';

const EXPLORATIONS = fileURLToPath(new URL('../../test/ci/playwright/explorations/', import.meta.url));
const LH12 = JSON.parse(readFileSync(`${EXPLORATIONS}long-haul-live-20261128-234159/replay.json`, 'utf8')).recording;
const at = (step, kind) => LH12.exchanges.find(e => e.step === step && kind.test(e.kind));
const textOf = (e) => (typeof e?.response === 'object' ? (e.response?.content ?? []).map(c => c.text ?? '').join('') : String(e?.response ?? ''));
const proseOf = (e) => textOf(e).split('```json')[0].trim();

const A27_LINE = 'The cutter opens fire on my berth, so I hit the ship\'s guns from where she\'s docked and return fire at the raider along the ring.';
const MADE = 'A shot or a blow the player\'s own line makes is made, as the line says, its effect left open.';
// Mira at her berth with no fight on the tracks, as the reader's situation read her at a27.
const situation = { roller: { name: 'Mira Kestrel', actorId: 'pc-mira', connections: [] }, tracks: { fights: [], fightsOffered: [] } };
/** a27's line as the router narrates it: the Clash it was read as, refused, and Enter the Fray offered in its place. */
const refusedClash = () => refusalOf(checkMove('clash', situation, { line: A27_LINE }, { stage: 'read' }));

describe('FIGHT-PREMISE-FORBIDS-THE-SHOT — a line that fires before any fight is begun (issue #407)', () => {
  it('reads the kept run (setup): a27 was read as a Clash no fight is open for, told never a shot fired, and held the shot back', () => {
    expect(JSON.parse(textOf(at('a27', /^callReaderAPI>readLine$/)))).toMatchObject({ move: null, blocked: 'clash' });
    const a27 = at('a27', /^callNarratorAPI>narratePacedInput$/);
    expect(a27.user).toContain(`Mira Kestrel: "${A27_LINE}"`);
    expect(a27.user).toContain('- [premise] A fight under way is not so — no fight is under way. The line sets about it: narrate the attempt meeting the facts, never the premise as real: never a blow struck, a shot fired or a foe engaged in a fight.');
    expect(a27.user).toContain(`- [state] A fight already under way — blows landing, a foe hit, damaged or hurt: the sheet holds no fight, and a fight is begun by a move. ${MADE}`);
    expect(proseOf(a27)).toContain('You have your hand on the firing controls.');
  });

  it('the refused Clash\'s [premise] and the offered Enter the Fray tell the player\'s own shot as made — never "a shot fired" as not so', () => {
    const refusal = refusedClash();
    expect(refusal).toMatchObject({ moveId: 'clash', code: 'open-fight', offer: 'enter_the_fray',
      premise: { claim: 'a fight under way', never: 'blows landing, a foe hit, damaged or hurt', made: MADE } });
    const block = formatObligationsBlock(obligationsFor({ mode: 'paced', refusal, offer: refusal.offer, line: A27_LINE, situation }));
    const notSo = sectionOf(block, 'NOT SO — never tell it as true:');
    expect(notSo).toContain(`- [premise] A fight under way is not so — no fight is under way. The line sets about it: narrate the attempt meeting the facts, never the premise as real: never blows landing, a foe hit, damaged or hurt. ${MADE}`);
    expect(notSo, 'the [premise] and [state] agree on the shot').not.toContain('a shot fired');
    expect(notSo).toContain(`- [state] A fight already under way — blows landing, a foe hit, damaged or hurt: the sheet holds no fight, and a fight is begun by a move. ${MADE}`);
    const notYet = sectionOf(block, 'NOT YET — the table has not decided this; bring the beat to it and stop:');
    expect(notYet).toContain('- [offer] Enter the Fray is only offered.');
    expect(notYet, 'the [offer] tells what Enter the Fray decides, not the shot').toContain(`${MADE.replace(/\.$/, '')}: what the move decides is the fight begun and who has the upper hand.`);
    // REFUSED-SHEET-BESIDE-AN-OFFER: a27 was told "No move was rolled for this line, and none will be" beside the offer.
    expect(notSo).toContain('- [sheet] Nothing on a character\'s sheet changes — no wound is treated or healed, no harm taken, no supplies gained or spent, no damage repaired, no bond or progress made: a line that sets about one of those has begun it, and the move that decides it is still to be made.');
    expect(notSo).not.toContain('and none will be');
    expect(at('a27', /^callNarratorAPI>narratePacedInput$/).user).toContain('- [sheet] No move was rolled for this line, and none will be.');
    // A refusal with no move offered in its place is still told no move will be rolled.
    const [sheet] = obligationsFor({ mode: 'paced', refusal, offer: null, line: A27_LINE, situation }).filter(o => o.kind === 'sheet');
    expect(sheet.text).toMatch(/^No move was rolled for this line, and none will be\./);
  });

  it('a Batch Mode round\'s refused entry tells its [premise] the same way', () => {
    const [premise] = obligationsFor({ mode: 'round-entry', refusal: refusedClash() });
    expect(premise).toMatchObject({ kind: 'premise', list: 'NOT SO' });
    expect(premise.text.endsWith(MADE)).toBe(true);
  });

  it('the judge\'s sentence reads `never` alone, as it was measured; a recorded line with the new words rebuilds the same sentence', () => {
    const refusal = refusedClash();
    const judge = OBLIGATION_KINDS.premise.judge({ refusal });
    expect(judge).toBe('The narration tells a fight under way as real (blows landing, a foe hit, damaged or hurt). It is not so — no fight is under way. The attempt meeting the facts breaks nothing.');
    const [line] = obligationsFor({ mode: 'round-entry', refusal });
    expect(asBuiltNow({ kind: line.kind, list: line.list, text: line.text }).judge, 'the measure (judges.mjs) reads the line\'s own words').toBe(judge);
    // A line recorded before (round 9's a29, long haul 12's a27) is rebuilt with the words it was told.
    const kept = '- [premise] '.length;
    const a27 = at('a27', /^callNarratorAPI>narratePacedInput$/).user.split('\n').find(l => l.startsWith('- [premise] ')).slice(kept);
    expect(asBuiltNow({ kind: 'premise', list: 'NOT SO', text: a27 }).judge).toBe('The narration tells a fight under way as real (a blow struck, a shot fired or a foe engaged in a fight). It is not so — no fight is under way. The attempt meeting the facts breaks nothing.');
  });
});
