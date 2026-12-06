/* global silenceConsoleErrors */
/**
 * CHAR04.1 · AUTH-ERROR-SUBSTRING-MATCH — fifteenth bug audit probe
 *
 * Scenario: the GM generates a connection's portrait. OpenRouter answers HTTP
 * 400 with a "Content Moderated" body that also carries a request id holding
 * the digits "401" (gen-1740123).
 *
 * Correct: it is a content-moderation refusal (status 400): the neutral-prompt
 *   retry runs (a second fetch), and no permanent "check your API key and
 *   account balance" toast is raised.
 * Today:   callOpenRouter tests `err.message.includes("401")` on the whole
 *   message, body included, so the moderation 400 is reported as a permanent
 *   auth/billing error and the retry never runs.
 *
 * Real path: generatePortrait -> makeFirstPortrait -> buyFirstPortrait ->
 *   callOpenRouter -> generateOpenRouterImage (real, fetch stubbed).
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from 'vitest';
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
let savedFetch;
let vance;
let fetched;
const record = () => vance.flags[MODULE_ID].connection;

beforeAll(async () => { table = await simulateTable({ users: [USERS.GM] }); }, 30_000);
afterAll(() => table?.teardown());

beforeEach(async () => {
  await table.reset({ world: { settings: {
    chronicleAutoEntry: false, autoSeedConnection: false,
    campaignState: { ...CampaignStateSchema, connectionIds: ['npc-vance'] },
  } } });
  await table.client('gm-1').setSetting('openRouterApiKey', 'sk-or-test');
  globalThis.foundry.applications.apps.FilePicker.implementation._reset();
  savedJournalEntry = globalThis.JournalEntry;
  globalThis.JournalEntry = {
    async create(data) {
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
  savedFetch = table.globals.fetch;
  fetched = [];
});
afterEach(() => { globalThis.JournalEntry = savedJournalEntry; table.globals.fetch = savedFetch; });

function stubFetch(body) {
  table.globals.fetch = vi.fn(async (_url, init) => {
    fetched.push(JSON.parse(init.body).messages[0].content);
    return { ok: false, status: 400, statusText: 'Bad Request',
      text: async () => body, json: async () => ({}), headers: new Headers() };
  });
}

async function generate() {
  const gm = table.client('gm-1');
  const generator = await gm.import('../../src/art/generator.js');
  await gm.run(() => generator.generatePortrait('npc-vance', 'connection', record(), game.settings.get(MODULE_ID, 'campaignState')));
  await table.settle();
}
const authToasts = () => table.client('gm-1').notifications.filter(n => /check your API key/i.test(n.message));

describe('a moderated 400 whose body carries digits 401 (AUTH-ERROR-SUBSTRING-MATCH)', () => {
  it('control: a Content Moderated 400 without those digits retries with the neutral prompt, no auth toast', async () => {
    stubFetch('{"error":"Content Moderated","id":"gen-99"}');
    await generate();
    expect(fetched).toHaveLength(2);
    expect(fetched[1]).not.toBe(fetched[0]);
    expect(authToasts()).toHaveLength(0);
  }, 30_000);

  it('retries with the neutral prompt and raises no permanent auth/billing toast', async () => {
    stubFetch('{"error":"Content Moderated","id":"gen-1740123"}');
    await generate();
    expect(authToasts(), 'no API key / balance toast for a 400 moderation').toHaveLength(0);
    expect(fetched, 'the neutral-prompt retry ran').toHaveLength(2);
  }, 30_000);
});
