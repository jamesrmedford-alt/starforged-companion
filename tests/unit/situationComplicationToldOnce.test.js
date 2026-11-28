/**
 * STARFORGED COMPANION
 * tests/unit/situationComplicationToldOnce.test.js
 *
 * Situation S21, "A chosen complication, told by its own follow-up, not asked
 * again", at depth 1 (issue #405): played on a booted table through the
 * module's pipeline, its contract read from
 * test/ci/playwright/situations/list.json.
 *
 * Round 8's a71–a73 (CHOSEN-COST-TOLD-TWICE): a71's line set a course for
 * Hollow Spire, a weak hit, and its narration left the cost to the player;
 * the cost card was answered after it — "Complication at destination" — and
 * a72's oracle follow-up narrated the complication ("A hand lands on the
 * counter beside your credits… The man from the berth has followed you
 * across the docks"). Its cost card was never stamped told, so a73's request
 * asked for it again — "[chosen-since] Since the last narration, Mira
 * Kestrel chose Complication at destination" — and a73 told it again: "The
 * cost of arriving shows at once. A complication has followed you here." So
 * were a25's and a32's. Played here as round 8 played them: a71's line with
 * its recorded reading, dice and reply; the cost card's third option pressed
 * by the player, its follow-up answered with a72's reply; then a73's line,
 * read as Develop Your Relationship with Tamsin Okoro, with its recorded
 * reading and reply.
 *
 * At depth 1 the replies are round 8's own: whether the next narration's
 * prose tells the cost again is the narrator's, measured at depths 2 and 3.
 * What the code asks the next narration for is this file's.
 *
 * The control plays the same beats with the complication's follow-up telling
 * nothing — its reply a fact block and no prose, so nothing is posted: then
 * the cost is still owed, the next request asks for it with the very
 * [chosen-since] line the contract's "lacks" rules out, and no check of the
 * contract holds — so none is met by a request that could never fail it.
 */

import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { situation, checksAt, evaluate } from '../../test/ci/playwright/lib/situations.mjs';
import { bootSituationTable, SituationTable, keptReply, keptRun, expectContract, expectKeptRequests, MODULE_ID } from '../helpers/situationTable.js';
import { actionDice } from '../helpers/scriptedDice.js';
import { bondItemFor } from '../helpers/fullStateFixture.js';

const S = situation('S21');
const kept = (id) => S.beats.find(b => b.id === id).kept;
const RUN = kept('course').run;
const exchange = (step, kind) => keptRun(RUN).exchanges.find(e => e.step === step && new RegExp(`(^|>)${kind}$`).test(e.kind ?? ''));
// The line as the reader was given it, to its closing quote (a71's line quotes speech of its own).
const lineOf = (step) => /PLAYER LINE\n"([\s\S]*)"\s*$/.exec(String(exchange(step, 'readLine')?.user ?? ''))?.[1] ?? '';
const SINCE = `[chosen-since] Since the last narration, Mira Kestrel chose ${S.values.chosen}.`;
const costCard = (f) => f.sufferCard && f.sufferPrompt;
const place = (id, name) => ({ id, name, type: 'location', flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: `rec-${id}`, name } } } });

let table;
let sit;
beforeAll(async () => { table = await bootSituationTable(); sit = new SituationTable(table); }, 30_000);
afterAll(() => table?.teardown());
afterEach(() => sit.unstage());

/**
 * The Kobayashi IV at her berth at Bleakhold Station, Hollow Spire charted;
 * Tamsin Okoro Mira's connection — a bond Item on her sheet, as round 8's
 * a71 read it ("Connections: \"Tamsin Okoro\" (dangerous, relationship 0 of
 * 10 boxes)") — her card last at her ledger stall at Hollow Spire.
 */
function stage() {
  const tamsin = { _id: 'rec-tamsin', name: 'Tamsin Okoro', role: 'salvage broker', rank: 'dangerous', relationshipTicks: 0, active: true, history: [], pronouns: 'she/her',
    lastKnown: { location: { value: 'at her ledger stall on the Hollow Spire docks', sessionNum: 1 } } };
  return sit.stage({
    state: { currentLocationId: 'act-bleak', currentLocationType: 'settlement', settlementIds: ['act-bleak', 'act-hollow'], connectionIds: ['conn-tamsin'],
      sceneFrame: { location: 'Kobayashi IV\'s berth, Bleakhold Station', present: ['Mira Kestrel'],
        situation: 'The burn is properly dressed, and a visitor at the hatch waits for Mira to speak about the dead cutter' } },
    pc: { items: { contents: [bondItemFor(tamsin)] } },
    actors: [place('act-bleak', 'Bleakhold Station'), place('act-hollow', 'Hollow Spire'),
      { id: 'conn-tamsin', name: tamsin.name, type: 'character', flags: { [MODULE_ID]: { entityType: 'connection', entityId: tamsin._id, connection: tamsin } } }],
  });
}

/**
 * a71 to a73 as round 8 played them — the complication's follow-up answered
 * with a72's reply, or with `followup`. Returns the cost card's `toldBy` as
 * the follow-up left it, and the follow-up's own narration card.
 */
async function play({ followup = keptReply(RUN, 'a72', 'narrateOracleFollowup') } = {}) {
  await stage();
  // a71: Set a Course +supply, 2 + 5 = 7 against 5 and 9 — a weak hit, its cost the player's to choose.
  await sit.line('course', lineOf('a71'), { reading: keptReply(RUN, 'a71', 'readLine'), dice: actionDice(2, [5, 9]),
    reply: keptReply(RUN, 'a71', 'narrateResolution') });
  expect(table.cards(f => costCard(f) && !f.resolved).at(-1)?.content, 'the cost is left to the player, on a card').toMatch(/Complication at destination/);
  // The card answered after the weak hit's narration: its third option, a complication at the destination.
  await sit.press('choose', costCard, '[data-action="sf-suffer-pick"]', { index: 2, reply: followup });
  const card = table.cards(costCard).at(-1);
  expect(card?.flags[MODULE_ID], 'the card is answered after the roll\'s narration').toMatchObject({ resolved: true, chosenIndex: 2, pickedAfterNarration: true });
  expect(sit.narrations('choose'), 'the complication is narrated by its own follow-up').toHaveLength(1);
  const told = card.flags[MODULE_ID].toldBy ?? null;
  const followupCard = table.cards(f => f.oracleNarrationCard).at(-1) ?? null;
  // a73: the next line, read as Develop Your Relationship with Tamsin Okoro.
  await sit.line('next', lineOf('a73'), { reading: keptReply(RUN, 'a73', 'readLine'), reply: keptReply(RUN, 'a73', 'narrateResolution') });
  return { told, followupCard };
}

describe(`${S.id} — ${S.title} (issue #405, depth 1)`, () => {
  it('reads the kept run (setup): a71 a weak hit with its cost to choose, a72 the complication\'s follow-up, a73 asked for it again', () => {
    expect(exchange('a71', 'narrateResolution').user).toContain('[MOVE: Set a Course +supply] [ROLL: Action: 2 + 5 = 7 vs Challenge: 5, 9] [OUTCOME: Weak Hit]');
    expect(exchange('a71', 'narrateResolution').user).toContain('- [cost] THE COST IS THE PLAYER\'S CHOICE.');
    expect(exchange('a72', 'narrateOracleFollowup').user).toMatch(new RegExp(`^The player chose a complication as the cost of their last move:\\nComplication: ${S.values.chosen}\\n`));
    expect(keptReply(RUN, 'a72', 'narrateOracleFollowup')).toMatch(new RegExp(`^${S.values.told}`));
    expect(exchange('a73', 'narrateResolution').user).toContain(SINCE);
    expect(keptReply(RUN, 'a73', 'narrateResolution')).toContain('The cost of arriving shows at once. A complication has followed you here');
    expect(JSON.parse(keptReply(RUN, 'a73', 'readLine'))).toMatchObject({ move: 'develop_your_relationship', target: 'Tamsin Okoro' });
  });

  it('played through the pipeline, its contract holds: the complication\'s follow-up tells it, and the next narration is not asked for it again', async () => {
    const { told, followupCard } = await play();
    expect(sit.request('next'), 'the next line is narrated as Develop Your Relationship, as a73 was').toContain('[MOVE: Develop Your Relationship]');
    expectContract(S, sit.views(), { depth: 1 });
    expectKeptRequests(S, sit);
    // The follow-up stamped its cost card told, with its own narration's id.
    expect(followupCard?.flags[MODULE_ID]?.narrationId, 'the follow-up posted its narration').toBeTruthy();
    expect(told, 'the follow-up stamped the cost card told').toBe(followupCard.flags[MODULE_ID].narrationId);
  }, 60_000);

  it('control: with the follow-up telling nothing, the complication is still owed — the next request asks for it, and meets no check of the contract', async () => {
    // The follow-up's reply a fact block and no prose: nothing is posted, so nothing told the cost.
    const { told, followupCard } = await play({ followup: '```json\n{"newTruths":[],"stateChanges":[]}\n```' });
    expect(followupCard, 'the follow-up posted no narration').toBeNull();
    expect(told, 'no narration told the cost: its card is not stamped').toBeNull();
    const views = sit.views();
    expect(views.request.next).toContain(SINCE);
    for (const c of checksAt(S, 1)) expect(evaluate(c, views, S.values).ok, `${c.id} is not met by a request that asks for the cost`).toBe(false);
    // …and the narration that told it stamps it: told once.
    const next = table.cards(f => f.narratorCard && f.narrationId).at(-1);
    expect(table.cards(costCard).at(-1)?.flags[MODULE_ID]?.toldBy, 'the next narration, which told it, stamped it').toBe(next?.flags[MODULE_ID]?.narrationId);
  }, 60_000);
});
