/**
 * STARFORGED COMPANION
 * tests/unit/situationWhoVowAllyAlone.test.js
 *
 * Situation S29, "A who-vow's first milestone with the character's own
 * connection the only person met", at depth 1 (issue #405; issue #415,
 * decisions D1 and D2 — WHO-VOW-DECIDED-ON-THE-ALLY): played on a booted table
 * through the module's pipeline, its contract read from
 * test/ci/playwright/situations/list.json.
 *
 * Long haul 14's a35: the fight that served the vow was won, and its
 * narration decided who is behind it (issue #410, D3). The only person met
 * was Tamsin Vey, the connection Mira had made at a6, and DECIDE NOW offered
 * her — "one of the people the story has met if one fits (Tamsin Vey), else a
 * new name". The plan read "Tamsin Vey is behind the vow. She is not a
 * raider…": the ally named, and no culprit. Nothing after played toward it,
 * and the vow was fulfilled on an answer play had already given. Asked again
 * fifteen times as sent (measures/hold-out-round-14), the request made her
 * the culprit in 10, an ally naming no culprit in 2.
 *
 * D1: the character's own connection — a bond on the sheet, not a person only
 * recorded — is offered only alongside someone else; met alone, the plan
 * takes a new name (storyPeople.js culpritOffer). D2: the request asks for
 * the one responsible for what the vow sets out to answer, not "the one
 * behind it" (narratorPrompt.js whoVowNaming, decidesPlanNote).
 *
 * Played here: the vow sworn and undecided, Tamsin Vey's card and Mira's bond
 * with her, then a move card's ⚑ Mark Progress on Vow — the vow's first
 * milestone, as situation S1 plays it — answered with a35's reply, its plan
 * pointed at this table's request. Whether the narrator then names someone
 * new is depth 2's (S29.facts.notTheAlly).
 */

import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { situation, sectionOf } from '../../test/ci/playwright/lib/situations.mjs';
import { bootSituationTable, SituationTable, keptReply, keptRun, expectContract, expectKeptRequests, GM, MODULE_ID } from '../helpers/situationTable.js';

const S = situation('S29');
const DECIDE_BEAT = S.beats.find(b => b.id === 'decide').kept;
const RUN = DECIDE_BEAT.run;
const exchange = keptRun(RUN).exchanges.find(e => e.step === DECIDE_BEAT.step && e.kind === DECIDE_BEAT.kind);
const systemOf = (e) => (e?.system ?? []).map(id => keptRun(RUN).systemSections[id] ?? '').join('\n');
const A35 = keptReply(RUN, DECIDE_BEAT.step, 'narrateResolution');
const sidecarOf = (text) => JSON.parse(/```json\s*([\s\S]*?)```/.exec(text)?.[1] ?? '{}');
const proseOf = (text) => text.replace(/```json[\s\S]*$/, '').trim();
const A35_PLAN = (sidecarOf(A35).plans ?? []).find(p => /-vow$/.test(p.id)) ?? {};

const VOW = S.values.vow;
const HELD = S.values.held;
const DECIDE = '### DECIDE NOW';
const PLAN_REF = /- id (plan-[^:\s]+-vow):/;
const NEW_NAME = 'a person, by name: a new name, someone the story has not met yet';
// A person the narration drafted in play, by name, for the control.
const MET_IN_PLAY = { name: 'Jessa Rourke', description: 'A dockhand on the Bleakhold ring who waved the Kobayashi IV into its berth.', pronouns: 'she/her' };

let table;
let sit;
beforeAll(async () => { table = await bootSituationTable(); sit = new SituationTable(table); }, 30_000);
afterAll(() => table?.teardown());
afterEach(() => sit.unstage());

/** A card the GM's client posts, as the module posts it. */
const post = (content, flags) => table.client(GM).run(() => ChatMessage.create({ content, flags: { [MODULE_ID]: flags } }));

/** Mira's bond with her, as Make a Connection's hit leaves it: keyed to her record — or, `keyed: false`, by name alone. */
const bondItem = ({ keyed = true, lost = false } = {}) => ({ id: 'bond-tamsin', name: HELD, type: 'progress', system: { subtype: 'bond', rank: 3, current: 0, completed: false },
  flags: { [MODULE_ID]: { ...(keyed ? { connectionId: 'rec-tamsin' } : {}), ...(lost ? { lost: true } : {}) } } });

/**
 * Bleakhold Station after the fight: the vow sworn with no plan, and Tamsin
 * Vey's card. `bond`: Mira's bond Item with her (null for none — a person only
 * recorded); `alsoDrafted`: a person the narration drafted by name.
 */
async function stage({ bond = {}, alsoDrafted = null } = {}) {
  await sit.stage({
    state: { currentLocationId: 'act-bleak', currentLocationType: 'settlement', settlementIds: ['act-bleak'], connectionIds: ['conn-tamsin'],
      sceneFrame: { location: "the airlock controls at the Kobayashi IV's berth, Bleakhold Station", present: ['Mira Kestrel (she/her)'],
        situation: 'The cutter attacking the berth has broken off, wounded.' } },
    pc: { system: { pronouns: 'she/her' } },
    actors: [
      { id: 'act-bleak', name: 'Bleakhold Station', type: 'location', flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: 'rec-bleak', name: 'Bleakhold Station' } } } },
      { id: 'conn-tamsin', name: HELD, type: 'character', flags: { [MODULE_ID]: { entityType: 'connection', entityId: 'rec-tamsin', connection: {
        _id: 'rec-tamsin', name: HELD, role: 'salvage broker', rank: 'dangerous', relationshipTicks: 0, active: true, pronouns: 'she/her', history: [] } } } },
    ],
  });
  table.addItem('pc-mira', { id: 'vow-lanes', name: VOW, type: 'progress', system: { subtype: 'vow', rank: 3, current: 0, completed: false },
    flags: { [MODULE_ID]: { vowId: 'vow-lanes', vowSetupOffered: true } } });
  if (bond) table.addItem('pc-mira', bondItem(bond));
  if (alsoDrafted) {
    await post('<div class="sf-card">◈ New Entities Detected</div>', { draftEntityCard: true, narrationId: 'nar-ring',
      drafts: [{ index: 0, type: 'connection', name: alsoDrafted.name, description: alsoDrafted.description, pronouns: alsoDrafted.pronouns, status: 'pending' }] });
  }
  await sit.quiet();
}

/**
 * The vow's first milestone, from a move card's ⚑ Mark Progress on Vow; the
 * narrator answers with a35's reply — its plan under this table's request id —
 * or with `reply`.
 */
async function milestone({ reply = null } = {}) {
  await post('<div class="sf-move-result sf-strong-hit"><div class="sf-move-name">Take Decisive Action</div>'
    + '<div class="sf-milestone-suggest-row"><button type="button" class="sf-followup-btn" data-action="sf-reach-milestone">⚑ Mark Progress on Vow</button></div></div>',
  { moveResolution: true, resolutionId: 'res-a35', actorId: 'pc-mira', milestoneSuggestion: { eligible: true, vowCount: 1 } });
  await sit.quiet();
  return sit.press('decide', f => f.milestoneSuggestion?.eligible, '[data-action="sf-reach-milestone"]', {
    reply: reply ?? ((call) => {
      const ref = PLAN_REF.exec(sectionOf(call.system ?? '', DECIDE))?.[1] ?? null;
      const block = { ...sidecarOf(A35), reveals: [], plans: ref ? [{ ...A35_PLAN, id: ref }] : [] };
      return `${proseOf(A35)}\n\`\`\`json\n${JSON.stringify(block)}\n\`\`\``;
    }),
  });
}

const offeredIn = (request) => /one of the people the story has met if one fits \(([^)]*)\)/.exec(sectionOf(request, DECIDE))?.[1]?.split(', ') ?? [];

describe(`${S.id} — ${S.title} (issue #405, depth 1)`, () => {
  it('reads the kept run (setup): a35 offered the one person met, the character\'s own connection, and its plan named her and no culprit', () => {
    const decide = sectionOf(systemOf(exchange), DECIDE);
    expect(decide).toContain(`what is really behind the vow "${VOW}". Its truth names the one behind it — a person, by name: one of the people the story has met if one fits (${HELD}), else a new name;`);
    expect(systemOf(exchange)).toContain(`Connections: ${HELD} (relationship 0 of 10 boxes;`);
    expect(exchange.user).toContain('who is behind the vow, by name');
    expect(A35_PLAN.truth).toMatch(new RegExp(`^${HELD} is behind the vow\\. She is not a raider\\.`));
  });

  it('played through the pipeline, its contract holds: she is not offered, the plan takes a new name, and the request asks for the one responsible', async () => {
    await stage();
    await milestone();
    const request = sit.views().request.decide;
    expect(request, 'the milestone is the card\'s: the player wrote no line').toContain('THE MOVE — made from a button or the map; the player wrote no line');
    expect(sectionOf(request, DECIDE)).toContain(`what is really behind the vow "${VOW}". Its truth names the one responsible for what the vow sets out to answer — ${NEW_NAME}; a new one is shown in play, by name, before the truth is revealed.`);
    expect(request, 'the closing paragraph asks the same').toMatch(/Record it under "plans" in your fact block — who is responsible for what the vow sets out to answer, by name — and show none of it in the prose\.$/);
    const [plan] = sit.plans().filter(p => p.kind === 'vow');
    expect(plan, 'a35\'s plan is filed, decided: what the narrator decides is depth 2\'s').toMatchObject({ subject: { id: 'vow-lanes' }, truth: A35_PLAN.truth });
    expectContract(S, sit.views(), { depth: 1 });
    expectKeptRequests(S, sit);
  }, 60_000);

  it('a plan that names no one is asked for once more, in the same words: a new name, not the connection', async () => {
    await stage();
    await milestone({ reply: (call) => {
      const ref = PLAN_REF.exec(sectionOf(call.system ?? '', DECIDE))?.[1] ?? null;
      return `${proseOf(A35)}\n\`\`\`json\n${JSON.stringify({ newTruths: [], stateChanges: [], plans: ref ? [{ id: ref, truth: 'Someone on the station sells the convoy schedules.' }] : [] })}\n\`\`\``;
    } });
    const calls = sit.narrations('decide');
    expect(calls, 'asked once more').toHaveLength(2);
    expect(calls[1].userText).toMatch(/NAMES NO ONE\. Write this narration again, with its fact block, and give that plan a truth that names the one responsible for what the vow sets out to answer — a person, by name: a new name, someone the story has not met yet\.$/);
    expect(calls[1].userText).not.toContain(`(${HELD})`);
  }, 60_000);

  it('control: with someone else met — a person drafted in play, by name — she is offered beside them', async () => {
    await stage({ alsoDrafted: MET_IN_PLAY });
    await milestone();
    expect(offeredIn(sit.views().request.decide)).toEqual(expect.arrayContaining([HELD, MET_IN_PLAY.name]));
    expect(sit.views().request.decide).not.toContain(NEW_NAME);
  }, 60_000);

  it('control: a person only recorded — no bond on the sheet, or a bond severed — is offered alone, as before', async () => {
    for (const bond of [null, { lost: true }]) {
      await stage({ bond });
      await milestone();
      expect(offeredIn(sit.views().request.decide), JSON.stringify(bond)).toEqual([HELD]);
      sit.unstage();
    }
  }, 90_000);

  it('a bond made on the sheet by hand, with no key, is matched by her name: she is held', async () => {
    await stage({ bond: { keyed: false } });
    await milestone();
    expect(offeredIn(sit.views().request.decide)).toEqual([]);
    expect(sectionOf(sit.views().request.decide, DECIDE)).toContain(NEW_NAME);
  }, 60_000);
});
