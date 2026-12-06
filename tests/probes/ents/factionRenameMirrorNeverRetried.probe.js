/**
 * ENTS03.3 · FACTION-RENAME-MIRROR-NEVER-RETRIED — fifteenth bug audit probe
 *
 * Scenario: the GM renames a faction journal in the sidebar while the World
 * Journal Factions page write is refused (a page write failing). The record
 * is renamed first; renameFactionEntry swallows the failure and returns false.
 * The next world load runs syncEntityRecordNames.
 *
 * Correct: the load-time repair finishes the mirror: the World Journal page
 *   takes the new name (the record and the page are write-through mirrors).
 * Today:   the record already holds the new name, so followEntityJournalRename
 *   returns at `record.name === name` and never calls renameFactionEntry:
 *   the page keeps the old name permanently.
 *
 * Real path: followEntityJournalRename / syncEntityRecordNames
 *   (src/entities/migrator.js), renameFactionEntry (src/world/worldJournal.js).
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';
import { simulateTable, USERS, MODULE_ID } from '../../helpers/multiClient.js';
import { CampaignStateSchema } from '../../../src/schemas.js';

const BASE_STATE = {
  ...CampaignStateSchema,
  sessionActive: true, currentSessionId: 'sess-1', sessionNumber: 1, currentSceneId: 'sc-1', sceneTruths: [],
  factionIds: [], creatureIds: [], sectors: [],
};

let nextId = 0;

/** A JournalEntry that keeps its pages (the tests/setup.js stub keeps none). */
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
    async delete() { globalThis.game.journal.delete(this.id); return this; },
  };
  return journal;
}

describe('ENTS03.3 faction rename mirror retry', () => {
  let table;
  let savedJournalEntry;
  const world = () => table.world.campaignState();
  const factionJournals = () => table.journal.contents.filter(j => j.flags?.[MODULE_ID]?.entityType === 'faction');
  const draftRows = () => table.cards(f => f.draftEntityCard).flatMap(c => c.flags[MODULE_ID].drafts.map(d => `${d.type}:${d.name}:${d.status}`));
  // The World Journal's Factions entries (one page per faction).
  const wjFactionPages = () => table.journal.contents
    .flatMap(j => j.pages?.contents ?? [])
    .filter(p => p.flags?.[MODULE_ID]?.factionEntry);
  const wjFactionNames = () => wjFactionPages().map(p => p.flags[MODULE_ID].factionEntry.factionName);

  beforeAll(async () => {
    table = await simulateTable({ users: [USERS.GM, USERS.P1] });
  }, 30_000);
  afterAll(() => table?.teardown());

  beforeEach(async () => {
    await table.reset({ world: { settings: {
      chronicleAutoEntry: false, autoSeedConnection: false, autoSeedStarship: false,
      campaignState: BASE_STATE,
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

  /** A narration's detection naming one entity, routed as the capture routes it. */
  async function detect(name, description = '', type = 'faction') {
    const gm = table.client('gm-1');
    const { routeEntityDrafts } = await gm.import('../../src/entities/entityExtractor.js');
    await gm.run(() => routeEntityDrafts(
      [{ confidence: 'high', type, name, description }],
      game.settings.get(MODULE_ID, 'campaignState'),
      { autoCreateConnection: false },
    ));
    await table.settle();
  }

  /** The faction made the production way: a narration surfaces it, the GM presses Confirm. */
  async function confirmFaction(name) {
    await detect(name, 'A smuggling cartel.');
    const card = table.cards(f => f.draftEntityCard).at(-1);
    table.client('gm-1').click(card._id, '[data-action="sf-draft-confirm"]');
    await table.drain();
    const [journal] = factionJournals();
    expect(journal, 'the Confirm made the faction (setup)').toBeTruthy();
    expect(world().factionIds, 'listed (setup)').toEqual([journal.id]);
    expect(wjFactionNames(), 'its World Journal page (setup)').toEqual([name]);
    return journal;
  }

  /** The GM's sidebar rename: the journal document's name, fanned out as Foundry does. */
  async function sidebarRename(journal, name) {
    await journal.update({ name });
    table.fireDocumentHook('gm-1', 'updateJournalEntry', journal, { name });
    await table.settle(); await table.drain();
  }

  async function sidebarRename(journal, name) {
    await journal.update({ name });
    table.fireDocumentHook('gm-1', 'updateJournalEntry', journal, { name });
    await table.settle(); await table.drain();
  }

  it('control: with the page write working, the rename reaches the World Journal page', async () => {
    const journal = await confirmFaction('Iron Syndicate');
    await sidebarRename(journal, 'Ashen Hand');
    expect(wjFactionNames()).toEqual(['Ashen Hand']);
  }, 60_000);

  it('a page write that failed during the rename is retried by the load-time repair', async () => {
    const journal = await confirmFaction('Iron Syndicate');
    const page = wjFactionPages()[0];
    const realSetFlag = page.setFlag;
    let fail = true;
    page.setFlag = async function (...a) { if (fail) throw new Error('page write refused'); return realSetFlag.apply(this, a); };
    await sidebarRename(journal, 'Ashen Hand');
    expect(journal.pages.contents[0].flags[MODULE_ID].faction.name, 'record renamed (setup)').toBe('Ashen Hand');
    expect(wjFactionNames(), 'page not renamed yet (setup)').toEqual(['Iron Syndicate']);
    fail = false;

    const gm = table.client('gm-1');
    const migrator = await gm.import('../../src/entities/migrator.js');
    await gm.run(() => migrator.syncEntityRecordNames(game.settings.get(MODULE_ID, 'campaignState')));
    await table.drain();

    expect(wjFactionNames()).toEqual(['Ashen Hand']);
  }, 60_000);
});
