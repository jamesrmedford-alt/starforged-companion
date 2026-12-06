/* global makeTestActor */
/**
 * FLW28.1 · RELAYED-FRAME-NO-AWAY-GUARD — fifteenth bug audit probe
 * (INCOMPLETE-FIX of CHARACTERS-MOVED-BY-THE-NARRATION, round 7)
 *
 * Scenario: no keyed GM is connected, so a player's keyed client narrates an
 * oracle complication follow-up whose obligations carry a [here] block naming
 * Tamsin Okoro, whom the record has at another settlement. Its fact block's
 * sceneFrame lists her under `present`. The player's client relays the
 * sidecar to the canonical GM (narrator.sidecar -> applyRelayedNarratorSidecar).
 *
 * Correct: the frame stored on the GM keeps her out of `present`, as the very
 *   same fact block applied on the GM's own client does (applySidecarSideData
 *   reads ctx.obligations' [here] people as `away`; framedAtThePlace drops them).
 * Today:   relayNarratorSidecar's payload carries no obligations and the GM's
 *   ctx has none, so `away` is [] and Tamsin is kept in the stored `present`.
 *
 * Real path: applyNarratorSidecar (GM, with obligations) vs
 * applyRelayedNarratorSidecar -> applySidecarSideData -> framedAtThePlace.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { applyNarratorSidecar, applyRelayedNarratorSidecar } from '../../../src/narration/narrator.js';

const MODULE_ID = 'starforged-companion';
const KEY = `${MODULE_ID}.campaignState`;
const settle = async () => { for (let i = 0; i < 10; i++) await new Promise(r => setTimeout(r, 0)); };

const SIDECAR = {
  newTruths: [], stateChanges: [],
  sceneFrame: { location: "the Kobayashi IV's berth, Bleakhold Station", present: ['Mira Kestrel', 'Tamsin Okoro'], situation: 'A hand on the hatch' },
};
const HERE = [{ kind: 'here', people: [{ name: 'Tamsin Okoro' }] }];

function seed() {
  game.settings._store.clear();
  game.users = Object.assign([{ id: 'gm-1', isGM: true, active: true }], {
    get: (id) => (id === 'gm-1' ? { id: 'gm-1', isGM: true, active: true } : null),
  });
  game.user = game.users[0];
  game.messages = { contents: [] };
  game.actors._reset();
  game.actors._set('pc-mira', makeTestActor({ id: 'pc-mira', name: 'Mira Kestrel' }));
  game.actors._set('pc-ren', makeTestActor({ id: 'pc-ren', name: 'Ren Ashe' }));
  return {
    currentSessionId: 'sess-1', sessionNumber: 1, currentSceneId: 'sc-1', sessionActive: true,
    sceneTruths: [], sceneState: { bySubject: {}, sceneId: 'sc-1' }, xCardedNarrationIds: [],
    sceneFrame: { location: "the Kobayashi IV's berth, Bleakhold Station", present: ['Mira Kestrel', 'Ren Ashe'], sceneId: 'sc-1' },
  };
}

describe('FLW28.1 relayed frame keeps people the record has elsewhere out of present', () => {
  beforeEach(() => { Hooks.callAll = () => {}; });

  it('control: the GM applying the fact block itself, with the [here] obligation, drops Tamsin', () => {
    const cs = seed();
    const raw = 'A hand lands on the hatch.\n```json\n' + JSON.stringify(SIDECAR) + '\n```';
    applyNarratorSidecar(raw, cs, { obligations: HERE, mode: 'oracle_followup', narrationId: 'nar-1' });
    expect(cs.sceneFrame.present).not.toContain('Tamsin Okoro');
    expect(cs.sceneFrame.present).toContain('Mira Kestrel');
  });

  it('the same fact block relayed from a player client is held to the same record', async () => {
    const cs = seed();
    game.settings._store.set(KEY, cs);
    await applyRelayedNarratorSidecar({
      sidecar: SIDECAR, sceneId: 'sc-1', narrationId: 'nar-1', mode: 'oracle_followup',
    }, { requesterIsGM: false });
    await settle();
    const stored = game.settings._store.get(KEY);
    expect(stored.sceneFrame.narrationId).toBe('nar-1');
    expect(stored.sceneFrame.present).not.toContain('Tamsin Okoro');
  });
});
