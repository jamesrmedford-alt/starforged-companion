/**
 * STARFORGED COMPANION
 * tests/unit/situationsReport.test.js
 *
 * The round's report of the situations (issue #405, slice 4;
 * lib/situationsReport.mjs): every situation by every depth, the same rows
 * every round, each cell held, broke, known, owed, none, not reached or not
 * run — and the long haul's row, its new faults counted by whether a
 * situation should have caught them.
 */

import { describe, it, expect } from 'vitest';
import { loadSituations } from '../../test/ci/playwright/lib/situations.mjs';
import { reportRows, longHaulRow, renderSituationsReport } from '../../test/ci/playwright/lib/situationsReport.mjs';

const LIST = loadSituations();

describe('the round\'s report (issue #405, slice 4)', () => {
  it('has a row for every situation, in the list\'s order, whatever results there are', () => {
    const rows = reportRows(LIST);
    expect(rows.map(r => r.id)).toEqual(LIST.situations.map(s => s.id));
    for (const r of rows) for (const d of ['depth1', 'depth2', 'depth3']) expect(['owed', 'none', 'not run']).toContain(r[d].status);
  });

  it('reads each depth: a test that passed holds, one that failed broke; an asking under the bar broke; a scenario not reaching it says so', () => {
    const sit = { id: 'S0', title: 't', depths: { 1: 'tests/unit/x.test.js', 2: 'situations.mjs', 3: 'scenario-x' },
      contract: [{ id: 'S0.a', view: 'record', holds: 'x', why: 'w', known: 'OPEN-FAULT' }] };
    const list = { situations: [sit, { ...sit, id: 'S9', depths: { 1: 'tests/unit/y.test.js', 2: 'owed: slice 2', 3: 'none: no seed for it' }, contract: [] }] };
    const rows = reportRows(list, {
      depth1: { 'tests/unit/x.test.js': { passed: true, failed: [] }, 'tests/unit/y.test.js': { passed: false, failed: ['its contract holds'] } },
      depth2: { S0: { line: { K: 5, checks: { 'S0.prose.away': { k: 3, K: 5, held: false } }, module: { here: { broke: 0, K: 5, held: true } }, shape: { k: 5, K: 5, held: true } } } },
      depth3: { results: [{ name: 'scenario-x', situations: [{ id: 'S0', reached: false, notReached: ['tda'] }] }] },
    });
    expect(rows[0].depth1).toEqual({ status: 'known', text: 'held · known: S0.a (OPEN-FAULT)' });
    expect(rows[0].depth2).toEqual({ status: 'broke', text: 'broke: S0.prose.away 3/5' });
    expect(rows[0].depth3).toEqual({ status: 'not reached', text: 'not reached in scenario-x: tda' });
    // A known fault at depth 3 is said as the run showed it: there, or not shown (its check held).
    const live = (ok) => reportRows({ situations: [sit] }, { depth3: { results: [{ name: 'scenario-x', situations: [{ id: 'S0', reached: true,
      checks: [{ id: 'S0.a', ok, known: 'OPEN-FAULT' }] }] }] } })[0].depth3;
    expect(live(false)).toEqual({ status: 'known', text: 'held in scenario-x · known: S0.a (OPEN-FAULT)' });
    expect(live(true)).toEqual({ status: 'held', text: 'held in scenario-x · known, not shown in this run: S0.a (OPEN-FAULT)' });
    expect(rows[1].depth1).toEqual({ status: 'broke', text: 'broke: its contract holds' });
    expect(rows[1].depth2.status).toBe('owed');
    expect(rows[1].depth3).toEqual({ status: 'none', text: 'none: no seed for it' });
    const md = renderSituationsReport(rows, { meta: { commit: 'abc1234' } });
    expect(md).toContain('| S0 t | held · known: S0.a (OPEN-FAULT) | broke: S0.prose.away 3/5 | not reached in scenario-x: tda |');
    expect(md).toContain('- depth 1: 1 known, 1 broke');
  });

  it('the long haul\'s row: its ledger, and its new faults by whether a situation should have caught them', () => {
    const lh = longHaulRow({ name: 'long-haul-live-x', run: { goal: { ledger: { facts: 9, recalled: 7, lost: 1 } } },
      faults: [{ id: 'A', situation: 'S3' }, { id: 'B', situation: 'none: add one' }, { id: 'C', situation: 'S5' }] });
    // A run scored before a fact could be recalled in part (issue #410, change 4) has none; its line reads as it did.
    expect(lh).toEqual({ name: 'long-haul-live-x', ledger: { facts: 9, recalled: 7, inPart: 0, lost: 1 }, faults: 3, hadASituation: 2, unlisted: ['B'], flagged: null });
    expect(renderSituationsReport([], { longHaul: lh })).toContain('7 of 9 facts recalled, 1 lost; 3 new fault(s), 2 with a situation that should have caught it; none for B — add one each.');
    // A fact answered with some of what was asked is neither recalled nor lost, and is said.
    const part = longHaulRow({ name: 'long-haul-live-y', run: { goal: { ledger: { facts: 8, recalled: 4, inPart: 1, lost: 0 } } } });
    expect(renderSituationsReport([], { longHaul: part })).toContain('long-haul-live-y: 4 of 8 facts recalled, 1 in part, 0 lost; ');
    expect(renderSituationsReport([], { longHaul: longHaulRow({ run: { goal: {} } }) })).toContain('its new faults not yet listed (new-faults.json).');
  });

  it('the depth tests\' hit rate: of the long haul\'s new faults, the ones a situation broke on or showed as known beforehand (issue #410, change 4)', () => {
    const cell = (status) => ({ status, text: status });
    const rows = [
      { id: 'S3', title: 't', depth1: cell('held'), depth2: cell('known'), depth3: cell('owed') },      // showed its known fault at depth 2
      { id: 'S5', title: 't', depth1: cell('held'), depth2: cell('held'), depth3: cell('held') },       // names the fault, and held everywhere
      { id: 'S7', title: 't', depth1: cell('held'), depth2: cell('held'), depth3: cell('broke') },
    ];
    const faults = [{ id: 'A', situation: 'S3' }, { id: 'B', situation: 'none: add one' }, { id: 'C', situation: 'S5' }, { id: 'D', situation: 'S7' }];
    const lh = longHaulRow({ name: 'x', run: { goal: {} }, faults, rows });
    expect(lh.flagged).toEqual(['A', 'D']);
    expect(renderSituationsReport(rows, { longHaul: lh })).toContain('The depth tests\' hit rate: 2 of 4 flagged beforehand by a situation that broke or showed a known fault (A, D).');
    expect(renderSituationsReport(rows, { longHaul: longHaulRow({ name: 'x', run: { goal: {} }, faults, rows: [] }) })).toContain('hit rate: 0 of 4 flagged beforehand by a situation that broke or showed a known fault.');
  });
});
