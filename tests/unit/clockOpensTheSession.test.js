/**
 * STARFORGED COMPANION
 * tests/unit/clockOpensTheSession.test.js
 *
 * CLOCK-VIGNETTE-NOT-GIVEN-THE-SCENE (issue #404, round 11 finding 7). Begin a
 * Session's clock vignettes are written first and open the session's scene,
 * which the opening continues (issue #335 Y05). #402's D2 gave the opening's
 * scene the people the last session stopped with — but only when the opening
 * starts that scene. With a clock to narrate, it never does: round 11's a94
 * clock vignette opened session 4's scene with no one in it, wrote the
 * customs clerk as "berth clerk (she/her)" — the only clerk with a pronoun in
 * its request was the reply format's own example — and the opening, told
 * "With them at the end: Clerk (he/him)", was shown her as "she/her" in its
 * scene. The clock vignette now opens the scene as the opening would, and is
 * told the people met who are not yet on record, as play is.
 *
 * Round 11's a94 is read for the seam; the mechanism is replayed on round
 * 10's recording, as pronounsCarriedWithTheFrame.test.js replays it.
 */

/* global makeTestActor */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

vi.mock('../../src/api-proxy.js', () => ({ apiPost: vi.fn() }));
vi.mock('../../src/system/campaignTruths.js', async () => {
  const actual = await vi.importActual('../../src/system/campaignTruths.js');
  return { ...actual, buildCampaignTruthsBlock: vi.fn(async () => '') };
});

import { apiPost } from '../../src/api-proxy.js';
import { narrateOracleFollowup, narrateSessionVignette, narrateClockAdvancement, buildNarratorExtras } from '../../src/narration/narrator.js';
import { composeOpeningScene, openingCarry } from '../../src/session/galleyVignette.js';
import { extractSidecar } from '../../src/factContinuity/sidecarParser.js';
import { applySceneFrame } from '../../src/factContinuity/ledgers.js';
import { recordSettled, _resetRecordForTests } from '../../src/record/record.js';
import { _resetSummaryViewForTests } from '../../src/record/summaryView.js';
import { installJournalMock } from '../helpers/fullStateFixture.js';
import { seedSessionRecord, recordedEvent } from '../helpers/sessionRecordSeed.js';

const MODULE_ID = 'starforged-companion';
const KEY = `${MODULE_ID}.campaignState`;
const kept = (dir) => JSON.parse(readFileSync(fileURLToPath(new URL(`../../test/ci/playwright/explorations/${dir}/replay.json`, import.meta.url)), 'utf8')).recording;
const R10 = kept('long-haul-live-20261127-202557');
const R11 = kept('long-haul-live-20261128-052235');
const textOf = (e) => (typeof e?.response === 'object' ? (e.response?.content ?? []).map(c => c.text ?? '').join('') : e?.response) ?? '';
const recorded = (step, kind) => textOf(R10.exchanges.find(e => e.step === step && new RegExp(`${kind}$`).test(e.kind)));
const r11 = (step, kind) => R11.exchanges.find(e => e.step === step && kind.test(e.kind));
const systemOf = (e) => (e?.system ?? []).map(id => R11.systemSections[id] ?? '').join('\n');
/** The ACTIVE SCENE block's THE SCENE lines (the reply format names "THE SCENE" too). */
const sceneOf = (system) => { const i = system.search(/\nTHE SCENE( —|\n)/); return i < 0 ? '' : system.slice(i + 1, system.indexOf('\n\n', i + 1)); };
const reply = (text) => ({ content: [{ type: 'text', text }], usage: { input_tokens: 1, output_tokens: 1 }, stop_reason: 'end_turn' });

const A26 = recorded('a26', 'narrateResolution');
const A43 = recorded('a43', 'narrateOracleFollowup');
const A47 = recorded('a47', 'narrateSessionVignette');
// a26's clerk entry, as its narration now writes it (pronounsCarriedWithTheFrame.test.js).
const A26_MARKED = A26.replace('"present": ["Mira Kestrel", "customs clerk"]', '"present": ["Mira Kestrel", "customs clerk (she/her)"]');
const CLERK = [{ name: 'customs clerk', pronouns: 'she/her' }];
const CLOCK = { _id: 'clk-raiders', name: 'Cinder Expanse lane raiders', type: 'campaign', filled: 1, segments: 6, triggered: false };
// The clock's reply, as a94's own was, less its fact block.
const CLOCK_PROSE = 'The berth log at the ring office has a new line on it, a water run cleared at dawn and not yet reported in. The clerk reads it twice.';

const BLEAK = { id: 'act-bleak', name: 'Bleakhold Station' };
const QUESTION = 'Is anyone left alive aboard the Cinder Wren?';
const CARD = {
  id: 'card-a43', author: { id: 'pl-1' },
  flags: { [MODULE_ID]: {
    oracleCommandCard: true,
    oracleNarration: { kind: 'oracle_yes_no', oracleName: 'Ask the Oracle (likely)', question: QUESTION, rolledLine: 'd100 = 3 → YES' },
    oracleMemory: { name: 'Ask the Oracle (likely)', question: QUESTION, answer: 'YES' },
  } },
};
const DRAFTS = {
  id: 'card-drafts', timestamp: Date.now(),
  flags: { [MODULE_ID]: { draftEntityCard: true, drafts: [
    { index: 0, type: 'connection', name: 'Dock Watcher', status: 'pending', description: 'A man hovering at the counter, reading the ledger\'s edge.', pronouns: 'he/him' },
  ] } },
};
const mira = () => ({ active: [{ actor: game.actors.get('pc-mira') }], absent: [] });
const stored = () => game.settings.get(MODULE_ID, 'campaignState');
/** Each call's system prompt, by its user message's first words. */
const systems = [];

let journals;
beforeEach(async () => {
  vi.clearAllMocks();
  systems.length = 0;
  ChatMessage._reset();
  game.settings._store.clear();
  game.actors._reset();
  journals = installJournalMock();
  _resetRecordForTests();
  _resetSummaryViewForTests();
  global.game.user = { id: 'gm-1', isGM: true };
  global.game.users = [{ id: 'gm-1', isGM: true, active: true }];
  global.game.messages = { contents: [CARD, DRAFTS], get: (id) => [CARD, DRAFTS].find(m => m.id === id) ?? null };
  game.settings._store.set(`${MODULE_ID}.claudeApiKey`, 'sk-ant-test');
  game.actors._set('pc-mira', makeTestActor({ id: 'pc-mira', name: 'Mira Kestrel' }));
  game.actors._set(BLEAK.id, makeTestActor({ id: BLEAK.id, name: BLEAK.name, type: 'location',
    flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: 'rec-bleak', name: BLEAK.name } } } }));
  const state = {
    currentSessionId: 's-2', sessionNumber: 2, currentSceneId: 'sc-s-2', sessionActive: true,
    currentLocationId: BLEAK.id, currentLocationType: 'settlement', settlementIds: [BLEAK.id],
    sceneTruths: [], sceneState: { bySubject: {}, sceneId: 'sc-s-2' }, sceneFrame: null,
  };
  applySceneFrame(extractSidecar(A26_MARKED).sidecar.sceneFrame, state, { narrationId: 'nar-a26' });
  game.settings._store.set(KEY, state);
  await seedSessionRecord('s-2', [
    recordedEvent('s-2', 'session.begun', { d: { number: 2, table: {} } }),
    recordedEvent('s-2', 'scene.started', { d: { sceneId: 'sc-s-2', reason: 'arrival', cause: 'place', what: 'the ship arrives',
      place: { id: BLEAK.id, type: 'settlement', name: BLEAK.name } } }),
  ], { number: 2 });
  apiPost.mockImplementation(async (_url, _headers, body) => {
    const user = String(body?.messages?.[0]?.content ?? '');
    const system = Array.isArray(body?.system) ? body.system.map(b => b.text ?? '').join('\n') : String(body?.system ?? '');
    systems.push({ user, system });
    if (/^The clock "/.test(user)) return reply(CLOCK_PROSE);
    if (/^OPENING VIGNETTE/.test(user)) return reply(A47);
    return reply('The story so far.');
  });
});
afterEach(() => journals.restore());

/** Session 2's last beat (a43), then the break: session 3 begins where session 2 stopped. */
async function toSessionThree() {
  apiPost.mockImplementationOnce(async () => reply(A43));
  await narrateOracleFollowup({
    kind: 'oracle_yes_no', oracleName: 'Ask the Oracle (likely)', question: QUESTION, rolledLine: 'd100 = 3 → YES',
    campaignState: structuredClone(stored()), speakerActorId: null, oracleCardId: CARD.id,
  });
  await vi.waitFor(() => expect(stored().sceneFrame?.location).toBe('Bleakhold Station dock ring'));
  await recordSettled();
  game.settings._store.set(KEY, { ...stored(), currentSessionId: 's-3', sessionNumber: 3, currentSceneId: null, sceneFrame: null,
    sceneTruths: [], sceneState: { bySubject: {}, sceneId: null } });
}

describe('CLOCK-VIGNETTE-NOT-GIVEN-THE-SCENE — the session\'s clock vignette opens its scene as the opening would (issue #404)', () => {
  it('reads the kept run (setup): a94\'s clock opened session 4\'s scene with no one; the opening was shown its "she/her"', () => {
    const clock = r11('a94', /narrateClockAdvancement$/);
    const opening = r11('a94', /narrateSessionVignette$/);
    expect(sceneOf(systemOf(clock))).not.toContain('Present:');
    expect(sceneOf(systemOf(clock))).not.toContain('Not yet on record');
    expect(textOf(clock)).toContain('goes back to her slate');
    expect(textOf(clock)).toContain('"present": ["Mira Kestrel (she/her)", "berth clerk (she/her)"]');
    expect(opening.user).toContain('  With them at the end: Clerk (he/him).');
    expect(sceneOf(systemOf(opening))).toContain('  Present:  Mira Kestrel (she/her), berth clerk (she/her)');
  });

  it('the carry the clock is given is the opening\'s own', async () => {
    await toSessionThree();
    const { carry } = await composeOpeningScene(mira(), stored(), { draw: () => 50 });
    expect(await openingCarry(stored())).toEqual(carry);
    expect(carry).toEqual({ present: ['customs clerk'], pronouns: CLERK, place: BLEAK.name });
    // The table's own word on where the session picks up outranks the record.
    expect(await openingCarry(stored(), { pickUp: 'Aboard the ship, a day out.' })).toBeNull();
  });

  it('the clock vignette\'s scene opens with the clerk and her pronouns, and the opening continues it', async () => {
    await toSessionThree();
    const carry = await openingCarry(stored());
    await narrateClockAdvancement({ clock: CLOCK, campaignState: structuredClone(stored()), opensSession: true, carry });
    await vi.waitFor(() => expect(stored().currentSceneId).toBeTruthy());
    const scene = stored().currentSceneId;
    const clockCall = systems.find(c => /^The clock "/.test(c.user));
    // The session's first narration opens its scene, and its head says so. It read "THE SCENE — began when the
    // session begins.": a scene's first beat has no narration of its own yet, and was read as a scene with no
    // beat count (SCENE-FIRST-BEAT-UNCOUNTED, found by issue #410's measure of the deadline sentence —
    // test/ci/playwright/measures/deadline-line; narrator.js sceneNarrationsOf).
    expect(sceneOf(clockCall.system)).toMatch(/^THE SCENE — begins with this beat: the session begins\./);
    expect(sceneOf(clockCall.system)).toContain('  Present:  customs clerk (she/her)');
    expect(stored().sceneFrame).toMatchObject({ present: ['customs clerk'], pronouns: CLERK });
    // The opening, after it: the same scene, the clerk still in it.
    const { userMessage, carry: again } = await composeOpeningScene(mira(), stored(), { draw: () => 50 });
    await narrateSessionVignette({ userMessage, campaignState: structuredClone(stored()), carry: again });
    await recordSettled();
    expect(stored().currentSceneId).toBe(scene);
    const openingCall = systems.find(c => /^OPENING VIGNETTE/.test(c.user));
    expect(sceneOf(openingCall.system)).toContain('  Present:  customs clerk (she/her)');
  });

  it('control: opened as before — no carry — the clock\'s scene has no one in it', async () => {
    await toSessionThree();
    await narrateClockAdvancement({ clock: CLOCK, campaignState: structuredClone(stored()) });
    await vi.waitFor(() => expect(stored().currentSceneId).toBeTruthy());
    const clockCall = systems.find(c => /^The clock "/.test(c.user));
    expect(sceneOf(clockCall.system)).not.toContain('Present:');
    expect(stored().sceneFrame ?? null).toBeNull();
  });

  it('a clock vignette is told the people met who are not yet on record, as play is', async () => {
    const extras = await buildNarratorExtras('clock_advance', stored(), {});
    expect(extras.pendingPeople.map(p => [p.name, p.pronouns])).toEqual([['Dock Watcher', 'he/him']]);
    // …and a vignette of the session's is still not (no change asked there).
    expect((await buildNarratorExtras('session_vignette', stored(), {})).pendingPeople).toEqual([]);
  });
});
