/**
 * NARP03.2 · VOW-ENDING-PLAN-TRIMMED-BY-BUDGET — fifteenth bug audit probe
 *
 * Scenario: the beat fulfils a vow. Three other decided plans, recently
 * changed and with long truths, sort ahead of the (older) vow plan in
 * selectRelevantSkeletons (made-in-scene / recency, not "ending first"), and
 * none is held by the world snapshot. The plan list reaches
 * formatUnrevealedBlock with the vow plan last.
 *
 * Correct: a block that says THIS BEAT ENDS A VOW and tells the narrator to
 *   state "the Truth line" prints that Truth line (the ending plan is never
 *   the one the token budget cuts).
 * Today:   the 600-token budget breaks the loop after the first big plan, so
 *   the vow plan is not printed, yet vowEndingLines (built from every decided
 *   plan) still announces THIS BEAT ENDS A VOW naming it.
 *
 * Real path: narrator.js buildNarratorExtras (selectRelevantSkeletons, sorted
 *   by recency, max 4) -> narratorPrompt.js:2908 formatUnrevealedBlock.
 */
import { describe, it, expect } from 'vitest';
import { formatUnrevealedBlock } from '../../../src/narration/narratorPrompt.js';

const plan = (id, over = {}) => ({
  id, kind: 'threat', status: 'active', subject: { id: `s-${id}`, name: `Subject ${id}` },
  truth: `Truth of ${id}: ` + 'x'.repeat(1200), wants: 'w', knows: 'k', escalation: [], clues: [], resolutions: [], ...over,
});
const VOW_TRUTH = 'The raider captain Orsa Vey sold the convoy routes.';
const vow = () => plan('sk-vow', {
  kind: 'vow', status: 'resolved', subject: { id: 'vow-1', name: 'Find who sold the convoy routes' }, truth: VOW_TRUTH,
});

describe('NARP03.2 vow plan that the beat ends under the unrevealed budget', () => {
  it('control: the ending vow plan alone is printed with its Truth line', () => {
    const out = formatUnrevealedBlock([vow()], { endingSubjectIds: ['vow-1'] });
    expect(out).toContain('THIS BEAT ENDS A VOW');
    expect(out).toContain(VOW_TRUTH);
  });

  it('the ending vow plan keeps its Truth line when large plans come before it', () => {
    const out = formatUnrevealedBlock([plan('a'), plan('b'), plan('c'), vow()], { endingSubjectIds: ['vow-1'], maxTokens: 600 });
    expect(out).toContain('THIS BEAT ENDS A VOW');
    expect(out).toContain(VOW_TRUTH);
  });
});
