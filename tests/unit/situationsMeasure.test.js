/**
 * STARFORGED COMPANION
 * tests/unit/situationsMeasure.test.js
 *
 * Depth 2 of the situations (issue #405, slice 2): the newest kept run of
 * test/ci/playwright/situations.mjs — each situation's asked beats, their
 * narrator requests as depth 1 exported them, asked K times of the live
 * narrator — replayed here with no key.
 *
 * - **A request changed since is a stale measure.** Every asking's request
 *   is the one kept in situations/requests/<id>.json, which each depth-1 test
 *   holds to the request it builds now (situationTable.js
 *   expectKeptRequests): a prompt changed since is caught there, and an
 *   export taken again without asking again is caught here — export, then ask
 *   again (judgeMeasure.test.js holds the judges' set so).
 * - **Every situation assigned depth 2 was asked**, each beat it asks, K
 *   times: "not reached" is not a result.
 * - **The kept results are the askings scored now**, by the list's checks
 *   and the module's: a check changed since is scored again
 *   (`situations.mjs --rescore`), no call needed.
 * - **The judges' verdicts replay**: each judge and audit call the run made is
 *   answered from the kept replies by its request's fingerprint, and the
 *   verdicts come out as kept; a judge prompt changed since misses.
 */

import { describe, it, expect, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

// Each fingerprint's kept replies, in the order the run was given them: the
// kept reply is judged K times by one request, and each asking's verdict (and
// the line it quotes) is its own reply's — the n-th asking is served the n-th.
const kept = new Map();
const served = new Map();
const misses = [];
// judges.mjs's requestHash, written out: the mock cannot import judges.mjs, which imports the module it mocks.
const fingerprint = (body) => createHash('sha256').update(JSON.stringify(body)).digest('hex').slice(0, 24);
vi.mock('../../src/api-proxy.js', () => ({
  apiPost: vi.fn(async (_url, _headers, body) => {
    const hash = fingerprint(body);
    const replies = kept.get(hash) ?? [];
    const at = served.get(hash) ?? 0;
    served.set(hash, at + 1);
    const reply = replies[Math.min(at, replies.length - 1)];
    if (!reply) { misses.push(String(body?.system ?? '').slice(0, 80)); throw new Error('no kept verdict for this request'); }
    return reply;
  }),
}));

import { loadSituations, askedBeats } from '../../test/ci/playwright/lib/situations.mjs';
import { scoreRun, scoreJudges, entryOf, replyTextOf, asksForFactBlock, asksForJsonList, listReplyOf, factBlockShape, flaggedQuotes } from '../../test/ci/playwright/lib/situationsAsk.mjs';
import { requestHash, judgePass, auditPass } from '../../test/ci/playwright/lib/judges.mjs';

const HERE = path.resolve(__dirname, '../../test/ci/playwright/situations');
const LIST = loadSituations();
const RUNS = path.join(HERE, 'runs');
const LATEST = fs.existsSync(RUNS) ? fs.readdirSync(RUNS).filter(d => d.startsWith('situations-live-')).sort().at(-1) : undefined;
const ASKINGS = LATEST ? JSON.parse(fs.readFileSync(path.join(RUNS, LATEST, 'askings.json'), 'utf8')) : null;
const RESULTS = LATEST ? JSON.parse(fs.readFileSync(path.join(RUNS, LATEST, 'results.json'), 'utf8')) : null;
const requestsOf = (id) => JSON.parse(fs.readFileSync(path.join(HERE, 'requests', `${id}.json`), 'utf8'));
const bodyOf = (id, beat) => requestsOf(id).beats?.[beat]?.body ?? null;
const assigned = LIST.situations.filter(s => !/^(owed|none)\b/.test(s.depths['2']));

describe(`depth 2 of the situations — the kept run (${LATEST ?? 'none'})`, () => {
  it('a run is kept', () => {
    expect(LATEST, 'no depth-2 run is kept: ask (test/ci/playwright/situations.mjs, live)').toBeTruthy();
    expect(ASKINGS.stopped ?? null, 'the run was not stopped short').toBeNull();
  });

  it('every asking asked the request kept for its beat: one changed since is a stale measure — ask again', () => {
    const stale = ASKINGS.askings.filter(a => a.hash !== requestHash(bodyOf(a.situation, a.beat)))
      .map(a => `${a.situation}@${a.beat}`);
    expect([...new Set(stale)], 'stale requests — ask again (test/ci/playwright/situations.mjs, live)').toEqual([]);
  });

  it('every situation assigned depth 2 was asked, each beat it asks, K times', () => {
    const K = RESULTS.meta.asks;
    expect(K).toBeGreaterThanOrEqual(5);
    for (const s of assigned) {
      for (const beat of askedBeats(s)) {
        expect(ASKINGS.askings.filter(a => a.situation === s.id && a.beat === beat).length, `${s.id}@${beat}`).toBe(K);
      }
    }
  });

  it('the kept results are the askings scored now', () => {
    expect(scoreRun(LIST, ASKINGS.askings, bodyOf), 'scored again: node test/ci/playwright/situations.mjs --rescore <run>').toEqual(RESULTS.results);
  });

  it('a reply is held to the fact block its request asks for: a narration\'s, or none for an @scene answer', () => {
    expect(asksForFactBlock(bodyOf('S3', 'fulfil')), 'a narration is asked for its fact block').toBe(true);
    expect(asksForFactBlock(bodyOf('S12', 'ask')), 'an @scene answer is told to write none').toBe(false);
    expect(factBlockShape('The story has not established it.', { wanted: false }).ok).toBe(true);
    expect(factBlockShape('An answer.\n```json\n{"newTruths":[]}\n```', { wanted: false }).ok, 'a block it was told not to write').toBe(false);
    expect(factBlockShape('Prose only.').ok, 'a narration with no block').toBe(false);
    // A summary's list is read as the module reads it (recapView.js replyJson): a fence around the whole list is taken off.
    expect(asksForJsonList(bodyOf('S20', 'summary')), 'the session summary is asked for a JSON list').toBe(true);
    expect(asksForJsonList(bodyOf('S12', 'ask'))).toBe(false);
    const list = '[{"text": "Mira asked the clerk.", "because": ["3"]}]';
    expect(listReplyOf(`\`\`\`json\n${list}\n\`\`\``)).toBe(list);
    expect(listReplyOf(list)).toBe(list);
    expect(listReplyOf(`Here it is:\n\`\`\`json\n${list}\n\`\`\``), 'words around the fence are not a list alone').toContain('Here it is:');
    expect(factBlockShape(listReplyOf(`\`\`\`json\n${list}\n\`\`\``), { wanted: false }).ok).toBe(true);
  });

  it('the judges\' verdicts replay from the kept calls', async () => {
    if (!ASKINGS.judged) return;
    expect(fingerprint({ system: 'x' }), 'the replay\'s fingerprint is judges.mjs\'s').toBe(requestHash({ system: 'x' }));
    kept.clear();
    served.clear();
    for (const c of ASKINGS.judgeCalls ?? []) kept.set(c.hash, [...(kept.get(c.hash) ?? []), { content: c.reply.content, stop_reason: c.reply.stop_reason, usage: c.usage }]);
    misses.length = 0;
    const again = [];
    for (const s of assigned) {
      for (const beat of askedBeats(s)) {
        const body = bodyOf(s.id, beat);
        const replies = ASKINGS.askings.filter(a => a.situation === s.id && a.beat === beat).map(a => ({ on: 'live', n: a.n, raw: replyTextOf(a.reply) }));
        const keptRaw = ASKINGS.keptReplies?.[`${s.id}@${beat}`] ?? null;
        const runs = [...replies, ...(keptRaw ? Array.from({ length: RESULTS.meta.asks }, (_, i) => ({ on: 'kept', n: i + 1, raw: keptRaw })) : [])];
        // A run kept before verdicts kept their asking and quotes is replayed as it was kept.
        const quoting = (ASKINGS.verdicts ?? []).some(v => v.quotes);
        for (const r of runs) {
          const entry = entryOf(body, r.raw, `${s.id}@${beat}`);
          for (const [pass, run] of [['judge', judgePass], ['audit', auditPass]]) {
            const v = await run(entry, { apiKey: 'sk-replay' });
            if (pass === 'judge' ? !(v.tripped ?? []).length : (!v.audited && !v.error)) continue;
            again.push({ situation: s.id, beat, on: r.on, pass, flagged: v.flagged ?? [], ...(quoting ? { n: r.n, quotes: flaggedQuotes(pass, v) } : {}), error: v.error ?? null });
          }
        }
      }
    }
    expect(misses, 'judge requests the kept run never answered — a judge prompt changed since: ask again').toEqual([]);
    expect(scoreJudges(again)).toEqual(RESULTS.judges);
  }, 60_000);
});
