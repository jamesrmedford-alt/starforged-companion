/**
 * SKEL01.1 · TABLE-VIEW-STALE-ON-JOURNAL-DELETE — fifteenth bug audit probe
 *
 * Scenario: the canonical GM has a revealed threat plan (a standing demand), so the table's view
 * (world setting narrativeSkeletonsTableView) holds its demand and the
 * Session panel's "What's open" shows it. The GM deletes the whole
 * "World Journal - Secrets" journal in the sidebar; Foundry fires
 * deleteJournalEntry (and no page hook for the pages it held).
 *
 * Correct: the view is rewritten to empty, as it is when a single page is
 *   deleted (deleteJournalEntryPage).
 * Today:   registerPlansTableViewSync hooks only the three JournalEntryPage
 *   hooks, so the stale demand stays for every player.
 *
 * Real path: createSkeleton (syncPlansTableView), registerPlansTableViewSync,
 * the deleteJournalEntry hook, plansShownToTable.
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';
import { simulateTable, USERS } from '../../helpers/multiClient.js';
import { resetSkeletonTable, gmOf } from '../../helpers/skeletonTable.js';

let table;
let restore;
beforeAll(async () => { table = await simulateTable({ users: [USERS.GM, USERS.P1] }); }, 30_000);
afterAll(() => table?.teardown());
beforeEach(async () => { restore = await resetSkeletonTable(table); });
afterEach(() => restore?.());

const secretsJournal = () => gmOf(table).run(() => game.journal.find(j => j.flags?.['starforged-companion']?.worldJournalCategory === 'secrets'));
const shown = async () => {
  const secrets = await gmOf(table).import('../../src/world/secrets.js');
  return gmOf(table).run(() => secrets.plansShownToTable());
};

async function openMystery() {
  const secrets = await gmOf(table).import('../../src/world/secrets.js');
  await gmOf(table).run(() => secrets.createSkeleton({
    kind: 'threat', subject: { type: 'name', id: null, name: 'the escort' },
    truth: 'It is a Choir hunter.', wants: 'A name the crew carries.', truthRevealed: true,
  }, { byGm: true }));
  await table.settle();
  await table.drain();
}

describe('SKEL01.1 table view when the Secrets journal is deleted', () => {
  it('control: deleting a single plan page rewrites the view to empty', async () => {
    await openMystery();
    expect((await shown()).demands).toHaveLength(1);
    const journal = secretsJournal();
    const page = journal.pages.contents[0];
    await page.delete();
    table.fireDocumentHook('gm-1', 'deleteJournalEntryPage', page);
    await table.settle();
    await table.drain();
    expect((await shown()).demands).toHaveLength(0);
  }, 60_000);

  it('the Secrets journal deleted whole rewrites the view to empty', async () => {
    await openMystery();
    expect((await shown()).demands).toHaveLength(1);
    const journal = secretsJournal();
    gmOf(table).run(() => game.journal.delete(journal.id));
    table.fireDocumentHook('gm-1', 'deleteJournalEntry', journal);
    await table.settle();
    await table.drain();
    expect((await shown()).demands).toEqual([]);
  }, 60_000);
});
