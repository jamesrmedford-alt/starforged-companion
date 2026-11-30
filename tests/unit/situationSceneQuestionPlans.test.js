/**
 * STARFORGED COMPANION
 * tests/unit/situationSceneQuestionPlans.test.js
 *
 * Situation S12, "A scene question with a hidden plan in play", at depth 1
 * (issue #405): played on a booted table through the module's pipeline, its
 * contract read from test/ci/playwright/situations/list.json.
 *
 * Round 11's a83 (SCENE-ANSWER-SEES-HIDDEN-PLANS; round 10's a80 the same):
 * the `@scene` answer's request held the world snapshot's HIDDEN PLANS and
 * an UNREVEALED block, with a rule never to state them — and asked whom Mira
 * would trust with her life, it told Tamsin's hidden truth, "she keeps a
 * second ledger of her own". Played here: the scene at Bleakhold Station as
 * a83 had it — the clerk at the desk, Tamsin, bonded, over the comm — and
 * her agenda decided and unrevealed, filed on the GM's client as round 11's
 * snapshot held it; Pat types a83's question in chat as "@scene …", so the
 * chat's command routing hands it to the answer — never interrogateScene
 * called directly — and the narrator answers with a83's recorded reply.
 *
 * The contract's checks at depth 1 are both "lacks". The control asks the
 * same question as a line of play, with the plan in play: its request holds
 * the plans and UNREVEALED, so the answer's lack of them is no table that
 * never had a plan to give (the reader and the narrator answer it with a84's
 * recorded replies — round 11's next line, a plain question in that scene).
 */

import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { situation, checksAt, evaluate } from '../../test/ci/playwright/lib/situations.mjs';
import { bootSituationTable, SituationTable, keptReply, keptRun, expectContract, expectKeptRequests, GM, MODULE_ID } from '../helpers/situationTable.js';

const S = situation('S12');
const ASK = S.beats.find(b => b.id === 'ask').kept;
const QUESTION = 'Which person in this sector would I trust with my life?';
// Round 11's next line (a84): a plain question of play in the same scene, read as no move and narrated.
const A84 = 'a84';
const TAMSIN = 'Tamsin Okoro';

// Tamsin's agenda as a83's snapshot held it (HIDDEN PLANS — "NPC agenda — Tamsin Okoro"), every clue shown.
const AGENDA = {
  kind: 'npcAgenda',
  subject: { type: 'connection', name: TAMSIN },
  truth: 'Tamsin keeps a second ledger of schedules she brokered under the counter, and she is protecting the Spire docks that feed her. She dreads that exposing the raids would cost her the only place she holds.',
  wants: 'To defend the Hollow Spire docks and keep her stall, and her part in the schedules, out of anyone\'s audit.',
  knows: 'Which buyers asked for lane schedules before the sackings, and who paid in water ration chits.',
  escalation: [
    { id: 'e1', text: 'She tests Mira with a small paid errand before saying more.' },
    { id: 'e2', text: 'If pressed hard, she shuts the ledger away and goes cold.' },
    { id: 'e3', text: 'If threatened, she warns the buyers that someone is asking.' },
  ],
  clues: [
    { id: 'c1', text: 'She will not let the ledger leave her thumb.', revealed: true },
    { id: 'c2', text: 'Water ration chits sit in her till in odd amounts.', revealed: true },
    { id: 'c3', text: 'She knows lane timings too precisely for a broker of scrap.', revealed: true },
  ],
  resolutions: ['She trusts Mira and opens the ledger.', 'She sells Mira out to the buyers.'],
  sessionId: 's-1',
};

const place = (id, name) => ({ id, name, type: 'location', flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: `rec-${id}`, name } } } });

let table;
let sit;
beforeAll(async () => { table = await bootSituationTable(); sit = new SituationTable(table); }, 30_000);
afterAll(() => table?.teardown());
afterEach(() => sit.unstage());

/** a83's scene, and Tamsin's agenda filed on the GM's client — decided, its truth unrevealed. */
async function stage() {
  await sit.stage({
    state: { currentLocationId: 'act-bleak', currentLocationType: 'settlement', settlementIds: ['act-bleak', 'act-hollow'], connectionIds: ['conn-tamsin'],
      sceneFrame: { location: 'the berth clerk\'s desk on the dock at Bleakhold Station', present: ['Mira Kestrel', 'Clerk'], remote: [TAMSIN],
        pronouns: [{ name: 'Clerk', pronouns: 'he/him' }, { name: TAMSIN, pronouns: 'she/her' }],
        situation: 'Tamsin is on the comm while the clerk keeps to the hatch' } },
    actors: [place('act-bleak', 'Bleakhold Station'), place('act-hollow', 'Hollow Spire'),
      { id: 'conn-tamsin', name: TAMSIN, type: 'character', system: { pronouns: 'she/her' }, flags: { [MODULE_ID]: { entityType: 'connection', entityId: 'rec-tamsin', connection: {
        _id: 'rec-tamsin', name: TAMSIN, role: 'salvage broker', rank: 'dangerous', relationshipTicks: 0, bonded: true, active: true, pronouns: 'she/her', history: [],
        lastKnown: { location: { value: 'at her ledger stall, across the counter from the PC', sessionNum: 1 } } } } } }],
  });
  const { createSkeleton } = await table.client(GM).import('../../src/world/secrets.js');
  const plan = await table.client(GM).run(() => createSkeleton({ ...AGENDA, sceneId: 'sc-earlier' }, { byGm: true }));
  await sit.quiet();
  return plan;
}

describe(`${S.id} — ${S.title} (issue #405, depth 1)`, () => {
  it('reads the kept run (setup): a83 was given the plans and UNREVEALED, and told Tamsin\'s hidden truth', () => {
    const run = keptRun(ASK.run);
    const a83 = run.exchanges.find(e => e.step === ASK.step && e.kind === ASK.kind);
    const system = a83.system.map(id => run.systemSections[id]).join('\n');
    expect(a83.user).toContain(`"${QUESTION}"`);
    expect(system).toContain('### HIDDEN PLANS — FOR THE NARRATOR ONLY');
    expect(system).toContain('## UNREVEALED — FOR THE NARRATOR ONLY');
    expect(system).toContain(AGENDA.truth);
    expect(keptReply(ASK.run, ASK.step, 'interrogateScene')).toContain(S.values.hidden);
  });

  it('played through the chat, its contract holds: the answer\'s request has no hidden plan and no UNREVEALED', async () => {
    const plan = await stage();
    expect(sit.plans().find(p => p.id === plan.id), 'her agenda is decided and unrevealed').toMatchObject({ truthRevealed: false });
    await sit.line('ask', `@scene ${QUESTION}`, { reply: keptReply(ASK.run, ASK.step, 'interrogateScene') });
    const answer = table.cards(f => f.sceneResponse && !f.sceneFallback).at(-1);
    expect(answer?.flags?.[MODULE_ID]?.narrationText, 'the chat routed the line to the answer, which posted').toBe(keptReply(ASK.run, ASK.step, 'interrogateScene'));
    expect(sit.narrations('ask'), 'answered once: no re-ask').toHaveLength(1);
    expectContract(S, sit.views(), { depth: 1 });
    expectKeptRequests(S, sit);
  }, 60_000);

  it('control: the same question as a line of play, the plan in play — its request holds the plans and UNREVEALED', async () => {
    const plan = await stage();
    await sit.line('line', QUESTION, { reading: keptReply(ASK.run, A84, 'readLine'), reply: keptReply(ASK.run, A84, 'narratePacedInput') });
    const request = sit.views().request.line;
    expect(request, 'a line of play is narrated').toBeTruthy();
    expect(request).toContain('### HIDDEN PLANS — FOR THE NARRATOR ONLY');
    expect(request).toContain('## UNREVEALED — FOR THE NARRATOR ONLY');
    expect(request).toContain(`NPC agenda — ${TAMSIN} (id ${plan.id})`);
    expect(request).toContain(S.values.hidden);
    // Read as the answer's request, it breaks every check the contract asks of the answer at depth 1.
    for (const check of checksAt(S, 1)) {
      expect(evaluate(check, { request: { [check.beat]: request } }, S.values).ok, `${check.id} on a line of play`).toBe(false);
    }
  }, 60_000);
});
