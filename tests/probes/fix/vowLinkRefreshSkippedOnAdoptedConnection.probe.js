/**
 * FIX11.1 · VOW-LINK-REFRESH-SKIPPED-ON-ADOPTED-CONNECTION — fifteenth bug audit probe
 * (INCOMPLETE-FIX of known-issues VOW-CARD-LINK-ONLY-AT-POSTING)
 *
 * Scenario: Begin a Session records a vow, so its "New vow recorded" card has no
 *   Link row (no connection yet). An earlier createConnection('Tamsin Vey') made
 *   the NPC card but the world refused the connectionIds registration, leaving an
 *   unlisted connection card. The retry, createConnection({name:'Tamsin Vey'}),
 *   adopts that card (adoptUnlistedEntityActor) and lists it.
 *
 * Correct: the connection now exists in connectionIds, so the open vow card gains
 *   its Link row, exactly as when a connection is newly created.
 * Today:   createConnection returns at `if (adopted) return adopted;` before
 *   `void refreshVowCardLinks(campaignState)`, so the card stays without a Link
 *   and the vow cannot be linked to (or deepen the bond of) that connection.
 *
 * Real path: createConnection (entity extractor / sector generator / Entities
 *   panel) -> adoptUnlistedEntityActor -> early return; refreshVowCardLinkRows.
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { simulateTable, USERS } from '../../helpers/multiClient.js';
import { CampaignStateSchema } from '../../../src/schemas.js';
import { buildPlayerVowSetupHtml } from '../../../src/session/swearVow.js';
import { createConnection } from '../../../src/entities/connection.js';

const MODULE_ID = 'starforged-companion';
let table;
const cardOf = (id) => table.world.message(id);
const gm = (fn) => table.client('gm-1').run(fn);

async function postVowCard() {
  const msg = await gm(() => globalThis.ChatMessage.create({
    content: buildPlayerVowSetupHtml({ name: 'Find the raiders', rank: 'dangerous', connections: [] }),
    flags: { [MODULE_ID]: { playerVowCard: true, vowName: 'Find the raiders', vowId: 'vow-1', actorId: 'pc-kira' } },
  }));
  await table.settle();
  return msg.id;
}

const make = (name) => gm(() => createConnection({ name, role: 'salvage broker' },
  structuredClone(globalThis.game.settings.get(MODULE_ID, 'campaignState'))));

beforeAll(async () => { table = await simulateTable({ users: [USERS.GM, USERS.P1] }); }, 30_000);
afterAll(() => table?.teardown());
beforeEach(async () => {
  await table.reset({ world: { settings: { campaignState: { ...CampaignStateSchema, sessionActive: true, currentSessionId: 'sess-1', connectionIds: [] } } } });
});

describe('VOW-LINK-REFRESH-SKIPPED-ON-ADOPTED-CONNECTION', () => {
  it('control: a connection newly created gives the open vow card its Link row', async () => {
    const id = await postVowCard();
    expect(cardOf(id).content).not.toContain('sf-vow-link');
    await make('Vance Oduya');
    await table.settle(); await table.drain();
    expect(cardOf(id).content).toContain('<option value="Vance Oduya">');
  }, 60_000);

  it('an adopted (previously unlisted) connection card also gives the open vow card its Link row', async () => {
    const id = await postVowCard();
    table.addActor({ id: 'conn-orphan', name: 'Tamsin Vey', type: 'character', flags: { [MODULE_ID]: { entityType: 'connection', connection: { _id: 'r1', name: 'Tamsin Vey', rank: 'dangerous', active: true } } } });
    const record = await make('Tamsin Vey');
    await table.settle(); await table.drain();
    expect(record?.name, 'adopted the card (setup)').toBe('Tamsin Vey');
    expect(table.world.campaignState().connectionIds, 'now listed (setup)').toContain('conn-orphan');
    expect(cardOf(id).content).toContain('<option value="Tamsin Vey">');
  }, 60_000);
});
