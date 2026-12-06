/* global silenceConsoleErrors */
/**
 * FIX05.2 · ROLL-ANYWAY-LOSES-THE-OFFER-LINE — fifteenth bug audit probe
 *
 * Scenario: a paced offer card offers "Roll Heal" for the player's line. The GM
 * presses it (applyPacedRoll): the Roll posts "↳ Heal — rolled from the offer
 * above" with flags offerLine / forcedMoveId / fromOffer. While the GM's confirm
 * dialog is open the sheet changes (Isaac is healed), so the gate at the dice
 * refuses the Heal soft: a "Not rolled" notice with "Roll anyway (GM)". The GM
 * presses it.
 *
 * Correct: the move is posted again as the same offer's Roll — the player's
 *   line is still the offer's line (lineOf), and the beat is not narrated again
 *   (fromOffer).
 * Today:   postMoveNotRolledNotice stores message.content (the "rolled from the
 *   offer above" HTML) as rollAnyway.content and applyNotRolledRollAnyway posts
 *   it with only forcedMoveId / gateOverride / bypassPacing: no offerLine, no
 *   fromOffer — lineOf() returns the junk HTML, which the pipeline narrates and
 *   records as the player's line.
 *
 * Real path: index.js postMoveNotRolledNotice (via the chat hook pipeline) →
 *   cardActions.applyNotRolledRollAnyway (gmRelay "notRolled.rollAnyway") →
 *   offerLine.lineOf.
 */
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';

const control = vi.hoisted(() => ({ onConfirm: null }));
vi.mock('../../../src/moves/abilityScanner.js', async (original) => ({
  ...(await original()), scanForApplicableAbilities: vi.fn(async () => []),
}));
vi.mock('../../../src/ui/settingsPanel.js', async (original) => ({
  ...(await original()),
  confirmInterpretation: vi.fn(async () => { control.onConfirm?.(); return true; }),
}));

import { simulateTable, USERS, MODULE_ID } from '../../helpers/multiClient.js';
import { scriptClaude, isReaderCall, asLineReader } from '../../helpers/faults.js';
import { CampaignStateSchema } from '../../../src/schemas.js';
import { lineOf } from '../../../src/moves/offerLine.js';

const LINE = "I sit in the galley and treat my wounds with the ship's medkit.";
let table;
beforeAll(async () => { table = await simulateTable({ users: [USERS.GM, USERS.P1] }); }, 30_000);
afterAll(() => table?.teardown());

beforeEach(async () => {
  control.onConfirm = null;
  await table.reset({ world: { settings: {
    chronicleAutoEntry: false, narratorSessionSummary: false, sessionLogAutoWrite: false, autoRecapEnabled: false, 'riders.autoApply': false,
    campaignState: { ...CampaignStateSchema, sessionActive: true, currentSessionId: 'sess-1', sessionNumber: 1,
      lastSessionTimestamp: new Date().toISOString(), currentSceneId: 'sc-1', sceneTruths: [],
      sceneState: { bySubject: {}, sceneId: 'sc-1' }, sceneFrame: null },
  } } });
  table.addActor({ id: 'pc-isaac', name: 'Isaac Sutton', ownership: { 'pl-1': 3 }, system: { supply: { value: 5 } }, items: { contents: [] } });
  await table.setClaudeKey('gm-1', 'sk-ant-gina');
  const replies = { classifier: { decision: 'NARRATIVE_WITH_MOVE_AVAILABLE', suggestedMove: 'heal', category: 'downtime', confidence: 0.8, reasoning: 'x' },
    interpreter: { moveId: 'heal', statUsed: 'iron', healSituation: 'self', rationale: 'He tends his wounds.', confidence: 'high' } };
  scriptClaude(table, { fallback: (call) => {
    if (isReaderCall(call)) return asLineReader(replies)(call);
    if (/NARRATOR ROLE|SIDECAR/.test(call?.system ?? '')) return 'He tends the wound.\n```json\n{"newTruths":[],"stateChanges":[]}\n```';
    return '{}';
  } });
  silenceConsoleErrors();
});

async function gmPresses(id, action) {
  await table.client('gm-1').click(id, `[data-action="${action}"]`);
  await table.settle(); await table.drain();
}
async function offerCard() {
  const card = await table.client('gm-1').run(() => ChatMessage.create({
    content: '<div class="sf-narration-card sf-narration-card--paced"><p>He reaches for the kit.</p>'
      + '<button type="button" data-action="sf-paced-roll">Roll Heal</button></div>',
    flags: { [MODULE_ID]: { narratorCard: true, pacedNarrative: true, narrationText: 'He reaches for the kit.',
      playerText: LINE, actorId: 'pc-isaac', suggestedMove: 'heal', sessionId: 'sess-1' } },
  }));
  await table.settle();
  return card;
}
const offerRolls = () => table.cards(f => f.forcedMoveId === 'heal' && f.fromOffer === true);
const notices    = () => table.cards(f => f.moveNotRolledNotice === 'cannot');
const reposts    = () => table.cards(f => f.forcedMoveId === 'heal' && f.gateOverride === true);

describe('FIX05.2 — Roll anyway on a refused offer Roll keeps the offer\'s line', () => {
  it('control: an offer Roll that is not refused rolls with the line on its flags', async () => {
    table.actors.get('pc-isaac').system.health.value = 3;
    const card = await offerCard();
    await gmPresses(card._id, 'sf-paced-roll');
    const [roll] = offerRolls();
    expect(roll, 'the offer Roll was posted').toBeTruthy();
    expect(roll.flags[MODULE_ID].offerLine).toBe(LINE);
    expect(roll.content).toContain('rolled from the offer above');
    expect(table.cards(f => f.moveResolution)).toHaveLength(1);
    expect(notices()).toHaveLength(0);
  }, 60_000);

  it('the GM\'s Roll anyway reposts the offer\'s Roll: its line, from the offer', async () => {
    table.actors.get('pc-isaac').system.health.value = 3;
    // The sheet changes while the confirm dialog is open: the gate at the dice refuses soft.
    control.onConfirm = () => { table.actors.get('pc-isaac').system.health.value = 5; };
    const card = await offerCard();
    await gmPresses(card._id, 'sf-paced-roll');
    const [notice] = notices();
    expect(notice, 'a soft refusal gave the not-rolled notice').toBeTruthy();
    expect(notice.flags[MODULE_ID].rollAnyway?.moveId).toBe('heal');

    await gmPresses(notice._id ?? notice.id, 'sf-roll-anyway');
    const [again] = reposts();
    expect(again, 'Roll anyway reposted the move (setup)').toBeTruthy();
    const msg = table.client('gm-1').message(again._id);
    expect(lineOf(msg), "the player's line the pipeline narrates and records").toBe(LINE);
    expect(again.flags[MODULE_ID].fromOffer, 'the beat is not narrated twice').toBe(true);
  }, 60_000);
});
