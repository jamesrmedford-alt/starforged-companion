/**
 * STARFORGED COMPANION
 * tests/unit/spotlightToldItsPersonsPlace.test.js
 *
 * CUTAWAY-SPOTLIGHT-NOT-HELD — Begin's spotlight is told where the record
 * has the person it is about.
 *
 * The closing cutaway is told the recorded place the record has its person
 * at, and its reply is held to it (issue #415, D6). Begin's spotlight was
 * told nothing: four of its ten rows draw their subject among the
 * connections, and its request had no "where". Its request now carries one
 * sentence for a person on record (spotlightVignette.js spotlightPlaceLine):
 * a scene of the present is set at their place, a moment of the past may be
 * set where they were then.
 *
 * Told, never checked: a spotlight may be a flashback, so no reply is read
 * against it. Not measured: none of the kept spotlights showed a person on
 * record (decisions.md, the maintainer's call of 2026-12-10).
 */

/* global makeTestActor */
import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../../src/entities/faction.js', async (importOriginal) => ({ ...(await importOriginal()), listFactions: vi.fn(() => []) }));
vi.mock('../../src/world/worldJournal.js', async (importOriginal) => ({ ...(await importOriginal()), getActiveThreats: vi.fn(() => []) }));
vi.mock('../../src/session/openThreads.js', async (importOriginal) => ({ ...(await importOriginal()), tableVows: vi.fn(() => []) }));

import { listFactions } from '../../src/entities/faction.js';
import { tableVows } from '../../src/session/openThreads.js';
import { composeSpotlightScene, buildSpotlightVignetteUserMessage, spotlightPlaceLine } from '../../src/session/spotlightVignette.js';
import { obligationsFor } from '../../src/moves/contracts/obligations.js';

const MODULE_ID = 'starforged-companion';
const BLEAK = { id: 'act-bleak', type: 'settlement', name: 'Bleakhold Station' };
const SPIRE = { id: 'act-spire', type: 'settlement', name: 'Hollow Spire' };
const LINE = spotlightPlaceLine('Tamsin Okoro', 'Hollow Spire');
const draw = () => 1;

/** The characters at Bleakhold; the broker's card with her LAST KNOWN place at Hollow Spire, or none. */
function seat({ lastKnown = 'at her ledger stall on the Hollow Spire docks', second = false } = {}) {
  game.actors._reset();
  for (const p of [BLEAK, SPIRE]) {
    game.actors._set(p.id, makeTestActor({ id: p.id, name: p.name, type: 'location',
      flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: `rec-${p.id}`, name: p.name } } } }));
  }
  game.actors._set('npc-tamsin', makeTestActor({ id: 'npc-tamsin', name: 'Tamsin Okoro', type: 'character',
    flags: { [MODULE_ID]: { entityType: 'connection', connection: { _id: 'rec-tamsin', name: 'Tamsin Okoro', role: 'salvage broker', active: true,
      ...(lastKnown ? { lastKnown: { location: { value: lastKnown, sessionNum: 2 } } } : {}) } } } }));
  if (second) {
    game.actors._set('npc-doran', makeTestActor({ id: 'npc-doran', name: 'Doran Iske', type: 'character',
      flags: { [MODULE_ID]: { entityType: 'connection', connection: { _id: 'rec-doran', name: 'Doran Iske', active: true } } } }));
  }
  game.actors._set('pc-mira', makeTestActor({ id: 'pc-mira', name: 'Mira Kestrel' }));
  const state = {
    currentSessionId: 'sess-3', sessionNumber: 3, currentSceneId: null,
    currentLocationId: BLEAK.id, currentLocationType: 'settlement',
    settlementIds: [BLEAK.id, SPIRE.id], connectionIds: ['npc-tamsin', ...(second ? ['npc-doran'] : [])],
    sceneTruths: [], sceneState: { bySubject: {}, sceneId: null }, sceneFrame: null,
  };
  game.settings._store.set(`${MODULE_ID}.campaignState`, state);
  return state;
}

beforeEach(() => {
  vi.clearAllMocks();
  listFactions.mockReturnValue([]);
  tableVows.mockReturnValue([]);
  globalThis.game.users = Object.assign([], { contents: [] });
});

describe('the sentence', () => {
  it('says where a scene of the present is set, and leaves a moment of the past free', () => {
    expect(LINE).toBe('By the record Tamsin Okoro is at Hollow Spire: a scene of the present that shows them is set there, '
      + 'at a spot within Hollow Spire, not where the characters are unless that is Hollow Spire. '
      + 'A moment of the past may be set where they were then.');
  });

  it('is in the request after its MATERIAL and before how it stops; without a person, the request is as it was', () => {
    const seeds = composeSpotlightScene(seat(), { roll: 55, draw }).seeds;
    const withIt = buildSpotlightVignetteUserMessage({}, { seeds, recordedAt: { name: 'Tamsin Okoro', place: 'Hollow Spire' } });
    const without = buildSpotlightVignetteUserMessage({}, { seeds });
    expect(withIt).toContain(`\n\n${LINE}\n\nIt stops before the characters could learn of it`);
    expect(withIt.replace(`\n\n${LINE}`, '')).toBe(without);
    expect(without).not.toContain('By the record');
  });
});

describe('a spotlight about a person on record is told their place', () => {
  it('"Who is put in danger" — the broker, with the characters at Bleakhold, is at Hollow Spire', () => {
    const scene = composeSpotlightScene(seat(), { roll: 55, draw });
    expect(scene.seeds.find(s => s.slot === 'about')).toMatchObject({ result: 'Tamsin Okoro' });
    expect(scene.userMessage).toContain(LINE);
  });

  it('each row that draws among the connections tells it: 11–20, 21–30, 51–60, 91–100', () => {
    // The die's first face is the first record its row lists: with no faction on record, the broker on each.
    for (const roll of [15, 25, 55, 95]) {
      const scene = composeSpotlightScene(seat(), { roll, draw });
      expect(scene.seeds.find(s => s.slot === 'about')?.result, `roll ${roll}`).toBe('Tamsin Okoro');
      expect(scene.userMessage, `roll ${roll}`).toContain(LINE);
    }
  });

  it('a person the record has at no recorded place is told none', () => {
    const scene = composeSpotlightScene(seat({ lastKnown: null }), { roll: 55, draw });
    expect(scene.seeds.find(s => s.slot === 'about')).toMatchObject({ result: 'Tamsin Okoro' });
    expect(scene.userMessage).not.toContain('By the record');
  });

  it('the person the die picks is the one told: the second connection has no place', () => {
    const scene = composeSpotlightScene(seat({ second: true }), { roll: 55, draw: (faces) => (faces === 2 ? 2 : 1) });
    expect(scene.seeds.find(s => s.slot === 'about')).toMatchObject({ result: 'Doran Iske' });
    expect(scene.userMessage).not.toContain('By the record');
  });
});

describe('a spotlight about anything else is told no place', () => {
  it('a settlement ("The place made unsafe"), a character at the table, and a row about no one', () => {
    const settlement = composeSpotlightScene(seat(), { roll: 65, draw });
    expect(settlement.userMessage).not.toContain('By the record');
    for (const roll of [5, 85]) expect(composeSpotlightScene(seat(), { roll, draw }).userMessage, `roll ${roll}`).not.toContain('By the record');
  });
});

describe('told, never checked', () => {
  it('a set-piece\'s obligations carry no [cutaway] line for it: that one is the closing\'s', () => {
    const kinds = obligationsFor({ mode: 'set-piece', material: [], person: null, cutaway: null }).map(o => o.kind);
    expect(kinds).not.toContain('cutaway');
  });
});
