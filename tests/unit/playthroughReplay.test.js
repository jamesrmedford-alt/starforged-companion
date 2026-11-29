/**
 * STARFORGED COMPANION
 * tests/unit/playthroughReplay.test.js
 *
 * Strict replay for the scripted playthroughs (issue #302 slice A), checked
 * without Foundry: the Claude harness (test/ci/playwright/lib/claude.mjs) is
 * driven the way the browsers drive it — a request body and the JS stack at
 * the call — and the first-session scenario's declarations are checked
 * against its recording on every PR.
 *
 * The acceptance cases of the issue, at the harness:
 *   1. a required recording removed → the step fails, naming the step and call;
 *   2. a required section removed from the prompt → a contract failure, though
 *      a recorded reply still answered the call;
 *   3. the same calls with other generated ids → the same replies;
 *   4. a recording from a failed run → refused, and a record run's capture
 *      names its steps and provenance.
 */

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  AFTER_STEP, SETUP_STEP, callerKind, createClaudeHarness, findSection, normalizeHeading, promptFingerprint,
  recordingProblem, requestContract, scenarioRevision, validateScenario,
} from '../../test/ci/playwright/lib/claude.mjs';

const PLAYWRIGHT = path.resolve(__dirname, '../../test/ci/playwright');
const SCENARIO   = JSON.parse(fs.readFileSync(path.join(PLAYWRIGHT, 'playthroughs/first-session.json'), 'utf8'));
const RECORDING  = JSON.parse(fs.readFileSync(path.join(PLAYWRIGHT, 'recordings/first-session.json'), 'utf8'));

const MODULE = 'http://foundry:30000/modules/starforged-companion/src';

/** The stack a module call of `kind` ("caller>function") has at the fetch. */
function stackFor(kind) {
  const [caller, fn] = kind.split('>');
  return [
    'Error',
    '    at window.fetch (http://foundry:30000/game:1:1)',
    `    at apiPost (${MODULE}/api-proxy.js:60:21)`,
    `    at ${caller} (${MODULE}/narration/narrator.js:200:9)`,
    `    at ${fn} (${MODULE}/narration/narrator.js:640:23)`,
  ].join('\n');
}

/** A harness attached to a fake page; returns it with a `send(kind, { system, user })`. */
function harnessFor(options) {
  const harness = createClaudeHarness({ log: () => {}, ...options });
  let bridge = null;
  harness.attach({ exposeFunction: async (_name, fn) => { bridge = fn; }, addInitScript: async () => {} }, 'gm');
  harness.send = async (kind, { system = '', user = '' } = {}) => {
    const body = JSON.stringify({ model: 'claude-test', system, messages: [{ role: 'user', content: user }] });
    const res = await bridge({ url: 'https://api.anthropic.com/v1/messages', headers: {}, body, stack: stackFor(kind) });
    return { status: res.status, text: (JSON.parse(res.body).content ?? []).map(c => c.text).join('') };
  };
  return harness;
}

/** A prompt that meets a declared call's contract. */
function promptFor(call) {
  const parts = [];
  for (const heading of call.carries ?? []) parts.push(`## ${heading}\n\nSomething.`);
  for (const [heading, texts] of Object.entries(call.section ?? {})) parts.push(`## ${heading}\n\n${[].concat(texts).join('\n')}`);
  for (const text of call.contains ?? []) parts.push(text);
  return parts.join('\n\n');
}

/** Every exchange of `step`, by kind, in recording order. */
const recordedFor = (recording, step) => recording.exchanges.filter(x => x.step === step);

/**
 * Play the scenario's calls through the harness, as the steps would make them:
 * each required call, then each optional call the recording has a reply for.
 * `tweak(stepId, call)` may return a replacement request or null (skip it).
 */
async function play(harness, scenario, recording, tweak = () => undefined) {
  const reports = {};
  for (const step of scenario.steps) {
    harness.setStep(step.id);
    const recorded = recordedFor(recording, step.id);
    const required = step.calls ?? [];
    const optional = recorded.filter(x => (step.optionalCalls ?? []).includes(x.kind)
      && recorded.filter(y => y.kind === x.kind).length > required.filter(c => c.kind === x.kind).length);
    for (const call of [...required, ...optional.map(x => ({ kind: x.kind }))]) {
      const user = recorded.find(x => x.kind === call.kind)?.user ?? '';
      const request = { system: promptFor(call), user };
      const changed = tweak(step.id, call, request);
      if (changed === null) continue;
      await harness.send(call.kind, changed ?? request);
    }
    reports[step.id] = harness.checkStep(step.id, step, scenario.optionalCalls ?? []);
  }
  return reports;
}

const failuresOf = (reports) => Object.values(reports).flatMap(r => r.failures);

// Every strict scenario: first-session, and batch-round (Batch Mode, issue #340).
const load = (dir, name) => JSON.parse(fs.readFileSync(path.join(PLAYWRIGHT, dir, `${name}.json`), 'utf8'));
const SCENARIOS = ['first-session', 'batch-round'].map(name => [name, load('playthroughs', name), load('recordings', name)]);

// Every module source file's text, for the headings the scenarios check.
const SRC_TEXT = (function readSrc(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).map(e => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return readSrc(p);
    return e.name.endsWith('.js') ? fs.readFileSync(p, 'utf8') : '';
  }).join('\n');
})(path.resolve(__dirname, '../../src'));

describe.each(SCENARIOS)('the %s scenario and its recording agree', (_name, scenario, recording) => {
  it('is strict, and every step has a unique id', () => {
    expect(scenario.strict).toBe(true);
    expect(validateScenario(scenario)).toEqual([]);
  });

  it('every recorded exchange names a step of the scenario', () => {
    const ids = new Set(scenario.steps.map(s => s.id));
    expect(recording.exchanges.filter(x => !ids.has(x.step)).map(x => `${x.step} ${x.kind}`)).toEqual([]);
    expect(recordingProblem(recording, { strict: true })).toBeNull();
  });

  it('every heading its prompt checks name is one the module still writes', () => {
    // The replay harness checks a call's prompt by its sections, so a heading
    // the module renamed fails only on the stack — overhaul 3's record left
    // "SESSION NARRATION" and "CAMPAIGN CHRONICLE" declared after both were
    // gone. A heading counts when src writes it as a "## " heading.
    const headings = new Set();
    for (const step of scenario.steps) {
      for (const call of step.calls ?? []) {
        if (!call || typeof call !== 'object') continue;
        for (const h of call.carries ?? []) headings.add(h);
        for (const h of Object.keys(call.section ?? {})) headings.add(h);
        for (const h of Object.keys(call.sectionLacks ?? {})) headings.add(h);
      }
    }
    const missing = [...headings].filter(h => !SRC_TEXT.includes(`## ${h}`));
    expect(missing).toEqual([]);
  });

  it('every section text a step declares is in its recorded request, where the recording keeps that section', () => {
    // The replay holds a call to a prompt made from its own contract
    // (promptFor), so a declaration its recording does not meet passed every
    // PR and failed only in the Docker run. A recording keeps a request's user
    // turn whole and its system prompt by headings alone: a section of the
    // user turn — the summary's THE SESSION, the recap's THE RECORD — is
    // checked here (known-issues SUMMARY-RECAP-RUNNER-CHECKS). The n-th
    // declared call of a kind is the step's n-th recorded call of it.
    const unmet = [];
    for (const step of scenario.steps) {
      const seen = new Map();
      for (const call of step.calls ?? []) {
        const n = seen.get(call.kind) ?? 0;
        seen.set(call.kind, n + 1);
        const user = recordedFor(recording, step.id).filter(x => x.kind === call.kind)[n]?.user ?? '';
        for (const [heading, texts] of Object.entries(call.section ?? {})) {
          const s = findSection(user, heading);
          if (s === null) continue;
          for (const t of [].concat(texts)) if (!s.includes(t)) unmet.push(`${step.id} ${call.kind}: ${heading} should say "${t}"`);
        }
      }
    }
    expect(unmet).toEqual([]);
  });

  it('every required call has a recorded reply in its step, and every recording is declared', async () => {
    const harness = harnessFor({ mode: 'replay', recording, strict: true });
    const reports = await play(harness, scenario, recording);
    expect(failuresOf(reports)).toEqual([]);
    expect(harness.summary().unusedRecordings).toEqual([]);
    expect(harness.requests.every(r => r.source.startsWith('recording #'))).toBe(true);
  });
});

describe('the batch-round scenario pins what a round tells the narrator (issue #340)', () => {
  const [, scenario, recording] = SCENARIOS.find(([name]) => name === 'batch-round');
  const step = (id) => scenario.steps.find(s => s.id === id);

  it('each round narrates once, with the passes it schedules; each reading is the line reader\'s one call, for a move too (issue #384)', () => {
    const kinds = (id) => (step(id).calls ?? []).map(c => c.kind);
    expect(kinds('mira-acts')).toEqual(['callReaderAPI>readLine']);
    expect(kinds('ren-acts')).toEqual(['callReaderAPI>readLine']);
    for (const id of ['round-1', 'round-2']) {
      expect(kinds(id).filter(k => k === 'callNarratorAPI>narrateRound')).toHaveLength(1);
    }
    for (const id of ['begin', 'batch-on', 'mira-ready', 'ren-ready-2', 'batch-off']) expect(kinds(id)).toEqual([]);
  });

  it('a round sent now without the player names their character nowhere in it', () => {
    const narrate = step('round-2').calls.find(c => c.kind === 'callNarratorAPI>narrateRound');
    const prompt = { system: '## CHARACTER\n\nName: Ren Adeyemi', user: '## THIS ROUND — 1 character acted at once, in this order\n\n### 1. Ren Adeyemi — no roll\nRen Adeyemi: "I lean in the hatchway."' };
    expect(requestContract(prompt, narrate)).toEqual([]);
    const leaked = { ...prompt, user: `${prompt.user}\n### 2. Mira Kestrel — no roll` };
    expect(requestContract(leaked, narrate)).toEqual(expect.arrayContaining([expect.stringMatching(/THIS ROUND should not say "Mira Kestrel"/)]));
    expect(recording.exchanges.filter(x => x.step === 'round-2' && x.kind === 'callNarratorAPI>narrateRound')).toHaveLength(1);
  });
});

describe('strict replay fails what a permissive replay only reported', () => {
  it('a required recording removed: the step fails, naming the step and the call (acceptance 1)', async () => {
    const recording = structuredClone(RECORDING);
    recording.exchanges = recording.exchanges.filter(x => !(x.step === 'gather' && x.kind === 'callHaiku>defaultCallDetectionAPI'));
    const harness = harnessFor({ mode: 'replay', recording, strict: true });
    const reports = await play(harness, SCENARIO, recording);
    expect(reports.gather.failures).toEqual([
      expect.stringMatching(/^UNRECORDED callHaiku>defaultCallDetectionAPI \(call #\d+\) — required by step "gather", answered by the neutral stub$/),
    ]);
    // The reply meant for the next step's detection call was not taken.
    expect(reports['ask-vance'].failures).toEqual([]);
  });

  it('a required section dropped from the prompt fails its contract, though a recorded reply answered (acceptance 2)', async () => {
    const harness = harnessFor({ mode: 'replay', recording: RECORDING, strict: true });
    const reports = await play(harness, SCENARIO, RECORDING, (step, call, request) =>
      (step === 'gather' && call.kind === 'callNarratorAPI>narrateResolution'
        // From both halves: a recording made from a real run keeps the user
        // message as it was sent, and that is where the section is.
        ? { system: request.system.replace('## MOVE OUTCOME', '## SOMETHING ELSE'),
            user: request.user.replaceAll('## MOVE OUTCOME', '## SOMETHING ELSE') }
        : undefined));
    const narration = harness.requests.find(r => r.step === 'gather' && r.kind === 'callNarratorAPI>narrateResolution');
    expect(narration.source).toMatch(/^recording #/);
    expect(reports.gather.failures).toEqual([
      expect.stringMatching(/^CONTRACT callNarratorAPI>narrateResolution \(call #\d+\) in step "gather": lacks MOVE OUTCOME$/),
    ]);
  });

  it('a fact that must reach the next session is missing from its prompt: CONTRACT', async () => {
    const harness = harnessFor({ mode: 'replay', recording: RECORDING, strict: true });
    const reports = await play(harness, SCENARIO, RECORDING, (step, call, request) =>
      (step === 'reopen' && call.kind === 'callNarratorAPI>narrateSessionVignette'
        ? { ...request, system: '## WORLD SNAPSHOT\n\n### EARLIER SESSIONS\n\n- Session 1: A quiet session.' }
        : undefined));
    expect(reports.reopen.failures).toEqual([
      expect.stringMatching(/CONTRACT callNarratorAPI>narrateSessionVignette .* WORLD SNAPSHOT should say "Vance Oduya"$/),
    ]);
  });

  it('a call nothing declared fails as UNEXPECTED; a required call never made fails as MISSING', async () => {
    const harness = harnessFor({ mode: 'replay', recording: RECORDING, strict: true });
    const reports = await play(harness, SCENARIO, RECORDING, (step, call) =>
      (step === 'course-bleakhold' && call.kind === 'callChronicleAPI>writeChronicleEntry' ? null : undefined));
    expect(reports['course-bleakhold'].failures).toEqual(['MISSING callChronicleAPI>writeChronicleEntry — step "course-bleakhold" never made this call']);

    harness.setStep('confirm-vance');
    await harness.send('callHaiku>defaultCallDetectionAPI', { user: 'Vance Oduya' });
    expect(harness.checkStep('confirm-vance', SCENARIO.steps[2], []).failures).toEqual([
      expect.stringMatching(/^UNEXPECTED callHaiku>defaultCallDetectionAPI \(call #\d+\) in step "confirm-vance" — not declared; answered by stub$/),
    ]);
  });

  it('a declared optional call is reported, not failed — whether or not a reply was recorded', async () => {
    const recording = structuredClone(RECORDING);
    recording.exchanges = recording.exchanges.filter(x => !(x.step === 'open' && x.kind === 'callHaiku>defaultCallTierAPI'));
    const harness = harnessFor({ mode: 'replay', recording, strict: true });
    harness.setStep('open');
    await harness.send('callNarratorAPI>narrateSessionVignette', { system: 'SHIP POSITION: Kobayashi IV near Hollow Spire (Cinder Expanse)' });
    await harness.send('callHaiku>defaultCallTierAPI', { user: 'galley' });
    const report = harness.checkStep('open', SCENARIO.steps[0], []);
    expect(report.failures).toEqual([]);
    expect(report.variations).toEqual([expect.stringMatching(/^OPTIONAL callHaiku>defaultCallTierAPI \(call #2\) in step "open" — stub$/)]);
  });

  it('a slow page: a strict step waits until its required calls have started (CI run 245)', async () => {
    const harness = harnessFor({ mode: 'replay', recording: RECORDING, strict: true });
    const gather = SCENARIO.steps[1];
    harness.setStep('gather');
    // The step's calls start late — the passes' timers fire after the action returned.
    gather.calls.forEach((call, k) => setTimeout(() => { harness.send(call.kind, { system: promptFor(call) }); }, 60 * (k + 1)));
    await expect(harness.waitForCalls('gather', gather, [], { timeoutMs: 2_000 })).resolves.toBe(true);
    await harness.idle({ quietMs: 50 });
    expect(harness.checkStep('gather', gather, []).failures).toEqual([]);

    // A required call that never starts: the wait gives up, and the check names it.
    harness.setStep('drag-home');
    await expect(harness.waitForCalls('drag-home', SCENARIO.steps[6], [], { timeoutMs: 300 })).resolves.toBe(false);
    // One failure per required call: the drag's stakes reading (issue #362
    // D11 reads a forced one-stat move's stakes), its narration and its
    // Chronicle entry.
    expect(harness.checkStep('drag-home', SCENARIO.steps[6], []).failures).toHaveLength(3);
  });

  it('and for the optional calls its recording made in that step, so they do not start in the next one', async () => {
    // The recording made one in the opening — given here, not left to a
    // re-record: whether the live run's opening called the tier helper is
    // the run's, and the 2026-11-26 re-record's did not.
    const recording = structuredClone(RECORDING);
    const tier = recording.exchanges.find(x => x.kind === 'callHaiku>defaultCallTierAPI');
    recording.exchanges = recording.exchanges.filter(x => !(x.step === 'open' && x.kind === 'callHaiku>defaultCallTierAPI'));
    recording.exchanges.splice(recording.exchanges.findIndex(x => x.step === 'open') + 1, 0, { ...structuredClone(tier), step: 'open' });
    const harness = harnessFor({ mode: 'replay', recording, strict: true });
    const open = SCENARIO.steps[0];
    harness.setStep('open');
    await harness.send(open.calls[0].kind, { system: promptFor(open.calls[0]) });
    let tierStarted = false;
    setTimeout(() => { tierStarted = true; harness.send('callHaiku>defaultCallTierAPI', { user: 'galley' }); }, 300);
    await expect(harness.waitForCalls('open', open, [], { timeoutMs: 2_000 })).resolves.toBe(true);
    expect(tierStarted).toBe(true);
    expect(harness.checkStep('open', open, []).variations).toEqual([
      expect.stringMatching(/^OPTIONAL callHaiku>defaultCallTierAPI \(call #2\) in step "open" — recording #2$/),
    ]);
  });

  it('an optional kind the recording did not make in that step is not waited for', async () => {
    const recording = structuredClone(RECORDING);
    recording.exchanges = recording.exchanges.filter(x => !(x.step === 'open' && x.kind === 'callHaiku>defaultCallTierAPI'));
    const harness = harnessFor({ mode: 'replay', recording, strict: true });
    const open = SCENARIO.steps[0];
    harness.setStep('open');
    await harness.send(open.calls[0].kind, { system: promptFor(open.calls[0]) });
    const t0 = Date.now();
    await expect(harness.waitForCalls('open', open, [], { timeoutMs: 5_000 })).resolves.toBe(true);
    expect(Date.now() - t0).toBeLessThan(1_000);
  });

  it('calls before the first step or after the last are UNEXPECTED unless the scenario allows them', async () => {
    const harness = harnessFor({ mode: 'replay', recording: RECORDING, strict: true });
    await harness.send('callHaiku>defaultCallTierAPI', { user: 'setup' });
    harness.setStep(AFTER_STEP);
    await harness.send('callHaiku>defaultCallTierAPI', { user: 'after' });
    expect(harness.checkStep(SETUP_STEP, {}, []).failures).toHaveLength(1);
    expect(harness.checkStep(AFTER_STEP, {}, ['callHaiku>defaultCallTierAPI']).failures).toEqual([]);
  });
});

describe('a call\'s kind looks through the obligations check (overhaul 4)', () => {
  const at = (name, file) => `    at ${name ? `${name} (` : ''}http://localhost:30000/modules/starforged-companion/src/${file}:10:5${name ? ')' : ''}`;
  const stack = (...frames) => ['Error', ...frames].join('\n');

  it('the narration made through narrateKeepingObligations keeps its caller\'s kind', () => {
    // The first-session replay's own stack: the arrow handed to the check is
    // named after it by V8, then the check, then the move's narration.
    expect(callerKind(stack(
      at('apiPost', 'api-proxy.js'),
      at('callNarratorAPI', 'narration/narrator.js'),
      at('narrateKeepingObligations.apiKey.apiKey', 'narration/narrator.js'),
      at('narrateKeepingObligations', 'moves/contracts/checks.js'),
      at('narrateResolution', 'narration/narrator.js'),
    ))).toBe('callNarratorAPI>narrateResolution');
  });

  it('the judge\'s call is named for the narration it judges', () => {
    expect(callerKind(stack(
      at('apiPost', 'api-proxy.js'),
      at('judgeNarration', 'moves/contracts/checks.js'),
      at('narrateKeepingObligations', 'moves/contracts/checks.js'),
      at('narratePacedInput', 'narration/narrator.js'),
    ))).toBe('judgeNarration>narratePacedInput');
  });

  it('the recap and the summary, asked through their local `ask`, keep their own kinds (issue #382)', () => {
    expect(callerKind(stack(
      at('apiPost', 'api-proxy.js'),
      at('callNarratorAPI', 'narration/narrator.js'),
      at('ask', 'narration/narrator.js'),
      at('getCampaignRecap', 'narration/narrator.js'),
    ))).toBe('callNarratorAPI>getCampaignRecap');
    expect(callerKind(stack(
      at('apiPost', 'api-proxy.js'),
      at('callNarratorAPI', 'narration/narrator.js'),
      at('ask', 'narration/narrator.js'),
      at('getRollingSessionSummary', 'narration/narrator.js'),
    ))).toBe('callNarratorAPI>getRollingSessionSummary');
  });

  it('an anonymous frame and a frame named otherwise are unchanged', () => {
    expect(callerKind(stack(
      at('apiPost', 'api-proxy.js'),
      at('', 'narration/narrator.js'),
      at('callHaiku', 'entities/entityExtractor.js'),
      at('defaultCallDetectionAPI', 'entities/entityExtractor.js'),
    ))).toBe('callHaiku>defaultCallDetectionAPI');
  });
});

describe('matching by step and kind', () => {
  const recording = {
    exchanges: [
      { step: 'a', kind: 'callHaiku>defaultCallTierAPI', user: 'alpha words only', response: { content: [{ type: 'text', text: 'reply A' }] } },
      { step: 'b', kind: 'callHaiku>defaultCallTierAPI', user: 'bravo words only', response: { content: [{ type: 'text', text: 'reply B' }] } },
      { kind: 'callHaiku>defaultCallTierAPI', user: 'untagged legacy words here', response: { content: [{ type: 'text', text: 'reply U' }] } },
    ],
  };

  it('a call takes its own step\'s recording, however its words drifted', async () => {
    const harness = harnessFor({ mode: 'replay', recording, strict: true });
    harness.setStep('b');
    expect((await harness.send('callHaiku>defaultCallTierAPI', { user: 'completely different prompt text' })).text).toBe('reply B');
  });

  it('never a later step\'s recording; an untagged one only on half its words', async () => {
    const harness = harnessFor({ mode: 'replay', recording, strict: true });
    harness.setStep('a');
    expect((await harness.send('callHaiku>defaultCallTierAPI', { user: 'alpha' })).text).toBe('reply A');
    expect((await harness.send('callHaiku>defaultCallTierAPI', { user: 'nothing in common' })).text).not.toMatch(/^reply/);
    expect((await harness.send('callHaiku>defaultCallTierAPI', { user: 'the untagged legacy words' })).text).toBe('reply U');
    expect(harness.requests.map(r => r.source)).toEqual(['recording #1', 'stub', 'recording #3']);
  });

  it('permissive replay still lets a late background call take an earlier step\'s recording, on the word floor', async () => {
    const harness = harnessFor({ mode: 'replay', recording, strict: false });
    harness.setStep('c');
    expect((await harness.send('callHaiku>defaultCallTierAPI', { user: 'bravo words only' })).text).toBe('reply B');
  });

  it('two recordings of a step that match equally are reported as AMBIGUOUS; the earlier answers', async () => {
    const twin = { exchanges: [
      { step: 'a', kind: 'callHaiku>defaultCallTierAPI', user: 'same', response: { content: [{ type: 'text', text: 'first' }] } },
      { step: 'a', kind: 'callHaiku>defaultCallTierAPI', user: 'same', response: { content: [{ type: 'text', text: 'second' }] } },
    ] };
    const harness = harnessFor({ mode: 'replay', recording: twin, strict: true });
    harness.setStep('a');
    expect((await harness.send('callHaiku>defaultCallTierAPI', { user: 'same' })).text).toBe('first');
    expect(harness.checkStep('a', { optionalCalls: ['callHaiku>defaultCallTierAPI'] }).variations)
      .toEqual([expect.stringMatching(/^OPTIONAL/), expect.stringMatching(/^AMBIGUOUS .*#1 and #2 match equally/)]);
  });

  it('a fresh world\'s generated ids change nothing: the same calls get the same replies (acceptance 3)', async () => {
    const replies = [];
    for (const id of ['Ab12Cd34Ef56Gh78', 'Zz99Yy88Xx77Ww66']) {
      const harness = harnessFor({ mode: 'replay', recording: RECORDING, strict: true });
      harness.setStep('ask-vance');
      const user = `## VANCE ODUYA — Connection (id: ${id})\n\nI lean on the counter.`;
      replies.push((await harness.send('callHaiku>defaultCallTierAPI', { user })).text);
    }
    // The step's recorded reply, whatever the recording run's model wrote in it.
    const recorded = RECORDING.exchanges.find(x => x.step === 'ask-vance' && x.kind === 'callHaiku>defaultCallTierAPI');
    const detail = JSON.parse(recorded.response.content.map(c => c.text ?? '').join('')).updates[0].detail;
    expect(detail.length).toBeGreaterThan(20);
    expect(replies[0]).toContain(detail);
    expect(replies[1]).toBe(replies[0]);
  });
});

describe('prompt fingerprints ignore what differs between worlds', () => {
  it('entity ids and numbers are normalised away', () => {
    expect(normalizeHeading('LAST SESSION (SESSION 3)')).toBe(normalizeHeading('LAST SESSION (SESSION 12)'));
    expect(normalizeHeading('VANCE ODUYA — Connection (id: Ab12Cd)')).toBe('VANCE ODUYA — Connection (id)');
    expect(promptFingerprint(['MOVE OUTCOME', 'LAST SESSION (SESSION 1)']))
      .toBe(promptFingerprint(['MOVE OUTCOME', 'LAST SESSION (SESSION 2)']));
    expect(promptFingerprint(['MOVE OUTCOME'])).not.toBe(promptFingerprint(['MOVE OUTCOME', 'CLOCKS']));
  });

  it('a recording is STALE only when a section really came or went', async () => {
    const recording = { exchanges: [{ step: 'a', kind: 'callHaiku>defaultCallTierAPI', user: 'x', sections: ['LAST SESSION (SESSION 1)', 'CLOCKS'], response: { content: [] } }] };
    const same = harnessFor({ mode: 'replay', recording, strict: true });
    same.setStep('a');
    await same.send('callHaiku>defaultCallTierAPI', { system: '## LAST SESSION (SESSION 4)\n\nx\n\n## CLOCKS\n\ny' });
    expect(same.warnings).toEqual([]);
    const drifted = harnessFor({ mode: 'replay', recording, strict: true });
    drifted.setStep('a');
    await drifted.send('callHaiku>defaultCallTierAPI', { system: '## LAST SESSION (SESSION 4)\n\nx' });
    expect(drifted.warnings).toEqual([expect.stringMatching(/^STALE .*-\[CLOCKS\]/)]);
  });
});

describe('recordings carry where they came from, and a failed run is never the baseline', () => {
  it('a recording captured from a failed run is refused; a strict scenario needs step-tagged exchanges (acceptance 4)', () => {
    expect(recordingProblem({ passed: false, exchanges: [] })).toMatch(/FAILED/);
    expect(recordingProblem({ exchanges: [{ kind: 'k>f' }] }, { strict: true })).toMatch(/tagged with its step/);
    expect(recordingProblem({ exchanges: [{ kind: 'k>f' }] }, { strict: false })).toBeNull();
  });

  it('a record run tags each exchange with its step and fingerprint, and names its models, commit and scenario revision', async () => {
    const realFetch = globalThis.fetch;
    globalThis.fetch = async () => new Response(JSON.stringify({
      model: 'claude-live-model', content: [{ type: 'text', text: 'Vance (id: Q1w2E3r4) nods.' }], stop_reason: 'end_turn', usage: null,
    }), { status: 200 });
    try {
      const harness = harnessFor({ mode: 'record', apiKey: 'sk-ant-test', strict: true });
      harness.setStep('gather');
      await harness.send('callNarratorAPI>narrateResolution', {
        system: '## MOVE OUTCOME\n\nStrong hit.\n\n## VANCE ODUYA — Connection (id: Q1w2E3r4)\n\nThe dockmaster.',
        user: 'I ask the dockmaster.',
      });
      const out = harness.recordingOut({ scenario: 'first-session', scenarioFile: 'first-session.json', revision: scenarioRevision(SCENARIO), passed: true, commit: 'abc123' });
      expect(out).toMatchObject({ source: 'recorded', passed: true, strict: true, scenarioRevision: scenarioRevision(SCENARIO) });
      expect(out.provenance).toMatchObject({ commit: 'abc123', models: ['claude-live-model'] });
      expect(out.exchanges).toMatchObject([{
        step: 'gather', kind: 'callNarratorAPI>narrateResolution',
        sections: ['MOVE OUTCOME', 'VANCE ODUYA — Connection (id: Q1w2E3r4)'],
        fingerprint: promptFingerprint(['MOVE OUTCOME', 'VANCE ODUYA — Connection (id: Q1w2E3r4)']),
      }]);
      // The id the model echoed is stored as the entity's name: ids differ per world.
      expect(out.exchanges[0].response.content[0].text).toBe('Vance (id: VANCE ODUYA) nods.');
    } finally {
      globalThis.fetch = realFetch;
    }
  });

  it('the scenario revision follows what the replies depend on, not the checks', () => {
    const base = scenarioRevision(SCENARIO);
    const checksEdited = structuredClone(SCENARIO);
    checksEdited.steps[1].then = [];
    checksEdited.steps[1].calls = [];
    expect(scenarioRevision(checksEdited)).toBe(base);
    const lineEdited = structuredClone(SCENARIO);
    lineEdited.steps[1].text = 'I ask the dockmaster something else.';
    expect(scenarioRevision(lineEdited)).not.toBe(base);
  });
});

describe('requestContract', () => {
  const request = { system: '## CHARACTER\n\nName: Mira Kestrel\n\n## PARTY\n\nNobody', user: '## MOVE OUTCOME\n\nStrong hit' };

  it('names each thing the prompt lacks or carries against its contract', () => {
    expect(requestContract(request, {
      carries: ['MOVE OUTCOME', 'CLOCKS'],
      lacks: ['PARTY'],
      section: { CHARACTER: 'Name: Mira Kestrel', 'ACTIVE SCENE': 'x' },
      sectionLacks: { PARTY: 'Nobody' },
      contains: ['Strong hit', 'SHIP POSITION'],
    })).toEqual([
      'lacks CLOCKS',
      'carries PARTY',
      'lacks ACTIVE SCENE',
      'doesn\'t say "SHIP POSITION"',
      'PARTY should not say "Nobody"',
    ]);
  });

  it('an empty contract holds for any request', () => {
    expect(requestContract(request, {})).toEqual([]);
  });
});
