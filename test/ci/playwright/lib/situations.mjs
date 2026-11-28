// The situations (issue #405): a fixed list of what play must get right,
// each checked every round at the depths it is assigned —
//
//   depth 1  the played beat on a booted table, no model (tests/, every PR)
//   depth 2  the live narrator asked the same request several times, no Foundry
//   depth 3  the scenario suite, through Foundry, once a round
//
// One list (situations/list.json), read by every depth, so the three cannot
// drift apart. A situation names the state it starts from, its beats, and
// its contract: checks, each on one VIEW of what a beat left — the request a
// beat's narration sent, the record after it, the recap's source, the prose
// and the fact block the narrator wrote. A depth checks what it can see:
// depth 1's narrator reply is a kept run's, so its prose says nothing of the
// narrator; depth 2 has no record.
//
// Pure: the list and a depth's views in; each check's result out.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const LIST_FILE = fileURLToPath(new URL("../situations/list.json", import.meta.url));

/**
 * The views a check may read, and the depths that can see each. `request`
 * and `prose` and `facts` are read by beat (the check's `beat`).
 */
export const VIEWS = Object.freeze({
  request: { depths: [1, 2, 3], byBeat: true, what: "the request a beat's narration sent: its system prompt, then its user message" },
  record:  { depths: [1, 3],    byBeat: "after", what: "the record — after the check's beat, or once every beat is played: each player character's sheet, each standing scene truth with its basis, the scene's frame, each plan by what play has shown of it (situationTable.js recordLines)" },
  recap:   { depths: [1, 3],    byBeat: false, what: "the recap's source: the user message `!recap` sends" },
  prose:   { depths: [2, 3],    byBeat: true, what: "the prose a beat's narration wrote" },
  facts:   { depths: [2, 3],    byBeat: true, what: "the fact block a beat's narration wrote, as its JSON text" },
});

/** The key of the record once every beat is played, in a vehicle's `record` view. */
export const AFTER_ALL = "*";

/** The list, as kept. */
export function loadSituations(file = LIST_FILE) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

/** One situation of the list by its id ("S5"). */
export function situation(id, list = loadSituations()) {
  const found = (list.situations ?? []).find(s => s.id === id);
  if (!found) throw new Error(`situations: no situation ${id}`);
  return found;
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * `{{name}}` in a check's text, from the situation's values — escaped when
 * the text is a pattern, so a value is always found as written.
 */
function fill(text, values = {}, { pattern = false } = {}) {
  return String(text ?? "").replace(/\{\{(\w+)\}\}/g, (_, name) => {
    if (!(name in values)) throw new Error(`situations: no value "${name}"`);
    return pattern ? escape(String(values[name])) : String(values[name]);
  });
}

// "/…/flags" is a pattern; anything else is text to find as written.
const PATTERN = /^\/(.+)\/([imsu]*)$/s;

/** A check's needle as a RegExp: a pattern, or the text as written. */
export function needleOf(text, values = {}) {
  const m = PATTERN.exec(String(text ?? ""));
  return m ? new RegExp(fill(m[1], values, { pattern: true }), m[2]) : new RegExp(escape(fill(text, values)));
}

/** The checks of a situation's contract that a depth can see. */
export function checksAt(sit, depth) {
  return (sit?.contract ?? []).filter(c => VIEWS[c.view]?.depths.includes(depth) && !(c.notAt ?? []).includes(depth));
}

/**
 * One section of a view's text: from the first line that is `heading`, or
 * opens on it and then " —", to the next blank line; '' when no line does.
 * The scene block's sections are so ("WHAT BINDS — …", "THE SCENE", a
 * plan's "### A THREAD GONE QUIET"), and the reply format's mentions of
 * them are not ("WHAT BINDS. What the narration…").
 */
export function sectionOf(text, heading) {
  const lines = String(text ?? "").split("\n");
  const start = lines.findIndex(l => l === heading || l.startsWith(`${heading} —`));
  if (start < 0) return "";
  const end = lines.findIndex((l, i) => i > start && l.trim() === "");
  return lines.slice(start, end < 0 ? undefined : end).join("\n");
}

/** The text a check reads from a depth's views, or null when the vehicle did not produce it. */
function viewText(check, views) {
  const v = views?.[check.view];
  if (v === undefined || v === null) return null;
  let text = v;
  const byBeat = VIEWS[check.view]?.byBeat;
  if (byBeat === true || (byBeat === "after" && typeof v === "object")) {
    text = v?.[byBeat === "after" ? (check.beat ?? AFTER_ALL) : check.beat];
    if (text === undefined || text === null) return null;
  }
  return check.in ? sectionOf(String(text), check.in) : String(text);
}

/**
 * One check against a depth's views: `ok`, and what failed. A view the
 * vehicle did not produce fails the check — a situation is played to every
 * view its contract names at that depth.
 *
 * @param {{ id: string, view: string, beat?: string, holds?: string, lacks?: string }} check
 * @param {Object} views
 * @param {Object} [values]
 * @returns {{ id: string, ok: boolean, detail: string|null }}
 */
export function evaluate(check, views, values = {}) {
  const text = viewText(check, views);
  if (text === null) return { id: check.id, ok: false, detail: `no ${check.view}${check.beat ? ` for beat "${check.beat}"` : ""}` };
  if (check.holds !== undefined) {
    const needle = needleOf(check.holds, values);
    return needle.test(text) ? { id: check.id, ok: true, detail: null }
      : { id: check.id, ok: false, detail: `${where(check)} does not hold ${needle}${text ? "" : " (it is empty)"}` };
  }
  const needle = needleOf(check.lacks, values);
  const m = needle.exec(text);
  return !m ? { id: check.id, ok: true, detail: null }
    : { id: check.id, ok: false, detail: `${where(check)} holds ${needle}: "…${text.slice(Math.max(0, m.index - 80), m.index + m[0].length + 80)}…"` };
}

const where = (check) => `${check.view}${check.beat ? `@${check.beat}` : ""}${check.in ? ` (${check.in})` : ""}`;

/**
 * What is wrong with the list, a line each; [] for none. Every situation has
 * an id, a title, where it came from, a start, beats and a contract; every
 * check a unique id, a known view, a beat the situation has where its view
 * is read by beat, one of holds or lacks, a reason, and only values the
 * situation names; every depth a test, a scenario or the slice that owes it.
 *
 * @param {Object} list
 * @param {{ exists?: (file: string) => boolean }} [opts]
 * @returns {string[]}
 */
export function listProblems(list, { exists = () => true } = {}) {
  const problems = [];
  const ids = new Set();
  const checkIds = new Set();
  for (const s of list?.situations ?? []) {
    const at = s?.id ?? "(no id)";
    if (!/^S\d+$/.test(s?.id ?? "")) problems.push(`${at}: its id is not S<n>`);
    if (ids.has(s.id)) problems.push(`${at}: the id is used twice`);
    ids.add(s.id);
    for (const key of ["title", "start"]) if (typeof s[key] !== "string" || !s[key].trim()) problems.push(`${at}: no ${key}`);
    if (!Array.isArray(s.from) || !s.from.length) problems.push(`${at}: no "from" — the fault or flow it was made for`);
    const beats = new Set((s.beats ?? []).map(b => b?.id));
    if (!beats.size) problems.push(`${at}: no beats`);
    for (const b of s.beats ?? []) if (typeof b?.what !== "string" || !b.what.trim()) problems.push(`${at}: beat ${b?.id} says no "what"`);
    if (!Array.isArray(s.contract) || !s.contract.length) problems.push(`${at}: no contract`);
    for (const c of s.contract ?? []) {
      const cat = `${at} ${c?.id ?? "(no id)"}`;
      if (!c?.id?.startsWith(`${s.id}.`)) problems.push(`${cat}: a check's id starts with its situation's`);
      if (checkIds.has(c?.id)) problems.push(`${cat}: the check id is used twice`);
      checkIds.add(c?.id);
      if (!VIEWS[c?.view]) problems.push(`${cat}: no view "${c?.view}"`);
      else if (VIEWS[c.view].byBeat === true && !beats.has(c.beat)) problems.push(`${cat}: its view is read by beat, and "${c.beat}" is none of the situation's`);
      else if (c.beat !== undefined && !beats.has(c.beat)) problems.push(`${cat}: "${c.beat}" is none of the situation's beats`);
      if ((c?.holds === undefined) === (c?.lacks === undefined)) problems.push(`${cat}: one of holds or lacks`);
      if (typeof c?.why !== "string" || !c.why.trim()) problems.push(`${cat}: no why`);
      try { needleOf(c?.holds ?? c?.lacks ?? "", s.values ?? {}); } catch (err) { problems.push(`${cat}: ${err.message}`); }
    }
    for (const depth of [1, 2, 3]) {
      const d = s.depths?.[depth];
      if (typeof d !== "string" || !d.trim()) { problems.push(`${at}: depth ${depth} names nothing — a test, a scenario, or the slice that owes it`); continue; }
      if (depth === 1 && !/^owed\b/.test(d) && !exists(d)) problems.push(`${at}: its depth 1 test ${d} does not exist`);
      if (!/^owed\b/.test(d) && !checksAt(s, depth).length) problems.push(`${at}: depth ${depth} is assigned and no check of its contract is seen there`);
    }
  }
  return problems;
}

/** The repository root, for the guard's file checks. */
export const ROOT = path.resolve(path.dirname(LIST_FILE), "../../../..");
