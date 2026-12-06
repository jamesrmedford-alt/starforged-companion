/**
 * FIX16.1 · PROGRESS-ROLL-BRIDGE-GATE-IGNORES-IDLE-OVER — fifteenth bug audit probe
 *
 * Scenario: the GM's game is left loaded and idle past SESSION_IDLE_HOURS (4h).
 *   campaignState.sessionActive is still true, the session was last seen 5h ago.
 *   A player presses a track's Progress Roll (a scene challenge: Finish the Scene).
 * Correct: the session is over (sessionInPlay false; the chat gate drops any line),
 *   so movePipelineAvailable is false and the always-works display roll is posted,
 *   not a forced-move bridge line the gate will refuse.
 * Today:   movePipelineAvailable asks isSessionActive (the bare flag), so the
 *   bridge line "Finish the scene — X." (forcedMoveId flag) is posted into a
 *   session the gate treats as over; the player gets no roll.
 *
 * Real path: rollProgress (src/ui/progressTracks.js) -> movePipelineAvailable ->
 *   isSessionActive; the gate at index.js uses sessionInPlay (lifecycle.js).
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { rollProgress } from '../../../src/ui/progressTracks.js';
import { sessionInPlay } from '../../../src/session/lifecycle.js';

const MODULE_ID = 'starforged-companion';
const track = { id: 'tr1', type: 'scene_challenge', label: 'Escape', rank: 'dangerous', ticks: 12 };
let created;
let realCreate;

function setState(hoursAgo, extra = {}) {
  game.settings._store.set(`${MODULE_ID}.campaignState`, {
    sessionActive: true, currentSessionId: 'probe-s1', sessionNumber: 1,
    lastSessionTimestamp: new Date(Date.now() - hoursAgo * 3_600_000).toISOString(),
    ...extra,
  });
}

beforeEach(() => {
  created = [];
  realCreate = global.ChatMessage.create;
  global.ChatMessage.create = vi.fn(async (data) => { created.push(data); return { id: 'm', ...data }; });
});
afterEach(() => { global.ChatMessage.create = realCreate; });

describe('Progress Roll bridge gate', () => {
  it('control: a live session (seen 1h ago) posts the bridge line', async () => {
    setState(1);
    expect(sessionInPlay(game.settings.get(MODULE_ID, 'campaignState'))).toBe(true);
    await rollProgress(track);
    expect(created).toHaveLength(1);
    expect(created[0].flags[MODULE_ID].forcedMoveId).toBe('finish_the_scene');
  });

  it('control: no session begun falls back to the display roll', async () => {
    game.settings._store.set(`${MODULE_ID}.campaignState`, { sessionActive: false });
    await rollProgress(track);
    expect(created).toHaveLength(1);
    expect(created[0].flags?.[MODULE_ID]?.forcedMoveId).toBeUndefined();
  });

  it('a session over after 5 idle hours uses the display roll, not the bridge line', async () => {
    setState(5);
    expect(sessionInPlay(game.settings.get(MODULE_ID, 'campaignState'))).toBe(false);
    await rollProgress(track);
    expect(created).toHaveLength(1);
    expect(created[0].flags?.[MODULE_ID]?.forcedMoveId).toBeUndefined();
  });
});
