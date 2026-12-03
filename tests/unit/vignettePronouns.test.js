/**
 * STARFORGED COMPANION
 * tests/unit/vignettePronouns.test.js
 *
 * Pronoun propagation into session vignettes (finding R and its begin-session
 * sibling). The session_vignette narrator mode injects no entity cards, so the
 * NPC/PC pronouns must travel in the user-message hint or they are lost and the
 * narrator misgenders the character.
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// ---------------------------------------------------------------------------
// End-session vignette — NPC connection pronouns (finding R)
// ---------------------------------------------------------------------------

// Partial: the closing reads where the record has its person (issue #415,
// whereabouts.js), whose imports read the module's other exports at load.
vi.mock("../../src/entities/connection.js", async (importOriginal) => ({
  ...(await importOriginal()),
  listConnections: vi.fn(),
}));
vi.mock("../../src/world/worldJournal.js", () => ({
  getActiveThreats: vi.fn(() => []),
}));

import { listConnections } from "../../src/entities/connection.js";
import { chooseClosingSubject } from "../../src/session/endSessionVignette.js";

/** The closing's subject — one connection on record, so no die. */
const selectSubject = () => chooseClosingSubject({}, { messages: [] }).option;

beforeEach(() => {
  vi.clearAllMocks();
});

describe("the closing cutaway's subject — a connection's context carries pronouns (finding R)", () => {
  it("includes the bonded connection's pronouns in the hint", () => {
    listConnections.mockReturnValue([
      { name: "Nova Petrov", bonded: true, pronouns: "she/her", role: "broker", motivation: "leverage" },
    ]);
    const npc = selectSubject();
    expect(npc.name).toBe("Nova Petrov");
    expect(npc.hint).toContain("Pronouns: she/her");
    expect(npc.hint).toContain("Role: broker");
  });

  it("leads the hint with pronouns so they survive truncation", () => {
    const longDesc = "x".repeat(400);
    listConnections.mockReturnValue([
      { name: "Vex", bonded: true, pronouns: "they/them", description: longDesc },
    ]);
    const npc = selectSubject();
    expect(npc.hint.startsWith("Pronouns: they/them")).toBe(true);
    expect(npc.hint.length).toBeLessThanOrEqual(220);
  });

  it("omits the pronouns label when the connection has none", () => {
    listConnections.mockReturnValue([
      { name: "Old Hand", bonded: true, role: "mechanic" },
    ]);
    const npc = selectSubject();
    expect(npc.hint).not.toContain("Pronouns:");
    expect(npc.hint).toContain("Role: mechanic");
  });

  it("carries the connection's goal — a detected NPC's narrated goal is on `goal` (issue #325 W31)", () => {
    listConnections.mockReturnValue([
      { name: "Mira Kade", bonded: true, pronouns: "she/her", role: "courier", goal: "pay off her debt" },
    ]);
    const npc = selectSubject();
    expect(npc.hint).toContain("Goal: pay off her debt");
  });

  it("propagates pronouns for a rank>=dangerous non-bonded connection too", () => {
    listConnections.mockReturnValue([
      { name: "Kade", bonded: false, active: true, rank: "formidable", pronouns: "he/him", role: "enforcer" },
    ]);
    const npc = selectSubject();
    expect(npc.name).toBe("Kade");
    expect(npc.hint).toContain("Pronouns: he/him");
  });
});

// ---------------------------------------------------------------------------
// Begin-session galley vignette — absent PC pronouns
// ---------------------------------------------------------------------------

vi.mock("../../src/character/actorBridge.js", () => ({
  readCharacterSnapshot: vi.fn(),
}));

import { readCharacterSnapshot } from "../../src/character/actorBridge.js";
import { buildGalleyVignetteUserMessage } from "../../src/session/galleyVignette.js";

describe("buildGalleyVignetteUserMessage — pronouns for active and absent PCs", () => {
  it("includes pronouns for absent crewmates referenced in the banter", () => {
    readCharacterSnapshot.mockImplementation((actor) => ({
      name:      actor.name,
      callsign:  null,
      pronouns:  actor.name === "Mave" ? "she/her" : "he/him",
      biography: "a hook",
      stats:     null,
    }));

    const msg = buildGalleyVignetteUserMessage(
      { active: [{ actor: { name: "Kylar" } }], absent: [{ actor: { name: "Mave" } }] },
      {},
    );

    // Active PC keeps its pronouns (pre-existing behaviour) ...
    expect(msg).toContain("Kylar");
    expect(msg).toContain("[he/him]");
    // ... and the absent PC now carries pronouns too.
    expect(msg).toMatch(/Mave[^\n]*\[she\/her\]/);
  });

  it("omits the pronoun bracket for an absent PC with no pronouns", () => {
    readCharacterSnapshot.mockImplementation((actor) => ({
      name:      actor.name,
      callsign:  null,
      pronouns:  null,
      biography: "",
      stats:     null,
    }));

    const msg = buildGalleyVignetteUserMessage(
      { active: [], absent: [{ actor: { name: "Ghost" } }] },
      {},
    );
    expect(msg).toContain("Ghost");
    expect(msg).not.toContain("[");
  });
});
