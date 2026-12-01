/**
 * STARFORGED COMPANION
 * tests/unit/situationOpeningWhereTheyAre.test.js
 *
 * Situation S19, "A session's opening: where the characters are", at depth 1
 * (issue #405): played on a booted table through the module's pipeline, its
 * contract read from test/ci/playwright/situations/list.json.
 *
 * Round 9's a81 → a95 (OPENING-WHERE-SHE-WAS-NOT): a81's line freed the
 * cutter's survivor and took him aboard the Kobayashi IV, the lock sealed
 * behind them, and its fact block put the scene in "the Kobayashi IV's
 * airlock" — where the record kept it to session 3's end, and where the
 * closing was told the characters were ("Where the characters are as the
 * session ends: the Kobayashi IV's airlock."). Session 4's opening (a95) was
 * told "Place: Bleakhold Station — Kobayashi IV docked at Bleakhold Station"
 * and no more, and sat Mira "in the corridor outside the sealed lock". An
 * opening carries no [here] line, so neither judge pass could flag it.
 * Played here: session 1 at Bleakhold Station on record, the scene in the
 * corridor outside the Kobayashi IV's outer lock, the survivor there and
 * Tamsin Okoro over a comm; a81's line with its recorded reading and reply;
 * then `!end-session` and `!begin-session`, each through its dialog, the
 * closing answered with a93's recorded reply and the opening with a95's.
 *
 * The opening's account of where the last session stopped named the place
 * and the ship's berth, never the spot the record had the characters in. It
 * now says where in the place they were at the end, from the scene's last
 * frame (galleyVignette.js recordedStop: "Where they were at the end: …"), and
 * S19.request.where holds. The premises are its control: the record has them
 * in the airlock, and the spot was the module's to give — the same End told
 * the closing, in the same words.
 */

import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { situation, sectionOf } from '../../test/ci/playwright/lib/situations.mjs';
import { bootSituationTable, SituationTable, keptReply, keptRun, expectContract, expectKeptRequests, GM, MODULE_ID } from '../helpers/situationTable.js';
import { seedSessionRecord, recordedEvent } from '../helpers/sessionRecordSeed.js';

const S = situation('S19');
const kept = (id) => S.beats.find(b => b.id === id).kept;
const RUN = kept('aboard').run;
const STOPPED = 'WHERE THE LAST SESSION STOPPED';
const exchangeAt = ({ run, step, kind }) => keptRun(run).exchanges.find(e => e.step === step && e.kind === kind);
const lineOf = (step) => /PLAYER LINE\n"([^"]+)"/.exec(String(keptRun(RUN).exchanges.find(e => e.step === step && /readLine$/.test(e.kind))?.user ?? ''))?.[1] ?? '';
const isClosing = (call) => /^CLOSING VIGNETTE/.test(call.userText ?? '');
const isOpening = (call) => /^OPENING VIGNETTE/.test(call.userText ?? '');

// Where a81's line began: round 9's frame before it (a81's reading, its Scene line).
const CORRIDOR = "the corridor outside the Kobayashi IV's outer lock";
const SITUATION = 'The survivor will trade the paymaster\'s name only aboard the ship, cuffs removed first, while a bootstep waits down the corridor';

let table;
let sit;
beforeAll(async () => { table = await bootSituationTable(); sit = new SituationTable(table); }, 30_000);
afterAll(() => table?.teardown());
afterEach(() => sit.unstage());

/**
 * Session 1 at Bleakhold Station in the Cinder Expanse, the Kobayashi IV docked there: Mira in the corridor
 * outside her outer lock with the survivor, and Tamsin Okoro — bonded, at Hollow Spire — over a comm, as
 * round 9's a81 had them (its reading's SITUATION).
 */
async function stage() {
  await sit.stage({
    state: { currentLocationId: 'act-bleak', currentLocationType: 'settlement', settlementIds: ['act-bleak', 'act-spire'], shipIds: ['ship-k4'],
      connectionIds: ['conn-tamsin'], sectors: [{ id: 'sec-cinder', name: 'Cinder Expanse' }], activeSectorId: 'sec-cinder',
      sceneFrame: { location: CORRIDOR, present: ['Mira Kestrel', S.values.person], remote: ['Tamsin Okoro'], situation: SITUATION,
        question: 'Who paid for the lane raids?' } },
    actors: [
      { id: 'act-bleak', name: 'Bleakhold Station', type: 'location', flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: 'rec-bleak', name: 'Bleakhold Station' } } } },
      { id: 'act-spire', name: 'Hollow Spire', type: 'location', flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: 'rec-spire', name: 'Hollow Spire' } } } },
      { id: 'ship-k4', name: S.values.ship, type: 'starship', system: { debility: {} },
        flags: { [MODULE_ID]: { entityType: 'ship', ship: { _id: 'rec-k4', name: S.values.ship, isCommandVehicle: true, integrity: 4, integrityMax: 5,
          position: { freeText: 'docked at Bleakhold Station (Cinder Expanse)' } } } } },
      { id: 'conn-tamsin', name: 'Tamsin Okoro', type: 'character', flags: { [MODULE_ID]: { entityType: 'connection', entityId: 'rec-tamsin', connection: {
        _id: 'rec-tamsin', name: 'Tamsin Okoro', role: 'salvage broker', rank: 'dangerous', relationshipTicks: 40, bonded: true, active: true, pronouns: 'she/her',
        history: [], lastKnown: { location: { value: 'at her ledger stall at Hollow Spire', sessionNum: 1 } } } } } },
    ],
  });
  // Session 1 as the record holds it: begun, its scene at Bleakhold Station, in the corridor outside the lock.
  const at = Date.now() - 60_000;
  await table.client(GM).run(() => seedSessionRecord('s-1', [
    recordedEvent('s-1', 'session.begun', { d: { number: 1, table: {} }, at }),
    { ...recordedEvent('s-1', 'scene.started', { d: { sceneId: 'sc-1', reason: 'time', cause: 'time', what: 'time has passed',
      place: { id: 'act-bleak', type: 'settlement', name: 'Bleakhold Station' } }, at: at + 1 }), scene: 'sc-1' },
    { ...recordedEvent('s-1', 'frame', { d: { location: CORRIDOR, present: ['Mira Kestrel', S.values.person], remote: ['Tamsin Okoro'],
      situation: SITUATION, question: 'Who paid for the lane raids?' }, at: at + 2 }), scene: 'sc-1' },
  ], { number: 1 }));
  await sit.quiet();
}

describe(`${S.id} — ${S.title} (issue #405, depth 1)`, () => {
  it('reads the kept run (setup): a81 took them aboard into the airlock; the closing was told so, and a95\'s opening was not', () => {
    expect(lineOf('a81')).toMatch(/lead them to my ship, sealing the lock behind us/);
    expect(keptReply(RUN, 'a81', 'narratePacedInput')).toContain(`"location": "${S.values.spot}"`);
    expect(exchangeAt(kept('closing')).user).toContain(`Where the characters are as the session ends: ${S.values.spot}.`);
    const a95 = exchangeAt(kept('opening'));
    expect(sectionOf(a95.user, STOPPED)).toContain(`  Place: ${S.values.place} — `);
    expect(sectionOf(a95.user, STOPPED)).not.toContain(S.values.spot);
    expect(keptReply(RUN, 'a95', 'narrateSessionVignette')).toContain('You sit in the corridor outside the sealed lock');
  });

  it('played through a81, End and Begin, its contract holds: the opening is told where in the place they were at the end', async () => {
    await stage();
    // a81: the reader offers a Compel, as round 9's did; the narration takes them aboard, the lock sealed.
    await sit.line('aboard', lineOf('a81'), { reading: keptReply(RUN, 'a81', 'readLine'), reply: keptReply(RUN, 'a81', 'narratePacedInput') });
    expect(table.cards(f => f.pacedNarrative && f.offerReading).at(-1)?.flags[MODULE_ID].suggestedMove, 'a81 offers the Compel, not rolled').toBe('compel');
    expect(sit.narrations('aboard'), 'a81 is narrated once').toHaveLength(1);
    expect(sit.state().sceneFrame?.location, 'a81\'s fact block puts the scene in the airlock').toBe(S.values.spot);

    // End a Session: its closing cutaway is answered with a93's reply (round 9's, of Tamsin Okoro at Hollow Spire).
    await sit.command('end', '!end-session', {
      dialog: { 'input[name="questFocus"]': '', 'input[name="connectionFocus"]': '' },
      reply: keptReply(RUN, kept('closing').step, 'narrateSessionVignette'),
      calls: { closing: isClosing },
    });
    expect(sit.state().sessionActive, 'session 1 is ended').toBe(false);
    expect(sit.narrations('closing'), 'the End\'s closing is narrated').toHaveLength(1);
    await sit.command('opening', '!begin-session', {
      dialog: { 'input[name="vignette"]': false, 'input[name="galleyVignette"]': true },
      reply: keptReply(RUN, kept('opening').step, 'narrateSessionVignette'),
      calls: { opening: isOpening },
    });
    expect(sit.state().sessionNumber, 'session 2 is begun').toBe(2);
    expect(sit.narrations('opening'), 'the opening is narrated').toHaveLength(1);
    // The session's first scene opens where the record says the characters are: the place, and the ship's berth.
    // Its head says the opening is the scene's first narration. It read "THE SCENE — began when the session begins.":
    // a scene's first beat was read as a scene with no beat count (SCENE-FIRST-BEAT-UNCOUNTED, issue #410).
    expect(sectionOf(sit.views().request.opening, 'THE SCENE'), 'the opening opens the session\'s scene, at the place')
      .toMatch(new RegExp(`^THE SCENE — begins with this beat: the session begins\\.\\n  Place: +${S.values.place} — `));
    // …and its account of where the last session stopped says where in it they were, as the closing was told.
    expect(sectionOf(sit.views().request.opening, STOPPED)).toContain(`  Where they were at the end: ${S.values.spot}.`);
    expectContract(S, sit.views(), { depth: 1 });
    expectKeptRequests(S, sit);
  }, 60_000);
});
