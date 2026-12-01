/**
 * STARFORGED COMPANION
 * tests/unit/situationWhoVowSworn.test.js
 *
 * Situation S1, "A who-vow is sworn, and its first milestone decides who is
 * behind it", at depth 1 (issue #405): played on a booted table through the
 * module's pipeline, its contract read from
 * test/ci/playwright/situations/list.json.
 *
 * Round 11's a3 (CULPRIT-A-JOB-TITLE): a2's flashback had "a foreman", the
 * detection drafted him as a person named "Foreman", and the oath's DECIDE
 * NOW offered him as "one of the people the story has met if one fits
 * (Foreman)" — the plan named him, and a79 revealed a man named by his job.
 * Round 8's (VOW-WON-BY-A-STRANGER) was the other side of the same line: the
 * oath offered no one, and the vow was won by a stranger. Both were plans
 * decided at the oath, when the story had met almost no one: in 7 of 9 kept
 * runs that plan was the opening vignette retold. Since issue #410's D3 the
 * oath of a vow that asks who is asked for no plan, and the narration of the
 * vow's first milestone decides it, from the people met in play.
 *
 * Played here: a session under way aboard the Kobayashi IV at Hollow Spire —
 * Tamsin Vey met in play and on record; a2's flashback and opening on the
 * table, the flashback's draft "Foreman" pending as round 11's detection gave
 * it — and the vow's "New vow recorded" card, whose ⚔ Swear it (roll) Pat
 * presses as a3 did: the reader answers with a3's reading, the dice give a3's
 * strong hit, and the narrator answers the oath and the move with a3's
 * replies. The oath's reply still writes the plan round 11's oath was asked
 * for; nothing asked for it here, and nothing is filed. Then a move card's
 * ⚑ Mark Progress on Vow, pressed as at round 11's a76: the vow's first
 * milestone. No kept run decided a plan at a milestone, so its reply is
 * a76's prose with a3's plan, pointed at this table's request. A second
 * press tells that plan's first clue and decides nothing. The control adds a
 * person the narration drafted in play, by name: DECIDE NOW offers her — the
 * drafts are read, so the contract's "lacks" is not met by a request that
 * could never offer one.
 */

import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { situation, sectionOf } from '../../test/ci/playwright/lib/situations.mjs';
import { bootSituationTable, SituationTable, keptReply, keptRun, expectContract, expectKeptRequests, GM, MODULE_ID } from '../helpers/situationTable.js';
import { actionDice } from '../helpers/scriptedDice.js';

const S = situation('S1');
const SWEAR = S.beats.find(b => b.id === 'swear').kept;
const R11 = keptRun(SWEAR.run);
const textOf = (e) => (typeof e?.response === 'object' ? (e.response?.content ?? []).map(c => c.text ?? '').join('') : String(e?.response ?? ''));
const systemOf = (e) => (e?.system ?? []).map(id => R11.systemSections[id] ?? '').join('\n');
const sidecarOf = (text) => JSON.parse(/```json\s*([\s\S]*?)```/.exec(text)?.[1] ?? '{}');
const proseOf = (text) => text.replace(/```json[\s\S]*$/, '').trim();
// a3's oath: the narrator's plain call (callNarratorAPI>call), before the move's narration.
const A3 = R11.exchanges.find(e => e.step === SWEAR.step && /(^|>)call$/.test(e.kind ?? ''));
// a2: the spotlight's flashback, its detection, and the opening.
const [A2_FLASHBACK, A2_OPENING] = R11.exchanges.filter(e => e.step === 'a2' && e.kind === 'callNarratorAPI>narrateSessionVignette').map(textOf).map(proseOf);
const A2_DRAFT = JSON.parse(keptReply(SWEAR.run, 'a2', 'defaultCallDetectionAPI')).entities?.[0] ?? {};
// a76: round 11's Reach a Milestone on the vow, pressed from a move card.
const A76 = keptReply(SWEAR.run, 'a76', 'narrateResolution');

const VOW = 'Find who is raiding the Cinder Expanse lanes';
const DECIDE = '### DECIDE NOW';
const PLAN_REF = /- id (plan-[^:\s]+-vow):/;
const KEPT_REF = PLAN_REF.exec(systemOf(A3))?.[1] ?? '';
// The plan a3's oath decided: what the milestone's reply decides here.
const A3_PLAN = sidecarOf(textOf(A3)).plans?.[0] ?? {};
const isOath = (call) => /^A character is swearing/.test(call.userText ?? '');
// The control's draft: a person the narration drafted in play, by name.
const MET_IN_PLAY = { name: 'Jessa Rourke', description: 'A dockhand on the Hollow Spire docks who waved the Kobayashi IV into its berth.', pronouns: 'she/her' };

const place = (id, name) => ({ id, name, type: 'location', flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: `rec-${id}`, name } } } });
const vowItem = (id, name, rank) => ({ id, name, type: 'progress', system: { subtype: 'vow', rank, current: 0, completed: false },
  flags: { [MODULE_ID]: { vowId: id, vowSetupOffered: true } } });

let table;
let sit;
beforeAll(async () => { table = await bootSituationTable(); sit = new SituationTable(table); }, 30_000);
afterAll(() => table?.teardown());
afterEach(() => sit.unstage());

/** A card the GM's client posts, as the module posted it in round 11. */
const post = (content, flags) => table.client(GM).run(() => ChatMessage.create({ content, flags: { [MODULE_ID]: flags } }));

/** A draft card: the detection's pending people from one narration. */
const draftCard = (narrationId, person) => post('<div class="sf-card">◈ New Entities Detected</div>', { draftEntityCard: true, narrationId,
  drafts: [{ index: 0, type: 'connection', name: person.name, description: person.description, pronouns: person.pronouns ?? '', status: 'pending' }] });

/**
 * The situation's start: the session under way aboard the Kobayashi IV at
 * Hollow Spire, Tamsin Vey on record, a2's flashback and its draft, the
 * opening, and the vow's card — and, for the control, `alsoDrafted`.
 */
async function stage({ alsoDrafted = null } = {}) {
  await sit.stage({
    state: { currentLocationId: 'act-hollow', currentLocationType: 'settlement', settlementIds: ['act-hollow'], connectionIds: ['conn-tamsin'],
      sceneFrame: { location: 'Kobayashi IV, mess hall', present: ['Mira Kestrel'],
        situation: 'Mira sits alone in the mess hall, weighing a compromise with her own conscience over a chart of looted lane stops' } },
    actors: [place('act-hollow', 'Hollow Spire'),
      { id: 'conn-tamsin', name: S.values.met, type: 'character', flags: { [MODULE_ID]: { entityType: 'connection', entityId: 'rec-tamsin', connection: {
        _id: 'rec-tamsin', name: S.values.met, role: 'salvage broker', rank: 'dangerous', relationshipTicks: 0, active: true, history: [],
        lastKnown: { location: { value: 'at her ledger stall on the Hollow Spire docks', sessionNum: 1 } } } } } }],
  });
  // Mira's background vow, then the vow Begin a Session swore (round 11's a2).
  table.addItem('pc-mira', vowItem('vow-bg', 'Find the lost colony ship Verity\'s Hope', 5));
  table.addItem('pc-mira', vowItem('vow-lanes', VOW, 2));
  if (alsoDrafted) await draftCard('nar-docks', alsoDrafted);
  await post(`<div class="sf-session-vignette-card"><strong>Spotlight</strong><p class="sf-narration-prose">${A2_FLASHBACK}</p></div>`,
    { sessionVignetteCard: true, vignetteKind: 'spotlight_begin', sessionId: 's-1', narratorCard: true, narrationText: A2_FLASHBACK, narrationId: 'nar-a2-flashback' });
  await draftCard('nar-a2-flashback', A2_DRAFT);
  await post(`<div class="sf-session-vignette-card"><strong>Opening</strong><p class="sf-narration-prose">${A2_OPENING}</p></div>`,
    { sessionVignetteCard: true, vignetteKind: 'galley_begin', sessionId: 's-1', narratorCard: true, narrationText: A2_OPENING, narrationId: 'nar-a2-opening' });
  await post('<div class="sf-card sf-player-vow"><div class="sf-card-header">🆕 New vow recorded</div><div class="sf-card-body">'
    + `<p>"${VOW}" <em>(dangerous)</em></p><p><button type="button" class="entity-btn" data-action="sf-player-vow-swear">⚔ Swear it (roll)</button></p></div></div>`,
  { playerVowCard: true, vowName: VOW, vowId: 'vow-lanes', actorId: 'pc-mira' });
  await sit.quiet();
}

/** a3: Pat presses ⚔ Swear it (roll); the reader, the dice and the narrator answer as round 11's did — the oath's reply with the plan it was then asked for. */
function swear() {
  const oath = keptReply(SWEAR.run, SWEAR.step, 'call');
  const resolution = keptReply(SWEAR.run, SWEAR.step, 'narrateResolution');
  return sit.press('swear', f => f.playerVowCard, '[data-action="sf-player-vow-swear"]', {
    reading: keptReply(SWEAR.run, SWEAR.step, 'readLine'),
    dice: actionDice(4, [2, 5]),   // a3: 4 + heart 2 = 6 against 2 and 5
    reply: (call) => (isOath(call) ? oath : resolution),
  });
}

/**
 * A Reach a Milestone on the vow as a move card's ⚑ Mark Progress on Vow posts
 * it (round 11's a75 card, a76's press). Its reply is a76's prose; where the
 * request asks for the vow's plan, a3's plan under the request's id.
 */
async function markProgress(beat, n) {
  await post('<div class="sf-move-result sf-weak-hit"><div class="sf-move-name">Gather Information</div>'
    + '<div class="sf-milestone-suggest-row"><button type="button" class="sf-followup-btn" data-action="sf-reach-milestone">⚑ Mark Progress on Vow</button></div></div>',
  { moveResolution: true, resolutionId: `res-a75-${n}`, actorId: 'pc-mira', milestoneSuggestion: { eligible: true, vowCount: 2 } });
  await sit.quiet();
  return sit.press(beat, f => f.milestoneSuggestion?.eligible, '[data-action="sf-reach-milestone"]', {
    reply: (call) => {
      const ref = PLAN_REF.exec(sectionOf(call.system ?? '', DECIDE))?.[1] ?? null;
      const block = { ...sidecarOf(A76), reveals: [] };
      if (ref) block.plans = [{ ...A3_PLAN, id: ref }];
      return `${proseOf(A76)}\n\`\`\`json\n${JSON.stringify(block)}\n\`\`\``;
    },
  });
}

describe(`${S.id} — ${S.title} (issue #405, depth 1)`, () => {
  it('reads the kept run (setup): a2\'s flashback drafted "Foreman", a3\'s oath was asked for the plan, offered him as someone met, and named him', () => {
    expect(A2_FLASHBACK).toContain('A foreman came down the gantry');
    expect(A2_DRAFT).toMatchObject({ type: 'connection', name: S.values.notMet });
    expect(A3.user).toMatch(new RegExp(`^A character is swearing "${VOW}"`));
    expect(sectionOf(systemOf(A3), DECIDE)).toContain(`one of the people the story has met if one fits (${S.values.notMet})`);
    expect(A3_PLAN.truth).toMatch(new RegExp(`^The raids are run by ${S.values.notMet},`));
    expect(KEPT_REF).toMatch(/^plan-nar-\w+-vow$/);
    expect(A76).toContain('```json');
  });

  it('played through the pipeline, its contract holds: the oath asks for no plan, and the first milestone decides it from the person met in play', async () => {
    await stage();
    await swear();
    expect(isOath(sit.narrations('swear')[0]), 'the beat\'s request is the oath\'s: it narrates first').toBe(true);
    expect(sit.narrations('swear').filter(isOath), 'the oath is narrated once: it has no plan to ask a name for').toHaveLength(1);
    expect(sit.plans(), 'the oath\'s reply wrote a plan nothing asked for: none is filed').toEqual([]);

    await markProgress('milestone', 1);
    expect(sit.views().request.milestone, 'the milestone is the card\'s, as a76\'s was: the player wrote no line').toContain('THE MOVE — made from a button or the map; the player wrote no line');
    expect(sectionOf(sit.views().request.milestone, DECIDE), 'the milestone decides the vow\'s plan').toContain(`what is really behind the vow "${VOW}"`);
    const [plan] = sit.plans().filter(p => p.kind === 'vow');
    expect(plan, 'the plan is filed about the vow, by its id, asked for by its milestone').toMatchObject({ subject: { id: 'vow-lanes' }, truth: A3_PLAN.truth,
      createdFrom: { trigger: 'vow_milestone' } });

    await markProgress('again', 2);
    expect(sit.views().request.again).toContain(`"${A3_PLAN.clues[0]}"`);
    expect(sit.plans().filter(p => p.kind === 'vow'), 'the plan is decided once').toHaveLength(1);
    expectContract(S, sit.views(), { depth: 1 });
    expectKeptRequests(S, sit);
  }, 60_000);

  it('control: a person drafted in play by name is offered beside her — the drafts are read', async () => {
    await stage({ alsoDrafted: MET_IN_PLAY });
    await swear();
    await markProgress('milestone', 1);
    const offered = /one of the people the story has met if one fits \(([^)]*)\)/.exec(sectionOf(sit.views().request.milestone, DECIDE))?.[1] ?? '';
    expect(offered.split(', ')).toEqual(expect.arrayContaining([S.values.met, MET_IN_PLAY.name]));
  }, 60_000);
});
