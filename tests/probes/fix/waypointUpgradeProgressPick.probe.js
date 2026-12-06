/* global makeTestActor */
/**
 * FIX07.1 · WAYPOINT-UPGRADE-REOFFERS-STRIPPED-PROGRESS-PICK — fifteenth bug audit probe
 *
 * Scenario: the crew is inside a derelict with no expedition open (the gate lets
 *   Explore a Waypoint through at a site). The move rolls a weak hit and the
 *   player burns momentum, upgrading it to a strong hit.
 * Correct: the upgraded strong hit's choice card offers only "+2 momentum", as
 *   the first-roll path does (PHANTOM-EXPEDITION-FROM-A-WAYPOINT): a "Mark
 *   expedition progress" pick would land on nothing.
 * Today:   burnMomentum.js handleBurnClick builds the choice from
 *   upgradedConsequences -> mapConsequences, and nothing strips the pick (the
 *   stripping helper runs only in movePipeline.js's first-roll path), so the
 *   card offers "Mark expedition progress" and its pick is skipped, no-expedition.
 *
 * Real path: applyBurnFromRelay -> handleBurnClick -> upgradedConsequences ->
 *   reconcileChoices (posts the choice card).
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { applyBurnFromRelay, registerBurnMomentumHook } from '../../../src/moves/burnMomentum.js';
import { invalidateActorCache } from '../../../src/character/actorBridge.js';

const MODULE_ID = 'starforged-companion';
const GM_CTX = { requesterId: 'gm-1', requester: { id: 'gm-1', isGM: true }, requesterIsGM: true, local: true };
const ORIGINAL = { momentumChange: 1, healthChange: 0, spiritChange: 0, supplyChange: 0 };

function makeCard(moveId) {
  const msg = {
    id: 'm1', content: '<div class="sf-move-card"></div>',
    flags: { [MODULE_ID]: { burn: {
      canBurn: true, challengeDice: [2, 6], momentum: 7, outcomeMomentum: 1, markedImpactCount: 0,
      moveId, originalOutcome: 'weak_hit', originalConsequences: ORIGINAL, previewOutcome: 'strong_hit',
      originalApplied: true, actorId: 'pc-roller', resolutionId: null, ptpReversals: null,
      move: { moveTarget: null, moveTargetId: null, combatRank: null, expeditionRank: null },
    } } },
    update: vi.fn(async (changes) => {
      for (const [path, val] of Object.entries(changes)) {
        if (path === 'content') { msg.content = val; continue; }
        const parts = path.split('.');
        let t = msg;
        for (let i = 0; i < parts.length - 1; i++) t = (t[parts[i]] ??= {});
        t[parts.at(-1)] = val;
      }
    }),
  };
  game.messages = { contents: [msg], get: (id) => (id === 'm1' ? msg : null) };
}

const narrate = vi.fn(async () => {});

beforeEach(() => {
  game.actors._reset();
  game.settings._store.clear();
  game.settings._store.set(`${MODULE_ID}.campaignState`, { currentSessionId: 's1' });
  ChatMessage._reset();
  narrate.mockClear();
  registerBurnMomentumHook({ narrate });
  const pc = makeTestActor({ id: 'pc-roller', type: 'character', name: 'Kira', hasPlayerOwner: true,
    system: { momentum: { value: 8, max: 10, min: -6, resetValue: 2 } } });
  game.actors._set('pc-roller', pc);
  invalidateActorCache('pc-roller');
});

const postedHtml = () => (ChatMessage._created ?? ChatMessage.created ?? []).map(m => m?.content ?? '').join('\n')
  + JSON.stringify(ChatMessage.create.mock?.calls ?? []);

describe('Burn Momentum on Explore a Waypoint with no expedition open', () => {
  it('control: Burn on a move without a progress pick posts no expedition pick', async () => {
    makeCard('gather_information');
    expect(await applyBurnFromRelay({ messageId: 'm1' }, GM_CTX)).toEqual({ applied: true });
    expect(postedHtml()).not.toContain('Mark expedition progress');
  });

  it('the upgraded strong hit does not offer "Mark expedition progress"', async () => {
    makeCard('explore_a_waypoint');
    expect(await applyBurnFromRelay({ messageId: 'm1' }, GM_CTX)).toEqual({ applied: true });
    const html = postedHtml();
    expect(html).toContain('+2 momentum');
    expect(html).not.toContain('Mark expedition progress');
  });
});
