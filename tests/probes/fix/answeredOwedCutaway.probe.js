/**
 * FIX01.1 · ANSWERED-OWED-MET-BY-A-CUTAWAY-FRAME — fifteenth bug audit probe
 * (INCOMPLETE-FIX of issue #415 D6 CUTAWAY-FILES-LAST-SEEN)
 *
 * Scenario: an oracle answered YES to "Is anyone left alive aboard the Cinder Wren?".
 *   Two beats later the session ends with a closing cutaway (scene cause 'cutaway')
 *   whose frame shows "a raider aboard the Cinder Wren". The player's next line goes aboard.
 * Correct: a cutaway is told out of the characters' sight (D6: "a cutaway moves no one"),
 *   so the characters have not met anyone: the survivor is still owed, TELL [answered].
 * Today:   answeredOwed reads the last scene's frame (`newest`) whatever its cause, so the
 *   cutaway's present entry counts as "someone new at the place, met": it returns null
 *   and diceFactsOf returns [].
 *
 * Real path: diceFactsOf (narrator.js, per-beat context build) -> answeredOwed -> atPlaceIn,
 *   reading the record read.js builds from the stored session events.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { diceFactsOf } from '../../../src/narration/narrator.js';
import { toldFact } from '../../../src/factContinuity/oracleTelling.js';
import { installJournalMock } from '../../helpers/fullStateFixture.js';
import { recordedEvent, seedSessionRecord } from '../../helpers/sessionRecordSeed.js';

const S = 'sess-1';
const QUESTION = 'Is anyone left alive aboard the Cinder Wren?';
const LINE = 'I go aboard the Cinder Wren';
const ev = (scene, k, o) => ({ ...recordedEvent(S, k, o), scene });

const frame = (scene, location, present) => ev(scene, 'frame', { d: { location, present, remote: [] } });
const beat = (scene, n, extra = []) => [
  ev(scene, 'line', { who: { actor: 'pc-kira' }, ref: { line: `msg-${n}` }, d: { via: 'typed' }, text: `line ${n}` }),
  ev(scene, 'narration', { who: { actor: 'pc-kira' }, ref: { nar: `nar-${n}`, card: `card-${n}` }, d: { mode: 'paced', actorId: 'pc-kira' }, text: `told ${n}` }),
  ...extra,
];
const yes = ev('sc-1', 'truth.set', {
  ref: { nar: 'nar-1', truth: 'tr-yes' },
  d: { subject: { kind: 'text', text: 'Cinder Wren' }, by: 'narrator', basis: 'dice',
    fact: toldFact('has at least one survivor aboard', { question: QUESTION, answer: 'YES' }) },
});

function played({ cutaway }) {
  const events = [
    ev('sc-1', 'session.begun', { d: { number: 1, table: {} } }),
    ev('sc-1', 'scene.started', { d: { sceneId: 'sc-1', cause: 'session' } }),
    frame('sc-1', 'Docking ring', ['Kira']),
    ...beat('sc-1', 1, [yes]),
    ...beat('sc-1', 2),
  ];
  if (cutaway) {
    events.push(
      ev('sc-2', 'scene.started', { d: { sceneId: 'sc-2', cause: 'cutaway' } }),
      frame('sc-2', 'Aboard the wreck', ['a raider aboard the Cinder Wren']),
      ev('sc-2', 'narration', { ref: { nar: 'nar-c', card: 'card-c' }, d: { mode: 'vignette_close' }, text: 'Elsewhere, a raider.' }),
    );
  }
  return events;
}

describe('FIX01.1 — the answered YES is owed until the characters meet someone, not until a cutaway shows someone', () => {
  let journals;
  beforeEach(() => { journals = installJournalMock(); });
  afterEach(() => journals.restore());

  it('control: with no cutaway, the line that goes aboard is owed the answer', async () => {
    await seedSessionRecord(S, played({ cutaway: false }), { number: 1 });
    const facts = diceFactsOf(LINE);
    expect(facts.map(f => f.answered?.answer)).toEqual(['YES']);
  });

  it('a closing cutaway showing a raider aboard the Cinder Wren leaves the answer owed', async () => {
    await seedSessionRecord(S, played({ cutaway: true }), { number: 1 });
    const facts = diceFactsOf(LINE);
    expect(facts.map(f => f.answered?.answer)).toEqual(['YES']);
  });
});
