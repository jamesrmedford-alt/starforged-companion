/**
 * STARFORGED COMPANION
 * src/factContinuity/sceneLifecycle.js
 *
 * Scene-transition lifecycle for the active-scene fact-continuity ledgers.
 * See issue #227 (Fact Continuity) §9.
 *
 * Exports:
 *   - startScene(campaignState, { reason, cause, what, carry }) — assign a
 *       fresh scene ID and write the scene's anchor (`sceneBegan`: why it
 *       began, in words, and the place, ship and open tracks it began with —
 *       overhaul 2 §4.1); if a prior scene wasn't cleanly ended, flush it
 *       first via endScene. A caller holding no scene adopts the store's
 *       active scene instead.
 *   - endScene(campaignState, { reason, turn }) — migrate entity-scoped
 *       truths to entity generative tiers, archive free-text and
 *       scene-scoped truths to the WJ Lore journal, then discard active
 *       ledgers. A turn (overhaul 2 §4.4) keeps what is the session's.
 *   - turnSceneIfDue(campaignState, beat) — the scene turns when the stores
 *       say its place or its situation changed (sceneTurns.js; overhaul 2 D1,
 *       which reverses issue #353 R2's "scenes stay manual").
 *   - mergeOwnedFields / writeOwnedFields / persistCampaignStateFields —
 *       write only the fields a caller owns onto the latest stored
 *       campaignState, on the client's campaignState write chain
 *       (stale-snapshot writers: scene lifecycle, Begin / End a Session, the
 *       world truths, `!lore`, Campaign Start, the ready mint);
 *       writeOwnedFields rejects on a refusal, persistCampaignStateFields
 *       logs it.
 *   - mergeSceneLedgers / persistSceneLedgerFields — the scene-ledger merge
 *       (scene-id check + truth union) for persistResolution and the narrator
 *       sidecar persist.
 *
 * startScene / endScene mutate campaignState in place AND persist their scene
 * fields, merged onto the latest stored campaignState. They are world writes,
 * so their narration and `@scene` callers run them on the canonical GM only (a
 * player's client cannot write world settings); a persist failure is logged,
 * never thrown.
 */

import { archiveSceneTruth }          from '../world/worldJournal.js';
import { appendMigratedTruthToTier }  from '../entities/entityExtractor.js';
import { resolveEntityById, writeEntityFlag } from '../entities/registry.js';
import { collectAllEntities, resolveEntityName } from '../context/relevanceResolver.js';
import { rememberSessionRetractions, rememberNarratedTruths, retractNarrationCapture, propagateRetraction } from './retractions.js';
import { subjectFromStateKey, WHEREABOUTS_ATTRIBUTES, retractNarrations, XCARD_RETRACTED_BY, SUPERSEDED_RETRACTED_BY, findEquivalentTruth, findSessionStrike } from './ledgers.js';
import { serialiseCampaignStateWrite } from '../multiplayer/campaignStateChain.js';
import { isNarrationXCarded } from '../context/safety.js';
import { recordLedgerChanges } from '../record/ledgerDiff.js';
import { recordEvent } from '../record/record.js';
import { sceneStores, sceneAnchorOf, anchorFilled, sceneTurnDue, shipPlaceKey, causeText } from './sceneTurns.js';
import { entryBasis, raisedBasis, binds } from './provenance.js';
import { personNamedBy } from '../entities/nameMatch.js';
import { pronounsFor } from './pronouns.js';
import { settlementOfPlace } from '../entities/location.js';

const MODULE_ID = 'starforged-companion';

/**
 * How long a scene start waits for the one ahead of it (issue #335 Y05). A
 * start is a campaignState write or two (and an implicit end's migration):
 * seconds at most. One whose write never settles is passed, with a warning,
 * so it cannot hold every later scene start.
 */
const SCENE_START_WAIT_MS = 10_000;

/** The last scene start on this client: settles (never rejects) once it is done. */
let _sceneStartTail = Promise.resolve();

/**
 * Assign a fresh `currentSceneId`. If active-scene ledgers contain entries
 * the previous scene was never cleanly ended; that scene is flushed first
 * with reason "implicit_due_to_new_scene".
 *
 * A caller holding no scene may hold a snapshot read before another
 * narration started one — the move pipeline reads campaignState before its
 * confirm dialog and Claude calls. When the store has an active scene, that
 * scene is the one in progress: it is adopted into the caller's copy (scene
 * id, truths, state, frame, spotlight) and its id returned, nothing written
 * (issue #321 U06f — a second scene used to be minted over the live one's
 * ledgers, which were neither kept nor archived). A caller that holds the
 * active scene (`!scene start` reads the store first) still ends it and
 * starts a new one.
 *
 * Scene starts run one at a time on this client (the canonical GM, the scene
 * lifecycle's single emitter): a start waits for the one in flight — at most
 * SCENE_START_WAIT_MS — and only then looks for the store's scene, so it
 * adopts the scene that start opened (issue #335 Y05). Two narrations one
 * command fires each narrate on their own working copy (issue #329 X09), and
 * with no scene open both read the store inside the first start's write
 * round trip: each minted a scene, and the narration on the losing one had
 * its truths, state and frame dropped as "the scene changed meanwhile".
 *
 * The new scene's anchor (`campaignState.sceneBegan`, overhaul 2 §4.1) is
 * written with it: `cause` and `what` say why it began ("gm" — "the GM began
 * a new scene"; "session" — "the session begins"; a turn's own), and the
 * place, the ship's position and the open tracks are read from the stores as
 * they stand. `carry` is what a turn brings into the new scene (§4.4).
 *
 * @param {Object} campaignState
 * @param {Object} [opts]
 * @param {string} [opts.reason] — diagnostic only ("@scene_intercept",
 *   "first_narration", "scene_command")
 * @param {string|null} [opts.cause] — why it began (sceneTurns.js causes; "first" when none is given)
 * @param {string} [opts.what] — the same, in words (causeText's, when omitted)
 * @param {{ present?: string[], letGo?: Object[], lastActorId?: string|null }|null} [opts.carry]
 * @returns {Promise<string>} the new (or adopted) scene ID
 */
export async function startScene(campaignState, { reason = 'unknown', cause = null, what = null, carry = null } = {}) {
  if (!campaignState) return null;
  const ahead = _sceneStartTail;
  let release;
  _sceneStartTail = new Promise(resolve => { release = resolve; });
  try {
    await waitForSceneStartAhead(ahead, reason);
    return await openScene(campaignState, reason, { cause, what, carry });
  } finally {
    release();   // the next start goes, whatever this one did
  }
}

/**
 * Turn the open scene when the stores say its place or its situation changed
 * (overhaul 2 §4.2–4.4, D1 — reverses issue #353 R2's "scenes stay manual";
 * D2: one check at the start of a beat's narration, which sees every writer).
 * The stores are read live (sceneStoresNow) and compared with the scene's
 * anchor (`sceneBegan`; sceneTurns.js sceneTurnDue): a change of the
 * characters' place, the ship's place, a fight, an expedition or a scene
 * challenge begun or ended, time the player's words skip or a Sojourn. Due,
 * the scene ends as a turn — what is the session's kept — and the next one
 * starts with the cause in words and what the turn carries: the frame's cast
 * and let-go questions, the spotlight's last actor, and the scene's unanswered
 * mysteries (secrets.js carrySceneMysteries).
 *
 * A scene that began with no place or no ship position takes the first one
 * recorded, without turning; one open when this shipped, with no anchor, takes
 * one. A caller whose copy is on another scene than the store's — a narration
 * another turned the scene under — turns nothing: the scene stands as the
 * store has it. One at a time with scene starts, on the canonical GM (the
 * caller's gate). Fail-open: a turn that fails leaves the scene as it was, and
 * nothing is thrown into the narration.
 *
 * @param {Object} campaignState — the narration's working copy (mutated: the new scene)
 * @param {{ line?: string, moveId?: string|null, moveIds?: string[], endingIds?: string[] }} [beat]
 * @returns {Promise<{ cause: string, what: string }|null>} the turn, or null
 */
export async function turnSceneIfDue(campaignState, beat = {}) {
  if (!campaignState?.currentSceneId) return null;
  const ahead = _sceneStartTail;
  let release;
  _sceneStartTail = new Promise(resolve => { release = resolve; });
  try {
    await waitForSceneStartAhead(ahead, 'scene turn');
    return await turnIfDue(campaignState, beat);
  } catch (err) {
    console.warn(`${MODULE_ID} | sceneLifecycle: the scene turn check failed; the scene stands:`, err?.message ?? err);
    return null;
  } finally {
    release();
  }
}

/** turnSceneIfDue's work, one start at a time. */
async function turnIfDue(campaignState, beat) {
  const sceneId = campaignState.currentSceneId ?? null;
  let storedScene = null;
  try { storedScene = game.settings.get(MODULE_ID, 'campaignState')?.currentSceneId ?? null; } catch { storedScene = null; }
  if (!sceneId || (storedScene && storedScene !== sceneId)) return null;

  const live = await sceneStoresNow(campaignState);
  const filled = anchorFilled(campaignState.sceneBegan ?? null, live, { sceneId, beat });
  if (filled) {
    campaignState.sceneBegan = filled;
    await persistCampaignStateFields(campaignState, ['sceneBegan'], 'scene anchor');
  }
  const due = sceneTurnDue(campaignState.sceneBegan, live, beat);
  if (!due) return null;

  // What the session keeps across the turn (§4.4): the people who walk with
  // the characters keep their cards in scope until the new scene's first
  // narration writes its own frame; what play let go stays let go; the
  // spotlight remembers who acted last (issue #232 restarted it per scene).
  const frame = campaignState.sceneFrame && typeof campaignState.sceneFrame === 'object' ? campaignState.sceneFrame : null;
  const carry = {
    present: Array.isArray(frame?.present) ? frame.present : [],
    // …with the pronouns the scene was given for them (issue #402, change 2).
    pronouns: Array.isArray(frame?.pronouns) ? frame.pronouns : [],
    letGo: Array.isArray(frame?.letGo) ? frame.letGo : [],
    lastActorId: campaignState.spotlight?.lastActorId ?? null,
  };
  await endScene(campaignState, { reason: due.cause, turn: true });
  const next = await openScene(campaignState, `turn_${due.cause}`, { cause: due.cause, what: due.what, carry });
  // The scene's unanswered mysteries are the session's (D16): they go on in
  // the new scene, and retire at the GM's `!scene end` or the session's end.
  if (next && next !== sceneId) {
    try {
      const { carrySceneMysteries } = await import('../world/secrets.js');
      await carrySceneMysteries(sceneId, next);
    } catch (err) {
      console.warn(`${MODULE_ID} | sceneLifecycle: the scene's mysteries were not carried into the next:`, err?.message ?? err);
    }
  }
  return due;
}

/**
 * The stores a scene's place and situation are read from, now (overhaul 2
 * §4.3): the characters' recorded place (the caller's copy's
 * `currentLocationId` — an arrival sets it on the move's working copy before
 * the narration), the command vehicle's position record, the open progress
 * tracks. Never throws; what cannot be read reads as nothing.
 *
 * @param {Object} campaignState
 * @returns {Promise<Object>} sceneTurns.js sceneStores'
 */
async function sceneStoresNow(campaignState) {
  let place = null;
  const placeId = typeof campaignState?.currentLocationId === 'string' ? campaignState.currentLocationId : '';
  if (placeId) {
    let name = null;
    try { name = resolveEntityById(placeId)?.data?.name ?? null; } catch { name = null; }
    place = { id: placeId, type: campaignState.currentLocationType ?? null, name };
  }
  let ship = null;
  try {
    const { getCommandVehicleActorId, getShip } = await import('../entities/ship.js');
    const { formatShipPositionLine } = await import('./shipPosition.js');
    const actorId = getCommandVehicleActorId(campaignState);
    const record = actorId ? getShip(actorId) : null;
    const key = shipPlaceKey(record?.position);
    if (key) {
      const name = game.actors?.get?.(actorId)?.name ?? record?.name ?? '';
      ship = { key, line: formatShipPositionLine(record.position, campaignState, name), name };
    }
  } catch (err) {
    console.debug?.(`${MODULE_ID} | sceneLifecycle: the ship's position was not read for the scene:`, err?.message ?? err);
  }
  let openTracks = [];
  try {
    const { listOpenProgressTracks } = await import('../ui/progressTracks.js');
    openTracks = listOpenProgressTracks();
  } catch (err) {
    console.debug?.(`${MODULE_ID} | sceneLifecycle: the open tracks were not read for the scene:`, err?.message ?? err);
  }
  return sceneStores({ place, ship, openTracks });
}

async function waitForSceneStartAhead(ahead, reason) {
  let timer = null;
  const timedOut = new Promise(resolve => { timer = setTimeout(() => resolve(true), SCENE_START_WAIT_MS); });
  try {
    if (await Promise.race([ahead.then(() => false), timedOut])) {
      console.warn(`${MODULE_ID} | sceneLifecycle: startScene (${reason}) — the scene start ahead of it is still running after ${SCENE_START_WAIT_MS}ms; starting anyway.`);
    }
  } finally {
    clearTimeout(timer);
  }
}

/** startScene's work, one start at a time: adopt the store's active scene, or open one. */
async function openScene(campaignState, reason, { cause = null, what = null, carry = null } = {}) {
  if (!campaignState.currentSceneId && adoptStoredScene(campaignState)) {
    console.debug(`${MODULE_ID} | sceneLifecycle: startScene (${reason}) — scene ${campaignState.currentSceneId} is already active; continuing it.`);
    return campaignState.currentSceneId;
  }

  const stateHasEntries = hasActiveStateEntries(campaignState);
  const replacing = !!campaignState.currentSceneId;
  let ended = false;
  if ((campaignState.sceneTruths?.length ?? 0) > 0 || stateHasEntries) {
    await endScene(campaignState, { reason: 'implicit_due_to_new_scene' });
    ended = true;
  } else if (replacing) {
    // An empty scene replaced: its unanswered mysteries end with it, as
    // endScene's do (issue #362 D4).
    await retireEndedSceneMysteries(campaignState.currentSceneId);
  }

  const id = `sc-${randomSceneSuffix()}`;
  campaignState.currentSceneId = id;
  ensureSceneStateShape(campaignState);
  campaignState.sceneState.sceneId = id;
  ensureSceneTruthsShape(campaignState);
  // #232 — rotation restarts per scene; a turn remembers who acted last.
  campaignState.spotlight = { lastActorId: typeof carry?.lastActorId === 'string' ? carry.lastActorId : null, sceneId: id };
  // The scene's anchor (overhaul 2 §4.1): why it began, and what it began
  // with, from the stores as they stand. Written once; the place is always
  // read live.
  const began = typeof cause === 'string' && cause ? cause : 'first';
  campaignState.sceneBegan = sceneAnchorOf(await sceneStoresNow(campaignState), {
    sceneId: id, cause: began, what: typeof what === 'string' ? what : causeText(began),
  });
  // A4 — frame is scene-scoped; a new scene starts frameless, save what a turn
  // carries into it (overhaul 2 §4.4): the cast walking with the characters —
  // their cards stay in scope until the scene's first narration writes its
  // own frame — and what play let go, which stays let go. A session's first
  // scene is given the last session's people only at the place it stopped
  // (issue #402 D2), read from the anchor just made.
  campaignState.sceneFrame = carriedFrame(carry, id, { place: campaignState.sceneBegan?.place?.name ?? null });

  // An empty scene replaced by this one ended too (endScene ran only for a
  // scene with entries): its pacing override goes with it (issue #322 V21).
  // An override set before any scene began is this new scene's.
  const fields = [...SCENE_FIELDS];
  if (replacing && !ended && clearPacingOverride(campaignState)) fields.push('pacing');

  await persistCampaignStateFields(campaignState, fields, `startScene (${reason})`);
  // The start landed: on the session record (issue #382) — with why it began
  // and where (overhaul 2 §4.6).
  try {
    if (game.settings.get(MODULE_ID, 'campaignState')?.currentSceneId === id) {
      const anchor = campaignState.sceneBegan;
      recordEvent('scene.started', { scene: id, d: {
        sceneId: id, reason, cause: anchor.cause, what: anchor.what,
        place: anchor.place ? { id: anchor.place.id, type: anchor.place.type ?? null, name: anchor.place.name ?? null } : null,
        ship: anchor.ship?.line || null,
      } });
    }
  } catch (err) {
    console.warn(`${MODULE_ID} | sceneLifecycle: the scene's start was not put on the session record:`, err?.message ?? err);
  }
  return id;
}

/**
 * Migrate the active-scene truths and discard the active ledgers.
 *
 * Order (per scope §9.2):
 *   1. Migrate entity-kind truths to entity generative tiers, and scene-kind
 *      truths to the tier of the place the scene happened at, when that place
 *      is recorded (issue #286 C2)
 *   2. Archive free-text (and place-less scene-kind) truths to WJ Lore
 *   3. Keep each recorded entity's whereabouts on its card (C1), then
 *      discard sceneState
 *   4. Discard sceneTruths
 *   5. Clear currentSceneId
 *   6. Keep the scene's strikes, X-Card retractions and live narration
 *      truths for the session — added, at the write's turn, onto the session's
 *      list as the store has it then (persistEndedScene)
 *
 * A turn (`turn`, overhaul 2 §4.4 — turnSceneIfDue) is this end less what is
 * the session's: the scene's unanswered mysteries are not retired, and the
 * `!pace` override is not cleared — they last until the GM's `!scene end`, a
 * `!scene start` that replaces the scene, or the session's end (D16, which
 * amends issue #362 D4 and #322 V21: a fight's start would end the
 * `!pace hot` set for it, and a walk from the market to the dock would retire
 * the mystery just posed).
 *
 * @param {Object} campaignState
 * @param {Object} [opts]
 * @param {string} [opts.reason] — diagnostic only ("scene_command",
 *   "implicit_due_to_new_scene", "session_close"; a turn's cause)
 * @param {boolean} [opts.turn] — a scene turn: the session's mysteries and pacing override stay
 * @returns {Promise<{ migrated: number, archived: number, skipped: number, faded: number }>} — `faded`:
 *   the narration's colour let go with the scene (overhaul 2 §5.6)
 */
export async function endScene(campaignState, { reason = 'unknown', turn = false } = {}) {
  if (!campaignState) return { migrated: 0, archived: 0, skipped: 0, faded: 0 };

  const counts = { migrated: 0, archived: 0, skipped: 0, faded: 0 };
  const sceneId = campaignState.currentSceneId ?? null;

  const truths = Array.isArray(campaignState.sceneTruths) ? campaignState.sceneTruths : [];
  // Where this scene happened, for its scene-subject truths (resolved once).
  const placeOf = { place: undefined };
  const handled = new Set();
  // Every truth this end closes, late arrivals too (persistEndedScene).
  const closed = [];

  for (const truth of truths) {
    if (truth?.id) handled.add(truth.id);
    closed.push(truth);
    counts[await migrateSceneTruth(truth, campaignState, placeOf, sceneId)] += 1;
  }

  // Where each recorded character was and what shape they were in outlives
  // the scene on their card (issue #286 C1) — scene state is discarded next.
  // Each record's LAST KNOWN as this end found it, for a re-keep after a
  // state correction landed meanwhile (STATE-CORRECTION-DURING-SCENE-END-LOST).
  const keep = { sceneId, bases: new Map() };
  await keepLastKnownWhereabouts(campaignState, keep);

  // What reached the scene while the awaits above ran — a narration's sidecar
  // persisted into the still-current scene — is migrated too. The final write
  // below clears the scene on the latest store: such a fact was never
  // migrated, archived or kept as LAST KNOWN, and was in no store afterwards
  // (issue #325 W24). A few passes; each re-reads the store.
  await migrateLateSceneFacts(campaignState, sceneId, handled, placeOf, counts, closed, keep);

  // Discard active ledgers regardless of per-entry migration outcomes — the
  // truths array is preserved-with-retraction-and-migration markers but the
  // active scene is closed.
  campaignState.sceneState  = { bySubject: {}, sceneId: null };
  campaignState.sceneTruths = [];
  campaignState.sceneFrame  = null;
  campaignState.currentSceneId = null;
  campaignState.spotlight = { lastActorId: null, sceneId: null }; // #232 — clear rotation with the scene
  campaignState.sceneBegan = null;   // its anchor ends with it (overhaul 2 §4.1)

  // `!pace hot` / `!pace quiet` last "for the current scene" (the help), and
  // only `!pace clear` cleared them (issue #322 V21): the override ends with
  // the scene — the scene the GM ends, or the session's; a scene that turns
  // keeps it (overhaul 2 D16).
  const fields = [...SCENE_FIELDS];
  if (!turn && clearPacingOverride(campaignState)) fields.push('pacing');

  await persistEndedScene(campaignState, fields, `endScene (${reason})`, closed, sceneId, { turn });
  if (!turn) await retireEndedSceneMysteries(sceneId);

  return { ...counts };
}

/**
 * The mysteries an ended scene posed and never answered leave play with it,
 * their clocks too (issue #362 D4, decided A; secrets.js retireSceneMysteries)
 * — every scene end that is no turn: `!scene end`, End a Session, a new
 * session's close-out, a scene a new one replaced, a cutaway's own scene. A
 * turn carries them into the next scene instead (overhaul 2 D16, amending
 * #362 D4 — the ends it named, read as the session's). Canonical GM, as the
 * scene lifecycle is. Fail-open: the scene end stands.
 *
 * @param {string|null} sceneId
 */
async function retireEndedSceneMysteries(sceneId) {
  if (!sceneId) return;
  try {
    const { retireSceneMysteries } = await import('../world/secrets.js');
    await retireSceneMysteries(sceneId);
  } catch (err) {
    console.warn(`${MODULE_ID} | sceneLifecycle: the ended scene's mysteries were not retired:`, err?.message ?? err);
  }
}

/**
 * endScene's write, on the client's campaignState write chain (as
 * persistCampaignStateFields): its scene fields from its copy onto the latest
 * store (mergeOwnedFields), and the session's kept retractions as the store
 * has them at this write's turn with the scene's added
 * (endedSceneRetractions). It wrote its copy's list whole, so an X-Card
 * played during its awaits lost what it wrote there
 * (XCARD-DURING-SCENE-END-RACE). The caller's copy takes the list written.
 * A scene the store holds that is not the one ended — started on another
 * client during this end's awaits — is that scene's: its scene fields and
 * pacing stand, and only the session's kept retractions are written; the
 * clear closed it with the old one (END-SCENE-NEXT-SCENE). Failures are
 * logged, never thrown.
 *
 * @param {Object}   campaignState — endScene's copy
 * @param {string[]} fields        — its scene fields (and pacing)
 * @param {string}   label
 * @param {Object[]} closed        — the truths it closed
 * @param {string|null} sceneId    — the scene it ended
 * @param {{ turn?: boolean }} [opts] — a scene turn (recorded so: overhaul 2 §4.6)
 * @returns {Promise<void>}
 */
async function persistEndedScene(campaignState, fields, label, closed, sceneId, { turn = false } = {}) {
  try {
    if (typeof game === 'undefined' || !game?.settings?.set) return;
    await serialiseCampaignStateWrite(async () => {
      let stored = null;
      try { stored = game.settings.get(MODULE_ID, 'campaignState'); } catch { stored = null; }
      const storedScene = (stored && stored !== campaignState) ? (stored.currentSceneId ?? null) : null;
      const another = !!storedScene && storedScene !== sceneId;
      if (another) console.debug(`${MODULE_ID} | sceneLifecycle: ${label} — scene ${storedScene} started meanwhile; it is left open.`);
      const target = { ...mergeOwnedFields(campaignState, another ? [] : fields, label) };
      target.sessionRetractions = endedSceneRetractions(campaignState, stored ?? target, closed, sceneId);
      await game.settings.set(MODULE_ID, 'campaignState', target);
      campaignState.sessionRetractions = target.sessionRetractions;
      // The end landed: on the session record (issue #382).
      if (sceneId && !another) recordEvent('scene.ended', { scene: sceneId, d: { sceneId, reason: label, ...(turn ? { turn: true } : {}) } });
    }, label);
  } catch (err) {
    // Player clients can't write world settings; tolerate.
    console.warn(`${MODULE_ID} | sceneLifecycle: campaignState persist failed (${label}):`, err);
  }
}

/**
 * The session's kept retractions an ended scene leaves: the latest store's —
 * with a `!truth set`'s lift and the X-Card's moves into the unnamed blocks
 * made meanwhile — plus the scene's, seen as the X-Card has left them (its
 * `xCardedNarrationIds`, retractNarrations): its bare strikes (named —
 * rememberSessionRetractions), its X-Card retractions, a strike the X-Card
 * took over included (unnamed blocks — XCARD-RETRACTION-SCENE-SCOPED), and its
 * live narration truths (unnamed, for a later X-Card —
 * rememberNarratedTruths, XCARD-ENDED-SCENE-TRUTHS-UNBLOCKED). A session
 * minted meanwhile keeps its own list.
 *
 * While the store still holds the scene, each truth is the store's entry when
 * that one is retracted: a strike or Replace that landed during the end's
 * awaits sticks — kept as the session's strike, not as a live truth
 * (STRIKE-DURING-SCENE-END-LOST; mergeSceneLedgers' "a retraction sticks").
 *
 * @param {Object}   campaignState — endScene's copy (the scene's session)
 * @param {Object}   latest        — the store as this write's turn reads it
 * @param {Object[]} closed        — the truths the scene end closed
 * @param {string|null} [sceneId]  — the scene it ended
 * @returns {Object|null}
 */
function endedSceneRetractions(campaignState, latest, closed, sceneId = null) {
  const sessionId = campaignState?.currentSessionId ?? null;
  const stored = latest?.sessionRetractions ?? null;
  if (!sessionId || (latest?.currentSessionId ?? null) !== sessionId) return stored;
  const inStore = new Map((sceneId && (latest.currentSceneId ?? null) === sceneId && Array.isArray(latest.sceneTruths)
    ? latest.sceneTruths : []).filter(t => t?.id).map(t => [t.id, t]));
  const truths = (closed ?? []).map(t => (inStore.get(t?.id)?.retracted ? inStore.get(t.id) : t));
  const scene = { currentSessionId: sessionId, sessionRetractions: stored, sceneTruths: truths };
  retractNarrations(scene, Array.isArray(latest.xCardedNarrationIds) ? latest.xCardedNarrationIds : []);
  rememberSessionRetractions(scene);
  rememberNarratedTruths(scene, scene.sceneTruths);
  return scene.sessionRetractions;
}

/**
 * One scene truth leaving its scene (endScene): an entity's goes to its
 * generative tier; a scene-kind one to the place the scene happened at; the
 * rest — and a place-less scene truth — to World Journal Lore. A reveal adds
 * no truth of its own to the scene (issue #402, change 1b), so none is its
 * plan's to skip. Marks the truth's `migratedTo`.
 *
 * The truth's entry in the store is read right before each write and again
 * after it, while the store still holds the scene: endScene works on a copy,
 * and a strike or Replace that landed meanwhile retracted the entry there. A
 * truth retracted by then is not migrated; a copy written as the correction
 * landed is taken back by the correction's own propagation
 * (STRIKE-DURING-SCENE-END-LOST — the struck fact was archived as confirmed
 * lore). The X-Card is checked the same way (XCARD-DURING-SCENE-END-MIGRATES).
 *
 * @param {Object} truth
 * @param {Object} campaignState
 * @param {{ place: Object|null|undefined }} placeOf — the scene's place, resolved once
 * @param {string|null} [sceneId] — the scene being ended
 * @returns {Promise<"migrated"|"archived"|"skipped">}
 */
async function migrateSceneTruth(truth, campaignState, placeOf, sceneId = null) {
  if (!truth || truth.retracted || truth.migratedTo) return 'skipped';
  const subject = truth.subject;
  if (!subject) return 'skipped';
  // Only what binds is filed (overhaul 2 §5.6): the narration's own colour —
  // no tier detail "NARRATOR-ADDED (honour and build on these)", no Lore
  // archived as confirmed — leaves with its scene. Every narrator truth used
  // to become canon at its scene's end (the fourth live run's dock-fee slip,
  // filed on Tamsin's card from a6's own invention). The record keeps it.
  if (!binds(truth)) return 'faded';
  // Nothing from a narration the X-Card removed — checked right before each
  // write, since the copy may predate the card, and a copy that landed with
  // the card already played is taken back (XCARD-DURING-SCENE-END-MIGRATES;
  // the capture writers' rule, XCARD-LATE-CAPTURE). Nor a truth the table
  // corrected meanwhile (STRIKE-DURING-SCENE-END-LOST).
  const settled = () => isNarrationXCarded(truth.narrationId) || !!storedSceneTruth(truth, sceneId)?.retracted;
  // After a write: the copy is taken back when the card or a correction landed while it was written.
  const takenBack = async (filedOn = null) => (await takeBackXCarded([truth.narrationId]))
    || (await takeBackCorrected(truth, sceneId, campaignState, filedOn));
  if (settled()) return 'skipped';

  if (subject.kind === 'entity' && subject.entityId) {
    const ok = await safeMigrateToEntityTier(truth, subject);
    if (!ok) return 'skipped';
    if (await takenBack()) return 'skipped';
    truth.migratedTo = { kind: 'entityGenerativeTier', entityId: subject.entityId };
    return 'migrated';
  }

  // Scene-kind → the recorded place the truth was asserted at (issue #286
  // C2: "the bar is called the Rusty Lantern" became place-less lore titled
  // "Scene sc-…"; issue #326 D2: it landed on the place the scene ENDED at —
  // a scene spans travel). Place-less scene truths and text-kind truths → WJ
  // Lore.
  if (subject.kind === 'scene') {
    const place = truthPlace(truth, campaignState, placeOf);
    if (place) {
      const ok = await safeMigrateToEntityTier(truth, { entityId: place.id, entityType: place.type });
      if (ok) {
        if (await takenBack({ kind: 'entity', entityId: place.id, entityType: place.type })) return 'skipped';
        truth.migratedTo = { kind: 'entityGenerativeTier', entityId: place.id };
        return 'migrated';
      }
      if (settled()) return 'skipped';   // before the archive's write
    }
  }
  // A fact a reveal's narration told binds, and its Lore home is the plan's
  // own entry, filed pending the GM (issue #362 AC37: a revealed truth is
  // filed once; issue #404, REVEAL-FACTS-NOT-FILED — narrator.js marks it
  // `fromReveal`). Not archived as confirmed beside it; the record keeps it.
  if (truth.fromReveal) return 'skipped';
  const result = await safeArchiveSceneTruth(truth, campaignState);
  if (!result?.pageId) return 'skipped';
  if (await takenBack()) return 'skipped';
  truth.migratedTo = { kind: 'worldJournalLore', loreEntryId: result.pageId };
  return 'archived';
}

/**
 * The truth's entry in the store while the store still holds the scene being
 * ended, else null — a strike, a Replace or an X-Card can land on it while
 * endScene works on its copy (STRIKE-DURING-SCENE-END-LOST).
 *
 * @param {Object} truth
 * @param {string|null} sceneId
 * @returns {Object|null}
 */
function storedSceneTruth(truth, sceneId) {
  if (!truth?.id || !sceneId) return null;
  let latest = null;
  try { latest = game.settings.get(MODULE_ID, 'campaignState'); } catch { latest = null; }
  if (!latest || (latest.currentSceneId ?? null) !== sceneId) return null;
  return (Array.isArray(latest.sceneTruths) ? latest.sceneTruths : []).find(t => t?.id === truth.id) ?? null;
}

/**
 * A scene end's copy of a truth the table struck or replaced while it was
 * written: the correction's own propagation (retractions.js
 * propagateRetraction — the subject's tier details stating it, the session's
 * lore stating it about the subject), re-run for the copy it ran before, on
 * where the copy was filed (`filedOn`, a place's card for a scene truth). A
 * superseded narration's truth is not a correction — its records stand
 * (issue #338 D8) — and an X-carded one is takeBackXCarded's. Never throws.
 *
 * @param {Object} truth
 * @param {string|null} sceneId
 * @param {Object} campaignState
 * @param {Object|null} [filedOn] — the entity subject the copy was filed on, when not the truth's own
 * @returns {Promise<boolean>} true when it was corrected (its copy taken back)
 */
async function takeBackCorrected(truth, sceneId, campaignState, filedOn = null) {
  const now = storedSceneTruth(truth, sceneId);
  if (!now?.retracted || now.retractedBy === XCARD_RETRACTED_BY || now.retractedBy === SUPERSEDED_RETRACTED_BY) return false;
  try {
    await propagateRetraction(filedOn ? { ...now, subject: filedOn } : now, campaignState);
  } catch (err) {
    console.warn(`${MODULE_ID} | sceneLifecycle: taking back a copy of a corrected truth failed:`, err?.message ?? err);
  }
  return true;
}

/**
 * A scene end's copy of what a narration wrote, landed after the X-Card
 * removed that narration: taken back as the X-Card takes back what its
 * narration left — the detail, the Lore page, the LAST KNOWN value, by the
 * narration's id (retractions.js retractNarrationCapture). The X-Card's own
 * undo ran before the copy existed (XCARD-DURING-SCENE-END-MIGRATES). Never
 * throws.
 *
 * @param {Array<string|null|undefined>} narrationIds — the narrations the write copied
 * @returns {Promise<boolean>} true when one of them was X-carded (its copies taken back)
 */
async function takeBackXCarded(narrationIds) {
  const removed = [...new Set((narrationIds ?? []).filter(id => isNarrationXCarded(id)))];
  if (!removed.length) return false;
  try {
    await retractNarrationCapture(removed);
  } catch (err) {
    console.warn(`${MODULE_ID} | sceneLifecycle: taking back a copy the X-Card removed failed:`, err?.message ?? err);
  }
  return true;
}

const LATE_FACT_PASSES = 3;

/**
 * endScene's late arrivals (issue #325 W24): while the scene's truths were
 * migrated and its whereabouts kept, a narration could persist more into the
 * still-current scene. Re-read the store; while it is still this scene, migrate
 * its truths this end has not handled and keep the whereabouts it now holds
 * (keepLastKnownWhereabouts, for the subjects whose state changed). Bounded.
 *
 * @param {Object} campaignState — endScene's copy (its sceneState is merged)
 * @param {string|null} sceneId — the scene being ended
 * @param {Set<string>} handled — ids of the truths already migrated
 * @param {{ place: Object|null|undefined }} placeOf
 * @param {{ migrated: number, archived: number, skipped: number }} counts — mutated
 * @param {Object[]} [closed] — the truths the end closes; the late ones are added
 * @param {{ sceneId: string|null, bases: Map<string, Object> }} [keep] — keepLastKnownWhereabouts' state
 */
async function migrateLateSceneFacts(campaignState, sceneId, handled, placeOf, counts, closed = [], keep = undefined) {
  if (!sceneId) return;
  for (let pass = 0; pass < LATE_FACT_PASSES; pass++) {
    let latest = null;
    try { latest = game.settings.get(MODULE_ID, 'campaignState'); } catch { latest = null; }
    if (!latest || (latest.currentSceneId ?? null) !== sceneId) return;

    const fresh = (Array.isArray(latest.sceneTruths) ? latest.sceneTruths : [])
      .filter(t => t?.id && !handled.has(t.id))
      .map(t => foundry.utils.deepClone(t));
    const latestBySubject = latest.sceneState?.bySubject ?? {};
    const ownBySubject    = campaignState.sceneState?.bySubject ?? {};
    const changedState = {};
    for (const [key, entries] of Object.entries(latestBySubject)) {
      if (JSON.stringify(entries) !== JSON.stringify(ownBySubject[key])) changedState[key] = entries;
    }
    // A subject whose every value a state strike took meanwhile is gone from
    // the store: its LAST KNOWN is kept again too, without them
    // (STATE-CORRECTION-DURING-SCENE-END-LOST).
    for (const [key, entries] of Object.entries(ownBySubject)) {
      if (!(key in latestBySubject) && Array.isArray(entries) && entries.length) changedState[key] = [];
    }
    if (!fresh.length && !Object.keys(changedState).length) return;

    for (const truth of fresh) {
      handled.add(truth.id);
      closed.push(truth);
      counts[await migrateSceneTruth(truth, campaignState, placeOf, sceneId)] += 1;
    }
    if (Object.keys(changedState).length) {
      await keepLastKnownWhereabouts({ ...campaignState, sceneState: { bySubject: changedState } }, keep);
      const bySubject = { ...ownBySubject, ...changedState };
      for (const [key, entries] of Object.entries(changedState)) if (!entries.length) delete bySubject[key];
      campaignState.sceneState = { ...(campaignState.sceneState ?? {}), bySubject };
    }
  }
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/**
 * Clear a `!pace` scene override on the caller's copy, from the store's own
 * pacing block (so a `!roll` flag set meanwhile stays). True when there was
 * one — the caller then persists `pacing` with its scene fields, with no await
 * between this read and that write.
 *
 * @param {Object} campaignState — the caller's copy (mutated)
 * @returns {boolean}
 */
function clearPacingOverride(campaignState) {
  let stored = null;
  try { stored = game.settings.get(MODULE_ID, 'campaignState')?.pacing ?? null; } catch { stored = null; }
  const pacing = stored && typeof stored === 'object' ? stored : campaignState.pacing;
  if (!pacing?.sceneOverride) return false;
  campaignState.pacing = { ...pacing, sceneOverride: null };
  return true;
}

/**
 * Copy the store's active scene — SCENE_FIELDS, cloned — into the caller's
 * campaignState when the store has one the caller lacks. Returns true when a
 * scene was adopted.
 *
 * @param {Object} campaignState — the caller's copy (mutated)
 * @returns {boolean}
 */
function adoptStoredScene(campaignState) {
  let latest = null;
  try {
    latest = game.settings.get(MODULE_ID, 'campaignState');
  } catch (err) {
    console.debug?.(`${MODULE_ID} | sceneLifecycle: latest campaignState read failed; starting a scene from the caller's copy:`, err?.message ?? err);
    return false;
  }
  if (!latest || typeof latest !== 'object' || latest === campaignState || !latest.currentSceneId) return false;
  for (const key of SCENE_FIELDS) {
    if (latest[key] === undefined) delete campaignState[key];
    else campaignState[key] = foundry.utils.deepClone(latest[key]);
  }
  return true;
}

/**
 * The first frame of a scene a turn opened (overhaul 2 §4.4): no where and no
 * now of its own — the narration writes those — the old frame's cast, with
 * the pronouns the scene was given for them (issue #402, change 2), and the
 * session's let-go questions. A session's first scene is given the people
 * with the characters where the last session stopped, when it opens at that
 * place (`carry.place`, D2: an unnamed person is carried through the next
 * session's first scene there — galleyVignette.js sessionCarry); at another
 * place, none of them. null with nothing to carry.
 *
 * @param {{ present?: string[], pronouns?: Object[], letGo?: Object[], place?: string }|null} carry
 * @param {string} sceneId
 * @param {{ place?: string|null }} [at] — the place the new scene opens at (its anchor's)
 * @returns {Object|null}
 */
function carriedFrame(carry, sceneId, { place = null } = {}) {
  const there = typeof carry?.place === 'string' && carry.place.trim()
    ? carry.place.trim().toLowerCase() === String(place ?? '').trim().toLowerCase() : true;
  const present = there && Array.isArray(carry?.present) ? carry.present.filter(p => typeof p === 'string' && p.trim()) : [];
  const pronouns = pronounsFor(carry?.pronouns, present);
  const letGo = Array.isArray(carry?.letGo) ? carry.letGo.filter(e => e && typeof e.text === 'string' && e.text) : [];
  if (!present.length && !letGo.length) return null;
  return { location: '', present, situation: '', ...(pronouns.length ? { pronouns } : {}), ...(letGo.length ? { letGo } : {}), sceneId, updatedAt: Date.now() };
}

function hasActiveStateEntries(campaignState) {
  const bySubject = campaignState.sceneState?.bySubject;
  if (!bySubject || typeof bySubject !== 'object') return false;
  for (const list of Object.values(bySubject)) {
    if (Array.isArray(list) && list.length) return true;
  }
  return false;
}

function ensureSceneStateShape(campaignState) {
  if (!campaignState.sceneState || typeof campaignState.sceneState !== 'object') {
    campaignState.sceneState = { bySubject: {}, sceneId: null };
  }
  if (!campaignState.sceneState.bySubject ||
      typeof campaignState.sceneState.bySubject !== 'object') {
    campaignState.sceneState.bySubject = {};
  }
}

function ensureSceneTruthsShape(campaignState) {
  if (!Array.isArray(campaignState.sceneTruths)) {
    campaignState.sceneTruths = [];
  }
}

function randomSceneSuffix() {
  const cryptoRef =
    typeof globalThis !== 'undefined' && globalThis.crypto?.randomUUID
      ? globalThis.crypto
      : null;
  if (cryptoRef) return cryptoRef.randomUUID().slice(0, 8);
  return Math.random().toString(36).slice(2, 10);
}

async function safeMigrateToEntityTier(truth, subject) {
  try {
    const tierEntry = {
      sessionId:  truth.sessionId ?? '',
      sessionNum: truth.sessionNum ?? null,
      detail:     truth.fact,
      source:     'scene_truth_migration',
      pinned:     false,
      promoted:   false,
      promotedAt: null,
      createdAt:  truth.createdAt ?? Date.now(),
      // The narration that asserted the truth: an X-Card played on it after
      // the scene ended drops the detail (retractNarrationCapture — issue
      // #335 Y01; the ledger it left is empty by then).
      ...narrationStampOf(truth),
    };
    return await appendMigratedTruthToTier(subject.entityId, subject.entityType, tierEntry);
  } catch (err) {
    console.warn(`${MODULE_ID} | sceneLifecycle: migrate truth to entity tier failed:`, err);
    return false;
  }
}

async function safeArchiveSceneTruth(truth, campaignState) {
  try {
    // Titled with where the truth was asserted (issue #326 D2), else where
    // the scene ended.
    const asserted = typeof truth?.sceneLocation === 'string' ? truth.sceneLocation.trim() : '';
    return await archiveSceneTruth(truth, campaignState, {
      placeLabel: asserted || String(campaignState.sceneFrame?.location ?? '').trim() || null,
    });
  } catch (err) {
    console.warn(`${MODULE_ID} | sceneLifecycle: archive scene truth failed:`, err);
    return null;
  }
}

/**
 * `{ narrationId }` of a ledger entry a narration's sidecar wrote, else `{}` —
 * a GM's `!truth set` / `!state set` carries none, and what it migrates is
 * the GM's.
 *
 * @param {Object} entry — a sceneTruths entry or a state value
 * @returns {{ narrationId?: string }}
 */
function narrationStampOf(entry) {
  const id = entry?.narrationId;
  return typeof id === 'string' && id ? { narrationId: id } : {};
}

/** Entity types a scene can happen at — the ones with a place on the map, and the ship. */
const PLACE_TYPES = new Set(['settlement', 'planet', 'location', 'ship']);

/**
 * The recorded place this scene happened at, for its scene-subject truths
 * (issue #286 C2), or null. A ladder that stops before guessing, since a
 * detail filed on the wrong place is worse than one archived as lore:
 *   1. the scene frame's location names a recorded place outright
 *      (resolveEntityName — "Bleakhold", "the Pioneer's Pride");
 *   2. it mentions exactly one recorded place by full name ("Bleakhold's
 *      docking ring");
 *   3. there is no frame location and the current location (`!at`, travel)
 *      is recorded.
 * A frame that names an unrecorded place ("the derelict's spine corridor")
 * is not the current location, so it gets none.
 *
 * @param {Object} campaignState
 * @returns {{ id: string, type: string }|null}
 */
function resolveScenePlace(campaignState) {
  try {
    const where = String(campaignState.sceneFrame?.location ?? '').trim();
    if (where) return placeNamedBy(where, campaignState);
    const id   = campaignState.currentLocationId ?? null;
    const type = campaignState.currentLocationType ?? null;
    return id && PLACE_TYPES.has(type) ? { id, type } : null;
  } catch (err) {
    console.warn(`${MODULE_ID} | sceneLifecycle: scene place lookup failed:`, err?.message ?? err);
    return null;
  }
}

/**
 * The recorded place a frame location names (rungs 1–2 of resolveScenePlace's
 * ladder) — or null: an unrecorded place gets none. Also where a strike of an
 * earlier scene's scene fact finds the place that scene's end filed it on
 * (earlierScenes.js).
 *
 * @param {string} where — a scene frame's location
 * @param {Object} campaignState
 * @returns {{ id: string, type: string }|null}
 */
export function placeNamedBy(where, campaignState) {
  const places = collectAllEntities(campaignState).filter(e => PLACE_TYPES.has(e.entityType));
  const named  = resolveEntityName(where, places, campaignState.dismissedEntities ?? []);
  if (named) return { id: named.journalId ?? named._id, type: named.entityType };
  const lower  = where.toLowerCase();
  const within = places.filter(e => {
    const name = String(e.name ?? '').trim().toLowerCase();
    return name && new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRegExp(name)}($|[^\\p{L}\\p{N}])`, 'u').test(lower);
  });
  const ids = new Set(within.map(e => e.journalId ?? e._id));
  return ids.size === 1 ? { id: [...ids][0], type: within[0].entityType } : null;
}

/** What the characters' place can be: as `!at` names one — never a ship. */
const WHERE_TYPES = new Set(['settlement', 'planet', 'location']);

/** Whether a frame's present entry names a person — their whole name, or (unless `exact`, a person not yet on record) part of it and no one else's ("Tamsin" for Tamsin Okoro, never "Mira Kestrel" for Ilse Kestrel — nameMatch.js personNamedBy, the one matcher for who a frame holds). */
function nameInEntry(entry, name, exact = false) {
  return personNamedBy(entry, name, { exact });
}

/**
 * The frame a narration may keep (issue #393 D4 — the frame never names
 * another place; overhaul 8, CHARACTERS-MOVED-BY-THE-NARRATION). While the
 * characters are at a recorded place, the frame's `where` is a spot within it
 * — a stall, a berth, a corridor: a `where` that names another recorded place
 * (placeNamedBy — a settlement, a planet or a location other than the
 * record's) is not taken, and the frame keeps the scene's last `where` (none
 * when the scene has none). The sixth live long haul's frame said "Tamsin's
 * ledger stall, Hollow Spire docks" for twelve narrations while the record
 * said Bleakhold Station. Between places (no place recorded) the frame is
 * taken whole. A `where` that names a place sharing the characters'
 * settlement (D3 — the settlement that holds their place, or a location
 * within it: entities/location.js settlementOfPlace) is a spot within the
 * place, and is taken; the record moves there only by a line's walk
 * (whereabouts.js placeWalkedTo, applied by the caller before this). Another
 * settlement, a planet or a place of its own is reached only by travel, the
 * GM's `!at` and the Entities panel. Never throws.
 *
 * Nor does its present hold, in person, someone the record has at another
 * place (`elsewhere` — the beat's [here] people, whereabouts.js hereOf): a
 * narration whose re-ask still put them here keeps them out of the record, so
 * the next beat does not read them as here (CHARACTERS-MOVED-BY-THE-NARRATION,
 * round 7 — a57's comm call made Tamsin "present" at Bleakhold). One heard
 * over a comm is under `remote`, and stays there.
 *
 * @param {Object|null} frame — the fact block's frame, as the beat's rules made it (playersFrame / bookendFrame)
 * @param {Object|null} prior — the stored frame
 * @param {Object} campaignState
 * A cutaway's frame is taken as written (`cutaway` — issue #415, D6): a
 * closing or a spotlight is set where the characters are not, so its `where`
 * names another place by design. Held to theirs, "a comms center, Hollow
 * Spire" was stored with no `where` at all, and the facts told in it were
 * then filed on the place the characters were at (truthPlace's fallback).
 * Its audit is not held to their place either (issue #399, D1).
 *
 * @param {{ elsewhere?: Array<string|{ name: string, exact?: boolean }>, cutaway?: boolean }} [opts] — the people the record
 *   has at another place: a name, or `{ name, exact }` for one not yet on record, matched whole; `cutaway`: the
 *   narration is a closing's or a spotlight's cutaway
 * @returns {Object|null} the frame to apply
 */
export function framedAtThePlace(frame, prior, campaignState, { elsewhere = [], cutaway = false } = {}) {
  if (cutaway === true) return frame;
  try {
    // A name, or { name, exact } for a person not yet on record (matched whole).
    const away = (Array.isArray(elsewhere) ? elsewhere : [])
      .map(n => (n && typeof n === 'object' ? { name: String(n.name ?? '').trim(), exact: n.exact === true } : { name: String(n ?? '').trim(), exact: false }))
      .filter(n => n.name);
    if (frame && away.length && Array.isArray(frame.present) && frame.present.length) {
      const kept = frame.present.filter(p => !away.some(a => nameInEntry(p, a.name, a.exact)));
      if (kept.length !== frame.present.length) {
        console.debug?.(`${MODULE_ID} | sceneLifecycle: the frame's present named someone the record has elsewhere — `
          + 'kept out of the record (round 7, CHARACTERS-MOVED-BY-THE-NARRATION).');
        frame = { ...frame, present: kept };
      }
    }
    const here = campaignState?.currentLocationId ?? null;
    const where = typeof frame?.location === 'string' ? frame.location.trim() : '';
    if (!frame || !here || !where) return frame;
    const named = placeNamedBy(where, campaignState);
    if (!named || !WHERE_TYPES.has(named.type) || named.id === here) return frame;
    // Within the characters' settlement: a spot within the place (D3).
    const within = settlementOfPlace(here, campaignState);
    if (within && settlementOfPlace(named.id, campaignState) === within) return frame;
    const sameScene = !!prior && typeof prior === 'object' && (prior.sceneId ?? null) === (campaignState.currentSceneId ?? null);
    const kept = sameScene && typeof prior.location === 'string' ? prior.location : '';
    console.debug?.(`${MODULE_ID} | sceneLifecycle: the frame's "${where}" names another place than the characters' — `
      + `its where stays ${kept ? `"${kept}"` : 'unsaid'} (issue #393 D4).`);
    return { ...frame, location: kept };
  } catch (err) {
    console.warn(`${MODULE_ID} | sceneLifecycle: the frame's place was not read — taken as written:`, err?.message ?? err);
    return frame;
  }
}

/**
 * The recorded place a scene truth is filed on (issue #326 D2): the place its
 * stamped `sceneLocation` — the frame's location when it was asserted — names;
 * a truth with no stamp (recorded before stamping, or asserted before any
 * frame stood) falls back to the place the scene ended at. Resolved once per
 * location for the whole scene end.
 *
 * @param {Object} truth
 * @param {Object} campaignState
 * @param {{ place?: Object|null, byLocation?: Map<string, Object|null> }} placeOf
 * @returns {{ id: string, type: string }|null}
 */
function truthPlace(truth, campaignState, placeOf) {
  const at = typeof truth?.sceneLocation === 'string' ? truth.sceneLocation.trim() : '';
  if (!at) {
    if (placeOf.place === undefined) placeOf.place = resolveScenePlace(campaignState);
    return placeOf.place;
  }
  placeOf.byLocation ??= new Map();
  if (!placeOf.byLocation.has(at)) {
    let place = null;
    try { place = placeNamedBy(at, campaignState); }
    catch (err) { console.warn(`${MODULE_ID} | sceneLifecycle: truth place lookup failed:`, err?.message ?? err); }
    placeOf.byLocation.set(at, place);
  }
  return placeOf.byLocation.get(at);
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Keep each recorded entity's whereabouts from the closing scene on its record
 * as `lastKnown` (issue #286 C1): where they were, what they were aboard, what
 * shape they were in — the REQUIRED stateChanges, which scene end used to
 * discard with the rest of the scene state. Each attribute supersedes its
 * previous value; one this scene did not mention keeps it. Rendered on the
 * entity card as LAST KNOWN. Fail-open per entity.
 *
 * Each value keeps the narration that set it and the values before it
 * (`narrationId`, `previous` — newest first: the scene's own superseded
 * values, then the LAST KNOWN this one replaced), so an X-Card on that
 * narration after the scene ended puts back the newest one no removed
 * narration set (retractNarrationCapture — issue #335 Y01; the W41 chain the
 * state entry carried). Both are always written, null when none: Foundry's
 * setFlag merges a nested object into the stored one key by key.
 *
 * A value a narration the X-Card removed set gives way, right before each
 * record's write, to the one it superseded — the X-Card's own rule
 * (retractNarrations), on the stored `xCardedNarrationIds`: the copy may
 * predate the card. A value written as the card landed is taken back
 * (XCARD-DURING-SCENE-END-MIGRATES).
 *
 * The values are the store's while it still holds the scene being ended
 * (`keep.sceneId`), else the copy's — the store's entry is what a state
 * correction (`!state strike` / `!state set`, the correction dialog) changed,
 * and endScene's copy predates it — and a record is written again, from its
 * LAST KNOWN as this end found it (`keep.bases`), when the store's values
 * changed while it was written: a location struck meanwhile stayed LAST
 * KNOWN on the card (STATE-CORRECTION-DURING-SCENE-END-LOST). The late pass
 * re-keeps from the same bases.
 *
 * @param {Object} campaignState
 * @param {{ sceneId?: string|null, bases?: Map<string, Object> }} [keep]
 * @returns {Promise<number>} entities updated
 */
async function keepLastKnownWhereabouts(campaignState, { sceneId = null, bases = new Map() } = {}) {
  const bySubject = campaignState.sceneState?.bySubject;
  if (!bySubject || typeof bySubject !== 'object') return 0;
  const sessionNum = Number(campaignState.sessionNumber) > 0 ? Number(campaignState.sessionNumber) : null;
  let updated = 0;
  for (const [key, own] of Object.entries(bySubject)) {
    const subject = subjectFromStateKey(key);
    if (subject.kind !== 'entity' || !Array.isArray(own)) continue;
    try {
      for (let pass = 0; pass < LAST_KNOWN_REKEEP_PASSES; pass++) {
        const entries = storedStateEntries(key, sceneId) ?? own;
        const read = JSON.stringify(entries);
        // Only whereabouts that bind (overhaul 2 §5.6): the narration's own
        // placement of a character is no LAST KNOWN — the next scene may
        // place them again; the player's, the dice's or the GM's stand.
        const kept = withoutXCardedValues(key, entries).filter(e =>
          WHEREABOUTS_ATTRIBUTES.includes(String(e?.attribute ?? '').trim().toLowerCase())
          && String(e?.value ?? '').trim() && binds(e));
        const resolved = resolveEntityById(subject.entityId);
        if (!resolved) break;
        if (!bases.has(subject.entityId)) bases.set(subject.entityId, { ...(resolved.data.lastKnown ?? {}) });
        const lastKnown = { ...bases.get(subject.entityId) };
        const written = [];
        for (const e of kept) {
          const attr = String(e.attribute).trim().toLowerCase();
          lastKnown[attr] = lastKnownValue(e, sessionNum, lastKnown[attr]);
          written.push(lastKnown[attr]);
        }
        // Nothing to keep, and nothing this end wrote to take back.
        if (!kept.length && JSON.stringify(lastKnown) === JSON.stringify(resolved.data.lastKnown ?? {})) break;
        await writeEntityFlag(resolved.typeKey, resolved.document, {
          ...resolved.data,
          lastKnown,
          updatedAt: new Date().toISOString(),
        });
        if (pass === 0) updated += 1;
        await takeBackXCarded(written.flatMap(v => [v.narrationId, ...(v.previous ?? []).map(p => p?.narrationId)]));
        // A correction that landed while it was written: written again —
        // while the store still holds the scene (its values are the ones read).
        const after = storedStateEntries(key, sceneId);
        if (after === null || JSON.stringify(after) === read) break;
      }
    } catch (err) {
      console.warn(`${MODULE_ID} | sceneLifecycle: keeping ${subject.entityId}'s last known whereabouts failed:`, err?.message ?? err);
    }
  }
  return updated;
}

/** How many times a record's LAST KNOWN is written, a correction landing during each write. */
const LAST_KNOWN_REKEEP_PASSES = 3;

/**
 * A subject's state values in the store while the store still holds the scene
 * being ended (`[]` when a state strike took them all), else null — the
 * caller's copy then stands (STATE-CORRECTION-DURING-SCENE-END-LOST; as
 * storedSceneTruth reads a truth).
 *
 * @param {string} key — the subject's state key
 * @param {string|null} sceneId
 * @returns {Object[]|null}
 */
function storedStateEntries(key, sceneId) {
  if (!sceneId) return null;
  let latest = null;
  try { latest = game.settings.get(MODULE_ID, 'campaignState'); } catch { latest = null; }
  if (!latest || (latest.currentSceneId ?? null) !== sceneId) return null;
  const entries = latest.sceneState?.bySubject?.[key];
  return Array.isArray(entries) ? entries : [];
}

/**
 * A subject's state values as the X-Card has left them, read from the store
 * now: each value a removed narration set gives way to the one it superseded
 * (retractNarrations — the X-Card's own rule). The caller's own entries when
 * nothing they hold was removed.
 *
 * @param {string} key — the subject's state key
 * @param {Object[]} entries
 * @returns {Object[]}
 */
function withoutXCardedValues(key, entries) {
  let removed = [];
  try { removed = game.settings.get(MODULE_ID, 'campaignState')?.xCardedNarrationIds ?? []; } catch { removed = []; }
  if (!Array.isArray(removed) || !removed.length) return entries;
  const view = { sceneState: { bySubject: { [key]: entries } } };
  retractNarrations(view, removed);
  return view.sceneState.bySubject[key] ?? [];
}

/** How many earlier values a LAST KNOWN value keeps (`previous`), for an X-Card on the narration that set it. */
const LAST_KNOWN_HISTORY = 4;

/**
 * A LAST KNOWN value from a closing scene's state value: the value, the
 * narration that set it, and the values it superseded, newest first — the
 * scene's own (the state entry's `previous` chain) and then the LAST KNOWN
 * value it replaces with that one's own history — bounded, a repeat dropped.
 *
 * @param {Object} entry — the state value ({ value, updatedAt, narrationId?, previous? })
 * @param {number|null} sessionNum
 * @param {Object|null|undefined} superseded — the record's current LAST KNOWN value
 * @returns {{ value: string, sessionNum: number|null, at: number, narrationId: string|null, previous: Object[]|null }}
 */
function lastKnownValue(entry, sessionNum, superseded) {
  const link = (v, num, at) => ({
    value:       String(v.value).trim(),
    sessionNum:  num,
    at,
    narrationId: narrationStampOf(v).narrationId ?? null,
  });
  const older = [];
  for (let cur = entry.previous; cur && typeof cur === 'object'; cur = cur.previous ?? null) {
    if (String(cur.value ?? '').trim()) older.push(link(cur, sessionNum, Number(cur.updatedAt) || null));
  }
  for (const v of superseded && typeof superseded === 'object'
    ? [superseded, ...(Array.isArray(superseded.previous) ? superseded.previous : [])] : []) {
    if (String(v?.value ?? '').trim()) older.push(link(v, v.sessionNum ?? null, v.at ?? null));
  }
  const head = link(entry, sessionNum, Number(entry.updatedAt) || Date.now());
  const seen = new Set([`${head.narrationId}|${head.value}`]);
  const previous = older.filter((v) => {
    const k = `${v.narrationId}|${v.value}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  }).slice(0, LAST_KNOWN_HISTORY);
  return { ...head, previous: previous.length ? previous : null };
}

/** campaignState fields the scene lifecycle owns (written by startScene / endScene). */
const SCENE_FIELDS = Object.freeze(['currentSceneId', 'sceneTruths', 'sceneState', 'sceneFrame', 'spotlight', 'sceneBegan']);

/**
 * The latest stored campaignState with only `fields` taken from the caller's
 * copy — what a caller holding a snapshot across long awaits writes instead of
 * its whole object, which would revert anything written in the meantime (a
 * relayed X-Card, Take a Break, safety flags, Private Lines, a move's persist —
 * decisions.md → "Long-running pipeline writes merge relay-owned fields").
 * Returns the caller's own object when it IS the stored one, or when the store
 * cannot be read.
 *
 * @param {Object}   campaignState — the caller's working copy (source of `fields`)
 * @param {string[]} fields        — top-level keys this write owns
 * @param {string}   label         — for the read-failure log
 * @returns {Object} the object to write
 */
export function mergeOwnedFields(campaignState, fields, label) {
  let latest = null;
  try {
    latest = game.settings.get(MODULE_ID, 'campaignState');
  } catch (err) {
    console.debug?.(`${MODULE_ID} | sceneLifecycle: latest campaignState read failed (${label}); writing the caller's copy:`, err?.message ?? err);
  }
  if (!latest || typeof latest !== 'object' || latest === campaignState) return campaignState;
  const target = { ...latest };
  for (const key of fields) {
    if (Object.prototype.hasOwnProperty.call(campaignState, key)) target[key] = campaignState[key];
  }
  return target;
}

/**
 * Write only `fields` of `campaignState`, merged onto the LATEST stored
 * campaignState (mergeOwnedFields) — read at this write's turn on the
 * client's campaignState write chain, once the write ahead of it has landed:
 * a scene start sent inside the round trip of the oracle capture its own
 * `!oracle` card fired merged onto a cache without the result, and erased it
 * (issue #342 Z17); so did End a Session, Begin a Session, the world truths,
 * `!lore` and Campaign Start, each merging onto the cache as they found it
 * (CAMPSTATE-CHAIN-PARTIAL). Rejects when the world refuses the write, for a
 * caller that reports it; persistCampaignStateFields logs it instead.
 *
 * @param {Object}   campaignState — the caller's working copy (source of `fields`)
 * @param {string[]} fields        — top-level keys this write owns
 * @param {string}   label         — for the logs
 * @returns {Promise<unknown>}
 */
export function writeOwnedFields(campaignState, fields, label) {
  return serialiseCampaignStateWrite(
    () => game.settings.set(MODULE_ID, 'campaignState', mergeOwnedFields(campaignState, fields, label)),
    label,
  );
}

/**
 * Persist only `fields` of `campaignState` onto the latest store
 * (writeOwnedFields). Failures are logged, never thrown.
 *
 * @param {Object}   campaignState — the caller's working copy (source of `fields`)
 * @param {string[]} fields        — top-level keys this write owns
 * @param {string}   label         — for the failure log
 * @returns {Promise<void>}
 */
export async function persistCampaignStateFields(campaignState, fields, label) {
  try {
    if (typeof game === 'undefined' || !game?.settings?.set) return;
    await writeOwnedFields(campaignState, fields, label);
  } catch (err) {
    // Player clients can't write world settings; tolerate.
    console.warn(`${MODULE_ID} | sceneLifecycle: campaignState persist failed (${label}):`, err);
  }
}

/**
 * Scene-ledger merge for a writer holding a campaignState snapshot across long
 * awaits — the move pipeline's persistResolution and the narrator-sidecar
 * persist (persistSceneLedgerFields). Mutates `working`'s scene fields:
 *   - the store on a different scene (a `!scene`, End a Session or other
 *     lifecycle write landed meanwhile) → the store's scene wins wholesale;
 *   - same scene → sceneTruths unioned by id (the store's entries, a
 *     retraction on either side sticks, the working copy's new truths
 *     appended); sceneState / sceneFrame / spotlight keep the working copy
 *     (their supersede / delete semantics cannot be merged without a
 *     baseline) — except what a narration the X-Card removed wrote (the
 *     store's `xCardedNarrationIds`), which is retracted from the working
 *     copy first (issue #321 U07).
 *
 * @param {Object} working — the writer's copy (mutated)
 * @param {Object} latest  — the latest stored campaignState (not mutated)
 * @returns {boolean} false when the store had moved to another scene
 */
export function mergeSceneLedgers(working, latest) {
  if ((latest.currentSceneId ?? null) !== (working.currentSceneId ?? null)) {
    for (const key of SCENE_FIELDS) {
      if (key in latest) working[key] = latest[key];
      else delete working[key];
    }
    return false;
  }

  // A narration the X-Card removed stays removed (issue #321 U07): the
  // working copy may predate the removal, and its state and frame would be
  // kept below. Its truths are retracted again here too (a retraction sticks
  // in the union); a frame it wrote yields to the store's.
  const removed = Array.isArray(latest.xCardedNarrationIds) ? latest.xCardedNarrationIds : [];
  if (removed.length) {
    const frameRemoved = removed.includes(working.sceneFrame?.narrationId);
    retractNarrations(working, removed);
    if (frameRemoved) working.sceneFrame = latest.sceneFrame ?? null;
  }

  const storeTruths   = Array.isArray(latest.sceneTruths)  ? latest.sceneTruths  : null;
  const workingTruths = Array.isArray(working.sceneTruths) ? working.sceneTruths : null;
  if (!storeTruths) return true;                  // nothing stored — keep the working copy
  if (!workingTruths) { working.sceneTruths = storeTruths; return true; }

  const truthKey = (t) => t?.id ?? JSON.stringify(t);
  const mine = new Map(workingTruths.map(t => [truthKey(t), t]));
  const seen = new Set();
  const refiled = new Set();   // replacements of a truth the X-Card removed
  const merged = storeTruths.map((t) => {
    const k = truthKey(t);
    seen.add(k);
    const w = mine.get(k);
    // A truth the X-Card retracted stays the X-Card's: a correction made on
    // a copy read before it landed — a Replace whose awaits it played
    // during — neither relabels it nor files its replacement, which would be
    // the removed fact again, live (issue #336 Y30; U07).
    if (t?.retractedBy === XCARD_RETRACTED_BY) {
      if (w?.correctedTo && w.correctedTo !== t.correctedTo) refiled.add(w.correctedTo);
      return t;
    }
    // A retraction (narrator contradiction or `!truth` correction) is one-way,
    // and so is the link a correction adds to it — a Replace's, or a
    // `!truth set` re-establishing a struck fact (issue #326 W60).
    if (w?.retracted && !t?.retracted) return w;
    if (w?.retracted && w.correctedTo && !t?.correctedTo) return w;
    // What a restatement or a Keep made of it on the working copy rides onto
    // the store's entry (overhaul 2 §5.3): a basis raised to bind, and the
    // narrations that said it again. Neither is ever lowered or lost.
    return w && !t?.retracted && !w.retracted ? withRestatement(t, w) : t;
  });
  // What the working copy adds is re-checked against the store as this write
  // finds it: applySidecar read the store's ledgers when the sidecar was
  // applied, and an X-Card (or a strike) landing between that read and this
  // write — on another narration that stated the same fact — was not seen,
  // so the restatement was written live beside it (XCARD-PERSIST-WINDOW).
  const retractedInStore = storeTruths.filter(t => t?.retracted);
  for (const t of workingTruths) {
    if (seen.has(truthKey(t)) || refiled.has(t?.id)) continue;
    if (restatesRetraction(t, retractedInStore, latest)) {
      console.debug?.(`${MODULE_ID} | factContinuity: a narrator truth restating a fact retracted since its sidecar was applied was not written.`);
      continue;
    }
    merged.push(t);
  }
  working.sceneTruths = merged;
  return true;
}

/**
 * The store's truth with what the working copy's restatement or Keep added
 * (overhaul 2 §5.3): its basis raised (provenance.js raisedBasis — colour to
 * binding, never down), and the narrations that said it, newest first. The
 * store's own entry when nothing differs.
 *
 * @param {Object} stored
 * @param {Object} working
 * @returns {Object}
 */
function withRestatement(stored, working) {
  const basis = raisedBasis(entryBasis(stored), entryBasis(working));
  const said = [...new Set([...(working.said ?? []), ...(stored.said ?? [])])].slice(0, 3);
  const raised = basis !== entryBasis(stored);
  const moreSaid = said.length !== (stored.said ?? []).length || said.some((id, i) => id !== (stored.said ?? [])[i]);
  if (!raised && !moreSaid) return stored;
  return { ...stored, ...(raised ? { basis, ...(working.confirmedAt ? { confirmedAt: working.confirmedAt } : {}) } : {}),
    ...(said.length ? { said } : {}) };
}

/**
 * Whether a narrator truth the working copy adds restates what the store
 * retracted — the same subject and fact as a retracted scene truth, or a
 * session strike or X-Card block that stands where it was asserted — as
 * applySidecar's re-assertion checks decide (XCARD-PERSIST-WINDOW). A GM's or
 * a player's truth is theirs (`!truth set` has its own rules).
 */
function restatesRetraction(t, retractedInStore, latest) {
  if (!t || t.retracted || (t.asserter ?? 'narrator') !== 'narrator' || !t.subject) return false;
  const fact = String(t.fact ?? '').trim();
  if (!fact) return false;
  // At its place: a strike of a scene fact stands where it was asserted, an
  // X-Card retraction everywhere (ACTIVE-SCENE-STRIKE-PLACE-BLIND, merged with
  // XCARD-PERSIST-WINDOW).
  if (findEquivalentTruth(retractedInStore, t.subject, fact, { place: t.sceneLocation ?? null })) return true;
  const names = [t.subject.text, t.subject.name].filter(n => typeof n === 'string' && n.trim());
  return !!findSessionStrike(latest, t.subject, fact, names, { blocked: true, place: t.sceneLocation ?? null });
}

/**
 * Persist a long-running caller's scene-ledger `fields` (the narrator
 * sidecar's sceneTruths / sceneState / sceneFrame — the move pipeline narrates
 * from a snapshot read before its confirm dialog and Claude calls) onto the
 * LATEST stored campaignState, with the mergeSceneLedgers policy: nothing is
 * written when the store has moved to another scene meanwhile (End a Session
 * or `!scene` closed this one and archived its truths), and sceneTruths are
 * unioned by id otherwise, so a `!truth` correction or an oracle follow-up's
 * truth that landed during the narration survives. When the caller's object
 * IS the stored one a copy of it is written — never the cached object itself,
 * which a refused write must leave as the world has it (issue #331 X38).
 * Failures are logged, never thrown.
 *
 * A caller that owns a further change — a correction's mark on the rolling
 * summary, the inciting premise — makes it with `opts.onto` on the latest
 * stored campaignState being written, in the same write; it is written even
 * when the scene changed and the ledgers are not (issue #321 U06).
 *
 * @param {Object}   campaignState — the caller's working copy
 * @param {string[]} fields        — the scene-ledger keys this write owns
 * @param {string}   label         — for the logs
 * @param {Object}   [opts]
 * @param {(target: Object) => void} [opts.onto] — makes the caller's further
 *   change on the object about to be written (a copy of the latest store)
 * @returns {Promise<boolean>} true when the ledgers were written
 */
export async function persistSceneLedgerFields(campaignState, fields, label, { onto = null } = {}) {
  if (typeof game === 'undefined' || !game?.settings?.set) return false;
  // Read and written at this write's turn on the client's campaignState write
  // chain, once the write ahead of it has landed (issue #342 Z17).
  return serialiseCampaignStateWrite(() => writeSceneLedgerFields(campaignState, fields, label, onto), label);
}

/** persistSceneLedgerFields' read-merge-write, on the write chain. Never rejects. */
async function writeSceneLedgerFields(campaignState, fields, label, onto) {
  try {
    let latest = null;
    try {
      latest = game.settings.get(MODULE_ID, 'campaignState');
    } catch (err) {
      console.debug?.(`${MODULE_ID} | sceneLifecycle: latest campaignState read failed (${label}); writing the caller's copy:`, err?.message ?? err);
    }
    // Always a copy: a caller may hand over the cached setting itself, and
    // `onto` (or the merge) set on it before a refused write left this
    // client's cache holding what the world never took (issue #331 X38 —
    // the inciting premise).
    let target = { ...campaignState };
    let ledgersWritten = true;
    if (latest && typeof latest === 'object' && latest !== campaignState) {
      const ledgers = {};
      for (const key of SCENE_FIELDS) {
        if (Object.prototype.hasOwnProperty.call(campaignState, key)) ledgers[key] = campaignState[key];
      }
      target = { ...latest };
      if (mergeSceneLedgers(ledgers, latest)) {
        for (const key of fields) {
          if (Object.prototype.hasOwnProperty.call(ledgers, key)) target[key] = ledgers[key];
        }
      } else {
        console.debug(`${MODULE_ID} | sceneLifecycle: the scene changed meanwhile — ${label} not persisted (the stored scene's ledgers stand).`);
        if (typeof onto !== 'function') return false;
        ledgersWritten = false;
      }
    }
    if (typeof onto === 'function') onto(target);
    await game.settings.set(MODULE_ID, 'campaignState', target);
    // The save landed: what it established or struck goes on the session
    // record (issue #382) — every ledger writer saves through here, or
    // through the move's record (persistResolution.js).
    if (ledgersWritten) recordLedgerChanges(latest, target);
    return ledgersWritten;
  } catch (err) {
    console.warn(`${MODULE_ID} | sceneLifecycle: campaignState persist failed (${label}):`, err);
    return false;
  }
}
