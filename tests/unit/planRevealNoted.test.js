/**
 * STARFORGED COMPANION
 * tests/unit/planRevealNoted.test.js
 *
 * Issue #402, change 3a's R3, through the real build of a narration's extras
 * (rules/reachability.md's composition test): a who-vow's plan that the
 * beat's move fulfils is read before it is handed over, and one that does not
 * name one culprit the story has met is reported to the GM on a GM-only ◈
 * Narrative Review card, once a plan (D3: reported, not mended). Round 10's
 * a75 revealed "the foreman" — a pending draft, met — and "Talia Tolari", a
 * name the code had appended, whom the story had never met.
 *
 * Issue #404 (CULPRIT-A-JOB-TITLE): a draft named by its job — "Foreman",
 * from "The dock foreman who holds the manifest." — is no one the story has
 * met (world/storyPeople.js namedByRole), so a plan whose culprit is only
 * "the foreman" names no one, and is reported too: round 11's a79 revealed a
 * man named by his job.
 *
 * Long haul 12 (CULPRIT-A-JOB-TITLE again): its spotlight cutaway (a2)
 * drafted "Quartermaster" and "Spire priest" — "A priest of Hollow Spire's
 * dry cisterns…", whose words a place's capital keeps from reading as a role —
 * and the oath's plan (a3) named the two roles. The reveal's R3 found the
 * Spire Priest met and posted nothing. Whether a draft's name was given is
 * now read where it is drafted (`named`, nameMatch.js nameGivenIn): with
 * `named: false` the plan names no one, and the note posts.
 */

/* global makeTestActor */
import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../../src/api-proxy.js', () => ({ apiPost: vi.fn() }));
vi.mock('../../src/system/campaignTruths.js', async () => {
  const actual = await vi.importActual('../../src/system/campaignTruths.js');
  return { ...actual, buildCampaignTruthsBlock: vi.fn(async () => '') };
});

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildNarratorExtras } from '../../src/narration/narrator.js';
import { createSkeleton } from '../../src/world/secrets.js';
import { extractSidecar } from '../../src/factContinuity/sidecarParser.js';
import { installJournalMock } from '../helpers/fullStateFixture.js';

const MODULE_ID = 'starforged-companion';
const VOW = 'Find who is raiding the Cinder Expanse lanes';
const FOREMAN = 'The raids are run by the foreman who once collected on Mira\'s family debt, using the freight and the sealed plant as cover.';
const notes = () => ChatMessage._created.filter(m => m.flags?.[MODULE_ID]?.worldJournalContradiction === true);

// Long haul 12 (explorations/long-haul-live-20261128-234159): the oath's plan (a3) and the cutaway's people (a2), as kept.
const LH12 = JSON.parse(readFileSync(fileURLToPath(new URL('../../test/ci/playwright/explorations/long-haul-live-20261128-234159/replay.json',
  import.meta.url)), 'utf8')).recording.exchanges;
const replyOf = (x) => (typeof x?.response === 'object' && x.response ? x.response.content.map(c => c?.text ?? '').join('') : String(x?.response ?? ''));
const LH12_TRUTH = extractSidecar(replyOf(LH12.find(e => e.step === 'a3' && e.kind === 'callNarratorAPI>call'))).sidecar.plans[0].truth;
const LH12_PEOPLE = JSON.parse(replyOf(LH12.find(e => e.step === 'a2' && /defaultCallDetectionAPI$/.test(e.kind)))).entities
  .filter(e => e.type === 'connection');
/** The a2 cutaway's people as its draft card kept them — with the narration's reading of each name, or (`named` undefined) none. */
const lh12Drafts = (named) => LH12_PEOPLE.map((e, index) => ({ index, type: 'connection', name: e.name, status: 'pending',
  description: e.description, pronouns: e.pronouns ?? null, ...(named === undefined ? {} : { named }) }));

/** The a2 draft: the foreman, pending. */
const FOREMAN_DRAFTS = [{ index: 0, type: 'connection', name: 'Foreman', status: 'pending', description: 'The dock foreman who holds the manifest.' }];

async function seat(truth, { vowId, drafts = FOREMAN_DRAFTS }) {
  installJournalMock();
  ChatMessage._reset();
  game.user = { id: 'gm-1', isGM: true };
  game.users = [{ id: 'gm-1', isGM: true, active: true }];
  game.settings._store.set(`${MODULE_ID}.worldSnapshot`, false);
  game.actors._reset();
  game.actors._set('npc-tamsin', makeTestActor({ id: 'npc-tamsin', name: 'Tamsin Okoro', type: 'character',
    flags: { [MODULE_ID]: { entityType: 'connection', connection: { _id: 'rec-tamsin', name: 'Tamsin Okoro', active: true } } } }));
  const mira = makeTestActor({ id: 'pc-mira', name: 'Mira Kestrel' });
  mira.items.contents.push({ id: 'vow-item', name: VOW, type: 'progress', parent: mira, flags: { [MODULE_ID]: { vowId } },
    system: { subtype: 'vow', rank: 'dangerous', current: 16, completed: false } });
  game.actors._set('pc-mira', mira);
  game.messages = { contents: [{ id: 'card-a2', timestamp: 1_000, flags: { [MODULE_ID]: { draftEntityCard: true, drafts } } }] };
  const state = { currentSessionId: 'sess-3', sessionNumber: 3, currentSceneId: 'sc-3', connectionIds: ['npc-tamsin'],
    sceneTruths: [], sceneState: { bySubject: {}, sceneId: 'sc-3' } };
  game.settings._store.set(`${MODULE_ID}.campaignState`, state);
  await createSkeleton({ kind: 'vow', subject: { type: 'vow', id: vowId, name: VOW }, truth, clues: ['a factory seal on the crates'],
    sceneId: 'sc-3', sessionId: 'sess-3' }, { byGm: true });
  return state;
}

describe('a fulfilment\'s plan, checked before it is handed over (R3)', () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it('round 10\'s plan — the foreman, and an appended stranger — is reported to the GM, once', async () => {
    const state = await seat(`${FOREMAN} The one behind it is Talia Tolari.`, { vowId: 'vid-10' });
    await buildNarratorExtras('move_resolution', state, { endingTrackIds: ['vid-10'] });
    await vi.waitFor(() => expect(notes()).toHaveLength(1));
    const card = notes()[0];
    expect(card.whisper).toEqual(['gm-1']);
    expect(card.content).toContain('This beat reveals a plan that does not name one person the story has met.');
    expect(card.content).toContain(VOW);
    // The foreman is a job title, no one met: the one the plan names is the stranger.
    expect(card.content).toContain('this beat fulfils the vow, and its plan names someone the story has not met (Talia Tolari, whom the story has not met)');
    expect(card.content).toContain('The plan is yours, in the Secrets panel');
    // Built again — a re-ask, a second beat — it is not told twice.
    await buildNarratorExtras('move_resolution', state, { endingTrackIds: ['vid-10'] });
    await new Promise(r => setTimeout(r, 0));
    expect(notes()).toHaveLength(1);
  });

  it('the plan as the oath decided it — the foreman alone, a job title — is reported: it names no one met (issue #404)', async () => {
    const state = await seat(FOREMAN, { vowId: 'vid-11' });
    await buildNarratorExtras('move_resolution', state, { endingTrackIds: ['vid-11'] });
    await vi.waitFor(() => expect(notes()).toHaveLength(1));
    expect(notes()[0].content).toContain('this beat fulfils the vow, and its plan names no one.');
  });

  it('long haul 12\'s plan, its cutaway\'s drafts read as not named by the narration, is reported: it names no one (CULPRIT-A-JOB-TITLE)', async () => {
    // Setup, as kept: two people drafted by their role, both named in the plan's truth.
    expect(LH12_PEOPLE.map(e => e.name)).toEqual(['Quartermaster', 'Spire priest']);
    expect(LH12_TRUTH).toMatch(/the raiders' quartermaster[\s\S]*the Spire Priest/);
    const state = await seat(LH12_TRUTH, { vowId: 'vid-14', drafts: lh12Drafts(false) });
    await buildNarratorExtras('move_resolution', state, { endingTrackIds: ['vid-14'] });
    await vi.waitFor(() => expect(notes()).toHaveLength(1));
    expect(notes()[0].content).toContain('this beat fulfils the vow, and its plan names no one.');
  });

  it('…and as before, with no reading on the drafts (a card from before it): the role test takes "Spire priest" for someone met, and no note posts', async () => {
    const state = await seat(LH12_TRUTH, { vowId: 'vid-15', drafts: lh12Drafts(undefined) });
    await buildNarratorExtras('move_resolution', state, { endingTrackIds: ['vid-15'] });
    await new Promise(r => setTimeout(r, 0));
    expect(notes()).toHaveLength(0);
  });

  it('control: a plan whose culprit is a person the story has met, by name, is handed over with no note', async () => {
    const state = await seat('The raids are run by Tamsin Okoro, using the freight and the sealed plant as cover.', { vowId: 'vid-13' });
    await buildNarratorExtras('move_resolution', state, { endingTrackIds: ['vid-13'] });
    await new Promise(r => setTimeout(r, 0));
    expect(notes()).toHaveLength(0);
  });

  it('a beat that fulfils no vow reads no plan', async () => {
    const state = await seat(`${FOREMAN} The one behind it is Talia Tolari.`, { vowId: 'vid-12' });
    await buildNarratorExtras('move_resolution', state, {});
    await new Promise(r => setTimeout(r, 0));
    expect(notes()).toHaveLength(0);
  });
});
