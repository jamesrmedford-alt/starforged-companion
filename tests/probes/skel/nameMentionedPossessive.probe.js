/**
 * SKEL02.1 · NAMEMENTIONED-POSSESSIVE-NAME-NEVER-MATCHES — fifteenth bug audit probe
 *
 * Scenario: a plan is filed with subject.name "Archer's Rest" (a place whose own
 * name carries a possessive). The player says "We dock at Archer's Rest".
 *
 * Correct: the name is found in its own exact words, so the plan is selected
 *   by name and shown to the narrator.
 * Today:   nameMentioned strips "'s" from the passage words only, so the name's
 *   word "archer's" never equals the passage's "archer": false, and the plan
 *   (no id route) is dropped.
 *
 * Real path: selectRelevantSkeletons (skeletons.js, names.some(nameMentioned))
 *   from the narrator context builder; also metPeopleIn, secrets.js, oracleConsult.js.
 */
import { describe, it, expect } from 'vitest';
import { nameMentioned, selectRelevantSkeletons, normaliseSkeleton } from '../../../src/world/skeletons.js';

function plan(over = {}) {
  return normaliseSkeleton({
    id: 'sk-1', kind: 'threat', subject: { type: 'name', name: 'the escort' },
    truth: 'A Keeper drone.', wants: 'A name.', escalation: ['It asks again'],
    clues: ['A pulse'], resolutions: ['A false name'], sceneId: 'sc-0', status: 'active',
    updatedAt: '2026-11-13T10:00:00.000Z', ...over,
  });
}

describe('SKEL02.1 nameMentioned with a possessive in the name', () => {
  it('control: a name without a possessive is found, and a possessive in the passage is stripped', () => {
    expect(nameMentioned('Archer Rest', 'We dock at Archer Rest')).toBe(true);
    expect(nameMentioned('Vuldar Archer', "We hear Vuldar Archer's count")).toBe(true);
  });

  it('control: a plan whose name is plain is selected by its name in the line', () => {
    const ids = selectRelevantSkeletons([plan({ subject: { type: 'name', name: 'the Pale Choir' } })],
      { sceneId: 'sc-1', text: 'We hear the Pale Choir.' }).map(r => r.id);
    expect(ids).toEqual(['sk-1']);
  });

  it('a name with a possessive is found in its own exact words', () => {
    expect(nameMentioned("Archer's Rest", "We dock at Archer's Rest")).toBe(true);
  });

  it('a plan whose subject name has a possessive is selected when the line says it', () => {
    const ids = selectRelevantSkeletons([plan({ subject: { type: 'name', name: "Mira's Debt" } })],
      { sceneId: 'sc-1', text: "What of Mira's Debt?" }).map(r => r.id);
    expect(ids).toEqual(['sk-1']);
  });
});
