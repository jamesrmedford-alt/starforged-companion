/**
 * STARFORGED COMPANION
 * tests/unit/narratorFactsShownBack.test.js
 *
 * NARRATOR-FACTS-NOT-SHOWN-BACK (issue #404, round 11): the narrator's own
 * facts were almost never shown back to it. a58 and a59 told what the clerk
 * said at the hatch — "the person asking after the lane timings paid in water
 * chits…" — and a61's scene block, two beats later, held none of it.
 *
 * The cause, traced on the kept run: the ledger block's cap
 * (`factContinuity.maxLedgerTokens`, 400) counted the tiers that are never
 * dropped — THE SCENE, which since a34748b9 holds four pending people's lines,
 * WHAT BINDS, the ship — so what it shed first, the colour of WHAT THE
 * NARRATION HAS DESCRIBED and then the standing state, went on almost every
 * request: the never-dropped part was over 400 tokens by itself in 37 of the
 * run's 74 scene blocks. The cap now counts only the tiers that can shed.
 *
 * Replayed here: a58–a60's recorded fact blocks through the real parser and
 * ledger, and a61's block built from them at the default cap.
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { extractSidecar } from '../../src/factContinuity/sidecarParser.js';
import { applySidecar, applySceneFrame } from '../../src/factContinuity/ledgers.js';
import { factBasis, groundOf } from '../../src/factContinuity/provenance.js';
import { buildLedgerBlock } from '../../src/narration/narratorPrompt.js';

const MODULE_ID = 'starforged-companion';
const RUN = fileURLToPath(new URL('../../test/ci/playwright/explorations/long-haul-live-20261128-052235/replay.json', import.meta.url));
const R11 = JSON.parse(readFileSync(RUN, 'utf8')).recording;
const narration = (step, kind) => R11.exchanges.find(x => x.step === step && x.kind === kind);
const textOf = (x) => (x.response?.content ?? []).map(c => c.text ?? '').join('');
const systemOf = (x) => x.system.map(id => R11.systemSections[id]).join('\n');
const blockOf = (x) => {
  const s = systemOf(x);
  const r = s.slice(s.indexOf('## ACTIVE SCENE'));
  const j = r.search(/\n(---\n|## (?!ACTIVE))/);
  return (j > 0 ? r.slice(0, j) : r).replace(/\s+$/, '');
};
const lineOf = (x) => (/## PLAYER NARRATION[^\n]*\n\n[^:]+: "([^"]+)"/.exec(String(x.user ?? '')) ?? [])[1] ?? '';

const BEATS = [['a58', 'callNarratorAPI>narratePacedInput'], ['a59', 'callNarratorAPI>narratePacedInput'], ['a60', 'callNarratorAPI>narrateResolution']];
const A61 = narration('a61', 'callNarratorAPI>narratePacedInput');
// The four people not yet on record a61's THE SCENE names — the lines that filled the never-dropped part.
const LONG = ` ${'x'.repeat(60)}`;
const PENDING = [
  { name: 'Clerk', pronouns: 'he/him', description: `A customs clerk at the station who reads the salvage flag aloud and warns Mira Kestrel${LONG}`, where: 'last with the characters at Bleakhold Station' },
  { name: 'Unknown Suited Figure', pronouns: '', description: `A figure behind the hauler's viewport who raises a hand palm-flat and warns over comm${LONG}`, where: 'came into the story at Source of the Clipped Hauler\'s Distress Call' },
  { name: 'Dock Watcher', pronouns: '', description: `A man hovering at Tamsin's counter, reading the ledger's edge; he delivers a warning${LONG}`, where: 'last with the characters at Hollow Spire' },
  { name: 'Ilse', pronouns: '', description: 'Mira Kestrel\'s sister, whose brass star-compass Mira still carries', where: 'came into the story at Hollow Spire' },
];

let saved;
beforeAll(() => {
  saved = globalThis.game.actors.get;
  const settlement = { getFlag: (_m, key) => (key === 'settlement' ? { name: 'Bleakhold Station' } : null) };
  const ship = { name: 'Kobayashi IV', type: 'starship', system: { debility: {} }, getFlag: () => null,
    flags: { [MODULE_ID]: { ship: { isCommandVehicle: true, integrity: 4, integrityMax: 5, position: { freeText: 'docked at Bleakhold Station (Cinder Expanse)' } } } } };
  globalThis.game.actors.get = (id) => (id === 'loc-bleakhold' ? settlement : id === 'ship-k4' ? ship : saved.call(globalThis.game.actors, id));
});
afterAll(() => { globalThis.game.actors.get = saved; });

/** The scene's ledger after a58, a59 and a60, from their recorded fact blocks. */
function sceneAfterA60() {
  const cs = {
    currentSessionId: 's-rec', currentSceneId: 'sc-morning', sceneTruths: [], sceneState: { bySubject: {}, sceneId: 'sc-morning' }, sceneFrame: null,
    sceneBegan: { sceneId: 'sc-morning', cause: 'time', what: 'time has passed: "I rest aboard until the next morning."' },
    currentLocationId: 'loc-bleakhold', shipIds: ['ship-k4'], nameChanges: [],
  };
  for (const [step, kind] of BEATS) {
    const x = narration(step, kind);
    const { sidecar } = extractSidecar(textOf(x));
    const ground = groundOf({ line: lineOf(x) });
    applySidecar({ ...sidecar }, { campaignState: cs, asserter: 'narrator', narrationId: `nar-${step}`,
      basisOf: ({ from, text, subject }) => factBasis(from, text, ground, { about: [subject, 'Mira Kestrel', 'Kobayashi IV'] }) });
    applySceneFrame(sidecar.sceneFrame, cs, { narrationId: `nar-${step}` });
  }
  return cs;
}
const options = (window) => ({
  matchedEntityIds: [], currentLocationId: 'loc-bleakhold', maxTokens: 400, colourWindow: new Set(window), sceneBeats: 3,
  playerLine: lineOf(A61), pendingPeople: PENDING, nameChanges: [], cardPronouns: [],
  askSceneQuestion: 'none stands — if the player\'s latest line sets out to settle something, set that, in a few words that use the line\'s own; if it does not, set none.',
});

describe('NARRATOR-FACTS-NOT-SHOWN-BACK — round 11\'s a61, rebuilt from a58–a60 (issue #404)', () => {
  it('reads the kept run (setup): a59 told the clerk\'s words, and a61\'s recorded block showed none of them', () => {
    expect(textOf(narration('a59', 'callNarratorAPI>narratePacedInput'))).toContain('paid in water chits in odd amounts across a broker\'s counter');
    expect(blockOf(A61)).not.toContain('WHAT THE NARRATION HAS DESCRIBED');
    expect(blockOf(A61)).not.toContain('water chits');
    expect(blockOf(A61)).toContain('Not yet on record');
  });

  it('at the default cap, the block now shows what the scene\'s last narrations described', () => {
    const block = buildLedgerBlock(sceneAfterA60(), options(['nar-a58', 'nar-a59', 'nar-a60']));
    expect(block.described).toContain('Clerk — told the PC that the person asking after the lane timings paid in water chits in odd amounts across a broker\'s counter');
    expect(block.described).toContain('Clerk — location: at the outer hatch of the Kobayashi IV, watching the dock');
    expect(block.tokenEstimates.described + block.tokenEstimates.standing).toBeLessThanOrEqual(400);
    // The tiers that never shed are whole: THE SCENE still names the four people not yet on record.
    expect(block.scene).toContain('Ilse');
  });

  it('colour still fades: six later narrations on, the clerk\'s described truths are gone', () => {
    const later = ['nar-b1', 'nar-b2', 'nar-b3', 'nar-b4', 'nar-b5', 'nar-b6'];
    const block = buildLedgerBlock(sceneAfterA60(), options(later));
    expect(block.described).not.toContain('water chits');
  });
});
