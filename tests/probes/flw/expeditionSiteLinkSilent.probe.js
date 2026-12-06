/**
 * FLW08.2 · EXPEDITION-SITE-LINK-SILENT — fifteenth bug audit probe
 *
 * Scenario: an Undertake an Expedition hit for the unnamed destination "the gap"
 *   begins a track; the uncharted site is recorded (Actor, pin, discovery record),
 *   then the track's `siteId` write (updateTrackFields) is refused by the journal.
 * Correct: the failure is reported on the notApplied channel (the move card's
 *   "not applied" line), as the uncharted record's own failure is, so the GM knows
 *   the expedition is unlinked and Finish an Expedition will chart/dock nowhere.
 * Today:   index.js catch only does console.debug; the track has no siteId, the
 *   card says progress was marked, and nothing mentions the link.
 *
 * Real path: chat line -> real move pipeline -> applyOutcomeEffects (index.js)
 *   expeditionProgress branch -> updateTrackFields (progressTracks.js).
 */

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
const GAP      = "Archer's rendezvous — the gap";
const GAP_SITE = "Archer's Rendezvous — The Gap";
const NEW_NAME = 'Tessellate Station';
const STRONG_ACTION   = [0.15, 0.25, 0.99];   // challenge 2, 3; action die 6: a strong hit
const STRONG_PROGRESS = [0.05, 0.05];         // challenge 1, 1 against any progress: a strong hit

let table, tracksStore, scene;

let setFlagCalls = 0;
let failFrom = Infinity;   // the setFlag call number (1-based) from which the journal refuses
function makeTracksJournal() {
  return {
    id: 'tracks-journal', name: 'Starforged Progress Tracks',
    getFlag: (mod, key) => tracksStore[`${mod}.${key}`],
    setFlag: async (mod, key, value) => {
      setFlagCalls += 1;
      if (setFlagCalls >= failFrom) throw new Error('journal write refused (test fault)');
      tracksStore[`${mod}.${key}`] = structuredClone(value);
    },
  };
}
const state  = () => table.world.campaignState();
const sector = () => state().sectors.find(s => s.id === 'sec-1');
const sitePins = () => scene.notes.contents.filter(n => n.flags?.[MODULE_ID]?.siteNote);

async function say(interpretation, dice, text) {
  control.interpretation = { adds: 0, rationale: 'test', mischiefApplied: false, ...interpretation };
  control.dice = dice;
  await table.client('pl-1').chat(text, { speaker: { actor: 'pc-kira' } });
  await table.settle();
  await table.drain();
}
const setACourse = (target) => say(
  { moveId: 'set_a_course', moveName: 'Set A Course', statUsed: 'supply', moveTarget: target },
  STRONG_ACTION, 'Please set a course.');
const undertakeExpedition = (target) => say(
  { moveId: 'undertake_an_expedition', moveName: 'Undertake An Expedition', statUsed: 'wits', moveTarget: target },
  STRONG_ACTION, 'We set out for it again.');
const finishExpedition = () => say(
  { moveId: 'finish_an_expedition', moveName: 'Finish An Expedition', statUsed: null, isProgressMove: true, moveTarget: GAP },
  STRONG_PROGRESS, 'We reach the gap at last.');

/** The crew set out for the gap, reached it, and it was charted. */
async function chartTheGap() {
  await setACourse(GAP);
  await finishExpedition();
  const [site] = sector().mapData.discoveries;
  expect(site).toMatchObject({ name: GAP_SITE, type: 'uncharted', discovered: true });
  return site;
}

beforeAll(async () => { table = await simulateTable({ users: [USERS.GM, USERS.P1] }); }, 30_000);
afterAll(() => { table?.scenes.delete('scene-1'); table?.teardown(); });

beforeEach(async () => {
  control.confirmed = [];
  setFlagCalls = 0; failFrom = Infinity;
  tracksStore = { [`${MODULE_ID}.tracks`]: [] };
  await table.reset({ world: { settings: {
    chronicleAutoEntry: false, narratorSessionSummary: false,
    campaignState: {
      ...CampaignStateSchema, sessionActive: true, currentSessionId: 'sess-1', sessionNumber: 2,
      currentSceneId: 'sc-1', sceneTruths: [],
      sectors: [{ id: 'sec-1', name: 'Outlands Mark', region: 'outlands', regionLabel: 'Outlands', sceneId: 'scene-1',
        mapData: { settlements: [{ id: 'gen-B', name: 'Bleakhold', gridX: 9, gridY: 4 }], discoveries: [] } }],
      activeSectorId: 'sec-1',
      settlementIds: ['actor-bleak'], locationIds: [],
    },
  } } });
  await table.setClaudeKey('gm-1', 'sk-ant-gina');
  table.addActor({ id: 'pc-kira', name: 'Kira', ownership: { 'pl-1': 3 }, system: { momentum: { value: 2, max: 10, min: -6, resetValue: 2 }, supply: 3 } });
  table.addActor({ id: 'actor-bleak', type: 'location', name: 'Bleakhold',
    flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: 'rec-bleak', name: 'Bleakhold', sectorId: 'sec-1' } } } });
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


const allText = () => JSON.stringify(table.cards(() => true));

describe('expedition→site link write failure is reported', () => {
  it('control: with a working journal the track is linked to the recorded site', async () => {
    await undertakeExpedition(GAP);
    const open = tracksStore[`${MODULE_ID}.tracks`].filter(t => t.type === 'expedition');
    expect(open).toHaveLength(1);
    expect(open[0].siteId).toBeTruthy();
    expect(sector().mapData.discoveries).toHaveLength(1);
  }, 30_000);

  it('a refused siteId write is told to the GM (notApplied), not only console.debug', async () => {
    failFrom = 3;   // 1st setFlag creates the track, 2nd marks its progress; the 3rd (the siteId patch) is refused
    await undertakeExpedition(GAP);
    const open = tracksStore[`${MODULE_ID}.tracks`].filter(t => t.type === 'expedition');
    expect(open).toHaveLength(1);
    expect(open[0].siteId).toBeUndefined();            // the link really was lost
    expect(sector().mapData.discoveries).toHaveLength(1); // while the site was recorded
    const text = allText();
    expect(text).toMatch(/not applied/i);
    expect(text).toMatch(/expedition(\W|&#\d+;)*s? site|site link|linked to/i);
  }, 30_000);
});
