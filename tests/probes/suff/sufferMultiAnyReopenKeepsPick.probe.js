/* global makeTestActor, makeTestMessage */
/**
 * SUFF01.1 · SUFFER-MULTIANY-REOPEN-KEEPS-PICK — fifteenth bug audit probe
 *
 * Scenario: Pay the Price offers "two suffer moves (-1 each)" (prompt kind any,
 * count 2). The PC holds two companions and the card names none. The player
 * presses Companion Takes a Hit: handleSufferPick claims the pick
 * (pickedSuffers: ["companion_takes_a_hit"]) and posts the which-companion
 * follow-up card, but ChatMessage.create fails (no follow-up card posted).
 *
 * Correct: nothing was applied, so the card re-opens with no pick counted
 *   (pickedSuffers []), and the player still owes both suffer moves.
 * Today:   the re-open branch resets resolved/chosenIndex/pickedIndices but not
 *   pickedSuffers, so the card keeps "1 of 2 made" and the next pick completes
 *   it: one owed suffer move is never paid.
 *
 * Real path: applySufferPickFromRelay -> handleSufferPick -> postSufferChoiceCard
 *   (null) -> the "no-follow-up" re-open branch.
 */

import { describe, it, expect, beforeEach } from "vitest";
import { applySufferPickFromRelay, renderSufferCard } from "../../../src/moves/sufferCard.js";
import { invalidateActorCache } from "../../../src/character/actorBridge.js";

const MODULE_ID = "starforged-companion";
const gm = { requesterId: "gm-1", requesterIsGM: true };

function companion(id, value) {
  const item = {
    id, name: id, type: "asset",
    system: { category: "Companion", track: { enabled: true, name: "Health", value, min: 0, max: 3 } },
    update: async (changes) => {
      if ("system.track.value" in changes) item.system.track.value = changes["system.track.value"];
    },
  };
  return item;
}

let pc, msg;
beforeEach(() => {
  ChatMessage._reset();
  game.actors._reset();
  pc = makeTestActor({ id: "pc-1", name: "Kira", ownership: { "pl-1": 3 },
    items: { contents: [companion("glowcat", 2), companion("drone", 2)] } });
  game.actors._set(pc.id, pc);
  invalidateActorCache(pc.id);
  const prompt = { kind: "any", amount: 1, count: 2 };
  msg = makeTestMessage({
    content: renderSufferCard(prompt, pc, []),
    flags: { [MODULE_ID]: { sufferCard: true, sufferPrompt: prompt, executorOpts: {}, actorId: pc.id,
      moveId: "face_danger", pickedIndices: [], resolved: false } },
  }, { author: "test-user-gm" });
  game.messages = { contents: [msg], get: (id) => (id === msg.id ? msg : null) };
});

const pick = (sufferId) => applySufferPickFromRelay({ messageId: msg.id, pickKind: "any", sufferId }, gm);

describe("SUFF01.1 — a handed-back pick of a multi 'any' card is not counted", () => {
  it("control: a first pick that applies directly counts as 1 of 2", async () => {
    await expect(pick("lose_momentum")).resolves.toEqual({ applied: true });
    expect(msg.flags[MODULE_ID].pickedSuffers).toEqual(["lose_momentum"]);
    expect(msg.flags[MODULE_ID].resolved).toBeFalsy();
  });

  it("the which-companion follow-up cannot be posted: the card re-opens with no pick counted", async () => {
    const create = ChatMessage.create;
    ChatMessage.create = async () => null;
    try {
      await expect(pick("companion_takes_a_hit")).resolves.toEqual({ applied: false, reason: "no-follow-up" });
    } finally {
      ChatMessage.create = create;
    }
    expect(msg.flags[MODULE_ID].resolved, "card re-opened (setup)").toBe(false);
    expect(msg.flags[MODULE_ID].pickedSuffers ?? []).toEqual([]);
  });

  it("…so a second pick does not complete the card with one move unpaid", async () => {
    const create = ChatMessage.create;
    ChatMessage.create = async () => null;
    try { await pick("companion_takes_a_hit"); } finally { ChatMessage.create = create; }
    await pick("lose_momentum");
    expect(msg.flags[MODULE_ID].resolved, "one of two moves paid: the card is still owed one").toBeFalsy();
  });
});
