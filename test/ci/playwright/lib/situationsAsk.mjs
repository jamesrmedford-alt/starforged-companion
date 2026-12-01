// Depth 2 of the situations (issue #405): a situation's narrator request,
// asked K times of the live narrator with no Foundry, and each reply held in
// code to
//
//   - the situation's own checks a reply can be read for (its prose and fact
//     block views — lib/situations.mjs; the request's own checks are depth
//     1's and 3's: it is the same request every asking),
//   - the module's certain checks, on the lines the request was given — read
//     back from its obligations block as the judges' set reads a kept run's
//     (lib/judges.mjs recordedLines, asBuiltNow),
//   - the fact block's shape (sidecarParser.js extractSidecar), or its absence
//     where the request asks for none (an `@scene` answer).
//
// A check is held at the bar (D2, as recommended): four of five askings.
// The judges are measured the same way (SITUATIONS_JUDGES): the pre-post
// judge and the audit on each live reply, and K times on the kept run's own
// reply for the beat — the reply that broke in play.
//
// Pure but for the module's code it runs: requests and replies in, scores out.

import { checksAt, evaluate, showsKnown, askedBeats } from "./situations.mjs";
import { recordedLines, asBuiltNow, contextOf, offeredIn, moveIdOf } from "./judges.mjs";
import { certainViolations } from "../../../../src/moves/contracts/checks.js";
import { extractSidecar } from "../../../../src/factContinuity/sidecarParser.js";

/** The bar a check is held at (D2): `held` of `askings`. */
export const BAR = Object.freeze({ askings: 5, held: 4 });

/** Whether `k` of `n` holds at the bar: four of five, scaled for another K. */
export const heldAt = (k, n) => n > 0 && k / n >= BAR.held / BAR.askings;

const textOf = (content) => (typeof content === "string" ? content
  : Array.isArray(content) ? content.map(p => p?.text ?? "").join("\n") : "");

/** A request body's user message. */
export function userOf(body) {
  return (body?.messages ?? []).filter(m => m?.role === "user").map(m => textOf(m.content)).join("\n");
}

/** A reply's text. */
export function replyTextOf(reply) {
  return (reply?.content ?? []).filter(c => c?.type === "text" || c?.text !== undefined).map(c => c?.text ?? "").join("");
}

/**
 * A reply read as the views see it: the prose, and the fact block as the
 * narrator wrote it (its fenced JSON, or null).
 */
export function replyViews(raw) {
  const text = String(raw ?? "");
  const { prose, sidecar } = extractSidecar(text);
  const fence = /```(?:json)?\s*\n([\s\S]*?)\n```/i.exec(text);
  return { prose: String(prose ?? "").trim(), facts: sidecar ? (fence ? fence[1] : JSON.stringify(sidecar, null, 2)) : null, sidecar };
}

/**
 * Whether a request asks for a fact block. Every narration does; an `@scene`
 * answer is told to write none (narratorPrompt.js ANSWER_BLOCK: "## ANSWER
 * NOW … Write no JSON block."), and its reply is held to that; the session
 * summary is asked for its sentences as a JSON list and no fact block
 * (summaryView.js SESSION_SUMMARY_SYSTEM_PROMPT: "Reply with JSON only: [{"text"…").
 */
export function asksForFactBlock(body) {
  const text = `${textOf(body?.system)}\n${userOf(body)}`;
  return !/^## ANSWER NOW\n[\s\S]*?Write no JSON block\./m.test(text) && !/^Reply with JSON only: \[\{"text"/m.test(text);
}

/**
 * Whether a request asks for its reply as a JSON list and nothing else — the
 * session summary's and the recap's ("Reply with JSON only: [{"text"…").
 */
export function asksForJsonList(body) {
  return /^Reply with JSON only: \[\{"text"/m.test(`${textOf(body?.system)}\n${userOf(body)}`);
}

/**
 * A reply to such a request as the module reads it (recapView.js replyJson,
 * which takes the fences off): a list wrapped whole in a code fence is that
 * list. The depth-2 run of 2026-12-01 had two of five summaries fenced, each
 * a list the module reads, and scored them as fact blocks nobody asked for.
 * Any other reply is returned as it is.
 */
export function listReplyOf(raw) {
  const text = String(raw ?? "");
  return /^\s*```(?:json)?\s*\n(\[[\s\S]*\])\s*\n```\s*$/i.exec(text)?.[1] ?? text;
}

/**
 * The fact block's shape, as the request asks for it: parsed, an object, and
 * each list it carries a list — or, where the request asks for none
 * (`wanted: false`), none. `{ ok, why }`.
 */
export function factBlockShape(raw, { wanted = true } = {}) {
  if (!wanted) {
    const text = String(raw ?? "");
    return extractSidecar(text).sidecar || /```json/i.test(text)
      ? { ok: false, why: "a fact block where the request asks for none" } : { ok: true, why: null };
  }
  const { sidecar, parseError } = extractSidecar(String(raw ?? ""));
  if (!sidecar || typeof sidecar !== "object") return { ok: false, why: parseError ? `unparsed: ${parseError}` : "no fact block" };
  const notLists = ["newTruths", "stateChanges", "reveals", "plans"].filter(k => sidecar[k] !== undefined && !Array.isArray(sidecar[k]));
  if (notLists.length) return { ok: false, why: `not a list: ${notLists.join(", ")}` };
  if (sidecar.sceneFrame !== undefined && (typeof sidecar.sceneFrame !== "object" || sidecar.sceneFrame === null)) return { ok: false, why: "sceneFrame is not an object" };
  return { ok: true, why: null };
}

/**
 * A reply as the judges' set holds a narration (lib/judges.mjs buildSet): its
 * text, the lines its request was given, their context, and whether it was
 * offered a move.
 */
export function entryOf(body, raw, id = "situation") {
  const user = userOf(body);
  const recorded = recordedLines(user);
  const ctx = { ...contextOf(recorded), moveId: moveIdOf(user) };
  return { id, raw: String(raw ?? ""), lines: recorded.map(o => asBuiltNow(o, ctx)), ctx, offer: offeredIn(user), labels: {}, seeded: false };
}

/** The module's certain checks a reply breaks, by kind (checks.js certainViolations). */
export function moduleBreaches(body, raw) {
  const entry = entryOf(body, raw);
  const { prose, sidecar } = replyViews(raw);
  return [...new Set(certainViolations(prose, entry.lines, { sidecar, ctx: entry.ctx }).map(v => v.tag))].sort();
}

/** One asking of a situation's beat, scored: each depth-2 check read on that beat, the module's breaches, the shape. */
export function scoreAsking(sit, beat, body, asked) {
  // A reply asked for as a JSON list is read as the module reads it: its fence off.
  const raw = asksForJsonList(body) ? listReplyOf(asked) : asked;
  const v = replyViews(raw);
  const views = { prose: { [beat]: v.prose }, facts: { [beat]: v.facts } };
  const checks = checksAt(sit, 2).filter(c => c.beat === beat).map((c) => {
    const r = evaluate(c, views, sit.values);
    // A known check failing as its fault does (`knownShows`) is the fault shown; failing otherwise, broken.
    return { id: c.id, ok: r.ok, known: c.known ?? null, ...(c.known ? { shown: showsKnown(c, r, sit.values) } : {}) };
  });
  return { checks, breaches: moduleBreaches(body, raw), shape: factBlockShape(raw, { wanted: asksForFactBlock(body) }).ok };
}

/**
 * A run's results from its askings (each `{ situation, beat, n, body, reply }`
 * — the body is the kept export's): per situation and asked beat, each
 * check's k of K, the module's breaches by kind (askings that broke it), and
 * the fact block's shape — each held at the bar.
 *
 * @param {Object} list — situations/list.json
 * @param {Array<Object>} askings
 * @param {(situation: string, beat: string) => Object} bodyOf — the request body asked
 * @returns {Object<string, Object<string, Object>>}
 */
export function scoreRun(list, askings, bodyOf) {
  const out = {};
  for (const sit of list.situations ?? []) {
    for (const beat of askedBeats(sit)) {
      const mine = askings.filter(a => a.situation === sit.id && a.beat === beat);
      if (!mine.length) continue;
      const K = mine.length;
      const scored = mine.map(a => scoreAsking(sit, beat, bodyOf(sit.id, beat), replyTextOf(a.reply)));
      const checks = {};
      for (const c of scored[0].checks) {
        const k = scored.filter(s => s.checks.find(x => x.id === c.id)?.ok).length;
        const shown = c.known ? scored.filter(s => s.checks.find(x => x.id === c.id)?.shown).length : 0;
        checks[c.id] = { k, K, held: heldAt(k, K), ...(c.known ? { known: c.known, shown, other: K - k - shown } : {}) };
      }
      const breaches = {};
      for (const s of scored) for (const tag of s.breaches) breaches[tag] = (breaches[tag] ?? 0) + 1;
      const shape = scored.filter(s => s.shape).length;
      (out[sit.id] ??= {})[beat] = {
        K, checks,
        module: Object.fromEntries(Object.entries(breaches).sort().map(([tag, n]) => [tag, { broke: n, K, held: heldAt(K - n, K) }])),
        shape: { k: shape, K, held: heldAt(shape, K) },
      };
    }
  }
  return out;
}

/**
 * What a pass flagged, each kind with the narration's words it quoted — so a
 * flag can be read back against the reply it came from (the verdict's `n`).
 *
 * @param {"judge"|"audit"} pass
 * @param {{ violations?: Array<{ tag: string, quote?: string }>, findings?: Array<Object> }} v — judgePass's or auditPass's verdict
 */
export function flaggedQuotes(pass, v) {
  if (pass === "judge") return (v?.violations ?? []).map(x => ({ kind: x.tag, quote: x.quote ?? null }));
  return (v?.findings ?? []).filter(c => c?.kind === "obligation" && c.confidence === "high" && c.obligationKind)
    .map(c => ({ kind: c.obligationKind, quote: c.evidence ?? c.quote ?? null }));
}

/**
 * The judges' results (SITUATIONS_JUDGES): per situation and beat, for the
 * live replies and for the kept reply asked K times, each pass's flags by
 * kind — how many of its askings flagged it — and each flag's asking number
 * and quote (`quotes`), so a flag can be read back.
 *
 * @param {Array<{ situation: string, beat: string, on: "live"|"kept", pass: "judge"|"audit", flagged: string[], error?: string|null }>} verdicts
 */
export function scoreJudges(verdicts) {
  const out = {};
  for (const v of verdicts) {
    const at = ((out[v.situation] ??= {})[v.beat] ??= {});
    const cell = ((at[v.pass] ??= {})[v.on] ??= { asked: 0, errors: 0, flagged: {} });
    cell.asked += 1;
    if (v.error) cell.errors += 1;
    for (const kind of v.flagged ?? []) cell.flagged[kind] = (cell.flagged[kind] ?? 0) + 1;
    // Each flag with the asking it came from and the words it quoted (a run kept before these were kept has none).
    for (const q of v.quotes ?? []) (cell.quotes ??= []).push({ n: v.n ?? null, kind: q.kind, quote: q.quote ?? null });
  }
  return out;
}

/** The run's report, a table a row per situation and beat. */
export function renderAskReport(results, judges, meta) {
  const rows = [];
  for (const [sit, beats] of Object.entries(results)) {
    for (const [beat, r] of Object.entries(beats)) {
      const checks = Object.entries(r.checks).map(([id, c]) => `${id.replace(`${sit}.`, "")} ${c.k}/${c.K}${c.known ? ` (known ${c.known}: shown ${c.shown ?? "?"}, other ${c.other ?? "?"})` : ""}${c.held || (c.known && !c.other) ? "" : " ✗"}`).join("; ") || "—";
      const module = Object.entries(r.module).map(([tag, m]) => `[${tag}] broke ${m.broke}/${m.K}${m.held ? "" : " ✗"}`).join("; ") || "none broke";
      rows.push(`| ${sit} | ${beat} | ${checks} | ${module} | ${r.shape.k}/${r.shape.K}${r.shape.held ? "" : " ✗"} |`);
    }
  }
  const lines = [
    `# Situations, depth 2 — ${meta.runId}`, "",
    `${meta.asks} askings a beat, held at four of five (D2). ${meta.calls} narrator calls, $${Number(meta.usd ?? 0).toFixed(4)}${meta.judgeCalls ? `; ${meta.judgeCalls} judge and audit calls` : ""}. At ${meta.commit ?? "an unknown commit"}.`, "",
    "| Situation | Beat | Its checks (held k of K) | The module's checks | Fact block |", "| --- | --- | --- | --- | --- |", ...rows,
  ];
  if (judges && Object.keys(judges).length) {
    lines.push("", "## The judges, on the same beats", "", "| Situation | Beat | Pass | On | Asked | Flagged |", "| --- | --- | --- | --- | --- | --- |");
    const quoted = [];
    for (const [sit, beats] of Object.entries(judges)) for (const [beat, passes] of Object.entries(beats)) for (const [pass, ons] of Object.entries(passes)) for (const [on, c] of Object.entries(ons)) {
      lines.push(`| ${sit} | ${beat} | ${pass} | ${on} | ${c.asked}${c.errors ? ` (${c.errors} errors)` : ""} | ${Object.entries(c.flagged).map(([k, n]) => `[${k}] ${n}`).join(", ") || "none"} |`);
      for (const q of c.quotes ?? []) quoted.push(`- ${sit}@${beat}, ${pass}, ${on} #${q.n ?? "?"} [${q.kind}]: ${q.quote ? `"${String(q.quote).replace(/\s+/g, " ").slice(0, 200)}"` : "(no quote)"}`);
    }
    if (quoted.length) lines.push("", "Each flag, with the asking it came from and the words it quoted:", "", ...quoted);
  }
  return `${lines.join("\n")}\n`;
}
