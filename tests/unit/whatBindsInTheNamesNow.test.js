/**
 * STARFORGED COMPANION
 * tests/unit/whatBindsInTheNamesNow.test.js
 *
 * Known-issues WHAT-BINDS-KEEPS-OLD-NAMES (issue #405's situations S14 and
 * S23; issue #407). After the GM renamed Tamsin Vey's card Tamsin Okoro, the
 * scene block wrote a fact's subject by the card's new name and THE SCENE's
 * frame in the names the table uses now — but each truth's and state's own
 * words as they were filed: round 11's a13 "Mira Kestrel — promised Tamsin
 * Vey she would be back before the next tide of cargo" stood in WHAT BINDS
 * ("Never contradict it") beside "Tamsin Okoro — holds the cargo manifest…",
 * and the consistency audit was handed the same block, with "Tamsin Vey —
 * she/her" among its RECORDED IDENTITIES beside the card's "Tamsin Okoro —
 * she/her" whenever the audited narration wrote no frame.
 *
 * Each truth's and state's words, a free-text subject's label and the
 * frame's people are now written in the names the table uses now as they are
 * read (nameChanges.js writeNewNames) — nothing stored is rewritten
 * (decisions.md, "A correction of a name"), and a struck fact keeps its own
 * words (STRUCK-NAME-REWRITTEN-AS-THE-NEW-NAME). The audit is handed the
 * store's changes, as the narration's prompt was (narrator.js
 * auditCampaignState).
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../../src/api-proxy.js', () => ({
  apiPost: vi.fn(async () => ({ content: [{ type: 'text', text: '{"contradictions":[]}' }], stop_reason: 'end_turn' })),
}));
vi.mock('../../src/pacing/telemetry.js', async (importOriginal) => ({
  ...(await importOriginal()),
  logConsistencyDecision: vi.fn(async () => {}),
}));

import { apiPost } from '../../src/api-proxy.js';
import { buildLedgerBlock } from '../../src/narration/narratorPrompt.js';
import { buildRecordedIdentitiesBlock, resolveContradictedTruthId } from '../../src/factContinuity/consistencyCheck.js';
import { withNameChange } from '../../src/factContinuity/nameChanges.js';
import { applyNarratorSidecar } from '../../src/narration/narrator.js';
import { groundOf } from '../../src/factContinuity/provenance.js';

const MODULE_ID = 'starforged-companion';
const OLD = 'Tamsin Vey';
const NEW = 'Tamsin Okoro';
const RENAMED = withNameChange([], { from: OLD, to: NEW, kind: 'renamed', about: 'a person', entityId: 'conn-tamsin' });
const PROMISE = `promised ${OLD} she would be back before the next tide of cargo`;

const truth = (id, subject, fact, extra = {}) => ({
  id, subject, fact, basis: 'player', asserter: 'narrator', sessionId: 's-1', sceneId: 'sc-1', narrationId: `nar-${id}`, createdAt: 1, ...extra,
});

/** Round 11's scene at her stall after x19's rename: her facts, a13's promise, a strike, and the narration's colour. */
function stall(over = {}) {
  return {
    currentSessionId: 's-1', currentSceneId: 'sc-1', sceneFrame: null, nameChanges: RENAMED,
    sceneTruths: [
      truth('t-manifest', { kind: 'entity', entityId: 'conn-tamsin' }, 'holds the cargo manifest the PC left with her for safekeeping'),
      truth('t-promise', { kind: 'text', text: 'Mira Kestrel' }, PROMISE),
      truth('t-colour', { kind: 'text', text: 'dock watcher' }, `lingers by ${OLD}'s counter`, { basis: 'narrator' }),
      truth('t-struck', { kind: 'text', text: 'the broker' }, `is named ${OLD}`, { retracted: true, retractedBy: 'gm' }),
    ],
    sceneState: { sceneId: 'sc-1', bySubject: {
      'dock watcher': [{ attribute: 'location', value: `at ${OLD}'s counter, watching the ledger`, basis: 'narrator', updatedAt: 2, subjectText: 'dock watcher' }],
      [`${OLD.toLowerCase()}'s runner`]: [{ attribute: 'errand', value: `carrying a note for ${OLD}`, basis: 'player', updatedAt: 3, subjectText: `${OLD}'s runner` }],
    } },
    ...over,
  };
}

const opts = { matchedEntityIds: ['conn-tamsin'], entityNamesById: { 'conn-tamsin': NEW } };

describe('WHAT-BINDS-KEEPS-OLD-NAMES — the scene block writes each truth\'s and state\'s words in the names the table uses now', () => {
  it('WHAT BINDS, STANDING NOW and what the narration described name her by her new name; the store keeps the words as filed', () => {
    const cs = stall();
    const block = buildLedgerBlock(cs, opts);
    expect(block.binds).toContain(`  ${NEW} — holds the cargo manifest the PC left with her for safekeeping (the player)`);
    expect(block.binds).toContain(`  Mira Kestrel — promised ${NEW} she would be back before the next tide of cargo (the player)`);
    expect(block.binds).not.toContain(OLD);
    expect(block.standing).toContain(`  ${NEW}'s runner — errand: carrying a note for ${NEW} (the player)`);
    expect(block.described).toContain(`  dock watcher — location: at ${NEW}'s counter, watching the ledger`);
    expect(block.described).toContain(`  dock watcher — lingers by ${NEW}'s counter`);
    // Nothing stored is rewritten.
    expect(cs.sceneTruths.find(t => t.id === 't-promise').fact).toBe(PROMISE);
    expect(cs.sceneState.bySubject['dock watcher'][0].value).toBe(`at ${OLD}'s counter, watching the ledger`);
  });

  it('a struck fact keeps its own words under CORRECTED: written in the new name, the strike would read as the name that stands', () => {
    const block = buildLedgerBlock(stall(), opts);
    expect(block.corrections).toContain(`  the broker — is named ${OLD}`);
    expect(block.corrections).not.toContain(NEW);
  });

  it('with no change the words are as filed; the changes the narrator is handed (the store\'s, in its extras) win over the snapshot\'s', () => {
    expect(buildLedgerBlock(stall({ nameChanges: [] }), opts).binds).toContain(`  Mira Kestrel — ${PROMISE} (the player)`);
    expect(buildLedgerBlock(stall({ nameChanges: [] }), { ...opts, nameChanges: RENAMED }).binds)
      .toContain(`  Mira Kestrel — promised ${NEW} she would be back before the next tide of cargo (the player)`);
  });
});

describe('WHAT-BINDS-KEEPS-OLD-NAMES — the consistency audit\'s recorded identities', () => {
  const frame = { location: `${OLD}'s ledger stall`, present: ['Mira Kestrel', OLD, 'dock watcher'], pronouns: [{ name: OLD, pronouns: 'she/her' }] };

  it('a person in a frame filed before the rename is listed once, by the name the table uses now', () => {
    const block = buildRecordedIdentitiesBlock([], { frame, nameChanges: RENAMED });
    expect(block).toContain(`  ${NEW} — she/her`);
    expect(block).not.toContain(OLD);
  });

  it('with no change she is listed as the frame has her', () => {
    expect(buildRecordedIdentitiesBlock([], { frame })).toContain(`  ${OLD} — she/her`);
  });

  it('an audit finding that quotes her fact as the audit was shown it finds the stored truth', () => {
    const cs = stall();
    expect(resolveContradictedTruthId({ kind: 'truth', subject: 'Mira Kestrel', violated: `promised ${NEW} she would be back before the next tide of cargo` }, cs))
      .toBe('t-promise');
    expect(resolveContradictedTruthId({ kind: 'truth', subject: 'Mira Kestrel', violated: PROMISE }, cs)).toBe('t-promise');
  });
});

describe('WHAT-BINDS-KEEPS-OLD-NAMES — the audit is handed the store\'s changes, as the narration\'s prompt was', () => {
  const stored = () => game.settings.get(MODULE_ID, 'campaignState');

  beforeEach(() => {
    vi.clearAllMocks();
    ChatMessage._reset();
    game.settings._store.clear();
    game.actors._reset();
    global.game.messages = { contents: [] };
    global.game.users = Object.assign([{ id: 'gm-1', isGM: true, active: true }], {
      get: (id) => (id === 'gm-1' ? { id: 'gm-1', isGM: true, active: true } : null),
    });
    global.game.user = global.game.users[0];
    game.settings._store.set(`${MODULE_ID}.claudeApiKey`, 'sk-ant-test');
    game.settings._store.set(`${MODULE_ID}.factContinuity.consistencyCheck`, true);
    game.settings._store.set(`${MODULE_ID}.campaignState`, {
      currentSessionId: 's-1', sessionNumber: 1, currentSceneId: 'sc-1',
      sceneTruths: [truth('t-promise', { kind: 'text', text: 'Mira Kestrel' }, PROMISE)],
      sceneState: { bySubject: {}, sceneId: 'sc-1' }, sceneFrame: null, nameChanges: [],
      xCardActive: false, xCardPlays: 0, dismissedEntities: [],
    });
  });

  it('a move narrated from its pre-dialog snapshot, the card renamed while it waited: the audit\'s WHAT BINDS writes the new name', async () => {
    // The move's snapshot, read before its confirm dialog…
    const snapshot = foundry.utils.deepClone(stored());
    // …and the GM's rename while it waited, on the store.
    game.settings._store.set(`${MODULE_ID}.campaignState`, { ...stored(), nameChanges: RENAMED });
    const raw = 'The station hums. Nothing moves.\n```json\n{"newTruths":[],"stateChanges":[]}\n```';
    applyNarratorSidecar(raw, snapshot, { narrationId: 'nar-next', matchedEntityIds: [], mode: 'move_resolution', ground: groundOf({ line: 'I wait.' }) });
    await vi.waitFor(() => expect(apiPost).toHaveBeenCalled());
    const prompt = apiPost.mock.calls.at(-1)[2].system;
    const binds = (prompt.split('WHAT BINDS (what the player said, the dice decided or the GM set):')[1] ?? '').split('RETRACTED FACTS')[0];
    expect(binds).toContain(`Mira Kestrel — promised ${NEW} she would be back before the next tide of cargo`);
    expect(binds).not.toContain(OLD);
  });
});
