/**
 * STARFORGED COMPANION
 * tests/unit/auditOnlyLogs.test.js
 *
 * AUDIT-FALSE-CARDS (issue #404's first decision, amending #402's D5): the
 * audit's own kinds — a truth or a state contradicted, an identity, a
 * retraction, the place — post no review card. Each finding is logged
 * ('held'), as a judge verdict is, until a kind passes #399 D7's bar on live
 * verdicts. Held here on round 11's two cards, both false, replayed through
 * the real gate: a39 held the clerk's "his" to Mira's she/her, a46 held the
 * corrected cutter name to the struck one. And the two blocks that misled it,
 * mended: a struck fact is shown as what is not so, and a pronoun is its
 * referent's.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

vi.mock('../../src/api-proxy.js', () => ({ apiPost: vi.fn() }));
vi.mock('../../src/entities/entityExtractor.js', () => ({ applyStateTransition: vi.fn(async () => null) }));
vi.mock('../../src/pacing/telemetry.js', () => ({ logConsistencyDecision: vi.fn(async () => {}) }));

import { runConsistencyCheck, buildAuditPrompt, struckLines } from '../../src/factContinuity/consistencyCheck.js';
import { auditKindMayCard, judgeMayAct } from '../../src/moves/contracts/checks.js';
import { apiPost } from '../../src/api-proxy.js';
import { applyStateTransition } from '../../src/entities/entityExtractor.js';
import { logConsistencyDecision } from '../../src/pacing/telemetry.js';
import { applySidecar } from '../../src/factContinuity/ledgers.js';

const R11 = JSON.parse(readFileSync(fileURLToPath(new URL('../../test/ci/playwright/explorations/long-haul-live-20261128-052235/replay.json', import.meta.url)), 'utf8')).recording;
const auditReply = (step) => R11.exchanges.find(x => x.step === step && /runConsistencyCheck/.test(x.kind)).response.content.map(c => c.text).join('');

const campaignState = () => ({
  currentSessionId: 'ssn-11', currentSceneId: 'sc-11', dismissedEntities: [],
  sceneTruths: [], sceneState: { bySubject: {}, sceneId: 'sc-11' },
});

function withAuditOn(fn) {
  const prev = global.game.settings.get;
  global.game.settings.get = (mod, key) => {
    if (key === 'factContinuity.consistencyCheck') return true;
    if (key === 'claudeApiKey') return 'sk-test';
    return prev?.call(global.game.settings, mod, key);
  };
  return Promise.resolve(fn()).finally(() => { global.game.settings.get = prev; });
}

beforeEach(() => { vi.clearAllMocks(); });

describe('the audit only logs (issue #404, amending D5)', () => {
  it('no audit kind may card, and no obligation kind may act', () => {
    for (const kind of ['truth', 'state', 'place', 'retraction', 'identity', undefined]) expect(auditKindMayCard(kind), String(kind)).toBe(false);
    expect(judgeMayAct('premise', 'audit')).toBe(false);
  });

  it('round 11\'s a39 (an identity) and a46 (a retraction), replayed: each held and logged, and no card', async () => {
    expect(auditReply('a39')).toContain('"evidence": "The clerk edges out from behind his bulkhead, staring at the wreckage."');
    expect(auditReply('a46')).toContain('"evidence": "the Cinder Wren drifts dark down the ring"');
    for (const [step, prose] of [['a39', 'The clerk edges out from behind his bulkhead, staring at the wreckage.'], ['a46', 'Through the berth\'s forward glass, the Cinder Wren drifts dark down the ring.']]) {
      apiPost.mockResolvedValueOnce({ content: [{ type: 'text', text: auditReply(step) }] });
      const state = campaignState();
      applySidecar({ newTruths: [{ subject: 'raider cutter', fact: 'is named the Cinder Wren' }], stateChanges: [] }, { campaignState: state, basisOf: () => 'player' });
      const out = await withAuditOn(() => runConsistencyCheck(prose, state, {}));
      expect(out.dispatched, step).toBe(false);
      expect(out.contradictions.map(c => [c.kind, c.confidence, c.action]), step).toEqual([[step === 'a39' ? 'identity' : 'retraction', 'high', 'held']]);
    }
    expect(applyStateTransition).not.toHaveBeenCalled();
    expect(logConsistencyDecision).toHaveBeenCalledTimes(2);
  });
});

describe('the two blocks that misled it, mended', () => {
  it('a struck fact is shown as what is not so — the ledger\'s own header dropped (a46 read it as the record)', () => {
    const block = 'CORRECTED (retracted by the table — do NOT re-assert these, even if\nearlier narration mentions them):\n  raider cutter — is named the Ashen Wake';
    expect(struckLines(block)).toBe('  NOT SO (struck): raider cutter — is named the Ashen Wake');
    const prompt = buildAuditPrompt('', '', 'The Cinder Wren drifts.', { corrections: block });
    expect(prompt).toContain('RETRACTED FACTS — each line below is NOT so: the table struck it.');
    expect(prompt).toContain('says something else of it — the value the table set in its place — is not:\n  NOT SO (struck): raider cutter — is named the Ashen Wake');
    expect(prompt).not.toContain('do NOT re-assert these');
    expect(struckLines('')).toBe('');
  });

  it('a pronoun is the person\'s it refers to — the clerk\'s "his" is the clerk\'s (a39)', () => {
    const prompt = buildAuditPrompt('', '', 'The clerk edges out.', { identities: '  Mira Kestrel — she/her\n  customs clerk — he/him' });
    expect(prompt).toContain('in "the clerk edges out from behind his\nbulkhead", "his" is the clerk\'s, whoever else is listed.');
    // One person to a line, on one footing: the clerk is not indented under Mira, as round 11's a39 block had him.
    expect(prompt).toContain('quote the words that tie\nthe pronoun to that person:\n- Mira Kestrel — she/her\n- customs clerk — he/him\n');
  });
});
