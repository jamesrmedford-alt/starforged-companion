/**
 * STARFORGED COMPANION
 * tests/unit/sidecarClosedFenceOnly.test.js
 *
 * known-issues SIDECAR-CLOSED-FENCE-ONLY (issue #415): a reply that wrote
 * its fact block bare after the prose and closed it with a lone ``` lost the
 * block whole. The lone fence was taken for an opening one with nothing after
 * it, and the bare object, read with the fence on its end, did not parse:
 * "likely truncated by maxTokens". The prose posted clean; the frame, state
 * changes and truths were dropped. The bare block is read with a lone closing
 * fence stripped now.
 *
 * The measures cutaway-place and cutaway-place-rolled kept six such replies
 * (eight rows: two as-sent replies are copied between the two measures). Each
 * is read here as the parser reads a live reply.
 */

import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { extractSidecar, normaliseSidecar } from "../../src/factContinuity/sidecarParser.js";

const MEASURES = ["cutaway-place", "cutaway-place-rolled"];
const FENCE = "```";

/** Every kept reply whose one fence closes a block written bare. */
function closedFenceOnlyReplies() {
  const out = [];
  for (const m of MEASURES) {
    const lines = readFileSync(`test/ci/playwright/measures/${m}/rows.jsonl`, "utf8").split("\n").filter(Boolean);
    for (const line of lines) {
      const row = JSON.parse(line);
      const text = row.reply;
      if (typeof text !== "string") continue;
      if (text.split(FENCE).length === 2 && text.trimEnd().endsWith(FENCE)) {
        out.push({ where: `${m} ${row.sample} ${row.arm} #${row.n}`, text });
      }
    }
  }
  return out;
}

const KEPT = closedFenceOnlyReplies();

const PROSE = "Vance limps to the console. The lights flicker.";
const SIDECAR = { newTruths: [{ subject: "Vance", fact: "Walks with a limp" }], stateChanges: [] };

describe("SIDECAR-CLOSED-FENCE-ONLY — a bare block closed by a lone fence", () => {
  it("the measures kept six such replies, in eight rows", () => {
    expect(KEPT.map(r => r.where)).toEqual([
      "cutaway-place r11 as-sent #10",
      "cutaway-place r11 with-place #5",
      "cutaway-place r11 with-place #8",
      "cutaway-place r12 as-sent #4",
      "cutaway-place r13 with-place #10",
      "cutaway-place-rolled r11 as-sent #10",
      "cutaway-place-rolled r12 as-sent #4",
      "cutaway-place-rolled r12 rolled #3",
    ]);
    expect(new Set(KEPT.map(r => r.text)).size).toBe(6);
  });

  for (const { where, text } of KEPT) {
    it(`${where}: the block is read whole, and the prose is the text before it`, () => {
      const start = text.lastIndexOf("\n{") + 1;
      const block = text.slice(start).trimEnd().slice(0, -FENCE.length);
      const out = extractSidecar(text);
      expect(out.parseError).toBeNull();
      expect(out.sidecar).toEqual(normaliseSidecar(JSON.parse(block)));
      expect(out.sidecar.sceneFrame.location).toMatch(/\S/);
      expect(out.sidecar.builtFrom).toHaveLength(4);
      expect(out.prose).toBe(text.slice(0, start).trimEnd());
      expect(out.prose).not.toContain(FENCE);
      expect(out.prose).not.toContain('"sceneFrame"');
    });
  }

  it("a fence on the closing brace's own line is stripped too", () => {
    const out = extractSidecar(`${PROSE}\n\n${JSON.stringify(SIDECAR)}${FENCE}`);
    expect(out.parseError).toBeNull();
    expect(out.sidecar?.newTruths).toEqual(SIDECAR.newTruths);
    expect(out.prose).toBe(PROSE);
  });

  it("and one followed by spaces and a newline", () => {
    const out = extractSidecar(`${PROSE}\n\n${JSON.stringify(SIDECAR, null, 2)}\n${FENCE}  \n`);
    expect(out.parseError).toBeNull();
    expect(out.sidecar?.newTruths).toEqual(SIDECAR.newTruths);
    expect(out.prose).toBe(PROSE);
  });

  it("a malformed block that a fence closes reports the bad JSON, not a cut-off reply", () => {
    const out = extractSidecar(`${PROSE}\n\n{"newTruths": [{"subject": "Vance",, "fact": "x"}]}\n${FENCE}`);
    expect(out.sidecar).toBeNull();
    expect(out.parseError).toBeInstanceOf(Error);
    expect(out.parseError.message).not.toMatch(/truncated/);
    expect(out.prose).toBe(PROSE);
  });

  it("control: a bare block cut off mid-object, with no fence, is still reported cut off", () => {
    const out = extractSidecar(`${PROSE}\n{"newTruths":[{"subject":"Vance","fact":"Walks wi`);
    expect(out.sidecar).toBeNull();
    expect(out.parseError?.message).toMatch(/truncated/);
    expect(out.prose).toBe(PROSE);
  });

  it("control: a stray fence after prose with no block leaves the text as it was", () => {
    const text = `${PROSE}\n${FENCE}`;
    const out = extractSidecar(text);
    expect(out.prose).toBe(text);
    expect(out.sidecar).toBeNull();
    expect(out.parseError).toBeNull();
  });

  it("control: a fenced block is read as before", () => {
    const out = extractSidecar(`${PROSE}\n${FENCE}json\n${JSON.stringify(SIDECAR)}\n${FENCE}`);
    expect(out.parseError).toBeNull();
    expect(out.sidecar?.newTruths).toEqual(SIDECAR.newTruths);
    expect(out.prose).toBe(PROSE);
  });
});
