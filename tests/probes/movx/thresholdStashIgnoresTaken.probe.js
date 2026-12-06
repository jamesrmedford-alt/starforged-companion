/**
 * MOVX01.2 · THRESHOLD-STASH-IGNORES-TAKEN — fifteenth bug audit probe
 *
 * Scenario: Enter the Fray is rolled and posts its threshold card. The player
 * presses "Find another way" (thresholdTaken = "wayOut"). The Enter the Fray
 * roll is then upgraded (burned momentum) with a changed opening position.
 *
 * Correct: stashPositionOnThresholdCard only touches a card "while it still
 *   waits" (its own doc comment; situation.js filters !thresholdTaken). A
 *   taken card is left alone and false is returned, so index.js pushes
 *   "no open fight matched" instead of "in control once you enter the fight".
 * Today:   findThresholdCard ignores thresholdTaken, so the taken card's
 *   position flag and content are rewritten and true is returned.
 *
 * Real path: index.js applyOutcomeEffects (upgrade && next.enterCombat) ->
 *   combatThreshold.stashPositionOnThresholdCard -> findThresholdCard.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { buildCombatThresholdHtml, stashPositionOnThresholdCard } from '../../../src/moves/combatThreshold.js';

const MODULE_ID = 'starforged-companion';

function postCard(resolutionId, thresholdTaken) {
  const msg = {
    id: `m-${resolutionId}`,
    content: buildCombatThresholdHtml({ label: 'Raiders', suggestedRank: 'dangerous', position: 'bad_spot' }),
    flags: { [MODULE_ID]: { combatThresholdCard: true, resolutionId, position: 'bad_spot', ...(thresholdTaken ? { thresholdTaken } : {}) } },
    async update(data) {
      for (const [k, v] of Object.entries(data)) {
        if (k.startsWith('flags.')) {
          const [, mod, key] = k.split('.');
          this.flags[mod][key] = v;
        } else this[k] = v;
      }
    },
  };
  game.messages = { contents: [msg] };
  return msg;
}

describe('stashPositionOnThresholdCard', () => {
  beforeEach(() => { game.messages = { contents: [] }; });

  it('control: a waiting card takes the upgraded position', async () => {
    const card = postCard('r1', null);
    const ok = await stashPositionOnThresholdCard('r1', 'in_control');
    expect(ok).toBe(true);
    expect(card.flags[MODULE_ID].position).toBe('in_control');
    expect(card.content).toContain('in control');
  });

  it('a card already taken (way out) is left alone and not reported applied', async () => {
    const card = postCard('r1', 'wayOut');
    const before = card.content;
    const ok = await stashPositionOnThresholdCard('r1', 'in_control');
    expect(ok).toBe(false);
    expect(card.flags[MODULE_ID].position).toBe('bad_spot');
    expect(card.content).toBe(before);
  });
});
