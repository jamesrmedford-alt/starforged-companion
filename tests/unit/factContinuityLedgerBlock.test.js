/**
 * STARFORGED COMPANION
 * tests/unit/factContinuityLedgerBlock.test.js
 *
 * Unit tests for buildLedgerBlock (Section 6.5) and the master-toggle gating
 * threaded through buildNarratorSystemPrompt. fact-continuity scope §6, §12.
 */

import { describe, it, expect } from 'vitest';

import {
  buildLedgerBlock,
  buildNarratorSystemPrompt,
} from '../../src/narration/narratorPrompt.js';
import { applySidecar } from '../../src/factContinuity/ledgers.js';


// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

function makeCampaignState(overrides = {}) {
  return {
    safety:            { lines: [], veils: [], privateLines: [] },
    worldTruths:       {},
    connectionIds:     [],
    currentSessionId:  'ssn-test',
    currentSceneId:    'sc-test',
    dismissedEntities: [],
    sceneTruths:       [],
    sceneState:        { bySubject: {}, sceneId: null },
    ...overrides,
  };
}

// The GM's facts — they bind (overhaul 2 §5.1): WHAT BINDS and STANDING NOW.
function seed(cs, { truths = [], stateChanges = [] } = {}) {
  applySidecar({ newTruths: truths, stateChanges }, { campaignState: cs, asserter: 'gm' });
  return cs;
}


// ─────────────────────────────────────────────────────────────────────────────
// buildLedgerBlock — basic rendering
// ─────────────────────────────────────────────────────────────────────────────

describe('buildLedgerBlock — basic rendering', () => {
  it('returns empty when both ledgers are empty', () => {
    const out = buildLedgerBlock(makeCampaignState());
    expect(out.combined).toBe('');
    expect(out.binds).toBe('');
    expect(out.standing).toBe('');
  });

  it('renders scene-kind truths with the standard header (always in scope)', () => {
    const cs = seed(makeCampaignState(), {
      truths: [{ subject: 'scene', fact: 'The wind has died' }],
    });
    const out = buildLedgerBlock(cs);
    expect(out.header).toMatch(/ACTIVE SCENE — WHAT BINDS, AND WHAT THE NARRATION DESCRIBED/);
    expect(out.binds).toMatch(/WHAT BINDS[^\n]*\n {2}scene — The wind has died \(the GM\)/);
    expect(out.standing).toBe('');
    expect(out.combined).toMatch(/scene — The wind has died/);
  });

  it('renders scene-kind state under STANDING NOW', () => {
    const cs = seed(makeCampaignState(), {
      stateChanges: [
        { subject: 'scene', attribute: 'lighting', value: 'dim'    },
        { subject: 'scene', attribute: 'weather',  value: 'still'  },
      ],
    });
    const out = buildLedgerBlock(cs);
    expect(out.standing).toMatch(/STANDING NOW:/);
    expect(out.standing).toMatch(/scene — lighting: dim \(the GM\)/);
    expect(out.standing).toMatch(/scene — weather: still/);
  });

  it('renders both subsections when both ledgers have content', () => {
    const cs = seed(makeCampaignState(), {
      truths:       [{ subject: 'scene', fact: 'Comms are jammed' }],
      stateChanges: [{ subject: 'scene', attribute: 'lighting', value: 'red' }],
    });
    const out = buildLedgerBlock(cs);
    expect(out.combined).toMatch(/WHAT BINDS/);
    expect(out.combined).toMatch(/STANDING NOW/);
    // Truths come before state.
    expect(out.combined.indexOf('WHAT BINDS'))
      .toBeLessThan(out.combined.indexOf('STANDING NOW:'));
  });

  it('moves retracted truths out of WHAT BINDS and into the CORRECTED block', () => {
    // NARR-RETRACT-PASSIVE: a bare strike used to just disappear from the
    // prompt — now it renders as an explicit do-not-re-assert line.
    const cs = seed(makeCampaignState(), {
      truths: [{ subject: 'scene', fact: 'The wind has died' }],
    });
    cs.sceneTruths[0].retracted = true;
    const out = buildLedgerBlock(cs);
    expect(out.binds).toBe('');
    expect(out.corrections).toMatch(/do NOT re-assert/);
    expect(out.corrections).toMatch(/scene — The wind has died/);
    expect(out.combined).toMatch(/CORRECTED/);
  });
});


// ─────────────────────────────────────────────────────────────────────────────
// buildLedgerBlock — retraction defense (NARR-RETRACT-PASSIVE)
// ─────────────────────────────────────────────────────────────────────────────

describe('buildLedgerBlock — retraction defense', () => {
  it('does not list a corrected (replaced) truth under CORRECTED — the replacement stands', () => {
    const cs = seed(makeCampaignState(), {
      truths: [
        { subject: 'scene', fact: 'The relay is dead'    },
        { subject: 'scene', fact: 'The relay is damaged' },
      ],
    });
    cs.sceneTruths[0].retracted   = true;
    cs.sceneTruths[0].correctedTo = cs.sceneTruths[1].id;
    const out = buildLedgerBlock(cs);
    expect(out.corrections).toBe('');
    expect(out.binds).toMatch(/The relay is damaged/);
    expect(out.combined).not.toMatch(/The relay is dead/);
  });

  it('caps the CORRECTED block at the five most recent bare strikes', () => {
    const cs = seed(makeCampaignState(), {
      truths: Array.from({ length: 7 }, (_, i) =>
        ({ subject: 'scene', fact: `Struck fact ${i + 1}` })),
    });
    for (const t of cs.sceneTruths) t.retracted = true;
    const out = buildLedgerBlock(cs);
    expect(out.corrections).not.toMatch(/Struck fact 1\b/);
    expect(out.corrections).not.toMatch(/Struck fact 2\b/);
    expect(out.corrections).toMatch(/Struck fact 3\b/);
    expect(out.corrections).toMatch(/Struck fact 7\b/);
  });

  it('keeps the CORRECTED block under budget pressure (state drops first)', () => {
    const cs = seed(makeCampaignState(), {
      truths:       [{ subject: 'scene', fact: 'Load-bearing struck fact' }],
      stateChanges: [{ subject: 'scene', attribute: 'lighting', value: 'dim' }],
    });
    cs.sceneTruths[0].retracted = true;
    const out = buildLedgerBlock(cs, { maxTokens: 1 });
    expect(out.standing).toBe('');
    expect(out.corrections).toMatch(/Load-bearing struck fact/);
  });
});


// ─────────────────────────────────────────────────────────────────────────────
// buildLedgerBlock — filtering
// ─────────────────────────────────────────────────────────────────────────────

describe('buildLedgerBlock — filtering', () => {
  it('includes entity truths only for matched entity IDs', () => {
    const entities = [
      { _id: 'JE.x7-rec', journalId: 'JE.x7', entityType: 'connection', name: 'Vance' },
      { _id: 'JE.y9-rec', journalId: 'JE.y9', entityType: 'connection', name: 'Tora' },
    ];
    const cs = makeCampaignState();
    applySidecar(
      { newTruths: [
          { subject: 'Vance', fact: 'Walks with a limp' },
          { subject: 'Tora',  fact: 'Carries a bowie knife' },
        ],
        stateChanges: [],
      },
      { campaignState: cs, entities, asserter: 'gm' },
    );
    const out = buildLedgerBlock(cs, {
      matchedEntityIds: ['JE.x7'],
      entityNamesById:  { 'JE.x7': 'Vance' },
    });
    expect(out.combined).toMatch(/Vance — Walks with a limp/);
    expect(out.combined).not.toMatch(/Tora/);
  });

  // Issue #286 B4: a text subject needed its exact phrase in the player's
  // text, so "dock master" or "her" lost "the dockmaster". The ledger holds
  // only this scene, so its unrecorded figures and places are always in scope.
  it('keeps every text-subject truth of the scene in scope — no exact phrase needed', () => {
    const cs = seed(makeCampaignState(), {
      truths: [
        { subject: 'the dockmaster',   fact: 'Owes the Covenant three months of fees' },
        { subject: 'Bartender',        fact: 'Watches the door' },
      ],
    });
    const out = buildLedgerBlock(cs, {});
    expect(out.combined).toMatch(/the dockmaster — Owes the Covenant three months of fees/);
    expect(out.combined).toMatch(/Bartender — Watches the door/);
  });

  it('always includes scene-kind subjects regardless of matchedEntityIds', () => {
    const cs = seed(makeCampaignState(), {
      truths: [{ subject: 'scene', fact: 'The wind has died' }],
    });
    const out = buildLedgerBlock(cs, { matchedEntityIds: [] });
    expect(out.combined).toMatch(/scene — The wind has died/);
  });

  it('treats currentLocationId as an implicit matched entity', () => {
    const entities = [
      { _id: 'JE.loc1-rec', journalId: 'JE.loc1', entityType: 'settlement', name: 'Bleakhold' },
    ];
    const cs = makeCampaignState();
    applySidecar(
      { newTruths: [{ subject: 'Bleakhold', fact: 'Run by the Covenant' }], stateChanges: [] },
      { campaignState: cs, entities, asserter: 'gm' },
    );
    const out = buildLedgerBlock(cs, {
      currentLocationId: 'JE.loc1',
      entityNamesById:   { 'JE.loc1': 'Bleakhold' },
    });
    expect(out.combined).toMatch(/Bleakhold — Run by the Covenant/);
  });

  it('renders entity labels from entityNamesById, falling back to entity ID', () => {
    const entities = [{ _id: 'JE.x7-rec', journalId: 'JE.x7', entityType: 'connection', name: 'Vance' }];
    const cs = makeCampaignState();
    applySidecar(
      { newTruths: [{ subject: 'Vance', fact: 'a' }], stateChanges: [] },
      { campaignState: cs, entities, asserter: 'gm' },
    );
    const withName = buildLedgerBlock(cs, {
      matchedEntityIds: ['JE.x7'],
      entityNamesById:  { 'JE.x7': 'Vance Eustacia' },
    });
    expect(withName.combined).toMatch(/Vance Eustacia — a/);

    const withoutName = buildLedgerBlock(cs, {
      matchedEntityIds: ['JE.x7'],
    });
    expect(withoutName.combined).toMatch(/JE\.x7 — a/);
  });
});


// ─────────────────────────────────────────────────────────────────────────────
// buildLedgerBlock — token cap
// ─────────────────────────────────────────────────────────────────────────────

describe('buildLedgerBlock — maxTokens', () => {
  it('drops the standing state when total tokens exceed the cap; what binds remains', () => {
    const cs = makeCampaignState();
    // Push enough state to blow past 50 tokens (well below normal usage).
    const stateChanges = [];
    for (let i = 0; i < 30; i++) {
      stateChanges.push({ subject: 'scene', attribute: `attr${i}`, value: `value-with-some-length-${i}` });
    }
    applySidecar(
      { newTruths: [{ subject: 'scene', fact: 'It is raining' }], stateChanges },
      { campaignState: cs, asserter: 'gm' },
    );
    const out = buildLedgerBlock(cs, { maxTokens: 50 });
    expect(out.binds).toMatch(/scene — It is raining/);
    // The cap is the standing and described tiers' own (issue #404,
    // NARRATOR-FACTS-NOT-SHOWN-BACK): the standing state sheds to it.
    expect(out.tokenEstimates.standing).toBeLessThanOrEqual(50);
    expect(out.standing.split('\n').length - 1).toBeLessThan(30);
  });

  it('keeps both blocks when total tokens fit under the cap', () => {
    const cs = seed(makeCampaignState(), {
      truths:       [{ subject: 'scene', fact: 'Short' }],
      stateChanges: [{ subject: 'scene', attribute: 'a', value: 'b' }],
    });
    const out = buildLedgerBlock(cs, { maxTokens: 1000 });
    expect(out.binds).not.toBe('');
    expect(out.standing).not.toBe('');
  });

  // Issue #286 A6: the whole state block used to drop at once, REQUIRED
  // location and condition included, as soon as truths filled the cap.
  const truths = Array.from({ length: 7 }, (_, i) => ({
    subject: 'scene', fact: `Established detail number ${i + 1} about the derelict's spine corridor`,
  }));
  // The cap counts the tiers that can shed (issue #404, NARRATOR-FACTS-NOT-SHOWN-BACK).
  const total = (out) => out.tokenEstimates.standing + out.tokenEstimates.described;

  it('sheds other attributes before a character\'s location and condition', () => {
    const required = [
      { subject: 'Vance', attribute: 'location',  value: 'aboard his shuttle' },
      { subject: 'Vance', attribute: 'condition', value: 'bleeding from the shoulder' },
    ];
    const budget = total(buildLedgerBlock(seed(makeCampaignState(), { truths, stateChanges: required }), {}));
    const cs = seed(makeCampaignState(), { truths, stateChanges: [
      required[0],
      { subject: 'Vance', attribute: 'mood', value: 'guarded and sour' },
      required[1],
      { subject: 'scene', attribute: 'lighting', value: 'flickering red emergency strips' },
    ] });
    const out = buildLedgerBlock(cs, { maxTokens: budget });
    // (A text subject's state key is lowercased; its label keeps the case
    // the narrator wrote — TEXT-SUBJECT-LOWERCASE.)
    expect(out.standing).toContain('Vance — location: aboard his shuttle');
    expect(out.standing).toContain('Vance — condition: bleeding from the shoulder');
    expect(out.standing).not.toContain('mood');
    expect(out.standing).not.toContain('lighting');
    expect(out.binds.split('\n')).toHaveLength(8);
    expect(total(out)).toBeLessThanOrEqual(budget);
  });

  it('sheds the oldest line first among equals', () => {
    const cs = seed(makeCampaignState(), { truths, stateChanges: [
      { subject: 'scene', attribute: 'lighting', value: 'dim amber' },
      { subject: 'scene', attribute: 'sound',    value: 'a slow metallic ticking' },
    ] });
    const lighting = cs.sceneState.bySubject.scene.find(e => e.attribute === 'lighting');
    lighting.updatedAt -= 10_000;
    const full = buildLedgerBlock(cs, { maxTokens: Infinity });
    const out = buildLedgerBlock(cs, { maxTokens: total(full) - 3 });
    expect(out.standing).toContain('scene — sound: a slow metallic ticking');
    expect(out.standing).not.toContain('lighting');
  });
});


// ─────────────────────────────────────────────────────────────────────────────
// Gating — master toggle from buildNarratorSystemPrompt
// ─────────────────────────────────────────────────────────────────────────────

describe('fact-continuity gating in buildNarratorSystemPrompt', () => {
  function settings(overrides = {}) {
    return {
      narrationTone:         'wry',
      narrationPerspective:  'second_person',
      narrationLength:       3,
      narrationInstructions: '',
      ...overrides,
    };
  }

  it('emits the sidecar instruction and ledger block by default', () => {
    const cs = seed(makeCampaignState(), {
      truths: [{ subject: 'scene', fact: 'The wind has died' }],
    });
    const prompt = buildNarratorSystemPrompt(cs, settings(), null, '', {});
    expect(prompt).toMatch(/RESPONSE FORMAT — MANDATORY SIDECAR/);
    expect(prompt).toMatch(/ACTIVE SCENE — WHAT BINDS/);
  });

  it('omits sidecar instruction and ledger block when factContinuityEnabled is false', () => {
    const cs = seed(makeCampaignState(), {
      truths: [{ subject: 'scene', fact: 'The wind has died' }],
    });
    const prompt = buildNarratorSystemPrompt(
      cs, settings({ factContinuityEnabled: false }), null, '', {},
    );
    expect(prompt).not.toMatch(/RESPONSE FORMAT — MANDATORY SIDECAR/);
    expect(prompt).not.toMatch(/ACTIVE SCENE — WHAT BINDS/);
  });

  it('omits the ledger block when factContinuityLedgerInContext is false but keeps sidecar', () => {
    const cs = seed(makeCampaignState(), {
      truths: [{ subject: 'scene', fact: 'The wind has died' }],
    });
    const prompt = buildNarratorSystemPrompt(
      cs, settings({ factContinuityEnabled: true, factContinuityLedgerInContext: false }),
      null, '', {},
    );
    expect(prompt).toMatch(/RESPONSE FORMAT — MANDATORY SIDECAR/);
    expect(prompt).not.toMatch(/ACTIVE SCENE — WHAT BINDS/);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Scene frame rendering + scoping (narrator-memory A4)
// ─────────────────────────────────────────────────────────────────────────────

describe('buildLedgerBlock — scene frame', () => {
  function frameState(overrides = {}) {
    return makeCampaignState({
      sceneFrame: {
        location:  "Lyra's graveyard",
        present:   ['Venri Quint', 'Vance'],
        situation: 'Hailing Vance across the debris field',
        sceneId:   'sc-test',
        updatedAt: 1,
      },
      ...overrides,
    });
  }

  it('renders THE SCENE\'s frame lines from campaignState.sceneFrame — the narration\'s', () => {
    const out = buildLedgerBlock(frameState(), {});
    expect(out.scene).toContain('THE SCENE');
    expect(out.scene).toContain("Where:    Lyra's graveyard — as the narration has it");
    expect(out.scene).toContain('Present:  Venri Quint, Vance');
    expect(out.scene).toContain('Now:      Hailing Vance across the debris field — as the narration has it');
    expect(out.combined).toContain('THE SCENE');
    expect(out.combined).toContain('## ACTIVE SCENE');
  });

  it('keeps a present subject\'s text-keyed entries in scope without a player mention', () => {
    const cs = frameState();
    seed(cs, {
      truths:       [{ subject: 'Vance', fact: 'Life support failing' }],
      stateChanges: [{ subject: 'Vance', attribute: 'location', value: 'aboard his shuttle' }],
    });
    // Player message does NOT name Vance — a text subject of this scene stays in scope.
    const out = buildLedgerBlock(cs, {});
    expect(out.binds).toContain('Life support failing');
    expect(out.standing).toContain('aboard his shuttle');
  });

  it('keeps an unmatched recorded entity\'s entries out of scope', () => {
    const cs = makeCampaignState();
    applySidecar(
      { newTruths: [{ subject: 'Vance', fact: 'Life support failing' }], stateChanges: [] },
      { campaignState: cs, entities: [{ _id: 'rec-v', journalId: 'act-v', entityType: 'connection', name: 'Vance' }], asserter: 'gm' },
    );
    expect(buildLedgerBlock(cs, {}).binds).not.toContain('Life support failing');
    expect(buildLedgerBlock(cs, { matchedEntityIds: ['act-v'] }).binds).toContain('Life support failing');
  });

  it('omits the frame when sceneFrameEnabled is false', () => {
    const cs = frameState();
    seed(cs, { truths: [{ subject: 'Vance', fact: 'Life support failing' }] });
    const out = buildLedgerBlock(cs, { sceneFrameEnabled: false });
    expect(out.scene).not.toContain('Where:');
    expect(out.combined).not.toContain("Lyra's graveyard");
    // A text subject of this scene renders without the frame (B4).
    expect(out.binds).toContain('Life support failing');
  });

  it('never drops the frame under budget pressure (state drops first)', () => {
    const cs = frameState();
    seed(cs, {
      truths:       [{ subject: 'scene', fact: 'The storm front is closing' }],
      stateChanges: [{ subject: 'scene', attribute: 'lighting', value: 'flickering red emergency strips' }],
    });
    const out = buildLedgerBlock(cs, { maxTokens: 1 });
    expect(out.scene).toContain("Where:    Lyra's graveyard");
    expect(out.standing).toBe('');
  });

  it('renders the frame even when both ledgers are empty', () => {
    const out = buildLedgerBlock(frameState(), {});
    expect(out.combined).toContain("THE SCENE\n  Where:    Lyra's graveyard");
  });
});
