/**
 * FCA02.1 · END-SCENE-LATE-FACTS-WINDOW — fifteenth bug audit probe
 * (INCOMPLETE-FIX of issue #325 W24 END-SCENE-DROPS-CONCURRENT-FACTS)
 *
 * Scenario: a narration's sidecar persist (a campaignState chain write that
 * adds a truth to the still-current scene) is queued, and the GM ends the
 * scene. endScene's migrateLateSceneFacts re-reads the store (nothing new yet:
 * the sidecar write has not landed), then queues persistEndedScene on the same
 * chain, behind the sidecar write. The sidecar write lands and adds truth T.
 *
 * Correct: T is not lost: it is archived/migrated as lore like any scene truth,
 *   or at least kept as a session retraction / narrated truth.
 * Today:   persistEndedScene's chain turn takes sceneTruths ([]) and
 *   currentSceneId (null) from endScene's copy onto the latest store; T is in
 *   no store afterwards: not archived, not in sessionRetractions.
 *
 * Real path: endScene -> migrateLateSceneFacts (3 passes, pre-chain) ->
 * persistEndedScene -> serialiseCampaignStateWrite; sidecar via
 * applyNarratorSidecar's truths persisted on the same chain.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('../../../src/api-proxy.js', () => ({ apiPost: vi.fn(async () => ({ content: [{ type: 'text', text: '{"contradictions":[]}' }] })) }));

import { applyAsTheTable } from '../../helpers/tableFacts.js';
import { endScene } from '../../../src/factContinuity/sceneLifecycle.js';
import { serialiseCampaignStateWrite } from '../../../src/multiplayer/campaignStateChain.js';
import { sessionRetractedFacts } from '../../../src/factContinuity/retractions.js';
import { getConfirmedLore } from '../../../src/world/worldJournal.js';

const MODULE_ID = 'starforged-companion';
const KEY = `${MODULE_ID}.campaignState`;
const SESSION = 'sess-4';
const stored = () => game.settings.get(MODULE_ID, 'campaignState');

let journals, orig;
function makeJournal(name) {
  const pages = [];
  const journal = {
    id: `journal-${name}`, name, flags: {},
    pages: { get contents() { return pages; }, find: (fn) => pages.find(fn) },
    createEmbeddedDocuments: async (_type, docs) => {
      const created = docs.map(makePage); pages.push(...created); return created;
    },
    setFlag: async (mod, key, val) => { (journal.flags[mod] ??= {})[key] = val; },
    getFlag: (mod, key) => journal.flags?.[mod]?.[key],
  };
  return journal;
}
function makePage(doc) {
  const page = {
    id: `page-${doc.name}-${Math.random().toString(36).slice(2, 8)}`,
    name: doc.name, type: doc.type ?? 'text', text: doc.text ?? null,
    flags: JSON.parse(JSON.stringify(doc.flags ?? {})),
    setFlag: async (mod, key, val) => { (page.flags[mod] ??= {})[key] = val; },
    getFlag: (mod, key) => page.flags?.[mod]?.[key],
    update: async (data) => Object.assign(page, data),
    delete: async () => {},
  };
  return page;
}

beforeEach(() => {
  journals = new Map();
  orig = { get: game.journal.get, getName: game.journal.getName, find: game.journal.find, create: global.JournalEntry?.create };
  game.journal.get     = (id) => [...journals.values()].find(j => j.id === id) ?? null;
  game.journal.getName = (n) => journals.get(n) ?? null;
  game.journal.find    = (fn) => [...journals.values()].find(fn) ?? null;
  global.JournalEntry  = { create: async (data) => { const j = makeJournal(data.name); journals.set(data.name, j); return j; } };
  ChatMessage._reset();
  game.settings._store.clear();
  global.game.messages = { contents: [] };
  global.game.users = Object.assign([{ id: 'gm-1', isGM: true, active: true }], {
    get: (id) => (id === 'gm-1' ? { id: 'gm-1', isGM: true, active: true } : null),
  });
  global.game.user = global.game.users[0];
  game.settings._store.set(KEY, {
    currentSessionId: SESSION, sessionNumber: 4, currentSceneId: 'sc-1',
    sceneTruths: [], sceneState: { bySubject: {}, sceneId: 'sc-1' }, sceneFrame: null,
    xCardActive: false, xCardPlays: 0, dismissedEntities: [],
  });
});
afterEach(() => {
  game.journal.get = orig.get; game.journal.getName = orig.getName; game.journal.find = orig.find;
  global.JournalEntry = { create: orig.create };
});

const SHUTTLE = 'Took the shuttle';
const canon = () => getConfirmedLore(stored()).map(e => e.title);
const named = () => sessionRetractedFacts(stored()).map(f => `${f.label} — ${f.fact}`);

/** The store a narration's sidecar would persist: the current store plus its truth. */
function storeWithNarration() {
  const copy = JSON.parse(JSON.stringify(stored()));
  applyAsTheTable(
    `The airlock cycles.\n\`\`\`json\n${JSON.stringify({ newTruths: [{ subject: 'Kira', fact: SHUTTLE }], stateChanges: [] })}\n\`\`\``,
    copy, { narrationId: 'nar-1' },
  );
  return copy;
}

describe('END-SCENE-LATE-FACTS-WINDOW', () => {
  it('control: a narration persisted before the end starts is archived as lore', async () => {
    game.settings._store.set(KEY, storeWithNarration());
    await endScene(foundry.utils.deepClone(stored()), { reason: 'scene_command' });
    expect(canon()).toContain('Kira: Took the shuttle');
  });

  it('a sidecar write queued ahead of the end write adds a truth: it is not lost', async () => {
    let release;
    const gate = new Promise((r) => { release = r; });
    const before = JSON.parse(JSON.stringify(stored()));
    const late = storeWithNarration();
    game.settings._store.set(KEY, before);   // the narration's own write is the sidecar task below
    // The sidecar persist, already on the chain, still waiting on its round trip.
    const sidecar = serialiseCampaignStateWrite(async () => {
      await gate;
      await game.settings.set(MODULE_ID, 'campaignState', { ...foundry.utils.deepClone(stored()), sceneTruths: JSON.parse(JSON.stringify(late.sceneTruths)) });
    }, 'test sidecar');
    const ending = endScene(foundry.utils.deepClone(stored()), { reason: 'scene_command' });
    await new Promise((r) => setTimeout(r, 100));   // endScene runs to its chain write and waits there
    release();
    await sidecar;
    await ending;

    expect(stored().currentSceneId).toBeNull();
    const kept = canon().includes('Kira: Took the shuttle')
      || named().includes('Kira — Took the shuttle')
      || JSON.stringify(stored().sessionRetractions ?? null).includes(SHUTTLE);
    expect(kept, `truth lost: canon=${JSON.stringify(canon())} retractions=${JSON.stringify(stored().sessionRetractions ?? null)}`).toBe(true);
  });
});
