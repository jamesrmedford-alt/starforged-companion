/**
 * WJ01.1 · FACTION-PAGE-RENAME-FLAG-OVERWRITE — fifteenth bug audit probe
 *
 * Scenario: a faction's World Journal page was started by a narration naming
 * "Iron Syndicate" (its flag factionName is "Iron Syndicate"). The GM renames
 * the page in the journal sidebar to "Syndicate (Iron)". The narration names
 * "Iron Syndicate" again (the page is found through its flag), then once more.
 *
 * Correct: the flag keeps the identity the detector matches by, so every
 *   later mention of "Iron Syndicate" lands on the one page (as
 *   WJ-PAGE-BY-TITLE intends). The journal holds one faction page.
 * Today:   recordFactionIntelligence sets pageName = existingPage.name (the
 *   renamed title) and writes factionName: pageName, overwriting the flag with
 *   "Syndicate (Iron)". The next mention matches neither flag nor page name
 *   and starts a second page with a fresh encounters list.
 *
 * Real path: recordFactionIntelligence (worldJournal.js), via
 * applyStateTransition and the entityExtractor faction route.
 */
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';
import { simulateTable, USERS, MODULE_ID } from '../../helpers/multiClient.js';
import { CampaignStateSchema } from '../../../src/schemas.js';

let table;
let savedJournalEntry;
let nextId = 0;

function makeJournal(data) {
  const id = `jrnl${String(++nextId).padStart(12, '0')}`;
  const journal = {
    id, name: data.name, folder: data.folder ?? null,
    flags: JSON.parse(JSON.stringify(data.flags ?? {})),
    pages: { contents: [] },
    async createEmbeddedDocuments(_type, list) {
      return list.map((d) => {
        const page = {
          id: `page${String(++nextId).padStart(12, '0')}`,
          name: d.name, type: d.type ?? 'text', text: d.text ?? {},
          flags: JSON.parse(JSON.stringify(d.flags ?? {})),
          getFlag(scope, key) { return this.flags?.[scope]?.[key]; },
          async setFlag(scope, key, value) { (this.flags[scope] ??= {})[key] = value; return this; },
          async update(changes) { if (changes.text) this.text = changes.text; if (changes.name) this.name = changes.name; return this; },
        };
        journal.pages.contents.push(page);
        return page;
      });
    },
    getFlag(scope, key) { return this.flags?.[scope]?.[key]; },
    async setFlag(scope, key, value) { (this.flags[scope] ??= {})[key] = value; return this; },
    async update(changes) { Object.assign(this, changes); return this; },
  };
  return journal;
}

beforeAll(async () => { table = await simulateTable({ users: [USERS.GM] }); }, 30_000);
afterAll(() => table?.teardown());

beforeEach(async () => {
  await table.reset({ world: { settings: {
    chronicleAutoEntry: false,
    campaignState: { ...CampaignStateSchema, sessionActive: true, currentSessionId: 'sess-1', factionIds: [] },
  } } });
  savedJournalEntry = globalThis.JournalEntry;
  globalThis.JournalEntry = {
    async create(data) {
      const j = makeJournal(data);
      globalThis.game.journal._set(j.id, j);
      return j;
    },
  };
});
afterEach(() => { globalThis.JournalEntry = savedJournalEntry; });

async function mention(name) {
  const gm = table.client('gm-1');
  const { recordFactionIntelligence } = await gm.import('../../src/world/worldJournal.js');
  return gm.run(() => recordFactionIntelligence(name, { attitude: 'hostile', summary: 'Seen.' },
    game.settings.get(MODULE_ID, 'campaignState')));
}

function factionJournal() {
  return table.journal.contents.find((j) => j.name === 'World Journal — Factions') ?? null;
}

describe('WJ01.1 faction page renamed by hand', () => {
  it('control: without a rename, repeated mentions stay on one page with growing encounters', async () => {
    await mention('Iron Syndicate');
    await mention('Iron Syndicate');
    const pages = factionJournal().pages.contents;
    expect(pages).toHaveLength(1);
    const flag = pages[0].flags[MODULE_ID].factionEntry;
    expect(flag.encounters).toHaveLength(2);
  }, 60_000);

  it('after a sidebar rename, later mentions of the old name still land on the one page', async () => {
    await mention('Iron Syndicate');
    const journal = factionJournal();
    journal.pages.contents[0].name = 'Syndicate (Iron)';
    await mention('Iron Syndicate');
    await mention('Iron Syndicate');
    expect(journal.pages.contents.map((p) => p.name)).toEqual(['Syndicate (Iron)']);
    expect(journal.pages.contents[0].flags[MODULE_ID].factionEntry.encounters).toHaveLength(3);
  }, 60_000);
});
