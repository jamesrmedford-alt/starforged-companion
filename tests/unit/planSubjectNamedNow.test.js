/**
 * STARFORGED COMPANION
 * tests/unit/planSubjectNamedNow.test.js
 *
 * Known-issues PLAN-SUBJECT-KEEPS-OLD-NAME (issue #405's situation S14, its
 * check S14.request.planName; issue #407). A plan keeps its own copy of its
 * subject's name, the one it was made under, and a rename does not reach it:
 * after the GM renamed Tamsin Vey's card Tamsin Okoro, the suites' a7 printed
 * "#### NPC agenda — Tamsin Vey (id …)" and DECIDE NOW "NPC agenda — Tamsin
 * Vey. Oracle: …", and long haul 12 (`explorations/long-haul-live-20261128-
 * 234159`) named her so in IN PLAY FOR THIS NARRATION in 22 requests and in
 * HIDDEN PLANS under CHANGED SINCE THE SNAPSHOT in 8. One function,
 * `skeletonHeading`, printed it in six places, and the quiet-thread line did
 * too.
 *
 * A plan's subject is now named by what its id names now — an NPC's or a
 * place's card, a vow on the sheet — else by the name it was filed under, in
 * the names the table changed (narratorPrompt.js planSubjectName). The stored
 * plan keeps its words. Played at the end through the pipeline, as S14 stages
 * it, and read by S14's own check.
 */

import { describe, it, expect, beforeEach, beforeAll, afterAll, afterEach } from 'vitest';
import { formatUnrevealedBlock, formatSnapshotPlan, planSubjectName } from '../../src/narration/narratorPrompt.js';
import { withNameChange } from '../../src/factContinuity/nameChanges.js';
import { situation, evaluate } from '../../test/ci/playwright/lib/situations.mjs';
import { bootSituationTable, SituationTable, GM, MODULE_ID } from '../helpers/situationTable.js';
import { readerReply } from '../helpers/faults.js';

const OLD = 'Tamsin Vey';
const NEW = 'Tamsin Okoro';

/** An NPC card as the module hosts one (an Actor with its record on a flag). */
const card = (id, name) => ({
  id, name, type: 'character',
  flags: { [MODULE_ID]: { entityType: 'connection', connection: { _id: `rec-${id}`, name } } },
  getFlag(scope, key) { return this.flags?.[scope]?.[key]; },
  items: { contents: [] },
});

/** Mira, with one vow on her sheet (its copy's id `vow-1`). */
const mira = (vowName) => ({
  id: 'pc-mira', name: 'Mira Kestrel', type: 'character', flags: {},
  getFlag() { return undefined; },
  items: { contents: [{ id: 'item-vow', type: 'progress', name: vowName,
    system: { subtype: 'vow', rank: 3, progress: 0, completed: false }, flags: { [MODULE_ID]: { vowId: 'vow-1' } } }] },
});

const agenda = (over = {}) => ({
  id: 'sk-tamsin', kind: 'npcAgenda', subject: { type: 'entity', id: 'conn-tamsin', name: OLD }, aliases: [],
  truth: 'Tamsin brokers salvage for anyone, raiders too.', clues: [{ id: 'c1', text: 'She will not let the ledger leave her thumb.', revealed: false }],
  escalation: [], resolutions: [], status: 'active', ...over,
});

describe('PLAN-SUBJECT-KEEPS-OLD-NAME — a plan names its subject as it goes by now', () => {
  beforeEach(() => {
    game.actors._reset();
    game.actors._setAll([card('conn-tamsin', NEW), mira('Find who sold the Cinder Expanse lanes')]);
  });

  it('by its id: the card\'s name now, whatever the plan was filed under; no id, the name it was filed under', () => {
    expect(planSubjectName({ type: 'entity', id: 'conn-tamsin', name: OLD })).toBe(NEW);
    expect(planSubjectName({ type: 'vow', id: 'vow-1', name: 'Find who is raiding the Cinder Expanse lanes' })).toBe('Find who sold the Cinder Expanse lanes');
    expect(planSubjectName({ type: 'name', id: null, name: 'the escort' })).toBe('the escort');
    // An id nothing answers to now: the name it was filed under.
    expect(planSubjectName({ type: 'entity', id: 'conn-gone', name: OLD })).toBe(OLD);
  });

  it('no id: the name it was filed under, in the names the table changed', () => {
    const changes = withNameChange([], { from: 'Ashen Wake', to: 'Cinder Wren', kind: 'corrected' });
    expect(planSubjectName({ type: 'name', id: null, name: 'Ashen Wake' }, { nameChanges: changes })).toBe('Cinder Wren');
    expect(planSubjectName({ type: 'name', id: null, name: 'Ashen Wake' })).toBe('Ashen Wake');
  });

  it('the six places a plan is named — a written-out plan, IN PLAY FOR THIS NARRATION, DECIDE NOW, THIS BEAT ENDS A VOW — and the world snapshot\'s', () => {
    const decided = agenda();
    const undecided = agenda({ id: 'sk-undecided', truth: '', oracleSeeds: ['Their goal: Make an agreement'] });
    const vow = { id: 'sk-vow', kind: 'vow', subject: { type: 'vow', id: 'vow-1', name: 'Find who is raiding the Cinder Expanse lanes' }, aliases: [],
      truth: 'Juro sold the lanes.', clues: [], escalation: [], resolutions: [], status: 'active' };

    const written = formatUnrevealedBlock([decided, undecided, vow], { endingSubjectIds: ['vow-1'] });
    expect(written).toContain(`### NPC agenda — ${NEW} (id sk-tamsin)`);
    expect(written).toContain(`- id sk-undecided: NPC agenda — ${NEW}. Oracle: Their goal: Make an agreement`);
    expect(written).toContain('### Vow — Find who sold the Cinder Expanse lanes (id sk-vow)');
    expect(written).toContain('fulfils Vow — Find who sold the Cinder Expanse lanes (id sk-vow)');
    expect(written).not.toContain(`NPC agenda — ${OLD}`);
    expect(written).not.toContain('raiding the Cinder Expanse lanes');

    const named = formatUnrevealedBlock([decided], { coveredIds: ['sk-tamsin'] });
    expect(named).toContain(`- NPC agenda — ${NEW} (id sk-tamsin)`);

    expect(formatSnapshotPlan(decided)).toContain(`### NPC agenda — ${NEW} (id sk-tamsin)`);
    expect(formatSnapshotPlan(undecided)).toMatch(new RegExp(`^### NPC agenda — ${NEW} \\(id sk-undecided\\)\\nNot yet decided`));
    // The stored plan keeps the name it was filed under.
    expect(decided.subject.name).toBe(OLD);
  });

  it('a plan about no id names its subject in the names the table changed, as the snapshot and DECIDE NOW are told', () => {
    const changes = withNameChange([], { from: 'Ashen Wake', to: 'Cinder Wren', kind: 'corrected' });
    const threat = { id: 'sk-cutter', kind: 'threat', subject: { type: 'name', id: null, name: 'Ashen Wake' }, aliases: [],
      truth: '', oracleSeeds: ['Threat agenda: Hunt'], clues: [], escalation: [], resolutions: [], status: 'active' };
    expect(formatUnrevealedBlock([threat], { nameChanges: changes })).toContain('- id sk-cutter: Threat — Cinder Wren.');
    expect(formatSnapshotPlan(threat, { nameChanges: changes })).toContain('### Threat — Cinder Wren (id sk-cutter)');
    expect(formatSnapshotPlan(threat)).toContain('### Threat — Ashen Wake (id sk-cutter)');
  });

  it('the old name is no alias, and the name it goes by now is not listed as another', () => {
    const block = formatUnrevealedBlock([agenda({ aliases: [NEW, 'the broker'] })]);
    expect(block).toContain(`### NPC agenda — ${NEW} (also called: the broker) (id sk-tamsin)`);
    expect(block).not.toContain(OLD);
  });
});

// ── Through the pipeline, as S14 stages it ───────────────────────────────────

const S14 = situation('S14');
const PLAN_NAME = S14.contract.find(c => c.id === 'S14.request.planName');
const STALL = `${OLD}'s ledger stall, Hollow Spire docks`;

describe('PLAN-SUBJECT-KEEPS-OLD-NAME — the next request after the GM\'s rename, through the pipeline (S14\'s check)', () => {
  let table;
  let sit;
  beforeAll(async () => { table = await bootSituationTable(); sit = new SituationTable(table); }, 30_000);
  afterAll(() => table?.teardown());
  afterEach(() => sit.unstage());

  /**
   * S14's start, with an agenda of hers on her card — decided, or still to
   * decide — and, unless not, the GM's rename. With `before`, a line is
   * narrated first (the world snapshot is taken then, under her old name) and
   * a clue of the plan is shown after the rename: the plan, changed since the
   * snapshot, is told under CHANGED SINCE THE SNAPSHOT, as long haul 12's 8 were.
   * With `quiet`, three scenes are narrated after the plan is made and none
   * shows it (A THREAD GONE QUIET); with `pending`, a threat is still to
   * decide in the scene (DECIDE NOW, with ALREADY PLANNED beside it).
   */
  async function play({ decided = true, rename = true, before = false, quiet = false, pending = false } = {}) {
    await sit.stage({
      state: { currentLocationId: 'act-hollow', currentLocationType: 'settlement', settlementIds: ['act-hollow'], connectionIds: ['conn-tamsin'],
        sceneFrame: { location: STALL, present: ['Mira Kestrel', OLD], pronouns: [{ name: OLD, pronouns: 'she/her' }], situation: 'Tamsin keeps her hand on the closed ledger' } },
      actors: [
        { id: 'act-hollow', name: 'Hollow Spire', type: 'location', flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: 'rec-hollow', name: 'Hollow Spire' } } } },
        { id: 'conn-tamsin', name: OLD, type: 'character', flags: { [MODULE_ID]: { entityType: 'connection', entityId: 'rec-tamsin', connection: {
          _id: 'rec-tamsin', name: OLD, role: 'salvage broker', rank: 'dangerous', relationshipTicks: 0, active: true, history: [], pronouns: 'she/her' } } } },
      ],
    });
    const { createSkeleton } = await table.client(GM).import('../../src/world/secrets.js');
    const plan = await table.client(GM).run(() => createSkeleton({
      kind: 'npcAgenda', subject: { type: 'entity', id: 'conn-tamsin', name: OLD },
      ...(decided ? { truth: 'Tamsin brokers salvage for anyone, raiders too.', clues: [{ id: 'c1', text: 'She will not let the ledger leave her thumb.' }] }
        : { oracleSeeds: ['Their goal: Make an agreement', 'Their role: salvage broker'] }),
      sceneId: 'sc-1', sessionId: 's-1',
    }, { byGm: true }));
    if (pending) {
      await table.client(GM).run(() => createSkeleton({ kind: 'threat', subject: { type: 'name', id: null, name: 'the dock watcher' },
        oracleSeeds: ['Threat agenda: Watch and report'], sceneId: 'sc-1', sessionId: 's-1' }, { byGm: true }));
    }
    if (quiet) {
      for (const [i, sc] of ['sc-a', 'sc-b', 'sc-1'].entries()) {
        await table.client(GM).run(() => ChatMessage.create({ content: '<p>…</p>', timestamp: Date.now() + 10 + i, flags: { [MODULE_ID]: { narrationId: `nar-before-${i}`, sceneId: sc } } }));
      }
    }
    await sit.quiet();
    if (before) await sit.line('before', 'I lean on the counter and watch the dock.', { reading: readerReply({ category: 'social' }) });
    if (rename) {
      await table.client(GM).run(() => game.actors.get('conn-tamsin').update({ name: NEW }));
      await sit.quiet();
    }
    if (before) {
      const { updateSkeleton } = await table.client(GM).import('../../src/world/secrets.js');
      await table.client(GM).run(() => updateSkeleton(plan.id, r => ({ ...r, clues: r.clues.map(c => ({ ...c, revealed: true })) }), { byGm: true }));
      await sit.quiet();
    }
    await sit.line('next', 'I ask Tamsin to keep the manifest out of sight until I am back.', { reading: readerReply({ category: 'social' }) });
    return plan;
  }

  it('a decided plan of hers is named by her new name in IN PLAY FOR THIS NARRATION and in the world\'s record of it; S14.request.planName holds', async () => {
    const plan = await play();
    const request = sit.views().request.next;
    expect(request).toContain(`- NPC agenda — ${NEW} (id ${plan.id})`);
    expect(request).toContain(`#### NPC agenda — ${NEW} (id ${plan.id})`);
    const r = evaluate(PLAN_NAME, sit.views(), S14.values);
    expect(r.ok, r.detail).toBe(true);
    // The plan as stored keeps the name it was made under.
    expect(sit.plans().find(p => p.id === plan.id).subject.name).toBe(OLD);
  }, 60_000);

  it('a thread gone quiet is brought back by her new name, and ALREADY PLANNED lists her agenda by it', async () => {
    const plan = await play({ quiet: true, pending: true });
    const request = sit.views().request.next;
    expect(request).toContain(`${NEW} (id ${plan.id}) has not come up for 3 scenes`);
    const planned = (request.split('### ALREADY PLANNED')[1] ?? '').split('\n\n')[0];
    expect(planned).toContain(`- id ${plan.id}: NPC agenda — ${NEW}`);
    expect(request).not.toMatch(new RegExp(`${OLD} \\(id ${plan.id}\\)`));
    expect(request).not.toMatch(new RegExp(`NPC agenda — ${OLD}\\b`));
  }, 60_000);

  it('a plan changed since the world snapshot was taken is told under CHANGED SINCE THE SNAPSHOT by her new name (long haul 12\'s 8)', async () => {
    const plan = await play({ before: true });
    const request = sit.views().request.next;
    const changed = (request.split('## CHANGED SINCE THE SNAPSHOT')[1] ?? '').split('\n---\n')[0];
    expect(changed).toContain(`#### NPC agenda — ${NEW} (id ${plan.id})`);
    expect(request).not.toMatch(new RegExp(`NPC agenda — ${OLD}\\b`));
  }, 60_000);

  it('a plan of hers still to decide is listed under DECIDE NOW by her new name; S14.request.planName holds', async () => {
    const plan = await play({ decided: false });
    const request = sit.views().request.next;
    expect(request).toContain(`- id ${plan.id}: NPC agenda — ${NEW}. Oracle: Their goal: Make an agreement`);
    const r = evaluate(PLAN_NAME, sit.views(), S14.values);
    expect(r.ok, r.detail).toBe(true);
  }, 60_000);

  it('control: with her card never renamed the plan is named Tamsin Vey — the check would see the old name if it stayed', async () => {
    await play({ rename: false });
    expect(evaluate(PLAN_NAME, sit.views(), S14.values).ok).toBe(false);
  }, 60_000);
});
