/* global structuredClone -- tests/setup.js */
/**
 * STARFORGED COMPANION
 * tests/unit/trackWritesSayWhatMadeThem.test.js
 *
 * Known-issues RECORD-BY-GAPS — overhaul 4, D12: every move-only state event
 * on the session record names what made it (`d.by`). Four writes set none:
 * the suffer dialog's choice marks, the payoff Retry's deepen, an asset
 * rider's track adjust and an expedition's recommit. And under them, a hop
 * the record lost for every caller: `adjustProgressById` (and so
 * `markProgressById`) and `completeProgressTrack` took a `by` and never passed
 * it to the save — the repo's two "known" lint warnings — so the pipeline's
 * own marks and closes, which pass theirs, were recorded with none.
 *
 * Nothing reads `by.move` yet (a view reads `by: "hand"` alone, phrasing.js
 * didText); these are its writes. Through the real writers on a booted table
 * with live documents, read at the session's stored record.
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';

const control = vi.hoisted(() => ({ interpretation: null, dice: [], abilities: [], riders: [] }));
vi.mock('../../src/pacing/router.js', async (importOriginal) => ({
  ...(await importOriginal()),
  routePacedInput: vi.fn(async () => ({ runMove: true, decision: 'MOVE', suggestedMove: null })),
}));
vi.mock('../../src/moves/interpreter.js', async (importOriginal) => ({
  ...(await importOriginal()),
  interpretMove: vi.fn(async (text) => ({ ...control.interpretation, playerNarration: text, inputMethod: 'chat' })),
}));
vi.mock('../../src/moves/abilityScanner.js', async (importOriginal) => ({
  ...(await importOriginal()), scanForApplicableAbilities: vi.fn(async () => structuredClone(control.abilities)),
}));
vi.mock('../../src/moves/consequenceRiders.js', async (importOriginal) => ({
  ...(await importOriginal()), extractRiders: vi.fn(async () => structuredClone(control.riders)),
}));
vi.mock('../../src/ui/settingsPanel.js', async (importOriginal) => ({
  ...(await importOriginal()), confirmInterpretation: vi.fn(async () => true),
}));
vi.mock('../../src/moves/resolver.js', async (importOriginal) => {
  const original = await importOriginal();
  return { ...original, resolveMove: vi.fn((...args) => {
    const dice = vi.spyOn(Math, 'random');
    for (const d of control.dice) dice.mockReturnValueOnce(d);
    try { return original.resolveMove(...args); } finally { dice.mockRestore(); }
  }) };
});

import { simulateTable, USERS, MODULE_ID } from '../helpers/multiClient.js';
import { withLiveDocuments } from '../helpers/liveDocuments.js';
import { scriptClaude } from '../helpers/faults.js';
import { CampaignStateSchema } from '../../src/schemas.js';
import { JOURNAL_NAMES } from '../../src/world/worldJournal.js';

const SESSION = 'sess-12';
const REPLY = 'The work goes on.\n```json\n{"newTruths":[],"stateChanges":[]}\n```';
// challenge 3, 4; action die 6: a strong hit
const STRONG = [0.25, 0.35, 0.9];
// a progress roll's challenge dice 9, 10: a miss below nine boxes
const PROGRESS_MISS = [0.85, 0.95];

let table;
const gm = () => table.client('gm-1');

beforeAll(async () => {
  table = withLiveDocuments(await simulateTable({ users: [USERS.GM, USERS.P1] }));
}, 30_000);
afterAll(() => table?.teardown());

beforeEach(async () => {
  control.abilities = [];
  control.riders = [];
  await table.reset({ world: { settings: {
    chronicleAutoEntry: false, narratorSessionSummary: false, combatTrackerEnabled: false,
    campaignState: { ...CampaignStateSchema, sessionActive: true, currentSessionId: SESSION, sessionStartedId: SESSION, sessionNumber: 12,
      currentSceneId: 'sc-1', sceneTruths: [], connectionIds: ['npc-rook'] },
  } } });
  (await gm().import('../../src/record/record.js'))._resetRecordForTests();
  await table.setClaudeKey('gm-1', 'sk-ant-test');
  table.addActor({ id: 'pc-kira', name: 'Kira', type: 'character', ownership: { 'pl-1': 3 },
    system: { momentum: { value: 2, max: 10, min: -6, resetValue: 2 }, edge: 2, iron: 2, wits: 2 } });
  scriptClaude(table, { fallback: () => REPLY });
});

async function settled() {
  await table.settle(); await table.drain();
  const { recordSettled } = await gm().import('../../src/record/record.js');
  await gm().run(() => recordSettled());
  await table.settle();
}
function stored() {
  const page = table.journal.contents.find(j => j.name === JOURNAL_NAMES.sessionLog)?.pages.contents
    .find(p => p.flags?.[MODULE_ID]?.sessionRecord?.sessionId === SESSION);
  return Object.values(page?.flags?.[MODULE_ID]?.sessionRecord?.events ?? {});
}
const madeBy = (kind) => stored().filter(e => e.k === kind).map(e => e.d.by ?? null);
async function addTrack(data) {
  const store = await gm().import('../../src/ui/progressTracks.js');
  const track = await gm().run(() => store.addProgressTrack({ rank: 'dangerous', ...data }));
  await settled();
  return track;
}

describe('RECORD-BY-GAPS — what made a track write reaches the record', () => {
  it('a move\'s own mark and close carry its `by` — markProgressById, adjustProgressById and completeProgressTrack drop it no more', async () => {
    const fight = await addTrack({ label: 'The Ashen Wake', type: 'combat' });
    const store = await gm().import('../../src/ui/progressTracks.js');
    await gm().run(async () => {
      await store.markProgressById(fight.id, 1, { by: { move: 'strike', res: 'res-strike' } });
      await store.completeProgressTrack(fight.id, { by: { move: 'take_decisive_action', res: 'res-tda' } });
    });
    await settled();
    expect(madeBy('progress.marked')).toEqual([{ move: 'strike', res: 'res-strike' }]);          // was: null
    expect(madeBy('track.ended')).toEqual([{ move: 'take_decisive_action', res: 'res-tda' }]);   // was: null
  }, 30_000);

  it('a suffer card\'s pick of Mark progress: the mark is the card\'s move\'s', async () => {
    const fight = await addTrack({ label: 'The Ashen Wake', type: 'combat' });
    const { postSufferChoiceCard } = await gm().import('../../src/moves/sufferCard.js');
    // Gain Ground's weak hit, as the move's record posts its choice card (persistResolution.js).
    await gm().run(() => postSufferChoiceCard({
      sufferPrompt: { kind: 'enumerated', multi: 1, options: [{ label: 'Mark progress', combatProgress: 1 }, { label: '+2 momentum', momentum: 2 }] },
      actor: game.actors.get('pc-kira'), executorOpts: { combatTrackId: fight.id }, moveId: 'gain_ground', resolutionId: 'res-gg',
    }));
    await settled();
    const card = table.cards(f => f.sufferCard && f.sufferPrompt).at(-1);
    await table.client('pl-1').click(card._id, '[data-action="sf-suffer-pick"]', { index: 0 });
    await settled();
    expect(madeBy('progress.marked')).toEqual([{ move: 'gain_ground', res: 'res-gg' }]);          // was: null
  }, 30_000);

  it('an asset\'s rider on a move: its mark of the open track is the move\'s', async () => {
    const expedition = await addTrack({ label: 'The Drift', type: 'expedition' });
    control.abilities = [{ key: 'asset-eye:0', assetName: 'Sharp Eye', abilityName: '', adds: 0 }];
    control.riders = [{ key: 'asset-eye:0', assetName: 'Sharp Eye', abilityName: '', riders: [
      { condition: 'hit', resource: 'progress', amount: 1, optional: false, label: 'mark progress' },
    ] }];
    control.interpretation = { moveId: 'face_danger', moveName: 'Face Danger', statUsed: 'edge', adds: 0, moveTarget: null,
      rationale: 'test', mischiefApplied: false };
    control.dice = STRONG;
    await table.client('pl-1').chat('I thread the drift between the wrecks.', { speaker: { actor: 'pc-kira' } });
    await settled();
    const move = stored().find(e => e.k === 'move.resolved' && e.d.moveId === 'face_danger');
    expect(move?.d.outcome, 'setup: a strong hit').toBe('strong_hit');
    expect(stored().filter(e => e.k === 'progress.marked' && e.ref.track === expedition.id).map(e => e.d.by ?? null))
      .toEqual([{ move: 'face_danger', res: move.ref.res }]);                                       // was: null
  }, 30_000);

  it('an expedition\'s recommit, from its Finish an Expedition miss: the clear is that miss\'s', async () => {
    const expedition = await addTrack({ label: 'The Drift', type: 'expedition' });
    const store = await gm().import('../../src/ui/progressTracks.js');
    await gm().run(() => store.updateTrackFields(expedition.id, { ticks: 24 }));
    await settled();
    control.interpretation = { moveId: 'finish_an_expedition', moveName: 'Finish an Expedition', statUsed: null, adds: 0,
      moveTarget: 'The Drift', moveTargetId: expedition.id, rationale: 'test', mischiefApplied: false };
    control.dice = PROGRESS_MISS;
    await table.client('pl-1').chat('We push for the end of the Drift.', { speaker: { actor: 'pc-kira' } });
    await settled();
    const miss = stored().find(e => e.k === 'move.resolved' && e.d.moveId === 'finish_an_expedition');
    expect(miss?.d.outcome, 'setup: a miss').toBe('miss');
    const offer = table.cards(f => f.recommitOfferCard).at(-1);
    expect(offer?.flags[MODULE_ID].resolutionId, 'the offer names the miss it is for').toBe(miss.ref.res);
    await table.client('pl-1').click(offer._id, '[data-action="sf-recommit"]');
    await settled();
    const cleared = stored().filter(e => e.k === 'progress.marked' && e.ref.track === expedition.id).at(-1);
    expect(cleared.d.to, 'the recommit cleared boxes').toBeLessThan(24);
    expect(cleared.d.by).toEqual({ move: 'finish_an_expedition', res: miss.ref.res });              // was: none
  }, 30_000);

  it('the payoff Retry\'s deepen is the move its step was made for', async () => {
    table.addActor({ id: 'npc-rook', name: 'Rook', flags: { [MODULE_ID]: {
      entityType: 'connection',
      connection: { _id: 'npc-rook', name: 'Rook', rank: 'dangerous', relationshipTicks: 0, bonded: false, active: true, history: [] },
    } } });
    table.addItem('pc-kira', { id: 'v-archive', name: 'Find the archive', type: 'progress',
      system: { subtype: 'vow', rank: 'dangerous', current: 40, completed: true },
      flags: { [MODULE_ID]: { vowId: 'vid-archive', linkedConnectionName: 'Rook' } } });
    // The connection's write is refused once: the fulfilment's deepen goes to the GMs' card.
    let refused = false;
    table.interceptWrites((w) => {
      if (refused || w.kind !== 'actor.update' || w.id !== 'npc-rook') return undefined;
      refused = true;
      return new Error('refused by the test');
    });
    const { payFulfilledVowNative } = await gm().import('../../src/index.js');
    await gm().run(() => payFulfilledVowNative('Find the archive', 'strong_hit', { actorId: 'pc-kira' }));
    await settled();
    const card = table.cards(f => f.payoffFailureCard).at(-1);
    expect(card?.flags[MODULE_ID].steps.find(s => s.step === 'deepen')?.by, 'the step keeps what it was made for')
      .toEqual({ move: 'fulfill_your_vow', res: null });
    gm().click(card._id, '[data-action="sf-payoff-retry"]');
    await settled();
    expect(madeBy('connection.developed')).toEqual([{ move: 'fulfill_your_vow', res: null }]);    // was: none
  }, 30_000);
});
