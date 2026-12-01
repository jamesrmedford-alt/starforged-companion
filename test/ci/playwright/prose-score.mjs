#!/usr/bin/env node
/**
 * STARFORGED COMPANION
 * test/ci/playwright/prose-score.mjs — the prose scorecard over the kept long hauls (issue #410, change 4)
 *
 *   node test/ci/playwright/prose-score.mjs            print the table for every kept long haul
 *   node test/ci/playwright/prose-score.mjs --write    and write explorations/prose-scorecard.md
 *   node test/ci/playwright/prose-score.mjs <folder>…  only these kept runs (names under explorations/)
 *
 * No Foundry, no key, no call: it reads each kept run's replay.json and
 * transcript.md. Run it with --write whenever a long haul is kept, or a
 * measure in lib/proseScore.mjs changes — tests/unit/proseScore.test.js holds
 * the kept file to what this writes.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { proseScoreOf, proseScoreTable, proseScorecardDoc } from "./lib/proseScore.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const EXPLORATIONS = path.join(HERE, "explorations");
export const KEPT_SCORECARD = path.join(EXPLORATIONS, "prose-scorecard.md");

/** The kept long hauls, oldest first. */
export const keptLongHauls = () => fs.readdirSync(EXPLORATIONS).filter(d => /^long-haul-live-\d{8}-\d{4,6}$/.test(d)).sort();

/** One kept run's row: its folder, its commit and its score. */
export function scoreOfKeptRun(run) {
  const dir = path.join(EXPLORATIONS, run);
  const replay = JSON.parse(fs.readFileSync(path.join(dir, "replay.json"), "utf8"));
  const read = (name) => (fs.existsSync(path.join(dir, name)) ? fs.readFileSync(path.join(dir, name), "utf8") : "");
  let commit = null;
  try { commit = JSON.parse(read("run.json") || "{}").commit ?? null; } catch { commit = null; }
  // What a charter says of scoring is the checks': its facts are read as the charter has them now (rescore.mjs's rule).
  const nowFile = path.join(HERE, "charters", `${replay.charter?.name}.json`);
  const facts = fs.existsSync(nowFile) ? JSON.parse(fs.readFileSync(nowFile, "utf8")).facts ?? null : null;
  return { run, commit, score: proseScoreOf({ recording: replay.recording, charter: replay.charter, actions: replay.actions, transcript: read("transcript.md"), facts, expected: replay.expected ?? null }) };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const named = args.filter(a => !a.startsWith("--"));
  const rows = (named.length ? named : keptLongHauls()).map(scoreOfKeptRun);
  if (args.includes("--write")) {
    if (named.length) { console.error("prose-score: --write scores every kept long haul; name no run with it."); process.exit(1); }
    fs.writeFileSync(KEPT_SCORECARD, proseScorecardDoc(rows));
    console.log(`prose-score: ${rows.length} kept long hauls written to ${path.relative(process.cwd(), KEPT_SCORECARD)}.`);
  } else {
    console.log(proseScoreTable(rows));
  }
}
