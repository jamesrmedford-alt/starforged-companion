/* global makeTestActor */
/**
 * FLW17.2 · SHEET-WATCH-OVERLAPPING-WRITES-DOUBLE-ATTRIBUTE — fifteenth bug audit probe
 *
 * Scenario: two updates to one PC's sheet are in flight at once. Update A (a move's
 * cause, momentum 2 -> 3) and update B (the player's own edit, health 5 -> 4) both
 * pass preUpdateActor before A's updateActor fires, so both stamp the same
 * before-reading (momentum 2, health 5). A's updateActor fires, then B's.
 *
 * Correct: B's events hold only B's change (health 5 -> 4, cause sheet); the
 *   momentum change appears once, credited to A's move.
 * Today:   B's updateActor diffs the live sheet (momentum 3, health 4) against
 *   the stale stamp, so it records momentum 2 -> 3 AGAIN under the sheet's cause,
 *   plus health 5 -> 4. The record shows two momentum changes.
 *
 * Real path: registerSheetWatch's preUpdateActor / updateActor hooks
 *   (src/record/sheetWatch.js onPreUpdateActor / onUpdateActor), recordEvent.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { registerSheetWatch, recordCause } from '../../../src/record/sheetWatch.js';
import { recordSettled, _resetRecordForTests } from '../../../src/record/record.js';
import { JOURNAL_NAMES } from '../../../src/world/worldJournal.js';
import { installJournalMock } from '../../helpers/fullStateFixture.js';

const MODULE_ID = 'starforged-companion';
const KEY = `${MODULE_ID}.campaignState`;
const SESSION = 'sess-9';

let journals;
const logPage = () => journals.journals.get(JOURNAL_NAMES.sessionLog)?.pages.contents
  .find(p => p.flags?.[MODULE_ID]?.sessionLogPage?.sessionId === SESSION) ?? null;
const changes = () => Object.values(logPage()?.flags?.[MODULE_ID]?.sessionRecord?.events ?? {})
  .filter(e => e.k === 'sheet.changed')
  .map(e => [e.d.what, e.d.from, e.d.to, e.d.cause.kind]);

beforeEach(() => {
  journals = installJournalMock();
  _resetRecordForTests();
  game.user = { isGM: true, id: 'gm' };
  game.users._set([{ id: 'gm', isGM: true, active: true }]);
  game.settings._store.set(KEY, { currentSessionId: SESSION, sessionNumber: 9, currentSceneId: 'sc-1', sceneTruths: [] });
  registerSheetWatch();
});
afterEach(() => {
  journals.restore();
  game.settings._store.delete(KEY);
});

function expand(change) {
  const out = {};
  for (const [path, value] of Object.entries(change)) {
    const parts = path.split('.');
    let cur = out;
    for (const p of parts.slice(0, -1)) cur = (cur[p] ??= {});
    cur[parts.at(-1)] = value;
  }
  return out;
}
function apply(actor, change) {
  for (const [path, value] of Object.entries(change)) {
    const parts = path.split('.');
    let cur = actor;
    for (const p of parts.slice(0, -1)) cur = (cur[p] ??= {});
    cur[parts.at(-1)] = value;
  }
}

describe('sheet watch: two overlapping updates to one sheet', () => {
  it('control: the same two updates one after the other record each change once', async () => {
    const pc = makeTestActor({ id: 'pc-kira', name: 'Kira' });
    const a = { 'system.momentum.value': 3 }, b = { 'system.health.value': 4 };
    const optsA = recordCause({ kind: 'move', res: 'res-1' }), optsB = {};
    Hooks.call('preUpdateActor', pc, expand(a), optsA, 'gm');
    apply(pc, a);
    Hooks.call('updateActor', pc, expand(a), optsA, 'gm');
    Hooks.call('preUpdateActor', pc, expand(b), optsB, 'pl-1');
    apply(pc, b);
    Hooks.call('updateActor', pc, expand(b), optsB, 'pl-1');
    await recordSettled();
    expect(changes()).toEqual([['momentum', 2, 3, 'move'], ['health', 5, 4, 'sheet']]);
  });

  it('overlapping: the second update records only its own change', async () => {
    const pc = makeTestActor({ id: 'pc-kira', name: 'Kira' });
    const a = { 'system.momentum.value': 3 }, b = { 'system.health.value': 4 };
    const optsA = recordCause({ kind: 'move', res: 'res-1' }), optsB = {};
    // both requested before either is applied
    Hooks.call('preUpdateActor', pc, expand(a), optsA, 'gm');
    Hooks.call('preUpdateActor', pc, expand(b), optsB, 'pl-1');
    apply(pc, a);
    Hooks.call('updateActor', pc, expand(a), optsA, 'gm');
    apply(pc, b);
    Hooks.call('updateActor', pc, expand(b), optsB, 'pl-1');
    await recordSettled();
    expect(changes()).toEqual([['momentum', 2, 3, 'move'], ['health', 5, 4, 'sheet']]);
  });
});
