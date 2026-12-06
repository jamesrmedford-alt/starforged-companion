/**
 * WJ02.2 · WJ-LAZY-JOURNAL-CREATE-RACE — fifteenth bug audit probe
 *
 * Scenario: the GM deleted "World Journal — Lore" mid-session. Two World
 * Journal writers that need the Lore journal overlap in one client
 * (getOrCreateWorldJournal('lore') twice, no await between). JournalEntry.create
 * is a real database round-trip: the new journal reaches game.journal only
 * after it settles.
 *
 * Correct: one Lore journal is made; both callers get that same journal.
 * Today:   getOrCreateJournal re-checks findJournal only after the folder
 *   lookup; the first caller's JournalEntry.create is still in flight (not in
 *   game.journal yet), so the second caller's re-check finds none and creates
 *   a second Lore journal. The record is split.
 *
 * Real path: getOrCreateWorldJournal -> getOrCreateJournal (worldJournal.js).
 */
import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';

const MODULE_ID = 'starforged-companion';
const LORE = 'World Journal — Lore';

let wj, journals, createCalls, saved;

function makeJournal(data) {
  const j = {
    id: `j-${journals.length + createCalls + 1}`, name: data.name, folder: data.folder,
    flags: { ...(data.flags ?? {}) },
    pages: { contents: [], find: () => undefined, [Symbol.iterator]: function* () {} },
    getFlag: (m, k) => j.flags?.[m]?.[k],
    setFlag: async (m, k, v) => { (j.flags[m] ??= {})[k] = v; return j; },
    createEmbeddedDocuments: async () => [],
  };
  return j;
}

beforeAll(async () => { wj = await import('../../../src/world/worldJournal.js'); });

beforeEach(() => {
  saved = { journal: game.journal, create: globalThis.JournalEntry, user: game.user, users: game.users, folders: game.folders, Folder: globalThis.Folder };
  journals = [];
  createCalls = 0;
  const folders = [{ id: 'folder-1', type: 'JournalEntry', name: 'Starforged Companion', flags: { [MODULE_ID]: { companionJournalFolder: true } } }];
  game.user = { ...(saved.user ?? {}), id: 'gm-1', isGM: true, active: true };
  game.users = [game.user];
  game.folders = { find: (fn) => folders.find(fn), get: (id) => folders.find(f => f.id === id), contents: folders };
  game.journal = {
    ...saved.journal,
    getName: (n) => journals.find(j => j.name === n),
    find: (fn) => journals.find(fn),
    get: (id) => journals.find(j => j.id === id),
    get contents() { return journals; },
    [Symbol.iterator]: function* () { yield* journals; },
  };
  globalThis.Folder = { create: async () => { throw new Error('no folder should be needed'); } };
});

afterEach(() => {
  game.journal = saved.journal;
  globalThis.JournalEntry = saved.create;
  game.user = saved.user;
  game.users = saved.users;
  game.folders = saved.folders;
  globalThis.Folder = saved.Folder;
});

/** JournalEntry.create as the database makes it: the document exists in game.journal only once the round-trip settles. */
function useAsyncCreate() {
  globalThis.JournalEntry = {
    create: async (data) => {
      createCalls += 1;
      const j = makeJournal(data);
      await new Promise((r) => setTimeout(r, 10));
      journals.push(j);
      return j;
    },
  };
}

describe('WJ-LAZY-JOURNAL-CREATE-RACE', () => {
  it('control: two sequential first writes with the Lore journal gone make one journal', async () => {
    useAsyncCreate();
    const a = await wj.getOrCreateWorldJournal('lore');
    const b = await wj.getOrCreateWorldJournal('lore');
    expect(journals.filter(j => j.name === LORE)).toHaveLength(1);
    expect(b).toBe(a);
  });

  it('two overlapping first writes with the Lore journal gone make ONE journal', async () => {
    useAsyncCreate();
    const [a, b] = await Promise.all([wj.getOrCreateWorldJournal('lore'), wj.getOrCreateWorldJournal('lore')]);
    expect(journals.filter(j => j.name === LORE), 'Lore journals in the world').toHaveLength(1);
    expect(a).toBe(b);
  });
});
