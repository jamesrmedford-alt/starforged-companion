/**
 * STARFORGED COMPANION
 * tests/unit/planSeamsRound11.test.js
 *
 * Issue #404, on round 11's recording — the hidden plans' seams:
 *
 * - CULPRIT-A-JOB-TITLE (finding 2). The a2 flashback's "a foreman" was
 *   drafted as a person named "Foreman", the oath's plan was told to prefer
 *   someone the story had met, and a79 revealed a man named by his job. A
 *   draft named by a role is no one the story has met (storyPeople.js
 *   namedByRole).
 * - FIRST-MILESTONE-UNTOLD (finding 15). A milestone marked from a won fight's
 *   victory card posts no narration; the winning blow's narration tells it.
 * - QUIET-THREAD-BROUGHT-BACK-ELSEWHERE. a29–a32 were asked to bring back
 *   Tamsin's plan through "She will not let the ledger leave her thumb" while
 *   she was at Hollow Spire; a32 put her at the next berth.
 * - PLANS-DECIDED-APART. A plan decided agrees with the truths decided.
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { namedByRole } from '../../src/world/storyPeople.js';
import { quietestPlan, normaliseSkeleton } from '../../src/world/skeletons.js';
import { formatUnrevealedBlock } from '../../src/narration/narratorPrompt.js';
import { simulateTable, USERS } from '../helpers/multiClient.js';
import { MODULE_ID, resetSkeletonTable, gmOf, plansOf, onGm, narrationCallsOf } from '../helpers/skeletonTable.js';

const RUN = fileURLToPath(new URL('../../test/ci/playwright/explorations/long-haul-live-20261128-052235/replay.json', import.meta.url));
const R11 = JSON.parse(readFileSync(RUN, 'utf8')).recording;
const TRANSCRIPT = readFileSync(fileURLToPath(new URL('../../test/ci/playwright/explorations/long-haul-live-20261128-052235/transcript.md', import.meta.url)), 'utf8');
const systemOf = (e) => (e?.system ?? []).map(id => R11.systemSections[id] ?? '').join('\n');
const at = (step, kind) => R11.exchanges.find(e => e.step === step && kind.test(e.kind));

/** Round 11's person drafts, as their cards gave them: name — description. */
const DRAFTS = [...TRANSCRIPT.matchAll(/New Entities Detected \[⬡ Connection\] (.+?) — (.+?) Confirm/g)].map(m => ({ name: m[1], description: m[2] }));

describe('CULPRIT-A-JOB-TITLE: a draft named by a role is no one the story has met', () => {
  it('reads the kept run (setup): the oath was offered "Foreman" as someone met, and named him', () => {
    expect(DRAFTS.map(d => d.name).sort()).toEqual(['Clerk', 'Dock Watcher', 'Foreman', 'Ilse', 'Quint', 'Tamsin Vey', 'Unknown Suited Figure', 'Unknown Survivor']);
    expect(DRAFTS.find(d => d.name === 'Foreman').description).toMatch(/^A foreman on the freighter/);
    expect(systemOf(at('a3', /callNarratorAPI>call$/))).toContain('one of the people the story has met if one fits (Foreman)');
  });

  it('round 11\'s role-named drafts are known by their own descriptions; its named people are not', () => {
    const byName = Object.fromEntries(DRAFTS.map(d => [d.name, namedByRole(d.name, d.description)]));
    expect(byName.Foreman).toBe(true);
    expect(byName.Clerk).toBe(true);
    expect(byName['Unknown Survivor']).toBe(true);
    expect(byName['Unknown Suited Figure']).toBe(true);
    expect(byName['Tamsin Vey']).toBe(false);
    expect(byName.Ilse).toBe(false);
    expect(namedByRole('Talia Tolari', 'a broker on the Spire docks')).toBe(false);
  });
});

describe('QUIET-THREAD-BROUGHT-BACK-ELSEWHERE: a thread gone quiet only where its subject can appear', () => {
  const TAMSIN = normaliseSkeleton({ id: 'sk-tamsin', kind: 'npcAgenda', subject: { type: 'connection', name: 'Tamsin Vey' },
    truth: 'Tamsin keeps a second ledger of schedules she brokered.', clues: ['She will not let the ledger leave her thumb.'],
    createdAt: '2026-11-28T05:00:00.000Z' });
  const cards = [1, 2, 3, 4, 5].map(i => ({ at: Date.parse('2026-11-28T05:00:00.000Z') + i * 60_000, sceneId: `sc-${i}`, narrationId: `n-${i}` }));

  it('reads the kept run (setup): a29, a31 and a32 asked for it while she was at Hollow Spire', () => {
    for (const step of ['a29', 'a31', 'a32']) {
      const x = at(step, /callNarratorAPI>narrate(PacedInput|Resolution)$/);
      expect(`${systemOf(x)}\n${x.user}`, step).toContain('has not come up for 5 scenes. Bring it back in this beat through one of its clues — "She will not let the ledger leave her thumb."');
    }
  });

  it('a person\'s agenda that cannot appear is passed over; with no such test it is brought back', () => {
    expect(quietestPlan([TAMSIN], { cards })?.plan.id).toBe('sk-tamsin');
    expect(quietestPlan([TAMSIN], { cards, canAppear: () => false })).toBeNull();
    expect(quietestPlan([TAMSIN], { cards, canAppear: (r) => r.subject.name === 'Tamsin Vey' })?.clue).toBe('She will not let the ledger leave her thumb.');
  });
});

describe('PLANS-DECIDED-APART: a plan decided agrees with the truths already decided', () => {
  it('DECIDE NOW tells it so', () => {
    const decided = normaliseSkeleton({ id: 'sk-vow', kind: 'vow', subject: { type: 'vow', name: 'Find who is raiding the lanes' }, truth: 'The raids are run by Foreman.' });
    const pending = normaliseSkeleton({ id: 'sk-q', kind: 'mystery', subject: { type: 'question', name: 'Who has been asking after the lane timings?' }, question: 'Who has been asking after the lane timings?' });
    const block = formatUnrevealedBlock([decided, pending], { sidecar: true });
    expect(block).toContain('### DECIDE NOW');
    expect(block).toContain('A plan you decide here agrees with the truths already decided above and in HIDDEN PLANS');
  });
});

describe('FIRST-MILESTONE-UNTOLD: the winning blow of a fight that serves a planned vow tells its milestone\'s clue', () => {
  const VOW = 'Find who is raiding the Cinder Expanse lanes';
  let table;
  let restore;
  beforeAll(async () => { table = await simulateTable({ users: [USERS.GM, USERS.P1] }); }, 30_000);
  afterAll(() => table?.teardown());
  beforeEach(async () => {
    restore = await resetSkeletonTable(table);
    table.actors.get('pc-kira').items.contents.push({
      id: 'vow-kira', type: 'progress', name: VOW, flags: { [MODULE_ID]: { vowId: 'vid-kira' } },
      system: { subtype: 'vow', rank: 'dangerous', current: 8, completed: false },
    });
  });
  afterEach(() => restore?.());

  async function filePlan() {
    const secrets = await gmOf(table).import('../../src/world/secrets.js');
    return onGm(table, () => secrets.createSkeleton({
      kind: 'vow', subject: { type: 'vow', id: 'vid-kira', name: VOW }, truth: 'The raids are run by Foreman, the old hold-boss of the self-sorting freighter.',
      clues: ['Looted ships are always the ones whose manifests were rewritten shortly before departure.', 'Raiders know lane timings that only a ledger-keeper could have.'],
      sceneId: 'sc-old', sessionId: 's-0',
    }));
  }
  async function blow(over = {}) {
    const { narrateResolution } = await gmOf(table).import('../../src/narration/narrator.js');
    return onGm(table, () => narrateResolution({ _id: `res-${Math.random().toString(36).slice(2, 8)}`, oracleSeeds: null,
      moveId: 'take_decisive_action', moveName: 'Take Decisive Action', outcome: 'strong_hit', outcomeLabel: 'Strong Hit',
      loremasterContext: '[MOVE: Take Decisive Action]', playerNarration: '', endingTrackIds: ['fight-1'],
      fightServes: { vowId: 'vid-kira', vowName: VOW }, ...over },
    foundry.utils.deepClone(game.settings.get(MODULE_ID, 'campaignState')), { speakerActorId: 'pc-kira' }));
  }

  it('a won fight for the vow: its narration\'s request carries the next clue, and that narration shows it', async () => {
    const filed = await filePlan();
    await blow();
    expect(narrationCallsOf(table).at(-1).userText).toContain('- [clue] THE HEADWAY TURNS SOMETHING UP.');
    expect(narrationCallsOf(table).at(-1).userText).toContain('"Looted ships are always the ones whose manifests were rewritten shortly before departure."');
    expect(plansOf(table).find(p => p.id === filed.id).clues[0].revealed).toBe(true);
  }, 60_000);

  it('control: a lost fight, or one that serves no vow, owes no clue', async () => {
    await filePlan();
    await blow({ outcome: 'miss', outcomeLabel: 'Miss' });
    expect(narrationCallsOf(table).at(-1).userText).not.toContain('[clue]');
    await blow({ fightServes: null });
    expect(narrationCallsOf(table).at(-1).userText).not.toContain('[clue]');
  }, 60_000);
});
