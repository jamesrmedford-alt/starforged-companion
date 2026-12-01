// A charter's variants: small named patches over one base charter (issue
// #410, change 5, decision D7).
//
// The long haul stages some of what it then finds: an oracle asked about the
// sight the X-Card has just removed, a vow fulfilled at four boxes of ten, a
// Repair whose points nobody is asked to spend, lines that walk to someone at
// another station. Each of those is changed in a variant, and a round's one
// long haul plays one variant, in rotation.
//
// A variant is not a second charter. Twenty-seven beats copied four times
// drift apart — two stores of one fact is this repository's most persistent
// bug family — so a variant is a patch (`charters/<name>.variants.json`),
// composed over the base when the charter is loaded (loadCharter) and then
// held to what every charter is held to (lib/charter.mjs charterProblem).
// With no variant asked for, the charter is its file as it stands: nothing
// here touches it, so every kept run's replay still reproduces.
//
// A patch names beats by their id — a beat's id is its name for good, its
// number only where it stands now — and is a list of operations:
//
//   { "after": "<id>", "add": { …a beat… }, "rehearsal": [ …its entries… ] }
//   { "before": "<id>", "add": { … }, "rehearsal": [ … ] }
//       a new beat, under an id no beat has, beside the one named;
//   { "replace": "<id>", "with": { …a beat… }, "rehearsal": [ … ] }
//       another beat in that one's place, under a new id: a different beat
//       is not the old one renamed;
//   { "change": "<id>", "set": { "tell": "…", "dice.price": 65 }, "unset": [ "forced" ],
//     "reword": { "tell": [ { "from": "a phrase the base has", "to": "another" } ] }, "rehearsal": [ … ] }
//       the same beat reworded: fields set (one level down with a dot) or
//       taken away; a phrase of a field put another way without restating
//       the field — refused when the base no longer holds the phrase, or
//       holds it twice, so a base reworded later cannot drop the change
//       unseen; and — where given — its rehearsal entries in place of the
//       base's;
//   { "remove": "<id>" }
//
// A beat in a patch carries no `n` and its rehearsal entries no `beat`: the
// composed charter's beats are numbered again, in order, and every entry of
// the script follows its beat to the number it has now. Beside its beats a
// variant may add rolls to the rehearsal's dice (`rehearsalDice`, appended)
// and build on another variant (`extends`), so two variants that share a
// change hold it once.
//
// The composed charter says what it is (`variant`: its name, its title, and
// which beats differ from the base), and that is what a run records and a
// replay plays again.
//
// Pure, but for the three that read files: variantsOf, loadCharter, keptRuns.

import fs from "node:fs";
import path from "node:path";
import { charterProblem } from "./charter.mjs";

const clone = (x) => JSON.parse(JSON.stringify(x));
const own = (o, k) => Object.prototype.hasOwnProperty.call(o ?? {}, k);

/** What a variant may hold, and what one of its operations may. */
const VARIANT_KEYS = ["title", "why", "extends", "beats", "rehearsalDice"];
const OP_KINDS = ["after", "before", "replace", "change", "remove"];
const OP_KEYS = { after: ["after", "add", "rehearsal"], before: ["before", "add", "rehearsal"], replace: ["replace", "with", "rehearsal"], change: ["change", "set", "unset", "reword", "rehearsal"], remove: ["remove"] };

/**
 * A variant with the ones it builds on, the first of them first.
 *
 * @param {{ variants: Record<string, object> }} file — the variants file
 * @param {string} name
 * @returns {Array<{ name: string, variant: object }>}
 */
export function variantChain(file, name) {
  const chain = [];
  const seen = new Set();
  for (let at = name; at != null; at = file?.variants?.[at]?.extends ?? null) {
    if (seen.has(at)) throw new Error(`the ${name} variant builds on itself (${[...seen, at].join(" → ")})`);
    const variant = file?.variants?.[at];
    if (!variant) throw new Error(at === name ? `no variant is named ${name} (there are: ${Object.keys(file?.variants ?? {}).join(", ") || "none"})` : `the ${[...seen].at(-1)} variant builds on ${at}, which is not a variant`);
    seen.add(at);
    chain.unshift({ name: at, variant });
  }
  return chain;
}

/** Set `beat[key]` — or, for "outer.inner", that field of the object it holds. */
function setField(beat, key, value) {
  const [outer, inner, ...more] = String(key).split(".");
  if (more.length) throw new Error(`"${key}" goes more than one level down`);
  if (inner === undefined) { beat[outer] = clone(value); return; }
  if (beat[outer] === null || typeof beat[outer] !== "object" || Array.isArray(beat[outer])) throw new Error(`"${key}": beat ${beat.id} has no ${outer} to change`);
  beat[outer] = { ...beat[outer], [inner]: clone(value) };
}

/**
 * A charter with one of its variants applied. Pure: the base is not changed.
 * Throws, with the reason in words, when the patch cannot be applied or the
 * charter it makes cannot run.
 *
 * @param {object} base — the charter as loaded: `{ name, ...its file }`
 * @param {{ of?: string, order?: string[], variants: Record<string, object> }} file — its variants file
 * @param {string} name — the variant
 * @returns {object} the composed charter, with `variant: { name, title, differs }`
 */
export function composeVariant(base, file, name) {
  const charter = base?.name ?? "the";
  if (file?.of && base?.name && file.of !== base.name) throw new Error(`these variants are the ${file.of} charter's, not the ${base.name} charter's`);
  const chain = variantChain(file, name);
  const fail = (why) => { throw new Error(`the ${charter} charter's ${name} variant: ${why}`); };

  // The base's script by the beat each entry is for. The script is played in
  // order, so the entries of one beat must stand together and the beats in
  // order — else an entry could not follow its beat to a new place.
  const beats = clone(base.beats ?? []);
  const idOf = new Map(beats.map(b => [b.n, b.id]));
  const script = new Map(beats.map(b => [b.id, []]));
  const tail = [];
  let last = 0;
  for (const entry of base.rehearsal ?? []) {
    if (entry.beat == null) { tail.push(clone(entry)); continue; }
    if (tail.length || entry.beat < last || !idOf.has(entry.beat)) fail(`the base rehearsal is not in the order of its beats at "${entry.text ?? entry.label ?? entry.title ?? entry.action}" (beat ${entry.beat})`);
    last = entry.beat;
    const rest = clone(entry);
    delete rest.beat;
    script.get(idOf.get(entry.beat)).push(rest);
  }

  const differs = { added: [], replaced: [], changed: [], removed: [] };
  const at = (id, what) => {
    const i = beats.findIndex(b => b.id === id);
    if (i < 0) fail(`${what} names beat ${id}, which the charter does not have`);
    return i;
  };
  const fresh = (beat, what) => {
    if (!beat || typeof beat !== "object" || !beat.id) fail(`${what} needs a beat with an id`);
    if (own(beat, "n")) fail(`beat ${beat.id} carries a number: a variant's beats are numbered where they stand`);
    if (beats.some(b => b.id === beat.id)) fail(`beat ${beat.id} is already in the charter: a new beat takes a new id`);
    return clone(beat);
  };
  const entries = (op, id) => {
    const list = op.rehearsal ?? [];
    if (!Array.isArray(list)) fail(`beat ${id}'s rehearsal is a list of entries`);
    if (list.some(e => own(e, "beat"))) fail(`a rehearsal entry of beat ${id} names a beat: an entry in a variant is its beat's`);
    return clone(list);
  };

  const dice = [];
  for (const { name: from, variant } of chain) {
    const unknown = Object.keys(variant).filter(k => !VARIANT_KEYS.includes(k));
    if (unknown.length) fail(`${from} holds ${unknown.map(k => `"${k}"`).join(", ")}, which a variant does not (${VARIANT_KEYS.join(", ")})`);
    if (!Array.isArray(variant.beats)) fail(`${from} needs its beats: the list of what it changes`);
    for (const op of variant.beats) {
      const kinds = OP_KINDS.filter(k => own(op, k));
      if (kinds.length !== 1) fail(`an operation is one of ${OP_KINDS.join(", ")} — ${JSON.stringify(op).slice(0, 80)}`);
      const [kind] = kinds;
      const stray = Object.keys(op).filter(k => !OP_KEYS[kind].includes(k));
      if (stray.length) fail(`"${kind}": "${op[kind]}" holds ${stray.map(k => `"${k}"`).join(", ")}, which it does not take (${OP_KEYS[kind].join(", ")})`);
      if (kind === "after" || kind === "before") {
        const i = at(op[kind], `"${kind}"`);
        const beat = fresh(op.add, `"${kind}": "${op[kind]}"`);
        if (beat.session == null) beat.session = beats[i].session;
        beats.splice(kind === "after" ? i + 1 : i, 0, beat);
        script.set(beat.id, entries(op, beat.id));
        differs.added.push(beat.id);
      } else if (kind === "replace") {
        const i = at(op.replace, '"replace"');
        const beat = fresh(op.with, `"replace": "${op.replace}"`);
        if (beat.session == null) beat.session = beats[i].session;
        script.delete(beats[i].id);
        beats.splice(i, 1, beat);
        script.set(beat.id, entries(op, beat.id));
        differs.replaced.push({ from: op.replace, to: beat.id });
      } else if (kind === "change") {
        const i = at(op.change, '"change"');
        if (own(op.set ?? {}, "id") || own(op.set ?? {}, "n") || (op.unset ?? []).some(k => k === "id" || k === "n" || k === "check")) fail(`beat ${op.change} keeps its id, its number and a check: change what it says, or replace it`);
        try { for (const [key, value] of Object.entries(op.set ?? {})) setField(beats[i], key, value); }
        catch (err) { fail(err.message); }
        for (const key of op.unset ?? []) delete beats[i][key];
        for (const [key, edits] of Object.entries(op.reword ?? {})) {
          for (const edit of [].concat(edits ?? [])) {
            const text = beats[i][key];
            if (typeof edit?.from !== "string" || !edit.from || typeof edit?.to !== "string") fail(`beat ${op.change}'s ${key} is reworded with { from, to }: a phrase it has, and the words in its place`);
            const held = typeof text === "string" ? text.split(edit.from).length - 1 : 0;
            if (held !== 1) fail(`beat ${op.change}'s ${key} ${held ? `holds "${edit.from}" ${held} times` : `does not hold "${edit.from}"`}: a reworded phrase is one the base has, once — the base has changed, or the patch is wrong`);
            beats[i][key] = text.replace(edit.from, () => edit.to);
          }
        }
        if (own(op, "rehearsal")) script.set(op.change, entries(op, op.change));
        if (!differs.changed.includes(op.change)) differs.changed.push(op.change);
      } else {
        const i = at(op.remove, '"remove"');
        script.delete(beats[i].id);
        beats.splice(i, 1);
        differs.removed.push(op.remove);
      }
    }
    dice.push(...clone(variant.rehearsalDice ?? []));
  }

  beats.forEach((b, i) => { b.n = i + 1; });
  const composed = {
    ...clone(base),
    beats,
    rehearsal: [...beats.flatMap(b => script.get(b.id).map(e => ({ beat: b.n, ...e }))), ...tail],
    ...(dice.length ? { rehearsalDice: [...clone(base.rehearsalDice ?? []), ...dice] } : {}),
    variant: { name, title: chain.at(-1).variant.title ?? "", differs },
  };
  const gone = (composed.facts ?? []).find(f => f.plantedBy && !beats.some(b => b.id === f.plantedBy));
  if (gone) fail(`fact ${gone.id} is planted by beat ${gone.plantedBy}, which this variant takes out`);
  const problem = charterProblem(composed);
  if (problem) fail(`the charter it makes can't run — ${problem}`);
  return composed;
}

/** A charter's variants file (`<dir>/<name>.variants.json`), or null where it has none. */
export function variantsOf(dir, name) {
  const file = path.join(dir, `${name}.variants.json`);
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : null;
}

/**
 * A charter as a run is given it: its file, under its name — and, where a
 * variant is asked for, that variant composed over it.
 *
 * @param {{ dir: string, name: string, variant?: string|null }} o — the charters folder, the charter, the variant
 * @returns {object}
 */
export function loadCharter({ dir, name, variant = null }) {
  const base = { name, ...JSON.parse(fs.readFileSync(path.join(dir, `${name}.json`), "utf8")) };
  if (!variant) return base;
  const file = variantsOf(dir, name);
  if (!file) throw new Error(`the ${name} charter has no variants (${name}.variants.json): ${variant} cannot be played`);
  return composeVariant(base, file, variant);
}

/** A composed charter's variant in a line — "" for a charter that is its base. */
export function variantLine(charter) {
  const v = charter?.variant;
  if (!v?.name) return "";
  const d = v.differs ?? {};
  const parts = [
    ...(d.added ?? []).map(id => `${id} added`), ...(d.replaced ?? []).map(r => `${r.from} replaced by ${r.to}`),
    ...(d.changed ?? []).map(id => `${id} changed`), ...(d.removed ?? []).map(id => `${id} removed`),
  ];
  return `variant ${v.name}${v.title ? ` — ${v.title}` : ""}${parts.length ? ` (against the base charter: ${parts.join("; ")})` : ""}`;
}

/**
 * The variant the next round's long haul plays: the one after the last a
 * kept run played, in the file's order, round again from the end to the
 * start; the first while no kept run has played one. A run of the base
 * charter made between two rounds does not move the rotation. Pure.
 *
 * @param {string[]} order — the variants file's `order`
 * @param {Array<string|null>} played — each kept run's variant, oldest first (null for the base charter)
 * @returns {string|null}
 */
export function nextVariant(order, played = []) {
  if (!Array.isArray(order) || !order.length) return null;
  const last = [...played].reverse().find(v => v && order.includes(v)) ?? null;
  return order[(last ? order.indexOf(last) + 1 : 0) % order.length];
}

/**
 * The kept live runs of a charter, oldest first, each with the variant it
 * played — read from each kept folder's `run.json`.
 *
 * @param {string} explorations — test/ci/playwright/explorations
 * @param {string} name — the charter
 * @returns {Array<{ run: string, startedAt: string|null, variant: string|null }>}
 */
export function keptRuns(explorations, name) {
  if (!fs.existsSync(explorations)) return [];
  const runs = [];
  for (const run of fs.readdirSync(explorations).sort()) {
    const file = path.join(explorations, run, "run.json");
    if (!fs.existsSync(file)) continue;
    const kept = JSON.parse(fs.readFileSync(file, "utf8"));
    if (kept.charter !== name || kept.mode !== "live") continue;
    runs.push({ run, startedAt: kept.startedAt ?? null, variant: kept.variant?.name ?? null });
  }
  return runs.sort((a, b) => String(a.startedAt ?? a.run).localeCompare(String(b.startedAt ?? b.run)));
}
