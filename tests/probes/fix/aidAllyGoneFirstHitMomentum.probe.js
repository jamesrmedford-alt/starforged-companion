/* global makeTestActor */
/**
 * FIX20.1 · AID-ALLY-GONE-FIRST-HIT-MOMENTUM-TO-ROLLER — fifteenth bug audit probe
 * (INCOMPLETE-FIX of UPGRADE-ALLY-GONE-BONUS-TO-ROLLER / AID-ALLY-GONE-BENEFIT-TO-ROLLER)
 *
 * Scenario: Kira rolls Aid Your Ally for Ren and hits (+2 momentum, beneficiary
 * "ally"). Ren's actor is deleted while the roll waits on the confirm dialog
 * and the narrator call. persistResolution then writes the hit.
 *
 * Correct: "A benefit for a character who is gone goes to nobody"
 *   (decisions.md): Kira's momentum is untouched, and the gone ally's share
 *   is reported as not applied.
 * Today:   getActor(allyActorId) is null, the ally branch is skipped, and the
 *   +2 goes to Kira through applyMetersOrNote(actor, meterChanges, ...).
 *
 * Real path: persistResolution (src/moves/persistResolution.js), called by
 * movePipeline after the narrator call with targets.allyActorId.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { persistResolution } from '../../../src/moves/persistResolution.js';

const KEY = 'starforged-companion.campaignState';
const aid = (beneficiary) => ({
  _id: 'res-aid', moveId: 'aid_your_ally', moveName: 'Aid Your Ally', outcome: 'strong_hit',
  consequences: { momentumChange: 2, healthChange: 0, spiritChange: 0, supplyChange: 0, beneficiary },
});
const momentum = (a) => a.system.momentum.value;

function table() {
  const kira = makeTestActor({ id: 'pc-kira', name: 'Kira', type: 'character', hasPlayerOwner: true, system: { momentum: { value: 0, max: 10 } } });
  game.actors._set(kira.id, kira);
  return kira;
}

beforeEach(() => {
  game.actors._reset();
  game.settings._store.clear();
  game.settings._store.set(KEY, { currentSessionId: 's-1' });
});

describe('AID-ALLY-GONE — a first hit for an ally who is gone pays nobody', () => {
  it('control: an ally still in the world gets the momentum, the roller none', async () => {
    const kira = table();
    const ren = makeTestActor({ id: 'pc-ren', name: 'Ren', type: 'character', hasPlayerOwner: true, system: { momentum: { value: 0, max: 10 } } });
    game.actors._set(ren.id, ren);
    await persistResolution(aid('ally'), { currentSessionId: 's-1' }, 'pc-kira', { allyActorId: 'pc-ren' });
    expect(momentum(ren)).toBe(2);
    expect(momentum(kira)).toBe(0);
  });

  it('control: no beneficiary, the roller takes her own momentum', async () => {
    const kira = table();
    await persistResolution(aid(null), { currentSessionId: 's-1' }, 'pc-kira', {});
    expect(momentum(kira)).toBe(2);
  });

  it('the ally deleted before the write: the roller is not paid the ally\'s momentum', async () => {
    const kira = table();
    await persistResolution(aid('ally'), { currentSessionId: 's-1' }, 'pc-kira', { allyActorId: 'pc-gone' });
    // Fails today: 2 — the ally's share lands on the roller.
    expect(momentum(kira)).toBe(0);
  });
});
