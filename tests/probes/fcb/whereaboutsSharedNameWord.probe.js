/**
 * FCB02.1 · WHEREABOUTS-SHARED-NAME-WORD — fifteenth bug audit probe
 *
 * Scenario: two recorded people share a title word, "Captain Reyes" and
 * "Captain Vance". The record's latest scene (at Bleakhold) had only
 * "Captain Vance" present. Where does the record last have "Captain Reyes"?
 *
 * Correct: nowhere (null): Reyes was never in a frame; only Vance was.
 * Today:   lastSeenWith('Captain Reyes') matches the frame entry
 *   'Captain Vance' by the word "captain" (personSaidIn exact=false splits
 *   the name into words of 3+ letters), so Reyes is placed at Bleakhold; his
 *   card gets a LAST SEEN line of Vance's scene.
 *
 * Real path: lastSeenWith (whereabouts.js) <- whereaboutsGiven <-
 *   withCardWhereabouts (narrator.js collectEntityCards, worldSnapshot.js
 *   entityUnit); nameSaidIn -> nameMatch.js personSaidIn.
 */
import { describe, it, expect } from 'vitest';
import { lastSeenWith, withCardWhereabouts } from '../../../src/factContinuity/whereabouts.js';

const read = (present) => ({
  sessions: [{
    number: 1,
    scenes: [{ sceneId: 's1', place: { id: 'p1', type: 'settlement', name: 'Bleakhold' }, last: { present } }],
    beats: [],
  }],
});

describe('WHEREABOUTS-SHARED-NAME-WORD', () => {
  it('control: a person present in the frame is last seen at its place', () => {
    const seen = lastSeenWith(read(['Captain Vance']), 'Captain Vance');
    expect(seen?.place?.name).toBe('Bleakhold');
  });

  it('control: a person with no shared word with the frame is not placed', () => {
    expect(lastSeenWith(read(['Captain Vance']), 'Tamsin Okoro')).toBeNull();
  });

  it('a person sharing only a title with the one present is not last seen there', () => {
    // Fails today: place Bleakhold, via the word "captain".
    expect(lastSeenWith(read(['Captain Vance']), 'Captain Reyes')).toBeNull();
  });

  it('...and the card of the absent one gets no LAST SEEN line from the other\'s scene', () => {
    const card = withCardWhereabouts({ name: 'Captain Reyes' }, { campaignState: { currentLocationId: 'p1' }, read: read(['Captain Vance']) });
    expect(card.lastSeen).toBeUndefined();
  });
});
