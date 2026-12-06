/* global makeTestActor */
/**
 * FLW26.2 · SUFFER-FOLLOWUP-CARD-DROPS-RESOLUTIONID — fifteenth bug audit probe
 * (INCOMPLETE-FIX of overhaul 4 D10 CHOSEN-COST-NEVER-TOLD)
 *
 * Scenario: a move's result is narrated, then its cost card posts (free flow).
 * The cost card has one option, Endure Stress, whose size the player picks
 * (amountPick). The player presses it: a follow-up minor / serious / major
 * card opens, and the amount chosen on THAT card is the real cost.
 * Correct: the follow-up belongs to the same resolution (flags.resolutionId
 *   'R1'), so once its pick lands after the narration it is stamped
 *   pickedAfterNarration and the next beat is told "Major stress (-3)".
 * Today:   handleSufferPick posts the follow-up via postSufferChoiceCard
 *   without resolutionId. It is null, narratedAlready(null) is false, the
 *   follow-up is never stamped, and the chosen amount is never told. It is
 *   also unlinked from its move for recordRes / moveCardFor.
 *
 * Real path: applySufferPickFromRelay (card button relay) -> handleSufferPick
 *   -> postSufferChoiceCard; choicesChosenSince (narrator's chosen-since).
 */

import { describe, it, expect, beforeEach } from "vitest";
import { postSufferChoiceCard, applySufferPickFromRelay } from "../../../src/moves/sufferCard.js";
import { choicesChosenSince } from "../../../src/moves/contracts/obligations.js";
import { invalidateActorCache } from "../../../src/character/actorBridge.js";

const MODULE_ID = "starforged-companion";
const gm = { requesterId: "gm-1", requesterIsGM: true };
let pc;

const prompt = () => ({
  kind: "enumerated", count: 1,
  options: [{ label: "Endure Stress", suffer: "endure_stress", amountPick: [1, 2, 3] }],
});
const cards = () => ChatMessage._created.filter(m => m.flags?.[MODULE_ID]?.sufferCard && m.flags[MODULE_ID].sufferPrompt);
const useCards = () => { game.messages = { contents: ChatMessage._created, get: (id) => ChatMessage._created.find(m => m.id === id) ?? null }; };
const pick = (card, i) => { useCards(); return applySufferPickFromRelay({ messageId: card.id, pickKind: "enum", optionIndex: String(i) }, gm); };

async function narratedThenCostCard(resolutionId) {
  await ChatMessage.create({ content: "narration", flags: { [MODULE_ID]: { narratorCard: true, resolutionId } } });
  return postSufferChoiceCard({ sufferPrompt: prompt(), actor: pc, moveId: "forsake_your_vow", resolutionId });
}

beforeEach(() => {
  ChatMessage._reset();
  game.actors._reset();
  pc = makeTestActor({ id: "pc-1", name: "Kira", ownership: { "pl-1": 3 }, system: { spirit: { value: 5, max: 5 } } });
  game.actors._set(pc.id, pc);
  invalidateActorCache(pc.id);
});

describe("FLW26.2 — the follow-up amount card belongs to its move's resolution", () => {
  it("control: the first card carries the resolution and a follow-up opens", async () => {
    const card = await narratedThenCostCard("R1");
    expect(card.flags[MODULE_ID].resolutionId).toBe("R1");
    expect(await pick(card, 0)).toEqual({ applied: true });
    expect(cards()).toHaveLength(2);
    expect(cards().at(-1).flags[MODULE_ID].sufferPrompt.options).toHaveLength(3);
  });

  it("the follow-up card keeps the resolutionId", async () => {
    const card = await narratedThenCostCard("R1");
    await pick(card, 0);
    expect(cards().at(-1).flags[MODULE_ID].resolutionId).toBe("R1");
  });

  it("the amount chosen on the follow-up after narration is told by the next beat", async () => {
    const card = await narratedThenCostCard("R1");
    await pick(card, 0);
    await pick(cards().at(-1), 2);
    expect(pc.system.spirit.value, "major stress was taken (setup)").toBe(2);
    expect(choicesChosenSince().flatMap(c => c.labels)).toContain("Major stress (-3)");
  });
});
