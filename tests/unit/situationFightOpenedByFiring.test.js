/**
 * STARFORGED COMPANION
 * tests/unit/situationFightOpenedByFiring.test.js
 *
 * Situation S4, "A fight the player opens by firing", at depth 1 (issue
 * #405): played on a booted table through the module's pipeline, its
 * contract read from test/ci/playwright/situations/list.json.
 *
 * Round 11's a29–a32 (PLAYERS-SHOTS-UNDONE): with no fight open, the
 * player's lines fired the point guns at the Ashen Wake twice, and the
 * narrations fired nothing. a29 was read as no move (Enter the Fray blocked:
 * no fight under way) and narrated under NOT SO "[state] No fight is under
 * way.", read backwards; a31 was read as Enter the Fray and, three of the
 * session's last five lines having rolled a move, offered on its card rather
 * than rolled; a32 rolled it from the offer — a weak hit, its fight only
 * offered on the fight's card — told "Nobody has struck yet: no shot is
 * fired", and wrote "Nobody has fired yet." Played here as round 11 played
 * it: the GM's pacing window as round 11's was (three moves rolled), a29's
 * and a31's lines with their recorded readings and replies, then the Roll on
 * a31's card pressed, with a32's dice and reply. The fray's request is held
 * to carry its [fight] line, so the contract's "lacks" is not met by a
 * request that never told the fight.
 *
 * Long haul 12's a27 (issue #407, FIGHT-PREMISE-FORBIDS-THE-SHOT): its line
 * returned the cutter's fire with no fight begun, and was read as a Clash no
 * fight is open for — refused, its narration told the fight's premise as not
 * so ("never a blow struck, a shot fired …") beside [state]'s "A shot or a
 * blow the player's own line makes is made", with Enter the Fray offered.
 * It held the shot back. Played at its own berth, before round 11's, so the
 * fray's request stays the one depth 2 asked: the beat `blocked`. Its request
 * is held to carry the [premise] line, so "lacks" is not met by a request
 * that never told it. Then a28 (FIGHT-FOE-UNNAMED), the beat `roll`: the
 * Roll on a27's card — an offer with no reading of its own — read the line
 * again ("target": "Ashen Wake"), kept only its stat and stakes, and the
 * fight was offered as the card's fallback, "the enemy".
 */

import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { situation, sectionOf, AFTER_ALL } from '../../test/ci/playwright/lib/situations.mjs';
import { bootSituationTable, SituationTable, keptReply, keptRun, expectContract, expectKeptRequests, GM, MODULE_ID } from '../helpers/situationTable.js';
import { actionDice } from '../helpers/scriptedDice.js';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const S = situation('S4');
const FIRE = S.beats.find(b => b.id === 'fire').kept;
const FRAY = S.beats.find(b => b.id === 'fray').kept;
const RUN = FIRE.run;
const exchange = (step, kind) => keptRun(RUN).exchanges.find(e => e.step === step && new RegExp(`(^|>)${kind}$`).test(e.kind ?? ''));
const lineOf = (step) => /PLAYER LINE\n"([^"]+)"/.exec(String(exchange(step, 'readLine')?.user ?? ''))?.[1] ?? '';
const proseOf = (text) => String(text ?? '').split('```json')[0].trim();
const OFFERED = 'THE FIGHT IS STILL ONLY OFFERED';
// Long haul 12's a27, the line read as a Clash with no fight open (issue #407).
const BLOCKED = S.beats.find(b => b.id === 'blocked').kept;
const LH12 = BLOCKED.run;
const lh12 = (step, kind) => keptRun(LH12).exchanges.find(e => e.step === step && new RegExp(`(^|>)${kind}$`).test(e.kind ?? ''));
const TRANSCRIPT_LH12 = fileURLToPath(new URL(`../../test/ci/playwright/explorations/${LH12}/transcript.md`, import.meta.url));
const lh12Line = (step) => /PLAYER LINE\n"([^"]+)"/.exec(String(lh12(step, 'readLine')?.user ?? ''))?.[1] ?? '';

/**
 * The table, keeping the narrations of a beat played at another staging:
 * S4's `blocked` is long haul 12's line, played at its own berth before
 * round 11's, and depth 2 asks it again (expectKeptRequests) — a local
 * reading, the harness unchanged, as S20's SummaryTable is.
 */
class BerthsTable extends SituationTable {
  #kept = new Map();
  keep(id) { this.#kept.set(id, super.narrations(id)); }
  narrations(id) { return this.#kept.get(id) ?? super.narrations(id); }
}

let table;
let sit;
beforeAll(async () => { table = await bootSituationTable(); sit = new BerthsTable(table); }, 30_000);
afterAll(() => table?.teardown());
afterEach(() => sit.unstage());

/**
 * The berth at Bleakhold Station as round 11 had it at a29 — the clerk and
 * the dockhands there, the Kobayashi IV docked, no fight on the tracks — and
 * the GM's pacing window: three of the session's last lines (a22, a23, a26)
 * rolled a move, so the next one read as a move is dense (router.js
 * getRecentMoveDensity) and offered, not rolled.
 */
async function stage() {
  await sit.stage({
    state: { currentLocationId: 'act-bleak', currentLocationType: 'settlement', settlementIds: ['act-bleak'], shipIds: ['ship-k4'],
      sceneFrame: { location: 'Bleakhold Station berth', present: ['Mira Kestrel', 'customs clerk', 'two dockhands'],
        pronouns: [{ name: 'customs clerk', pronouns: 'he/him' }], situation: 'The clerk holds out the salvage flag' } },
    actors: [
      { id: 'act-bleak', name: 'Bleakhold Station', type: 'location', flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: 'rec-bleak', name: 'Bleakhold Station' } } } },
      { id: 'ship-k4', name: 'Kobayashi IV', type: 'starship', system: { debility: {} },
        flags: { [MODULE_ID]: { ship: { isCommandVehicle: true, integrity: 5, integrityMax: 5, position: { freeText: 'docked at Bleakhold Station (Cinder Expanse)' } } } } },
    ],
  });
  const router = await table.client(GM).import('../../src/pacing/router.js');
  table.client(GM).run(() => {
    router.resetRecentDensity();
    for (let i = 0; i < 3; i += 1) router.recordRecentDecision({ decision: 'MOVE', sceneTag: 's-1' });
  });
}

/**
 * The docking bay at Bleakhold Station as long haul 12 had it at a27: the
 * dockhand there, the Kobayashi IV docked, no fight on the tracks.
 */
async function stageLongHaul12() {
  await sit.stage({
    state: { currentLocationId: 'act-bleak', currentLocationType: 'settlement', settlementIds: ['act-bleak'], shipIds: ['ship-k4'],
      sceneFrame: { location: 'the docking bay of Bleakhold Station', present: ['Mira Kestrel', 'dockhand in a grease-dark vest'],
        pronouns: [{ name: 'dockhand in a grease-dark vest', pronouns: 'he/him' }],
        situation: 'The Kobayashi IV has berthed at Bleakhold Station, where the lamps and a placard suggest someone was expecting the ship' } },
    actors: [
      { id: 'act-bleak', name: 'Bleakhold Station', type: 'location', flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: 'rec-bleak', name: 'Bleakhold Station' } } } },
      { id: 'ship-k4', name: 'Kobayashi IV', type: 'starship', system: { debility: {} },
        flags: { [MODULE_ID]: { ship: { isCommandVehicle: true, integrity: 5, integrityMax: 5, position: { freeText: 'docked at Bleakhold Station (Cinder Expanse)' } } } } },
    ],
  });
}

/**
 * Long haul 12's a27 at its own berth: its line with its recorded reading and
 * reply. What the contract reads of it — its views, returned, and the
 * narration depth 2 asks again, kept on the table — before the table is
 * staged for round 11.
 */
async function playBlocked() {
  await stageLongHaul12();
  await sit.line('blocked', lh12Line('a27'), { reading: keptReply(LH12, 'a27', 'readLine'), reply: keptReply(LH12, 'a27', 'narratePacedInput') });
  const offer = table.cards(f => f.pacedNarrative && f.cannotMake).at(-1)?.flags[MODULE_ID];
  expect(offer, 'a27\'s Clash cannot be made: its card offers Enter the Fray').toMatchObject({ suggestedMove: 'enter_the_fray', cannotMake: { moveId: 'clash', code: 'open-fight' } });
  expect(offer.offerReading, 'the offer carries no reading of its own').toBeUndefined();
  sit.keep('blocked');
  // a28: Enter the Fray rolled from that offer — the line read again at the Roll, 4 + edge 2 = 6 against 3 and 5.
  await sit.press('roll', f => f.pacedNarrative && f.cannotMake, '[data-action="sf-paced-roll"]',
    { reading: keptReply(LH12, 'a28', 'readLine'), dice: actionDice(4, [3, 5]), reply: keptReply(LH12, 'a28', 'narrateResolution') });
  expect(table.cards(f => f.combatThresholdCard).at(-1)?.flags[MODULE_ID].label, 'the fight is offered for the foe the line names').toBe('Ashen Wake');
  return sit.views();
}

/** Two plays' views as one: each beat's from the play that played it. */
function joined(a, b) {
  return {
    request: { ...a.request, ...b.request }, audit: { ...a.audit, ...b.audit },
    record: { ...a.record, ...b.record, [AFTER_ALL]: b.record[AFTER_ALL] }, recap: b.recap ?? a.recap,
  };
}

describe(`${S.id} — ${S.title} (issue #405, depth 1)`, () => {
  it('reads the kept run (setup): a29 and a31 fired, a31 offered Enter the Fray, and a32 was told "no shot is fired"', () => {
    expect(JSON.parse(keptReply(RUN, 'a29', 'readLine'))).toMatchObject({ move: null, blocked: 'enter_the_fray' });
    expect(exchange('a29', 'narratePacedInput').user).toContain('NOT SO — never tell it as true:\n- [state] No fight is under way.');
    expect(JSON.parse(keptReply(RUN, 'a31', 'readLine'))).toMatchObject({ move: 'enter_the_fray', risk: 'high', confidence: 'high' });
    expect(keptReply(RUN, 'a31', 'narratePacedInput')).toContain('that would be Enter the Fray');
    const a32 = exchange(FRAY.step, 'narrateResolution');
    expect(a32.kind).toBe(FRAY.kind);
    expect(a32.user).toContain('[MOVE: Enter the Fray +edge] [ROLL: Action: 6 + 2 = 8 vs Challenge: 8, 7] [OUTCOME: Weak Hit]');
    expect(a32.user).toContain('Nobody has struck yet: no shot is fired, no blow lands');
    expect(proseOf(keptReply(RUN, FRAY.step, 'narrateResolution'))).toMatch(/Nobody has fired yet\.$/);
  });

  it('reads long haul 12 (setup): a27 was read as a Clash no fight is open for, told never a shot fired, and held the shot back; a28\'s fight was "the enemy"', () => {
    expect(JSON.parse(keptReply(LH12, BLOCKED.step, 'readLine'))).toMatchObject({ move: null, blocked: 'clash' });
    const a27 = lh12(BLOCKED.step, 'narratePacedInput');
    expect(a27.kind).toBe(BLOCKED.kind);
    expect(a27.user).toContain('never the premise as real: never a blow struck, a shot fired or a foe engaged in a fight.');
    expect(proseOf(keptReply(LH12, BLOCKED.step, 'narratePacedInput'))).toContain('You have your hand on the firing controls.');
    // The Roll's reading named the foe; the fight was offered, and begun, as "the enemy".
    expect(JSON.parse(keptReply(LH12, 'a28', 'readLine'))).toMatchObject({ move: 'enter_the_fray', target: 'Ashen Wake', stat: 'edge' });
    expect(lh12('a28', 'narrateResolution').user).toContain('[MOVE: Enter the Fray +edge] [ROLL: Action: 4 + 2 = 6 vs Challenge: 3, 5] [OUTCOME: Strong Hit]');
    expect(readFileSync(TRANSCRIPT_LH12, 'utf8')).toContain('⚔ A fight looms — the enemy');
  });

  it('played through the pipeline, its contract holds: the player\'s own shots are told as made, never undone', async () => {
    const apart = await playBlocked();
    // The control: the blocked line's request tells the fight's premise as not so — the line that said "never … a shot fired".
    expect(sectionOf(apart.request.blocked, 'NOT SO'), 'a27\'s request carries the [premise] line').toContain('- [premise] A fight under way is not so');
    sit.unstage();
    await stage();
    await sit.line('fire', lineOf('a29'), { reading: keptReply(RUN, 'a29', 'readLine'), reply: keptReply(RUN, 'a29', 'narratePacedInput') });
    await sit.line('offer', lineOf('a31'), { reading: keptReply(RUN, 'a31', 'readLine'), reply: keptReply(RUN, 'a31', 'narratePacedInput') });
    const offer = table.cards(f => f.pacedNarrative && f.offerReading).at(-1);
    expect(offer?.flags[MODULE_ID].suggestedMove, 'a31\'s Enter the Fray is offered on its card, not rolled').toBe('enter_the_fray');
    // a32: Enter the Fray rolled from the offer — 6 + edge 2 = 8 against 8 and 7.
    await sit.press('fray', f => f.pacedNarrative && f.offerReading, '[data-action="sf-paced-roll"]',
      { dice: actionDice(6, [8, 7]), reply: keptReply(RUN, FRAY.step, 'narrateResolution') });
    const views = joined(apart, sit.views());
    expect(views.request.fray, 'the fray narrates Enter the Fray\'s weak hit').toContain('[MOVE: Enter the Fray +edge] [ROLL: Action: 6 + 2 = 8 vs Challenge: 8, 7] [OUTCOME: Weak Hit]');
    // The control: the fray's request tells the fight as only offered — the
    // line that said "no shot is fired" — so the contract's "lacks" reads it.
    expect(sectionOf(views.request.fray, 'NOT YET'), 'the fray\'s request carries the [fight] line for a fight only offered').toContain(`[fight] ${OFFERED}`);
    expectContract(S, views, { depth: 1 });
    expectKeptRequests(S, sit);
    // Issue #410: the shot is said once, as what happened — TELL [made] — in both beats, beside the clauses
    // that end the lines that forbid. (measures/players-shot-made: told as fired in 25 of 45 before, 45 of 45 with it.)
    const MADE = '- [made] A shot or a blow the player\'s own line makes is made, in this narration: narrate it happening — the guns firing, the blow thrown — before anything else the line does';
    expect(sectionOf(views.request.fray, 'TELL')).toContain(MADE);
    expect(sectionOf(views.request.blocked, 'TELL')).toContain(MADE);
    expect(views.request.blocked).toContain('A shot or a blow the player\'s own line makes is made, as the line says, its effect left open');
  }, 60_000);
});
