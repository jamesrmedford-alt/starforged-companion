/**
 * STARFORGED COMPANION
 * tests/unit/situationsDepth3.test.js
 *
 * Depth 3 of the situations (issue #405, slice 3): a situation read on a
 * scenario's run through Foundry (lib/situationsLive.mjs). Its beats are
 * found in the run's recording by their `live` selectors; its checks read
 * the views depth 1 reads — each beat's request (system sections and user
 * message, as the recording keeps them), the record after a beat (the
 * observer's mark for that step), the recap's source — and the live prose
 * and fact block. A situation not reached says which beat, and is never a
 * pass. The suite carries each scenario's situations into its summary.
 *
 * Round 11's recording stands in for a scenario's: its a39 is a live Take
 * Decisive Action, as scenario-fight's f5 is.
 */

import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { findBeats, liveViews, liveResult, recordOfTable, situationsOfRun } from '../../test/ci/playwright/lib/situationsLive.mjs';
import { loadSituations, situation, AFTER_ALL } from '../../test/ci/playwright/lib/situations.mjs';
import { scenarioResult, suiteSummary, summaryMarkdown } from '../../test/ci/playwright/lib/suite.mjs';
import { reportRows } from '../../test/ci/playwright/lib/situationsReport.mjs';

const R11 = JSON.parse(readFileSync(fileURLToPath(new URL('../../test/ci/playwright/explorations/long-haul-live-20261128-052235/replay.json', import.meta.url)), 'utf8')).recording;
const LIST = loadSituations();
const CHARTERS = (name) => JSON.parse(readFileSync(fileURLToPath(new URL(`../../test/ci/playwright/charters/${name}.json`, import.meta.url)), 'utf8'));

/** A situation of a fight's end, its beats found as scenario-fight's would be. */
const FIGHT = {
  id: 'S0', title: 'A fight ended', from: ['test'], start: 't',
  beats: [
    { id: 'tda', what: 'Take Decisive Action', live: { kind: 'narrateResolution', move: 'Take Decisive Action' } },
    { id: 'next', what: 'The narration after it', live: { after: 'tda', kind: 'narratePacedInput|narrateResolution' } },
    { id: 'gone', what: 'A beat the run never has', live: { kind: 'narrateClockAdvancement', move: 'Nothing' } },
  ],
  values: { won: 'You prevail: the fight is won.' },
  contract: [
    { id: 'S0.request.move', view: 'request', beat: 'tda', holds: '[MOVE: Take Decisive Action]', why: 'w' },
    { id: 'S0.record.won', view: 'record', beat: 'tda', holds: '/^truth \\[dice\\] .*{{won}}$/m', why: 'w' },
    { id: 'S0.prose.fire', view: 'prose', beat: 'tda', holds: 'point guns', why: 'w' },
    { id: 'S0.facts.wake', view: 'facts', beat: 'tda', holds: '"Ashen Wake"', why: 'w', known: 'SOME-OPEN-FAULT' },
  ],
  depths: { 1: 'owed', 2: 'owed', 3: 'scenario-fight' },
};
const table = (truths) => ({ pcs: [{ name: 'Mira Kestrel', health: 5, spirit: 5, supply: 5, momentum: 3 }], scene: { truths, frame: { present: ['Mira Kestrel'], location: 'the berth' } }, plans: [] });

describe('depth 3: a situation found and read on a recorded run (issue #405)', () => {
  it('finds each beat by its selector — a move, a kind after another beat, the nth — and says which it did not', () => {
    const found = findBeats(FIGHT, R11);
    expect(R11.exchanges[found.tda]).toMatchObject({ step: 'a39', kind: 'callNarratorAPI>narrateResolution' });
    expect(R11.exchanges[found.next].step > 'a39' || R11.exchanges[found.next].step.length > 3).toBe(true);
    expect(found.gone).toBeNull();
  });

  it('the nth match counts a narration once: one the module asked for again in its step is the same beat, not the next', () => {
    // The suite of 2026-12-01: the first milestone's plan named "the foreman", the code asked again (a6, twice),
    // and S1's "again" beat — the second Reach a Milestone — read the re-ask until matches were counted by narration.
    const call = (step, user) => ({ step, kind: 'callNarratorAPI>narrateResolution', user: `[MOVE: Reach a Milestone] ${user}` });
    const recording = { exchanges: [call('a6', 'first'), call('a6', 'first, asked again'), { step: 'a7', kind: 'callHaiku>readLine', user: '' }, call('a8', 'second')] };
    const sit = { beats: [
      { id: 'milestone', live: { kind: 'narrateResolution', move: 'Reach a Milestone' } },
      { id: 'again', live: { kind: 'narrateResolution', move: 'Reach a Milestone', nth: 2 } },
      { id: 'third', live: { kind: 'narrateResolution', move: 'Reach a Milestone', nth: 3 } },
    ] };
    expect(findBeats(sit, recording)).toEqual({ milestone: 0, again: 3, third: null });
  });

  it('reads the request from the recorded sections, the prose and the fact block from the reply, the record from the step\'s mark', () => {
    const marks = [{ step: 'a39', table: table([{ subject: 'Ashen Wake', fact: 'You prevail: the fight is won.', basis: 'dice' }]) }];
    const { views, reached, notReached } = liveViews(FIGHT, { recording: R11, marks });
    expect(reached.tda).toBe('a39');
    expect(notReached).toEqual(['gone']);
    expect(views.request.tda).toContain('## NARRATOR ROLE AND VOICE');
    expect(views.request.tda).toContain('[MOVE: Take Decisive Action]');
    expect(views.prose.tda).toMatch(/point guns/);
    expect(views.prose.tda).not.toContain('```');
    expect(views.facts.tda).toContain('"Ashen Wake"');
    expect(views.record.tda).toBe(recordOfTable(marks[0].table));
    expect(views.record[AFTER_ALL]).toBe(recordOfTable(marks[0].table));
  });

  it('a situation not reached is reported so, its checks unread — never a pass', () => {
    expect(liveResult(FIGHT, { recording: R11, marks: [] })).toMatchObject({ reached: false, notReached: ['gone'], checks: [], held: 0, broke: 0 });
  });

  it('reached: each check held or broke, a known one counted neither, a view the run did not keep breaking its check', () => {
    const reached = { ...FIGHT, beats: FIGHT.beats.filter(b => b.id !== 'gone') };
    const r = liveResult(reached, { recording: R11, marks: [] });
    expect(r.reached).toBe(true);
    expect(r.checks.map(c => [c.id, c.ok])).toEqual([['S0.request.move', true], ['S0.record.won', false], ['S0.prose.fire', true], ['S0.facts.wake', true]]);
    expect(r.checks.find(c => c.id === 'S0.record.won').detail).toBe('no record for beat "tda"');
    expect([r.held, r.broke]).toEqual([2, 1]);
  });

  it('not staged: a premise of the whole situation failing leaves every check unread; one that guards its checks, only those', () => {
    const reached = { ...FIGHT, beats: FIGHT.beats.filter(b => b.id !== 'gone') };
    const fired = { id: 'S0.premise.fired', view: 'request', beat: 'tda', holds: 'a line that was never typed', why: 'w' };
    // The whole situation: its start was not staged, so nothing of it is read — never a pass.
    const whole = liveResult({ ...reached, premise: [fired] }, { recording: R11, marks: [] });
    expect(whole).toMatchObject({ reached: true, staged: false, checks: [], unstaged: [], held: 0, broke: 0 });
    expect(whole.notStaged.map(p => [p.id, p.guards])).toEqual([['S0.premise.fired', null]]);
    // Guarding one check: that one unread, the rest read as ever.
    const part = liveResult({ ...reached, premise: [{ ...fired, guards: ['S0.prose.fire'] }] }, { recording: R11, marks: [] });
    expect(part.staged).toBe(true);
    expect(part.unstaged).toEqual(['S0.prose.fire']);
    expect(part.checks.map(c => c.id)).toEqual(['S0.request.move', 'S0.record.won', 'S0.facts.wake']);
    expect([part.held, part.broke]).toEqual([1, 1]);
    // Every check guarded by a failing premise: not staged whole.
    const all = liveResult({ ...reached, premise: [{ ...fired, guards: reached.contract.map(c => c.id) }] }, { recording: R11, marks: [] });
    expect(all.staged).toBe(false);
    // A premise that holds unstages nothing.
    const held = liveResult({ ...reached, premise: [{ ...fired, holds: '[MOVE: Take Decisive Action]', guards: ['S0.prose.fire'] }] }, { recording: R11, marks: [] });
    expect([held.staged, held.unstaged, held.notStaged]).toEqual([true, [], []]);
  });

  it('the suite\'s summary and the round\'s report say which checks were not staged, and why', () => {
    const run = { classification: 'clean', goal: { beats: { beats: 1 } }, budget: { calls: 3, usd: 0.1 } };
    const s14 = { id: 'S14', reached: true, staged: true, held: 4, broke: 0, checks: [], unstaged: ['S14.request.binds'],
      notStaged: [{ id: 'S14.premise.truth', detail: 'request@next (WHAT BINDS) does not hold / — Tamsin/', guards: ['S14.request.binds'] }] };
    const md = summaryMarkdown(suiteSummary({ suite: { name: 'scenarios' }, mode: 'live', startedAt: 't0',
      results: [scenarioResult({ name: 'scenario-elsewhere', run, beats: [], situations: [s14] })] }));
    expect(md).toContain('| S14 | yes | 4 | 0 | not staged: S14.request.binds — S14.premise.truth: request@next (WHAT BINDS) does not hold / — Tamsin/ |');
    // The round's report: held, with the checks its failed premise left unread.
    const sit = LIST.situations.find(s => s.id === 'S14');
    const rows = reportRows({ situations: [sit] }, { depth1: {}, depth2: null, depth3: { results: [{ name: 'scenario-elsewhere', situations: [s14] }] } });
    expect(rows[0].depth3.text).toBe('held in scenario-elsewhere · not staged: S14.request.binds (S14.premise.truth)');
  });

  it('a scenario\'s situations read by the list as it is given: one it lacks, and a run with no recording, are said so — never a pass', () => {
    const list = { situations: [FIGHT] };
    const [found, missing] = situationsOfRun(['S0', 'S99'], { recording: R11, marks: [] }, list);
    expect(found).toEqual(liveResult(FIGHT, { recording: R11, marks: [] }));
    expect(missing).toMatchObject({ id: 'S99', reached: false, why: 'the list has no such situation' });
    expect(situationsOfRun(['S0'], { recording: null }, list)[0]).toMatchObject({ reached: false, why: 'the run kept no recording' });
    // A check changed since the run is scored on the same evidence: the same run, a check loosened, holds.
    const loosened = { ...FIGHT, beats: FIGHT.beats.filter(b => b.id !== 'gone'),
      contract: FIGHT.contract.map(c => (c.id === 'S0.record.won' ? { ...c, beat: undefined, holds: '/^sheet /m' } : c)) };
    const marks = [{ step: 'a39', table: table([]) }];
    expect(situationsOfRun(['S0'], { recording: R11, marks }, { situations: [loosened] })[0].checks.find(c => c.id === 'S0.record.won').ok).toBe(true);
  });

  it('every situation the scenarios name is in the list, and every situation assigned depth 3 names a scenario that names it', () => {
    const suite = JSON.parse(readFileSync(fileURLToPath(new URL('../../test/ci/playwright/suites/scenarios.json', import.meta.url)), 'utf8'));
    const named = new Map();
    for (const name of suite.scenarios) for (const id of CHARTERS(name).situations ?? []) named.set(id, name);
    for (const id of named.keys()) expect(LIST.situations.some(s => s.id === id), id).toBe(true);
    for (const s of LIST.situations.filter(x => !/^(owed|none)\b/.test(x.depths['3']))) {
      expect(named.get(s.id), `${s.id} is assigned ${s.depths['3']}`).toBe(s.depths['3']);
      expect(s.beats.some(b => b.live), `${s.id} has a beat a run can be searched for`).toBe(true);
    }
  });

  it('the kept suite run, read with the list as it is now, reaches every situation assigned depth 3, and none breaks but a known fault', () => {
    // As depth 2's kept askings are held to the requests (situationsMeasure.test.js): a check changed so that
    // it breaks on the kept run is a check to mend, or a run to make again and keep.
    const root = fileURLToPath(new URL('../../test/ci/playwright/explorations/', import.meta.url));
    const kept = readdirSync(root).filter(d => d.startsWith('suite-scenarios-live-')).sort().at(-1);
    expect(kept, 'a live suite run is kept under explorations/').toBeTruthy();
    const read = new Map();
    for (const name of readdirSync(`${root}${kept}`).filter(d => d.startsWith('scenario-'))) {
      const at = `${root}${kept}/${name}`;
      if (!existsSync(`${at}/replay.json`)) continue;
      const run = { recording: JSON.parse(readFileSync(`${at}/replay.json`, 'utf8')).recording,
        marks: existsSync(`${at}/observer.json`) ? JSON.parse(readFileSync(`${at}/observer.json`, 'utf8')).marks ?? [] : [] };
      for (const r of situationsOfRun(CHARTERS(name).situations, run, LIST)) read.set(r.id, { ...r, scenario: name });
    }
    for (const s of LIST.situations.filter(x => !/^(owed|none)\b/.test(x.depths['3']))) {
      const r = read.get(s.id);
      expect(r?.scenario, `${s.id} is read in ${s.depths['3']}'s kept run`).toBe(s.depths['3']);
      expect(r.reached, `${s.id} reached in ${kept} (not reached: ${r.notReached?.join(', ')})`).toBe(true);
      expect(r.checks.filter(c => !c.ok && !c.known).map(c => `${c.id}: ${c.detail}`), `${s.id} in ${kept}`).toEqual([]);
    }
  });

  it('the suite carries a scenario\'s situations into its result and its summary', () => {
    const run = { classification: 'clean', goal: { beats: { beats: 1 } }, budget: { calls: 3, usd: 0.1 } };
    const sits = [liveResult({ ...FIGHT, beats: FIGHT.beats.filter(b => b.id !== 'gone') }, { recording: R11, marks: [] }), liveResult(FIGHT, { recording: R11, marks: [] })];
    const result = scenarioResult({ name: 'scenario-fight', run, beats: [], situations: sits });
    expect(result.situations).toHaveLength(2);
    const md = summaryMarkdown(suiteSummary({ suite: { name: 'scenarios' }, mode: 'live', startedAt: 't0', results: [result] }));
    // S0.facts.wake is a known fault whose check held here: it is said so, and counted neither way.
    expect(md).toContain('| S0 | yes | 2 | 1 | S0.record.won: no record for beat "tda"; S0.facts.wake (known SOME-OPEN-FAULT, not shown) |');
    expect(md).toContain('| S0 | no | — | — | not reached: gone |');
    expect(situation('S5', LIST).id).toBe('S5');
  });
});
