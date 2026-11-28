/**
 * STARFORGED COMPANION
 * tests/unit/situationFactsShownBack.test.js
 *
 * Situation S15, "A beat in a scene where the narrator has already
 * established things", at depth 1 (issue #405): played on a booted table
 * through the module's pipeline, its contract read from
 * test/ci/playwright/situations/list.json.
 *
 * Round 11's a58–a61 (NARRATOR-FACTS-NOT-SHOWN-BACK): a59 told what the
 * clerk said at the hatch — the asker "paid in water chits in odd amounts
 * across a broker's counter" — and a61's scene block, two beats later, held
 * none of it: the ledger's cap counted the tiers that never shed (THE SCENE,
 * with four people met and not yet on record, and the ship), so the
 * narration's own colour was shed first. Played here as round 11 played it:
 * the four people met, the Kobayashi IV docked at Bleakhold Station; a58's
 * night aboard (a new scene), a59's line and the Repair it offers, a60's
 * Repair rolled from that offer, a61's line — each with its recorded
 * reading, dice and reply.
 */

import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { situation } from '../../test/ci/playwright/lib/situations.mjs';
import { bootSituationTable, SituationTable, keptReply, keptRun, expectContract, expectKeptRequests, GM, MODULE_ID } from '../helpers/situationTable.js';
import { actionDice } from '../helpers/scriptedDice.js';

const S = situation('S15');
const kept = (id) => S.beats.find(b => b.id === id).kept;
const RUN = kept('a58').run;
const lineOf = (step) => /PLAYER LINE\n"([^"]+)"/.exec(String(keptRun(RUN).exchanges.find(e => e.step === step && /readLine$/.test(e.kind))?.user ?? ''))?.[1] ?? '';

// The four people round 11 had met and not yet put on record, as its detection drafted them.
const DRAFTS = [
  { index: 0, type: 'connection', name: 'Clerk', status: 'pending', pronouns: 'he/him', description: 'A customs clerk at the station who reads the salvage flag aloud and warns Mira Kestrel about the rigged hatch.' },
  { index: 1, type: 'connection', name: 'Unknown Suited Figure', status: 'pending', description: "A figure behind the hauler's viewport who raises a hand palm-flat and warns over comm not to cut the aft hatch, which is rigged." },
  { index: 2, type: 'connection', name: 'Dock Watcher', status: 'pending', description: "A man hovering at Tamsin's counter, reading the ledger's edge; he delivers a warning about who is being promised." },
  { index: 3, type: 'connection', name: 'Ilse', status: 'pending', description: "Mira Kestrel's sister, whose brass star-compass Mira still carries." },
];

let table;
let sit;
beforeAll(async () => { table = await bootSituationTable(); sit = new SituationTable(table); }, 30_000);
afterAll(() => table?.teardown());
afterEach(() => sit.unstage());

describe(`${S.id} — ${S.title} (issue #405, depth 1)`, () => {
  it('reads the kept run (setup): a59 told the clerk\'s words; a60 was the Repair rolled from its offer', () => {
    expect(keptReply(RUN, 'a59', 'narratePacedInput')).toContain(S.values.described);
    expect(keptRun(RUN).exchanges.find(e => e.step === 'a60' && e.kind === kept('a60').kind).user).toContain('[MOVE: Repair +wits] [ROLL: Action: 6 + 3 = 9 vs Challenge: 8, 10] [OUTCOME: Weak Hit]');
    expect(lineOf('a58')).toBe('I rest aboard until the next morning.');
  });

  it('played through the pipeline, its contract holds: the next request shows the narrator\'s own facts back', async () => {
    await sit.stage({
      state: { currentLocationId: 'act-bleak', currentLocationType: 'settlement', settlementIds: ['act-bleak'], shipIds: ['ship-k4'],
        sceneFrame: { location: 'Bleakhold Station berth', present: ['Mira Kestrel', 'customs clerk', 'two dockhands'],
          pronouns: [{ name: 'customs clerk', pronouns: 'he/him' }], situation: 'The cutter lies dark in the ring' } },
      actors: [
        { id: 'act-bleak', name: 'Bleakhold Station', type: 'location', flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: 'rec-bleak', name: 'Bleakhold Station' } } } },
        { id: 'ship-k4', name: 'Kobayashi IV', type: 'starship', system: { debility: {} },
          flags: { [MODULE_ID]: { ship: { isCommandVehicle: true, integrity: 4, integrityMax: 5, position: { freeText: 'docked at Bleakhold Station (Cinder Expanse)' } } } } },
      ],
    });
    await table.client(GM).run(() => ChatMessage.create({ content: '<p>People met</p>', flags: { [MODULE_ID]: { draftEntityCard: true, drafts: DRAFTS } } }));
    await sit.quiet();

    for (const step of ['a58', 'a59']) {
      await sit.line(step, lineOf(step), { reading: keptReply(RUN, step, 'readLine'), reply: keptReply(RUN, step, 'narratePacedInput') });
    }
    expect(table.cards(f => f.pacedNarrative && f.offerReading).at(-1)?.flags[MODULE_ID].suggestedMove, 'a59 offers the Repair').toBe('repair');
    // a60: the Repair rolled from a59's offer — 6 + wits 3 = 9 against 8 and 10.
    await sit.press('a60', f => f.pacedNarrative && f.offerReading, '[data-action="sf-paced-roll"]',
      { dice: actionDice(6, [8, 10]), reply: keptReply(RUN, 'a60', 'narrateResolution') });
    await sit.line('a61', lineOf('a61'), { reading: keptReply(RUN, 'a61', 'readLine') });
    expectContract(S, sit.views(), { depth: 1 });
    expectKeptRequests(S, sit);
  }, 60_000);
});
