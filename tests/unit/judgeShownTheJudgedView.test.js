/**
 * STARFORGED COMPANION
 * tests/unit/judgeShownTheJudgedView.test.js
 *
 * Issue #399, slice 1 — stop the false findings. Round 9 (the long haul's
 * ninth live round, explorations/long-haul-live-20261127-041734) was the
 * judge's first live run. Its two passes acted on eleven findings, and none
 * was right: the pre-post judge re-asked four narrations and the audit posted
 * six ◈ Narrative Review cards. Thirteen of the audit's 44 findings quoted a
 * narration's closing offer line, eleven were on lines the code had already
 * held the narration to, and a93's closing cutaway to Tamsin was carded
 * against the characters' place. Measured here with no key, over the run's
 * own recorded narrations and requests:
 *   - D1, one judged view: every narration reaches a judge with no fact block
 *     and, where it was offered a move, no closing offer line (issue #399's
 *     audit N32: one detector, read only there). The pre-post judge, asked again on each of
 *     its nineteen recorded requests, is sent none (seven held one), and its
 *     trip words are read without it. The audit, built for each narration
 *     the run gave lines, is sent none, nor a line the code already held the
 *     narration to (D2), and a cutaway is not held to the characters' place;
 *   - D2: the [dice] sentence said the fact is what the dice decided — and,
 *     failing the measure in both passes, [dice] was retired (D10): no judge
 *     reads it;
 *   - D5: the review card is no narration — no `narratorCard` — and its
 *     Retract button is still wired;
 *   - D7: a verdict acts only for a kind that passed that pass's measure —
 *     since issue #402, change 5, none acts: each is logged — and a pass is
 *     asked only about those (D10; narrationChecks,
 *     sceneObligationChecks, lineCannotOverruleTheDice,
 *     roundAndOracleNarrationsChecked and auditObligationKind pin those).
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

vi.mock('../../src/api-proxy.js', () => ({ apiPost: vi.fn() }));
// The review-card path, kept for an audit kind that earns its card back
// (issue #404, AUDIT-FALSE-CARDS): every kind may card in these tests.
vi.mock('../../src/moves/contracts/checks.js', async (importOriginal) => ({ ...(await importOriginal()), auditKindMayCard: () => true }));
vi.mock('../../src/pacing/telemetry.js', async (importOriginal) => ({
  ...(await importOriginal()),
  logConsistencyDecision: vi.fn(async () => {}),
}));
vi.mock('../../src/system/campaignTruths.js', async (importOriginal) => ({
  ...(await importOriginal()),
  buildCampaignTruthsBlock: vi.fn(async () => ''),
}));
// The narrator's call to the audit, seen; the audit itself runs as written.
vi.mock('../../src/factContinuity/consistencyCheck.js', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, runConsistencyCheck: vi.fn(actual.runConsistencyCheck) };
});
vi.mock('../../src/factContinuity/correctionDialog.js', async (importOriginal) => ({
  ...(await importOriginal()),
  openCorrectionDialog: vi.fn(async () => null),
}));

import { apiPost } from '../../src/api-proxy.js';
import { judgedView, judgeNarration, trippedLines, checkClassOf, judgeMayAct, judgeIsAsked, offerMayBeGiven } from '../../src/moves/contracts/checks.js';
import { obligationsFor, OBLIGATION_KINDS } from '../../src/moves/contracts/obligations.js';
import { runConsistencyCheck } from '../../src/factContinuity/consistencyCheck.js';
import { openCorrectionDialog } from '../../src/factContinuity/correctionDialog.js';
import { extractSidecar } from '../../src/factContinuity/sidecarParser.js';
import { narrateSessionVignette } from '../../src/narration/narrator.js';
import { parseHTML, StubElement } from '../helpers/cardDom.js';

const MODULE_ID = 'starforged-companion';
const FOLDER = path.resolve(__dirname, '../../test/ci/playwright/explorations/long-haul-live-20261127-041734');
const RUN = JSON.parse(fs.readFileSync(path.join(FOLDER, 'replay.json'), 'utf8'));
const EX = RUN.recording.exchanges;
const replyOf = (x) => x.response.content.map(c => c.text ?? '').join('');
const reply = (text) => ({ content: [{ type: 'text', text }], usage: {}, stop_reason: 'end_turn' });

/** Every narration the run recorded that a judge reads: a beat's, a set-piece's, an oracle's, an @scene answer. */
const NARRATIONS = EX.filter(x => /^callNarratorAPI>(narratePacedInput|narrateResolution|narrateSessionVignette|narrateOracleFollowup|interrogateScene)$/.test(x.kind));

/** A narration's closing offer line — the rules' own, the one place a move may be named (narration/closingOfferLine.js). */
const OFFER_LINE = /\s*[*_][^*_\n]{3,}[*_]\s*$/;
const offerLineOf = (text) => OFFER_LINE.exec(extractSidecar(text).prose ?? text)?.[0].trim() ?? null;
/** Whether a recorded narrator request offered a move: its SUGGESTED MOVE section. */
const offeredIn = (user) => /^## SUGGESTED MOVE$/m.test(String(user ?? ''));

/** The lines a narrator request was given (formatObligationsBlock), read back: `{ kind, list, text }`. */
function linesOf(user) {
  const at = String(user ?? '').indexOf('WHAT THIS NARRATION MUST TELL, AND MUST NOT');
  if (at < 0) return [];
  const out = [];
  let list = null;
  for (const row of user.slice(at).split('\n').slice(1)) {
    const head = /^(TELL|NOT YET|NOT SO) — /.exec(row);
    if (head) { list = head[1]; continue; }
    const line = /^- \[([a-z-]+)\] (.+)$/.exec(row);
    if (line && list) { out.push({ kind: line[1], list, text: line[2] }); continue; }
    if (row.trim()) break;
  }
  return out;
}

/** The steps whose narration was offered a move. */
const OFFERED_STEPS = new Set(NARRATIONS.filter(x => offeredIn(x.user)).map(x => x.step));

/** The pre-post judge's recorded requests: its tripped lines and the narration it was sent. */
const JUDGED = EX.filter(x => x.kind.startsWith('judgeNarration>')).map((x) => {
  const [head, told] = x.user.split('\n\nNARRATION:\n');
  return {
    step: x.step,
    narration: /^"""([\s\S]*)"""$/.exec(told)[1],
    lines: [...head.matchAll(/^- \[([a-z-]+)\] \(([A-Z ]+)\) (.*)$/gm)].map(m => ({ kind: m[1], list: m[2], text: m[3] })),
  };
});

const CERTAIN = Object.entries(OBLIGATION_KINDS).filter(([, k]) => k.check === 'certain').map(([kind]) => kind);

/** A scene with a truth that binds — the audit runs only when the ledger holds something. */
const sceneState = (over = {}) => ({
  currentSessionId: 'sess-4', sessionNumber: 4, currentSceneId: 'sc-4', dismissedEntities: [],
  sceneTruths: [{ id: 'tr-ledger01', subject: { kind: 'text', text: 'Tamsin Okoro' }, fact: 'keeps a ledger stall on the Hollow Spire docks',
    sessionId: 'sess-4', sceneId: 'sc-4', asserter: 'narrator', basis: 'player', retracted: false, correctedTo: null, createdAt: 1 }],
  sceneState: { bySubject: {}, sceneId: 'sc-4' },
  ...over,
});
const auditCalls = () => apiPost.mock.calls.filter(c => c[3]?.label === 'consistencyCheck');
const auditPrompt = () => auditCalls().at(-1)?.[2]?.system ?? '';

beforeEach(() => {
  vi.clearAllMocks();
  ChatMessage._reset();
  game.settings._store.clear();
  game.settings._store.set(`${MODULE_ID}.factContinuity.consistencyCheck`, true);
  game.settings._store.set(`${MODULE_ID}.claudeApiKey`, 'sk-ant-test');
  apiPost.mockImplementation(async (_url, _headers, _body, opts) => {
    if (opts?.label === 'consistencyCheck') return reply('{"contradictions":[]}');
    if (opts?.label === 'obligationJudge') return reply('{"violations":[]}');
    throw new Error(`unexpected call ${opts?.label}`);
  });
});

describe('D1 — the one judged view', () => {
  it('is the narration without its fact block and its closing offer line, and nothing else; and says whether it is held to the place', () => {
    const raw = 'The clerk has backed against a berth lamp.\n\n*Meeting her fire in the berth would be an Enter the Fray.*\n```json\n{"newTruths":[],"stateChanges":[]}\n```';
    expect(judgedView(raw, { offer: true })).toEqual({ text: 'The clerk has backed against a berth lamp.', heldToPlace: true });
    expect(judgedView('The lounge is empty.', { kind: 'cutaway' })).toEqual({ text: 'The lounge is empty.', heldToPlace: false });
    // A scene question's answer may look back (issue #402, change 5: round 10's a49).
    expect(judgedView('Back at Hollow Spire, Tamsin keeps your manifest.', { kind: 'scene-answer' })).toEqual({ text: 'Back at Hollow Spire, Tamsin keeps your manifest.', heldToPlace: false });
    expect(judgedView('She *does* answer.', { kind: 'session_vignette' })).toMatchObject({ text: 'She *does* answer.', heldToPlace: true });
    expect(judgedView(null).text).toBe('');
  });

  it('round 9\'s every narration reaches a judge with no fact block and no offer line — twenty of its 86 ended on one, each offered a move', () => {
    expect(NARRATIONS).toHaveLength(86);
    const offered = NARRATIONS.filter(x => offerLineOf(replyOf(x)));
    expect(offered.map(x => x.step)).toEqual(['a5', 'a12', 'a13', 'a29', 'a29', 'a57', 'a60', 'a62', 'a64', 'a66', 'a66', 'a68',
      'a70', 'a70', 'a72', 'a74', 'a76', 'a77', 'a79', 'a81']);
    // Each was offered a move, and every narration offered one closed on its line: the request says
    // it, as its lines do (offerMayBeGiven — what the module reads).
    expect(NARRATIONS.filter(x => offeredIn(x.user))).toEqual(offered);
    for (const x of NARRATIONS) expect(offerMayBeGiven(linesOf(x.user)), x.step).toBe(offeredIn(x.user));
    for (const x of NARRATIONS) {
      const raw = replyOf(x);
      const prose = (extractSidecar(raw).prose ?? raw).trim();
      const { text } = judgedView(raw, { offer: offeredIn(x.user) });
      expect(text, x.step).not.toMatch(/```|"newTruths"|"sceneFrame"/);
      expect(offerLineOf(text), x.step).toBeNull();
      const offer = offerLineOf(raw);
      // The rest is the narration as told: only the offer line is taken off.
      expect(text, x.step).toBe(offer ? prose.slice(0, prose.lastIndexOf(offer)).trim() : prose);
    }
  });
});

describe('the pre-post judge is sent the judged view (D1)', () => {
  it('asked again on each of round 9\'s nineteen requests, it is sent no closing offer line — seven held one', async () => {
    expect(JUDGED).toHaveLength(19);
    expect(JUDGED.filter(j => offerLineOf(j.narration)).map(j => j.step)).toEqual(['a29', 'a60', 'a70', 'a72', 'a74', 'a76', 'a77']);
    for (const j of JUDGED) {
      apiPost.mockClear();
      const offered = OFFERED_STEPS.has(j.step);
      await judgeNarration(j.narration, j.lines, { apiKey: 'sk-test', offer: offered });
      const sent = apiPost.mock.calls[0][2].messages[0].content;
      const told = /NARRATION:\n"""([\s\S]*)"""$/.exec(sent)[1];
      expect(offerLineOf(told), j.step).toBeNull();
      const offer = offerLineOf(j.narration);
      if (offer) expect(offered, j.step).toBe(true);
      if (offer) expect(sent, j.step).not.toContain(offer);
      expect(told, j.step).toBe(judgedView(j.narration, { offer: offered }).text);
    }
  });

  it('a29: its [premise] line was tripped by the offer line\'s "fire" alone — read in the judged view, it trips nothing and no judge is called', () => {
    // a29's narration offered Enter the Fray to a line refused for "no fight is under way". Round 9
    // tripped its [offer] and [state] lines too; the measure retired both from the pre-post judge (D10).
    const a29 = JUDGED.find(j => j.step === 'a29');
    const ctx = { refusalCode: 'open-fight' };
    expect(offerLineOf(a29.narration)).toBe('*Meeting her fire in the berth would be an Enter the Fray.*');
    expect(a29.lines.map(o => o.kind)).toEqual(expect.arrayContaining(['premise', 'offer', 'state']));
    expect(trippedLines(a29.narration, a29.lines, ctx).map(o => o.kind)).toEqual(['premise']);
    expect(trippedLines(judgedView(a29.narration, { offer: true }).text, a29.lines, ctx)).toEqual([]);
  });

  it('a70: re-asked on its own offer line — [offer] is no longer judged before posting, and a judge is never shown that line', async () => {
    const a70 = JUDGED.find(j => j.step === 'a70');
    const verdict = JSON.parse(replyOf(EX.find(x => x.step === 'a70' && x.kind.startsWith('judgeNarration>'))));
    expect(verdict.violations).toEqual([{ tag: 'offer', quote: '*Binding her to you for good would be a Forge a Bond.*' }]);
    const offer = a70.lines.filter(o => o.kind === 'offer');
    expect(checkClassOf('offer')).toBe('logged');
    expect(trippedLines(judgedView(a70.narration, { offer: true }).text, offer, {})).toEqual([]);
    await judgeNarration(a70.narration, offer, { apiKey: 'sk-test', offer: true });
    expect(apiPost.mock.calls.at(-1)[2].messages[0].content).not.toContain('Binding her to you for good');
  });
});

describe('D2, then D10, then issue #410 D2 — the [dice] line: written for the judge, retired by the measure, and cut', () => {
  // Slice 3 put it as the breach (the audit's N1). Measured twice, it still flagged 21 and 22 narrations
  // of 77, 3 of them right, and the audit missed or misread it: retired from both passes (D10), the
  // narrator still told it — "What the dice decided stands — Ashen Wake: has the better angle on the
  // Kobayashi IV, which is pinned by the docking clamps. A line that takes otherwise for granted does not
  // make it so: tell what is there." Issue #410 D2 then measured the narrator's line too: no narration
  // contradicted the dice in 45 of 45 replies with it and without, and where the player's line was written
  // to contradict them the narration went along with the line in 9 of 45 with it and 6 of 45 without
  // (test/ci/playwright/measures/dice-line, dice-contradicted). The kind is cut: no row, no line, no judge.
  it('a34\'s line: round 9 sent it reading backwards; the kind is cut now — no row declares it, no line of it is built, and no judge is asked', async () => {
    const a34 = JUDGED.find(j => j.step === 'a34');
    const recorded = a34.lines.find(o => o.kind === 'dice').text;
    // As round 9 sent it — the fact after the dash read as the thing denied (a34, a36, a54).
    const [, subject, fact] = /^The narration tells as true something this result of the dice denies — ([^:]+): (.+)\.$/.exec(recorded);
    expect([subject, fact]).toEqual(['Ashen Wake', 'has the better angle on the Kobayashi IV, which is pinned by the docking clamps']);
    expect(OBLIGATION_KINDS.dice).toBeUndefined();
    expect(checkClassOf('dice')).toBeNull();
    // The same fact of the dice, handed to a paced line, a move and a round: no [dice] line, and nothing of it told.
    for (const mode of ['paced', 'move', 'round']) {
      const lines = obligationsFor({ mode, line: 'I hold the line', dice: [{ subject, fact }] });
      expect(lines.map(o => o.kind), mode).not.toContain('dice');
      expect(lines.map(o => o.text).join('\n'), mode).not.toMatch(/What the dice decided stands|has the better angle/);
      expect(trippedLines(judgedView(a34.narration).text, lines, {}).map(o => o.kind), mode).not.toContain('dice');
    }
    for (const pass of ['judge', 'audit']) {
      expect(judgeIsAsked('dice', pass), pass).toBe(false);
      expect(judgeMayAct('dice', pass), pass).toBe(false);
    }
  });
});

describe('the audit is sent the judged view, and no line the code already held the narration to (D1, D2)', () => {
  it('built for each narration round 9 gave lines: no closing offer line, no certain-class line, no line of a kind the audit is not asked about (D10)', async () => {
    const given = NARRATIONS.filter(x => linesOf(x.user).length);
    expect(given.length).toBe(58);
    // Round 9's eleven audit findings on code-checked lines were on these.
    expect(CERTAIN).toEqual(expect.arrayContaining(['apparatus', 'person', 'here', 'arrival']));
    let certainGiven = 0;
    for (const x of given) {
      apiPost.mockClear();
      const lines = linesOf(x.user);
      certainGiven += lines.filter(o => CERTAIN.includes(o.kind)).length;
      await runConsistencyCheck(replyOf(x), sceneState(), { obligations: lines });
      const system = auditPrompt();
      expect(system, x.step).toContain(judgedView(replyOf(x), { offer: offeredIn(x.user) }).text);
      const offer = offerLineOf(replyOf(x));
      if (offer) expect(system, x.step).not.toContain(offer);
      for (const kind of CERTAIN) expect(system, `${x.step} [${kind}]`).not.toContain(`[${kind}]`);
      for (const o of lines.filter(l => !CERTAIN.includes(l.kind))) {
        if (judgeIsAsked(o.kind, 'audit')) expect(system, `${x.step} [${o.kind}]`).toContain(`${o.list} [${o.kind}] ${o.text.trim()}`);
        else expect(system, `${x.step} [${o.kind}]`).not.toContain(`[${o.kind}]`);
      }
    }
    expect(certainGiven).toBeGreaterThan(50);
  });

  it('a line with a judge sentence is sent the audit in it, not in the narrator\'s instruction', async () => {
    const lines = obligationsFor({ mode: 'paced', line: 'I ask Tamsin to stand with me', offer: 'forge_a_bond' });
    const offer = lines.find(o => o.kind === 'offer');
    await runConsistencyCheck('Tamsin looks up from her ledger.', sceneState(), { obligations: lines });
    expect(auditPrompt()).toMatch(new RegExp(`\\d+\\. BREACH \\[offer\\] ${offer.judge.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`));
    expect(auditPrompt()).not.toContain(offer.text);
  });
});

describe('a cutaway is not held to the characters\' place (D1) — a93, the session-closing cutaway to Tamsin', () => {
  const A93 = NARRATIONS.find(x => x.step === 'a93' && /narrateSessionVignette/.test(x.kind));
  const placeLine = "Place:    Bleakhold Station — where the characters are, by the table's record";

  beforeEach(() => {
    game.actors._reset();
    game.actors._set('set-bleak', makeTestActor({ id: 'set-bleak', name: 'Bleakhold Station', type: 'location',
      flags: { [MODULE_ID]: { settlement: { name: 'Bleakhold Station' } } } }));
  });
  afterEach(() => game.actors._reset());

  it('its audit is sent no place line; an ordinary narration\'s still is', async () => {
    expect(A93.user).toMatch(/^CLOSING VIGNETTE/);
    expect(replyOf(A93)).toMatch(/^The observation lounge at Hollow Spire/);
    await runConsistencyCheck(replyOf(A93), sceneState({ currentLocationId: 'set-bleak' }), { narrationKind: 'cutaway' });
    expect(auditPrompt()).not.toContain(placeLine);
    expect(auditPrompt()).toMatch(/THE PLACE \([^)]*\):\n\(none\)/);
    expect(auditPrompt()).toContain('Tamsin Okoro — keeps a ledger stall on the Hollow Spire docks');

    apiPost.mockClear();
    await runConsistencyCheck(replyOf(A93), sceneState({ currentLocationId: 'set-bleak' }), { narrationKind: 'session_vignette' });
    expect(auditPrompt()).toContain(placeLine);
  });

  it('with nothing but the place to hold it to, a cutaway is not audited at all', async () => {
    const out = await runConsistencyCheck(replyOf(A93), sceneState({ currentLocationId: 'set-bleak', sceneTruths: [] }), { narrationKind: 'cutaway' });
    expect(out).toEqual({ contradictions: [], dispatched: false });
    expect(auditCalls()).toHaveLength(0);
    await runConsistencyCheck(replyOf(A93), sceneState({ currentLocationId: 'set-bleak', sceneTruths: [] }), {});
    expect(auditCalls()).toHaveLength(1);
  });

  it('the narrator tells the audit a closing or a spotlight is a cutaway, and an opening is not', async () => {
    global.game.messages = { contents: [] };
    global.game.user = { id: 'gm-1', isGM: true };
    global.game.users = [{ id: 'gm-1', isGM: true, active: true }];
    game.settings._store.set(`${MODULE_ID}.worldSnapshot`, false);
    apiPost.mockImplementation(async (_url, _headers, _body, opts) => (opts?.label === 'consistencyCheck'
      ? reply('{"contradictions":[]}') : reply(replyOf(A93))));
    const told = [];
    for (const userMessage of ['CLOSING VIGNETTE — end-session cutaway.', 'SPOTLIGHT VIGNETTE — begin-session.', 'OPENING VIGNETTE — begin-session.']) {
      runConsistencyCheck.mockClear();
      game.settings._store.set(`${MODULE_ID}.campaignState`, sceneState({ currentLocationId: 'set-bleak' }));
      const text = await narrateSessionVignette({ userMessage, campaignState: game.settings.get(MODULE_ID, 'campaignState') });
      expect(text, userMessage).toMatch(/^The observation lounge at Hollow Spire/);
      expect(runConsistencyCheck, userMessage).toHaveBeenCalledTimes(1);
      told.push(runConsistencyCheck.mock.calls[0][2].narrationKind);
    }
    expect(told).toEqual(['cutaway', 'cutaway', null]);
  });
});

describe('D5 — the review card is not a narration', () => {
  const VANCE = { id: 'tr-limp0001', subject: { kind: 'text', text: 'Vance' }, fact: 'walks with a limp',
    sessionId: 'sess-4', sceneId: 'sc-4', asserter: 'narrator', basis: 'player', retracted: false, correctedTo: null, createdAt: 1 };
  let hadHTMLElement;
  beforeEach(() => { hadHTMLElement = globalThis.HTMLElement; globalThis.HTMLElement = StubElement; });
  afterEach(() => { globalThis.HTMLElement = hadHTMLElement; });

  async function postReviewCard() {
    apiPost.mockImplementation(async () => reply(JSON.stringify({ contradictions: [
      { subject: 'Vance', violated: 'walks with a limp', evidence: 'Vance sprints across the hangar', kind: 'truth', confidence: 'high' },
    ] })));
    // A scene of its own each time: one card per scene, subject and fact (the audit's dedup).
    const sceneId = `sc-review-${ChatMessage._created.length}-${Math.random().toString(36).slice(2, 8)}`;
    const { dispatched } = await runConsistencyCheck('Vance sprints across the hangar.',
      sceneState({ currentSceneId: sceneId, sceneTruths: [{ ...VANCE, sceneId }], sceneState: { bySubject: {}, sceneId } }));
    expect(dispatched).toBe(true);
    return ChatMessage._created.at(-1);
  }

  it('it carries factContinuityReview and no narratorCard — round 9\'s runner counted each as a second narration of its line', async () => {
    const card = await postReviewCard();
    expect(card.content).toContain('◈ Narrative Review');
    expect(card.flags[MODULE_ID]).toMatchObject({ worldJournalContradiction: true, factContinuityReview: true });
    expect(card.flags[MODULE_ID]).not.toHaveProperty('narratorCard');
  });

  it('its Retract button still opens the correction dialog: the hook reads factContinuityReview', async () => {
    await import('../../src/index.js');
    const card = await postReviewCard();
    const root = parseHTML(card.content);
    Hooks.call('renderChatMessageHTML', card, root);
    root.querySelector('[data-action="openCorrectionDialog"]').click();
    expect(openCorrectionDialog).toHaveBeenCalledWith(card);
  });
});
