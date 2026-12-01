#!/usr/bin/env node
// The round's report of the situations (issue #405, slice 4): every
// situation by every depth (lib/situationsReport.mjs), written to
// situations/reports/<stamp>.md and .json.
//
//   node test/ci/playwright/situations-report.mjs [--suite <suite dir>] [--long-haul <exploration dir>] [--round <name>]
//
// Depth 1 is run here (the situation tests, vitest, no key). Depth 2 is the
// newest kept run in situations/runs. Depth 3 is a suite's runs — the folder
// given (a kept suite under explorations/, or one under artifacts/explore),
// or the newest live scenarios suite — read again with the list as it is now.
// The long haul's row reads the folder given: its run.json, and the
// new-faults.json its review writes (rules/ci-e2e.md).

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync, execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { loadSituations } from "./lib/situations.mjs";
import { situationsOfRun } from "./lib/situationsLive.mjs";
import { reportRows, longHaulRow, renderSituationsReport } from "./lib/situationsReport.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../..");
const LIST = loadSituations();
const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : null; };
const readIf = (file) => (file && fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : null);
const newest = (dir, prefix) => (fs.existsSync(dir) ? fs.readdirSync(dir).filter(d => d.startsWith(prefix)).sort().at(-1) ?? null : null);

// Depth 1: the situation tests, as npm test runs them.
const tests = [...new Set(LIST.situations.map(s => s.depths?.["1"]).filter(d => d && !/^(owed|none)\b/.test(d)))];
const out = path.join(os.tmpdir(), `situations-depth1-${process.pid}.json`);
spawnSync(process.execPath, [path.join(ROOT, "node_modules", "vitest", "vitest.mjs"), "run", "--reporter=json", `--outputFile=${out}`, ...tests],
  { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "ignore", "ignore"] });
const vitest = readIf(out) ?? { testResults: [] };
const depth1 = {};
for (const f of vitest.testResults ?? []) {
  const rel = path.relative(ROOT, f.name);
  const failed = (f.assertionResults ?? []).filter(t => t.status === "failed").map(t => t.title);
  depth1[rel] = { passed: f.status === "passed" && !failed.length, failed };
}

// Depth 2: the newest kept askings.
const runs = path.join(HERE, "situations", "runs");
const depth2Run = newest(runs, "situations-live-");
const depth2 = depth2Run ? readIf(path.join(runs, depth2Run, "results.json"))?.results ?? null : null;

// Depth 3: the suite's summary, each scenario's situations read again from its
// run's evidence (replay.json, observer.json) with the list and the charter as
// they are now — a check changed since the run is scored again, no call made.
// A scenario whose run kept no evidence keeps the summary's own read.
const explore = path.join(HERE, "artifacts", "explore");
const suiteDir = arg("--suite") ?? (newest(explore, "suite-scenarios-live-") ? path.join(explore, newest(explore, "suite-scenarios-live-")) : null);
const summary = suiteDir ? readIf(path.join(suiteDir, "summary.json")) : null;
const depth3 = summary ? { ...summary, results: (summary.results ?? []).map((r) => {
  const out = path.join(suiteDir, r.name);
  const recording = readIf(path.join(out, "replay.json"))?.recording ?? null;
  if (!recording) return r;
  const charter = readIf(path.join(HERE, "charters", `${r.name}.json`));
  return { ...r, situations: situationsOfRun(charter?.situations, { recording, marks: readIf(path.join(out, "observer.json"))?.marks ?? [] }, LIST) };
}) } : null;

const rows = reportRows(LIST, { depth1, depth2, depth3 });

// The long haul, and of its new faults how many these depths flagged beforehand.
const lh = arg("--long-haul");
const longHaul = lh ? longHaulRow({ name: path.basename(lh), run: readIf(path.join(lh, "run.json")), faults: readIf(path.join(lh, "new-faults.json")), rows }) : null;

let commit = null;
try { commit = execFileSync("git", ["rev-parse", "--short", "HEAD"], { cwd: ROOT, encoding: "utf8" }).trim(); } catch { commit = null; }
const meta = { round: arg("--round"), commit, depth2Run, depth3Run: suiteDir ? path.basename(suiteDir) : null };
const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\..*$/, "").replace("T", "-");
const dir = path.join(HERE, "situations", "reports");
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, `report-${stamp}.json`), `${JSON.stringify({ meta, rows, longHaul }, null, 1)}\n`);
fs.writeFileSync(path.join(dir, `report-${stamp}.md`), renderSituationsReport(rows, { longHaul, meta }));
console.log(`situations: the report is ${path.relative(process.cwd(), path.join(dir, `report-${stamp}.md`))}`);
