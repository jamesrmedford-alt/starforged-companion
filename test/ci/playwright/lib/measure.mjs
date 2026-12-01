// A measure of a change to what the narrator is sent (issue #410, change 3,
// D5): kept requests asked again under arms — as sent, and with an edit —
// each arm K times, every reply kept and read.
//
// A fix to what the narrator writes is proved before it is built: on at
// least three kept samples from rounds it was not written from, fifteen
// askings an arm, merged only if the fault rate falls. This is the pure half:
// a sample's request as the module sent it, an arm's edits, a reply's
// readings and the table of rates. measure.mjs asks.

import fs from "node:fs";
import path from "node:path";
import { extractSidecar } from "../../../../src/factContinuity/sidecarParser.js";
import { thinkingOffFor } from "../../../../src/narration/thinking.js";

/** The fewest askings an arm, and the fewest samples, a measure may rest on (issue #410 D5). */
export const D5 = Object.freeze({ askings: 15, samples: 3 });

const text = (content) => (typeof content === "string" ? content : (content ?? []).map(c => c?.text ?? "").join(""));

/**
 * A sample's request, as the module sent it: an exported situation's body
 * (`{ situation, beat }` — situations/requests/<id>.json, exact), a body kept
 * with the measure (`{ body: "samples/<file>.json" }`, under `dir` — an
 * export changes when the fix it measured lands, so a measure that asked one
 * keeps it), or a kept run's recorded call (`{ run, step, kind }` — its user
 * message and its system prompt put back together from the recording's
 * store; a run kept before issue #402's change 6 holds no prompts and cannot
 * be asked).
 *
 * @param {Object} sample
 * @param {{ root: string, dir?: string }} at — test/ci/playwright, and the measure's own folder
 * @returns {{ model: string, system: string, user: string, maxTokens: number|null, body: Object|null }}
 */
export function requestOfSample(sample, { root, dir = null }) {
  if (sample.body) {
    const body = JSON.parse(fs.readFileSync(path.join(dir ?? root, sample.body), "utf8")).body ?? null;
    if (!body) throw new Error(`${sample.id}: ${sample.body} holds no body`);
    return { model: body.model, system: text(body.system), user: text(body.messages?.[0]?.content), maxTokens: body.max_tokens ?? null, body };
  }
  if (sample.situation) {
    const file = path.join(root, "situations", "requests", `${sample.situation}.json`);
    const body = JSON.parse(fs.readFileSync(file, "utf8")).beats?.[sample.beat]?.body ?? null;
    if (!body) throw new Error(`${sample.id}: ${sample.situation} has no exported request for beat "${sample.beat}"`);
    return { model: body.model, system: text(body.system), user: text(body.messages?.[0]?.content), maxTokens: body.max_tokens ?? null, body };
  }
  const file = path.join(root, "explorations", sample.run, "replay.json");
  const { recording } = JSON.parse(fs.readFileSync(file, "utf8"));
  const nth = sample.nth ?? 0;
  const x = (recording.exchanges ?? []).filter(e => e.step === sample.step && e.kind === sample.kind)[nth];
  if (!x) throw new Error(`${sample.id}: ${sample.run} holds no ${sample.kind} at ${sample.step}`);
  const store = recording.systemSections ?? {};
  const system = Array.isArray(x.system) ? x.system.map(id => store[id] ?? "").join("\n") : "";
  if (!system) throw new Error(`${sample.id}: ${sample.run} kept no system prompts — it cannot be asked as it was sent`);
  return { model: x.model, system, user: typeof x.user === "string" ? x.user : text(x.user), maxTokens: null, body: null };
}

/**
 * A request under an arm: each of the arm's edits made once. An edit names
 * where (`in`: "system" or "user"), the words it replaces (`from`, which must
 * be there exactly once — an arm that changes nothing is no arm) and what
 * replaces them (`to`); `sample` keeps an edit to one sample.
 *
 * @param {{ system: string, user: string }} request
 * @param {{ id: string, edits?: Array<{ in: "system"|"user", from: string, to: string, sample?: string }> }} arm
 * @param {string} sampleId
 * @returns {{ system: string, user: string }}
 */
export function underArm(request, arm, sampleId) {
  const out = { system: request.system, user: request.user };
  for (const e of arm.edits ?? []) {
    if (e.sample && e.sample !== sampleId) continue;
    if (e.in !== "system" && e.in !== "user") throw new Error(`arm ${arm.id}: an edit is "in" ${JSON.stringify(e.in)} — system or user`);
    const found = out[e.in].split(e.from).length - 1;
    if (found !== 1) throw new Error(`arm ${arm.id}, sample ${sampleId}: the ${e.in} message holds ${JSON.stringify(e.from.slice(0, 70))} ${found} times — an edit replaces what is there exactly once`);
    out[e.in] = out[e.in].replace(e.from, () => e.to);
  }
  return out;
}

/** The body asked: the sample's own exported body with the arm's text in it, or one made as the module makes it. */
export function bodyUnderArm(request, armed, { maxTokens = 16500 } = {}) {
  if (request.body) {
    const system = Array.isArray(request.body.system) && armed.system === request.system ? request.body.system
      : [{ type: "text", text: armed.system, cache_control: { type: "ephemeral" } }];
    return { ...request.body, system, messages: [{ role: "user", content: armed.user }] };
  }
  // As the module's narrator call is made (narrator.js callNarratorAPI): its ceiling, and no extended thinking.
  return { model: request.model, max_tokens: request.maxTokens ?? maxTokens,
    system: [{ type: "text", text: armed.system, cache_control: { type: "ephemeral" } }], messages: [{ role: "user", content: armed.user }],
    ...thinkingOffFor(request.model) };
}

const regexOf = (needle) => {
  const m = /^\/([\s\S]+)\/([a-z]*)$/.exec(String(needle ?? ""));
  if (!m) throw new Error(`a reading's needle is a /regular expression/: ${JSON.stringify(needle)}`);
  return new RegExp(m[1], m[2]);
};

/**
 * A reply read: each reading's needle held or lacked by the prose — the
 * narration's own words where `outside` is "speech" — or by the fact block as
 * the reply wrote it where `in` is "block" (what the narration recorded: a
 * plan decided, a person named present). A reading is a lead: the reply is
 * kept, and a rate is settled by reading the replies it rests on.
 *
 * @param {string} reply — the raw reply
 * @param {Array<{ id: string, holds?: string, lacks?: string, outside?: "speech", in?: "block" }>} reads
 * @returns {{ prose: string, block: boolean, reads: Object<string, boolean> }}
 */
export function readReply(reply, reads) {
  const { prose, sidecar } = extractSidecar(String(reply ?? ""));
  const whole = String(prose ?? "").trim();
  const out = {};
  // The fact block as the reply wrote it, for a reading of what it records (`in: "block"`).
  const written = /```json\s*([\s\S]*?)```/.exec(String(reply ?? ""))?.[1] ?? "";
  for (const r of reads ?? []) {
    const body = r.in === "block" ? written
      : r.outside === "speech" ? whole.replace(/"[^"\n]*"|“[^”\n]*”/g, " ") : whole;
    const found = regexOf(r.holds ?? r.lacks).test(body);
    out[r.id] = r.holds !== undefined ? found : !found;
  }
  return { prose: whole, block: !!sidecar, reads: out };
}

/** What is wrong with a spec, a line each; [] for none. */
export function specProblems(spec) {
  const problems = [];
  if (!/^[a-z0-9-]+$/.test(spec?.id ?? "")) problems.push("no id (lower case, digits and hyphens)");
  if (!Array.isArray(spec?.questions) || !spec.questions.length) problems.push("no questions — what the measure is to answer (rules/ci-e2e.md, the spending rules)");
  if (!(spec?.askings >= 1)) problems.push("no askings");
  const samples = new Set();
  for (const s of spec?.samples ?? []) {
    if (!s?.id || samples.has(s.id)) problems.push(`a sample with no id, or one used twice: ${JSON.stringify(s?.id)}`);
    samples.add(s?.id);
    if (!(s.situation && s.beat) && !(s.run && s.step && s.kind) && !s.body) problems.push(`sample ${s?.id}: neither a situation's beat, a kept body nor a kept run's call`);
  }
  if (!samples.size) problems.push("no samples");
  const arms = (spec?.arms ?? []).map(a => a?.id);
  if (arms.length < 2 || new Set(arms).size !== arms.length) problems.push("fewer than two arms, or an arm id used twice");
  if (!(spec?.arms ?? []).some(a => !(a.edits ?? []).length)) problems.push("no arm asks the request as it was sent");
  for (const a of spec?.arms ?? []) for (const e of a.edits ?? []) if (e.sample && !samples.has(e.sample)) problems.push(`arm ${a.id}: an edit for sample ${e.sample}, which the spec does not have`);
  if (!(spec?.reads ?? []).length) problems.push("no readings");
  for (const r of spec?.reads ?? []) {
    if ((r.holds === undefined) === (r.lacks === undefined)) problems.push(`reading ${r?.id}: one of holds or lacks`);
    else try { regexOf(r.holds ?? r.lacks); } catch (err) { problems.push(`reading ${r.id}: ${err.message}`); }
  }
  return problems;
}

/**
 * The rates: for each reading, arm and sample, how many replies it held in,
 * of how many asked.
 *
 * @param {Object} spec
 * @param {Array<{ sample: string, arm: string, reads: Object<string, boolean> }>} rows
 * @returns {Object<string, Object<string, Object<string, { k: number, n: number }>>>} reading → arm → sample (and "all")
 */
export function ratesOf(spec, rows) {
  const out = {};
  for (const r of spec.reads) {
    out[r.id] = {};
    for (const a of spec.arms) {
      const cell = { all: { k: 0, n: 0 } };
      for (const s of spec.samples) {
        const mine = rows.filter(x => x.arm === a.id && x.sample === s.id);
        cell[s.id] = { k: mine.filter(x => x.reads?.[r.id] === true).length, n: mine.length };
        cell.all.k += cell[s.id].k;
        cell.all.n += cell[s.id].n;
      }
      out[r.id][a.id] = cell;
    }
  }
  return out;
}

/** The measure's report: what was asked, the rates, and where the replies are. */
export function measureReport(spec, rows, { usd = 0 } = {}) {
  const rates = ratesOf(spec, rows);
  const cell = (c) => (c.n ? `${c.k} of ${c.n}` : "—");
  const short = spec.samples.length < D5.samples || spec.askings < D5.askings;
  const lines = [
    `# Measure: ${spec.id}`, "",
    ...spec.questions.map(q => `- ${q}`), "",
    `${spec.samples.length} sample(s), ${spec.arms.length} arms, ${spec.askings} askings an arm a sample; ${rows.length} replies kept (\`rows.jsonl\`); $${usd.toFixed(2)}.`,
    ...(short ? ["", `**Short of issue #410 D5** (at least ${D5.samples} kept samples from rounds the fix was not written from, ${D5.askings} askings an arm): read it as a lead.`] : []),
    "", "## Samples", "",
    ...spec.samples.map(s => `- \`${s.id}\` — ${s.body ? `the request kept with the measure (\`${s.body}\`)` : s.situation ? `situation ${s.situation}, beat ${s.beat}` : `${s.run}, ${s.step} (${s.kind.split(">").pop()})`}${s.why ? `: ${s.why}` : ""}`),
    "", "## Arms", "",
    ...spec.arms.map(a => `- \`${a.id}\` — ${a.what ?? ((a.edits ?? []).length ? `${a.edits.length} edit(s)` : "the request as it was sent")}`),
  ];
  for (const r of spec.reads) {
    lines.push("", `## ${r.id}: ${r.what ?? (r.holds !== undefined ? "the prose holds" : "the prose lacks")} \`${r.holds ?? r.lacks}\`${r.outside === "speech" ? " (outside quoted speech)" : ""}`, "",
      `| Arm | ${spec.samples.map(s => s.id).join(" | ")} | All |`, `|---|${spec.samples.map(() => "---").join("|")}|---|`,
      ...spec.arms.map(a => `| ${a.id} | ${spec.samples.map(s => cell(rates[r.id][a.id][s.id])).join(" | ")} | ${cell(rates[r.id][a.id].all)} |`));
  }
  lines.push("", "A reading is a word rule over the reply's prose: a lead. The rate a decision rests on is the one a reader gets from the kept replies.", "");
  return lines.join("\n");
}
