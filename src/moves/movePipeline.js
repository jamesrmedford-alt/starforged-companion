/**
 * STARFORGED COMPANION
 * src/moves/movePipeline.js — the move pipeline's stages
 *
 * A typed line used to run as one ~1,150-line closure in src/index.js
 * (registerChatHook's onMessage): pacing, interpretation, the confirm dialog,
 * the roll, the outcome's effects, the narration and the record. Batch Mode
 * (issue #340) needs those stages separately — a round reads each player's
 * action when it is submitted, rolls every confirmed entry when the round
 * resolves, records them, and narrates the round once — and a second copy of
 * the stages would be two pipelines drifting apart (rules/reachability.md §2).
 * So the stages live here, and both callers run them:
 *
 *   Stage        Free-flow (onMessage)          A Batch Mode round (src/batch/driver.js)
 *   readMove     on the line, under the lock    on Submit, through readAction (pacing first)
 *   confirm      the GM's dialog                the player's Round window (applyConfirmChoices)
 *   rollMove     after the confirm              when the round resolves, in confirm order
 *   recordMove   after the narration            before the round's narration
 *   finishMove   after the record               after the round's narration
 *
 * The stages run on the canonical GM only: the callers gate on isCanonicalGM()
 * and hold the move lock (campaignState.pendingMove) around the roll and the
 * record. What the stages post and apply beyond their own modules — the
 * "Which fight?" / track-gone cards, the outcome-effects applier, the per-move
 * cards, the move result card, the unsaved-record report and the consequence
 * riders — stays in src/index.js, which hands those helpers in once at load
 * (configureMovePipeline). The move code itself moved here verbatim (issue
 * #340 Phase 0: no behaviour change).
 */

import { MOVES, rankName } from "../schemas.js";
import { interpretMove } from "./interpreter.js";
import {
  resolveMove, withPayThePriceSeed, withDecisiveActionCostSeed, missPaysPrice,
  rollActionDie, rollChallengeDice, calcActionScore, calcOutcome, cancelsActionDie, withoutHiddenRolls,
} from "./resolver.js";
import { statedPrice, stakesSeenByRoller } from "./stakes.js";
import { buildMischiefAside } from "./mischief.js";
import { persistResolution } from "./persistResolution.js";
import { buildBurnState } from "./burnMomentum.js";
import { buildImproveState } from "./improveResult.js";
import { closeUpgradesForLaterMove, openRecordedUpgrades, reportUnopenedUpgrades } from "./resultUpgrade.js";
import { keepHeldResultsOf } from "./heldResult.js";
import { scanForApplicableAbilities, getCommandVehicleActor } from "./abilityScanner.js";
import {
  enrichInterpretationStatValue,
  enrichProgressTicks,
  enrichBondedDevelop,
  enrichForcedMoveStat,
  resolveStatedSufferTarget,
  nameStatedSufferTarget,
  resolveHealPatient,
  resolveAidedAlly,
  enrichBondAdds,
  legacyTrackNamed,
  legacyTrackScores,
} from "./statEnrichment.js";
import { narrateAndPostVowSwearing, suppressPcDirectedSocialMove, getRecentSceneForReading } from "../narration/narrator.js";
import {
  getPlayerActors,
  readVows,
  readConnections,
  readMomentumState,
  completeVowItem,
  setSharedVowReward,
  vowCopyId,
  setBondItemRank,
  holdingSystemNotes,
  postSystemNotes,
} from "../character/actorBridge.js";
import { getActiveCombatPosition, listProgressTracks, completeProgressTrack } from "../ui/progressTracks.js";
import { finishExpedition, legacyRewardTicks, selectExpeditionTrack } from "./expedition.js";
import { rerouteUnchartedCourse, sceneDestination, readForcedTravelDestination } from "./travel.js";
import { finishVow } from "./vow.js";
import { selectCombatTrack } from "./combat.js";
import { selectConnection, planDevelopRelationship, buildConnectionSuggestion, bondedDevelopRoll, developmentAdded } from "./developRelationship.js";
import { readMoveSituation } from "./situation.js";
import { checkMove, refusalOf } from "./contracts/gate.js";
import { moveDisplayName } from "../system/i18n.js";
import { buildMilestoneSuggestion, selectFulfilVow, selectForsakeVow } from "./milestone.js";
import { extractRiders } from "./consequenceRiders.js";
import { resolveRelevance } from "../context/relevanceResolver.js";
import { getCurrentSiteKind } from "../entities/location.js";
import { ClarificationDialog, applyClarificationSelection } from "../world/clarificationDialog.js";
import { swearSharedVowForAll } from "../session/swearVow.js";
import { consumeNextMoveAdd, consumeNextMoveBonus } from "./nextMoveAdd.js";
import { decidePacing } from "../pacing/router.js";
import { READING_KIND } from "../batch/round.js";
import { recordEvent } from "../record/record.js";

const MODULE_ID = "starforged-companion";

// ─────────────────────────────────────────────────────────────────────────────
// The host's helpers (src/index.js)
// ─────────────────────────────────────────────────────────────────────────────

/** The helpers every stage needs from src/index.js — see HOST_HELPERS. */
let _host = null;

/**
 * The src/index.js helpers the stages call, by name. configureMovePipeline
 * refuses a host that lacks one, so a helper renamed or dropped there fails
 * at load, not mid-move.
 */
const HOST_HELPERS = Object.freeze([
  // readMove's "which track?" answers, posted by free-flow (postTargetChoiceCard)
  "postWhichFightCard", "postWhichVowCard", "postWhichLegacyCard", "postTrackGoneCard",
  // rollMove — the outcome's effects, the per-move branches and the cards they post
  "applyOutcomeEffects", "addLegacyTicks", "postDevelopRelationshipCard", "applyReachMilestone",
  "postForgeABondCard", "postExpeditionFinishCard", "noteUnsavedOnCopy", "postSceneFinishCard",
  "postRecommitOfferCard", "postVowRecommitOfferCard", "postBondRecommitOfferCard",
  "resolveVowItemCopies", "completeVowItemByName", "postFulfillVowCard", "payFulfilledVowNative",
  "postForsakeVowCard", "postDecisiveActionCostCard", "postMovePayThePriceCard", "postMoveResult",
  // recordMove / finishMove
  "reportUnsavedMoveRecord", "applyMoveConsequenceRiders",
  // readMove — whether a travel move's destination is a charted place (the
  // arrival's own name resolver; travel.js, issue #348 PT06); rollMove — the
  // place a Finish an Expedition's label names, its site reveal's tie-break
  // (issue #364 RESOLVER-AMBIGUOUS-PREFIX)
  "resolveCurrentLocationName",
]);

/**
 * Hand the stages src/index.js's helpers. Called once by src/index.js at
 * load (each client's module copy configures its own).
 *
 * @param {Object<string, Function>} host — every name in HOST_HELPERS
 */
export function configureMovePipeline(host) {
  const missing = HOST_HELPERS.filter(name => typeof host?.[name] !== "function");
  if (missing.length) throw new Error(`movePipeline: the host lacks ${missing.join(", ")}`);
  _host = Object.freeze(Object.fromEntries(HOST_HELPERS.map(name => [name, host[name]])));
}

/** The configured helpers; a stage run before src/index.js loaded is a wiring bug. */
function pipelineHost() {
  if (!_host) throw new Error("movePipeline: no host configured — src/index.js calls configureMovePipeline at load");
  return _host;
}

// ─────────────────────────────────────────────────────────────────────────────
// Shared reads
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Every PC's vows, each copy with its holder — the speaker first, so a name
 * tie resolves to the roller's own copy.
 *
 * @param {string|null} speakerActorId
 * @returns {Promise<Object[]>}
 */
async function readAllVows(speakerActorId) {
  const actors = getPlayerActors();
  actors.sort((a, b) =>
    (a.id === speakerActorId ? -1 : 0) - (b.id === speakerActorId ? -1 : 0));
  return actors.flatMap(a => readVows(a).map(v => ({ ...v, actorId: a.id })));
}

/**
 * The speaker's PC, and the roller: the speaker, else the first PC — the
 * fallback only where resolveSpeakerActorId leaves none and the move still
 * runs (decisions.md → "Multiplayer attribution"; issue #326 D8).
 *
 * @param {string|null} speakerActorId
 * @returns {{ speakerActor: Actor|null, rollerActor: Actor|null }}
 */
function rollerFor(speakerActorId) {
  const speakerActor = speakerActorId ? game.actors?.get(speakerActorId) : null;
  const rollerActor  = speakerActor ?? getPlayerActors()[0] ?? null;
  return { speakerActor, rollerActor };
}

// ─────────────────────────────────────────────────────────────────────────────
// Stage 1 — read the action
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Build a minimal interpretation when the move ID is supplied by the caller
 * (the NWMA suggestion button, the way-out and Battle buttons …), without
 * interpreting the move. The stat starts as the move's first listed stat; the
 * pipeline then reads the narration for it when the move lists several
 * (enrichForcedMoveStat — issue #321 U04), and the confirm dialog shows it.
 */
function buildForcedInterpretation(moveId, narration, mischiefLevel, moveTarget = null, moveTargetId = null) {
  const moveData = MOVES[moveId];
  const statUsed = moveData?.stat?.[0] ?? null;
  const moveName = moveDisplayName(moveId);
  return {
    playerNarration:  narration,
    inputMethod:      "chat",
    mischiefLevel,
    moveId,
    moveName,
    statUsed,
    statValue:        0,
    adds:             0,
    isProgressMove:   moveData?.progressMove === true,
    progressTicks:    0,
    moveTarget:       typeof moveTarget === "string" && moveTarget.trim() ? moveTarget.trim() : null,
    // The target's stable id when the card that forced the move knows it: a
    // connection picker's host Actor id (selectConnection), or a progress
    // track's id for Take Decisive Action / Finish an Expedition from a
    // Progress Tracks row or an expedition card (selectCombatTrack /
    // selectExpeditionTrack, issue #306 R06), for Take Decisive Action from
    // a combat move card or a which-fight pick, and for Battle from an Enter
    // the Fray card (TDA-BUTTON-NO-TARGET) — resolved before any name.
    moveTargetId:     typeof moveTargetId === "string" && moveTargetId ? moveTargetId : null,
    rationale:        "Move nominated by pacing classifier; player confirmed via suggestion button.",
    mischiefApplied:  false,
    confidence:       "high",
    playerConfirmed:  false,
  };
}

/**
 * The stable id of the vow a forced Swear an Iron Vow names — its card's
 * `vowId` (buildSwearMovePostForName's forcedMoveTargetId) — when a player
 * character holds that vow: its copies' id (vowCopyId: the module `vowId`
 * flag, else the Item's own id). Null for a swear with no vow Item behind it,
 * or an id no vow answers to (issue #362 AC14).
 *
 * @param {string|null} moveTargetId
 * @returns {string|null}
 */
function swornVowId(moveTargetId) {
  if (typeof moveTargetId !== "string" || !moveTargetId) return null;
  for (const actor of getPlayerActors()) {
    const item = (actor?.items?.contents ?? []).find(i => i?.type === "progress" && i.system?.subtype === "vow"
      && (i.id === moveTargetId || i.flags?.[MODULE_ID]?.vowId === moveTargetId));
    if (item) return vowCopyId(item);
  }
  return null;
}

/**
 * The reading the move gate is given (contracts/gate.js checkMove): the
 * move's target, by name and id, the patient a Heal is for
 * (resolveHealPatient's — the roller, an ally or a companion; unresolved,
 * anyone the party could treat), whether it was made from a waypoint card's
 * alternative, and the line (NOT_AT_A_PC reads its addressee).
 *
 * @param {Object} interpretation
 * @param {string} line
 * @returns {Object}
 */
function gateReadingOf(interpretation, line) {
  const situation = interpretation?.healSituation ?? null;
  return {
    target:   typeof interpretation?.moveTarget === "string" && interpretation.moveTarget.trim() ? interpretation.moveTarget.trim() : null,
    targetId: typeof interpretation?.moveTargetId === "string" && interpretation.moveTargetId ? interpretation.moveTargetId : null,
    patient:  interpretation?.moveId === "heal" ? {
      actorId: interpretation.patientActorId ?? null,
      companionItemId: interpretation.patientCompanionItemId ?? null,
      self: situation === "self" || situation === "treated",
    } : null,
    fromWaypoint: interpretation?.fromWaypoint === true,
    line: String(interpretation?.playerNarration ?? line ?? ""),
  };
}

/**
 * Whether a forced travel move with no destination reads one from its line
 * (readMove, issue #348 PT05): a Set a Course always; an Undertake an
 * Expedition only with no expedition open — with one open it continues that
 * one, and with several it asks which.
 *
 * @param {string} moveId
 * @returns {Promise<boolean>}
 */
async function travelDestinationUnread(moveId) {
  if (moveId === "set_a_course") return true;
  if (moveId !== "undertake_an_expedition") return false;
  const tracks = await listProgressTracks().catch(() => null);
  if (!Array.isArray(tracks)) return false;
  return !tracks.some(t => t?.type === "expedition" && !t.completed);
}

/**
 * An offer's reading on a forced move's interpretation (issue #384, slice 3):
 * a stat the move lists, the target unless the button named one, Heal's
 * situation, the ranks, the stakes. The move is the button's.
 *
 * @param {Object} interpretation — buildForcedInterpretation's
 * @param {{ statUsed?: string|null, moveTarget?: string|null, healSituation?: string|null,
 *   expeditionRank?: string|null, combatRank?: string|null, stakes?: Object|null }} reading
 */
function applyOfferReading(interpretation, reading) {
  const listed = Array.isArray(MOVES[interpretation.moveId]?.stat) ? MOVES[interpretation.moveId].stat : [];
  if (reading.statUsed && listed.includes(reading.statUsed)) interpretation.statUsed = reading.statUsed;
  if (!interpretation.moveTarget && !interpretation.moveTargetId && reading.moveTarget) interpretation.moveTarget = reading.moveTarget;
  for (const key of ["healSituation", "expeditionRank", "combatRank", "stakes"]) {
    if (reading[key] !== undefined && reading[key] !== null) interpretation[key] = reading[key];
  }
  interpretation.offerRead = true;
}

/**
 * Read a line as a move — what free-flow does once it holds the move lock,
 * and what a round's reading does on Submit (readAction). The interpretation
 * (the forced move's, or interpretMove's), its stat, the scene-challenge
 * variant, the Mischief aside, which track it scores when it names none of
 * several, the asset abilities that apply and their consequence riders.
 *
 * A move that scores one of several open tracks and names none — or names a
 * vow already fulfilled — comes back with `targetChoice` and nothing more:
 * free-flow posts the "Which fight?" / "Which vow?" / "Which legacy track?" /
 * track-gone card from it (postTargetChoiceCard) and stops. A round's reading
 * (`gatherChoices`) keeps going, so its window shows the pick beside the
 * abilities.
 *
 * @param {Object} args
 * @param {string} args.narration — the player's line
 * @param {string|null} args.speakerActorId — the roller's PC
 * @param {Object} args.campaignState — the working copy
 * @param {string|null} args.apiKey
 * @param {*} args.dial — the Mischief dial
 * @param {{ moveId: string, moveTarget?: string|null, moveTargetId?: string|null, fromOffer?: boolean }|null} [args.forced]
 *   — `fromOffer`: an offer's Roll, its line narrated on the offer's card (inputMethod "offer");
 *   `madeLine`: a button's move, its line the card's words (inputMethod "button")
 * @param {string|null} [args.swearToConnection] — a forced Swear an Iron Vow's connection
 * @param {boolean} [args.gatherChoices] — a round's reading: go on past a target choice
 * @param {import("./reader.js").Reading|null} [args.reading] — the line reader's
 *   reading, carried from decidePacing (issue #384, slice 2): its
 *   interpretation is the line's, and the line is not read again
 * @param {boolean} [args.allowNoMove] — whether the line may be read as no move
 *   (issue #354 P2-01): false when a roll was asked for (`!roll`, a round's
 *   "Roll a move instead"). A forced move is never read as none.
 * @returns {Promise<{ interpretation: Object, combatPosition: *, targetChoice: Object|null,
 *   speakerActor: Actor|null, rollerActor: Actor|null, noMove?: { rationale: string, lowConfidence: boolean,
 *   offeredMove: string|null, refused?: Object }, refused?: Object }>} — `noMove`: the line makes no
 *   move (or its reading is too unsure to roll, or the move it is read as
 *   cannot be made — `noMove.refused`, the gate's refusal, told in its
 *   narration and on its card): the caller narrates it, with `offeredMove` —
 *   the move it might be, which the gate lets be offered — on the narration's
 *   card; nothing else is read. `refused`: a forced move's or an asked-for
 *   roll's hard refusal — not rolled, no dialog: the caller posts the
 *   not-rolled notice with its reason. A soft one rides the interpretation
 *   (`softRefusal`) to the confirm dialog.
 */
export async function readMove({
  narration, speakerActorId, campaignState, apiKey, dial,
  forced = null, swearToConnection = null, gatherChoices = false,
  reading = null, allowNoMove = true,
}) {
  const forcedMoveId       = forced?.moveId ?? null;
  const forcedMoveTarget   = forced?.moveTarget ?? null;
  const forcedMoveTargetId = forced?.moveTargetId ?? null;
  let targetChoice = null;

  // The roller's combat position, resolved once: their own in the open
  // fight, else the fight's when one is open (position is per character —
  // issue #322 V03: one PC's bad spot remapped another's Strike to Clash).
  // Fed to the interpreter so it only proposes position-appropriate combat
  // moves (constrainMoveToPosition forces the result legal), and reused
  // below for the Take Decisive Action bad-spot downgrade. null out of
  // combat, or when it cannot be told which fight applies.
  const combatPosition = await getActiveCombatPosition(speakerActorId ?? getPlayerActors()[0]?.id ?? null);

  // The line reader's reading, carried: its interpretation, no second call.
  const carried = !forcedMoveId && reading?.interpretation && !reading.failed ? reading : null;
  const interpretation = forcedMoveId
    ? buildForcedInterpretation(forcedMoveId, narration, dial, forcedMoveTarget, forcedMoveTargetId)
    : carried ? { ...carried.interpretation } : await interpretMove(narration, {
        campaignState,
        mischiefLevel: dial,
        apiKey,
        combatPosition,
        // The roller's support vehicles and companions, by name (SUPPORT-VEHICLES-UNLISTED).
        roller: speakerActorId ? (game.actors?.get?.(speakerActorId) ?? null) : null,
        // What the line follows — its destination, its target (alpha 23 playtest).
        recentScene: getRecentSceneForReading(campaignState?.currentSessionId ?? null, campaignState),
        // Whether it may be no move at all (issue #354 P2-01).
        allowNoMove,
      });

  // The move contracts' gate (overhaul 4, contracts/gate.js), on the roller's
  // situation read once for this reading. The roll checks again (rollAndApply):
  // the sheet may change between.
  const gateRoller = rollerFor(speakerActorId).rollerActor;
  if (interpretation?.moveId === "heal") resolveHealPatient(interpretation, gateRoller, { players: getPlayerActors() });
  if (forced?.fromWaypoint === true) interpretation.fromWaypoint = true;
  // A GM's "Roll anyway" on a soft refusal (index.js — a GM's post only).
  if (forced?.gateOverride === true) interpretation.gateOverride = true;
  // An offer's Roll: the line was narrated on the offer's card — its
  // resolution's narration goes on from it (issue #388 #14, BEAT-TOLD-TWICE).
  if (forced?.fromOffer === true) interpretation.inputMethod = "offer";
  // A button's move: its line is the card's words, not the player's — the
  // narration gives the character none (issue #388 #10, BUTTON-ROLL-SPEAKS-
  // FOR-THE-CHARACTER).
  else if (forced?.madeLine === true) interpretation.inputMethod = "button";
  const situation = await readMoveSituation(gateRoller, { campaignState });

  // No move is being made — or the reading is too unsure to roll (issue #354
  // P2-01), or the move it is read as cannot be made (the gate). The
  // interpreter could only ever answer with a move: "Tell us the whole story"
  // came back as Ask the Oracle with "this is a narrative exchange… low
  // confidence" in its rationale, and the roll dialog opened all the same. The
  // caller narrates the line and offers the move it might be: the refusal's
  // own offer, else the classifier's, else the unsure reading's — each only
  // where the gate lets it be offered. A move that cannot be made is told:
  // its narration is given the premise as not so and its card says why
  // (`refused` — NOTHING-TO-RECOVER-UNTOLD: eight recovery lines at full
  // health were rightly given no move, and nobody was told). An unsure
  // reading is not narrated in an open fight (outcomes there are earned with
  // dice), nor is anything here when a roll was asked for.
  if (!forcedMoveId && allowNoMove !== false) {
    // A reading that failed (the interpreter's fallback) is not an unsure one:
    // it goes to the confirm dialog, which says so.
    // A carried reading was routed already (routeReading's rows: an unsure
    // roll is offered there), so only a reading made here is held as unsure.
    const unsure = !carried && !interpretation.noMove && interpretation.confidence === "low" && !interpretation.fallback && !combatPosition;
    const { speakerActor, rollerActor } = rollerFor(speakerActorId);
    const verdict = (!interpretation.noMove && !interpretation.fallback && interpretation.moveId)
      ? checkMove(interpretation.moveId, situation, gateReadingOf(interpretation, narration), { stage: "read" }) : null;
    const refused = refusalOf(verdict);

    if (interpretation.noMove || unsure || refused) {
      const candidate = refused ? refused.offer : (unsure ? interpretation.moveId : null);
      // An offer with no reading behind it — the rows the sheet alone cannot
      // settle (an item to resupply, a device to repair) refuse it too
      // (`readAsNoMove`).
      const offerVerdict = typeof candidate === "string" && MOVES[candidate]
        ? checkMove(candidate, situation, { line: narration ?? "", readAsNoMove: interpretation.noMove === true }, { stage: "offer" })
        : null;
      // What is told: the reading's own refusal.
      const told = refused ?? null;
      return {
        interpretation, combatPosition, targetChoice: null, speakerActor, rollerActor,
        noMove: {
          rationale:     refused
            ? `${interpretation.rationale ? `${interpretation.rationale} ` : ""}(Cannot be made: ${refused.why} — narrated, with no ${moveDisplayName(refused.moveId)}.)`
            : (interpretation.rationale ?? ""),
          lowConfidence: unsure,
          offeredMove:   offerVerdict?.ok ? candidate : null,
          ...(told ? { refused: told } : {}),
        },
      };
    }
  }
  if (swearToConnection && interpretation?.moveId === "swear_an_iron_vow") {
    interpretation.swearToConnection = swearToConnection;
  }
  // A forced move whose stat is a choice rolls the one its narration's
  // approach fits — a stat-only interpretation — not its first listed
  // stat (issue #321 U04). No key keeps the listed stat. The reading states
  // the move's stakes too, as a typed line's does (issue #362 D11): read with
  // the scene the line follows and the roller's vehicles and companions,
  // which a stated miss is drawn from.
  const readStat = apiKey
    ? (text, moveId) => interpretMove(text, { campaignState, mischiefLevel: dial, apiKey, expectedMoveSlug: moveId,
      recentScene: getRecentSceneForReading(campaignState?.currentSessionId ?? null, campaignState),
      roller: speakerActorId ? (game.actors?.get?.(speakerActorId) ?? null) : null })
    : null;
  // A forced travel move that names no destination — a paced card's "Roll
  // Undertake an Expedition" after the scene set one up — reads it, with its
  // stat, from the line and the scene it follows: unread, the expedition was
  // "Expedition", for no place, and nothing charted or arrived anywhere
  // (issue #348 PT05, PT07). An Undertake an Expedition with one open
  // continues it, as it always has.
  // An offer's Roll carries the reading that offered it (issue #384, slice
  // 3): its stat, target and stakes are the line's, read once — no second
  // call. The gate below still asks: a target gone since is refused there.
  const offered = forcedMoveId && forced?.reading?.moveId === forcedMoveId ? forced.reading : null;
  if (offered) applyOfferReading(interpretation, offered);
  const readsDestination = !!(forcedMoveId && !offered && apiKey && !interpretation.moveTarget && !interpretation.moveTargetId
    && await travelDestinationUnread(interpretation.moveId));
  if (readsDestination) {
    await readForcedTravelDestination(interpretation, { interpret: readStat });
  } else if (forcedMoveId && !offered) {
    await enrichForcedMoveStat(interpretation, { interpret: readStat });
  }

  // Travel (issue #348 PT06, PT08). A Set a Course that names no destination
  // ("please set a course") goes to the one the scene established — the
  // uncharted destination recorded last (travel.js sceneDestination). One
  // whose destination is not a charted, known place is Undertake an
  // Expedition, on every Mischief setting: the confirm dialog and the move
  // card say why, and Cancel lets the player re-word it. Its stat is read
  // from the line, as a forced move's is.
  if (interpretation.moveId === "set_a_course" && !interpretation.moveTarget && !interpretation.moveTargetId) {
    const established = sceneDestination(campaignState);
    if (established) interpretation.moveTarget = established;
  }
  const { resolveCurrentLocationName } = pipelineHost();
  if (rerouteUnchartedCourse(interpretation, campaignState, { resolvePlace: resolveCurrentLocationName })) {
    await enrichForcedMoveStat(interpretation, { interpret: readStat });
  }

  // The gate, for every reading that goes on: its reroutes, and — for a
  // forced move or a roll that was asked for — its refusal. A scene-challenge
  // move (Face Danger / Secure an Advantage within a scene challenge — issue
  // #338 D2) with no challenge open is the ordinary move it varies, as is one
  // whose own challenge, named by id, has ended (PACED-VARIANT-ROLL-ENDED-
  // CHALLENGE); a Strike in a bad spot is a Clash. A hard refusal (nothing
  // for the move to act on) is not rolled and goes to no dialog: the caller
  // posts the not-rolled notice with its reason. A soft one (the sheet says
  // it would change nothing) rides the interpretation to the GM's confirm
  // dialog, whose Accept rolls it at the GM's word (D2). A typed line's
  // refusal was told above.
  const verdict = checkMove(interpretation.moveId, situation, gateReadingOf(interpretation, narration),
    { stage: "read", override: interpretation.gateOverride === true });
  if (verdict.ok && verdict.instead) {
    console.debug(`${MODULE_ID} | ${interpretation.moveId}: made as ${verdict.instead} (the move gate's reroute).`);
    // Its card says why (the eighth live round's "I Strike" rolled Clash unexplained).
    interpretation.rerouted = interpretation.rerouted ?? { from: interpretation.moveId, why: verdict.insteadWhy ?? null };
    interpretation.moveId   = verdict.instead;
    interpretation.moveName = moveDisplayName(verdict.instead);
  } else if (!verdict.ok) {
    const refusal = refusalOf(verdict);
    if (refusal.hard) {
      const { speakerActor, rollerActor } = rollerFor(speakerActorId);
      return { interpretation, combatPosition, targetChoice: null, speakerActor, rollerActor, refused: refusal };
    }
    interpretation.softRefusal = refusal;
  }

  // The miss stated before the roll is its price only for a move whose miss
  // pays one — the move the line is read as now (a forced move's reading, a
  // course rerouted to an expedition, a scene-challenge variant made the
  // ordinary move), whatever move its stakes were read for (issue #362
  // AC02). The Confirm dialog, a round's reading and the narrator's STAKES
  // block show the miss as the price on this alone (stakes.js stakesShown).
  // It is only ever taken away here: the setting was read with the stakes.
  if (interpretation.stakes?.priceStated && !missPaysPrice(interpretation.moveId)) {
    interpretation.stakes = { ...interpretation.stakes, priceStated: false };
  }

  if (interpretation.mischiefApplied) {
    // The aside plays on the gap between what the player SAID and the move
    // the Trickster chose — the narration, not the model's rationale
    // (issue #326 W50: the fight-reframe lines never fired).
    interpretation._mischiefAside = buildMischiefAside(
      narration ?? "",
      interpretation.moveId,
      interpretation.statUsed,
      dial
    );
  }

  // Take Decisive Action scores one fight's progress. With two or more
  // fights open and none named — a typed "I take decisive action", or a
  // combat card whose fight nothing named — it would score nothing: a
  // certain miss. Ask which fight instead of rolling; each pick posts the
  // move again with that fight's id (TDA-BUTTON-NO-TARGET). Strike and
  // Clash mark one fight's progress and Undertake an Expedition one
  // expedition's: unnamed among several, they made a phantom track (issue
  // #321 U16), so they ask too — a named destination is its own
  // expedition, or a new one.
  const whichTrackType =
    ["take_decisive_action", "strike", "clash"].includes(interpretation.moveId) ? "combat"
    : interpretation.moveId === "undertake_an_expedition" ? "expedition"
    : null;
  if (whichTrackType && !interpretation.moveTargetId) {
    const tracks = await listProgressTracks().catch(err => {
      console.warn(`${MODULE_ID} | which-${whichTrackType === "combat" ? "fight" : "expedition"} lookup failed:`, err?.message ?? err);
      return [];
    });
    const open   = tracks.filter(t => t.type === whichTrackType && !t.completed);
    const target = interpretation.moveTarget ?? null;
    const unresolved = whichTrackType === "combat"
      ? !selectCombatTrack(open, target)
      : !(typeof target === "string" && target.trim());
    if (open.length >= 2 && unresolved) {
      targetChoice = { kind: "track", trackType: whichTrackType, tracks: open };
    }
  }

  // The ROLLER's character (decisions.md → "Multiplayer attribution"):
  // the speaker resolved from the message. The first PC is the fallback
  // only where resolveSpeakerActorId leaves none and the move still runs —
  // no PC of the author's own at a one-PC (or empty) table; a PC-less
  // player at a table of several was told above (issue #326 D8).
  // One actor drives the ability scan, the stat substitution it offers,
  // and the stat values read below — scanning PC A's assets but reading
  // PC B's stats offered substitutions B doesn't have.
  const { speakerActor, rollerActor } = rollerFor(speakerActorId);

  // Fulfill Your Vow scores one vow's progress. Naming none while the
  // roller — or, holding none, the table — has several open, it scored
  // nothing: a certain miss. Ask which vow instead of rolling; each pick
  // posts the move again with that vow's copy, as the roller (issue #321
  // U02). A shared vow's copies are one vow (selectFulfilVow).
  if (interpretation.moveId === "fulfill_your_vow" && !interpretation.moveTargetId) {
    const { vow, choices, completed, forsaken } = selectFulfilVow(await readAllVows(speakerActorId), interpretation.moveTarget ?? null,
      { rollerActorId: rollerActor?.id ?? null });
    // It names a vow that is already fulfilled: nothing is rolled, and no
    // other vow is scored in its place (issue #325 W29).
    if (!vow && completed) {
      targetChoice = { kind: "vow-gone", forsaken: forsaken === true };
    } else if (!vow && choices.length >= 2) {
      targetChoice = { kind: "vow", vows: choices };
    }
  }

  // Forsake Your Vow clears a vow on every copy, and cannot be undone: the
  // roller's own (selectForsakeVow) — by name as Fulfill's, unnamed their one
  // open vow (a shared vow once); among several, or for a name none of theirs
  // answers to, it asks which, nothing cleared yet. The vow found rides the
  // interpretation, the copy the branch after the move clears (issue #345
  // AA16: two open copies table-wide cleared nothing behind "Vow cleared.";
  // AA49: a crewmate's exact-name vow beat the roller's whole-word one).
  if (interpretation.moveId === "forsake_your_vow" && !interpretation.moveTargetId) {
    const { vow, choices, completed, forsaken } = selectForsakeVow(await readAllVows(speakerActorId), interpretation.moveTarget ?? null,
      { rollerActorId: rollerActor?.id ?? null });
    if (vow) {
      interpretation.moveTargetId = vow.id;
      interpretation.moveTarget   = vow.name || (interpretation.moveTarget ?? null);
    } else if (completed) {
      targetChoice = { kind: "vow-gone", forsaken: forsaken === true };
    } else if (choices.length) {
      targetChoice = { kind: "vow", vows: choices, moveId: "forsake_your_vow" };
    }
  }

  // Continue a Legacy rolls each legacy track by name. Naming none, it
  // scored 0 — "progress (0 ticks)", a certain miss — and nothing on the
  // card said no track was found (issue #331 X63). Ask which track
  // instead of rolling: the card offers all three, each rolled once.
  if (interpretation.moveId === "continue_a_legacy" && !legacyTrackNamed(interpretation.moveTarget)) {
    const stored = game.settings.get(MODULE_ID, "campaignState") ?? campaignState;
    targetChoice = { kind: "legacy", tracks: legacyTrackScores(stored?.legacyTracks ?? {}) };
  }

  // A target to choose first: free-flow posts its card and stops here
  // (postTargetChoiceCard); a round's reading goes on, so its window shows
  // the pick beside the abilities.
  if (targetChoice && !gatherChoices) {
    return { interpretation, combatPosition, targetChoice, speakerActor, rollerActor };
  }

  // Scan the character's assets + the command vehicle's modules for
  // abilities that apply to the chosen move. Surfaced on the
  // confirmation dialog as opt-in checkboxes — accepted abilities
  // add their +N to interpretation.adds before the dice are rolled.
  // An Aid Your Ally's are also those of the move it is made as (issue #345
  // AA11) — Gain Ground while a fight is open, as it is rolled.
  const commandShipForScan      = getCommandVehicleActor(campaignState);
  const inFight = await aidMadeInFight(interpretation.moveId);
  const applicableAbilities = await scanForApplicableAbilities({
    moveId:           interpretation.moveId,
    moveName:         interpretation.moveName,
    narration,
    characterActor:   rollerActor,
    commandShipActor: commandShipForScan,
    apiKey,
    inFight,
  }).catch(err => {
    console.warn(`${MODULE_ID} | ability scan failed:`, err);
    return [];
  });
  interpretation.applicableAbilities = applicableAbilities;

  // Extract structured consequence riders from the applicable abilities now
  // (pre-roll, during the confirm-dialog wait) so they're ready to apply the
  // instant the outcome is known. No key / nothing applicable → []; the
  // post-roll step then no-ops and the ability text is just surfaced.
  interpretation.extractedRiders =
    (game.settings.get(MODULE_ID, "riders.autoApply") !== false && applicableAbilities.length)
      ? await extractRiders({
          abilities: applicableAbilities,
          moveName:  interpretation.moveName,
          apiKey,
          inFight,
        }).catch(err => {
          console.warn(`${MODULE_ID} | rider extraction failed:`, err?.message ?? err);
          return [];
        })
      : [];
  // An ability with effects on the outcome is pre-checked on the confirm, as
  // one with an add is: its box is whether it applies this turn, and an
  // unchecked one's riders do not fire (RIDERS-IGNORE-UNCHECKED).
  const withRiders = new Set((interpretation.extractedRiders ?? []).filter(e => e?.riders?.length).map(e => e.key));
  if (withRiders.size) {
    interpretation.applicableAbilities = applicableAbilities.map(a => (withRiders.has(a?.key) ? { ...a, hasRiders: true } : a));
  }

  // The vehicle or companion a stated miss damages is named where the stakes
  // are shown — the Confirm dialog, a round's reading — when the price is
  // known to land on it: they showed "Withstand Damage −1" alone, the target
  // resolved only at the roll (issue #364 STATED-TARGET-NOT-SHOWN). Last: an
  // ability that may swap the stat for a vehicle's or companion's own track
  // decides it too.
  nameStatedSufferTarget(rollerActor, interpretation);

  return { interpretation, combatPosition, targetChoice, speakerActor, rollerActor };
}

/**
 * Post the card a free-flow line gets in place of its roll when readMove
 * found it needs a target first: "Which fight?" / "Which expedition?",
 * "Which vow?", "Which legacy track?", or that the vow it named is already
 * fulfilled. Nothing is rolled.
 *
 * @param {{ interpretation: Object, targetChoice: Object, rollerActor: Actor|null }} read
 * @param {{ narration: string, speakerActorId: string|null }} ctx
 */
export async function postTargetChoiceCard(read, { narration, speakerActorId }) {
  const { postWhichFightCard, postWhichVowCard, postWhichLegacyCard, postTrackGoneCard } = pipelineHost();
  const { interpretation, targetChoice, rollerActor } = read;
  if (targetChoice?.kind === "track") {
    const whichTrackType = targetChoice.trackType;
    await postWhichFightCard({
      moveId:    interpretation.moveId,
      moveName:  interpretation.moveName,
      narration,
      actorId:   speakerActorId ?? null,
      fights:    targetChoice.tracks,
      trackType: whichTrackType,
    }).catch(err =>
      console.warn(`${MODULE_ID} | which-${whichTrackType === "combat" ? "fight" : "expedition"} card failed:`, err?.message ?? err));
  } else if (targetChoice?.kind === "vow-gone") {
    await postTrackGoneCard(interpretation).catch(err =>
      console.warn(`${MODULE_ID} | track-gone card failed:`, err?.message ?? err));
  } else if (targetChoice?.kind === "vow") {
    await postWhichVowCard({ narration, actorId: rollerActor?.id ?? null, vows: targetChoice.vows,
      moveId: targetChoice.moveId ?? "fulfill_your_vow" }).catch(err =>
      console.warn(`${MODULE_ID} | which-vow card failed:`, err?.message ?? err));
  } else if (targetChoice?.kind === "legacy") {
    await postWhichLegacyCard({
      narration, actorId: rollerActor?.id ?? null, tracks: targetChoice.tracks,
    }).catch(err => console.warn(`${MODULE_ID} | which-legacy card failed:`, err?.message ?? err));
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Stage 1, for a Batch Mode round — read a submission into a stored reading
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Read a round entry's action on Submit (issue #340): the pacing decision
 * first — readings ignore `!roll` (the window has "Roll a move instead"),
 * `!pace` overrides still apply — then, for a move, readMove gathering its
 * target choice beside the abilities. Runs on the canonical GM, on its key,
 * outside the GM relay queue (it makes Claude calls).
 *
 * The reading is what the player's window shows and confirms, and what
 * rollMove rolls from when the round resolves — stored on the round, so it is
 * plain JSON.
 *
 * @param {Object} args
 * @param {string} args.text — the player's action
 * @param {string} args.speakerActorId — their PC
 * @param {Object} args.campaignState — a working copy
 * @param {string|null} args.apiKey
 * @param {*} args.dial — the Mischief dial
 * @param {{ move?: boolean, moveId?: string|null, moveTargetId?: string|null, forced?: Object|null }|null} [args.readAs]
 *   read as a move ("Roll a move instead"), as the move named ("Roll ⟨move⟩"
 *   — with the challenge the classifier named for it, by id), or as a card
 *   button's forced move
 * @returns {Promise<Object>} the reading
 */
export async function readAction({ text, speakerActorId, campaignState, apiKey, dial, readAs = null }) {
  const forced = readAs?.forced?.moveId
    ? readAs.forced
    : (readAs?.moveId ? { moveId: readAs.moveId, moveTargetId: readAs.moveTargetId ?? null } : null);
  const speakerName = (speakerActorId ? game.actors?.get(speakerActorId)?.name : null) ?? null;
  // The line reader's reading of a line it routed to a roll, carried to readMove (issue #384, slice 2).
  let reading = null;
  let pacing = null;
  if (!readAs?.move) {
    pacing = await decidePacing({
      playerText: text, campaignState, character: speakerName ? { name: speakerName, actorId: speakerActorId ?? null } : null,
      // A round is its own pacing (D12): no density window for its reading.
      apiKey, ignoreForceMove: true, round: [],
    });
    // None when nothing read it: pacing off, or a failed reading (readMove reads it then).
    if (pacing.runMove && pacing.reading?.interpretation && !pacing.reading.failed) reading = pacing.reading;
    if (!pacing.runMove) {
      // The offer is the reader's alone — no narration exists yet to
      // reconcile it with — and never a social move against a fellow PC
      // (finding G, suppressPcDirectedSocialMove).
      const suggestedMove = suppressPcDirectedSocialMove(pacing.suggestedMove ?? null, text, speakerName);
      return {
        kind:              READING_KIND.NARRATIVE,
        suggestedMove:     suggestedMove ?? null,
        suggestedTargetId: suggestedMove ? (pacing.suggestedTargetId ?? null) : null,
        // The move the line was read as could not be made (the gate): the
        // window shows why, and the round's narration is told it is not so.
        ...(pacing.refused ? { refused: pacing.refused } : {}),
      };
    }
  }
  const read = await readMove({
    narration: text, speakerActorId, campaignState, apiKey, dial,
    forced: forced ? { moveId: forced.moveId, moveTarget: forced.moveTarget ?? null, moveTargetId: forced.moveTargetId ?? null,
      ...(forced.fromWaypoint === true ? { fromWaypoint: true } : {}) } : null,
    swearToConnection: forced?.swearToConnection ?? null,
    gatherChoices: true,
    reading,
    // "Roll a move instead" asked for a roll: the line is read as a move. So
    // is every line with pacing switched off, as free-flow reads it (index.js;
    // decisions.md "Issue #354" P2-01) — a round's reading could still come
    // back "No roll needed" there (issue #362 AC68).
    allowNoMove: !readAs?.move && !pacing?.pacingDisabled,
  });
  // The interpreter read no move in it (issue #354 P2-01): a narrative
  // reading, as the classifier's own is — the window's "Roll a move instead"
  // and "Roll ⟨move⟩" stay. Never a social move against a fellow PC.
  if (read.noMove) {
    const suggestedMove = suppressPcDirectedSocialMove(read.noMove.offeredMove, text, speakerName);
    return { kind: READING_KIND.NARRATIVE, suggestedMove: suggestedMove ?? null, suggestedTargetId: null,
      ...(read.noMove.refused ? { refused: read.noMove.refused } : {}) };
  }
  // A move the gate refuses — hard, or soft: a round has no GM's confirm to
  // roll it at the GM's word, so a soft refusal is final for the round (the GM
  // can make the move after it) — is a narrative reading, told why.
  const refused = read.refused ?? read.interpretation?.softRefusal ?? null;
  if (refused) {
    const suggestedMove = suppressPcDirectedSocialMove(refused.offer ?? null, text, speakerName);
    return { kind: READING_KIND.NARRATIVE, suggestedMove: suggestedMove ?? null, suggestedTargetId: null, refused };
  }
  return readingFromMove(read, { forced });
}

/**
 * A readMove result as a stored reading: what the window shows (the move,
 * stat, rationale, Mischief aside, abilities, stat substitutions, target
 * choices) and the interpretation the roll starts from. Not the pacing
 * decision, nor the roller's position as read: nothing read either — the
 * roll reads the position when it is made, later than the reading (issue
 * #345 AA41).
 *
 * @param {Object} read — readMove's result
 * @param {{ forced?: Object|null }} [opts]
 * @returns {Object}
 */
function readingFromMove(read, { forced = null } = {}) {
  const interpretation = jsonCopy(read.interpretation ?? {});
  const abilities = Array.isArray(interpretation.applicableAbilities) ? interpretation.applicableAbilities : [];
  const statOptions = [...new Set(abilities
    .map(a => (typeof a.statReplacement === "string" ? a.statReplacement : ""))
    .filter(Boolean))];
  // `blocked`: a closed vow it names — "vow-forsaken" when that vow was
  // forsaken, so the refusal does not say it was fulfilled
  // (ROUND-VOW-GONE-SAYS-FULFILLED).
  return {
    kind:           READING_KIND.MOVE,
    moveId:         interpretation.moveId ?? null,
    moveName:       interpretation.moveName ?? (interpretation.moveId ? moveDisplayName(interpretation.moveId) : null),
    statUsed:       interpretation.statUsed ?? null,
    rationale:      interpretation.rationale ?? "",
    mischiefAside:  interpretation._mischiefAside ?? "",
    // What a hit gets and a miss costs, before the roll (issue #353 R1).
    stakes:         interpretation.stakes ?? null,
    abilities,
    statOptions,
    targetChoices:  targetOptionsFrom(read.targetChoice),
    blocked:        read.targetChoice?.kind === "vow-gone" ? (read.targetChoice.forsaken ? "vow-forsaken" : "vow-gone") : null,
    forced: forced ? {
      tokenDragSetCourse:     forced.tokenDragSetCourse ?? null,
      incitingSwearMessageId: forced.incitingSwearMessageId ?? null,
    } : null,
    interpretation,
  };
}

/**
 * readMove's target choice as the window's pick: which fight or expedition,
 * which vow, which legacy track — each option by the id the roll names it by.
 *
 * @param {Object|null} choice — readMove's `targetChoice`
 * @returns {{ kind: string, trackType?: string, prompt: string, options: Array<{ id: string, label: string, detail: string }> }|null}
 */
function targetOptionsFrom(choice) {
  const boxes = (ticks) => `${Math.floor(Number(ticks ?? 0) / 4)}/10 boxes`;
  const rank  = (r) => String(rankName(r)).replace(/^\w/, c => c.toUpperCase());
  if (choice?.kind === "track") {
    const expedition = choice.trackType === "expedition";
    return {
      kind: "track", trackType: choice.trackType,
      prompt: expedition ? "Which expedition?" : "Which fight?",
      options: (choice.tracks ?? []).map(t => ({
        id: t.id, label: t.label ?? (expedition ? "Expedition" : "Combat"),
        detail: `${rank(t.rank ?? "dangerous")}, ${boxes(t.ticks)}`,
      })),
    };
  }
  if (choice?.kind === "vow") {
    return {
      kind: "vow", prompt: "Which vow?",
      options: (choice.vows ?? []).map(v => ({ id: v.id, label: v.name || "Vow", detail: `${rank(v.rank)}, ${boxes(v.ticks)}` })),
    };
  }
  if (choice?.kind === "legacy") {
    return {
      kind: "legacy", prompt: "Which legacy track?",
      options: (choice.tracks ?? []).map(t => ({ id: t.track, label: t.label, detail: `${boxes(t.ticks)}${t.cleared ? " (cleared)" : ""}` })),
    };
  }
  return null;
}

/**
 * The choices a reading not yet confirmed is rolled with ("used as read",
 * when a GM sends the round now): what the confirm dialog pre-checks — the
 * abilities that add to the roll, swap its stat or carry effects on the
 * outcome (`hasRiders`) — the listed stat kept, and no target.
 *
 * @param {Object} reading
 * @returns {{ abilityIds: string[], statReplacement: null, targetId: null }}
 */
export function defaultChoices(reading) {
  const abilities = Array.isArray(reading?.abilities) ? reading.abilities : [];
  return {
    abilityIds: abilities.filter(a => Number(a.adds ?? 0) > 0 || (typeof a.statReplacement === "string" && a.statReplacement) || a.hasRiders === true).map(a => a.key),
    statReplacement: null,
    targetId: null,
  };
}

/**
 * Stage 2 for a round — the player's confirm in their window, as the confirm
 * dialog applies it: the checked abilities' adds, a stat substitution a
 * checked ability offers, and the picked target, on a fresh copy of the
 * reading's interpretation (src/ui/settingsPanel.js MoveConfirmDialog).
 *
 * @param {Object} reading
 * @param {{ abilityIds?: string[], statReplacement?: string|null, statAssetId?: string, targetId?: string|null }} choices — validated (round.js validateChoices)
 * @returns {Object} the interpretation rollMove takes
 */
export function interpretationForRoll(reading, choices) {
  const interpretation = jsonCopy(reading?.interpretation ?? {});
  const offered = new Map((Array.isArray(reading?.abilities) ? reading.abilities : []).map(a => [a.key, a]));
  const chosen = (choices?.abilityIds ?? []).map(k => offered.get(k)).filter(Boolean);
  interpretation.appliedAbilityAdds = chosen.reduce((sum, a) => {
    const n = Number(a.adds ?? 0);
    return Number.isFinite(n) && n > 0 ? sum + n : sum;
  }, 0);
  interpretation.appliedAbilityKeys = chosen.map(a => a.key);
  const stat = typeof choices?.statReplacement === "string" ? choices.statReplacement : "";
  interpretation.appliedStatReplacement = stat && chosen.some(a => a.statReplacement === stat) ? stat : null;
  // The asset the window's radio picked when two offer that substitution, as
  // the confirm dialog stores it (appliedStatAssetId — substitutingAssetId
  // reads it): the round rolled the healthiest companion (issue #362 AC61).
  const assetId = interpretation.appliedStatReplacement && typeof choices?.statAssetId === "string" ? choices.statAssetId : null;
  if (assetId && chosen.some(a => a.statReplacement === stat && a.assetId === assetId)) interpretation.appliedStatAssetId = assetId;
  const option = (reading?.targetChoices?.options ?? []).find(o => o.id === choices?.targetId) ?? null;
  if (option) {
    interpretation.moveTarget = option.label;
    if (reading.targetChoices.kind !== "legacy") interpretation.moveTargetId = option.id;
  }
  return interpretation;
}

/** A JSON-safe deep copy (a reading is stored on a world setting). */
function jsonCopy(value) {
  return JSON.parse(JSON.stringify(value ?? null));
}

/**
 * The roller's asset whose checked ability offered the stat substitution the
 * confirm chose — the Snub Fighter of "you may roll +integrity", the Survey
 * Bot of "roll +its health" — or null when none, or several, did (issue #345
 * AA10). A command vehicle module's is not the roller's (its "+integrity" is
 * the command vehicle's).
 *
 * @param {Object} interpretation — confirmed: `applicableAbilities`, `appliedAbilityKeys`
 * @param {string} stat — the substituted stat
 * @returns {string|null}
 */
function substitutingAssetId(interpretation, stat) {
  const keys = new Set(Array.isArray(interpretation?.appliedAbilityKeys) ? interpretation.appliedAbilityKeys : []);
  const ids = new Set((Array.isArray(interpretation?.applicableAbilities) ? interpretation.applicableAbilities : [])
    .filter(a => keys.has(a?.key) && a.statReplacement === stat && a.source === "character" && a.assetId)
    .map(a => a.assetId));
  // Two offered it: the one the confirm's radio named (COMPANION-TRIGGER-SWAP-UNCUED).
  const picked = typeof interpretation?.appliedStatAssetId === "string" ? interpretation.appliedStatAssetId : null;
  if (picked && ids.has(picked)) return picked;
  return ids.size === 1 ? [...ids][0] : null;
}

/**
 * Is this move an Aid Your Ally made while a fight is open? It is then made as
 * Gain Ground, else as Secure an Advantage (issue #325 W17) — how it is
 * resolved, and the move whose asset abilities apply to it (issue #345 AA11).
 * False for any other move (no track is read).
 *
 * @param {string|null} moveId
 * @returns {Promise<boolean>}
 */
async function aidMadeInFight(moveId) {
  if (moveId !== "aid_your_ally") return false;
  return (await listProgressTracks().catch(() => [])).some(t => t.type === "combat" && !t.completed);
}

// ─────────────────────────────────────────────────────────────────────────────
// Stage 3 — roll the move
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Roll a confirmed move and apply its outcome: the confirm's ability adds and
 * stat substitution, the move gate (a move that cannot be made is not rolled), the stat
 * and progress enrichment, the adds owed (Take a Break, the roller's +1, a bond), the dice,
 * the outcome's effects, the per-move branches, a Pay the Price, the
 * narrator's relevance (with the GM's clarification dialog when it asks), the
 * move result card, and what follows that card — the cards that say what the
 * roll caused (`afterMoveCard`, rollAndApply). Canonical GM, under the move
 * lock.
 *
 * @param {Object} args
 * @param {Object} args.interpretation — confirmed (confirmInterpretation, or applyConfirmChoices)
 * @param {Object} args.campaignState — the working copy (legacy ticks and a revealed site ride it to the record)
 * @param {string|null} args.speakerActorId
 * @param {string} args.narration — the player's line
 * @param {*} [args.combatPosition] — the roller's position as read; undefined reads it now
 * @param {Object|null} [args.tokenDragSetCourse]
 * @param {string|null} [args.incitingSwearMessageId] — an inciting "⚔ Swear this vow" card
 * @param {Object|null} [args.cardFlags] — more flags for the result card (a round's entry: its round and player)
 * @param {boolean} [args.holdForUpgrade] — free-flow play (issue #354 P2-10): a result whose card offers
 *   Burn Momentum or Improve Result is held — its Pay the Price is not paid and it is not narrated until
 *   the roller burns, improves or keeps it (heldResult.js). The card carries what the wait needs
 *   (`awaitingUpgrade`), and `held` comes back true: the caller records the move and does not narrate it.
 * @returns {Promise<{ refused: string, refusedReason: string, refusal: Object }|{ refused: null, resolution: Object, interpretation: Object,
 *   relevance: Object, moveTargets: Object, burnState: Object|null, improveState: Object|null,
 *   moveResultMessage: ChatMessage|null, rollerActor: Actor|null, speakerActorId: string|null, held: boolean }>}
 */
export async function rollMove(args) {
  // What follows the move's roll card (rollAndApply): the cards that say what
  // the roll caused, and the payoffs and prices that post cards of their own.
  // Their effects have landed — or, for a price, are owed — whatever stops the
  // roll before or at its card (a refused card, a throw), so what is left is
  // posted on the way out. Each is taken off the list as it runs: none twice.
  const afterMoveCard = [];
  try {
    return await rollAndApply(args, afterMoveCard);
  } finally {
    await postAfterMoveCard(afterMoveCard);
  }
}

/**
 * Run what follows a move's roll card, in the order it was added, each once.
 * Never throws: each step reports its own failure.
 *
 * @param {Array<() => Promise<*>>} afterMoveCard — emptied as it runs
 * @returns {Promise<void>}
 */
async function postAfterMoveCard(afterMoveCard) {
  while (afterMoveCard.length) {
    const post = afterMoveCard.shift();
    try {
      await post();
    } catch (err) {
      console.warn(`${MODULE_ID} | a card that follows the move's roll card failed:`, err?.message ?? err);
    }
  }
}

/**
 * rollMove's stage. `afterMoveCard` is the caller's list of what follows the
 * roll card: this adds to it and runs it once that card is on the table.
 *
 * A card that says what a roll caused stands below the roll's own card. Posted
 * as each effect landed, they stood above it — "Pay the Price" over the
 * Gather Information miss it was the price of, "Combat progress" over the
 * Clash, "Fight over" and the victory card over the Take Decisive Action, the
 * vow's "marked completed", its reward note and "Vow Fulfilled" over the
 * Fulfill Your Vow — and a reader takes the top card for the cause (the long
 * haul's third live run, a12, a38, a40, a64). The effects still land where
 * they did; what moves is the posting, and with it a payoff or a price whose
 * own function posts its cards (a won fight's, a fulfilled vow's, a miss's
 * Pay the Price that no upgrade can undo, Take Decisive Action's cost).
 */
async function rollAndApply({
  interpretation, campaignState, speakerActorId, narration,
  combatPosition = undefined, tokenDragSetCourse = null, incitingSwearMessageId = null,
  cardFlags = null, onDiceRolled = null, resolutionId = null, holdForUpgrade = false,
}, afterMoveCard) {
  const {
    applyOutcomeEffects, addLegacyTicks, applyReachMilestone,
    postForgeABondCard, postExpeditionFinishCard, noteUnsavedOnCopy, postSceneFinishCard,
    postRecommitOfferCard, postVowRecommitOfferCard, postBondRecommitOfferCard,
    resolveVowItemCopies, completeVowItemByName, postFulfillVowCard, payFulfilledVowNative,
    postForsakeVowCard, postDecisiveActionCostCard, postMovePayThePriceCard, postMoveResult,
    resolveCurrentLocationName,
  } = pipelineHost();
  const { speakerActor, rollerActor } = rollerFor(speakerActorId);
  // A result of the roller's still held for Burn / Improve / Keep is kept
  // before this move: an upgrade belongs to the move being made, and this
  // one closes it (closeUpgradesForLaterMove, issue #326 D4) — kept first, its
  // price and its narration come before this move's, whoever typed the line
  // (issue #362 D5; it was kept after this move was narrated, un-awaited).
  // The roller's own line kept it already (index.js onMessage); a round keeps
  // its entries' first (batch/driver.js rollRound). Canonical GM.
  await keepHeldResultsOf(rollerActor?.id ?? null).catch(err =>
    console.warn(`${MODULE_ID} | a result held for its roller's choice could not be kept before their next move:`, err?.message ?? err));
  if (combatPosition === undefined) {
    combatPosition = await getActiveCombatPosition(speakerActorId ?? getPlayerActors()[0]?.id ?? null);
  }

  // The move gate at the dice — the authority (overhaul 4, contracts/gate.js):
  // every roll, free-flow, a forced move and a Batch Mode round's entry, which
  // is rolled after it was read (an earlier entry can have ended its track,
  // healed its patient, bonded its connection). Before anything is applied
  // and before any +1 is claimed: a move that is not rolled pays no add, and
  // the +1s go on the next action roll made (issue #331 X17). Heal's patient
  // is resolved first (pure — issue #325 W04): the care is checked for them.
  //
  // A refusal comes back with its reason (`refusal`): free-flow posts the
  // not-rolled notice (index.js), a round its refused card and the entry's
  // narration input (batch/driver.js). It replaces the "not rolled" guards
  // for a track named by id that has ended (issue #306 R06, #321 U02), a
  // finished fight's Battle (issue #325 W11), a second Finish the Scene
  // (issue #342 Z07), a forge on a connection severed, removed or bonded
  // (issue #345 AA50, FORGE-NAMED-BONDED-SCORED) — and adds what they never
  // covered: a combat move with no fight (D6 — its marks made one), a
  // connection's move with someone who is no connection of the roller's.
  // Its reroutes are applied as they always were: a scene-challenge variant
  // whose challenge is not open (or whose own, named by id, has ended) is the
  // ordinary move it varies (issue #338 D2, #342 Z39,
  // PACED-VARIANT-ROLL-ENDED-CHALLENGE); a Strike in a bad spot is a Clash.
  // A soft refusal the GM accepted on the confirm dialog (`gateOverride`) is
  // rolled, and the move card and its narration say so (`gateNote`).
  resolveHealPatient(interpretation, rollerActor, { players: getPlayerActors() });
  {
    const situation = await readMoveSituation(rollerActor, { campaignState });
    const verdict = checkMove(interpretation.moveId, situation, gateReadingOf(interpretation, narration),
      { stage: "roll", override: interpretation.gateOverride === true });
    if (!verdict.ok) {
      console.debug(`${MODULE_ID} | ${interpretation.moveId} not rolled — the move gate: ${verdict.code} (${verdict.why}).`);
      return { refused: verdict.code, refusedReason: verdict.why, refusal: refusalOf(verdict) };
    }
    if (verdict.instead) {
      console.debug(`${MODULE_ID} | ${interpretation.moveId}: rolled as ${verdict.instead} (the move gate's reroute).`);
      interpretation.rerouted = interpretation.rerouted ?? { from: interpretation.moveId, why: verdict.insteadWhy ?? null };
      interpretation.moveId   = verdict.instead;
      interpretation.moveName = moveDisplayName(verdict.instead);
    }
    if (verdict.note) interpretation.gateNote = verdict.note;
  }

  // Apply opt-in adds from abilities the player kept checked in the
  // dialog. confirmInterpretation mutates interpretation.appliedAbilityAdds.
  const abilityAdds = Number(interpretation.appliedAbilityAdds ?? 0);
  if (abilityAdds > 0) {
    interpretation.adds = (interpretation.adds ?? 0) + abilityAdds;
  }

  // Stat substitution — when an asset ability (e.g. Empath's
  // "roll +heart in place of the listed stat") was offered AND the
  // player picked it on the confirm dialog, swap the move stat
  // before stat-value enrichment reads the actor sheet. The dialog
  // has already gated the value to one of the offered stats.
  const subStat = typeof interpretation.appliedStatReplacement === 'string'
    ? interpretation.appliedStatReplacement.trim()
    : '';
  if (subStat) {
    interpretation.statSubstitutedFrom = interpretation.statUsed;
    interpretation.statUsed = subStat;
    // The roller's asset whose checked ability offered it: a vehicle's
    // "+integrity" or a companion's "+its health" is that asset's own track
    // (statEnrichment — issue #345 AA10).
    interpretation.statSubstitutedAssetId = substitutingAssetId(interpretation, subStat);
  }

  // Fill in statValue from the speaker's character sheet. The
  // interpreter system prompt explicitly tells the model to leave
  // statValue at 0 and have the calling code fill it in (see
  // interpreter.js line 149); pre-this-fix nothing did, so every
  // action move resolved as actionDie + 0 + adds — players saw
  // "+iron (0)" and "Action: 6 + 0 = 6" on every chat card.
  enrichInterpretationStatValue(rollerActor, interpretation, campaignState);
  // The vehicle or companion the stated miss's suffer move names — the
  // roller's own asset, by its name: a move rolled on an action stat has no
  // target of its own for its price to land on (issue #364
  // ACTION-STAT-VEHICLE-PRICE-NO-TARGET).
  resolveStatedSufferTarget(rollerActor, interpretation);
  // …and its name beside the stated cost, as the dialog showed it, re-read
  // against the roller's assets as they are now: the stakes the narrator is
  // given name no asset the price will not land on (issue #364
  // STATED-TARGET-NOT-SHOWN).
  nameStatedSufferTarget(rollerActor, interpretation);

  // Progress moves score from live module data (combat/expedition journal
  // tracks, actor vow Items, connection records) — the fix for pipeline
  // progress rolls always resolving at score 0 (nothing ever copied a
  // track's ticks into statValue, so Take Decisive Action and the victory
  // card's Attempt to Fulfill could never hit). Also returns the resolved
  // combat track's own position for the TDA downgrade below. No-op for
  // action moves.
  // The active connection records, each with its host Actor id (the
  // `connectionIds` entry the write helpers take) as `__hostId`.
  const listConnections = async () => {
    const conn = await import("../entities/connection.js");
    return (campaignState.connectionIds ?? [])
      .map(hostId => { const c = conn.getConnection(hostId); return c ? { ...c, __hostId: hostId } : null; })
      .filter(Boolean);
  };
  const tickInfo = await enrichProgressTicks(interpretation, {
    listTracks: () => listProgressTracks(),
    readAllVows: () => readAllVows(speakerActorId),
    // The crew's shared legacy tracks as they stand (Overcome
    // Destruction, Continue a Legacy — issue #330 D6).
    readLegacyTracks: async () => (game.settings.get(MODULE_ID, "campaignState") ?? campaignState)?.legacyTracks ?? {},
    rollerActorId: rollerActor?.id ?? null,
    listConnections,
  }).catch(err => {
    console.warn(`${MODULE_ID} | progress tick enrichment failed:`, err?.message ?? err);
    return null;
  });

  // Develop Your Relationship with a bonded connection is a roll +rank: the
  // connection is resolved before the dice and its rank is the stat (issue
  // #314 Q06 — the schema lists no stat, so a bonded development rolled +0
  // where `!bond` rolled +rank). The develop branch below marks the
  // connection resolved here, by its id.
  await enrichBondedDevelop(interpretation, { listConnections }).catch(err => {
    console.warn(`${MODULE_ID} | bonded develop enrichment failed:`, err?.message ?? err);
    return null;
  });

  // Who the line implies, asked before the dice (issue #347 D1). A hybrid
  // move whose line implies someone it does not name — "I slip past him" —
  // asks the GM "Who are you interacting with?". Asked after the roll, the
  // prompt held the move lock with the dice rolled and their effects and
  // price applied, and no result card, narration or record until it was
  // answered: every other move at the table was refused meanwhile, and a
  // reload left the move half-applied. Asked here, the move has done nothing
  // yet — the confirm step's place, where decisions.md accepts a dialog
  // holding the lock. Closing it is "No specific entity" and the move goes
  // on. The classification is kept for the read after the roll (one call);
  // the GM's pick stands whatever the outcome, a miss included.
  const relevanceText = interpretation.playerNarration ?? narration;
  const classificationCache = {};
  const preRollRelevance = await resolveRelevance(relevanceText, interpretation.moveId, null, campaignState, { classificationCache })
    .catch(err => {
      console.warn(`${MODULE_ID} | relevance resolver failed before the roll:`, err);
      return null;
    });
  const clarification = preRollRelevance?.needsClarification
    ? await ClarificationDialog.prompt(campaignState, preRollRelevance)
    : null;

  // Take a Break → "Move on": a single-use +1 on the next action roll (not
  // a progress move). Claimed on the stored campaignState before it is added
  // — a refused claim adds nothing and leaves it pending, so it is never
  // added to two rolls (issue #342 Z52) — and dropped from the working copy.
  // Taken after the enrichment, on the roll kind it resolved: a bonded
  // Develop Your Relationship (no roll by its data) rolls +rank and takes the
  // +1 (issue #326 W48 — it was taken by the next roll after it).
  const rollKind = interpretation.rollKind ?? null;
  const breakAdd = await consumeNextMoveAdd(campaignState, interpretation.moveId, { rollKind });
  if (breakAdd > 0) {
    interpretation.adds = (interpretation.adds ?? 0) + breakAdd;
  }
  // "+1 on your next move" the roller earned (Secure an Advantage, Gain
  // Ground): their own, on their next action roll — claimed on the store
  // first, so a refused claim adds nothing (issue #322 V02).
  const bonusAdd = await consumeNextMoveBonus(campaignState, rollerActor?.id ?? null, interpretation.moveId, { rollKind });
  if (bonusAdd > 0) {
    interpretation.adds = (interpretation.adds ?? 0) + bonusAdd;
  }
  // Heal's patient was resolved before the gate (above): the recovery card
  // checks and heals them, not the healer (issue #325 W04).
  // Aid Your Ally: the ally whose benefits a hit is (issue #325 W17).
  resolveAidedAlly(interpretation, rollerActor, { players: getPlayerActors() });
  // A bonded Test Your Relationship adds +1; a vow sworn to a connection
  // +1, to a bonded one +2 (issue #325 W18) — the roller's own connection,
  // their bond Item (overhaul 4).
  let rollerConnections = null;
  try { rollerConnections = rollerActor ? readConnections(rollerActor) : null; } catch { rollerConnections = null; }
  const bondAdd = await enrichBondAdds(interpretation, { listConnections, rollerConnections }).catch(err => {
    console.warn(`${MODULE_ID} | bond add enrichment failed:`, err?.message ?? err);
    return 0;
  });
  if (bondAdd > 0) interpretation.adds = (interpretation.adds ?? 0) + bondAdd;

  // Take Decisive Action — the resolver applies the bad-spot downgrade
  // (play kit p. 5). Prefer the scored fight's position for the roller —
  // their own there, else the fight's (enrichProgressTicks; exact even
  // with several open fights, where getActiveCombatPosition can return
  // null); fall back to the position resolved at the top of this block.
  // resolveMove gates the downgrade on moveId, so passing a position for
  // every move is safe (no-op for non-TDA moves).
  const resolvedPosition =
    (interpretation.moveId === "take_decisive_action" && tickInfo?.combatState)
      ? tickInfo.combatState
      : combatPosition;
  // Site-aware waypoint seeds (SITE-WAYPOINT-BLIND): when the crew's
  // current location is a vault or derelict, explore_a_waypoint rolls
  // that site's canonical interior tables.
  const currentSite = getCurrentSiteKind(campaignState);
  // The roller's momentum as the dice are rolled: negative and matching the
  // action die, it cancels the die (resolver cancelsActionDie). Never read,
  // a -3 momentum never cancelled a 3 (issue #311 P01).
  const momentum = rollerActor ? readMomentumState(rollerActor).value : null;
  // Aid Your Ally resolves as Gain Ground while a fight is open, else as
  // Secure an Advantage (issue #325 W17).
  const inFight = await aidMadeInFight(interpretation.moveId);
  // Whether the roller saw the stakes before this roll (issue #404,
  // STAKES-NEVER-SHOWN): the price's card and the narrator say so only then.
  if (interpretation.stakes && typeof interpretation.stakes === "object") {
    interpretation.stakes = { ...interpretation.stakes, seen: stakesSeenByRoller(rollerActor, { round: !!cardFlags?.roundId }) };
  }
  const resolution = resolveMove(interpretation, campaignState, { combatPosition: resolvedPosition, currentSite, momentum, inFight });
  // The dice are rolled: a failure from here on is not "not rolled" — a card
  // button's press is not handed back (index.js, issue #347 AB06), and a
  // Batch Mode round stamps its entry rolling (driver.js rollEntry). Awaited
  // before anything is applied: a refused stamp stops the move here, with
  // nothing applied (ROUND-ENTRY-THROW-BEFORE-DICE).
  await onDiceRolled?.();
  // resolveMove leaves the id to its caller. The move card's Burn / Improve
  // flags and the narration card both carry it, and superseding the
  // original narration after an upgrade finds that card by it — with no id
  // the struck-through pre-burn prose was never struck and kept reaching
  // the narrator's recent-narration ring (issue #300 F02).
  // A Batch Mode round names it before the roll begins (issue #347 AB20).
  resolution._id = resolutionId ?? foundry.utils.randomID();
  // A Set a Course read as Undertake an Expedition: the move card says why
  // (issue #348 PT06; readMove).
  if (interpretation.courseRerouted) resolution.courseRerouted = interpretation.courseRerouted;
  // A move the gate made as another (a Strike in a bad spot is a Clash): its card says so, and why.
  if (interpretation.rerouted?.from && interpretation.rerouted.from !== resolution.moveId) resolution.rerouted = interpretation.rerouted;
  // A soft refusal the GM rolled anyway: the move card and the narration say
  // so (index.js postMoveResult; obligations.js TELL [overridden]).
  if (interpretation.gateNote) resolution.gateNote = interpretation.gateNote;
  // Explore a Waypoint at a site (a vault, a derelict) with no expedition
  // under way — what the gate lets it be made for (EXPEDITION_OR_SITE): its
  // strong hit offers no expedition progress, which would land on nothing
  // (overhaul 4, D6 — the executor made an unnamed expedition for it). The
  // momentum stays a pick on its card, so a match's Make a Discovery can
  // still be taken instead of it.
  await withoutExpeditionProgressWithNoExpedition(resolution);

  // The outcome's effects beyond the roller's meters and its choice card —
  // an arrival, the expedition's progress, a legacy mark, the companion's
  // health, the fight's threshold, progress, position and end — through
  // the one applier Burn Momentum and Improve Result also run, for what
  // their upgraded outcome adds over this one (UPGRADE-PIPELINE-EFFECTS).
  // The fight the move was about comes back for its cards.
  const { moveFight, sceneChallenge, thresholdResolutionId, arrivalPlace } = await applyOutcomeEffects({
    resolution, interpretation, campaignState, rollerActor, speakerActor, tokenDragSetCourse, afterMoveCard,
  });

  // Develop Your Relationship (audit 3.14) — GM-gated. An un-bonded
  // connection marks its own relationship track ("no roll, mark progress");
  // a bonded connection pays the rolled outcome (§3.3.5,
  // BONDED_DEVELOP_OUTCOMES: strong 2 bonds-legacy ticks / weak +2
  // momentum / miss nothing), and a strong hit with a match raises its rank
  // by one (issue #322 V01). A Test Your Relationship hit develops too — a
  // bonded connection with a Develop Your Relationship roll of its own
  // (TEST-RELATIONSHIP-DEVELOP-ROLL). Shared with Burn Momentum / Improve
  // Result, which apply what their upgraded outcome adds
  // (applyDevelopRelationship — BOND-DEVELOP-UPGRADE).
  if (resolution.consequences?.developRelationship && game.user.isGM) {
    // Its card, and the system's own notes of the bond's marks, follow the
    // roll card (CARDS-STILL-ABOVE-THEIR-ROLL) — the notes first, as posted.
    const at = afterMoveCard.length;
    const { notes } = await holdingSystemNotes(() => applyDevelopRelationship({
      resolution, interpretation, campaignState, rollerActor, afterMoveCard,
      markBonds: (ticks) => addLegacyTicks(campaignState, "bonds", ticks),
    }).catch(err => console.warn(`${MODULE_ID} | develop relationship failed:`, err?.message ?? err)));
    if (notes.length) afterMoveCard.splice(at, 0, () => postSystemNotes(notes));
  }

  // Reach a Milestone (no-roll quest move) — mark progress on the target vow
  // per its rank. The old resolver returned progressMarked:1 with a null
  // progressTrackId, so the persist gate never marked anything (playtest:
  // "successes are not granting progress on this Vow"). Now GM-gated and
  // driven by planReachMilestone (sole open vow → auto-mark; several → picker).
  if (resolution.consequences?.reachMilestone && game.user.isGM) {
    // Its card — or the "Which vow?" picker — and the system's notes of the
    // mark follow the roll card (the long haul's third live run, a63).
    const at = afterMoveCard.length;
    const { notes } = await holdingSystemNotes(() => applyReachMilestone(rollerActor, interpretation.moveTarget ?? null, 1,
      { res: resolution._id ?? null, post: (card) => afterMoveCard.push(card) })
      .catch(err => console.warn(`${MODULE_ID} | reach a milestone failed:`, err?.message ?? err)));
    if (notes.length) afterMoveCard.splice(at, 0, () => postSystemNotes(notes));
  }

  // Swear an Iron Vow — the vow is sworn regardless of outcome; the resolver
  // applies the momentum (+2 strong / +1 weak) and complication. GM-gated.
  if (resolution.moveId === "swear_an_iron_vow" && game.user.isGM) {
    // #248 Theme C: an inciting "⚔ Swear this vow" click routes through this
    // move so it actually rolls (+heart → momentum/complication, credited to
    // the clicker). Now that the roll has resolved, create the shared vow from
    // the original card's incitingMeta — swearSharedVowForAll posts its own
    // (richer, ranked) vow-swearing scene + connection + crisis clock + reward.
    // A plain typed swear (no inciting card) just gets the generic scene.
    const incitingSwearId = incitingSwearMessageId ?? null;
    const incitingMsg = incitingSwearId ? game.messages?.get?.(incitingSwearId) : null;
    if (incitingSwearId && !incitingMsg) {
      console.warn(`${MODULE_ID} | inciting swear: original card ${incitingSwearId} not found — no vow created`);
    }
    // The oath scene is the roller's, as the move narration is.
    if (incitingMsg) {
      // Its vow is this move's on the session record (RECORD-SHEET-CHANGE-NO-CAUSE).
      const { recordCause } = await import("../record/sheetWatch.js");
      await swearSharedVowForAll(incitingMsg, { speakerActorId: rollerActor?.id ?? null,
        cause: recordCause({ kind: "move", move: "swear_an_iron_vow", res: resolution._id ?? null }) }).catch(err =>
        console.warn(`${MODULE_ID} | inciting swear creation failed:`, err?.message ?? err));
    } else {
      // A vow sworn from its "New vow recorded" card names it by id (its
      // forced post's forcedMoveTargetId): the vow's hidden plan is filed
      // about the vow by that id, so a reworded vow, or a fulfilment whose
      // line does not name it, keeps its plan (issue #362 AC14). A typed
      // swear with no vow Item behind it stays name-only.
      await narrateAndPostVowSwearing({
        vow: { name: interpretation.moveTarget ?? null, rank: null, vowId: swornVowId(interpretation.moveTargetId) },
        campaignState,
        speakerActorId: rollerActor?.id ?? null,
      }).catch(err => console.warn(`${MODULE_ID} | vow-swearing scene failed:`, err?.message ?? err));
    }
  }

  // Forge a Bond hit (strong or weak) — mark connection as bonded and pay
  // bonds legacy. The Bolster/Expand Influence choice is surfaced in the
  // card text; it affects connection influence (tracked manually on the
  // character sheet).
  if (resolution.consequences?.forgeABond && game.user.isGM) {
    try {
      const conn = await import("../entities/connection.js");
      const connections = (campaignState.connectionIds ?? [])
        .map(hostId => { const c = conn.getConnection(hostId); return c ? { ...c, __hostId: hostId } : null; })
        .filter(Boolean);
      // The same resolution enrichment scored (issue #301 B01): the
      // picker's host id, then the name, never a bonded fallback.
      const target = selectConnection(connections, interpretation.moveTarget ?? null,
        { hostId: interpretation.moveTargetId ?? null, unbonded: true });
      if (target?.__hostId && !target.bonded) {
        // The bond's "… marked completed" and "⚑ Bond Forged" follow the roll
        // card: they stood above the Forge a Bond that caused them (the long
        // haul's fifth live run, a71; CARDS-STILL-ABOVE-THEIR-ROLL).
        const { notes } = await holdingSystemNotes(() => conn.forgeBond(target.__hostId, { by: { move: "forge_a_bond", res: resolution._id ?? null } }).catch(err =>
          console.warn(`${MODULE_ID} | forge bond: forgeBond failed:`, err?.message ?? err)));
        if (notes.length) afterMoveCard.push(() => postSystemNotes(notes));
        // Same rank ladder as vow/expedition completion rewards.
        const ticks = legacyRewardTicks(target.rank, 0);
        if (ticks > 0) addLegacyTicks(campaignState, "bonds", ticks);
        afterMoveCard.push(() => postForgeABondCard(target, ticks).catch(err =>
          console.warn(`${MODULE_ID} | forge bond card failed:`, err?.message ?? err)));
      } else if (target?.bonded) {
        console.debug(`${MODULE_ID} | forge bond: "${target.name}" is already bonded — payoff already made.`);
      } else {
        console.warn(`${MODULE_ID} | forge bond: no connection matched "${interpretation.moveTarget ?? "?"}" — nothing forged.`);
      }
    } catch (err) {
      console.warn(`${MODULE_ID} | forge a bond failed:`, err?.message ?? err);
    }
  }

  // Finish an Expedition — complete the open expedition track and pay its
  // rank's legacy reward (weak hit pays one rank lower) onto discoveries.
  if (resolution.consequences?.finishExpedition && game.user.isGM) {
    try {
      const fin = await finishExpedition(
        {
          moveTarget:   interpretation.moveTarget,
          moveTargetId: interpretation.moveTargetId ?? null,
          ranksDown:    resolution.consequences.finishExpedition.ranksDown ?? 0,
        },
        {
          listTracks:   () => listProgressTracks(),
          completeTrack: (id) => completeProgressTrack(id, { by: { move: resolution.moveId ?? null, res: resolution._id ?? null } }),
        },
      );
      if (fin?.track) {
        // Its plan's ending comes out in this narration (issue #353 Phase 3).
        resolution.endingTrackIds = [fin.track.id];
        if (fin.legacyTicks > 0) addLegacyTicks(campaignState, "discoveries", fin.legacyTicks);
        // "Expedition complete" and its "◈ Site Discovered" follow the roll
        // card (the fifth live run, a26; CARDS-STILL-ABOVE-THEIR-ROLL); the
        // site is charted here, with the move's other writes.
        afterMoveCard.push(() => postExpeditionFinishCard(fin).catch(err =>
          console.warn(`${MODULE_ID} | expedition finish card failed:`, err?.message ?? err)));

        // Reaching the end of an expedition discovers the unexplored sector
        // site it led to (precursor vault / derelict): the one its track
        // links, or the one its label names — never the sector's sole site
        // by guess, which charted the frontier derelict at the end of an
        // expedition to Bleakhold (issue #342 D7; the arrival went to the
        // same site — selectExpeditionSite, Z14). The discovered flag
        // is folded into the in-memory campaignState so it rides along with
        // the pending persistResolution write below (revealSectorSite sets
        // it on a copy — issue #326 W51); the scene pin + passage and the
        // location Actor update apply at once. A label that begins several
        // unexplored sites' names reveals the one at the place it names to
        // the resolver, where the arrival docked (index.js expeditionArrival
        // asks the same way): with no link, the crew docked at one and
        // neither was charted (issue #364 RESOLVER-AMBIGUOUS-PREFIX). The
        // label is the expedition's own, its journey words taken off when it
        // names no site whole, as the arrival reads it: "the expedition to
        // the Sunken" with no link docked at the vault and charted nothing
        // (issue #364 EXPEDITION-FINISH-JOURNEY-WORDS-SITE).
        try {
          const { revealSectorSite, postSiteDiscoveryCard } = await import("../sectors/siteDiscovery.js");
          const label = fin.track?.label ?? interpretation.moveTarget;
          const place = resolveCurrentLocationName(label ?? "", campaignState, { journeyWords: true });
          const revealed = await revealSectorSite(label, {
            source:   "expedition",
            siteId:   fin.track?.siteId ?? null,
            requireLabelMatch: true,
            placeId:  place?.id ?? null,
            journeyWords: true,
            getState: () => campaignState,
            setState: (next) => { campaignState.sectors = next.sectors; },
          });
          if (revealed) {
            noteUnsavedOnCopy(campaignState, { step: "site", sectorId: revealed.sector?.id ?? null,
              siteId: revealed.site?.id ?? null, name: revealed.site?.name ?? null });
            afterMoveCard.push(() => postSiteDiscoveryCard(revealed));
          }
        } catch (err) {
          console.warn(`${MODULE_ID} | site reveal on finish-expedition failed:`, err?.message ?? err);
        }
      }
    } catch (err) {
      console.warn(`${MODULE_ID} | finish expedition failed:`, err?.message ?? err);
    }
  }

  // Finish the Scene (issue #326 D6) — the scene concludes on every
  // outcome: its challenge track completes here, which retires its
  // tension clock (completeProgressTrack), before a weak hit's or miss's
  // Pay the Price (routed below) could advance the clock of a scene that
  // has ended.
  if (resolution.consequences?.finishScene && game.user.isGM) {
    try {
      const { finishSceneChallenge } = await import("./sceneChallenge.js");
      const fin = await finishSceneChallenge(
        { moveTarget: interpretation.moveTarget ?? null, moveTargetId: interpretation.moveTargetId ?? null },
        {
          listTracks:    () => listProgressTracks(),
          completeTrack: (id) => completeProgressTrack(id, { by: { move: resolution.moveId ?? null, res: resolution._id ?? null } }),
        },
      );
      if (fin?.track) {
        // The challenge this move settled: its narration is that scene's last
        // beat, and the next beat turns the scene (overhaul 2 §4.3).
        resolution.endingTrackIds = [...(Array.isArray(resolution.endingTrackIds) ? resolution.endingTrackIds : []), fin.track.id];
        afterMoveCard.push(() => postSceneFinishCard(fin.track).catch(err =>
          console.warn(`${MODULE_ID} | scene finish card failed:`, err?.message ?? err)));
      } else {
        console.warn(`${MODULE_ID} | finish the scene: no open scene challenge matched "${interpretation.moveTarget ?? "?"}" — nothing finished.`);
      }
    } catch (err) {
      console.warn(`${MODULE_ID} | finish the scene failed:`, err?.message ?? err);
    }
  }

  // Finish an Expedition MISS — offer the play kit's recommit as a click
  // (roll both challenge dice, clear filled boxes equal to the lowest,
  // raise the rank one step) instead of advisory text the GM applies by
  // hand. The track stays open either way; the button is optional.
  if (resolution.moveId === "finish_an_expedition" && resolution.outcome === "miss" && game.user.isGM) {
    try {
      const track = selectExpeditionTrack(await listProgressTracks(), interpretation.moveTarget ?? null,
        { trackId: interpretation.moveTargetId ?? null });
      if (track) {
        // Under the miss it is offered for, as every card a roll causes.
        afterMoveCard.push(() => postRecommitOfferCard(track, { resolutionId: resolution._id ?? null }).catch(err =>
          console.warn(`${MODULE_ID} | recommit offer card failed:`, err?.message ?? err)));
      } else {
        console.debug(`${MODULE_ID} | recommit offer skipped — no open expedition matched "${interpretation.moveTarget ?? "?"}".`);
      }
    } catch (err) {
      console.warn(`${MODULE_ID} | recommit offer failed:`, err?.message ?? err);
    }
  }

  // Fulfill Your Vow and Forge a Bond MISS — the same recommit, offered as
  // a click on the vow scored or the connection forged (issue #330 D1):
  // "roll both challenge dice, take the lowest value, clear that number
  // of progress boxes, and raise the rank by one". It was advisory text
  // the GM applied by hand to the vow's copies or the connection's record
  // and its bond Items.
  if (resolution.outcome === "miss" && game.user.isGM
      && (resolution.moveId === "fulfill_your_vow" || resolution.moveId === "forge_a_bond")) {
    try {
      if (resolution.moveId === "fulfill_your_vow") {
        const vowName = (tickInfo?.source === "vow" ? tickInfo.label : null) ?? interpretation.moveTarget ?? null;
        const itemId  = tickInfo?.source === "vow" ? (tickInfo.trackId ?? null) : null;
        if (vowName) afterMoveCard.push(() => postVowRecommitOfferCard({ vowName, itemId, actorId: rollerActor?.id ?? null }));
        else console.debug(`${MODULE_ID} | vow recommit offer skipped — no vow was scored.`);
      } else {
        const conn = await import("../entities/connection.js");
        const connections = (campaignState.connectionIds ?? [])
          .map(hostId => { const c = conn.getConnection(hostId); return c ? { ...c, __hostId: hostId } : null; })
          .filter(Boolean);
        const target = selectConnection(connections, interpretation.moveTarget ?? null,
          { hostId: interpretation.moveTargetId ?? null, unbonded: true });
        if (target?.__hostId && !target.bonded) afterMoveCard.push(() => postBondRecommitOfferCard(target, rollerActor?.id ?? null));
        else console.debug(`${MODULE_ID} | bond recommit offer skipped — no un-bonded connection matched "${interpretation.moveTarget ?? "?"}".`);
      }
    } catch (err) {
      console.warn(`${MODULE_ID} | recommit offer failed:`, err?.message ?? err);
    }
  }

  // Fulfill Your Vow — close the target vow everywhere it lives and pay the
  // payoff once. Vows are dual-stored: journal `vow` tracks and actor vow
  // Items (the live store for inciting / shared / hand-made vows —
  // milestones mark items). A hit must complete BOTH forms: pre-fix this
  // branch only completed journal tracks, so item-stored vows closed
  // nothing when fulfilled through the pipeline. Weak hit pays one rank
  // lower (ranksDown: 1). Legacy ticks always land on the pipeline's own
  // campaignState object (persisted once, later) — payFulfilledVowNative's
  // internal legacy write is reserved for the native-sheet hook, where no
  // pipeline persist could clobber it.
  if (resolution.consequences?.fulfillVow && game.user.isGM) {
    try {
      const ranksDown = resolution.consequences.fulfillVow.ranksDown ?? 0;
      // The vow the roll scored names the journal twin to close — a
      // fulfilment that names none (the Attempt to Fulfill button) fell to
      // the sole open journal vow, another vow's twin (issue #326 W44).
      const scoredVowName = tickInfo?.source === "vow" ? (tickInfo.label ?? null) : null;
      const fin = await finishVow(
        { moveTarget: scoredVowName ?? interpretation.moveTarget, ranksDown },
        {
          listTracks:    () => listProgressTracks(),
          completeTrack: (id) => completeProgressTrack(id, { by: { move: resolution.moveId ?? null, res: resolution._id ?? null } }),
        },
      );
      // The enriched vow name — the exact item the roll scored against —
      // is the most reliable key; the journal track label and the raw
      // moveTarget are fallbacks.
      const vowName =
        (tickInfo?.source === "vow" ? tickInfo.label : null)
        ?? fin?.track?.label
        ?? interpretation.moveTarget
        ?? null;
      // The roller and the Item the roll scored: completion and payoff
      // resolve THAT vow, never another PC's same-named one (issue #301
      // B02). trackId is a journal track's id on the journal fallback —
      // it then matches no Item and the roller's name match applies.
      const vowKey = {
        actorId: rollerActor?.id ?? null,
        itemId:  tickInfo?.source === "vow" ? (tickInfo.trackId ?? null) : null,
      };
      // A vow already fulfilled on the sheet carries `fulfilPaid` (the
      // native payoff's claim — the vendor leaves the Item open, so it can
      // be fulfilled again here): its Quests legacy is paid, and the write
      // below paid it a second time (issue #325 W28).
      const copies = resolveVowItemCopies(vowName, vowKey).copies;
      const legacyPaid = copies.some(({ item }) => item?.flags?.[MODULE_ID]?.fulfilPaid === true);
      // The vow's plan comes out in this narration — its stable id (every
      // copy's) is the plan's subject (issue #353 Phase 4).
      const vowIds = [...new Set(copies.map(({ item }) => item?.flags?.[MODULE_ID]?.vowId).filter(Boolean))];
      if (vowIds.length) resolution.endingTrackIds = vowIds;
      // The vow closes here, before the roll card is built (its suggestions
      // read the open vows). What says so follows that card, in the order it
      // was posted before: the system's own "… marked completed" for each
      // copy — written with the close, so held and posted then
      // (actorBridge holdingSystemNotes) — the payoff with its cards (the
      // deepen, the reward or the note that none was chosen), and "⚑ Vow
      // Fulfilled". They stood above the Fulfill Your Vow that caused them
      // (the long haul's third live run, a64).
      const { result: itemDone, notes: closeNotes } = await holdingSystemNotes(() => completeVowItemByName(vowName, { ...vowKey, res: resolution._id ?? null }));
      if (closeNotes.length) afterMoveCard.push(() => postSystemNotes(closeNotes));
      const payoff = () => payFulfilledVowNative(vowName, resolution.outcome, { skipLegacy: true, ...vowKey }).catch(err =>
        console.warn(`${MODULE_ID} | fulfill vow payoff failed:`, err?.message ?? err));

      if (fin?.track) {
        if (fin.legacyTicks > 0 && !legacyPaid) addLegacyTicks(campaignState, "quests", fin.legacyTicks);
        afterMoveCard.push(() => postFulfillVowCard(fin).catch(err =>
          console.warn(`${MODULE_ID} | fulfill vow card failed:`, err?.message ?? err)));
        // Journal path already paid the quests legacy — deliver only the
        // connection deepen + promised reward. Sets fulfilPaid, so a later
        // native-sheet roll of the same vow can't double-pay.
        if (itemDone) afterMoveCard.push(payoff);
      } else if (itemDone) {
        // Item-only vow (no journal twin): legacy on the pipeline's
        // campaignState, deepen + reward via the shared payoff, then a
        // fulfil card synthesized from the item.
        const ticks = legacyPaid ? 0 : legacyRewardTicks(itemDone.rank, ranksDown);
        if (ticks > 0) addLegacyTicks(campaignState, "quests", ticks);
        afterMoveCard.push(payoff);
        afterMoveCard.push(() => postFulfillVowCard({ track: { label: itemDone.name, rank: itemDone.rank }, legacyTicks: ticks, legacyPaid }).catch(err =>
          console.warn(`${MODULE_ID} | fulfill vow card failed:`, err?.message ?? err)));
      } else {
        console.warn(`${MODULE_ID} | fulfil: hit but no vow track or item matched "${vowName ?? "?"}" — nothing completed.`);
      }
    } catch (err) {
      console.warn(`${MODULE_ID} | fulfill vow failed:`, err?.message ?? err);
    }
  }

  // Forsake Your Vow — actually clear the vow (VOW-FORSAKE-COSMETIC fix:
  // the costs used to be presented while the vow item/track stayed open).
  // Every copy is marked completed + flagged forsaken (audit-preserving —
  // nothing is deleted), the journal twin closes, and a still-promised
  // reward flips to lost. No legacy pays — the vow was abandoned, not
  // achieved. The resolver's cost sufferPrompt rides separately.
  if (resolution.consequences?.forsakeVow && game.user.isGM) {
    try {
      // The roller's own vow (issue #301 B02) — the copy readMove chose
      // (moveTargetId: selectForsakeVow, or a "Which vow?" pick), else theirs
      // by name; never a crewmate's (`ownOnly`, issue #345 AA49).
      const { primary, copies } = resolveVowItemCopies(interpretation.moveTarget ?? null,
        { actorId: rollerActor?.id ?? null, itemId: interpretation.moveTargetId ?? null, ownOnly: true });
      // Its journal twin, by the vow's own name — none without a vow: the
      // sole open journal track, or a crewmate's twin of the name the move
      // gave, is no vow of the roller's (issue #345 AA16).
      if (primary) {
        await finishVow(
          { moveTarget: primary.item?.name ?? interpretation.moveTarget ?? null, ranksDown: 0 },
          {
            listTracks:    () => listProgressTracks(),
            completeTrack: (id) => completeProgressTrack(id, { by: { move: resolution.moveId ?? null, res: resolution._id ?? null } }),
          },
        ).catch(() => null); // journal twin close — legacyTicks deliberately unused
        // The system's "… marked completed" for each copy follows the roll
        // card with "Vow Forsaken" (CARDS-STILL-ABOVE-THEIR-ROLL).
        const { notes: forsakeNotes } = await holdingSystemNotes(async () => {
          for (const { actor, item } of copies) {
            if (item.system?.completed !== true) {
              // Closed by Forsake Your Vow — the session record's `by` (overhaul 4, D12).
              const { recordCause } = await import("../record/sheetWatch.js");
              await completeVowItem(actor, item.id, recordCause({ kind: "move", move: "forsake_your_vow", res: resolution._id ?? null })).catch(err =>
                console.warn(`${MODULE_ID} | forsake: complete failed:`, err?.message ?? err));
            }
            await item.setFlag?.(MODULE_ID, "forsaken", true).catch(() => {});
          }
        });
        if (forsakeNotes.length) afterMoveCard.push(() => postSystemNotes(forsakeNotes));
        const rewardCopy = copies.find(({ item }) =>
          item.flags?.[MODULE_ID]?.reward?.status === "promised");
        if (rewardCopy) {
          // Keyed as the copies are found — the flag, else the Item's own id:
          // a sheet vow whose stamp never landed kept a forsaken vow's reward
          // "promised" (issue #342 Z54).
          const f = rewardCopy.item.flags[MODULE_ID];
          await setSharedVowReward(vowCopyId(rewardCopy.item), { ...f.reward, status: "lost" }).catch(() => {});
        }
        afterMoveCard.push(() => postForsakeVowCard(primary.item.name).catch(err =>
          console.warn(`${MODULE_ID} | forsake card failed:`, err?.message ?? err)));
      }
      // No open vow of the roller's: never rolled — the move gate refuses a
      // Forsake Your Vow with none (OPEN_VOW of the roller's, read and rolled),
      // where this branch once found out after the move (issue #345 AA16).
    } catch (err) {
      console.warn(`${MODULE_ID} | forsake vow failed:`, err?.message ?? err);
    }
  }

  // TDA weak hit — roll decisive_action_cost d100 and post a visible card.
  // Entry 1-40 carries sufferRoute {move:"any", amount:2} which opens the
  // B1 generic suffer picker so the player can choose which move takes -2.
  // The move's narration depicts this card's cost — the one the table
  // pays; the resolver rolled none for it (TDA-COST-DOUBLE-ROLL).
  // Rolled and paid once the roll card is on the table — the cost follows the
  // weak hit it is the cost of (a progress roll is never held or upgraded, so
  // nothing reads the cost before then); its seed is on the resolution by the
  // time the stage returns it for narration.
  if (resolution.consequences?.rollDecisiveActionCost && game.user.isGM) {
    afterMoveCard.push(async () => {
      const cost = await postDecisiveActionCostCard(rollerActor?.id ?? null).catch(err => {
        console.warn(`${MODULE_ID} | decisive action cost card failed:`, err?.message ?? err);
        return null;
      });
      resolution.oracleSeeds = withDecisiveActionCostSeed(resolution.oracleSeeds, resolution.moveId, cost?.cost ?? null);
    });
  }

  // A result that routes Pay the Price (a Face Danger / Strike / Set a
  // Course … miss, Face Defeat) — roll pay_the_price d100, post a visible
  // card under the move that paid it, and dispatch any routable suffer
  // entry (as typing !pay-the-price does). Capture the PtP reversals
  // (clocks advanced + suffer meter applied) so the burn button can undo
  // them when the player burns momentum to upgrade the outcome.
  let ptpReversals = null;
  // Whether the move card will offer Burn Momentum or Improve Result. Read
  // before any price lands: the live momentum is the momentum buildBurnState
  // below adds a paid price back to.
  const upgradeOffered = !!game.user.isGM && !!(buildBurnState(resolution, rollerActor)?.canBurn
    || buildImproveState(resolution, interpretation.applicableAbilities, rollerActor)?.canImprove);
  // Free-flow play holds such a result (issue #354 P2-10, decided): the
  // roller burns, improves or keeps it BEFORE its price is paid and before it
  // is narrated, as a Batch Mode round asks before its narration. The price
  // used to land first and the narration post at once, so a burn undid a
  // price already on the table and struck a narration already read.
  const hold = holdForUpgrade === true && upgradeOffered;
  let heldPrice = null;
  if (resolution.consequences?.routePayThePrice && game.user.isGM) {
    // A scene-challenge move's miss filled its challenge's clock itself:
    // "fill a clock segment and Pay the Price" is one fill (issue #338 D2).
    const skipClockIds = sceneChallenge?.clockId ? [sceneChallenge.clockId] : [];
    // The miss stated before the roll is the price (issue #353 R1, decided:
    // the table is the alternative — rolled when none was stated, or with
    // the world setting off): its suffer move runs through the same
    // executors, and leaves the receipts a burn undoes. A miss's price only:
    // a Battle or Clash weak hit that pays one pays the table's — it paid the
    // line the dialog showed "On a miss", beside a narration told to deliver
    // the hit (issue #362 AC01). Its vehicle or companion is the one the
    // move was made against (issue #362 D11).
    const stated = resolution.outcome === "miss" ? statedPrice(resolution.stakes, interpretation) : null;
    // Pay it: its card, its suffer routes, the clocks. The move's narration
    // depicts this card's price — the one the table pays; the resolver rolled
    // none for it (issue #321 U03).
    const payPrice = async ({ deferCard = null } = {}) => {
      const ptp = await postMovePayThePriceCard(rollerActor?.id ?? null, resolution.moveName ?? null, resolution._id ?? null, { upgradeOffered, skipClockIds, stated, deferCard }).catch(err => {
        console.warn(`${MODULE_ID} | ${resolution.moveName ?? "move"} PtP card failed:`, err?.message ?? err);
        return null;
      });
      resolution.oracleSeeds = withPayThePriceSeed(resolution.oracleSeeds, resolution.moveId, ptp?.price ?? null);
      return ptp;
    };
    if (hold) {
      // Paid when the result is kept — or by an upgraded result that pays a
      // price too (heldResult.js payHeldPrice).
      heldPrice = { moveName: resolution.moveName ?? null, skipClockIds, stated: stated ?? null };
    } else if (upgradeOffered) {
      // A result that offers an upgrade and is not held (a Batch Mode round's
      // entry; free-flow with the hold switched off): the price is paid before
      // the card posts. The card's Burn / Improve state must carry the
      // price's receipts from its first write (`ptpReversals`, below) — an
      // upgrade pressed on a card without them would keep the price beside
      // the upgraded outcome — and a resist roll its harm owes, the roller's
      // next move, which closes the card's upgrades, says to take them first
      // (issue #336 Y18). Its own card follows the roll card all the same: the
      // price is paid here, its card posted once the roll card is up
      // (`deferCard`; CARDS-STILL-ABOVE-THEIR-ROLL).
      ptpReversals = (await payPrice({ deferCard: (post) => afterMoveCard.push(post) }))?.reversals ?? null;
    } else {
      // No upgrade can undo it, so nothing on the roll card reads it: the
      // price is paid once that card is on the table, and its card stands
      // under the move that paid it — as a held result's does once it is
      // kept. Its seed is on the resolution by the time the stage returns it
      // for narration. (Paid first, "Pay the Price" stood above the miss it
      // was the price of — the long haul's third live run, a12.)
      afterMoveCard.push(payPrice);
    }
  }

  // Step 7: relevance resolver — picks the narrator-permission block
  // and identifies which entity records to inject as cards, now the outcome
  // is known (a hybrid line naming nobody is embellished on a miss). An
  // implied someone was asked about before the dice (issue #347 D1): the
  // GM's pick is applied, on any outcome; the classification is not made
  // again. Nothing here waits on a prompt.
  let relevance = await resolveRelevance(
    resolution.playerNarration ?? relevanceText,
    resolution.moveId,
    resolution.outcome,
    campaignState,
    { classificationCache },
  ).catch(err => {
    console.warn(`${MODULE_ID} | relevance resolver failed:`, err);
    return {
      resolvedClass: 'embellishment', entityIds: [], entityTypes: [],
      matchedNames: [], needsClarification: false, referenceType: 'none',
    };
  });
  if (clarification) relevance = applyClarificationSelection(relevance, clarification);
  // A line the GM was not asked about (the read before the roll failed)
  // reaches the narrator unprompted: no dialog opens after the roll.
  if (relevance.needsClarification) relevance = { ...relevance, needsClarification: false };

  // Step 8 (retired 2026-07, FACTION-PACKET-DEAD): the assembler context
  // packet was built here and passed to narrateResolution, whose packet
  // parameter was never read — a Loremaster-era conduit. The narrator's
  // context flows entirely through buildNarratorExtras (which now carries
  // the packet's load-bearing WJ sections: threats, faction landscape,
  // confirmed lore). See decisions.md → "The context packet is retired".

  // Step 9: post move result card. Determine burn eligibility against the
  // active character so the card can carry a 🔥 Burn Momentum button when
  // the dice would actually improve under burn.
  // What the move was made against: its suffer-choice card changes that
  // vehicle, companion or fight (issue #309), and so does the choice card
  // an upgrade of its result posts (issue #311 P03).
  const moveTargets = {
    vehicleActorId:  interpretation.vehicleActorId ?? null,
    companionItemId: interpretation.companionItemId ?? null,
    combatTrackId:   moveFight?.id ?? null,
    // A support vehicle's own roll: its integrity choices change that asset's
    // track, not the command vehicle's (issue #342 Z53). Absent otherwise.
    ...(interpretation.vehicleItemId ? { vehicleItemId: interpretation.vehicleItemId } : {}),
    // Heal's patient: its recovery is checked against and applied to them
    // (issue #325 W04). Absent for every other move.
    ...(interpretation.patientActorId ? { patientActorId: interpretation.patientActorId } : {}),
    ...(interpretation.patientCompanionItemId ? { patientCompanionItemId: interpretation.patientCompanionItemId } : {}),
    // Aid Your Ally's ally: a hit's benefits — the choice card's too —
    // are theirs (issue #325 W17). Carried on a miss too: a Burn Momentum
    // or Improve Result that makes it a hit pays the ally, not the roller
    // (AID-ALLY-UPGRADE). Every reader gates on the outcome's beneficiary.
    ...(interpretation.allyActorId && (resolution.consequences?.beneficiary === "ally" || resolution.moveId === "aid_your_ally")
      ? { allyActorId: interpretation.allyActorId } : {}),
    // A scene-challenge move's challenge and what it filled of its clock:
    // an upgrade scores that challenge and takes back no more than this
    // filled (issue #338 D2).
    ...(sceneChallenge ? { sceneChallenge } : {}),
    // Enter the Fray against a new foe: the threshold card it posted, by its
    // resolution — the weak hit's "You are in control" lands on the fight
    // that card begins, not on whichever is open when it is clicked
    // (DELAYED-CHOICE-IDENTITY).
    ...(thresholdResolutionId ? { thresholdResolutionId } : {}),
    // Explore a Waypoint: the expedition it explored, resolved now — its
    // "Mark expedition progress" marks that one, not the sole open one at
    // click time (DELAYED-CHOICE-IDENTITY). Undertake an Expedition: the
    // expedition it marked — a weak hit's "Peril at the waypoint" plays that
    // expedition's plan (issue #362 AC11).
    ...(resolution.moveId === "explore_a_waypoint" || resolution.moveId === "undertake_an_expedition"
      ? await waypointExpedition(interpretation) : {}),
  };
  // What an upgrade of this result needs to apply the upgraded outcome's
  // other effects as this pipeline applied the original's — the move's
  // target, its id and the ranks the interpreter inferred
  // (applyOutcomeEffects; UPGRADE-PIPELINE-EFFECTS).
  const moveContext = {
    moveTarget:     interpretation.moveTarget ?? null,
    moveTargetId:   interpretation.moveTargetId ?? null,
    combatRank:     interpretation.combatRank ?? null,
    expeditionRank: interpretation.expeditionRank ?? null,
    // The plans this roll's narration is asked to decide — an expedition it
    // began: the upgraded result is narrated in its place, so it is asked too
    // (issue #362 AC04 — the request rode only the narration the upgrade
    // struck or never made). Without their hidden rolls: the card is the
    // table's (issue #362 AC15).
    ...(resolution.skeletonRequests?.length
      ? { planRequests: withoutHiddenRolls({ skeletonRequests: resolution.skeletonRequests }).skeletonRequests } : {}),
    // Where the ship arrived (Set a Course): an upgrade of this hit is told
    // it arrived there, as this narration is (issue #362 AC06).
    ...(arrivalPlace ? { arrivalPlace } : {}),
  };
  const burnActor   = rollerActor;
  const burnState   = buildBurnState(resolution, burnActor, ptpReversals, moveTargets, moveContext);
  // Post-roll "improve the result" affordance (finding G) — e.g. Fugitive's
  // "improve the result to a strong hit" at the cost of filling its clock.
  // Driven by the same abilities surfaced pre-roll on the confirm dialog.
  // A miss's Pay the Price is undone by either upgrade (issue #311 P05).
  const improveState = buildImproveState(resolution, interpretation.applicableAbilities, burnActor, ptpReversals, moveTargets, moveContext);
  // "Reach a Milestone" suggestion (playtest: surface vow progress on a
  // success). Eligible on a quest-advancing hit when the PC has an open vow;
  // clicking marks progress without retyping the move. See moves/milestone.js.
  const milestoneState = buildMilestoneSuggestion(
    resolution, readVows(burnActor), MOVES[resolution.moveId]?.category ?? null,
  );
  const { getConnection: _getConn } = await import("../entities/connection.js");
  const _activeConns = (campaignState.connectionIds ?? [])
    .map(hostId => { const c = _getConn(hostId); return c ? { ...c, __hostId: hostId } : null; })
    .filter(Boolean);
  const connectionState = buildConnectionSuggestion(
    resolution, _activeConns, MOVES[resolution.moveId]?.category ?? null,
  );
  // A held result's card carries what its wait needs (heldResult.js): the
  // resolution to narrate, the price not yet paid, and the narration's
  // context — as a round's entry keeps its narration input. Not the hidden
  // rolls behind a plan its narration is asked to decide: the card is the
  // table's, and every client holds its flags — the narration rolls them on
  // the GM (resolver.js withHiddenRolls; issue #362 AC15).
  const awaitingUpgrade = hold ? {
    open: true,
    heldPrice,
    resolution: jsonCopy(withoutHiddenRolls(resolution)),
    relevance: relevance ? {
      resolvedClass: relevance.resolvedClass ?? "embellishment",
      entityIds:     Array.isArray(relevance.entityIds) ? relevance.entityIds : [],
      entityTypes:   Array.isArray(relevance.entityTypes) ? relevance.entityTypes : [],
      matchedNames:  Array.isArray(relevance.matchedNames) ? relevance.matchedNames : [],
      referenceType: relevance.referenceType ?? "none",
    } : null,
    speakerActorId: speakerActorId ?? null,
    moveTarget:     interpretation.moveTarget ?? null,
    // A held Swear an Iron Vow names the vow it swears: the Sojourn that vow
    // answers is resolved once this result is told — by its keep or its
    // upgrade's narration, not by finishMove (heldResult.js; issue #364
    // SOJOURN-HELD-SWEAR-ORDER).
    ...(resolution.moveId === "swear_an_iron_vow" ? { swornVowId: swornVowId(interpretation.moveTargetId ?? null) } : {}),
  } : null;
  const moveResultMessage = await postMoveResult(
    resolution,
    interpretation._mischiefAside ?? null,
    burnState,
    improveState,
    milestoneState,
    connectionState,
    moveFight,
    rollerActor?.id ?? null,
    awaitingUpgrade ? { ...(cardFlags ?? {}), awaitingUpgrade } : cardFlags,
  );

  // The roll is on the table: on the session record (issue #382). Free flow
  // and a Batch Mode round both come through here. A roll whose card the
  // world refused records nothing.
  if (moveResultMessage) {
    recordEvent("move.resolved", {
      who: { user: game.user?.id ?? null, actor: rollerActor?.id ?? speakerActorId ?? null },
      ref: { res: resolution._id ?? null, round: cardFlags?.roundId ?? null },
      d: {
        moveId: resolution.moveId, moveName: resolution.moveName, rollKind: resolution.rollKind,
        statUsed: resolution.statUsed, statValue: resolution.statValue, adds: resolution.adds,
        actionDie: resolution.actionDie, actionDieCancelled: resolution.actionDieCancelled,
        challengeDice: resolution.challengeDice, actionScore: resolution.actionScore,
        progressScore: resolution.progressScore, isMatch: resolution.isMatch, outcome: resolution.outcome,
        target: (interpretation.moveTarget || interpretation.moveTargetId)
          ? { name: interpretation.moveTarget ?? null, id: interpretation.moveTargetId ?? null } : null,
        held: !!awaitingUpgrade,
      },
    });
  }

  // A held result's card is where its choice is made: with no card saved
  // nothing can be chosen, so the price it held is paid now, as it always
  // was, and the caller narrates the result (`held` false below).
  if (awaitingUpgrade && !moveResultMessage && heldPrice) {
    const ptp = await postMovePayThePriceCard(rollerActor?.id ?? null, heldPrice.moveName, resolution._id ?? null,
      { upgradeOffered: false, skipClockIds: heldPrice.skipClockIds, stated: heldPrice.stated }).catch(err => {
      console.warn(`${MODULE_ID} | ${resolution.moveName ?? "move"} PtP card failed:`, err?.message ?? err);
      return null;
    });
    resolution.oracleSeeds = withPayThePriceSeed(resolution.oracleSeeds, resolution.moveId, ptp?.price ?? null);
  }

  // What follows the roll card, now it is on the table: the cards that say
  // what the roll caused — posted by the effects above, each came before the
  // roll it came from (issue #348 PT10; known-issues
  // FIGHT-COMMIT-CARD-AFTER-THE-ROLL) — and the payoffs and prices queued with
  // them, in the order they were added. In this same stage, before it
  // returns: nothing waits on a person, so a held result's wait, a narration
  // or a reload after the stage cannot leave one unposted.
  await postAfterMoveCard(afterMoveCard);

  return {
    refused: null,
    resolution, interpretation, relevance, moveTargets, burnState, improveState,
    moveResultMessage: moveResultMessage ?? null, rollerActor, speakerActorId,
    // Held for the roller's Burn / Improve / Keep — only when its card posted.
    held: !!(awaitingUpgrade && moveResultMessage),
  };
}

/**
 * A Develop Your Relationship roll of its own, +the bonded connection's rank:
 * what a Test Your Relationship hit's "Develop Your Relationship" makes for a
 * bonded connection (TEST-RELATIONSHIP-DEVELOP-ROLL — it developed with the
 * test's own +heart roll). Rolled as `!bond` rolls it: the roller's negative
 * momentum cancels a matching action die (issue #311 P01).
 *
 * @param {Object} connection — a bonded connection record
 * @param {Actor|null} rollerActor
 * @returns {{ outcome: string, isMatch: boolean, actionDie: number, adds: number,
 *   actionScore: number, challengeDice: number[], cancelled: boolean }|null}
 */
function rollBondedDevelop(connection, rollerActor) {
  const roll = bondedDevelopRoll(connection);
  if (!roll) return null;
  const actionDie     = rollActionDie();
  const challengeDice = rollChallengeDice();
  const cancelled     = cancelsActionDie(actionDie, rollerActor ? readMomentumState(rollerActor).value : null);
  const actionScore   = calcActionScore(cancelled ? 0 : actionDie, 0, roll.statValue);
  const { outcome, isMatch } = calcOutcome(actionScore, challengeDice);
  return { outcome, isMatch, actionDie, adds: roll.statValue, actionScore, challengeDice, cancelled };
}

/**
 * Develop the connection a Develop Your Relationship — or a Test Your
 * Relationship hit — was made for, on the canonical GM. An un-bonded
 * connection marks its own relationship track; a bonded one pays its roll's
 * outcome (BONDED_DEVELOP_OUTCOMES): the bonds legacy ticks, a weak hit's +2
 * momentum, a strong hit's match raising its rank. Develop Your
 * Relationship's roll is the move's own; a Test Your Relationship hit makes a
 * Develop Your Relationship roll of its own for a bonded connection, +rank
 * (TEST-RELATIONSHIP-DEVELOP-ROLL), whose +2 momentum joins the move's
 * consequences — credited to the roller with its other meters.
 *
 * A Burn Momentum or Improve Result (`against`, the recorded outcome) applies
 * what the upgraded outcome adds: the development ran in the pipeline's
 * branch alone, which an upgrade did not re-run, so a bonded Develop Your
 * Relationship upgraded to a strong hit marked no ticks and raised no rank on
 * a match (BOND-DEVELOP-UPGRADE). A Test Your Relationship the recorded hit
 * already developed adds nothing; one upgraded from a miss develops now, its
 * +2 momentum to the roller. The upgrade's ticks are saved by its own
 * `markBonds` (index.js writeLegacyTicks); the pipeline's land on its
 * working copy, which persistResolution writes.
 *
 * @param {Object} args
 * @param {Object} args.resolution — the outcome developed (the upgraded one, for an upgrade)
 * @param {Object} args.interpretation — its target (`moveTarget`, `moveTargetId`: the host id)
 * @param {Object} args.campaignState — the working copy (its `connectionIds`)
 * @param {Actor|null} args.rollerActor
 * @param {{ outcome: string, consequences: Object }|null} [args.against] — the recorded outcome an upgrade replaces
 * @param {Function} args.markBonds — (ticks) => void|Promise: marks the bonds legacy
 * @param {Array<Function>|null} [args.afterMoveCard] — the pipeline's list of what follows the roll card: the card goes on it
 * @returns {Promise<Object|null>} the plan applied; null when nothing was
 */
export async function applyDevelopRelationship({ resolution, interpretation, campaignState, rollerActor, against = null, markBonds, afterMoveCard = null }) {
  const { postDevelopRelationshipCard } = pipelineHost();
  const isTest = resolution.moveId === "test_your_relationship";
  if (against && isTest && against.consequences?.developRelationship) return null;   // developed by the recorded hit
  const conn = await import("../entities/connection.js");
  // Preserve each connection's host actor id (the value stored in
  // connectionIds); connection._id is a separate generated id that the
  // write helpers (getEntityDocument → game.actors.get) do not accept.
  const connections = (campaignState?.connectionIds ?? [])
    .map(hostId => { const c = conn.getConnection(hostId); return c ? { ...c, __hostId: hostId } : null; })
    .filter(Boolean);
  // A picker's host id first — without it, a picked un-bonded
  // connection fell back to the sole bonded one (issue #301 B01).
  const target = selectConnection(connections, interpretation?.moveTarget ?? null,
    { hostId: interpretation?.moveTargetId ?? null });
  const roll = isTest && target?.bonded ? rollBondedDevelop(target, rollerActor) : null;
  let plan = roll
    ? planDevelopRelationship(target, roll.outcome, roll.isMatch)
    : planDevelopRelationship(target, resolution.outcome, resolution.isMatch);
  if (against && !isTest) {
    // The recorded outcome's development stands; the upgrade adds the rest.
    // (Its +2 momentum is the outcome's own, swapped with its other meters.)
    const was = against.consequences?.developRelationship
      ? planDevelopRelationship(target, against.outcome, resolution.isMatch) : { action: "none" };
    plan = developmentAdded(plan, was);
  }
  if (!plan || plan.action === "none") return null;   // no resolvable connection: the card's text says to develop one

  if (plan.action === "bond-legacy") {
    if (plan.ticks > 0) await markBonds(plan.ticks);
    if (plan.momentum > 0 && roll) {
      if (against) {
        // An upgrade's meters are written: the test's consequences carry none of it.
        const { applyMeterChanges } = await import("../character/actorBridge.js");
        if (rollerActor) await applyMeterChanges(rollerActor, { momentum: plan.momentum });
      } else if (resolution.consequences) {
        resolution.consequences.momentumChange =
          Number(resolution.consequences.momentumChange ?? 0) + plan.momentum;
      }
    }
    if (plan.raiseRank && plan.newRank && plan.connection.__hostId) {
      await conn.updateConnection(plan.connection.__hostId, { rank: plan.newRank }).catch(err =>
        console.warn(`${MODULE_ID} | develop: rank raise failed:`, err?.message ?? err));
      // Mirror onto the PCs' bond Items so CHARACTER STATE shows the
      // raised rank (NARR-BOND-RANK-STALE). The Items are keyed by the
      // record's `_id`, not the host Actor id (issue #314 Q04 — the
      // host id matched nothing, and the name fallback hid it until a
      // rename).
      await setBondItemRank(
        { connectionId: plan.connection._id, name: plan.connection.name },
        plan.newRank,
      ).catch(err =>
        console.warn(`${MODULE_ID} | develop: bond rank mirror failed:`, err?.message ?? err));
    }
  } else if (plan.action === "connection-progress" && plan.connection.__hostId) {
    await conn.markRelationshipProgress(plan.connection.__hostId, plan.marks,
      { by: { move: "develop_your_relationship", res: resolution?._id ?? null } }).catch(err =>
      console.warn(`${MODULE_ID} | develop: progress mark failed:`, err?.message ?? err));
  } else {
    return null;
  }
  // The pipeline's card follows the move's roll card (`afterMoveCard`,
  // CARDS-STILL-ABOVE-THEIR-ROLL); an upgrade's roll card is on the table
  // already, so its card posts now.
  const postCard = () => postDevelopRelationshipCard(roll ? { ...plan, roll } : plan).catch(err =>
    console.warn(`${MODULE_ID} | develop card failed:`, err?.message ?? err));
  if (Array.isArray(afterMoveCard)) afterMoveCard.push(postCard);
  else await postCard();
  return plan;
}

/**
 * An Explore a Waypoint's strong hit with no expedition under way (at a
 * site): its "Mark expedition progress" pick is taken off its choice, leaving
 * the +2 momentum — still a pick, which a match's Make a Discovery can retire
 * (cardActions.applyWaypointOraclePick). Tracks that cannot be read change
 * nothing. Mutates the resolution's consequences.
 *
 * @param {Object} resolution
 * @returns {Promise<void>}
 */
async function withoutExpeditionProgressWithNoExpedition(resolution) {
  const prompt = resolution?.consequences?.sufferPrompt;
  if (resolution?.moveId !== "explore_a_waypoint" || !Array.isArray(prompt?.options)) return;
  if (!prompt.options.some(o => typeof o?.expeditionProgress === "number")) return;
  const tracks = await listProgressTracks().catch(() => null);
  if (!Array.isArray(tracks) || tracks.some(t => t?.type === "expedition" && !t.completed)) return;
  resolution.consequences = {
    ...resolution.consequences,
    sufferPrompt: { ...prompt, options: prompt.options.filter(o => typeof o?.expeditionProgress !== "number") },
    otherEffect: resolution.isMatch
      ? "Strong hit with a match — take +2 momentum (no expedition is under way to mark). With the match you may instead Make a Discovery."
      : "Strong hit — take +2 momentum (no expedition is under way to mark).",
  };
}

/**
 * The expedition an Explore a Waypoint explored — or an Undertake an
 * Expedition marked — as its move targets carry it: `{ expeditionTrackId }` —
 * the open expedition its target names, else the sole open one — or nothing
 * when none resolves (none open, or several and none named), so its choice
 * card resolves as before. The card's "Mark expedition progress" then marks
 * this one, gone or over or not (DELAYED-CHOICE-IDENTITY), and a "Peril at
 * the waypoint" plays this one's plan (issue #362 AC11).
 *
 * @param {{ moveTarget?: string|null, moveTargetId?: string|null }} interpretation
 * @returns {Promise<{ expeditionTrackId?: string }>}
 */
async function waypointExpedition(interpretation) {
  try {
    const track = selectExpeditionTrack(await listProgressTracks(), interpretation?.moveTarget ?? null,
      { trackId: interpretation?.moveTargetId ?? null });
    return track?.id ? { expeditionTrackId: track.id } : {};
  } catch (err) {
    console.warn(`${MODULE_ID} | explore a waypoint: its expedition could not be read:`, err?.message ?? err);
    return {};
  }
}

/**
 * What a round's narration needs from a rolled entry, kept on the round so a
 * round resumed after a reload narrates without rolling again (issue #340):
 * the move, its outcome and match, the outcome text the narrator is given
 * (with the price it paid — the oracle seeds carry a Pay the Price's), and the
 * relevance the roll resolved (its class and matched entities). The round is a
 * world setting every client holds, so the hidden rolls behind a plan are not
 * kept — an expedition's waypoints and its end, a new enemy's role, goal and
 * disposition: the round's narration rolls them on the GM that narrates it
 * (resolver.js withoutHiddenRolls / withHiddenRolls; issue #362 AC15).
 *
 * @param {Object} resolution
 * @param {Object|null} [relevance]
 * @returns {Object}
 */
export function narrationInputFrom(resolution, relevance = null) {
  return jsonCopy(withoutHiddenRolls({
    kind:              "move",
    resolutionId:      resolution?._id ?? null,
    // The result it upgraded, for a Burn Momentum's or an Improve Result's
    // outcome: its choice card carries that id and `upgraded` (obligations.js
    // choiceCardsOf reads the card by it — bug audit 15, AD12
    // ROUND-UPGRADE-ENTRY-CARDS-UNREAD).
    ...(typeof resolution?.upgradeOf === "string" && resolution.upgradeOf ? { upgradeOf: resolution.upgradeOf } : {}),
    moveId:            resolution?.moveId ?? null,
    moveName:          resolution?.moveName ?? (resolution?.moveId ? moveDisplayName(resolution.moveId) : null),
    statUsed:          resolution?.statUsed ?? null,
    outcome:           resolution?.outcome ?? null,
    outcomeLabel:      resolution?.outcomeLabel ?? null,
    isMatch:           resolution?.isMatch === true,
    loremasterContext: resolution?.loremasterContext ?? "",
    oracleSeeds:       resolution?.oracleSeeds ?? null,
    // What the roll was for, as shown before it (issue #353 R1): the round
    // delivers the one its outcome calls for.
    stakes:            resolution?.stakes ?? null,
    // The price a miss offers beside the move that may replace it (Explore a
    // Waypoint's match): the round's narration is told where the choice
    // stands (issue #364 EXPLORE-WAYPOINT-MATCH-MISS-ADVISORY).
    ...(resolution?.priceChoice ? { priceChoice: resolution.priceChoice } : {}),
    // The plans its narration is asked to decide (an expedition it began) and
    // the track it finished (issue #353 Phase 3) — the round narrates them.
    skeletonRequests:  Array.isArray(resolution?.skeletonRequests) ? resolution.skeletonRequests : [],
    endingTrackIds:    Array.isArray(resolution?.endingTrackIds) ? resolution.endingTrackIds : [],
    // The vow a won fight served (index.js, the fight's finish): the round's
    // narration tells that vow's milestone clue, as a single move's does
    // (issue #404 FIRST-MILESTONE-UNTOLD; bug audit 15, AD11
    // BATCH-FIGHT-WIN-LOSES-FIGHTSERVES — the field was not on this list, so
    // a fight won in a round told no clue and asked for no who-vow plan).
    ...(resolution?.fightServes && (resolution.fightServes.vowId || resolution.fightServes.vowName)
      ? { fightServes: { vowId: resolution.fightServes.vowId ?? null, vowName: resolution.fightServes.vowName ?? null } } : {}),
    relevance: relevance ? {
      resolvedClass: relevance.resolvedClass ?? "embellishment",
      entityIds:     Array.isArray(relevance.entityIds) ? relevance.entityIds : [],
      entityTypes:   Array.isArray(relevance.entityTypes) ? relevance.entityTypes : [],
    } : null,
  }));
}

// ─────────────────────────────────────────────────────────────────────────────
// Stage 4 — record the move
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Record a rolled move: persistResolution writes its meters and its record
 * (a refused record goes on the GMs' card with a Retry — the move resolved),
 * the move card's Burn Momentum / Improve Result open now the original
 * outcome is on the sheet, and the roller's earlier move cards' upgrades
 * close. Canonical GM, under the move lock. Free-flow records after the
 * narration; a round records before it narrates.
 *
 * The stamp that opens Burn / Improve is tried again once when the world
 * refuses it; refused again, the GMs' card says so, with a Retry — and a
 * Batch Mode round reads the stamp it owes from its record and the card
 * (batch/round.js upgradeStampOwed), and waits for the roller's decision all
 * the same (issue #344 A02: the refusal was a console warning, and the round
 * read the card as offering no upgrade and closed it).
 *
 * @param {Object} rolled — rollMove's result
 * @param {Object} campaignState — the working copy
 * @returns {Promise<void>}
 */
export async function recordMove(rolled, campaignState) {
  const { reportUnsavedMoveRecord } = pipelineHost();
  const { resolution, moveTargets, burnState, improveState, moveResultMessage, rollerActor, speakerActorId } = rolled;
  // What the move was made against rides onto its suffer-choice card,
  // so a choice changes that vehicle, companion or fight (issue #309).
  // A refused record is not a failed interpretation: the move resolved
  // and its meters stand, so the pipeline goes on — what the record
  // carried is on the GMs' card, with a Retry (issue #331 X18). So are
  // the roller's meters when the world refused them, the record saved
  // or not (issue #336 Y16), and the move's suffer-choice card
  // (ERROR-TEXT-BLAMES-KEY).
  try {
    const persisted = await persistResolution(resolution, campaignState, speakerActorId, moveTargets);
    if (persisted?.meterFailures?.length || persisted?.cardFailures?.length) {
      await reportUnsavedMoveRecord(campaignState, {
        actorId: rollerActor?.id ?? null, moveName: resolution.moveName ?? null,
        recordSaved: true, meterFailures: persisted.meterFailures ?? [], cardFailures: persisted.cardFailures ?? [],
      });
    }
  } catch (err) {
    if (!err?.moveRecordRefused) throw err;
    console.error(`${MODULE_ID} | ${err.message}`);
    await reportUnsavedMoveRecord(campaignState, {
      actorId: rollerActor?.id ?? null, moveName: resolution.moveName ?? null, error: String(err.cause?.message ?? err.cause ?? err.message),
      meterFailures: err.meterFailures ?? [], cardFailures: err.cardFailures ?? [],
    });
  }
  // The original outcome is on the sheet: open the card's Burn Momentum /
  // Improve Result buttons. They stay disabled (and their GM handlers
  // refuse) until this stamp — a burn clicked during the narration above
  // applied the upgraded outcome, then this persist added the original
  // on top of it (issue #300 F02). The click handlers diff the upgraded
  // outcome against the recorded original.
  const kinds = [...(burnState ? ["burn"] : []), ...(improveState ? ["improve"] : [])];
  if (moveResultMessage && kinds.length) {
    // Once more on a refusal; refused again, the GMs are told, with a Retry
    // (issue #344 A02).
    let opened = await openRecordedUpgrades(moveResultMessage, kinds);
    if (!opened.ok) opened = await openRecordedUpgrades(moveResultMessage, kinds);
    if (!opened.ok) {
      await reportUnopenedUpgrades(moveResultMessage, kinds, {
        actorId: rollerActor?.id ?? null, moveName: resolution.moveName ?? null, error: opened.error ?? "",
      });
    }
  }
  // This roller's earlier move cards: their Burn / Improve belonged to
  // the moves being made then — closed now this one has resolved (issue
  // #326 D4). Canonical GM: the pipeline runs there.
  await closeUpgradesForLaterMove(rollerActor?.id ?? null, resolution._id ?? null).catch(err =>
    console.warn(`${MODULE_ID} | closing earlier move cards' upgrades failed:`, err?.message ?? err));
}

// ─────────────────────────────────────────────────────────────────────────────
// Stage 5 — finish the move
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Auto-apply the asset consequence riders the move's outcome fires — meters
 * and progress — with a GM prompt for a choice. Runs after the record, with
 * the move lock released: an unanswered prompt must not hold it
 * (PLAYTEST-1712 M/N).
 *
 * @param {Object} rolled — rollMove's result
 * @param {Object} campaignState — the working copy
 * @returns {Promise<void>}
 */
export async function finishMove(rolled, campaignState) {
  const { applyMoveConsequenceRiders } = pipelineHost();
  const { resolution, interpretation, rollerActor } = rolled;
  // A vow sworn to see a community's need done (a Sojourn miss's "Community
  // needs help" — its card wrote the vow, sojournNeed.js): the vow is sworn
  // whatever its roll, so the Sojourn it answers is resolved as a strong hit
  // now, after the swear's own narration (issue #364
  // SOJOURN-VOW-OPTION-REMINDER-ONLY). Before the riders: their prompt can
  // wait on the GM. Not a swear still held for Burn / Improve / Keep: it is
  // not told yet, and the refuge was narrated before the oath it answers —
  // the held result's keep, or its upgrade's narration, resolves the Sojourn
  // once the swear is told (heldResult.js resolveNeedsOfToldSwear; issue #364
  // SOJOURN-HELD-SWEAR-ORDER).
  if (resolution?.moveId === "swear_an_iron_vow" && !rolled.held) {
    const vowId = swornVowId(interpretation?.moveTargetId ?? null);
    if (vowId) {
      await import("./sojournNeed.js")
        .then(({ resolveSojournNeedsForVow }) => resolveSojournNeedsForVow(vowId))
        .catch(err => console.warn(`${MODULE_ID} | the Sojourn a sworn vow answers could not be resolved:`, err?.message ?? err));
    }
  }
  // Auto-apply asset consequence riders from this outcome — meters and
  // progress — so the player never adjusts resources by hand. Runs after
  // persistResolution so the move's own consequences land first; optional
  // / choice / ambiguous-progress riders prompt. That prompt no longer
  // holds the move lock (released just above). GM-gated (world writes).
  await applyMoveConsequenceRiders(resolution, interpretation, campaignState, rollerActor)
    .catch(err => console.warn(`${MODULE_ID} | consequence riders failed:`, err?.message ?? err));
}
