/* global structuredClone */
/**
 * STARFORGED COMPANION
 * tests/unit/thresholdVowLinkById.test.js
 *
 * Known-issues SCENE-VOW-THRESHOLD-LINK-BY-NAME (issue #407). A fight linked
 * to a vow at its threshold card ("⚔ A fight looms" → This fight serves →
 * ⚔ Begin the fight) carried the vow's name only (`linkedVowName`), where an
 * expedition's or a scene challenge's link carries its id (`linkedVowId`).
 * The vow this scene serves ([2.6], openThreads.selectSceneVow) resolved a
 * name-only link by an exact, unique name: two open vows of that name gave no
 * line — and so did a vow renamed after the link, whose old name no open vow
 * had any more.
 *
 * The card offers each of the roller's open vows by its id across copies (its
 * name on the option), the press sends the id, and the canonical GM links the
 * fight by it, checked as the vows stand now (openThreads.resolveVowChoice, as
 * the Progress Tracks panel's link is). Played on a simulated table: the card
 * posted, the player's choice made in the card's own picker, the button
 * pressed on the player's client and relayed to the GM.
 */
import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { simulateTable, USERS, MODULE_ID } from '../helpers/multiClient.js';
import { CampaignStateSchema } from '../../src/schemas.js';
import { buildCombatThresholdHtml } from '../../src/moves/combatThreshold.js';
import { applyCombatThresholdChoice } from '../../src/moves/cardActions.js';
import { selectSceneVow, tableVows, trackVowName } from '../../src/session/openThreads.js';
import { listOpenProgressTracks } from '../../src/ui/progressTracks.js';

function makeTracksJournal(tracks = []) {
  const store = { [`${MODULE_ID}.tracks`]: structuredClone(tracks) };
  return {
    id: 'tracks-journal', name: 'Starforged Progress Tracks',
    getFlag: (mod, key) => store[`${mod}.${key}`],
    setFlag: async (mod, key, value) => { store[`${mod}.${key}`] = structuredClone(value); },
  };
}

const vow = (id, vowId, name, extra = {}) => ({
  id, type: 'progress', name, flags: { [MODULE_ID]: { vowId } },
  system: { subtype: 'vow', rank: 2, progress: 0, completed: false, ...extra },
});

let table;
const journal = () => table.journal.find(j => j.name === 'Starforged Progress Tracks');
const fights  = () => (journal().getFlag(MODULE_ID, 'tracks') ?? []).filter(t => t.type === 'combat');
const kira    = () => table.actors.get('pc-kira');
/** The vow this scene serves, as buildNarratorExtras reads it ([2.6]). */
const sceneVow = () => table.client('gm-1').run(() => selectSceneVow({ vows: tableVows(), tracks: listOpenProgressTracks() }));

/** Kira's threshold card, its picker offering her open vows as her Enter the Fray posts it. */
async function postThreshold(content = null) {
  const vows = (kira().items.contents ?? []).filter(i => !i.system.completed).map(i => ({ id: i.flags[MODULE_ID].vowId, name: i.name }));
  const card = await table.client('gm-1').run(() => globalThis.ChatMessage.create({
    content: content ?? buildCombatThresholdHtml({ label: 'Raiders', suggestedRank: 'dangerous', vows }),
    flags: { [MODULE_ID]: { combatThresholdCard: true, label: 'Raiders', position: null, actorId: 'pc-kira', resolutionId: 'res-1' } },
  }));
  await table.settle();
  return card.id;
}

/** Pat picks `value` in the card's "This fight serves" picker and presses ⚔ Begin the fight. */
async function beginTheFight(id, value) {
  const root = table.client('pl-1').render(id);
  root.querySelector('.sf-threshold-vow').value = value;
  table.client('pl-1').click(id, '[data-action="sf-enter-fray"]');
  await table.settle(); await table.drain();
}

beforeAll(async () => { table = await simulateTable({ users: [USERS.GM, USERS.P1] }); }, 30_000);
afterAll(() => table?.teardown());

beforeEach(async () => {
  await table.reset({ world: { settings: {
    campaignState: { ...CampaignStateSchema, sessionActive: true, currentSessionId: 'sess-1', sessionNumber: 1 },
  } } });
  table.addActor({ id: 'pc-kira', name: 'Kira', ownership: { 'pl-1': 3 }, items: { contents: [
    vow('item-raids', 'v-raids', 'Find who is raiding the Cinder Expanse lanes'),
    vow('item-ilse', 'v-ilse', 'Avenge my sister Ilse'),
  ] } });
  table.journal._set(makeTracksJournal([]));
});

describe('SCENE-VOW-THRESHOLD-LINK-BY-NAME — a fight begun at its threshold card serves its vow by the vow\'s id', () => {
  it('the card offers each vow by its id; the press links the fight by it, with the vow\'s name', async () => {
    const id = await postThreshold();
    expect(table.world.message(id).content).toContain('<option value="v-raids" data-vow-name="Find who is raiding the Cinder Expanse lanes">');
    await beginTheFight(id, 'v-raids');
    expect(fights()).toHaveLength(1);
    expect(fights()[0]).toMatchObject({ label: 'Raiders', linkedVowId: 'v-raids', linkedVowName: 'Find who is raiding the Cinder Expanse lanes' });
    expect(sceneVow()).toMatchObject({ source: 'track', vow: { key: 'v-raids' } });
  }, 30_000);

  it('a vow renamed after the link keeps its line — the vow this scene serves, under its name now', async () => {
    const id = await postThreshold();
    await beginTheFight(id, 'v-raids');
    // Kira renames the vow on her sheet.
    kira().items.contents.find(i => i.id === 'item-raids').name = 'Find who sold the Cinder Expanse lanes';
    expect(sceneVow()).toMatchObject({ source: 'track', vow: { key: 'v-raids', name: 'Find who sold the Cinder Expanse lanes' } });
    expect(table.client('gm-1').run(() => trackVowName(fights()[0], tableVows()))).toBe('Find who sold the Cinder Expanse lanes');
  }, 30_000);

  it('two open vows of one name: the fight serves the one chosen', async () => {
    kira().items.contents.push(vow('item-raids-2', 'v-raids-2', 'Find who is raiding the Cinder Expanse lanes'));
    const id = await postThreshold();
    await beginTheFight(id, 'v-raids-2');
    expect(fights()[0]).toMatchObject({ linkedVowId: 'v-raids-2' });
    expect(sceneVow()).toMatchObject({ source: 'track', vow: { key: 'v-raids-2' } });
  }, 30_000);

  it('a vow fulfilled since the card was posted is not linked, as a panel\'s link of one is not', async () => {
    const id = await postThreshold();
    kira().items.contents.find(i => i.id === 'item-raids').system.completed = true;
    await beginTheFight(id, 'v-raids');
    expect(fights()[0]).toMatchObject({ linkedVowId: null, linkedVowName: null });
  }, 30_000);

  it('a card posted before it offered ids links by the name it offers, as it did', async () => {
    const legacy = buildCombatThresholdHtml({ label: 'Raiders', suggestedRank: 'dangerous' })
      .replace('<option value="">(not tied to a vow)</option>', '<option value="">(not tied to a vow)</option><option value="Avenge my sister Ilse">Avenge my sister Ilse</option>');
    const id = await postThreshold(legacy);
    await beginTheFight(id, 'Avenge my sister Ilse');
    expect(fights()[0]).toMatchObject({ linkedVowId: null, linkedVowName: 'Avenge my sister Ilse' });
  }, 30_000);

  it('a vow the card does not offer is not linked, whatever id the press sends', async () => {
    const id = await postThreshold();
    const res = await table.client('gm-1').run(() => applyCombatThresholdChoice(
      { messageId: id, choice: 'fray', rank: 'dangerous', vowId: 'v-elsewhere', vowName: 'Find who is raiding the Cinder Expanse lanes x' },
      { requesterId: 'pl-1', requesterIsGM: false, requester: { id: 'pl-1', isGM: false } }));
    expect(res).toEqual({ applied: true });
    expect(fights()[0]).toMatchObject({ linkedVowId: null, linkedVowName: null });
  }, 30_000);
});
