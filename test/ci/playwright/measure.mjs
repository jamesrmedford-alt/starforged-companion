#!/usr/bin/env node
// A measure (issue #410, change 3, D5): kept requests asked again under arms
// — as sent, and with an edit — with no Foundry. lib/measure.mjs is its pure
// half. A spec is measures/<id>/spec.json: questions, askings, samples, arms
// and readings.
//
//   node test/ci/playwright/measure.mjs <id>                 the plan: what a live run asks, and its worst cost
//   MEASURE_MODE=live ANTHROPIC_API_KEY=… node test/ci/playwright/measure.mjs <id>
//   node test/ci/playwright/measure.mjs <id> --report        the report again from the kept rows (no key, no call)
//
// MEASURE_CAP_USD (default 5). Each reply is written as it comes
// (measures/<id>/rows.jsonl): a run started again asks only what has no row.
// It spends money: a spec with no questions is refused (rules/ci-e2e.md).

import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { requestOfSample, underArm, bodyUnderArm, readReply, specProblems, measureReport } from "./lib/measure.mjs";
import { costOf } from "./lib/budget.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const id = process.argv[2];
if (!id) { console.error("usage: measure.mjs <id> [--report]"); process.exit(2); }
const dir = path.join(HERE, "measures", id);
const spec = JSON.parse(fs.readFileSync(path.join(dir, "spec.json"), "utf8"));
const problems = specProblems(spec);
if (problems.length) { console.error(`measure: ${id}'s spec — ${problems.join("; ")}`); process.exit(1); }
const PRICES = JSON.parse(fs.readFileSync(path.join(HERE, "explore.config.json"), "utf8")).prices?.usdPerMillionTokens ?? {};
const rowsFile = path.join(dir, "rows.jsonl");
const rows = fs.existsSync(rowsFile) ? fs.readFileSync(rowsFile, "utf8").split("\n").filter(Boolean).map(l => JSON.parse(l)) : [];
// What the rows cost, as each keeps it: the report's figure is theirs.
const spentSoFar = () => rows.reduce((n, r) => n + (r.usd ?? 0), 0);
const spentBefore = spentSoFar();
const writeReport = () => fs.writeFileSync(path.join(dir, "report.md"), measureReport(spec, rows, { usd: spentSoFar() }));

if (process.argv.includes("--report")) {
  // The readings as the spec has them now: a needle changed since is read again, with no call.
  for (const r of rows) r.reads = readReply(r.reply, spec.reads).reads;
  fs.writeFileSync(rowsFile, `${rows.map(r => JSON.stringify(r)).join("\n")}\n`);
  writeReport();
  console.log(`measure: ${id}'s report written from ${rows.length} kept replies.`);
  process.exit(0);
}

// Every request, under every arm: an edit that does not apply stops the measure before a call is made.
const plan = [];
for (const s of spec.samples) {
  const request = requestOfSample(s, { root: HERE, dir });
  for (const a of spec.arms) plan.push({ sample: s.id, arm: a.id, body: bodyUnderArm(request, underArm(request, a, s.id)) });
}
const worstOf = (body) => costOf(PRICES[body.model], { input_tokens: Math.ceil(JSON.stringify(body).length / 3), output_tokens: 1500 });
const have = (p, n) => rows.some(r => r.sample === p.sample && r.arm === p.arm && r.n === n);
const owed = plan.flatMap(p => Array.from({ length: spec.askings }, (_, i) => ({ ...p, n: i + 1 })).filter(x => !have(x, x.n)));
console.log(`measure: ${id} — ${spec.samples.length} sample(s) × ${spec.arms.length} arms × ${spec.askings} askings; ${rows.length} kept, ${owed.length} to ask, at most $${owed.reduce((n, p) => n + worstOf(p.body), 0).toFixed(2)} before the prompt cache.`);
if ((process.env.MEASURE_MODE ?? "plan") !== "live") process.exit(0);

const key = process.env.ANTHROPIC_API_KEY;
if (!key) { console.error("measure: a live run needs ANTHROPIC_API_KEY."); process.exit(1); }
const CAP = Number(process.env.MEASURE_CAP_USD ?? "5");
const TRANSIENT = new Set([429, 500, 502, 503, 504, 529]);
const pause = (ms) => new Promise(resolve => setTimeout(resolve, ms));
let spent = 0;
for (const p of owed) {
  if (spent + worstOf(p.body) > CAP) { console.log(`measure: stopped at the cap, $${spent.toFixed(2)}`); break; }
  let res = null;
  let data = null;
  for (let attempt = 0; ; attempt += 1) {
    res = await fetch("https://api.anthropic.com/v1/messages", { method: "POST",
      headers: { "content-type": "application/json", "anthropic-version": "2023-06-01", "x-api-key": key }, body: JSON.stringify(p.body) }).catch(() => null);
    data = res ? await res.json().catch(() => null) : null;
    if (res?.ok || attempt >= 3 || (res && !TRANSIENT.has(res.status))) break;
    await pause(5_000 * 2 ** attempt);
  }
  if (!res?.ok) { console.error(`measure: HTTP ${res?.status ?? "no answer"} — ${String(JSON.stringify(data?.error ?? data)).slice(0, 300)}`); process.exit(1); }
  const reply = (data.content ?? []).filter(c => c?.type === "text").map(c => c.text).join("");
  const usd = costOf(PRICES[p.body.model], data.usage ?? {});
  spent += usd;
  const row = { sample: p.sample, arm: p.arm, n: p.n, model: p.body.model, stop: data.stop_reason ?? null, usd: Number(usd.toFixed(6)), reads: readReply(reply, spec.reads).reads, reply };
  rows.push(row);
  fs.appendFileSync(rowsFile, `${JSON.stringify(row)}\n`);
  console.log(`measure: ${p.sample} ${p.arm} ${p.n}/${spec.askings} — ${Object.entries(row.reads).map(([k, v]) => `${k} ${v ? "yes" : "no"}`).join(", ")} ($${spent.toFixed(2)})`);
}
writeReport();
console.log(`measure: ${rows.length} replies kept, $${(spentBefore + spent).toFixed(2)} in all; report at ${path.relative(process.cwd(), path.join(dir, "report.md"))}.`);
