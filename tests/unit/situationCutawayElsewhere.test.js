/**
 * STARFORGED COMPANION
 * tests/unit/situationCutawayElsewhere.test.js
 *
 * Situation S27, "A closing cutaway on a person the record has at another
 * place", at depth 1 (issue #405; issue #415, decisions D6 and D7 —
 * CUTAWAY-FILES-LAST-SEEN): played on a booted table through the module's
 * pipeline, its contract read from test/ci/playwright/situations/list.json.
 *
 * Long haul 14's a45 → a47: session 2 had met the broker, Tamsin Okoro, at
 * her ledger stall on the Hollow Spire docks, and ended with the characters
 * at Bleakhold Station's harbourmaster's window. Her card had no LAST KNOWN
 * spot, so the closing cutaway rolled one — "Where Tamsin Okoro is —
 * Settlement zone + area: Comms center" — and named no place; a45 set her
 * alone in "a comms center". The record files a cutaway's scene with the
 * characters' place and the cutaway's own people, so the next request to
 * carry her card (a47's opening) read "LAST SEEN with the characters (the
 * session record): at Bleakhold Station (Session 2)", and session 3's 27
 * narrations, the recap and session 4's opening stood at her stall there.
 * Nobody travelled.
 *
 * Issue #415's slice 1 (7e024750): whereabouts.js lastSeenWith passes over a
 * cutaway's scene, and a closing is told the place the record has its person
 * at — "By the record Tamsin Okoro is at Hollow Spire: the cutaway is there…",
 * its rolled spot said to be within it — with its fact block's location read
 * against it (checks.js cutawayViolations). a45's own reply names no recorded
 * place, so it passes that check: what holds her here is the reader.
 *
 * Played here: session 1 on record — its first scene at her stall at Hollow
 * Spire, she with the characters; its second at Bleakhold Station, Mira alone
 * at the harbourmaster's window. Then `!end-session` and `!begin-session`,
 * each through its dialog, the closing answered with a45's reply and the
 * opening with a47's. Whether the narrator then sets the closing at Hollow
 * Spire is depth 2's (S27.facts.place): the closing's request, as this table
 * builds it, is kept in situations/requests/S27.json and asked live there.
 */

import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { situation, evaluate, sectionOf } from '../../test/ci/playwright/lib/situations.mjs';
import { bootSituationTable, SituationTable, keptReply, keptRun, expectContract, expectKeptRequests, GM, MODULE_ID } from '../helpers/situationTable.js';
import { seedSessionRecord, recordedEvent } from '../helpers/sessionRecordSeed.js';

const S = situation('S27');
const kept = (id) => S.beats.find(b => b.id === id).kept;
const RUN = kept('closing').run;
const exchangeAt = ({ run, step, kind }) => keptRun(run).exchanges.find(e => e.step === step && e.kind === kind);
const systemOf = (e) => (e?.system ?? []).map(id => keptRun(RUN).systemSections[id] ?? '').join('\n');
const isClosing = (call) => /^CLOSING VIGNETTE/.test(call.userText ?? '');
const isOpening = (call) => /^OPENING VIGNETTE/.test(call.userText ?? '');

const BLEAK = { id: 'act-bleak', type: 'settlement', name: 'Bleakhold Station' };
const SPIRE = { id: 'act-spire', type: 'settlement', name: 'Hollow Spire' };
// Where round 14's session 2 had them: her stall at Hollow Spire, then the harbourmaster's window (a45's request).
const STALL = 'the ledger stall on the Hollow Spire docks';
const WINDOW = "harbourmaster's window, docking ring";
const STOPPED = 'WHERE THE LAST SESSION STOPPED';

let table;
let sit;
beforeAll(async () => { table = await bootSituationTable(); sit = new SituationTable(table); }, 30_000);
afterAll(() => table?.teardown());
afterEach(() => sit.unstage());

/** Bleakhold Station as session 1 ends, and session 1 on record — with her stall at Hollow Spire first, unless `met` is false. */
async function stage({ met = true } = {}) {
  await sit.stage({
    state: { currentLocationId: BLEAK.id, currentLocationType: 'settlement', settlementIds: [BLEAK.id, SPIRE.id], connectionIds: ['conn-tamsin'],
      sectors: [{ id: 'sec-cinder', name: 'Cinder Expanse' }], activeSectorId: 'sec-cinder',
      sceneFrame: { location: WINDOW, present: ['Mira Kestrel (she/her)'] } },
    pc: { system: { pronouns: 'she/her' } },
    actors: [
      { id: BLEAK.id, name: BLEAK.name, type: 'location', flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: 'rec-bleak', name: BLEAK.name } } } },
      { id: SPIRE.id, name: SPIRE.name, type: 'location', flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: 'rec-spire', name: SPIRE.name } } } },
      // Her card, as round 14's: a connection with no LAST KNOWN spot.
      { id: 'conn-tamsin', name: S.values.person, type: 'character', flags: { [MODULE_ID]: { entityType: 'connection', entityId: 'rec-tamsin', connection: {
        _id: 'rec-tamsin', name: S.values.person, role: 'salvage broker', rank: 'dangerous', relationshipTicks: 4, active: true, pronouns: 'she/her', history: [] } } } },
    ],
  });
  const at = Date.now() - 60_000;
  const atTheStall = met ? [
    { ...recordedEvent('s-1', 'scene.started', { d: { sceneId: 'sc-0', reason: 'first', cause: 'first', what: 'the session begins', place: SPIRE }, at: at + 1 }), scene: 'sc-0' },
    { ...recordedEvent('s-1', 'frame', { d: { location: STALL, present: ['Mira Kestrel (she/her)', `${S.values.person} (she/her)`] }, at: at + 2 }), scene: 'sc-0' },
    { ...recordedEvent('s-1', 'scene.ended', { d: { sceneId: 'sc-0', turn: true }, at: at + 3 }), scene: 'sc-0' },
  ] : [];
  await table.client(GM).run(() => seedSessionRecord('s-1', [
    recordedEvent('s-1', 'session.begun', { d: { number: 1, table: {} }, at }),
    ...atTheStall,
    { ...recordedEvent('s-1', 'scene.started', { d: { sceneId: 'sc-1', reason: 'place', cause: 'place', what: 'a new place', place: BLEAK }, at: at + 4 }), scene: 'sc-1' },
    { ...recordedEvent('s-1', 'frame', { d: { location: WINDOW, present: ['Mira Kestrel (she/her)'] }, at: at + 5 }), scene: 'sc-1' },
  ], { number: 1 }));
  await sit.quiet();
}

/** End a Session, its closing answered with a45's reply; Begin a Session, its opening with a47's. */
async function play(opts) {
  await stage(opts);
  await sit.command('closing', '!end-session', {
    dialog: { 'input[name="questFocus"]': '', 'input[name="connectionFocus"]': '' },
    reply: keptReply(RUN, kept('closing').step, 'narrateSessionVignette'),
    calls: { closing: isClosing },
  });
  expect(sit.state().sessionActive, 'session 1 is ended').toBe(false);
  expect(sit.narrations('closing'), 'the closing is narrated once: a45 names no recorded place, and is not asked again').toHaveLength(1);
  await sit.command('opening', '!begin-session', {
    dialog: { 'input[name="vignette"]': false, 'input[name="galleyVignette"]': true },
    reply: keptReply(RUN, kept('opening').step, 'narrateSessionVignette'),
    calls: { opening: isOpening },
  });
  expect(sit.state().sessionNumber, 'session 2 is begun').toBe(2);
  expect(sit.narrations('opening'), 'the opening is narrated').toHaveLength(1);
}

describe(`${S.id} — ${S.title} (issue #405, depth 1)`, () => {
  it('reads the kept run (setup): a45 rolled her spot in no place and set her in "a comms center"; a47 had her last seen at Bleakhold', () => {
    const a45 = exchangeAt(kept('closing'));
    expect(a45.user).toContain(`Subject (connection): ${S.values.person}.`);
    expect(a45.user).toContain(`Where the characters are as the session ends: ${WINDOW}.`);
    expect(a45.user).toMatch(/^2\. Where Tamsin Okoro is — Settlement zone \+ area \(75, 37\): Comms center \(Operations\)$/m);
    expect(a45.user).not.toContain('By the record');
    expect(keptReply(RUN, 'a45', 'narrateSessionVignette')).toContain('"location": "a comms center"');
    const a47 = systemOf(exchangeAt(kept('opening')));
    expect(a47).toContain('LAST SEEN with the characters (the session record): at Bleakhold Station (Session 2)');
    // The opening's account of where session 2 stopped was the characters' own, as now.
    expect(sectionOf(exchangeAt(kept('opening')).user, STOPPED)).toContain(`Where they were at the end: ${WINDOW}.`);
  });

  it('played through End and Begin, its contract holds: the closing is held to Hollow Spire, and her LAST SEEN does not move', async () => {
    await play();
    expectContract(S, sit.views(), { depth: 1 });
    expectKeptRequests(S, sit);
    // The cutaway is recorded — her alone, in a45's "comms center" — and read as no meeting with the characters.
    expect(sectionOf(sit.views().request.opening, STOPPED)).toContain(`Where they were at the end: ${WINDOW}.`);
    expect(sit.views().request.opening).not.toContain(`LAST SEEN with the characters (the session record): at ${BLEAK.name}`);
  }, 60_000);

  it('control: with no scene that had her with the characters, the closing is held to no place, and her card says nothing of where she was seen', async () => {
    await play({ met: false });
    const views = sit.views();
    expect(views.request.closing).toContain(`Subject (connection): ${S.values.person}.`);
    expect(views.request.closing).not.toContain('By the record');
    expect(views.request.closing).toMatch(/^2\. Where Tamsin Okoro is — /m);
    for (const id of ['S27.request.place', 'S27.request.zone', 'S27.request.lastSeen']) {
      expect(evaluate(S.contract.find(c => c.id === id), views, S.values).ok, `${id} has nothing to hold without the record`).toBe(false);
    }
    expect(views.request.opening).not.toContain('LAST SEEN with the characters');
  }, 60_000);
});
