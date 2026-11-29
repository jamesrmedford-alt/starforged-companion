/**
 * STARFORGED COMPANION
 * tests/unit/draftNamedByItsNarration.test.js
 *
 * CULPRIT-A-JOB-TITLE, seen again in long haul 12 (2026-11-29;
 * explorations/long-haul-live-20261128-234159): Begin a Session's spotlight
 * cutaway (a2) showed the raiders' quartermaster taking the lane coordinates
 * from "A priest of the Spire's dry cisterns", and the detector drafted
 * "Quartermaster" and "Spire priest". The role test (storyPeople.js
 * namedByRole) keeps the case, so "Spire" never matched "Hollow Spire's": the
 * priest read as a name, the oath offered "Spire Priest" as someone met (a3),
 * its plan named both roles, and at the reveal (a75) R3 found its one culprit
 * met, so no note posted. Now the detection pass reads, from the narration and
 * the player's line that drafted a person, whether that name was given there
 * (nameMatch.js nameGivenIn, kept on the draft row as `named`), and the role
 * test reads only a draft with no reading. The detector is asked nothing new:
 * asked whether each person was named, it drafted people it knew only by a
 * role in 51 of 66 askings, against 1 of 33 (measured live on these requests,
 * 2026-11-29).
 *
 * On the 18 people the detector drafted in rounds 11 and 12 (their kept
 * detection requests and replies): the role test alone reads 15 right — its
 * misses are the roles "Dock Watcher", "Hauler survivor" and "Spire priest";
 * the narration's reading reads 17 — its miss, "Tamsin Okoro", is a name the
 * record holds already, so never a pending person — and with each reading on
 * its card the story reads all of them right.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  buildCombinedDetectionPrompt, runCombinedDetectionPass, routeEntityDrafts, applyEntityRenames, carryNameChangeToPendingDrafts,
  PACED_NARRATIVE_MOVE_ID, PACED_NARRATIVE_OUTCOME,
} from '../../src/entities/entityExtractor.js';
import { nameGivenIn } from '../../src/entities/nameMatch.js';
import { storyPeople, namedByRole } from '../../src/world/storyPeople.js';
import { revealFault } from '../../src/moves/contracts/blockCheck.js';
import { peopleNamedIn } from '../../src/world/skeletons.js';

const MODULE = 'starforged-companion';
const KEY = `${MODULE}.campaignState`;
const runOf = (folder) => JSON.parse(readFileSync(fileURLToPath(new URL(`../../test/ci/playwright/explorations/${folder}/replay.json`, import.meta.url)), 'utf8')).recording;
const textOf = (e) => (typeof e?.response === 'object' ? (e.response?.content ?? []).map(c => c.text ?? '').join('') : String(e?.response ?? ''));
const systemOf = (rec, e) => (e?.system ?? []).map(id => rec.systemSections[id] ?? '').join('\n');
const replyJson = (e) => JSON.parse((/\{[\s\S]*\}/.exec(textOf(e)) ?? ['{}'])[0]);
/** A kept detection request's narration (its prompt ends with it) and its player's line. */
const narrationOf = (e) => { const u = String(e.user ?? ''); return u.slice(u.lastIndexOf('\nNarration:\n') + '\nNarration:\n'.length); };
const playerLineOf = (e) => /PLAYER'S LINE[^\n]*:\n([\s\S]*?)\n\n/.exec(String(e.user ?? ''))?.[1] ?? '';

/** Each person a run's detector drafted, first as it drafted them, with the request that drafted them. */
function draftedPeople(rec) {
  const seen = new Map();
  for (const e of rec.exchanges.filter(x => x.kind === 'callHaiku>defaultCallDetectionAPI')) {
    for (const x of replyJson(e).entities ?? []) {
      if (x?.type === 'connection' && !seen.has(x.name)) seen.set(x.name, { step: e.step, name: x.name, description: x.description, request: e });
    }
  }
  return [...seen.values()];
}

const R11 = runOf('long-haul-live-20261128-052235');
const R12 = runOf('long-haul-live-20261128-234159');
const DRAFTED = [...draftedPeople(R11), ...draftedPeople(R12)];
/** The code's reading of each, from the narration and the player's line that drafted them. */
const readingOf = (d) => nameGivenIn(d.name, `${narrationOf(d.request)}\n${playerLineOf(d.request)}`);

// Whether the narration gave each a proper name — read from each one's narration: a role, a
// job, a title or a description is no name ("the foreman", "a priest of the cisterns").
const NAMED = new Set(['Tamsin Vey', 'Ilse', 'Quint', 'Dessa Halloran', 'Tamsin Okoro']);

const draftCards = () => ChatMessage._created.filter(m => m.flags?.[MODULE]?.draftEntityCard);
const rows = () => draftCards().flatMap(m => m.flags[MODULE].drafts);
const syncChat = () => {
  const contents = ChatMessage._created.slice();
  game.messages = { contents, get: (id) => contents.find(m => m.id === id) ?? null };
};
const CS = (over = {}) => ({
  currentSessionId: 'sess-1', sessionNumber: 1, dismissedEntities: [], sectors: [],
  connectionIds: [], factionIds: [], settlementIds: [], locationIds: [], planetIds: [], shipIds: [], creatureIds: [], ...over,
});
/** One draft card holding one pending person row, `named` as given (omitted when undefined). */
const cardWith = (person, named) => ({ id: 'card-1', timestamp: 1_000, flags: { [MODULE]: { draftEntityCard: true, drafts: [{
  index: 0, type: 'connection', name: person.name, description: person.description ?? '', pronouns: '', status: 'pending',
  ...(named === undefined ? {} : { named }) }] } } });
/** Where the story puts one pending person: 'met' (a draft — someone met), 'role' (no one's name) or 'not pending'. */
function readAs(person, named, state = CS()) {
  game.messages = { contents: [cardWith(person, named)], get: () => null };
  const story = storyPeople(state);
  if (story.drafts.includes(person.name)) return 'met';
  if (story.notNames.includes(person.name)) return 'role';
  return 'not pending';
}
/** A recorded connection, as Confirm or Make a Connection leaves one. */
const recordPerson = (id, name) => game.actors._set(id, makeTestActor({ id, name, type: 'character',
  flags: { [MODULE]: { entityType: 'connection', connection: { _id: `rec-${id}`, name, active: true } } } }));

beforeEach(() => {
  game.actors._reset();
  game.user = { isGM: true, id: 'test-user-gm' };
  ChatMessage._reset();
  game.messages = { contents: [], get: () => null };
  game.settings._store.set(KEY, CS());
});

describe('CULPRIT-A-JOB-TITLE, seen again: whether a draft was named is read from its narration', () => {
  it('reads the kept runs (setup): rounds 11 and 12 drafted 18 people; round 12\'s oath offered the cutaway\'s priest as someone met', () => {
    expect(DRAFTED.map(d => d.name)).toEqual([
      'Foreman', 'Tamsin Vey', 'Ilse', 'Unnamed Man at the Stall', 'Dock Watcher', 'Hauler survivor', 'Unknown Suited Figure', 'Clerk', 'Unknown Survivor', 'Quint',
      'Quartermaster', 'Spire priest', 'Tamsin Vey', 'Dockhand', 'Man in rust-colored coat', 'Ilse', 'Dessa Halloran', 'Tamsin Okoro',
    ]);
    const priest = DRAFTED.find(d => d.name === 'Spire priest');
    expect(priest.step).toBe('a2');
    expect(narrationOf(priest.request)).toContain('A priest of the Spire\'s dry cisterns kneels on the wet moss');
    const oath = R12.exchanges.find(e => e.step === 'a3' && /(^|>)call$/.test(e.kind ?? ''));
    expect(systemOf(R12, oath)).toContain('one of the people the story has met if one fits (Spire Priest), else a new name');
    expect(JSON.parse(/```json\s*([\s\S]*?)```/.exec(textOf(oath))[1]).plans[0].truth)
      .toMatch(/^The raiding is directed by the raiders' quartermaster, who is stripping the lanes on coordinates sold by the Spire Priest\./);
  });

  it('the role test alone reads 15 of the 18 right: its misses are three roles whose words a place\'s capital or the description keeps from it', () => {
    const wrong = DRAFTED.filter(d => namedByRole(d.name, d.description) === NAMED.has(d.name)).map(d => d.name);
    expect(wrong).toEqual(['Dock Watcher', 'Hauler survivor', 'Spire priest']);
  });

  it('the narration\'s reading reads 17 of the 18 right; its miss is the renamed Tamsin, whose name the record holds', () => {
    expect(DRAFTED.map(readingOf).every(r => typeof r === 'boolean')).toBe(true);
    const wrong = DRAFTED.filter(d => readingOf(d) !== NAMED.has(d.name)).map(d => `${d.step} ${d.name}`);
    expect(wrong).toEqual(['a76 Tamsin Okoro']);
    // a76's narration calls her "Tamsin" alone; the table had renamed Tamsin Vey to Tamsin Okoro
    // (x19), so the draft is a name the record holds, and is no pending person at all.
    const okoro = DRAFTED.find(d => d.name === 'Tamsin Okoro');
    expect(narrationOf(okoro.request)).toMatch(/Tamsin says/);
    recordPerson('npc-tamsin', 'Tamsin Okoro');
    const state = CS({ connectionIds: ['npc-tamsin'] });
    expect(readAs(okoro, readingOf(okoro), state)).toBe('not pending');
    expect(storyPeople(state).people).toEqual(['Tamsin Okoro']);
  });

  it('with the reading on each draft card, the story reads every pending one of the 18 right', () => {
    for (const person of DRAFTED.filter(d => d.name !== 'Tamsin Okoro')) {
      expect(readAs(person, readingOf(person)), person.name).toBe(NAMED.has(person.name) ? 'met' : 'role');
    }
  });

  it('the reading wins over the role test both ways; a draft with no reading is read by its words', () => {
    const mason = { name: 'Mason', description: 'A mason on the Hollow Spire docks, who rebuilt the cistern gate.' };
    const priest = DRAFTED.find(d => d.name === 'Spire priest');
    expect(namedByRole(mason.name, mason.description)).toBe(true);
    expect(readAs(mason, true)).toBe('met');
    expect(readAs(mason, undefined)).toBe('role');
    expect(readAs(priest, false)).toBe('role');
    expect(readAs(priest, undefined)).toBe('met');
    expect(readAs(priest, null)).toBe('met');
  });

  it('a name is given when written whole and as is, not after an article; met only at a sentence\'s start, it is not decided', () => {
    const told = 'The broker\'s runner, Quint, waits by the gate. Ask the Warden. A priest of the Spire\'s dry cisterns kneels. '
      + 'Foreman, she calls him. <npc>"Dessa sent me,"</npc> he says. Tamsin Vey\'s stall is shut.';
    expect(nameGivenIn('Quint', told)).toBe(true);
    expect(nameGivenIn('Spire priest', told)).toBe(false);
    expect(nameGivenIn('Warden', told)).toBe(false);
    expect(nameGivenIn('The Warden', told)).toBe(false);
    expect(nameGivenIn('Unknown Survivor', told)).toBe(false);
    expect(nameGivenIn('Foreman', told)).toBeNull();
    expect(nameGivenIn('Dessa', told)).toBeNull();
    expect(nameGivenIn('Tamsin Vey', told)).toBeNull();
    expect(nameGivenIn('Tamsin Vey', `${told} You find Tamsin Vey's ledger.`)).toBe(true);
    expect(nameGivenIn('quint', told)).toBe(false);
    expect(nameGivenIn('', told)).toBe(false);
  });

  it('the detection pass reads it from the narration and the player\'s line; the detector is asked nothing new, and its word is not taken', async () => {
    const narration = 'At the counter a customs clerk reads the salvage flag aloud. Behind her, Dessa Halloran signs the filing, '
      + 'and the watcher, Corin Hale, lifts his hand.';
    expect(buildCombinedDetectionPrompt(narration, PACED_NARRATIVE_MOVE_ID, PACED_NARRATIVE_OUTCOME, CS())).not.toContain('"named"');
    const reply = JSON.stringify({ worldJournal: { lore: [], threats: [], factionUpdates: [], locationUpdates: [], stateTransitions: [] },
      renames: [{ from: 'Dock Watcher', to: 'Corin Hale' }],
      entities: [
        { type: 'connection', name: 'Customs clerk', description: 'A customs clerk at the station.', named: true, confidence: 'high' },
        { type: 'connection', name: 'Dessa Halloran', description: 'The harbor clerk named on the filing.', confidence: 'high' },
        { type: 'connection', name: 'Pell Varra', description: 'The dock runner the player asked after.', confidence: 'high' },
        { type: 'ship', name: 'Cinder Wren', description: 'A raider cutter.', named: true, confidence: 'high' },
      ] });
    const detection = await runCombinedDetectionPass(narration, PACED_NARRATIVE_MOVE_ID, PACED_NARRATIVE_OUTCOME, CS(), {
      callDetectionAPI: async () => reply, playerLines: 'I ask the clerk where Pell Varra went.' });
    expect(Object.fromEntries(detection.entities.map(e => [e.name, e.named])))
      .toEqual({ 'Customs clerk': false, 'Dessa Halloran': true, 'Pell Varra': true, 'Cinder Wren': undefined });
    expect(detection.renames).toEqual([{ from: 'Dock Watcher', to: 'Corin Hale', named: true }]);
  });

  it('round 12\'s a2, through the detection pass: the card carries the reading, the story has met no one, and the reveal\'s R3 sees a plan that names no one', async () => {
    const a2 = R12.exchanges.find(e => e.step === 'a2' && e.kind === 'callHaiku>defaultCallDetectionAPI');
    const detection = await runCombinedDetectionPass(narrationOf(a2), PACED_NARRATIVE_MOVE_ID, PACED_NARRATIVE_OUTCOME, CS(), {
      callDetectionAPI: async () => textOf(a2) });
    await routeEntityDrafts(detection.entities, CS(), { autoCreateConnection: false });
    syncChat();
    // The card writes a person's name title-cased, as the oath showed it ("Spire Priest").
    expect(rows().filter(d => d.type === 'connection').map(d => [d.name, d.named])).toEqual([['Quartermaster', false], ['Spire Priest', false]]);

    const story = storyPeople(CS());
    expect(story.drafts).toEqual([]);
    expect(story.notNames).toEqual(expect.arrayContaining(['Quartermaster', 'Spire Priest']));
    // The reveal's check (narrator.js noteRevealFaults), on the plan a3 decided.
    const truth = 'The raiding is directed by the raiders\' quartermaster, who is stripping the lanes on coordinates sold by the Spire Priest.';
    const read = (s) => revealFault(peopleNamedIn(truth, { people: s.people, exact: s.drafts, notNames: s.notNames }));
    expect(read(story)).toMatchObject({ rule: 'R3', why: 'it names no one' });
    // As round 12 ran — no reading, so the priest read as met by its words and R3 had nothing to say.
    expect(read({ people: [], drafts: ['Spire Priest'], notNames: ['Quartermaster'] })).toBeNull();
  });

  it('a rename the narration gives carries its reading to the row; a table\'s rename leaves it to the role test', async () => {
    const watcher = DRAFTED.find(d => d.name === 'Dock Watcher');
    await routeEntityDrafts([{ type: 'connection', name: watcher.name, description: watcher.description, named: false, confidence: 'medium' }], CS(), { autoCreateConnection: false });
    syncChat();
    expect(rows().map(d => [d.name, d.named])).toEqual([['Dock Watcher', false]]);

    // The detector's renames, as the detection pass read them: the narration wrote the new name.
    expect(await applyEntityRenames([{ from: 'Dock Watcher', to: 'Corin Hale', named: true }], CS())).toEqual([{ from: 'Dock Watcher', to: 'Corin Hale', id: null }]);
    expect(rows().map(d => [d.name, d.named])).toEqual([['Corin Hale', true]]);
    expect(storyPeople(CS()).drafts).toEqual(['Corin Hale']);

    // A rename the table makes says nothing of what the narration wrote: the reading is dropped.
    expect(await carryNameChangeToPendingDrafts({ from: 'Corin Hale', to: 'The Watcher' })).toBe(1);
    expect(rows().map(d => [d.name, 'named' in d])).toEqual([['The Watcher', false]]);
    expect(storyPeople(CS()).notNames).toContain('The Watcher');
  });
});
