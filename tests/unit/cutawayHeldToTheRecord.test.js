/**
 * STARFORGED COMPANION
 * tests/unit/cutawayHeldToTheRecord.test.js
 *
 * Issue #415, slice 1, decision D6 — a closing cutaway shows a person where
 * the record has them.
 *
 * With a LAST KNOWN spot on their card the closing's "Where they are" was
 * that spot. With none it rolled a settlement zone and named no settlement:
 *   - long haul 14 (long-haul-live-20261202-022144, a45): "Where Tamsin Okoro
 *     is — Settlement zone + area: Comms center"; its fact block's location
 *     was "a comms center", with the record's last place for her Hollow Spire;
 *   - round 6 (long-haul-live-20261125-232143, a96): "Operating room", told as
 *     "a surgical bay on a station other than Hollow Spire".
 *
 * Now the closing reads the recorded place the record has its person at
 * (whereabouts.js cutawayPlaceOf): the rolled zone is said to be in it, one
 * sentence says the cutaway is there (obligations.js cutawayPlaceLine), and
 * the reply's "location" is read against it before the narration posts
 * (checks.js cutawayViolations — asked once more).
 */

/* global makeTestActor */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('../../src/api-proxy.js', () => ({ apiPost: vi.fn() }));

import { apiPost } from '../../src/api-proxy.js';
import { cutawayPlaceOf } from '../../src/factContinuity/whereabouts.js';
import { readRecord } from '../../src/record/read.js';
import { rollClosingSeeds, recordSeed, formatMaterial } from '../../src/session/sceneSeeds.js';
import { buildEndSessionVignetteUserMessage, composeClosingScene } from '../../src/session/endSessionVignette.js';
import { obligationsFor, cutawayPlaceLine } from '../../src/moves/contracts/obligations.js';
import { cutawayViolations, certainViolations } from '../../src/moves/contracts/checks.js';
import { narrateSessionVignette } from '../../src/narration/narrator.js';
import { framedAtThePlace } from '../../src/factContinuity/sceneLifecycle.js';
import { recordedEvent, recordSourceOf, seedSessionRecord } from '../helpers/sessionRecordSeed.js';
import { installJournalMock } from '../helpers/fullStateFixture.js';

const MODULE_ID = 'starforged-companion';
const BLEAK = { id: 'act-bleak', type: 'settlement', name: 'Bleakhold Station' };
const SPIRE = { id: 'act-spire', type: 'settlement', name: 'Hollow Spire' };
const LINE = cutawayPlaceLine('Tamsin Okoro', 'Hollow Spire');

const at = (session, scene, k, opts = {}) => ({ ...recordedEvent(session, k, opts), scene });

/** Session 2: the broker met at Hollow Spire, then the characters at Bleakhold without her. */
function sessionTwo() {
  return [
    at('sess-2', null, 'session.begun', { d: { number: 2, table: {} } }),
    at('sess-2', 'sc-2a', 'scene.started', { d: { sceneId: 'sc-2a', reason: 'first', cause: 'first', what: 'the session begins', place: SPIRE } }),
    at('sess-2', 'sc-2a', 'frame', { d: { location: 'the ledger stall on the Hollow Spire docks', present: ['Mira Kestrel', 'Tamsin Okoro (she/her)'] } }),
    at('sess-2', 'sc-2a', 'scene.ended', { d: { sceneId: 'sc-2a', turn: true } }),
    at('sess-2', 'sc-2b', 'scene.started', { d: { sceneId: 'sc-2b', reason: 'place', cause: 'place', what: 'a new place', place: BLEAK } }),
    at('sess-2', 'sc-2b', 'frame', { d: { location: 'harbourmaster\'s window, docking ring', present: ['Mira Kestrel (she/her)'] } }),
  ];
}

function readOf() {
  return readRecord({ session: 'campaign' }, recordSourceOf('sess-2', sessionTwo(), { number: 2 }));
}

function seat({ lastKnown = null } = {}) {
  game.actors._reset();
  for (const p of [BLEAK, SPIRE]) {
    game.actors._set(p.id, makeTestActor({ id: p.id, name: p.name, type: 'location',
      flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: `rec-${p.id}`, name: p.name } } } }));
  }
  game.actors._set('npc-tamsin', makeTestActor({ id: 'npc-tamsin', name: 'Tamsin Okoro', type: 'character',
    flags: { [MODULE_ID]: { entityType: 'connection', connection: { _id: 'rec-tamsin', name: 'Tamsin Okoro', role: 'salvage broker', active: true,
      ...(lastKnown ? { lastKnown } : {}) } } } }));
  game.actors._set('pc-mira', makeTestActor({ id: 'pc-mira', name: 'Mira Kestrel' }));
  const state = {
    currentSessionId: 'sess-2', sessionNumber: 2, currentSceneId: null,
    currentLocationId: BLEAK.id, currentLocationType: 'settlement',
    settlementIds: [BLEAK.id, SPIRE.id], connectionIds: ['npc-tamsin'],
    sceneTruths: [], sceneState: { bySubject: {}, sceneId: null }, sceneFrame: null,
  };
  game.settings._store.set(`${MODULE_ID}.campaignState`, state);
  return state;
}

describe('where a closing cutaway shows a person on record (cutawayPlaceOf)', () => {
  it('the broker, last with the characters at Hollow Spire, is shown there — Bleakhold is another place', () => {
    expect(cutawayPlaceOf('Tamsin Okoro', seat(), { read: readOf() })).toEqual({
      name: 'Tamsin Okoro', place: 'Hollow Spire', placeId: SPIRE.id, places: [{ id: BLEAK.id, name: 'Bleakhold Station' }],
    });
  });

  it('her own LAST KNOWN place outranks the record', () => {
    const state = seat({ lastKnown: { location: { value: 'at a berth on Bleakhold Station\'s lower ring', sessionNum: 2 } } });
    expect(cutawayPlaceOf('Tamsin Okoro', state, { read: readOf() })).toMatchObject({ place: 'Bleakhold Station', places: [{ name: 'Hollow Spire' }] });
  });

  it('a threat, a stranger, or a person the record has nowhere is held to no place', () => {
    const state = seat();
    expect(cutawayPlaceOf('Convoy raiders', state, { read: readOf() })).toBeNull();
    expect(cutawayPlaceOf('', state, { read: readOf() })).toBeNull();
    expect(cutawayPlaceOf('Tamsin Okoro', state, { read: readRecord({ session: 'campaign' }, { pages: [] }) })).toBeNull();
  });
});

describe('the closing\'s material and its request say where', () => {
  const subject = recordSeed('subject', 'Who it shows', 'the campaign\'s people', 'Tamsin Okoro', { ref: 'connection:rec-tamsin', kind: 'connection' });
  const draw = () => 1;
  const labelOf = (seeds) => seeds.find(s => s.slot === 'place')?.label;

  it('a rolled zone is said to be in the place the record has them at', () => {
    const seeds = rollClosingSeeds({ subject, lastKnown: '', within: 'Hollow Spire' }, draw);
    expect(labelOf(seeds)).toBe('Where in Hollow Spire Tamsin Okoro is');
    expect(formatMaterial(seeds)).toMatch(/^2\. Where in Hollow Spire Tamsin Okoro is — Settlement zone \+ area \(/m);
  });

  it('control: with no recorded place the label is as it was, and a LAST KNOWN spot is still the card\'s', () => {
    expect(labelOf(rollClosingSeeds({ subject, lastKnown: '' }, draw))).toBe('Where Tamsin Okoro is');
    const known = rollClosingSeeds({ subject, lastKnown: 'at her ledger stall', within: 'Hollow Spire' }, draw).find(s => s.slot === 'place');
    expect(known).toMatchObject({ label: 'Where Tamsin Okoro is', source: 'LAST KNOWN on their card', result: 'at her ledger stall' });
  });

  it('a settlement shown for itself is never "in" another place', () => {
    const place = recordSeed('subject', 'Where it shows', 'the sector\'s settlements', 'Hollow Spire', { kind: 'settlement' });
    expect(labelOf(rollClosingSeeds({ subject: place, within: 'Bleakhold Station' }, draw))).toBe('Where in Hollow Spire');
  });

  it('the request carries the one sentence, after the cutaway\'s own line', () => {
    const msg = buildEndSessionVignetteUserMessage({ kind: 'connection', name: 'Tamsin Okoro' }, {}, { recordedAt: 'Hollow Spire', earlier: [] });
    expect(LINE).toBe('By the record Tamsin Okoro is at Hollow Spire: the cutaway is there, at a spot within Hollow Spire — never at another place, '
      + 'and the fact block\'s "location" names Hollow Spire.');
    expect(msg).toContain(`does not know what they are doing now.\n${LINE}\n`);
  });

  it('control: no sentence without a recorded place, nor for a settlement', () => {
    expect(buildEndSessionVignetteUserMessage({ kind: 'connection', name: 'Tamsin Okoro' }, {}, { earlier: [] })).not.toContain('By the record');
    expect(buildEndSessionVignetteUserMessage({ kind: 'settlement', name: 'Hollow Spire' }, {}, { recordedAt: 'Hollow Spire', earlier: [] })).not.toContain('By the record');
  });
});

describe('the closing is composed with her place, from the stored record (composeClosingScene)', () => {
  // The hop between the reader and the request: the place read from the
  // record is handed to the material and to the user message.
  const frame = { location: 'harbourmaster\'s window, docking ring', present: ['Mira Kestrel (she/her)'] };
  const placeOf = (seeds) => seeds.find(s => s.slot === 'place');
  let journal = null;

  beforeEach(() => {
    global.game.messages = { contents: [] };
    journal = installJournalMock();
  });
  afterEach(() => journal?.restore());

  it('long haul 14\'s a45: her spot is rolled in Hollow Spire, and the request says the cutaway is there', async () => {
    const state = seat();
    await seedSessionRecord('sess-2', sessionTwo(), { number: 2 });
    const { subject, seeds, userMessage } = composeClosingScene(state, { connectionFocus: 'Tamsin Okoro', frame, draw: () => 1 });
    expect(subject.name).toBe('Tamsin Okoro');
    expect(placeOf(seeds)).toMatchObject({ label: 'Where in Hollow Spire Tamsin Okoro is', from: 'oracle' });
    expect(userMessage).toContain('2. Where in Hollow Spire Tamsin Okoro is — Settlement zone + area (');
    expect(userMessage).toContain(LINE);
  });

  it('control: with no record of her, her spot is rolled as before and no place is said', () => {
    const state = seat();
    const { seeds, userMessage } = composeClosingScene(state, { connectionFocus: 'Tamsin Okoro', frame, draw: () => 1 });
    expect(placeOf(seeds)).toMatchObject({ label: 'Where Tamsin Okoro is', from: 'oracle' });
    expect(userMessage).not.toContain('By the record');
  });
});

describe('the reply\'s "location" is read against the place (cutawayViolations)', () => {
  const o = { name: 'Tamsin Okoro', place: 'Hollow Spire', places: [{ id: BLEAK.id, name: 'Bleakhold Station' }] };
  const frame = (location) => ({ sceneFrame: { location, present: ['Tamsin Okoro (she/her)'] } });

  it('round 6\'s a96 — "on a station other than Hollow Spire" — is a breach', () => {
    const [v] = cutawayViolations(frame('a surgical bay on a station other than Hollow Spire'), o);
    expect(v).toMatchObject({ tag: 'cutaway', quote: 'a surgical bay on a station other than Hollow Spire' });
    expect(v.note).toContain('away from Hollow Spire');
  });

  it('another recorded place, by its name or its core, is a breach', () => {
    expect(cutawayViolations(frame('a ledger stall on the Bleakhold Station ring'), o)[0].note).toContain('at Bleakhold Station');
    expect(cutawayViolations(frame('a comms center, Bleakhold'), o)).toHaveLength(1);
  });

  it('the kept closings that named her place pass', () => {
    for (const location of ['Observation lounge, Hollow Spire upper ring', 'A dockside eatery on Hollow Spire', 'Hollow Spire dock-level washroom',
      'communal quarters, Hollow Spire', 'Hollow Spire airlock staging bay']) {
      expect(cutawayViolations(frame(location), o), location).toEqual([]);
    }
  });

  it('her place named only as the place a part of it is — "off the Hollow Spire docks" — is no breach (the measure\'s replies)', () => {
    // cutaway-place-rolled, r13 #15: "The comms center at Hollow Spire is a cramped room off the docks."
    expect(cutawayViolations(frame('the comms center off the Hollow Spire docks'), o)).toEqual([]);
    // r11 #6: a spot named by what it is away from, within no named place — passes as "a comms center" does.
    expect(cutawayViolations(frame('a comms center, somewhere away from the Hollow Spire docks'), o)).toEqual([]);
    expect(cutawayViolations(frame('a bay away from Hollow Spire\'s docks'), o)).toEqual([]);
    // Still a breach: away from the place itself, whatever follows.
    for (const location of ['a bay away from Hollow Spire, on a relay', 'a station other than Hollow Spire and its docks']) {
      expect(cutawayViolations(frame(location), o).map(v => v.tag), location).toEqual(['cutaway']);
    }
  });

  it('a location that names no recorded place passes: long haul 14\'s "a comms center"', () => {
    expect(cutawayViolations(frame('a comms center'), o)).toEqual([]);
  });

  it('not read: her place by a short form — round 6\'s second draft, "away from the Spire"', () => {
    expect(cutawayViolations(frame('a surgical bay on a station away from the Spire'), o)).toEqual([]);
  });

  it('a reply with no fact block, or a line with no place, breaks nothing', () => {
    expect(cutawayViolations(null, o)).toEqual([]);
    expect(cutawayViolations(frame('a comms center, Bleakhold'), { name: 'Tamsin Okoro', place: '' })).toEqual([]);
  });

  it('it is a set-piece\'s certain line, held with the others', () => {
    const lines = obligationsFor({ mode: 'set-piece', cutaway: o });
    expect(lines.find(l => l.kind === 'cutaway')).toMatchObject({ list: 'NOT SO', text: LINE, place: 'Hollow Spire' });
    expect(obligationsFor({ mode: 'set-piece' }).some(l => l.kind === 'cutaway')).toBe(false);
    const broken = certainViolations('Tamsin Okoro waits.', lines, { sidecar: frame('a surgical bay on a station other than Hollow Spire') });
    expect(broken.map(v => v.tag)).toEqual(['cutaway']);
    expect(certainViolations('Tamsin Okoro waits.', lines, { sidecar: frame('a comms center') })).toEqual([]);
  });
});

describe('a closing told her place is asked once more when its fact block sets her elsewhere', () => {
  const reply = (text) => ({ content: [{ type: 'text', text }], usage: { input_tokens: 1, output_tokens: 1 }, stop_reason: 'end_turn' });
  const block = (location) => `\n\`\`\`json\n${JSON.stringify({ newTruths: [], stateChanges: [], sceneFrame: { location, present: ['Tamsin Okoro (she/her)'], remote: [], situation: 'Tamsin waits.' } })}\n\`\`\``;
  const labelOf = (call) => call[3]?.label ?? null;
  const userOf = (call) => String(call[2]?.messages?.[0]?.content ?? '');
  const seeds = [recordSeed('subject', 'Who it shows', 'the campaign\'s people', 'Tamsin Okoro', { ref: 'connection:rec-tamsin', kind: 'connection' })];
  const message = (recordedAt) => buildEndSessionVignetteUserMessage({ kind: 'connection', name: 'Tamsin Okoro' }, {}, { recordedAt, earlier: [] });

  beforeEach(async () => {
    vi.clearAllMocks();
    ChatMessage._reset();
    game.settings._store.clear();
    global.game.messages = { contents: [] };
    global.game.user = { id: 'gm-1', isGM: true };
    game.settings._store.set(`${MODULE_ID}.claudeApiKey`, 'sk-ant-test');
    seat({ lastKnown: { location: { value: 'at her ledger stall on the Hollow Spire docks', sessionNum: 2 } } });
  });

  const answer = (...texts) => {
    const queue = texts.map(reply);
    apiPost.mockImplementation(async () => queue.shift() ?? reply(''));
  };

  it('"on a station other than Hollow Spire" is not posted: the second draft is', async () => {
    answer(`Tamsin Okoro waits outside a surgical bay.${block('a surgical bay on a station other than Hollow Spire')}`,
      `Tamsin Okoro waits by a clinic door on the Spire's upper ring.${block('a clinic door, Hollow Spire upper ring')}`);
    const text = await narrateSessionVignette({ userMessage: message('Hollow Spire'), seeds, campaignState: game.settings.get(MODULE_ID, 'campaignState') });
    expect(apiPost.mock.calls.map(labelOf)).toEqual(['narrator:narrateSessionVignette', 'narrator:narrateSessionVignette:reask']);
    expect(userOf(apiPost.mock.calls[1])).toContain('by the record Tamsin Okoro is at Hollow Spire');
    expect(text).toBe('Tamsin Okoro waits by a clinic door on the Spire\'s upper ring.');
  });

  it('control: a draft set within her place posts as written, asked once', async () => {
    answer(`Tamsin Okoro logs a transmission.${block('a comms center, Hollow Spire')}`);
    const text = await narrateSessionVignette({ userMessage: message('Hollow Spire'), seeds, campaignState: game.settings.get(MODULE_ID, 'campaignState') });
    expect(apiPost.mock.calls.map(labelOf)).toEqual(['narrator:narrateSessionVignette']);
    expect(text).toBe('Tamsin Okoro logs a transmission.');
  });

  it('its frame is stored as written: "a comms center, Hollow Spire" keeps its where', async () => {
    // The fact block is applied on the canonical GM.
    const saved = global.game.users;
    const gm = { id: 'gm-1', name: 'Test GM', isGM: true, active: true };
    global.game.users = Object.assign([gm], { get: (id) => (id === 'gm-1' ? gm : null) });
    global.game.user = gm;
    try {
      answer(`Tamsin Okoro logs a transmission.${block('a comms center, Hollow Spire')}`);
      const state = game.settings.get(MODULE_ID, 'campaignState');
      await narrateSessionVignette({ userMessage: message('Hollow Spire'), seeds, campaignState: state });
      expect(state.sceneFrame).toMatchObject({ location: 'a comms center, Hollow Spire', present: ['Tamsin Okoro'] });
    } finally {
      global.game.users = saved;
    }
  });

  it('control: a closing whose request named no place is not held to one', async () => {
    answer(`Tamsin Okoro waits outside a surgical bay.${block('a surgical bay on a station other than Hollow Spire')}`);
    await narrateSessionVignette({ userMessage: message(''), seeds, campaignState: game.settings.get(MODULE_ID, 'campaignState') });
    expect(apiPost.mock.calls.map(labelOf)).toEqual(['narrator:narrateSessionVignette']);
  });
});

describe('a cutaway\'s frame is not held to the characters\' place (sceneLifecycle.js framedAtThePlace)', () => {
  // The guard that keeps a beat of play at the characters' place (issue #393
  // D4) dropped the where of a cutaway set at hers: stored with no location,
  // its facts were filed on Bleakhold (truthPlace's fallback).
  const frame = { location: 'a comms center, Hollow Spire', present: ['Tamsin Okoro (she/her)'], remote: [], situation: 'Tamsin logs a transmission.' };

  it('a beat of play\'s frame naming another recorded place loses its where — a cutaway\'s keeps it', () => {
    const state = seat();
    expect(framedAtThePlace(frame, null, state)).toMatchObject({ location: '' });
    expect(framedAtThePlace(frame, null, state, { cutaway: true })).toBe(frame);
  });

  it('control: a cutaway\'s frame naming no recorded place is kept either way', () => {
    const state = seat();
    const here = { ...frame, location: 'a comms center' };
    expect(framedAtThePlace(here, null, state)).toMatchObject({ location: 'a comms center' });
    expect(framedAtThePlace(here, null, state, { cutaway: true })).toBe(here);
  });
});
