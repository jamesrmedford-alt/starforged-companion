// Proof that a situation's check can fail (issue #405's review: depth 1 had
// its defect patches; nothing showed a depth-2 or depth-3 check failing on a
// breach, and three "held" results were not). Each check read at depth 2 or
// 3 names, in `failsOn`, samples it must fail on:
//
//   { run, step, kind, user? }          a kept exchange — explorations/<run>/
//                                       (a kept suite's scenario is
//                                       "<suite>/<scenario>"): its request,
//                                       its reply's prose or fact block, the
//                                       observer's record after its step, or
//                                       the recap's source; `user`, a pattern
//                                       its user message holds, where one
//                                       step made two calls of a kind
//   { askings, situation, beat, n }     a kept depth-2 asking's reply
//                                       (situations/runs/<askings>/)
//   { request, beat }                   a request depth 1 built and exported
//                                       (situations/requests/<request>.json) —
//                                       the module's own, a real breach where
//                                       a known fault is still open
//
// each with, optionally,
//
//   edit    [{ from, to }]  a seeded breach: the sample edited by hand (every
//           occurrence of `from`); the check must hold on the sample as kept
//           and fail on it edited — the judges' set seeds breaches so
//   values  "live" — the situation's liveValues over its values (a live run's
//           names); or an object over its values. Default: its values (the
//           kept run's names).
//
// A real breach is preferred to a seeded one; "none: <why>" where neither
// can be had. Pure but for its reads of the kept files.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { evaluate, VIEWS, AFTER_ALL } from "./situations.mjs";
import { requestOfExchange, replyOfExchange, recordOfTable, pendingDraftsAt } from "./situationsLive.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const EXPLORATIONS = path.resolve(HERE, "../explorations");
export const ASKINGS = path.resolve(HERE, "../situations/runs");
export const REQUESTS = path.resolve(HERE, "../situations/requests");

const cache = new Map();
function readJson(file) {
  if (!cache.has(file)) cache.set(file, fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : null);
  return cache.get(file);
}

const lastSegment = (kind) => String(kind ?? "").split(">").at(-1);

/** A reply's prose and fact block, as the views read them. */
function replyParts(raw) {
  const reply = String(raw ?? "");
  const fence = /```(?:json)?\s*\n([\s\S]*?)\n```/i.exec(reply);
  return { prose: (fence ? reply.slice(0, fence.index) : reply).trim(), facts: fence ? fence[1] : null };
}

/**
 * The text a check reads from one sample, as kept (before any edit), or null
 * with why when the sample does not have it.
 *
 * @returns {{ text: string|null, why: string|null }}
 */
export function sampleText(check, sample) {
  if (sample?.request) {
    // A request depth 1 built and exported (situations/requests/<id>.json): the module's own request, a real breach where it still fails.
    const kept = readJson(path.join(REQUESTS, `${sample.request}.json`));
    const body = kept?.beats?.[sample.beat]?.body;
    if (!body) return { text: null, why: `no exported request for ${sample.request}@${sample.beat}` };
    if (check.view !== "request") return { text: null, why: `an exported request has no ${check.view} view` };
    const textOf = (c) => (typeof c === "string" ? c : Array.isArray(c) ? c.map(p => p?.text ?? "").join("") : "");
    const system = Array.isArray(body.system) ? body.system.map(b => b?.text ?? "").join("") : String(body.system ?? "");
    const user = (body.messages ?? []).filter(m => m?.role === "user").map(m => textOf(m.content)).join("\n");
    return { text: `${system}\n\n${user}`, why: null };
  }
  if (sample?.askings) {
    const kept = readJson(path.join(ASKINGS, sample.askings, "askings.json"));
    const a = kept?.askings?.find(x => x.situation === sample.situation && x.beat === sample.beat && x.n === sample.n);
    if (!a) return { text: null, why: `no asking ${sample.situation}@${sample.beat} #${sample.n} in ${sample.askings}` };
    const raw = (a.reply?.content ?? []).map(c => c?.text ?? "").join("");
    if (check.view === "prose" || check.view === "facts") return { text: replyParts(raw)[check.view], why: null };
    return { text: null, why: `an asking has no ${check.view} view` };
  }
  const dir = path.join(EXPLORATIONS, sample.run ?? "");
  const recording = readJson(path.join(dir, "replay.json"))?.recording;
  if (!recording) return { text: null, why: `no kept recording at explorations/${sample.run}` };
  // `user`: a pattern its user message holds, where one step made two calls of a kind (a session's spotlight and its opening).
  const x = (recording.exchanges ?? []).find(e => e.step === sample.step && (e.kind === sample.kind || lastSegment(e.kind) === lastSegment(sample.kind))
    && (!sample.user || new RegExp(sample.user, "m").test(String(e.user ?? ""))));
  if (!x) return { text: null, why: `no exchange ${sample.step} ${sample.kind} in ${sample.run}` };
  switch (check.view) {
    case "request": return { text: requestOfExchange(recording, x), why: null };
    case "prose": case "facts": return { text: replyParts(replyOfExchange(x))[check.view], why: null };
    case "recap": return { text: String(x.user ?? ""), why: null };
    case "record": {
      const marks = readJson(path.join(dir, "observer.json"))?.marks ?? [];
      let at = -1;
      for (let i = marks.length - 1; i >= 0 && at < 0; i -= 1) if (marks[i]?.step === sample.step && marks[i].table) at = i;
      return at >= 0 ? { text: recordOfTable(marks[at].table, pendingDraftsAt(marks, at)), why: null } : { text: null, why: `no observer mark at ${sample.step} in ${sample.run}` };
    }
    default: return { text: null, why: `no view ${check.view}` };
  }
}

/** The views a check reads, holding one text for its beat. */
function viewsWith(check, text) {
  const byBeat = VIEWS[check.view]?.byBeat;
  if (byBeat === true) return { [check.view]: { [check.beat]: text } };
  if (byBeat === "after") return { [check.view]: { [check.beat ?? AFTER_ALL]: text, [AFTER_ALL]: text } };
  return { [check.view]: text };
}

function applyEdits(text, edits = []) {
  let out = text;
  for (const e of edits) {
    if (!out.includes(e.from)) throw new Error(`the edit's "${e.from.slice(0, 60)}" is not in the sample`);
    out = out.split(e.from).join(e.to);
  }
  return out;
}

/**
 * One sample's proof: whether the check fails on it — and, for a seeded
 * breach, whether it holds on the sample as kept (the edit is what breaks it).
 *
 * @returns {{ fails: boolean, holdsAsKept: boolean|null, detail: string|null, why: string|null }}
 */
export function proveFails(sit, check, sample) {
  const values = sample?.values === "live"
    ? { ...(sit.values ?? {}), ...Object.fromEntries(Object.entries(sit.liveValues ?? {}).filter(([, v]) => typeof v === "string")) }
    : { ...(sit.values ?? {}), ...(sample?.values && typeof sample.values === "object" ? sample.values : {}) };
  const { text, why } = sampleText(check, sample);
  if (text === null || text === undefined) return { fails: false, holdsAsKept: null, detail: null, why: why ?? "the sample has no text for the check's view" };
  let edited;
  try { edited = applyEdits(text, sample.edit ?? []); } catch (err) { return { fails: false, holdsAsKept: null, detail: null, why: err.message }; }
  const r = evaluate(check, viewsWith(check, edited), values);
  const asKept = sample.edit?.length ? evaluate(check, viewsWith(check, text), values).ok : null;
  return { fails: !r.ok, holdsAsKept: asKept, detail: r.detail, why: null };
}
