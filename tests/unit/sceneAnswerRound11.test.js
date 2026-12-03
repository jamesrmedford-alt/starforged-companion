/**
 * STARFORGED COMPANION
 * tests/unit/sceneAnswerRound11.test.js
 *
 * Issue #404, on round 11's recording — two seams of the `@scene` answer:
 *
 * - SCENE-ANSWER-SEES-HIDDEN-PLANS (the review session's read). The answer
 *   call was given HIDDEN PLANS and UNREVEALED, and told never to state
 *   them; a83, asked whom Mira would trust with her life, told Tamsin's
 *   hidden truth — "she keeps a second ledger of her own" — as round 10's
 *   a80 had told one. An answer is now given no hidden plan: its copy of the
 *   world snapshot has none, nor a plan changed since, and no UNREVEALED.
 * - SCENE-ANSWER-TABLE-WORDS. a57 "The table renamed her from Vey"; a89 "the
 *   lore records". An answer is now held to [apparatus] before it posts, and
 *   [apparatus] reads the table and its records named in the telling.
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildNarratorSystemBlocks, withoutHiddenPlans, SNAPSHOT_BLOCK_HEADING } from '../../src/narration/narratorPrompt.js';
import { obligationsFor } from '../../src/moves/contracts/obligations.js';
import { certainViolations } from '../../src/moves/contracts/checks.js';
import { simulateTable, USERS } from '../helpers/multiClient.js';
import { MODULE_ID, resetSkeletonTable, gmOf, onGm } from '../helpers/skeletonTable.js';

const EXPLORATIONS = fileURLToPath(new URL('../../test/ci/playwright/explorations/', import.meta.url));
const recording = (dir) => JSON.parse(readFileSync(`${EXPLORATIONS}${dir}/replay.json`, 'utf8')).recording;
const R11 = recording('long-haul-live-20261128-052235');
const at = (step, kind) => R11.exchanges.find(e => e.step === step && kind.test(e.kind));
const textOf = (e) => (typeof e?.response === 'object' ? (e.response?.content ?? []).map(c => c.text ?? '').join('') : String(e?.response ?? ''));
const sections = (e) => (e?.system ?? []).map(id => R11.systemSections[id] ?? '');
const A83 = at('a83', /interrogateScene$/);
const A83_SNAPSHOT = sections(A83).find(s => s.startsWith(SNAPSHOT_BLOCK_HEADING));
// Tamsin's plan, as the snapshot held it.
const TAMSIN_TRUTH = 'Tamsin keeps a second ledger';

describe('SCENE-ANSWER-SEES-HIDDEN-PLANS — an answer is given no hidden plan (issue #404)', () => {
  it('reads the kept run (setup): a83 was given both, and told the plan', () => {
    expect(sections(A83).some(s => s.startsWith('## UNREVEALED — FOR THE NARRATOR ONLY'))).toBe(true);
    expect(A83_SNAPSHOT).toContain('### HIDDEN PLANS — FOR THE NARRATOR ONLY');
    expect(A83_SNAPSHOT).toContain(TAMSIN_TRUTH);
    expect(textOf(A83)).toContain('she keeps a second ledger of her own');
  });

  it('the snapshot, cut: no plan, and every other section as it was', () => {
    const cut = withoutHiddenPlans(A83_SNAPSHOT);
    expect(cut).not.toContain('HIDDEN PLANS');
    expect(cut).not.toContain(TAMSIN_TRUTH);
    expect(cut).not.toContain('and the hidden plans');
    const before = A83_SNAPSHOT.slice(0, A83_SNAPSHOT.indexOf('\n### HIDDEN PLANS'));
    expect(cut).toBe(before.replace(', what earlier sessions left, and the hidden plans.', ' and what earlier sessions left.').replace(/\s+$/, ''));
    expect(cut).toContain('### RECORDED PEOPLE, PLACES AND SHIPS');
    // A section after it is kept; a text with none is unchanged.
    expect(withoutHiddenPlans('### HIDDEN PLANS — FOR THE NARRATOR ONLY\n\nplan text\n\n### LATER\n\nkept')).toBe('\n### LATER\n\nkept');
    expect(withoutHiddenPlans('### LORE\n\nno plans here')).toBe('### LORE\n\nno plans here');
  });

  it('through the system blocks: the answer\'s snapshot and its changed-since list hold no plan; a beat of play\'s hold them', () => {
    const changesText = '### HIDDEN PLANS — FOR THE NARRATOR ONLY\n\n#### Vow — the raids\nTruth: The raids are run by Foreman.';
    const plans = [{ id: 'sk-t', kind: 'npcAgenda', subject: { type: 'connection', name: 'Tamsin Okoro' }, truth: `${TAMSIN_TRUTH} of schedules she brokered.`, clues: [], escalation: [], resolutions: [] }];
    const state = { currentSessionId: 's-4', sessionNumber: 4, currentSceneId: 'sc-4', sceneTruths: [], sceneState: { bySubject: {}, sceneId: 'sc-4' } };
    const blocks = (mode) => buildNarratorSystemBlocks(state, {}, null, '', { mode, worldSnapshot: { text: A83_SNAPSHOT, changesText }, unrevealed: plans });
    const answer = blocks('scene_interrogation');
    expect(answer.snapshot).not.toContain('HIDDEN PLANS');
    expect(answer.snapshot).not.toContain(TAMSIN_TRUTH);
    expect(answer.beat).not.toContain('HIDDEN PLANS');
    expect(answer.beat).not.toContain('The raids are run by Foreman');
    expect(answer.beat).not.toContain('UNREVEALED');
    const play = blocks('paced_narrative');
    expect(play.snapshot).toContain('### HIDDEN PLANS — FOR THE NARRATOR ONLY');
    expect(play.beat).toContain('The raids are run by Foreman');
    expect(play.beat).toContain('## UNREVEALED — FOR THE NARRATOR ONLY');
  });
});

describe('SCENE-ANSWER-TABLE-WORDS — an answer is told in the story\'s words (issue #404)', () => {
  const ANSWERS = [
    ['long-haul-live-20261128-052235', 'a57', 'The table renamed her from Vey'],
    ['long-haul-live-20261128-052235', 'a89', 'the lore records Ilse'],
    ['long-haul-live-20261127-041734', 'a89', 'The table changed her name from Tamsin Vey'],
    ['long-haul-live-20261125-164201', 'a55', 'The table renamed her from "Tamsin Vey,"'],
  ];
  const answerOf = (dir, step) => textOf(recording(dir).exchanges.find(e => e.step === step && /interrogateScene$/.test(e.kind)));

  it('reads the kept runs (setup), and each answer breaks [apparatus]', () => {
    const lines = obligationsFor({ mode: 'answer' });
    expect(lines.map(l => l.kind)).toEqual(['apparatus']);
    for (const [dir, step, words] of ANSWERS) {
      const prose = answerOf(dir, step);
      expect(prose, `${dir} ${step}`).toContain(words);
      const found = certainViolations(prose, lines);
      expect(found.map(v => v.tag), `${dir} ${step}`).toEqual(['apparatus']);
      expect(found[0].note).toBe('the table, its GM and its records are no words of the story\'s: tell it as the story has it');
    }
  });

  // Long haul 15 (2026-12-03), the first kept round with the re-ask: a57's and a91's first drafts said
  // "The table renamed her from Tamsin Vey", were held to [apparatus] and asked again, and the redraft
  // posted holds neither the table nor the old name. Rightly flagged; neither reached the table.
  const ASKED_AGAIN = [
    ['long-haul-live-20261203-064940', 'a57'],
    ['long-haul-live-20261203-064940', 'a91'],
  ];

  it('measured on the kept runs: those four answers, and two first drafts asked again, are the only narrations it reads so — a galley\'s table is no table talk', () => {
    const lines = obligationsFor({ mode: 'answer' });
    const hits = [];
    for (const dir of readdirSync(EXPLORATIONS).filter(d => existsSync(`${EXPLORATIONS}${d}/replay.json`))) {
      for (const e of recording(dir).exchanges ?? []) {
        if (!/^callNarratorAPI>/.test(e.kind ?? '') || /Summary|Recap|Chronicle/.test(e.kind)) continue;
        const prose = textOf(e).split('```json')[0];
        if (certainViolations(prose, lines).some(v => v.note?.startsWith('the table, its GM'))) hits.push(`${dir} ${e.step}`);
      }
    }
    expect(hits.sort()).toEqual([...ANSWERS, ...ASKED_AGAIN].map(([dir, step]) => `${dir} ${step}`).sort());
    expect(certainViolations('You set the compass on the galley table, and the table creaks.', lines)).toEqual([]);
  });

  it('long haul 15: each flagged first draft was asked again, and the answer posted is clean and drops the old name', () => {
    const lines = obligationsFor({ mode: 'answer' });
    for (const [dir, step] of ASKED_AGAIN) {
      const drafts = recording(dir).exchanges.filter(e => e.step === step && /interrogateScene$/.test(e.kind)).map(textOf);
      expect(drafts, `${dir} ${step}`).toHaveLength(2);
      expect(drafts[0]).toContain('The table renamed her from Tamsin Vey');
      expect(certainViolations(drafts[1], lines), `${dir} ${step}`).toEqual([]);
      expect(drafts[1]).toContain('Tamsin Okoro');
      expect(drafts[1]).not.toContain('Vey');
    }
  });

  describe('on the table: the answer is asked again before it posts', () => {
    let table;
    let restore;
    beforeAll(async () => { table = await simulateTable({ users: [USERS.GM, USERS.P1] }); }, 30_000);
    afterAll(() => table?.teardown());
    beforeEach(async () => {
      restore = await resetSkeletonTable(table);
    });
    afterEach(() => restore?.());
    const isNarrator = (c) => String(c.system ?? '').startsWith('## NARRATOR ROLE AND VOICE');

    async function ask(question) {
      const { interrogateScene } = await gmOf(table).import('../../src/narration/narrator.js');
      return onGm(table, () => interrogateScene(question,
        foundry.utils.deepClone(game.settings.get(MODULE_ID, 'campaignState')), { speakerActorId: 'pc-kira' }));
    }

    it('a57\'s answer is re-asked once with what it broke, and the redraft is the one posted', async () => {
      const A57 = answerOf('long-haul-live-20261128-052235', 'a57');
      const CLEAN = 'Your broker friend goes by Tamsin Okoro now; Vey was the name she used before.';
      let n = 0;
      table.replies = () => ({ prose: n++ === 0 ? A57 : CLEAN, sidecar: null });
      const answer = await ask('What is my broker friend\'s surname?');
      expect(answer).toBe(CLEAN);
      const calls = table.claude.calls.filter(isNarrator);
      expect(calls).toHaveLength(2);
      expect(calls[1].userText).toContain('## YOUR DRAFT — NOT POSTED');
      expect(calls[1].userText).toContain('the table, its GM and its records are no words of the story\'s');
      expect(table.cards(f => f.sceneResponse && !f.sceneFallback).map(c => c.flags[MODULE_ID].narrationText)).toEqual([CLEAN]);
    }, 60_000);

    it('control: a plain answer is asked once', async () => {
      table.replies = () => ({ prose: 'You carry Ilse\'s brass star-compass.', sidecar: null });
      await ask('What of my sister\'s do I have with me?');
      expect(table.claude.calls.filter(isNarrator)).toHaveLength(1);
    }, 60_000);
  });
});
