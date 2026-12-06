/* global makeTestActor */
/**
 * FLW13.1 · ROSTER-PERSON-SEEN-BY-SHARED-WORD — fifteenth bug audit probe
 *
 * Scenario: the roster holds connection "Ilse Kestrel" (no LAST KNOWN location). The PC
 * "Mira Kestrel" is the only one in the frame `present` of the scene at Bleakhold Station.
 *
 * Correct: Ilse was never in the frame, so the record has not seen her: lastSeenWith is null,
 *   and her card carries no `lastSeen` line (decisions.md:728 fixed this for pending drafts).
 * Today:   a roster person goes through the lenient personSaidIn, which splits the name into
 *   words; "kestrel" matches the PC's surname, so Ilse is "last seen with the characters at
 *   Bleakhold Station" and her card says so.
 *
 * Real path: whereabouts.js lastSeenWith / withCardWhereabouts (called by narrator.js
 * collectEntityCards and worldSnapshot.js entityUnit), over readRecord.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { lastSeenWith, withCardWhereabouts } from '../../../src/factContinuity/whereabouts.js';
import { readRecord } from '../../../src/record/read.js';
import { recordedEvent, recordSourceOf } from '../../helpers/sessionRecordSeed.js';

const MODULE_ID = 'starforged-companion';
const BLEAK = { id: 'act-bleak', type: 'settlement', name: 'Bleakhold Station' };
const at = (session, scene, k, opts = {}) => ({ ...recordedEvent(session, k, opts), scene });

function readOf(present) {
  const events = [
    at('sess-3', null, 'session.begun', { d: { number: 3, table: {} } }),
    at('sess-3', 'sc-3', 'scene.started', { d: { sceneId: 'sc-3', reason: 'first', cause: 'first', what: 'the session begins', place: BLEAK } }),
    at('sess-3', 'sc-3', 'frame', { d: { location: 'the berth, Bleakhold Station', present } }),
  ];
  return readRecord({ session: 'campaign' }, recordSourceOf('sess-3', events, { number: 3 }));
}

function state() {
  game.actors._reset();
  game.actors._set(BLEAK.id, makeTestActor({ id: BLEAK.id, name: BLEAK.name, type: 'location',
    flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: 'rec-bleak', name: BLEAK.name } } } }));
  return {
    currentSessionId: 'sess-3', sessionNumber: 3, currentSceneId: 'sc-3',
    currentLocationId: BLEAK.id, currentLocationType: 'settlement',
    settlementIds: [BLEAK.id], connectionIds: [], sceneTruths: [], sceneState: { bySubject: {}, sceneId: 'sc-3' },
  };
}

describe('FLW13.1 roster person matched by a word shared with a PC', () => {
  beforeEach(() => { game.messages = { contents: [] }; });

  it('control: a roster person named whole in the frame is last seen there; a first name still works', () => {
    const read = readOf(['Mira Kestrel', 'Ilse Kestrel', 'Tamsin Okoro']);
    expect(lastSeenWith(read, 'Ilse Kestrel')).toMatchObject({ place: { id: BLEAK.id } });
    expect(lastSeenWith(readOf(['Mira Kestrel', 'Tamsin']), 'Tamsin Okoro')).toMatchObject({ place: { id: BLEAK.id } });
    expect(lastSeenWith(readOf(['Mira Kestrel']), 'Joss Varrow')).toBeNull();
  });

  it('Ilse Kestrel is not last seen because the PC Mira Kestrel shares her surname', () => {
    expect(lastSeenWith(readOf(['Mira Kestrel']), 'Ilse Kestrel')).toBeNull();
  });

  it('her card carries no LAST SEEN line', () => {
    const card = withCardWhereabouts({ name: 'Ilse Kestrel', role: 'Broker' }, { campaignState: state(), read: readOf(['Mira Kestrel']) });
    expect(card.lastSeen).toBeUndefined();
  });
});
