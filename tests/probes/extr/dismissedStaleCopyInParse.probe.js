/**
 * EXTR01.2 · DISMISSED-STALE-COPY-IN-PARSE — fifteenth bug audit probe
 * (INCOMPLETE-FIX of AB09 MAKE-CONNECTION-DUPLICATE-NPC)
 *
 * Scenario: the GM dismisses the draft row "Oren" (handleDraftDismiss writes the
 * STORE's dismissedEntities) while a later move's narration is in flight. That
 * move holds a pre-lock copy of campaignState whose dismissedEntities is still
 * empty. The detection reply for its narration names "Oren" again.
 *
 * Correct: "Oren" is filtered out of the detection, as the established lists
 *   already are (withStoredEntityIds unions the store's id lists) and as
 *   routeEntityDrafts's slot path is (storedDismissedNames reads the store).
 * Today:   detectionFromParsed builds `dismissed` from the caller's copy only,
 *   so "Oren" is kept and a fresh draft card is posted for a rejected name.
 *
 * Real path: narrator.js runDiscoveryDetection -> runCombinedDetectionPass ->
 *   parseDetectionResponse(raw, campaignState) -> routeEntityDrafts.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { parseDetectionResponse } from '../../../src/entities/entityExtractor.js';

const MODULE_ID = 'starforged-companion';
const raw = JSON.stringify({
  entities: [
    { type: 'connection', name: 'Oren', confidence: 'high' },
    { type: 'connection', name: 'Kael', confidence: 'high' },
  ],
});

beforeEach(() => { game.settings._store.clear(); });

describe('EXTR01.2 — a name dismissed in the store while a move ran is not drafted again', () => {
  it('control: a dismissal present on the caller copy filters the name', () => {
    game.settings._store.set(`${MODULE_ID}.campaignState`, { dismissedEntities: ['Oren'] });
    const res = parseDetectionResponse(raw, { dismissedEntities: ['Oren'] });
    expect(res.entities.map(e => e.name)).toEqual(['Kael']);
  });

  it('a dismissal only in the store (stale move copy) filters the name', () => {
    game.settings._store.set(`${MODULE_ID}.campaignState`, { dismissedEntities: ['Oren'] });
    const res = parseDetectionResponse(raw, { dismissedEntities: [] });
    // Fails today: ['Oren', 'Kael']
    expect(res.entities.map(e => e.name)).toEqual(['Kael']);
  });
});
