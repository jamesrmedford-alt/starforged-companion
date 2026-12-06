/* global makeTestActor */
/**
 * FLW26.1 · BATCH-ROUND-PICK-NEVER-TOLD — fifteenth bug audit probe
 * (INCOMPLETE-FIX of CHOSEN-COST-NEVER-TOLD)
 *
 * Scenario: a Batch Mode round is rolled: the move card's Endure Stress / Lose
 * Momentum choice card is posted at roll time with the roll's resolutionId.
 * The round is then narrated (postRoundNarrationCard: one narrator card for
 * the round). Afterwards the roller presses an option on the choice card.
 *
 * Correct: the pick is stamped pickedAfterNarration (its result was narrated),
 *   so choicesChosenSince() returns it and the next narration tells the cost.
 * Today:   narratedAlready() matches only a narrator card whose top-level
 *   resolutionId equals the card's; the round card carries resolutionId ''
 *   (the ids sit only in roundEntries[]), so the stamp is never set and the
 *   cost is never told.
 *
 * Real path: postSufferChoiceCard, postRoundNarrationCard,
 * applySufferPickFromRelay (sufferCard.js handleSufferPick),
 * choicesChosenSince (obligations.js).
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { postSufferChoiceCard, applySufferPickFromRelay } from '../../../src/moves/sufferCard.js';
import { postRoundNarrationCard } from '../../../src/narration/narrator.js';
import { choicesChosenSince } from '../../../src/moves/contracts/obligations.js';
import { invalidateActorCache } from '../../../src/character/actorBridge.js';

const MODULE_ID = 'starforged-companion';
const GM = { requesterId: 'gm-1', requesterIsGM: true, requester: { id: 'gm-1', isGM: true } };

let pc;
beforeEach(() => {
  ChatMessage._reset();
  game.actors._reset();
  game.user = { id: 'gm-1', isGM: true };
  globalThis.game.messages = {
    get: (id) => ChatMessage._created.find(m => m.id === id) ?? null,
    get contents() { return ChatMessage._created; },
  };
  pc = makeTestActor({ id: 'pc-mira', name: 'Mira Kestrel', ownership: { 'pl-1': 3 },
    system: { health: { value: 5 }, spirit: { value: 5 }, momentum: { value: 5 } } });
  game.actors._set(pc.id, pc);
  invalidateActorCache(pc.id);
});

async function postChoice(resolutionId) {
  // A weak hit's choice of cost (Endure Stress or Lose Momentum), as a card offers it.
  const prompt = { kind: 'enumerated', options: [
    { label: 'Lose Momentum (-1)', suffer: 'lose_momentum', amount: 1 },
    { label: 'Endure Stress (-1)', suffer: 'endure_stress', amount: 1 },
  ] };
  return postSufferChoiceCard({ sufferPrompt: prompt, actor: pc, moveId: 'face_danger', resolutionId });
}
const pickEndureStress = (card) =>
  applySufferPickFromRelay({ messageId: card.id, pickKind: 'enum', optionIndex: 1 }, GM);

describe('FLW26.1 a cost picked after a round narration is told', () => {
  it('control: a pick made after a free-flow move narration is stamped and read', async () => {
    const card = await postChoice('R2');
    await ChatMessage.create({ content: 'x', flags: { [MODULE_ID]: { narratorCard: true, resolutionId: 'R2' } } });
    expect(await pickEndureStress(card)).toMatchObject({ applied: true });
    expect(card.flags[MODULE_ID].pickedAfterNarration).toBe(true);
    expect(choicesChosenSince().map(c => c.cardId)).toEqual([card.id]);
  });

  it('a pick made after the round was narrated is stamped pickedAfterNarration and read', async () => {
    const card = await postChoice('R1');
    await postRoundNarrationCard('The vault groans.', { id: 'round-1', number: 3 },
      [{ userId: 'pl-1', actorId: 'pc-mira', actorName: 'Mira Kestrel', text: 'I run',
         input: { kind: 'move', resolutionId: 'R1', outcome: 'weak_hit' } }],
      { currentSessionId: 's1', sessionNumber: 1 });
    expect(await pickEndureStress(card)).toMatchObject({ applied: true });
    expect(card.flags[MODULE_ID].pickedAfterNarration).toBe(true);
    expect(choicesChosenSince().map(c => c.cardId)).toEqual([card.id]);
  });
});
