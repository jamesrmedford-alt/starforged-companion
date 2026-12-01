// The rule inventory (issue #410, change 1): every kind of line the narrator
// is given, what holds a narration to it, and what the kept runs show.
//
// Read from three places and nowhere else: the code (a kind's class, and
// whether a check exists for it), the kept long hauls' recordings (how often
// the kind's line was sent), and the reviews' labels (judges/set.json: the
// breaches a review found). What a reader decided for the kinds no code reads
// is rules/inventory.json. Pure but for the reading of those files.

import fs from "node:fs";
import path from "node:path";
import { OBLIGATION_KINDS } from "../../../../src/moves/contracts/obligations.js";
import { CERTAIN_CHECKS, FLOOR_CHECKS, judgeIsAsked } from "../../../../src/moves/contracts/checks.js";

export const DISPOSITIONS = Object.freeze(["check", "held-by", "carrier", "restated", "measured", "unreached"]);

/** A kind's class as its row declares it; a row whose class is by part reads "by part". */
export const classOf = (kind) => (typeof OBLIGATION_KINDS[kind]?.check === "string" ? OBLIGATION_KINDS[kind].check : "by part");

/** What reads a narration against a kind's line: the code, a judge that only logs, or nothing. */
export function readerOf(kind) {
  if (CERTAIN_CHECKS[kind]) return "code: asks again";
  if (FLOOR_CHECKS[kind]) return "code: a floor";
  const passes = ["judge", "audit"].filter(p => judgeIsAsked(kind, p));
  return passes.length ? `${passes.join(" and ")}: logs only` : "nothing";
}

/**
 * How often each kind's line was sent, a kept long haul: the narrator's
 * requests whose user message holds "- [kind] …".
 *
 * @param {string} explorations — test/ci/playwright/explorations
 * @returns {{ runs: string[], sent: Object<string, Object<string, number>> }}
 */
export function sentByRun(explorations) {
  const runs = fs.readdirSync(explorations).filter(d => /^long-haul-live-/.test(d) && fs.existsSync(path.join(explorations, d, "replay.json"))).sort();
  const sent = {};
  for (const run of runs) {
    const { recording } = JSON.parse(fs.readFileSync(path.join(explorations, run, "replay.json"), "utf8"));
    const count = {};
    for (const x of recording.exchanges ?? []) {
      if (!/^callNarratorAPI>/.test(x.kind ?? "")) continue;
      const user = typeof x.user === "string" ? x.user : JSON.stringify(x.user ?? "");
      for (const kind of Object.keys(OBLIGATION_KINDS)) {
        if (new RegExp(`^\\s*-\\s*\\[${kind}\\]`, "m").test(user)) count[kind] = (count[kind] ?? 0) + 1;
      }
    }
    sent[run] = count;
  }
  return { runs, sent };
}

/** The breaches the reviews labelled, a kind (judges/set.json: `breach: true`; a seeded one is not counted). */
export function labelledBreaches(set) {
  const out = {};
  for (const l of set?.labels ?? []) if (l.breach === true && OBLIGATION_KINDS[l.line]) out[l.line] = (out[l.line] ?? 0) + 1;
  return out;
}

/**
 * The inventory's rows, a kind a row, in the code's order.
 *
 * @param {{ inventory: Object, explorations: string, set: Object }} input
 * @returns {{ runs: string[], rows: Array<Object> }}
 */
export function inventoryRows({ inventory, explorations, set }) {
  const { runs, sent } = sentByRun(explorations);
  const breaches = labelledBreaches(set);
  const rows = Object.keys(OBLIGATION_KINDS).map((kind) => {
    const row = inventory.kinds?.[kind] ?? {};
    const byRun = runs.map(r => sent[r][kind] ?? 0);
    return { kind, class: classOf(kind), reader: readerOf(kind), sent: byRun.reduce((a, b) => a + b, 0), runsSent: byRun.filter(n => n > 0).length,
      byRun, breaches: breaches[kind] ?? 0, disposition: row.disposition ?? null, by: row.by ?? null, elsewhere: row.elsewhere ?? null, measure: row.measure ?? null,
      seen: row.seen ?? "", tried: row.tried ?? "", next: row.next ?? "" };
  });
  return { runs, rows };
}

const cell = (s) => String(s ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ");

/** The kept table (explorations/rule-inventory.md). */
export function inventoryDoc({ inventory, runs, rows }) {
  const count = (d) => rows.filter(r => r.disposition === d).length;
  const unread = rows.filter(r => r.disposition !== "check");
  const short = (r) => r.replace("long-haul-live-", "");
  return [
    "# The narrator's rules: what holds each one",
    "",
    "Made by `node test/ci/playwright/rule-inventory.mjs --write` from the code, the kept long hauls and the reviews' labels; do not edit it.",
    "What a reader decided for the kinds no code reads is `test/ci/playwright/rules/inventory.json` (issue #410, change 1).",
    "",
    `${rows.length} kinds of line. A check in code reads ${count("check")}. Of the other ${unread.length}: ${count("held-by")} is read by another kind's check, `
      + `${count("carrier")} are the only place their request says a fact, ${count("restated")} say again what the request says elsewhere, `
      + `${count("measured")} ${count("measured") === 1 ? "is" : "are"} kept on a measure, and ${count("unreached")} were sent in no kept run.`,
    "",
    ...Object.entries(inventory.dispositions ?? {}).map(([k, v]) => `- **${k}** — ${v}`),
    "",
    `Measured ${inventory.measuredAt}.`,
    "",
    "## The kinds no check in code reads",
    "",
    "| Kind | Class | Read by | Sent (runs) | Breaches labelled | What holds it | Seen | A check tried | Next |",
    "|---|---|---|---|---|---|---|---|---|",
    ...unread.map(r => `| [${r.kind}] | ${r.class} | ${r.reader} | ${r.sent} (${r.runsSent}) | ${r.breaches} | ${cell(r.disposition)}${r.by ? `: [${r.by}]` : ""}${r.elsewhere ? ` — ${cell(r.elsewhere)}` : ""}${r.measure ? ` — \`measures/${cell(r.measure)}\`` : ""} | ${cell(r.seen)} | ${cell(r.tried)} | ${cell(r.next)} |`),
    "",
    "## The kinds a check in code reads",
    "",
    "| Kind | Class | Read by | Sent (runs) | Breaches labelled |",
    "|---|---|---|---|---|",
    ...rows.filter(r => r.disposition === "check").map(r => `| [${r.kind}] | ${r.class} | ${r.reader} | ${r.sent} (${r.runsSent}) | ${r.breaches} |`),
    "",
    "## Sent, run by run",
    "",
    `| Kind | ${runs.map(short).join(" | ")} |`,
    `|---|${runs.map(() => "---").join("|")}|`,
    ...rows.map(r => `| [${r.kind}] | ${r.byRun.join(" | ")} |`),
    "",
    "A run before 20261125-164201 sent its lines without a kind's tag, so its row of noughts says nothing. \"Breaches labelled\" counts the reviews' labels",
    "(`judges/set.json`, rounds 1 to 9), a seeded breach not among them; a kind the reviews never labelled reads 0.",
    "",
  ].join("\n");
}
