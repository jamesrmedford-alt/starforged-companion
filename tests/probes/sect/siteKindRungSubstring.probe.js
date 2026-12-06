/**
 * SECT03.1 · SITE-KIND-RUNG-SUBSTRING — fifteenth bug audit probe
 * (INCOMPLETE-FIX of issue #342 D7)
 *
 * Scenario: the active sector has one unexplored derelict. The crew starts
 * "Undertake an Expedition" to a settlement or station whose NAME merely
 * contains a type word: "Ghostlight Station", "Wreckers Rest",
 * "Vaultmaster Hold". The expedition's site link (and the finish's reveal)
 * run selectSectorSite with requireLabelMatch.
 *
 * Correct: the label names no site (exact and whole-word rungs find nothing;
 *   the type-keyword rung is for a label that NAMES the kind, "the derelict"),
 *   so no site is linked and none is charted: a target is what was named, or
 *   nothing (decisions.md D7).
 * Today:   the keyword rung tests /derelict|wreck|ghost/ as a substring of the
 *   label, so "Ghostlight Station" picks the sector's one unexplored derelict
 *   even with requireLabelMatch; Finish an Expedition then reveals and charts
 *   it and docks the ship there.
 *
 * Real path: selectSectorSite (precursorSites.js) via selectExpeditionSite
 * (siteDiscovery.js) for the expedition start link and the finish reveal.
 */

import { describe, it, expect } from 'vitest';
import { selectSectorSite } from '../../../src/sectors/precursorSites.js';

const sectors = (type, name) => [{
  id: 's1',
  mapData: { discoveries: [{ id: 'd1', type, name, discovered: false }] },
}];
const pick = (secs, label) =>
  selectSectorSite(secs, label, { requireLabelMatch: true, activeSectorId: 's1' })?.site.id ?? null;

describe('type-keyword rung with requireLabelMatch', () => {
  it('control: "the derelict" names the kind and finds the one unexplored derelict', () => {
    expect(pick(sectors('derelict', 'Derelict Starship'), 'the derelict')).toBe('d1');
  });

  it('control: an unrelated settlement name links no site', () => {
    expect(pick(sectors('derelict', 'Derelict Starship'), 'Bleakhold')).toBeNull();
  });

  it('"Ghostlight Station" does not link the sector\'s derelict', () => {
    expect(pick(sectors('derelict', 'Derelict Starship'), 'Ghostlight Station')).toBeNull();
  });

  it('"Wreckers Rest" does not link the sector\'s derelict', () => {
    expect(pick(sectors('derelict', 'Derelict Starship'), 'Wreckers Rest')).toBeNull();
  });

  it('"Vaultmaster Hold" does not link the sector\'s vault', () => {
    expect(pick(sectors('vault', 'Precursor Vault'), 'Vaultmaster Hold')).toBeNull();
  });
});
