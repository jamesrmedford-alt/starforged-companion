/**
 * STARFORGED COMPANION
 * tests/unit/situationsList.test.js
 *
 * Issue #405: the situations list (test/ci/playwright/situations/list.json)
 * is one file every depth reads, so the depths cannot drift apart. Guarded
 * here: the list is well formed (lib/situations.mjs listProblems), it is the
 * first list the scope set (D1: S1–S16), every situation built at depth 1
 * names a test that plays it and asserts its contract, no situation test
 * goes unlisted, and every kept beat a situation names is in its kept run.
 * The checks' reader is tested on its own terms: a view the vehicle did not
 * produce fails, a section is read to its blank line, a value in a pattern
 * is found as written.
 */

import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { loadSituations, listProblems, checksAt, evaluate, sectionOf, needleOf, VIEWS, ROOT, AFTER_ALL } from '../../test/ci/playwright/lib/situations.mjs';
import { keptRun } from '../helpers/situationTable.js';

const LIST = loadSituations();
const at = (file) => path.join(ROOT, file);

describe('the situations list (issue #405)', () => {
  it('is well formed: ids, beats, views, values, and a test, a scenario or the slice that owes each depth', () => {
    expect(listProblems(LIST, { exists: (file) => existsSync(at(file)) })).toEqual([]);
  });

  it('begins with the first list the scope set, S1 to S16 (D1), and goes on in order: an added situation takes the next number', () => {
    expect(LIST.situations.length).toBeGreaterThanOrEqual(16);
    expect(LIST.situations.map(s => s.id)).toEqual(Array.from({ length: LIST.situations.length }, (_, i) => `S${i + 1}`));
  });

  it('a premise that guards checks names checks of its contract', () => {
    const s = LIST.situations.find(x => x.id === 'S14');
    const premise = (guards) => [{ ...s.premise[0], guards }];
    expect(listProblems({ situations: [{ ...s, premise: premise(['S14.request.binds']) }] }, { exists: () => true })).toEqual([]);
    expect(listProblems({ situations: [{ ...s, premise: premise(['S14.request.nothing']) }] }, { exists: () => true }))
      .toContain('S14 S14.premise.truth: it guards "S14.request.nothing", no check of the contract');
    expect(listProblems({ situations: [{ ...s, premise: premise([]) }] }, { exists: () => true }))
      .toContain('S14 S14.premise.truth: "guards" names the checks it is the start of');
  });

  it('a depth past the first may be none, with its why, as it may be owed — neither is assigned', () => {
    const s = LIST.situations.find(x => x.id === 'S1');
    const none = { ...s, id: 'S1', ask: [], depths: { 1: s.depths[1], 2: 'none: nothing to ask', 3: 'none: no scenario can stage it' } };
    expect(listProblems({ situations: [none] }, { exists: () => true })).toEqual([]);
    expect(listProblems({ situations: [{ ...none, depths: { ...none.depths, 2: 'test/ci/playwright/situations.mjs' } }] }, { exists: () => true }))
      .toContain('S1: depth 2 is assigned and asks no beat');
  });

  it('every situation built at depth 1 is played by its test, which asserts its contract at depth 1', () => {
    const built = LIST.situations.filter(s => !/^owed\b/.test(s.depths['1']));
    // Slice 1 built the six round 11 broke; slice 5 the rest.
    for (const id of ['S3', 'S5', 'S6', 'S10', 'S11', 'S15']) expect(built.map(s => s.id), 'slice 1: the situations round 11 broke').toContain(id);
    for (const s of built) {
      const source = readFileSync(at(s.depths['1']), 'utf8');
      expect(source, s.id).toContain(`situation('${s.id}')`);
      expect(source, s.id).toMatch(/expectContract\(S, [\w.()]+, \{ depth: 1 \}\)/);
      expect(checksAt(s, 1).length, `${s.id} has checks at depth 1`).toBeGreaterThan(0);
      // Depth 2 asks the requests depth 1 exported: the test holds them to the ones it builds now.
      if (!/^(owed|none)\b/.test(s.depths['2'])) expect(source, `${s.id} is asked at depth 2: its test checks its kept requests`).toContain('expectKeptRequests(S, sit)');
    }
  });

  it('no situation test goes unlisted', () => {
    const named = new Set(LIST.situations.map(s => s.depths['1']).filter(d => !/^owed\b/.test(d)));
    // situation<Name>.test.js plays a situation; situations<Name>.test.js (this guard, the depth-2 replay) plays none.
    const files = readdirSync(at('tests/unit')).filter(f => /^situation(?!s)\w*\.test\.js$/.test(f)).map(f => `tests/unit/${f}`);
    expect(files.filter(f => !named.has(f))).toEqual([]);
  });

  it('every kept beat a situation names is in its kept run', () => {
    for (const s of LIST.situations) {
      for (const b of s.beats.filter(x => x.kept)) {
        const run = keptRun(b.kept.run);
        const found = run.exchanges.some(e => e.step === b.kept.step && (!b.kept.kind || e.kind === b.kept.kind));
        expect(found, `${s.id} ${b.id}: ${b.kept.run} ${b.kept.step} ${b.kept.kind ?? ''}`).toBe(true);
      }
    }
  });
});

describe('the checks\' reader (lib/situations.mjs)', () => {
  const S = { id: 'S0', values: { won: 'You prevail: the fight is won.', who: 'Foreman' } };
  const views = {
    request: { next: 'x\nWHAT BINDS — what the player said:\n  The Wake — You prevail: the fight is won. (the dice)\n\nWHAT THE NARRATION HAS DESCRIBED — colour\n  Foreman — a ledger' },
    record: { [AFTER_ALL]: 'truth [dice] The Wake — You prevail: the fight is won.', tda: 'truth [narrator] Wake — crippled' },
    recap: null,
  };
  const check = (c) => evaluate({ id: 'S0.x', why: 'w', ...c }, views, S.values);

  it('a section is its heading\'s line to the next blank line; the reply format\'s mention of it is not', () => {
    expect(sectionOf(views.request.next, 'WHAT BINDS')).toBe('WHAT BINDS — what the player said:\n  The Wake — You prevail: the fight is won. (the dice)');
    expect(sectionOf('## ACTIVE SCENE — WHAT BINDS, AND\nWHAT BINDS. What the narration…', 'WHAT BINDS')).toBe('');
    expect(check({ view: 'request', beat: 'next', in: 'WHAT BINDS', holds: '{{won}} (the dice)' }).ok).toBe(true);
    expect(check({ view: 'request', beat: 'next', in: 'WHAT BINDS', lacks: '{{who}}' }).ok).toBe(true);
    expect(check({ view: 'request', beat: 'next', lacks: '{{who}}' }).ok).toBe(false);
  });

  it('a value in a pattern is found as written', () => {
    expect(needleOf('/^truth \\[dice\\] .*{{won}}$/m', S.values).test('truth [dice] The Wake — You prevail: the fight is won.')).toBe(true);
    expect(needleOf('/^truth \\[dice\\] .*{{won}}$/m', S.values).test('truth [dice] The Wake — You prevail: the fight is wonX')).toBe(false);
  });

  it('the record is read after a beat, or once every beat is played', () => {
    expect(check({ view: 'record', holds: 'the fight is won' }).ok).toBe(true);
    expect(check({ view: 'record', beat: 'tda', holds: 'the fight is won' }).ok).toBe(false);
  });

  it('a view the vehicle did not produce fails the check — never passes it', () => {
    expect(check({ view: 'recap', lacks: 'anything' })).toMatchObject({ ok: false, detail: 'no recap' });
    expect(check({ view: 'request', beat: 'gone', lacks: 'anything' })).toMatchObject({ ok: false, detail: 'no request for beat "gone"' });
  });

  it('each depth sees only the views it can: depth 1 no prose, depth 2 no record and no request — it asks the request and reads the reply', () => {
    expect(VIEWS.prose.depths).not.toContain(1);
    expect(VIEWS.record.depths).not.toContain(2);
    expect(VIEWS.request.depths).not.toContain(2);
    const S10 = LIST.situations.find(s => s.id === 'S10');
    expect(checksAt(S10, 1).map(c => c.id)).not.toContain('S10.record.frame');
    expect(checksAt(S10, 3).map(c => c.id)).toContain('S10.record.frame');
  });
});
