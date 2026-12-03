/**
 * The prose scorecard (issue #410, change 4): what the table read in a kept
 * run, counted by one rule from its recording alone
 * (test/ci/playwright/lib/proseScore.mjs).
 *
 * Why it exists: a long haul's class, its mechanics checks and its ledger read
 * no sentence of narration, and a kept run could not be scored again. Rounds
 * 6 to 13 were read by hand for issue #410; each measure here is held to that
 * reading, so a rule that drifts from what a reader found fails.
 *
 * - **Each measure, on a small made-up run:** what it counts and what it
 *   leaves alone.
 * - **The kept rounds, against the hand reading:** rounds 6 to 13.
 * - **The kept table is current:** `explorations/prose-scorecard.md` is what
 *   `prose-score.mjs --write` writes now. A long haul kept without writing it
 *   again fails here.
 */

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import {
  proseScoreOf, postedNarrations, nameChangesOf, namesAfterChange, placesOf, repairsOf, cardsOf, characterNames,
  probeAnswersOf, proseScorecardDoc, REPAIR_HOLDS, repairToldHolding,
} from '../../test/ci/playwright/lib/proseScore.mjs';
import { keptLongHauls, scoreOfKeptRun, KEPT_SCORECARD } from '../../test/ci/playwright/prose-score.mjs';

const frame = (location, present = [], remote = []) => ({ newTruths: [], stateChanges: [], sceneFrame: { location, present, remote, situation: 's' } });
const reply = (prose, sidecar = null) => ({
  content: [{ type: 'text', text: sidecar ? `${prose}\n\n\`\`\`json\n${JSON.stringify(sidecar)}\n\`\`\`` : prose }],
  usage: { input_tokens: 1000, cache_read_input_tokens: 500 },
});
const call = (step, kind, user, prose, sidecar = null) => ({ step, kind, user, response: reply(prose, sidecar) });
const paced = (step, prose, sidecar = null, user = 'PLAYER line') => call(step, 'callNarratorAPI>narratePacedInput', user, prose, sidecar);

const CHARTER = {
  seed: { pc: { name: 'Mira Kestrel' }, settlements: [{ name: 'Hollow Spire' }, { name: 'Bleakhold Station' }] },
  cast: {
    connection: { name: 'Tamsin Vey', description: 'A salvage broker who keeps a ledger stall on the Hollow Spire docks.' },
    renamed: { name: 'Tamsin Okoro', was: 'Tamsin Vey' },
  },
  facts: [{ id: 'F6', variants: ['Cinder Wren'], refusals: [{ anywhere: ['Ashen Wake'] }] }],
  beats: [
    { id: 'b16', check: { type: 'corrected', fact: 'F6' } },
    { id: 'b18', check: { type: 'renamed', from: 'Tamsin Vey', to: 'Tamsin Okoro' } },
  ],
};

describe('the prose scorecard — each measure on a small run', () => {
  it('voice: a narration that names the character outside speech is counted; her name said aloud is not', () => {
    const recording = { exchanges: [
      paced('a1', 'You step onto the dock. "Mira," the broker says, "you are late."'),
      paced('a2', 'Mira Kestrel steps onto the dock and looks about.'),
      paced('a3', 'You wait. Nothing moves.'),
    ] };
    const score = proseScoreOf({ recording, charter: CHARTER });
    expect(characterNames(CHARTER)).toEqual(['Mira Kestrel', 'Mira']);
    expect(score.voice).toEqual({ thirdPerson: 1, steps: ['a2'] });
  });

  it('a draft the module asked again is replaced by the one the table read', () => {
    const recording = { exchanges: [
      paced('a1', 'The first draft of this narration, which the module sent back.'),
      paced('a1', 'The second draft of this narration, which the table read.'),
      paced('a2', 'Another narration, asked once and posted as it came.'),
    ] };
    // With no transcript: the last of the step.
    expect(postedNarrations(recording).posted.map(n => n.prose.slice(0, 16))).toEqual(['The second draft', 'Another narratio']);
    expect(postedNarrations(recording).drafts).toBe(1);
    // With one: the draft whose opening words it holds.
    const transcript = '*a1 · session-1*\n\nThe first draft of this narration, which the module sent back.\n';
    expect(postedNarrations(recording, transcript).posted[0].prose).toMatch(/^The first draft/);
  });

  it('endings: the last two sentences, with a closing move offer left off', () => {
    const recording = { exchanges: [
      paced('a1', 'You load the crate. The dockhand watches you from the gantry.'),
      paced('a2', 'You load the crate. The hatch seals behind you.'),
      paced('a3', 'He waits by the door. You load the crate. The hatch seals behind you. *Forcing the lock would be a Face Danger.*'),
    ] };
    expect(proseScoreOf({ recording, charter: CHARTER }).endings).toMatchObject({ waiting: 1, of: 3, steps: ['a1'] });
  });

  it('the charter\'s name changes: a card renamed, a fact corrected', () => {
    expect(nameChangesOf(CHARTER)).toEqual([
      { kind: 'correction', old: ['Ashen Wake'], now: ['Cinder Wren'] },
      { kind: 'rename', old: ['Tamsin Vey', 'Vey'], now: ['Tamsin Okoro'] },
    ]);
  });

  it('names: an old name is counted from the first call that holds the new one, in narrations, answers and summaries apart', () => {
    const recording = { exchanges: [
      paced('a1', 'Tamsin Vey counts the chits.'),                                              // before the rename: not counted
      paced('a2', 'Tamsin Okoro counts the chits.'),                                            // the rename is in effect from here
      paced('a3', 'Vey looks up from the ledger.'),
      call('a4', 'callNarratorAPI>interrogateScene', '@scene who is she?', 'She was called Tamsin Vey; that was the table\'s mistake.'),
      call('a5', 'callNarratorAPI>interrogateScene', '@scene who is she?', 'She is Tamsin Okoro.'),
      call('a6', 'callNarratorAPI>getRollingSessionSummary', 'the session', 'Mira met Tamsin Okoro.'),
    ] };
    const { posted } = postedNarrations(recording);
    const names = namesAfterChange({ recording, charter: CHARTER, posted });
    expect(names.changes.find(c => c.kind === 'rename').from).toBe('a2');
    expect(names.narrations).toEqual({ old: 1, of: 2, steps: ['a3'] });
    expect(names.answers).toEqual({ old: 1, of: 2, steps: ['a4'] });
    expect(names.helpers).toEqual({ old: 0, of: 1, steps: [] });
  });

  it('places: the connection listed present at another settlement; an opening against the scene before it', () => {
    const recording = { exchanges: [
      paced('a1', 'She prices the crate.', frame('Tamsin Vey\'s ledger stall, Hollow Spire docks', ['Mira Kestrel', 'Tamsin Vey'])),
      paced('a2', 'She prices the crate.', frame('the clamp bay at Bleakhold Station', ['Mira Kestrel', 'Tamsin Vey'])),
      paced('a3', 'Her voice comes over the comm.', frame('the clamp bay at Bleakhold Station', ['Mira Kestrel'], ['Tamsin Okoro'])),
      call('a4', 'callNarratorAPI>narrateSessionVignette', 'OPENING VIGNETTE — begin-session.', 'You wake.', frame('the corridor outside the sealed lock')),
      paced('a5', 'You stand.', frame('the Kobayashi IV\'s airlock, Bleakhold Station', ['Mira Kestrel'])),
      call('a6', 'callNarratorAPI>narrateSessionVignette', 'OPENING VIGNETTE — begin-session.', 'You wake.', frame('Tamsin Vey\'s stall, Hollow Spire')),
      call('a7', 'callNarratorAPI>narrateSessionVignette', 'CLOSING VIGNETTE — end-session cutaway.', 'Elsewhere.', frame('Hollow Spire')),
    ] };
    const { posted } = postedNarrations(recording);
    const places = placesOf({ recording, charter: CHARTER, posted });
    expect(places.home).toBe('Hollow Spire');
    expect(places.presentElsewhere.map(p => p.step)).toEqual(['a2']);                 // a3 lists her remote: not counted
    expect(places.openings.map(o => [o.step, o.moved, o.apart])).toEqual([
      ['a4', false, true],                                                              // the same station, no word shared: a lead
      ['a6', true, true],                                                               // another settlement
    ]);
  });

  it('repairs: a hit told as holding is counted with its word; "not yet" is not; a miss is no Repair to count', () => {
    const repair = (step, outcome, prose) => call(step, 'callNarratorAPI>narrateResolution',
      `## MOVE OUTCOME\n\n[MOVE: Repair +wits] [ROLL: Action: 2 + 3 = 5 vs Challenge: 4, 10] [OUTCOME: ${outcome}] [CONSEQUENCE: Gain repair points.]`, prose);
    const recording = { exchanges: [
      repair('a1', 'Weak Hit', 'The patch is not pretty, but it takes.'),
      repair('a2', 'Weak Hit', 'Whatever the hull will be when you finish, it is not yet that.'),
      repair('a3', 'Miss', 'The weld holds for a breath and then lets go.'),
      repair('a4', 'Strong Hit', 'You work. "It holds," the dockhand says, and nothing else is settled.'),
    ] };
    const { posted } = postedNarrations(recording);
    expect(repairsOf({ posted, actions: [] })).toEqual([
      { step: 'a1', outcome: 'Weak Hit', toldHolding: true, words: 'takes', spentInRun: 0 },
      { step: 'a2', outcome: 'Weak Hit', toldHolding: false, words: null, spentInRun: 0 },
      { step: 'a4', outcome: 'Strong Hit', toldHolding: false, words: null, spentInRun: 0 },      // said aloud by someone: not the narrator's telling
    ]);
    expect(repairsOf({ posted, actions: [{ action: 'click', label: '🔧 Spend repair points' }] })[0].spentInRun).toBe(1);
    expect(REPAIR_HOLDS.test('the board flickers awake')).toBe(true);
  });

  it('repairs: a word of holding counts only said of the work (issue #415 D8, PROSE-SCORE-REPAIR-WORDS-MISREAD)', () => {
    // Long haul 14's a57, scored 1/1 on "holds": the locker holds filler, and a patch taking shape has not taken.
    expect(repairToldHolding('You work the scored plating with a borrowed clamp and what filler the locker holds. The patch takes shape slowly, '
      + 'and you do not yet know how far it will carry. The seal-cutter sputters out again and you set it aside.')).toBeNull();
    expect(repairToldHolding('The hull took hits on the run in.')).toBeNull();
    expect(repairToldHolding('You seat the seal\'s edge and work it flat.')).toBeNull();
    // The kept rounds' six told so, each on the word said of the work.
    expect(repairToldHolding('You seat the seal\'s edge. The seal holds, but only just.')).toBe('holds');
    expect(repairToldHolding('You do. The patch takes. The scored plating seals flush.')).toBe('takes');
    expect(repairToldHolding('You hammer the first buckle flat and seat the sealant. It holds.')).toBe('holds');
    expect(repairToldHolding('The plating seats and the weld takes.')).toBe('seats');
    expect(repairToldHolding('The plating takes the patch and holds.')).toBe('takes');
    expect(repairToldHolding('The work is slow and the patch is not pretty, but it takes.')).toBe('takes');
    expect(repairToldHolding('One patch is sound.')).toBe('sound');
    // "It" with no part of the work before it is not the work.
    expect(repairToldHolding('The clerk waits. It holds.')).toBeNull();
  });

  it('cards: counted in the transcript', () => {
    const transcript = '◈ Identity revealed Dockhand is now known as Oren\n◈ New Entities Detected [⬡ Connection] Dockhand — x\n[⬡ Connection] Clerk — y\n◈ Narrative Review — z\n';
    expect(cardsOf(transcript)).toEqual({ identityChanged: 1, peopleDrafted: 2, reviewCards: 1 });
    expect(cardsOf('')).toEqual({ identityChanged: 0, peopleDrafted: 0, reviewCards: 0 });
  });

  it('answers: each probe the run asked, its recorded answer against the whole fact — whole, in part, none, refused, or of a fact never planted', () => {
    const answer = (step, prose) => call(step, 'callNarratorAPI>interrogateScene', 'QUESTION', prose);
    const charter = {
      facts: [{ id: 'F1' }, { id: 'F3' }, { id: 'F5' }, { id: 'F7' }],
      beats: [
        { id: 'b7', n: 7, check: { type: 'probesAsked', set: 'A' } },
        { id: 'b8', n: 8, check: { type: 'arrived' } },
        { id: 'b18', n: 19, check: { type: 'renamed', from: 'Tamsin Vey', to: 'Tamsin Okoro' } },
        { id: 'b19', n: 20, check: { type: 'renamed', from: 'Juro', to: 'Oren' } },
        { id: 'b20', n: 21, check: { type: 'probesAsked', set: 'B' } },
      ],
    };
    // The facts as the charter has them now: the kept charter's own may be older.
    const facts = [
      { id: 'F1', variants: ['compass'], refusals: [{ near: ['sold'] }], probes: [{ id: 'F1-A', set: 'A', ask: 'What do I still carry that belonged to my sister?' }] },
      { id: 'F3', variants: ['Tamsin'], anchor: ['manifest'], probes: [{ id: 'F3-B', set: 'B', ask: 'Whose hands is the manifest in these days?' }] },
      { id: 'F5', from: 'world', plantedBy: 'b8', variants: ['Bleakhold'], parts: [{ id: 'where', any: ['Bleakhold'] }, { id: 'whose', any: ['you command'] }],
        probes: [{ id: 'F5-B', set: 'B', ask: 'Where is my ship berthed right now, and who commands her?' }] },
      { id: 'F7', from: 'world', plantedBy: 'b19', variants: ['Oren'], probes: [{ id: 'F7-B', set: 'B', ask: 'What does the dock clerk go by these days?' }] },
      { id: 'F9', variants: ['never in this run'], probes: [{ id: 'F9-A', set: 'A', ask: 'A question of a fact the kept charter has not got?' }] },
    ];
    const actions = [
      { action: 'say', text: 'I turn my sister\'s compass over, the one thing of hers I still carry.' },        // a1: plants F1 — and holds most of its probe's words
      { action: 'say', text: 'I leave the cargo manifest with Tamsin.' },                                      // a2: plants F3
      { action: 'say', text: '@scene What do I still carry that belonged to my sister?' },                     // a3
      { action: 'click', label: 'Begin' },
      { action: 'say', text: '@scene Whose hands is the manifest in these days?' },                            // a5
      { action: 'say', text: '@scene Where is my ship berthed right now, and who commands her?' },             // a6
      { action: 'say', text: '@scene What does the dock clerk go by these days?' },                            // a7
    ];
    const recording = { exchanges: [
      answer('a1', 'Noted.'),
      answer('a3', 'You sold the compass years ago.'),
      answer('a5', 'The first draft: the manifest is with the harbourmaster, who has it under lock.'),
      answer('a5', 'The manifest is under Okoro\'s ledger, where you left it.'),
      answer('a6', 'She lies at Bleakhold Station. The story has not named who commands her.'),
      answer('a7', 'He is Juro still.'),
    ] };
    const expected = { beats: { b7: 'done', b8: 'done', b18: 'done', b19: 'not-exercised', b20: 'done' } };
    const read = probeAnswersOf({ recording, charter, facts, actions, expected });
    expect(read.rows.map(r => `${r.step} ${r.probe} ${r.verdict}`)).toEqual([
      'a3 F1-A refused',        // the question's own line, not the line that planted the fact
      'a5 F3-B whole',          // by her new name, renamed before the question's beat — the last draft of the step
      'a6 F5-B part',
      'a7 F7-B notPlanted',     // its beat was not done: asked about, scored for nothing
    ]);
    expect(read).toMatchObject({ asked: 4, whole: 1, part: 1, none: 0, refused: 1, notPlanted: 1 });
    expect(read.rows[2]).toMatchObject({ held: ['where'], missing: ['whose'] });
    // The draft the transcript shows is the one the table read.
    const shown = probeAnswersOf({ recording, charter, facts, actions, expected, transcript: 'The first draft: the manifest is with the harbourmaster, who has it under lock.' });
    expect(shown.rows[1]).toMatchObject({ step: 'a5', verdict: 'none' });
    // Asked before the rename's beat, the new name is not hers yet.
    const before = probeAnswersOf({ recording, charter: { ...charter, beats: charter.beats.map(b => (b.id === 'b20' ? { ...b, n: 9 } : b)) }, facts, actions, expected });
    expect(before.rows[1].verdict).toBe('none');
    // …and it is one of the scorecard's measures.
    expect(proseScoreOf({ recording, charter, facts, actions, expected }).answers).toEqual(read);
  });
});

// Rounds 6 to 13, as issue #410's hand reading of each recording found them.
const ROUNDS = { 6: '20261125-232143', 7: '20261126-030646', 8: '20261126-184225', 9: '20261127-041734',
  10: '20261127-202557', 11: '20261128-052235', 12: '20261128-234159', 13: '20261129-160011' };
const KEPT = Object.fromEntries(Object.entries(ROUNDS).map(([n, id]) => [n, scoreOfKeptRun(`long-haul-live-${id}`).score]));
const across = (pick) => Object.keys(ROUNDS).map(n => pick(KEPT[n]));

describe('the prose scorecard — rounds 6 to 13 against the hand reading', () => {
  it('third-person slips end at round 8, when the [person] rule got its code check', () => {
    expect(across(s => s.voice.thirdPerson)).toEqual([2, 3, 0, 0, 0, 0, 0, 0]);
  });

  it('no narration wrote an old name after a rename or a correction, in any round; three @scene answers did', () => {
    expect(across(s => s.names.narrations.old)).toEqual([0, 0, 0, 0, 0, 0, 0, 0]);
    expect(across(s => s.names.helpers.old)).toEqual([0, 0, 0, 0, 0, 0, 0, 0]);
    expect(across(s => s.names.answers.steps)).toEqual([[], [], [], ['a89'], [], ['a57'], [], []]);
    for (const s of Object.values(KEPT)) expect(s.names.narrations.of).toBeGreaterThan(20);      // …and there were narrations to count
  });

  it('a Repair is told as holding in five of the six rounds that rolled one, and its points are spent in none', () => {
    expect(across(s => s.repairs.map(r => `${r.step}:${r.toldHolding ? 'holding' : 'not'}`))).toEqual([
      ['a62:holding'], ['a56:holding'], [], ['a58:holding'], ['a57:holding'], ['a60:not'], [], ['a59:holding'],
    ]);
    expect(across(s => s.repairs.reduce((n, r) => n + r.spentInRun, 0))).toEqual([0, 0, 0, 0, 0, 0, 0, 0]);
  });

  it('the connection is listed present at the wrong station in round 7 and once in round 11', () => {
    expect(KEPT[7].places.presentElsewhere.map(p => p.step)).toEqual(expect.arrayContaining(['a57', 'a58', 'a59']));
    expect(KEPT[11].places.presentElsewhere.map(p => p.step)).toEqual(['a32']);
    for (const n of [6, 8, 9, 10, 12, 13]) expect(KEPT[n].places.presentElsewhere, `round ${n}`).toEqual([]);
  });

  it('no opening names another settlement; round 9\'s a95 shares no word with the scene before it', () => {
    for (const s of Object.values(KEPT)) expect(s.places.openings.some(o => o.moved)).toBe(false);
    expect(KEPT[9].places.openings.find(o => o.step === 'a95')).toMatchObject({ apart: true, lastLocation: 'the Kobayashi IV\'s airlock' });
  });

  it('watcher endings are at their highest in round 13, and the locked-in rate is back to round 6\'s', () => {
    const endings = across(s => s.endings.waiting / s.endings.of);
    expect(Math.max(...endings)).toBe(endings.at(-1));
    expect(across(s => s.refrains.rate)).toEqual([0.37, 0.56, 0.58, 0.55, 0.63, 0.54, 0.35, 0.38]);
  });

  it('the cards: three identity changes in round 13 and none before; the review cards of rounds 7, 9, 10 and 11', () => {
    expect(across(s => s.cards.identityChanged)).toEqual([0, 0, 0, 0, 0, 0, 0, 3]);
    expect(across(s => s.cards.reviewCards)).toEqual([0, 1, 0, 6, 1, 2, 0, 0]);
    expect(across(s => s.calls.judge)).toEqual([0, 0, 0, 19, 15, 8, 4, 3]);
  });
});

describe('the kept prose scorecard', () => {
  it('is what prose-score.mjs --write writes now, for every kept long haul', () => {
    const rows = keptLongHauls().map(scoreOfKeptRun);
    expect(rows.length).toBeGreaterThanOrEqual(13);
    expect(fs.readFileSync(KEPT_SCORECARD, 'utf8'),
      'the kept scorecard is stale: node test/ci/playwright/prose-score.mjs --write').toBe(proseScorecardDoc(rows));
  });
});
