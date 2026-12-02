/* global __dirname */
/**
 * STARFORGED COMPANION
 * tests/unit/runClass.test.js
 *
 * A run's best class is named for what it is (issue #410, change 4): "pass"
 * is `walked` — the charter was walked and the mechanical checks and the
 * ledger held. It reads no sentence of narration: rounds 7, 8, 12 and 13 were
 * "pass" with faults a player would meet.
 *
 * - **The runner gives the new name**, for a long run and for a charter
 *   without beats, and no other class changed.
 * - **Kept runs are not rewritten.** Their `run.json`, their `replay.json`'s
 *   `expected.classification` and the kept suites' `summary.json` say "pass",
 *   and every place a class is compared or shown reads it through one helper
 *   (lib/runClass.mjs `classOf`): the kept files here, read as the runner,
 *   the review's documents and the suite's summary read them.
 * - **A replay of a kept run is not DIVERGED for the name:** the class is not
 *   what a replay compares, and what it shows of the kept run is the new name.
 * - **What `walked` says is said once** in a scorecard, an annotated
 *   transcript and a suite's summary — and not where the class is another.
 * - **The old name lives in one file.**
 */

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { WALKED, WALKED_MEANS, classOf, expectedNow, isWalked } from '../../test/ci/playwright/lib/runClass.mjs';
import { classifyRun, replayReproduced } from '../../test/ci/playwright/lib/observer.mjs';
import { classifyLongRun } from '../../test/ci/playwright/lib/beats.mjs';
import { annotatedTranscript, scorecard } from '../../test/ci/playwright/lib/review.mjs';
import { scenarioResult, suiteSummary, summaryMarkdown } from '../../test/ci/playwright/lib/suite.mjs';

const PLAYWRIGHT = path.resolve(__dirname, '../../test/ci/playwright');
const EXPLORATIONS = path.join(PLAYWRIGHT, 'explorations');
const json = (...parts) => JSON.parse(fs.readFileSync(path.join(EXPLORATIONS, ...parts), 'utf8'));
/** The classes a run can be given now (lib/observer.mjs classifyRun, lib/beats.mjs classifyLongRun). */
const CLASSES = ['walked', 'product-failure', 'suspected-quality-issue', 'not-exercised', 'budget-exhausted', 'infrastructure-error'];
const SAYS = '`walked` says the charter was walked and the mechanical checks and the ledger held.';
const times = (text, phrase) => text.split(phrase).length - 1;

describe('the class of a run that went the whole way is `walked`', () => {
  it('a long run with every beat done, no check violated and the ledger held', () => {
    const beats = Array.from({ length: 8 }, (_, i) => ({ id: `b${i + 1}`, n: i + 1, title: 't', status: 'done' }));
    const verdict = classifyLongRun({ health: { failures: [], waitingOnGm: [] }, beats, mechanics: { violations: [] }, ledger: { totals: { refused: 0, lost: 0, inPart: 0 } } });
    expect(verdict.classification).toBe('walked');
    expect(WALKED).toBe('walked');
  });

  it('a charter without beats whose goal was achieved with nothing failed', () => {
    const achieved = { status: 'achieved', reason: 'the narrator\'s answer in the second session holds what was established in the first', failingLayer: null };
    expect(classifyRun({ outcome: achieved, health: { failures: [] } }).classification).toBe('walked');
  });

  it('what it says: the arithmetic held, and no sentence of narration was read', () => {
    expect(WALKED_MEANS).toBe('`walked` says the charter was walked and the mechanical checks and the ledger held. It reads no sentence of narration: the prose is `prose-score.mjs`\'s and the reader\'s.');
  });
});

describe('a class kept under its old name is read by its new one', () => {
  it('"pass" reads `walked`; every other class is its own name; nothing reads as nothing', () => {
    expect(classOf('pass')).toBe('walked');
    for (const c of CLASSES) expect(classOf(c)).toBe(c);
    expect(classOf(null)).toBeNull();
    expect(classOf(undefined)).toBeNull();
    expect(isWalked('pass')).toBe(true);
    expect(isWalked('walked')).toBe(true);
    expect(isWalked('suspected-quality-issue')).toBe(false);
    // A name that only looks like a key of an object is no class.
    expect(classOf('constructor')).toBe('constructor');
  });

  // Every class a kept file holds: each run's run.json and replay.json, each kept suite's summary.json.
  const kept = fs.readdirSync(EXPLORATIONS).filter(d => fs.statSync(path.join(EXPLORATIONS, d)).isDirectory()).flatMap((d) => {
    const here = (name) => fs.existsSync(path.join(EXPLORATIONS, d, name));
    const out = [];
    if (here('run.json')) out.push({ where: `${d}/run.json`, value: json(d, 'run.json').classification });
    if (here('replay.json')) out.push({ where: `${d}/replay.json expected`, value: json(d, 'replay.json').expected?.classification });
    if (here('summary.json')) {
      const summary = json(d, 'summary.json');
      for (const r of summary.results.filter(x => x.status === 'ran')) out.push({ where: `${d}/summary.json ${r.name}`, value: r.classification });
      for (const sub of summary.results.filter(x => x.status === 'ran').map(r => r.name)) {
        if (here(path.join(sub, 'run.json'))) out.push({ where: `${d}/${sub}/run.json`, value: json(d, sub, 'run.json').classification });
        if (here(path.join(sub, 'replay.json'))) out.push({ where: `${d}/${sub}/replay.json expected`, value: json(d, sub, 'replay.json').expected?.classification });
      }
    }
    return out;
  }).filter(x => x.value !== undefined);

  it('the kept runs say "pass" — they are not rewritten — and every class they hold reads as one the runner gives now', () => {
    expect(kept.length).toBeGreaterThan(100);
    const old = kept.filter(x => x.value === 'pass');
    expect(old.length).toBeGreaterThan(50);
    // The long hauls kept as "pass": the sixth round's first run, and rounds 7, 8, 12 and 13.
    expect(old.filter(x => /^long-haul-live-[^/]+\/run\.json$/.test(x.where)).map(x => x.where.slice(15, -9))).toEqual(['20261125-225635', '20261126-030646', '20261126-184225', '20261128-234159', '20261129-160011']);
    for (const x of kept) expect(CLASSES, x.where).toContain(classOf(x.value));
    // A run kept since the rename says "walked" itself: the first is the suite of 2026-12-01 15:27, and none is older.
    const named = kept.filter(x => x.value === 'walked');
    expect(kept.filter(x => classOf(x.value) === 'walked').length).toBe(old.length + named.length);
    for (const x of named) expect(x.where.split('/')[0].replace(/^[a-z-]+-live-/, '') >= '20261201-152754', x.where).toBe(true);
    expect(named.some(x => x.where.startsWith('suite-scenarios-live-20261201-152754/'))).toBe(true);
  });

  it('a kept suite\'s scenario, read from its own run.json: its result is `walked`, and the suite counts it so', () => {
    const suite = 'suite-scenarios-live-20261201-060729';
    const summary = json(suite, 'summary.json');
    expect(summary.totals.byClass, 'the kept summary, as it was written').toEqual({ pass: 10 });
    const results = summary.results.map(r => scenarioResult({ name: r.name, flow: r.flow, dir: r.dir, run: json(suite, r.name, 'run.json'), beats: r.beats.each }));
    expect(results.map(r => r.classification)).toEqual(Array(10).fill('walked'));
    const again = suiteSummary({ suite: { name: 'scenarios' }, mode: 'live', startedAt: summary.startedAt, finishedAt: summary.finishedAt, results });
    expect(again.totals.byClass).toEqual({ walked: 10 });
    expect(again.verdict).toMatch(/^10 of 10 scenario\(s\) ran; 10 walked; 44 of 44 beats done/);
    // …and the kept summary itself, rendered as it stands, shows the name now and says once what it means.
    const page = summaryMarkdown(summary);
    expect(page).toContain('| scenario-fight |');
    expect(page).not.toMatch(/\| pass \|/);
    expect(times(page, '| walked |')).toBe(10);
    expect(times(page, SAYS)).toBe(1);
  });
});

describe('a replay of a kept run is not DIVERGED for the class\'s name', () => {
  const kept = json('long-haul-live-20261126-030646', 'replay.json').expected;       // round 7, kept "pass"

  it('what the replay shows of the kept run is its class by the name it has now; the kept file stands', () => {
    expect(kept.classification).toBe('pass');
    const expected = expectedNow(kept);
    expect(expected.classification).toBe('walked');
    expect({ ...expected, classification: 'pass' }).toEqual(kept);
    expect(kept.classification, 'not changed in place').toBe('pass');
    expect(expectedNow(null)).toBeNull();
    // A memory charter's expected, kept before a class was put in it, gains none.
    expect(expectedNow({ status: 'achieved', failingLayer: null, healthFailed: false })).toEqual({ status: 'achieved', failingLayer: null, healthFailed: false });
  });

  it('the same beats, checks and health reproduce it, whatever either run\'s class is called', () => {
    const found = { beats: { ...kept.beats }, violations: [...kept.violations], healthFailed: kept.healthFailed };
    expect(replayReproduced({ expected: expectedNow(kept), found, long: true })).toBe(true);
    expect(replayReproduced({ expected: kept, found: { ...found, classification: 'walked' }, long: true }), 'the kept file read raw').toBe(true);
    expect(replayReproduced({ expected: kept, found: { ...found, classification: 'suspected-quality-issue' }, long: true }), 'the class is not what is compared').toBe(true);
  });

  it('control: a beat that came out otherwise, a check violated, or a step the replay could not take diverges', () => {
    const found = { beats: { ...kept.beats }, violations: [...kept.violations], healthFailed: kept.healthFailed };
    expect(replayReproduced({ expected: kept, found: { ...found, beats: { ...kept.beats, b26: 'not-exercised' } }, long: true })).toBe(false);
    expect(replayReproduced({ expected: kept, found: { ...found, violations: ['burn'] }, long: true })).toBe(false);
    expect(replayReproduced({ expected: kept, found: { ...found, healthFailed: true }, long: true })).toBe(false);
    expect(replayReproduced({ expected: kept, found, long: true, diverged: { step: 'a4', problem: 'no such button' } })).toBe(false);
    expect(replayReproduced({ expected: null, found, long: true }), 'not a replay').toBeNull();
    // A charter without beats: the goal's status, its failing layer and the health checks.
    const memory = json('memory-live-20261123', 'replay.json').expected;
    expect(replayReproduced({ expected: memory, found: { status: memory.status, failingLayer: memory.failingLayer, healthFailed: memory.healthFailed } })).toBe(true);
    expect(replayReproduced({ expected: memory, found: { status: 'not-achieved', failingLayer: 'storage', healthFailed: false } })).toBe(false);
  });
});

describe('what `walked` says is said once where the class is shown', () => {
  const charter = { name: 'long-haul' };
  const run = (classification, extra = {}) => ({ id: 'r1', mode: 'replay', startedAt: '2026-12-01T00:00:00Z', classification, because: '27 of 27 beats done', ...extra });

  it.each(['walked', 'pass'])('a scorecard and an annotated transcript of a run classed %s: `walked`, and the sentence once', (classification) => {
    for (const text of [scorecard({ charter, run: run(classification) }), annotatedTranscript({ charter, run: run(classification) })]) {
      expect(text).toContain('class **walked** — 27 of 27 beats done');
      expect(text).not.toContain('**pass**');
      expect(times(text, SAYS)).toBe(1);
      expect(text).toContain('It reads no sentence of narration: the prose is `prose-score.mjs`\'s and the reader\'s.');
    }
  });

  it('a run of another class is not told what `walked` means', () => {
    const text = scorecard({ charter, run: run('suspected-quality-issue') });
    expect(text).toContain('class **suspected-quality-issue**');
    expect(text).not.toContain(SAYS);
  });

  it('a re-scored run\'s own verdict is shown by its name now', () => {
    const text = scorecard({ charter, run: run('suspected-quality-issue', { rescored: { at: '2026-12-01T10:00:00Z', was: { classification: 'pass', because: 'all done' } } }) });
    expect(text).toContain('The run\'s own verdict was **walked** — all done');
  });
});

describe('the old name is known in one place', () => {
  it('no file of the runner but lib/runClass.mjs gives or compares the class "pass"', () => {
    const files = [...fs.readdirSync(PLAYWRIGHT).filter(f => f.endsWith('.mjs')).map(f => f), ...fs.readdirSync(path.join(PLAYWRIGHT, 'lib')).filter(f => f.endsWith('.mjs')).map(f => `lib/${f}`)];
    expect(files.length).toBeGreaterThan(40);
    const naming = files.filter((f) => {
      const src = fs.readFileSync(path.join(PLAYWRIGHT, f), 'utf8');
      return /classification[^\n]{0,40}["'`]pass["'`]|["'`]pass["'`][^\n]{0,40}classification/.test(src);
    });
    expect(naming).toEqual([]);
    expect(fs.readFileSync(path.join(PLAYWRIGHT, 'lib/runClass.mjs'), 'utf8')).toContain('const WAS = Object.freeze({ pass: WALKED });');
    // Each place a class is given, shown or read from a kept file goes through it.
    for (const f of ['explore.mjs', 'rescore.mjs', 'suite.mjs', 'lib/observer.mjs', 'lib/beats.mjs', 'lib/review.mjs', 'lib/suite.mjs']) {
      expect(fs.readFileSync(path.join(PLAYWRIGHT, f), 'utf8'), f).toMatch(/from "\.\/(?:lib\/)?runClass\.mjs"/);
    }
  });
});
