/**
 * FLW18.1 · FACTION-ATTITUDE-UNKNOWN-OVERWRITES — fifteenth bug audit probe
 * (INCOMPLETE-FIX of U28 FACTION-CONFIRM-ATTITUDE)
 *
 * Scenario: a faction with no entity record sits on the World Journal Factions
 *   page as hostile. A later narration names it again and the detector emits a
 *   factionUpdates entry with attitude "unknown" (or ""); or the GM types
 *   `!journal faction "Compact" unknown — note`.
 * Correct: the established stance stays hostile ("unknown leaves the stance
 *   alone", faction-flow.md), and the new encounter's attitudeAtTime is hostile.
 * Today:   recordFactionIntelligence uses `entry?.attitude ?? existing?.attitude`;
 *   "unknown" and "" are not nullish, so the page attitude becomes "unknown"/"".
 *
 * Real path: entityExtractor.routeWorldJournalResults -> recordFactionIntelligence;
 *   handleJournalCommand -> parseJournalCommand -> executeJournalCommand.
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
    async create(data) { const j = makeJournal(data); globalThis.game.journal._set(j.id, j); return j; },
  };
});
afterEach(() => { globalThis.JournalEntry = savedJournalEntry; });

async function seedHostile() {
  const gm = table.client('gm-1');
  const wj = await gm.import('../../src/world/worldJournal.js');
  await gm.run(async () => {
    const cs = game.settings.get(MODULE_ID, 'campaignState');
    await wj.recordFactionIntelligence('Compact', { attitude: 'hostile', summary: 'Opened fire.' }, cs);
  });
  expect(gm.run(() => wj.getFactionEntry('Compact'))?.attitude).toBe('hostile');
  return { gm, wj };
}

describe('a faction mention with no stance keeps the established attitude', () => {
  it('control: a mention that omits attitude keeps hostile', async () => {
    const { gm, wj } = await seedHostile();
    await gm.run(async () => {
      await wj.recordFactionIntelligence('Compact', { summary: 'mentioned' }, game.settings.get(MODULE_ID, 'campaignState'));
    });
    const e = gm.run(() => wj.getFactionEntry('Compact'));
    expect(e.attitude).toBe('hostile');
    expect(e.encounters.at(-1).attitudeAtTime).toBe('hostile');
  });

  it('a detector mention with attitude "unknown" keeps hostile', async () => {
    const { gm, wj } = await seedHostile();
    await gm.run(async () => {
      await wj.recordFactionIntelligence('Compact', { attitude: 'unknown', summary: 'mentioned' }, game.settings.get(MODULE_ID, 'campaignState'));
    });
    const e = gm.run(() => wj.getFactionEntry('Compact'));
    expect(e.attitude).toBe('hostile');
    expect(e.encounters.at(-1).attitudeAtTime).toBe('hostile');
  });

  it('a detector mention with attitude "" keeps hostile', async () => {
    const { gm, wj } = await seedHostile();
    await gm.run(async () => {
      await wj.recordFactionIntelligence('Compact', { attitude: '', summary: 'mentioned' }, game.settings.get(MODULE_ID, 'campaignState'));
    });
    expect(gm.run(() => wj.getFactionEntry('Compact')).attitude).toBe('hostile');
  });

  it('!journal faction "Compact" unknown keeps hostile', async () => {
    const { gm, wj } = await seedHostile();
    await gm.run(async () => {
      const parsed = wj.parseJournalCommand('!journal faction "Compact" unknown — a note');
      if (!parsed) throw new Error('command did not parse');
      await wj.executeJournalCommand(parsed, game.settings.get(MODULE_ID, 'campaignState'));
    });
    expect(gm.run(() => wj.getFactionEntry('Compact')).attitude).toBe('hostile');
  });
});
