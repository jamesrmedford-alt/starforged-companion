/**
 * FLW08.3 · COURSE-REROUTED-NOT-ON-UPGRADE — fifteenth bug audit probe
 *
 * Scenario: an unexplored vault "The Sunken Vaults" is on the map. A player
 * sets a course for "the expedition to the Sunken": no charted place, so the
 * pipeline reads it as Undertake an Expedition (courseRerouted). A hit asks
 * the site ladder AS THE COURSE DID, without journey words, so it records a
 * new destination (pinned by expeditionJourneyWordsLinkTheSite.test.js).
 * This roll is a MISS and the player burns momentum to a strong hit.
 *
 * Correct: the upgraded result begins the expedition exactly as a direct hit
 *   would: a new uncharted destination, the vault not linked.
 * Today:   the card's `move` context does not carry courseRerouted, so the
 *   upgrade's resolution lacks it, index.js sets journeyWords = true, and the
 *   expedition is linked to the vault and no destination is recorded.
 *
 * Real path: chat line -> movePipeline (rerouteUnchartedCourse) -> move card
 * burn state -> sf-burn-momentum -> resultUpgrade.applyUpgradedOutcomeEffects
 * -> index.js applyOutcomeEffects (journeyWords).
 */

/* global structuredClone */
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';

const control = vi.hoisted(() => ({ interpretation: null, dice: [], confirmed: [] }));
vi.mock('../../../src/pacing/router.js', async (original) => ({
  ...(await original()),
  routePacedInput: vi.fn(async () => ({ runMove: true, decision: 'MOVE', suggestedMove: null })),
}));
vi.mock('../../../src/moves/interpreter.js', async (original) => ({
  ...(await original()),
  interpretMove: vi.fn(async (text) => ({ ...control.interpretation, playerNarration: text, inputMethod: 'chat' })),
}));
vi.mock('../../../src/moves/abilityScanner.js', async (original) => ({
  ...(await original()), scanForApplicableAbilities: vi.fn(async () => []),
}));
vi.mock('../../../src/ui/settingsPanel.js', async (original) => ({
  ...(await original()),
  confirmInterpretation: vi.fn(async (interp) => { control.confirmed.push(structuredClone(interp)); return true; }),
  getMischiefDial: vi.fn(() => 'balanced'),
}));
vi.mock('../../../src/moves/resolver.js', async (original) => {
  const real = await original();
  return { ...real, resolveMove: vi.fn((...args) => {
    const rng = vi.spyOn(Math, 'random');
    for (const d of control.dice) rng.mockReturnValueOnce(d);
    try { return real.resolveMove(...args); } finally { rng.mockRestore(); }
  }) };
});

import { simulateTable, USERS, MODULE_ID } from '../../helpers/multiClient.js';
import { scriptClaude } from '../../helpers/faults.js';
import { CampaignStateSchema } from '../../../src/schemas.js';

const REPLY = 'The stars wheel past.\n```json\n{"newTruths":[],"stateChanges":[]}\n```';
const VAULT = 'The Sunken Vaults';
const LABEL = 'the expedition to the Sunken';
const STRONG = [0.15, 0.25, 0.99];   // challenge 2, 3; action 6 + supply 3: strong hit
const MISS   = [0.75, 0.75, 0.0];    // challenge 8, 8; action 1 + supply 3 = 4: a miss; momentum 9 burns it to a strong hit
const BURN   = '[data-action="sf-burn-momentum"]';

let table, tracksStore, scene;

function makeTracksJournal() {
  return {
    id: 'tracks-journal', name: 'Starforged Progress Tracks',
    getFlag: (mod, key) => tracksStore[`${mod}.${key}`],
    setFlag: async (mod, key, value) => { tracksStore[`${mod}.${key}`] = structuredClone(value); },
  };
}
const state  = () => table.world.campaignState();
const sector = () => state().sectors.find(s => s.id === 'sec-1');
const vault  = () => sector().mapData.discoveries.find(d => d.id === 'site-vault');
const expeditions = () => tracksStore[`${MODULE_ID}.tracks`].filter(t => t.type === 'expedition');

async function setACourse(dice) {
  control.interpretation = { adds: 0, rationale: 'test', mischiefApplied: false,
    moveId: 'set_a_course', moveName: 'Set A Course', statUsed: 'supply', moveTarget: LABEL };
  control.dice = dice;
  await table.client('pl-1').chat('Please set a course.', { speaker: { actor: 'pc-kira' } });
  await table.settle();
  await table.drain();
  return table.cards(f => f.moveResolution).at(-1);
}

beforeAll(async () => { table = await simulateTable({ users: [USERS.GM, USERS.P1] }); }, 30_000);
afterAll(() => { table?.scenes.delete('scene-1'); table?.teardown(); });

beforeEach(async () => {
  control.confirmed = [];
  tracksStore = { [`${MODULE_ID}.tracks`]: [] };
  await table.reset({ world: { settings: {
    chronicleAutoEntry: false, narratorSessionSummary: false,
    campaignState: {
      ...CampaignStateSchema, sessionActive: true, currentSessionId: 'sess-1', sessionNumber: 2,
      currentSceneId: 'sc-1', sceneTruths: [],
      sectors: [{ id: 'sec-1', name: 'Outlands Mark', region: 'outlands', regionLabel: 'Outlands', sceneId: 'scene-1',
        mapData: { settlements: [{ id: 'gen-V', name: 'Port Vigil', gridX: 3, gridY: 2 }],
          discoveries: [{ id: 'site-vault', name: VAULT, type: 'vault', discovered: false, actorId: 'actor-vault', gridX: 6, gridY: 6 }] } }],
      activeSectorId: 'sec-1',
      settlementIds: ['actor-vigil'], locationIds: ['actor-vault'],
      currentLocationId: 'actor-vigil', currentLocationType: 'settlement',
    },
  } } });
  await table.setClaudeKey('gm-1', 'sk-ant-gina');
  table.addActor({ id: 'pc-kira', name: 'Kira', ownership: { 'pl-1': 3 }, items: { contents: [] },
    system: { momentum: { value: 9, max: 10, min: -6, resetValue: 2 }, supply: 3 } });
  table.addActor({ id: 'actor-vigil', type: 'location', name: 'Port Vigil',
    flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: 'rec-vigil', name: 'Port Vigil', sectorId: 'sec-1' } } } });
  table.addActor({ id: 'actor-vault', type: 'location', name: VAULT,
    flags: { [MODULE_ID]: { entityType: 'location', location: { _id: 'rec-vault', name: VAULT, type: 'vault', status: 'unexplored', sectorId: 'sec-1' } } } });
  table.journal._set(makeTracksJournal());
  scene = {
    id: 'scene-1', grid: { size: 100 }, flags: { [MODULE_ID]: { sectorScene: true, sectorId: 'sec-1' } },
    dimensions: { sceneX: 200, sceneY: 200, sceneWidth: 1792, sceneHeight: 1024 },
    notes: { contents: [] }, drawings: { contents: [] }, tokens: { contents: [] },
    createEmbeddedDocuments: vi.fn(async (type, data) => {
      const docs = data.map((d, i) => ({ id: `${type}-${scene.notes.contents.length + i}`, ...d,
        update: vi.fn(async function (patch) { Object.assign(this, patch); }) }));
      if (type === 'Note') scene.notes.contents.push(...docs);
      if (type === 'Drawing') scene.drawings.contents.push(...docs);
      return docs;
    }),
  };
  table.scenes.set('scene-1', scene);
  scriptClaude(table, { fallback: () => REPLY });
});

describe('FLW08.3 COURSE-REROUTED-NOT-ON-UPGRADE', () => {
  it('control: a rerouted course that HITS asks as the course did — a new destination, the vault not linked', async () => {
    await setACourse(STRONG);

    expect(control.confirmed.at(-1)).toMatchObject({ moveId: 'undertake_an_expedition' });
    expect(expeditions()).toHaveLength(1);
    expect(sector().mapData.discoveries.map(d => d.name)).toEqual([VAULT, 'Expedition to the Sunken']);
    expect(expeditions()[0].siteId).not.toBe('site-vault');
  }, 30_000);

  it('a rerouted course that MISSES and is burned to a strong hit begins its expedition as a hit would', async () => {
    const card = await setACourse(MISS);
    expect(control.confirmed.at(-1)).toMatchObject({ moveId: 'undertake_an_expedition' });
    expect(card.flags[MODULE_ID].burn, 'a burn is offered (setup)').toBeTruthy();
    expect(expeditions(), 'a miss begins no expedition (setup)').toHaveLength(0);

    await table.client('pl-1').click(card._id, BURN);
    await table.settle();
    await table.drain();

    expect(expeditions(), 'the upgrade began the expedition (setup)').toHaveLength(1);
    expect(sector().mapData.discoveries.map(d => d.name)).toEqual([VAULT, 'Expedition to the Sunken']);
    expect(expeditions()[0].siteId).not.toBe('site-vault');
    expect(vault().discovered).toBe(false);
  }, 30_000);
});
