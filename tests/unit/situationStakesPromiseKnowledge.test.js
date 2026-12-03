/**
 * STARFORGED COMPANION
 * tests/unit/situationStakesPromiseKnowledge.test.js
 *
 * Situation S28, "A hit on stakes that promise knowledge", at depth 1 (issue
 * #405; issue #415, decisions D5 and D7 — STAKES-HIT-FILED-UNTOLD): played on
 * a booted table through the module's pipeline, its contract read from
 * test/ci/playwright/situations/list.json.
 *
 * Long haul 14's a23: out on the expedition to a hauler's distress call, Mira
 * went over the drifting hauler's hull "looking for who stripped it and what
 * knocked from inside". The reader set its stakes — "On a hit: You learn who
 * stripped the hauler and what is knocking inside." — and Explore a Waypoint
 * came up a weak hit. The narration told neither: "Someone gutted this hauler
 * and wanted it to pass for a wreck", and the knocking "comes again". The
 * record filed the stakes' own words as what the dice decided ("Drifting
 * hauler at the distress call source — You learn who stripped the hauler and
 * what is knocking inside — though not cleanly…"), and `!truth list` showed
 * the player that line at a39 (provenance.js decidedOfMove files a hit's
 * stakes without reading the narration).
 *
 * Decision D5: stakes that only promise knowledge are not filed as a fact,
 * and the request carries them as something this narration must tell. Both
 * checks are marked known until issue #415's slice 4 is built: each is
 * asserted to fail still, as the fault shows, and the fix takes the marks off.
 *
 * Played here: the expedition under way and the hauler found (as a22 left
 * it), then a23's line with its recorded reading, its dice (3 + wits 3 = 6
 * against 2 and 6, a weak hit) and its reply.
 */

import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { situation, evaluate, sectionOf } from '../../test/ci/playwright/lib/situations.mjs';
import { bootSituationTable, SituationTable, keptReply, keptRun, expectContract } from '../helpers/situationTable.js';
import { actionDice } from '../helpers/scriptedDice.js';

const S = situation('S28');
const HIT = S.beats.find(b => b.id === 'hit').kept;
const RUN = HIT.run;
const exchange = (step, kind) => keptRun(RUN).exchanges.find(e => e.step === step && new RegExp(`(^|>)${kind}$`).test(e.kind ?? ''));
const lineOf = (step) => /PLAYER LINE\n"([\s\S]*)"\s*$/.exec(String(exchange(step, 'readLine')?.user ?? ''))?.[1] ?? '';
const proseOf = (text) => String(text ?? '').split('```')[0].trim();
const check = (id) => S.contract.find(c => c.id === id);
/** As round 14 filed it, and as the record has it still. */
const FILED = `truth [dice] Drifting hauler at the distress call source — ${S.values.stakeHit.replace(/\.$/, '')} — though not cleanly: a cost or a complication comes with it.`;

let table;
let sit;
beforeAll(async () => { table = await bootSituationTable(); sit = new SituationTable(table); }, 30_000);
afterAll(() => table?.teardown());
afterEach(() => sit.unstage());

/**
 * The expedition to the distress call under way (a22 began it, three boxes
 * marked), the Kobayashi IV alongside the hauler; then a23's line — its
 * reading's stakes, or `stakes` over them.
 */
async function play({ stakes = null } = {}) {
  await sit.stage({
    state: { sceneFrame: { location: 'aboard the Kobayashi IV, off the charted lanes', present: ['Mira Kestrel (she/her)'],
      situation: 'A hauler drifts with its running lights out, its name scraped away and a fresh weld across its plating; something aboard knocked twice from inside.' } },
    pc: { system: { pronouns: 'she/her' } },
    tracks: [{ id: 'exp-hauler', label: "Source of the hauler's distress call", type: 'expedition', rank: 'troublesome', ticks: 12, completed: false }],
  });
  const reading = JSON.parse(keptReply(RUN, HIT.step, 'readLine'));
  if (stakes) reading.stakes = { ...reading.stakes, ...stakes };
  // a23: Explore a Waypoint +wits, 3 + 3 = 6 against 2 and 6 — a weak hit.
  await sit.line('hit', lineOf(HIT.step), { reading: JSON.stringify(reading), dice: actionDice(3, [2, 6]), reply: keptReply(RUN, HIT.step, 'narrateResolution') });
  expect(sit.request('hit'), 'the line is narrated as Explore a Waypoint, a weak hit, as a23 was').toContain('[MOVE: Explore a Waypoint +wits] [ROLL: Action: 3 + 3 = 6 vs Challenge: 2, 6] [OUTCOME: Weak Hit]');
}

describe(`${S.id} — ${S.title} (issue #405, depth 1)`, () => {
  it('reads the kept run (setup): a23 was told the stakes under TELL, told neither, and the line was filed as the dice\'s', () => {
    expect(keptReply(RUN, HIT.step, 'readLine')).toContain(`"hit": "${S.values.stakeHit}"`);
    const tell = sectionOf(exchange(HIT.step, 'narrateResolution').user, 'TELL');
    expect(tell).toContain(`  - On a hit: ${S.values.stakeHit}`);
    expect(tell).toContain('This is a weak hit: deliver the hit as stated, with the cost or complication the move outcome names.');
    const prose = proseOf(keptReply(RUN, HIT.step, 'narrateResolution'));
    expect(prose).toContain('Someone gutted this hauler and wanted it to pass for a wreck.');
    expect(prose).toContain('The knocking comes again');
    // a39's `!truth list` showed the player the stakes as what the dice decided.
    const observer = JSON.parse(readFileSync(new URL(`../../test/ci/playwright/explorations/${RUN}/observer.json`, import.meta.url), 'utf8'));
    const listed = observer.messages.find(m => m.step === 'a39' && /Fact Continuity/.test(m.text ?? ''));
    expect(listed?.text).toContain(FILED.replace(/^truth \[dice\] /, ''));
  });

  it('played through the pipeline, its contract is read: both checks fail as STAKES-HIT-FILED-UNTOLD shows, until slice 4', async () => {
    await play();
    expectContract(S, sit.views(), { depth: 1 });
    // What the fault is, as the record holds it: the stakes' words filed as the dice's.
    expect(String(sit.views().record.hit).split('\n')).toContain(FILED);
  }, 60_000);

  it('control: a hit on stakes that promise no knowledge is filed as the dice decided it — the record check reads the knowledge form only', async () => {
    await play({ stakes: { hit: 'You reach the welded cargo hatch before the knocking stops.' } });
    const views = sit.views();
    expect(String(views.record.hit).split('\n')).toContain('truth [dice] Drifting hauler at the distress call source — You reach the welded cargo hatch before the knocking stops — though not cleanly: a cost or a complication comes with it.');
    expect(evaluate(check('S28.record.unfiled'), views, S.values).ok, 'nothing promised knowledge, and nothing of the kind is filed').toBe(true);
  }, 60_000);
});
