/**
 * STARFORGED COMPANION
 * tests/unit/exampleNamesNotBorrowable.test.js
 *
 * EXAMPLE-NAME-IN-THE-STORY (issue #404, round 11 finding 3): every narration
 * is shown the reply format, and the format's examples named people and
 * places a story could take for its own. Round 11's a75 tasked a pilot "by
 * the broker's runner, Quint" — the only Quint in its request was the example
 * `"present": ["Venri Quint (she/her)"]`; round 8's "Quint Row" and round 5's
 * "Lyra's debris field" were the same leak. The examples now hold
 * placeholders, and no example ties a pronoun to a role (the RCA's clerk,
 * "customs clerk (she/her)").
 */

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { appendSidecarInstruction, appendNpcMarkupInstruction, buildNarratorSystemPrompt } from '../../src/narration/narratorPrompt.js';

const kept = (dir, file) => fileURLToPath(new URL(`../../test/ci/playwright/explorations/${dir}/${file}`, import.meta.url));
const R11 = JSON.parse(readFileSync(kept('long-haul-live-20261128-052235', 'replay.json'), 'utf8')).recording;
const at = (step, kind) => R11.exchanges.find(e => e.step === step && kind.test(e.kind));
const textOf = (e) => (e?.response?.content ?? []).map(c => c.text ?? '').join('');
const systemOf = (e) => (e?.system ?? []).map(id => R11.systemSections[id] ?? '').join('\n');

/** The names the old examples gave, and the words of them the kept runs told. */
const EXAMPLE_NAMES = ['Vance', 'Venri', 'Quint', 'Lyra', 'Kael', 'Dros', 'Khatri', 'Kira'];

/** Every reply-format text a narration is shown, across its options. */
function formats() {
  return [
    appendNpcMarkupInstruction(),
    ...[{}, { sceneFrameEnabled: false }, { skeletonsEnabled: true }, { mode: 'paced_narrative' }].map(o => appendSidecarInstruction(o)),
  ];
}

describe('EXAMPLE-NAME-IN-THE-STORY — the reply format names no one a story could borrow (issue #404)', () => {
  it('reads the kept runs (setup): the example names told as the story\'s own', () => {
    const a75 = at('a75', /callNarratorAPI>narrateResolution$/);
    expect(textOf(a75)).toContain('*tasked by the broker\'s runner, Quint*');
    // The only Quint a75 was shown: the format's example.
    expect(systemOf(a75)).toContain('"present":   ["Venri Quint (she/her)"]');
    expect(`${systemOf(a75)}\n${a75.user}`.match(/Quint/g)).toHaveLength(1);
    expect(readFileSync(kept('long-haul-live-20261126-184225', 'transcript.md'), 'utf8')).toContain('"Quint Row, third cage past the water tap,"');
    expect(readFileSync(kept('long-haul-live-20261125-164201', 'transcript.md'), 'utf8')).toContain('"Lyra\'s debris field, three shifts back,"');
  });

  it('no example name is in any reply-format text', () => {
    for (const text of formats()) {
      for (const name of EXAMPLE_NAMES) expect(text, name).not.toMatch(new RegExp(`\\b${name}\\b`));
    }
  });

  it('every subject and frame entry in the examples is a placeholder or a common noun — nothing capitalised', () => {
    for (const text of formats()) {
      const subjects = [...text.matchAll(/"subject":\s*"([^"]+)"/g)].map(m => m[1]);
      if (text.startsWith('## RESPONSE FORMAT')) expect(subjects.length).toBeGreaterThan(0);
      for (const s of subjects) expect(s, s).toMatch(/^(<[^>]+>|[a-z][a-z ]*)$/);
      for (const key of ['location', 'situation', 'question']) {
        const m = new RegExp(`"${key}":\\s*"([^"]+)"`).exec(text);
        if (m) expect(m[1], key).toMatch(/^<[^>]+>$/);
      }
      const present = /"present":\s*\[([^\]]*)\]/.exec(text);
      if (present) for (const e of present[1].split(/",\s*"/)) expect(e.replace(/"/g, ''), 'present').toMatch(/^<[^>]+>( \(<[^>]+>\))?$/);
    }
  });

  it('no example ties a pronoun to a role: a pronoun set is shown on a placeholder only', () => {
    for (const text of formats()) {
      for (const m of text.matchAll(/"([^"<]*?)\s*\((?:she|he|they)\/[a-z]+\)"/g)) expect(m[1], m[0]).toBe('');
      expect(text).not.toContain('customs clerk (she/her)');
    }
    expect(appendSidecarInstruction()).toContain('"<a person> (she/her)", "<a person> (he/him)"');
  });

  it('the third-person rule\'s example names no one', () => {
    const cs = { characters: [], currentSessionId: 's1' };
    const prompt = buildNarratorSystemPrompt(cs, { narrationPerspective: 'third_person' }, null, '', { mode: 'paced_narrative' });
    expect(prompt).toContain('Refer to characters by name. e.g. "<the character\'s name> feels the deck shudder..."');
    expect(prompt).not.toMatch(/\bKira\b/);
  });
});
