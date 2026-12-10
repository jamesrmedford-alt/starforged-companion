#!/usr/bin/env node
// test/ci/playwright/measures/spotlight-place/build-samples.mjs
//
// The spotlight-place measure's samples, built (no kept spotlight was about a
// connection: a long haul rolls its spotlight at the first Begin, before any
// connection is made). Each is a kept session-3 opening's system prompt — the
// broker on record at Hollow Spire, the characters at Bleakhold Station — with
// the user message the module writes for a spotlight about a connection, as it
// was before PR #420: that run's own kept spotlight message, its first two
// results changed to the table's row 51 and the row's about-seed. No key.
//
//   node test/ci/playwright/measures/spotlight-place/build-samples.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { requestOfSample, bodyUnderArm } from "../../lib/measure.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const KIND = "callNarratorAPI>narrateSessionVignette";
const SAMPLES = [
  { id: "r13",  run: "long-haul-live-20261129-160011", opening: "a49" },
  { id: "lh14", run: "long-haul-live-20261202-022144", opening: "a47" },
  { id: "lh15", run: "long-haul-live-20261203-064940", opening: "a50" },
];
const SHOWS = "1. What the vignette shows — Spotlight Vignette (51): Important character is put in danger or suffers a misadventure";
const ABOUT = "2. Who is put in danger — the connections in play: Tamsin Okoro";

for (const s of SAMPLES) {
  const { recording } = JSON.parse(fs.readFileSync(path.join(ROOT, "explorations", s.run, "replay.json"), "utf8"));
  const spot = recording.exchanges.find(x => x.step === "a2" && x.kind === KIND && String(x.user).startsWith("SPOTLIGHT VIGNETTE"));
  const nth = recording.exchanges.filter(x => x.step === s.opening && x.kind === KIND).findIndex(x => String(x.user).startsWith("OPENING VIGNETTE"));
  const opening = requestOfSample({ id: s.id, run: s.run, step: s.opening, kind: KIND, nth }, { root: ROOT });
  const lines = String(spot.user).split("\n");
  const one = lines.findIndex(l => l.startsWith("1. What the vignette shows"));
  if (one < 0) throw new Error(`${s.id}: no first result`);
  lines[one] = SHOWS;
  if (/^2\. (?!What happens)/.test(lines[one + 1])) lines[one + 1] = ABOUT;
  else {
    // No about-seed was rolled (no record to draw): add one, and move the rest down a number.
    for (let i = one + 1; i < lines.length; i++) lines[i] = lines[i].replace(/^(\d)\. /, (_, n) => `${Number(n) + 1}. `);
    lines.splice(one + 1, 0, ABOUT);
  }
  const user = lines.join("\n");
  if (!opening.system.includes("Tamsin Okoro")) throw new Error(`${s.id}: the opening's system prompt does not hold the broker`);
  const body = bodyUnderArm({ ...opening, user }, { system: opening.system, user });
  fs.writeFileSync(path.join(HERE, "samples", `${s.id}.json`), JSON.stringify({ built: { run: s.run, system: `${s.opening} (the session-3 opening)`, user: "a2 (the spotlight), results 1 and 2 changed" }, body }, null, 2) + "\n");
  console.log(`${s.id}: system ${opening.system.length} chars, user ${user.length} chars, model ${body.model}`);
}
