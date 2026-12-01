/**
 * The last paragraph of a request whose narration also decides a who-vow's
 * plan (issue #410, D3 — narratorPrompt.js decidesPlanNote).
 *
 * D3 moved the decision from the oath to the vow's first milestone. A move's
 * request then carried the plan only under DECIDE NOW, in the system prompt,
 * and the reply decided it in 12 of 45 kept askings — 1 of 15 on situation
 * S1's milestone (measures/who-vow-first-milestone). With one paragraph at the
 * end of the request: 45 of 45. A fulfilment that decides the plan tells it,
 * so it is not sent "show none of it" (situation S25).
 */

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { decidesPlanNote, buildNarratorUserMessage, buildRoundUserMessage } from '../../src/narration/narratorPrompt.js';

const NOTE = 'This narration also decides a plan: DECIDE NOW lists it (id plan-nar-1-vow). Record it under "plans" in your fact block — '
  + 'who is behind the vow, by name — and show none of it in the prose.';

describe('the note', () => {
  it('names the plan by the id DECIDE NOW lists it under', () => {
    expect(decidesPlanNote([{ id: 'plan-nar-1-vow', vowName: 'Find who sold the routes' }])).toBe(NOTE);
  });

  it('names each of several, a round\'s', () => {
    expect(decidesPlanNote([{ id: 'plan-a' }, { id: 'plan-b' }])).toBe('This narration also decides 2 plans: DECIDE NOW lists them (ids plan-a, plan-b). '
      + 'Record each under "plans" in your fact block — who is behind its vow, by name — and show none of it in the prose.');
  });

  it('is none for a plan decided by the beat that ends its vow, and for nothing to decide', () => {
    expect(decidesPlanNote([{ id: 'plan-nar-1-vow', ends: true }])).toBe('');
    expect(decidesPlanNote([{ id: 'plan-a', ends: true }, { id: 'plan-b' }])).toContain('(id plan-b)');
    expect(decidesPlanNote([])).toBe('');
    expect(decidesPlanNote(null)).toBe('');
    expect(decidesPlanNote([{ vowName: 'no id' }])).toBe('');
  });
});

describe('where it is said: last', () => {
  const resolution = { moveId: 'reach_a_milestone', loremasterContext: '[MOVE: Reach a Milestone]' };

  it('a move\'s request ends with it', () => {
    const asked = buildNarratorUserMessage(resolution, 'I lay the page down.', 3, 'Mira Kestrel', '', { decides: [{ id: 'plan-nar-1-vow' }] });
    expect(asked.endsWith(`The character who made this move is Mira Kestrel.\n\n${NOTE}`)).toBe(true);
    const plain = buildNarratorUserMessage(resolution, 'I lay the page down.', 3, 'Mira Kestrel', '');
    expect(plain).not.toContain('also decides a plan');
    expect(asked.startsWith(plain), 'and nothing else of the request changes').toBe(true);
  });

  it('a round\'s request ends with it', () => {
    const entries = [{ actorName: 'Mira Kestrel', text: 'I lay the page down.', input: { kind: 'move', moveName: 'Reach a Milestone', outcomeLabel: '' } }];
    const asked = buildRoundUserMessage({ entries, decides: [{ id: 'plan-nar-1-vow' }] });
    expect(asked.endsWith(NOTE)).toBe(true);
    expect(buildRoundUserMessage({ entries })).not.toContain('also decides a plan');
  });
});

describe('the measure it was built on', () => {
  const ROOT = path.resolve(__dirname, '../../test/ci/playwright');
  const userOf = (body) => { const c = body.messages.at(-1).content; return typeof c === 'string' ? c : c.map(x => x.text ?? '').join(''); };

  it('the request situation S1 exports is the measured arm\'s — less the bare [milestone] line and with the connection\'s rank said, each changed since on a measure of its own', () => {
    const spec = JSON.parse(fs.readFileSync(path.join(ROOT, 'measures/who-vow-first-milestone/spec.json'), 'utf8'));
    const edit = spec.arms.find(a => a.id === 'decide-line').edits.find(e => e.sample === 'S1-milestone');
    const sample = JSON.parse(fs.readFileSync(path.join(ROOT, 'measures/who-vow-first-milestone/samples/S1-milestone.json'), 'utf8')).body;
    const built = JSON.parse(fs.readFileSync(path.join(ROOT, 'situations/requests/S1.json'), 'utf8')).beats.milestone.body;
    // measures/milestone-line's "without" arm, where the line was the only thing told: the line and its heading.
    const BARE = 'TELL — this has happened:\n- [milestone] Tell the headway as the scene has shown it.\n\n';
    expect(userOf(sample)).toContain(BARE);
    expect(userOf(built)).toBe(userOf(sample).replace(edit.from, edit.to).replace(BARE, ''));
    // The system prompt is the measured one but for a connection card's rank, said since for what it is
    // (issue #410 D5, BOND-DOWNPLAYED-IN-AN-ANSWER; measures/bond-rank — moves/situation.js connectionRankSaid).
    const RANK = '  Rank: dangerous\n';
    const SAID = '  Rank of the relationship\'s track: dangerous (how long the tie takes to build, not what the person is like)\n';
    expect(sample.system.filter(block => block.text.includes(RANK))).toHaveLength(1);
    expect(built.system).toEqual(sample.system.map(block => ({ ...block, text: block.text.replace(RANK, SAID) })));
  });
});
