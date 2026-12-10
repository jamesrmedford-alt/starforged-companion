/**
 * STARFORGED COMPANION
 * tests/unit/cutawayDraftPlacedByItsNarration.test.js
 *
 * CUTAWAY-DRAFT-PLACED-BY-CARD-TIME — a person a narration drafted came into
 * the story in that narration's scene, not in the scene under way when their
 * draft card landed.
 *
 * Long haul 14 (explorations/long-haul-live-20261202-022144): Begin's
 * spotlight showed a quartermaster, a person not on record. The capture
 * drafts a person after the narration, and the spotlight's scene is ended
 * right after its card (sessionLifecycleDialogs.js writeSpotlightVignette);
 * the opening then starts the session's scene. A draft card that lands after
 * that was placed by the characters' scene: the quartermaster "came into the
 * story at Hollow Spire".
 *
 * The draft card carries the narration its capture read (pendingDrafts.js
 * `narrationId`), and the record files each narration in a scene. A pending
 * person is placed by that scene (whereabouts.js placeOfNarration): none for
 * a cutaway's. A row with no narration, or one the record does not hold, is
 * placed by its card's time as before (placeAtTime).
 */

/* global makeTestActor */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

vi.mock('../../src/api-proxy.js', () => ({ apiPost: vi.fn() }));

import { apiPost } from '../../src/api-proxy.js';
import { narratePacedInput } from '../../src/narration/narrator.js';
import { pendingPeopleOf, placeAtTime, placeOfNarration } from '../../src/factContinuity/whereabouts.js';
import { readRecord } from '../../src/record/read.js';
import { recordedEvent, recordSourceOf, seedSessionRecord } from '../helpers/sessionRecordSeed.js';
import { installJournalMock } from '../helpers/fullStateFixture.js';

const MODULE_ID = 'starforged-companion';
const BLEAK = { id: 'act-bleak', type: 'settlement', name: 'Bleakhold Station' };
const SPIRE = { id: 'act-spire', type: 'settlement', name: 'Hollow Spire' };
const T = 1_800_000_000_000;

const at = (k, scene, when, opts = {}) => ({ ...recordedEvent('sess-3', k, { ...opts, at: T + when }), scene });

/**
 * Session 3's Begin as the module files it: the spotlight's scene, begun with
 * cause `cutaway` at the place the characters are, its narration, its end;
 * then the opening's scene at the same place, and a beat of play at the dock.
 */
function sessionThree() {
  return [
    at('session.begun', null, 0, { d: { number: 3, table: {} } }),
    at('scene.started', 'sc-spot', 1_000, { d: { sceneId: 'sc-spot', reason: 'session_vignette', cause: 'cutaway', what: 'a cutaway', place: SPIRE } }),
    at('narration', 'sc-spot', 2_000, { ref: { nar: 'nar-spot', card: 'card-spot' }, d: { mode: 'vignette_begin' }, text: 'A quartermaster counts crates in a hold far from here.' }),
    at('scene.ended', 'sc-spot', 2_100, { d: { sceneId: 'sc-spot', turn: false } }),
    at('scene.started', 'sc-open', 2_500, { d: { sceneId: 'sc-open', reason: 'first', cause: 'session', what: 'the session begins', place: SPIRE } }),
    at('narration', 'sc-open', 4_000, { ref: { nar: 'nar-open', card: 'card-open' }, d: { mode: 'vignette_begin' }, text: 'You stand at the Hollow Spire docks.' }),
    at('frame', 'sc-open', 4_100, { ref: { nar: 'nar-open' }, d: { location: 'the Hollow Spire docks', present: ['Mira Kestrel'] } }),
    at('scene.ended', 'sc-open', 6_000, { d: { sceneId: 'sc-open', turn: true } }),
    at('scene.started', 'sc-bleak', 7_000, { d: { sceneId: 'sc-bleak', reason: 'arrival', cause: 'place', what: 'they arrive', place: BLEAK } }),
  ];
}

const readOf = () => readRecord({ session: 'campaign' }, recordSourceOf('sess-3', sessionThree(), { number: 3 }));

const draftCard = (id, when, narrationId, name, description) => ({
  id, timestamp: T + when,
  flags: { [MODULE_ID]: { draftEntityCard: true, ...(narrationId ? { narrationId } : {}), drafts: [{ index: 0, type: 'connection', name, status: 'pending', description }] } },
});

/**
 * The draft cards: the spotlight's quartermaster, landed after the opening's
 * scene began; a dockhand the opening drafted, landed after the characters
 * had left for Bleakhold; and a card with no narration, of the opening's time.
 */
const cards = () => [
  draftCard('card-q', 3_000, 'nar-spot', 'Quartermaster', 'A quartermaster counting crates in a distant hold.'),
  draftCard('card-d', 7_500, 'nar-open', 'Dockhand', 'A dockhand coiling line at the Hollow Spire docks.'),
  draftCard('card-n', 5_000, null, 'Harbour Pilot', 'A pilot waiting on the tide.'),
  draftCard('card-x', 5_200, 'nar-unknown', 'Customs Officer', 'An officer with a slate.'),
];

function seat() {
  game.actors._reset();
  for (const p of [BLEAK, SPIRE]) {
    game.actors._set(p.id, makeTestActor({ id: p.id, name: p.name, type: 'location',
      flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: `rec-${p.id}`, name: p.name } } } }));
  }
  game.actors._set('pc-mira', makeTestActor({ id: 'pc-mira', name: 'Mira Kestrel' }));
  const state = {
    currentSessionId: 'sess-3', sessionNumber: 3, currentSceneId: 'sc-bleak',
    currentLocationId: BLEAK.id, currentLocationType: 'settlement',
    settlementIds: [BLEAK.id, SPIRE.id], connectionIds: [],
    sceneTruths: [], sceneState: { bySubject: {}, sceneId: 'sc-bleak' },
    sceneFrame: { location: 'the berth, Bleakhold Station', present: ['Mira Kestrel'], sceneId: 'sc-bleak' },
  };
  game.settings._store.set(`${MODULE_ID}.campaignState`, state);
  return state;
}

describe('the record files each narration in the scene it was told in', () => {
  it('the spotlight\'s in the cutaway\'s scene, the opening\'s in the session\'s', () => {
    expect(readOf().narrationScenes).toEqual({ 'nar-spot': 'sc-spot', 'nar-open': 'sc-open' });
  });

  it('beside the sessions, so the hash the views are keyed by is unchanged', () => {
    const read = readOf();
    expect(JSON.stringify(read.sessions)).not.toContain('nar-spot');
  });
});

describe('a pending person is placed by the narration that drafted them', () => {
  beforeEach(() => { seat(); game.messages = { contents: cards() }; });

  it('the fault: by its card\'s time the spotlight\'s quartermaster is at the characters\' place', () => {
    expect(placeAtTime(readOf(), T + 3_000)).toBe('Hollow Spire');
  });

  it('by its narration, a cutaway\'s draft is given no place, however late its card landed', () => {
    expect(placeOfNarration(readOf(), 'nar-spot')).toBeNull();
  });

  it('a draft whose card landed after the scene turned is placed where its narration was told', () => {
    expect(placeAtTime(readOf(), T + 7_500)).toBe('Bleakhold Station');
    expect(placeOfNarration(readOf(), 'nar-open')).toBe('Hollow Spire');
  });

  it('a narration the record does not hold, or none, is not read: the caller falls back to the card\'s time', () => {
    expect(placeOfNarration(readOf(), 'nar-unknown')).toBeUndefined();
    expect(placeOfNarration(readOf(), null)).toBeUndefined();
    expect(placeOfNarration(null, 'nar-spot')).toBeUndefined();
    expect(placeOfNarration({ sessions: [] }, 'nar-spot')).toBeUndefined();
  });

  it('each pending person carries the narration its card names', () => {
    const byName = Object.fromEntries(pendingPeopleOf(seat()).map(p => [p.name, p.narrationId]));
    expect(byName).toEqual({ Quartermaster: 'nar-spot', Dockhand: 'nar-open', 'Harbour Pilot': null, 'Customs Officer': 'nar-unknown' });
  });
});

describe('through a paced narration', () => {
  const SIDECAR = '\n```json\n{"newTruths":[],"stateChanges":[]}\n```';
  const reply = (text) => ({ content: [{ type: 'text', text }], usage: {}, stop_reason: 'end_turn' });
  let journals;

  beforeEach(async () => {
    vi.clearAllMocks();
    journals = installJournalMock();
    await seedSessionRecord('sess-3', sessionThree(), { number: 3 });
    game.settings._store.set(`${MODULE_ID}.worldSnapshot`, false);
    game.settings._store.set(`${MODULE_ID}.claudeApiKey`, 'sk-ant-test');
    seat();
    game.messages = { contents: cards() };
    apiPost.mockImplementation(async (url, headers, body, opts) => reply(String(opts?.label ?? '').startsWith('narrator:narratePacedInput')
      ? `You shoulder your pack.${SIDECAR}` : opts?.label === 'obligationJudge' ? '{"violations":[]}' : 'Session 3.'));
  });
  afterEach(() => journals.restore());

  it('the scene block places each person by their narration\'s scene, and the spotlight\'s nowhere', async () => {
    await narratePacedInput('I shoulder my pack and look down the berth.', game.settings.get(MODULE_ID, 'campaignState'), { speakerActorId: 'pc-mira' });
    const narration = apiPost.mock.calls.find(c => c[3]?.label === 'narrator:narratePacedInput')?.[2];
    expect(narration, 'the line was narrated').toBeTruthy();
    const system = narration.system.map(b => b.text).join('\n');
    expect(system).toContain('  Not yet on record — people met;');
    // The spotlight's draft: no place, where its card's time gave the characters'.
    expect(system).toMatch(/\n {4}Quartermaster — A quartermaster counting crates in a distant hold\.?\n/);
    expect(system).not.toMatch(/Quartermaster[^\n]*came into the story/);
    // The opening's draft, landed after the journey: where the opening was told.
    expect(system).toContain('    Dockhand — A dockhand coiling line at the Hollow Spire docks; came into the story at Hollow Spire');
    // No narration on the card, or one the record does not hold: the card's time, as before.
    expect(system).toContain('    Harbour Pilot — A pilot waiting on the tide; came into the story at Hollow Spire');
    expect(system).toContain('    Customs Officer — An officer with a slate; came into the story at Hollow Spire');
  });
});
