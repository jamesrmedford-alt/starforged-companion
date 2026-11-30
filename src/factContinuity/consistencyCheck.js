/**
 * STARFORGED COMPANION
 * src/factContinuity/consistencyCheck.js
 *
 * Post-narration audit pass. After every narration the prose is compared
 * against what binds in the active-scene ledger block (overhaul 2 §5.8, D15)
 * — the place and the ship by the table's record, the recorded identities,
 * what binds, the retracted facts and the standing state — by a Haiku call.
 * What the narration described (its colour, the frame's Where and Now) is
 * not audited: a narration that changes it is no contradiction.
 * High-confidence contradictions surface on the existing GM-only Narrative
 * Review card, augmented in Phase E with a "Retract the offending fact"
 * button that opens the correction dialog.
 *
 * fact-continuity scope §11. ON by default since the 2026-07 narrator-context
 * fixes (decisions.md → "Consistency check defaults on") — gated on the
 * `factContinuity.consistencyCheck` world setting; the unregistered-settings
 * fallback below stays false so unit tests and early init never fire an API
 * call.
 *
 * Telemetry for every audit (including low/medium-confidence results) is
 * appended to the existing Pacing Telemetry journal on a new
 * "Consistency Check" page (scope §17 Phase E item 32).
 */

import { apiPost }              from '../api-proxy.js';
import { buildLedgerBlock }     from '../narration/narratorPrompt.js';
import { applyStateTransition } from '../entities/entityExtractor.js';
import { logConsistencyDecision } from '../pacing/telemetry.js';
import { getPlayerActors, readCharacterSnapshot, actorNames } from '../character/actorBridge.js';
import { getConnection } from '../entities/connection.js';
import { resolveEntityById } from '../entities/registry.js';
import { isNarrationXCarded } from '../context/safety.js';
import { generatedName } from '../entities/nameMatch.js';
import { pronounsFor } from './pronouns.js';
import { writeNewNames } from './nameChanges.js';
import { judgedView, judgeMayAct, auditKindMayCard, judgeIsAsked, judgedLine, JUDGED_LINES_RULE, quoteInNarration, offerMayBeGiven } from '../moves/contracts/checks.js';
import { OBLIGATION_KINDS } from '../moves/contracts/obligations.js';

const MODULE_ID     = 'starforged-companion';
const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages';
const HAIKU_MODEL   = 'claude-haiku-5-5';
// NARRCHK-TRUNC-SILENT (narrator-consistency audit 2026-07): 250 tokens held
// ~3–4 contradiction objects and truncated silently on contradiction-rich
// audits — exactly when the check matters most. 1000 is still trivially
// cheap on Haiku (maxTokens is a cap, not a target) and callHaiku now warns
// on a max_tokens stop.
const MAX_TOKENS    = 1300;   // was 1000 — Haiku 5.5 counts the same text as about 30% more tokens than Haiku 4.5

/**
 * Run the consistency-check audit on a piece of narrator prose.
 *
 * Reads `factContinuity.consistencyCheck` from settings; if false, returns
 * an empty result without making the API call. Always returns
 * `{ contradictions: [...] }`; never throws.
 *
 * @param {string} prose
 * @param {Object} campaignState
 * @param {Object} [options]
 * @param {string[]} [options.matchedEntityIds]
 * @param {string|null} [options.currentLocationId]
 * @param {string|null} [options.narrationId] — the audited narration's id: an
 *   X-Card that removed it while the audit's call was out gets no review card
 *   and no telemetry line, both of which quote the removed prose
 *   (XCARD-LATE-REVIEW)
 * @param {string|null} [options.narrationKind] — what narration this is
 *   (checks.js judgedView): a `cutaway` or a `scene-answer` is not held to
 *   where the characters are (issue #399, D1 — round 9's a93 closing cutaway
 *   to Tamsin was carded against the characters' place; issue #402, change 5
 *   — round 10's a49, an `@scene` answer that looked back)
 * @returns {Promise<{ contradictions: Array<Object>, dispatched: boolean }>}
 */
export async function runConsistencyCheck(prose, campaignState, options = {}) {
  const enabled = readSettingBoolean('factContinuity.consistencyCheck', false);
  if (!enabled) return { contradictions: [], dispatched: false };
  if (!prose?.trim() || !campaignState) {
    return { contradictions: [], dispatched: false };
  }

  const apiKey = readApiKey();
  if (!apiKey) return { contradictions: [], dispatched: false };

  // The one judged view (issue #399, D1): no fact block, no closing offer
  // line — round 9's audit carded that line five times, four as the move
  // made and once as a move's name — where the narration was offered a move
  // to close on (its lines hold [offer]; the audit's N32).
  const view = judgedView(prose, { kind: options.narrationKind ?? null, offer: offerMayBeGiven(options.obligations) });
  if (!view.text.trim()) return { contradictions: [], dispatched: false };

  // The names the table changed, as the narration was told them: its truths'
  // and state's words, and the frame's people, are read in the names the
  // table uses now (known-issues WHAT-BINDS-KEEPS-OLD-NAMES).
  const nameChanges = Array.isArray(campaignState?.nameChanges) ? campaignState.nameChanges : [];
  const ledger = buildLedgerBlock(campaignState, {
    matchedEntityIds:  options.matchedEntityIds ?? [],
    currentLocationId: options.currentLocationId ?? campaignState.currentLocationId ?? null,
    maxTokens:         Infinity,
    nameChanges,
  });

  // Recorded identities (character-detail audit 2026-07): PC and in-scene
  // NPC pronouns live on actor sheets and connection records — outside every
  // ledger tier — so prose misgendering a character was the one contradiction
  // this check could never see. Fail-open: an empty block just skips the
  // section.
  const identities = buildRecordedIdentitiesBlock(options.matchedEntityIds ?? [], { frame: campaignState?.sceneFrame ?? null, nameChanges });

  // What the narration was told it must tell and must not (overhaul 4): the
  // lines of the kinds the audit's measure passed (issue #399, D10 —
  // auditObligationSection) are audited here, kind `obligation`. They ride
  // an audit the ledger already calls for; they make no call of their own
  // (an empty ledger is still not audited).
  const { lines: auditLines, text: obligations } = auditObligationSection(options.obligations);

  // A cutaway is somewhere else by design, and a scene question's answer may
  // look back: neither is held to the characters' place (D1 — round 9's a93
  // closing cutaway to Tamsin was carded against it; issue #402 — round 10's
  // a49, "Back at Hollow Spire, the only dock trader…").
  const place = view.heldToPlace ? ledger.place : '';

  // Nothing to audit against — an empty ledger means nothing can be
  // contradicted. What binds alone (overhaul 2 §5.8, D15): the scene's place
  // and ship by the table's record, what binds, the table's strikes, the
  // standing state and the recorded identities. What the narration described
  // is its own, and a narration that changes it is no contradiction; the
  // frame's Where is colour too (FRAME-REASONING-IN-PROSE).
  if (!ledger.binds && !ledger.standing && !place && !ledger.corrections && !identities) {
    return { contradictions: [], dispatched: false };
  }

  const systemPrompt = buildAuditPrompt(ledger.binds, ledger.standing, view.text, {
    place,
    corrections:  ledger.corrections,
    identities,
    obligations,
  });
  const startedAt    = Date.now();

  // Whether the audit ran, and why not (issue #399's audit N18: a failed or
  // unparsed audit was logged as a clean one).
  let contradictions = [];
  let audited = false;
  let error = null;
  try {
    const text = await callHaiku(apiKey, systemPrompt);
    const read = parseAuditResponse(text, { withStatus: true });
    audited = read.parsed;
    error = read.parsed ? null : 'unparsed';
    contradictions = read.contradictions;
  } catch (err) {
    console.warn(`${MODULE_ID} | consistencyCheck: Haiku call failed:`, err);
    error = `error: ${String(err?.message ?? err)}`;
    contradictions = [];
  }
  // A finding on an obligation line is one by its line, whatever kind the
  // model gave it (N19, N20): by its number, else by its subject's tag.
  contradictions = classifyAuditFindings(contradictions, auditLines, view.text);
  // A place finding where no place was given is held to nothing the audit
  // was shown (issue #402): dropped, as a quote outside the view is.
  if (!place) contradictions = contradictions.map(c => (c.kind === 'place' ? { ...c, action: 'dropped', why: 'no place was given' } : c));

  // The X-Card may have removed the narration while the call was out: the
  // review card and the telemetry line both quote its prose, so neither is
  // written (XCARD-LATE-REVIEW — the capture's XCARD-LATE-CAPTURE rule).
  if (isNarrationXCarded(options.narrationId)) {
    return { contradictions: [], dispatched: false };
  }

  const elapsedMs = Date.now() - startedAt;

  let dispatched = false;
  for (const c of contradictions) {
    if (c.confidence !== 'high' || c.action === 'dropped') continue;
    // An obligation line's finding posts a card only for a kind that may act
    // (checks.js judgeMayAct): none since issue #402, change 5 — held,
    // logged below as every finding is, and no card. Round 9's six cards and
    // round 10's were all wrong. Truths, state, place, retractions and
    // identities card as before.
    if (c.kind === 'obligation' && !judgeMayAct(c.obligationKind, 'audit')) { c.action = 'held'; continue; }
    // The audit's own kinds post no card either (checks.js auditKindMayCard —
    // issue #404, amending D5): round 11's two cards, an identity and a struck
    // name, were both false. Held and logged, as an obligation's finding is.
    if (c.kind !== 'obligation' && !auditKindMayCard(c.kind ?? 'truth')) { c.action = 'held'; continue; }
    // The narration's own check before posting already noted this line to
    // the GM (postStillBrokenNote; issue #399's audit N16): no second card.
    if (c.kind === 'obligation' && options.notedKinds?.has?.(c.obligationKind)) { c.action = 'already posted'; continue; }
    // Cross-turn dedup (narrator-consistency audit 2026-07): a standing
    // contradiction — prose that keeps asserting the same violated fact —
    // used to re-post an identical review card every narration. One card per
    // (scene, kind, subject, violated fact); telemetry below still logs every
    // audit. In-memory by design: a reload re-arms the reminder once. The key
    // is claimed before the card is awaited, so two audits racing post one
    // card, and given back when no card posted (N22).
    const posted = dispatchedFor(campaignState.currentSceneId);
    const dedupKey = contradictionDedupKey(campaignState.currentSceneId, c);
    if (posted.has(dedupKey)) { c.action = 'already posted'; continue; }
    // Each card is awaited: one played during an earlier card's post stops the rest.
    if (isNarrationXCarded(options.narrationId)) return { contradictions: [], dispatched };
    posted.add(dedupKey);
    try {
      // What the card shows (issue #354 P2-19): the fact as recorded and the
      // narration's own words. It showed the subject and the audit's
      // `violated` alone — "ACTIVE SCENE STATE — isaac sutton location" — so
      // the GM could not tell what to correct.
      const shown = describeContradiction(c, campaignState, ledger);
      const out = await applyStateTransition({
        entryType:        'factContinuity',
        change:           'contradicted',
        kind:             c.kind ?? 'truth',
        name:             c.subject ?? '(unknown)',
        summary:          c.violated ?? '',
        subjectLabel:     shown.subject,
        recorded:         shown.recorded,
        evidence:         shown.evidence,
        // The truth the catch names, found in the scene's ledger by the
        // finding's own words (issue #326 W63) — never an id the model gives,
        // which the ledger never showed it (N24).
        truthId:          resolveContradictedTruthId(c, campaignState),
        matchedEntityIds: options.matchedEntityIds ?? [],
        // The narration the card is about: the X-Card withdraws it with the
        // narration (N21 — XCARD-LATE-REVIEW held for one ordering only).
        narrationId:      typeof options.narrationId === 'string' ? options.narrationId : null,
      }, campaignState);
      // A card that did not post — notifications off, a refused create — is
      // not counted as routed, and may post later (N22d). An unknown answer
      // counts as posted.
      if (out?.posted !== false) {
        c.action = 'carded';
        dispatched = true;
        // Played while this card posted: it goes with the narration.
        if (isNarrationXCarded(options.narrationId) && out.messageId) await withdrawReviewCardById(out.messageId);
      } else {
        posted.delete(dedupKey);
        c.action = 'not posted';
      }
    } catch (err) {
      posted.delete(dedupKey);
      c.action = 'not posted';
      console.warn(`${MODULE_ID} | consistencyCheck: dispatch failed:`, err);
    }
  }

  // Telemetry — fire-and-forget, GM-gated inside logConsistencyDecision.
  logConsistencyDecision({
    sceneId:       campaignState.currentSceneId ?? null,
    sessionId:     campaignState.currentSessionId ?? null,
    sessionNumber: campaignState.sessionNumber ?? null,
    prose,
    contradictions,
    elapsedMs,
    dispatched,
    audited,
    error,
  }).catch(err => console.warn(`${MODULE_ID} | consistencyCheck: telemetry failed:`, err));

  return { contradictions, dispatched };
}

/**
 * Build the audit system prompt per scope §11.1 — broadened (2026-07) to the
 * retracted facts, the ship and the identities, and since overhaul 2 (§5.8)
 * to what binds alone: THE PLACE, RECORDED IDENTITIES, WHAT BINDS, RETRACTED
 * FACTS, STANDING NOW. Exported for testing.
 *
 * @param {string} truthsBlock
 * @param {string} stateBlock
 * @param {string} narration
 * @param {{ place?: string, corrections?: string, identities?: string, obligations?: string }} [extra] — `place`:
 *   THE SCENE's Place and Ship lines (overhaul 2 §5.8); `obligations`: the narration's obligation lines (overhaul 4)
 */
export function buildAuditPrompt(truthsBlock, stateBlock, narration, extra = {}) {
  return [
    'You are auditing an Ironsworn: Starforged narrator response for',
    'internal consistency against the established facts of the active',
    'scene. Return JSON only.',
    '',
    'THE PLACE (where the characters are and where their ship is, by the table\'s record):',
    extra.place?.trim() || '(none)',
    '',
    'RECORDED IDENTITIES (each character\'s established pronouns). A pronoun is the',
    'pronoun of the person it refers to: in "the clerk edges out from behind his',
    'bulkhead", "his" is the clerk\'s, whoever else is listed. Prose that gives a',
    'listed person another pronoun IS a contradiction — quote the words that tie',
    'the pronoun to that person:',
    identityLines(extra.identities) || '(none)',
    '',
    'WHAT BINDS (what the player said, the dice decided or the GM set):',
    truthsBlock?.trim() || '(none)',
    '',
    'RETRACTED FACTS — each line below is NOT so: the table struck it. A narration',
    'that says one of them again IS a contradiction (kind "retraction"); one that',
    'says something else of it — the value the table set in its place — is not:',
    struckLines(extra.corrections) || '(none)',
    '',
    'STANDING NOW:',
    stateBlock?.trim() || '(none)',
    '',
    'WHAT THIS NARRATION WAS TOLD IT MUST TELL, AND MUST NOT — numbered lines.',
    `${JUDGED_LINES_RULE} A broken line IS a contradiction: kind "obligation",`,
    '"line" its number, "subject" its tag as written (e.g. "[premise]"), "violated" the line:',
    extra.obligations?.trim() || '(none)',
    '',
    'NARRATION:',
    narration.trim(),
    '',
    'Return:',
    '{',
    '  "contradictions": [',
    '    { "subject": string, "violated": string, "evidence": string, "line": number (an obligation\'s only),',
    '      "kind": "truth" | "state" | "place" | "retraction" | "identity" | "obligation",',
    '      "confidence": "high" | "medium" | "low" }',
    '  ]',
    '}',
    '',
    '"subject" is the name as the section above writes it (an obligation: its tag). "violated" is the',
    'established fact itself, copied from its line above ("location: the bridge",',
    '"walks with a limp") — never a section heading or a bare field name.',
    '"evidence" is the narration\'s own words that conflict with it, quoted.',
    '',
    'Return an empty array if the narration honours the scene ledger.',
    'Do NOT return contradictions for facts not in the sections above — your',
    'job is consistency with prior assertions, not plausibility judgement.',
  ].join('\n');
}

/**
 * The recorded identities, one person to a line on the same footing (issue
 * #404, AUDIT-FALSE-CARDS): the block trimmed whole left round 11's first
 * line, Mira's, flush and the clerk's indented under it, and a39 held the
 * clerk's "his" to her. Pure.
 *
 * @param {string} block — buildRecordedIdentitiesBlock's lines
 * @returns {string}
 */
export function identityLines(block) {
  return String(block ?? '')
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean)
    .map(l => `- ${l}`)
    .join('\n');
}

/**
 * The ledger's CORRECTED block as the audit is shown it (issue #404,
 * AUDIT-FALSE-CARDS): each struck fact as what is not so, without the
 * block's own header — round 11's a46 read "raider cutter — is named the
 * Ashen Wake" under a negating header as the record, and held the corrected
 * name against it (round 9's backwards reading). Pure.
 *
 * @param {string} block — the ledger's corrections block
 * @returns {string}
 */
export function struckLines(block) {
  return String(block ?? '')
    .split('\n')
    .filter(l => /^\s+\S/.test(l))
    .map(l => `  NOT SO (struck): ${l.trim()}`)
    .join('\n');
}

/**
 * Parse the Haiku audit response. Robust against fenced code blocks and
 * prose preamble. Returns an array; missing / malformed input → []. Each
 * element is normalised to the documented shape, with unknown confidences
 * coerced to "low"; a finding's `line` is kept — an obligation's number
 * (D3). With `withStatus`, it returns `{ contradictions, parsed }`: a reply
 * that is no JSON object with a `contradictions` list is no audit, and the
 * audit logs it so (issue #399's audit N18). Never throws.
 *
 * @param {string} rawText
 * @param {{ withStatus?: boolean }} [opts]
 * @returns {Array<Object>|{ contradictions: Array<Object>, parsed: boolean }}
 */
export function parseAuditResponse(rawText, { withStatus = false } = {}) {
  const read = readAuditReply(rawText);
  return withStatus ? read : read.contradictions;
}

/** The audit's reply, read (parseAuditResponse): its findings, and whether it parsed at all. */
function readAuditReply(rawText) {
  if (typeof rawText !== 'string' || !rawText.trim()) return { contradictions: [], parsed: false };
  const stripped = stripFences(rawText).trim();
  if (!stripped) return { contradictions: [], parsed: false };

  let parsed = null;
  try {
    parsed = JSON.parse(stripped);
  } catch {
    // Fall back: extract the first object in the string.
    const match = stripped.match(/\{[\s\S]*\}/);
    if (!match) return { contradictions: [], parsed: false };
    try { parsed = JSON.parse(match[0]); } catch { return { contradictions: [], parsed: false }; }
  }

  if (!Array.isArray(parsed?.contradictions)) return { contradictions: [], parsed: false };
  const contradictions = parsed.contradictions
    .filter(c => c && typeof c === 'object')
    .map(c => ({
      subject:    typeof c.subject    === 'string' ? c.subject.trim()    : '',
      violated:   typeof c.violated   === 'string' ? c.violated.trim()   : '',
      evidence:   typeof c.evidence   === 'string' ? c.evidence.trim()   : '',
      kind:       normaliseKind(c.kind),
      confidence: normaliseConfidence(c.confidence),
      ...(Number.isInteger(c.line) ? { line: c.line } : (/^\s*\d+\s*$/.test(String(c.line ?? '')) ? { line: Number(c.line) } : {})),
    }))
    .filter(c => c.subject && c.violated);
  return { contradictions, parsed: true };
}

/**
 * The id of the active scene's truth a contradiction names, or null. The
 * audit returns the violated fact as it read it in the ledger block —
 * "walks with a limp", or the whole line "Vance — walks with a limp" — so
 * a live truth matches when its fact (or its line) is the violated text, or
 * the violated text holds its fact; several matches keep those whose subject
 * is the catch's, and anything still ambiguous names none. A fact is matched
 * as it was filed and as the audit was shown it — in the names the table uses
 * now (campaignState's `nameChanges`; buildLedgerBlock, WHAT-BINDS-KEEPS-OLD-NAMES).
 *
 * @param {{ kind?: string, subject?: string, violated?: string }} contradiction
 * @param {Object} campaignState
 * @returns {string|null}
 */
export function resolveContradictedTruthId(contradiction, campaignState) {
  if ((contradiction?.kind ?? 'truth') !== 'truth') return null;
  const norm = (v) => String(v ?? '').trim().toLowerCase().replace(/\s+/g, ' ').replace(/[.!]+$/, '');
  const violated = norm(contradiction?.violated);
  if (!violated) return null;
  const namesNow = namesNowFor(campaignState?.nameChanges);
  const live = (Array.isArray(campaignState?.sceneTruths) ? campaignState.sceneTruths : [])
    .filter(t => t?.id && !t.retracted && norm(t.fact));
  const factsOf = (t) => [...new Set([norm(t.fact), norm(namesNow(String(t.fact)))])];
  const exact = live.filter(t => factsOf(t).some(f => f === violated || `${norm(truthSubjectLabel(t.subject))} — ${f}` === violated));
  let candidates = exact.length ? exact : live.filter(t => factsOf(t).some(f => violated.includes(f)));
  if (candidates.length > 1) {
    const subject = norm(contradiction?.subject);
    const bySubject = candidates.filter(t => norm(truthSubjectLabel(t.subject)) === subject);
    if (bySubject.length) candidates = bySubject;
  }
  return candidates.length === 1 ? candidates[0].id : null;
}

/** The section headings the audit sometimes returns in front of (or as) the fact. */
const LEDGER_SECTION_LABEL = /^\s*(?:what binds|standing now|the place|retracted facts|recorded identities)\b[^—:-]*[—:-]\s*/i;

/** A binding line's basis, as the block writes it after its value (overhaul 2 §5.5). */
const BASIS_SUFFIX = / \((?:the player|the dice|the GM|the premise)\)$/;

/**
 * A contradiction as its review card shows it (issue #354 P2-19): the
 * subject by its proper name, the fact as the ledger records it, and the
 * narration's words. The audit's `violated` is often a pointer rather than
 * the fact — "ACTIVE SCENE STATE — isaac sutton location" — so the recorded
 * value is read from the ledger itself: a state catch's line (`<subject> —
 * <attribute>: <value>`), a truth catch's fact. Never throws.
 *
 * @param {{ subject?: string, violated?: string, evidence?: string, kind?: string, truthId?: string|null }} c
 * @param {Object} campaignState
 * @param {{ standing?: string }} [ledger] — buildLedgerBlock's blocks, as audited
 * @returns {{ subject: string, recorded: string, evidence: string }}
 */
export function describeContradiction(c, campaignState, ledger = {}) {
  const norm = (v) => String(v ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
  const violated = String(c?.violated ?? '').replace(LEDGER_SECTION_LABEL, '').trim();
  let subject = String(c?.subject ?? '').trim();
  let recorded = '';
  try {
    // The ledger's own state lines: "  Isaac Sutton — location: the bridge".
    const stateLines = String(ledger?.standing ?? '').split('\n')
      .map(line => /^\s+(.+?) — ([^:]+): (.+)$/.exec(line.replace(BASIS_SUFFIX, '')))
      .filter(Boolean)
      .map(m => ({ label: m[1].trim(), attribute: m[2].trim(), value: m[3].trim() }));
    const ofSubject = stateLines.filter(l => norm(l.label) === norm(subject));
    if (ofSubject.length) subject = ofSubject[0].label;
    if ((c?.kind ?? 'truth') === 'state') {
      const wanted = norm(`${c?.violated ?? ''}`);
      const named = ofSubject.filter(l => wanted.includes(norm(l.attribute)));
      const hits = named.length ? named : (ofSubject.length === 1 ? ofSubject : []);
      if (hits.length) recorded = hits.map(l => `${l.attribute}: ${l.value}`).join('; ');
    } else if ((c?.kind ?? 'truth') === 'truth') {
      const id = c?.truthId ?? resolveContradictedTruthId(c, campaignState);
      const truth = id ? (campaignState?.sceneTruths ?? []).find(t => t?.id === id) : null;
      if (truth?.fact) {
        recorded = String(truth.fact).trim();
        const label = truthSubjectLabel(truth.subject);
        if (label && norm(label) === norm(subject)) subject = label;
      }
    }
    // A name the ledger does not print — a player character's, say — by its sheet's spelling.
    if (subject && subject === subject.toLowerCase()) {
      const pc = (getPlayerActors() ?? []).find(a => norm(a?.name) === norm(subject));
      subject = pc?.name ?? generatedName(subject);
    }
  } catch (err) {
    console.debug?.(`${MODULE_ID} | consistencyCheck: describing the contradiction failed:`, err?.message ?? err);
  }
  // The audit's own words when the ledger gave no line — unless they only
  // repeat the subject and a field name, which says nothing.
  if (!recorded && violated && norm(violated) !== norm(subject)) recorded = violated;
  return { subject: subject || '(unknown)', recorded, evidence: String(c?.evidence ?? '').trim() };
}

/** A truth subject's label, as the ledger block prints it. */
function truthSubjectLabel(subject) {
  switch (subject?.kind) {
    case 'entity': {
      try {
        const name = resolveEntityById(subject.entityId)?.data?.name;
        if (typeof name === 'string' && name.trim()) return name.trim();
      } catch (err) {
        console.debug?.(`${MODULE_ID} | consistencyCheck: name lookup for ${subject.entityId} failed:`, err?.message ?? err);
      }
      return String(subject.entityId ?? '');
    }
    case 'scene': return 'scene';
    case 'text':  return String(subject.text ?? '');
    default:      return '';
  }
}

// ---------------------------------------------------------------------------
// Internal
// ---------------------------------------------------------------------------

/**
 * The audit's request body for a system prompt — the model, its cap and the
 * one user turn. Its one maker: the audit's call and the judges' measure
 * (test/ci/playwright/lib/judges.mjs, issue #399 D6) send the same request.
 *
 * @param {string} systemPrompt
 * @returns {Object}
 */
export function auditRequestBody(systemPrompt) {
  return {
    model:      HAIKU_MODEL,
    max_tokens: MAX_TOKENS,
    system:     systemPrompt,
    messages:   [{ role: 'user', content: 'Audit the narration above against the scene ledger.' }],
  };
}

async function callHaiku(apiKey, systemPrompt) {
  const body = auditRequestBody(systemPrompt);
  const headers = {
    'Content-Type':      'application/json',
    'x-api-key':         apiKey,
    'anthropic-version': '2023-06-01',
  };
  const data = await apiPost(ANTHROPIC_URL, headers, body, { label: "consistencyCheck" });
  if (data?.stop_reason === 'max_tokens') {
    // Truncated audit — the parse below salvages what it can, but catches
    // beyond the cut are lost. Never silent (NARRCHK-TRUNC-SILENT).
    console.warn(
      `${MODULE_ID} | consistencyCheck: audit response truncated by maxTokens (${MAX_TOKENS}) — ` +
      `some contradictions may have been dropped.`,
    );
  }
  const text = (data?.content ?? [])
    .filter(b => b?.type === 'text')
    .map(b => b.text)
    .join('');
  if (!text) throw new Error('Consistency-check API returned no text content.');
  return text;
}

function normaliseConfidence(v) {
  const s = String(v ?? '').toLowerCase();
  if (s === 'high' || s === 'medium' || s === 'low') return s;
  return 'low';
}

function normaliseKind(v) {
  const s = String(v ?? '').trim().toLowerCase();
  // `place`: where the characters are or their ship is, by the table's
  // record (overhaul 2 §5.8 — the `frame` and `ship` kinds folded in; the
  // frame is the narration's own colour now, and no contradiction to audit).
  if (s === 'frame' || s === 'ship') return 'place';
  return ['state', 'place', 'retraction', 'identity', 'obligation'].includes(s) ? s : 'truth';
}

/**
 * The GM's note on a plan this beat reveals that does not name one person the
 * story has met (issue #402, change 3a's R3; D3: reported, not mended — the
 * block check cannot choose the culprit): a ◈ Narrative Review card naming the
 * vow and who its plan names, with the remedy — the plan is the GM's, in the
 * Secrets panel. The narration tells the plan as it is written. Posted by the
 * narrator as it builds the beat's instructions (narrator.js
 * noteRevealFaults), on the canonical GM. The Contradiction Notifications
 * setting governs it, as every review card.
 *
 * @param {{ why: string, named: Array<{ name: string, met: boolean }> }} fault — blockCheck.js revealFault
 * @param {Object} plan — the plan (skeletons.js normaliseSkeleton)
 * @param {Object} campaignState
 * @returns {Promise<number>} the cards posted
 */
export async function postPlanRevealNote(fault, plan, campaignState) {
  if (!fault || !plan?.subject || !campaignState) return 0;
  const named = (fault.named ?? []).map(n => (n.met ? n.name : `${n.name}, whom the story has not met`)).join('; ');
  const out = await applyStateTransition({
    entryType: 'factContinuity', change: 'contradicted', kind: 'plan',
    name: plan.subject.name ?? 'a vow', subjectLabel: plan.subject.name ?? 'a vow',
    // The fault's "it names …" is the plan's: "its plan names …" (it read "its plan it names").
    summary: `this beat fulfils the vow, and ${String(fault.why ?? '').replace(/^it /, 'its plan ')}${named ? ` (${named})` : ''}. The narration tells the plan as it is written.`,
    recorded: '', evidence: '', truthId: null, matchedEntityIds: [], narrationId: null,
  }, campaignState).catch(err => { console.warn(`${MODULE_ID} | consistencyCheck: a plan's reveal note failed:`, err?.message ?? err); return null; });
  return out && out.posted !== false ? 1 : 0;
}

/**
 * The GM's note on a narration that still breaks a line after its one re-ask
 * (issue #399's audit N16: `stillBroken` reached only telemetry): a ◈
 * Narrative Review card a line, naming it and quoting the narration, with the
 * obligation kind's remedy — say the correction at the table. Posted by the
 * narrator once the narration's card is (narrator.js
 * registerStillBrokenNoteHook), on the GM whose client narrated, and not for a
 * narration the X-Card removed; the card carries the narration it is about,
 * so a later X-Card withdraws it. The Contradiction Notifications setting
 * governs it, as every review card.
 *
 * @param {Array<{ tag: string, quote?: string, note?: string, text?: string }>} stillBroken
 * @param {Object} campaignState
 * @param {{ narrationId: string }} opts
 * @returns {Promise<number>} the cards posted
 */
export async function postStillBrokenNote(stillBroken, campaignState, { narrationId }) {
  if (!Array.isArray(stillBroken) || !stillBroken.length || !campaignState) return 0;
  if (isNarrationXCarded(narrationId)) return 0;
  // One card a line: its quotes together.
  const byLine = new Map();
  for (const v of stillBroken) {
    if (!v?.tag) continue;
    const key = `${v.tag}\u0000${v.line ?? ''}`;
    if (!byLine.has(key)) byLine.set(key, { tag: v.tag, said: v.note || v.text || '', quotes: [] });
    if (v.quote && !byLine.get(key).quotes.includes(v.quote)) byLine.get(key).quotes.push(v.quote);
  }
  let posted = 0;
  for (const { tag, said, quotes } of byLine.values()) {
    if (isNarrationXCarded(narrationId)) break;
    const out = await applyStateTransition({
      entryType: 'factContinuity', change: 'contradicted', kind: 'obligation',
      name: `[${tag}]`, subjectLabel: `[${tag}]`,
      summary: said ? `still broken after the narration was asked again — ${said}` : 'still broken after the narration was asked again',
      recorded: '', evidence: quotes.join(' … '), truthId: null, matchedEntityIds: [],
      narrationId: typeof narrationId === 'string' ? narrationId : null,
    }, campaignState).catch(err => { console.warn(`${MODULE_ID} | consistencyCheck: a still-broken note failed:`, err?.message ?? err); return null; });
    if (out && out.posted !== false) posted += 1;
  }
  return posted;
}

/**
 * The obligation lines the audit is given: the lines of the kinds it is
 * asked about, and no others (issue #399, D10 — a pass is asked only what it
 * has been shown to judge: checks.js JUDGE_KINDS_ASKED.audit, by the
 * measure). Its findings on them are logged and act on nothing (issue #402,
 * change 5: checks.js judgeMayAct). Overhaul 4 gave it every line but a certain-class one, and round
 * 9's audit raised 44 findings on them, none right: 13 on the closing offer
 * line, 11 on lines the code had held, 12 on TELL lines. Their order is their
 * numbers.
 *
 * @param {Array<{ list?: string, kind?: string, text?: string, judge?: string }>|undefined} obligations
 * @returns {Array<Object>}
 */
function auditObligationLines(obligations) {
  if (!Array.isArray(obligations)) return [];
  return obligations
    .filter(o => o && typeof o.text === 'string' && o.text.trim())
    .filter(o => judgeIsAsked(o.kind, 'audit'));
}

/**
 * The audit's obligation section: the lines it is given (auditObligationLines)
 * and how its prompt shows them (formatAuditObligations). Its one maker: the
 * audit and the judges' measure (issue #399 D6) build the same section.
 *
 * @param {Array<Object>|undefined} obligations — a narration's obligation lines
 * @returns {{ lines: Array<Object>, text: string }}
 */
export function auditObligationSection(obligations) {
  const lines = auditObligationLines(obligations);
  return { lines, text: formatAuditObligations(lines) };
}

/**
 * The audit's findings, each classed by the obligation line it names
 * (withObligationLine). For the audit and the judges' measure alike.
 *
 * @param {Array<Object>} contradictions — parseAuditResponse's
 * @param {Array<Object>} lines — the obligation lines the audit was given, numbered in order
 * @param {string} text — the judged view
 * @returns {Array<Object>}
 */
export function classifyAuditFindings(contradictions, lines, text) {
  return (contradictions ?? []).map(c => withObligationLine(c, lines, text));
}

/**
 * The audit's obligation lines as its prompt shows them: numbered (D3), each
 * its tag and how a judge reads it — a judge sentence as the breach itself,
 * else its list and the narrator's words (checks.js judgedLine, one wording
 * for both passes). Empty for none.
 *
 * @param {Array<Object>} lines — auditObligationLines's
 * @returns {string}
 */
function formatAuditObligations(lines) {
  return (lines ?? []).map((o, i) => { const l = judgedLine(o); return `${i + 1}. ${l.mark} [${o.kind ?? '?'}] ${l.words}`; }).join('\n');
}

/** A finding's subject as a line's tag ("[outcome]"), or '' — only a subject that is a tag and nothing else. */
const tagOf = (subject) => /^\[([a-z-]+)\]$/i.exec(String(subject ?? '').trim())?.[1]?.toLowerCase() ?? '';

/**
 * A finding, classed by the obligation line it names (issue #399's audit
 * N19, N20): its `line` number, else a subject that is exactly a given
 * line's tag — whatever `kind` the model gave it ("truth", "obligations", a
 * missing one), it is an obligation finding, and `obligationKind` is its
 * line's kind. A finding labelled "obligation" that names no line stays one,
 * with no kind (held, never carded); so does one whose subject is the tag of
 * a line the audit was not given. The quote check (D3): an obligation
 * finding whose evidence is not the narration's own words is dropped from
 * the cards — held, `why` saying so. Pure.
 *
 * @param {Object} c — a parsed finding
 * @param {Array<Object>} lines — the obligation lines the audit was given, numbered in order
 * @param {string} text — the judged view
 * @returns {Object}
 */
function withObligationLine(c, lines, text) {
  const byNumber = Number.isInteger(c.line) && c.line >= 1 && c.line <= lines.length ? lines[c.line - 1] : null;
  const tag = tagOf(c.subject);
  const byTag = !byNumber && tag ? lines.filter(o => o?.kind === tag) : [];
  const line = byNumber ?? (byTag.length ? byTag[0] : null);
  // A subject that is a line's tag is no truth, given that line or not: the
  // audit is given only the kinds it may act on (D10), and a finding on
  // "[outcome]" is still about the narrator's lines.
  if (!line && c.kind !== 'obligation' && !(tag && Object.hasOwn(OBLIGATION_KINDS, tag))) return c;
  const out = { ...c, kind: 'obligation', obligationKind: line?.kind ?? '' };
  if (line && c.evidence && !quoteInNarration(text, c.evidence)) out.why = 'not in the narration';
  if (out.why) out.obligationKind = '';
  return out;
}

// Review cards already posted, a set of keys for each of the last few
// scenes — a late audit for an earlier scene no longer clears the live
// scene's keys (issue #399's audit N22b).
const DEDUP_SCENES_KEPT = 3;
const _dispatchedByScene = new Map();

/** The keys of the review cards posted in a scene, its set made on first use; the oldest scenes' dropped. */
function dispatchedFor(sceneId) {
  const scene = sceneId ?? 'no-scene';
  let set = _dispatchedByScene.get(scene);
  if (!set) {
    set = new Set();
    _dispatchedByScene.set(scene, set);
    while (_dispatchedByScene.size > DEDUP_SCENES_KEPT) _dispatchedByScene.delete(_dispatchedByScene.keys().next().value);
  }
  return set;
}

/**
 * Dedup key for a dispatched contradiction: its scene, kind, subject and
 * violated fact — the kind with them since issue #399's audit (N22a: a
 * retraction finding after a strike shared the struck truth card's key, and
 * posted no card). Exported for unit testing.
 */
export function contradictionDedupKey(sceneId, c) {
  const scene = sceneId ?? 'no-scene';
  const norm = (v) => String(v ?? '').trim().toLowerCase();
  return `${scene}|${norm(c?.kind) || 'truth'}|${norm(c?.subject)}|${norm(c?.violated)}`;
}

/** Delete a review card the X-Card's removal reached while it posted (N21). Fail-open. */
async function withdrawReviewCardById(messageId) {
  try {
    await globalThis.game?.messages?.get?.(messageId)?.delete?.();
  } catch (err) {
    console.warn(`${MODULE_ID} | consistencyCheck: a review card for an X-carded narration could not be withdrawn:`, err?.message ?? err);
  }
}

/**
 * Compact "Name — pronouns" lines for every character whose pronouns are on
 * record: all player characters (actor sheets) plus the connections matched
 * into this scene. Character-detail audit 2026-07 — pronouns live outside
 * every ledger tier, so without this section the audit could never flag a
 * misgendering. And each person in the scene's frame with no card's set, by
 * the first set the scene was given for them (issue #402, change 2 — round
 * 10's customs clerk had no card: "her", then "he"); a card's wins. Each of
 * the frame's people is named as the table names them now (`nameChanges`,
 * nameChanges.js writeNewNames): a frame filed before a card was renamed
 * still says "Tamsin Vey", and the audit was given "Tamsin Vey — she/her"
 * beside her card's "Tamsin Okoro — she/her", two people for one (known-issues
 * WHAT-BINDS-KEEPS-OLD-NAMES). Returns '' when nobody has recorded pronouns.
 * Never throws. Exported for testing.
 *
 * @param {string[]} matchedEntityIds
 * @param {{ frame?: Object|null, nameChanges?: Array }} [opts] — the scene's frame; the names the table changed
 * @returns {string}
 */
export function buildRecordedIdentitiesBlock(matchedEntityIds = [], { frame = null, nameChanges = [] } = {}) {
  const lines = [];
  const listed = new Set();
  try {
    for (const actor of getPlayerActors() ?? []) {
      const snap = readCharacterSnapshot(actor);
      if (snap?.name && snap?.pronouns) { lines.push(`  ${snap.name} — ${snap.pronouns}`); listed.add(snap.name.trim().toLowerCase()); }
    }
  } catch (err) {
    console.debug?.(`${MODULE_ID} | consistencyCheck: PC identity collect failed:`, err?.message ?? err);
  }
  try {
    for (const id of matchedEntityIds ?? []) {
      const rec = getConnection(id);
      if (rec?.name && rec?.pronouns) { lines.push(`  ${rec.name} — ${rec.pronouns}`); listed.add(rec.name.trim().toLowerCase()); }
    }
  } catch (err) {
    console.debug?.(`${MODULE_ID} | consistencyCheck: NPC identity collect failed:`, err?.message ?? err);
  }
  // The people in the frame with no card's set: the scene's first one for
  // them — by the name the table uses now, once each.
  const namesNow = namesNowFor(nameChanges);
  const inFrame = [...(Array.isArray(frame?.present) ? frame.present : []), ...(Array.isArray(frame?.remote) ? frame.remote : [])];
  for (const e of pronounsFor(frame?.pronouns, inFrame)) {
    const name = namesNow(e.name);
    if (listed.has(name.toLowerCase())) continue;
    listed.add(name.toLowerCase());
    lines.push(`  ${name} — ${e.pronouns}`);
  }
  return lines.length ? lines.join('\n') : '';
}

/** What writes a name or a fact in the names the table uses now (nameChanges.js writeNewNames); the text as it is with no change. */
function namesNowFor(nameChanges) {
  const changes = Array.isArray(nameChanges) ? nameChanges : [];
  if (!changes.length) return (text) => text;
  let otherNames = [];
  try { otherNames = actorNames(); } catch { otherNames = []; }
  return (text) => (typeof text === 'string' && text ? writeNewNames(text, changes, { otherNames }) : text);
}

function stripFences(text) {
  return String(text)
    .replace(/```(?:json)?\s*/gi, '')
    .replace(/```/g, '');
}

function readSettingBoolean(key, fallback) {
  try {
    const v = globalThis.game?.settings?.get?.(MODULE_ID, key);
    return v ?? fallback;
  } catch {
    return fallback;
  }
}

function readApiKey() {
  try {
    return globalThis.game?.settings?.get?.(MODULE_ID, 'claudeApiKey') ?? '';
  } catch {
    return '';
  }
}
