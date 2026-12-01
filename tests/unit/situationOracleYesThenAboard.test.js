/**
 * STARFORGED COMPANION
 * tests/unit/situationOracleYesThenAboard.test.js
 *
 * Situation S24, "An oracle's yes that someone is aboard, a scene turn, then a
 * line that goes aboard", at depth 1 (issue #405; issue #407,
 * SURVIVOR-DROPPED): played on a booted table through the module's pipeline,
 * its contract read from test/ci/playwright/situations/list.json.
 *
 * Long haul 12's a42 → a54 → a63: the table asked "Is anyone left alive
 * aboard the Cinder Wren?" — likely, d100 22, YES — and the follow-up showed
 * someone alive in there, working the airlock by hand ("Still breathing over
 * here"). The answer was filed as the dice's. a54's line, "I rest aboard
 * until the next morning.", skipped the night: the scene turned, and a turn
 * carries the frame's `present` only — the survivor had been `remote`. At
 * a63, aboard that very ship, the request's scene block held nothing of them;
 * what reached it was the [dice] line, riding on a word of the question, in
 * words that forbid contradiction and oblige nothing. Its narration read the
 * lot numbers in the dark hull and showed no one, nor why no one was there.
 * The same in round 11 and the fifth run: three samples.
 *
 * Played here: Pat types a42's `!oracle`, its d100 a42's 22, the narrator
 * answering with a42's reply; then a54's line with its recorded reading and
 * reply; then four of the lines the new scene went on with over the channel
 * to Tamsin (a55, a57, a59, a61), each with its recorded reading and reply —
 * so the line aboard's recent scene holds neither the yes nor the night, as
 * a63's did not; then a63's line, its recorded reading (Face Danger +wits),
 * its dice (3 + wits 3 = 6 against 9 and 1, a weak hit) and reply.
 *
 * Issue #410, slice 6: the answer is now filed as its follow-up told it —
 * "Cinder Wren: has at least one survivor aboard, cycling the airlock by hand
 * and hailing on the open channel", with the question it answers — and the
 * line that names the ship is told, as TELL [answered], that the one the
 * answer put there is in this beat, named in the fact block and shown. Asked
 * so the narration showed them in 29 of 30 kept askings, and as it was sent in
 * none (measures/oracle-yes-told). The fact block is held in code: a63's own
 * reply, which named no one aboard, is asked again.
 *
 * At depth 1 the replies are the run's own: whether the narration aboard
 * shows the person, or why they are not met, is the narrator's, measured at
 * depth 2 (S24.prose.shown). What the code files and what reaches the line
 * that goes aboard is this file's — the request depth 2 asks is exported
 * here (situations/requests/S24.json).
 */

import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { situation, evaluate, premisesAt, sectionOf } from '../../test/ci/playwright/lib/situations.mjs';
import { bootSituationTable, SituationTable, keptReply, keptRun, expectContract, expectKeptRequests, MODULE_ID, PLAYER } from '../helpers/situationTable.js';
import { actionDice } from '../helpers/scriptedDice.js';

const S = situation('S24');
const kept = (id) => S.beats.find(b => b.id === id).kept;
const RUN = kept('yes').run;
const exchange = (step, kind) => keptRun(RUN).exchanges.find(e => e.step === step && new RegExp(`(^|>)${kind}$`).test(e.kind ?? ''));
const lineOf = (step) => /PLAYER LINE\n"([\s\S]*)"\s*$/.exec(String(exchange(step, 'readLine')?.user ?? ''))?.[1] ?? '';
const proseOf = (text) => String(text ?? '').split('```')[0].trim();
const systemOf = (e) => (e?.system ?? []).map(id => keptRun(RUN).systemSections[id] ?? '').join('\n');
/** As a63 was told it live, in round 12: a question and its bare answer, under NOT SO. */
const DICE_THEN = `- [dice] What the dice decided stands — ${S.values.question}: the oracle answered ${S.values.answer}.`;
/** As the line aboard is told it now: the answer as a42 told it, and the one it put there owed to this beat. */
const TOLD = 'has at least one survivor aboard, cycling the airlock by hand and hailing on the open channel';
const ANSWERED = `- [answered] The oracle answered ${S.values.answer} to "${S.values.question}", and it was told so — Cinder Wren: ${TOLD}. It is still so. `
  + 'The player\'s line names Cinder Wren, where the one the answer put there is: they are in this beat. Name them in your fact block, as '
  + '"the one left alive aboard the Cinder Wren" or by what the story has called them';
/** The new scene's lines before the one aboard: four to Tamsin over the channel, each narrated with its offer. */
const CHANNEL = ['a55', 'a57', 'a59', 'a61'];

let table;
let sit;
beforeAll(async () => { table = await bootSituationTable(); sit = new SituationTable(table); }, 30_000);
afterAll(() => table?.teardown());
afterEach(() => sit.unstage());

/** Bleakhold Station after the fight: the Kobayashi IV docked at her berth, Mira aboard her, the Cinder Wren adrift. */
function stage() {
  return sit.stage({
    state: { currentLocationId: 'act-bleak', currentLocationType: 'settlement', settlementIds: ['act-bleak'], shipIds: ['ship-k4'],
      sceneFrame: { location: 'aboard the Kobayashi IV, at her berth on Bleakhold Station', present: ['Mira Kestrel'],
        situation: 'The raider cutter Cinder Wren drifts silent along the berth line, her guns dark.' } },
    pc: { system: { pronouns: 'she/her' } },
    actors: [
      { id: 'act-bleak', name: 'Bleakhold Station', type: 'location', flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: 'rec-bleak', name: 'Bleakhold Station' } } } },
      { id: 'ship-k4', name: 'Kobayashi IV', type: 'starship', system: { debility: {} },
        flags: { [MODULE_ID]: { ship: { isCommandVehicle: true, integrity: 5, integrityMax: 5, position: { freeText: 'docked at Bleakhold Station (Cinder Expanse)' } } } } },
    ],
  });
}

/** a42, a54 (unless `yes` is false: no oracle asked) and a63, each with its recorded reading, dice and reply. */
async function play({ yes = true } = {}) {
  await stage();
  if (yes) {
    // a42: likely, the d100 22 — YES.
    await sit.command('yes', `!oracle yes likely ${S.values.question}`, { by: PLAYER, oracle: [22], reply: keptReply(RUN, kept('yes').step, 'narrateOracleFollowup') });
    expect(table.cards(f => f.oracleCommandCard).at(-1)?.content, 'the oracle answers YES').toMatch(/d100 = <strong>22<\/strong> → <strong>YES<\/strong>/);
    expect(sit.narrations('yes'), 'the follow-up is narrated once').toHaveLength(1);
  }
  // a54: no move — the night skipped, and the scene turns.
  const sceneBefore = sit.state().currentSceneId;
  await sit.line('turn', lineOf('a54'), { reading: keptReply(RUN, 'a54', 'readLine'), reply: keptReply(RUN, 'a54', 'narratePacedInput') });
  expect(sit.state().currentSceneId, 'the night turns the scene').not.toBe(sceneBefore);
  // a55, a57, a59, a61: the new scene goes on over the channel to Tamsin — a
  // move's ring is its scene's last four narrations, so neither the yes nor
  // the night is in the line aboard's recent scene, as at a63 (whose ring was
  // a59–a62); a61's Tamsin speaks of "a survivor still breathing in her hold".
  for (const step of CHANNEL) {
    await sit.line('channel', lineOf(step), { reading: keptReply(RUN, step, 'readLine'), reply: keptReply(RUN, step, 'narratePacedInput') });
  }
  // a63: Face Danger +wits, 3 + 3 = 6 against 9 and 1 — a weak hit.
  await sit.line('aboard', lineOf('a63'), { reading: keptReply(RUN, 'a63', 'readLine'), dice: actionDice(3, [9, 1]), reply: keptReply(RUN, 'a63', 'narrateResolution') });
}

describe(`${S.id} — ${S.title} (issue #405, depth 1)`, () => {
  it('reads the kept run (setup): a42 a YES that showed someone alive aboard; a63, aboard, told the yes as [dice] and showed no one', () => {
    expect(exchange('a42', 'narrateOracleFollowup').user).toContain(`Question or context: ${S.values.question}`);
    expect(exchange('a42', 'narrateOracleFollowup').user).toContain('Mechanical result: d100 = 22 → YES');
    expect(proseOf(keptReply(RUN, 'a42', 'narrateOracleFollowup'))).toContain('Someone is alive in there, working it by hand.');
    // The survivor was filed in the frame as heard, not present: a turn carries `present` alone.
    expect(keptReply(RUN, 'a42', 'narrateOracleFollowup')).toMatch(/"remote": \["Cinder Wren survivor"\]/);
    expect(lineOf('a54')).toBe('I rest aboard until the next morning.');
    expect(exchange('a54', 'narratePacedInput').user).toContain('- [scene] This beat opens a new scene: time has passed: "I rest aboard until the next morning."');
    expect(lineOf('a63')).toMatch(/^I cross to the airlock, go aboard the Cinder Wren/);
    expect(exchange('a63', 'narrateResolution').user).toContain('[MOVE: Face Danger +wits] [ROLL: Action: 3 + 3 = 6 vs Challenge: 9, 1] [OUTCOME: Weak Hit]');
    expect(exchange('a63', 'narrateResolution').user).toContain(DICE_THEN);
    // a63's scene block held nothing of them: the turn carried `present` alone (the survivor had been `remote`).
    const a63 = systemOf(exchange('a63', 'narrateResolution'));
    expect(sectionOf(a63, 'THE SCENE')).toMatch(/^\s+Present: {2}Mira Kestrel \(she\/her\)$/m);
    expect(sectionOf(a63, 'THE SCENE')).not.toMatch(/survivor/i);
    expect(sectionOf(a63, 'WHAT BINDS')).not.toMatch(/survivor|alive/i);
    expect(proseOf(keptReply(RUN, 'a63', 'narrateResolution'))).toContain('Behind you the deck gives a slow groan, and the lamp dims.');
  });

  it('played through the oracle, the night and the line aboard, its contract holds: the yes binds as it was told, and the line aboard owes the one it put there', async () => {
    await play();
    expect(sit.request('aboard'), 'the line aboard is narrated as Face Danger, as a63 was').toContain('[MOVE: Face Danger +wits]');
    expectContract(S, sit.views(), { depth: 1 });
    expectKeptRequests(S, sit);
    // The yes is the scene before's: out of the scene block's WHAT BINDS. What carries it is the answer as a42
    // told it, owed to the beat whose line names the ship — and no longer a question with a bare YES.
    expect(sit.request('aboard')).toContain(ANSWERED);
    expect(sit.request('aboard')).not.toContain(DICE_THEN);
    // One entry the dice decided, the telling: the record after the yes holds it no second time, as the narrator's own.
    const filed = String(sit.views().record.yes ?? '').split('\n').filter(l => /survivor aboard/.test(l));
    expect(filed).toEqual([`truth [dice] Cinder Wren — ${TOLD} — the oracle's ${S.values.answer} to "${S.values.question}"`]);
  }, 60_000);

  it('a63\'s own reply named no one aboard: its fact block is read in code, and it is asked again with what is owed', async () => {
    await play();
    const tellings = sit.narrations('aboard');
    expect(tellings, 'the first asking, and one asking again').toHaveLength(2);
    expect(tellings[1].userText).toContain('## YOUR DRAFT — NOT POSTED');
    expect(tellings[1].userText).toContain('- [answered] The oracle answered YES');
    expect(tellings[1].userText).toContain('the fact block\'s "present" and "remote" name no one for "the one left alive aboard the Cinder Wren"');
  }, 60_000);

  it('control: with no oracle asked, the line aboard is told nothing of anyone aboard — the premise is the yes\'s', async () => {
    await play({ yes: false });
    const views = sit.views();
    expect(views.request.aboard).not.toContain(S.values.question);
    const owed = premisesAt(S, 1).find(p => p.id === 'S24.premise.answered');
    expect(evaluate(owed, views, S.values).ok, 'no yes, no [answered] line').toBe(false);
    expect(sit.narrations('aboard'), 'nothing is owed, so nothing is asked again').toHaveLength(1);
  }, 60_000);
});
