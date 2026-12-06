/**
 * WJ01.2 · NARRATION-HISTORY-CAP-DELETES-OLDER-ENTRY — fifteenth bug audit probe
 *
 * Scenario: the GM wrote a threat ("The Red Fleet", summary v0, no narrationId).
 * Four narrations N1..N4 each rewrote it (each capture names the threat with a
 * new summary). One X-Card removes all four beats at once.
 *
 * Correct: the threat goes back to the GM's version (v0): the page stays, with
 *   its original summary.
 * Today:   narrationStamp keeps only NARRATION_HISTORY = 3 earlier versions, so
 *   after N4 `previous` holds [N3, N2, N1] and v0 is dropped. The undo finds no
 *   version outside the removed set (findIndex -> -1) and, for a threat, calls
 *   page.delete(): the GM's own entry is lost entirely.
 *
 * Real path: recordThreat (the capture's write, via narrationStamp) and
 * undoNarrationEntries (retractNarrationCapture, the X-Card's undo).
 */
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';
import { simulateTable, USERS } from '../../helpers/multiClient.js';
import { MODULE_ID, resetSkeletonTable, gmOf } from '../../helpers/skeletonTable.js';

let table;
let restore;
let wj;
beforeAll(async () => { table = await simulateTable({ users: [USERS.GM, USERS.P1] }); }, 30_000);
afterAll(() => table?.teardown());
beforeEach(async () => {
  restore = await resetSkeletonTable(table, { narrativeSkeletons: false, threatSalienceThreshold: 'notable' }, {});
  wj = await gmOf(table).import('../../src/world/worldJournal.js');
});
afterEach(() => restore?.());

const state = () => gmOf(table).run(() => game.settings.get(MODULE_ID, 'campaignState'));
const journal = () => gmOf(table).run(() => game.journal.find(j => j.flags?.[MODULE_ID]?.worldJournalCategory === 'threats'));
const entries = () => (journal()?.pages?.contents ?? []).map(p => p.flags?.[MODULE_ID]?.threatEntry).filter(Boolean);
const onGm = async (work) => { const out = await gmOf(table).run(work); await table.drain(); return out; };
const write = (summary, narrationId) =>
  onGm(() => wj.recordThreat('The Red Fleet', { severity: 'active', summary, narrationId }, state()));
const undo = (ids) => onGm(() => wj.undoNarrationEntries(ids));

describe('WJ01.2 — an X-Card removing more narrations than the history holds', () => {
  it('control: three narrations rewrote the GM\'s threat; removing all three restores the GM\'s version', async () => {
    await write('GM version.', null);
    await write('N1 version.', 'n1');
    await write('N2 version.', 'n2');
    await write('N3 version.', 'n3');
    await undo(['n1', 'n2', 'n3']);
    expect(entries().map(e => e.summary)).toEqual(['GM version.']);
  });

  it('four narrations rewrote the GM\'s threat; removing all four restores the GM\'s version', async () => {
    await write('GM version.', null);
    for (const n of ['n1', 'n2', 'n3', 'n4']) await write(`${n} version.`, n);
    expect(entries().map(e => e.summary), 'before the undo (setup)').toEqual(['n4 version.']);
    await undo(['n1', 'n2', 'n3', 'n4']);
    // Fails today: [] — the page was deleted.
    expect(entries().map(e => e.summary)).toEqual(['GM version.']);
  });
});
