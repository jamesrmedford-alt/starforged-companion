/* global structuredClone -- tests/setup.js */
/**
 * STARFORGED COMPANION
 * tests/unit/sheetChangesCarryTheirMove.test.js
 *
 * Known-issues RECORD-SHEET-CHANGE-NO-CAUSE — a module sheet write that
 * passes no cause (record/sheetWatch.js `recordCause`) is recorded as
 * `module`: a table beat of its own, not its move's. The vow writes carry
 * theirs since; left were a companion's health, a vehicle's integrity and a
 * sworn vow. Each now rides its write with its move's cause:
 *
 *   - Companion Takes a Hit's strong hit (the outcome effects' +1 health) —
 *     the move's, through the real pipeline;
 *   - Withstand Damage's pick on the command vehicle, and a suffer card's
 *     picks of companion health and integrity (with the pick's other meters)
 *     — the pick's, with its move;
 *   - an asset rider's integrity (with its character meters) — the move's;
 *   - a reverted price's restore of integrity and companion health — the
 *     upgrade's, with its move;
 *   - the inciting vow sworn by its roll, and the vow a Sojourn's need card
 *     writes — the swear's, the Sojourn's.
 *
 * On a booted table with live documents (tests/helpers/liveDocuments.js): the
 * writers' Item updates and creates fire the sheet watch on the canonical GM,
 * read at the session's stored record and its beats.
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
vi.mock('../../src/moves/resolver.js', async (importOriginal) => {
  const original = await importOriginal();
  return { ...original, resolveMove: vi.fn((...args) => {
    const dice = vi.spyOn(Math, 'random');
    for (const d of control.dice) dice.mockReturnValueOnce(d);
    try { return original.resolveMove(...args); } finally { dice.mockRestore(); }
  }) };
});

import { simulateTable, USERS, MODULE_ID } from '../helpers/multiClient.js';
import { withLiveDocuments } from '../helpers/liveDocuments.js';
import { scriptClaude } from '../helpers/faults.js';
import { CampaignStateSchema } from '../../src/schemas.js';
import { JOURNAL_NAMES } from '../../src/world/worldJournal.js';

const SESSION = 'sess-9';
const REPLY = 'It is done.\n```json\n{"newTruths":[],"stateChanges":[]}\n```';
// challenge 3, 4; action die 6: a strong hit
const STRONG = [0.25, 0.35, 0.9];

const COMPANION = { id: 'c-rock', name: 'Rockhorn', type: 'asset',
  system: { category: 'Companion', abilities: [], track: { enabled: true, name: 'Health', value: 3, min: 0, max: 5 } } };
const STARSHIP = { id: 'asset-starship', name: 'Starship', type: 'asset',
  system: { category: 'Command Vehicle', abilities: [], track: { enabled: true, name: 'Integrity', value: 4, min: 0, max: 5 } } };

let table;
const gm = () => table.client('gm-1');

beforeAll(async () => {
  table = withLiveDocuments(await simulateTable({ users: [USERS.GM, USERS.P1] }));
}, 30_000);
afterAll(() => table?.teardown());

beforeEach(async () => {
  await table.reset({ world: { settings: {
    chronicleAutoEntry: false, narratorSessionSummary: false, combatTrackerEnabled: false,
    campaignState: { ...CampaignStateSchema, sessionActive: true, currentSessionId: SESSION, sessionStartedId: SESSION, sessionNumber: 9,
      currentSceneId: 'sc-1', sceneTruths: [], shipIds: ['ship-1'] },
  } } });
  (await gm().import('../../src/record/record.js'))._resetRecordForTests();
  await table.setClaudeKey('gm-1', 'sk-ant-test');
  table.addActor({ id: 'pc-kira', name: 'Kira', type: 'character', ownership: { 'pl-1': 3 },
    system: { momentum: { value: 2, max: 10, min: -6, resetValue: 2 }, health: { value: 5, max: 5 }, heart: 2, iron: 2 },
    items: [structuredClone(COMPANION)] });
  table.addActor({ id: 'ship-1', name: 'Wayfarer', type: 'starship', ownership: { 'pl-1': 3 },
    system: { debility: { battered: false, cursed: false }, notes: '' },
    flags: { [MODULE_ID]: { entityType: 'ship', entityId: 'ship-guid',
      ship: { _id: 'ship-guid', name: 'Wayfarer', integrity: 4, integrityMax: 5, battered: false, isCommandVehicle: true, integritySheetReconciled: true } } },
    items: [structuredClone(STARSHIP)] });
  scriptClaude(table, { fallback: () => REPLY });
});

/** Every write landed and the record written. */
async function settled() {
  await table.settle(); await table.drain();
  const { recordSettled } = await gm().import('../../src/record/record.js');
  await gm().run(() => recordSettled());
  await table.settle();
}
/** The events the session's page holds. */
function stored() {
  const page = table.journal.contents.find(j => j.name === JOURNAL_NAMES.sessionLog)?.pages.contents
    .find(p => p.flags?.[MODULE_ID]?.sessionRecord?.sessionId === SESSION);
  return Object.values(page?.flags?.[MODULE_ID]?.sessionRecord?.events ?? {});
}
const changed = (what) => stored().filter(e => e.k === 'sheet.changed' && e.d.what === what)
  .map(e => ({ from: e.d.from, to: e.d.to, cause: e.d.cause, res: e.ref.res ?? null }));
/** The session's beats, as every view reads them. */
async function beats() {
  const read = await gm().import('../../src/record/read.js');
  return gm().run(() => read.readRecord({ session: SESSION })).sessions[0]?.beats ?? [];
}
async function onGm(fn) {
  const out = await gm().run(fn);
  await settled();
  return out;
}

describe('RECORD-SHEET-CHANGE-NO-CAUSE — a companion\'s health, a vehicle\'s integrity and a sworn vow carry their move', () => {
  it('Companion Takes a Hit\'s strong hit: the companion\'s +1 health is the move\'s, on its beat', async () => {
    control.interpretation = { moveId: 'companion_takes_a_hit', moveName: 'Companion Takes a Hit', statUsed: 'health',
      moveTarget: 'Rockhorn', adds: 0, rationale: 'test', mischiefApplied: false };
    control.dice = STRONG;
    await table.client('pl-1').chat('Rockhorn shakes off the blow.', { speaker: { actor: 'pc-kira' } });
    await settled();
    const move = stored().find(e => e.k === 'move.resolved' && e.d.moveId === 'companion_takes_a_hit');
    expect(move?.d.outcome, 'setup: a strong hit').toBe('strong_hit');
    expect(changed('companion-health')).toEqual([{ from: 3, to: 4, cause: { kind: 'move', move: 'companion_takes_a_hit', res: move.ref.res }, res: move.ref.res }]);   // was: { kind: 'module' }, no res
    const beat = (await beats()).find(b => b.move?.moveId === 'companion_takes_a_hit');
    expect(beat.changes.map(c => c.what)).toContain('companion-health');
    expect((await beats()).filter(b => b.kind === 'table'), 'no table beat of its own').toEqual([]);
  }, 30_000);

  it('Withstand Damage\'s pick on the command vehicle: the integrity it takes is the pick\'s, with its move', async () => {
    const { withstandDamage } = await gm().import('../../src/moves/sufferExecutor.js');
    await onGm(() => withstandDamage(game.actors.get('pc-kira'), null, 1, { sufferCardId: 'card-wd', recordRes: 'res-wd', vehicleActorId: 'ship-1', skipMissingCard: true }));
    expect(changed('integrity')).toEqual([{ from: 4, to: 3, cause: { kind: 'choice', res: 'res-wd', card: 'card-wd' }, res: 'res-wd' }]);   // was: module
  }, 30_000);

  it('a suffer card\'s picks of companion health and integrity — and its other meters — are the pick\'s', async () => {
    const { runSufferResolution } = await gm().import('../../src/moves/sufferDialog.js');
    await onGm(() => runSufferResolution([
      { kind: 'meter', meterKey: 'companionHealth', delta: -1 },
      { kind: 'meter', meterKey: 'integrity', delta: -1 },
      { kind: 'meter', meterKey: 'momentum', delta: 1 },
    ], game.actors.get('pc-kira'), { sufferCardId: 'card-pick', recordRes: 'res-pick', companionItemId: 'c-rock', vehicleActorId: 'ship-1' }));
    const pick = { kind: 'choice', res: 'res-pick', card: 'card-pick' };
    expect(changed('companion-health')).toEqual([{ from: 3, to: 2, cause: pick, res: 'res-pick' }]);    // was: module
    expect(changed('integrity')).toEqual([{ from: 4, to: 3, cause: pick, res: 'res-pick' }]);           // was: module
    expect(changed('momentum')).toEqual([{ from: 2, to: 3, cause: pick, res: 'res-pick' }]);            // was: module
  }, 30_000);

  it('an asset\'s rider on a move: the integrity and the meters it changes are the move\'s', async () => {
    const { applyMeterRiders } = await gm().import('../../src/moves/consequenceRiders.js');
    await onGm(() => applyMeterRiders([{ resource: 'integrity', amount: -1 }, { resource: 'momentum', amount: 1 }],
      { characterActor: game.actors.get('pc-kira'), shipActorId: 'ship-1', resolutionId: 'res-rider' }));
    const move = { kind: 'move', res: 'res-rider' };
    expect(changed('integrity')).toEqual([{ from: 4, to: 3, cause: move, res: 'res-rider' }]);   // was: module
    expect(changed('momentum')).toEqual([{ from: 2, to: 3, cause: move, res: 'res-rider' }]);    // was: module
  }, 30_000);

  it('a reverted price\'s restore of integrity and of a companion\'s health is the upgrade\'s, with its move', async () => {
    const { applyUpgradeStep } = await gm().import('../../src/moves/resultUpgrade.js');
    await onGm(async () => {
      const failures = [];
      await applyUpgradeStep({ effect: 'assetTrack', track: 'integrity', amount: 1, pcId: 'pc-kira', vehicleActorId: 'ship-1', res: 'res-up' }, failures);
      await applyUpgradeStep({ effect: 'assetTrack', track: 'health', amount: 1, pcId: 'pc-kira', itemId: 'c-rock', res: 'res-up' }, failures);
      return failures;
    });
    const upgrade = { kind: 'upgrade', res: 'res-up' };
    expect(changed('integrity')).toEqual([{ from: 4, to: 5, cause: upgrade, res: 'res-up' }]);          // was: module
    expect(changed('companion-health')).toEqual([{ from: 3, to: 4, cause: upgrade, res: 'res-up' }]);   // was: module
  }, 30_000);

  it('the inciting vow, sworn by its roll: its vow.sworn is the swear\'s beat', async () => {
    await gm().run(() => ChatMessage.create({ content: 'An inciting incident.',
      flags: { [MODULE_ID]: { incitingMeta: { vow: { statement: 'Find who sold the convoy routes', rank: 'dangerous' }, clock: null, target: null } } } }));
    await settled();
    const inciting = table.cards(f => !!f.incitingMeta).at(-1);
    const { buildSwearMovePost } = await gm().import('../../src/session/swearVow.js');
    // The ⚔ Swear this vow press posts it (swearVow.js executeSwearVow).
    const post = buildSwearMovePost({ id: inciting._id, flags: inciting.flags });
    control.dice = STRONG;
    await table.client('pl-1').chat(post.content, { speaker: { actor: 'pc-kira' }, flags: post.flags });
    await settled();
    const swear = stored().find(e => e.k === 'move.resolved' && e.d.moveId === 'swear_an_iron_vow');
    expect(swear, 'setup: the swear was rolled').toBeTruthy();
    const sworn = stored().filter(e => e.k === 'vow.sworn');
    expect(sworn.map(e => [e.d.name, e.ref.res ?? null])).toEqual([['Find who sold the convoy routes', swear.ref.res]]);   // was: no res — a table beat
    const beat = (await beats()).find(b => b.move?.moveId === 'swear_an_iron_vow');
    expect(beat.did.map(d => d.kind)).toContain('vow.sworn');
  }, 30_000);

  it('the vow a Sojourn\'s need card writes is sworn on the Sojourn\'s beat', async () => {
    const { postSojournNeedCard, applySojournNeedFromRelay } = await gm().import('../../src/moves/sojournNeed.js');
    const card = await onGm(() => postSojournNeedCard({ actor: game.actors.get('pc-kira'), resolutionId: 'res-soj' }));
    const id = card?.id ?? card?._id;
    expect(id, 'setup: the need card').toBeTruthy();
    await onGm(() => applySojournNeedFromRelay({ messageId: id, way: 'vow', vowName: 'Mend the Spire\'s air plant', rank: 'dangerous' },
      { requesterId: 'gm-1', requester: game.users.get('gm-1'), requesterIsGM: true }));
    expect(stored().filter(e => e.k === 'vow.sworn').map(e => [e.d.name, e.ref.res ?? null]))
      .toEqual([['Mend the Spire\'s air plant', 'res-soj']]);                                          // was: no res
  }, 30_000);
});
