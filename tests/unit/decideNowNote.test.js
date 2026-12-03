/**
 * The last paragraph of a request whose narration is asked to decide a plan
 * DECIDE NOW lists — any plan, not only a who-vow's (issue #410 D5,
 * PLANS-DECIDED-APART; narratorPrompt.js decideNowIds, decidesPlanNote).
 *
 * Round 13 listed a person's agenda under DECIDE NOW in 33 requests (a5 to
 * a88) and a threat in 41 (a28 to a92), and decided neither: the list is in
 * the system prompt, and the request ends on its own block. Asked again on
 * rounds 12 and 13's kept requests, fifteen times an arm, a listed plan was
 * decided in 4 of 45 replies as sent and in every reply with one paragraph
 * at the end of the request
 * (test/ci/playwright/measures/plans-decided). The paragraph is the one
 * issue #410's D3 gave a who-vow's first milestone, less the words about who
 * is behind the vow.
 */

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  decideNowIds, decidesPlanNote, formatUnrevealedBlock,
  buildNarratorUserMessage, buildPacedNarrativeUserMessage, buildRoundUserMessage,
} from '../../src/narration/narratorPrompt.js';
import { VOW_END_TRIGGER } from '../../src/world/tellingWords.js';

const pending = (id, extra = {}) => ({ id, kind: 'threat', subject: { name: `subject of ${id}` }, oracleSeeds: ['Eliminate / Barrier'], ...extra });
const decided = (id) => ({ ...pending(id), truth: 'It is decided.' });
const request = (ref, extra = {}) => ({ ref, kind: 'npcAgenda', label: `label of ${ref}`, ...extra });

describe('the ids DECIDE NOW lists (decideNowIds)', () => {
  it('each request made for the narration, then each plan in play with no truth yet — once each', () => {
    const extras = { unrevealed: [pending('sk-1'), decided('sk-2'), pending('sk-3')], decideNowRequests: [request('sk-9'), request('sk-1')] };
    expect(decideNowIds(extras)).toEqual(['sk-9', 'sk-1', 'sk-3']);
  });

  it('they are the ids formatUnrevealedBlock prints under DECIDE NOW', () => {
    const extras = { unrevealed: [pending('sk-1'), decided('sk-2'), pending('sk-3')], decideNowRequests: [request('sk-9')] };
    const block = formatUnrevealedBlock(extras.unrevealed, { planRequests: extras.decideNowRequests });
    const listed = [...block.slice(block.indexOf('### DECIDE NOW')).matchAll(/^- id (\S+):/gm)].map(m => m[1]);
    expect(listed.sort()).toEqual(decideNowIds(extras).sort());
  });

  it('with no asked list named, every request the narration carries (as the block reads them)', () => {
    expect(decideNowIds({ planRequests: [request('sk-9')] })).toEqual(['sk-9']);
  });

  it('none without the fact block: DECIDE NOW is not shown then', () => {
    const extras = { unrevealed: [pending('sk-1')], decideNowRequests: [request('sk-9')] };
    expect(decideNowIds(extras, { sidecar: false })).toEqual([]);
    expect(formatUnrevealedBlock(extras.unrevealed, { planRequests: extras.decideNowRequests, sidecar: false })).not.toContain('DECIDE NOW');
  });

  it('never a vow\'s plan the beat\'s own move ends: that one is decided and told, not hidden', () => {
    const extras = {
      unrevealed: [pending('sk-vow', { kind: 'vow', subject: { id: 'vow-1', name: 'Find who is raiding the lanes' } }), pending('sk-1')],
      decideNowRequests: [request('sk-end', { kind: 'vow', trigger: VOW_END_TRIGGER }), request('sk-9')],
      endingTrackIds: ['vow-1'],
    };
    expect(decideNowIds(extras)).toEqual(['sk-9', 'sk-1']);
  });

  it('nothing to decide, or no extras: none', () => {
    expect(decideNowIds({ unrevealed: [decided('sk-2')] })).toEqual([]);
    expect(decideNowIds(null)).toEqual([]);
  });
});

describe('the note for a plan that is no who-vow\'s', () => {
  const ONE = 'This narration also decides a plan: DECIDE NOW lists it (id sk-1). Record it under "plans" in your fact block, and show none of it in the prose.';

  it('one plan, and several — the measured words', () => {
    expect(decidesPlanNote([], ['sk-1'])).toBe(ONE);
    expect(decidesPlanNote([], ['sk-1', 'sk-2', 'sk-1'])).toBe('This narration also decides 2 plans: DECIDE NOW lists them (ids sk-1, sk-2). '
      + 'Record each under "plans" in your fact block, and show none of it in the prose.');
  });

  it('they are the words the measure asked: its as-built arm ends each request with them, naming the ids that request\'s DECIDE NOW lists', () => {
    const dir = path.resolve(__dirname, '../../test/ci/playwright/measures/plans-decided');
    const spec = JSON.parse(fs.readFileSync(path.join(dir, 'spec.json'), 'utf8'));
    const built = spec.arms.find(a => a.id === 'as-built');
    expect(built.edits).toHaveLength(3);
    for (const e of built.edits) {
      const tail = e.to.slice(e.to.lastIndexOf('This narration also decides'));
      const ids = [...tail.matchAll(/sk-[A-Za-z0-9]+/g)].map(m => m[0]);
      expect(tail).toBe(decidesPlanNote([], ids));
      // The sample's own system prompt: the ids under DECIDE NOW, before ALREADY PLANNED.
      const sample = spec.samples.find(s => s.id === e.sample);
      const { recording } = JSON.parse(fs.readFileSync(path.resolve(dir, '../../explorations', sample.run, 'replay.json'), 'utf8'));
      const x = recording.exchanges.find(c => c.step === sample.step && c.kind === sample.kind);
      const system = x.system.map(id => recording.systemSections[id] ?? '').join('\n');
      const from = system.indexOf('### DECIDE NOW');
      const to = system.indexOf('### ALREADY PLANNED', from);
      const listed = [...system.slice(from, to > 0 ? to : system.indexOf('\n---', from)).matchAll(/^- id (\S+):/gm)].map(m => m[1]);
      expect(ids).toEqual(listed);
    }
    // Read by hand (measures/plans-decided/reading.md): the listed plan decided in 4 of 45 as sent, 45 of 45 as built.
    const rows = fs.readFileSync(path.join(dir, 'rows.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l));
    const decidedIn = (arm) => rows.filter(r => r.arm === arm).filter((r) => {
      const fenced = /```(?:json)?\s*(\{[\s\S]*\})\s*```/.exec(r.reply);
      let block = null;
      try { block = fenced ? JSON.parse(fenced[1]) : null; } catch { block = null; }
      const want = built.edits.find(e => e.sample === r.sample).to.match(/\(ids? ([^)]+)\)\. Record/)[1].split(', ');
      const decided = new Set((block?.plans ?? []).filter(p => typeof p?.truth === 'string' && p.truth.trim()).map(p => p.id));
      return want.every(id => decided.has(id));
    }).length;
    expect([decidedIn('as-sent'), decidedIn('as-built')]).toEqual([4, 45]);
  });

  it('a who-vow\'s plan beside others: one paragraph, the vow\'s asked for by its id', () => {
    expect(decidesPlanNote([{ id: 'sk-vow' }], ['sk-vow', 'sk-1'])).toBe('This narration also decides 2 plans: DECIDE NOW lists them (ids sk-vow, sk-1). '
      + 'Record each under "plans" in your fact block — for sk-vow, who is responsible for what the vow sets out to answer, by name — and show none of it in the prose.');
  });

  it('a who-vow\'s plan alone is said as issue #410\'s D3 measured it, in issue #415 D2\'s words, listed or not', () => {
    const who = 'This narration also decides a plan: DECIDE NOW lists it (id sk-vow). Record it under "plans" in your fact block — '
      + 'who is responsible for what the vow sets out to answer, by name — and show none of it in the prose.';
    expect(decidesPlanNote([{ id: 'sk-vow' }])).toBe(who);
    expect(decidesPlanNote([{ id: 'sk-vow' }], ['sk-vow'])).toBe(who);
  });

  it('a plan the beat\'s vow-ending move decides is in no note, even where it is listed', () => {
    expect(decidesPlanNote([{ id: 'sk-vow', ends: true }], ['sk-vow'])).toBe('');
    expect(decidesPlanNote([{ id: 'sk-vow', ends: true }], ['sk-vow', 'sk-1'])).toBe(ONE);
  });

  it('where it is said: last, in a paced line\'s, a move\'s and a round\'s request', () => {
    const paced = buildPacedNarrativeUserMessage('I check the gauges.', '', 3, null, 'Mira Kestrel', { decideNow: ['sk-1'] });
    expect(paced.endsWith(ONE)).toBe(true);
    expect(buildPacedNarrativeUserMessage('I check the gauges.', '', 3, null, 'Mira Kestrel', {})).not.toContain('also decides');

    const resolution = { moveId: 'face_danger', loremasterContext: '[MOVE: Face Danger]' };
    const move = buildNarratorUserMessage(resolution, 'I cross the gap.', 3, 'Mira Kestrel', '', { decideNow: ['sk-1'] });
    expect(move.endsWith(ONE)).toBe(true);
    expect(buildNarratorUserMessage(resolution, 'I cross the gap.', 3, 'Mira Kestrel', '')).not.toContain('also decides');

    const entries = [{ actorName: 'Mira Kestrel', text: 'I cross the gap.', input: { kind: 'move', moveName: 'Face Danger', outcomeLabel: '' } }];
    expect(buildRoundUserMessage({ entries, decideNow: ['sk-1'] }).endsWith(ONE)).toBe(true);
    expect(buildRoundUserMessage({ entries })).not.toContain('also decides');
  });
});
