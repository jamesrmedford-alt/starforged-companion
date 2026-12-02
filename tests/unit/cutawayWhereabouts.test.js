/**
 * STARFORGED COMPANION
 * tests/unit/cutawayWhereabouts.test.js
 *
 * Issue #415, slice 1 (CUTAWAY-FILES-LAST-SEEN) — a cutaway moves no one.
 *
 * Long haul 14 (explorations/long-haul-live-20261202-022144): session 2 met
 * the broker at Hollow Spire, travelled to Bleakhold Station, and closed on a
 * cutaway (a45) that showed her alone — "Tamsin Okoro sits in a comms center";
 * its fact block: location "a comms center", present ["Tamsin Okoro
 * (she/her)"]. A cutaway's scene is recorded with the place the characters
 * are at, so the record's latest frame naming her was at Bleakhold: her card
 * read "LAST SEEN with the characters (the session record): at Hollow Spire
 * (Session 2)" in a45's own request and "at Bleakhold Station (Session 2)"
 * from a47 on, and session 3's 27 narrations of play stood at her stall on
 * Bleakhold's dock. Nobody travelled.
 *
 * The same reading placed people a cutaway drafted: the opening spotlight's
 * quartermaster "came into the story at Hollow Spire" (long haul 14), and an
 * earlier round's was "last with the characters at Hollow Spire".
 *
 * The three readers of the record's frames that say who was with the
 * characters, and where, now pass over a cutaway's scene: lastSeenWith,
 * departedWith and placeAtTime (whereabouts.js cutawayScene).
 */

/* global makeTestActor */
import { describe, it, expect, beforeEach } from 'vitest';
import { lastSeenWith, whereaboutsOf, withCardWhereabouts, departedWith, placeAtTime } from '../../src/factContinuity/whereabouts.js';
import { readRecord } from '../../src/record/read.js';
import { recordedEvent, recordSourceOf } from '../helpers/sessionRecordSeed.js';

const MODULE_ID = 'starforged-companion';
const BLEAK = { id: 'act-bleak', type: 'settlement', name: 'Bleakhold Station' };
const SPIRE = { id: 'act-spire', type: 'settlement', name: 'Hollow Spire' };
const T = 1_800_000_000_000;

const at = (session, scene, k, t, opts = {}) => ({ ...recordedEvent(session, k, { ...opts, at: T + t }), scene });

/**
 * Session 2 as long haul 14 played it: the broker met at Hollow Spire, the
 * characters at Bleakhold without her, then the closing cutaway — its own
 * scene, begun with cause `cutaway` and filed with the characters' place.
 * `cutaway: false` leaves the cutaway out (the control).
 */
function sessionTwo({ cutaway = true } = {}) {
  return [
    at('sess-2', null, 'session.begun', 0, { d: { number: 2, table: {} } }),
    at('sess-2', 'sc-2a', 'scene.started', 1_000, { d: { sceneId: 'sc-2a', reason: 'first', cause: 'first', what: 'the session begins', place: SPIRE } }),
    at('sess-2', 'sc-2a', 'frame', 2_000, { d: { location: 'the ledger stall on the Hollow Spire docks', present: ['Mira Kestrel', 'Tamsin Okoro (she/her)'] } }),
    at('sess-2', 'sc-2a', 'scene.ended', 3_000, { d: { sceneId: 'sc-2a', turn: true } }),
    at('sess-2', 'sc-2b', 'scene.started', 4_000, { d: { sceneId: 'sc-2b', reason: 'place', cause: 'place', what: 'a new place', place: BLEAK } }),
    at('sess-2', 'sc-2b', 'frame', 5_000, { d: { location: 'the Kobayashi IV\'s berth, Bleakhold Station', present: ['Mira Kestrel (she/her)', 'a dockhand'] } }),
    at('sess-2', 'sc-2b', 'scene.ended', 6_000, { d: { sceneId: 'sc-2b', turn: false } }),
    ...(cutaway ? [
      at('sess-2', 'sc-2c', 'scene.started', 7_000, { d: { sceneId: 'sc-2c', reason: 'session_vignette', cause: 'cutaway', what: 'a cutaway', place: BLEAK } }),
      at('sess-2', 'sc-2c', 'narration', 8_000, { ref: { nar: 'nar-close', card: 'card-close' }, d: { mode: 'vignette_close' }, text: 'Tamsin Okoro sits in a comms center.' }),
      at('sess-2', 'sc-2c', 'frame', 8_500, { ref: { nar: 'nar-close' }, d: { location: 'a comms center', present: ['Tamsin Okoro (she/her)', 'a woman in a patched coat'] } }),
      at('sess-2', 'sc-2c', 'scene.ended', 9_000, { d: { sceneId: 'sc-2c', turn: false } }),
    ] : []),
  ];
}

/** Session 3's opening at Bleakhold, without her — or no session 3 yet (`three: false`: the record stops at the cutaway). */
function readOf({ cutaway = true, three = true } = {}) {
  const two = recordSourceOf('sess-2', sessionTwo({ cutaway }), { number: 2 });
  if (!three) return readRecord({ session: 'campaign' }, two);
  const source = recordSourceOf('sess-3', [
    at('sess-3', null, 'session.begun', 20_000, { d: { number: 3, table: {} } }),
    at('sess-3', 'sc-3', 'scene.started', 21_000, { d: { sceneId: 'sc-3', reason: 'first', cause: 'session', what: 'the session begins', place: BLEAK } }),
    at('sess-3', 'sc-3', 'frame', 22_000, { d: { location: 'harbourmaster\'s window, docking ring, Bleakhold Station', present: ['Mira Kestrel (she/her)'] } }),
  ], { number: 3 });
  source.pages.unshift({ ...two.pages[0], createdAt: 0 });
  return readRecord({ session: 'campaign' }, source);
}

function seat() {
  game.actors._reset();
  for (const p of [BLEAK, SPIRE]) {
    game.actors._set(p.id, makeTestActor({ id: p.id, name: p.name, type: 'location',
      flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: `rec-${p.id}`, name: p.name } } } }));
  }
  game.actors._set('npc-tamsin', makeTestActor({ id: 'npc-tamsin', name: 'Tamsin Okoro', type: 'character',
    flags: { [MODULE_ID]: { entityType: 'connection', connection: { _id: 'rec-tamsin', name: 'Tamsin Okoro', role: 'Broker', active: true } } } }));
  game.actors._set('pc-mira', makeTestActor({ id: 'pc-mira', name: 'Mira Kestrel' }));
  const state = {
    currentSessionId: 'sess-3', sessionNumber: 3, currentSceneId: 'sc-3',
    currentLocationId: BLEAK.id, currentLocationType: 'settlement',
    settlementIds: [BLEAK.id, SPIRE.id], connectionIds: ['npc-tamsin'],
    sceneTruths: [], sceneState: { bySubject: {}, sceneId: 'sc-3' },
    sceneFrame: { location: 'harbourmaster\'s window, docking ring, Bleakhold Station', present: ['Mira Kestrel'], sceneId: 'sc-3' },
  };
  game.settings._store.set(`${MODULE_ID}.campaignState`, state);
  return state;
}

describe('the record marks the closing cutaway as the module files it', () => {
  it('its scene is begun with cause `cutaway`, at the place the characters are, and its beat is of kind `cutaway`', () => {
    const two = readOf().sessions.find(s => s.number === 2);
    const scene = two.scenes.find(sc => sc.sceneId === 'sc-2c');
    expect(scene).toMatchObject({ cause: 'cutaway', place: { name: 'Bleakhold Station' } });
    expect(scene.last).toMatchObject({ location: 'a comms center', present: ['Tamsin Okoro (she/her)', 'a woman in a patched coat'] });
    expect(two.beats.find(b => b.scene === 'sc-2c')).toMatchObject({ kind: 'cutaway' });
  });
});

describe('a cutaway moves no one: where the record last had a person with the characters', () => {
  beforeEach(() => seat());

  it('the broker shown alone in the closing cutaway was last with the characters at Hollow Spire', () => {
    expect(lastSeenWith(readOf(), 'Tamsin Okoro')).toMatchObject({ place: { id: SPIRE.id, name: 'Hollow Spire' }, session: 2, sceneId: 'sc-2a' });
  });

  it('control: without the cutaway the reading is the same, so the cutaway changes nothing', () => {
    expect(lastSeenWith(readOf({ cutaway: false }), 'Tamsin Okoro')).toEqual(lastSeenWith(readOf(), 'Tamsin Okoro'));
  });

  it('her whereabouts, and the line her card carries, stay Hollow Spire', () => {
    const state = seat();
    expect(whereaboutsOf({ name: 'Tamsin Okoro', entityId: 'npc-tamsin' }, { campaignState: state, read: readOf() }))
      .toMatchObject({ placeId: SPIRE.id, placeName: 'Hollow Spire', from: 'record', session: 2 });
    const card = { _id: 'rec-tamsin', name: 'Tamsin Okoro', actorId: 'npc-tamsin' };
    expect(withCardWhereabouts(card, { campaignState: state, read: readOf() }).lastSeen).toEqual({ place: { name: 'Hollow Spire' }, session: 2 });
  });

  it('someone only a cutaway showed was never with the characters', () => {
    expect(lastSeenWith(readOf(), 'a woman in a patched coat', { exact: true })).toBeNull();
  });

  it('a played scene still counts: the dockhand at the berth was last with them at Bleakhold', () => {
    expect(lastSeenWith(readOf(), 'a dockhand', { exact: true })).toMatchObject({ place: { name: 'Bleakhold Station' }, session: 2, sceneId: 'sc-2b' });
  });
});

describe('a cutaway moves no one: the two other readers of who was where', () => {
  it('who the characters set out with is read from the last played scene, not from a cutaway after it', () => {
    expect(departedWith(readOf({ three: false }))).toEqual(['Mira Kestrel (she/her)', 'a dockhand']);
  });

  it('a person drafted while a cutaway was under way is given no place: the cutaway was not where the characters were', () => {
    expect(placeAtTime(readOf(), T + 8_200)).toBeNull();
  });

  it('control: a person drafted in a played scene came into the story at that scene\'s place', () => {
    expect(placeAtTime(readOf(), T + 2_500)).toBe('Hollow Spire');
    expect(placeAtTime(readOf(), T + 5_500)).toBe('Bleakhold Station');
  });
});
