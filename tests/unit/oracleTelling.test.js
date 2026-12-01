/**
 * What an oracle's yes or no established, kept and owed (issue #410, slice 6
 * — SURVIVOR-DROPPED).
 *
 * "Is anyone left alive aboard the Cinder Wren?" — YES, and the follow-up
 * told someone alive in there. The answer was filed as a question and "the
 * oracle answered YES": a scene later the line went back aboard and the
 * narration showed no one, in 30 kept askings of 30. The measure
 * (test/ci/playwright/measures/oracle-yes-told, read by hand) found what moves
 * it, 29 of 30: the answer kept as its follow-up told it, and the beat whose
 * line names that place told that the one the answer put there is in it —
 * named in the fact block, and shown. The fact block named them in 29 of
 * those 30, so a check in code holds the reply that does not.
 *
 * - **The telling**: which of a follow-up's facts states its answer, over
 *   every yes/no follow-up the kept long hauls hold.
 * - **The words it is kept in**, and how they are read back.
 * - **Who "the one" is**, and when a frame names them at the place.
 * - **The line and its check**, over the measure's own kept replies.
 * - **When it is owed**: read from the record — not in the scene it was told
 *   in, not for a NO, not once they have been met.
 *
 * An answer that was not owed used to come back from diceFactsOf as a plain
 * fact of the dice, told as NOT SO [dice]. Issue #410 D2 measured that line
 * and cut it (test/ci/playwright/measures/dice-line, dice-contradicted): an
 * answer that is not owed is not returned, and builds no line.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { tellingOf, toldFact, toldAnswerOf, oneAnswered, placeWordsOf, namesPlace, atPlaceIn, frameEntryKey } from '../../src/factContinuity/oracleTelling.js';
import { answeredViolations, certainViolations, checkClassOf } from '../../src/moves/contracts/checks.js';
import { obligationsFor, formatObligationsBlock } from '../../src/moves/contracts/obligations.js';
import { diceFactsOf } from '../../src/narration/narrator.js';
import { extractSidecar } from '../../src/factContinuity/sidecarParser.js';
import { installJournalMock } from '../helpers/fullStateFixture.js';
import { recordedEvent, seedSessionRecord } from '../helpers/sessionRecordSeed.js';

const QUESTION = 'Is anyone left alive aboard the Cinder Wren?';
const TOLD_13 = 'has at least one more person alive aboard besides the crewman who came out, knocking from inside her hatch';
const ROOT = path.resolve(__dirname, '../../test/ci/playwright');
const replyText = (r) => (typeof r === 'string' ? r : (r?.content ?? []).map(c => c?.text ?? '').join(''));

// ── the telling ──────────────────────────────────────────────────────────────

describe('a follow-up\'s telling of its answer', () => {
  it('is the first fact whose subject or words share a telling word with the question', () => {
    expect(tellingOf(QUESTION, [
      { subject: 'customs clerk', fact: 'lets out a breath he has been holding' },
      { subject: 'Cinder Wren', fact: 'has at least one survivor aboard, signalling from her aft lock and viewport' },
      { subject: 'Cinder Wren', fact: 'is crippled and drifting' },
    ])).toEqual({ index: 1, subject: 'Cinder Wren', fact: 'has at least one survivor aboard, signalling from her aft lock and viewport' });
    // By a word of the fact, where the subject is called something else.
    expect(tellingOf('Is anyone left alive aboard the wreck?', [{ subject: 'dead hauler', fact: 'Someone is still alive aboard, sealed behind a cargo bulkhead' }])?.index).toBe(0);
  });

  it('a block that tells nothing of the answer has none', () => {
    expect(tellingOf(QUESTION, [{ subject: 'clerk', fact: 'keeps her palm on the curled manifest' }])).toBeNull();
    expect(tellingOf(QUESTION, [])).toBeNull();
    expect(tellingOf(QUESTION, null)).toBeNull();
    expect(tellingOf('', [{ subject: 'Cinder Wren', fact: 'drifts' }])).toBeNull();
  });

  it('over every yes/no follow-up the kept long hauls hold: 12 tellings, each a statement of the answer, and the one invention refused', () => {
    const picked = [];
    const refused = [];
    let followUps = 0;
    for (const run of fs.readdirSync(path.join(ROOT, 'explorations')).filter(d => /^long-haul-live-/.test(d) && d <= 'long-haul-live-20261129-160011').sort()) {
      const { recording } = JSON.parse(fs.readFileSync(path.join(ROOT, 'explorations', run, 'replay.json'), 'utf8'));
      for (const x of recording.exchanges) {
        if (x.kind !== 'callNarratorAPI>narrateOracleFollowup') continue;
        const user = String(x.user ?? '');
        const question = /Question or context: ([^\n]+)/.exec(user)?.[1] ?? '';
        if (!/→ (?:YES|NO)\b/.test(user) || !question) continue;
        followUps += 1;
        const truths = extractSidecar(replyText(x.response)).sidecar?.newTruths ?? [];
        const telling = tellingOf(question, truths);
        if (telling) picked.push(`${run.replace('long-haul-live-', '')} ${x.step}: ${telling.subject} — ${telling.fact}`);
        truths.forEach((t, i) => { if (i !== telling?.index) refused.push(t.fact); });
      }
    }
    expect(followUps).toBe(14);
    // Read one by one: each says who is, or is not, alive aboard, as its narration told it.
    expect(picked).toHaveLength(12);
    for (const p of picked) expect(/\b(?:alive|survivor|survived|no one|nobody)\b/i.test(p), p).toBe(true);
    expect(picked).toContain(`20261129-160011 a45: Cinder Wren — ${TOLD_13}`);
    expect(picked).toContain('20261125-232143 a48: wreck — nobody is left alive aboard; the signal heard from it was a recording looping on a dead carrier');
    // The one fact that is no statement of the answer — round 8's second truth — is left the narrator's own.
    expect(refused).toEqual(['her helm chair was found with its restraints fastened and a cold mug lashed beside it; the pilot was dead before the final volley']);
  });
});

// ── the words it is kept in ──────────────────────────────────────────────────

describe('the words a telling is kept in', () => {
  it('the fact, then the answer it tells and the question asked — read back whole', () => {
    const kept = toldFact(`${TOLD_13}.`, { question: QUESTION, answer: 'YES' });
    expect(kept).toBe(`${TOLD_13} — the oracle's YES to "${QUESTION}"`);
    expect(toldAnswerOf(kept)).toEqual({ fact: TOLD_13, answer: 'YES', question: QUESTION });
    expect(toldAnswerOf(toldFact('no one is left alive aboard her', { question: QUESTION, answer: 'NO' }))).toMatchObject({ answer: 'NO' });
  });

  it('a question with quotes in it is kept so it reads back; any other fact is no telling', () => {
    const kept = toldFact('is the one they call "the Wren"', { question: 'Is the "Wren" still aboard?', answer: 'YES' });
    expect(toldAnswerOf(kept)).toEqual({ fact: 'is the one they call "the Wren"', answer: 'YES', question: 'Is the \'Wren\' still aboard?' });
    expect(toldAnswerOf('the oracle answered YES')).toBeNull();
    expect(toldAnswerOf('You prevail: the fight is won.')).toBeNull();
    expect(toldAnswerOf('')).toBeNull();
  });
});

// ── who "the one" is, and a frame that names them ────────────────────────────

describe('who a YES put somewhere', () => {
  it('a question that asks whether someone is somewhere names them in its own words', () => {
    expect(oneAnswered(QUESTION)).toBe('the one left alive aboard the Cinder Wren');
    expect(oneAnswered('Is there someone in the vault?')).toBe('the one in the vault');
    expect(oneAnswered('is anybody still at the relay')).toBe('the one still at the relay');
    expect(oneAnswered('Are there any survivors on the station?')).toBe('the survivors on the station');
  });

  it('a question that asks after no one puts no one anywhere', () => {
    for (const q of ['Is the hatch locked?', 'Does the clerk know my name?', 'Is the captain still alive?', 'Is anyone?', '']) expect(oneAnswered(q), q).toBeNull();
  });

  it('a frame names them at the place by every word of its name, whatever else it calls them', () => {
    const words = placeWordsOf('The Cinder Wren');
    expect(words).toEqual(['cinder', 'wren']);
    for (const entry of ['the one aboard the Cinder Wren', 'Cinder Wren survivor', 'Survivor aboard the Cinder Wren (she/her)', 'suited figure aboard the Cinder Wren\'s hold']) {
      expect(namesPlace(entry, words), entry).toBe(true);
    }
    for (const entry of ['Mira Kestrel', 'the Wren\'s pilot', 'customs clerk', '']) expect(namesPlace(entry, words), entry).toBe(false);
    expect(namesPlace('anyone', [])).toBe(false);
    expect(frameEntryKey('Cinder Wren Crewman (he/him)')).toBe('cinder wren crewman');
    expect(atPlaceIn({ present: ['Mira Kestrel', 'Cinder Wren crewman'], remote: ['the one aboard the Cinder Wren'] }, words)).toEqual(['cinder wren crewman', 'the one aboard the cinder wren']);
    expect(atPlaceIn({ present: ['Mira Kestrel'], remote: ['the one aboard the Cinder Wren'] }, words, { remote: false })).toEqual([]);
  });
});

// ── the line, and its check ──────────────────────────────────────────────────

const OWED = { subject: 'Cinder Wren', fact: TOLD_13, answered: { question: QUESTION, answer: 'YES', one: 'the one left alive aboard the Cinder Wren', known: ['cinder wren crewman'] } };

describe('TELL [answered]', () => {
  // "Any other fact of the dice" was told beside it as NOT SO [dice] — "What
  // the dice decided stands — The Cinder Wren: You prevail: the fight is won.
  // A line that takes otherwise for granted does not make it so: tell what is
  // there." That kind is cut on its measures (issue #410 D2;
  // test/ci/playwright/measures/dice-line, dice-contradicted).
  it('a fact the reader marks owed is told as what this beat owes; any other fact of the dice builds no line', () => {
    const lines = obligationsFor({ mode: 'paced', line: 'I go back to the Cinder Wren\'s hatch', dice: [OWED, { subject: 'The Cinder Wren', fact: 'You prevail: the fight is won.' }] });
    expect(lines.filter(o => ['answered', 'dice'].includes(o.kind)).map(o => [o.kind, o.list])).toEqual([['answered', 'TELL']]);
    const block = formatObligationsBlock(lines);
    expect(block).not.toContain('[dice]');
    expect(block).not.toContain('You prevail: the fight is won.');
    expect(block).toContain(`- [answered] The oracle answered YES to "${QUESTION}", and it was told so — Cinder Wren: ${TOLD_13}. It is still so. `
      + 'The player\'s line names Cinder Wren, where the one the answer put there is: they are in this beat. Name them in your fact block, as '
      + '"the one left alive aboard the Cinder Wren" or by what the story has called them — "present" if the characters come upon them, "remote" if '
      + 'they are only heard or seen from where the characters stand — and show them in the prose as they are now.');
    // What the check reads rides on the line.
    expect(lines.find(o => o.kind === 'answered')).toMatchObject({ subject: 'Cinder Wren', one: 'the one left alive aboard the Cinder Wren', known: ['cinder wren crewman'] });
    expect(checkClassOf('answered')).toBe('certain');
  });

  it('a fact block that names someone new at the place keeps the reply; one that names no one there, or only who was there already, is asked again', () => {
    const line = obligationsFor({ mode: 'paced', line: 'x', dice: [OWED] }).find(o => o.kind === 'answered');
    const frame = (present, remote = []) => ({ sceneFrame: { location: 'the cutter\'s hatch', present, remote } });
    expect(answeredViolations(frame(['Mira Kestrel', 'the one aboard the Cinder Wren']), line)).toEqual([]);
    expect(answeredViolations(frame(['Mira Kestrel'], ['Cinder Wren survivor (she/her)']), line), 'heard or seen from where they stand').toEqual([]);
    for (const named of [frame(['Mira Kestrel', 'two dock coats']), frame(['Mira Kestrel', 'Cinder Wren Crewman (he/him)']), {}, null]) {
      expect(answeredViolations(named, line)).toEqual([{ tag: 'answered', quote: '',
        note: expect.stringContaining('name no one for "the one left alive aboard the Cinder Wren": the oracle put them at Cinder Wren') }]);
    }
    // Through the certain checks, with the reply's fact block.
    expect(certainViolations('You climb in.', [line], { sidecar: frame(['Mira Kestrel']) }).map(v => v.tag)).toEqual(['answered']);
    expect(certainViolations('You climb in.', [line], { sidecar: frame(['Mira Kestrel', 'the one aboard the Cinder Wren']) })).toEqual([]);
  });

  it('over the measure\'s kept replies: asked with these words, 44 of 45 name them and are kept, and the one asked again showed no one', () => {
    const rows = fs.readFileSync(path.join(ROOT, 'measures/oracle-yes-told/rows.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l));
    // Round 13's scene already had "Cinder Wren crewman" when the answer was told; the other two had no one at the ship.
    const known = { 'r13-a73': ['cinder wren crewman'], 'r11-a75': [], S24: [] };
    const asked = (arm) => rows.filter(r => r.arm === arm).map(r => ({ id: `${r.sample} #${r.n}`,
      again: answeredViolations(extractSidecar(r.reply).sidecar, { subject: 'Cinder Wren', one: 'the one aboard the Cinder Wren', known: known[r.sample] }).length > 0 }));
    const named = asked('named-here');
    expect(named).toHaveLength(45);
    // Read by hand (measures/oracle-yes-told/reading.md): #12 lists the man already in the scene and shows no one else; the other 44 show them.
    expect(named.filter(r => r.again).map(r => r.id)).toEqual(['r13-a73 #12']);
    // As the request was sent — no place asked for them — the two hard samples name no one in 29 of 30, and showed no one in 30.
    const sent = asked('as-sent').filter(r => !r.id.startsWith('S24'));
    expect(sent.filter(r => r.again).length).toBeGreaterThanOrEqual(29);
  });
});

// ── when it is owed, read from the record ────────────────────────────────────

const truth = (session, id, subject, fact, nar) => recordedEvent(session, 'truth.set', {
  ref: { truth: id, nar }, d: { subject: { kind: 'text', text: subject }, fact, by: 'narrator', basis: 'dice' },
});
const beat = (session, n, said, { present, remote = [] }, truths = []) => {
  const nar = `nar-${session}-${n}`;
  return [
    recordedEvent(session, 'line', { who: { actor: 'pc-mira' }, ref: { line: `msg-${session}-${n}` }, d: { via: 'typed' }, text: said }),
    recordedEvent(session, 'narration', { who: { actor: 'pc-mira' }, ref: { nar, card: `card-${session}-${n}` }, d: { mode: 'paced', actorId: 'pc-mira' }, text: `Told: ${said}` }),
    ...truths.map(([id, subject, fact]) => truth(session, id, subject, fact, nar)),
    recordedEvent(session, 'frame', { ref: { nar }, d: { location: 'the clamp bay', present, remote, pronouns: [], situation: 's', question: null } }),
  ];
};
const KEPT_YES = toldFact(TOLD_13, { question: QUESTION, answer: 'YES' });

// diceFactsOf returned every truth of the dice whose subject the line names,
// an oracle's answer among them: owed, with `answered`; not owed, as a plain
// fact told NOT SO [dice]. Since issue #410 D2 cut that line it returns the
// owed answers alone (lineCannotOverruleTheDice.test.js holds its caps).
describe('the oracle\'s answers owed to the beat whose line names their place (diceFactsOf)', () => {
  let journals;
  beforeEach(() => { journals = installJournalMock(); });
  afterEach(() => journals.restore());

  /** Session 2: the oracle's YES told with one crewman already out, then `later` beats. */
  const seed = async (later = [], { answerFact = KEPT_YES } = {}) => seedSessionRecord('s-2', [
    recordedEvent('s-2', 'session.begun', { d: { number: 2, table: {} } }),
    ...beat('s-2', 1, '!oracle', { present: ['Mira Kestrel', 'Cinder Wren crewman'] }, [['tr-yes', 'Cinder Wren', answerFact]]),
    ...later.flatMap((b, i) => beat('s-2', i + 2, b.said ?? 'I wait.', b.frame)),
  ], { number: 2 });

  it('a later line that names the ship is owed the one the YES put there — by the question\'s words, with who was there already', async () => {
    await seed([{ frame: { present: ['Mira Kestrel', 'Cinder Wren crewman'] } }, { frame: { present: ['Mira Kestrel'], remote: ['Tamsin Okoro'] } }]);
    expect(diceFactsOf('I go back to the Cinder Wren\'s hatch and search her cargo log')).toEqual([{
      subject: 'Cinder Wren', fact: TOLD_13, answered: { question: QUESTION, answer: 'YES', one: 'the one left alive aboard the Cinder Wren', known: ['cinder wren crewman'] },
    }]);
    // Its trigger is the ship's name: a line that only says "aboard" is told nothing of it.
    expect(diceFactsOf('I rest aboard until the next morning')).toEqual([]);
  });

  it('once a later fact block has had someone new at the ship present, they have been met: nothing is owed, and the answer is not returned', async () => {
    await seed([{ frame: { present: ['Mira Kestrel', 'the one aboard the Cinder Wren'] } }, { frame: { present: ['Mira Kestrel'] } }]);
    // It came back as a fact of the dice like any other — [{ subject: 'Cinder Wren', fact: KEPT_YES }] — for NOT SO [dice].
    expect(diceFactsOf('I go back to the Cinder Wren')).toEqual([]);
  });

  it('heard or seen from where the characters stand is not met; nor is the man who was there before the answer', async () => {
    await seed([{ frame: { present: ['Mira Kestrel'], remote: ['the one aboard the Cinder Wren'] } }, { frame: { present: ['Mira Kestrel', 'Cinder Wren Crewman (he/him)'] } }]);
    expect(diceFactsOf('I go back to the Cinder Wren')[0]?.answered?.one).toBe('the one left alive aboard the Cinder Wren');
  });

  it('a NO, and a YES to a question that asks after no one, put no one anywhere: neither is returned', async () => {
    await seed([{ frame: { present: ['Mira Kestrel'] } }], { answerFact: toldFact('no one is left alive aboard her', { question: QUESTION, answer: 'NO' }) });
    expect(diceFactsOf('I go back to the Cinder Wren')).toEqual([]);
    journals.restore(); journals = installJournalMock();
    await seed([{ frame: { present: ['Mira Kestrel'] } }], { answerFact: toldFact('her hatch is sealed from inside', { question: 'Is the Cinder Wren\'s hatch locked?', answer: 'YES' }) });
    expect(diceFactsOf('I go back to the Cinder Wren')).toEqual([]);
    // Control: the same record with the YES that put someone aboard is owed it.
    journals.restore(); journals = installJournalMock();
    await seed([{ frame: { present: ['Mira Kestrel'] } }]);
    expect(diceFactsOf('I go back to the Cinder Wren').map(f => f.answered.answer)).toEqual(['YES']);
  });

  it('a telling about a person by name, not the place the question names, owes nothing: a named person is the frame\'s and the people\'s to carry', async () => {
    await seedSessionRecord('s-2', [
      recordedEvent('s-2', 'session.begun', { d: { number: 2, table: {} } }),
      ...beat('s-2', 1, '!oracle', { present: ['Pat'] }, [['tr-teo', 'Teo Varga', toldFact('salvager camped aboard the derelict', { question: 'is anyone aboard the derelict', answer: 'YES' })]]),
      ...beat('s-2', 2, 'I wait.', { present: ['Pat'] }),
    ], { number: 2 });
    // It came back as Teo Varga's plain fact of the dice, with no `answered`; it is not returned.
    expect(diceFactsOf('I ask after Teo Varga at the dock')).toEqual([]);
    expect(diceFactsOf('I go back aboard the derelict')).toEqual([]);
  });

  it('in the scene the answer was told in nothing is owed: its narration is still in front of the narrator', async () => {
    await seed([{ frame: { present: ['Mira Kestrel'] } }]);
    expect(diceFactsOf('I go back to the Cinder Wren', { sceneId: 'sc-s-2' })).toEqual([]);
  });
});
