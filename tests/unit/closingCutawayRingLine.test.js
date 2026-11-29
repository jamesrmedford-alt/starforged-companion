/**
 * STARFORGED COMPANION
 * tests/unit/closingCutawayRingLine.test.js
 *
 * Known-issues CLOSING-CUTAWAY-RING-LINE (issue #381): the recent-narration
 * ring heads Begin's spotlight as a cutaway the characters did not see
 * (narrator.js ringEntryText, issue #381 D3), but not End's closing cutaway —
 * the same kind of scene, elsewhere, out of their sight (the session record
 * reads both as cutaways: read.js CUTAWAY_MODES). The closing is the last
 * card of its session, so a narration posted late into the ended session — a
 * Batch Mode round narrated after End — read it unmarked, as something the
 * characters saw. Now the closing's entry is headed the same way.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { getRecentNarrationContext } from '../../src/narration/narrator.js';

const MODULE_ID = 'starforged-companion';
const SESSION = 'sess-5';
const CUTAWAY = 'CUTAWAY — the table saw this; the characters did not, and know nothing of it:';

let saved;
const card = (id, flags, at) => ({ id, timestamp: at, whisper: [], content: '', flags: { [MODULE_ID]: {
  narratorCard: true, sessionId: SESSION, narrationId: `nar-${id}`, ...flags } } });

beforeEach(() => {
  saved = game.messages;
  game.messages = { contents: [
    card('open', { sessionVignetteCard: true, vignetteKind: 'galley_begin', narrationText: 'The galley lights come up.' }, 1),
    card('spot', { sessionVignetteCard: true, vignetteKind: 'spotlight_begin', narrationText: 'Far off, a courier ship drops its cargo.' }, 2),
    card('play', { pacedNarrative: true, narrationText: 'Mira checks the seals.', playerText: 'I check the seals.' }, 3),
    card('close', { sessionVignetteCard: true, vignetteKind: 'npc_end', vignetteNpc: 'Tamsin', narrationText: 'Across the station, Tamsin burns the ledger page.' }, 4),
  ] };
});
afterEach(() => { game.messages = saved; });

describe('CLOSING-CUTAWAY-RING-LINE — the closing cutaway\'s ring entry says the characters did not see it', () => {
  it('the closing is headed as a cutaway, as the spotlight is', () => {
    const ring = getRecentNarrationContext(SESSION, 6);
    expect(ring).toContain(`${CUTAWAY}\nAcross the station, Tamsin burns the ledger page.`);     // was: unmarked
    expect(ring).toContain(`${CUTAWAY}\nFar off, a courier ship drops its cargo.`);
  });

  it('controls: the opening and a beat of play are told as the characters\' own', () => {
    const ring = getRecentNarrationContext(SESSION, 6);
    expect(ring.split(CUTAWAY).length - 1, 'two cutaways, no more').toBe(2);
    expect(ring).not.toContain(`${CUTAWAY}\nThe galley lights come up.`);
    expect(ring).not.toContain(`${CUTAWAY}\nPLAYER`);
    expect(ring).toContain('Mira checks the seals.');
  });
});
