/**
 * FLW18.2 · FACTION-ATTITUDE-FREE-TEXT — fifteenth bug audit probe
 *
 * Scenario: the detection pass returns a faction stateTransition
 *   { entryType:"faction", change:"attitudeShift", newValue:<free text> }.
 *   Its prompt schema says only `"newValue": string` and never lists the
 *   hostile|neutral|allied vocabulary. The faction has an entity record
 *   (relationship open_alliance).
 * Correct: the stance either reaches the record (antagonistic for "antagonistic")
 *   or an out-of-vocabulary word is not stored as the World Journal attitude
 *   (FACTION_ATTITUDES, as the !journal parser enforces).
 * Today:   applyStateTransition → recordFactionIntelligence stores the raw
 *   string as the page attitude ("wary"), and ATTITUDE_TO_RELATIONSHIP has only
 *   hostile/neutral/allied so the record keeps open_alliance.
 *
 * Real path: entityExtractor detection → routeWorldJournalResults →
 *   applyStateTransition (worldJournal.js) → recordFactionIntelligence →
 *   applyAttitudeToFactionRecord (faction.js).
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  applyStateTransition, FACTION_ATTITUDES, JOURNAL_NAMES,
} from '../../../src/world/worldJournal.js';

const MODULE_ID = 'starforged-companion';

function makeJournal(name) {
  const pages = [];
  const journal = {
    id: `journal-${name}`, name, flags: {},
    pages: { get contents() { return pages; }, find: (fn) => pages.find(fn) },
    createEmbeddedDocuments: async (_t, docs) => {
      const created = docs.map(makePage);
      pages.push(...created);
      return created;
    },
    setFlag: async (m, k, v) => { (journal.flags[m] ??= {})[k] = v; },
    getFlag: (m, k) => journal.flags?.[m]?.[k],
  };
  return journal;
}
function makePage(doc) {
  const flags = JSON.parse(JSON.stringify(doc.flags ?? {}));
  const page = {
    id: `page-${doc.name}`, name: doc.name, type: doc.type ?? 'text', text: doc.text ?? null, flags,
    setFlag: async (m, k, v) => { (page.flags[m] ??= {})[k] = v; },
    getFlag: (m, k) => page.flags?.[m]?.[k],
    update: async (d) => Object.assign(page, d),
    delete: async () => {},
  };
  return page;
}

let journals, orig;
beforeEach(() => {
  journals = new Map();
  orig = { get: game.journal.get, getName: game.journal.getName, find: game.journal.find, create: global.JournalEntry?.create, user: game.user };
  game.journal.get = (id) => [...journals.values()].find(j => j.id === id) ?? null;
  game.journal.getName = (n) => journals.get(n) ?? null;
  game.journal.find = (fn) => [...journals.values()].find(fn) ?? null;
  global.JournalEntry = { create: async (d) => { const j = makeJournal(d.name); journals.set(d.name, j); return j; } };
  game.user = { ...(game.user ?? {}), isGM: true, name: 'Test GM' };
  ChatMessage._reset?.();
});
afterEach(() => {
  game.journal.get = orig.get; game.journal.getName = orig.getName; game.journal.find = orig.find;
  global.JournalEntry = { create: orig.create };
  game.user = orig.user;
});

function installFaction() {
  const page = {
    flags: { [MODULE_ID]: { faction: { name: 'Compact', relationship: 'open_alliance' } } },
    setFlag: async (m, k, v) => { (page.flags[m] ??= {})[k] = v; },
  };
  journals.set('entity-fac-1', { id: 'fac-1', name: 'Compact', pages: { contents: [page] }, update: async () => {} });
  return page;
}
const relationship = (page) => page.flags[MODULE_ID].faction.relationship;
const wjAttitude = () => {
  const j = journals.get(JOURNAL_NAMES.factions);
  return j.pages.contents[0].flags[MODULE_ID].faction?.attitude
    ?? Object.values(j.pages.contents[0].flags[MODULE_ID])[0]?.attitude;
};
const cs = () => ({ currentSessionId: 's1', sessionNumber: 1, factionIds: ['fac-1'] });
const shift = (newValue) => ({ entryType: 'faction', change: 'attitudeShift', name: 'Compact', newValue, summary: 'x' });

describe('FLW18.2 — detector attitudeShift with an out-of-vocabulary word', () => {
  it('control: "hostile" moves the record to antagonistic and the WJ page stores "hostile"', async () => {
    const rec = installFaction();
    await applyStateTransition(shift('hostile'), cs());
    expect(relationship(rec)).toBe('antagonistic');
    expect(wjAttitude()).toBe('hostile');
  });

  it('"wary" is not stored as the World Journal attitude', async () => {
    installFaction();
    await applyStateTransition(shift('wary'), cs());
    // Fails today: "wary"
    expect(FACTION_ATTITUDES).toContain(wjAttitude());
  });

  it('"antagonistic" reaches the record stance', async () => {
    const rec = installFaction();
    await applyStateTransition(shift('antagonistic'), cs());
    // Fails today: open_alliance
    expect(relationship(rec)).toBe('antagonistic');
  });
});
