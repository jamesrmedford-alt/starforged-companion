/**
 * STARFORGED COMPANION
 * tests/unit/truthsFiledInTheSceneTheyOpened.test.js
 *
 * Known-issues TRUTHS-FILED-A-SCENE-EARLY (the long haul's rounds 7, 10, 11
 * and 12): a scene-opening beat's truths were filed under the scene before.
 * Round 10's a40 `!truth list` put a22's expedition truth under "Scene 1 — the
 * session begins" and a26's Bleakhold truths under the scene after; nothing
 * under Scene 2.
 *
 * The cause, read and confirmed here: the list groups an earlier scene's
 * truths by the record's beat (earlierScenes.js, `beat.scene`), and read.js
 * took a beat's scene from the event that opened it. record.js stamps an
 * event with the scene current when it is recorded, and a beat that begins a
 * scene opens before the scene turns — its line and its move are recorded in
 * the scene before; the scene turns at its narration (narrator.js
 * ensureCurrentScene), and its narration and truths are recorded in the new
 * one. The same beats feed the opening's "What binds" (galleyVignette.js
 * recordedStop: the last played scene's beats), which lost the truths of the
 * beat that began that scene.
 *
 * Now the beat takes the scene its first telling was told in, when that scene
 * began after the beat did (read.js), and its frame as of that telling.
 *
 *   1. On the record, in the order the pipeline writes it: the list, the
 *      opening's What binds and the Session Log; a move that begins a fight; a
 *      superseded first telling; the controls.
 *   2. Through the real pipeline on a booted table: the night line turns the
 *      scene, its narration's fact block sets a truth from the line, the GM
 *      starts another scene — and `!truth list` files the truth under the
 *      night's scene.
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';

import { earlierSceneTruths } from '../../src/factContinuity/earlierScenes.js';
import { readRecord } from '../../src/record/read.js';
import { renderSessionLogBody } from '../../src/record/sessionLogView.js';
import { composeOpeningScene } from '../../src/session/galleyVignette.js';
import { _resetSummaryViewForTests } from '../../src/record/summaryView.js';
import { recordedEvent, recordSourceOf, seedSessionRecord } from '../helpers/sessionRecordSeed.js';
import { installJournalMock } from '../helpers/fullStateFixture.js';
import { simulateTable, USERS } from '../helpers/multiClient.js';
import { withLiveDocuments } from '../helpers/liveDocuments.js';
import { scriptClaude, isReaderCall, readerReply } from '../helpers/faults.js';
import { CampaignStateSchema } from '../../src/schemas.js';

const SESSION = 'sess-7';
const MIRA = { user: 'pl-1', actor: 'pc-mira' };
const NIGHT = 'I watch the Ashen Wake drift off the ring until the next morning.';
const WATCH = 'Mira kept her eyes on the drifting wreck until the next morning';

/** An event of the session, in a scene — stamped as record.js stamps it: the scene current as it is recorded. */
const at = (scene, k, opts = {}) => ({ ...recordedEvent(SESSION, k, opts), scene });
const truthSet = (scene, truth, subject, fact, { nar, basis = 'player' } = {}) =>
  at(scene, 'truth.set', { ref: { truth, nar }, d: { subject: { kind: 'text', text: subject }, fact, by: 'narrator', basis } });
const started = (scene, cause, what, place = null) =>
  at(scene, 'scene.started', { d: { sceneId: scene, reason: cause === 'gm' ? 'scene_command' : 'turn', cause, what, place } });
const ended = (scene) => at(scene, 'scene.ended', { d: { sceneId: scene, turn: true } });

/**
 * Round 10's shape: a scene at Tamsin's stall; the night line turns it — its
 * line recorded in sc-stall, the turn, then its narration's fact block (its
 * truth, its frame) and its card in sc-night; a beat of the night's scene;
 * then the GM begins a third scene.
 */
function nightTurnsTheScene() {
  return [
    at(null, 'session.begun', { d: { number: 7 } }),
    started('sc-stall', 'gm', 'the GM began a new scene', { id: 'set-bleak', type: 'settlement', name: 'Bleakhold Station' }),
    at('sc-stall', 'frame', { ref: { nar: 'n-0' }, d: { location: 'Tamsin Vey\'s ledger stall', present: ['Tamsin Vey'] } }),
    at('sc-stall', 'line', { who: MIRA, ref: { line: 'm-0' }, d: { via: 'typed' }, text: 'I ask Tamsin about the convoy.' }),
    truthSet('sc-stall', 'tr-conv0001', 'Tamsin Vey', 'keeps the convoy ledger', { nar: 'n-0' }),
    at('sc-stall', 'narration', { who: MIRA, ref: { nar: 'n-0', card: 'c-0' }, d: { mode: 'paced', actorId: 'pc-mira' }, text: 'Tamsin taps the ledger.' }),
    // The night line: typed in the stall's scene…
    at('sc-stall', 'line', { who: MIRA, ref: { line: 'm-1' }, d: { via: 'typed' }, text: NIGHT }),
    // …the scene turns at its narration…
    ended('sc-stall'),
    started('sc-night', 'time', `time has passed: "${NIGHT}"`, null),
    // …and the narration's fact block and its card are the night's.
    truthSet('sc-night', 'tr-watc0002', 'the night watch', WATCH, { nar: 'n-1' }),
    at('sc-night', 'frame', { ref: { nar: 'n-1' }, d: { location: 'the Kobayashi IV\'s forward glass', present: [] } }),
    at('sc-night', 'narration', { who: MIRA, ref: { nar: 'n-1', card: 'c-1' }, d: { mode: 'paced', actorId: 'pc-mira' }, text: 'The wreck drifts; the morning comes grey.' }),
    at('sc-night', 'line', { who: MIRA, ref: { line: 'm-2' }, d: { via: 'typed' }, text: 'I check the hull plates for scoring.' }),
    truthSet('sc-night', 'tr-hull0003', 'the hull plates', 'are scored along the ventral seam', { nar: 'n-2' }),
    at('sc-night', 'narration', { who: MIRA, ref: { nar: 'n-2', card: 'c-2' }, d: { mode: 'paced', actorId: 'pc-mira' }, text: 'The plates are scored.' }),
    ended('sc-night'),
    started('sc-gm', 'gm', 'the GM began a new scene', null),
  ];
}

const listOf = (events, current = 'sc-gm') => earlierSceneTruths(
  { currentSessionId: SESSION, currentSceneId: current, sceneTruths: [] },
  { source: recordSourceOf(SESSION, events, { number: 7, names: { 'pc-mira': 'Mira Kestrel' } }) },
).map(g => [g.label, g.truths.map(t => t.id)]);

describe('TRUTHS-FILED-A-SCENE-EARLY — a beat that begins a scene is that scene\'s, on the record', () => {
  it('the night line\'s truth is listed under the night\'s scene, not the stall\'s', () => {
    expect(listOf(nightTurnsTheScene())).toEqual([
      ['Scene 1 — the GM began a new scene (Tamsin Vey\'s ledger stall)', ['tr-conv0001']],
      [`Scene 2 — time has passed: "${NIGHT}" (the Kobayashi IV's forward glass)`, ['tr-watc0002', 'tr-hull0003']],   // was: tr-watc0002 under Scene 1
    ]);
  });

  it('the beat carries its scene\'s frame as of its telling, never the scene before\'s', () => {
    const [session] = readRecord({ session: SESSION }, recordSourceOf(SESSION, nightTurnsTheScene(), { number: 7 })).sessions;
    const night = session.beats.find(b => b.line?.text === NIGHT);
    expect(night.scene).toBe('sc-night');                                             // was: sc-stall
    expect(night.where?.location).toBe('the Kobayashi IV\'s forward glass');           // was: Tamsin Vey's ledger stall
    expect(session.beats.find(b => b.line?.text === 'I ask Tamsin about the convoy.').scene).toBe('sc-stall');
  });

  it('the Session Log heads the night line with the scene it began', () => {
    const [session] = readRecord({ session: SESSION }, recordSourceOf(SESSION, nightTurnsTheScene(), { number: 7 })).sessions;
    const body = renderSessionLogBody(session);
    const head = body.indexOf('<li><em>A new scene — time has passed:');
    const line = body.indexOf('<li>“I watch the Ashen Wake');
    expect(head).toBeGreaterThan(-1);
    expect(line).toBeGreaterThan(-1);
    expect(head, 'before the beat that began it').toBeLessThan(line);
    expect(body, 'the stall\'s frame is no move of the night\'s scene').not.toContain('The scene moves');
  });

  it('a move that begins a fight — its roll card before the turn, no line — files its truths in the fight\'s scene', () => {
    const events = [
      at(null, 'session.begun', { d: { number: 7 } }),
      started('sc-dock', 'gm', 'the GM began a new scene', { id: 'set-bleak', type: 'settlement', name: 'Bleakhold Station' }),
      at('sc-dock', 'frame', { d: { location: 'the docking ring', present: [] } }),
      at('sc-dock', 'move.resolved', { who: MIRA, ref: { res: 'res-fray' }, d: { moveId: 'enter_the_fray', moveName: 'Enter the Fray', statUsed: 'wits', outcome: 'strong_hit' } }),
      at('sc-dock', 'track.begun', { ref: { track: 'trk-wake' }, d: { type: 'combat', label: 'The Ashen Wake', rank: 'dangerous', by: { move: 'enter_the_fray', res: 'res-fray' } } }),
      ended('sc-dock'),
      started('sc-fight', 'fight', 'a fight has begun: The Ashen Wake', null),
      truthSet('sc-fight', 'tr-fray0001', 'Mira', 'is in control of the fight', { nar: 'n-fray', basis: 'dice' }),
      at('sc-fight', 'narration', { who: MIRA, ref: { nar: 'n-fray', res: 'res-fray', card: 'c-fray' }, d: { mode: 'move', actorId: 'pc-mira' }, text: 'You have the cutter\'s measure.' }),
      ended('sc-fight'),
      started('sc-after', 'fight', 'the fight with The Ashen Wake is over', null),
    ];
    expect(listOf(events, 'sc-after')).toEqual([['Scene 2 — a fight has begun: The Ashen Wake', ['tr-fray0001']]]);   // was: under Scene 1
  });

  it('the opening\'s What binds holds the truths of the beat that began the last scene', async () => {
    const journals = installJournalMock();
    _resetSummaryViewForTests();
    try {
      await seedSessionRecord(SESSION, nightTurnsTheScene().slice(0, -3), { number: 7 });   // the session ends in the night's scene
      const actor = { id: 'pc-mira', name: 'Mira Kestrel', type: 'character', system: { biography: '' } };
      const { userMessage } = await composeOpeningScene({ active: [{ actor }], absent: [] },
        { currentSessionId: 'sess-8', sessionNumber: 8 }, { draw: () => 50 });
      const binds = userMessage.split('\n').find(l => l.startsWith('  What binds:')) ?? '';
      expect(binds).toContain(`the night watch — ${WATCH} (the player)`);              // was: not there — filed under the stall's scene
      expect(binds).toContain('the hull plates — are scored along the ventral seam (the player)');
      expect(binds, 'the stall\'s truth is the scene before\'s').not.toContain('convoy ledger');
    } finally {
      journals.restore();
    }
  });

  it('a first telling an upgrade superseded still places its beat; a burn after a later turn moves nothing', () => {
    const move = (scene, res) => at(scene, 'move.resolved', { who: MIRA, ref: { res }, d: { moveId: 'face_danger', moveName: 'Face Danger', statUsed: 'edge', outcome: 'weak_hit' } });
    const told = (scene, nar, res, upgradeOf) => at(scene, 'narration', { who: MIRA, ref: { nar, res, card: `c-${nar}` },
      d: { mode: 'move', actorId: 'pc-mira', ...(upgradeOf ? { upgradeOf } : {}) }, text: `Told: ${nar}.` });
    const superseded = (scene, nar, res) => at(scene, 'narration.removed', { ref: { res }, d: { narrationIds: [nar], by: 'superseded' } });
    // The move began the scene; its telling was burned to a strong hit after.
    const began = [
      at(null, 'session.begun', { d: { number: 7 } }),
      started('sc-a', 'gm', 'the GM began a new scene', null),
      move('sc-a', 'res-1'),
      ended('sc-a'), started('sc-b', 'place', 'the characters are at Hollow Spire', null),
      truthSet('sc-b', 'tr-firs0001', 'the dock', 'is crowded', { nar: 'n-first' }),
      told('sc-b', 'n-first', 'res-1'),
      superseded('sc-b', 'n-first', 'res-1'),
      truthSet('sc-b', 'tr-upgr0002', 'the dock', 'is crowded and loud', { nar: 'n-burn' }),
      told('sc-b', 'n-burn', 'res-1', 'res-1'),
      ended('sc-b'), started('sc-c', 'gm', 'the GM began a new scene', null),
    ];
    const [session] = readRecord({ session: SESSION }, recordSourceOf(SESSION, began, { number: 7 })).sessions;
    expect(session.beats.find(b => b.move?.moveId === 'face_danger').scene).toBe('sc-b');
    expect(listOf(began, 'sc-c')).toEqual([['Scene 2 — the characters are at Hollow Spire', ['tr-upgr0002']]]);

    // Control: the move was told in its own scene; the next line turned the scene; the burn came after it.
    const late = [
      at(null, 'session.begun', { d: { number: 7 } }),
      started('sc-a', 'gm', 'the GM began a new scene', null),
      move('sc-a', 'res-1'),
      told('sc-a', 'n-first', 'res-1'),
      at('sc-a', 'line', { who: MIRA, ref: { line: 'm-9' }, d: { via: 'typed' }, text: 'I head for the lift.' }),
      ended('sc-a'), started('sc-b', 'place', 'the characters are at the lift', null),
      at('sc-b', 'narration', { who: MIRA, ref: { nar: 'n-lift', card: 'c-lift' }, d: { mode: 'paced', actorId: 'pc-mira' }, text: 'The lift groans.' }),
      superseded('sc-b', 'n-first', 'res-1'),
      truthSet('sc-b', 'tr-late0003', 'the cargo', 'is safe', { nar: 'n-burn' }),
      told('sc-b', 'n-burn', 'res-1', 'res-1'),
    ];
    const [later] = readRecord({ session: SESSION }, recordSourceOf(SESSION, late, { number: 7 })).sessions;
    expect(later.beats.find(b => b.move?.moveId === 'face_danger').scene, 'played and first told in sc-a').toBe('sc-a');
    expect(later.beats.find(b => b.line?.text === 'I head for the lift.').scene).toBe('sc-b');
  });

  it('controls: a beat told in the scene it opened in stays there; a scene the GM began before a beat is no beat\'s', () => {
    const events = nightTurnsTheScene().filter(e => !(e.k === 'scene.ended' && e.scene === 'sc-stall') && !(e.k === 'scene.started' && e.scene === 'sc-night'))
      .map(e => (e.scene === 'sc-night' ? { ...e, scene: 'sc-stall' } : e));
    expect(listOf(events)).toEqual([['Scene 1 — the GM began a new scene (Tamsin Vey\'s ledger stall)', ['tr-conv0001', 'tr-watc0002', 'tr-hull0003']]]);
    // A beat whose narration is told in a scene begun before the beat: nothing moves (it was opened there).
    const [session] = readRecord({ session: SESSION }, recordSourceOf(SESSION, nightTurnsTheScene(), { number: 7 })).sessions;
    expect(session.beats.find(b => b.line?.text === 'I check the hull plates for scoring.').scene).toBe('sc-night');
  });
});

describe('TRUTHS-FILED-A-SCENE-EARLY — through the real pipeline', () => {
  let table;
  const gm = () => table.client('gm-1');
  const player = () => table.client('pl-1');
  const quiet = async () => { await table.settle(); await table.drain(); };
  const lastList = () => table.cards(f => f.factContinuityCommand === true && f.verb === 'list').at(-1)?.content ?? '';

  beforeAll(async () => {
    table = withLiveDocuments(await simulateTable({ users: [USERS.GM, USERS.P1] }));
  }, 30_000);
  afterAll(() => table?.teardown());

  beforeEach(async () => {
    await table.reset({ world: { settings: {
      chronicleAutoEntry: false, narratorSessionSummary: false,
      campaignState: { ...CampaignStateSchema, sessionActive: true, currentSessionId: SESSION, sessionStartedId: SESSION,
        sessionNumber: 7, lastSessionTimestamp: new Date().toISOString(), currentSceneId: null, sceneTruths: [] },
    } } });
    (await gm().import('../../src/record/record.js'))._resetRecordForTests();
    await table.setClaudeKey('gm-1', 'sk-ant-gina');
    table.addActor({ id: 'pc-mira', name: 'Mira Kestrel', type: 'character', ownership: { 'pl-1': 3 } });
    // The night line is read as no move and narrated; its narration's fact block sets a truth from the line.
    scriptClaude(table)
      .when(isReaderCall, readerReply({ category: 'downtime', reason: 'A night passes.' }), { times: 5 })
      .when(call => /SIDECAR|NARRATOR ROLE/.test(call.system ?? '') && (call.userText ?? '').includes('until the next morning'),
        `The wreck drifts on; the morning comes grey.\n\`\`\`json\n${JSON.stringify({
          newTruths: [{ subject: 'the night watch', fact: WATCH, from: 'line' }], stateChanges: [],
        })}\n\`\`\``, { times: 1 });
  });
  afterEach(() => table?.claude.reset());

  it('!truth list files the night line\'s truth under the scene it began', async () => {
    await gm().chat('!scene start');
    await quiet();
    const stall = table.world.campaignState().currentSceneId;
    await player().chat(NIGHT, { speaker: { actor: 'pc-mira' } });
    await quiet();
    const night = table.world.campaignState().currentSceneId;
    expect(night, 'the night line turned the scene').not.toBe(stall);
    expect(table.world.campaignState().sceneTruths.map(t => t.fact), 'the live ledger has it in the night\'s scene').toContain(WATCH);
    await gm().chat('!scene start');
    await quiet();
    expect(table.world.campaignState().currentSceneId).not.toBe(night);

    await gm().chat('!truth list');
    await quiet();
    const list = lastList();
    const scene1 = list.indexOf('Scene 1 — ');
    const scene2 = list.indexOf('Scene 2 — time has passed');
    expect(scene2, list).toBeGreaterThan(-1);
    expect(list.indexOf(WATCH), 'listed under Scene 2, the night\'s').toBeGreaterThan(scene2);   // was: under Scene 1
    expect(scene1 < 0 || !list.slice(scene1, scene2).includes(WATCH)).toBe(true);
  }, 60_000);
});
