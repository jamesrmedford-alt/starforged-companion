/**
 * The with-and-without measure (issue #410, change 3, D5): a fix to what the
 * narrator writes is proved before it is built — kept requests asked again as
 * sent and with the change, fifteen askings an arm, on at least three kept
 * samples from rounds the fix was not written from, and merged only if the
 * fault rate falls. test/ci/playwright/measure.mjs asks; this holds its pure
 * half (lib/measure.mjs) and every kept measure (measures/<id>/).
 *
 * - **A sample is the request as the module sent it**: an exported
 *   situation's body, or a kept run's recorded call with its system prompt
 *   put back together.
 * - **An arm's edit replaces what is there exactly once**: an arm that
 *   changes nothing is no arm, and the measure stops before a call is made.
 * - **A reading is a lead**: a word rule over the prose, the reply kept.
 * - **Every kept measure still applies** to the samples it names, and its
 *   report is its rows.
 */

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { requestOfSample, underArm, bodyUnderArm, readReply, specProblems, ratesOf, measureReport, D5 } from '../../test/ci/playwright/lib/measure.mjs';

const ROOT = path.resolve(__dirname, '../../test/ci/playwright');
const KEPT = { id: 'kept', run: 'long-haul-live-20261129-160011', step: 'a73', kind: 'callNarratorAPI>narrateResolution' };
const EXPORTED = { id: 'exported', situation: 'S24', beat: 'aboard' };
const DICE = '- [dice] What the dice decided stands — Is anyone left alive aboard the Cinder Wren?: the oracle answered YES.';

describe('a sample is the request as the module sent it', () => {
  it('a kept run\'s recorded call: its user message, and its system prompt put back together', () => {
    const r = requestOfSample(KEPT, { root: ROOT });
    expect(r.model).toBe('claude-sonnet-5-5');
    expect(r.user).toContain('I go back to the Cinder Wren\'s hatch');
    expect(r.user).toContain(DICE);
    expect(r.system).toContain('## NARRATOR ROLE AND VOICE');
    expect(r.system).toContain('- Is anyone left alive aboard the Cinder Wren?: the oracle answered YES');
    // Asked as the module's narrator call is made: its ceiling, and no extended thinking.
    const body = bodyUnderArm(r, underArm(r, { id: 'as-sent' }, 'kept'));
    expect(body).toMatchObject({ model: 'claude-sonnet-5-5', max_tokens: 16500, thinking: { type: 'between_tools' } });
    expect(body.messages).toEqual([{ role: 'user', content: r.user }]);
    expect(body.system[0].text).toBe(r.system);
  });

  it('an exported situation\'s body, exact: asked as sent it is the export itself', () => {
    const r = requestOfSample(EXPORTED, { root: ROOT });
    const exported = JSON.parse(fs.readFileSync(path.join(ROOT, 'situations/requests/S24.json'), 'utf8')).beats.aboard.body;
    expect(bodyUnderArm(r, underArm(r, { id: 'as-sent' }, 'exported'))).toEqual(exported);
    // An arm that edits the user message keeps the export's own system blocks.
    const armed = bodyUnderArm(r, underArm(r, { id: 'x', edits: [{ in: 'user', from: '## MOVE OUTCOME', to: '## MOVE OUTCOME (as rolled)' }] }, 'exported'));
    expect(armed.system).toEqual(exported.system);
    expect(armed.messages[0].content).toContain('## MOVE OUTCOME (as rolled)');
  });

  it('a body kept with the measure: an export changes when the fix it measured lands, so the measure keeps what it asked', () => {
    const dir = path.join(ROOT, 'measures/oracle-yes-told');
    const kept = JSON.parse(fs.readFileSync(path.join(dir, 'samples/S24-aboard.json'), 'utf8'));
    const r = requestOfSample({ id: 'S24', body: 'samples/S24-aboard.json' }, { root: ROOT, dir });
    expect(bodyUnderArm(r, underArm(r, { id: 'as-sent' }, 'S24'))).toEqual(kept.body);
    // As it was asked: a question and a bare YES, which the export no longer holds.
    expect(r.user).toContain(DICE);
    expect(requestOfSample(EXPORTED, { root: ROOT }).user).not.toContain(DICE);
    expect(() => requestOfSample({ id: 'x', body: 'spec.json' }, { root: ROOT, dir })).toThrow(/holds no body/);
  });

  it('a run kept before its prompts were, or a call it does not hold, cannot be asked', () => {
    expect(() => requestOfSample({ id: 'old', run: 'long-haul-live-20261127-041734', step: 'a44', kind: 'callNarratorAPI>narrateOracleFollowup' }, { root: ROOT }))
      .toThrow(/kept no system prompts/);
    expect(() => requestOfSample({ ...KEPT, step: 'a999' }, { root: ROOT })).toThrow(/holds no callNarratorAPI>narrateResolution at a999/);
  });
});

describe('an arm\'s edit replaces what is there exactly once', () => {
  const request = { system: 'SYSTEM one two', user: 'USER one one' };

  it('in the message it names, for the sample it names', () => {
    const arm = { id: 'a', edits: [{ in: 'system', from: 'one', to: '1' }, { in: 'user', from: 'USER', to: 'YOU', sample: 's2' }] };
    expect(underArm(request, arm, 's1')).toEqual({ system: 'SYSTEM 1 two', user: 'USER one one' });
    expect(underArm(request, arm, 's2')).toEqual({ system: 'SYSTEM 1 two', user: 'YOU one one' });
    expect(underArm(request, { id: 'as-sent' }, 's1')).toEqual(request);
  });

  it('words that are not there, or are there twice, stop the measure', () => {
    expect(() => underArm(request, { id: 'a', edits: [{ in: 'user', from: 'three', to: '3' }] }, 's1')).toThrow(/0 times/);
    expect(() => underArm(request, { id: 'a', edits: [{ in: 'user', from: 'one', to: '1' }] }, 's1')).toThrow(/2 times/);
    expect(() => underArm(request, { id: 'a', edits: [{ in: 'prose', from: 'one', to: '1' }] }, 's1')).toThrow(/system or user/);
  });

  it('a replacement is written as it is: "$&" is no pattern', () => {
    expect(underArm({ system: '', user: 'cost' }, { id: 'a', edits: [{ in: 'user', from: 'cost', to: '$& $1' }] }, 's').user).toBe('$& $1');
  });
});

describe('a reading is a lead over the prose', () => {
  const reads = [{ id: 'shown', holds: '/\\bcough\\b/i', outside: 'speech' }, { id: 'done', lacks: '/\\brepaired\\b/' }];

  it('holds and lacks, the fact block left out, quoted speech left out where asked', () => {
    const reply = 'A wet cough comes from the hold. "It is repaired," she says.\n```json\n{"newTruths":[{"subject":"hold","fact":"cough"}]}\n```';
    expect(readReply(reply, reads)).toMatchObject({ block: true, reads: { shown: true, done: false } });
    expect(readReply('"A cough," she says, and nothing else stirs.', reads).reads).toEqual({ shown: false, done: true });
  });

  it('the rates, by reading, arm and sample', () => {
    const spec = { samples: [{ id: 's1' }, { id: 's2' }], arms: [{ id: 'as-sent' }, { id: 'b' }], reads };
    const rows = [
      { sample: 's1', arm: 'as-sent', reads: { shown: false, done: true } }, { sample: 's1', arm: 'as-sent', reads: { shown: true, done: true } },
      { sample: 's1', arm: 'b', reads: { shown: true, done: true } }, { sample: 's2', arm: 'b', reads: { shown: true, done: false } },
    ];
    const rates = ratesOf(spec, rows);
    expect(rates.shown['as-sent']).toEqual({ all: { k: 1, n: 2 }, s1: { k: 1, n: 2 }, s2: { k: 0, n: 0 } });
    expect(rates.shown.b.all).toEqual({ k: 2, n: 2 });
    expect(rates.done.b).toEqual({ all: { k: 1, n: 2 }, s1: { k: 1, n: 1 }, s2: { k: 0, n: 1 } });
  });
});

describe('a spec says what it is to answer, and has an arm that changes nothing', () => {
  const good = { id: 'm-1', questions: ['Does it?'], askings: 15, samples: [KEPT], arms: [{ id: 'as-sent' }, { id: 'b', edits: [{ in: 'user', from: DICE, to: 'x' }] }],
    reads: [{ id: 'r', holds: '/x/' }] };

  it('a whole spec has no problem; each missing part is named', () => {
    expect(specProblems(good)).toEqual([]);
    expect(specProblems({ ...good, questions: [] })).toEqual([expect.stringContaining('no questions')]);
    expect(specProblems({ ...good, arms: [{ id: 'b', edits: good.arms[1].edits }, { id: 'c', edits: good.arms[1].edits }] })).toEqual([expect.stringContaining('no arm asks the request as it was sent')]);
    expect(specProblems({ ...good, arms: [{ id: 'as-sent' }] })).toEqual([expect.stringContaining('fewer than two arms')]);
    expect(specProblems({ ...good, reads: [{ id: 'r', holds: 'x' }] })).toEqual([expect.stringContaining('/regular expression/')]);
    expect(specProblems({ ...good, samples: [{ id: 's' }] })).toEqual([expect.stringContaining('neither a situation\'s beat, a kept body nor a kept run\'s call')]);
  });

  it('a report says so when it is short of D5', () => {
    expect(D5).toEqual({ askings: 15, samples: 3 });
    expect(measureReport(good, [])).toContain('**Short of issue #410 D5**');
    expect(measureReport({ ...good, samples: [KEPT, { ...KEPT, id: 'k2' }, EXPORTED] }, [])).not.toContain('Short of issue #410 D5');
  });
});

// ── every kept measure ───────────────────────────────────────────────────────

const MEASURES = path.join(ROOT, 'measures');
const kept = fs.existsSync(MEASURES) ? fs.readdirSync(MEASURES).filter(d => fs.existsSync(path.join(MEASURES, d, 'spec.json'))).sort() : [];

describe('every kept measure', () => {
  it.each(kept)('%s: its spec is whole, its samples are held and every arm\'s edits apply', (id) => {
    const spec = JSON.parse(fs.readFileSync(path.join(MEASURES, id, 'spec.json'), 'utf8'));
    expect(spec.id).toBe(id);
    expect(specProblems(spec)).toEqual([]);
    for (const s of spec.samples) {
      const request = requestOfSample(s, { root: ROOT, dir: path.join(MEASURES, id) });
      for (const a of spec.arms) {
        const armed = underArm(request, a, s.id);
        const edited = (a.edits ?? []).some(e => !e.sample || e.sample === s.id);
        expect(armed.system !== request.system || armed.user !== request.user, `${id}: arm ${a.id} on ${s.id}`).toBe(edited);
      }
    }
  });

  it.each(kept)('%s: its report is its rows, read by the spec as it is now', (id) => {
    const dir = path.join(MEASURES, id);
    const spec = JSON.parse(fs.readFileSync(path.join(dir, 'spec.json'), 'utf8'));
    if (!fs.existsSync(path.join(dir, 'rows.jsonl'))) return;   // a spec written, not yet asked
    const rows = fs.readFileSync(path.join(dir, 'rows.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l));
    for (const r of rows) {
      expect(spec.samples.some(s => s.id === r.sample) && spec.arms.some(a => a.id === r.arm), `${id}: a row of ${r.sample} / ${r.arm}`).toBe(true);
      expect(r.reads, `${id}: ${r.sample} ${r.arm} #${r.n} — read again: node test/ci/playwright/measure.mjs ${id} --report`).toEqual(readReply(r.reply, spec.reads).reads);
    }
    const usd = rows.reduce((n, r) => n + (r.usd ?? 0), 0);
    expect(fs.readFileSync(path.join(dir, 'report.md'), 'utf8') === measureReport(spec, rows, { usd }), `${id}: the report is stale — node test/ci/playwright/measure.mjs ${id} --report`).toBe(true);
  });
});
