/**
 * STARFORGED COMPANION
 * tests/unit/legacyMarkOnTheRecord.test.js
 *
 * Known-issues LEGACY-MARK-REACHES-NO-VIEW (issue #407, a finding in no row:
 * "A legacy mark may reach no view of the record"). The legacy tracks are the
 * crew's, canonical in campaignState; every PC's sheet mirrors them
 * (multiplayer/sharedLegacies.js), and the module's mark reaches the sheets
 * only through that mirror (index.js payLegacyMark → mirrorLegacyToSheets),
 * each write tagged `legacySheetMirror`. The sheet watch records a mirror's
 * write as `mirror` (record/sheetWatch.js) — "a view shows the change once" —
 * and the Session Log, the recap's and the summary's sources and the
 * Chronicle's facts each drop a mirror change. A move's legacy mark had no
 * write that was not a mirror's, so it was shown none times.
 *
 * Shown here where it lands, through the real pipeline on a booted table with
 * two characters: Make a Discovery marks 2 ticks on the crew's discoveries.
 * Now the roller's sheet write is the move's (its cause rides beside the
 * mirror's tag), on the move's beat; each other sheet's stays the mirror's,
 * so the mark is told once.
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';

const control = vi.hoisted(() => ({ interpretation: null, dice: [] }));
vi.mock('../../src/pacing/router.js', async (importOriginal) => ({
  ...(await importOriginal()),
  routePacedInput: vi.fn(async () => ({ runMove: true, decision: 'MOVE', suggestedMove: null })),
}));
vi.mock('../../src/moves/interpreter.js', async (importOriginal) => ({
  ...(await importOriginal()),
  interpretMove: vi.fn(async (text) => ({ ...control.interpretation, playerNarration: text, inputMethod: 'chat' })),
}));
vi.mock('../../src/moves/abilityScanner.js', async (importOriginal) => ({
  ...(await importOriginal()), scanForApplicableAbilities: vi.fn(async () => []),
}));
vi.mock('../../src/ui/settingsPanel.js', async (importOriginal) => ({
  ...(await importOriginal()), confirmInterpretation: vi.fn(async () => true),
}));

import { simulateTable, USERS, MODULE_ID } from '../helpers/multiClient.js';
import { withLiveDocuments } from '../helpers/liveDocuments.js';
import { scriptClaude } from '../helpers/faults.js';
import { CampaignStateSchema } from '../../src/schemas.js';
import { JOURNAL_NAMES } from '../../src/world/worldJournal.js';

const SESSION = 'sess-11';
const REPLY = 'The ruin opens onto a garden under glass.\n```json\n{"newTruths":[],"stateChanges":[]}\n```';

let table;
const gm = () => table.client('gm-1');

beforeAll(async () => {
  table = withLiveDocuments(await simulateTable({ users: [USERS.GM, USERS.P1] }));
}, 30_000);
afterAll(() => table?.teardown());

beforeEach(async () => {
  await table.reset({ world: { settings: {
    chronicleAutoEntry: false, narratorSessionSummary: false, combatTrackerEnabled: false,
    campaignState: { ...CampaignStateSchema, sessionActive: true, currentSessionId: SESSION, sessionStartedId: SESSION, sessionNumber: 11,
      currentSceneId: 'sc-1', sceneTruths: [] },
  } } });
  (await gm().import('../../src/record/record.js'))._resetRecordForTests();
  await table.setClaudeKey('gm-1', 'sk-ant-test');
  table.addActor({ id: 'pc-kira', name: 'Kira', type: 'character', ownership: { 'pl-1': 3 },
    system: { momentum: { value: 2, max: 10, min: -6, resetValue: 2 }, wits: 2, legacies: { quests: 0, bonds: 0, discoveries: 0 } } });
  table.addActor({ id: 'pc-ren', name: 'Ren', type: 'character', ownership: {},
    system: { momentum: { value: 2, max: 10, min: -6, resetValue: 2 }, wits: 1, legacies: { quests: 0, bonds: 0, discoveries: 0 } } });
  scriptClaude(table, { fallback: () => REPLY });
});

async function settled() {
  await table.settle(); await table.drain();
  const { recordSettled } = await gm().import('../../src/record/record.js');
  await gm().run(() => recordSettled());
  await table.settle();
}
function stored() {
  const page = table.journal.contents.find(j => j.name === JOURNAL_NAMES.sessionLog)?.pages.contents
    .find(p => p.flags?.[MODULE_ID]?.sessionRecord?.sessionId === SESSION);
  return Object.values(page?.flags?.[MODULE_ID]?.sessionRecord?.events ?? {});
}

/**
 * Kira makes a discovery, as an Explore a Waypoint match's 🔭 posts it
 * (cardActions.js applyWaypointOracle): the move pipeline's mark of 2 ticks
 * on the crew's discoveries legacy.
 */
async function discovery() {
  await table.client('pl-1').chat('I follow what the waypoint revealed — making a discovery.', { speaker: { actor: 'pc-kira' },
    flags: { [MODULE_ID]: { bypassPacing: true, forcedMoveId: 'make_a_discovery', deferWhileBusy: true, fromWaypoint: true, madeLine: true } } });
  await settled();
}

describe('LEGACY-MARK-REACHES-NO-VIEW — where a move\'s legacy mark lands', () => {
  it('on the record: the roller\'s sheet change is the move\'s, on its beat; the other sheet\'s the mirror\'s', async () => {
    await discovery();
    expect(table.world.campaignState().legacyTracks?.discoveries?.ticks ?? table.world.campaignState().legacyTracks?.discoveries,
      'setup: the crew\'s discoveries legacy is marked').toBeTruthy();
    const move = stored().find(e => e.k === 'move.resolved' && e.d.moveId === 'make_a_discovery');
    expect(move, 'setup: the move is on the record').toBeTruthy();
    const marks = stored().filter(e => e.k === 'sheet.changed' && e.d.what === 'legacy:discoveries')
      .map(e => [e.d.actorId, e.d.from, e.d.to, e.d.cause.kind, e.ref.res ?? null]).sort();
    expect(marks).toEqual([
      ['pc-kira', 0, 2, 'move', move.ref.res],    // was: 'mirror', no res — the module's mark shown by no view
      ['pc-ren', 0, 2, 'mirror', null],
    ]);
  }, 30_000);

  it('in every view: the Session Log page, the recap\'s and the summary\'s sources and the Chronicle\'s facts tell the mark once, as the move\'s', async () => {
    await discovery();
    const [read, log, recap, summary] = await Promise.all([
      gm().import('../../src/record/read.js'), gm().import('../../src/record/sessionLogView.js'),
      gm().import('../../src/record/recapView.js'), gm().import('../../src/record/summaryView.js'),
    ]);
    const session = gm().run(() => read.readRecord({ session: SESSION }).sessions[0]);
    const beat = session.beats.find(b => b.move?.moveId === 'make_a_discovery');
    expect(beat.changes.filter(c => c.cause !== 'mirror').map(c => [c.actor, c.what])).toEqual([['pc-kira', 'legacy:discoveries']]);
    const LINE = 'Discoveries legacy 0 → 2 ticks';
    const body = gm().run(() => log.renderSessionLogBody(session));
    expect(body.split(LINE).length - 1, 'the Session Log page tells it once').toBe(1);                   // was: 0
    const recapText = gm().run(() => recap.recapSource({ read: read.readRecord({ session: 'campaign' }) })).text;
    expect(recapText.split(LINE).length - 1, 'the recap\'s source tells it once').toBe(1);                // was: 0
    const summaryText = gm().run(() => summary.summarySource(read.readRecord({ session: SESSION }).sessions[0]))?.text ?? '';
    expect(summaryText.split(LINE).length - 1, 'the summary\'s source tells it once').toBe(1);            // was: 0
    const chronicle = await gm().import('../../src/record/chronicleView.js');
    const narration = stored().find(e => e.k === 'narration' && e.ref?.res === beat.events.map(id => stored().find(x => x.id === id)).find(x => x?.k === 'move.resolved')?.ref?.res);
    const facts = gm().run(() => chronicle.scribeArgsFor(narration, read.readRecord({ session: SESSION })))?.facts ?? [];
    expect(facts.filter(f => f.includes(LINE)), 'the Chronicle\'s facts tell it once').toHaveLength(1);      // was: none
  }, 30_000);

  it('`!bond`\'s strong hit: its bonds mark is the bonded roll\'s, on its card\'s record id', async () => {
    const { applyBondEffects } = await gm().import('../../src/moves/bondCommand.js');
    await gm().run(() => applyBondEffects({ outcome: 'strong_hit', isMatch: false, actorId: 'pc-kira', cardId: 'bondcard1' },
      { requesterId: 'gm-1', requester: game.users.get('gm-1'), requesterIsGM: true }));
    await settled();
    expect(stored().filter(e => e.k === 'sheet.changed' && e.d.what === 'legacy:bonds')
      .map(e => [e.d.actorId, e.d.cause.kind, e.d.cause.move ?? null, e.ref.res ?? null]).sort()).toEqual([
      ['pc-kira', 'move', 'develop_your_relationship', 'bond-bondcard1'],      // was: 'mirror'
      ['pc-ren', 'mirror', null, null],
    ]);
  }, 30_000);

  it('a vow fulfilled on the sheet: its quests mark is the sheet roll\'s, its roller\'s', async () => {
    table.addItem('pc-kira', { id: 'v-ark', name: 'Find the lost ark', type: 'progress',
      system: { subtype: 'vow', rank: 'dangerous', current: 40, completed: true }, flags: { [MODULE_ID]: { vowId: 'v-ark' } } });
    const index = await gm().import('../../src/index.js');
    await gm().run(() => index.payFulfilledVowNative('Find the lost ark', 'strong_hit', { actorId: 'pc-kira', res: 'native-card9' }));
    await settled();
    expect(stored().filter(e => e.k === 'sheet.changed' && e.d.what === 'legacy:quests')
      .map(e => [e.d.actorId, e.d.cause.kind, e.d.cause.move ?? null, e.ref.res ?? null]).sort()).toEqual([
      ['pc-kira', 'move', 'fulfill_your_vow', 'native-card9'],                // was: 'mirror'
      ['pc-ren', 'mirror', null, null],
    ]);
  }, 30_000);

  it('controls: a player\'s own ▸ on the sheet is the sheet\'s, and the mirror\'s copies of it credit no move', async () => {
    const kira = table.actors.get('pc-kira');
    await table.client('pl-1').run(() => kira.update({ 'system.legacies.discoveries': 1 }));
    await settled();
    expect(stored().filter(e => e.k === 'sheet.changed' && e.d.what === 'legacy:discoveries')
      .map(e => [e.d.actorId, e.d.cause.kind, e.ref.res ?? null]).sort()).toEqual([
      ['pc-kira', 'sheet', null],
      ['pc-ren', 'mirror', null],
    ]);
  }, 30_000);
});
