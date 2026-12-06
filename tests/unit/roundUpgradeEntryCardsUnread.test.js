/**
 * FLW21.1 · ROUND-UPGRADE-ENTRY-CARDS-UNREAD — fifteenth bug audit probe
 *
 * Scenario: a Batch Mode round entry rolled a miss; the roller burns momentum
 * before the round is narrated and the result upgrades to a Heal weak hit
 * whose choice offers a cost ("Lose Momentum, or Sacrifice Resources?"). The
 * upgrade posts its own choice card (upgraded:true, the ORIGINAL resolution's
 * id) and acceptRoundUpgrade stores { ...narrationInputFrom(resolution, null),
 * relevance, resolutionId: upgradeOf } as the entry's narration input.
 *
 * Correct: the round's narration (withCardsAnswered -> unansweredCardsFor) is
 *   told the cost is still the player's choice (openChoice), or what they
 *   chose (chosen), exactly as the free-flow upgrade (input carrying upgradeOf)
 *   is.
 * Today:   the entry input has no upgradeOf, so choiceCardsOf only matches
 *   cards with upgraded === false; the upgraded card is skipped, openChoice and
 *   chosen are both absent and the cost may be narrated as already paid.
 *
 * Real path: narrationInputFrom (movePipeline.js), the input shape built at
 * driver.js acceptRoundUpgrade, unansweredCardsFor (obligations.js).
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { unansweredCardsFor } from '../../src/moves/contracts/obligations.js';
import { narrationInputFrom } from '../../src/moves/movePipeline.js';
import { mapConsequences } from '../../src/moves/resolver.js';

const MODULE_ID = 'starforged-companion';
const sp = mapConsequences('heal', 'weak_hit', false).sufferPrompt;

const upgradedResolution = {
  _id: 'U1', upgradeOf: 'R1', moveId: 'heal', moveName: 'Heal', statUsed: 'iron',
  outcome: 'weak_hit', outcomeLabel: 'Weak Hit', isMatch: false,
  consequences: mapConsequences('heal', 'weak_hit', false),
};
// exactly as driver.js acceptRoundUpgrade builds it
const roundInput = () => ({ ...narrationInputFrom(upgradedResolution, null), relevance: null, resolutionId: 'R1', upgradeOf: 'R1' });
// …and as driver.js rolledInfoFrom builds an entry no upgrade replaced: the original resolution's
const originalInput = () => narrationInputFrom({ ...upgradedResolution, _id: 'R1', upgradeOf: undefined }, null);
const freeFlowInput = () => ({ ...upgradedResolution });

const card = (over = {}) => ({ flags: { [MODULE_ID]: {
  sufferCard: true, sufferPrompt: sp, resolutionId: 'R1', moveId: 'heal',
  upgraded: true, resolved: false, pickedIndices: [], ...over,
} } });

let saved;
beforeEach(() => { saved = game.messages; });
afterEach(() => { game.messages = saved; });
const setCards = (...c) => { game.messages = { contents: c }; };

describe('FLW21.1 — a round entry replaced by an upgrade is narrated with its choice', () => {
  it('control: the free-flow upgrade input finds the upgraded card and its open choice', () => {
    setCards(card());
    expect(unansweredCardsFor(freeFlowInput()).openChoice).toBeDefined();
  });

  it('control: an un-upgraded round entry finds its own open choice card', () => {
    setCards(card({ upgraded: false }));
    expect(originalInput().upgradeOf).toBeUndefined();
    expect(unansweredCardsFor(originalInput()).openChoice).toBeDefined();
  });

  it('narrationInputFrom carries the result an upgrade replaced', () => {
    expect(narrationInputFrom(upgradedResolution, null).upgradeOf).toBe('R1');
  });

  it('the round entry upgraded input is told the cost is still open', () => {
    setCards(card());
    // Fails today: undefined
    expect(unansweredCardsFor(roundInput()).openChoice).toBeDefined();
  });

  it('the round entry upgraded input is told what the player chose', () => {
    setCards(card({ resolved: true, chosenIndex: 0 }));
    // Fails today: undefined
    expect(unansweredCardsFor(roundInput()).chosen).toBeDefined();
  });
});
