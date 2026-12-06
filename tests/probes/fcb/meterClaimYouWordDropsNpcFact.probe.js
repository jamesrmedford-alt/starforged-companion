/**
 * FCB03.1 · METER-CLAIM-YOU-WORD-DROPS-NPC-FACT — fifteenth bug audit probe
 *
 * Scenario: the narrator's fact block files a world fact about an NPC or an
 * object that happens to contain a meter word ("health", "supply"), a change
 * word ("took", "low") and the word "you"/"your" addressed to the player:
 *   {subject:'dock foreman', fact:'His supply of spare parts is low and he will not sell you any'}
 *   {subject:'customs office', fact:'The health inspector took your papers for review'}
 *
 * Correct: only an entry about a meter of a PC or their ship is dropped; these
 *   are world facts and stay in the block (the ledger files them).
 * Today:   isMeterClaim returns true as soon as any "you/your" is in the text
 *   (sheetClaims.js: `if (/\b(?:you|your|yours)\b/i.test(said)) return true;`)
 *   with no check that the meter word belongs to the PC, so withoutMeterClaims
 *   drops the truth and the narrator may later contradict it.
 *
 * Real path: narrator.js applyNarratorSidecar -> withoutMeterClaims(...,
 *   { owners: meterOwnersOf(campaignState) }) -> isMeterClaim.
 */

import { describe, it, expect } from 'vitest';
import { isMeterClaim, withoutMeterClaims } from '../../../src/factContinuity/sheetClaims.js';

const OWNERS = ['Mira Voss'];

describe('FCB03.1 — a "you/your" in an NPC fact is not a PC meter claim', () => {
  it('control: the PC\'s own supply cost is still a meter claim; an NPC supply with no "you" is not', () => {
    expect(isMeterClaim('scene', 'your supplies thinned working through it', OWNERS)).toBe(true);
    expect(isMeterClaim('dock foreman', 'His supply of spare parts is low', OWNERS)).toBe(false);
  });

  it('the health inspector who took your papers is a world fact', () => {
    expect(isMeterClaim('customs office', 'The health inspector took your papers for review', OWNERS)).toBe(false);
  });

  it('the foreman\'s low stock of parts stays in the block', () => {
    const block = {
      newTruths: [{ subject: 'dock foreman', fact: 'His supply of spare parts is low and he will not sell you any' }],
      stateChanges: [],
    };
    const kept = withoutMeterClaims(block, { owners: OWNERS });
    expect(kept.newTruths.map(t => t.subject)).toEqual(['dock foreman']);
  });
});
