#!/usr/bin/env node
// Depth 2 of the situations (issue #405): every situation assigned depth 2,
// each beat it asks, its narrator request as depth 1 exported it
// (situations/requests/<id>.json), asked K times of the live narrator with
// no Foundry, each reply held in code (lib/situationsAsk.mjs). The askings
// are kept with their results; tests/unit/situationsMeasure.test.js replays
// them with no key and fails when a request has changed since.
//
//   node test/ci/playwright/situations.mjs                  the plan: what a live run asks, and its worst cost
//   SITUATIONS_MODE=live ANTHROPIC_API_KEY=… SITUATIONS_QUESTIONS="…" node test/ci/playwright/situations.mjs
//   node test/ci/playwright/situations.mjs --rescore <run>  score a kept run again (no key, no call)
//
// SITUATIONS_ASKS (default 5, D2), SITUATIONS_ONLY (S3,S5), SITUATIONS_JUDGES=1 (the judges too),
// SITUATIONS_CAP_USD (default 6), SITUATIONS_COMMIT (the commit asked at).

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadSituations, askedBeats } from "./lib/situations.mjs";
import { scoreRun, scoreJudges, renderAskReport, entryOf, replyTextOf, flaggedQuotes } from "./lib/situationsAsk.mjs";
import { requestHash, judgePass, auditPass, ANTHROPIC_URL } from "./lib/judges.mjs";
import { costOf } from "./lib/budget.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REQUESTS = path.join(HERE, "situations", "requests");
const RUNS = path.join(HERE, "situations", "runs");
const PRICES = JSON.parse(fs.readFileSync(path.join(HERE, "explore.config.json"), "utf8")).prices?.usdPerMillionTokens ?? {};
const LIST = loadSituations();

const requestsOf = (id) => {
  const file = path.join(REQUESTS, `${id}.json`);
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : null;
};
const bodyOf = (id, beat) => requestsOf(id)?.beats?.[beat]?.body ?? null;

/** A kept run's own reply to a beat, where the situation names one (`kept`). */
function keptReplyOf(sit, beat) {
  const kept = sit.beats.find(b => b.id === beat)?.kept;
  if (!kept?.run || !kept.kind) return null;
  const file = path.join(HERE, "explorations", kept.run, "replay.json");
  if (!fs.existsSync(file)) return null;
  const x = JSON.parse(fs.readFileSync(file, "utf8")).recording.exchanges.find(e => e.step === kept.step && e.kind === kept.kind);
  return x ? replyTextOf(typeof x.response === "object" ? x.response : { content: [{ text: String(x.response ?? "") }] }) : null;
}

function writeResults(dir, askings, verdicts, meta, judged) {
  const results = scoreRun(LIST, askings, bodyOf);
  const judges = judged ? scoreJudges(verdicts) : null;
  fs.writeFileSync(path.join(dir, "results.json"), `${JSON.stringify({ meta, results, judges }, null, 1)}\n`);
  fs.writeFileSync(path.join(dir, "report.md"), renderAskReport(results, judges, meta));
  return results;
}

// ── --rescore: a kept run's results again, from its askings ───────────────────
const at = process.argv.indexOf("--rescore");
if (at > 0) {
  const dir = path.resolve(process.argv[at + 1] ?? "");
  const kept = JSON.parse(fs.readFileSync(path.join(dir, "askings.json"), "utf8"));
  const meta = JSON.parse(fs.readFileSync(path.join(dir, "results.json"), "utf8")).meta;
  writeResults(dir, kept.askings, kept.verdicts ?? [], meta, kept.judged === true);
  console.log(`situations: ${path.relative(process.cwd(), dir)} scored again.`);
  process.exit(0);
}

// ── the plan ──────────────────────────────────────────────────────────────────
const MODE = process.env.SITUATIONS_MODE ?? "plan";
const K = Number(process.env.SITUATIONS_ASKS ?? "5");
const CAP = Number(process.env.SITUATIONS_CAP_USD ?? "6");
const JUDGES = process.env.SITUATIONS_JUDGES === "1";
const ONLY = new Set(String(process.env.SITUATIONS_ONLY ?? "").split(",").map(s => s.trim()).filter(Boolean));

const plan = [];
const missing = [];
for (const sit of LIST.situations) {
  if (/^owed\b/.test(sit.depths?.["2"] ?? "owed") || (ONLY.size && !ONLY.has(sit.id))) continue;
  for (const beat of askedBeats(sit)) {
    const body = bodyOf(sit.id, beat);
    if (!body) { missing.push(`${sit.id}@${beat}`); continue; }
    plan.push({ sit, beat, body, hash: requestHash(body) });
  }
}
if (missing.length) {
  console.error(`situations: no exported request for ${missing.join(", ")} — export it: SITUATIONS_EXPORT=1 npx vitest run tests/unit/situation*.test.js`);
  process.exit(1);
}
const worstOf = (body) => costOf(PRICES[body.model], { input_tokens: Math.ceil(JSON.stringify(body).length / 3), output_tokens: body.max_tokens ?? 4000 });
const worst = plan.reduce((n, p) => n + K * worstOf(p.body), 0);
console.log(`situations: ${plan.length} beats of ${new Set(plan.map(p => p.sit.id)).size} situations, ${K} askings each — ${plan.length * K} narrator calls, at most $${worst.toFixed(2)} before the prompt cache${JUDGES ? "; the judges on each reply and on each kept reply" : ""}; the cap is $${CAP.toFixed(2)}.`);
if (MODE !== "live") process.exit(0);

// ── live ──────────────────────────────────────────────────────────────────────
const key = process.env.ANTHROPIC_API_KEY;
if (!key) { console.error("situations: a live run needs ANTHROPIC_API_KEY."); process.exit(1); }
const questions = String(process.env.SITUATIONS_QUESTIONS ?? "").split("\n").map(q => q.trim()).filter(Boolean);
if (!questions.length) { console.error("situations: a live run needs SITUATIONS_QUESTIONS — what it is to answer (rules/ci-e2e.md)."); process.exit(1); }

let spent = 0;
let stopped = null;
const judgeCalls = [];
const realFetch = globalThis.fetch;
const headers = { "content-type": "application/json", "anthropic-version": "2023-06-01", "x-api-key": key };

/** The judges' own calls (judgePass, auditPass), each priced, capped and kept. */
globalThis.fetch = async (url, init = {}) => {
  if (!String(url).startsWith(ANTHROPIC_URL)) throw new Error(`situations: unexpected call to ${url}`);
  // As judges.mjs keeps them: the body apiPost was handed, before it adds `thinking`.
  const { thinking: _thinkingOff, ...body } = JSON.parse(String(init.body ?? "{}"));
  const price = PRICES[body.model];
  if (!price) throw new Error(`situations: no price for ${body.model}`);
  if (spent + worstOf(body) > CAP) { stopped = "the cap"; throw new Error("situations: the cap stops this call"); }
  const res = await realFetch(url, init);
  if (!res.ok) return res;
  const reply = await res.clone().json();
  const usd = costOf(price, reply?.usage ?? {});
  spent += usd;
  judgeCalls.push({ hash: requestHash(body), model: body.model, reply: { content: reply?.content ?? [], stop_reason: reply?.stop_reason ?? null }, usage: reply?.usage ?? null, usd });
  return res;
};

const TRANSIENT = new Set([429, 500, 502, 503, 504, 529]);
const pause = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function ask(body) {
  if (spent + worstOf(body) > CAP) { stopped = "the cap"; return null; }
  // An overloaded or rate-limited answer is asked again, three times at most, before the run stops on it.
  let res = null;
  let data = null;
  for (let attempt = 0; ; attempt += 1) {
    res = await realFetch(ANTHROPIC_URL, { method: "POST", headers, body: JSON.stringify(body) }).catch(() => null);
    data = res ? await res.json().catch(() => null) : null;
    if (res?.ok || attempt >= 3 || (res && !TRANSIENT.has(res.status))) break;
    console.log(`situations: ${res ? `HTTP ${res.status}` : "no answer"} — asking again (${attempt + 1} of 3)`);
    await pause(5_000 * 2 ** attempt);
  }
  if (!res?.ok) throw new Error(`situations: HTTP ${res?.status ?? "no answer"} — ${String(JSON.stringify(data?.error ?? data)).slice(0, 300)}`);
  const usd = costOf(PRICES[body.model], data?.usage ?? {});
  spent += usd;
  return { reply: { content: data?.content ?? [], stop_reason: data?.stop_reason ?? null }, usage: data?.usage ?? null, usd };
}

const askings = [];
const verdicts = [];
const keptReplies = {};
for (const p of plan) {
  for (let n = 1; n <= K && !stopped; n += 1) {
    const got = await ask(p.body);
    if (!got) break;
    askings.push({ situation: p.sit.id, beat: p.beat, n, hash: p.hash, model: p.body.model, ...got });
    console.log(`situations: ${p.sit.id}@${p.beat} ${n}/${K} — $${spent.toFixed(4)}`);
  }
  if (JUDGES && !stopped) {
    const live = askings.filter(a => a.situation === p.sit.id && a.beat === p.beat).map(a => ({ on: "live", n: a.n, raw: replyTextOf(a.reply) }));
    const keptRaw = keptReplyOf(p.sit, p.beat);
    if (keptRaw) keptReplies[`${p.sit.id}@${p.beat}`] = keptRaw;
    const kept = keptRaw ? Array.from({ length: K }, (_, i) => ({ on: "kept", n: i + 1, raw: keptRaw })) : [];
    for (const r of [...live, ...kept]) {
      if (stopped) break;
      const entry = entryOf(p.body, r.raw, `${p.sit.id}@${p.beat}`);
      for (const [pass, run] of [["judge", judgePass], ["audit", auditPass]]) {
        const v = await run(entry, { apiKey: key });
        // A pass with nothing to ask makes no call: the judge trips no line, the audit has no line to read.
        if (pass === "judge" ? !(v.tripped ?? []).length : (!v.audited && !v.error)) continue;
        verdicts.push({ situation: p.sit.id, beat: p.beat, on: r.on, n: r.n, pass, flagged: v.flagged ?? [], quotes: flaggedQuotes(pass, v), error: v.error ?? null });
      }
    }
  }
}

const runId = `situations-live-${new Date().toISOString().replace(/[-:]/g, "").replace(/\..*$/, "").replace("T", "-")}`;
const dir = path.join(RUNS, runId);
fs.mkdirSync(dir, { recursive: true });
const meta = { runId, commit: process.env.SITUATIONS_COMMIT ?? null, asks: K, calls: askings.length, judgeCalls: judgeCalls.length, usd: Number(spent.toFixed(6)), stopped };
fs.writeFileSync(path.join(dir, "askings.json"), `${JSON.stringify({ runId, questions, stopped, judged: JUDGES, askings, verdicts, keptReplies, judgeCalls }, null, 1)}\n`);
writeResults(dir, askings, verdicts, meta, JUDGES);
console.log(`situations: ${askings.length} narrator calls, ${judgeCalls.length} judge calls, $${spent.toFixed(4)}${stopped ? ` — stopped by ${stopped}` : ""}; written to ${path.relative(process.cwd(), dir)}.`);
