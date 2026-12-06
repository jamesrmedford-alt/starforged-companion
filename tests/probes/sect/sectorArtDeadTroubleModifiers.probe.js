/**
 * SECT03.2 · SECTOR-ART-DEAD-TROUBLE-MODIFIERS — fifteenth bug audit probe
 *
 * Scenario: the sector background prompt adds a visual modifier looked up by
 * sector.trouble. sector.trouble is only ever a MISC.SECTOR_TROUBLE result
 * (sectorGenerator.js generateSector).
 *
 * Correct: every trouble-visual entry is keyed to a trouble the sector trouble
 *   oracle can produce (a modifier that can never apply is dead data). Fixed by
 *   re-keying or removing the dead entries.
 * Today:   "Dense nebula cloud" and "Fiery energy storm" (space.js region
 *   oracle results, never sector troubles) each carry a modifier in
 *   TROUBLE_VISUAL_MODIFIERS, so those two entries can never apply.
 *
 * Real path: buildSectorBackgroundPrompt (generateSectorBackground's prompt
 *   builder), MISC.SECTOR_TROUBLE (sectorGenerator.js rollTableResult).
 */

import { describe, it, expect } from 'vitest';
import { buildSectorBackgroundPrompt } from '../../../src/sectors/sectorArt.js';
import { SECTOR_TROUBLE } from '../../../src/oracles/tables/misc.js';

const base = (trouble) => buildSectorBackgroundPrompt({ region: 'outlands', trouble, settlements: [] }).prompt;
const baseline = base('no such trouble');
const producible = new Set(SECTOR_TROUBLE.map((r) => r.result));

describe('SECT03.2 — every trouble visual modifier is reachable from the sector trouble oracle', () => {
  it('control: a producible trouble with a modifier changes the prompt', () => {
    expect(producible.has('Energy storms are rampant')).toBe(true);
    expect(base('Energy storms are rampant')).not.toBe(baseline);
  });

  it('control: an unknown trouble gets no modifier', () => {
    expect(base('Taxes are high')).toBe(baseline);
  });

  for (const key of ['Dense nebula cloud', 'Fiery energy storm']) {
    it(`a modifier keyed "${key}" must be a trouble the oracle can roll`, () => {
      const hasModifier = base(key) !== baseline;
      // Fails today: hasModifier true, producible false.
      expect(!hasModifier || producible.has(key), `"${key}" has a modifier but is never a sector trouble`).toBe(true);
    });
  }
});
