/**
 * READ03.1 · ROLL-NULL-REPLY-FALLBACK-FACE-DANGER — fifteenth bug audit probe
 *
 * Scenario: a roll was asked for (`!roll`, pacing off, a round's "Roll a move
 * instead": allowNoMove=false). The model's reply is valid JSON with move null.
 *
 * Correct: the fallback reading (confirm dialog) may stand, but its rationale
 *   must not claim the reply could not be parsed: it parsed fine.
 * Today:   reader.js failedReading("a roll was asked for, and the reply named
 *   no move") is not an "the reader's call failed" text, so interpretMove
 *   returns fallbackInterpretation with "Fallback — API response could not be
 *   parsed." shown to the player.
 *
 * Real path: interpretMove -> readLine -> parseReading (ROLL mode) -> fallbackInterpretation.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../../src/api-proxy.js", () => ({ apiPost: vi.fn() }));

import { interpretMove } from "../../../src/moves/interpreter.js";
import { apiPost } from "../../../src/api-proxy.js";

const OPTS = { campaignState: {}, mischiefLevel: "serious", apiKey: "k" };

function reply(obj) {
  apiPost.mockResolvedValue({ content: [{ type: "text", text: JSON.stringify(obj) }] });
}

describe("interpretMove() — roll asked, reply says move null", () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it("control: an unparseable reply is labelled a parse failure", async () => {
    apiPost.mockResolvedValue({ content: [{ type: "text", text: "no json here" }] });
    const r = await interpretMove("I haggle with the clerk", { ...OPTS, allowNoMove: false });
    expect(r.fallback).toBe(true);
    expect(r.rationale).toMatch(/could not be parsed/);
  });

  it("a valid reply with move null does not claim a parse failure", async () => {
    reply({ move: null, category: "social", confidence: "high", reason: "x" });
    const r = await interpretMove("I haggle with the clerk", { ...OPTS, allowNoMove: false });
    expect(r.rationale).not.toMatch(/could not be parsed/);
  });
});
