/* global makeTestActor */
/**
 * EXTR02.1 · TIER-WRITE-STALE-ARRAY — fifteenth bug audit probe
 *
 * Scenario: Vex's connection card holds one tier detail. A live tier pass
 * (appendDetailToTier, fired from the narrator's setTimeout) and the scene-end
 * migration (appendMigratedTruthToTier) both target her in the same window.
 * Foundry's setFlag is a server round trip, so the second writer reads the
 * card before the first writer's write has landed.
 *
 * Correct: both new details are in the stored generativeTier.
 * Today:   each writer reads the whole flag, awaits, and replaces the array
 *   wholesale; the later write drops the other's detail, yet the migration
 *   returned true (the truth is reported migrated and is stored nowhere).
 *
 * Real path: narrator.js setTimeout -> appendGenerativeTierUpdates ->
 * appendDetailToTier -> persistGenerativeTier; sceneLifecycle.js:832 ->
 * appendMigratedTruthToTier; both -> registry writeEntityFlag -> setFlag.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { appendMigratedTruthToTier, appendDetailToTier } from '../../../src/entities/entityExtractor.js';

const MODULE_ID = 'starforged-companion';
const delay = ms => new Promise(r => setTimeout(r, ms));

function entry(detail) {
  return { sessionId: 's1', sessionNum: 1, detail, source: 'tier_update', pinned: false,
    promoted: false, promotedAt: null, createdAt: Date.now() };
}

let vex;
function seed(writeDelay) {
  vex = makeTestActor({ id: 'npc-vex', name: 'Vex', type: 'character', hasPlayerOwner: false,
    flags: { [MODULE_ID]: { entityType: 'connection', connection: {
      name: 'Vex', generativeTier: [entry('Runs the lower docks')],
    } } } });
  const real = vex.setFlag;
  vex.setFlag = async (mod, key, val) => { await delay(writeDelay); return real(mod, key, val); };
  game.actors._set(vex.id, vex);
}
const stored = () => (vex.getFlag(MODULE_ID, 'connection').generativeTier ?? []).map(e => e.detail);

beforeEach(() => { game.actors._reset(); });

describe('EXTR02.1 generative-tier concurrent writers', () => {
  it('control: sequential writers both land', async () => {
    seed(5);
    await appendMigratedTruthToTier('npc-vex', 'connection', entry('Owes the harbourmaster a favour'));
    await appendDetailToTier({ journalId: 'npc-vex', type: 'connection', record: { name: 'Vex' } },
      'Carries a cracked comm unit', 's1', 1);
    expect(stored()).toEqual(expect.arrayContaining([
      'Runs the lower docks', 'Owes the harbourmaster a favour', 'Carries a cracked comm unit']));
  });

  it('a migration and a live tier detail landing together both survive', async () => {
    seed(20);
    const [migrated, live] = await Promise.all([
      appendMigratedTruthToTier('npc-vex', 'connection', entry('Owes the harbourmaster a favour')),
      appendDetailToTier({ journalId: 'npc-vex', type: 'connection', record: { name: 'Vex' } },
        'Carries a cracked comm unit', 's1', 1),
    ]);
    expect(migrated).toBe(true);
    expect(live).toBe(true);
    expect(stored()).toEqual(expect.arrayContaining([
      'Runs the lower docks', 'Owes the harbourmaster a favour', 'Carries a cracked comm unit']));
  });
});
