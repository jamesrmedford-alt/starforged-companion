/* global silenceConsoleErrors */
/**
 * CHAR04.3 · FIRST-PORTRAIT-STORE-THROW-LOSES-IMAGE — fifteenth bug audit probe
 *
 * Scenario: a GM presses Generate on a connection with no portrait. The image
 * is bought (OpenRouter returns bytes), then storeArtAsset's JournalEntry.create
 * is refused by the world (permission / folder error).
 *
 * Correct: like the regeneration path (generator.js try/catch around
 *   storeArtAsset) and the refused-link path, generatePortrait resolves null,
 *   the GM is told "could not be saved" (report.told), nothing propagates.
 * Today:   storeArtAsset's rejection leaves buyFirstPortrait uncaught, so
 *   generatePortrait REJECTS; the bought image bytes exist nowhere and the
 *   next Generate buys another.
 *
 * Real path: generatePortrait -> makeFirstPortrait -> buyFirstPortrait ->
 *   storeArtAsset (entityPanel #onGeneratePortrait, seeds, portraitRouting).
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from 'vitest';

const art = vi.hoisted(() => ({ calls: 0 }));
vi.mock('../../../src/art/openRouterImage.js', () => ({
  generateOpenRouterImage: vi.fn(async () => { art.calls += 1; return 'A'.repeat(400); }),
}));

import { simulateTable, USERS, MODULE_ID } from '../../helpers/multiClient.js';
import { CampaignStateSchema } from '../../../src/schemas.js';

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
          async setFlag(scope, key, value) { (this.flags[scope] ??= {})[key] = JSON.parse(JSON.stringify(value)); return this; },
          async update() { return this; },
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

let table;
let savedJournalEntry;
let vance;
let refuseStore;
const record = () => vance.flags[MODULE_ID].connection;

beforeAll(async () => { table = await simulateTable({ users: [USERS.GM] }); }, 30_000);
afterAll(() => table?.teardown());

beforeEach(async () => {
  art.calls = 0;
  refuseStore = false;
  await table.reset({ world: { settings: {
    chronicleAutoEntry: false, autoSeedConnection: false,
    campaignState: { ...CampaignStateSchema, connectionIds: ['npc-vance'] },
  } } });
  await table.client('gm-1').setSetting('openRouterApiKey', 'sk-or-test');
  globalThis.foundry.applications.apps.FilePicker.implementation._reset();
  savedJournalEntry = globalThis.JournalEntry;
  globalThis.JournalEntry = {
    async create(data) {
      if (refuseStore) throw new Error('permission denied');
      const j = makeJournal(data);
      globalThis.game.journal._set(j.id, j);
      return j;
    },
  };
  vance = table.addActor({
    id: 'npc-vance', name: 'Vance', type: 'character', img: 'icons/svg/mystery-man.svg',
    flags: { [MODULE_ID]: { entityType: 'connection', connection: {
      _id: 'rec-vance', name: 'Vance', role: 'Pilot', rank: 'dangerous', active: true, history: [],
      portraitSourceDescription: 'A weathered pilot in a patched flight suit',
    } } },
  });
  vance.documentName = 'Actor';
  await table.settle();
  silenceConsoleErrors();
});
afterEach(() => { globalThis.JournalEntry = savedJournalEntry; });

async function generate() {
  const gm = table.client('gm-1');
  const generator = await gm.import('../../src/art/generator.js');
  const report = { told: false };
  const out = await gm.run(() => generator.generatePortrait('npc-vance', 'connection', record(), game.settings.get(MODULE_ID, 'campaignState'), report));
  await table.settle();
  return { out, report };
}

describe('CHAR04.3 — a first portrait whose store the world refuses', () => {
  it('control: with the store taken, one Generate links the portrait', async () => {
    const { out, report } = await generate();
    expect(art.calls).toBe(1);
    expect(record().portraitId).toBe(out._id);
    expect(report.told).toBe(false);
  }, 30_000);

  it('a refused store resolves null and tells the GM instead of throwing', async () => {
    refuseStore = true;
    let threw = null;
    let res = null;
    try { res = await generate(); } catch (err) { threw = err; }

    expect(art.calls, 'the image was bought (setup)').toBe(1);
    // Fails today: generatePortrait rejects with "permission denied".
    expect(threw?.message ?? null, 'generatePortrait rejected').toBeNull();
    expect(res?.out).toBeNull();
    expect(res?.report.told, 'GM told').toBe(true);
  }, 30_000);
});
