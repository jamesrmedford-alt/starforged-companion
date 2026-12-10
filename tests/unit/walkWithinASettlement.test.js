/**
 * STARFORGED COMPANION
 * tests/unit/walkWithinASettlement.test.js
 *
 * Issue #393 D3 — a walk stays within a settlement. Overhaul 8 built D3 as
 * "no line moves the characters' place", because a location's `settlementId`
 * had no writer and "within the settlement" could not be read. It has two
 * now, and the walk reads it:
 *
 *   - the writers: a narration's draft of a place, confirmed, is recorded
 *     within the settlement of the scene that introduced it — never a
 *     derelict or a vault (entityExtractor.js confirmDraft); and the GM's
 *     `!within` sets or clears it (entities/withinCommand.js);
 *   - the one read: entities/location.js settlementOfPlace;
 *   - the walk: a line that goes to a place sharing the characters'
 *     settlement, narrated there, makes it the current location and records
 *     the arrival, `how: "line"` (whereabouts.js placeWalkedTo; narrator.js);
 *     another settlement is still a journey — "I take the lift down to
 *     Hollow Spire" moves nothing (onePlace.test.js);
 *   - what shares the settlement is never "elsewhere": not the place, not
 *     the people at it, not the settlement that holds the characters' place
 *     (elsewhereOf, hereOf, framedAtThePlace); the narrator and the reader
 *     are told what is in reach (withinReachOf).
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';
import { simulateTable, USERS } from '../helpers/multiClient.js';
import { MODULE_ID, resetSkeletonTable, gmOf, onGm, narrationCallsOf } from '../helpers/skeletonTable.js';

const BLEAKHOLD = 'set-bleak';
const HOLLOW = 'set-hollow';
const STALL = 'loc-stall';
const ANCHOR = 'loc-anchor';
const SPIRE_DOCKS = 'loc-spire-docks';
const WRECK = 'loc-wreck';
const SHIP = 'ship-kob';
const DOCKED = { nearestSettlementId: BLEAKHOLD, sectorId: 'sec-1', updatedBy: 'at_command', freeText: '' };

describe('issue #393 D3 — a walk within a settlement, on the table', () => {
  let table;
  let restore;
  let ship;
  beforeAll(async () => { table = await simulateTable({ users: [USERS.GM, USERS.P1] }); }, 30_000);
  afterAll(() => table?.teardown());

  const addLocation = (id, name, extra = {}) => table.addActor({ id, type: 'location', name,
    flags: { [MODULE_ID]: { entityType: 'location', location: { _id: `rec-${id}`, name, sectorId: 'sec-1', settlementId: null, ...extra } } } });

  beforeEach(async () => {
    restore = await resetSkeletonTable(table, {}, {
      currentSceneId: null, sceneFrame: null, sceneState: { bySubject: {}, sceneId: null },
      currentLocationId: BLEAKHOLD, currentLocationType: 'settlement', activeSectorId: 'sec-1',
      settlementIds: [BLEAKHOLD, HOLLOW], locationIds: [STALL, ANCHOR, SPIRE_DOCKS, WRECK], shipIds: [SHIP],
    });
    for (const [id, name] of [[BLEAKHOLD, 'Bleakhold Station'], [HOLLOW, 'Hollow Spire']]) {
      table.addActor({ id, type: 'location', name,
        flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: `rec-${id}`, name, sectorId: 'sec-1' } } } });
    }
    addLocation(STALL, 'Tamsin\'s Ledger Stall', { settlementId: BLEAKHOLD });
    addLocation(ANCHOR, 'The Rusted Anchor', { settlementId: BLEAKHOLD });
    addLocation(SPIRE_DOCKS, 'Hollow Spire Docks', { settlementId: HOLLOW });
    addLocation(WRECK, 'The Cinder Wren', { type: 'derelict' });
    ship = table.addActor({ id: SHIP, type: 'starship', name: 'Kobayashi IV',
      flags: { [MODULE_ID]: { entityType: 'ship', ship: { _id: 'rec-kob', name: 'Kobayashi IV', isCommandVehicle: true, position: { ...DOCKED } } } } });
  });
  afterEach(() => restore?.());

  const gm = () => gmOf(table);
  const stored = () => gm().run(() => game.settings.get(MODULE_ID, 'campaignState'));
  const lastSystem = () => narrationCallsOf(table).at(-1).system;
  const reply = (frame = {}) => () => ({ prose: 'The ring lamps hum.', sidecar: { newTruths: [], stateChanges: [],
    sceneFrame: { location: 'Bleakhold Station docking ring', present: ['Kira'], situation: 'Kira waits at the lock', ...frame } } });
  async function narrateLine(line) {
    const { narratePacedInput } = await gm().import('../../src/narration/narrator.js');
    return onGm(table, () => narratePacedInput(line,
      foundry.utils.deepClone(game.settings.get(MODULE_ID, 'campaignState')), { speakerActorId: 'pc-kira' }));
  }
  async function recorded(work) {
    const { onRecordWritten } = await gm().import('../../src/record/store.js');
    const events = [];
    const stop = onRecordWritten((_sessions, written) => events.push(...written));
    try { await work(); await table.drain(); } finally { stop(); }
    return events;
  }
  async function at(id, type) {
    await gm().run(() => game.settings.set(MODULE_ID, 'campaignState',
      { ...game.settings.get(MODULE_ID, 'campaignState'), currentLocationId: id, currentLocationType: type }));
    await table.settle();
  }
  const whereabouts = () => gm().import('../../src/factContinuity/whereabouts.js');
  const flagOf = (id) => table.actors.find(a => a.id === id)?.flags?.[MODULE_ID]?.location;

  // ── The one read ──────────────────────────────────────────────────────────

  it('settlementOfPlace: a settlement is its own; a location\'s is its record\'s, while that settlement is on record', async () => {
    const { settlementOfPlace, locationsWithin } = await gm().import('../../src/entities/location.js');
    const of = (id, state) => gm().run(() => settlementOfPlace(id, state ?? game.settings.get(MODULE_ID, 'campaignState')));
    expect(of(BLEAKHOLD)).toBe(BLEAKHOLD);
    expect(of(STALL)).toBe(BLEAKHOLD);
    expect(of(SPIRE_DOCKS)).toBe(HOLLOW);
    expect(of(WRECK)).toBeNull();
    expect(of('no-such-place')).toBeNull();
    expect(of(null)).toBeNull();
    // A settlement no longer on record holds nothing.
    expect(of(STALL, { ...stored(), settlementIds: [HOLLOW] })).toBeNull();
    expect(gm().run(() => locationsWithin(BLEAKHOLD, game.settings.get(MODULE_ID, 'campaignState'))))
      .toEqual([{ id: STALL, name: 'Tamsin\'s Ledger Stall' }, { id: ANCHOR, name: 'The Rusted Anchor' }]);
  });

  it('withinReachOf: at the settlement, its places; at one of them, the settlement and the others; at a place of its own, nothing', async () => {
    const { withinReachOf } = await whereabouts();
    const reach = () => gm().run(() => withinReachOf(game.settings.get(MODULE_ID, 'campaignState')));
    expect(reach()).toEqual({ settlement: { id: BLEAKHOLD, name: 'Bleakhold Station' }, held: false, places: [
      { id: STALL, type: 'location', name: 'Tamsin\'s Ledger Stall' }, { id: ANCHOR, type: 'location', name: 'The Rusted Anchor' }] });
    await at(STALL, 'location');
    expect(reach()).toEqual({ settlement: { id: BLEAKHOLD, name: 'Bleakhold Station' }, held: true, places: [
      { id: BLEAKHOLD, type: 'settlement', name: 'Bleakhold Station' }, { id: ANCHOR, type: 'location', name: 'The Rusted Anchor' }] });
    await at(WRECK, 'location');
    expect(reach()).toBeNull();
    await at(null, null);
    expect(reach()).toBeNull();
  });

  // ── The walk ──────────────────────────────────────────────────────────────

  it('placeWalkedTo: the line goes there and the frame names it — a place sharing the settlement, never another', async () => {
    const { placeWalkedTo } = await whereabouts();
    const walk = (location, line) => gm().run(() => placeWalkedTo({ location }, line, game.settings.get(MODULE_ID, 'campaignState')))?.id ?? null;
    expect(walk('Tamsin\'s Ledger Stall, lower ring', 'I cross to Tamsin\'s stall and ask about the manifest.')).toBe(STALL);
    expect(walk('The Rusted Anchor', 'I head for the Rusted Anchor.')).toBe(ANCHOR);
    // The line only names it: nobody goes.
    expect(walk('Tamsin\'s Ledger Stall, lower ring', 'I wonder what Tamsin keeps in that ledger at her stall.')).toBeNull();
    // The line goes, and the narration did not take them there.
    expect(walk('Bleakhold Station docking ring', 'I cross to Tamsin\'s stall.')).toBeNull();
    // Going said as what will be.
    expect(walk('Tamsin\'s Ledger Stall', 'I\'ll go to the stall once the lock is sealed.')).toBeNull();
    // Another settlement, a place within another settlement and a place of its own are a journey.
    expect(walk('Hollow Spire concourse', 'I take the lift down to Hollow Spire.')).toBeNull();
    expect(walk('Hollow Spire Docks', 'I walk to the Hollow Spire docks.')).toBeNull();
    expect(walk('The Cinder Wren, her airlock', 'I go aboard the Cinder Wren.')).toBeNull();
    // No line, no frame.
    expect(walk('', 'I cross to Tamsin\'s stall.')).toBeNull();
    expect(walk('Tamsin\'s Ledger Stall', '')).toBeNull();
  });

  it('placeWalkedTo, from a place within the settlement: to a sibling, and back out to the settlement itself', async () => {
    const { placeWalkedTo } = await whereabouts();
    const walk = (location, line) => gm().run(() => placeWalkedTo({ location }, line, game.settings.get(MODULE_ID, 'campaignState')))?.id ?? null;
    await at(STALL, 'location');
    expect(walk('The Rusted Anchor, Bleakhold Station', 'I walk over to the Rusted Anchor for a drink.')).toBe(ANCHOR);
    expect(walk('Bleakhold Station concourse', 'I head back to Bleakhold Station\'s concourse.')).toBeNull();
    expect(walk('Bleakhold Station concourse', 'I step back out into Bleakhold Station.')).toBe(BLEAKHOLD);
    // The frame still at the stall: they have not left it.
    expect(walk('Tamsin\'s Ledger Stall, Bleakhold Station', 'I step back out into Bleakhold Station.')).toBeNull();
  });

  // WALK-BACK-OUT-REFUSED — the first live walk (2026-12-10, walk-within-live-20261210-115315, a4–a10): the
  // lines went back out onto the docks, every frame read "the Hollow Spire docks, outside the Rustwater
  // Cantina", and the characters stayed in the cantina. Its lines and frames, on this table's names.
  it('the walk back out, as a live narrator frames it: the settlement named before the place just left', async () => {
    const { placeWalkedTo } = await whereabouts();
    const walk = (location, line) => gm().run(() => placeWalkedTo({ location }, line, game.settings.get(MODULE_ID, 'campaignState')))?.id ?? null;
    await at(ANCHOR, 'location');
    const FRAME = 'the Bleakhold Station docks, outside the Rusted Anchor';
    expect(walk(FRAME, 'I finish the cup and walk back out onto the Bleakhold Station docks.')).toBe(BLEAKHOLD);
    expect(walk(FRAME, 'I pocket the scrap unread, push out through the cantina door, and step onto the Bleakhold Station docks.')).toBe(BLEAKHOLD);
    // a4's frame: still at the door of the place, the settlement unnamed.
    expect(walk('the doorway of the Rusted Anchor', 'I finish the cup and walk back out onto the Bleakhold Station docks.')).toBeNull();
    // The place first: they have not left it.
    expect(walk('The Rusted Anchor, Bleakhold Station', 'I walk back out onto the Bleakhold Station docks.')).toBeNull();
    // A line that goes nowhere.
    expect(walk(FRAME, 'I wonder who is out on the Bleakhold Station docks.')).toBeNull();
  });

  it('through a paced narration: in to the Rusted Anchor and back out — [here] says the settlement is no other place', async () => {
    table.replies = reply();
    await narrateLine('I wait at the lock.');
    table.replies = reply({ location: 'The Rusted Anchor, at the counter' });
    await narrateLine('I leave the berth and walk to the Rusted Anchor for something hot to drink.');
    expect(stored()).toMatchObject({ currentLocationId: ANCHOR, currentLocationType: 'location' });

    table.replies = reply({ location: 'the Bleakhold Station docks, outside the Rusted Anchor' });
    const events = await recorded(() => narrateLine('I finish the cup and walk back out onto the Bleakhold Station docks.'));
    expect(narrationCallsOf(table).at(-1).userText).toContain('- [here] The characters are at The Rusted Anchor, within Bleakhold Station: '
      + 'they go to another place only by a journey\'s move — never narrate them reaching one — and the fact block\'s "location" is a spot within '
      + 'The Rusted Anchor, or, when the player\'s line walks them out of it, a spot in Bleakhold Station.');
    expect(stored()).toMatchObject({ currentLocationId: BLEAKHOLD, currentLocationType: 'settlement' });
    expect(stored().sceneFrame.location).toBe('the Bleakhold Station docks, outside the Rusted Anchor');
    expect(events.filter(e => e.k === 'place.arrived')).toEqual([
      expect.objectContaining({ ref: expect.objectContaining({ place: BLEAKHOLD }), d: expect.objectContaining({ type: 'settlement', how: 'line' }) }),
    ]);
  }, 90_000);

  it('through a paced narration: "I cross to Tamsin\'s stall" — the place is the stall, the arrival is on the record, the ship stays', async () => {
    table.replies = reply();
    await narrateLine('I wait at the lock.');
    expect(lastSystem()).toContain('  Place:    Bleakhold Station — where the characters are, by the table\'s record');
    expect(lastSystem()).toContain('  In reach: Tamsin\'s Ledger Stall, The Rusted Anchor — within Bleakhold Station, a walk from here and no journey');

    table.replies = reply({ location: 'Tamsin\'s Ledger Stall, lower ring', situation: 'Tamsin looks up from her ledger' });
    const events = await recorded(() => narrateLine('I cross to Tamsin\'s stall and ask about the manifest.'));
    expect(stored()).toMatchObject({ currentLocationId: STALL, currentLocationType: 'location' });
    expect(stored().sceneFrame).toMatchObject({ location: 'Tamsin\'s Ledger Stall, lower ring' });
    expect(events.filter(e => e.k === 'place.arrived')).toEqual([
      expect.objectContaining({ ref: expect.objectContaining({ place: STALL }), d: expect.objectContaining({ type: 'location', name: 'Tamsin\'s Ledger Stall', how: 'line' }) }),
    ]);
    expect(ship.flags[MODULE_ID].ship.position).toMatchObject(DOCKED);

    // The next beat is told the place within its settlement, and what is in reach of it.
    table.replies = reply({ location: 'Tamsin\'s Ledger Stall, lower ring' });
    await narrateLine('I lay the manifest on her counter.');
    expect(lastSystem()).toContain('  Place:    Tamsin\'s Ledger Stall, within Bleakhold Station — where the characters are, by the table\'s record');
    expect(lastSystem()).toContain('  In reach: Bleakhold Station, The Rusted Anchor — within Bleakhold Station');
  }, 90_000);

  it('a line that only names the stall walks nobody: the frame naming it is a spot within the place, and is kept', async () => {
    table.replies = reply();
    await narrateLine('I wait at the lock.');
    table.replies = reply({ location: 'Tamsin\'s Ledger Stall, lower ring' });
    const events = await recorded(() => narrateLine('I wonder what Tamsin keeps in that ledger.'));
    expect(stored()).toMatchObject({ currentLocationId: BLEAKHOLD, currentLocationType: 'settlement' });
    expect(events.filter(e => e.k === 'place.arrived')).toEqual([]);
    expect(stored().sceneFrame.location).toBe('Tamsin\'s Ledger Stall, lower ring');
  }, 60_000);

  it('control: a place within another settlement is still a journey — no walk, and the frame keeps its last where (D4)', async () => {
    table.replies = reply();
    await narrateLine('I wait at the lock.');
    table.replies = reply({ location: 'Hollow Spire Docks' });
    const events = await recorded(() => narrateLine('I walk to the Hollow Spire docks.'));
    expect(stored()).toMatchObject({ currentLocationId: BLEAKHOLD, currentLocationType: 'settlement' });
    expect(events.filter(e => e.k === 'place.arrived')).toEqual([]);
    expect(stored().sceneFrame.location).toBe('Bleakhold Station docking ring');
  }, 60_000);

  // ── Never elsewhere ───────────────────────────────────────────────────────

  it('framedAtThePlace: at a place within the settlement, a where naming the settlement or a sibling is kept; another settlement\'s is not', async () => {
    const { framedAtThePlace } = await gm().import('../../src/factContinuity/sceneLifecycle.js');
    await at(STALL, 'location');
    const kept = (location) => gm().run(() => framedAtThePlace({ location, sceneId: 'sc-1' },
      { location: 'the stall\'s counter', sceneId: 'sc-1' }, { ...game.settings.get(MODULE_ID, 'campaignState'), currentSceneId: 'sc-1' })).location;
    expect(kept('Bleakhold Station')).toBe('Bleakhold Station');
    expect(kept('The Rusted Anchor')).toBe('The Rusted Anchor');
    expect(kept('Hollow Spire')).toBe('the stall\'s counter');
    expect(kept('Hollow Spire Docks')).toBe('the stall\'s counter');
    expect(kept('The Cinder Wren')).toBe('the stall\'s counter');
  });

  it('elsewhereOf: a place sharing the settlement is not another place; one within another settlement is', async () => {
    const { elsewhereOf } = await whereabouts();
    const told = (line) => gm().run(() => elsewhereOf(line, game.settings.get(MODULE_ID, 'campaignState'), { read: null }));
    expect(told('I cross to Tamsin\'s Ledger Stall.')).toBeNull();
    expect(told('I ask after the Hollow Spire Docks.').places).toEqual(expect.arrayContaining([{ id: SPIRE_DOCKS, name: 'Hollow Spire Docks' }]));
    await at(STALL, 'location');
    expect(told('I look back toward Bleakhold Station and The Rusted Anchor.')).toBeNull();
  });

  it('hereOf: the settlement that holds the characters\' place is not another place', async () => {
    const { hereOf } = await whereabouts();
    await at(STALL, 'location');
    const here = gm().run(() => hereOf(game.settings.get(MODULE_ID, 'campaignState'), { read: null }));
    expect(here).toMatchObject({ here: 'Tamsin\'s Ledger Stall', hereId: STALL, within: 'Bleakhold Station' });
    expect(here.places).toEqual([{ id: HOLLOW, name: 'Hollow Spire' }]);
  });

  it('the reader is told what is in reach: a walk, no journey\'s move', async () => {
    const { readLineSituation, buildReaderSituationBlock } = await gm().import('../../src/moves/readerSituation.js');
    const block = () => gm().run(() => buildReaderSituationBlock(readLineSituation(game.actors.get('pc-kira'),
      { campaignState: game.settings.get(MODULE_ID, 'campaignState'), line: 'I cross to Tamsin\'s stall.' })));
    expect(await block()).toContain('- In reach, within Bleakhold Station: Tamsin\'s Ledger Stall, The Rusted Anchor — a walk from here. Going to one is no journey\'s move.');
    await at(WRECK, 'location');
    expect(await block()).not.toContain('In reach');
  });

  // ── The writers ───────────────────────────────────────────────────────────

  /** A narration drafts a place; the GM confirms it from the draft card. Returns its Actor. */
  async function confirmDrafted(draft) {
    const { routeEntityDrafts } = await gm().import('../../src/entities/entityExtractor.js');
    await gm().run(() => routeEntityDrafts([{ type: 'location', confidence: 'high', ...draft }],
      game.settings.get(MODULE_ID, 'campaignState'), { autoCreateConnection: false }));
    await table.settle();
    const card = table.cards(f => f.draftEntityCard).at(-1);
    gm().click(card._id, '[data-action="sf-draft-confirm"]');
    await table.drain();
    return table.actors.find(a => a.name === draft.name && a.flags?.[MODULE_ID]?.entityType === 'location');
  }

  it('a confirmed draft of a place is recorded within the settlement the characters are within', async () => {
    const office = await confirmDrafted({ name: 'The Records Office', description: 'A cramped archive off the lower ring.' });
    expect(office.flags[MODULE_ID].location.settlementId).toBe(BLEAKHOLD);
    // …and is in reach at once.
    const { withinReachOf } = await whereabouts();
    expect(gm().run(() => withinReachOf(game.settings.get(MODULE_ID, 'campaignState'))).places.map(p => p.name)).toContain('The Records Office');
  }, 60_000);

  it('drafted at a place within the settlement, it is within that settlement too', async () => {
    await at(STALL, 'location');
    const office = await confirmDrafted({ name: 'The Records Office', description: 'A cramped archive off the lower ring.' });
    expect(office.flags[MODULE_ID].location.settlementId).toBe(BLEAKHOLD);
  }, 60_000);

  it('never a derelict or a vault, and nothing between places or at a place of its own', async () => {
    const hulk = await confirmDrafted({ name: 'The Ashen Hulk', description: 'A derelict freighter drifting off the ring.' });
    expect(hulk.flags[MODULE_ID].location).toMatchObject({ type: 'derelict', settlementId: null });
    await at(null, null);
    const relay = await confirmDrafted({ name: 'The Ashfall Relay', description: 'A comms relay two jumps out.' });
    expect(relay.flags[MODULE_ID].location.settlementId).toBeNull();
    await at(WRECK, 'location');
    const hold = await confirmDrafted({ name: 'The Flooded Hold', description: 'A cargo space awash with coolant.' });
    expect(hold.flags[MODULE_ID].location.settlementId).toBeNull();
  }, 90_000);

  it('settlementAtTime: the settlement of the scene\'s place when the card was posted, not where the characters are now', async () => {
    const { settlementAtTime } = await whereabouts();
    const read = { sessions: [{ scenes: [
      { sceneId: 'sc-a', startedAt: 100, endedAt: 200, place: { id: HOLLOW, type: 'settlement', name: 'Hollow Spire' } },
      { sceneId: 'sc-b', startedAt: 201, endedAt: 300, place: { id: STALL, type: 'location', name: 'Tamsin\'s Ledger Stall' } },
      { sceneId: 'sc-c', startedAt: 301, endedAt: 400, place: null },
      { sceneId: 'sc-d', startedAt: 401, endedAt: null, cause: 'cutaway', place: { id: HOLLOW, type: 'settlement', name: 'Hollow Spire' } },
    ] }] };
    const then = (t, r = read) => gm().run(() => settlementAtTime(t, game.settings.get(MODULE_ID, 'campaignState'), { read: r }));
    expect(then(150)).toBe(HOLLOW);
    expect(then(250)).toBe(BLEAKHOLD);
    expect(then(350)).toBeNull();
    expect(then(450)).toBeNull();
    // No scene on record for the moment: where they are now.
    expect(then(50)).toBe(BLEAKHOLD);
    expect(then(150, null)).toBe(BLEAKHOLD);
  });

  it('!within: the GM sets a location within the characters\' settlement, within a named one, and within none', async () => {
    const client = table.client('gm-1');
    await client.chat('!within Cinder Wren');
    await table.drain();
    expect(flagOf(WRECK).settlementId).toBe(BLEAKHOLD);
    expect(table.cards(f => f.withinCommandCard).at(-1).content)
      .toContain('<strong>The Cinder Wren</strong> is within <strong>Bleakhold Station</strong>');

    await client.chat('!within The Cinder Wren = Hollow Spire');
    await table.drain();
    expect(flagOf(WRECK).settlementId).toBe(HOLLOW);

    await client.chat('!within The Cinder Wren = none');
    await table.drain();
    expect(flagOf(WRECK).settlementId).toBeNull();
    expect(table.cards(f => f.withinCommandCard).at(-1).content).toContain('is within no settlement');
  }, 60_000);

  it('!within writes nothing for a name that fits no location or several, an unknown settlement, or with the characters within none', async () => {
    const { resolveWithinCommand, parseWithinCommand } = await gm().import('../../src/entities/withinCommand.js');
    const resolve = (text) => gm().run(() => resolveWithinCommand(text, game.settings.get(MODULE_ID, 'campaignState')));
    expect(parseWithinCommand('!within  The Rusted Anchor =  Hollow Spire ')).toEqual({ location: 'The Rusted Anchor', settlement: 'Hollow Spire', clear: false });
    expect(parseWithinCommand('!within The Rusted Anchor = NONE')).toEqual({ location: 'The Rusted Anchor', settlement: null, clear: true });
    expect(resolve('!within')).toMatchObject({ ok: false });
    expect(resolve('!within The Glass Garden')).toMatchObject({ ok: false, reason: expect.stringContaining('no location named') });
    expect(resolve('!within the')).toMatchObject({ ok: false, reason: expect.stringContaining('fits 2 locations') });
    expect(resolve('!within The Rusted Anchor = Port Nowhere')).toMatchObject({ ok: false, reason: expect.stringContaining('no settlement named') });
    expect(resolve('!within The Rusted Anchor = Hollow')).toMatchObject({ ok: true, settlement: { id: HOLLOW } });
    await at(null, null);
    expect(resolve('!within The Rusted Anchor')).toMatchObject({ ok: false, reason: expect.stringContaining('within no settlement') });

    const before = flagOf(ANCHOR).settlementId;
    await table.client('gm-1').chat('!within The Glass Garden');
    await table.drain();
    expect(flagOf(ANCHOR).settlementId).toBe(before);
    expect(table.cards(f => f.withinCommandCard)).toEqual([]);
  }, 60_000);

  it('!within is the GM\'s: a player\'s writes nothing', async () => {
    await table.client('pl-1').chat('!within The Cinder Wren');
    await table.drain();
    expect(flagOf(WRECK).settlementId).toBeNull();
  }, 60_000);
});
