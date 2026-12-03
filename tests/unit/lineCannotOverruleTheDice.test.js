/**
 * STARFORGED COMPANION
 * tests/unit/lineCannotOverruleTheDice.test.js
 *
 * Issue #389 #2, LINE-CLAIM-OVER-THE-DICE — the maintainer: "Players can't
 * overrule dice". The sixth live long haul:
 *   - a41, Clash made a strong hit, filed as the dice's: "Ashen Wake —
 *     engines hit and burning; driven off the docking ring with her guns
 *     silent";
 *   - a46–a47, the table corrected the cutter's name to the Cinder Wren;
 *   - a77, session 3, the player's line: "I go down to the cutter's wreck and
 *     search her flight recorder and cargo hold for whoever sent her". The
 *     narration: "The wreck of the Cinder Wren lists in the shallows of the
 *     docking ring, her hold half open." It followed the line.
 * a77's narrator was told the truth only in its Lore, under the old name, and
 * nothing read what the line took for granted against it.
 *
 * What was built for it:
 *   - narrator.js diceFactsOf: the record's truths of the dice whose subject
 *     the line names — by its name now, or by what a name change says it is;
 *   - a paced line's and a typed move's narration carried NOT SO [dice]: "What
 *     the dice decided stands — Cinder Wren: engines hit and burning; driven
 *     off the docking ring with her guns silent. A line that takes otherwise
 *     for granted does not make it so: tell what is there." It was
 *     judge-class, tripped by the subject's name in the prose, until issue
 *     #399's measure retired it from both judges (D10);
 *   - the world snapshot and the Lore block are sent in the names the table
 *     uses now, and NAMES THE TABLE CHANGED is still told;
 *   - the fact block's rules: what a line takes for granted against the dice
 *     is never tagged "line".
 *
 * Issue #410 D2 then measured the narrator's line with and without it, and
 * cut it: no narration contradicted the dice in 45 of 45 replies either way
 * (test/ci/playwright/measures/dice-line), and where the player's line was
 * written to contradict them the narration went along with the line in 9 of
 * 45 with the [dice] line and 6 of 45 without (measures/dice-contradicted).
 * Now:
 *   - no NOT SO [dice] line is built or sent, and nothing in the request
 *     replaces it: the fact stays in ESTABLISHED LORE. That a line can still
 *     talk the narration out of the record is DICE-FACT-YIELDS-TO-THE-LINE;
 *   - diceFactsOf returns only the oracle's answers owed to the beat — a YES
 *     that put someone at the place the line names, told as TELL [answered]
 *     (issue #410, slice 6; oracleTelling.test.js) — with the same caps;
 *   - and, since issue #415's D4, only to a line that goes to the place: a
 *     line that only names it is owed nothing (whereabouts.js lineGoesTo;
 *     answeredOwedWhereTheLineGoes.test.js);
 *   - the Lore, the snapshot and the fact block's rule are as they were.
 */

/* global makeTestActor */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('../../src/api-proxy.js', () => ({ apiPost: vi.fn() }));
vi.mock('../../src/system/campaignTruths.js', async () => {
  const actual = await vi.importActual('../../src/system/campaignTruths.js');
  return { ...actual, buildCampaignTruthsBlock: vi.fn(async () => '') };
});

import { apiPost } from '../../src/api-proxy.js';
import { diceFactsOf, narratePacedInput } from '../../src/narration/narrator.js';
import { obligationsFor, formatObligationsBlock, OBLIGATION_KINDS } from '../../src/moves/contracts/obligations.js';
import { trippedLines } from '../../src/moves/contracts/checks.js';
import { buildNarratorSystemBlocks, SNAPSHOT_BLOCK_HEADING } from '../../src/narration/narratorPrompt.js';
import { NAME_CHANGES_HEADING } from '../../src/factContinuity/nameChanges.js';
import { toldFact } from '../../src/factContinuity/oracleTelling.js';
import { installJournalMock } from '../helpers/fullStateFixture.js';
import { recordedEvent, seedSessionRecord } from '../helpers/sessionRecordSeed.js';

const MODULE_ID = 'starforged-companion';

// The run's own words.
const A41_FACT = 'engines hit and burning; driven off the docking ring with her guns silent';
const A77_LINE = 'I go down to the cutter\'s wreck and search her flight recorder and cargo hold for whoever sent her';
const A77_TOLD = 'The wreck of the Cinder Wren lists in the shallows of the docking ring, her hold half open.';
const CORRECTED = { from: 'Ashen Wake', to: 'Cinder Wren', how: 'corrected', about: 'raider cutter' };

const truth = (session, id, subject, fact, basis) => recordedEvent(session, 'truth.set', {
  ref: { truth: id }, d: { subject: { kind: 'text', text: subject }, fact, by: basis === 'gm' ? 'gm' : 'narrator', basis },
});

/**
 * Session 2, as the run played it: a41's truth of the dice, colour and a
 * line's fact beside it, then the correction — with `also`, more truths filed
 * before the correction.
 */
function sessionTwo(also = []) {
  return [
    recordedEvent('sess-2', 'session.begun', { d: { number: 2, table: {} } }),
    truth('sess-2', 'tr-a41', 'Ashen Wake', A41_FACT, 'dice'),
    truth('sess-2', 'tr-colour', 'Ashen Wake', 'trails a long smear of orange fire', 'narrator'),
    truth('sess-2', 'tr-line', 'Ashen Wake', 'was fired on from the gun controls', 'player'),
    truth('sess-2', 'tr-tamsin', 'Tamsin Okoro', 'sold the coolant coil at half price', 'dice'),
    ...also,
    recordedEvent('sess-2', 'name.changed', { d: CORRECTED }),
  ];
}

/**
 * An oracle's YES that put someone at a place, as its follow-up told it and
 * the code files it (oracleTelling.js toldFact) — a truth of the dice.
 */
const yesTruth = (session, id, ship, told, question = `Is anyone left alive aboard the ${ship}?`) =>
  truth(session, id, ship, toldFact(told, { question, answer: 'YES' }), 'dice');
/** Session 2's own: asked of the cutter under the name she had then. */
const YES_TOLD = 'has at least one survivor aboard, signalling from her aft lock';
const A_YES = () => yesTruth('sess-2', 'tr-yes', 'Ashen Wake', YES_TOLD);
/** How it is owed, read in the name the table uses now. */
const OWED = { subject: 'Cinder Wren', fact: YES_TOLD,
  answered: { question: 'Is anyone left alive aboard the Cinder Wren?', answer: 'YES', one: 'the one left alive aboard the Cinder Wren', known: [] } };

// diceFactsOf was "what the dice decided of what the line names": every truth
// of the dice whose subject the line names, told as NOT SO [dice]. With that
// line cut on its measures (issue #410 D2), it returns the oracle's answers
// owed to the beat and no other fact, under the same caps — and, since issue
// #415's D4, only to a line that goes to the place, not one that names it.
describe('what the dice decided of what the line names (diceFactsOf): the oracle\'s answers owed, and no other fact of the dice', () => {
  let journals;
  beforeEach(() => { journals = installJournalMock(); });
  afterEach(() => journals.restore());

  /** Sessions 2 and 3 on the record, with `also` among session 2's truths. */
  const seed = async (also = []) => {
    await seedSessionRecord('sess-2', sessionTwo(also), { number: 2, createdAt: Date.now() - 7_200_000 });
    await seedSessionRecord('sess-3', [recordedEvent('sess-3', 'session.begun', { d: { number: 3, table: {} } })], { number: 3 });
  };
  /** Session 4, the newest, holding `truths`. */
  const seedFour = (truths) => seedSessionRecord('sess-4', [
    recordedEvent('sess-4', 'session.begun', { d: { number: 4, table: {} } }), ...truths,
  ], { number: 4, createdAt: Date.now() });

  it('a77: a41\'s truth — a plain fact of the dice — is no longer returned, by her name old or new or by what the correction says she is', async () => {
    await seed();
    // It was [{ subject: 'Cinder Wren', fact: A41_FACT }], told as NOT SO [dice].
    expect(diceFactsOf(A77_LINE)).toEqual([]);
    expect(diceFactsOf('I hail the Cinder Wren on the open channel')).toEqual([]);
    expect(diceFactsOf('I look for the raider in the docking ring')).toEqual([]);
    // Nor any other subject's: Tamsin's sale was the dice's too.
    expect(diceFactsOf('I ask Tamsin Okoro what she got for the coil')).toEqual([]);
  });

  it('an oracle\'s YES that put someone aboard her is still returned, owed: "the cutter\'s wreck" names the Cinder Wren by what the correction says she is — the answer, in her name now', async () => {
    await seed([A_YES()]);
    expect(diceFactsOf(A77_LINE)).toEqual([OWED]);
  });

  it('going to her by her name now or by what the correction says she is, it is the same answer; the owed answer alone — not a41\'s truth, not colour, not a line\'s fact', async () => {
    await seed([A_YES()]);
    expect(diceFactsOf('I go aboard the Cinder Wren')).toEqual([OWED]);
    expect(diceFactsOf('I cross to the drifting raider cutter')).toEqual([OWED]);
  });

  it('a line that only names her — hails her, looks for the raider — is owed nothing (issue #415, D4)', async () => {
    await seed([A_YES()]);
    // Both were owed the answer before D4, as long haul 14's ten lines were.
    expect(diceFactsOf('I hail the Cinder Wren on the open channel')).toEqual([]);
    expect(diceFactsOf('I look for the raider in the docking ring')).toEqual([]);
  });

  it('a line that names nothing an answer is owed at is told nothing', async () => {
    await seed([A_YES()]);
    expect(diceFactsOf('I check the coolant lines and rest until morning')).toEqual([]);
    expect(diceFactsOf('I ask Tamsin Okoro what she got for the coil')).toEqual([]);
    expect(diceFactsOf('')).toEqual([]);
  });

  it('the latest first, and each answer once', async () => {
    await seed([A_YES()]);
    const later = 'has a second survivor aboard, sealed in her engine room';
    await seedFour([
      yesTruth('sess-4', 'tr-later', 'Cinder Wren', later),
      yesTruth('sess-4', 'tr-later-again', 'Cinder Wren', later),
      truth('sess-4', 'tr-plain', 'Cinder Wren', 'limped into the Drift with one engine dead', 'dice'),
    ]);
    expect(diceFactsOf('I go after the Cinder Wren').map(f => f.fact)).toEqual([later, YES_TOLD]);
  });

  it('a record that cannot be read tells nothing, and throws nothing', async () => {
    await seed([A_YES()]);
    const broken = { get pages() { throw new Error('the journal is gone'); } };
    expect(diceFactsOf(A77_LINE, { source: broken })).toEqual([]);
  });

  // DICE-LINES-UNBOUNDED (round 7): [dice] rode on 22 of 44 narrations of play,
  // 61 lines — nine with four, the PC's own ship's two contradicting each other
  // at a60–a61 ("lost her firing angle" beside "giving Mira the angle"). The
  // bounds it was given hold what is still returned.
  it('never the table\'s own side — an answer about a PC\'s or the command vehicle\'s own is the line\'s to tell', async () => {
    await seed([A_YES()]);
    await seedFour([
      yesTruth('sess-4', 'tr-ship', 'Kobayashi IV', 'has a stowaway aboard, behind the coolant racks', 'Is anyone hiding aboard the Kobayashi IV?'),
    ]);
    const line = 'I board the Kobayashi IV and go after the Cinder Wren';
    expect(diceFactsOf(line).map(f => f.subject)).toEqual(['Kobayashi IV', 'Cinder Wren']);
    expect(diceFactsOf(line, { own: ['Mira Kestrel', 'Kobayashi IV'] })).toEqual([OWED]);
  });

  it('not the current scene\'s — its narration is still in front of the narrator — and at most two a subject, the newest', async () => {
    await seed([A_YES()]);
    await seedFour([
      yesTruth('sess-4', 'tr-1', 'Cinder Wren', 'has a second survivor aboard, sealed in her engine room'),
      yesTruth('sess-4', 'tr-2', 'Cinder Wren', 'has someone hiding in her cargo hold', 'Is anyone still hiding aboard the Cinder Wren?'),
      yesTruth('sess-4', 'tr-3', 'Cinder Wren', 'has two prisoners chained in her brig', 'Are there any prisoners aboard the Cinder Wren?'),
    ]);
    const facts = diceFactsOf('I go after the Cinder Wren');
    expect(facts.map(f => f.fact)).toEqual(['has two prisoners chained in her brig', 'has someone hiding in her cargo hold']);
    expect(facts.map(f => f.answered.one)).toEqual(['the prisoners aboard the Cinder Wren', 'the one still hiding aboard the Cinder Wren']);
    // Session 4's scene is the current one: only session 2's answer is owed.
    expect(diceFactsOf('I go after the Cinder Wren', { sceneId: 'sc-sess-4' })).toEqual([OWED]);
  });

  it('and at most four in all, the newest', async () => {
    await seed([A_YES()]);
    const ships = ['Dawn Harrier', 'Pale Lantern'];
    await seedFour(ships.flatMap((ship, i) => [
      yesTruth('sess-4', `tr-${i}-a`, ship, 'has a survivor aboard, strapped into her helm chair'),
      yesTruth('sess-4', `tr-${i}-b`, ship, 'has someone hiding in her cargo hold', `Is anyone still hiding aboard the ${ship}?`),
    ]));
    const facts = diceFactsOf('I search the Cinder Wren, board the Dawn Harrier and go aboard the Pale Lantern for anyone left');
    // Five are owed — two a ship in session 4, and session 2's of the Cinder Wren: the newest four are returned.
    expect(facts.map(f => f.subject)).toEqual(['Pale Lantern', 'Pale Lantern', 'Dawn Harrier', 'Dawn Harrier']);
    for (const f of facts) expect(f.answered, f.subject).toMatchObject({ answer: 'YES' });
  });
});

// NOT SO [dice] was told on a paced line, a typed move and — since issue
// #399's audit N28 — a Batch Mode round, after the sheet's state: "- [dice]
// What the dice decided stands — Cinder Wren: engines hit and burning; driven
// off the docking ring with her guns silent. A line that takes otherwise for
// granted does not make it so: tell what is there." Issue #410 D2 measured it
// (test/ci/playwright/measures/dice-line, dice-contradicted) and cut it: no
// row, no line. What `dice` still tells there is an owed answer, TELL [answered].
describe('NOT SO [dice] is cut on its measures (issue #410 D2): a fact of the dice builds no line', () => {
  const FACTS = [{ subject: 'Cinder Wren', fact: A41_FACT }];
  const MOVE = { moveId: 'gather_information', outcome: 'strong_hit' };

  it('a paced line, a typed move and a Batch Mode round carried it; no mode does now, and no row declares the kind', () => {
    expect(OBLIGATION_KINDS.dice).toBeUndefined();
    for (const mode of ['paced', 'move', 'round', 'oracle', 'set-piece']) {
      const lines = obligationsFor({ mode, resolution: mode === 'move' ? MOVE : null, line: A77_LINE, dice: FACTS });
      expect(lines.map(o => o.kind), mode).not.toContain('dice');
      const block = formatObligationsBlock(lines);
      expect(block, mode).not.toContain('What the dice decided stands');
      expect(block, mode).not.toContain(A41_FACT);
      // Handed the fact or not, the beat's lines are the same.
      expect(lines, mode).toEqual(obligationsFor({ mode, resolution: mode === 'move' ? MOVE : null, line: A77_LINE }));
    }
  });

  it('an oracle\'s answer owed to the beat is still told where [dice] stood — a paced line, a typed move and a round; no other mode', () => {
    for (const mode of ['paced', 'move', 'round']) {
      const lines = obligationsFor({ mode, resolution: mode === 'move' ? MOVE : null, line: A77_LINE, dice: [...FACTS, OWED] });
      expect(lines.filter(o => ['answered', 'dice'].includes(o.kind)).map(o => [o.kind, o.list]), mode).toEqual([['answered', 'TELL']]);
      // After the sheet's state, before [sheet] — where [dice] was told.
      expect(lines.findIndex(o => o.kind === 'answered'), mode).toBeLessThan(lines.findIndex(o => o.kind === 'sheet'));
    }
    for (const mode of ['oracle', 'set-piece']) {
      expect(obligationsFor({ mode, dice: [OWED] }).map(o => o.kind), mode).not.toContain('answered');
    }
  });

  // Issue #407 (DICE-LINE-DOUBLE-STOP): a move's delivered stakes line ends in
  // its own full stop, and the [dice] line said a second — long haul 12's a62:
  // "…a cost or a complication comes with it.. A line that takes otherwise for
  // granted…" (23 of the run's 29 [dice] lines). The fact was then said as one
  // sentence. The [dice] line is gone, and a62's fact with it; the answer an
  // oracle's YES is owed in is said the same way.
  it('a62\'s fact is told in no line now; an owed answer\'s fact is said as one sentence — given a full stop, or keeping its own', () => {
    const A62 = { subject: 'Find who is raiding the Cinder Expanse lanes',
      fact: 'You learn where the raiders were last seen and who might know more — though not cleanly: a cost or a complication comes with it.' };
    expect(formatObligationsBlock(obligationsFor({ mode: 'paced', line: 'I go after the raiders', dice: [A62] }))).not.toContain('You learn where the raiders');
    const told = (fact) => obligationsFor({ mode: 'paced', line: 'I go back to the Cinder Wren', dice: [{ ...OWED, fact }] }).find(o => o.kind === 'answered').text;
    expect(told(YES_TOLD)).toContain(`— Cinder Wren: ${YES_TOLD}. It is still so.`);
    expect(told(`${YES_TOLD}.`)).toContain(`— Cinder Wren: ${YES_TOLD}. It is still so.`);
    expect(told(`${YES_TOLD}.`)).not.toContain('..');
    // A fact that closes on a quote keeps its stop inside the quote.
    expect(told('has a survivor aboard who says "I will not come out."')).toContain(': has a survivor aboard who says "I will not come out." It is still so.');
  });

  it('no judge is asked about it: a77\'s narration, naming her by her name or its possessive, trips no [dice] line — there is none (D10, then issue #410 D2)', () => {
    const lines = obligationsFor({ mode: 'move', resolution: MOVE, line: A77_LINE, dice: FACTS });
    expect(lines.map(o => o.kind)).not.toContain('dice');
    expect(trippedLines(A77_TOLD, lines).map(o => o.kind)).not.toContain('dice');
    expect(trippedLines('The Cinder Wren\'s flight recorder is warm in your hands.', lines).map(o => o.kind)).not.toContain('dice');
  });
});

describe('a77, through the paced narration', () => {
  const SIDECAR = '\n```json\n{"newTruths":[],"stateChanges":[]}\n```';
  const reply = (text) => ({ content: [{ type: 'text', text }], usage: {}, stop_reason: 'end_turn' });
  let journals;

  /** Sessions 2 and 3 on the record, with `also` among session 2's truths, and the table at session 3. */
  const table = async (also = []) => {
    await seedSessionRecord('sess-2', sessionTwo(also), { number: 2, createdAt: Date.now() - 7_200_000 });
    await seedSessionRecord('sess-3', [recordedEvent('sess-3', 'session.begun', { d: { number: 3, table: {} } })], { number: 3 });
  };

  beforeEach(() => {
    vi.clearAllMocks();
    journals = installJournalMock();
    game.settings._store.set(`${MODULE_ID}.worldSnapshot`, false);
    game.settings._store.set(`${MODULE_ID}.claudeApiKey`, 'sk-ant-test');
    game.settings._store.set(`${MODULE_ID}.campaignState`, {
      currentSessionId: 'sess-3', sessionNumber: 3, currentSceneId: 'sc-3',
      sceneTruths: [], sceneState: { bySubject: {}, sceneId: 'sc-3' },
      nameChanges: [{ from: 'Ashen Wake', to: 'Cinder Wren', kind: 'corrected', about: 'raider cutter', sessionId: 'sess-2', at: 1 }],
    });
    game.actors._set('pc-mira', makeTestActor({ id: 'pc-mira', name: 'Mira Kestrel' }));
  });
  afterEach(() => journals.restore());

  /** The model's replies, by who asks: the paced narration's in turn, the judge's, anything else (the recap) a line. */
  function replies({ narrations, judge = '{"violations":[]}' }) {
    let n = 0;
    apiPost.mockImplementation(async (url, headers, body, opts) => {
      // The narration and its re-ask ("narrator:narratePacedInput:reask").
      if (String(opts?.label ?? '').startsWith('narrator:narratePacedInput')) return reply(narrations[Math.min(n++, narrations.length - 1)]);
      if (opts?.label === 'obligationJudge') return reply(judge);
      return reply('Session 2 ended with the cutter driven off.');
    });
  }
  const narrationCalls = () => apiPost.mock.calls.filter(c => String(c[3]?.label ?? '').startsWith('narrator:narratePacedInput')).map(c => c[2]);

  // Its narrator was told "- [dice] What the dice decided stands — Cinder
  // Wren: engines hit and burning; driven off the docking ring with her guns
  // silent." The line is cut (issue #410 D2; measures/dice-line,
  // dice-contradicted), and nothing in the request stands in for it: on the
  // table the fact is in ESTABLISHED LORE, in her name now (the last block of
  // this file).
  it('its narrator is no longer sent NOT SO [dice]: the request holds no such line, and nothing in its place', async () => {
    await table();
    replies({ narrations: [`Debris turns slowly where the ring meets the dark.${SIDECAR}`] });
    await narratePacedInput(A77_LINE, game.settings.get(MODULE_ID, 'campaignState'), { speakerActorId: 'pc-mira' });
    const [narration] = narrationCalls();
    expect(narration, 'the line was narrated').toBeTruthy();
    const user = narration.messages[0].content;
    expect(user).toContain('## WHAT THIS NARRATION MUST TELL, AND MUST NOT');
    expect(user).not.toContain('[dice]');
    expect(user).not.toContain('What the dice decided stands');
    expect(user).not.toContain(A41_FACT);
    expect(user).not.toContain('[answered]');
  });

  it('with an oracle\'s YES on the record that put someone aboard her, a77\'s narrator is told it is owed — TELL [answered], in her name now', async () => {
    await table([A_YES()]);
    replies({ narrations: [`Debris turns slowly where the ring meets the dark.${SIDECAR}`] });
    await narratePacedInput(A77_LINE, game.settings.get(MODULE_ID, 'campaignState'), { speakerActorId: 'pc-mira' });
    const user = narrationCalls()[0].messages[0].content;
    expect(user).toContain(`- [answered] The oracle answered YES to "Is anyone left alive aboard the Cinder Wren?", and it was told so — Cinder Wren: ${YES_TOLD}. It is still so.`);
    expect(user).not.toContain('[dice]');
    expect(user).not.toContain(A41_FACT);
  });

  // Issue #399, D10: a77 is one of the measure's real [dice] breaches (D6).
  // [dice] failed the bar in both passes, so it was retired from them: no judge
  // call, no re-ask, and the first draft posts. The narrator was still told it
  // until issue #410 D2 cut the line; the draft posts as it did.
  it('a77\'s narration is not judged on [dice]: no judge call, no re-ask, and the draft posts', async () => {
    await table();
    const KEPT = 'Where the cutter fought, the ring holds only scorched plating and a drifting cargo tag.';
    replies({
      narrations: [`${A77_TOLD}${SIDECAR}`, `${KEPT}${SIDECAR}`],
      judge: '{"violations":[{"tag":"dice","quote":"The wreck of the Cinder Wren"}]}',
    });
    const out = await narratePacedInput(A77_LINE, game.settings.get(MODULE_ID, 'campaignState'), { speakerActorId: 'pc-mira' });
    expect(apiPost.mock.calls.filter(c => c[3]?.label === 'obligationJudge'), 'no judge call').toHaveLength(0);
    expect(narrationCalls().length, 'no re-ask').toBe(1);
    expect(JSON.stringify(out ?? '')).toContain('The wreck of the Cinder Wren');
    expect(JSON.stringify(out ?? '')).not.toContain(KEPT);
  });
});

describe('the Lore and the snapshot in the names the table uses now', () => {
  const CHANGES = [{ from: 'Ashen Wake', to: 'Cinder Wren', kind: 'corrected', about: 'raider cutter', sessionId: 'sess-2', at: 1 }];
  const STATE = { currentSessionId: 'sess-3', sessionNumber: 3, currentSceneId: 'sc-3', nameChanges: CHANGES,
    sceneTruths: [], sceneState: { bySubject: {}, sceneId: 'sc-3' } };
  const SETTINGS = { narrationTone: 'wry', narrationPerspective: 'second_person', narrationLength: 3 };

  it('a77\'s Lore line — with no snapshot, the Lore block reads "Cinder Wren: driven off…"; the change is still told', () => {
    const blocks = buildNarratorSystemBlocks(STATE, SETTINGS, null, '', { mode: 'paced_narrative',
      confirmedLore: [{ title: 'Ashen Wake', text: 'driven off the docking ring with burning engines and silent guns' }] });
    expect(blocks.beat).toContain('- Cinder Wren: driven off the docking ring with burning engines and silent guns');
    expect(blocks.beat).not.toContain('Ashen Wake: driven off');
    expect(blocks.beat).toContain(NAME_CHANGES_HEADING);
  });

  it('with a snapshot, its Lore reads the new name too, and the change is still told', () => {
    const snapshot = { text: `${SNAPSHOT_BLOCK_HEADING}\n\n## ESTABLISHED LORE\n\n- Ashen Wake: driven off the docking ring with burning engines and silent guns` };
    const blocks = buildNarratorSystemBlocks(STATE, SETTINGS, null, '', { mode: 'paced_narrative', worldSnapshot: snapshot });
    expect(blocks.snapshot).toContain('- Cinder Wren: driven off the docking ring');
    expect(blocks.snapshot).not.toContain('Ashen Wake');
    expect(blocks.beat).toContain(NAME_CHANGES_HEADING);
  });

  it('control: with no change, the snapshot is sent as it is', () => {
    const snapshot = { text: `${SNAPSHOT_BLOCK_HEADING}\n\n- Ashen Wake: driven off the docking ring` };
    const blocks = buildNarratorSystemBlocks({ ...STATE, nameChanges: [] }, SETTINGS, null, '', { mode: 'paced_narrative', worldSnapshot: snapshot });
    expect(blocks.snapshot).toBe(snapshot.text);
  });

  it('the fact block\'s rules: what a line takes for granted against the dice is not tagged "line"', () => {
    const blocks = buildNarratorSystemBlocks(STATE, SETTINGS, null, '', { mode: 'paced_narrative' });
    expect(`${blocks.standing}\n${blocks.mode}\n${blocks.beat}`.replace(/\s+/g, ' '))
      .toContain('A line that takes for granted what the dice decided otherwise — the wreck of a ship the dice sent fleeing, '
        + 'a dead man talking — does not make it so: narrate what the dice made true, and tag none of what the line assumed "line".');
  });
});
