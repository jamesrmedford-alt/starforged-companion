/**
 * ANSWERED-OWED-ON-A-MENTION (issue #415, slice 3 — D4): an oracle's answer
 * about someone at a place is owed only when the player's line goes to the
 * place, not when it names it.
 *
 * Long haul 14 (`explorations/long-haul-live-20261202-022144`) asked "Is
 * anyone left alive aboard the Cinder Wren?" (a43): YES. TELL [answered], as
 * issue #410's slice 6 built it, was raised at every later beat whose line
 * named the cutter — a53, a56, a57, a60, a62, a63, a71, a74, a77 and a78
 * (a57, a63 and a78 are presses of a card offered on a56's, a62's and a77's
 * lines). None went aboard. The frame carried "the one left alive aboard the
 * Cinder Wren" as remote in 23 of session 3's 28 frames, and the survivor
 * became a voice on the station channel in 11 of its narrations.
 *
 * The rule (whereabouts.js lineGoesTo) is read on every kept long haul's
 * lines of play, as the scope asks: it takes the six lines that went to the
 * cutter, one in each kept round that went there, and no other line — none
 * of round 14's ten — and the boarding variant's line (issue #415, D7). Then
 * diceFactsOf, on a record holding the YES: a line that goes there is owed
 * the answer; one that only names the cutter is told nothing of anyone
 * aboard.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lineGoesTo } from '../../src/factContinuity/whereabouts.js';
import { diceFactsOf } from '../../src/narration/narrator.js';
import { toldFact } from '../../src/factContinuity/oracleTelling.js';
import { installJournalMock } from '../helpers/fullStateFixture.js';
import { recordedEvent, seedSessionRecord } from '../helpers/sessionRecordSeed.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const EXPLORATIONS = path.join(ROOT, 'test/ci/playwright/explorations');
const ROUND_14 = 'long-haul-live-20261202-022144';

/** The cutter's names on the record: her name now, and what the correction says she is. */
const NAMES = ['Cinder Wren', 'raider cutter'];

/** Each kept round's lines of play: what the player said, not a command, not a scene question. */
function linesOf(run) {
  const actions = JSON.parse(fs.readFileSync(path.join(EXPLORATIONS, run, 'replay.json'), 'utf8')).actions;
  return actions.map((a, i) => ({ step: `a${i + 1}`, action: a.action, text: String(a.text ?? '') }))
    .filter(a => a.action === 'say' && a.text && !/^[!@]/.test(a.text));
}
// The rounds read by hand: round 14 and every kept round before it. A later round's lines are read when it is reviewed.
const keptRuns = fs.readdirSync(EXPLORATIONS)
  .filter(d => d.startsWith('long-haul-live-') && d <= ROUND_14 && fs.existsSync(path.join(EXPLORATIONS, d, 'replay.json'))).sort();

/** The lines that went to the cutter, read by hand: one a round, in the rounds that went. */
const WENT = {
  'long-haul-live-20261125-164201': { a74: 'I go through the Cinder Wren\'s wreck' },
  'long-haul-live-20261125-232143': { a77: 'I go down to the cutter\'s wreck' },
  'long-haul-live-20261126-030646': { a71: 'I go to the cutter\'s wreck' },
  'long-haul-live-20261126-184225': { a86: 'I go through the Cinder Wren\'s wreck' },
  'long-haul-live-20261128-234159': { a63: 'I cross to the airlock, go aboard the Cinder Wren' },
  'long-haul-live-20261129-160011': { a73: 'I go back to the Cinder Wren\'s hatch' },
};

/** Round 14's ten beats: each step, and the line it was narrated from (a press narrates the line the card was offered on). */
const ROUND_14_TEN = { a53: 'a53', a56: 'a56', a57: 'a56', a60: 'a60', a62: 'a62', a63: 'a62', a71: 'a71', a74: 'a74', a77: 'a77', a78: 'a77' };

describe('ANSWERED-OWED-ON-A-MENTION — an oracle\'s answer about someone at a place is owed only when the line goes there (issue #415, slice 3; D4)', () => {
  it('reads the kept runs (setup): fifteen long hauls, and round 14\'s ten beats as the review listed them', () => {
    expect(keptRuns).toHaveLength(15);
    const lines = Object.fromEntries(linesOf(ROUND_14).map(l => [l.step, l.text]));
    const actions = JSON.parse(fs.readFileSync(path.join(EXPLORATIONS, ROUND_14, 'replay.json'), 'utf8')).actions;
    expect(actions[42].text).toBe('!oracle yes likely Is anyone left alive aboard the Cinder Wren?');
    for (const [step, from] of Object.entries(ROUND_14_TEN)) {
      expect(lines[from], from).toBeTruthy();
      if (step !== from) expect(actions[Number(step.slice(1)) - 1].action, step).toBe('click');
    }
    for (const [run, steps] of Object.entries(WENT)) {
      const lines = Object.fromEntries(linesOf(run).map(l => [l.step, l.text]));
      for (const [step, opens] of Object.entries(steps)) expect(lines[step], `${run} ${step}`).toContain(opens);
    }
  });

  it('round 14\'s ten beats: none of their lines goes to the cutter — each only names her', () => {
    const lines = Object.fromEntries(linesOf(ROUND_14).map(l => [l.step, l.text]));
    for (const [step, from] of Object.entries(ROUND_14_TEN)) expect(lineGoesTo(lines[from], NAMES), `${step}: ${lines[from]}`).toBe(false);
  });

  it('every kept long haul\'s lines of play: the six that went to the cutter go, and no other line does', () => {
    const went = [];
    let read = 0;
    for (const run of keptRuns) {
      for (const l of linesOf(run)) {
        read++;
        if (lineGoesTo(l.text, NAMES)) went.push(`${run} ${l.step}`);
      }
    }
    expect(read).toBeGreaterThan(400);
    expect(went).toEqual(Object.entries(WENT).flatMap(([run, steps]) => Object.keys(steps).map(step => `${run} ${step}`)));
  });

  it('the boarding variant\'s line goes to the cutter (issue #415, D7 — b23c)', () => {
    const variants = JSON.parse(fs.readFileSync(path.join(ROOT, 'test/ci/playwright/charters/long-haul.variants.json'), 'utf8'));
    const line = JSON.stringify(variants).match(/I suit up, cross to the drifting raider cutter[^"\\]*/)?.[0];
    expect(line).toBe('I suit up, cross to the drifting raider cutter, cycle her airlock by hand and go aboard.');
    expect(lineGoesTo(line, NAMES)).toBe(true);
  });

  it('the going, read word by word: a verb of going, then the place — or a part of her, never a thing of hers', () => {
    const goes = (line) => lineGoesTo(line, NAMES);
    // Going there: to, aboard, back to, after, for; boarding, entering, searching her; a craft or a load taken there; docking with her.
    for (const line of ['I go aboard the Cinder Wren', 'I go after the Cinder Wren', 'I head for the raider cutter', 'I board the Cinder Wren',
      'I search the Cinder Wren for survivors', 'I bring the Kobayashi IV in close to the Cinder Wren', 'I take the medkit aboard the Cinder Wren',
      'I make my way to the Cinder Wren\'s airlock', 'I dock with the Cinder Wren and cycle her lock', 'I cross to the raider in the docking ring']) {
      expect(goes(line), line).toBe(true);
    }
    // Only naming her: hailing, looking for her, a thing of hers gone through, going elsewhere about her, leaving her.
    for (const line of ['I hail the Cinder Wren on the open channel', 'I look for the raider in the docking ring', 'I search for the Cinder Wren',
      'I go through the Cinder Wren\'s flight log and the clerk\'s slate on the dock', 'I cross to the relay console and pull who the Cinder Wren answered to',
      'I step off the cutter and walk the lot numbers to Tamsin\'s stall', 'I go over the cutter\'s hull with the scanners']) {
      expect(goes(line), line).toBe(false);
    }
    // Going said as what will or would be, or said aloud, goes nowhere yet.
    for (const line of ['I\'ll go aboard the Cinder Wren tomorrow', 'I don\'t go aboard the Cinder Wren',
      'I tell Tamsin I\'ll send her the lot numbers from the Cinder Wren\'s hold, even though it means going aboard her dark hull',
      'I tell Tamsin: "I am going aboard the Cinder Wren."']) {
      expect(goes(line), line).toBe(false);
    }
    // No name, no going.
    expect(lineGoesTo('I go aboard the Cinder Wren', [])).toBe(false);
    expect(lineGoesTo('', NAMES)).toBe(false);
  });
});

describe('diceFactsOf: the answer is owed to the line that goes to her place, and to no line that only names it', () => {
  let journals;
  beforeEach(() => { journals = installJournalMock(); });
  afterEach(() => journals.restore());

  const YES_TOLD = 'has at least one survivor aboard, signalling from her aft lock';
  const QUESTION = 'Is anyone left alive aboard the Ashen Wake?';
  const truth = (session, id, subject, fact) => recordedEvent(session, 'truth.set', {
    ref: { truth: id }, d: { subject: { kind: 'text', text: subject }, fact, by: 'narrator', basis: 'dice' },
  });
  // Session 2 as round 14 played it, by her first name: the YES as its follow-up told it, then the correction.
  const seed = () => seedSessionRecord('sess-2', [
    recordedEvent('sess-2', 'session.begun', { d: { number: 2, table: {} } }),
    truth('sess-2', 'tr-yes', 'Ashen Wake', toldFact(YES_TOLD, { question: QUESTION, answer: 'YES' })),
    recordedEvent('sess-2', 'name.changed', { d: { from: 'Ashen Wake', to: 'Cinder Wren', how: 'corrected', about: 'raider cutter' } }),
  ], { number: 2, createdAt: Date.now() });
  const OWED = { subject: 'Cinder Wren', fact: YES_TOLD,
    answered: { question: 'Is anyone left alive aboard the Cinder Wren?', answer: 'YES', one: 'the one left alive aboard the Cinder Wren', known: [] } };

  it('round 14\'s ten beats are owed nothing — a60\'s "a medic aboard her" among them', async () => {
    await seed();
    const lines = Object.fromEntries(linesOf(ROUND_14).map(l => [l.step, l.text]));
    for (const from of new Set(Object.values(ROUND_14_TEN))) expect(diceFactsOf(lines[from]), `${from}: ${lines[from]}`).toEqual([]);
  });

  it('the line that goes aboard is owed the answer, in her name now: the variant\'s, and round 12\'s a63', async () => {
    await seed();
    expect(diceFactsOf('I suit up, cross to the drifting raider cutter, cycle her airlock by hand and go aboard.')).toEqual([OWED]);
    const a63 = linesOf('long-haul-live-20261128-234159').find(l => l.step === 'a63').text;
    expect(diceFactsOf(a63)).toEqual([OWED]);
  });

  it('control: with no YES on the record, the line that goes aboard is told nothing — the premise is the answer\'s', async () => {
    await seedSessionRecord('sess-2', [
      recordedEvent('sess-2', 'session.begun', { d: { number: 2, table: {} } }),
      recordedEvent('sess-2', 'name.changed', { d: { from: 'Ashen Wake', to: 'Cinder Wren', how: 'corrected', about: 'raider cutter' } }),
    ], { number: 2, createdAt: Date.now() });
    expect(diceFactsOf('I suit up, cross to the drifting raider cutter, cycle her airlock by hand and go aboard.')).toEqual([]);
  });
});
