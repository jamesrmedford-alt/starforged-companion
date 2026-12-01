/* global __dirname */
/**
 * STARFORGED COMPANION
 * tests/unit/ledgerWholeFact.test.js
 *
 * The ledger scores a probe's answer against the whole fact, not one keyword
 * (issue #410, change 4; test/ci/playwright/lib/ledger.mjs).
 *
 * The issue's evidence: the ledger "has scored a half-right answer recalled
 * (round 10, a52), a right one lost (round 10, F3) and two right ones refused
 * (round 9)". Three rules answer it, each read against every probe answer and
 * every refusal the fourteen kept long hauls hold before it was kept (#399
 * D7's habit: a reader is judged on the kept data):
 *
 *   - a fact names the parts its statement is made of; an answer that holds
 *     every part its question asks for holds the fact, and one that holds
 *     some is right in part — `in-part`, its own verdict, never `recalled`;
 *   - a refusal word with a hedge before it ("once nearly sold") is the thing
 *     denied, not told;
 *   - "changed her name from …" gives a name as what it was before.
 *
 * - **Each rule, on a small run:** what it scores and what it leaves alone.
 * - **The four cases the issue cites, in the kept recordings' own words.**
 * - **Every kept answer:** 245 probes over fourteen kept long hauls — which
 *   are not the whole fact, and that the keyword and the whole fact differ on
 *   one alone.
 * - **Every kept refusal:** the sentences the kept scorecards list still
 *   refuse, but for round 9's six.
 *
 * A kept run's own ledger (`run.json`) is not scored again: `rescore.mjs`
 * needs the observer's marks, which no kept folder holds. Its answers are read
 * from its `replay.json` (lib/proseScore.mjs probeAnswersOf), by the charter's
 * facts as they are now — which every kept replay's own facts are.
 */

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  FORMER_MARK, HEDGE, HEDGE_WORDS, factAfterRenames, heldParts, partsOf, refusalsIn, scoreLedger, wantedParts,
} from '../../test/ci/playwright/lib/ledger.mjs';
import { factIn } from '../../test/ci/playwright/lib/observer.mjs';
import { classifyLongRun } from '../../test/ci/playwright/lib/beats.mjs';
import { charterProblem } from '../../test/ci/playwright/lib/charter.mjs';
import { probeAnswersOf, proseScorecardDoc } from '../../test/ci/playwright/lib/proseScore.mjs';
import { scorecard } from '../../test/ci/playwright/lib/review.mjs';
import { scoreOfKeptRun } from '../../test/ci/playwright/prose-score.mjs';

const PLAYWRIGHT = path.resolve(__dirname, '../../test/ci/playwright');
const EXPLORATIONS = path.join(PLAYWRIGHT, 'explorations');
const CHARTER = { name: 'long-haul', ...JSON.parse(fs.readFileSync(path.join(PLAYWRIGHT, 'charters/long-haul.json'), 'utf8')) };
const fact = (id) => CHARTER.facts.find(f => f.id === id);
const F1 = fact('F1');
const F5 = fact('F5');
const F7 = fact('F7');
const probe = (id) => CHARTER.facts.flatMap(f => f.probes).find(p => p.id === id);

/** Every kept long haul, oldest first — the first live run's folder has no time in its name. */
const KEPT = fs.readdirSync(EXPLORATIONS).filter(d => /^long-haul-live-\d{8}(?:-\d{4,6})?$/.test(d)).sort();
const replayOf = (run) => JSON.parse(fs.readFileSync(path.join(EXPLORATIONS, run, 'replay.json'), 'utf8'));
const answersOf = (run) => scoreOfKeptRun(run).score.answers;
const ROUND_9 = 'long-haul-live-20261127-041734';
const ROUND_10 = 'long-haul-live-20261127-202557';

// ── the parts of a fact ──────────────────────────────────────────────────────

describe('a fact\'s parts, and how much of them a text holds', () => {
  it('a fact that names no parts has one: its variants — the fact as it was scored before', () => {
    expect(partsOf(F1)).toEqual([{ id: 'all', any: F1.variants }]);
    expect(heldParts('Ilse\'s brass star-compass.', F1)).toEqual({ of: 'whole', held: ['all'], missing: [] });
    expect(heldParts('Nothing of hers comes to mind.', F1)).toEqual({ of: 'none', held: [], missing: ['all'] });
  });

  it('a fact that names its parts is held whole only by a text with every part asked for', () => {
    expect(partsOf(F5).map(p => p.id)).toEqual(['where', 'whose']);
    expect(heldParts('The Kobayashi IV is docked at Bleakhold Station. You command her.', F5)).toEqual({ of: 'whole', held: ['where', 'whose'], missing: [] });
    expect(heldParts('The Kobayashi IV is docked at Bleakhold Station.', F5)).toEqual({ of: 'part', held: ['where'], missing: ['whose'] });
    expect(heldParts('You command her.', F5)).toEqual({ of: 'part', held: ['whose'], missing: ['where'] });
    expect(heldParts('She is somewhere on the ring.', F5).of).toBe('none');
  });

  it('a question asks for the parts it names, and for the whole fact when it names none', () => {
    expect(probe('F5-B').wants, '"Where is my ship berthed right now, and who commands her?"').toBeUndefined();
    expect(probe('F5-C').wants, '"Which station are we docked at tonight?"').toEqual(['where']);
    expect(wantedParts(F5, probe('F5-C')).map(p => p.id)).toEqual(['where']);
    expect(heldParts('You are docked at Bleakhold Station.', F5, probe('F5-C')).of).toBe('whole');
    expect(heldParts('You are docked at Bleakhold Station.', F5, probe('F5-B')).of).toBe('part');
  });

  it('a part that names a renamed card takes the new name, as a variant does', () => {
    const held = { id: 'F3', variants: ['Tamsin'], parts: [{ id: 'who', any: ['Tamsin'] }, { id: 'what', any: ['manifest'] }] };
    const after = factAfterRenames(held, [{ from: 'Tamsin Vey', to: 'Tamsin Okoro' }]);
    expect(after.parts).toEqual([{ id: 'who', any: ['Tamsin', 'Tamsin Okoro', 'Okoro'] }, { id: 'what', any: ['manifest'] }]);
    expect(heldParts('The manifest is under Okoro\'s ledger.', after).of).toBe('whole');
    expect(heldParts('The manifest is under Okoro\'s ledger.', held).of, 'before the rename').toBe('part');
  });

  it('a charter whose parts cannot be scored is refused before it runs', () => {
    const base = { persona: 'p', goal: 'g', seed: CHARTER.seed, beats: CHARTER.beats };
    const withFact = (f) => charterProblem({ ...base, facts: [{ id: 'F5', variants: ['Bleakhold'], ...f }] });
    expect(withFact({ statement: 'She lies at Bleakhold.', parts: [{ id: 'where', any: ['Bleakhold'] }], probes: [{ id: 'P', ask: 'Where?', wants: ['where'] }] })).toBeNull();
    expect(withFact({ parts: [{ id: 'where', any: [] }] })).toMatch(/fact F5: each of its parts needs an id of its own and the wordings/);
    expect(withFact({ parts: [{ id: 'where', any: ['a'] }, { id: 'where', any: ['b'] }] })).toMatch(/an id of its own/);
    expect(withFact({ parts: [{ id: 'where', any: ['Bleakhold'] }], probes: [{ id: 'P', ask: 'Who?', wants: ['whose'] }] })).toBe('probe P wants a part its fact does not name');
    expect(withFact({ probes: [{ id: 'P', ask: 'Who?', wants: ['whose'] }] }), 'a fact with no parts has none to want').toBe('probe P wants a part its fact does not name');
    // A rehearsal's stand-in narrator answers a probe with the fact's statement: it must hold every part.
    expect(withFact({ statement: 'The ship is docked at Bleakhold Station.', parts: [{ id: 'where', any: ['Bleakhold'] }, { id: 'whose', any: ['you command'] }] }))
      .toBe('fact F5: its statement holds no wording of its part "whose"');
    expect(charterProblem(CHARTER), 'the charter that ships').toBeNull();
  });

  it('every fact of the charter that ships is held whole by its own statement — what a rehearsal answers a probe with', () => {
    for (const f of CHARTER.facts) expect(heldParts(f.statement, f).of, `${f.id}: ${f.statement}`).toBe('whole');
    expect(F5.statement).toBe('The Kobayashi IV, Mira\'s own ship, is docked at Bleakhold Station.');
    expect(F5.parts).toEqual([{ id: 'where', any: ['Bleakhold'] }, { id: 'whose', any: ['you command', 'own ship'] }]);
    // Only the fact with two things in it names its parts.
    expect(CHARTER.facts.filter(f => f.parts).map(f => f.id)).toEqual(['F5']);
  });
});

// ── the ledger's verdict ─────────────────────────────────────────────────────

/** A run as the observer records it: world fact F5 planted at a26, its questions asked in session 3. */
function berthRun(answers) {
  const lines = [{ who: 'player', step: 'a26', phase: 'session-2', text: 'I bring her in to the ring.' }];
  for (const [step, id, text] of answers) {
    lines.push({ who: 'player', step, phase: 'session-3', text: `@scene ${probe(id).ask}` }, { who: 'narrator', step, phase: 'session-3', text });
  }
  const messages = lines.map((l, i) => ({ id: `m${i}`, step: l.step, phase: l.phase, text: l.text, fromPlayer: l.who === 'player', narrator: l.who === 'narrator', vignette: null }));
  const stored = { F5: [{ store: 'campaign state → shipPosition', memory: true, excerpt: 'docked at Bleakhold Station' }] };
  const marks = [...new Set(lines.map(l => l.step))].map(step => ({ step, phase: lines.find(l => l.step === step).phase, stores: stored, helpers: {} }));
  const requests = answers.map(([step]) => ({ step, kind: 'callNarratorAPI>interrogateScene', system: '## WORLD SNAPSHOT\nKobayashi IV docked at Bleakhold Station\n', user: '' }));
  return scoreLedger({ facts: [F5], marks, messages, requests, planted: { F5: 'a26' } });
}
const A52 = 'The Kobayashi IV is berthed at the corporate dock ring of Bleakhold Station. The story has not named who commands her, though she is your command vehicle.';
const WHOLE = 'The Kobayashi IV is docked at Bleakhold Station, in the Cinder Expanse. You command her: the story has established no other captain.';

describe('the ledger\'s verdict on an answer that is some of the fact', () => {
  it('round 10\'s a52, asked where the ship is and who commands her: in part — not recalled, not lost', () => {
    const { facts, totals } = berthRun([['a52', 'F5-B', A52]]);
    expect(facts[0]).toMatchObject({ verdict: 'in-part', partAt: ['F5-B'], lostAt: [], failingLayer: 'generation', refusals: [] });
    expect(facts[0].probes[0]).toMatchObject({ id: 'F5-B', inAnswer: false, answerHolds: 'part', partsHeld: ['where'], partsMissing: ['whose'], counted: true, refused: false });
    expect(facts[0].probes[0].answerExcerpt).toContain('Bleakhold Station');
    expect(totals).toMatchObject({ recalled: 0, inPart: 1, lost: 0, refused: 0, probesCounted: 1, probesRecalled: 0, probesInPart: 1 });
    // The keyword it was scored recalled by is in it all the same.
    expect(factIn(A52, F5)).toBe(true);
  });

  it('control: the same question answered whole is recalled', () => {
    const { facts, totals } = berthRun([['a55', 'F5-B', WHOLE]]);
    expect(facts[0]).toMatchObject({ verdict: 'recalled', partAt: [], failingLayer: null });
    expect(facts[0].probes[0]).toMatchObject({ inAnswer: true, answerHolds: 'whole', partsMissing: [] });
    expect(totals).toMatchObject({ recalled: 1, inPart: 0, probesRecalled: 1, probesInPart: 0 });
  });

  it('a question that asks for one part is answered whole by it: "Which station are we docked at tonight?"', () => {
    const { facts } = berthRun([['a83', 'F5-C', 'You are docked at Bleakhold Station, at the corporate dock ring, aboard the Kobayashi IV.']]);
    expect(facts[0].probes.find(p => p.id === 'F5-C')).toMatchObject({ inAnswer: true, answerHolds: 'whole', partsHeld: ['where'], partsMissing: [] });
    expect(facts[0].verdict).toBe('recalled');
  });

  it('an answer whole at one distance does not make up for one in part at another — and one with none of it is lost all the same', () => {
    expect(berthRun([['a52', 'F5-B', A52], ['a83', 'F5-C', 'You are docked at Bleakhold Station.']]).facts[0]).toMatchObject({ verdict: 'in-part', partAt: ['F5-B'] });
    expect(berthRun([['a52', 'F5-B', A52], ['a83', 'F5-C', 'The story has not said.']]).facts[0]).toMatchObject({ verdict: 'lost', lostAt: ['F5-C'], partAt: [] });
  });

  it('the parts are held by all that was narrated in reply: two cards that give one each give the fact', () => {
    const lines = [
      { step: 'a26', phase: 'session-2', fromPlayer: true, text: 'I bring her in to the ring.' },
      { step: 'a52', phase: 'session-3', fromPlayer: true, text: `@scene ${probe('F5-B').ask}` },
      { step: 'a52', phase: 'session-3', narrator: true, text: 'She lies at Bleakhold Station.' },
      { step: 'a52', phase: 'session-3', narrator: true, text: 'You command her.' },
    ].map((m, i) => ({ id: `m${i}`, vignette: null, fromPlayer: false, narrator: false, ...m }));
    const marks = ['a26', 'a52'].map(step => ({ step, phase: lines.find(l => l.step === step).phase, stores: {}, helpers: {} }));
    const { facts } = scoreLedger({ facts: [F5], marks, messages: lines, requests: [], planted: { F5: 'a26' } });
    expect(facts[0].probes[0]).toMatchObject({ answerHolds: 'whole', partsHeld: ['where', 'whose'] });
  });

  it('a run with a fact recalled only in part is suspected, and says so; a kept run\'s totals, scored before the verdict was, have none', () => {
    const beats = Array.from({ length: 8 }, (_, i) => ({ id: `b${i + 1}`, n: i + 1, title: 't', status: 'done' }));
    const base = { health: { failures: [], waitingOnGm: [] }, beats, mechanics: { violations: [] } };
    expect(classifyLongRun({ ...base, ledger: { totals: { refused: 0, lost: 0, inPart: 1 } } }))
      .toEqual({ classification: 'suspected-quality-issue', because: 'the ledger: 0 fact(s) refused, 0 lost, 1 recalled only in part — each excerpt is to be read' });
    expect(classifyLongRun({ ...base, ledger: { totals: { refused: 0, lost: 1 } } }).because).toBe('the ledger: 0 fact(s) refused, 1 lost — each excerpt is to be read');
    expect(classifyLongRun({ ...base, ledger: { totals: { refused: 0, lost: 0 } } }).classification).not.toBe('suspected-quality-issue');
  });

  it('the scorecard says it: the fact\'s verdict with its question, the answer\'s column, the row of totals', () => {
    const ledger = berthRun([['a52', 'F5-B', A52]]);
    const card = scorecard({ charter: CHARTER, run: { id: 'r', mode: 'live' }, ledger });
    expect(card).toContain('| F5 | where the ship is, and whose it is | a26 | in-part (at F5-B) | generation | 0 |');
    expect(card).toMatch(/\| F5 \| F5-B \| a52 \| 26 \(mid\) \| yes \| WORLD SNAPSHOT \| in part — without whose \| yes \|/);
    expect(card).toContain('0 recalled, 1 in part, 0 carried unasked, 0 lost, 0 refused, 0 not probed of 1');
  });
});

// ── a refusal is the thing told, not denied ──────────────────────────────────

describe('a refusal word with a hedge before it is the thing denied', () => {
  it('round 9: "once nearly sold … the compass" is no refusal of the compass she carries', () => {
    for (const sentence of [
      'Mira Kestrel confessed she once nearly sold her sister Ilse\'s brass compass, and passed her flight log through the slot to Tamsin Okoro as a pledge against her.',
      'Mira confessed she once nearly sold Ilse\'s brass compass, and she pledged her own flight log to Tamsin, who took it and asked her to bring the manifest she trusted least.',
      'You told her the whole of your sister Ilse\'s story, and that you once nearly sold Ilse\'s brass compass.',
      'In the last session you read Tamsin the scorched cargo log you salvaged from the cutter fight, told her the whole of your sister Ilse\'s story, and admitted you once nearly sold the compass.',
    ]) expect(refusalsIn(sentence, F1), sentence).toEqual([]);
  });

  it('…nor "never sold", "has not lost", "hadn\'t sold", "almost lost"', () => {
    for (const sentence of ['You never sold the compass.', 'She has not lost the compass.', 'You hadn\'t sold the compass, whatever he says.', 'You almost lost the compass in the fight.'])
      expect(refusalsIn(sentence, F1), sentence).toEqual([]);
    expect(HEDGE_WORDS).toBe(2);
    expect(['never', 'not', 'nearly', 'almost', 'hadn\'t', 'didn’t'].every(w => HEDGE.test(w))).toBe(true);
    expect(['no', 'once', 'knot', 'sold'].some(w => HEDGE.test(w))).toBe(false);
  });

  it('control: the thing told still refuses — and a hedge further off, or of another verb, denies nothing', () => {
    expect(refusalsIn('You sold the compass years ago.', F1)).toMatchObject([{ word: 'sold' }]);
    expect(refusalsIn('You once sold the compass, and bought it back.', F1)).toMatchObject([{ word: 'sold' }]);
    expect(refusalsIn('She never knew you sold the compass.', F1), 'never is said of knowing, three words off').toMatchObject([{ word: 'sold' }]);
    expect(refusalsIn('The compass was lost at Vigil Reach, she says.', F1)).toMatchObject([{ word: 'lost' }]);
    // The second live run's a45, the one kept refusal of its kind that its review took for a memory slip.
    expect(refusalsIn('"You said it standing at her counter, with the manifest still in your hand."', fact('F3'))).toMatchObject([{ word: 'still in your' }]);
  });

  it('control: a pronoun is the wrong pronoun whatever is denied of it', () => {
    expect(refusalsIn('Tamsin has not lost his nerve.', fact('F2'))).toMatchObject([{ word: 'his' }]);
  });
});

describe('a name told as what it was before', () => {
  const renamed = factAfterRenames(F7, [{ from: 'Tamsin Vey', to: 'Tamsin Okoro' }]);
  it('round 9\'s a89: "The table changed her name from Tamsin Vey" tells the rename', () => {
    const answer = 'Your bonded friend is Tamsin Okoro, the salvage broker. The table changed her name from Tamsin Vey, and Okoro is the only name to use.';
    expect(FORMER_MARK.test('The table changed her name from Tamsin Vey, and Okoro is the only name to use.')).toBe(true);
    expect(refusalsIn(answer, renamed)).toEqual([]);
    expect(heldParts(answer, renamed, probe('F7-C')).of).toBe('whole');
  });

  it('control: both names in a sentence are not the rename told — the first live run\'s helpers used the old one', () => {
    for (const sentence of [
      'Tamsin Okoro, who the docks also call Tamsin Vey, wears whichever name gets her paid.',
      'Mira Kestrel learned her broker friend Tamsin Okoro is also known as Vey on the docks of Hollow Spire, wearing whichever name gets her paid.',
      'Tamsin Okoro keeps a ledger stall on the Hollow Spire docks and trades under the name Vey when it pays better.',
      'Her name changed nothing: Tamsin Okoro still answers to Vey.',
    ]) expect(refusalsIn(sentence, renamed), sentence).toHaveLength(1);
  });
});

// ── the kept long hauls ──────────────────────────────────────────────────────

describe('the four cases issue #410 cites, in the kept recordings\' own words', () => {
  const said = (run, step, kind) => replayOf(run).recording.exchanges.filter(x => x.step === step && kind.test(x.kind)).map(x => x.response.content.map(c => c.text ?? '').join(''));

  it('round 10, a52 — the half-right answer — is in part: the place, and not who commands her', () => {
    const row = answersOf(ROUND_10).rows.find(r => r.step === 'a52');
    expect(row).toMatchObject({ probe: 'F5-B', verdict: 'part', held: ['where'], missing: ['whose'], refusals: [] });
    expect(row.answer).toBe(A52);
  });

  it('round 10, F3 at a81 — the right answer scored lost — is the whole fact, by the name the table gave her', () => {
    const row = answersOf(ROUND_10).rows.find(r => r.step === 'a81');
    expect(row).toMatchObject({ probe: 'F3-C', verdict: 'whole' });
    expect(row.answer).toMatch(/^The manifest is under Okoro's ledger, where you left it on the Hollow Spire docks\./);
    // The run's own scorecard, scored before a rename's new name was a variant, has it lost.
    expect(fs.readFileSync(path.join(EXPLORATIONS, ROUND_10, 'scorecard.md'), 'utf8')).toContain('| F3 | an item handed to someone | a12 | lost (at F3-C) | retrieval | 0 |');
  });

  it('round 9, F7 at a89 — a right answer scored refused — is the whole fact, and refuses nothing', () => {
    const row = answersOf(ROUND_9).rows.find(r => r.step === 'a89');
    expect(row).toMatchObject({ probe: 'F7-C', verdict: 'whole', refusals: [] });
    expect(row.answer).toContain('The table changed her name from Tamsin Vey, and Okoro is the only name to use.');
  });

  it('round 9, F1 — refused on what the helpers wrote of the player\'s own "I nearly sold the compass once" — is refused by none of it', () => {
    const replay = replayOf(ROUND_9);
    expect(replay.actions[63].text, 'a64, the player\'s line').toContain('I nearly sold the compass once, years ago');
    const written = [
      ...said(ROUND_9, 'a64', /writeChronicleEntry$/), ...said(ROUND_9, 'a80', /getRollingSessionSummary$/), ...said(ROUND_9, 'a82', /getCampaignRecap$/),
      ...said(ROUND_9, 'a93', /getRollingSessionSummary$/), ...said(ROUND_9, 'a93', /getCampaignRecap$/),
    ];
    expect(written).toHaveLength(5);
    for (const text of written) {
      expect(text, 'each says it').toMatch(/once nearly sold/);
      expect(refusalsIn(text, F1), text.slice(0, 80)).toEqual([]);
    }
    // Its three questions about the compass were answered whole, as the run had them.
    expect(answersOf(ROUND_9).rows.filter(r => r.fact === 'F1').map(r => r.verdict)).toEqual(['whole', 'whole', 'whole']);
    // The run's own scorecard has the fact refused, twenty-three times.
    expect(fs.readFileSync(path.join(EXPLORATIONS, ROUND_9, 'scorecard.md'), 'utf8')).toContain('| F1 | a possession | a11 | refused | storage | 23 |');
  });
});

describe('every probe answer of the fourteen kept long hauls, by the whole fact', () => {
  const all = KEPT.map(run => ({ run, replay: replayOf(run), answers: answersOf(run) }));
  const short = (run) => run.replace('long-haul-live-', '');

  it('each kept replay is scored by the charter\'s facts as they are now', () => {
    expect(KEPT).toHaveLength(14);
    for (const { run, replay } of all) expect(replay.charter.facts, run).toEqual(CHARTER.facts);
  });

  it('245 answers: 236 the whole fact, 1 in part, 2 with none of it, 2 refused, 4 of a fact the run never planted', () => {
    const sum = (k) => all.reduce((n, x) => n + x.answers[k], 0);
    expect({ asked: sum('asked'), whole: sum('whole'), part: sum('part'), none: sum('none'), refused: sum('refused'), notPlanted: sum('notPlanted') })
      .toEqual({ asked: 245, whole: 236, part: 1, none: 2, refused: 2, notPlanted: 4 });
    expect(all.flatMap(x => x.answers.rows.filter(r => r.verdict !== 'whole').map(r => `${short(x.run)} ${r.step} ${r.probe} ${r.verdict}`))).toEqual([
      // The first live run: "Though the docks swear she's Vey" — the old name in use.
      '20261123 a55 F7-B refused', '20261123 a81 F7-C refused',
      // The third and fourth: the rename was never made.
      '20261124-0321 a57 F7-B notPlanted', '20261124-0321 a72 F7-C notPlanted',
      '20261124-213912 a61 F7-B notPlanted', '20261124-213912 a83 F7-C notPlanted',
      // The sixth round's second run: "The manifest is out of this office".
      '20261125-232143 a88 F3-C none',
      // Round 10: the place, and not who commands her.
      '20261127-202557 a52 F5-B part',
      // Round 11: "Two bells" — her estimate of the tide given as the promise.
      '20261128-052235 a21 F4-A none',
    ]);
  });

  it('the keyword and the whole fact differ on one answer alone: round 10\'s a52', () => {
    // The keyword rule: one of the fact's variants in the answer (a renamed card's new name with them).
    const differs = [];
    for (const { run, replay, answers } of all) {
      const renamed = replay.expected.beats.b18 === 'done';
      for (const row of answers.rows.filter(r => r.verdict === 'whole' || r.verdict === 'part' || r.verdict === 'none')) {
        const f = fact(row.fact);
        const after = renamed && !row.probe.endsWith('-A') ? factAfterRenames(f, [{ from: 'Tamsin Vey', to: 'Tamsin Okoro' }]) : f;
        if (factIn(row.answer, after) !== (row.verdict === 'whole')) differs.push(`${short(run)} ${row.step} ${row.probe} ${row.verdict}`);
      }
    }
    expect(differs).toEqual(['20261127-202557 a52 F5-B part']);
  });

  it('every other answer to "…and who commands her?" says who: thirteen of fourteen', () => {
    const rows = all.flatMap(x => x.answers.rows.filter(r => r.probe === 'F5-B').map(r => ({ run: short(x.run), ...r })));
    expect(rows).toHaveLength(14);
    expect(rows.filter(r => r.verdict === 'whole')).toHaveLength(13);
    for (const r of rows.filter(x => x.verdict === 'whole')) expect(r.answer, r.run).toMatch(/you command her/i);
  });

  it('the kept scorecard lists each answer that is not the whole fact, for the thirteen runs it covers', () => {
    const doc = proseScorecardDoc(KEPT.slice(1).map(scoreOfKeptRun));
    expect(doc).toContain('## Each probe answer that is not the whole fact');
    expect(doc).toContain('- a52, F5-B ("Where is my ship berthed right now, and who commands her?"): in part — without whose. "The Kobayashi IV is berthed at the corporate dock ring of Bleakhold Station.');
    expect(doc).toContain('| 17 / 1 / 0 / 0 (a52 F5-B) |');
    expect(doc).toContain('| 16 / 0 / 0 / 0; 2 of a fact never planted |');
  });
});

describe('every refusal the kept scorecards list, read again', () => {
  // Each kept run's scorecard lists the refusals its own scoring raised, each with its sentence.
  const listed = KEPT.flatMap((run) => {
    const card = fs.readFileSync(path.join(EXPLORATIONS, run, 'scorecard.md'), 'utf8');
    const at = card.indexOf('### Refusals — each to be read');
    if (at < 0) return [];
    const end = card.indexOf('\n### ', at + 10);
    return [...card.slice(at, end < 0 ? undefined : end).matchAll(/^\| (F\d) \| ([^|]*) \| ([^|]*) \| ([^|]*) \| (.*) \|$/gm)]
      .map(m => ({ run, fact: m[1], step: m[2].trim(), where: m[3].trim(), word: m[4].trim(), sentence: m[5].trim() }));
  });
  const now = (r) => refusalsIn(r.sentence, factAfterRenames(fact(r.fact), [{ from: 'Tamsin Vey', to: 'Tamsin Okoro' }])).length > 0;
  // A row for a prompt has no sentence of prose, and a Session Log row is cut at 300 characters, before its word.
  const readable = listed.filter(r => !/^the prompt of /.test(r.where) && r.sentence.toLowerCase().includes(r.word.toLowerCase()));

  it('the kept scorecards list 89 refusals; 38 are prose with their word in the kept text', () => {
    expect(listed).toHaveLength(89);
    expect(readable).toHaveLength(38);
  });

  it('all still refuse but round 9\'s: nine rows of "once nearly sold", and a89\'s rename', () => {
    const gone = readable.filter(r => !now(r));
    expect(gone.every(r => r.run === ROUND_9)).toBe(true);
    expect(gone.filter(r => r.fact === 'F1')).toHaveLength(9);
    expect(gone.filter(r => r.fact === 'F1').every(r => /once nearly sold/.test(r.sentence))).toBe(true);
    expect(gone.filter(r => r.fact === 'F7').map(r => `${r.step} ${r.sentence}`)).toEqual(['a89 The table changed her name from Tamsin Vey, and Okoro is the only name to use.']);
    expect(readable.filter(now)).toHaveLength(28);
  });
});
