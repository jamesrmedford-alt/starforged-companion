/**
 * STARFORGED COMPANION
 * tests/unit/whoVowDecidedAtFirstMilestone.test.js
 *
 * Issue #410, D3 — a who-vow's culprit is decided at the vow's first
 * milestone, from people met in play. The opening vignette may not show the
 * plan, and until that milestone the vow has no hidden answer.
 *
 * Decided at the oath, the plan was the opening vignette retold in 7 of 9
 * kept runs: at the oath the story has met almost no one. So, on the table:
 *
 * - the oath of a vow that asks who asks for no plan and files none; a vow
 *   that asks no who is asked at its oath, as before;
 * - the narration of the vow's first Reach a Milestone carries the plan's
 *   request, DECIDE NOW offering the people the story has met — and no clue,
 *   since there is none yet; the won fight that serves the vow counts, its
 *   victory card's ⚑ narrating nothing;
 * - "first" is read from what is stored (the vow has no plan), so a milestone
 *   whose reply decided nothing, or whose narration the X-Card took back, is
 *   followed by one that asks again;
 * - the next milestone tells the plan's first clue and decides nothing;
 * - a Fulfill Your Vow that hits before any milestone decides the plan and
 *   tells it in that narration; the code files the plan ended, and revealed
 *   when the prose told it. Forsake Your Vow decides nothing;
 * - a plan of a who-vow filed earlier with its rolls alone is decided by a
 *   milestone or by the vow's end, and by no other beat;
 * - a session's opening vignette is given no who-vow's plan: not in play, and
 *   not in its copy of the world snapshot. A closing cutaway is given it as
 *   before.
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';
import { simulateTable, USERS } from '../helpers/multiClient.js';
import { claudeFault } from '../helpers/faults.js';
import {
  MODULE_ID, NARRATION_MODEL, resetSkeletonTable, gmOf, plansOf, onGm, narrationCallsOf, playXCard, moveResolution, narrateMoveOn,
} from '../helpers/skeletonTable.js';
import { vowPlanRequest } from '../../src/moves/resolver.js';
import { VOW_MILESTONE_TRIGGER, VOW_END_TRIGGER } from '../../src/world/tellingWords.js';
import { filedOnlyDecided, undecidedWhoVowPlan, whoVowPlan } from '../../src/world/skeletons.js';
import { formatUnrevealedBlock, withoutPlans, SNAPSHOT_PLANS_HEADING } from '../../src/narration/narratorPrompt.js';
import { bootSituationTable, SituationTable } from '../helpers/situationTable.js';
import { progressDice } from '../helpers/scriptedDice.js';

const VOW = 'Find who is raiding the Cinder Expanse lanes';
const PLAIN_VOW = 'Find the lost colony ship Verity\'s Hope';
const MET = 'Tamsin Vey';
const TRUTH = 'Tamsin Vey sells the lane schedules to the raiders from her ledger stall on the Hollow Spire docks, to clear a debt.';
const NAMELESS = 'The raids are staged by a faction inside the lanes\' own water trade, to push haulers into dependence.';
const CLUES = ['A ledger page lists convoy departures a day before they are posted.', 'A raider crate carries a Hollow Spire docking stamp.'];
const DECIDE = '### DECIDE NOW';
const ENDS_UNDECIDED = '### THIS BEAT ENDS A VOW — DECIDE IT AND TELL IT';
const REF = /- id (plan-[^:\s]+-vow): Vow — what is really behind the vow "/;

/** One section of a prompt: from its heading's line to the next blank line. */
const sectionOf = (text, heading) => {
  const lines = String(text ?? '').split('\n');
  const start = lines.findIndex(l => l === heading);
  if (start < 0) return '';
  const end = lines.findIndex((l, i) => i > start && l.trim() === '');
  return lines.slice(start, end < 0 ? undefined : end).join('\n');
};

describe('the request, and what files it (pure)', () => {
  it('a vow\'s plan request says what asks for it: the oath\'s by default, a who-vow\'s first milestone or its end', () => {
    expect(vowPlanRequest({ name: PLAIN_VOW, vowId: 'v-1' }, 'nar-1')).toMatchObject({ ref: 'plan-nar-1-vow', kind: 'vow', trigger: 'vow' });
    expect(vowPlanRequest({ name: VOW, vowId: 'v-2' }, 'nar-2', { trigger: VOW_MILESTONE_TRIGGER }))
      .toMatchObject({ trigger: 'vow_milestone', subject: { type: 'vow', id: 'v-2', name: VOW } });
    expect(vowPlanRequest({ name: VOW }, 'nar-3', { trigger: VOW_END_TRIGGER }).trigger).toBe('vow_end');
  });

  it('a who-vow\'s request is filed only as decided; the oath\'s, and any other kind\'s, as before', () => {
    expect(filedOnlyDecided({ kind: 'vow', trigger: VOW_MILESTONE_TRIGGER })).toBe(true);
    expect(filedOnlyDecided({ kind: 'vow', trigger: VOW_END_TRIGGER })).toBe(true);
    expect(filedOnlyDecided({ kind: 'vow', trigger: 'vow' })).toBe(false);
    expect(filedOnlyDecided({ kind: 'threat', trigger: 'new_enemy' })).toBe(false);
  });

  it('a who-vow\'s plan, and one with no truth decided', () => {
    const plan = { kind: 'vow', subject: { type: 'vow', id: 'v-2', name: VOW }, truth: '' };
    expect(whoVowPlan(plan)).toBe(true);
    expect(undecidedWhoVowPlan(plan)).toBe(true);
    expect(undecidedWhoVowPlan({ ...plan, truth: TRUTH })).toBe(false);
    expect(whoVowPlan({ ...plan, subject: { ...plan.subject, name: PLAIN_VOW } })).toBe(false);
    expect(whoVowPlan({ ...plan, kind: 'threat' })).toBe(false);
  });

  it('DECIDE NOW for a vow\'s end says its truth is told now — no "shown in play before"; the block says to decide it and tell it', () => {
    const request = (trigger) => ({ ref: 'plan-nar-9-vow', kind: 'vow', trigger, label: `what is really behind the vow "${VOW}"`,
      subject: { type: 'vow', id: 'v-2', name: VOW }, oracleSeeds: [] });
    const milestone = formatUnrevealedBlock([], { planRequests: [request(VOW_MILESTONE_TRIGGER)], people: [MET] });
    expect(milestone).toContain(`one of the people the story has met if one fits (${MET}), else a new name; a new one is shown in play, by name, before the truth is revealed.`);
    expect(milestone).not.toContain('THIS BEAT ENDS A VOW');
    const end = formatUnrevealedBlock([], { planRequests: [request(VOW_END_TRIGGER)], people: [MET] });
    expect(end).toContain(`one of the people the story has met if one fits (${MET}), else a new name.`);
    expect(end).not.toContain('before the truth is revealed');
    expect(sectionOf(end, ENDS_UNDECIDED)).toContain(`The move this beat narrates fulfils the vow "${VOW}" (id plan-nar-9-vow, under DECIDE NOW below),`);
    expect(sectionOf(end, ENDS_UNDECIDED)).toContain('State the truth you decide in the prose itself');
    // A plan of the vow filed with its rolls alone, in the beat that ends it: the same, by its own id.
    const filed = { id: 'sk-old', kind: 'vow', status: 'resolved', subject: { type: 'vow', id: 'v-2', name: VOW }, truth: '', oracleSeeds: [] };
    const pending = formatUnrevealedBlock([filed], { endingSubjectIds: ['v-2'], people: [MET] });
    expect(sectionOf(pending, ENDS_UNDECIDED)).toContain(`the vow "${VOW}" (id sk-old, under DECIDE NOW below)`);
    // …and nothing of it for a narration with no fact block to decide it in.
    expect(formatUnrevealedBlock([filed], { endingSubjectIds: ['v-2'], sidecar: false })).toBe('');
  });
});

describe('withoutPlans: a snapshot with some plans cut (narratorPrompt.js)', () => {
  const HEAD = `### ${SNAPSHOT_PLANS_HEADING}`;
  const INTRO = 'The story holds these truths, but the characters do not know them yet.';
  const vow = '#### Vow — Find who is raiding the Cinder Expanse lanes (id sk-vow)\nTruth: Tamsin Vey sells the schedules.\nClues: [c1] a ledger page';
  const threat = '#### Threat — the escort (id sk-esc)\nTruth: The escort is a Keeper drone.';
  const snapshot = (plans) => `## WORLD SNAPSHOT\n\nEvery sector, what earlier sessions left, and the hidden plans.\n\n### ESTABLISHED LORE\n\n- The lanes are raided.\n\n${HEAD}\n\n${INTRO}\n\n${plans.join('\n\n')}`;

  it('cuts the named plan\'s entry and leaves the rest as it was', () => {
    expect(withoutPlans(snapshot([vow, threat]), ['sk-vow'])).toBe(snapshot([threat]));
    expect(withoutPlans(snapshot([threat, vow]), ['sk-vow'])).toBe(snapshot([threat]));
    expect(withoutPlans(snapshot([vow, threat]), ['sk-none'])).toBe(snapshot([vow, threat]));
    expect(withoutPlans(snapshot([vow, threat]), [])).toBe(snapshot([vow, threat]));
  });

  it('with no plan left, the section goes, and the snapshot no longer says it holds plans', () => {
    const cut = withoutPlans(snapshot([vow]), ['sk-vow']);
    expect(cut).not.toContain('HIDDEN PLANS');
    expect(cut).not.toContain('Tamsin Vey sells');
    expect(cut).toContain('### ESTABLISHED LORE\n\n- The lanes are raided.');
    expect(cut).toContain('Every sector and what earlier sessions left.');
  });

  it('a changed-since list is cut the same way, and a section after the plans is kept', () => {
    expect(withoutPlans(`${HEAD}\n\n${vow}`, ['sk-vow'])).toBe('');
    expect(withoutPlans(`${HEAD}\n\n${vow}\n\n${threat}\n\n### LATER\n\nkept`, ['sk-vow'])).toBe(`${HEAD}\n\n${threat}\n\n### LATER\n\nkept`);
    expect(withoutPlans('### LORE\n\nno plans here', ['sk-vow'])).toBe('### LORE\n\nno plans here');
  });
});

describe('on the table', () => {
  let table;
  let restore;
  beforeAll(async () => { table = await simulateTable({ users: [USERS.GM, USERS.P1] }); }, 30_000);
  afterAll(() => table?.teardown());
  afterEach(() => restore?.());

  const vowItem = (id, vowId, name, over = {}) => ({ id, type: 'progress', name, flags: { [MODULE_ID]: { vowId } },
    system: { subtype: 'vow', rank: 'dangerous', current: 8, completed: false, ...over } });

  /** The table: Kira with her who-vow; Tamsin Vey met in play and on record; a flashback's draft named by its role, pending. */
  async function stage({ settings = {}, vows = [vowItem('vow-kira', 'vid-kira', VOW)] } = {}) {
    restore = await resetSkeletonTable(table, settings, { connectionIds: ['conn-tamsin'] });
    table.addActor({ id: 'conn-tamsin', name: MET, type: 'character', flags: { [MODULE_ID]: { entityType: 'connection', entityId: 'rec-tamsin',
      connection: { _id: 'rec-tamsin', name: MET, role: 'salvage broker', rank: 'dangerous', relationshipTicks: 0, active: true, history: [] } } } });
    for (const v of vows) table.actors.get('pc-kira').items.contents.push(v);
    await gmOf(table).run(() => ChatMessage.create({ content: '<div class="sf-card">◈ New Entities Detected</div>', flags: { [MODULE_ID]: {
      draftEntityCard: true, narrationId: 'nar-flashback',
      drafts: [{ index: 0, type: 'connection', name: 'Foreman', description: 'A foreman on the freighter who collected a family debt.', pronouns: 'he/him', status: 'pending' }] } } }));
    await table.settle();
  }

  const vowPlans = () => plansOf(table).filter(p => p.kind === 'vow');
  const lastCall = () => narrationCallsOf(table).at(-1);
  const stateNow = () => foundry.utils.deepClone(game.settings.get(MODULE_ID, 'campaignState'));

  /** The narrator's reply: a plan for the vow request DECIDE NOW lists — `plan(call)`'s, or none when it gives null. */
  const deciding = (plan, prose = 'You trace the convoy routes on the board until the pattern holds.') => (call) => {
    const ref = REF.exec(call.system ?? '')?.[1] ?? null;
    const decided = ref ? plan(call) : null;
    return { prose: typeof prose === 'function' ? prose(call) : prose,
      sidecar: { newTruths: [], stateChanges: [], ...(decided ? { plans: [{ id: ref, ...decided }] } : {}) } };
  };
  const tamsinPlan = () => ({ truth: TRUTH, wants: 'To clear her debt.', clues: CLUES, escalation: ['Another convoy goes dark.'] });

  async function narrate(resolution, { moveTarget = VOW } = {}) {
    const { narrateResolution } = await gmOf(table).import('../../src/narration/narrator.js');
    return onGm(table, () => narrateResolution({ _id: `res-${Math.random().toString(36).slice(2, 8)}`, oracleSeeds: null,
      loremasterContext: `[MOVE: ${resolution.moveName}]`, playerNarration: '', ...resolution }, stateNow(),
    { speakerActorId: 'pc-kira', ...(moveTarget ? { moveTarget } : {}) }));
  }
  const milestone = (opts) => narrate({ moveId: 'reach_a_milestone', moveName: 'Reach a Milestone', outcome: null, outcomeLabel: null }, opts);
  const fulfil = (outcome = 'strong_hit', over = {}) => narrate({ moveId: 'fulfill_your_vow', moveName: 'Fulfill Your Vow', outcome,
    outcomeLabel: outcome === 'miss' ? 'Miss' : 'Strong Hit', endingTrackIds: outcome === 'miss' ? [] : ['vid-kira'], ...over });
  async function swear(vow) {
    const { narrateAndPostVowSwearing } = await gmOf(table).import('../../src/narration/narrator.js');
    return onGm(table, () => narrateAndPostVowSwearing({ vow: { rank: 'dangerous', ...vow }, campaignState: stateNow(), speakerActorId: 'pc-kira' }));
  }
  /** A plan of the vow filed with its rolls alone, as an oath with no scene filed one before the decision moved. */
  async function fileUndecided() {
    const secrets = await gmOf(table).import('../../src/world/secrets.js');
    return onGm(table, () => secrets.createSkeleton({ kind: 'vow', subject: { type: 'vow', id: 'vid-kira', name: VOW },
      oracleSeeds: ['What is behind it — Action + Theme: Debate Greed'], sceneId: 'sc-old', sessionId: 's-0' }));
  }
  async function fileDecided(over = {}) {
    const secrets = await gmOf(table).import('../../src/world/secrets.js');
    return onGm(table, () => secrets.createSkeleton({ kind: 'vow', subject: { type: 'vow', id: 'vid-kira', name: VOW }, truth: TRUTH, clues: CLUES,
      sceneId: 'sc-old', sessionId: 's-0', ...over }));
  }

  describe('the oath', () => {
    beforeEach(() => stage());

    it('of a who-vow asks for no plan and files none — one call, no DECIDE NOW, nothing in the Secrets journal', async () => {
      // A reply that writes a plan all the same is given no id to write it under.
      table.replies = () => ({ prose: 'You set your palm on the cold plating and swear it.',
        sidecar: { newTruths: [], stateChanges: [], plans: [{ id: 'plan-nar-old-vow', subject: 'the raiders', truth: TRUTH }] } });
      await swear({ name: VOW, vowId: 'vid-kira' });
      const oaths = narrationCallsOf(table).filter(c => /^A character is swearing/.test(c.userText ?? ''));
      expect(oaths, 'the oath is narrated once: there is no plan to ask a name for').toHaveLength(1);
      expect(oaths[0].system).not.toContain(DECIDE);
      expect(oaths[0].system).not.toContain('what is really behind the vow');
      expect(oaths[0].system).not.toContain('## UNREVEALED');
      expect(plansOf(table)).toEqual([]);
    }, 60_000);

    it('with no scene written (the setting off, or the call failing) still files nothing for a who-vow', async () => {
      table.world.setSetting('vowSwearingNarration', false);
      await swear({ name: VOW, vowId: 'vid-kira' });
      expect(plansOf(table)).toEqual([]);
      table.world.setSetting('vowSwearingNarration', true);
      globalThis.silenceConsoleErrors();
      table.script.when(c => c.model === NARRATION_MODEL, claudeFault.serverError());
      await swear({ name: VOW, vowId: 'vid-kira' });
      expect(plansOf(table)).toEqual([]);
    }, 60_000);

    it('control: a vow that asks no who is asked at its oath, and its plan is filed about it — with no scene, with its roll alone', async () => {
      table.replies = (call) => ({ prose: 'You swear it on the hull plate.', sidecar: { newTruths: [], stateChanges: [],
        plans: [{ id: /- id (plan-[^:\s]+-vow):/.exec(call.system ?? '')?.[1], subject: 'the colony ship', truth: 'The ship drifts dark, her crew long gone.' }] } });
      await swear({ name: PLAIN_VOW, vowId: 'vid-bg' });
      expect(lastCall().system).toContain(`- id ${/- id (plan-[^:\s]+-vow):/.exec(lastCall().system)[1]}: Vow — what is really behind the vow "${PLAIN_VOW}".`);
      expect(vowPlans()).toHaveLength(1);
      expect(vowPlans()[0]).toMatchObject({ subject: { id: 'vid-bg', name: PLAIN_VOW }, truth: 'The ship drifts dark, her crew long gone.', createdFrom: { trigger: 'vow' } });
      table.world.setSetting('vowSwearingNarration', false);
      await swear({ name: 'Carry the reactor core to Bleakhold', vowId: 'vid-core' });
      expect(vowPlans().find(p => p.subject.id === 'vid-core')).toMatchObject({ truth: '', status: 'active' });
    }, 60_000);
  });

  describe('the first milestone decides it', () => {
    beforeEach(() => stage());

    it('its request carries the plan under DECIDE NOW, offering the person met in play and not the flashback\'s draft — and no clue', async () => {
      table.replies = deciding(tamsinPlan);
      await milestone();
      const asked = lastCall();
      const decide = sectionOf(asked.system, DECIDE);
      expect(decide).toMatch(REF);
      expect(decide).toContain(`what is really behind the vow "${VOW}". Its truth names the one responsible for what the vow sets out to answer — a person, by name: one of the people the story has met if one fits (${MET}), else a new name;`);
      expect(decide).not.toContain('Foreman');
      expect(decide).toContain('Oracle: What is behind it — Action + Theme: ');
      // The bare [milestone] line is cut (issue #410 D2; measures/milestone-line): the request tells no line of its own.
      expect(asked.userText).not.toContain('- [milestone] ');
      expect(asked.userText).not.toContain('[clue]');
      expect(asked.userText).not.toContain('[culprit]');
      // Filed as the reply decided it: about the vow by its id, by this narration, asked for by the milestone.
      const narrationId = table.cards(f => f.narratorCard && f.narrationId).at(-1).flags[MODULE_ID].narrationId;
      expect(vowPlans()).toHaveLength(1);
      expect(vowPlans()[0]).toMatchObject({ status: 'active', truth: TRUTH, truthRevealed: false, narrationId,
        subject: { type: 'vow', id: 'vid-kira', name: VOW }, createdFrom: { trigger: 'vow_milestone', moveId: 'reach_a_milestone' } });
      expect(vowPlans()[0].clues.map(c => [c.text, c.revealed])).toEqual(CLUES.map(c => [c, false]));
    }, 60_000);

    it('a second milestone carries the plan\'s first clue, not a decision; the third its next', async () => {
      table.replies = deciding(tamsinPlan);
      await milestone();
      await milestone();
      const second = lastCall();
      expect(second.userText).toContain(`- [clue] THE HEADWAY TURNS SOMETHING UP. Show this in the beat — seen, found, heard or let slip — in the fiction, never explained: "${CLUES[0]}"`);
      expect(second.system).not.toContain('what is really behind the vow');
      expect(sectionOf(second.system, DECIDE)).toBe('');
      expect(vowPlans()).toHaveLength(1);
      expect(vowPlans()[0].clues[0]).toMatchObject({ revealed: true });
      await milestone();
      expect(lastCall().userText).toContain(`"${CLUES[1]}"`);
    }, 60_000);

    it('a reply that decides nothing files nothing, and the next milestone asks again — "first" is read from the store', async () => {
      table.replies = deciding(() => null);
      await milestone();
      expect(narrationCallsOf(table).filter(c => /THE VOW ASKS WHO/.test(c.userText ?? '')), 'asked once more, for a plan that names someone').toHaveLength(1);
      expect(plansOf(table), 'no plan with its rolls alone: the vow still has no hidden answer').toEqual([]);
      table.replies = deciding(tamsinPlan);
      await milestone();
      expect(sectionOf(lastCall().system, DECIDE)).toMatch(REF);
      expect(vowPlans()[0]).toMatchObject({ truth: TRUTH, subject: { id: 'vid-kira' } });
    }, 60_000);

    it('a narration that is never written files nothing either', async () => {
      globalThis.silenceConsoleErrors();
      table.script.when(c => c.model === NARRATION_MODEL, claudeFault.serverError());
      await milestone();
      expect(table.cards(f => f.narrationFallback).length, 'the fallback card posted').toBeGreaterThan(0);
      expect(plansOf(table)).toEqual([]);
    }, 60_000);

    it('the X-Card on the milestone\'s narration takes the plan back, and the next milestone decides it again', async () => {
      table.replies = deciding(tamsinPlan);
      await milestone();
      expect(vowPlans()).toHaveLength(1);
      await playXCard(table);
      expect(plansOf(table)).toEqual([]);
      // Resume, and reach a milestone again.
      table.client('gm-1').click(table.cards(f => f.xcardCard).at(-1)._id, '[data-action="sf-xcard-resume"]');
      await table.settle();
      await table.drain();
      expect(table.world.campaignState().xCardActive).toBe(false);
      table.replies = deciding(() => ({ truth: 'Broker Ilse Marrow stages the raids.', clues: CLUES }));
      await milestone();
      expect(sectionOf(lastCall().system, DECIDE)).toMatch(REF);
      expect(vowPlans().map(p => p.truth)).toEqual(['Broker Ilse Marrow stages the raids.']);
    }, 60_000);

    it('named on the second asking, the reply that names someone stands; the asking offers the people met', async () => {
      table.replies = deciding((call) => ({ truth: /THE VOW ASKS WHO/.test(call.userText ?? '') ? TRUTH : NAMELESS, clues: CLUES }));
      await milestone();
      const calls = narrationCallsOf(table).filter(c => /\[MOVE: Reach a Milestone\]/.test(c.userText ?? ''));
      expect(calls).toHaveLength(2);
      expect(calls[1].userText).toMatch(/THE VOW ASKS WHO, AND THE PLAN YOU DECIDED FOR IT \(id plan-[\w-]+-vow\) NAMES NO ONE\./);
      expect(calls[1].userText).toContain(`one of the people the story has met if one fits (${MET}), else a new name.`);
      expect(vowPlans().map(p => p.truth)).toEqual([TRUTH]);
    }, 60_000);

    it('a won fight that serves the vow is its milestone: the winning blow\'s narration decides the plan', async () => {
      table.replies = deciding(tamsinPlan);
      await narrate({ moveId: 'take_decisive_action', moveName: 'Take Decisive Action', outcome: 'strong_hit', outcomeLabel: 'Strong Hit',
        endingTrackIds: ['fight-1'], fightServes: { vowId: 'vid-kira', vowName: VOW } }, { moveTarget: null });
      expect(sectionOf(lastCall().system, DECIDE)).toMatch(REF);
      expect(vowPlans()[0]).toMatchObject({ truth: TRUTH, createdFrom: { trigger: 'vow_milestone' } });
      // …and a lost one, or one that serves no vow, decides nothing.
      await stage();
      await narrate({ moveId: 'take_decisive_action', moveName: 'Take Decisive Action', outcome: 'miss', outcomeLabel: 'Miss',
        fightServes: { vowId: 'vid-kira', vowName: VOW } }, { moveTarget: null });
      expect(lastCall().system).not.toContain('what is really behind the vow');
    }, 60_000);

    it('control: no other move decides it — a search, a missed fulfilment, a line of play', async () => {
      await narrate({ moveId: 'gather_information', moveName: 'Gather Information', outcome: 'strong_hit', outcomeLabel: 'Strong Hit',
        playerNarration: 'I ask the dock crews who saw the raiders.', stakes: { hit: 'You find a name or trail showing who sent the cutter.' } });
      expect(lastCall().system).not.toContain('what is really behind the vow');
      expect(lastCall().userText).not.toContain('[named]');
      await fulfil('miss');
      expect(lastCall().system).not.toContain('what is really behind the vow');
      expect(lastCall().userText).not.toContain('[escalation]');
      await narrateMoveOn(table, moveResolution({ playerNarration: 'I check the reactor.' }));
      expect(lastCall().system).not.toContain('what is really behind the vow');
      expect(plansOf(table).filter(p => p.kind === 'vow')).toEqual([]);
    }, 60_000);
  });

  describe('a milestone that names no vow', () => {
    it('beside an open background vow, the who-vow that waits for its plan is the one it serves', async () => {
      await stage({ vows: [vowItem('vow-bg', 'vid-bg', PLAIN_VOW, { rank: 'epic', current: 0 }), vowItem('vow-kira', 'vid-kira', VOW)] });
      table.replies = deciding(tamsinPlan);
      await milestone({ moveTarget: null });
      expect(sectionOf(lastCall().system, DECIDE)).toContain(`what is really behind the vow "${VOW}"`);
      expect(vowPlans()[0]).toMatchObject({ subject: { id: 'vid-kira' }, truth: TRUTH });
    }, 60_000);

    it('with two who-vows waiting, which one is the picker\'s to say after: none is decided', async () => {
      await stage({ vows: [vowItem('vow-kira', 'vid-kira', VOW), vowItem('vow-two', 'vid-two', 'Learn whose hand signed the tasking')] });
      table.replies = deciding(tamsinPlan);
      await milestone({ moveTarget: null });
      expect(lastCall().system).not.toContain('what is really behind the vow');
      expect(plansOf(table)).toEqual([]);
    }, 60_000);

    it('control: a milestone on a vow that asks no who, with no plan, decides nothing', async () => {
      await stage({ vows: [vowItem('vow-bg', 'vid-bg', PLAIN_VOW)] });
      table.replies = deciding(tamsinPlan);
      await milestone({ moveTarget: PLAIN_VOW });
      expect(lastCall().system).not.toContain('what is really behind the vow');
      expect(lastCall().userText).toContain('[MOVE: Reach a Milestone]');
      expect(plansOf(table)).toEqual([]);
    }, 60_000);
  });

  describe('a vow fulfilled before any milestone', () => {
    const fulfilled = () => stage({ vows: [vowItem('vow-kira', 'vid-kira', VOW, { completed: true, current: 40 })] });
    const TOLD = 'You lay the page before the harbour board. It was Tamsin Vey: she sold the lane schedules from her ledger stall, to clear a debt.';

    it('its narration is asked to decide the plan and tell it; told, the plan is filed ended and revealed', async () => {
      await fulfilled();
      table.replies = deciding(tamsinPlan, TOLD);
      await fulfil();
      const asked = lastCall();
      const ref = REF.exec(asked.system)[1];
      expect(sectionOf(asked.system, ENDS_UNDECIDED)).toContain(`The move this beat narrates fulfils the vow "${VOW}" (id ${ref}, under DECIDE NOW below),`);
      // The people met are offered, and nothing is to be "shown in play before" a truth told now.
      expect(sectionOf(asked.system, DECIDE)).toContain(`one of the people the story has met if one fits (${MET}), else a new name. Oracle: `);
      expect(asked.userText).toContain('- [vow] THE VOW IS FULFILLED.');
      const narrationId = table.cards(f => f.narratorCard && f.narrationId).at(-1).flags[MODULE_ID].narrationId;
      expect(vowPlans()).toHaveLength(1);
      expect(vowPlans()[0]).toMatchObject({ status: 'resolved', truth: TRUTH, truthRevealed: true, truthRevealedBy: narrationId, resolvedBy: narrationId,
        subject: { type: 'vow', id: 'vid-kira', name: VOW }, createdFrom: { trigger: 'vow_end' } });
    }, 60_000);

    it('decided but not told: the plan is filed ended, its truth still hidden — a GM can reveal it', async () => {
      await fulfilled();
      table.replies = deciding(tamsinPlan, 'Your word is kept, and the lanes are quiet tonight.');
      await fulfil();
      expect(vowPlans()[0]).toMatchObject({ status: 'resolved', truth: TRUTH, truthRevealed: false });
    }, 60_000);

    it('the reply\'s own reveal for the request is not taken at its word: a truth the prose did not tell stays hidden', async () => {
      await fulfilled();
      table.replies = (call) => {
        const ref = REF.exec(call.system ?? '')?.[1];
        return { prose: 'Your word is kept, and the lanes are quiet tonight.', sidecar: { newTruths: [], stateChanges: [],
          plans: [{ id: ref, ...tamsinPlan() }], reveals: [{ id: ref, revealed: ['truth'], resolved: true }] } };
      };
      await fulfil();
      expect(vowPlans()[0]).toMatchObject({ status: 'resolved', truthRevealed: false });
    }, 60_000);

    it('a reply that decides nothing files nothing: the vow ends on what was done', async () => {
      await fulfilled();
      table.replies = deciding(() => null, 'Your word is kept. Who was behind it is still not known.');
      await fulfil();
      expect(plansOf(table)).toEqual([]);
    }, 60_000);

    it('control: a vow that asks no who, fulfilled with no plan, is asked for none', async () => {
      await stage({ vows: [vowItem('vow-bg', 'vid-bg', PLAIN_VOW, { completed: true, current: 40 })] });
      table.replies = deciding(tamsinPlan, TOLD);
      await fulfil('strong_hit', { endingTrackIds: ['vid-bg'] });
      expect(lastCall().system).not.toContain('what is really behind the vow');
      expect(lastCall().system).not.toContain('THIS BEAT ENDS A VOW');
      expect(plansOf(table)).toEqual([]);
    }, 60_000);

    it('control: a who-vow with a decided plan is told as before — its Truth line, no second decision', async () => {
      await fulfilled();
      const filed = await fileDecided({ status: 'resolved' });
      await fulfil();
      expect(lastCall().system).toContain(`The move this beat narrates fulfils Vow — ${VOW} (id ${filed.id}).`);
      expect(lastCall().system).not.toContain(ENDS_UNDECIDED);
      expect(lastCall().system).not.toContain('what is really behind the vow');
    }, 60_000);

    it('Forsake Your Vow decides nothing: a forsaken vow ends with no hidden answer', async () => {
      await stage({ vows: [{ ...vowItem('vow-kira', 'vid-kira', VOW, { completed: true }), flags: { [MODULE_ID]: { vowId: 'vid-kira', forsaken: true } } }] });
      table.replies = deciding(tamsinPlan);
      await narrate({ moveId: 'forsake_your_vow', moveName: 'Forsake Your Vow', outcome: null, outcomeLabel: null });
      expect(lastCall().system).not.toContain('what is really behind the vow');
      expect(plansOf(table)).toEqual([]);
    }, 60_000);
  });

  describe('a plan of the vow filed earlier with its rolls alone', () => {
    it('is not listed under DECIDE NOW on a beat of play, though its vow is the scene\'s — a milestone on the vow decides it', async () => {
      await stage();
      const filed = await fileUndecided();
      await narrateMoveOn(table, moveResolution({ playerNarration: 'I check the reactor.' }));
      expect(lastCall().system, 'the only vow in play is the scene\'s, and its undecided plan is not put to this beat').not.toContain(`- id ${filed.id}: Vow`);
      table.replies = () => ({ prose: 'The pattern holds.', sidecar: { newTruths: [], stateChanges: [], plans: [{ id: filed.id, truth: TRUTH, clues: CLUES }] } });
      await milestone();
      const decide = sectionOf(lastCall().system, DECIDE);
      expect(decide).toContain(`- id ${filed.id}: Vow — ${VOW}. Its truth names the one responsible for what the vow sets out to answer — a person, by name: one of the people the story has met if one fits (${MET}), else a new name;`);
      expect(decide, 'no second plan is asked for').not.toContain('what is really behind the vow');
      expect(vowPlans()).toHaveLength(1);
      expect(vowPlans()[0]).toMatchObject({ id: filed.id, truth: TRUTH });
    }, 60_000);

    it('is decided and told by the fulfilment, when no milestone came first', async () => {
      await stage({ vows: [vowItem('vow-kira', 'vid-kira', VOW, { completed: true, current: 40 })] });
      const secrets = await gmOf(table).import('../../src/world/secrets.js');
      const filed = await fileUndecided();
      await onGm(table, () => secrets.closePlansAbout({ type: 'vow', id: 'vid-kira' }, 'resolved'));
      table.replies = () => ({ prose: 'It was Tamsin Vey: she sold the lane schedules from her ledger stall.',
        sidecar: { newTruths: [], stateChanges: [], plans: [{ id: filed.id, truth: TRUTH }] } });
      await fulfil();
      expect(sectionOf(lastCall().system, ENDS_UNDECIDED)).toContain(`the vow "${VOW}" (id ${filed.id}, under DECIDE NOW below)`);
      expect(vowPlans()).toHaveLength(1);
      expect(vowPlans()[0]).toMatchObject({ id: filed.id, status: 'resolved', truth: TRUTH, truthRevealed: true });
    }, 60_000);
  });

  describe('a session\'s opening vignette is given no who-vow\'s plan', () => {
    const OPENING = 'OPENING VIGNETTE — begin-session.\n\nActive players: Kira.\n\nThree to five sentences.';
    const CLOSING = 'CLOSING VIGNETTE — end-session cutaway.\n\nThree to five sentences.';
    async function vignette(userMessage) {
      const { narrateSessionVignette } = await gmOf(table).import('../../src/narration/narrator.js');
      await onGm(table, () => narrateSessionVignette({ userMessage, campaignState: stateNow(), actorIds: ['pc-kira'] }));
      return narrationCallsOf(table).filter(c => c.userText === userMessage).at(-1);
    }
    /** Another kind of plan in the same scene: the opening is still given it. */
    async function fileThreat() {
      const secrets = await gmOf(table).import('../../src/world/secrets.js');
      return onGm(table, () => secrets.createSkeleton({ kind: 'threat', subject: { type: 'name', id: null, name: 'the escort' },
        truth: 'The escort is a Keeper drone wearing a pilot\'s voice.', clues: ['It never blinks.'], sceneId: 'sc-1', sessionId: 's-1' }));
    }

    it('with no world snapshot: the plan is written out for a closing cutaway, and not for the opening', async () => {
      await stage({ settings: { worldSnapshot: false } });
      const vow = await fileDecided();
      const threat = await fileThreat();
      const closing = await vignette(CLOSING);
      expect(closing.system, 'the vow is the only one in play, so its plan is the scene\'s').toContain(`### Vow — ${VOW} (id ${vow.id})`);
      expect(closing.system).toContain(TRUTH);
      const opening = await vignette(OPENING);
      expect(opening.system).not.toContain(`(id ${vow.id})`);
      expect(opening.system).not.toContain(TRUTH);
      expect(opening.system, 'another kind of plan is still the opening\'s').toContain(`### Threat — the escort (id ${threat.id})`);
    }, 60_000);

    it('with the world snapshot: named in play for a closing cutaway; for the opening it is cut from the snapshot too', async () => {
      await stage({ settings: { worldSnapshot: true } });
      const vow = await fileDecided();
      const threat = await fileThreat();
      const closing = await vignette(CLOSING);
      expect(closing.system).toContain(`### ${SNAPSHOT_PLANS_HEADING}`);
      expect(closing.system).toContain(TRUTH);
      expect(sectionOf(closing.system, '### IN PLAY FOR THIS NARRATION')).toContain(`- Vow — ${VOW} (id ${vow.id})`);
      const opening = await vignette(OPENING);
      expect(opening.system).toContain(`### ${SNAPSHOT_PLANS_HEADING}`);
      expect(opening.system).not.toContain(`(id ${vow.id})`);
      expect(opening.system).not.toContain(TRUTH);
      expect(opening.system).toContain(`(id ${threat.id})`);
      expect(opening.system).toContain('The escort is a Keeper drone');
    }, 60_000);

    it('a plan not yet decided is not the opening\'s to decide, nor a closing cutaway\'s', async () => {
      await stage({ settings: { worldSnapshot: false } });
      const filed = await fileUndecided();
      const opening = await vignette(OPENING);
      expect(opening.system).not.toContain(`- id ${filed.id}: Vow`);
      const closing = await vignette(CLOSING);
      expect(closing.system).not.toContain(`- id ${filed.id}: Vow`);
    }, 60_000);
  });

  describe('in a Batch Mode round', () => {
    const round = (input) => ({ id: 'round-1', number: 1, phase: 'narrating', acting: ['pl-1'], entries: { 'pl-1': {
      userId: 'pl-1', actorId: 'pc-kira', actorName: 'Kira', userName: 'Pat', text: 'I lay out what the ledger page proves.',
      rolled: { narrationInput: { kind: 'move', resolutionId: 'res-pl-1', statUsed: null, isMatch: false, oracleSeeds: null, skeletonRequests: [],
        endingTrackIds: [], relevance: { resolvedClass: 'interaction', entityIds: [], entityTypes: [] }, ...input } } } } });
    async function narrateTheRound(input) {
      const { narrateRound } = await gmOf(table).import('../../src/narration/narrator.js');
      return onGm(table, () => narrateRound({ round: round(input), campaignState: stateNow() }));
    }

    it('a milestone entry on a who-vow with no plan asks the round\'s narration to decide it', async () => {
      await stage();
      table.replies = deciding(tamsinPlan);
      const res = await narrateTheRound({ moveId: 'reach_a_milestone', moveName: 'Reach a Milestone', outcome: null, outcomeLabel: null,
        loremasterContext: '[MOVE: Reach a Milestone]' });
      expect(res.posted).toBe('card');
      expect(sectionOf(lastCall().system, DECIDE)).toContain(`what is really behind the vow "${VOW}"`);
      expect(vowPlans()[0]).toMatchObject({ truth: TRUTH, subject: { id: 'vid-kira' }, createdFrom: { trigger: 'vow_milestone' } });
    }, 60_000);

    it('a fulfilment entry with no milestone before it asks the round to decide the plan and tell it', async () => {
      await stage({ vows: [vowItem('vow-kira', 'vid-kira', VOW, { completed: true, current: 40 })] });
      table.replies = deciding(tamsinPlan, 'It was Tamsin Vey: she sold the lane schedules from her ledger stall.');
      await narrateTheRound({ moveId: 'fulfill_your_vow', moveName: 'Fulfill Your Vow', outcome: 'strong_hit', outcomeLabel: 'Strong Hit',
        loremasterContext: '[MOVE: Fulfill Your Vow] [OUTCOME: Strong Hit]', endingTrackIds: ['vid-kira'] });
      expect(lastCall().system).toContain(ENDS_UNDECIDED);
      expect(vowPlans()[0]).toMatchObject({ status: 'resolved', truthRevealed: true, createdFrom: { trigger: 'vow_end' } });
    }, 60_000);
  });
});

// The same fulfilment through the module's own pipeline, as the vow card's 🏁
// posts it: the vow is closed by the move before its narration is asked for,
// and the vow it ends reaches the narration as the move's `endingTrackIds`.
describe('through the move pipeline: a who-vow fulfilled from its button before any milestone', () => {
  let table;
  let sit;
  beforeAll(async () => { table = await bootSituationTable(); sit = new SituationTable(table); }, 30_000);
  afterAll(() => table?.teardown());
  afterEach(() => sit.unstage());

  it('its narration decides the plan and tells it: filed ended and revealed, and what it told of the one behind it binds as the GM\'s', async () => {
    await sit.stage({
      state: { connectionIds: ['conn-tamsin'],
        sceneFrame: { location: 'the customs office, Bleakhold Station', present: ['Mira Kestrel', 'the clerk'], situation: 'The clerk has the ledger open' } },
      actors: [{ id: 'conn-tamsin', name: MET, type: 'character', flags: { [MODULE_ID]: { entityType: 'connection', entityId: 'rec-tamsin',
        connection: { _id: 'rec-tamsin', name: MET, role: 'salvage broker', rank: 'dangerous', relationshipTicks: 0, active: true, history: [] } } } }],
    });
    table.addItem('pc-mira', { id: 'vow-lanes', name: VOW, type: 'progress', system: { subtype: 'vow', rank: 3, current: 40, completed: false },
      flags: { [MODULE_ID]: { vowId: 'vow-lanes', vowSetupOffered: true } } });
    await sit.quiet();
    const reply = (call) => {
      const ref = REF.exec(call.system ?? '')?.[1] ?? null;
      const block = { newTruths: [{ subject: MET, fact: 'She sold the lane schedules from her ledger stall, to clear a debt.' }], stateChanges: [],
        plans: ref ? [{ id: ref, truth: TRUTH, wants: 'To clear her debt.' }] : [] };
      return `You lay the page before the harbour board. It was Tamsin Vey: she sold the lane schedules from her ledger stall, to clear a debt.\n\`\`\`json\n${JSON.stringify(block)}\n\`\`\``;
    };
    await sit.forced('fulfil', 'fulfill_your_vow', 'Attempt to fulfill your vow.', { target: VOW, targetId: 'vow-lanes', dice: progressDice([1, 2]), reply });

    expect(table.actors.get('pc-mira').items.get('vow-lanes').system.completed, 'the vow is fulfilled').toBe(true);
    const request = sit.views().request.fulfil;
    expect(request).toContain('[MOVE: Fulfill Your Vow]');
    expect(sectionOf(request, ENDS_UNDECIDED)).toMatch(new RegExp(`fulfils the vow "${VOW}" \\(id plan-[\\w-]+-vow, under DECIDE NOW below\\),`));
    expect(sectionOf(request, DECIDE)).toContain(`one of the people the story has met if one fits (${MET}), else a new name. Oracle: `);
    const plans = sit.plans().filter(p => p.kind === 'vow');
    expect(plans).toHaveLength(1);
    expect(plans[0]).toMatchObject({ status: 'resolved', truth: TRUTH, truthRevealed: true, subject: { id: 'vow-lanes' }, createdFrom: { trigger: 'vow_end' } });
    expect(sit.record()).toContain(`plan vow ${VOW}: truth revealed`);
    expect(sit.record(), 'what the narration told of her is filed as the GM\'s, as a reveal of a plan decided earlier is').toMatch(new RegExp(`^truth \\[gm\\] ${MET} — She sold the lane schedules`, 'm'));
  }, 60_000);
});
