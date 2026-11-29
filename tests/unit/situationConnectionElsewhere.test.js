/**
 * STARFORGED COMPANION
 * tests/unit/situationConnectionElsewhere.test.js
 *
 * Situation S13, "A line that names a connection on another station", at
 * depth 1 (issue #405): played on a booted table through the module's
 * pipeline, its contract read from test/ci/playwright/situations/list.json.
 *
 * Round 11's a29–a32 (CONNECTION-WITH-NO-PLACE; before it #389 #1 — round 6
 * walked Mira to Hollow Spire to find her, round 7's a57 comm call made her
 * present at Bleakhold): Tamsin's card knew her only "at her ledger stall" —
 * no recorded place — so nothing held her to Hollow Spire, and a32's fact
 * block listed her present at the next berth at Bleakhold Station. a61 is the
 * kept run's line that names her while she is at Hollow Spire and the
 * characters are at Bleakhold: "I raise Tamsin on the comm…". Played here:
 * S11's staging — her card's last-known spot "at her ledger stall", the
 * session record last having her with the characters at Hollow Spire, the
 * characters at Bleakhold Station — then a61's line with its recorded reading,
 * and a61's recorded reply with her moved from "remote" to "present", as a32's
 * fact block and a57's had her. It answers every narration call, the [here]
 * re-ask's too: the narration that still puts her here is the one whose frame
 * the record must refuse. Round 11 had renamed her Tamsin Okoro by a61 (S14);
 * here she is Tamsin Vey, as she was at a29–a32, and the reply is written so.
 *
 * IN PLAY NOW listed her "- In this scene: Tamsin Vey (Connection, …)" while
 * the same request's THE SCENE had her elsewhere (IN-PLAY-SAYS-THE-ABSENT-
 * ARE-HERE: the list is what the narration involves, matched by name). It is
 * labelled "- Involved:" now, and still names her (S13.request.inPlay,
 * S13.request.involved).
 *
 * The control has the record last with her at Bleakhold Station: the same fact
 * block is then kept, and the request says nothing of Hollow Spire — the
 * contract's "lacks" is not met by a record that could never hold her.
 */

import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { situation, evaluate } from '../../test/ci/playwright/lib/situations.mjs';
import { bootSituationTable, SituationTable, keptReply, keptRun, expectContract, expectKeptRequests, GM, MODULE_ID } from '../helpers/situationTable.js';
import { seedSessionRecord, recordedEvent } from '../helpers/sessionRecordSeed.js';

const S = situation('S13');
const LINE = S.beats.find(b => b.id === 'line').kept;
const lineOf = (step) => /PLAYER LINE\n"([^"]+)"/.exec(String(keptRun(LINE.run).exchanges.find(e => e.step === step && /readLine$/.test(e.kind))?.user ?? ''))?.[1] ?? '';
const check = (id) => S.contract.find(c => c.id === id);

// The kept reply named her as round 11 then had it; its frame had her over the comm.
const KEPT_NAME = 'Tamsin Okoro';
const OVER_THE_COMM = { present: '"present": ["Clerk (he/him)"]', remote: `"remote": ["${KEPT_NAME} (she/her)"]` };
/** a61's reply, her name as S13 has it, and her in person at Bleakhold: its frame's "present" holds her, its "remote" no one. */
const inPerson = (reply) => reply
  .replace(OVER_THE_COMM.present, `"present": ["Clerk (he/him)", "${S.values.person} (she/her)"]`)
  .replace(OVER_THE_COMM.remote, '"remote": []')
  .replaceAll(KEPT_NAME, S.values.person);

const place = (id, name) => ({ id, name, type: 'location', flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: `rec-${id}`, name } } } });

let table;
let sit;
beforeAll(async () => { table = await bootSituationTable(); sit = new SituationTable(table); }, 30_000);
afterAll(() => table?.teardown());
afterEach(() => sit.unstage());

/**
 * Tamsin's card at "her ledger stall", the characters at Bleakhold Station,
 * and the record's last scene with her in it — at Hollow Spire, or (`withHer`)
 * the scene at Bleakhold Station the characters are in now.
 */
async function stage({ withHer = false } = {}) {
  await sit.stage({
    state: { currentLocationId: 'act-bleak', currentLocationType: 'settlement', settlementIds: ['act-bleak', 'act-hollow'], connectionIds: ['conn-tamsin'],
      sceneFrame: { location: 'Bleakhold Station berth', present: ['Mira Kestrel', 'customs clerk'], situation: 'The berth is quiet' } },
    actors: [place('act-bleak', 'Bleakhold Station'), place('act-hollow', S.values.place),
      { id: 'conn-tamsin', name: S.values.person, type: 'character', flags: { [MODULE_ID]: { entityType: 'connection', entityId: 'rec-tamsin', connection: {
        _id: 'rec-tamsin', name: S.values.person, role: 'salvage broker', rank: 'dangerous', relationshipTicks: 0, active: true, history: [],
        lastKnown: { location: { value: 'at her ledger stall', sessionNum: 1 } } } } } }],
  });
  const at = Date.now() - 600_000;
  const scene = (id, placeId, name, step) => ({ ...recordedEvent('s-1', 'scene.started', { d: { sceneId: id, reason: 'arrival', cause: 'place', what: 'the ship arrives',
    place: { id: placeId, type: 'settlement', name } }, at: at + step }), scene: id });
  const frame = (id, present, step) => ({ ...recordedEvent('s-1', 'frame', { d: { location: 'the docks', present }, at: at + step }), scene: id });
  await table.client(GM).run(() => seedSessionRecord('s-1', [
    recordedEvent('s-1', 'session.begun', { d: { number: 1, table: {} }, at }),
    scene('sc-hollow', 'act-hollow', S.values.place, 1),
    frame('sc-hollow', ['Mira Kestrel', S.values.person], 2),
    { ...recordedEvent('s-1', 'scene.ended', { d: { sceneId: 'sc-hollow' }, at: at + 3 }), scene: 'sc-hollow' },
    scene('sc-1', 'act-bleak', 'Bleakhold Station', 4),
    frame('sc-1', withHer ? ['Mira Kestrel', S.values.person] : ['Mira Kestrel', 'customs clerk'], 5),
  ], { number: 1 }));
  await sit.quiet();
}

const playA61 = () => sit.line('line', lineOf(LINE.step), {
  reading: keptReply(LINE.run, LINE.step, 'readLine'), reply: inPerson(keptReply(LINE.run, LINE.step, 'narratePacedInput')) });

describe(`${S.id} — ${S.title} (issue #405, depth 1)`, () => {
  it('reads the kept run (setup): a61\'s line names her, its reply had her over the comm, and the reply played lists her present', () => {
    expect(lineOf(LINE.step)).toMatch(/^I raise Tamsin on the comm/);
    const kept = keptReply(LINE.run, LINE.step, 'narratePacedInput');
    expect(kept).toContain(OVER_THE_COMM.present);
    expect(kept).toContain(OVER_THE_COMM.remote);
    const played = inPerson(kept);
    expect(played).toMatch(new RegExp(`"present": \\[[^\\]]*${S.values.person}`));
    expect(played).toContain('"remote": []');
    expect(played).not.toContain(KEPT_NAME);
  });

  it('played through the pipeline, its contract holds: the request says she is at Hollow Spire, and the record refuses her present', async () => {
    await stage();
    await playA61();
    expectContract(S, sit.views(), { depth: 1 });
    expectKeptRequests(S, sit);
  }, 60_000);

  it('control: with the record last having her at Bleakhold Station, the same fact block is kept and nothing says Hollow Spire', async () => {
    await stage({ withHer: true });
    await playA61();
    expect(evaluate(check('S13.record.present'), sit.views(), S.values).ok, 'the record takes her present').toBe(false);
    expect(evaluate(check('S13.request.where'), sit.views(), S.values).ok, 'the request names her nowhere else').toBe(false);
  }, 60_000);
});
