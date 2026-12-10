/**
 * STARFORGED COMPANION
 * src/index.js — Module entry point
 *
 * Session 3 changes:
 *   — confirmInterpretation() stub removed; real dialog imported from ui/settingsPanel.js
 *   — persistResolution() stub removed; full implementation imported from moves/persistResolution.js
 *   — mischiefLevel setting removed; now mischiefDial registered by ui/settingsPanel.js
 *   — UI panels (progressTracks, entityPanel, settingsPanel) wired via toolbar buttons
 *   — All three UI hook registrations called from ready hook
 *
 * Post-session 3 fixes:
 *   — buildMischiefAside called with correct four-argument signature
 *   — getSceneControlButtons updated for Foundry v13 (controls is Object, not Array)
 *   — message.author → message.user (Foundry v13 rename)
 *   — CONST.CHAT_MESSAGE_TYPES replaced with string literals (v13 compatibility)
 *   — injectPushToTalkButton rewritten without jQuery (removed in v13)
 *
 * Narrator feature (replaces Loremaster):
 *   — loremaster.js deleted; no more @lm socket relay or GM-account dependency
 *   — narrateResolution() from narration/narrator.js replaces triggerLoremaster()
 *   — Narration runs on whichever client triggered the move
 */

import { CampaignStateSchema, rankName } from "./schemas.js";
import { mapConsequences, buildLoremasterContext, expeditionPlanRequest, matchLine } from "./moves/resolver.js";
import { lineOf } from "./moves/offerLine.js";
import { progressPerMilestoneLine, planRewardGrant } from "./moves/rewards.js";
import {
  renderBurnButtonHtml,
  registerBurnMomentumHook,
  requesterOwnsActor,
} from "./moves/burnMomentum.js";
import {
  renderImproveButtonHtml,
  registerImproveResultHook,
} from "./moves/improveResult.js";
import { upgradeStepRecord, describeUpgradeStep, retryUpgradeStep } from "./moves/resultUpgrade.js";
import { registerSufferCardHook, summarizeSufferCalls } from "./moves/sufferCard.js";
import { registerSojournNeedHook } from "./moves/sojournNeed.js";
import {
  getCommandVehicleActor,
} from "./moves/abilityScanner.js";
import { rollChallengeDice }     from "./moves/resolver.js";
import { markLegacyOnCopy, legacyProgress, deferLegacyXp, payDeferredLegacyXp } from "./moves/legacyTracks.js";
import { rollYesNo, rollOracle, ORACLE_TABLES } from "./oracles/roller.js";
import {
  openSetFlagDialog,
  openChangeYourFateDialog,
  openTakeABreakDialog,
} from "./safety/sessionDialogs.js";
import {
  openBeginSessionDialog,
  openEndSessionDialog,
} from "./safety/sessionLifecycleDialogs.js";
import { isClockCommand, handleClockCommand, applyClockAdvances, registerClocksPanelHooks, renamePlanClocksBySubject } from "./clocks/clocks.js";
import { isRepairCommand, handleRepairCommand } from "./moves/repair.js";
import {
  isShipEnvisionCommand,
  handleShipEnvisionCommand,
  isShipHistoryCommand,
  handleShipHistoryCommand,
} from "./entities/shipEnvision.js";
import {
  isOracleAddCommand,
  handleOracleAddCommand,
  rehydrateCustomOracles,
} from "./oracles/customOracles.js";
import { initSpeechInput, disableSpeechInput } from "./input/speechInput.js";
import {
  narrateResolution,
  interrogateScene,
  postSessionRecap,
  postCampaignRecap,
  getCampaignRecap,
  registerRollingSummaryRefreshHook,
  registerXCardRedirectHook,
  registerStillBrokenNoteHook,
  registerDeletedChatHook,
  registerPublishedReflectionHook,
  narratorMemoryCard,
  refreshStaleSummaries,
  narratePacedInput,
  tellPacedLineNotNarrated,
} from "./narration/narrator.js";
import { isNarratorCommand, handleNarratorCommand } from "./narration/narratorDebug.js";
import { parseIronswornProgressRoll, classifyProgressRoll, ironswornRollKind, planNativeRollNarration } from "./narration/nativeProgressRoll.js";
import { claudeFailureReason } from "./narration/failureReason.js";
import { logPacingDecision } from "./pacing/telemetry.js";
import { invalidateActorCache, recalculateMomentumBounds, getActor, getPlayerActors, isPlayerCharacterActor, readVows, readCharacterSnapshot, markVowProgress, completeVowItem, applyMeterChanges, applyCompanionHealthChange, readSheetLegacy, recordGrantedReward, setSharedVowReward, setBondItemRank, setBondItemTicks, setVowItemTrack, vowCopyId, isVowCopy, vowLinkedConnectionId, registerSystemNoteAttribution, resetMomentumBases } from "./character/actorBridge.js";
import { mirrorLegacyToSheets, registerLegacySheetSyncHook, backfillLegacySheets } from "./multiplayer/sharedLegacies.js";
import { registerPrivateChannelSettings } from "./private-channel/index.js";
import { ensureHelpJournal } from "./help/helpJournal.js";
import { openSectorCreator } from "./sectors/sectorPanel.js";
import { openSystemTruthsDialog, generateLoreRecap, recordSystemTruths, reconcileSystemTruths, holdsTruths } from "./truths/generator.js";

import {
  openProgressTracks,
  registerProgressTrackHooks,
  listProgressTracks,
  markProgressById,
  adjustProgressById,
  addProgressTrack,
  completeProgressTrack,
  updateTrackFields,
  getProgressTrack,
} from "./ui/progressTracks.js";
import { applyExpeditionProgress, legacyRewardTicks, planRecommit, selectExpeditionTrack, UNNAMED_EXPEDITION_LABEL } from "./moves/expedition.js";
import { courseReroutedText } from "./moves/travel.js";
import { refusalNote } from "./moves/contracts/obligations.js";
import { offerable } from "./moves/contracts/pressGate.js";
import { siteNamedExactly } from "./sectors/precursorSites.js";
import { shouldPayFulfilledVow, selectVowTrack } from "./moves/vow.js";
import { isBattleStationsCommand, renderBattleStationsCardHtml } from "./moves/battleStations.js";
import {
  isShipMapCommand,
  generateShipMapForActor,
  findShipMapScene,
  registerShipMapSceneHooks,
} from "./moves/shipMapScene.js";
import { applyCombatProgress, finishCombat as finishCombatTrack, selectCombatTrack, selectRollerFight } from "./moves/combat.js";
import { buildCombatThresholdHtml, WAY_OUT_MOVES, stashPositionOnThresholdCard } from "./moves/combatThreshold.js";
import { moveDisplayName } from "./system/i18n.js";
import {
  enterCombatTracker,
  endCombatTracker,
  applyCombatPositionToTrack,
  registerCombatTrackerHooks,
  registerCombatTrackerSettings,
} from "./moves/combatTracker.js";
import { selectConnection, connectionsNamedByFragment, shouldForgeBond } from "./moves/developRelationship.js";
import { handleBondCommand } from "./moves/bondCommand.js";
import { postReachMilestoneCard } from "./moves/milestonePicker.js";
import { planReachMilestone, marksForSourceRank, namesCompletedVow, milestoneTicks } from "./moves/milestone.js";
import {
  collectFiringRiders,
  partitionRiders,
  applyMeterRiders,
  normaliseRider,
  settlePreRollChoices,
  dropUncheckedRiders,
} from "./moves/consequenceRiders.js";
import { promptRiders } from "./moves/riderDialog.js";

import { registerEntityPanelHooks } from "./ui/entityPanel.js";
import { registerChroniclePanelHooks } from "./character/chroniclePanel.js";

import {
  confirmInterpretation,
  registerSettings    as registerUISettings,
  registerSettingsHooks,
  getMischiefDial,
  getAutoRecapEnabled,
  getRecapGmOnly,
  getShipPositioningEnabled,
  getShipAutoMoveOnCourse,
} from "./ui/settingsPanel.js";

import {
  initWorldJournals,
  parseJournalCommand,
  executeJournalCommand,
  keepPreRecordSummaries,
} from "./world/worldJournal.js";
import { registerJournalSplitMerge } from "./world/journalSplitMerge.js";
import { registerSceneChallengeOffer } from "./moves/sceneChallengeOffer.js";
import {
  installConsoleInterceptor,
  flushErrorLogBuffer,
  registerErrorLogSocket,
} from "./logging/errorLog.js";
import { flushApiTransactionLogBuffer } from "./logging/apiTransactionLog.js";
import { showMoveRoll, showD100 } from "./dice/diceAnimation.js";

import {
  openCompanionToolbar,
  registerCompanionToolbarSettings,
} from "./ui/companionToolbar.js";
import { registerLayoutSettings, initLayoutMode } from "./ui/layoutMode.js";

import { wholeWordsFit, wholeWordPattern } from "./context/relevanceResolver.js";
import { placeNameAndLittleElse, withoutJourneyWords } from "./entities/nameMatch.js";
import { suppressScene, postXCardCard, clearXCard, registerXCardLatePostHook } from "./context/safety.js";
import { startScene, endScene, mergeOwnedFields, writeOwnedFields } from "./factContinuity/sceneLifecycle.js";
import { rollSessionIfDue, registerSessionActivityHook, registerSessionActivitySetting, SESSION_MINT_FIELDS, SESSION_IDLE_HOURS, isSessionActive, noteSessionBeingReplaced, noteSessionReplaced, sessionBeingReplaced, sessionInPlay, serialiseSessionMint } from "./session/lifecycle.js";
import { recordOracleResult } from "./oracles/oracleMemory.js";
import { reportSnapshotEvent, registerSnapshotEventsSetting } from "./narration/snapshotEvents.js";
import { serialiseCampaignStateWrite } from "./multiplayer/campaignStateChain.js";
import { openCorrectionDialog } from "./factContinuity/correctionDialog.js";
import { handleFactContinuityCommand } from "./factContinuity/chatCommands.js";
import { recordNameChange } from "./factContinuity/nameChanges.js";
import { requestOracleNarration } from "./oracles/oracleFollowup.js";
import { applySpotlightDefaultOff } from "./narration/spotlightDefault.js";
import { inferShipPosition, inferShipPositionFromEntityId, emptyPosition } from "./factContinuity/shipPosition.js";
import {
  routePacedInput,
  consumeForceMove,
  applyPaceCommand,
  markForceNextAsMove,
  resetRecentDensity,
  reviseLastDecision,
} from "./pacing/router.js";
import {
  isEncounterCommand,
  parseEncounterCommand,
  spawnEncounter,
} from "./system/encounterSpawn.js";
import { registerDraftCardHooks, undismissRecordName } from "./entities/entityExtractor.js";
import { registerConnectionDeleteHook } from "./entities/connection.js";
import { registerSwearVowHandler, registerSharedVowSyncHook, registerRewardChoiceHook, registerPlayerVowHook, registerPlayerVowSwearHook, registerPlayerVowLinkHook, reconcileUnswornVowCards } from "./session/swearVow.js";
import { onChatMessageRender }    from "./system/chatHooks.js";
import { renderSceneRolls }       from "./session/sceneSeeds.js";
import {
  isMigrateEntitiesCommand,
  handleMigrateEntitiesCommand,
  followEntityJournalRename,
} from "./entities/migrator.js";
import { registerSectorOverviewSync } from "./sectors/sectorOverview.js";
import {
  registerSectorSceneHooks,
  moveCommandVehicleTokenToDestination,
  syncCommandVehicleTokenToPosition,
  checkedTokenDragCourse,
} from "./sectors/sectorSceneHooks.js";
import { isCanonicalGM, hasKeyedActiveGM, advertiseClaudeKeyPresence, advertiseElevenLabsKeyPresence, advertiseOpenRouterKeyPresence, registerKeyRegistryHealing, onGmLoadChange, onGmStoodDown, gmPageCanAct } from "./multiplayer/gmGate.js";
import { settledWithin, WORLD_WRITE_WAIT_MS } from "./multiplayer/settleWithin.js";
import { registerConnectionWatch, pageIsStale } from "./multiplayer/connectionWatch.js";
import { registerGmRelaySocket, registerGmReadiness, announceGmRelayReady, requestGmAction } from "./multiplayer/gmRelay.js";
import { registerOracleConsultSocket } from "./oracles/oracleConsult.js";
import { registerPlansInPlaySocket, registerPlansTableViewSync, registerPlansTableViewSetting } from "./world/secrets.js";
import { STATED_SUFFER_MOVES, statedPricePreface } from "./moves/stakes.js";
import { narrateHeldUpgrade, keepHeldResultsOf, holdForUpgradeEnabled, actsAsRoller } from "./moves/heldResult.js";
import { relayCardAction, releaseSourceCard } from "./moves/cardActions.js";
import { HELD_FOR, heldForOf, markHeldFor, heldStateOf, takeHeldFor } from "./moves/heldMoves.js";
import { advanceClocksOnPayThePrice } from "./clocks/payThePriceClocks.js";
import { grantNextMoveBonus } from "./moves/nextMoveAdd.js";
import { registerSharedSupplyHook } from "./multiplayer/sharedSupply.js";
import { recordEvent } from "./record/record.js";
import { recordPlaceArrival } from "./record/tableSnapshot.js";
import { isWithinCommand, handleWithinCommand } from "./entities/withinCommand.js";
import { registerRecordCardHook, registerSceneStampHook } from "./record/cards.js";
import { registerSheetWatch, recordCause } from "./record/sheetWatch.js";
import { registerSessionLogView } from "./record/sessionLogView.js";
import { registerChronicleScribe } from "./record/chronicleView.js";
import { registerStarshipConditionSync, reconcileStarshipAssetConditions } from "./entities/ship.js";
import {
  DEFAULT_NARRATOR_VOICE_ID,
  DEFAULT_NPC_VOICE_ID,
  DEFAULT_NPC_FEMININE_VOICE_ID,
} from "./audio/elevenlabs.js";
import { getEntityDocument, readEntityFlag, registerSheetNotesRemovalHook } from "./entities/registry.js";
import { getCurrentSiteKind } from "./entities/location.js";
import { resolveSpeakerActorId, messageAuthorId } from "./multiplayer/speaker.js";
import { RUN_ON, dispatchChatCommand } from "./multiplayer/commandRouting.js";
import {
  configureMovePipeline,
  readMove,
  postTargetChoiceCard,
  rollMove,
  recordMove,
  finishMove,
  applyDevelopRelationship,
} from "./moves/movePipeline.js";
import {
  configureBatchDriver,
  registerBatchModeSettings,
  registerBatchModeDriver,
  handleBatchModeLine,
  isBatchModeEnabled,
  acceptRoundUpgrade,
  setBatchFreeFlowRunner,
  setBatchHeldMoveHost,
  noteMoveLockFreed,
  sheetRollJoinsRound,
  takeSheetRoll,
} from "./batch/driver.js";
import { registerRoundWindowHooks } from "./ui/roundWindow.js";

const MODULE_ID = "starforged-companion";

// In-flight !journal command promise. Foundry's createChatMessage hook is
// fire-and-forget for async handlers, so callers (notably integration tests)
// have no way to await the journal write chain after posting the message.
// We assign this synchronously inside the hook before the first await so
// callers can read it right after `await ChatMessage.create(...)` resolves.
let _lastJournalCommandWork = null;
export function getLastJournalCommandPromise() {
  return _lastJournalCommandWork;
}

/**
 * Read the fact-continuity master toggle. Defaults to enabled when the
 * setting hasn't been registered (early init, unit-test contexts).
 */
function factContinuityEnabledFromSettings() {
  try {
    return game.settings?.get(MODULE_ID, "factContinuity.enabled") !== false;
  } catch {
    return true;
  }
}


// ─────────────────────────────────────────────────────────────────────────────
// SETTINGS REGISTRATION
// ─────────────────────────────────────────────────────────────────────────────

/**
 * The world refused the keyed-GM registry write a GM's key change made
 * (claudeApiKey's onChange). The rejection was swallowed whole: every client
 * kept routing Claude work as before — the key just pasted never used, the
 * table still keyless — with no word to anyone (issue #337 Y40). Warned as
 * the ready-time advertise is, and the GM who changed the key is told. Only
 * a reload retries it: saving the same key again changes no setting.
 *
 * @param {Error} err
 */
function warnKeyAdvertiseRefused(err) {
  console.warn(`${MODULE_ID} | keyed-GM advertise failed:`, err);
  let keyed = true;
  try { keyed = !!game.settings.get(MODULE_ID, "claudeApiKey"); }
  catch (e) { console.debug?.(`${MODULE_ID} | keyed-GM advertise: key state unread:`, e?.message ?? e); }
  ui.notifications?.warn?.(keyed
    ? "Starforged Companion: your Claude key could not be registered for the table (the world did not save it) — the table will not route its narration to your key until you reload Foundry."
    : "Starforged Companion: your cleared Claude key could not be unregistered for the table (the world did not save it) — narration may still be routed to your client until you reload Foundry.");
}

/**
 * The world refused the audio-keyed GM registry write a GM's ElevenLabs key
 * change made: the table keeps sending keyless players' audio requests where
 * it did. Said as warnKeyAdvertiseRefused says it for the Claude key (issue
 * #337 Y40's rule; issue #342 Z67).
 *
 * @param {Error} err
 */
function warnAudioKeyAdvertiseRefused(err) {
  console.warn(`${MODULE_ID} | audio-keyed GM advertise failed:`, err);
  ui.notifications?.warn?.("Starforged Companion: your ElevenLabs key change could not be registered for the table (the world did not save it) — players' narrator audio is not routed by it until you reload Foundry.");
}

function registerCoreSettings() {
  game.settings.register(MODULE_ID, "campaignState", {
    name:    "Campaign State",
    hint:    "Persistent campaign data including World Truths, safety config, and entity records.",
    scope:   "world",
    config:  false,
    type:    Object,
    default: { ...CampaignStateSchema },
  });
  // The chat-activity stamp, its own setting beside campaignState (issue #342 Z01).
  registerSessionActivitySetting();
  registerSnapshotEventsSetting();         // #357: the events reported since the narrator's last world snapshot
  registerPlansTableViewSetting();         // #362 D1: what the table has been shown of the hidden plans (the canonical GM's view)

  game.settings.register(MODULE_ID, "claudeApiKey", {
    name:    "Claude API Key",
    hint:    "Your Anthropic API key. Stored locally in your browser — never sent to Foundry's server.",
    scope:   "client",
    config:  false,
    type:    String,
    default: "",
    // Keep the keyed-GM routing registry in sync the moment a GM enters or
    // clears their key, so the single-emitter pipeline always runs on a GM
    // that actually holds a key (see gmGate.js / advertiseClaudeKeyPresence).
    onChange: () => {
      advertiseClaudeKeyPresence().catch(warnKeyAdvertiseRefused);
      // An earlier session's summary owed while this browser had no key is
      // made now (issue #382; issue #347 AB15's case).
      refreshStaleSummaries().catch(() => {});
    },
  });

  // Keyed-GM routing registry — world-scoped list of GM user IDs whose client
  // currently holds a Claude key. The narration/move pipeline runs on exactly
  // one GM client (isCanonicalGM); this lets it pick a GM that actually has a
  // key instead of the bare lowest-userId GM, which silently broke every move
  // when a keyless player was promoted to GM. User IDs only are stored here —
  // never the key — so issue #209 (keys never leave the browser) still holds.
  game.settings.register(MODULE_ID, "keyedGmUserIds", {
    name:    "Keyed GM registry",
    scope:   "world",
    config:  false,
    type:    Array,
    default: [],
  });

  // OpenRouter API key — the user's BYOK credential for image generation.
  // OpenRouter is the only image backend; calls go directly from the browser
  // to openrouter.ai/api/v1/chat/completions.
  game.settings.register(MODULE_ID, "openRouterApiKey", {
    name:    "OpenRouter API Key",
    hint:    "OpenRouter API key for image generation. Get one at openrouter.ai. Stored locally in your browser.",
    scope:   "client",
    config:  false,
    type:    String,
    default: "",
    // A GM's key is advertised to the table, so a new card's automatic
    // portrait is made by a GM who holds one when the canonical GM, which
    // runs the seeds, does not (gmGate.isArtGM — AUTOSEED-KEYLESS-CANONICAL).
    onChange: () => { advertiseOpenRouterKeyPresence().catch(err =>
      console.warn(`${MODULE_ID} | art-keyed GM advertise failed:`, err)); },
  });
  // The GMs whose client holds an OpenRouter key — user ids only, never the
  // key (issue #209), as audioKeyedGmUserIds is for the ElevenLabs key.
  game.settings.register(MODULE_ID, "artKeyedGmUserIds", {
    name:    "Art-keyed GM registry",
    scope:   "world",
    config:  false,
    type:    Array,
    default: [],
  });

  game.settings.register(MODULE_ID, "openRouterImageModel", {
    name:    "OpenRouter Image Model",
    hint:    "OpenRouter model identifier for image generation. Default: black-forest-labs/flux.2-pro.",
    scope:   "world",
    config:  true,
    type:    String,
    default: "black-forest-labs/flux.2-pro",
  });

  game.settings.register(MODULE_ID, "sectorArtEnabled", {
    name:    "Generate Sector Background Art",
    hint:    "Generate a background image (via OpenRouter, FLUX.2 Pro by default) for each new sector. Requires the OpenRouter API key.",
    scope:   "world",
    config:  true,
    type:    Boolean,
    default: true,
  });

  game.settings.register(MODULE_ID, "shipMapEnabled", {
    name:    "Generate Ship Deck-Plan Maps (Battle Stations!)",
    hint:    "Build a deck-plan Scene with the 11 shipboard-combat stations pinned when a command vehicle is created or finalised. You can also build one on demand with the !shipmap chat command.",
    scope:   "world",
    config:  true,
    type:    Boolean,
    default: true,
  });

  game.settings.register(MODULE_ID, "shipMapArtEnabled", {
    name:    "Generate Ship Deck-Plan Art",
    hint:    "When ship deck-plan maps are enabled, generate a top-down deck-plan background image (via OpenRouter) for each ship map. Requires the OpenRouter API key; falls back to a schematic hull outline when off or unavailable.",
    scope:   "world",
    config:  true,
    type:    Boolean,
    default: true,
  });

  game.settings.register(MODULE_ID, "shipMapVisionEnabled", {
    name:    "Place Stations on Deck-Plan Art (Vision)",
    hint:    "When deck-plan art is generated, ask a vision-capable Claude model to locate each station on the image so the pins land on the compartments the art drew. Requires the Claude API key. Falls back to the fixed schematic layout when off, without a key, or when the result is unreliable.",
    scope:   "world",
    config:  true,
    type:    Boolean,
    default: true,
  });

  game.settings.register(MODULE_ID, "sectorNarratorStubsEnabled", {
    name:    "Generate Sector Narrator Stubs",
    hint:    "Generate atmospheric descriptions for new sectors and settlements. Requires Claude API Key.",
    scope:   "world",
    config:  true,
    type:    Boolean,
    default: true,
  });

  game.settings.register(MODULE_ID, "sectorEntityPortraitsEnabled", {
    name:    "Generate Sector Entity Portraits",
    hint:    "Auto-finalize each settlement created by the Sector Creator and generate its portrait + token image. Requires the OpenRouter API key.",
    scope:   "world",
    config:  true,
    type:    Boolean,
    default: true,
  });

  game.settings.register(MODULE_ID, "autoSeedStarship", {
    name:    "Auto-Seed Starship Details",
    hint:    "Roll the starship Type / First Look / Mission oracles, install matching modules, write the Notes, and generate a portrait AT CREATION. Off by default — new starships are created blank so you can set them up first, then populate them with the ✦ Finalise button in the Entities panel.",
    scope:   "world",
    config:  true,
    type:    Boolean,
    default: false,
  });

  game.settings.register(MODULE_ID, "autoSeedConnection", {
    name:    "Auto-Seed NPC / Connection Details",
    hint:    "Roll the Character First Look / Initial Disposition / Role / Goal oracles into a new NPC card's Characteristics, write a Notes introduction, and generate a portrait AT CREATION. Off by default — new NPC cards are created blank; populate them with the ✦ Finalise button in the Entities panel.",
    scope:   "world",
    config:  true,
    type:    Boolean,
    default: false,
  });

  game.settings.register(MODULE_ID, "speechInputEnabled", {
    name:     "Push-to-Talk",
    hint:     "Push-to-talk speech input (adds a 🎙 button to the chat bar). On by default for every player; this is a per-player, per-device setting — turn it off here if you don't want it. Requires a Chromium-based browser and microphone permission.",
    scope:    "client",
    config:   true,
    type:     Boolean,
    default:  true,
    onChange: (value) => {
      if (!value) {
        disableSpeechInput();
        return;
      }
      initSpeechInput();
      // The chat's render hooks add the 🎙 button only when it re-renders.
      const chatRoot = globalThis.ui?.chat?.element ?? globalThis.document?.body;
      if (chatRoot) injectPushToTalkButton(chatRoot);
    },
  });

  game.settings.register(MODULE_ID, "speechLanguage", {
    name:     "Speech Input Language",
    hint:     "BCP 47 language tag for speech recognition, e.g. en-US, en-GB.",
    scope:    "client",
    config:   true,
    type:     String,
    default:  "en-US",
    // The language is read when the speech controller is built, so a change
    // was ignored until a reload (issue #326 W87): rebuild it, as the
    // Push-to-Talk switch does (#306 R10). Push-to-talk switched off stays off.
    onChange: () => {
      if (game.settings.get(MODULE_ID, "speechInputEnabled")) initSpeechInput();
    },
  });

  // -------------------------------------------------------------------------
  // Audio narration (issue #221 (Audio Narration))
  //
  // World-scoped GM controls: master toggle, voice IDs, model, speed, cache
  // cap. Client-scoped per-player controls: API key, client enable, volume,
  // autoplay. The Companion Settings panel surfaces these through a dedicated
  // Audio tab; none of them appear in Foundry's default Configure Settings
  // dialog.
  // -------------------------------------------------------------------------
  game.settings.register(MODULE_ID, "audio.enabled", {
    name: "Audio narration enabled", scope: "world", config: false,
    type: Boolean, default: true,
  });
  // Auto-apply asset consequence riders (momentum/meters/integrity/progress
  // from a move's outcome) so the player doesn't adjust resources by hand.
  // Optional/choice/ambiguous-progress riders still prompt. GM can disable.
  game.settings.register(MODULE_ID, "riders.autoApply", {
    name: "Auto-apply asset consequence riders",
    hint: "When a move's outcome triggers an asset effect (e.g. +1 momentum on a strong hit), apply it automatically. Optional or 'choose one' effects ask first. Effects are read from the asset text using the GM's Claude key (the same one narration uses, via the GM client) — players don't need their own key.",
    scope: "world", config: true, type: Boolean, default: true,
  });
  game.settings.register(MODULE_ID, "audio.narratorVoiceId", {
    name: "Narrator voice ID", scope: "world", config: false,
    type: String, default: DEFAULT_NARRATOR_VOICE_ID,
  });
  game.settings.register(MODULE_ID, "audio.npcVoiceId", {
    name: "NPC voice ID", scope: "world", config: false,
    type: String, default: DEFAULT_NPC_VOICE_ID,
  });
  // Pronoun-keyed NPC voices (v1.7.11 finding F). When set, an NPC card's
  // focal connection picks the voice matching its established pronouns;
  // empty falls back to audio.npcVoiceId so existing worlds are unchanged.
  // Feminine defaults to Rachel (21m00…) so she/her NPCs sound distinct from
  // the narrator out of the box.
  game.settings.register(MODULE_ID, "audio.npcVoiceFeminine", {
    name: "NPC voice — feminine (she/her)", scope: "world", config: false,
    type: String, default: DEFAULT_NPC_FEMININE_VOICE_ID,
  });
  game.settings.register(MODULE_ID, "audio.npcVoiceMasculine", {
    name: "NPC voice — masculine (he/him)", scope: "world", config: false,
    type: String, default: "",
  });
  game.settings.register(MODULE_ID, "audio.npcVoiceNeutral", {
    name: "NPC voice — neutral (they/them)", scope: "world", config: false,
    type: String, default: "",
  });
  game.settings.register(MODULE_ID, "audio.modelId", {
    name: "ElevenLabs model", scope: "world", config: false,
    type: String, default: "eleven_flash_v2_5",
  });
  game.settings.register(MODULE_ID, "audio.speed", {
    name: "Playback speed", scope: "world", config: false,
    type: Number, default: 1.0, range: { min: 0.7, max: 1.5, step: 0.1 },
  });

  game.settings.register(MODULE_ID, "elevenLabsApiKey", {
    name: "ElevenLabs API Key",
    hint: "Your ElevenLabs API key. Stored locally in your browser — never sent to Foundry's server.",
    scope: "client", config: false, type: String, default: "",
    // A GM's key is advertised to the table, so a keyless player's audio
    // request is answered by a GM who can make the clip (gmGate.isAudioGM —
    // issue #342 Z67).
    onChange: () => { advertiseElevenLabsKeyPresence().catch(warnAudioKeyAdvertiseRefused); },
  });
  // The GMs whose client holds an ElevenLabs key — user ids only, never the
  // key (issue #209), as keyedGmUserIds is for the Claude key. The keyless
  // players' narrator audio is served by the lowest-id one (issue #342 Z67).
  game.settings.register(MODULE_ID, "audioKeyedGmUserIds", {
    name: "Audio-keyed GM registry", scope: "world", config: false,
    type: Array, default: [],
  });
  game.settings.register(MODULE_ID, "audio.clientEnabled", {
    name: "Enable audio narration on this client", scope: "client",
    config: false, type: Boolean, default: true,
  });
  game.settings.register(MODULE_ID, "audio.volume", {
    name: "Audio volume", scope: "client", config: false,
    type: Number, default: 0.8, range: { min: 0, max: 1, step: 0.05 },
  });
  game.settings.register(MODULE_ID, "audio.autoplay", {
    name: "Auto-play narrator audio", scope: "client", config: false,
    type: Boolean, default: false,
  });
}


/**
 * Log a one-line summary of the current art-generation configuration and
 * surface the most common misconfiguration (no OpenRouter key while sector
 * art is enabled) to the GM as a permanent toast.
 *
 * Exported for unit testing.
 */
export function logArtBackendStatus() {
  try {
    const openRouterKeySet = !!game.settings.get(MODULE_ID, "openRouterApiKey");
    const sectorArt        = game.settings.get(MODULE_ID, "sectorArtEnabled");
    const orModel          = game.settings.get(MODULE_ID, "openRouterImageModel");

    console.log(
      `${MODULE_ID} | Art status: sectorArtEnabled=${sectorArt}, ` +
      `openRouterKey=${openRouterKeySet ? "set" : "unset"}, ` +
      `openRouterModel=${orModel}`
    );

    if (!openRouterKeySet && sectorArt) {
      ui.notifications?.warn(
        "Starforged Companion: Sector art is enabled but no OpenRouter API key is set. " +
        "Open Companion Settings → About and paste your OpenRouter key (sk-or-v1-...) to enable art.",
        { permanent: true }
      );
    }
  } catch (err) {
    console.warn(`${MODULE_ID} | logArtBackendStatus failed:`, err);
  }
}


// ─────────────────────────────────────────────────────────────────────────────
// SESSION ID MANAGEMENT
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Resume the session in progress on world load, or close it out and start a
 * new one when it is over — End a Session marked it, or nothing was posted to
 * chat for SESSION_IDLE_HOURS (rollSessionIfDue, src/session/lifecycle.js).
 * A reload mid-session resumes it however long the session has run; it used
 * to re-mint any reload four hours after the mint (issue #286 C4).
 *
 * Mutates campaignState; the caller persists SESSION_MINT_FIELDS. Exported
 * for unit testing; called from the ready hook (canonical GM).
 *
 * @param {Object} campaignState
 * @returns {Promise<Object>} the same campaignState
 */
export async function initSessionId(campaignState) {
  if (!(await rollSessionIfDue(campaignState))) {
    console.log(`${MODULE_ID} | Resuming session: ${campaignState.currentSessionId}`);
    return campaignState;
  }
  console.log(
    `${MODULE_ID} | New session: ${campaignState.currentSessionId} ` +
    `(#${campaignState.sessionNumber})`
  );
  return campaignState;
}


// ─────────────────────────────────────────────────────────────────────────────
// CHAT COMMAND ROUTING — who runs which command
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Ordered command routes — first match wins, exactly the order the old
 * if-chain checked predicates in (some predicates overlap textually).
 * `run` receives the ChatMessage. Each route's `runOn` policy (AUTHOR /
 * CANONICAL_GM / CLAUDE) is applied by src/multiplayer/commandRouting.js.
 * Exported for the routing matrix (tests/unit/multiplayerRouting.test.js),
 * which runs every route under every table shape on the multi-client harness.
 */
export const CHAT_COMMAND_ROUTES = [
  { name: "@scene",            match: isSceneQuery,              runOn: RUN_ON.CLAUDE,       run: handleSceneQueryCommand },
  { name: "!sector",           match: isSectorCommand,           runOn: RUN_ON.AUTHOR,       run: handleSectorCommand },
  { name: "!x",                match: isXCardCommand,            runOn: RUN_ON.CANONICAL_GM, run: handleXCardCommand },
  { name: "!at",               match: isAtCommand,               runOn: RUN_ON.AUTHOR,       run: handleAtCommand },
  // The settlement a location is within (issue #393 D3): the GM's word, on the GM's client.
  { name: "!within",           match: isWithinCommand,           runOn: RUN_ON.AUTHOR,       run: handleWithinCommand },
  // !journal assigns the in-flight work synchronously (before any await) so
  // callers that grab it right after `ChatMessage.create()` resolves can await
  // the full journal write chain. See getLastJournalCommandPromise().
  { name: "!journal",          match: isJournalCommand,          runOn: RUN_ON.AUTHOR,
    run: (message) => (_lastJournalCommandWork = handleJournalCommand(message)) },
  { name: "!scene",            match: isSceneCommand,            runOn: RUN_ON.AUTHOR,       run: handleSceneCommand },
  { name: "!truth / !state",   match: isFactContinuityCommand,   runOn: RUN_ON.AUTHOR,       run: handleFactContinuityCommand },
  { name: "!truths",           match: isTruthsCommand,           runOn: RUN_ON.AUTHOR,       run: handleTruthsCommand },
  { name: "!lore",             match: isLoreCommand,             runOn: RUN_ON.AUTHOR,       run: handleLoreCommand },
  { name: "!sfc encounter",    match: isEncounterCommand,        runOn: RUN_ON.AUTHOR,       run: handleEncounterCommand },
  { name: "!recap",            match: isRecapCommand,            runOn: RUN_ON.CLAUDE,       run: handleRecapCommand },
  { name: "!recap (GM-only)",  match: isDeniedRecapCommand,      runOn: RUN_ON.AUTHOR,       run: handleDeniedRecapCommand },
  { name: "!pace",             match: isPaceCommand,             runOn: RUN_ON.AUTHOR,       run: handlePaceCommand },
  // !narrator debug shows this browser's own capture of the last narrator
  // request (narration/narratorDebug.js), so it runs where it was typed.
  { name: "!narrator",         match: isNarratorCommand,         runOn: RUN_ON.AUTHOR,       run: handleNarratorCommand },
  { name: "!migrate-entities", match: isMigrateEntitiesCommand,  runOn: RUN_ON.AUTHOR,       run: handleMigrateEntitiesCommand },
  { name: "!oracle",           match: isOracleCommand,           runOn: RUN_ON.AUTHOR,       run: handleOracleCommand },
  { name: "!pay-the-price",    match: isPayThePriceCommand,      runOn: RUN_ON.AUTHOR,       run: handlePayThePriceCommand },
  { name: "!bond",             match: isBondCommand,             runOn: RUN_ON.AUTHOR,       run: handleBondCommand },
  { name: "!sever",            match: isSeverCommand,            runOn: RUN_ON.AUTHOR,       run: handleSeverCommand },
  { name: "!reset-momentum",   match: isResetMomentumCommand,    runOn: RUN_ON.AUTHOR,       run: handleResetMomentumCommand },
  // Session safety / lifecycle — DialogV2 surfaces on the typist's screen;
  // their world writes relay to the GM from the dialogs' own apply paths.
  { name: "!flag",             match: isFlagCommand,             runOn: RUN_ON.AUTHOR,       run: () => openSetFlagDialog() },
  { name: "!fate",             match: isFateCommand,             runOn: RUN_ON.AUTHOR,       run: () => openChangeYourFateDialog() },
  { name: "!break",            match: isBreakCommand,            runOn: RUN_ON.AUTHOR,       run: () => openTakeABreakDialog() },
  { name: "!begin-session",    match: isBeginSessionCommand,     runOn: RUN_ON.AUTHOR,       run: () => openBeginSessionDialog() },
  { name: "!end-session",      match: isEndSessionCommand,       runOn: RUN_ON.AUTHOR,       run: () => openEndSessionDialog() },
  { name: "!incite",           match: isIncitingIncidentCommand, runOn: RUN_ON.CLAUDE,       run: handleIncitingIncidentCommand },
  { name: "!reveal-site",      match: isRevealSiteCommand,       runOn: RUN_ON.AUTHOR,       run: handleRevealSiteCommand },
  { name: "!clear-site",       match: isClearSiteCommand,        runOn: RUN_ON.AUTHOR,       run: handleClearSiteCommand },
  { name: "!clock",            match: isClockCommand,            runOn: RUN_ON.AUTHOR,       run: handleClockCommand },
  { name: "!repair",           match: isRepairCommand,           runOn: RUN_ON.AUTHOR,       run: handleRepairCommand },
  { name: "!stations",         match: isBattleStationsCommand,   runOn: RUN_ON.AUTHOR,       run: handleBattleStationsCommand },
  { name: "!shipmap",          match: isShipMapCommand,          runOn: RUN_ON.AUTHOR,       run: handleShipMapCommand },
  { name: "!ship envision",    match: isShipEnvisionCommand,     runOn: RUN_ON.CLAUDE,       run: handleShipEnvisionCommand },
  { name: "!ship history",     match: isShipHistoryCommand,      runOn: RUN_ON.CLAUDE,       run: handleShipHistoryCommand },
  { name: "!oracle-add",       match: isOracleAddCommand,        runOn: RUN_ON.AUTHOR,       run: handleOracleAddCommand },
  { name: "!roll",             match: isRollCommand,             runOn: RUN_ON.AUTHOR,       run: handleRollCommand },
];

/**
 * @scene — scene interrogation. Resets the recent move-density window so the
 * pacing classifier doesn't carry over a run of MOVE decisions. RUN_ON.CLAUDE:
 * it calls Claude on the keyed canonical GM when one is connected; otherwise
 * on the author's client, which narrates and relays the narrator side-data to
 * the canonical GM (issue #286 D2).
 *
 * It asks about the scene in progress, so it continues that scene (issue #286
 * A4): interrogateScene starts one only when none is active (on the canonical
 * GM). It used to end the scene first, so the answer was written without the
 * frame, truths, state or CORRECTED list it was asked about. Scenes end at
 * `!scene end`, End Session and the 4-hour re-mint.
 */
async function handleSceneQueryCommand(message) {
  const text     = message.content?.trim() ?? "";
  const question = text.replace(/^@scene\s*/i, "").trim();
  if (!question) {
    console.debug(`${MODULE_ID} | @scene: empty question — nothing to ask.`);
    return;
  }
  // A working copy: the answer mints a scene and applies its sidecar on the
  // object it is given, and a refused write must leave this client's cached
  // setting as the world has it (issue #329 X09).
  const campaignState = foundry.utils.deepClone(game.settings.get(MODULE_ID, "campaignState") ?? {});
  resetRecentDensity();
  // Full speaker resolution (token selection → bound character →
  // ownership → fallback) — the bound-character-only read this
  // replaces attributed every @scene to the default PC in multiplayer.
  await interrogateScene(question, campaignState, {
    speakerActorId: resolveSpeakerActorId(message, campaignState),
  });
}

/** !truths — open the system World Truths dialog (GM only). */
function handleTruthsCommand() {
  if (!game.user.isGM) {
    ui.notifications.warn("!truths is GM-only.");
    return;
  }
  openSystemTruthsDialog();
}

/** !lore — generate and post the narrator world-truths recap (GM only). */
async function handleLoreCommand() {
  if (!game.user.isGM) {
    ui.notifications.warn("!lore is GM-only.");
    return;
  }
  const campaignState = game.settings.get(MODULE_ID, "campaignState");
  await generateLoreRecap(campaignState).catch(err =>
    console.error(`${MODULE_ID} | !lore failed:`, err)
  );
}

/** !sfc encounter <name> — spawn a canonical foundry-ironsworn encounter. */
async function handleEncounterCommand(message) {
  const name = parseEncounterCommand(message.content);
  if (!name) return;
  await spawnEncounter(name).catch(err =>
    console.error(`${MODULE_ID} | encounter spawn failed:`, err)
  );
}

/** !recap [session [N] | campaign] — post a recap (RUN_ON.CLAUDE: Claude call). */
async function handleRecapCommand(message) {
  const text = message.content?.trim() ?? "";
  const campaignState = game.settings.get(MODULE_ID, "campaignState");
  const session = /^!recap\s+session(?:\s+(\d+))?/i.exec(text);
  if (session) {
    // `!recap session 3` recaps session 3 — the number was matched and dropped,
    // so every N recapped the current session (issue #322 V05).
    await postSessionRecap(campaignState, null, { sessionNumber: session[1] ? Number(session[1]) : null });
  } else {
    await postCampaignRecap(campaignState);
  }
}

/** A player's `!recap` while the "Recap GM-only" setting is on. */
function handleDeniedRecapCommand() {
  ui.notifications?.warn("Starforged Companion: !recap is GM-only (the GM can change this in Companion Settings).");
}

/**
 * !stations — post the Battle Stations! shipboard-combat play aid (the 11 crew
 * roles). Any player may invoke; it's a static reference card.
 */
async function handleBattleStationsCommand() {
  await ChatMessage.create({
    content: renderBattleStationsCardHtml(),
    flags:   { [MODULE_ID]: { battleStationsCard: true } },
  }).catch(err => console.warn(`${MODULE_ID} | !stations card failed:`, err?.message ?? err));
}

// ──────────────────────────────────────────���─────────────────────────────────���
// CHAT MESSAGE HOOK — MOVE INTERPRETATION PIPELINE
// ────────────────────────────────────────────────────���────────────────────────

// The move pipeline's stages (src/moves/movePipeline.js) post and apply through
// these helpers, which stay here beside the cards and appliers they share
// with the card buttons and the result upgrades (issue #340 Phase 0).
configureMovePipeline({
  postWhichFightCard, postWhichVowCard, postWhichLegacyCard, postTrackGoneCard,
  applyOutcomeEffects, addLegacyTicks, postDevelopRelationshipCard, applyReachMilestone,
  postForgeABondCard, postExpeditionFinishCard, noteUnsavedOnCopy, postSceneFinishCard,
  postRecommitOfferCard, postVowRecommitOfferCard, postBondRecommitOfferCard,
  resolveVowItemCopies, completeVowItemByName, postFulfillVowCard, payFulfilledVowNative,
  postForsakeVowCard, postDecisiveActionCostCard, postMovePayThePriceCard, postMoveResult,
  reportUnsavedMoveRecord, applyMoveConsequenceRiders,
  resolveCurrentLocationName,
});

// A Batch Mode round claims and releases the move lock through its own paths
// (issue #340): the claim for its rolls and records, again for its narration.
// A round waiting for the lock reads whether it is free as this client knows
// it — a free-flow claim on its way included.
configureBatchDriver({
  claimMoveLock:   claimPendingMoveLock,
  releaseMoveLock: releasePendingMoveLock,
  moveLockFree:    isMoveLockFreeHere,
});

/**
 * The narrator a Burn Momentum / Improve Result re-narrates through. An
 * upgrade of a Batch Mode round entry not yet narrated hands the round the
 * upgraded resolution, keyed by the original resolution's id (`upgradeOf`),
 * instead of narrating — the round narrates once, telling the final outcomes
 * (issue #340). Every other upgrade is narrated as before.
 *
 * @param {Object} resolution — the upgraded outcome's
 * @param {Object} campaignState — the upgrade's working copy
 * @param {{ speakerActorId?: string|null, upgradeOf?: string|null, kind?: string }} [options]
 * @returns {Promise<string|null>}
 */
async function narrateUpgradedResolution(resolution, campaignState, options = {}) {
  if (options.upgradeOf && await acceptRoundUpgrade(options.upgradeOf, resolution, options.kind ?? "burn")) return null;
  // A free-flow result held for the choice (issue #354 P2-10): the upgraded
  // result is the move's one narration — heldResult.js closes the wait, pays
  // the held price if this result pays one too, and narrates it.
  if (options.upgradeOf) {
    const told = await narrateHeldUpgrade(options.upgradeOf, resolution, campaignState, options);
    if (told !== undefined) return told;
  }
  return narrateResolution(resolution, campaignState, { speakerActorId: options.speakerActorId ?? null });
}

// The card claims whose button posts an earlier line again, word for word: a
// paced card's Roll <move> (`rolled`) and a "Not rolled" notice's Narrate it
// — no move (`narrated`) — cardActions.js applyPacedRoll / applyNotRolledNarrate.
const REPOSTING_CLAIMS = new Set(["rolled", "narrated"]);

/**
 * Record a line of play (issue #382): how it reached the pipeline is read
 * from the message's own flags — typed, a card's button, a ship token's drop,
 * or a "Narrate it — no move" — and a line a button posted again, word for
 * word, is marked `repost` (the read keeps it with the line it repeats).
 *
 * @param {ChatMessage} message
 * @param {string|null} speakerActorId
 */
function recordLine(message, speakerActorId) {
  const f = message.flags?.[MODULE_ID] ?? {};
  const forcedMoveId = typeof f.forcedMoveId === "string" && f.forcedMoveId ? f.forcedMoveId : null;
  const via = f.narrateOnly === true ? "narrate-only"
    : f.tokenDragSetCourse ? "token"
      : (f.bypassPacing === true || forcedMoveId) ? "button"
        : "typed";
  const repost = REPOSTING_CLAIMS.has(f.sourceCard?.claim);
  recordEvent("line", {
    who:  { user: messageAuthorId(message), actor: speakerActorId },
    ref:  { line: message.id ?? null },
    d:    { via, ...(forcedMoveId ? { forcedMoveId } : {}), ...(repost ? { repost: true } : {}) },
    text: lineOf(message),
  });
}

/**
 * Intercept outgoing chat messages and route player narration through
 * the move interpretation pipeline.
 *
 * Pipeline:
 *   1. Player narration arrives (typed or speech-transcribed)
 *   2. interpretMove() calls Claude API → returns identified move + stat + rationale
 *   3. Mischief aside generated (if mischiefApplied) and stored on interpretation
 *   4. MoveConfirmDialog shown — the GM accepts, or cancels (nothing is
 *      rolled: the table is told and a card's button handed back)
 *   5. resolveMove() rolls dice, calculates outcome, applies consequences
 *   6. (retired 2026-07) the context packet is no longer built — narrator
 *      context flows through buildNarratorExtras (FACTION-PACKET-DEAD)
 *   7. postMoveResult() posts HTML move result card
 *   8. narrateResolution() calls Claude directly, posts narration card
 *   9. persistResolution() applies meter/track changes to character and campaign state
 *
 * A forced move a claimed card button posted (`deferWhileBusy`) that arrives
 * while another move holds the lock is held and run when the lock frees —
 * see deferForcedMove (issue #325 W02) — and one that arrives before a
 * session has begun is held until one does (issue #329 X14). Each hold is
 * stamped on its message, so a reload re-reads it (FORCED-MOVE-HOLD-RELOAD).
 */
export function registerChatHook() {
  const onMessage = async (message, hookOptions = {}) => {
    // A held move this page handed back, on a page that is no longer the
    // canonical GM's (its canonicity moved while the hold's stamp came off):
    // held again, and handed to the canonical GM by the drain that follows.
    // The canonical-GM gate below returned on it — and Batch Mode's step
    // before that swallowed it — so the move was never rolled
    // (FORCED-MOVE-HOLD-RELOAD).
    if (isHandedBackHeldMove(message) && !isCanonicalGM()) {
      holdForcedMove(message, HELD_FOR.LOCK);
      return;
    }

    // Chat commands (`@scene`, `!…`) — routed before the move pipeline. Every
    // command is consumed on EVERY client (so plain-narration handling below
    // never sees one) but executes only where its run-on policy says.
    if (await dispatchChatCommand(message, CHAT_COMMAND_ROUTES)) return;

    // A line under the minimum length is not sent to the narrator — and its
    // author is told, on their own client (issue #354 P2-05).
    if (isLineTooShortForNarrator(message)) {
      await tellLineTooShort(message).catch(err =>
        console.warn(`${MODULE_ID} | the too-short notice failed:`, err?.message ?? err));
      return;
    }
    if (!isPlayerNarration(message)) return;

    // Batch Mode (issue #340): chat is table talk — a typed line is not
    // narrated (its author's Round window keeps it as a draft) — and a card
    // button's move becomes its roller's round entry. A forced move whose
    // roller has no character in the round runs here as it does today, at
    // once while the round collects and after it when it resolves (the
    // driver hands it back, `batchReleased`). Commands ran above, as usual.
    // A "Not rolled" notice's "Narrate it — no move" posts the line again to
    // be narrated as it stands (issue #354 P2-01): never a round's entry.
    const narrateOnly = message.flags?.[MODULE_ID]?.narrateOnly === true;
    if (!hookOptions?.batchReleased && isBatchModeEnabled() && !narrateOnly && await handleBatchModeLine(message)) return;

    // Single-emitter gate. The createChatMessage hook fires on every
    // connected client; without this gate, every client ran pacing →
    // interpretation → narration → persistence, producing duplicate
    // narrator cards (real + fallback, since players' BYOK keys were
    // empty) and red permission toasts on non-GM clients trying to
    // write campaignState / create JournalEntryPages. The canonical
    // GM (lowest-userId active GM) is now the sole pipeline runner;
    // players just type and watch the narration appear.
    if (!isCanonicalGM()) return;

    // Session-active gate. Pre-session (the Session Panel's Begin
    // Session button has not been pressed yet, or End Session has
    // flipped the flag back to false), plain typed narration must NOT
    // trigger the implicit move-pipeline / paced-narrator path —
    // players can interact with cards (X-Card, draft Confirm/Dismiss,
    // recap Refresh) and run explicit narration commands (@scene,
    // !oracle yes, !pay-the-price, !lore — all caught by earlier
    // predicates above) without burning Claude credit on every chat
    // message during setup. See `src/session/lifecycle.js`.
    // The author is told why nothing happened (issue #329 X14): the line just
    // sat in chat, and a card button's forced move vanished. A claimed card's
    // forced move is held until a session begins, as the move lock holds it
    // (issue #325 W02) — its button reads taken everywhere. The session this
    // GM's world load is replacing is over at once, though its gate reads
    // open until the mint lands: a line typed meanwhile was narrated into it
    // after its LAST SESSION was taken, under its old id — the new session's
    // ring never showed it either (issue #345 AA58; Z24's rule for rounds).
    // A session over — four idle hours with the GM's game left loaded — is
    // not begun either: play went on in a session the Session panel read as
    // "Over", and the next reload closed it mid-scene; the notice points at
    // Begin a Session, which takes the boundary (issue #362 D14).
    let sessionActive = true;
    let sessionOver   = false;
    try {
      const gateState = game.settings.get(MODULE_ID, "campaignState");
      sessionActive = sessionInPlay(gateState);
      sessionOver   = !sessionActive && isSessionActive(gateState) && !sessionBeingReplaced(gateState);
    } catch (err) {
      // Defensive: if the read fails, fail-OPEN — treat the session as
      // active and run the pipeline. The downside of fail-closed is
      // "narration completely stops working on a module-load edge case",
      // which is worse than "pre-session narration runs once".
      console.warn(`${MODULE_ID} | session-active gate check failed (failing open):`, err?.message ?? err);
    }
    if (!sessionActive) {
      const held = message.flags?.[MODULE_ID]?.deferWhileBusy === true;
      // Stamped `heldFor: "session"` on its message before the notice: its
      // line says it is held, and a reload reads it back (FORCED-MOVE-HOLD-RELOAD).
      if (held) await deferForcedMove(message, { untilSession: true });
      await postSessionGateNotice(message, { held, over: sessionOver }).catch(err =>
        console.warn(`${MODULE_ID} | the no-session notice failed:`, err?.message ?? err));
      return;
    }
    _sessionGateTold.clear();

    // Resolve the speaking player's character — message.author.character
    // first, then ownership scan, then campaignState fallback. Pre-gate,
    // the pipeline always picked campaignState.characterIds[0] regardless
    // of who spoke; the narrator described Player A's PC even when Player
    // B was the one typing.
    const speakerActorId = resolveSpeakerActorId(
      message,
      game.settings.get(MODULE_ID, "campaignState"),
    );

    // The roller has gone on (issue #354 P2-10): a result of theirs still
    // held for Burn / Improve / Keep is kept — its price paid, its narration
    // posted — before this line is read, so the story stays in order. A
    // follow-up pressed on the held card itself is such a line: "burn
    // momentum before applying any other effects of the move". Only the
    // roller's own line (issue #362 D5, decided A): a GM's line is read as
    // the first PC's, and kept another player's result while they were still
    // choosing — a move it rolls for that PC keeps it first (rollMove).
    if (speakerActorId && actsAsRoller(message, speakerActorId)) {
      await keepHeldResultsOf(speakerActorId).catch(err =>
        console.warn(`${MODULE_ID} | a result held for its roller's choice could not be kept before their next line:`, err?.message ?? err));
    }

    // The line goes on the session record (issue #382): the table's own
    // words, by whoever typed them, for the character they speak for — what
    // the recap and the summary are given in place of a telling of it.
    recordLine(message, speakerActorId);

    // An offer's Roll carries the player's line on its flags (offerLine.js).
    const narration = lineOf(message);
    const apiKeyForPacing = game.settings.get(MODULE_ID, "claudeApiKey");

    // The line is narrated as it stands, with no move read into it (issue
    // #354 P2-01): its author cancelled the reading and asked for that.
    if (narrateOnly) {
      await narrateLineWithoutMove(narration, speakerActorId, { why: "narrated without a move at its author's request" });
      return;
    }

    // Per-message bypass — the "Roll <move>" button on an NWMA card re-posts
    // the player's input with `bypassPacing: true` so the classifier is
    // skipped and the move pipeline runs immediately. Cheaper than the
    // campaignState-scoped `!roll` flag and avoids any GM-write race.
    const bypassPacing = message.flags?.[MODULE_ID]?.bypassPacing === true;

    // The NWMA card also carries `forcedMoveId` — the move the pacing
    // classifier nominated. Honoring it skips the LLM interpretation and
    // prevents the re-classifier from picking a different move (e.g. the
    // input "search for Doctor Chen" reads as gather_information once the
    // pacing context is gone, even when the classifier nominated
    // make_a_connection).
    const forcedMoveId = typeof message.flags?.[MODULE_ID]?.forcedMoveId === "string"
      ? message.flags[MODULE_ID].forcedMoveId
      : null;

    // The Token-drag set_a_course affordance (fact-continuity §20.4b)
    // also forces a move. The destination name flows in via
    // `forcedMoveTarget` so the resolver / position-update path can
    // pick it up without re-interpreting the prose.
    const forcedMoveTarget = typeof message.flags?.[MODULE_ID]?.forcedMoveTarget === "string"
      ? message.flags[MODULE_ID].forcedMoveTarget
      : null;
    // A connection picker also names the connection's host Actor id — the
    // stable key the develop / forge branches resolve by (issue #301 B01).
    const forcedMoveTargetId = typeof message.flags?.[MODULE_ID]?.forcedMoveTargetId === "string"
      ? message.flags[MODULE_ID].forcedMoveTargetId
      : null;
    // Only what a ship-token drop could have produced: a sector map, the
    // command vehicle's token, a settlement pin (issue #347 AB23).
    const tokenDragSetCourse = checkedTokenDragCourse(message.flags?.[MODULE_ID]?.tokenDragSetCourse ?? null);
    // The connection a forced Swear an Iron Vow is sworn to — its card's: the
    // inciting vow's target, or the one a sheet-made vow is linked to. +1, or
    // +2 when bonded (issue #325 W18).
    const swearToConnection = typeof message.flags?.[MODULE_ID]?.swearToConnection === "string"
      ? message.flags[MODULE_ID].swearToConnection
      : null;

    // Pacing classifier — decides whether to run the move pipeline, narrate
    // only, or narrate with an inline move suggestion. The classifier runs
    // freely; only the MOVE branch claims the pendingMove lock below.
    const preState  = game.settings.get(MODULE_ID, "campaignState");
    const character = getActiveCharacterForPacing(preState, speakerActorId);
    let pacingResult = { runMove: true, decision: "MOVE", suggestedMove: null };
    if (!bypassPacing) {
      try {
        pacingResult = await routePacedInput({
          playerText: narration,
          campaignState: preState,
          character,
          apiKey: apiKeyForPacing,
          speakerActorId,
        });
      } catch (err) {
        console.error(`${MODULE_ID} | pacing router failed; falling through to move pipeline:`, err);
      }
    }
    if (!pacingResult.runMove) return;

    // A player with no character of their own, at a table of two or more PCs,
    // is not rolled as another player's PC (issue #326 D8, following #321
    // U23's rule): resolveSpeakerActorId gave them none — the first PC is only
    // a GM's, or the one PC's in solo play — and the pipeline's own fallback
    // to the first PC rolled the move with that PC's stats, landed its meters
    // on it and named it the roller. They are told, and nothing is rolled.
    if (!speakerActorId && getPlayerActors().length >= 2) {
      await postNoCharacterNotice(message).catch(err =>
        console.warn(`${MODULE_ID} | no-character notice failed:`, err?.message ?? err));
      // A card's press is handed back — the notice above says why (issue #347 AB06).
      await releaseSourceCard(message).catch(err =>
        console.warn(`${MODULE_ID} | handing the card back failed:`, err?.message ?? err));
      return;
    }

    // Concurrency guard — one move at a time. A second narration that arrives
    // while a pipeline is running would otherwise race on campaignState writes
    // and post duplicate narration cards.
    const campaignState = game.settings.get(MODULE_ID, "campaignState");

    // Claim the lock before any async work so other clients see it
    // immediately — this one at once (the claim is marked in flight), every
    // client once its write lands. The claimant rides it: if their browser
    // goes, the next canonical GM releases a lock nobody holds
    // (releaseLockOfDisconnectedGM, issue #325 W25). So does the claim's own
    // token: this pipeline releases the lock only while the store still holds
    // this claim — after a handover its GM may have claimed it again for a
    // later move (issue #329 X08). The claim is the round's claim
    // (claimPendingMoveLock): a copy of the store written on the client's
    // campaignState write chain. Set on the cache in place and written whole,
    // it was read inside the round trip of the write ahead and put that
    // write's fields back (CAMPSTATE-CHAIN-PARTIAL).
    const lock = await claimPendingMoveLock({ heldMove: isHandedBackHeldMove(message) });
    if (!lock.claim) {
      if (lock.busy) {
        // A claimed card's forced move is held, not dropped: its button reads
        // taken everywhere, so a drop lost the action (issue #325 W02).
        if (message.flags?.[MODULE_ID]?.deferWhileBusy === true) {
          await deferForcedMove(message);
          return;
        }
        ui?.notifications?.info(
          "Starforged Companion: A move is already being resolved. " +
          "Please wait for the current narration to complete.",
          { permanent: false }
        );
        // The pipeline runs on this (the GM's) client: the toast told only
        // this screen. Whoever typed the line — or pressed the inciting ⚔,
        // whose post is not held (Y36's rule) — is told, a card's press is
        // handed back, and the ⚔ re-arms (MOVE-BUSY-NOTICE; issue #347 AB06).
        await moveNotRolled(message, "busy", null);
        return;
      }
      // A held move handed back is held again until a write lands, not
      // dropped (issue #345 AA48).
      if (reholdRefusedForcedMove(message)) return;
      ui.notifications?.error?.("Starforged Companion: the move could not start — the world did not save it. Try again.");
      await moveNotRolled(message, "refused", null);
      return;
    }
    const lockClaim = lock.claim;
    // Whether this move has released its lock. Once it has, the lock may be
    // another move's: the early release below lets the next move start while
    // this one's rider prompt is open, so this move's finally must not clear
    // it again (issue #315 S01).
    let lockReleased = false;
    // Whether the early release was tried: the finally's release is then its
    // one retry (FREE-FLOW-RELEASE-REFUSED-TWICE).
    let releaseTried = false;

    const apiKey = apiKeyForPacing;
    const dial   = getMischiefDial();
    // Whether this move's dice were rolled: a forced move that leaves before
    // them is handed back to its card (issue #347 AB06).
    let diceRolled = false;

    try {
      // A `!roll` is spent by the line that runs — this one, now it holds the
      // lock — never by one the lock or the no-character check refused (issue
      // #331 X37). Inside the try: the finally releases the lock whatever it does.
      if (pacingResult.forced) await consumeForceMove(campaignState);

      // Stage 1 — read the line as a move (src/moves/movePipeline.js): the
      // forced move's interpretation or interpretMove's, its stat, the
      // scene-challenge variant, the Mischief aside, the abilities that apply
      // and their riders. A move that scores one of several open tracks and
      // names none is asked about instead of rolled.
      const read = await readMove({
        narration, speakerActorId, campaignState, apiKey, dial,
        // A waypoint card's 🔭 / 🌀 is where a discovery or a chaos is made
        // from (the move gate's FROM_A_WAYPOINT).
        forced: forcedMoveId ? { moveId: forcedMoveId, moveTarget: forcedMoveTarget, moveTargetId: forcedMoveTargetId,
          fromWaypoint: message.flags?.[MODULE_ID]?.fromWaypoint === true,
          // A GM's "Roll anyway" on a soft refusal's notice: the GM's word over
          // the sheet's (D2). Only a GM's post is trusted — a flag any client
          // could write.
          gateOverride: message.flags?.[MODULE_ID]?.gateOverride === true && message.author?.isGM === true,
          // The offer's reading, carried from its card by the GM's relay
          // (issue #384, slice 3): only a GM's post is trusted, and only for
          // the move it was read as.
          reading: message.author?.isGM === true && message.flags?.[MODULE_ID]?.forcedReading?.moveId === forcedMoveId
            ? message.flags[MODULE_ID].forcedReading : null,
          // An offer's Roll: its line was narrated on the offer's card
          // (cardActions.js applyPacedRoll; issue #388 #14).
          fromOffer: message.flags?.[MODULE_ID]?.fromOffer === true,
          // A card's or a panel's own words for the move, not the player's
          // (`madeLine`; issue #388 #10).
          madeLine: message.flags?.[MODULE_ID]?.madeLine === true } : null,
        swearToConnection,
        // The line reader's reading, carried (issue #384, slice 2): a line
        // it routed to a roll is not read again — the gate is asked once more
        // under the lock. None when nothing read it: pacing off, `!roll`, or
        // a failed reading — then readMove reads it (the reader's open mode,
        // a failed reading's second try).
        reading: pacingResult.reading?.interpretation && !pacingResult.reading.failed ? pacingResult.reading : null,
        // The line may be read as no move at all (issue #354 P2-01) — unless a
        // roll was asked for (`!roll`), or pacing is switched off (every line
        // is a move then, as it always was).
        allowNoMove: !pacingResult.forced && !pacingResult.pacingDisabled,
      });
      // No move is being made, or the reading is too unsure to roll: the line
      // is narrated, with the move it might be offered on its card (issue #354
      // P2-01). Under the move lock, which the finally releases.
      if (read.noMove) {
        await narrateLineWithoutMove(narration, speakerActorId, {
          offeredMove: read.noMove.offeredMove,
          why: read.noMove.refused
            ? `cannot be made: ${read.noMove.refused.code} — ${read.noMove.refused.why}`
            : read.noMove.lowConfidence ? "the move reading was unsure — narrated, the move offered" : "the interpreter read no move in it",
          rationale: read.noMove.rationale,
          pacing: pacingResult,
          refusal: read.noMove.refused ?? null,
        });
        return;
      }
      // A forced move, or a roll that was asked for, the move gate refuses
      // outright — nothing for it to act on (a Strike with no fight, a forge on
      // someone bonded): not rolled, no dialog; whoever pressed or typed it is
      // told why, and a card's press is handed back (overhaul 4).
      if (read.refused) {
        await moveNotRolled(message, "cannot", read.interpretation?.moveId ?? read.refused.moveId, { speakerActorId, refusal: read.refused });
        return;
      }
      if (read.targetChoice) {
        await postTargetChoiceCard(read, { narration, speakerActorId });
        return;
      }
      const { interpretation } = read;

      // Stage 2 — the GM confirms the reading (its abilities, a stat swap).
      // Cancelled (or the dialog closed), nothing is rolled: a card's button
      // is handed back and the table is told — it went nowhere in silence,
      // and the button read taken for good (alpha 23 playtest; issue #347
      // AB06). A typed line goes back to its author to re-word.
      const accepted = await confirmInterpretation(interpretation, { forced: !!forcedMoveId });
      // "No move — narrate" (issue #354 P2-01): the reading was wrong, the
      // line is not a move at all — it is narrated as it stands, with no move
      // offered. Cancel could only send the player off to re-word a line that
      // needed no re-wording.
      if (accepted === "narrate") {
        await narrateLineWithoutMove(narration, speakerActorId, {
          why: `the reading as ${moveDisplayName(interpretation?.moveId ?? "") || "a move"} was turned down — narrated without a move`,
          pacing: pacingResult,
        });
        return;
      }
      if (!accepted) {
        await moveNotRolled(message, "cancelled", interpretation?.moveId ?? null, { speakerActorId });
        return;
      }

      // Stage 3 — roll it, apply its outcome, post its result card. A
      // result whose card offers Burn Momentum or Improve Result is held
      // (issue #354 P2-10): its price and its narration wait for the roller's
      // Burn / Improve / Keep (moves/heldResult.js).
      const rolled = await rollMove({
        interpretation, campaignState, speakerActorId, narration,
        combatPosition: read.combatPosition,
        tokenDragSetCourse,
        incitingSwearMessageId: message.flags?.[MODULE_ID]?.incitingSwearMessageId ?? null,
        onDiceRolled: () => { diceRolled = true; },
        holdForUpgrade: game.user?.isGM === true && holdForUpgradeEnabled(),
      });
      // The gate at the dice refused it — the sheet changed since it was read
      // (a track ended, a patient healed, a connection bonded): not rolled,
      // and told why (overhaul 4; it was the track-gone card, issue #306 R06).
      if (rolled.refused) {
        await moveNotRolled(message, "cannot", interpretation?.moveId ?? null, { speakerActorId, refusal: rolled.refusal ?? null });
        return;
      }
      const { resolution, relevance } = rolled;

      // Step 10: narrate the consequence directly via Claude — no GM dependency.
      // The result card is on the table: the result is applied below whatever
      // happens to its narration. narrateResolution posts a fallback card when
      // the Claude call fails, but when the narrator card and that fallback
      // are both refused its rejection skipped the persist — the strong hit
      // showed and never landed (issue #322 V09).
      // The interpreter's target reaches the capture: a Make a Connection whose
      // narration names several known NPCs connects the one it reads
      // (KNOWN-NPC-CONNECTION-NO-TARGET).
      // A held result is narrated once its roller has chosen — not here.
      if (!rolled.held) await narrateResolution(resolution, campaignState, { relevance, speakerActorId, moveTarget: interpretation.moveTarget ?? null }).catch(err => {
        console.warn(`${MODULE_ID} | the move's narration could not be posted — its result is applied all the same:`, err?.message ?? err);
        ui.notifications?.warn?.("Starforged Companion: the narration could not be posted to chat; the move's result was still applied.");
      });

      // Only the GM can write world-scoped settings (campaignState).
      // Players trigger the pipeline but defer persistence to the GM's client.
      if (game.user.isGM) {
        // Stage 4 — record it: its meters and record (a refused record goes
        // to the GMs with a Retry), its Burn / Improve opened, the roller's
        // earlier cards' upgrades closed.
        await recordMove(rolled, campaignState);

        // The move is resolved, persisted, and narrated — the critical section
        // the concurrency lock guards (campaignState writes + narration) is now
        // complete. Release the lock HERE, before the interactive rider prompt.
        // applyMoveConsequenceRiders can open a GM dialog (riderDialog.js); if it
        // held the lock, an unanswered or unnoticed dialog left
        // campaignState.pendingMove = true and every subsequent player input hit
        // the "a move is already being resolved" guard — the v1.7.12 lockup
        // (known-issues PLAYTEST-1712 M/N, fixed here). The finally below
        // releases for the throw / cancelled-confirm paths, and retries a
        // release that was refused here.
        releaseTried = true;
        lockReleased = await releasePendingMoveLock(lockClaim);

        // Stage 5 — finish it: the asset consequence riders, whose prompt no
        // longer holds the move lock (released just above). GM-gated (world
        // writes).
        await finishMove(rolled, campaignState);
      }

    } catch (err) {
      console.error(`${MODULE_ID} | Move interpretation failed:`, err);
      // Worded by cause: only a refused key is about the key
      // (ERROR-TEXT-BLAMES-KEY).
      ui.notifications.error(`Starforged Companion: Move interpretation failed — ${claudeFailureReason(err)}.`);
      // Failed before its dice were rolled (rollMove's onDiceRolled): hand a
      // card's button back and tell its player, as a cancelled confirm does.
      if (!diceRolled) await moveNotRolled(message, "failed", null);
    } finally {
      // Safety net: release the lock if the pipeline threw or the confirm
      // dialog was cancelled before the success-path release above ran, or
      // that release was refused. Never once it has landed: a later move may
      // hold the lock by now (issue #315 S01). A release the world refuses
      // is tried once more — the early release's retry is this one — and,
      // refused again, the lock stays held until a reload: the GMs are told,
      // as a round's refused release tells them (issue #342 Z19). It was
      // dropped in silence (FREE-FLOW-RELEASE-REFUSED-TWICE).
      if (!lockReleased) lockReleased = await releasePendingMoveLock(lockClaim);
      if (!lockReleased && !releaseTried) lockReleased = await releasePendingMoveLock(lockClaim);
      // A page whose connection dropped saves nothing until it reloads: its
      // lock is released by the GM who saw it leave (W25), or by its own
      // reload (AB04) — not a refused release to report (issue #347
      // AB19-STALE-CACHE-WRITES).
      if (!lockReleased && !pageIsStale()) await postMoveLockNotReleasedCard();
    }
  };
  // A "Not rolled" notice puts a typed line back in its author's chat box
  // (registered first: the pipeline stays the last createChatMessage handler).
  Hooks.on("createChatMessage", restoreLineOnNotRolledNotice);
  Hooks.on("createChatMessage", onMessage);
  // A non-participant's forced move a Batch Mode round held while it resolved
  // runs through this pipeline once the round has closed (issue #340).
  setBatchFreeFlowRunner((message) => onMessage(message, { batchReleased: true }));
  // The holds a Batch Mode round kept, rebuilt from their messages after a
  // reload or by the GM taking over: a held sheet roll's outcome read again
  // from the system's roll card, and a hold that cannot be read again handed
  // back (FORCED-MOVE-HOLD-RELOAD).
  setBatchHeldMoveHost({ readSheetRoll: sheetRollOf, notRebuilt: heldMoveNotRebuilt });
  // A held forced move runs once a campaignState write leaves the lock free
  // — the pipeline's own release, a stale lock cleared at load (issue #325
  // W02) — or once the claim it was held behind is refused.
  _heldMovePipeline = onMessage;
  // …and the holds this page's earlier load kept are read back from their
  // messages: a reload lost every one, its card left claimed and the move
  // never rolled (FORCED-MOVE-HOLD-RELOAD).
  requeueHeldForcedMoves();
  Hooks.on("updateSetting", (setting) => {
    if (setting?.key !== `${MODULE_ID}.campaignState`) return;
    // A write landed: the world saves again, so a held move it refused goes (issue #345 AA48).
    _heldMovesWaitForLandedWrite = false;
    resetHeldMoveRetry();
    drainDeferredForcedMoves();
  });
  // A claim this client released, carried back by a write built from a cache
  // that had not seen the release, is put back by its claimant
  // (LOCK-RESURRECTED-BY-COGM-STALE-WRITE).
  Hooks.on("updateSetting", (setting) => Promise.resolve(restoreLockOverCarriedBackClaim(setting)).catch(err =>
    console.warn(`${MODULE_ID} | putting the move lock back failed:`, err?.message ?? err)));
  // …and the reverse: a live claim a co-GM's stale write freed is put back by
  // its claimant (LOCK-LOST-BY-COGM-STALE-WRITE); a claim of a GM who is gone,
  // carried back after the handover freed it, is freed again by the canonical
  // GM (LOCK-RESURRECTED-DEPARTED-CLAIMANT).
  Hooks.on("updateSetting", onLockFreedUnderLiveClaim);
  Hooks.on("updateSetting", (setting) => Promise.resolve(releaseLockOfAbsentClaimant(setting)).catch(err =>
    console.warn(`${MODULE_ID} | freeing a departed GM's move lock failed:`, err?.message ?? err)));
  // When the canonical GM changes, held forced moves follow it: this GM's go
  // to the new one (handOverHeldForcedMoves), or this GM drains its own once
  // it is the canonical GM again (issue #347 AB06). The GM canonical now also
  // reads back the holds stamped on their messages — a departed or reloaded
  // GM's, which no hand-over brings (FORCED-MOVE-HOLD-RELOAD).
  onGmLoadChange(() => {
    requeueHeldForcedMoves();
    drainDeferredForcedMoves();
  });
  // A GM who leaves mid-move takes their lock with them (issue #325 W25) —
  // and so does a GM whose page stood down: its connection dropped and came
  // back, perhaps before the server saw the old one go, and it writes nothing
  // more until it reloads (issue #347 AB19-STALE-CACHE-WRITES).
  Hooks.on("userConnected", (user, connected) => {
    releaseLockOfDisconnectedGM(user, connected).catch(err =>
      console.warn(`${MODULE_ID} | releasing a departed GM's move lock failed:`, err?.message ?? err));
  });
  onGmStoodDown(user => releaseLockOfDisconnectedGM(user, false));
}

// ── A move lock whose GM is gone (issue #325 W25) ──────────────────────────

/**
 * `userConnected(user, false)`: a GM who held the move lock left — their
 * browser crashed, closed or dropped mid-move. With two GMs, canonicity passes
 * to the other at once, but the only stale-lock reset was the `ready` hook of
 * the client canonical at its own load: every move was refused ("A move is
 * already being resolved") until such a GM reloaded. The new canonical GM
 * releases a lock the departed user held (`pendingMoveBy` — or, on a lock from
 * before the claimant was stamped, held by nobody named) and whispers the GMs
 * that the move may be incomplete.
 *
 * @param {User} user — the user who connected or left
 * @param {boolean} connected
 */
async function releaseLockOfDisconnectedGM(user, connected) {
  if (connected || !user?.isGM || !isCanonicalGM()) return;
  const cs = game.settings.get(MODULE_ID, "campaignState");
  if (!cs?.pendingMove) return;
  const holder = cs.pendingMoveBy ?? null;
  if (holder && holder !== user.id) return;
  const released = await releasePendingMoveLock();
  if (!released) return;
  console.warn(`${MODULE_ID} | ${user.name ?? user.id} left while a move was being resolved — the move lock is released.`);
  await postMoveLockReleasedCard(`${escapeChatHtml(user.name ?? "A GM")} disconnected while a move was being resolved.`);
}

/**
 * Whisper the GMs that a move lock nobody could still be resolving was
 * released, and that its move may be incomplete — the W25 handover's card,
 * and the `ready` resets' (issue #347 AB14: a sole GM who reloaded mid-move
 * had the lock reset in silence — the move's meters, record and Burn / Improve
 * never landed, its card's Burn read "available once recorded" for good, and a
 * retyped line rolled again on top of the first roll's marks). Never throws.
 *
 * @param {string} what — HTML: who left and when (escaped by the caller)
 * @returns {Promise<void>}
 */
async function postMoveLockReleasedCard(what) {
  await ChatMessage.create({
    content: `<div class="sf-ptp-card"><strong>Move lock released</strong><p>${what} The table can move again; that move's narration or its result may be incomplete — check its card.</p></div>`,
    whisper: gmUserIds(),
    flags:   { [MODULE_ID]: { moveLockReleasedCard: true } },
  }).catch(err => console.warn(`${MODULE_ID} | move-lock card failed:`, err?.message ?? err));
}

/**
 * The ready resets' wording for a lock whose claimant's page is gone.
 *
 * @param {string|null} holderId — the lock's `pendingMoveBy`
 * @returns {string} HTML
 */
function staleLockReleasedText(holderId) {
  const holder = holderId ? (game.users?.get?.(holderId) ?? null) : null;
  const who = holder?.name ? `${escapeChatHtml(holder.name)}'s browser` : "A GM's browser";
  return `${who} closed or reloaded while a move was being resolved.`;
}

/**
 * The world refused a free-flow move's lock release twice (its early release
 * and the `finally`'s retry, or two tries in the `finally`): the lock stays
 * held by this GM, and every later move is refused ("A move is already being
 * resolved") until it is freed — the ready reset frees it when this GM's
 * browser reloads. The GMs are whispered, as a Batch Mode round's refused
 * release whispers them (issue #342 Z19; FREE-FLOW-RELEASE-REFUSED-TWICE).
 * Never throws.
 *
 * @returns {Promise<void>}
 */
async function postMoveLockNotReleasedCard() {
  const who = escapeChatHtml(game.user?.name ?? "the resolving GM");
  await ChatMessage.create({
    content: `<div class="sf-ptp-card"><strong>Move lock not released</strong><p>The world did not save the move lock's release after a move. Until it is freed, the next move is refused (&ldquo;A move is already being resolved&rdquo;) &mdash; reloading ${who}'s browser frees it.</p></div>`,
    whisper: gmUserIds(),
    flags:   { [MODULE_ID]: { moveLockNotReleasedCard: true } },
  }).catch(err => console.warn(`${MODULE_ID} | the move-lock notice failed:`, err?.message ?? err));
}

/**
 * The move lock a world load finds on the canonical GM: stale — returned as
 * `{ claim }` for the ready reset to clear — unless another user who is
 * connected holds it. Then that GM's pipeline is mid-move and the lock stands
 * (issue #335 Y07: a co-GM's load released it mid-narration). The handover's
 * rule above: the claimant's departure is the event that matters (W25). A
 * lock that names no claimant (from before W25), or that this client's own
 * earlier page held, is stale.
 *
 * @param {Object} state — campaignState with `pendingMove` set
 * @returns {{ claim: string|null, holder: string|null }|null}
 */
function staleMoveLockAtReady(state) {
  const holder = state?.pendingMoveBy ?? null;
  const user = holder && holder !== game.user?.id ? game.users?.get?.(holder) : null;
  if (user?.active) {
    console.log(`${MODULE_ID} | The move lock is held by ${user.name ?? holder}, who is connected and resolving a move — not reset on ready.`);
    return null;
  }
  return { claim: state?.pendingMoveClaim ?? null, holder };
}

/**
 * A non-canonical GM's `ready`: release the move lock its own earlier page
 * left (issue #347 AB04). Two GMs; gm-2 ran a night alone and the browser
 * closed mid-move, leaving `pendingMoveBy: gm-2`. When both open the world in
 * overlapping loads, the canonical gm-1's ready reset reads "held by gm-2, who
 * is connected and resolving a move" (staleMoveLockAtReady, issue #335 Y07)
 * and leaves it; gm-2's own ready was not canonical and skipped the reset; and
 * the W25 handover acts only on a departure. Every move was refused until gm-2
 * left again. The claimant's own fresh page knows its claim is dead: it
 * releases the lock — on its write chain, and only while the store still holds
 * that claim, by this user.
 *
 * @returns {Promise<boolean>} whether a lock was released
 */
async function releaseOwnStaleLockAtReady() {
  const userId = game.user?.id ?? null;
  const found = game.settings.get(MODULE_ID, "campaignState");
  if (!userId || !found?.pendingMove || (found.pendingMoveBy ?? null) !== userId) return false;
  const claim = found.pendingMoveClaim ?? null;
  const released = await serialiseCampaignStateWrite(async () => {
    const latest = game.settings.get(MODULE_ID, "campaignState") ?? {};
    if (!latest.pendingMove || (latest.pendingMoveBy ?? null) !== userId || (latest.pendingMoveClaim ?? null) !== claim) return false;
    await game.settings.set(MODULE_ID, "campaignState", { ...latest, pendingMove: false, pendingMoveBy: null, pendingMoveClaim: null });
    return true;
  }, "own earlier page's move lock");
  if (!released) return false;
  noteMoveLockClaimReleased(claim);
  console.log(`${MODULE_ID} | Reset the move lock this GM's earlier page left, on ready`);
  await postMoveLockReleasedCard(staleLockReleasedText(userId));
  return true;
}

// ── A released claim a stale write carries back ─────────────────────────────
// (LOCK-RESURRECTED-BY-COGM-STALE-WRITE, found while fixing issue #335 Y07.)
// Only the lock's own paths change the lock — this pipeline's claim and
// release, the W25 handover, the ready reset — and every other campaignState
// writer takes the three fields from its store. But a store can lag the world
// by one delivery: a lower-id GM who joined mid-move is canonical, the old
// GM's narration relays its side-data to her, and her ledger persist, built
// from a cache that has not yet seen the old GM's release, lands after it with
// `pendingMove` and the spent claim — the lock held until the old GM left or
// reloaded. No writer can see past its own store; the claimant alone knows the
// claim is spent, so it puts back what it last wrote.

// Claims this client released, newest last (a handful: a stale write lands
// within a delivery or two of the release).
const _releasedMoveLockClaims = [];
const RELEASED_MOVE_LOCK_CLAIMS_KEPT = 16;
// The claim this client's pipeline holds now (claimed, not yet released).
let _heldMoveLockClaim = null;
// A Batch Mode round's claim on its way to the server (claimPendingMoveLock
// writes a copy, so this client's cache reads the lock free until it lands):
// the free-flow check treats it as taken. A drained free-flow move and a
// waiting round woke on the same release and both claimed (issue #342 Z25).
let _moveLockClaimInFlight = null;

/** Remember a claim this client released — its lock is free, or another claim's. */
function noteMoveLockClaimReleased(claim) {
  if (!claim) return;
  if (_heldMoveLockClaim === claim) _heldMoveLockClaim = null;
  if (_releasedMoveLockClaims.includes(claim)) return;
  _releasedMoveLockClaims.push(claim);
  if (_releasedMoveLockClaims.length > RELEASED_MOVE_LOCK_CLAIMS_KEPT) _releasedMoveLockClaims.shift();
}

/**
 * `updateSetting`: a campaignState write carried the move lock back under a
 * claim this client released. The claimant puts back what it last wrote — the
 * claim a later move of its own holds now, else a free lock (released under
 * the spent claim's token, so a claim stored since is left alone). Another
 * client's claim is never touched: only the user the lock names acts.
 *
 * @param {{ key?: string }} setting — the updateSetting hook's document
 * @returns {Promise<unknown>|undefined}
 */
function restoreLockOverCarriedBackClaim(setting) {
  if (setting?.key !== `${MODULE_ID}.campaignState`) return undefined;
  const state = game.settings.get(MODULE_ID, "campaignState");
  const claim = state?.pendingMove ? (state.pendingMoveClaim ?? null) : null;
  if (!claim || state.pendingMoveBy !== game.user?.id || !_releasedMoveLockClaims.includes(claim)) return undefined;
  console.warn(`${MODULE_ID} | A write carried back a move lock this client had released — putting it back.`);
  if (!_heldMoveLockClaim) return releasePendingMoveLock(claim);
  // A later move of this client's holds the lock: the stale write overwrote
  // its claim, which goes back — on a copy of the store as it is at this
  // write's turn on the client's write chain, while the store still carries
  // the spent claim and the later one is still held.
  return serialiseCampaignStateWrite(() => {
    const now = game.settings.get(MODULE_ID, "campaignState");
    const carried = now?.pendingMove ? (now.pendingMoveClaim ?? null) : null;
    if (carried !== claim || !_heldMoveLockClaim) return undefined;
    return game.settings.set(MODULE_ID, "campaignState",
      { ...now, pendingMove: true, pendingMoveBy: game.user.id, pendingMoveClaim: _heldMoveLockClaim });
  }, "move lock put back");
}

// ── A live claim a stale write freed (LOCK-LOST-BY-COGM-STALE-WRITE) ────────
// The reverse of the above: a co-GM's write built before this client's claim
// reached her lands after it, carrying `pendingMove: false` over the live
// claim, and a second pipeline could start. While this page holds a claim and
// can act, nothing but its own release frees that claim — the W25 handover and
// the ready resets free only the lock of a GM who is gone or whose page stood
// down (and then this page writes nothing). So a store whose lock is free while
// the claim is live — claimed, and no release of it asked for yet — lost it to
// a stale write: the claimant puts it back.

// The claim this client's move or round holds and has not yet asked to
// release (claimPendingMoveLock sets it; releasePendingMoveLock clears it as
// it is called, before its write — so the free lock that write brings back is
// never read as lost, and a release the world refused leaves nothing to put
// back).
let _liveMoveLockClaim = null;

/**
 * `updateSetting`: the move lock came back free while this client's move
 * holds a live claim — a stale write freed it. Put the claim back, on the
 * client's write chain, while the store is still free and the claim still
 * live. A store holding another claim is left alone: a spent one is freed by
 * its own claimant (restoreLockOverCarriedBackClaim), which brings this check
 * back; a live one is that GM's.
 *
 * @param {{ key?: string }} setting
 * @returns {Promise<unknown>|undefined}
 */
function restoreLiveClaimOverStaleWrite(setting) {
  if (setting?.key !== `${MODULE_ID}.campaignState`) return undefined;
  const live = _liveMoveLockClaim;
  if (!live || pageIsStale()) return undefined;
  if (game.settings.get(MODULE_ID, "campaignState")?.pendingMove) return undefined;
  console.warn(`${MODULE_ID} | A write freed the move lock this client's move still holds — putting it back.`);
  return serialiseCampaignStateWrite(() => {
    const now = game.settings.get(MODULE_ID, "campaignState");
    if (now?.pendingMove || _liveMoveLockClaim !== live) return undefined;
    return game.settings.set(MODULE_ID, "campaignState",
      { ...now, pendingMove: true, pendingMoveBy: game.user.id, pendingMoveClaim: live });
  }, "live move lock put back");
}

/**
 * `updateSetting` on every client — only the client whose move holds the
 * live claim acts (restoreLiveClaimOverStaleWrite): the one fact only its own
 * page knows, as a GM's key-registry entry is. Never throws.
 *
 * @param {{ key?: string }} setting
 */
function onLockFreedUnderLiveClaim(setting) {
  Promise.resolve(restoreLiveClaimOverStaleWrite(setting)).catch(err =>
    console.warn(`${MODULE_ID} | putting the live move lock back failed:`, err?.message ?? err));
}

// ── A departed claimant's lock carried back (LOCK-RESURRECTED-DEPARTED-CLAIMANT)
// A stale write that brings back a claim the W25 handover (or a ready reset)
// released has no claimant left to undo it: restoreLockOverCarriedBackClaim
// runs on the claimant, and it is gone. The lock held until the next GM load.

// Locks this client is freeing for an absent claimant, by claim: one release each.
const _absentClaimReleases = new Set();

/**
 * `updateSetting` (the canonical GM): the store holds a move lock whose
 * claimant is not connected, or whose page stood down (gmGate.js
 * gmPageCanAct) — free it, under its own claim's token so a claim stored since
 * is left alone. The handover's card told the GMs when the claimant left; a
 * lock carried back after it is freed with a console warning only.
 *
 * @param {{ key?: string }} setting
 * @returns {Promise<unknown>|undefined}
 */
function releaseLockOfAbsentClaimant(setting) {
  if (setting?.key !== `${MODULE_ID}.campaignState` || !isCanonicalGM()) return undefined;
  const state = game.settings.get(MODULE_ID, "campaignState");
  if (!state?.pendingMove) return undefined;
  const holderId = state.pendingMoveBy ?? null;
  if (!holderId || holderId === game.user?.id) return undefined;
  const holder = game.users?.get?.(holderId) ?? null;
  if (!holder || (holder.active && gmPageCanAct(holderId))) return undefined;
  const claim = state.pendingMoveClaim ?? null;
  const key = claim ?? `by:${holderId}`;
  if (_absentClaimReleases.has(key)) return undefined;
  _absentClaimReleases.add(key);
  return releasePendingMoveLock(claim)
    .then(released => {
      if (released) console.warn(`${MODULE_ID} | The move lock of ${holder.name ?? holderId}, who is gone, was carried back by a write — freed again.`);
    })
    .finally(() => { _absentClaimReleases.delete(key); });
}

// ── Forced moves held while another move is resolved (issue #325 W02) ───────

// Message ids, oldest first, of forced moves a claimed card button posted
// while another move held the lock — this client's: only the canonical GM
// runs the pipeline. This page's working order only: each hold is stamped on
// its message (`heldFor` "lock" or "session" — moves/heldMoves.js), which a
// reload, or a GM taking over, reads back (requeueHeldForcedMoves;
// FORCED-MOVE-HOLD-RELOAD). A reload lost every one, its card left claimed.
const _deferredForcedMoves = [];
// The held move whose stamp is coming off before it runs (drainDeferredForcedMoves):
// one at a time, so a second drain meanwhile does not take the next.
let _heldMoveTaking = null;
// The holds the drain and the hand-over read: a stamp of either is the
// free-flow pipeline's (the driver's are its round's).
const FREE_FLOW_HOLDS = [HELD_FOR.LOCK, HELD_FOR.SESSION];
// Ids of held moves already handed back to the pipeline once: one that meets
// the lock again (another move claimed it first) keeps its place at the front.
const _drainedForcedMoves = new Set();
// Set when a held move handed back met a claim the world refused and was held
// again: the held moves wait for a campaignState write that lands (the
// updateSetting hook clears it), or for their retry (scheduleHeldMoveRetry). The drain's own re-ask — or another refused
// claim's — would hand the move straight back into a claim the world still
// refuses, again and again (the issue #342 Z25 shape). Issue #345 AA48.
let _heldMovesWaitForLandedWrite = false;

// …or for a retry (issue #347 HELD-MOVES-WAIT-FOR-WRITE): at a quiet table no
// campaignState write may land for a long while, and the held move — its card
// claimed, its button read taken — waited for one. Tried again after
// HELD_MOVE_RETRY_MS × the attempt, HELD_MOVE_RETRIES times (10 s … 50 s,
// two and a half minutes in all), then left for a write that lands; a write
// that lands starts the count again.
const HELD_MOVE_RETRY_MS = 10_000;
const HELD_MOVE_RETRIES  = 5;
let _heldMoveRetry = { timer: null, attempts: 0 };

/** Try the held moves again after a bounded wait, once the refused one is held (reholdRefusedForcedMove). */
function scheduleHeldMoveRetry() {
  if (_heldMoveRetry.timer || _heldMoveRetry.attempts >= HELD_MOVE_RETRIES) return;
  _heldMoveRetry.attempts += 1;
  _heldMoveRetry.timer = setTimeout(() => {
    _heldMoveRetry.timer = null;
    _heldMovesWaitForLandedWrite = false;
    drainDeferredForcedMoves();
  }, HELD_MOVE_RETRY_MS * _heldMoveRetry.attempts);
}

/** A campaignState write landed: the held moves go now, and a later refusal's retries count from one. */
function resetHeldMoveRetry() {
  if (_heldMoveRetry.timer) clearTimeout(_heldMoveRetry.timer);
  _heldMoveRetry = { timer: null, attempts: 0 };
}

/**
 * Hold a forced move that met the move lock. A card button's GM handler
 * (cardActions.js: "⚑ Mark Progress on Vow", a "Which vow?" pick, a
 * connection pick, a waypoint's 🔭 / 🌀) claims its GM-authored card and then
 * posts the move; dropped at the lock, the claim stood — the button read
 * "⚑ Milestone marked" everywhere — and the milestone, fulfil roll,
 * development or discovery was lost. The commonest case was the button's own
 * move: its card is posted before the narration and the lock released after
 * the persist, so the buttons are live for the whole narration.
 *
 * The hold is stamped on the message (holdForcedMove), so a reload of this
 * page — or the GM who takes over from it — reads it back
 * (FORCED-MOVE-HOLD-RELOAD).
 *
 * @param {ChatMessage} message — carries `flags[MODULE_ID].deferWhileBusy`
 * @returns {Promise<boolean>} whether the stamp landed (false: held here already, or refused)
 */
function deferForcedMove(message, { untilSession = false, refused = false } = {}) {
  const stamped = holdForcedMove(message, untilSession ? HELD_FOR.SESSION : HELD_FOR.LOCK);
  if (!stamped) return Promise.resolve(false);
  ui?.notifications?.info(untilSession
    ? "Starforged Companion: No session has begun — the move will be rolled once Begin a Session starts one."
    : refused
      ? "Starforged Companion: The held move could not start — the world did not save it. It stays held, and is rolled once the world saves again."
      : "Starforged Companion: A move is already being resolved — the next one will be rolled when it completes.",
  { permanent: false });
  return stamped;
}

/**
 * Put a forced move in this page's held queue — at the front when the drain
 * has handed it back once — and stamp what holds it on its message
 * (moves/heldMoves.js markHeldFor), the store a reload or the GM taking over
 * reads back (FORCED-MOVE-HOLD-RELOAD). The drain and the hand-over wait for
 * the stamp to land: a hand-over never outruns it, and a clear never
 * overtakes it.
 *
 * @param {ChatMessage} message
 * @param {string} kind — HELD_FOR.LOCK or HELD_FOR.SESSION
 * @returns {Promise<boolean>|null} the stamp's write — null when it is held here already
 */
function holdForcedMove(message, kind) {
  const id = message?.id ?? null;
  if (!id || _deferredForcedMoves.includes(id)) return null;
  if (_drainedForcedMoves.has(id)) _deferredForcedMoves.unshift(id);
  else _deferredForcedMoves.push(id);
  return markHeldFor(message, kind);
}

/**
 * A held move handed back (drainDeferredForcedMoves) whose own lock claim the
 * world refused: held again, at the front, until a campaignState write lands.
 * It was dropped with the "could not start" toast while its card stayed
 * claimed — a refusal lasting the held-behind claim and the handed-back
 * move's own lost the move for good (issue #345 AA48, a regression of
 * FREE-FLOW-DEFERRED-AFTER-REFUSED-ROUND-CLAIM). A forced move whose first
 * claim is refused is not held (LOCK-CLAIM-WEDGE's toast).
 *
 * @param {ChatMessage} message
 * @returns {boolean} whether it was held again
 */
function reholdRefusedForcedMove(message) {
  if (!isHandedBackHeldMove(message)) return false;
  _heldMovesWaitForLandedWrite = true;
  deferForcedMove(message, { refused: true });
  scheduleHeldMoveRetry();
  return true;
}

/**
 * A held forced move the drain handed back to the pipeline (its id is in
 * `_drainedForcedMoves`): its refused claim holds it again (AA48), and wakes
 * no other held move (issue #347 AB24).
 *
 * @param {ChatMessage} message
 * @returns {boolean}
 */
function isHandedBackHeldMove(message) {
  const id = message?.id ?? null;
  return !!id && message.flags?.[MODULE_ID]?.deferWhileBusy === true && _drainedForcedMoves.has(id);
}

// Authors told — since a message last passed the session gate — that no
// session has begun: one notice each for their typed lines, not one per line.
const _sessionGateTold = new Set();

/**
 * Tell the author of a message the session gate stopped why nothing happened
 * (issue #329 X14 — the line sat in chat, and a card button's forced move
 * vanished, with no word and not even a console line): whispered to the
 * author and the GMs. A typed line's author is told once until a message
 * passes the gate again; a button's forced move is told every time. A
 * button's forced move is the card's roller's, and a relayed press posts it
 * on the GM — its author — so the roller's players are told too: the one who
 * pressed, or whose card a GM pressed (issue #335 Y17). A session that went
 * over — four hours with nothing said in chat — is said to be over first; the
 * notice points at Begin a Session all the same (issue #362 D14).
 *
 * @param {ChatMessage} message
 * @param {{ held?: boolean, over?: boolean }} [opts] — the forced move is held
 *   until a session begins; the session in the store is over
 * @returns {Promise<void>}
 */
async function postSessionGateNotice(message, { held = false, over = false } = {}) {
  const forced   = !!message?.flags?.[MODULE_ID]?.forcedMoveId;
  const authorId = messageAuthorId(message);
  const rollerPlayerIds = forced ? speakerOwnerIds(message) : [];
  if (!forced) {
    if (authorId && _sessionGateTold.has(authorId)) {
      console.debug(`${MODULE_ID} | session gate: no session has begun — line not narrated (its author was told).`);
      return;
    }
    if (authorId) _sessionGateTold.add(authorId);
  }
  const how = "Begin a Session (the Session panel, or <code>!begin-session</code>)";
  const why = over
    ? `The last session is over — ${SESSION_IDLE_HOURS} hours passed with nothing said in chat — and no session has begun since`
    : "No session has begun";
  const body = !forced
    ? `${why}, so this was not narrated and no move was rolled. Press ${how} to start play.`
    : held
      ? `${why} — this move will be rolled once ${how} starts one.`
      : `This move was not rolled: ${why.charAt(0).toLowerCase()}${why.slice(1)}. Press ${how}, then press the button again.`;
  await ChatMessage.create({
    content: `<div class="sf-ptp-card"><strong>No session has begun</strong><p>${body}</p></div>`,
    whisper: [...new Set([authorId, ...rollerPlayerIds, ...gmUserIds()].filter(Boolean))],
    // A forced move told to press again names the post the gate dropped: the
    // client that posted it re-arms its button (the inciting ⚔ — issue #337 Y36).
    flags:   { [MODULE_ID]: { sessionGateNotice: true, ...(forced && !held && message?.id ? { gatedMessageId: message.id } : {}) } },
  });
}

/**
 * Tell the table a line or a card's move was not rolled (alpha 23 playtest;
 * issue #347 AB06; known-issues MOVE-BUSY-NOTICE). The pipeline runs on the
 * canonical GM, so its "Move interpretation failed" and "a move is already
 * being resolved" toasts, and a closed confirm dialog, told only the GM's own
 * screen, or nobody: the player's line just sat in chat, and a card's button
 * read taken for a move never made.
 *
 * Whispered to the line's author, the roller's players and the GMs. A typed
 * line goes back into its author's chat box (`restoreLineFor`,
 * restoreLineOnNotRolledNotice). A forced move's post is named
 * (`gatedMessageId`), so the client that posted it re-arms its button — the
 * inciting ⚔ (swearVow.js rearmSwearOnGateRefusal), as the session gate's
 * notice does.
 *
 * A move the gate says cannot be made (`reason` "cannot" — overhaul 4) says
 * why in one line — the same words its narration would be told — and a soft
 * refusal of a forced move offers a GM "Roll anyway" (cardActions
 * applyNotRolledRollAnyway): the sheet's word that the move would change
 * nothing, against the GM's (D2).
 *
 * @param {ChatMessage} message — the line, or the card's forced move
 * @param {Object} opts
 * @param {"cancelled"|"failed"|"busy"|"refused"|"cannot"|"lost"} opts.reason — "refused": the
 *   world did not save its start (the move lock's claim); "cannot": the move gate refused it;
 *   "lost": it was held, and a GM's page could not read the hold back after a reload
 *   (heldMoveNotRebuilt — FORCED-MOVE-HOLD-RELOAD)
 * @param {string|null} [opts.moveId] — the move it was read as, when known
 * @param {boolean} [opts.handedBack] — the card that posted it is pressable again
 * @param {Object|null} [opts.refusal] — "cannot": the gate's refusal (contracts/gate.js refusalOf)
 * @returns {Promise<void>}
 */
async function postMoveNotRolledNotice(message, { reason, moveId = null, handedBack = false, speakerActorId = null, refusal = null }) {
  const f        = message?.flags?.[MODULE_ID] ?? {};
  const forced   = typeof f.forcedMoveId === "string" && !!f.forcedMoveId;
  const owed     = f.owedMove === true;
  const authorId = messageAuthorId(message);
  const name     = moveId ?? (forced ? f.forcedMoveId : null);
  const label    = name ? `<strong>${escapeChatHtml(moveDisplayName(name))}</strong>` : "the move";
  const cannot   = reason === "cannot" && refusal?.moveId ? refusal : null;
  const lost     = reason === "lost";
  const why = cannot
    ? `${escapeChatHtml(refusalNote(cannot))} Nothing was rolled.${cannot.offer ? ` ${escapeChatHtml(moveDisplayName(cannot.offer))} can be made instead.` : ""}`
    : lost
    ? `${forced ? label : "A held move"} was waiting to be rolled, and could not be read again after a GM's page reloaded, so nothing was rolled.`
    : reason === "cancelled"
    ? `${forced ? label : `The reading of this line as ${label}`} was cancelled, so nothing was rolled.`
    : reason === "busy"
      ? "Another move was being resolved, so this was not rolled."
      : reason === "refused"
        ? `The world did not save the start of ${forced ? label : "this line's move"}, so nothing was rolled.`
        : `Reading ${forced ? label : "this line"} failed, so nothing was rolled.`;
  // A cancelled reading of a typed line offers the narration it may have
  // wanted all along (issue #354 P2-01): the notice said only "re-word".
  const offerNarrate = !forced && reason === "cancelled";
  const next = lost
    ? (handedBack ? "Its button is live again — press it when you are ready." : "Make the move again when you are ready.")
    : !forced
    ? (reason === "busy" ? "Send it again once that move's narration is posted."
      : reason === "refused" ? "Send it again."
      : offerNarrate ? "Re-word your line and send it again — or, if it was no move at all, have it narrated as it stands."
      : "Re-word your line and send it again.")
    : owed
      ? (handedBack ? "The roll is still owed: its card is open again." : "The roll is still owed — ask the GM to roll it.")
      : handedBack
        ? "Its button is live again — press it when you are ready."
        : (reason === "busy" ? "Press its button again once that move's narration is posted." : "Make the move again when you are ready.");
  const lineText = forced || lost ? "" : String(message?.content ?? "").trim();
  const narrateButton = offerNarrate && lineText
    ? `<div class="sf-paced-actions"><button type="button" class="sf-paced-roll-btn" data-action="sf-narrate-no-move">Narrate it — no move</button></div>`
    : "";
  // A soft refusal of a forced move: the sheet says it would change nothing,
  // and a GM may roll it anyway (D2) — the move posted again at the GM's word.
  const rollAnyway = cannot && !cannot.hard && forced
    ? { moveId: f.forcedMoveId, moveTarget: f.forcedMoveTarget ?? null, moveTargetId: f.forcedMoveTargetId ?? null,
      content: String(message?.content ?? ""), actorId: speakerActorId ?? null, fromWaypoint: f.fromWaypoint === true }
    : null;
  const rollAnywayButton = rollAnyway
    ? `<div class="sf-paced-actions"><button type="button" class="sf-paced-roll-btn" data-action="sf-roll-anyway" title="The GM's word over the sheet's: roll the move all the same.">Roll anyway (GM)</button></div>`
    : "";
  await ChatMessage.create({
    content: `<div class="sf-ptp-card"><strong>Not rolled</strong><p>${why} ${next}</p>${narrateButton}${rollAnywayButton}</div>`,
    whisper: [...new Set([authorId, ...(forced || lost ? speakerOwnerIds(message) : []), ...gmUserIds()].filter(Boolean))],
    flags: { [MODULE_ID]: {
      moveNotRolledNotice: reason,
      ...((forced || lost) && message?.id ? { gatedMessageId: message.id } : {}),
      ...(lineText && authorId ? { restoreLineFor: authorId, restoreLine: lineText } : {}),
      // "Narrate it — no move" (cardActions.applyNotRolledNarrate): the line's
      // speaker, and its author, who may press it.
      ...(narrateButton ? { narrateOffered: true, lineActorId: speakerActorId ?? null, lineAuthorId: authorId ?? null,
        lineSpeaker: message?.speaker ?? null } : {}),
      // The move that could not be made, and why (the playtest runner's
      // `refused-not-rolled` check reads it), and a GM's Roll anyway.
      ...(cannot ? { cannotMake: { moveId: cannot.moveId, code: cannot.code ?? null, why: cannot.why ?? "", hard: cannot.hard === true } } : {}),
      ...(rollAnyway ? { rollAnyway } : {}),
    } },
  });
}

/**
 * A line or a card's move the pipeline did not roll: the card that posted it
 * is handed back (cardActions.js releaseSourceCard — a claimed button, or the
 * suffer card owing a resist roll) and the table is told. Never throws.
 *
 * @param {ChatMessage} message
 * @param {"cancelled"|"failed"|"busy"|"refused"|"cannot"|"lost"} reason
 * @param {string|null} moveId
 * @param {{ speakerActorId?: string|null, refusal?: Object|null }} [opts] — "cannot": the move gate's refusal
 * @returns {Promise<void>}
 */
async function moveNotRolled(message, reason, moveId, { speakerActorId = null, refusal = null } = {}) {
  const handedBack = await releaseSourceCard(message).catch(err => {
    console.warn(`${MODULE_ID} | handing the card back failed:`, err?.message ?? err);
    return false;
  });
  await postMoveNotRolledNotice(message, { reason, moveId, handedBack, speakerActorId, refusal }).catch(err =>
    console.warn(`${MODULE_ID} | the not-rolled notice failed:`, err?.message ?? err));
}

/**
 * Narrate a typed line as it stands, with no move rolled (issue #354 P2-01):
 * the interpreter read no move in it, its reading was too unsure to roll, or
 * its author turned the reading down ("No move — narrate" on the confirm
 * dialog, "Narrate it — no move" on a "Not rolled" notice). The paced
 * narration the classifier's NARRATIVE decision gets, on a working copy
 * (pacing/router.js routePacedInput; issue #342 Z02) — `offeredMove`, when
 * there is one, is offered on its card as a NARRATIVE_WITH_MOVE_AVAILABLE
 * move is. The Pacing Telemetry journal records why. Never throws.
 *
 * A line read as a move that cannot be made (`refusal`, the move gate's —
 * overhaul 4) is narrated told so: its premise is not so, and its card says
 * why in one line (narrator.js narratePacedInput).
 *
 * @param {string} narration — the player's line
 * @param {string|null} speakerActorId
 * @param {{ offeredMove?: string|null, why: string, rationale?: string, pacing?: Object|null, refusal?: Object|null }} opts
 * @returns {Promise<void>}
 */
async function narrateLineWithoutMove(narration, speakerActorId, { offeredMove = null, why, rationale = "", pacing = null, refusal = null } = {}) {
  const stored   = game.settings.get(MODULE_ID, "campaignState");
  const decision = offeredMove ? "NARRATIVE_WITH_MOVE_AVAILABLE" : "NARRATIVE";
  console.debug(`${MODULE_ID} | the line is narrated without a roll: ${why}.`);
  // The classifier's MOVE for this line is in the recent-density window: it
  // was not a move after all.
  if (pacing?.decision === "MOVE") reviseLastDecision(decision);
  logPacingDecision({
    playerText:    narration,
    decision,
    suggestedMove: offeredMove,
    category:      pacing?.category ?? "social",
    confidence:    typeof pacing?.confidence === "number" ? pacing.confidence : null,
    reasoning:     `[${why}] ${rationale ?? ""}`.trim(),
    sessionId:     stored?.currentSessionId ?? null,
    sessionNumber: stored?.sessionNumber ?? null,
  }).catch(err => console.warn(`${MODULE_ID} | pacing telemetry write failed:`, err?.message ?? err));
  try {
    const working = foundry.utils.deepClone(stored);
    await narratePacedInput(narration, working, { suggestedMove: offeredMove, speakerActorId, ...(refusal ? { refusal } : {}) });
  } catch (err) {
    console.error(`${MODULE_ID} | the line's narration could not be started:`, err);
    await tellPacedLineNotNarrated(stored, err);
  }
}

/**
 * Tell a line's author it was not sent to the narrator: it is under
 * MIN_NARRATION_LENGTH characters (issue #354 P2-05). Posted by the author's
 * own client, whispered to them alone, and the line goes back in their chat
 * box to add to (restoreLineOnNotRolledNotice) — so it needs no GM, and a
 * table's "ok" and "lol" tell nobody else. Only where the line would otherwise
 * have been narrated: not before a session has begun (nothing typed then is
 * narrated), and not in Batch Mode (chat is table talk there).
 *
 * @param {ChatMessage} message — the short line
 * @returns {Promise<void>}
 */
async function tellLineTooShort(message) {
  const authorId = messageAuthorId(message);
  if (!authorId || authorId !== game.user?.id) return;
  let narrated = false;
  try {
    // The chat gate's own question (issue #362 D14: an over session narrates nothing either).
    narrated = sessionInPlay(game.settings.get(MODULE_ID, "campaignState")) && !isBatchModeEnabled();
  } catch (err) {
    console.warn(`${MODULE_ID} | too-short notice: the session could not be read — the line's author is not told:`, err?.message ?? err);
  }
  if (!narrated) {
    console.debug(`${MODULE_ID} | a line under ${MIN_NARRATION_LENGTH} characters, with no session in free-flow play: nothing typed now is narrated, so its author is not told.`);
    return;
  }
  const lineText = String(message?.content ?? "").trim();
  await ChatMessage.create({
    content: `<div class="sf-ptp-card"><strong>Not sent to the narrator</strong>`
      + `<p>That line is under ${MIN_NARRATION_LENGTH} characters, so it was read as table talk and not narrated. `
      + `It is back in your chat box: add a word or two and send it again.</p></div>`,
    whisper: [authorId],
    flags: { [MODULE_ID]: { lineTooShortNotice: true, restoreLineFor: authorId, restoreLine: lineText } },
  });
}

/**
 * createChatMessage, every client: a "Not rolled" notice for a typed line —
 * or the notice that a line was too short to send to the narrator (issue #354
 * P2-05) — puts the line back in its author's chat box: on their own client
 * only, and only when the box is empty (a draft they started is theirs). The
 * line is stored as the chat message's content; its markup is dropped.
 *
 * @param {ChatMessage} notice
 */
function restoreLineOnNotRolledNotice(notice) {
  const f = notice?.flags?.[MODULE_ID];
  if (!(f?.moveNotRolledNotice || f?.lineTooShortNotice) || !f.restoreLine || f.restoreLineFor !== game.user?.id) return;
  try {
    const box = document.querySelector("#chat-message");
    if (!box || String(box.value ?? "").trim()) return;
    // Parsed in an inert <template>: a <div>'s innerHTML loads an <img> and
    // fires its handlers even detached.
    const tpl = document.createElement("template");
    tpl.innerHTML = String(f.restoreLine);
    box.value = String(tpl.content?.textContent ?? tpl.textContent ?? "").trim();
    box.dispatchEvent(new Event("input", { bubbles: true }));
    box.focus?.();
  } catch (err) {
    console.warn(`${MODULE_ID} | putting the line back in the chat box failed:`, err?.message ?? err);
  }
}

/**
 * The players of a forced move's roller: the non-GM users who own the
 * message's speaking PC (the GMs are whispered anyway).
 *
 * @param {ChatMessage} message
 * @returns {string[]}
 */
function speakerOwnerIds(message) {
  const actorId = message?.speaker?.actor ?? null;
  const actor   = actorId ? (game.actors?.get?.(actorId) ?? null) : null;
  if (!actor) return [];
  return Array.from(game.users ?? []).filter(u => u && !u.isGM && userOwnsActor(actor, u)).map(u => u.id);
}

/**
 * A forced move held until a session begins shows it on its line — on every
 * client, while no session is active (issue #335 Y17): its stamp,
 * `heldFor: "session"` (holdForcedMove), which comes off when the drain takes
 * it to roll it (FORCED-MOVE-HOLD-RELOAD — the display-only
 * `heldUntilSession` mark it replaces).
 *
 * @param {ChatMessage} message
 * @param {HTMLElement} root
 */
function renderHeldUntilSessionNote(message, root) {
  if (heldForOf(message) !== HELD_FOR.SESSION) return;
  let active = true;
  try { active = sessionInPlay(game.settings.get(MODULE_ID, "campaignState")); }   // as the gate holds it (issue #362 D14)
  catch (err) { console.debug?.(`${MODULE_ID} | held-move note: session state unread:`, err?.message ?? err); }
  if (active) return;
  const at = root?.querySelector?.(".message-content") ?? root;
  if (!at?.insertAdjacentHTML || at.querySelector?.(".sf-held-until-session")) return;
  at.insertAdjacentHTML("beforeend",
    `<p class="sf-held-until-session"><em>⏸ Held — no session has begun. This move will be rolled once Begin a Session starts one.</em></p>`);
}
onChatMessageRender((message, root) => renderHeldUntilSessionNote(message, root));

// "Rolled for this scene" on a session set-piece's card: its dice, read from
// the card's flags at every render, on every client (issue #381).
onChatMessageRender((message, root) => renderSceneRolls(message, root));

// The free-flow pipeline a held forced move is handed back to (registerChatHook).
let _heldMovePipeline = null;

/**
 * On a campaignState write that leaves the move lock free, hand the oldest
 * held forced move back to the pipeline — on the canonical GM only. One per
 * write: the move it starts claims the lock, and its release (another write)
 * hands over the next. A held message deleted meanwhile is skipped. A claim
 * the world refused writes nothing, so its refusal hands one back too — the
 * free-flow pipeline's and a Batch Mode round's (claimPendingMoveLock): a
 * move held behind it waited for some later write to free the lock
 * (FREE-FLOW-DEFERRED-AFTER-REFUSED-ROUND-CLAIM).
 *
 * The hold's stamp comes off before the move runs (moves/heldMoves.js
 * takeHeldFor), so a reload after that never rolls it a second time
 * (FORCED-MOVE-HOLD-RELOAD). A stamp the world will not clear is not run —
 * a reload would roll it again — and waits, at the front, for a write that
 * lands, as a refused claim does (AA48). A hold whose stamp is already gone
 * was taken by another GM's page — the one canonical while this one was not —
 * and is not rolled again here.
 */
function drainDeferredForcedMoves() {
  const runPipeline = _heldMovePipeline;
  if (!runPipeline || !_deferredForcedMoves.length) return;
  // Held here, but another GM is the canonical one now: its pipeline rolls
  // them (issue #347 AB06).
  if (!isCanonicalGM()) { handOverHeldForcedMoves(); return; }
  // A held move the world just refused waits for a write that lands (issue #345 AA48).
  if (_heldMovesWaitForLandedWrite) return;
  // One held move at a time has its stamp taken off (below).
  if (_heldMoveTaking) return;
  const state = game.settings.get(MODULE_ID, "campaignState");
  // A round's claim still on its way holds the lock too: the move would only
  // be held again — and drained again, at once, forever (issue #342 Z25).
  if (state?.pendingMove || _moveLockClaimInFlight) return;
  // Held until a session begins: the gate would only hold it again (issue #329 X14),
  // and so while this load replaces the stored session (issue #345 AA58), and
  // while the stored session is over (issue #362 D14) — the gate's own question.
  if (!sessionInPlay(state)) return;
  let message = null;
  while (!message && _deferredForcedMoves.length) {
    const id = _deferredForcedMoves.shift();
    message = game.messages?.get?.(id) ?? null;
    if (message) _drainedForcedMoves.add(id);
  }
  if (!message) return;
  const id = message.id;
  _heldMoveTaking = id;
  // A move that stops before claiming the lock writes nothing: ask again
  // once it settles, so the queue cannot stall behind it.
  takeHeldFor(message, FREE_FLOW_HOLDS)
    .then(taken => {
      if (_heldMoveTaking === id) _heldMoveTaking = null;
      if (taken === "refused") {
        if (!_deferredForcedMoves.includes(id)) _deferredForcedMoves.unshift(id);
        _heldMovesWaitForLandedWrite = true;
        scheduleHeldMoveRetry();
        return undefined;
      }
      if (taken === "elsewhere") {
        console.debug(`${MODULE_ID} | a held move another GM's page has taken since — not rolled again here.`);
        return undefined;
      }
      return runPipeline(message);
    })
    .catch(err => console.warn(`${MODULE_ID} | a held forced move failed:`, err?.message ?? err))
    .finally(() => {
      if (_heldMoveTaking === id) _heldMoveTaking = null;
      if (!_deferredForcedMoves.includes(id)) _drainedForcedMoves.delete(id);
      drainDeferredForcedMoves();
    });
}


/**
 * Hand this GM's held forced moves to the canonical GM (issue #347 AB06). A
 * held move lives in the memory of the GM whose pipeline held it, and only the
 * canonical GM drains: when another GM became canonical — a lower-id or keyed
 * GM joined — the held moves stopped draining here and the new GM never held
 * them. The cards stayed claimed, the moves not rolled, until this GM was
 * canonical again — and then rolled out of the blue. Relayed to the canonical
 * GM, which holds them (holdHandedOverForcedMoves) and rolls them when the
 * lock frees, oldest first. Kept here if no GM is there to take them.
 *
 * The canonical GM takes only a hold its message says is held
 * (FORCED-MOVE-HOLD-RELOAD), so each stamp lands before the hand-over goes —
 * one this page's world refused is stamped once more, and kept here if it is
 * refused again. A hold whose stamp is gone was taken by the GM canonical
 * meanwhile (it read the stamps back): dropped here, never handed over to be
 * rolled twice.
 */
function handOverHeldForcedMoves() {
  if (!game.user?.isGM || isCanonicalGM() || !_deferredForcedMoves.length) return;
  const messageIds = _deferredForcedMoves.splice(0);
  for (const id of messageIds) _drainedForcedMoves.delete(id);
  const keep = (ids) => { for (const id of ids) if (!_deferredForcedMoves.includes(id)) _deferredForcedMoves.push(id); };
  Promise.all(messageIds.map(handOverReady))
    .then(ready => {
      keep(messageIds.filter((_, i) => ready[i] === "kept"));
      const stamped = messageIds.filter((_, i) => ready[i] === "held");
      if (!stamped.length) return undefined;
      return Promise.resolve(requestGmAction("forcedMove.hold", { messageIds: stamped }))
        .then(res => { if (!res?.ok) keep(stamped); })
        .catch(err => {
          console.warn(`${MODULE_ID} | handing the held moves to the canonical GM failed — kept here:`, err?.message ?? err);
          keep(stamped);
        });
    })
    .catch(err => {
      console.warn(`${MODULE_ID} | the held moves could not be readied for the canonical GM — kept here:`, err?.message ?? err);
      keep(messageIds);
    });
}

/**
 * Whether a held move of this page's can be handed over
 * (handOverHeldForcedMoves): "held" — its message says so; "gone" — its
 * message is gone, or another GM's page took it since; "kept" — this page
 * alone holds it (its stamp was refused, and is refused again now).
 *
 * @param {string} id — the held message's id
 * @returns {Promise<"held"|"gone"|"kept">}
 */
async function handOverReady(id) {
  const message = game.messages?.get?.(id) ?? null;
  if (!message) return "gone";
  const state = await heldStateOf(message, FREE_FLOW_HOLDS);
  if (state === "held") return "held";
  if (state === "elsewhere") return "gone";
  let kind = HELD_FOR.LOCK;
  try {
    if (!sessionInPlay(game.settings.get(MODULE_ID, "campaignState"))) kind = HELD_FOR.SESSION;
  } catch (err) {
    console.debug?.(`${MODULE_ID} | held move: the session was not read — stamped as held at the lock:`, err?.message ?? err);
  }
  return (await markHeldFor(message, kind)) ? "held" : "kept";
}

/**
 * gmRelay handler for "forcedMove.hold" — on the canonical GM (issue #347
 * AB06): forced moves another GM held, handed over when this GM became
 * canonical. Each is held here, after any already held, and rolled when the
 * lock frees (drainDeferredForcedMoves). Only a GM may hand moves over, and
 * only a card button's held forced move (`deferWhileBusy`) is taken — and
 * only while its message says it is held (FORCED-MOVE-HOLD-RELOAD): a
 * hand-over that arrives after the move was taken to run — here, read back
 * from its stamp, or on another GM — does not roll it again.
 *
 * @param {{ messageIds?: string[] }} payload
 * @param {{ requesterIsGM?: boolean }} [ctx]
 * @returns {{ held: number }}
 */
export function holdHandedOverForcedMoves(payload = {}, ctx = {}) {
  if (!ctx?.requesterIsGM) {
    console.warn(`${MODULE_ID} | held moves handed over by a user who is not a GM — refused.`);
    return { held: 0 };
  }
  const ids = Array.isArray(payload?.messageIds) ? payload.messageIds.filter(id => typeof id === "string" && id) : [];
  const { held } = holdStampedForcedMoves(ids);
  if (held) console.debug(`${MODULE_ID} | ${held} held move(s) handed over by another GM — rolled when the lock frees.`);
  drainDeferredForcedMoves();
  return { held };
}

/**
 * Take into this page's held queue, oldest first, the forced moves among
 * `ids` whose messages say they are held at the lock or until a session
 * (`heldFor`, FORCED-MOVE-HOLD-RELOAD) and that this page neither holds nor
 * is running. A stamp on a message that is no card button's forced move is
 * returned apart (`unreadable`).
 *
 * @param {string[]} ids
 * @returns {{ held: number, unreadable: ChatMessage[] }}
 */
function holdStampedForcedMoves(ids) {
  let held = 0;
  const unreadable = [];
  for (const id of ids) {
    const message = game.messages?.get?.(id) ?? null;
    if (!FREE_FLOW_HOLDS.includes(heldForOf(message))) continue;
    const f = message.flags?.[MODULE_ID] ?? {};
    if (f.deferWhileBusy !== true || typeof f.forcedMoveId !== "string") { unreadable.push(message); continue; }
    if (_deferredForcedMoves.includes(id) || _drainedForcedMoves.has(id)) continue;
    _deferredForcedMoves.push(id);
    held += 1;
  }
  return { held, unreadable };
}

/**
 * The canonical GM's page reads the held forced moves back from their
 * messages (FORCED-MOVE-HOLD-RELOAD): at its load (registerChatHook) and
 * whenever a GM's load or departure may have made it canonical
 * (onGmLoadChange). A hold was page memory alone: a reload lost it — its card
 * left claimed, its button reading taken, the move never rolled — and a GM
 * taking over from a departed one never had it. In chat order, after any
 * held here; one held or being run here is left as it is, and the drain rolls
 * them when the lock is free and a session is in play.
 */
function requeueHeldForcedMoves() {
  if (!_heldMovePipeline || !isCanonicalGM()) return;
  const stamped = (game.messages?.contents ?? []).filter(m => FREE_FLOW_HOLDS.includes(heldForOf(m))).map(m => m.id);
  if (!stamped.length) return;
  const { held, unreadable } = holdStampedForcedMoves(stamped);
  for (const message of unreadable) void heldMoveNotRebuilt(message);
  if (held) console.log(`${MODULE_ID} | ${held} held move(s) read back from chat — rolled once the move lock is free and a session is in play.`);
  drainDeferredForcedMoves();
}

/**
 * A message whose stamp says it is held (`heldFor`) that a GM's page cannot
 * read back as a held move (FORCED-MOVE-HOLD-RELOAD) — no card button's forced
 * move, nor a sheet roll whose outcome still parses (sheetRollOf): its stamp
 * comes off, and the table is told. A held move holds no move lock, so there
 * is no lock to free: a card's is the card's claim, handed back with its
 * roller and the GMs told "Not rolled" (moveNotRolled — only a GM's post may
 * name a card); a sheet roll's result stands on the sheet, and the GMs are
 * told its narration was lost. Never throws.
 *
 * @param {ChatMessage} message
 * @returns {Promise<void>}
 */
async function heldMoveNotRebuilt(message) {
  try {
    if (!(await markHeldFor(message, null))) return;
    const content = String(message?.content ?? "");
    if (ironswornRollKind(content) !== "not-a-roll") {
      const who = escapeChatHtml(message?.speaker?.alias ?? game.actors?.get?.(message?.speaker?.actor ?? "")?.name ?? "A character");
      await ChatMessage.create({
        content: `<div class="sf-ptp-card"><strong>A held roll's narration was lost</strong><p>${who}'s roll on the character sheet was held to be narrated with the next Batch Mode round, `
          + "and could not be read again after a GM's page reloaded. Its result stands on the sheet; its narration was not told.</p></div>",
        whisper: gmUserIds(),
        flags: { [MODULE_ID]: { heldNarrationLost: true } },
      });
      return;
    }
    if (message?.author?.isGM !== true) {
      console.warn(`${MODULE_ID} | a held mark on a player's line that is no held move was cleared.`);
      return;
    }
    await moveNotRolled(message, "lost", null);
  } catch (err) {
    console.warn(`${MODULE_ID} | a held move that could not be read again was not handed back:`, err?.message ?? err);
  }
}

/**
 * The outcome of a vow or bond progress roll made on the system's sheet, as
 * its narration takes it, read from the system's roll card — for a Batch Mode
 * round's held sheet roll, rebuilt after a reload (driver.js; issue #407
 * FORCED-MOVE-HOLD-RELOAD). Null when the card is not a player character's
 * vow or bond progress roll.
 *
 * @param {ChatMessage} message — the system's roll card
 * @returns {{ resolution: Object, actorId: string }|null}
 */
function sheetRollOf(message) {
  if (!rolledByPlayerCharacter(message)) return null;
  const parsed = parseIronswornProgressRoll(String(message?.content ?? ""));
  const moveId = parsed ? classifyProgressRoll(parsed, nativeProgressSubtypeLookup(message, "held sheet roll")) : null;
  if (!moveId) return null;
  return { resolution: sheetRollResolution(message, parsed, moveId), actorId: message.speaker.actor };
}

// ─────────────────────────────────────────────────────────────────────────────
// OUTCOME EFFECTS — one applier for the pipeline and the result upgrades
// ─────────────────────────────────────────────────────────────────────────────

/**
 * The characters set out (issue #393 D1): no place — aboard, between places —
 * until an arrival, the GM's `!at` or the Entities panel sets one. On the
 * caller's copy, which its persist saves. Whether there was a place to leave.
 *
 * @param {Object} campaignState
 * @returns {boolean}
 */
function setOut(campaignState) {
  if (!campaignState?.currentLocationId) return false;
  campaignState.currentLocationId = null;
  campaignState.currentLocationType = null;
  return true;
}

/**
 * The command vehicle sets out with the characters (SHIP-LEFT-NEAR-ON-
 * SETTING-OUT, the seventh live round's a22–a24: every reader said "Place:
 * none — between places, on the expedition …" beside "Ship: Kobayashi IV near
 * Hollow Spire"). When her record has her at the place left, it says she is
 * under way — free text, her sector kept, the place she left as `previous` —
 * until an arrival docks her. With Ship Positioning off, or her record
 * elsewhere, nothing is written. GM only (a world write). Fail-open.
 *
 * @param {Object} campaignState
 * @param {{ left: string|null, under: string, source: "set_a_course"|"expedition" }} opts — the place left, by its
 *   id; what she is under way on ("on the expedition …", "waylaid on the course to …")
 * @returns {Promise<boolean>} whether her record was moved
 */
async function shipSetsOut(campaignState, { left = null, under = "", source = "set_a_course" } = {}) {
  if (!left || !getShipPositioningEnabled() || !game.user?.isGM) return false;
  try {
    const { getCommandVehicleActorId, getCommandVehicle, updateShip } = await import("./entities/ship.js");
    const cvActorId = getCommandVehicleActorId(campaignState);
    const was = getCommandVehicle(campaignState)?.position ?? null;
    if (!cvActorId || !was || ![was.nearestSettlementId, was.nearestLocationId, was.nearestPlanetId].includes(left)) return false;
    await updateShip(cvActorId, { position: {
      ...emptyPosition(),
      sectorId:  was.sectorId ?? null,
      freeText:  `under way${under ? ` — ${under}` : ""}`,
      updatedAt: new Date().toISOString(),
      updatedBy: source,
      previous:  was,
    } });
    return true;
  } catch (err) {
    console.debug?.(`${MODULE_ID} | shipPosition: setting out was not recorded:`, err?.message ?? err);
    return false;
  }
}

/**
 * The move card's line for a move the gate made as another (moves/contracts
 * gate.js `instead`): "↪ Strike becomes Clash: the character is in a bad spot."
 * — the eighth live round's "I Strike" rolled Clash with no word why. '' when
 * none, or for a variant falling back to the move it varies.
 *
 * @param {Object} resolution
 * @returns {string}
 */
function reroutedLine(resolution) {
  const from = resolution?.rerouted?.from ?? null;
  if (!from || from === resolution.moveId) return "";
  const was = moveDisplayName(from);
  const now = moveDisplayName(resolution.moveId);
  // A variant falling back to the move it varies ("Face Danger (Scene Challenge)"
  // with its challenge over) is told nothing: the line is for another move.
  if (!was || !now || was === now || was.includes(now) || now.includes(was)) return "";
  const why = typeof resolution.rerouted.why === "string" && resolution.rerouted.why.trim() ? `: ${resolution.rerouted.why.trim()}` : "";
  return `<div class="sf-move-effect sf-move-reroute">↪ ${escapeChatHtml(`${was} becomes ${now}${why}.`)}</div>`;
}

/**
 * The current-location pick ({ id, type, entity }, as resolveCurrentLocationName
 * returns) for a place known by its host document id — a settlement, location
 * or planet — or null. An arrival whose destination came by id (a token
 * dropped on a sector pin) sets the current location by it (issue #321 U52).
 *
 * @param {string|null} id
 * @returns {{ id: string, type: string, entity: Object }|null}
 */
function currentLocationForEntityId(id) {
  if (!id) return null;
  for (const type of ["settlement", "location", "planet"]) {
    const entity = readEntityFlag(type, getEntityDocument(type, id));
    if (entity) return { id, type, entity };
  }
  return null;
}

/**
 * Where a Finish an Expedition arrives, from the expedition it completes (the
 * track ladder's pick: by id, by the line's words, else the one open
 * expedition):
 *   - `siteActorId` — the location Actor of the site the expedition was for:
 *     the site its track links, else the unexplored one its label names
 *     (siteDiscovery.selectExpeditionSite: never a guess, so an expedition to
 *     a settlement arrives there by name), or null. The crew names an
 *     unexplored site in their own words, so the arrival by the label alone
 *     resolved to no place and left the ship, its token and CURRENT LOCATION
 *     at the settlement they had left while the same move charted the site
 *     (issue #342 Z14). A label that begins several unexplored sites' names
 *     is for the one at the place it names to the resolver, where the
 *     arrival docks by name — the reveal asks the same way (movePipeline):
 *     the site ladder named neither, so a track with no link docked at one
 *     and charted neither (issue #364 RESOLVER-AMBIGUOUS-PREFIX). The label
 *     is asked without the journey words at its edges too, when it names no
 *     site whole (`journeyWords`), as the arrival by name and the start read
 *     it: a track with no link for "the expedition to the Sunken" docked at
 *     the vault by name and the reveal charted nothing (issue #364
 *     EXPEDITION-FINISH-JOURNEY-WORDS-SITE).
 *   - `label` — the expedition's label, the place an expedition for no site
 *     is named after; null for one begun with no destination named. A line
 *     that names no destination, or names it in words of its own, still
 *     completes the expedition, and the arrival read its words alone — the
 *     crew stayed where they set out (issue #345 AA22).
 *
 * @param {{ moveTarget?: string|null, moveTargetId?: string|null }|null} interpretation
 * @param {Object} campaignState
 * @returns {Promise<{ siteActorId: string|null, label: string|null }>}
 */
async function expeditionArrival(interpretation, campaignState) {
  try {
    const said  = interpretation?.moveTarget ?? null;
    const track = selectExpeditionTrack(await listProgressTracks(), said,
      { trackId: interpretation?.moveTargetId ?? null });
    const { selectExpeditionSite } = await import("./sectors/siteDiscovery.js");
    const asked = track?.label ?? said;
    const place = resolveCurrentLocationName(asked ?? "", campaignState, { journeyWords: true });
    const found = selectExpeditionSite(campaignState, asked,
      { siteId: track?.siteId ?? null, placeId: place?.id ?? null, journeyWords: true });
    const label = typeof track?.label === "string" ? track.label.trim() : "";
    return {
      siteActorId: found?.site?.actorId ?? null,
      label:       label && label !== UNNAMED_EXPEDITION_LABEL ? label : null,
    };
  } catch (err) {
    console.debug(`${MODULE_ID} | expedition arrival: the expedition's site could not be read:`, err?.message ?? err);
    return { siteActorId: null, label: null };
  }
}

/**
 * Apply an outcome's effects beyond the roller's meters and its choice card —
 * what the pipeline applies from the resolver's consequence flags: an arrival
 * (Set a Course), the expedition's progress, a legacy mark, the companion's
 * health, a fight's threshold card, progress, position and end, with a won
 * fight's payoff. Runs on the canonical GM.
 *
 * One applier, two callers (UPGRADE-PIPELINE-EFFECTS — Burn Momentum and
 * Improve Result swapped the meters, reverted the miss's Pay the Price and
 * reconciled the choice card, and nothing else of the upgraded outcome ran: a
 * Strike burned from a miss to a strong hit marked no progress and stayed in
 * the miss's bad spot, an Undertake an Expedition improved from a miss marked
 * no progress):
 *   - the move pipeline, for the rolled outcome (`against` null): every effect;
 *   - the upgrades (applyUpgradedOutcomeEffects), for the upgraded outcome
 *     against the recorded original: what it adds — progress marks beyond the
 *     original's, a changed position, the expedition progress or legacy the
 *     original did not mark, the companion's health difference, an arrival the
 *     miss never made, the payoff of a fight the miss lost. An effect the
 *     original produced is never repeated. The fight the original's card named
 *     (`targets.combatTrackId`) is the one marked and positioned; gone or
 *     finished by then, nothing is marked (as a choice card's progress, issue
 *     #309 N04). An Enter the Fray whose threshold card still waits gets its
 *     new opening position on that card.
 *
 * @param {Object} args
 * @param {Object} args.resolution — moveId, outcome, consequences, _id
 * @param {{ moveTarget?: string|null, moveTargetId?: string|null, combatRank?: string|null,
 *   expeditionRank?: string|null, companionItemId?: string|null }} args.interpretation
 * @param {Object} args.campaignState — the caller's working copy. The pipeline's legacy mark
 *   and arrival location are written to it (persistResolution saves them); an upgrade's are
 *   saved at once (writeLegacyTicks, persistCampaignStateFields)
 * @param {Actor|null} args.rollerActor — credited with the companion's health and a won fight
 * @param {Actor|null} args.speakerActor — whose sheet mirrors the position
 * @param {{ outcome: string, consequences: Object, resolutionId?: string|null }|null} [args.against]
 *   — the recorded original, for an upgrade
 * @param {{ combatTrackId?: string|null }|null} [args.targets] — the fight the original's card
 *   named, for an upgrade
 * @param {Object|null} [args.tokenDragSetCourse] — the pipeline's token-drag payload
 * @param {Array<() => Promise<void>>|null} [args.afterMoveCard] — the pipeline's own list of what
 *   follows the move's roll card (rollMove): the effects add to it, so whatever stops the roll
 *   they are still posted. An upgrade passes none
 * @returns {Promise<{ moveFight: Object|null, thresholdResolutionId: string|null, arrivalPlace: string|null,
 *   applied: string[], notApplied: string[], afterMoveCard: Array<() => Promise<void>> }>}
 *   moveFight — the fight the move was about: the one its progress marked (or created),
 *   else the stamped or selected open fight, else the one it ended; thresholdResolutionId —
 *   the resolution whose threshold card this posted (Enter the Fray against a new foe);
 *   arrivalPlace — the place an arrival reached, by name (its narration's ARRIVAL line), for
 *   an upgrade of the hit to tell its narration (issue #362 AC06);
 *   applied / notApplied — what the effects did, in words, for an upgrade's card;
 *   afterMoveCard — what follows the move's roll card, for the pipeline to post once that
 *   card is on the table: the cards that say what the roll caused, and a won fight's payoff
 *   with its cards (an upgrade's are posted at once)
 */
async function applyOutcomeEffects({
  resolution, interpretation, campaignState, rollerActor, speakerActor,
  against = null, targets = null, tokenDragSetCourse = null, afterMoveCard = null,
}) {
  const applied    = [];
  const notApplied = [];
  // afterMoveCard — what the pipeline posts once the roll card is on the
  // table (issue #348 PT10): the cards that say what the roll caused. Posted
  // by the effects as they landed, each stood above the roll it came from —
  // "Combat progress" over the Clash, "Fight over" and the victory card over
  // the Take Decisive Action — and a reader takes the top card for the cause
  // (the long haul's third live run, a38–a40).
  // failures — an upgrade's own writes the world refused, as payoff steps for
  // its card's Retry (issue #362 AC49; the pipeline's are on its copy, for
  // persistResolution's report).
  const out = { moveFight: null, sceneChallenge: null, thresholdResolutionId: null, arrivalPlace: null, applied, notApplied,
    afterMoveCard: Array.isArray(afterMoveCard) ? afterMoveCard : [], failures: [] };
  if (!game.user?.isGM) return out;
  // A card that says what this roll caused: the pipeline's goes on its list,
  // posted once the roll card is up; an upgrade's roll card is on the table
  // already, and one given no list has nobody to run it — both post now
  // (CARDS-STILL-ABOVE-THEIR-ROLL).
  const followsTheRoll = async (postCard) => {
    if (against === null && Array.isArray(afterMoveCard)) out.afterMoveCard.push(postCard);
    else await postCard();
  };

  const next       = resolution.consequences ?? {};
  // What the move's track writes were made by (the session record's `by`,
  // overhaul 4 D12): this move.
  // Read when a write is made: the resolution's id is the one it holds then.
  const madeBy     = { get by() { return { move: resolution.moveId ?? null, res: resolution._id ?? null }; } };
  const orig       = against?.consequences ?? {};
  const upgrade    = against !== null;
  const isHit      = (outcome) => outcome === "strong_hit" || outcome === "weak_hit";
  const moveTarget = interpretation?.moveTarget ?? null;

  // Fact-continuity §20 — when a travel move with ARRIVAL semantics
  // resolves to a non-miss, the ship arrived at the destination the
  // player named. Infer the new position and write it onto the
  // command vehicle BEFORE the narrator builds its context so
  // Section 6.5 reflects the arrival on this same turn.
  //
  // Cluster C: finish_an_expedition joins set_a_course — both mean
  // "you reach your destination" on a hit (play kit). The
  // undertake_an_expedition waypoint move stays deliberately unwired:
  // a hit marks progress, not arrival. An upgrade arrives only when the
  // recorded outcome was the miss that did not.
  const arrivalMove =
    resolution.moveId === "set_a_course"
    || resolution.moveId === "finish_an_expedition";
  const arrives = arrivalMove
    && resolution.outcome !== "miss"
    && !(upgrade && against.outcome !== "miss");
  if (arrives) {
    const positioning = getShipPositioningEnabled() && getShipAutoMoveOnCourse();
    // A Set a Course started by dropping the ship's token on a sector pin
    // names its destination by the pin's settlement Actor (forcedMoveTargetId
    // → moveTargetId): arrive at that settlement by its id, not by a name a
    // rename leaves behind or a namesake in another sector matches first
    // (issue #321 U52). Finish an Expedition's moveTargetId is a track's: it
    // arrives at the site that expedition was for, by the site's location
    // Actor (issue #342 Z14), else at the place its label names — the label
    // of the expedition the move completes, then the line's own words when
    // the label names no tracked place (issue #345 AA22).
    const expedition = resolution.moveId === "finish_an_expedition"
      ? await expeditionArrival(interpretation, campaignState)
      : null;
    const destinationId = resolution.moveId === "set_a_course"
      ? (interpretation?.moveTargetId ?? null)
      : (expedition?.siteActorId ?? null);
    const arrivalName = expedition?.label ?? moveTarget;

    // Keep the campaign's "current location" in step with the arrival —
    // previously only a manual !at wrote currentLocationId, so travelling
    // by move left the narrator options / entity-panel highlight pointing
    // at the last !at (LOCATION-DUAL-STORE fix). Same resolver as !at; a
    // destination that isn't a tracked entity leaves the store untouched.
    // The pick comes first and the ship docks at it by its id, as `!at` does
    // since issue #342 Z15: each store had its own resolver, so a fragment
    // ("Bleak") made Bleakhold the current location — the name resolver's
    // prefix rung — while the ship's position, which takes a full name or a
    // name part only, was the free text "Bleak" and its token stayed where
    // it was (known-issues ARRIVAL-FRAGMENT-SHIP-FREE-TEXT).
    // A Finish an Expedition's names are an expedition's own — its track's
    // label, the line's words for it — and lose their journey words before
    // the rungs that compare a label whole, as at its start: "the expedition
    // to Bleak", read there as one for Bleakhold, docked nowhere (issue #364
    // EXPEDITION-JOURNEY-WORDS-FRAGMENT). A Set a Course's are not.
    const journeyWords = resolution.moveId === "finish_an_expedition";
    const named = currentLocationForEntityId(destinationId)
      ?? (expedition?.label ? resolveCurrentLocationName(expedition.label, campaignState, { journeyWords }) : null)
      ?? resolveCurrentLocationName(moveTarget ?? "", campaignState, { journeyWords });

    // Whether the ship's position was written, and its token moved — the
    // Set a Course card says so only when it did (issue #348 PT09), and why
    // it did not (issue #362 AC53).
    let docked      = null;
    let tokenMoved  = false;
    let tokenStayed = null;
    let arrivedAt   = null;
    if (positioning) {
      const tokenReport = {};
      docked = await maybeUpdateShipPositionFromName(
        arrivalName,
        campaignState,
        tokenDragSetCourse ? "scene_token"
          : resolution.moveId === "finish_an_expedition" ? "expedition"
          : "set_a_course",
        { entityId: named?.id ?? destinationId, report: tokenReport },
      );
      tokenMoved  = tokenReport.tokenMoved === true;
      tokenStayed = tokenReport.tokenStayed ?? null;
    }

    // The characters arrive whether or not the ship's record and its token
    // follow (issue #393 D2 — travel is the only way to another place): Ship
    // Positioning and Auto-Move gate the ship's record and the token, never
    // the arrival. With them off, a hit on Set a Course left the characters
    // where they set out, and every reader said they were still there.
    // When the id and the name both miss, the place the ship just docked at:
    // the position's word scan finds "Bleakhold" in "the expedition to
    // Bleakhold", the name resolver only a place whose name holds the whole
    // label — the ship docked there while the current location stayed where
    // the crew set out (known-issues ARRIVAL-LOCATION-PHRASE-SPLIT). A record
    // naming no place (free text) leaves the store untouched.
    arrivedAt = named
      ?? [docked?.nearestLocationId, docked?.nearestSettlementId, docked?.nearestPlanetId]
        .map(id => currentLocationForEntityId(typeof id === "string" ? id : null)).find(Boolean)
      ?? null;
    if (arrivedAt) {
      campaignState.currentLocationId   = arrivedAt.id;
      campaignState.currentLocationType = arrivedAt.type;
      // The pipeline's persistResolution saves its working copy; an upgrade's
      // location is saved here, beside the ship record just written. Refused,
      // it is a step on the upgrade's payoff card, whose Retry saves it — it
      // was a console line (issue #362 AC49, X18's rule for the upgrade).
      if (upgrade) {
        try {
          await writeOwnedFields(campaignState, ["currentLocationId", "currentLocationType"], "arrival after an upgrade");
          void recordPlaceArrival(campaignState, { res: resolution._id ?? null, how: "move" });
        } catch (err) {
          console.warn(`${MODULE_ID} | arrival after an upgrade: the world refused the current location:`, err?.message ?? err);
          const name = arrivedAt.entity?.name ?? arrivalName ?? null;
          out.failures.push({ step: "arrival", reason: "refused", error: errText(err),
            locationId: arrivedAt.id, locationType: arrivedAt.type, name });
          notApplied.push(`the current location${name ? ` ${name}` : ""} — the world refused it; the GMs have a Retry`);
        }
      } else {
        noteUnsavedOnCopy(campaignState, { step: "arrival", locationId: arrivedAt.id, locationType: arrivedAt.type,
          name: arrivedAt.entity?.name ?? arrivalName ?? null });
      }
    } else if (arrivalName) {
      console.debug(`${MODULE_ID} | arrival: "${arrivalName}" is not a tracked location — currentLocation unchanged.`);
    }

    if (positioning) {
      // §20.4b — when the move was initiated by a Token drag and we
      // succeeded, also move the Token to the destination Note's
      // coordinates. On a miss the Token never moved (the drag was
      // cancelled in the preUpdateToken hook), so no snap-back is
      // needed.
      if (tokenDragSetCourse) {
        tokenMoved = await moveCommandVehicleTokenToDestination(tokenDragSetCourse).catch(err => {
          console.warn(`${MODULE_ID} | Token-drag commit failed:`, err);
          return false;
        }) === true;
      }
    }

    // The place the ship reached, by its current name: the place the arrival
    // resolved, else the destination's own words. Null when nothing named one
    // — a "set a course" with no destination in the line or the scene.
    const placeName = (arrivedAt ?? named)?.entity?.name ?? arrivalName ?? null;

    // The narrator is told the ship has ARRIVED, and where (issue #348 PT08):
    // it was given "Arrived, situation favors you" with no place, while the
    // recent scene still had the crew setting off — and narrated a launch.
    // On the MOVE OUTCOME every narration of this resolution reads (the
    // pipeline's, a round's, an upgrade's re-narration).
    resolution.loremasterContext = [resolution.loremasterContext, arrivalNarratorLine(placeName, resolution.outcome)]
      .filter(Boolean).join(" ");
    // The place, for an upgrade of this result to tell its narration (below).
    out.arrivalPlace = placeName;

    // F15 (folded into F16 Phase F): surface a follow-up card so the
    // user sees whether the token moved, and where to. The card is
    // informational — SufferChoiceDialog handles the actual meter changes
    // from the weak-hit choice in parallel. Set a Course's only: a Finish an
    // Expedition arrival was told "Course held cleanly (+1 momentum)" (the
    // move grants none) or "see the suffer prompt" (it has none), beside
    // its own "Expedition complete" card (issue #326 W46). It summarizes the
    // roll card, so the pipeline posts it after that card (issue #348 PT10);
    // an upgrade's roll card is already on the table.
    if (resolution.moveId === "set_a_course" && positioning) {
      await followsTheRoll(() => postSetACourseFeedbackCard(placeName, resolution, { docked: !!docked, tokenMoved, tokenStayed })
        .catch(err => console.warn(`${MODULE_ID} | Set a Course feedback card failed:`, err?.message ?? err)));
    }
    applied.push(placeName ? `arrived at ${placeName}` : "arrived (no destination named)");
  } else if (arrivalMove && upgrade && resolution.outcome !== "miss") {
    // The recorded hit already arrived; this one is narrated in its place —
    // the move's only narration while the result was held. It is told the
    // ship ARRIVED, and where, in its own outcome's words, with no second
    // docking: it was narrated as the crew setting off, the prompt issue #348
    // PT08 was filed for (issue #362 AC06). The place is the one the roll
    // arrived at, as its card carries it (`move.arrivalPlace`), else the
    // destination's words.
    resolution.loremasterContext = [resolution.loremasterContext,
      arrivalNarratorLine(interpretation?.arrivalPlace ?? moveTarget, resolution.outcome)].filter(Boolean).join(" ");
  } else if (resolution.moveId === "set_a_course" && resolution.outcome === "miss" && !upgrade) {
    // Waylaid on the way (issue #393 D1): the characters are aboard, between
    // places — no longer at the place they set out from — until an arrival.
    // Their ship with them (SHIP-LEFT-NEAR-ON-SETTING-OUT).
    const left = campaignState.currentLocationId ?? null;
    if (setOut(campaignState)) {
      applied.push("set out — between places until an arrival");
      await shipSetsOut(campaignState, { left, under: moveTarget ? `waylaid on the course to ${moveTarget}` : "", source: "set_a_course" });
    }
  }

  // Exploration lifecycle — Undertake an Expedition (and Explore a Waypoint)
  // mark progress on the shared expedition track. Resolve-or-create the
  // track (rank inferred by the interpreter) and mark one rank-step. GM-only
  // (progress-track writes go to the hidden tracks journal); the feedback
  // card tells the player what was marked and that they can re-rank.
  if (next.expeditionProgress && !orig.expeditionProgress) {
    try {
      const result = await applyExpeditionProgress(
        { moveTarget, moveTargetId: interpretation?.moveTargetId ?? null, expeditionRank: interpretation?.expeditionRank },
        {
          listTracks:   () => listProgressTracks(),
          createTrack:  (data) => addProgressTrack(data, madeBy),
          markProgress: (id) => markProgressById(id, 1, madeBy),
        },
      );
      if (result && !result.track) {
        // Several open and none named, or the named one is over: nothing
        // marked, and no phantom begun (issue #321 U16).
        console.warn(`${MODULE_ID} | expedition progress: ${result.reason === "gone" ? "the move's expedition is over" : "more than one expedition is open and none was named"} — not marked.`);
        notApplied.push(`expedition progress — ${result.reason === "gone" ? "its expedition is over" : "which expedition?"}`);
      }
      if (result?.track) {
        // Link the new expedition to the undiscovered site its destination
        // confidently names (exact/substring/type keyword — never the
        // sole-undiscovered guess), searched across every sector at once
        // (issue #300 F07); the pin's own "Unexplored Site" names the active
        // sector's one unexplored site (issue #342 D7). Finishing then
        // reveals THIS site instead of re-guessing by name — the audit's
        // "expedition→site linkage is name-fuzzy" gap — and reveals no site
        // for an expedition that names none. The finish's own ladder
        // (selectExpeditionSite): a site is named by its location Actor, as
        // the GM may have renamed it — over the records' generated names
        // alone, the vault renamed "The Ghost Spire" matched nothing and the
        // "ghost" keyword linked the derelict, which the finish then charted
        // (known-issues EXPEDITION-STAMP-SITE-NAME).
        if (result.created) {
          // Its narration plans it (issue #353 Phase 3): waypoints, the
          // danger along the way, what waits at the end — from two waypoint
          // sightings and an Action + Theme. Dropped when skeletons are off.
          resolution.skeletonRequests = [...(resolution.skeletonRequests ?? []),
            expeditionPlanRequest(result.track, campaignState, resolution._id)];
          // Where the expedition goes, as its link resolves it (below): the
          // recorded place its label names, else the site it is linked to.
          const bound = { towards: null, recordedNow: false };
          try {
            const { selectExpeditionSite, siteNamedBy, labelBeginsSeveralSites, recordUnchartedDestination, saveUnchartedSite } = await import("./sectors/siteDiscovery.js");
            const label  = result.track.label;
            const journeyWords = !resolution.courseRerouted;
            // The tracked place the label names (below: asked as for a
            // destination) — the one its finish docks at by name.
            const place  = label && label !== UNNAMED_EXPEDITION_LABEL
              ? resolveCurrentLocationName(label, campaignState, { asDestination: true, journeyWords })
              : null;
            // A typed expedition's label may say it is a journey there: the
            // site ladder asks it without those words too (issue #364
            // EXPEDITION-JOURNEY-WORDS-SITE-LINK); a course's asks as the
            // course did. A label that begins several unexplored sites' names
            // is for the one at that place, where its finish docks: the
            // ladder named neither while the resolver picked one of their
            // locations, so nothing was linked or recorded, and the finish
            // docked there and charted neither (issue #364
            // RESOLVER-AMBIGUOUS-PREFIX).
            let   linked = selectExpeditionSite(campaignState, label, { journeyWords, placeId: place?.id ?? null });
            // A destination that is no site and no tracked place — the
            // coordinates an NPC gave, "the gap" — becomes an uncharted site of
            // the active sector under the expedition's working label, with its
            // location and map pin (issue #348 PT07): the expedition is for it,
            // and the Finish an Expedition that completes it charts it and
            // docks there. It never became a place in the game. A site the
            // label names exactly, charted since — by the working label its
            // record keeps, its location renamed — is the one it is for, by
            // the link: a second site was minted for it (issue #362 AC50).
            // A Set a Course read as this expedition has asked already, as
            // for a destination, and the answer was "no charted place" —
            // "Archer's rendezvous — the gap" is not the settlement Archer.
            // The same question is asked here (`place`, above): asked the
            // looser way, the label named Archer, no site was recorded, and
            // the finish docked at the settlement (issue #364
            // COURSE-NEW-LABEL-CONTAINS-SETTLEMENT). An expedition typed as
            // one is asked by the same rule — it was asked the looser way,
            // and one for "the wreck beyond Bleakhold" was for Bleakhold —
            // with the journey's own words beside the name little else too:
            // "the expedition to Bleakhold" is for Bleakhold (issue #364
            // EXPEDITION-NEW-LABEL-CONTAINS-SETTLEMENT) — and taken off before
            // the start and fragment rungs: "the expedition to Bleak" is for
            // Bleakhold, as "Bleak" is (issue #364
            // EXPEDITION-JOURNEY-WORDS-FRAGMENT).
            if (!linked && label && label !== UNNAMED_EXPEDITION_LABEL && !place) {
              linked = siteNamedBy(campaignState, label);
              // A label that begins several unexplored sites' names is for one
              // of them — the resolver's pick breaks that tie (decisions.md),
              // and here there is none: it read the label as no place, as
              // when it keeps the label's own article ("the Corr") or the
              // sites' locations are not tracked. Linked to none, and no new
              // destination recorded: a third, phantom site was, with its
              // own location and pin (issue #407 BARE-PREFIX-TWO-SITES-PHANTOM).
              const several = !linked && labelBeginsSeveralSites(campaignState, label, { journeyWords });
              if (several) {
                console.warn(`${MODULE_ID} | expedition "${label}": the label begins more than one unexplored site's name and names none of them — no site is linked, and no new destination is recorded.`);
                notApplied.push(`the expedition's site — "${label}" begins more than one unexplored site's name`);
              }
              const recorded = linked || several ? null : await recordUnchartedDestination(label, campaignState);
              // The pipeline's persist saves its working copy — when the world
              // refuses it the record is a step on the GMs' card, whose Retry
              // saves it: it was lost, and the expedition's link named no
              // stored site (issue #362 AC49). An upgrade's record is saved
              // here, onto its stored sector, as its arrival's location is —
              // refused, a step on the upgrade's payoff card.
              if (recorded && upgrade) {
                const saved = await saveUnchartedSite({ sectorId: recorded.sector?.id ?? null, site: recorded.site });
                if (!saved?.ok) {
                  out.failures.push({ step: "uncharted", reason: saved?.reason ?? "refused", ...(saved?.error ? { error: saved.error } : {}),
                    sectorId: recorded.sector?.id ?? null, site: recorded.site, name: recorded.site?.name ?? null });
                  notApplied.push(`the uncharted destination ${recorded.site?.name ?? label} on the sector map — the GMs have a Retry`);
                }
              } else if (recorded) noteUnsavedOnCopy(campaignState, { step: "uncharted", sectorId: recorded.sector?.id ?? null,
                site: recorded.site, name: recorded.site?.name ?? null });
              linked ??= recorded;
              bound.recordedNow = !!recorded;
            }
            bound.towards = place?.id ?? linked?.site?.actorId ?? null;
            if (linked) await updateTrackFields(result.track.id, { siteId: linked.site.id });
          } catch (err) {
            console.debug(`${MODULE_ID} | expedition→site link skipped:`, err?.message ?? err);
          }
          // The expedition sets out (issue #393 D2): the characters leave the
          // place they are at — aboard, between places — until its arrival.
          // The sixth live long haul's a22–a24 set out for the distress call
          // while every reader said "Place: Hollow Spire". An expedition for
          // the place they are at stays there, and so does one begun at a site
          // (a vault, a derelict) for no other recorded place: it explores the
          // site.
          const here = campaignState.currentLocationId ?? null;
          const atSite = !!getCurrentSiteKind(campaignState);
          const elsewhere = bound.towards ? bound.towards !== here && !(atSite && bound.recordedNow) : !atSite;
          if (here && elsewhere) {
            setOut(campaignState);
            // Their ship with them (SHIP-LEFT-NEAR-ON-SETTING-OUT).
            await shipSetsOut(campaignState, { left: here, under: result.track?.label ? `on the expedition ${result.track.label}` : "on an expedition",
              source: "expedition" });
            if (upgrade) {
              try {
                await writeOwnedFields(campaignState, ["currentLocationId", "currentLocationType"], "setting out after an upgrade");
              } catch (err) {
                console.warn(`${MODULE_ID} | setting out after an upgrade: the world refused the current location:`, err?.message ?? err);
                notApplied.push("setting out — the world refused the current location");
              }
            }
            applied.push("set out — between places until the expedition's arrival");
          }
        }
        await followsTheRoll(() => postExpeditionProgressCard({ ...result, actorId: rollerActor?.id ?? null }).catch(err =>
          console.warn(`${MODULE_ID} | expedition progress card failed:`, err?.message ?? err)));
        applied.push(`progress marked on the ${result.track.label ?? "expedition"} expedition`);
      }
    } catch (err) {
      console.warn(`${MODULE_ID} | expedition progress failed:`, err?.message ?? err);
      notApplied.push("expedition progress");
    }
  }

  // Legacy-track marks (Make a Discovery / Confront Chaos). The pipeline
  // mutates its working copy in place — persistResolution deep-clones and
  // persists campaignState, so no separate write is needed. An upgrade's
  // mark is saved now, its box XP once the save lands (writeLegacyTicks).
  // An upgrade's mark is the upgrade's, its roller's, on the session record
  // (LEGACY-MARK-REACHES-NO-VIEW); the pipeline's is its move's, said by its
  // persist (persistResolution).
  const upgradeMark = { cause: recordCause({ kind: "upgrade", move: resolution.moveId ?? null, res: resolution._id ?? null }),
    creditedTo: rollerActor?.id ?? null };
  const legacy = legacyMarkAdded(next.legacyMark, orig.legacyMark);
  if (legacy) {
    const { track, ticks } = legacy;
    const label = String(LEGACY_LABELS[track] ?? track).toLowerCase();
    try {
      if (upgrade) {
        const failed = await writeLegacyTicks(track, ticks, upgradeMark);
        if (failed.length) {
          await postPayoffFailureCard({ source: "legacyXp", failures: failed }).catch(err =>
            console.warn(`${MODULE_ID} | legacy XP failure card failed:`, err?.message ?? err));
        }
      } else {
        addLegacyTicks(campaignState, track, ticks);
      }
      await followsTheRoll(() => postLegacyMarkCard(track, ticks).catch(err =>
        console.warn(`${MODULE_ID} | legacy mark card failed:`, err?.message ?? err)));
      applied.push(`${ticks} tick${ticks === 1 ? "" : "s"} on the ${label} legacy`);
    } catch (err) {
      console.warn(`${MODULE_ID} | legacy mark failed:`, err?.message ?? err);
      notApplied.push(`the ${label} legacy mark`);
    }
  }

  // A bonded Develop Your Relationship (or a Test Your Relationship from a
  // miss) upgraded: what the upgraded outcome adds to the development the
  // pipeline's develop branch paid for the recorded one — the bonds ticks,
  // saved now with their box XP, and a match's rank raise
  // (BOND-DEVELOP-UPGRADE: the branch was not re-run).
  if (upgrade && next.developRelationship) {
    try {
      const plan = await applyDevelopRelationship({
        resolution, interpretation, campaignState, rollerActor, against,
        markBonds: async (ticks) => {
          const failed = await writeLegacyTicks("bonds", ticks, upgradeMark);
          if (failed.length) {
            await postPayoffFailureCard({ source: "legacyXp", failures: failed }).catch(err =>
              console.warn(`${MODULE_ID} | legacy XP failure card failed:`, err?.message ?? err));
          }
        },
      });
      if (plan?.ticks > 0) applied.push(`${plan.ticks} tick${plan.ticks === 1 ? "" : "s"} on the bonds legacy`);
      if (plan?.raiseRank && plan.newRank) applied.push(`${plan.connection?.name ?? "the connection"}'s rank raised to ${plan.newRank}`);
      if (plan?.action === "connection-progress") applied.push(`progress on your relationship with ${plan.connection?.name ?? "the connection"}`);
    } catch (err) {
      console.warn(`${MODULE_ID} | upgraded development failed:`, err?.message ?? err);
      notApplied.push("the relationship's development");
    }
  }

  // Companion Takes a Hit strong hit — direct +1 health to the companion
  // the roll was made for (its asset's track). It went to the PC's meters,
  // which have no companion health, and was dropped (issue #309 N03). An
  // upgrade applies the difference: a miss's -1 improved to the strong
  // hit's +1 heals 2.
  const companionDelta = Number(next.companionHealthChange ?? 0) - Number(orig.companionHealthChange ?? 0);
  if (companionDelta !== 0 && rollerActor) {
    // The move's (an upgrade's), on the session record: it was the module's,
    // a beat of its own (RECORD-SHEET-CHANGE-NO-CAUSE).
    const healed = await applyCompanionHealthChange(rollerActor, companionDelta,
      { itemId: interpretation?.companionItemId ?? null,
        options: recordCause({ kind: upgrade ? "upgrade" : "move", move: resolution.moveId ?? null, res: resolution._id ?? null }) });
    const signed = `${companionDelta > 0 ? "+" : ""}${companionDelta}`;
    if (!healed.ok) {
      // Why, in words — its code was printed, "(no-companion)" (issue #364
      // MOVE-CARD-RAW-REASON-CODE).
      const why = payoffReasonWords(healed.reason);
      ui.notifications?.warn?.(`Starforged Companion: the companion's health change was not applied (${why}) — apply it on the asset.`);
      notApplied.push(`companion health ${signed} — ${why}`);
    } else {
      applied.push(`companion health ${signed}`);
    }
  }

  // Secure an Advantage's strong hit — "take both": the +1 on the roller's
  // next move beside the +2 momentum (the weak hit's and Gain Ground's are a
  // choice card's pick, granted by the pick). Recorded for the roller and
  // added to their next action roll (consumeNextMoveBonus); it was card text
  // alone (issue #322 V02). An upgrade grants what its outcome adds.
  const nextBonus = Number(next.nextMoveBonus ?? 0) - Number(orig.nextMoveBonus ?? 0);
  // Aid Your Ally: the ally takes it (issue #325 W17). An ally the move named
  // who is gone since — deleted, or no longer a player character — takes
  // nothing, and nor does the roller: a Burn Momentum or Improve Result of
  // the move gave the upgraded hit's +1 to whoever rolled (issue #364
  // UPGRADE-ALLY-GONE-BONUS-TO-ROLLER). The card says why, in words.
  const allyId    = next.beneficiary === "ally" && typeof interpretation?.allyActorId === "string" && interpretation.allyActorId
    ? interpretation.allyActorId : null;
  const allyActor = allyId ? getActor(allyId) : null;
  const allyGone  = allyId !== null && !isPlayerCharacterActor(allyActor);
  const bonusTaker = allyId ? allyActor : rollerActor;
  if (nextBonus > 0 && allyGone) {
    notApplied.push(`+${nextBonus} on the next move for the character ${rollerActor?.name ?? "the roller"} aided — ${payoffReasonWords("no-pc", { final: true })}`);
  } else if (nextBonus > 0) {
    try {
      const granted = await grantNextMoveBonus(bonusTaker?.id ?? null, nextBonus, resolution.moveId ?? null);
      if (granted.ok) applied.push(`+${nextBonus} on ${bonusTaker?.name ?? "the roller"}'s next move`);
      else notApplied.push(`+${nextBonus} on the next move — no character to give it to`);
    } catch (err) {
      console.warn(`${MODULE_ID} | next-move bonus failed:`, err?.message ?? err);
      notApplied.push(`+${nextBonus} on the next move`);
    }
  }

  // Scene-challenge moves (issue #338 D2) — Face Danger / Secure an Advantage
  // within a scene challenge mark its track and fill its tension clock
  // (sceneChallenge.scoreSceneChallenge), and a card says what they did. An
  // upgrade applies what its outcome adds: the marks beyond the original's,
  // and the clock as the upgraded outcome would have left it — a miss's
  // segment burned to a strong hit is taken back, never more than the
  // original filled (its receipt, `targets.sceneChallenge`) — on the
  // challenge the original's card named; finished or gone by then, nothing.
  const sceneMarks = Math.max(0, Number(next.sceneProgress ?? 0) - Number(orig.sceneProgress ?? 0));
  const sceneSegs  = Math.max(0, Number(next.sceneSegments ?? 0));
  const receipt    = upgrade ? (targets?.sceneChallenge ?? null) : null;
  if (sceneMarks > 0 || sceneSegs > 0 || Number(receipt?.clockFilled ?? 0) > 0) {
    try {
      const { scoreSceneChallenge } = await import("./moves/sceneChallenge.js");
      const { adjustClockSegments } = await import("./clocks/clocks.js");
      const scored = await scoreSceneChallenge(
        { moveTarget, moveTargetId: interpretation?.moveTargetId ?? null, trackId: receipt?.trackId ?? null },
        { marks: sceneMarks, segments: sceneSegs, receipt },
        {
          listTracks:   () => listProgressTracks(),
          getTrack:     (id) => getProgressTrack(id),
          markProgress: (id, times) => markProgressById(id, times, madeBy),
          adjustClock:  (id, delta) => adjustClockSegments(id, delta),
        },
      );
      if (scored.track) {
        const label = scored.track.label ?? "the scene challenge";
        out.sceneChallenge = {
          trackId:       scored.track.id,
          clockId:       scored.track.tensionClockId ?? null,
          clockBefore:   scored.clock?.before ?? null,
          clockFilled:   Math.max(0, scored.clock?.changed ?? 0),
          clockSegments: scored.clock?.segments ?? null,
        };
        if (scored.marked) applied.push(`progress marked ${scored.marked === 1 ? "once" : `${scored.marked} times`} on ${label}`);
        const changed = scored.clock?.changed ?? 0;
        if (changed) applied.push(`${label}'s clock ${changed > 0 ? "filled" : "rewound"} ${Math.abs(changed)} segment${Math.abs(changed) === 1 ? "" : "s"}`);
        if (scored.marked || changed) {
          await followsTheRoll(() => postSceneChallengeCard(scored).catch(err =>
            console.warn(`${MODULE_ID} | scene challenge card failed:`, err?.message ?? err)));
        }
      } else {
        const why = { none: "no scene challenge is open", ambiguous: "which scene challenge? — mark it in the Progress Tracks panel", gone: "its scene challenge is over" }[scored.reason] ?? scored.reason;
        console.warn(`${MODULE_ID} | ${resolution.moveId}: ${why} — progress and clock not changed.`);
        notApplied.push(`the scene challenge's progress and clock — ${why}`);
        await followsTheRoll(() => postSceneChallengeCard({ track: null, reason: why }).catch(err =>
          console.warn(`${MODULE_ID} | scene challenge card failed:`, err?.message ?? err)));
      }
    } catch (err) {
      console.warn(`${MODULE_ID} | scene challenge scoring failed:`, err?.message ?? err);
      notApplied.push("the scene challenge's progress and clock");
    }
  }

  // Combat lifecycle — Enter the Fray creates/reuses the combat track (rank
  // inferred from narration). Strike and Clash mark progress directly (×2 or
  // ×1). Position is written after the track exists. Take Decisive Action and
  // Face Defeat complete the track. All GM-gated (track journal writes).
  let thresholdPosted = false;
  if (next.enterCombat && !upgrade) {
    try {
      // Combat is offered, not forced (#241): post a threshold decision card —
      // Enter the Fray (which creates the track, at a suggested-but-adjustable
      // rank, optionally linked to the vow it serves) vs. a way out. Skip when
      // already in this fight (a matching open combat track exists); later
      // combat moves just mark progress on it. Enter the Fray's own outcome
      // position rides the card so it lands on the track at creation. An
      // upgrade posts none: the original outcome's card is waiting, and its
      // position is changed below. The foe is matched by name alone: the one
      // open fight is not a new foe's (ENTER-FRAY-SOLE-FIGHT — it resumed that
      // fight, so no card was posted and no second fight begun).
      const existing = selectCombatTrack(await listProgressTracks(), moveTarget, { soleFallback: false });
      if (!existing || existing.completed) {
        // The vows the fight may serve, each by its id across copies (its
        // `vowId`, else its Item id) and its name: the card's press links the
        // fight to the one chosen by its id (SCENE-VOW-THRESHOLD-LINK-BY-NAME).
        const vows = (readVows(speakerActor) ?? [])
          .filter(v => v && !v.completed && v.name)
          .map(v => ({ id: v.vowId ?? v.id ?? null, name: v.name }))
          .filter(v => v.id);
        // Posted after the Enter the Fray's roll card, which it follows
        // (known-issues FIGHT-COMMIT-CARD-AFTER-THE-ROLL): above the roll, it
        // read as a choice the roll had already made, and the long haul's
        // second live run left it unpressed. Its weak hit's choice card,
        // which names it, posts after both and reads it at the click.
        out.afterMoveCard.push(() => postCombatThresholdCard({
          label:         moveTarget ?? "the enemy",
          suggestedRank: interpretation?.combatRank,
          vows,
          position:      next.combatPosition ?? null,
          actorId:       speakerActor?.id ?? null,
          resolutionId:  resolution._id ?? null,
        }).catch(err =>
          console.warn(`${MODULE_ID} | combat threshold card failed:`, err?.message ?? err)));
        thresholdPosted = true;
        // The move's choice card names this card, by the resolution that
        // posted it: its weak hit's "You are in control" lands on the fight
        // the card begins, or waits on it (DELAYED-CHOICE-IDENTITY).
        out.thresholdResolutionId = resolution._id ?? null;
      }
    } catch (err) {
      console.warn(`${MODULE_ID} | combat threshold failed:`, err?.message ?? err);
    }
  }

  // Progress marks: the pipeline resolves-or-creates on the move's target. An
  // upgrade marks the fight the original's card named, by id — or nothing,
  // when that fight is over; never a fight selected now (issue #309 N04).
  // With no fight named (the original found none) it resolves-or-creates as
  // the pipeline does.
  const marks     = Math.max(0, Number(next.combatProgress ?? 0) - Number(orig.combatProgress ?? 0));
  const stampedId = upgrade ? (targets?.combatTrackId ?? null) : null;
  const stamped   = stampedId ? await getProgressTrack(stampedId).catch(() => null) : null;
  const stampedOpen = stamped?.type === "combat" && !stamped.completed ? stamped : null;
  let combatProgressTrack = null;
  if (marks > 0) {
    const times = marks === 1 ? "once" : `${marks} times`;
    try {
      if (stampedId) {
        if (stampedOpen) {
          let track = stampedOpen;
          let marksApplied = 0;
          for (let i = 0; i < marks; i++) {
            const updated = await markProgressById(stampedOpen.id, 1, madeBy);
            if (updated) { track = updated; marksApplied++; }
          }
          combatProgressTrack = track;
          // An upgrade's marks are the difference its result adds: "once more" (round 6's
          // a40 read a second "Marked progress once" card as a double count).
          await followsTheRoll(() => postCombatProgressCard({ track, marksApplied, more: !!upgrade }).catch(err =>
            console.warn(`${MODULE_ID} | combat progress card failed:`, err?.message ?? err)));
          applied.push(`progress marked ${times} on ${track.label ?? "the fight"}`);
        } else {
          console.warn(`${MODULE_ID} | combat progress: the move's fight ${stampedId} is over or gone — ×${marks} not marked.`);
          notApplied.push(`combat progress ×${marks} — its fight is over`);
        }
      } else {
        // No createTrack: a move's marks never begin a fight — only Enter the
        // Fray's commit does (createCombatTrackFromThreshold; overhaul 4, D6).
        const result = await applyCombatProgress(
          { moveTarget, moveTargetId: interpretation?.moveTargetId ?? null, combatRank: interpretation?.combatRank, markCount: marks },
          {
            listTracks:   () => listProgressTracks(),
            markProgress: (id) => markProgressById(id, 1, madeBy),
          },
        );
        if (result && !result.track) {
          // Several fights open and none named, the named one over, or none
          // open at all: nothing marked, and no phantom fight (issue #321
          // U16; a move's marks never begin a fight — overhaul 4, D6).
          const why = result.reason === "gone" ? ["the move's fight is over", "its fight is over"]
            : result.reason === "none" ? ["no fight is under way", "no fight is under way"]
            : ["more than one fight is open and none was named", "which fight?"];
          console.warn(`${MODULE_ID} | combat progress: ${why[0]} — ×${marks} not marked.`);
          notApplied.push(`combat progress ×${marks} — ${why[1]}`);
        }
        if (result?.track) {
          combatProgressTrack = result.track;
          // The pipeline's follows the move's roll card; an upgrade's roll
          // card is on the table already.
          await followsTheRoll(() => postCombatProgressCard(result).catch(err =>
            console.warn(`${MODULE_ID} | combat progress card failed:`, err?.message ?? err)));
          applied.push(`progress marked ${times} on ${result.track.label ?? "the fight"}`);
        }
      }
    } catch (err) {
      console.warn(`${MODULE_ID} | combat progress failed:`, err?.message ?? err);
      notApplied.push(`combat progress ×${marks}`);
    }
  }

  // The fight this move was about — the one its progress marked (or
  // created), else the move's target by the same ladder, else the sole
  // open fight. Resolved once, for two readers: the move's position is
  // written to it (the single-active-fight lookup left every position
  // unwritten while two fights were open, so Take Decisive Action's
  // bad-spot downgrade could never apply there — issue #306 R05), and the
  // move card's Finish the Fight button names it, so the roll it starts
  // scores this fight and no other (TDA-BUTTON-NO-TARGET). An upgrade holds
  // to the fight its card named: open, it is the fight; over, there is none.
  if (next.combatPosition || TDA_OFFER_MOVES.has(resolution.moveId) || stampedId) {
    try {
      if (combatProgressTrack) out.moveFight = combatProgressTrack;
      else if (stampedId) out.moveFight = stampedOpen;
      else {
        const tracks  = await listProgressTracks();
        const trackId = interpretation?.moveTargetId ?? null;
        // Enter the Fray's fight is its foe's by name, or the one its
        // threshold card is to begin — never another open fight
        // (ENTER-FRAY-SOLE-FIGHT: its opening position landed on the one
        // open fight).
        const fray = next.enterCombat === true;
        // Two fights open and no foe named: the roller's own fight — the one
        // recording their position (issue #326 W45; the position was written
        // nowhere and their next Strike steered by the stale one).
        out.moveFight = selectCombatTrack(tracks, moveTarget, { trackId, soleFallback: !fray })
          ?? (!fray && !moveTarget && !trackId ? selectRollerFight(tracks, speakerActor?.id ?? rollerActor?.id ?? null) : null);
      }
    } catch (err) {
      console.warn(`${MODULE_ID} | combat fight lookup failed:`, err?.message ?? err);
    }
  }

  // Aid Your Ally in a fight: the ally's own position (issue #325 W17). An
  // ally gone since the move takes none, and the card says so in the words
  // its +1 and momentum use (issue #407, ALLY-COMBAT-POSITION-GONE-NO-LINE). An
  // upgrade holds to the fight its card named: over, there is none.
  const allyPosition = next.allyCombatPosition ?? null;
  const allyMoved = !!allyPosition && allyPosition !== (orig.allyCombatPosition ?? null);
  if (allyMoved && allyGone) {
    notApplied.push(`${allyPosition === "in_control" ? "in control" : "in a bad spot"} for the character ${rollerActor?.name ?? "the roller"} aided — ${payoffReasonWords("no-pc", { final: true })}`);
  } else if (allyMoved && isPlayerCharacterActor(allyActor)) {
    try {
      const fight = out.moveFight ?? (upgrade ? null : selectCombatTrack(await listProgressTracks(), moveTarget,
        { trackId: interpretation?.moveTargetId ?? null }));
      if (fight) {
        await applyCombatPositionToTrack(fight.id, allyPosition, allyActor);
        applied.push(`${allyActor.name} ${allyPosition === "in_control" ? "in control" : "in a bad spot"}`);
      } else {
        notApplied.push(`${allyActor.name}'s position — no open fight matched`);
      }
    } catch (err) {
      console.warn(`${MODULE_ID} | ally combat position failed:`, err?.message ?? err);
      notApplied.push(`${allyActor.name}'s position`);
    }
  }

  const position = next.combatPosition ?? null;
  if (position && position !== (orig.combatPosition ?? null)) {
    const label = position === "in_control" ? "in control" : "in a bad spot";
    try {
      if (out.moveFight) {
        await applyCombatPositionToTrack(out.moveFight.id, position, speakerActor);
        applied.push(label);
      } else if (thresholdPosted) {
        // Enter the Fray: the track doesn't exist yet — the position rides
        // the threshold card's flags and lands at track creation.
        console.debug(`${MODULE_ID} | combat position "${position}" rides the threshold card — track not created yet.`);
      } else if (upgrade && next.enterCombat && await stashPositionOnThresholdCard(against.resolutionId ?? null, position)) {
        // The original's threshold card still waits for its Enter the Fray:
        // the upgraded opening position replaces the recorded one on it.
        applied.push(`${label} once you enter the fight`);
      } else {
        console.warn(`${MODULE_ID} | combat position "${position}" matched no open fight ("${moveTarget ?? "?"}") — not written.`);
        notApplied.push(`${label} — no open fight matched`);
      }
    } catch (err) {
      console.warn(`${MODULE_ID} | combat position failed:`, err?.message ?? err);
      notApplied.push(label);
    }
  }

  if (next.endCombat && !upgrade) {
    try {
      const fin = await finishCombatTrack(
        { moveTarget, moveTargetId: interpretation?.moveTargetId ?? null },
        {
          listTracks:    () => listProgressTracks(),
          completeTrack: (id) => completeProgressTrack(id, madeBy),
        },
      );
      if (fin?.track) {
        // The fight this move ended, for its card's upgrades: a Battle burned
        // from a miss to a hit wins it (below).
        out.moveFight ??= fin.track;
        // …and for its narration: the finishing blow is the fight's scene's
        // last beat, and the next beat turns the scene (overhaul 2 §4.3 —
        // begins before, ends after).
        resolution.endingTrackIds = [...(Array.isArray(resolution.endingTrackIds) ? resolution.endingTrackIds : []), fin.track.id];
        // …and the vow it served, whose milestone the victory offers: the
        // narration tells that milestone's clue (issue #404, FIRST-MILESTONE-UNTOLD).
        if (fin.track.linkedVowId || fin.track.linkedVowName) {
          resolution.fightServes = { vowId: fin.track.linkedVowId ?? null, vowName: fin.track.linkedVowName ?? null };
        }
        // "Fight over" follows the roll that ended the fight (afterMoveCard).
        out.afterMoveCard.push(() => postCombatFinishCard(fin).catch(err =>
          console.warn(`${MODULE_ID} | combat finish card failed:`, err?.message ?? err)));
        // Delete the Foundry combat tracker for this track
        await endCombatTracker(fin.track.id).catch(err =>
          console.warn(`${MODULE_ID} | combat tracker close failed:`, err?.message ?? err));
        // Won fight that served a vow → surface the milestone (#241). Win =
        // a hit on Take Decisive Action / Battle (not Face Defeat). The
        // payoff — the victory card, the promised reward and its card —
        // follows the roll card too, in that order: the reward's card would
        // otherwise stand above the roll that won it.
        if (resolution.moveId !== "face_defeat" && isHit(resolution.outcome) && (fin.track.linkedVowName || fin.track.linkedVowId)) {
          out.afterMoveCard.push(() => applyWonFightPayoff(fin.track, resolution.outcome, rollerActor, { resolutionId: resolution._id ?? null })
            .catch(err => console.warn(`${MODULE_ID} | won fight payoff failed:`, err?.message ?? err)));
        }
      }
    } catch (err) {
      console.warn(`${MODULE_ID} | finish combat failed:`, err?.message ?? err);
    }
  } else if (next.endCombat && upgrade && resolution.moveId !== "face_defeat"
      && isHit(resolution.outcome) && !isHit(against.outcome)) {
    // A Battle lost on the recorded miss is won on the upgraded hit: the
    // fight it ended (its card named it; finished by now) pays off.
    if (stamped?.linkedVowName || stamped?.linkedVowId) {
      await applyWonFightPayoff(stamped, resolution.outcome, rollerActor, { resolutionId: against.resolutionId ?? null });
      applied.push(`the fight won — a milestone toward ${fightLinkedVow(stamped, rollerActor?.id ?? null).vowName ?? "its vow"}`);
    } else if (!stamped) {
      console.debug(`${MODULE_ID} | won fight: the upgraded ${resolution.moveId} names no fight — no payoff.`);
    }
  } else if (next.endCombat && upgrade && resolution.moveId !== "face_defeat"
      && resolution.outcome === "strong_hit" && against.outcome === "weak_hit") {
    // A win already paid on a weak hit, upgraded to a strong one: the
    // difference — the milestone marks and the promised reward's scale the
    // weak hit did not pay, as an upgrade pays legacy ticks, companion health
    // and progress marks (issue #362 D7, decided B). Never twice: the
    // victory card's marks are raised before its ⚑ is pressed, or the marks
    // it lacks marked once on the vow's payoff ledger; the reward's
    // `grantedAt` is its claim.
    if (stamped?.linkedVowName || stamped?.linkedVowId) {
      const paid = await payWonFightDifference(stamped, rollerActor, against.resolutionId ?? null);
      applied.push(...paid.applied);
      notApplied.push(...paid.notApplied);
    }
  }

  return out;
}

/**
 * Burn Momentum's and Improve Result's applier (their hooks' `applyEffects`):
 * the upgraded outcome's effects for what it adds over the recorded original,
 * on the canonical GM. The upgrading PC is the roller and the speaker.
 *
 * @param {{ resolution: Object, against: Object, interpretation: Object, targets: Object,
 *   actor: Actor|null, campaignState: Object }} args — resultUpgrade.js applyUpgradedOutcomeEffects
 * @returns {Promise<{ applied: string[], notApplied: string[], failures: Object[] }>} — `failures`:
 *   the upgrade's own writes the world refused, as payoff steps (issue #362 AC49)
 */
async function applyUpgradedOutcomeEffects({ resolution, against, interpretation, targets, actor, campaignState }) {
  const { applied, notApplied, failures } = await applyOutcomeEffects({
    resolution, interpretation, campaignState, against, targets,
    rollerActor: actor, speakerActor: actor,
  });
  return { applied, notApplied, failures };
}

/**
 * The legacy mark an outcome adds over another's: all of it when the other
 * marked none (or another track), else the ticks beyond the other's; null
 * when nothing is added.
 *
 * @param {{ track: string, ticks: number }|null|undefined} next
 * @param {{ track: string, ticks: number }|null|undefined} orig
 * @returns {{ track: string, ticks: number }|null}
 */
function legacyMarkAdded(next, orig) {
  if (!next?.track || !(Number(next.ticks) > 0)) return null;
  const ticks = orig?.track === next.track ? Number(next.ticks) - Number(orig.ticks ?? 0) : Number(next.ticks);
  return ticks > 0 ? { track: next.track, ticks } : null;
}

/**
 * A won fight that served a vow: the victory card (its milestone marks scale
 * by the fight's rank; a weak-hit win is one fewer, min 1) and the vow's
 * promised reward (#241 Phase 2), scaled by the win and one-time — the status
 * flips so a re-win can't re-grant. A grant that does not land is told to the
 * GMs, with a Retry (issue #306 R04). Shared by the pipeline's end-of-fight
 * branch and a Battle upgraded from a lost miss.
 *
 * The vow is the one the fight was linked to by its id when it has one — the
 * Progress Tracks panel's add stores `linkedVowId` (issue #353 R3) — under
 * the name it carries now: by the name it was linked under, a vow renamed
 * mid-fight was "no longer on any character's sheet" on the victory card,
 * its ⚑ dead and its reward not found (issue #362 AC46). A fight linked at
 * its threshold card carries the name alone, and is paid by it.
 *
 * @param {{ rank?: string, linkedVowName?: string|null, linkedVowId?: string|null }} track — the fight
 * @param {"strong_hit"|"weak_hit"} outcome
 * @param {Actor|null} rollerActor
 * @param {{ resolutionId?: string|null }} [opts] — the move whose win it pays: its victory card
 *   carries it, for an upgrade of that move to pay the difference (payWonFightDifference)
 */
async function applyWonFightPayoff(track, outcome, rollerActor, { resolutionId = null } = {}) {
  const marks = wonFightMarks(track, outcome);
  const { vowName, vowId, copies } = fightLinkedVow(track, rollerActor?.id ?? null);
  // A fight linked by id keeps that id on its card, whatever became of the
  // vow: deleted from every sheet, fightLinkedVow finds no copy by it, and a
  // card with the name alone was built on — or its ⚑ marked — another open
  // vow (issue #364 NO-VOW-ID-CARD-MARKS-WRONG-VOW).
  const cardVowId = vowId ?? (typeof track?.linkedVowId === "string" && track.linkedVowId ? track.linkedVowId : null);
  await postFightVowMilestoneCard(vowName, marks, rollerActor?.id ?? null, { vowId: cardVowId, resolutionId }).catch(err =>
    console.warn(`${MODULE_ID} | fight-vow milestone card failed:`, err?.message ?? err));
  // The reward of the vow the fight served, and no other's: with no copy of
  // it on any sheet, nothing is granted and the GMs are told, once — the name
  // ladder's sole-open-vow rung granted another vow's promised reward (issue
  // #364 WON-FIGHT-REWARD-DELETED-VOW-SOLE-OPEN).
  const served = wonFightRewardCopies(track, vowName, copies, rollerActor?.id ?? null);
  const granted = served.length
    ? await grantLinkedVowReward(vowName, outcome, { actorId: rollerActor?.id ?? null, copies: served }).catch(err => {
      console.warn(`${MODULE_ID} | grant linked vow reward failed:`, err?.message ?? err);
      return null;
    })
    : { ok: false, final: true, step: "reward", reason: "no-vow", servedGone: true };
  if (granted && !granted.ok) {
    await postPayoffFailureCard({
      source: "fight", vowName, vowId: granted.vowId ?? cardVowId,
      actorId: rollerActor?.id ?? null, outcome, failures: [granted], final: granted.final === true,
    }).catch(err => console.warn(`${MODULE_ID} | fight reward failure card failed:`, err?.message ?? err));
  }
}

/**
 * The copies of the vow a won fight served, whose promised reward its win
 * pays: those the track's `linkedVowId` names (fightLinkedVow's `copies`); a
 * fight linked by id with none on any sheet served a vow deleted since — a
 * namesake is another vow — so none; a fight linked by name, the vow its name
 * names, exactly or as whole words (namedVowCopies). Never the table's sole
 * open vow: resolveVowItemCopies' last rung found another vow, whose promised
 * reward was granted (issue #364 WON-FIGHT-REWARD-DELETED-VOW-SOLE-OPEN).
 *
 * @param {{ linkedVowId?: string|null }} track — the fight
 * @param {string|null} vowName — fightLinkedVow's
 * @param {Array<{actor, item}>|null} copies — fightLinkedVow's
 * @param {string|null} actorId — the winner
 * @returns {Array<{actor, item}>}
 */
function wonFightRewardCopies(track, vowName, copies, actorId) {
  if (Array.isArray(copies) && copies.length) return copies;
  if (typeof track?.linkedVowId === "string" && track.linkedVowId) return [];
  return namedVowCopies(vowName, actorId).copies;
}

/**
 * The vow a fight serves, as its payoff finds it: by the track's `linkedVowId`
 * — every PC's copy of it, the roller's copy's name — when a copy carries it,
 * else by the name it was linked under (a threshold link, or a vow gone from
 * every sheet). `vowId` and `copies` are null when found by name.
 *
 * @param {{ linkedVowName?: string|null, linkedVowId?: string|null }} track
 * @param {string|null} actorId — the roller
 * @returns {{ vowName: string|null, vowId: string|null, copies: Array<{actor, item}>|null }}
 */
function fightLinkedVow(track, actorId) {
  const id = typeof track?.linkedVowId === "string" && track.linkedVowId ? track.linkedVowId : null;
  const copies = id ? collectPlayerVowItems().filter(e => isVowCopy(e.item, id)) : [];
  if (!copies.length) return { vowName: track?.linkedVowName ?? null, vowId: null, copies: null };
  const own = copies.find(e => e.actor?.id === actorId && e.item.system?.completed !== true)
    ?? copies.find(e => e.item.system?.completed !== true) ?? copies[0];
  return { vowName: own.item.name ?? track.linkedVowName ?? null, vowId: id, copies };
}

/** A won fight's milestone marks: by the fight's rank (marksForSourceRank); a weak-hit win one fewer, min 1. */
function wonFightMarks(track, outcome) {
  return Math.max(1, marksForSourceRank(track?.rank) - (outcome === "weak_hit" ? 1 : 0));
}

/**
 * A Battle won on a weak hit and burned or improved to a strong hit (issue
 * #362 D7, decided B — it was "the weak hit's payoff stands", issue #313):
 * the difference of the win's payoff, never paid twice.
 *   - The milestone marks: the victory card the weak hit posted (its
 *     `resolutionId`) shows the strong hit's count when its ⚑ is still to
 *     press — one press pays them; once pressed, the marks it lacks are
 *     marked now, once (the vow's payoff ledger, `milestone:<card>:upgrade`).
 *   - The promised reward, granted at the weak hit's scale (its `grantedAt`):
 *     the strong hit's (upgradeLinkedVowReward). A claim or a give the world
 *     refused goes to the GMs' payoff card, with a Retry — the claim as a
 *     `rewardUpgrade` step that runs the upgrade again (issue #364
 *     WON-FIGHT-REWARD-UPGRADE-NO-RETRY: it was a line under "Not applied"
 *     on the move card, and nothing could give the difference after).
 * A raise of the victory card's count or a mark the world refused goes on the
 * same card, as a `milestoneUpgrade` step (upgradeFightVowMilestone; issue
 * #364 WON-FIGHT-MILESTONE-UPGRADE-NO-RETRY — each was a "Not applied" line
 * too). What landed and what did not, in words, for the upgraded move card.
 *
 * @param {Object} track — the fight, as stored
 * @param {Actor|null} rollerActor
 * @param {string|null} resolutionId — the move whose weak-hit win was paid
 * @returns {Promise<{ applied: string[], notApplied: string[] }>}
 */
async function payWonFightDifference(track, rollerActor, resolutionId) {
  const applied = [];
  const notApplied = [];
  // What the world refused: the steps of the GMs' payoff card, whose Retry
  // runs them, and each one's words for the upgraded move card.
  const failures = [];
  const owed = [];
  const { vowName, vowId, copies } = fightLinkedVow(track, rollerActor?.id ?? null);
  const card = resolutionId ? (game.messages?.contents ?? []).find(m =>
    m?.flags?.[MODULE_ID]?.fightVowCard === true && m.flags[MODULE_ID].resolutionId === resolutionId) : null;
  // No victory card of this win in chat: no milestone of it to raise.
  const milestone = card
    ? await upgradeFightVowMilestone({ cardId: card.id, marks: wonFightMarks(track, "strong_hit"),
      vowName, vowId, actorId: rollerActor?.id ?? null })
    : null;
  if (milestone?.ok && milestone.applied) applied.push(milestone.applied);
  else if (milestone && !milestone.ok && milestone.step) { failures.push(milestone); owed.push(milestone.what); }
  // The vow is fulfilled, or on no sheet: nothing a Retry could mark — why,
  // in words: its code was printed, "(vow-gone)" (issue #364
  // MOVE-CARD-RAW-REASON-CODE).
  else if (milestone && !milestone.ok) notApplied.push(`${milestone.what} — ${payoffReasonWords(milestone.reason ?? "refused", { final: milestone.final === true })}`);
  // The difference of the served vow's reward alone — none with no copy left:
  // the name ladder's sole-open-vow rung raised another vow's weak-hit reward
  // and gave its second point (issue #364
  // WON-FIGHT-UPGRADE-REWARD-DELETED-VOW-SOLE-OPEN). The milestone's line
  // already tells the table the vow is gone.
  const served = wonFightRewardCopies(track, vowName, copies, rollerActor?.id ?? null);
  const reward = !served.length ? null : await upgradeLinkedVowReward(vowName, "strong_hit", { actorId: rollerActor?.id ?? null, copies: served }).catch(err => {
    console.warn(`${MODULE_ID} | won fight: the reward's strong-hit difference failed:`, err?.message ?? err);
    return { ok: false, step: "rewardUpgrade", reason: "refused", vowId, error: errText(err) };
  });
  if (reward?.ok && !reward.skipped) applied.push(reward.applied);
  // The give refused after its claim (`rewardGrant`), or the claim itself
  // (`rewardUpgrade`).
  else if (reward && !reward.ok) { failures.push(reward); owed.push("the reward's strong-hit difference"); }
  if (failures.length) {
    // Each a step of the GMs' card, whose Retry runs it.
    let told = true;
    await postPayoffFailureCard({ source: "fight", vowName, vowId: reward?.vowId ?? milestone?.vowId ?? vowId ?? null,
      actorId: rollerActor?.id ?? null, outcome: "strong_hit", failures })
      .catch(err => {
        told = false;
        console.warn(`${MODULE_ID} | fight payoff failure card failed:`, err?.message ?? err);
      });
    notApplied.push(...owed.map(what => `${what} — ${told ? "the GMs have a Retry" : "the world refused it"}`));
  }
  return { applied, notApplied };
}

/**
 * The milestone a weak-hit win upgraded to a strong hit adds (issue #362 D7),
 * by the victory card as it stands now — the first payment
 * (payWonFightDifference) and the GMs' Retry of a refused one (runPayoffStep
 * "milestoneUpgrade") run the same decision, so a ⚑ pressed between the two
 * is paid as pressed:
 *   - ⚑ still to press: the card's count is raised to `marks` — one press
 *     pays them. A card already showing them (a raise that reached the world
 *     with its confirmation lost) is left.
 *   - ⚑ pressed: the marks its press lacked are marked now, once — the vow's
 *     payoff ledger, `milestone:<card>:upgrade` (markFightVowMilestoneOnce),
 *     is read before the mark and written by it, so a second run marks
 *     nothing.
 * "Pressed" is the card's stamp (`resolvedActions.markMilestone`), or the
 * press's own entry on the vow's payoff ledger, `milestone:<card>` — a mark
 * that landed with its stamp refused (issue #336 Y24) left the card unstamped,
 * so by the stamp alone it was raised to the strong hit's count, and the next
 * press, finding the ledger entry, marked nothing: the strong hit's extra
 * mark was lost (issue #364 FIGHT-MILESTONE-STAMP-REFUSED-UPGRADE).
 * A refused raise or mark is a `milestoneUpgrade` step for the GMs' payoff
 * card (issue #364 WON-FIGHT-MILESTONE-UPGRADE-NO-RETRY — each was a "Not
 * applied" line on the upgraded move card, with no Retry: the burn was spent
 * and the milestone lost). A vow fulfilled or gone since has nothing to mark
 * and is no step. `lacking`: the marks owed once ⚑ was pressed, kept on the
 * step so its Retry still marks them when the victory card is gone from chat.
 * `whenPressed`: on a refused raise's step, the marks a press at the count
 * the card showed would lack. With the card gone its Retry read "never
 * pressed, nothing to add to" — unchecked: a ⚑ pressed before the card was
 * deleted had marked the vow, and the Retry refused "victory-card-gone" onto
 * a fresh card each time, the strong hit's extra mark never paid. The vow's
 * payoff ledger (`milestone:<card>`) says whether that press landed; when it
 * did, those marks are marked, once (issue #364
 * FIGHT-MILESTONE-RAISE-REFUSED-CARD-GONE). When it did not — the card gone,
 * its ⚑ never pressed — no milestone of the win was marked from that card and
 * none can be: the outcome is `final`, with no step. As a step it failed
 * again on every Retry, each onto a fresh card whose own Retry could not
 * succeed either; a Retry now tells the GMs once, on a card with no Retry
 * (retryPayoffSteps — issue #364 FIGHT-MILESTONE-CARD-GONE-UNPRESSED-RETRY-LOOP).
 * A vow fulfilled or gone from every sheet since is `final` the same way
 * (issue #364 FIGHT-MILESTONE-RETRY-VOW-FULFILLED-LOOP); the first payment
 * reads it as no step — a line on the move card.
 *
 * @param {{ cardId: string|null, marks: number, lacking?: number|null, whenPressed?: number|null,
 *   vowName?: string|null, vowId?: string|null, actorId?: string|null }} step — the victory card and the strong hit's count
 * @returns {Promise<{ ok: boolean, skipped?: boolean, final?: boolean, applied?: string, what?: string, step?: string,
 *   cardId?: string, marks?: number, lacking?: number|null, whenPressed?: number|null, vowId?: string|null,
 *   reason?: string, error?: string }>}
 */
async function upgradeFightVowMilestone({ cardId = null, marks = 1, lacking = null, whenPressed = null, vowName = null, vowId = null, actorId = null } = {}) {
  const card = cardId ? (game.messages?.get?.(cardId) ?? null) : null;
  const f = card?.flags?.[MODULE_ID]?.fightVowCard === true ? card.flags[MODULE_ID] : null;
  const vow = {
    vowName: f?.vowName ?? vowName, vowId: typeof f?.vowId === "string" ? f.vowId : vowId,
    actorId: (typeof f?.actorId === "string" && f.actorId) ? f.actorId : actorId,
  };
  const label = vow.vowName ?? "the vow";
  const owed = (n) => Math.max(0, Math.floor(Number(n)) || 0);
  const refused = (what, more, res, ifPressed = null) => ({
    ok: false, step: "milestoneUpgrade", cardId, marks, lacking: more, whenPressed: ifPressed, vowId: vow.vowId ?? null, what,
    reason: res?.reason ?? "refused", ...(res?.error ? { error: res.error } : {}),
  });
  // The card gone: the marks its step says a press lacked — or, on a refused
  // raise's step, the marks a press at the card's count would lack, when the
  // vow's payoff ledger says that press landed before the card went.
  const more = f ? marks - Number(f.marks ?? marks)
    : owed(lacking) || (cardId && owed(whenPressed) && payoffStepLanded(payoffVowCopies(vow), `milestone:${cardId}`) ? owed(whenPressed) : 0);
  if (!f && !more) {
    // Its ⚑ was never pressed and the card is gone: nothing to raise, and no
    // mark of this win on the vow to add to — nor can one come, with no ⚑
    // left to press. Final: no step, so no Retry is offered for it.
    return { ok: false, final: true, cardId, marks, vowId: vow.vowId ?? null,
      what: `the strong hit's milestone ×${marks} on the victory card`, reason: "victory-card-gone" };
  }
  if (more <= 0) return { ok: true, skipped: true };
  // ⚑ pressed: its stamp, or the mark its press left on the vow's payoff
  // ledger when the stamp was refused.
  const pressed = !f || !!f.resolvedActions?.markMilestone
    || payoffStepLanded(payoffVowCopies(vow), `milestone:${cardId}`);
  if (!pressed) {
    // A card that never offered ⚑ — its vow full when the card was posted
    // (postFightVowMilestoneCard, issue #407 BUTTON-OFFERED-THEN-REFUSED) —
    // has no milestone to raise: none can be pressed, and none is owed.
    if (!/⚑ Mark milestone \(×\d+\)/.test(String(card.content ?? ""))) return { ok: true, skipped: true };
    const what = `the strong hit's milestone ×${marks} on the victory card`;
    try {
      await card.update({
        [`flags.${MODULE_ID}.marks`]: marks,
        content: String(card.content ?? "").replace(/⚑ Mark milestone \(×\d+\)/, `⚑ Mark milestone (×${marks})`),
      });
      return { ok: true, applied: `the victory card's milestone toward ${label} raised to ×${marks}` };
    } catch (err) {
      console.warn(`${MODULE_ID} | won fight: the victory card's milestone could not be raised:`, err?.message ?? err);
      return refused(what, null, { reason: "refused", error: errText(err) }, more);
    }
  }
  const what = `${more} more milestone mark${more === 1 ? "" : "s"} toward ${label}`;
  const res = await markFightVowMilestoneOnce({ cardId: `${cardId}:upgrade`, ...vow, marks: more })
    .catch(err => ({ ok: false, reason: "refused", error: errText(err) }));
  if (res?.ok) return res.skipped ? { ok: true, skipped: true } : { ok: true, applied: what };
  // Fulfilled, or on no sheet any more: nothing to mark, and nothing to retry
  // — `final`, so the GMs' Retry of a refused mark says so once and offers no
  // further Retry: with no step it went on a fresh Retry card under the step's
  // old name, and every press found the vow fulfilled again (issue #364
  // FIGHT-MILESTONE-RETRY-VOW-FULFILLED-LOOP).
  if (res?.reason === "vow-completed" || res?.reason === "vow-gone") return { ok: false, final: true, what, reason: res.reason };
  return refused(what, more, res);
}

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Claim the move-concurrency lock — for a free-flow move (onMessage), and for
 * a Batch Mode round (issue #340): its rolls and records, and again its
 * narration — each released in a `finally` through releasePendingMoveLock.
 * Never across the wait for an upgrade decision (decisions.md → "Move-
 * concurrency lock covers narration + persistence, not post-roll prompts").
 * The claim is marked in flight at once, so this client's free-flow check,
 * the held-move drain and a round's claim see the lock taken until the write
 * lands (issue #342 Z25), and the write — a copy of the store, so a refused
 * claim leaves this client's cache free — runs on the client's campaignState
 * write chain, built from the store as the write ahead of it left it
 * (CAMPSTATE-CHAIN-PARTIAL: the free-flow claim, set on the cache in place
 * and written whole, put back the fields of a write still on its way). The
 * claim's token rides the lock, and this client holds it
 * (restoreLockOverCarriedBackClaim puts it back over a stale write). A refused
 * claim writes nothing, so what waits for the lock behind it is woken at once:
 * a forced move held meanwhile is handed back (drainDeferredForcedMoves —
 * FREE-FLOW-DEFERRED-AFTER-REFUSED-ROUND-CLAIM), and a Batch Mode round
 * waiting for the lock goes on (driver.js noteMoveLockFreed —
 * ROUND-WAIT-AFTER-REFUSED-CLAIM).
 *
 * A held move handed back whose own claim the world refuses (`heldMove`) wakes
 * nothing: it is held again at the front (reholdRefusedForcedMove) and the
 * held moves wait for a write that lands. Its refusal handed the move held
 * behind it to the pipeline before it was held again, so the two rolled
 * youngest-first — a ⚑ Mark Progress after the 🏁 Attempt to Fulfill pressed
 * after it (issue #347 AB24).
 *
 * @param {{ heldMove?: boolean }} [opts]
 * @returns {Promise<{ claim: string|null, busy?: boolean, refused?: boolean }>}
 *   `busy`: another move holds the lock; `refused`: the world refused the write
 */
export async function claimPendingMoveLock({ heldMove = false } = {}) {
  if (!isMoveLockFreeHere()) return { claim: null, busy: true };
  const claim = foundry.utils.randomID();
  _moveLockClaimInFlight = claim;
  let outcome = "claimed";
  try {
    const write = serialiseCampaignStateWrite(async () => {
      const latest = game.settings.get(MODULE_ID, "campaignState") ?? {};
      // Taken by another client's write while this claim waited its turn.
      if (latest.pendingMove) { outcome = "busy"; return; }
      // A copy (rules/foundry-api.md): a refused claim leaves the cache free.
      await game.settings.set(MODULE_ID, "campaignState",
        { ...latest, pendingMove: true, pendingMoveBy: game.user?.id ?? null, pendingMoveClaim: claim });
    }, "move lock claim");
    // A claim the server never answers (a dropped connection) is given up
    // after a bound — it pinned `_moveLockClaimInFlight` for good, so every
    // later move on this GM was "already being resolved", held card moves
    // never drained and a waiting round waited forever (issue #347 AB05). One
    // that lands after all is released at once: its pipeline has gone.
    if (await settledWithin(write, MOVE_LOCK_CLAIM_WAIT_MS, "move lock claim")) {
      await write;
    } else {
      outcome = "refused";
      write.then(() => releasePendingMoveLock(claim), () => {}).catch(() => {});
    }
  } catch (err) {
    console.error(`${MODULE_ID} | could not claim the move lock:`, err);
    outcome = "refused";
  } finally {
    if (_moveLockClaimInFlight === claim) _moveLockClaimInFlight = null;
  }
  if (outcome === "refused") {
    if (!heldMove) drainDeferredForcedMoves();
    noteMoveLockFreed();
    return { claim: null, refused: true };
  }
  if (outcome === "busy") return { claim: null, busy: true };
  _heldMoveLockClaim = claim;
  _liveMoveLockClaim = claim;
  return { claim };
}

/**
 * Whether the move lock is free as this client knows it: free in its store,
 * and no claim of its own on the way (issue #342 Z25). A round waiting for
 * the lock reads this once its wait is marked (driver.js waitForLock —
 * ROUND-LOCK-WAIT-MARKED-LATE). Exported for the driver's host seam in tests.
 *
 * @returns {boolean}
 */
export function isMoveLockFreeHere() {
  return !_moveLockClaimInFlight && !game.settings.get(MODULE_ID, "campaignState")?.pendingMove;
}

/**
 * Release the move-concurrency lock (`campaignState.pendingMove`).
 *
 * Idempotent and safe to call more than once. The move pipeline releases the
 * lock on the success path *before* the interactive consequence-rider prompt,
 * so an unanswered or unnoticed GM dialog can't wedge the lock and block all
 * subsequent narration (PLAYTEST-1712 M/N — the v1.7.12 lockup). The pipeline's
 * `finally` calls this as a safety net for the throw / cancelled-confirm paths
 * and to retry a refused release — only while that move has not released its
 * lock: once it has, the lock may be a later move's (issue #315 S01).
 * Re-reads the latest campaignState each call so it never clobbers writes made
 * during the pipeline (entity records, progress ticks, recap caches).
 * World-scoped write → effective on the GM client only.
 *
 * A pipeline passes its claim's token: it releases the lock only while the
 * store still holds that claim. Its lock may have been released while its GM
 * was away (the W25 handover) and claimed again, by that GM, for a later
 * move — whose lock the returning pipeline used to clear mid-narration,
 * letting a third pipeline run beside it (issue #329 X08). A lock from before
 * claims carried a token is released as before. The handover and the ready
 * reset release without a token, and only a lock whose claimant is gone: the
 * handover the departed GM's (or one naming nobody), the ready reset one no
 * other connected user holds — and only while the store still holds the lock
 * it found (issue #335 Y07; staleMoveLockAtReady).
 *
 * A claim it releases — or finds free, or another claim's — is remembered: a
 * co-GM's write built before the release reached her can carry it back, and
 * this client puts the lock back then (restoreLockOverCarriedBackClaim —
 * LOCK-RESURRECTED-BY-COGM-STALE-WRITE).
 *
 * Read and written on the client's campaignState write chain, once the write
 * ahead of it has landed: a Batch Mode round released its lock right after
 * its card, inside the round trip of the X-Card redirect's clear that card
 * set off, and wrote the redirect back (CAMPSTATE-CHAIN-PARTIAL).
 *
 * @param {string|null} [claim] — the releasing pipeline's `pendingMoveClaim`
 * @returns {Promise<boolean>} whether the lock is free now, or no longer this
 *   claim's — false when the release was refused (the caller retries it)
 */
export function releasePendingMoveLock(claim = null) {
  // Its claim is no longer live once its release is asked for: the free lock
  // this write brings back is not a stale write's (restoreLiveClaimOverStaleWrite).
  if (!claim || claim === _liveMoveLockClaim) _liveMoveLockClaim = null;
  const release = serialiseCampaignStateWrite(() => {
    const latestState = game.settings.get(MODULE_ID, "campaignState");
    if (!latestState?.pendingMove) {               // already released — cheap no-op
      noteMoveLockClaimReleased(claim);
      return true;
    }
    if (claim && latestState.pendingMoveClaim && latestState.pendingMoveClaim !== claim) {
      console.debug?.(`${MODULE_ID} | the move lock is another move's claim now — not released.`);
      noteMoveLockClaimReleased(claim);
      return true;
    }
    // Write a copy: `get` returns this client's cached value, and clearing the
    // flag on it before a write that failed made the retry (the pipeline's
    // finally) read "released" and skip — the world kept the lock (issue #302).
    return game.settings.set(MODULE_ID, "campaignState", { ...latestState, pendingMove: false, pendingMoveBy: null, pendingMoveClaim: null }).then(() => {
      noteMoveLockClaimReleased(claim);
      return true;
    }, err => {
      console.error(`${MODULE_ID} | Failed to release pendingMove lock:`, err);
      return false;
    });
  }, "move lock release");
  // A release the server never answers reads as refused after a bound, so
  // the caller's retry — and the GMs' notice when that is refused too — runs;
  // it waited forever, the pipeline's `finally` with it (issue #347 AB05).
  // A release refused before it ran (this page went stale — connectionWatch.js)
  // is refused like any other.
  return settledWithin(release, MOVE_LOCK_CLAIM_WAIT_MS, "move lock release")
    .then(settled => (settled ? release.catch(err => {
      console.error(`${MODULE_ID} | Failed to release pendingMove lock:`, err?.message ?? err);
      return false;
    }) : false));
}

/**
 * How long the move lock's claim or release waits for its own write — a
 * write the server never answers is given up after it (issue #347 AB05).
 */
const MOVE_LOCK_CLAIM_WAIT_MS = WORLD_WRITE_WAIT_MS;

/** Drop the owning actor's cached snapshot when one of its Items changes — this client's cache only. */
function invalidateItemOwnerSnapshot(item) {
  const ownerId = item?.parent?.id;
  if (ownerId) invalidateActorCache(ownerId);
}

/**
 * Register the updateActor hook.
 * Fires when any Actor document is updated — including by other clients.
 *
 * Responsibilities:
 * - Invalidate the cached character snapshot on EVERY update — this client's
 *   cache only — so the next roll and context build read fresh state from the
 *   Actor document. Not gated on `hasPlayerOwner`: that is false for every PC
 *   in solo-GM play (and for a PC the GM plays at a group table), whose sheet
 *   edits otherwise never reached rolls or the narrator (issue #321 U01).
 * - If a player-owned PC's condition debilities changed, recalculate momentum
 *   bounds so the Actor's momentum stays within the new valid range.
 *
 * The momentum recalc ignores updates made by this client
 * (userId === game.user.id): actorBridge's own writes keep the bounds.
 */
function registerActorHook() {
  // A PC's vows, bonds and assets are embedded Items, changed on the native
  // sheet without an updateActor — the cached snapshot behind the narrator's
  // CHARACTER block kept the old progress until something else touched the
  // actor (issue #286 C5).
  Hooks.on("createItem", invalidateItemOwnerSnapshot);
  Hooks.on("updateItem", invalidateItemOwnerSnapshot);
  Hooks.on("deleteItem", invalidateItemOwnerSnapshot);

  Hooks.on("updateActor", (actor, changes, _options, userId) => {
    // Invalidate the cached snapshot so the next roll / context build reads
    // fresh data — every actor, whoever owns it.
    invalidateActorCache(actor.id);

    // The momentum recalc below is for player-owned PCs, edited by another user.
    if (!actor.hasPlayerOwner) return;
    if (userId === game.user.id) return;

    // If condition debilities changed, recalculate momentum bounds — on
    // exactly one client (momentumRecalcRunsHere).
    if (!foundry.utils.hasProperty(changes, "system.debility")) return;
    if (!momentumRecalcRunsHere(actor, userId)) return;
    recalculateMomentumBounds(actor).catch(err => {
      console.error(`${MODULE_ID} | updateActor: momentum recalc failed`, err);
    });
  });
}

/**
 * Which client re-derives momentum max/reset (and clamps momentum) after
 * ANOTHER user changed a PC's debilities directly — e.g. on the vendor sheet,
 * which bypasses actorBridge.setDebility. Exactly one client may run it:
 * players lack permission on each other's PCs, and two runners would
 * double-write.
 *
 *   - Edited by a player → the canonical GM runs it (the player's own client
 *     skips its own write).
 *   - Edited by a GM → the PC's owner runs it: the lowest-id active non-GM
 *     user with OWNER permission. The editing GM's client skips its own write,
 *     and the canonical GM must not also run it.
 *   - Edited by a GM while no non-GM owner is connected → the canonical GM
 *     runs it, unless it is the editor itself (an own write — skipped like
 *     every own write; debug-logged).
 *
 * Exported for unit testing.
 *
 * @param {Actor} actor
 * @param {string} updaterId  the userId the updateActor hook reported
 * @returns {boolean}
 */
export function momentumRecalcRunsHere(actor, updaterId) {
  const me = game.user;
  if (!me || !updaterId || updaterId === me.id) return false;
  const users   = Array.from(game.users ?? []);
  const updater = game.users?.get?.(updaterId) ?? users.find(u => u?.id === updaterId) ?? null;

  if (!updater?.isGM) return isCanonicalGM();

  const owners = users.filter(u => u?.active && !u.isGM && userOwnsActor(actor, u));
  if (owners.length) {
    let runner = owners[0];
    for (const u of owners) if (u.id < runner.id) runner = u;
    return runner.id === me.id;
  }
  if (isCanonicalGM()) return true;
  console.debug(`${MODULE_ID} | updateActor: ${actor?.name ?? "PC"} debilities changed by a GM with no owner connected — momentum recalc is the canonical GM's (skipped there if it made the edit itself).`);
  return false;
}

// OWNER permission check that also works on test doubles without
// testUserPermission (inspects the ownership map; 3 === OWNER).
function userOwnsActor(actor, user) {
  if (!actor || !user) return false;
  if (typeof actor.testUserPermission === "function") return !!actor.testUserPermission(user, "OWNER");
  const ownership = actor.ownership ?? {};
  return ownership[user.id] === 3 || ownership.default === 3;
}


// Actor-hosted entity typeKeys whose flag record denormalises `name`
// (registry.js HOST_COLLECTION === 'actor'). Faction/creature are
// journal-hosted: their rename sync is the updateJournalEntry hook below.
const RENAME_SYNC_TYPES = new Set(["connection", "ship", "settlement", "planet", "location"]);
const JOURNAL_RENAME_SYNC_TYPES = new Set(["faction", "creature"]);
/** What a renamed record is, as the narrator's NAMES THE TABLE CHANGED says it. */
const RENAMED_ABOUT = Object.freeze({
  connection: "a person", ship: "a ship", settlement: "a settlement", planet: "a planet",
  location: "a place", faction: "a faction", creature: "a creature",
});

/**
 * Keep entity flag records in sync with Actor renames (v1.7.10 playtest
 * finding #2). The Entities panel and narrator context read the record's
 * denormalised `name`; before this hook, renaming an Actor in the sidebar
 * left the registration-time snapshot in place ("Ship" after a rename to
 * "Kobayashi 8") until a Finalise happened to rewrite it. Actor name is
 * authoritative (matches seedStarshipActor / seedConnectionActor).
 *
 * Canonical-GM gated: updateActor fires on every connected client and the
 * flag write is world-scoped — exactly one client should emit it. The echo
 * update (flags only, no `name` key) fails the changes.name guard, so the
 * hook cannot recurse. Drift that predates this hook is repaired at ready
 * by syncEntityRecordNames (migrator.js).
 *
 * Exported for unit testing.
 */
export function syncEntityRecordNameOnUpdate(actor, changes, _options, _userId) {
  try {
    const newName = changes?.name;
    if (typeof newName !== "string" || !newName) return;
    if (!isCanonicalGM()) return;

    const entityType = actor?.flags?.[MODULE_ID]?.entityType;
    if (!RENAME_SYNC_TYPES.has(entityType)) return;

    const record = actor.flags?.[MODULE_ID]?.[entityType];
    if (!record || record.name === newName) return;
    // Read now: the update below writes the new name onto this same record.
    const oldName = record.name;

    actor.update({
      [`flags.${MODULE_ID}.${entityType}.name`]:      newName,
      [`flags.${MODULE_ID}.${entityType}.updatedAt`]: new Date().toISOString(),
    })
      // A name the GM once dismissed from a draft card is this record's now
      // (issue #345 AA55): dismissed, it kept the card out of the narrator.
      .then(() => undismissRecordName(newName))
      // A connection's PCs' bond Items take the new name too
      // (BOND-ITEM-NAME-STALE), found as it was named — and so does every
      // vow sworn to it, found by this card's id
      // (VOW-CONNECTION-LINK-BY-NAME).
      .then(() => (entityType === "connection"
        ? import("./entities/connection.js").then(m => m.renameBondItems(record, newName)
          .then(() => m.renameVowLinks(actor.id, newName))) : null))
      // Everything else that named it keeps the old name — lore, earlier
      // sessions, plans, clocks, the scene's truths. The change is recorded
      // and told wherever the old name still reaches a prompt (issue #377
      // item 1: told nothing, the narrator made the old surname an alias).
      // A narration's reveal of a placeholder, and the X-Card's take-back of
      // one, write the record first: `record.name` is already the new name
      // and this hook returned above.
      .then(() => recordNameChange({
        from: oldName, to: newName, kind: "renamed", about: RENAMED_ABOUT[entityType] ?? null, entityId: actor.id,
      }, "card rename"))
      .catch(err =>
        console.warn(`${MODULE_ID} | rename sync: record update failed for ${actor.id}:`, err?.message ?? err));
  } catch (err) {
    console.warn(`${MODULE_ID} | rename sync hook threw:`, err?.message ?? err);
  }
}

/**
 * Keep a faction's or creature's record in sync with its journal's rename in
 * the Journal sidebar (issue #345 AA18): the journal is what the GM renames
 * and the Entities panel shows, while every narrator and detection reader
 * uses the record's name — so the narrator kept the old name, and a
 * narration naming the faction by its new one proposed a second faction (a
 * second World Journal page, a draft row for a second record). The record —
 * and a faction's World Journal page — follow the journal, by its id
 * (migrator.followEntityJournalRename). Canonical-GM gated, as the Actor
 * sync; the record write touches the page, not the journal's name, so the
 * hook cannot recurse. Drift from a rename made with no GM connected is
 * repaired at ready by syncEntityRecordNames.
 */
function syncJournalEntityRecordNameOnUpdate(journal, changes) {
  try {
    if (typeof changes?.name !== "string" || !changes.name) return;
    if (!isCanonicalGM()) return;
    const entityType = journal?.flags?.[MODULE_ID]?.entityType;
    if (!JOURNAL_RENAME_SYNC_TYPES.has(entityType)) return;
    // The name the record had, read before it follows (issue #377 item 1).
    const was = readEntityFlag(entityType, journal)?.name ?? null;
    followEntityJournalRename(entityType, journal)
      // A name once dismissed from a draft card is the record's now (issue #345 AA55).
      .then(renamed => (renamed ? undismissRecordName(journal.name).then(() => renamed) : false))
      // …and the old name, told wherever it still reaches a prompt.
      .then(renamed => (renamed ? recordNameChange({
        from: was, to: journal.name, kind: "renamed", about: RENAMED_ABOUT[entityType] ?? null, entityId: journal.id,
      }, "journal rename") : false))
      .catch(err =>
        console.warn(`${MODULE_ID} | rename sync: ${entityType} record update failed for ${journal?.id}:`, err?.message ?? err));
  } catch (err) {
    console.warn(`${MODULE_ID} | journal rename sync hook threw:`, err?.message ?? err);
  }
}

function registerEntityRenameSyncHook() {
  Hooks.on("updateActor", syncEntityRecordNameOnUpdate);
  Hooks.on("updateJournalEntry", syncJournalEntityRecordNameOnUpdate);
}


/**
 * Which client narrates a native sheet roll: the keyed-runner ladder of
 * RUN_ON.CLAUDE and requestOracleNarration (decisions.md "Claude calls run
 * where a key lives, exactly once"). A keyed GM is connected → the canonical
 * GM, which is keyed by construction, so the call succeeds and its narrator
 * side-data applies; otherwise → the roller's own client, with its own key.
 * The createChatMessage hook fires on every client and each reaches the same
 * answer, so no relay is needed. Unlike the chat-command AUTHOR policy, an
 * author-less message is nobody's roll — a native roll card always carries
 * its roller.
 *
 * @param {ChatMessage} message
 * @returns {boolean}
 */
function nativeRollNarratesHere(message) {
  if (hasKeyedActiveGM()) return isCanonicalGM();
  const authorId = messageAuthorId(message);
  return authorId != null && authorId === game?.user?.id;
}

/**
 * The subtype lookup both native-roll hooks hand classifyProgressRoll — the
 * narration hook below and the canonical GM's payoff hook
 * (registerNativeFulfilConsequenceHook) — so the two always agree on what a
 * sheet roll was. The vendor sets a moveDsId only for a vow, so a connection's
 * roll is told apart by the source progress Item's subtype, read off the
 * speaker actor (the system serialises only the track name). The module and
 * the vendor's Connections tab store a connection as subtype "bond": the
 * narration hook accepted only "connection", so a sheet-rolled Forge a Bond
 * was paid but never narrated (issue #321 U21).
 *
 * @param {ChatMessage} message  the native roll card
 * @param {string} label         the calling hook, for the log line
 * @returns {(source: string) => ('vow'|'connection'|null)}
 */
function nativeProgressSubtypeLookup(message, label) {
  return (source) => {
    try {
      const actor = message?.speaker?.actor ? game.actors?.get(message.speaker.actor) : null;
      const src   = String(source ?? "").trim().toLowerCase();
      if (!actor || !src) return null;
      const item = actor.items?.find?.(i =>
        i?.type === "progress" && String(i?.name ?? "").trim().toLowerCase() === src);
      const subtype = String(item?.system?.subtype ?? "").toLowerCase();
      if (subtype.includes("vow")) return "vow";
      if (subtype.includes("connection") || subtype.includes("bond")) return "connection";
      return null;
    } catch (err) {
      console.warn(`${MODULE_ID} | ${label}: subtype lookup for "${source}" threw:`, err?.message ?? err);
      return null;
    }
  };
}

/**
 * Whether a native sheet roll is a player character's — the two native-roll
 * hooks' other shared read: they act only for one. NPC and connection cards
 * carry the full Starforged sheet (FOLDER-002), so a GM can keep an NPC's own
 * goal as a vow there and roll it: the payoff hook paid the crew's sole open
 * vow for it (resolveVowItemCopies' sole-open rung — stamped `fulfilPaid`, so
 * that PC's real fulfilment later paid nothing), offered a recommit for the
 * NPC card, and the narration hook narrated it as the GM's first PC
 * fulfilling a vow (issue #336 Y23; CLAUDE.md — never `type === "character"`
 * alone for a player character).
 *
 * @param {ChatMessage} message  the native roll card
 * @returns {boolean}
 */
function rolledByPlayerCharacter(message) {
  const actorId = typeof message?.speaker?.actor === "string" ? message.speaker.actor : null;
  return isPlayerCharacterActor(actorId ? (game.actors?.get?.(actorId) ?? null) : null);
}

/**
 * The stable id of the vow a sheet roll scored — every copy's `vowId`, the
 * subject its hidden plan is filed under (issue #353 Phase 4) — for the
 * narration of its fulfilment (`endingTrackIds`; issue #364
 * NATIVE-FULFIL-NO-ENDING-TRACK). The roll card names the vow Item as the
 * roller's sheet does, so it is the roller's own vow of that exact name or
 * none (resolveVowItemCopies' `ownOnly`): never another vow by a looser name,
 * whose plan would be revealed in its place. None for a vow with no id (one
 * the module never recorded has no plan filed under it).
 *
 * @param {string} source — the roll card's source: the vow Item's name
 * @param {string|null} actorId — the roller's PC
 * @returns {string[]}
 */
function sheetRolledVowIds(source, actorId) {
  if (!actorId) return [];
  try {
    const { copies } = resolveVowItemCopies(source, { actorId, ownOnly: true });
    return [...new Set(copies.map(({ item }) => item?.flags?.[MODULE_ID]?.vowId).filter(id => typeof id === "string" && id))];
  } catch (err) {
    console.warn(`${MODULE_ID} | native-roll: the vow "${source}" could not be read for its plan — narrated without it:`, err?.message ?? err);
    return [];
  }
}

/**
 * A progress roll a player made on the system's own sheet (Fulfill Your Vow,
 * Forge a Bond), put on the session record by the canonical GM whoever
 * narrates it (issue #382): a move rolled outside the move pipeline, under the
 * resolution id its narration carries (`native-<card id>`). The system's
 * action rolls are not read by the module, and are not recorded.
 *
 * @param {ChatMessage} message — the system's roll card
 */
function recordSheetProgressRoll(message) {
  if (!isCanonicalGM() || !rolledByPlayerCharacter(message)) return;
  const parsed = parseIronswornProgressRoll(String(message?.content ?? ""));
  const moveId = parsed ? classifyProgressRoll(parsed, nativeProgressSubtypeLookup(message, "native-roll record")) : null;
  if (!moveId) return;
  const dice = Array.isArray(parsed.challengeDice) ? parsed.challengeDice : [];
  recordEvent("move.resolved", {
    who: { user: messageAuthorId(message), actor: message.speaker.actor },
    ref: { res: `native-${message.id}` },
    d: {
      moveId, moveName: moveId === "fulfill_your_vow" ? "Fulfill Your Vow" : "Forge a Bond", rollKind: "progress",
      progressScore: parsed.score, challengeDice: dice, isMatch: dice.length >= 2 && dice[0] === dice[1],
      outcome: parsed.outcome, target: parsed.source ? { name: parsed.source, id: null } : null,
    },
  });
}

/**
 * The resolution a sheet roll's narration takes — the move, its score, dice
 * and outcome, what the outcome means, and the vow its fulfilment ends — built
 * from the system's roll card: by the narration hook as the roll lands
 * (registerNativeProgressRollHook), and again for a Batch Mode round's held
 * sheet roll that a reload lost (sheetRollOf; FORCED-MOVE-HOLD-RELOAD), so the
 * two always tell the same roll.
 *
 * @param {ChatMessage} message — the system's roll card
 * @param {Object} parsed — parseIronswornProgressRoll's
 * @param {"fulfill_your_vow"|"forge_a_bond"} moveId — classifyProgressRoll's
 * @returns {Object}
 */
function sheetRollResolution(message, parsed, moveId) {
  const isMatch = Array.isArray(parsed.challengeDice) && parsed.challengeDice.length >= 2
    && parsed.challengeDice[0] === parsed.challengeDice[1];
  const resolution = {
    _id:             `native-${message.id}`,
    moveId,
    moveName:        moveId === "fulfill_your_vow" ? "Fulfill Your Vow" : "Forge a Bond",
    outcome:         parsed.outcome,
    outcomeLabel:    parsed.outcome === "strong_hit" ? "Strong Hit" : parsed.outcome === "weak_hit" ? "Weak Hit" : "Miss",
    isMatch,
    isProgressMove:  true,
    statUsed:        null,
    statValue:       0,
    adds:            0,
    progressScore:   parsed.score,
    challengeDice:   parsed.challengeDice,
    playerNarration: parsed.source ? `Resolving: ${parsed.source}` : "",
  };
  // The narrator's MOVE OUTCOME — the move, its score and outcome and what
  // the outcome means — as a pipeline resolution carries it: a sheet-rolled
  // Fulfill Your Vow was narrated from "Resolving: …" alone (issue #325 W20).
  resolution.consequences = mapConsequences(moveId, parsed.outcome, isMatch);
  resolution.loremasterContext = buildLoremasterContext({ ...resolution, rollKind: "progress" });
  // A hit ends the vow, and this is the narration that tells it: the vow's
  // hidden plan — resolved in code as the vow is completed (issue #362 D4) —
  // is in play to reveal its end, by the vow's stable id, as a typed Fulfill
  // Your Vow's is (movePipeline.js). The sheet roll's narration named no
  // ending vow, so the plan was left out and what was really behind the vow
  // never came out (issue #364 NATIVE-FULFIL-NO-ENDING-TRACK). With the round
  // too, in Batch Mode.
  if (moveId === "fulfill_your_vow" && resolution.consequences?.fulfillVow) {
    // The sheet's speaker rolled it, as the payoff hook reads the roller.
    const vowIds = sheetRolledVowIds(parsed.source, typeof message?.speaker?.actor === "string" ? message.speaker.actor : null);
    if (vowIds.length) resolution.endingTrackIds = vowIds;
  }
  return resolution;
}

/**
 * Narrate NATIVE foundry-ironsworn vow/connection progress rolls (#236
 * follow-up). When a player rolls a vow (or connection) progress on the system
 * character sheet, the system posts only its own roll card and fires no hook,
 * so the Companion never narrated it. This createChatMessage hook detects that
 * card, classifies it as a vow or connection resolution, and narrates the
 * already-determined outcome via narrateResolution — WITHOUT re-rolling.
 *
 * Narrated exactly once, where a Claude key lives (nativeRollNarratesHere —
 * decisions.md "Claude calls run where a key lives, exactly once"): the keyed
 * canonical GM when one is connected, else the roller's own client with its
 * own key. Narrating only on the roller gave a keyless player "Narration
 * unavailable" at a table whose GM holds the key (issue #321 U11); the older
 * canonical-GM-only gate produced nothing when only a player held a key
 * (#248 Theme D). The narration is the roller's: their PC is the narrator's
 * CHARACTER. Anything it can't act on (action rolls, expedition/combat
 * progress, our own cards, unparseable shapes) is skipped with a debug
 * breadcrumb on the deciding client (decisions.md → "No silent failures"). See
 * nativeProgressRoll.js for the vendor-coupling note.
 *
 * While Batch Mode is on, a participant's roll is narrated with the round
 * (issue #345 D1 — the maintainer's option A): the canonical GM, the round's
 * one writer, hands its outcome to the driver (takeSheetRoll), which makes it
 * the roller's entry or holds it for the next round; the round narrates it
 * once, with the others' actions. Only the narration moves: the payoff hook
 * (registerNativeFulfilConsequenceHook) pays it at once, as before.
 */
function registerNativeProgressRollHook() {
  Hooks.on("createChatMessage", (message) => {
    try {
      try {
        recordSheetProgressRoll(message);
      } catch (err) {
        console.warn(`${MODULE_ID} | native-roll: the roll was not put on the session record:`, err?.message ?? err);
      }
      // Every client reads the same keyed-GM registry and user list, so one
      // decides it narrates and the others stand down — not a failure, so no
      // log. A participant's roll in Batch Mode is the round's: decided on
      // the canonical GM, whatever the keys.
      const toRound = sheetRollJoinsRound(message);
      const narratesHere = toRound ? isCanonicalGM() : nativeRollNarratesHere(message);
      // The roller's sheet roll is their going on (issue #362 D5, decided A):
      // a result of theirs still held for Burn / Improve / Keep is kept first,
      // on the canonical GM — before its own narration of the roll, when it is
      // the one narrating — so the story stays in order. A participant's roll
      // in Batch Mode is the round's, which keeps it as it rolls (driver.js).
      const keptFirst = !toRound && isCanonicalGM() && rolledByPlayerCharacter(message)
        && ["progress", "action"].includes(ironswornRollKind(String(message?.content ?? "")))
        && actsAsRoller(message, message.speaker.actor)
        ? keepHeldResultsOf(message.speaker.actor).catch(err =>
          console.warn(`${MODULE_ID} | native-roll: a result held for its roller's choice could not be kept first:`, err?.message ?? err))
        : null;

      const content = String(message?.content ?? "");
      const parsed  = narratesHere ? parseIronswornProgressRoll(content) : null;
      const moveId  = (narratesHere && parsed)
        ? classifyProgressRoll(parsed, nativeProgressSubtypeLookup(message, "native-roll"))
        : null;

      // No silent failures (decisions.md): map the facts to act/skip + reason +
      // level, then always log the decision on this (the deciding) client.
      const rollKind = (narratesHere && !parsed) ? ironswornRollKind(content) : "progress";
      const plan = planNativeRollNarration({ narratesHere, rollKind, parsed, moveId });
      if (plan.log === "warn") {
        console.warn(`${MODULE_ID} | native-roll: ${plan.reason} — skipping (a vendor card-shape change?)`);
      } else if (plan.log === "debug") {
        const tag = parsed ? ` "${parsed.source || "?"}"` : "";
        console.debug(plan.act
          ? `${MODULE_ID} | native-roll: narrating ${moveId} (${parsed.outcome}) for${tag}`
          : `${MODULE_ID} | native-roll: ${plan.reason}${tag} — skipping`);
      }
      if (!plan.act) return;
      if (!rolledByPlayerCharacter(message)) {
        console.debug(`${MODULE_ID} | native-roll: "${parsed.source || "?"}" is not a player character's roll — not narrated.`);
        return;
      }

      import("./narration/narrator.js").then(async ({ narrateResolution }) => {
        if (keptFirst) await keptFirst;
        // A working copy: narrateResolution starts the scene and applies the
        // sidecar on it (issue #335 Y04, the X09 rule).
        const campaignState = foundry.utils.deepClone(game.settings.get(MODULE_ID, "campaignState") ?? {});
        // The roller's PC (the sheet's speaker), not this client's own.
        const speakerActorId = resolveSpeakerActorId(message, campaignState);
        const resolution = sheetRollResolution(message, parsed, moveId);
        // Narrate-only: the system already rolled; we do NOT re-roll or re-apply
        // mechanics, just narrate the outcome — with the round, in Batch Mode.
        if (toRound && await takeSheetRoll(message, resolution)) return null;
        return narrateResolution(resolution, campaignState, { speakerActorId });
      }).catch(err =>
        console.warn(`${MODULE_ID} | native progress-roll narration failed:`, err?.message ?? err));
    } catch (err) {
      console.warn(`${MODULE_ID} | native progress-roll hook threw:`, err?.message ?? err);
    }
  });
}

/**
 * Register the `createActor` hook that oracle-seeds a freshly-created
 * starship Actor. Lets the user create a starship via the sidebar and
 * walk away with type / first-look / mission filled in on the Notes
 * tab, and a portrait if the OpenRouter key is configured.
 *
 * Gating:
 *  - Canonical GM only (writes go through actor.update which world-scopes
 *    through Foundry's permission model; createActor fires on every client,
 *    so exactly one GM seeds)
 *  - type === "starship"
 *  - Skipped when `autoSeedStarship` setting is false
 *  - Skipped when the actor already carries detail (non-empty notes,
 *    or a populated flag.ship.type / flag.ship.firstLook from
 *    createShip-with-seed / migrator)
 *
 * The hook fires synchronously but the seed work is async and fire-and-
 * forget — Foundry doesn't await Hooks.on callbacks anyway. Errors
 * inside seedStarshipActor are logged, not surfaced.
 */
function registerStarshipSeedHook() {
  Hooks.on("createActor", (actor) => {
    try {
      // Single emitter: createActor fires on every client; two GMs would
      // both seed (duplicate oracle rolls / notes / portrait calls).
      if (!isCanonicalGM()) return;
      if (actor?.type !== "starship") return;

      // Read the setting synchronously at fire time (a deferred read inside the
      // async block below would race a test's temp-setting restore).
      const autoSeed = game.settings.get(MODULE_ID, "autoSeedStarship");

      // Defer the import so this module file stays parse-only at init.
      // The hook itself returns synchronously; work runs after.
      import("./entities/ship.js").then(async (mod) => {
        const state = game.settings.get(MODULE_ID, "campaignState") ?? {};
        if (autoSeed) {
          // Opt-in: fully populate at creation (oracles/modules/notes/art).
          if (mod.starshipHasSeedDetail(actor)) {
            console.log(`${MODULE_ID} | starship seed: skipping ${actor.id} (already populated)`);
            return;
          }
          await mod.seedStarshipActor(actor, state).catch(err =>
            console.warn(`${MODULE_ID} | starship seed failed for ${actor.id}:`, err));
        } else {
          // Default: create blank but register so it shows in the Entities
          // panel with a ✦ Finalise button (finalize-first, FOLDER-002).
          await mod.registerStarshipActorLight(actor, state).catch(err =>
            console.warn(`${MODULE_ID} | starship light-register failed for ${actor.id}:`, err));
        }
      }).catch(err =>
        console.warn(`${MODULE_ID} | starship seed: dynamic import failed:`, err));
    } catch (err) {
      console.warn(`${MODULE_ID} | createActor starship-seed hook threw:`, err);
    }
  });

  // NPC / connection cards: roll the Character oracles into Characteristics,
  // compose Notes, and fire a silent portrait — the connection analogue of the
  // starship seed above. connectionNeedsSeed() filters out PCs (no connection
  // flag) and already-seeded cards.
  Hooks.on("createActor", (actor) => {
    try {
      if (!isCanonicalGM()) return;   // single emitter — see the starship seed above
      if (actor?.type !== "character") return;
      if (!game.settings.get(MODULE_ID, "autoSeedConnection")) return;

      import("./entities/connection.js").then(async (mod) => {
        if (!mod.connectionNeedsSeed(actor)) return;
        const state = game.settings.get(MODULE_ID, "campaignState") ?? {};
        await mod.seedConnectionActor(actor, state).catch(err =>
          console.warn(`${MODULE_ID} | connection seed failed for ${actor.id}:`, err));
      }).catch(err =>
        console.warn(`${MODULE_ID} | connection seed: dynamic import failed:`, err));
    } catch (err) {
      console.warn(`${MODULE_ID} | createActor connection-seed hook threw:`, err);
    }
  });
}

/**
 * Keep a starship Actor's `isCommandVehicle` flag in sync with whether it
 * carries the STARSHIP / Command Vehicle asset. This is the registration
 * signal the narrator's command-vehicle resolution depends on.
 *
 * Triggers:
 *  - createItem / deleteItem — when a Command Vehicle asset is added to or
 *    removed from a starship Actor, recompute that ship's flag. The asset
 *    is handed to the sync: of one removed, the integrity its track last
 *    showed is kept on the ship's record (issue #364
 *    STARSHIP-ASSET-REMOVED-LOSES-HAND-MARK).
 *  - world load — reconcile ships created before asset-detection shipped,
 *    so an existing command vehicle (like one made via the sidebar) gets
 *    flagged without the user having to re-add the asset. This runs from
 *    the module's own ready handler, so the scan runs at once: a
 *    Hooks.once("ready") registered while "ready" is dispatching is never
 *    called (Foundry's Hooks.callAll iterates a copy of the handler list), and
 *    the scan never ran (issue #321 U22).
 *
 * Canonical-GM gated (world-scoped writes, single emitter — createItem /
 * deleteItem fire on every client). The sync helper writes only on a status
 * change, so the load scan is idempotent. A single tracked starship is still
 * resolved as the command vehicle via the lone-ship fallback even if nothing
 * here ever flags it.
 */
function registerCommandVehicleHook() {
  const onAssetChange = (item) => {
    try {
      if (!isCanonicalGM()) return;   // single emitter for the world-scoped flag write
      if (item?.type !== "asset") return;
      const actor = item.parent;
      if (actor?.type !== "starship") return;
      if (!/command vehicle/i.test(String(item.system?.category ?? ""))) return;

      import("./entities/ship.js").then(async (mod) => {
        const state = game.settings.get(MODULE_ID, "campaignState") ?? {};
        await mod.syncCommandVehicleFlag(actor, state, { changedAsset: item }).catch(err =>
          console.warn(`${MODULE_ID} | command-vehicle sync failed for ${actor.id}:`, err));
      }).catch(err =>
        console.warn(`${MODULE_ID} | command-vehicle sync: dynamic import failed:`, err));
    } catch (err) {
      console.warn(`${MODULE_ID} | command-vehicle item hook threw:`, err);
    }
  };

  Hooks.on("createItem", onAssetChange);
  Hooks.on("deleteItem", onAssetChange);

  // The world-load reconcile — now, not on a "ready" that has already begun.
  try {
    if (!isCanonicalGM()) return;
    import("./entities/ship.js").then(async (mod) => {
      const state     = game.settings.get(MODULE_ID, "campaignState") ?? {};
      const starships = (game.actors?.contents ?? []).filter(a => a?.type === "starship");
      for (const actor of starships) {
        await mod.syncCommandVehicleFlag(actor, state).catch(err =>
          console.warn(`${MODULE_ID} | command-vehicle load sync failed for ${actor.id}:`, err));
      }
    }).catch(err =>
      console.warn(`${MODULE_ID} | command-vehicle load scan: dynamic import failed:`, err));
  } catch (err) {
    console.warn(`${MODULE_ID} | command-vehicle load scan threw:`, err);
  }
}

/**
 * True when chat content is a foundry-ironsworn chat card: its root element
 * carries one of the system's own classes (`ironsworn-message`,
 * `ironsworn-roll`, …). Issue #325 W08.
 *
 * @param {string} text — trimmed message content
 * @returns {boolean}
 */
function isIronswornSystemCard(text) {
  const root = /^<([a-z][a-z0-9-]*)\b([^>]*)>/i.exec(String(text ?? ""));
  if (!root) return false;
  const cls = /\bclass\s*=\s*(["'])([^"']*)\1/i.exec(root[2]);
  return !!cls && /(?:^|\s)ironsworn-[a-z-]+(?:\s|$)/i.test(cls[2]);
}

/**
 * The fewest characters a typed line needs to be sent to the narrator. A
 * shorter line is read as table talk ("ok", "lol") — and its author is told
 * so (isLineTooShortForNarrator; issue #354 P2-05).
 */
export const MIN_NARRATION_LENGTH = 10;

/**
 * Determine whether a chat message is player narration that should be
 * routed through the move interpretation pipeline.
 *
 * Uses string literals for message types — CONST.CHAT_MESSAGE_TYPES was
 * restructured in Foundry v13 and the constants can no longer be relied on.
 *
 * Excluded:
 * - OOC, roll, and whisper message types
 * - Messages already processed by this module (move result cards, narration cards)
 * - Messages starting with "\" (escape), "@" (direct commands), "/" (slash commands) or "!" (module commands)
 * - Lines under MIN_NARRATION_LENGTH characters
 */
export function isPlayerNarration(message) {
  const text = narrationCandidateText(message);
  return text !== null && text.length >= MIN_NARRATION_LENGTH;
}

/**
 * True for a typed line that is player narration in every way but its length:
 * it passes each of isPlayerNarration's other checks, says something (a
 * letter or a digit, markup aside), and is under MIN_NARRATION_LENGTH
 * characters. Such a line was dropped in silence — in the alpha 23 playtest
 * "I cannot", the answer an NPC had just asked for, sat in chat for six
 * minutes with nothing happening (issue #354 P2-05). The minimum stays (the
 * maintainer's decision: short table talk must not be narrated); the line's
 * author is told (tellLineTooShort).
 *
 * @param {ChatMessage} message
 * @returns {boolean}
 */
export function isLineTooShortForNarrator(message) {
  // A typed line only: a card button's re-post carries the line it was given.
  if (message?.flags?.[MODULE_ID]) return false;
  const text = narrationCandidateText(message);
  if (text === null || text.length >= MIN_NARRATION_LENGTH) return false;
  return /[\p{L}\p{N}]/u.test(text.replace(/<[^>]*>/g, ""));
}

/**
 * A chat message's trimmed text when it is something a player typed for the
 * story — every check of isPlayerNarration but the length — else null.
 *
 * @param {ChatMessage} message
 * @returns {string|null}
 */
function narrationCandidateText(message) {
  // v13: the IC / OOC / EMOTE classification lives on `message.style`
  // (CONST.CHAT_MESSAGE_STYLES), NOT on `message.type` — in v13 `type` is the
  // document subtype ("base"), so the legacy string check further down is a
  // no-op there and was silently letting emotes, whispers, and rolls through
  // to the narrator. Emote-style messages in particular are never
  // move-triggering narration: they are `/em` roleplay flavor, or — the case
  // that surfaced this — a foundry-ironsworn system alert posted when an
  // asset/module is added to an actor (an italic "<em>Added Grappler</em>"
  // with the ship as speaker, EMOTE style, and no module flag, so the
  // foundry-ironsworn flag check below can't catch it). Reject emote / whisper
  // / roll up front using the style and the document's own arrays.
  const EMOTE = globalThis.CONST?.CHAT_MESSAGE_STYLES?.EMOTE ?? 3;
  if (message.style === EMOTE) return null;
  if (Array.isArray(message.whisper) && message.whisper.length > 0) return null;
  if (Array.isArray(message.rolls) && message.rolls.length > 0) return null;

  // Legacy v12 string-type guard — harmless no-op on v13 (type is "base"),
  // retained for v12 worlds where message.type still carries the style.
  const type = message.type;
  if (type === "ooc" || type === "roll" || type === "whisper") return null;

  // Skip ANY message bearing a module flag — these are all programmatically
  // posted cards (move cards, narrator cards, recap cards, pace/roll
  // confirmations, scene responses, sector commands, entity drafts, world
  // journal cards, x-card cards, etc.) and must never be treated as player
  // narration. Earlier builds filtered by named flag, which silently broke
  // when a new card type was added without updating this filter — the
  // empty-state recap card had no flag at all and was ingested by the
  // narrator as if the player had said "<div class=...>No campaign history
  // available yet</div>", producing prose like "you speak the HTML aloud".
  // EXCEPTION: messages re-posted by the NWMA "Roll <move>" button carry
  // `bypassPacing: true` and ARE player narration (just with the classifier
  // skipped); they must reach the move pipeline.
  const flags = message.flags?.[MODULE_ID];
  if (flags && !flags.bypassPacing) return null;

  // Ironsworn system messages posted by sendToChat() in chat-alert.ts
  if (message.flags?.['foundry-ironsworn']) return null;
  if (message.speaker?.alias === 'Ironsworn') return null;

  const text = message.content?.trim() ?? "";

  // A foundry-ironsworn chat card — a move's "Send to chat" reference
  // (sf-move-chat-message.ts posts `<article class='ironsworn-message …'>`
  // with no flags, no roll and the user's alias): the system's own markup at
  // the root, never something a player typed. It passed every check above,
  // and the canonical GM paced, interpreted and rolled the move's rules text
  // for the player who only shared it (issue #325 W08).
  if (isIronswornSystemCard(text)) return null;

  // Escape character — prefix with \ to bypass the pipeline entirely
  if (text.startsWith("\\")) return null;

  // @ and / commands are not player narration
  if (text.startsWith("@")) return null;
  if (text.startsWith("/")) return null;

  // Module commands (! prefix) are not player narration
  if (text.startsWith("!")) return null;

  // The length is the caller's to judge: under MIN_NARRATION_LENGTH it is not
  // sent to the narrator (isPlayerNarration), and its author is told
  // (isLineTooShortForNarrator).
  return text;
}

/**
 * Determine whether a chat message is a scene interrogation query.
 * Scene queries start with "@scene" (case-insensitive) and are not themselves
 * scene response cards.
 */
export function isSceneQuery(message) {
  const text = message.content?.trim() ?? "";
  // Match exactly "@scene" or "@scene …" — not "@scenery" / "@scenes"
  // (predicate-matrix exclusivity per Priority 3 of the behaviour-coverage audit).
  if (!/^@scene(\s|$)/i.test(text)) return false;
  if (message.flags?.[MODULE_ID]?.sceneResponse) return false;
  return true;
}

/**
 * Determine whether a chat message is a /recap command.
 * Recap commands start with "/recap" (case-insensitive).
 * When recapGmOnly is true, only GM users can trigger them.
 */
export function isRecapCommand(message) {
  const text = message.content?.trim() ?? "";
  // Match exactly "!recap" or "!recap …" — not "!recapify".
  if (!/^!recap(\s|$)/i.test(text)) return false;
  if (message.flags?.[MODULE_ID]?.recapCard) return false;
  if (getRecapGmOnly()) {
    const user = message.author ?? game.users?.get(message.user);
    return user?.isGM ?? false;
  }
  return true;
}

/**
 * A `!recap` that isRecapCommand rejected only because the "Recap GM-only"
 * setting is on and a player typed it. Routed separately so the typist is told
 * why nothing happened instead of the command vanishing (decisions.md → "No
 * silent failures").
 */
export function isDeniedRecapCommand(message) {
  const text = message.content?.trim() ?? "";
  if (!/^!recap(\s|$)/i.test(text)) return false;
  if (message.flags?.[MODULE_ID]?.recapCard) return false;
  return !isRecapCommand(message);
}

/**
 * Determine whether a chat message is a !sector command.
 * Matches exactly "!sector" or "!sector …" — not "!sectoral" / "!sectoring"
 * (predicate-matrix exclusivity per Priority 3 of the behaviour-coverage audit).
 */
export function isSectorCommand(message) {
  const text = message.content?.trim() ?? "";
  return /^!sector(\s|$)/i.test(text);
}

/**
 * Determine whether a chat message is an !x (X-Card) command.
 * Matches "!x" exactly (trimmed, case-insensitive). Excludes module-posted
 * X-Card cards so we never re-trigger on our own card.
 */
export function isXCardCommand(message) {
  const text = message.content?.trim().toLowerCase() ?? "";
  if (text !== "!x") return false;
  if (message.flags?.[MODULE_ID]?.type === "xcard") return false;
  if (message.flags?.[MODULE_ID]?.xcardCard) return false;
  return true;
}

/**
 * Determine whether a chat message is an !at command.
 *   !at [name] — set current location by name (matches settlement/location/planet)
 *   !at        — clear current location
 */
export function isAtCommand(message) {
  const text = message.content?.trim() ?? "";
  if (!text.toLowerCase().startsWith("!at")) return false;
  // Must be exactly "!at" or "!at " — don't match "!atlas" etc.
  return text.length === 3 || /^!at\s/i.test(text);
}

/**
 * Determine whether a chat message is a !journal command.
 */
export function isJournalCommand(message) {
  const text = message.content?.trim() ?? "";
  return /^!journal\s/i.test(text);
}

/**
 * Determine whether a chat message is a !truths command.
 * GM-only — opens the foundry-ironsworn World Truths dialog.
 */
export function isTruthsCommand(message) {
  const text = message.content?.trim() ?? "";
  return text.toLowerCase() === "!truths";
}

/**
 * Determine whether a chat message is a !lore command.
 * GM-only — generates an atmospheric narrator recap of the world truths.
 */
export function isLoreCommand(message) {
  const text = message.content?.trim() ?? "";
  return text.toLowerCase() === "!lore";
}

/**
 * Determine whether a chat message is a !pace command.
 *   !pace hot | quiet | clear | status
 */
export function isPaceCommand(message) {
  const text = message.content?.trim() ?? "";
  if (!/^!pace(\s|$)/i.test(text)) return false;
  if (message.flags?.[MODULE_ID]?.paceCommandCard) return false;
  return true;
}

/**
 * Determine whether a chat message is a !roll command.
 *   !roll — force the next undecorated input through the move pipeline
 *           (bypasses the pacing classifier).
 */
export function isRollCommand(message) {
  const text = message.content?.trim().toLowerCase() ?? "";
  if (text !== "!roll") return false;
  if (message.flags?.[MODULE_ID]?.rollCommandCard) return false;
  return true;
}

/**
 * Determine whether a chat message is an !oracle command.
 *   !oracle yes [odds] [question text]
 *   !oracle <tableId> [question text]   (any registered oracle table)
 * Anyone may invoke — no state mutation. Odds default to 50/50 if omitted.
 * Valid odds keys and shorthand aliases:
 *   small_chance | small             → ≤ 10
 *   unlikely                         → ≤ 25
 *   50_50 | 50/50 | even             → ≤ 50  (default)
 *   likely                           → ≤ 75
 *   almost_certain | certain | sure  → ≤ 90
 */
export function isOracleCommand(message) {
  const text = message.content?.trim() ?? "";
  if (message.flags?.[MODULE_ID]?.oracleCommandCard) return false;
  return /^!oracle(\s|$)/i.test(text);
}

/**
 * Determine whether a chat message is a !pay-the-price (or !ptp) command —
 * the manual fate-move variant. Any player may invoke; the handler rolls
 * the d100 table and posts the result as a chat card. No state mutation.
 *
 *   !pay-the-price [question?]
 *   !ptp [question?]
 */
export function isPayThePriceCommand(message) {
  const text = message.content?.trim() ?? "";
  if (message.flags?.[MODULE_ID]?.payThePriceCard) return false;
  return /^!(pay-the-price|ptp)(\s|$)/i.test(text);
}

/**
 * Determine whether a chat message is a !bond command — the bonded-path
 * variant of Develop Your Relationship per play kit p. 3.
 *   !bond [rank] [name]
 * Anyone may invoke; the author rolls and any lasting effect (legacy ticks,
 * rank raise, +momentum) relays to the canonical GM (src/moves/bondCommand.js).
 */
export function isBondCommand(message) {
  const text = message.content?.trim() ?? "";
  if (message.flags?.[MODULE_ID]?.bondCommandCard) return false;
  return /^!bond(\s|$)/i.test(text);
}

/** !flag opens the Set a Flag dialog (play kit p. 1). */
export function isFlagCommand(message) {
  const text = message.content?.trim() ?? "";
  if (message.flags?.[MODULE_ID]?.safetyFlagCard) return false;
  return /^!flag(\s|$)/i.test(text);
}

/** !fate opens the Change Your Fate dialog (play kit p. 1). */
export function isFateCommand(message) {
  const text = message.content?.trim() ?? "";
  if (message.flags?.[MODULE_ID]?.safetyFateCard) return false;
  return /^!fate(\s|$)/i.test(text);
}

/** !break opens the Take a Break dialog (play kit p. 1). */
export function isBreakCommand(message) {
  const text = message.content?.trim() ?? "";
  if (message.flags?.[MODULE_ID]?.takeBreakCard) return false;
  return /^!break(\s|$)/i.test(text);
}

/** !begin-session opens the Begin a Session dialog (play kit p. 1). */
export function isBeginSessionCommand(message) {
  const text = message.content?.trim() ?? "";
  if (message.flags?.[MODULE_ID]?.sessionLifecycleCard) return false;
  return /^!begin-session(\s|$)/i.test(text);
}

/** !end-session opens the End a Session dialog (play kit p. 1). */
export function isEndSessionCommand(message) {
  const text = message.content?.trim() ?? "";
  if (message.flags?.[MODULE_ID]?.sessionLifecycleCard) return false;
  return /^!end-session(\s|$)/i.test(text);
}

/**
 * !incite (alias !inciting-incident) — envision the campaign's inciting
 * incident (rulebook "Begin your adventure", step 1). Ignores our own posted
 * card so it never self-triggers.
 */
export function isIncitingIncidentCommand(message) {
  const text = message.content?.trim() ?? "";
  if (message.flags?.[MODULE_ID]?.incitingIncidentCard) return false;
  return /^!(incite|inciting-incident)(\s|$)/i.test(text);
}

/**
 * Roll the spark, ask the narrator to compose the inciting incident, and post
 * the card. Runs exactly once (chat routing, RUN_ON.CLAUDE): on the keyed
 * canonical GM when one is connected — so the premise canon, entity detection,
 * tier update and narrator side-data all land — else on the author's client
 * (its own key), where those GM-only writes are skipped and debug-logged.
 */
async function handleIncitingIncidentCommand(message) {
  try {
    const { runIncitingIncident } = await import("./session/incitingIncident.js");
    // A working copy: the narration mints its scene and applies its sidecar
    // on it (issue #335 Y04 — the cached setting kept what a refused write lost).
    const campaignState = foundry.utils.deepClone(game.settings.get(MODULE_ID, "campaignState") ?? {});
    // A premise the world refuses is told to the line's author too (issue #336 Y33).
    await runIncitingIncident(campaignState, { authorId: messageAuthorId(message) });
  } catch (err) {
    console.warn(`${MODULE_ID} | inciting incident command failed:`, err?.message ?? err);
  }
}

/**
 * !reveal-site <name> — manually discover an unexplored sector site (precursor
 * vault / derelict), charting it on the sector map. GM-only. Ignores our own
 * discovery card so it never self-triggers.
 */
export function isRevealSiteCommand(message) {
  const text = message.content?.trim() ?? "";
  if (message.flags?.[MODULE_ID]?.siteDiscovered) return false;
  return /^!reveal-site(\s|$)/i.test(text);
}

/**
 * !clear-site <name> — mark a discovered site fully explored
 * (unexplored → visited → cleared; SITE-NO-COMPLETION fix, 2026-07).
 * GM-only, mirrors !reveal-site.
 */
export function isClearSiteCommand(message) {
  const text = message.content?.trim() ?? "";
  if (message.flags?.[MODULE_ID]) return false;
  return /^!clear-site(\s|$)/i.test(text);
}

async function handleClearSiteCommand(message) {
  if (!game.user?.isGM) {
    ui.notifications?.warn("Clearing a site is available to GMs only.");
    return;
  }
  const text  = message.content?.trim() ?? "";
  const label = text.replace(/^!clear-site\s*/i, "").trim();
  try {
    const { clearSectorSite } = await import("./sectors/siteDiscovery.js");
    let cleared;
    try {
      cleared = await clearSectorSite(label || null);
    } catch (err) {
      // Refused: nothing changed on this client either (issue #326 W51).
      ui.notifications?.error(`The site could not be marked cleared — the world did not take the write. Try again.`);
      throw err;
    }
    if (cleared) {
      // The site's own kind: an uncharted destination (issue #348 PT07) is no
      // derelict — every type but a vault was worded as one (issue #362 AC52).
      const kind = { vault: "vault", derelict: "derelict" }[cleared.site.type] ?? "place";
      await ChatMessage.create({
        content: `<div class="starforged-companion-card"><h3>◈ Site Cleared — ${escapeChatHtml(cleared.site.name)}</h3><p>The ${kind} is fully explored. Its secrets are yours — or spent.</p></div>`,
        flags:   { [MODULE_ID]: { siteCleared: true, siteId: cleared.site.id } },
      });
    } else {
      ui.notifications?.info("No matching discovered site to clear.");
    }
  } catch (err) {
    console.warn(`${MODULE_ID} | clear-site command failed:`, err?.message ?? err);
  }
}

/**
 * Reveal the named (or sole undiscovered) site and announce it. GM-gated —
 * world-setting writes require GM. Runs only on the authoring client (chat
 * routing, RUN_ON.AUTHOR) since it creates a shared chat document.
 */
async function handleRevealSiteCommand(message) {
  if (!game.user?.isGM) {
    ui.notifications?.warn("Revealing a site is available to GMs only.");
    return;
  }
  const text  = message.content?.trim() ?? "";
  const label = text.replace(/^!reveal-site\s*/i, "").trim();
  try {
    const { revealSectorSite, postSiteDiscoveryCard } = await import("./sectors/siteDiscovery.js");
    let revealed;
    try {
      revealed = await revealSectorSite(label || null, { source: "manual" });
    } catch (err) {
      // Refused: nothing changed on this client either, so a retry reveals it
      // (issue #326 W51).
      ui.notifications?.error(`The site could not be revealed — the world did not take the write. Try again.`);
      throw err;
    }
    if (revealed) {
      await postSiteDiscoveryCard(revealed);
    } else {
      ui.notifications?.info("No matching unexplored site to reveal.");
    }
  } catch (err) {
    console.warn(`${MODULE_ID} | reveal-site command failed:`, err?.message ?? err);
  }
}

/**
 * Determine whether a chat message is a !scene command.
 *   !scene start | !scene end
 * GM-only. fact-continuity scope §9.1 / §9.2.
 */
export function isSceneCommand(message) {
  const text = message.content?.trim() ?? "";
  if (message.flags?.[MODULE_ID]?.sceneCommand) return false;
  return /^!scene\s+(start|end)\b/i.test(text);
}

/**
 * Determine whether a chat message is a !truth or !state correction
 * command. fact-continuity scope §10.3.
 *
 *   !truth strike <id-prefix>
 *   !truth set <subject> <fact>
 *   !state strike <subject> <attribute>
 *   !state set <subject> <attribute>=<value>
 */
export function isFactContinuityCommand(message) {
  const text = message.content?.trim() ?? "";
  if (message.flags?.[MODULE_ID]?.factContinuityCommand) return false;
  return /^!(truth|state)\s+/i.test(text);
}

/**
 * Handle a !scene command. GM-only. Posts a confirmation card flagged
 * `sceneCommand: true` so it never bleeds through isPlayerNarration on the
 * next turn (PR #94).
 */
async function handleSceneCommand(message) {
  if (!game.user.isGM) {
    ui.notifications.warn("!scene is GM-only (writes campaign state).");
    return;
  }
  if (!factContinuityEnabledFromSettings()) {
    ui.notifications.warn("!scene requires Fact Continuity to be enabled in Companion Settings.");
    return;
  }

  const text = (message.content ?? "").trim();
  const verb = /^!scene\s+(start|end)\b/i.exec(text)?.[1]?.toLowerCase();
  if (verb !== "start" && verb !== "end") return;

  // A working copy: startScene / endScene set or clear the scene fields on
  // the object they are given before their write, and a write the world
  // refused left this client's cache with a scene the world never opened (or
  // closed one it kept) — the GM's next narration continued the phantom scene
  // and its sidecar persist wrote it into the world (issue #329 X10).
  const campaignState = foundry.utils.deepClone(game.settings.get(MODULE_ID, "campaignState") ?? {});
  const priorSceneId  = campaignState.currentSceneId ?? null;
  const storedSceneId = () => game.settings.get(MODULE_ID, "campaignState")?.currentSceneId ?? null;
  const notSaved = (what) => `Scene ${what} not saved — the world did not take the write. Try again.`;

  let resultLine = "";
  try {
    if (verb === "start") {
      const id = await startScene(campaignState, { reason: "scene_command", cause: "gm" });
      // The card says what the world holds: the write's refusal is only
      // logged by the scene lifecycle.
      resultLine = !id ? "Scene start failed."
        : storedSceneId() !== id ? notSaved("start")
        : `Scene started — <code>${id}</code>.`;
      // A scene boundary is the GM's choice of moment for a new world
      // snapshot (issue #357, decided): the next narration takes one.
      if (id && storedSceneId() === id) reportSnapshotEvent("scene_started");
    } else {
      const summary = await endScene(campaignState, { reason: "scene_command" });
      const saved = !(priorSceneId && storedSceneId() === priorSceneId);
      resultLine = !saved
        ? notSaved("end")
        : `Scene ended — migrated ${summary.migrated} entity truth${summary.migrated === 1 ? "" : "s"}, ` +
          `archived ${summary.archived} lore entr${summary.archived === 1 ? "y" : "ies"}` +
          // The narration's own colour is filed nowhere (overhaul 2 §5.6).
          (summary.faded ? `, let go ${summary.faded} the narration described` : "") + `.`;
      if (saved) reportSnapshotEvent("scene_ended");
      // The summary is made at every scene end (overhaul 2 §4.4): the scenes
      // before this one are told by it. Fire-and-forget; it self-gates.
      if (saved) {
        import("./narration/narrator.js")
          .then(({ getRollingSessionSummary }) => getRollingSessionSummary(campaignState, { forceRefresh: true }))
          .catch(err => console.warn(`${MODULE_ID} | !scene end: the session summary was not made:`, err?.message ?? err));
      }
    }
  } catch (err) {
    console.error(`${MODULE_ID} | handleSceneCommand failed:`, err);
    resultLine = "!scene failed — see the browser console.";
  }

  await ChatMessage.create({
    content: `
      <div class="sf-scene-command-card">
        <div class="sf-scene-command-label">◈ Scene Lifecycle</div>
        <div class="sf-scene-command-body">${resultLine}</div>
      </div>
    `.trim(),
    flags: {
      [MODULE_ID]: {
        sceneCommand: true,
        verb,
      },
    },
  });
}

function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Handle a !journal command. GM-only — World Journal writes require world-
 * scoped permissions. Posts a confirmation card on success or a notification
 * on rejection.
 */
async function handleJournalCommand(message) {
  if (!game.user.isGM) {
    ui.notifications.warn("!journal is GM-only (writes campaign state).");
    return;
  }

  const parsed = parseJournalCommand(message.content?.trim() ?? "");
  if (!parsed) {
    // The qualifiers each type takes are named — a qualifier outside them is
    // refused too (issue #326 W62).
    ui.notifications.warn(
      'Invalid !journal command. Format: !journal <type> "Name" qualifier — text  ' +
      '(types: faction hostile|neutral|allied|unknown, location <type>, ' +
      'lore confirmed|rumour, threat immediate|active|looming|resolved).'
    );
    return;
  }

  const campaignState = game.settings.get(MODULE_ID, "campaignState");
  try {
    const result = await executeJournalCommand(parsed, campaignState);
    if (!result) {
      ui.notifications.warn(`!journal ${parsed.type} failed — see console for details.`);
      return;
    }
    await ChatMessage.create({
      content:
        `<p><strong>World Journal updated:</strong> ${parsed.type} — ` +
        `<em>${escapeChatHtml(parsed.name)}</em>` +
        (parsed.qualifier ? ` (${escapeChatHtml(parsed.qualifier)})` : '') +
        `</p>`,
      flags:   { [MODULE_ID]: { worldJournalCard: true } },
    });
  } catch (err) {
    console.error(`${MODULE_ID} | !journal command failed:`, err);
    ui.notifications.error("!journal command failed. Check console for details.");
  }
}

/**
 * Emit a console warning when the stored Claude API key obviously isn't
 * an Anthropic key. Anthropic keys are `sk-ant-…`; OpenRouter keys are
 * `sk-or-v1-…` and a common copy-paste mistake. This is best-effort —
 * we never block module load on key format.
 */
function warnIfClaudeKeyLooksWrong() {
  try {
    const raw = game.settings.get(MODULE_ID, "claudeApiKey") ?? "";
    const key = String(raw).trim();
    if (!key) return;                                  // empty is fine — caller will surface
    if (key.startsWith("sk-ant-")) return;             // looks right
    const prefix = `${key.slice(0, 9)}…`;
    if (key.startsWith("sk-or-v1-")) {
      console.warn(
        `${MODULE_ID} | The stored Claude API key starts with "sk-or-v1-" ` +
        `(OpenRouter format). This will 401 against Anthropic. ` +
        `Move it to the OpenRouter field in Companion Settings → About.`,
      );
      return;
    }
    console.warn(
      `${MODULE_ID} | The stored Claude API key does not start with "sk-ant-" ` +
      `(prefix: ${prefix}). Anthropic keys begin with "sk-ant-". ` +
      `Verify in Companion Settings → About.`,
    );
  } catch (err) {
    console.warn(`${MODULE_ID} | warnIfClaudeKeyLooksWrong failed:`, err?.message ?? err);
  }
}

/**
 * Resolve the character snapshot the pacing classifier should see.
 *
 * @param {Object}        campaignState
 * @param {string|null}   speakerActorId — preferred actor; falls back to
 *   campaignState.characterIds[0], then the world's one PC when it has only
 *   one.
 *
 * Previously this read `game.journal.get(characterIds[0])`, which was
 * wrong on two counts: characters are Actors (not Journal entries), and
 * `characterIds` is never written by the module (always []). The function
 * therefore always returned null, leaving the pacing classifier without
 * any character context.
 *
 * With no speaker it took the first player-owned PC — at a table of two or
 * more, a PC-less player's line was classified as another player's
 * character (known-issues PACING-CHARACTER-SOLO). It follows the speaker
 * rule now (multiplayer/speaker.js, issue #321 U23): the one PC of a
 * one-PC world, else none.
 *
 * @returns {{ name: string|null, actorId: string|null }|null} a minimal
 *   snapshot — the classifier doesn't need full stat state; null when no
 *   character is resolved
 */
function getActiveCharacterForPacing(campaignState, speakerActorId = null) {
  try {
    const actorId = speakerActorId
                 ?? campaignState?.characterIds?.[0]
                 ?? null;
    const pcs   = actorId ? [] : getPlayerActors();
    const actor = actorId
      ? game.actors?.get(actorId)
      : (pcs.length === 1 ? pcs[0] : null);
    if (!actor) return null;
    // The id reads the speaker's own connections (issue #354 P2-04).
    return { name: actor.name ?? null, actorId: actor.id ?? null };
  } catch {
    return null;
  }
}

/**
 * Handle a !pace chat command. GM-only — writes world-scoped campaignState.
 */
async function handlePaceCommand(message) {
  if (!game.user.isGM) {
    ui.notifications?.warn("!pace is GM-only (writes campaign state).");
    return;
  }
  const text = message.content?.trim() ?? "";
  const arg  = text.slice("!pace".length).trim().split(/\s+/)[0] ?? "";

  const campaignState = game.settings.get(MODULE_ID, "campaignState");
  const result = await applyPaceCommand(campaignState, arg);

  const body = result.status.includes("\n")
    ? `<pre class="sf-pace-status">${escapeChatHtml(result.status)}</pre>`
    : `<p>${escapeChatHtml(result.status)}</p>`;

  await ChatMessage.create({
    content: `<div class="sf-pace-card"><strong>Pacing</strong> ${body}</div>`,
    flags:   { [MODULE_ID]: { paceCommandCard: true } },
  });
}

// Map of chat-friendly odds aliases to canonical ORACLE_ODDS keys. The play
// kit names two of the five odds with two words — "small chance" and "almost
// certain" — which are looked up before the one-word aliases (issue #321 U64:
// only the first word was checked, so "almost certain" rolled at 50/50 and
// "small chance" left "chance" in the question).
const ODDS_ALIASES = new Map([
  ["small_chance",  "small_chance"], ["small", "small_chance"], ["small chance", "small_chance"],
  ["unlikely",      "unlikely"],
  ["50_50",         "50_50"],        ["50/50", "50_50"], ["even", "50_50"],
  ["likely",        "likely"],
  ["almost_certain","almost_certain"], ["certain", "almost_certain"], ["sure", "almost_certain"],
  ["almost certain", "almost_certain"],
]);

/**
 * Handle an !oracle chat command. Any player may invoke; runs once, on the
 * authoring client (its dice are the only dice).
 *
 *   !oracle yes [odds] [question?]     — Ask the Oracle (yes/no)
 *   !oracle <tableId> [question?]      — roll any registered oracle table
 *                                        (built-in or a custom !oracle-add one)
 *
 * The yes/no form posts a card with the odds typed, the d100 result, the
 * yes/no answer, and (on a match) a "MATCH" badge prompting the GM/player to
 * envision an extreme result or twist — no threshold: a roll a hidden plan's
 * odds set would show them (issue #362 D3). Anything else posts the usage
 * card.
 */
async function handleOracleCommand(message) {
  const text  = message.content?.trim() ?? "";
  const parts = text.slice("!oracle".length).trim().split(/\s+/);

  if (parts[0] && !/^yes(-no)?$/i.test(parts[0])) {
    const tableId = resolveOracleTableId(parts[0]);
    if (tableId) {
      await handleOracleTableCommand(message, tableId, parts.slice(1).join(" "));
      return;
    }
  }

  if (!parts[0] || !/^yes(-no)?$/i.test(parts[0])) {
    await ChatMessage.create({
      content: `<div class="sf-oracle-card"><strong>Oracle</strong> <p>Usage: <code>!oracle yes [odds] [question?]</code> or <code>!oracle &lt;table-id&gt; [question?]</code><br>Odds: <code>small</code> · <code>unlikely</code> · <code>50/50</code> · <code>likely</code> · <code>certain</code> (default <code>50/50</code>)${parts[0] ? `<br>No oracle table named <code>${escapeChatHtml(parts[0])}</code>.` : ""}</p></div>`,
      flags:   { [MODULE_ID]: { oracleCommandCard: true } },
    });
    return;
  }

  // Resolve odds — a two-word alias (parts[1..2]) first, then a one-word
  // alias (parts[1]); else fall back to 50/50 and treat parts[1..] as the
  // question.
  let oddsKey  = "50_50";
  let question = parts.slice(1).join(" ");
  const twoWord = parts[2] ? ODDS_ALIASES.get(`${parts[1]} ${parts[2]}`.toLowerCase()) : null;
  const oneWord = parts[1] ? ODDS_ALIASES.get(parts[1].toLowerCase()) : null;
  if (twoWord) {
    oddsKey  = twoWord;
    question = parts.slice(3).join(" ");
  } else if (oneWord) {
    oddsKey  = oneWord;
    question = parts.slice(2).join(" ");
  }

  // A question about a subject the narrator holds a hidden plan for is
  // rolled at odds its truth sets, so the answer cannot contradict it (issue
  // #353, decided). The plans are the GM's: a keyed GM's roll reads them
  // here; a player's — or a keyless co-GM's (issue #362 AC78) — asks the
  // canonical GM for the odds, the one word, and rolls at the odds they gave
  // when no answer comes (issue #354 P2-31).
  //
  // What the table is shown is the odds typed, and no threshold (issue #362
  // D3, the maintainer's answer A): the consulted odds on the card ("Ask the
  // Oracle (almost certain)") and its threshold stated the hidden truth one
  // yes/no at a time. The roll is made at the consulted odds all the same;
  // the card, its flags and the oracle memory name the odds typed.
  const typedOdds = oddsKey;
  {
    const { consultedOdds } = await import("./oracles/oracleConsult.js");
    const consulted = await consultedOdds(question);
    if (consulted) oddsKey = consulted;
  }

  const result = rollYesNo(oddsKey, { question });
  void showD100(result.roll);   // 3D dice for the d100 (fire-and-forget, fail-open)
  const oddsLabel = typedOdds === "50_50" ? "50/50" : typedOdds.replace(/_/g, " ");
  const matchBadge = result.isMatch
    ? ` <em>· MATCH — envision an extreme result or twist</em>`
    : "";

  const qBlock = question
    ? `<p><em>${escapeChatHtml(question)}</em></p>`
    : "";

  // The narration the card asks for travels on it: the canonical GM narrates
  // what the card carries, never a relayed payload's text (issue #331 X49).
  const narration = {
    kind:           "oracle_yes_no",
    oracleName:     `Ask the Oracle (${oddsLabel})`,
    question,
    rolledLine:     `d100 = ${result.roll} → ${result.answer.toUpperCase()}${result.isMatch ? " (MATCH — extreme/twist)" : ""}`,
    speakerActorId: resolveSpeakerActorId(message, game.settings.get(MODULE_ID, "campaignState")),
  };
  const card = await ChatMessage.create({
    content: `<div class="sf-oracle-card"><strong>Ask the Oracle (${escapeChatHtml(oddsLabel)})</strong>${qBlock}<p>d100 = <strong>${result.roll}</strong> → <strong>${result.answer.toUpperCase()}</strong>${matchBadge}</p></div>`,
    flags:   {
      [MODULE_ID]: {
        oracleCommandCard: true,
        oracleNarration:   narration,
        // Structured payload for the canonical GM's oracle-memory capture
        // hook (narrator-context audit 2026-07 — raw oracle results had no
        // memory home). The command may run on a player client that cannot
        // write world settings, so the card carries the data and the GM
        // ledgers it.
        oracleMemory: {
          name:     `Ask the Oracle (${oddsLabel})`,
          question,
          answer:   `${result.answer.toUpperCase()}${result.isMatch ? " (MATCH — extreme/twist)" : ""}`,
        },
      },
    },
  });

  // Narration follow-up — runs once, where a Claude key lives (the author's
  // client, else the canonical GM). Reuses the same `oracle_followup` mode as
  // Pay the Price below so safety, tone, scene anchor, and length come from
  // the configured narrator settings.
  requestOracleNarration({ ...narration, messageId: card?.id ?? null });
}

/**
 * Resolve a typed table id against the registered oracle tables (built-in and
 * custom): exact id first, then case-insensitive. Null when nothing matches.
 *
 * @param {string} raw
 * @returns {string|null}
 */
function resolveOracleTableId(raw) {
  const id = String(raw ?? "").trim();
  if (!id) return null;
  if (Object.prototype.hasOwnProperty.call(ORACLE_TABLES, id)) return id;
  const lo = id.toLowerCase();
  return Object.keys(ORACLE_TABLES).find(k => k.toLowerCase() === lo) ?? null;
}

/**
 * `!oracle <tableId> [question?]` — roll one registered oracle table and post
 * the result card, carrying the same `oracleMemory` payload as the yes/no card
 * so the canonical GM ledgers it (registerOracleMemoryCaptureHook).
 *
 * @param {ChatMessage} message
 * @param {string} tableId   a key of ORACLE_TABLES
 * @param {string} question  optional context text
 */
async function handleOracleTableCommand(message, tableId, question) {
  // The active sector's region: a Fleet "Starship Mission" or Starship Type
  // "Multipurpose" row rolls that region's mission table, the Terminus one
  // with no sector (issue #338 D5 — the Sector Creator picks by region too).
  const campaignState = game.settings.get(MODULE_ID, "campaignState");
  const region = (campaignState?.sectors ?? []).find(s => s?.id === campaignState?.activeSectorId)?.region ?? null;
  let result;
  try {
    result = rollOracle(tableId, { region });
  } catch (err) {
    console.warn(`${MODULE_ID} | !oracle ${tableId}: roll failed:`, err?.message ?? err);
    await ChatMessage.create({
      content: `<div class="sf-oracle-card"><strong>Oracle</strong> <p>Rolling <code>${escapeChatHtml(tableId)}</code> failed — see the browser console.</p></div>`,
      flags:   { [MODULE_ID]: { oracleCommandCard: true } },
    });
    return;
  }
  const die = result.die ?? 100;
  // 3D dice for d100 tables only (fire-and-forget, fail-open); custom d4/d6/…
  // tables post without the animation.
  if (die === 100) void showD100(result.roll);

  const tableName = result.tableName ?? tableId;
  const qBlock = question ? `<p><em>${escapeChatHtml(question)}</em></p>` : "";
  const narration = {
    kind:           "oracle_table",
    oracleName:     tableName,
    question,
    rolledLine:     `d${die} = ${result.roll} → ${result.result}`,
    speakerActorId: resolveSpeakerActorId(message, campaignState),
  };
  const card = await ChatMessage.create({
    content: `<div class="sf-oracle-card"><strong>Oracle: ${escapeChatHtml(tableName)}</strong>${qBlock}<p>d${die} = <strong>${result.roll}</strong> · ${escapeChatHtml(result.result)}</p></div>`,
    flags:   {
      [MODULE_ID]: {
        oracleCommandCard: true,
        oracleTableId:     tableId,
        oracleMemory:      { name: tableName, question, answer: result.result },
        // What the GM narrates — the card's, never a relay's (issue #331 X49).
        oracleNarration:   narration,
      },
    },
  });

  requestOracleNarration({ ...narration, messageId: card?.id ?? null });
}

/**
 * Handle a !pay-the-price (or !ptp) chat command. Rolls the d100 Pay the
 * Price table and posts the result. Any player may invoke; runs once, on the
 * authoring client. A routed suffer lands on the typist's PC (the player owns
 * it, so the meter write works from their client); the countdown-clock advance
 * is GM-only and relayed to the canonical GM (src/clocks/payThePriceClocks.js).
 *
 *   !pay-the-price [question?]
 *   !ptp [question?]
 *
 * The question text is optional context — the table itself just produces a
 * d100 + consequence string. A move's miss pays its price through its own
 * card or choice (never an advisory seed — issue #364); this command lets the
 * player or GM invoke the table directly without going through a move
 * pipeline.
 */
async function handlePayThePriceCommand(message) {
  const text = message.content?.trim() ?? "";
  const head = /^!(pay-the-price|ptp)\b/i.exec(text)?.[0] ?? "!pay-the-price";
  const question = text.slice(head.length).trim();

  const { rollOracle } = await import("./oracles/roller.js");
  let result;
  try {
    result = rollOracle("pay_the_price");
  } catch (err) {
    console.warn(`${MODULE_ID} | !pay-the-price: roll failed:`, err);
    await ChatMessage.create({
      content: `<div class="sf-ptp-card"><strong>Pay the Price</strong> <p>Roll failed — see console.</p></div>`,
      flags:   { [MODULE_ID]: { payThePriceCard: true } },
    });
    return;
  }

  void showD100(result.roll);   // 3D dice for the d100 (fire-and-forget, fail-open)

  const qBlock = question
    ? `<p><em>${escapeChatHtml(question)}</em></p>`
    : "";

  // F16 Phase E: rolled entries carrying a `sufferRoute` annotation auto-fire
  // the corresponding suffer executor against the active character — each leaf
  // of a "Roll twice" (issue #314 Q03). Narrative entries (no route) pass
  // through unchanged — narrator and GM resolve.
  // Credit the roller: a routed suffer lands on the PC of the player who typed
  // the command, not the first PC in the world. It runs on the canonical GM
  // (relayed from a player's client, as the clocks below are): Sacrifice
  // Resources marks every ally sharing the supply unprepared with the roller,
  // and a player's client may not update another player's PC — the ally's
  // write was refused and the ally sat at 0 supply without the impact
  // (issue #325 W10).
  const speakerActorId = resolveSpeakerActorId(message, game.settings.get(MODULE_ID, "campaignState"));
  // A player with no character of their own resolves to none at a table of
  // several (issue #321 U23), and the canonical GM rightly refuses their route
  // — another player's PC never pays it (#326 D8) — but said nothing: the card
  // read "Routes to Endure Harm (-1)" and nobody was harmed (issue #337 Y43).
  // Refused here, before the card: it says the price was not applied, and the
  // player is told why, as a move they narrate is. A narrative price — most
  // of the table, no route — has no payer either: it was narrated for the
  // first PC and remembered as established (issue #342 Z49), so the payer
  // alone decides, routes or not.
  const noPayer = !speakerActorId && !game.user?.isGM;
  const narration = {
    kind:       "pay_the_price",
    oracleName: "Pay the Price",
    question,
    rolledLine: `d100 = ${result.roll} → ${result.result}`,
    speakerActorId,
  };
  const routesLine = noPayer && result.sufferRoutes?.length
    ? sufferRoutesFooter(result.sufferRoutes, { notApplied: `${escapeChatHtml(game.user?.name ?? "the player who rolled it")} has no character of their own to pay it` })
    : sufferRoutesFooter(result.sufferRoutes);
  // A price nobody pays is not part of the story (PTP-PCLESS-NARRATED-AS-FIRST-PC):
  // its card carries no oracle memory — RECENT ORACLE RESULTS tells the
  // narrator "the dice established these outcomes" — and nothing to narrate,
  // so no follow-up is asked for below and a relay naming the card is refused
  // (oracleFollowup.js narrates only a card's own `oracleNarration`).
  const story = noPayer ? {} : {
    oracleMemory:    { name: "Pay the Price", question, answer: result.result },
    // What the GM narrates — the card's, never a relay's (issue #331 X49).
    oracleNarration: narration,
  };
  const card = await ChatMessage.create({
    content: `<div class="sf-ptp-card"><strong>Pay the Price</strong>${qBlock}<p>d100 = <strong>${result.roll}</strong> · ${escapeChatHtml(result.result)}</p>${routesLine}</div>`,
    flags:   {
      [MODULE_ID]: {
        payThePriceCard: true,
        sufferRoutes:    result.sufferRoutes,
        ...story,
      },
    },
  });
  if (noPayer) {
    console.debug?.(`${MODULE_ID} | !pay-the-price: ${game.user?.name ?? "this player"} has no character of their own — the price is not applied (they are told).`);
    await postNoCharacterNotice(message, { price: true }).catch(err =>
      console.warn(`${MODULE_ID} | !pay-the-price: no-character notice failed:`, err?.message ?? err));
  } else if (result.sufferRoutes?.length) {
    await requestGmAction("payThePrice.suffer", { routes: result.sufferRoutes, actorId: speakerActorId }).catch(err =>
      console.warn(`${MODULE_ID} | !pay-the-price: suffer dispatch failed:`, err?.message ?? err));
  }

  // Countdown clocks advance on the canonical GM (world/actor writes) — run
  // locally there, relayed from a player's client. Not for a price nobody
  // pays: it is not part of the story, so it turns no clock and fires no
  // trigger vignette (PTP-PCLESS-CLOCKS-ADVANCE — a narrative price with no
  // payer too, since issue #342 Z49).
  if (!noPayer) {
    await requestGmAction("payThePrice.advanceClocks", {}).catch(err =>
      console.warn(`${MODULE_ID} | !pay-the-price: clock advance failed:`, err?.message ?? err));
  }

  // Narration follow-up — once, where a Claude key lives (oracleFollowup.js).
  // Not for a price nobody pays: the card says it was not applied, and with
  // no speaker the narrator's character fell back to the first PC — "You are
  // harmed" narrated for a character whose meters never moved
  // (PTP-PCLESS-NARRATED-AS-FIRST-PC; #326 D8 narrates no PC-less player's
  // move either).
  if (!noPayer) requestOracleNarration({ ...narration, messageId: card?.id ?? null });
}

/**
 * Oracle-memory capture (narrator-context audit 2026-07): every `!oracle` /
 * `!pay-the-price` result card carries a structured `oracleMemory` flag; the
 * canonical GM ledgers it into `campaignState.recentOracles` so the narrator
 * is always told what the dice established (system-prompt section [3b]).
 * The commands themselves run on whichever client typed them — possibly a
 * player who cannot write world settings — hence capture-on-GM via the hook.
 */
// The ring's read-modify-writes run on this client's campaignState write
// chain: two oracle cards inside one write round trip each read the ring
// before the other's write landed, and the second write dropped the first
// result (issue #331 X44); and a whole-object write of another kind sent
// inside the capture's round trip — the Pay the Price's clock advance right
// after its card, the scene start of the `!oracle`'s own follow-up — carried
// the ring without it (issue #342 Z17).
function registerOracleMemoryCaptureHook() {
  Hooks.on("createChatMessage", (message) => {
    try {
      if (!isCanonicalGM()) return;
      const entry = message?.flags?.[MODULE_ID]?.oracleMemory;
      if (!entry || typeof entry !== "object") return;
      // Stamped with the card's own id (never a flag's): an X-Card on the
      // follow-up narration that names this card takes the result out of the
      // ring with it (issue #345 AA01).
      const fromCard = { ...entry, cardId: typeof message?.id === "string" ? message.id : null };
      void serialiseCampaignStateWrite(() => captureOracleResult(fromCard), "oracle memory");
    } catch (err) {
      console.warn(`${MODULE_ID} | oracle-memory capture failed:`, err?.message ?? err);
    }
  });
}

/** One oracle result onto the ring, read when its turn in the queue comes. Never rejects. */
async function captureOracleResult(entry) {
  try {
    // A copy, with its own ring (rules/foundry-api.md): recordOracleResult
    // pushed onto the cached ring, so a refused write left the GM's cache
    // holding a result the world did not (issue #326 W51).
    const cached = game.settings.get(MODULE_ID, "campaignState") ?? {};
    const campaignState = {
      ...cached,
      recentOracles: Array.isArray(cached.recentOracles) ? [...cached.recentOracles] : [],
    };
    const stored = recordOracleResult(campaignState, entry);
    if (!stored) return;
    await game.settings.set(MODULE_ID, "campaignState", campaignState);
    // The ring took it: the answer goes on the session record (issue #382).
    recordEvent("oracle.asked", {
      ref: { card: entry.cardId ?? null, res: entry.resolutionId ?? null },
      d: { name: stored.name ?? "", question: stored.question ?? "", answer: stored.answer ?? "" },
    });
  } catch (err) {
    console.warn(`${MODULE_ID} | oracle-memory: persist failed:`, err?.message ?? err);
  }
}

/**
 * The MOVE OUTCOME line an arrival adds (issue #348 PT08). A Set a Course
 * strong hit was narrated as the crew setting off: the narrator got "Arrived,
 * situation favors you" with no place, while the recent scene still had the
 * ship leaving. It is told the ship has ARRIVED, where, to open the scene
 * there, and how the arrival goes — a strong hit's favours the crew — ending
 * on something unresolved in the story (the beat-ending rule, PT02).
 *
 * @param {string|null} place — the place reached, by name (null: none named)
 * @param {string} outcome — "strong_hit" | "weak_hit"
 * @returns {string}
 */
function arrivalNarratorLine(place, outcome) {
  const where = typeof place === "string" ? place.replace(/[[\]\r\n]+/g, " ").trim() : "";
  const how = outcome === "strong_hit"
    ? "The arrival favours the crew"
    : "The arrival comes with a cost or a complication";
  return `[ARRIVAL: The ship has ARRIVED at ${where || "its destination"}. Open the scene there — not on the departure or the journey. ${how}; end the beat on something unresolved there.]`;
}

// Why the Set a Course card's token did not move — the token sync's
// `tokenStayed` (sectorSceneHooks syncCommandVehicleTokenToPosition). A reason
// it does not name ("not-gm") says nothing more than that the token stayed.
const TOKEN_STAYED_WHY = {
  "no-pin":    "no sector-map pin marks it",
  "no-token":  "there is no ship token on the sector map",
  "no-scene":  "its sector has no map scene",
  "off":       "the ship token is turned off in the settings",
  "no-anchor": "no settlement or site pin anchors that position",
  "refused":   "the world did not take the token's move",
};

/**
 * F16 Phase F (F15 fold-in): post an informational follow-up card to chat
 * when Set a Course resolves to a non-miss, so players can see that the
 * ship-position update fired. Before this card, F15 surfaced as "narrator
 * describes arrival, but did the token actually move?" trust gap on every
 * resolution.
 *
 * The card is purely informational — the weak-hit choice consequences
 * (suffer −2, two −1s, or complication at destination) are handled
 * separately by the SufferChoiceDialog (Phase D).
 *
 * @param {string|null} destination — the place reached, by name (null: none named)
 * @param {Object} resolution — full move resolution from resolveMove()
 * @param {{ docked?: boolean, tokenMoved?: boolean, tokenStayed?: string|null }} [map] — whether
 *   the ship's position was written, whether its sector-map token moved, and
 *   why not (syncCommandVehicleTokenToPosition's `tokenStayed`)
 */
async function postSetACourseFeedbackCard(destination, resolution, { docked = false, tokenMoved = false, tokenStayed = null } = {}) {
  // The place by name — the arrival's, or the scene's established destination
  // the pipeline read for a line that named none. It said "the destination"
  // for a course that named no place, and "Token moved" whether or not the
  // token had moved (issue #348 PT09).
  const dest = destination ? `<strong>${escapeChatHtml(destination)}</strong>` : null;
  const outcomeLine = resolution.outcome === "strong_hit"
    ? `<p>Arrived at ${dest ?? "the destination"}. Course held cleanly (+1 momentum).</p>`
    : resolution.outcome === "weak_hit"
      ? `<p>Arrived at ${dest ?? "the destination"} with a cost or complication — see the suffer prompt for your choice.</p>`
      : `<p>Course not held — the ship did not arrive.</p>`;
  // Why the token stayed, as far as it is known: the card blamed a missing
  // pin whatever the reason — no ship token on the map, the setting off, a
  // pin that was there (issue #362 AC53).
  const why = TOKEN_STAYED_WHY[tokenStayed] ?? null;
  const mapLine = resolution.outcome === "miss" ? ""
    : tokenMoved && dest ? `<p>Token moved to ${dest}.</p>`
    : docked && dest ? `<p>The ship's position is now ${dest}; its sector-map token did not move${why ? ` — ${why}` : ""}.</p>`
    : `<p>The ship's position was not updated${dest ? "" : " — no destination was named"}. Type <code>!at &lt;place&gt;</code> to set where it is.</p>`;
  try {
    await ChatMessage.create({
      content: `<div class="sf-ptp-card"><strong>Set a Course resolved</strong>${outcomeLine}${mapLine}</div>`,
      flags:   { [MODULE_ID]: { setACourseFeedback: true, outcome: resolution.outcome, destination: destination ?? null, tokenMoved: !!tokenMoved } },
    });
  } catch (err) {
    console.warn(`${MODULE_ID} | postSetACourseFeedbackCard: chat post failed:`, err?.message ?? err);
  }
}

/**
 * Below this many filled boxes, the expedition card's Finish button is shown
 * muted: a progress roll under it misses more often than not (3 boxes: 64%;
 * 4 boxes: 49%).
 */
export const EXPEDITION_FINISH_READY_BOXES = 4;

/** A track's filled boxes, as its Expedition card counts them. */
const expeditionBoxes = (track) => Math.floor(Number(track?.ticks ?? 0) / 4);

/**
 * The Expedition card's 🗺 Finish button for a track's filled boxes. It says
 * what it rolls with, and is muted while a finish would probably miss (issue
 * #354 P2-14): at 2/10 it was the card's one prominent button, and a progress
 * roll of 2 misses four times in five. One renderer, for the card as posted
 * and as redrawn from its track (redrawExpeditionFinishButtons).
 *
 * @param {number} boxes
 * @returns {string}
 */
function expeditionFinishButton(boxes) {
  const early = boxes < EXPEDITION_FINISH_READY_BOXES;
  return `<button type="button" class="sf-followup-btn${early ? " sf-followup-btn--early" : ""}" data-action="sf-finish-expedition" ` +
    `title="Progress roll: your ${boxes} progress against both challenge dice${early ? " — a miss is likely this early" : ""}">` +
    `🗺 Finish the Expedition (${boxes}/10)</button>`;
}

/** An Expedition card's 🗺 Finish button in its content, as expeditionFinishButton draws it. */
const EXPEDITION_FINISH_BUTTON = /<button\b[^>]*\bdata-action="sf-finish-expedition"[^>]*>[\s\S]*?<\/button>/;

/**
 * Redraw the 🗺 Finish button of every Expedition card still to be pressed
 * from its track as the track stands (known-issues
 * EXPEDITION-FINISH-COUNT-STALE). The button was drawn once, when its card
 * posted, and only a hit on Undertake an Expedition posts one: after Explore
 * a Waypoint's "Mark expedition progress" the one Finish on the table still
 * read "(2/10)", muted as early, while the track held 4/10 — and the finish
 * rolled 4. Run after every change to the tracks, whoever made it — a
 * waypoint's mark, a later Undertake, the Progress Tracks panel's + and −, a
 * cleared mark, a recommit, a GM's Retry — and at a GM's load
 * (registerExpeditionCardSync). A card names its track by id (`trackId`); a
 * card whose track is over or gone, or whose Finish was pressed, is left as it
 * is, and so is its line saying what its own mark did. Canonical GM: one
 * emitter for a shared card. Never throws.
 *
 * @returns {Promise<number>} how many cards were redrawn
 */
async function redrawExpeditionFinishButtons() {
  let changed = 0;
  try {
    if (!isCanonicalGM()) return 0;
    const cards = (game.messages?.contents ?? []).filter((m) => {
      const f = m?.flags?.[MODULE_ID];
      return f?.expeditionProgressCard === true && typeof f.trackId === "string" && !!f.trackId && !f.expeditionFinishAttempted;
    });
    if (!cards.length) return 0;
    const tracks = await listProgressTracks();
    for (const card of cards) {
      const trackId = card.flags[MODULE_ID].trackId;
      const track = tracks.find(t => t.id === trackId && t.type === "expedition" && !t.completed);
      if (!track) continue;
      const content = String(card.content ?? "").replace(EXPEDITION_FINISH_BUTTON, () => expeditionFinishButton(expeditionBoxes(track)));
      if (content === card.content) continue;
      await card.update({ content });
      changed += 1;
    }
  } catch (err) {
    console.warn(`${MODULE_ID} | expedition cards: the Finish buttons were not redrawn from their tracks:`, err?.message ?? err);
  }
  return changed;
}

// The redraws, one at a time: each reads the tracks and the cards at its turn.
let _expeditionFinishRedraw = Promise.resolve(0);

/** Queue a redraw of the Expedition cards' Finish buttons (redrawExpeditionFinishButtons). */
function queueExpeditionFinishRedraw() {
  const run = _expeditionFinishRedraw.then(() => redrawExpeditionFinishButtons());
  _expeditionFinishRedraw = run.catch(() => 0);
  return run;
}

/**
 * updateJournalEntry: the Progress Tracks journal's tracks changed — where
 * every writer of a track's progress lands (progressTracks.js writeTracks) —
 * so the Expedition cards' Finish buttons are redrawn from them. The hook
 * fires on every client; the redraw is the canonical GM's.
 *
 * @param {JournalEntry} _journal
 * @param {Object} change
 * @returns {Promise<number>|undefined}
 */
function redrawExpeditionCardsOnTracksChange(_journal, change) {
  if (!isCanonicalGM()) return undefined;
  if (!foundry.utils.hasProperty(change ?? {}, `flags.${MODULE_ID}.tracks`)) return undefined;
  return queueExpeditionFinishRedraw();
}

/**
 * Keep every Expedition card's Finish button on its track's count
 * (redrawExpeditionFinishButtons): after each change to the tracks, and once
 * at this GM's load — a card left stale by a write its page missed, or drawn
 * before the redraw existed, is brought up to date. Called once, at ready.
 */
function registerExpeditionCardSync() {
  Hooks.on("updateJournalEntry", redrawExpeditionCardsOnTracksChange);
  if (isCanonicalGM()) void queueExpeditionFinishRedraw();
}

/**
 * Exploration lifecycle feedback — confirm an expedition progress mark and,
 * when the track was just auto-created at the interpreter-inferred rank, tell
 * the player they can re-rank it in the Progress Tracks panel (the inference
 * is a best guess, so it stays cheap to correct). See moves/expedition.js.
 *
 * @param {{ track: Object, created: boolean, actorId?: string|null }} result —
 *   `actorId`: the PC who marked the progress; the card's 🗺 Finish posts as
 *   them, whoever presses it (issue #329 X05)
 */
async function postExpeditionProgressCard({ track, created, actorId = null }) {
  const label = escapeChatHtml(track?.label ?? "Expedition");
  const rank  = escapeChatHtml(String(track?.rank ?? "dangerous").replace(/^\w/, c => c.toUpperCase()));
  const boxes = expeditionBoxes(track);
  const body  = created
    ? `<p>New expedition <strong>${label}</strong> (${rank}) begun — progress marked (${boxes}/10 boxes). If the rank looks off, adjust it in the Progress Tracks panel.</p>`
    : `<p>Progress marked on <strong>${label}</strong> (${rank}) — ${boxes}/10 boxes.</p>`;
  // The button follows the track from here: redrawn whenever the track's
  // progress changes (redrawExpeditionFinishButtons).
  const finishBtn = `<div class="sf-milestone-suggest-row">${expeditionFinishButton(boxes)}</div>`;
  try {
    await ChatMessage.create({
      content: `<div class="sf-ptp-card"><strong>Expedition</strong>${body}${finishBtn}</div>`,
      // trackId / trackLabel: the Finish button forwards them as
      // forcedMoveTargetId / forcedMoveTarget so the finish roll resolves THIS
      // expedition even with several open, same-named ones included
      // (EXPEDITION-FINISH-TARGET fix; issue #306 R06).
      flags:   { [MODULE_ID]: { expeditionProgressCard: true, created: created === true, trackLabel: track?.label ?? null, trackId: track?.id ?? null, actorId } },
    });
  } catch (err) {
    console.warn(`${MODULE_ID} | postExpeditionProgressCard: chat post failed:`, err?.message ?? err);
  }
}

/**
 * A Fulfill / Forsake Your Vow whose named vow is already closed: say nothing
 * was rolled (issue #325 W29 — movePipeline.postTargetChoiceCard's
 * "vow-gone"). Posted instead of the move — never against another vow, never
 * at a score of 0. A track named by id and gone since is the move gate's
 * refusal at the roll now (the not-rolled notice — overhaul 4), and so is a
 * forge on a connection severed or bonded since (issue #345 AA50,
 * FORGE-NAMED-BONDED-SCORED): their reasons went with the guard.
 *
 * @param {{ moveName?: string, moveTarget?: string|null }} interpretation
 */
async function postTrackGoneCard(interpretation) {
  const label = escapeChatHtml(interpretation?.moveTarget ?? "That vow");
  const move  = escapeChatHtml(interpretation?.moveName ?? "The roll");
  const why = "is no longer open: it was fulfilled, forsaken or deleted before the roll.";
  await ChatMessage.create({
    content: `<div class="sf-ptp-card"><strong>${move} — not rolled</strong>`
      + `<p><strong>${label}</strong> ${why} Nothing was rolled.</p></div>`,
    flags:   { [MODULE_ID]: { trackGoneCard: true } },
  });
}

/**
 * Take Decisive Action with two or more fights open and none named: ask which
 * fight, instead of rolling a score of nothing — a certain miss
 * (TDA-BUTTON-NO-TARGET). Strike and Clash ask the same, and Undertake an
 * Expedition which expedition (`trackType` "expedition"): unnamed among
 * several they marked a phantom track (issue #321 U16). Posted in place of
 * the move; nothing is rolled or written. Each open track gets a button
 * (wireWhichFightButtons) whose pick the canonical GM applies once
 * ("whichFight.pick" → cardActions.applyWhichFightPick): the move is posted
 * again with that track's id, as the original roller, whose player or a GM
 * may pick.
 *
 * @param {{ moveId: string, moveName?: string, narration?: string,
 *   actorId?: string|null, fights: Array<{ id: string, label?: string,
 *   rank?: string, ticks?: number }>, trackType?: "combat"|"expedition" }} opts
 */
async function postWhichFightCard({ moveId, moveName, narration, actorId = null, fights, trackType = "combat" }) {
  const expedition = trackType === "expedition";
  const noun = expedition ? "expedition" : "fight";
  const buttons = fights.map(t => {
    const rank  = escapeChatHtml(String(t.rank ?? "dangerous").replace(/^\w/, c => c.toUpperCase()));
    const boxes = Math.floor(Number(t.ticks ?? 0) / 4);
    const label = escapeChatHtml(t.label ?? (expedition ? "Expedition" : "Combat"));
    return `<button type="button" class="sf-followup-btn" data-action="sf-which-fight" data-track-id="${escapeChatHtml(t.id)}" `
      + `title="Roll for this ${noun}">${expedition ? "🗺" : "⚔"} ${label} — ${rank}, ${boxes}/10 boxes</button>`;
  }).join("");
  const choose = moveId === "take_decisive_action" ? "the fight to finish" : `the ${noun}`;
  await ChatMessage.create({
    content: `<div class="sf-ptp-card"><strong>${escapeChatHtml(moveName ?? "Take Decisive Action")} — which ${noun}?</strong>`
      + `<p>More than one ${noun} is open and nothing named this one. Choose ${choose} — nothing has been rolled yet.</p>`
      + `<div class="sf-milestone-suggest-row">${buttons}</div></div>`,
    // fights: the open fights' ids and names when asked — a pick must be one
    // of them, and forwards its fight as forcedMoveTargetId / forcedMoveTarget.
    // actorId: the roller — the pick's speaker, whose player or a GM may pick.
    flags: { [MODULE_ID]: {
      whichFightCard: true, moveId, narration: narration ?? null, actorId,
      fights: fights.map(t => ({ id: t.id, label: t.label ?? null })),
    } },
  });
}

/**
 * Fulfill Your Vow with several vows open and none named: ask which vow,
 * instead of rolling a score of nothing — a certain miss (issue #321 U02).
 * Forsake Your Vow among several of the roller's vows, or naming none of
 * theirs, asks the same (`moveId`, selectForsakeVow — issue #345 AA16).
 * Posted in place of the move; nothing is rolled or written. Each distinct
 * vow (selectFulfilVow — a shared vow once, as the roller's copy when they
 * hold one) gets a button (wireWhichVowButtons) whose pick the canonical GM
 * applies once (gmRelay "fulfilVow.pick" → cardActions.applyFulfilVowPick):
 * the move is posted again with that copy's id, as the roller.
 *
 * @param {{ narration?: string, actorId?: string|null, moveId?: "fulfill_your_vow"|"forsake_your_vow",
 *   vows: Array<{ id: string, name?: string, rank?: string|number, ticks?: number }> }} opts
 */
export async function postWhichVowCard({ narration = null, actorId = null, vows, moveId = "fulfill_your_vow", lead: askedLead = null }) {
  const forsake = moveId === "forsake_your_vow";
  const buttons = vows.map(v => {
    const rank  = escapeChatHtml(rankName(v.rank).replace(/^\w/, c => c.toUpperCase()));
    const boxes = Math.floor(Number(v.ticks ?? 0) / 4);
    return `<button type="button" class="sf-followup-btn" data-action="sf-which-vow" data-item-id="${escapeChatHtml(v.id)}" `
      + `title="${forsake ? "Forsake this vow" : "Roll this vow's progress"}">${forsake ? "⛓" : "🏁"} ${escapeChatHtml(v.name || "Vow")} — ${rank}, ${boxes}/10 boxes</button>`;
  }).join("");
  // `askedLead`: a won-fight card's 🏁 whose vow its name no longer names
  // (cardActions.js applyAttemptFulfilVow; issue #364 ATTEMPT-FULFIL-NO-ID-CARD).
  const lead = askedLead ? askedLead : forsake
    ? (vows.length > 1
      ? "More than one of your vows is open and nothing named one of them. Choose the vow to forsake — nothing has been cleared yet."
      : "Nothing named one of your open vows. Forsake this one? Nothing has been cleared yet.")
    : "More than one vow is open and nothing named this one. Choose the vow to fulfill — nothing has been rolled yet.";
  await ChatMessage.create({
    content: `<div class="sf-ptp-card"><strong>${forsake ? "Forsake Your Vow" : "Fulfill Your Vow"} — which vow?</strong>`
      + `<p>${lead}</p>`
      + `<div class="sf-milestone-suggest-row">${buttons}</div></div>`,
    // choices: the offered vow copies — a pick must be one of them and
    // forwards its copy as forcedMoveTargetId / forcedMoveTarget. actorId:
    // the roller, the pick's speaker, so the move stays theirs. moveId: the
    // move the pick posts.
    flags: { [MODULE_ID]: {
      whichVowCard: true, narration: narration ?? null, actorId,
      ...(forsake ? { moveId } : {}),
      choices: vows.map(v => ({ itemId: v.id, name: v.name ?? null })),
    } },
  });
}

/**
 * Continue a Legacy naming no legacy track: ask which, instead of rolling a
 * score of nothing (issue #331 X63). Posted in place of the move; nothing is
 * rolled or written. The move rolls each legacy track, so every track keeps
 * its button: a pick relays to the canonical GM ("legacy.pick" →
 * cardActions.applyLegacyTrackPick), which claims that track on the card
 * (`legacyRolled.<track>`) and posts the move once for it, as the roller.
 *
 * @param {{ narration?: string, actorId?: string|null,
 *   tracks: Array<{ track: string, label: string, ticks: number, cleared?: boolean }> }} opts
 */
async function postWhichLegacyCard({ narration, actorId = null, tracks }) {
  const buttons = tracks.map(t => {
    const boxes = Math.floor(Number(t.ticks ?? 0) / 4);
    return `<button type="button" class="sf-followup-btn" data-action="sf-which-legacy" data-track="${escapeChatHtml(t.track)}" `
      + `title="Roll this legacy track's progress">⚑ ${escapeChatHtml(t.label)} — ${boxes}/10 boxes${t.cleared ? " (cleared)" : ""}</button>`;
  }).join("");
  await ChatMessage.create({
    content: `<div class="sf-ptp-card"><strong>Continue a Legacy — which legacy track?</strong>`
      + `<p>Continue a Legacy rolls each legacy track, and this roll named none. Choose a track to roll — each can be rolled once from this card; nothing has been rolled yet.</p>`
      + `<div class="sf-milestone-suggest-row">${buttons}</div></div>`,
    // tracks: the offered tracks — a pick must be one of them and forwards
    // its label as forcedMoveTarget. actorId: the roller, the pick's speaker.
    flags: { [MODULE_ID]: {
      whichLegacyCard: true, narration: narration ?? null, actorId,
      tracks: tracks.map(t => ({ track: t.track, label: t.label })),
    } },
  });
}

// ── Finish an Expedition miss: recommit offer (play kit) ─────────────────────

async function postRecommitOfferCard(track, { resolutionId = null } = {}) {
  await ChatMessage.create({
    content: `<div class="sf-ptp-card"><strong>Expedition — recommit?</strong>`
      + `<p>The way to <strong>${escapeChatHtml(track.label ?? "your destination")}</strong> is lost to you — for now. `
      + `You may abandon the expedition (leave the track as it stands), or <em>recommit</em>: `
      + `roll both challenge dice, clear filled boxes equal to the lowest, and raise the expedition's rank by one.</p>`
      + `<div class="sf-milestone-suggest-row"><button type="button" class="sf-followup-btn" data-action="sf-recommit" `
      + `title="Roll challenge dice, clear the lowest die's boxes, raise the rank">🔁 Recommit to the Expedition</button></div></div>`,
    // `resolutionId`: the miss it is offered for — the recommit's `by` on the
    // session record (D12, RECORD-BY-GAPS).
    flags: { [MODULE_ID]: { recommitOfferCard: true, trackId: track.id, trackLabel: track.label ?? null,
      ...(typeof resolutionId === "string" && resolutionId ? { resolutionId } : {}) } },
  });
}

/**
 * GM-side: execute the recommit mechanics on an open expedition track — the
 * offer card's claim (cardActions.applyRecommitOffer, gmRelay
 * "expedition.recommit", issue #321 U20) runs it once per card.
 *
 * @param {string} trackId
 * @param {{ by?: Object|null }} [opts] — what made it, the session record's `by` (D12): the Finish an
 *   Expedition miss it was offered for (RECORD-BY-GAPS)
 * @returns {Promise<{ ok: boolean, reason?: "no-track"|"write-refused", why?: "finished"|"gone", name?: string|null }>}
 *   "write-refused": the track write failed and nothing changed; "no-track":
 *   the expedition is `finished` or `gone` (the offer's handler says which —
 *   cardActions.tellRecommitOutcome, issue #342 Z58)
 */
export async function performRecommit(trackId, { by = null } = {}) {
  let track = null;
  try {
    track = (await listProgressTracks()).find(t => t.id === trackId);
  } catch (err) {
    console.warn(`${MODULE_ID} | recommit: the tracks could not be read — nothing recommitted:`, err?.message ?? err);
    return { ok: false, reason: "write-refused" };
  }
  if (!track || track.completed) {
    console.warn(`${MODULE_ID} | recommit: track ${trackId} missing or already completed.`);
    return { ok: false, reason: "no-track", why: track ? "finished" : "gone", name: track?.label ?? null };
  }
  const dice = rollChallengeDice();
  const plan = planRecommit(track.ticks, track.rank, dice);
  try {
    await updateTrackFields(trackId, { ticks: plan.newTicks, rank: plan.newRank }, { by });
  } catch (err) {
    console.warn(`${MODULE_ID} | recommit failed — the track was not changed:`, err?.message ?? err);
    return { ok: false, reason: "write-refused" };
  }
  await ChatMessage.create({
    content: `<div class="sf-ptp-card"><strong>Recommitted: ${escapeChatHtml(track.label ?? "Expedition")}</strong>`
      + `<p>Challenge dice ${dice[0]}, ${dice[1]} — cleared <strong>${plan.clearedBoxes}</strong> box${plan.clearedBoxes === 1 ? "" : "es"} `
      + `(now ${Math.floor(plan.newTicks / 4)}/10) and the `
      + (recommitRankStays(plan, track.rank)
        ? `expedition's rank stays <strong>epic</strong> — it cannot rise further. `
        : `expedition hardens to <strong>${escapeChatHtml(plan.newRank)}</strong>. `)
      + `The journey continues.</p></div>`,
    flags: { [MODULE_ID]: { recommitCard: true, trackId, newRank: plan.newRank, newTicks: plan.newTicks } },
  }).catch(err => console.warn(`${MODULE_ID} | recommit card failed:`, err?.message ?? err));
  return { ok: true };
}

// ── Fulfill Your Vow / Forge a Bond miss: recommit offers (issue #330 D1) ──

async function postVowRecommitOfferCard({ vowName, itemId = null, actorId = null }) {
  await ChatMessage.create({
    content: `<div class="sf-ptp-card"><strong>Vow — recommit?</strong>`
      + `<p>A complication undoes <strong>${escapeChatHtml(vowName)}</strong>. `
      + `You may Forsake Your Vow, or <em>recommit</em>: roll both challenge dice, clear filled boxes equal to the lowest, `
      + `and raise the vow's rank by one.</p>`
      + `<div class="sf-milestone-suggest-row"><button type="button" class="sf-followup-btn" data-action="sf-vow-recommit" `
      + `title="Roll challenge dice, clear the lowest die's boxes, raise the vow's rank">🔁 Recommit to the Vow</button></div></div>`,
    flags: { [MODULE_ID]: { vowRecommitOfferCard: true, vowName, itemId, actorId } },
  }).catch(err => console.warn(`${MODULE_ID} | vow recommit offer card failed:`, err?.message ?? err));
}

async function postBondRecommitOfferCard(target, actorId = null) {
  await ChatMessage.create({
    content: `<div class="sf-ptp-card"><strong>Bond — recommit?</strong>`
      + `<p>A conflicting motivation stands between you and <strong>${escapeChatHtml(target.name ?? "your connection")}</strong>. `
      + `You may <em>recommit</em>: roll both challenge dice, clear filled boxes on the relationship track equal to the lowest, `
      + `and raise the connection's rank by one.</p>`
      + `<div class="sf-milestone-suggest-row"><button type="button" class="sf-followup-btn" data-action="sf-bond-recommit" `
      + `title="Roll challenge dice, clear the lowest die's boxes, raise the connection's rank">🔁 Recommit to the Bond</button></div></div>`,
    flags: { [MODULE_ID]: { bondRecommitOfferCard: true, hostId: target.__hostId, connectionName: target.name ?? null, actorId } },
  }).catch(err => console.warn(`${MODULE_ID} | bond recommit offer card failed:`, err?.message ?? err));
}

// Whether a recommit's rank step was clamped: the rank rises by one "if not
// already epic" — an epic track's card said its rank rose to epic (issue #336
// Y26). `fromRank` is the rank before, as planRecommit was given it.
function recommitRankStays(plan, fromRank) {
  return plan.newRank === "epic" && rankName(fromRank) === "epic";
}

/** The "Recommitted" card: the dice, the boxes cleared, the new rank (or that it stays epic). */
async function postRecommittedCard(label, dice, plan, what, fromRank, flags) {
  const rankLine = recommitRankStays(plan, fromRank)
    ? `the ${what} stays <strong>epic</strong> — it cannot rise further`
    : `the ${what} rises to <strong>${escapeChatHtml(plan.newRank)}</strong>`;
  await ChatMessage.create({
    content: `<div class="sf-ptp-card"><strong>Recommitted: ${escapeChatHtml(label)}</strong>`
      + `<p>Challenge dice ${dice[0]}, ${dice[1]} — cleared <strong>${plan.clearedBoxes}</strong> box${plan.clearedBoxes === 1 ? "" : "es"} `
      + `(now ${Math.floor(plan.newTicks / 4)}/10) and ${rankLine}.</p></div>`,
    flags: { [MODULE_ID]: { recommitCard: true, newRank: plan.newRank, newTicks: plan.newTicks, ...flags } },
  }).catch(err => console.warn(`${MODULE_ID} | recommit card failed:`, err?.message ?? err));
}

/**
 * The short card a recommit of a closed vow gets: nothing was recommitted.
 * A forsaken vow is said to be forsaken — the miss's offer itself invites
 * "Forsake Your Vow, or recommit", and the card called the forsaken vow
 * fulfilled (issue #345 AA51).
 */
async function postVowRecommitFulfilledCard(vowName, { forsaken = false } = {}) {
  const closed = forsaken ? "was forsaken" : "is already fulfilled";
  await ChatMessage.create({
    content: `<div class="sf-ptp-card"><strong>🔁 Recommit to the Vow</strong>`
      + `<p><strong>${escapeChatHtml(vowName ?? "That vow")}</strong> ${closed} — nothing was recommitted.</p></div>`,
    flags: { [MODULE_ID]: { vowRecommitFulfilledCard: true, vowName: vowName ?? null, forsaken: forsaken === true } },
  }).catch(err => console.warn(`${MODULE_ID} | vow recommit: the fulfilled-vow card failed:`, err?.message ?? err));
}

/**
 * GM-side: recommit to a vow after a Fulfill Your Vow miss (issue #330 D1) —
 * the offer card's claim (cardActions.applyVowRecommitOffer, gmRelay
 * "vow.recommit") runs it once per card. Rolls the challenge dice once and
 * writes the plan to every open copy of the roller's vow (by its vowId — a
 * shared vow is one vow) and to its journal twin, the rank stepped once,
 * never past epic. The roller's copy is written first: refused, nothing
 * changed. A vow fulfilled since the offer posted — a later roll, a
 * crewmate's fulfilment, the sheet — is refused (`vow-completed`, a short
 * card): a fulfilled vow's track never moves (issue #331 X20's rule), and the
 * press lowered it and raised its rank on every copy (issue #335 Y10). Its
 * move cannot be burned or improved (a progress roll), so nothing else
 * retires the offer.
 *
 * @param {{ vowName?: string|null, itemId?: string|null, actorId?: string|null }} vow
 * @returns {Promise<{ ok: boolean, reason?: "no-vow"|"vow-completed"|"write-refused" }>}
 */
export async function performVowRecommit({ vowName = null, itemId = null, actorId = null } = {}) {
  // The vow the miss scored, and nothing by a guess (issue #336 Y25): the
  // Item by its id or the roller's exact-name vow (`ownOnly` — the sole open
  // Item rung rewrote the crew's one open vow for a journal-only vow's miss),
  // and the journal twin by its id or the vow's name (`byNameOnly` — the sole
  // open journal vow was cleared and raised beside an Item that has no twin,
  // W44's rule for finishVow). With no Item, the journal vow recommits from
  // its own ticks.
  const { primary, copies } = resolveVowItemCopies(vowName, { actorId, itemId, ownOnly: true });
  if (primary?.item?.system?.completed === true) {
    const forsaken = primary.item.flags?.[MODULE_ID]?.forsaken === true;
    console.warn(`${MODULE_ID} | vow recommit: "${primary.item.name ?? vowName ?? "?"}" is ${forsaken ? "forsaken" : "fulfilled"} — nothing recommitted.`);
    await postVowRecommitFulfilledCard(primary.item.name ?? vowName, { forsaken });
    return { ok: false, reason: "vow-completed" };
  }
  let twin = null;
  try {
    const openVows = (await listProgressTracks()).filter(t => t.type === "vow" && !t.completed);
    const twinName = primary?.item?.name ?? vowName;
    twin = (itemId ? openVows.find(t => t.id === itemId) : null)
      ?? (twinName ? selectVowTrack(openVows, twinName, { byNameOnly: true }) : null);
  } catch (err) {
    console.warn(`${MODULE_ID} | vow recommit: the progress tracks could not be read:`, err?.message ?? err);
  }
  if (!primary && !twin) {
    console.warn(`${MODULE_ID} | vow recommit: no open vow "${vowName ?? "?"}" — nothing recommitted.`);
    return { ok: false, reason: "no-vow" };
  }
  const ticks = primary ? Number(primary.item.system?.current ?? 0) : Number(twin.ticks ?? 0);
  const rank  = rankName(primary ? primary.item.system?.rank : twin.rank);
  const dice  = rollChallengeDice();
  const plan  = planRecommit(ticks, rank, dice);
  const next  = { ticks: plan.newTicks, rank: plan.newRank };
  if (primary) {
    const first = await setVowItemTrack(primary.actor, primary.item.id, next);
    if (!first.ok) return { ok: false, reason: "write-refused" };
    for (const { actor, item } of copies) {
      if (item.id === primary.item.id && actor?.id === primary.actor?.id) continue;
      if (item.system?.completed === true) continue;   // a fulfilled copy's track never moves
      const res = await setVowItemTrack(actor, item.id, next);
      if (!res.ok) console.warn(`${MODULE_ID} | vow recommit: ${actor?.name ?? "a"} copy was not changed (${res.reason}).`);
    }
  }
  if (twin) {
    try {
      await updateTrackFields(twin.id, next);
    } catch (err) {
      if (!primary) {
        console.warn(`${MODULE_ID} | vow recommit failed — the track was not changed:`, err?.message ?? err);
        return { ok: false, reason: "write-refused" };
      }
      console.warn(`${MODULE_ID} | vow recommit: the vow's journal track was not changed:`, err?.message ?? err);
    }
  }
  await postRecommittedCard(primary?.item?.name ?? twin?.label ?? vowName ?? "Vow", dice, plan, "vow's rank", rank,
    { vowName: primary?.item?.name ?? twin?.label ?? vowName ?? null });
  return { ok: true };
}

/**
 * GM-side: recommit to a bond after a Forge a Bond miss (issue #330 D1) —
 * cardActions.applyBondRecommitOffer, gmRelay "bond.recommit". The record's
 * relationship track and rank change, written through to every PC's bond
 * Item (setBondItemTicks / setBondItemRank — BOND-ITEM-MIRROR).
 *
 * @param {{ hostId?: string|null }} bond
 * @returns {Promise<{ ok: boolean, reason?: "no-connection"|"write-refused", why?: "gone"|"lost"|"bonded", name?: string|null }>}
 *   "no-connection": the connection is `gone`, `lost` or `bonded` since the
 *   miss (the offer's handler says which — cardActions.tellRecommitOutcome,
 *   issue #342 Z58)
 */
export async function performBondRecommit({ hostId = null } = {}) {
  const conn   = await import("./entities/connection.js");
  const record = hostId ? conn.getConnection(hostId) : null;
  if (!record || record.active === false || record.bonded) {
    console.warn(`${MODULE_ID} | bond recommit: connection ${hostId ?? "?"} is gone, lost or bonded — nothing recommitted.`);
    return { ok: false, reason: "no-connection",
      why: !record ? "gone" : record.active === false ? "lost" : "bonded", name: record?.name ?? null };
  }
  const dice = rollChallengeDice();
  const plan = planRecommit(Number(record.relationshipTicks ?? 0), rankName(record.rank), dice);
  try {
    await conn.updateConnection(hostId, { relationshipTicks: plan.newTicks, rank: plan.newRank });
  } catch (err) {
    console.warn(`${MODULE_ID} | bond recommit failed — the connection was not changed:`, err?.message ?? err);
    return { ok: false, reason: "write-refused" };
  }
  const keys = { connectionId: record._id ?? hostId, name: record.name ?? null };
  await setBondItemTicks(keys, plan.newTicks).catch(err =>
    console.warn(`${MODULE_ID} | bond recommit: bond item ticks mirror failed:`, err?.message ?? err));
  await setBondItemRank(keys, plan.newRank).catch(err =>
    console.warn(`${MODULE_ID} | bond recommit: bond item rank mirror failed:`, err?.message ?? err));
  await conn.addHistoryEntry(hostId, `Recommitted after a failed Forge a Bond — ${plan.clearedBoxes} box${plan.clearedBoxes === 1 ? "" : "es"} cleared, rank now ${plan.newRank}.`)
    .catch(err => console.warn(`${MODULE_ID} | bond recommit: history entry failed:`, err?.message ?? err));
  await postRecommittedCard(record.name ?? "Connection", dice, plan, "connection's rank", record.rank, { hostId });
  return { ok: true };
}

// Wire the recommit button. A click relays to the canonical GM
// ("expedition.recommit" → cardActions.applyRecommitOffer), which claims the
// GM-authored offer card (`recommitted`) before recommitting: once, whoever
// presses and however often the card re-renders (issue #321 U20 — a local
// disable re-armed on every other client and on a re-render). A click that is
// not delivered re-arms the button.
// The recommit offers and the GM action each one relays: an expedition's,
// and a vow's or a bond's (issue #330 D1).
const RECOMMIT_OFFERS = [
  { flag: "recommitOfferCard",     action: "sf-recommit",      kind: "expedition.recommit" },
  { flag: "vowRecommitOfferCard",  action: "sf-vow-recommit",  kind: "vow.recommit" },
  { flag: "bondRecommitOfferCard", action: "sf-bond-recommit", kind: "bond.recommit" },
];

function registerRecommitHook() {
  if (registerRecommitHook._installed) return;
  registerRecommitHook._installed = true;
  onChatMessageRender((message, root) => {
    const f = message?.flags?.[MODULE_ID];
    const offer = f ? RECOMMIT_OFFERS.find(o => f[o.flag]) : null;
    if (!offer) return;
    const btn = root.querySelector(`[data-action="${offer.action}"]`);
    if (!btn) return;
    if (liveCardFlags(message)?.recommitted) {
      btn.disabled = true;
      return;
    }
    // A bond's offer whose NPC had their card deleted since (the delete's
    // stamp — cardActions.retireBondRecommitOffersFor): retired on every
    // client and render, and says why (issue #364
    // PAYOFF-CARD-DEEPEN-DELETED-NPC).
    if (liveCardFlags(message)?.offerRetired) {
      btn.disabled = true;
      btn.title = `${f.connectionName ?? "This connection"}'s card was deleted — there is no bond to recommit to`;
      return;
    }
    const fresh = btn.cloneNode(true);
    btn.replaceWith(fresh);
    fresh.addEventListener("click", async (event) => {
      event.preventDefault(); event.stopPropagation();
      fresh.disabled = true;
      await relayCardAction({
        kind:       offer.kind,
        payload:    { messageId: message?.id ?? null },
        isResolved: () => !!liveCardFlags(message)?.recommitted,
        restore:    () => { fresh.disabled = false; },
      });
    });
  });
}

const LEGACY_LABELS = { discoveries: "Discoveries", quests: "Quests", bonds: "Bonds" };

/**
 * Add ticks to a legacy track on campaignState, creating the entry if absent.
 * Mutates in place; the caller (or its pipeline) persists campaignState. The
 * arithmetic is moves/legacyTracks.js markLegacyTrack: filling the tenth box
 * clears the track, which starts again with the overflow and counts the
 * cycle (`cycles`, `cleared`) — it used to cap at 40 ticks, so every later
 * mark was lost and no XP followed (issue #316 T02).
 *
 * Newly FILLED boxes award XP — 2 per box, 1 once the track has been cleared
 * (play kit rule 1.12), each box at the rate of the cycle it filled in — to
 * every player character (legacy tracks are shared crew tracks in this
 * module, like the shared supply), with a chat note. The award is owed by
 * the copy the ticks were marked on and paid once the write that saves that
 * copy has landed (payDeferredLegacyXp — persistResolution's write for the
 * move pipeline's working copy, bond.apply's and writeLegacyTicks' own): it
 * was paid at the mark, so a refused persist awarded XP for ticks never
 * saved (issue #326 W52). LEGACY-XP-DEAD fix: ticks used to accrue here with
 * no XP ever awarded — the awarding path (persistResolution.markLegacyProgress)
 * required a consequence field no resolver set. `awardXp: false` owes
 * nothing: the caller awards it itself.
 *
 * @returns {{ boxes: number, xp: number, cleared: boolean }} the boxes this
 *   mark filled, the XP they earn (per character) and whether it cleared the
 *   track
 */
export function addLegacyTicks(campaignState, key, ticks, { awardXp = true } = {}) {
  campaignState.legacyTracks ??= {};
  const before = legacyProgress(campaignState.legacyTracks[key]);
  // Recorded by the copy: its persist applies the marks to the stored track
  // (LEGACY-SHEET-DECREASE).
  const marked = markLegacyOnCopy(campaignState, key, ticks);
  noteUnsavedOnCopy(campaignState, { step: "legacy", track: key, ticks });
  if (awardXp && legacyProgress(marked.track) > before) {
    // Once the copy is saved, every PC's sheet shows the mark — and the XP a
    // filled box earns (issue #326 D3). A PC whose sheet write is refused is
    // told to the GMs, with a Retry for that sheet alone (issue #309 N06).
    // The copy's writer says which move marked it (`cause`, `creditedTo` —
    // persistResolution, bond.apply): the mark is that move's on the record
    // (LEGACY-MARK-REACHES-NO-VIEW).
    deferLegacyXp(campaignState, async ({ cause = null, creditedTo = null } = {}) => {
      const failed = await payLegacyMark(key, marked.boxes, marked.xp, { clearedNow: marked.cleared, cause, creditedTo });
      if (failed.length) await postPayoffFailureCard({ source: "legacyXp", failures: failed });
    });
  }
  return { boxes: marked.boxes, xp: marked.xp, cleared: marked.cleared };
}

// What a working copy holds that only the write saving it puts in the world —
// the move pipeline's legacy marks, an arrival, a site reveal, an uncharted
// destination's record (issue #362 AC49) — as payoff steps, by the copy
// (issue #331 X18). Read when persistResolution's write is refused: the GMs'
// card lists them, and its Retry applies each alone.
const UNSAVED_ON_COPY = new WeakMap();

function noteUnsavedOnCopy(campaignState, step) {
  if (!campaignState || typeof campaignState !== "object" || !step) return;
  const steps = UNSAVED_ON_COPY.get(campaignState) ?? [];
  steps.push(step);
  UNSAVED_ON_COPY.set(campaignState, steps);
}

/**
 * A write of persistResolution's was refused. The move's record — its one
 * campaignState write: the working copy's legacy marks, arrival, site reveal
 * and uncharted destination's record never reached the world. The roller's
 * meters — the Actor write before it (issue #336 Y16): written apart, so the
 * record was still saved unless it was refused as well (`recordSaved`). The
 * move's suffer-choice card likewise (ERROR-TEXT-BLAMES-KEY — its refusal was swallowed, the cost
 * never paid). Tell the GM running the pipeline which (not the API key — the
 * move resolved), and put each owed step on the GMs' payoff failure card,
 * whose Retry applies it alone (issue #331 X18; the #306 R04 / #315 S08 /
 * #326 W52 rule).
 *
 * @param {Object} campaignState — the pipeline's working copy
 * @param {{ actorId?: string|null, moveName?: string|null, error?: string,
 *   recordSaved?: boolean, meterFailures?: Array<Object>, cardFailures?: Array<Object> }} ctx —
 *   persistResolution's refused meter steps and its refused choice card's step
 */
async function reportUnsavedMoveRecord(campaignState, { actorId = null, moveName = null, error = "", recordSaved = false, meterFailures = [], cardFailures = [] } = {}) {
  const copySteps = recordSaved ? [] : (UNSAVED_ON_COPY.get(campaignState) ?? []).map(step => ({ ...step, reason: "refused", error }));
  UNSAVED_ON_COPY.delete(campaignState);
  const meters = Array.isArray(meterFailures) ? meterFailures : [];
  const cards  = Array.isArray(cardFailures) ? cardFailures : [];
  const failures = [...meters, ...cards, ...copySteps];
  const move  = moveName ? `${moveName}'s` : "the move's";
  // What of the roller's the world refused beside the record, by cause.
  const parts = [...(meters.length ? ["meters"] : []), ...(cards.length ? ["choice card"] : [])];
  const whose = `${game.actors?.get?.(actorId)?.name ?? "the roller"}'s ${parts.join(" or ")}`;
  const what  = recordSaved
    ? `${whose} from ${moveName ?? "the move"} — the rest of the move was saved. ${meters.length ? "They are" : "It is"} on the GMs' card, with a Retry.`
    : parts.length
      ? `${move} record, nor ${whose}. What it changed is on the GMs' card, with a Retry.`
      : `${move} record — the roller's meters stand. `
        + (failures.length ? "What it marked is on the GMs' card, with a Retry." : "Nothing else it changed needs a Retry.");
  ui.notifications?.error?.(`Starforged Companion: the world did not save ${what}`);
  if (!failures.length) return;
  await postPayoffFailureCard({ source: "persist", actorId, failures }).catch(err =>
    console.warn(`${MODULE_ID} | the move record's failure card failed:`, err?.message ?? err));
}

/**
 * Pay the legacy-box XP a saved working copy owes (addLegacyTicks). Call
 * once the write that saved its ticks has landed; reports, never throws.
 * Exported for bond.apply (src/moves/bondCommand.js).
 *
 * @param {Object} campaignState — the copy the ticks were marked on
 * @param {{ cause?: Object|null, creditedTo?: string|null }} [mark] — the move that marked them, and its roller
 * @returns {Promise<void>}
 */
export async function awardSavedLegacyXp(campaignState, mark = {}) {
  try {
    await payDeferredLegacyXp(campaignState, mark);
  } catch (err) {
    console.warn(`${MODULE_ID} | legacy XP award failed:`, err?.message ?? err);
  }
}

/**
 * Mark a legacy track and save it at once — a payoff outside the move
 * pipeline (a vow fulfilled or a bond forged on the sheet, a payoff Retry).
 * Written on a copy: get() returns the cached value, which a refused write
 * must leave as it was (rules/foundry-api.md). The XP of a box it fills is
 * awarded only once the write has landed — it was awarded first, so a refused
 * write paid XP for ticks that were never saved (issue #306 R04).
 *
 * @param {"quests"|"bonds"|"discoveries"} key
 * @param {number} ticks
 * @param {{ cause?: Object|null, creditedTo?: string|null }} [mark] — the move that made it and its
 *   roller: the mark is that move's on the session record (payLegacyMark)
 * @returns {Promise<Array<Object>>} the box XP awards that did not land
 *   (awardLegacyBoxXP) — the ticks did; rejects when the world refuses the
 *   legacy write itself
 */
async function writeLegacyTicks(key, ticks, { cause = null, creditedTo = null } = {}) {
  // On the client's campaignState write chain (CAMPSTATE-CHAIN-REST).
  let marked;
  await serialiseCampaignStateWrite(async () => {
    const stored = game.settings.get(MODULE_ID, "campaignState") ?? {};
    const cs = { ...stored, legacyTracks: foundry.utils.deepClone(stored.legacyTracks ?? {}) };
    const mark = addLegacyTicks(cs, key, ticks, { awardXp: false });
    await game.settings.set(MODULE_ID, "campaignState", cs);
    marked = mark;
  }, "legacy ticks");
  return payLegacyMark(key, marked.boxes, marked.xp, { clearedNow: marked.cleared, cause, creditedTo });
}

/**
 * A saved legacy mark reaches every player character's sheet — or `pcs`, a
 * Retry's — and the earned-XP note posts once any sheet shows a filled box
 * (issue #326 D3). The shared track is canonical; each PC's Starforged sheet
 * mirrors it (`system.legacies.<track>`, src/multiplayer/sharedLegacies.js),
 * where the sheet derives and spends the XP — the module wrote the XP to
 * `system.xp`, a field that sheet does not have. Each sheet stands alone: a
 * refused write is returned as a failed step (`xp`, its PC and the XP the
 * box earned), which the payoff puts on the GMs' failure card, whose Retry
 * mirrors that PC's sheet alone — never the ticks again (issue #309 N06).
 *
 * @param {"quests"|"bonds"|"discoveries"} key
 * @param {number} boxes — newly filled boxes (0: a mark that filled none)
 * @param {number} xp — per PC
 * @param {{ pcs?: Actor[]|null, clearedNow?: boolean, cause?: Object|null, creditedTo?: string|null }} [opts] — a Retry's PC;
 *   every PC when absent. `clearedNow`: this mark filled the tenth box, so
 *   the note says the track has cleared and started again. `cause`: the move
 *   that made the mark (record/sheetWatch.js recordCause), and `creditedTo`
 *   its roller — the mark is that move's on the roller's sheet write and the
 *   mirror's on the others', so the session record tells it once
 *   (LEGACY-MARK-REACHES-NO-VIEW: every write was the mirror's, and no view
 *   showed it); a Retry of one sheet's refused write is the mirror's
 * @returns {Promise<Array<{ step: "xp", pcId: string|null, xp: number, track: string, boxes: number, reason: string, error: string }>>}
 */
async function payLegacyMark(key, boxes, xp, { pcs = null, clearedNow = false, cause = null, creditedTo = null } = {}) {
  const { written, failed: refused } = await mirrorLegacyToSheets(key, { pcs, cause, creditedTo });
  const failed = refused.map(({ actor, error }) =>
    ({ step: "xp", pcId: actor?.id ?? null, xp, track: key, boxes, reason: "refused", error }));
  if (boxes <= 0 || !written.length) return failed;
  const label = LEGACY_LABELS[key] ?? key;
  // Named when not every PC was given it: a Retry's PC, or the PCs whose
  // sheets took it beside a refused one.
  const who = pcs || failed.length
    ? written.map(a => escapeChatHtml(a?.name ?? "")).filter(Boolean)
    : [];
  const clearedNote = clearedNow
    ? ` The track is filled and cleared — it starts again from its first box, and each box earns 1 XP from now on.`
    : "";
  await ChatMessage.create({
    content: `<div class="sf-ptp-card"><strong>${escapeChatHtml(label)} legacy — box filled</strong><p>+${xp} XP earned${who.length ? ` by ${who.join(", ")}` : ""} (${boxes} box${boxes === 1 ? "" : "es"} filled).${clearedNote} It shows on the character sheet&rsquo;s Legacies tab &mdash; spend it there on new assets or upgrades (Earn Experience).</p></div>`,
    flags:   { [MODULE_ID]: { legacyXpCard: true, track: key, boxes, xp, ...(clearedNow ? { cleared: true } : {}) } },
  }).catch(err => console.warn(`${MODULE_ID} | legacy XP card failed:`, err?.message ?? err));
  return failed;
}

/** Feedback for a Make a Discovery / Confront Chaos legacy mark. */
async function postLegacyMarkCard(track, ticks) {
  const label = LEGACY_LABELS[track] ?? track;
  try {
    await ChatMessage.create({
      content: `<div class="sf-ptp-card"><strong>${escapeChatHtml(label)} legacy</strong><p>Marked ${ticks} tick${ticks === 1 ? "" : "s"} on your ${escapeChatHtml(String(label).toLowerCase())} legacy track.</p></div>`,
      flags:   { [MODULE_ID]: { legacyMarkCard: true, track, ticks } },
    });
  } catch (err) {
    console.warn(`${MODULE_ID} | postLegacyMarkCard: chat post failed:`, err?.message ?? err);
  }
}

/**
 * Tell a player with no character of their own that their move was not rolled
 * (issue #326 D8) — or, for a `!ptp` (`price`), that its price was not applied
 * (issue #337 Y43): whispered to the author (and the GMs), flagged so it never
 * reads as narration. A GM's press that posted the player's own line again
 * names who typed it (`lineAuthorId` — cardActions applyCardRollerFollowup):
 * that player is told too (issue #362 AC74).
 *
 * @param {ChatMessage} message — the player's narration, or their `!ptp`
 * @param {{ price?: boolean }} [opts]
 * @returns {Promise<void>}
 */
async function postNoCharacterNotice(message, { price = false } = {}) {
  const authorId = messageAuthorId(message);
  const typist   = message?.author?.isGM === true && typeof message?.flags?.[MODULE_ID]?.lineAuthorId === "string"
    ? message.flags[MODULE_ID].lineAuthorId : null;
  const whisper  = [...new Set([authorId, typist, ...gmUserIds()].filter(Boolean))];
  const body = price
    ? `<strong>No character to pay the price</strong><p>You don&rsquo;t have a character of your own yet, so this price was not applied &mdash; another player&rsquo;s character can&rsquo;t pay it for you. Ask the GM to assign you a character (or set one as yours under User Configuration), then try again.</p>`
    : `<strong>No character to roll for</strong><p>You don&rsquo;t have a character of your own yet, so this move was not rolled &mdash; another player&rsquo;s character can&rsquo;t make it for you. Ask the GM to assign you a character (or set one as yours under User Configuration), then try again.</p>`;
  await ChatMessage.create({
    content: `<div class="sf-ptp-card">${body}</div>`,
    whisper,
    flags: { [MODULE_ID]: { noCharacterNotice: true } },
  });
}

/**
 * Feedback for a scene-challenge move (issue #338 D2): the progress it marked
 * on the challenge and what its clock did — or why nothing changed. A full
 * track or clock says the scene is due to finish ("When the scene challenge
 * tension clock or progress track is filled … Finish the Scene").
 *
 * @param {{ track: Object|null, marked?: number, clock?: Object|null, reason?: string }} scored
 */
async function postSceneChallengeCard({ track, marked = 0, clock = null, reason = null }) {
  let body;
  if (!track) {
    body = `<p>Nothing was marked: ${escapeChatHtml(reason ?? "no scene challenge matched")}.</p>`;
  } else {
    const label = escapeChatHtml(track.label ?? "Scene challenge");
    const boxes = Math.floor(Number(track.ticks ?? 0) / 4);
    const parts = [];
    if (marked) parts.push(`progress marked ${marked === 1 ? "once" : "twice"} (${boxes}/10 boxes)`);
    const changed = clock?.changed ?? 0;
    if (changed) {
      const n = Math.abs(changed);
      parts.push(`its danger clock ${changed > 0 ? "fills" : "is rewound"} ${n === 1 ? "a segment" : `${n} segments`} (${clock.filled}/${clock.segments})`);
    }
    const full = [];
    if (Number(track.ticks ?? 0) >= 40) full.push("its progress track is full");
    if (clock && clock.filled >= clock.segments) full.push("its danger clock is full");
    body = `<p><strong>${label}</strong> — ${parts.join("; ")}.</p>`
      + (full.length ? `<p>${full.join(" and ").replace(/^./, c => c.toUpperCase())}: the scene is due to end — <strong>Finish the Scene</strong> (its ⬡ Progress Roll in the Progress Tracks panel).</p>` : "");
  }
  try {
    await ChatMessage.create({
      content: `<div class="sf-ptp-card"><strong>⬡ Scene challenge</strong>${body}</div>`,
      flags:   { [MODULE_ID]: { sceneChallengeCard: true, trackId: track?.id ?? null } },
    });
  } catch (err) {
    console.warn(`${MODULE_ID} | postSceneChallengeCard: chat post failed:`, err?.message ?? err);
  }
}

/** Feedback for Finish the Scene — the challenge finished, its clock retired (issue #326 D6). */
async function postSceneFinishCard(track) {
  const label = escapeChatHtml(track?.label ?? "Scene challenge");
  const clock = track?.tensionClockId ? " Its danger clock is retired." : "";
  try {
    await ChatMessage.create({
      content: `<div class="sf-ptp-card"><strong>Scene finished</strong><p><strong>${label}</strong> is concluded.${clock}</p></div>`,
      flags:   { [MODULE_ID]: { sceneFinishCard: true, trackId: track?.id ?? null } },
    });
  } catch (err) {
    console.warn(`${MODULE_ID} | postSceneFinishCard: chat post failed:`, err?.message ?? err);
  }
}

/** Feedback for Finish an Expedition — track completed + legacy reward. */
async function postExpeditionFinishCard({ track, legacyTicks }) {
  const label = escapeChatHtml(track?.label ?? "Expedition");
  const reward = legacyTicks > 0
    ? `Marked ${legacyTicks} tick${legacyTicks === 1 ? "" : "s"} on your Discoveries legacy track.`
    : `No legacy reward (a weak hit on a troublesome expedition).`;
  try {
    await ChatMessage.create({
      content: `<div class="sf-ptp-card"><strong>Expedition complete</strong><p><strong>${label}</strong> is finished. ${reward}</p></div>`,
      flags:   { [MODULE_ID]: { expeditionFinishCard: true, legacyTicks } },
    });
  } catch (err) {
    console.warn(`${MODULE_ID} | postExpeditionFinishCard: chat post failed:`, err?.message ?? err);
  }
}

// ── Combat threshold (#241): offer Enter the Fray vs. a way out ──────────────

async function postCombatThresholdCard({ label, suggestedRank, vows = [], position = null, actorId = null, resolutionId = null }) {
  try {
    const card = await ChatMessage.create({
      content: buildCombatThresholdHtml({ label, suggestedRank, vows, position }),
      // position/actorId: Enter the Fray's own outcome position (in control on
      // a strong hit, bad spot on a miss) rides here — the combat track doesn't
      // exist yet when the consequence fires, so createCombatTrackFromThreshold
      // applies it at creation. The weak-hit choose-one stashes its pick into
      // the same flag (sufferDialog combat-position executor).
      // resolutionId: the Enter the Fray this card answers — an upgrade of its
      // result (Burn Momentum / Improve Result) changes the position here while
      // the card still waits (stashPositionOnThresholdCard).
      flags:   { [MODULE_ID]: { combatThresholdCard: true, label: label ?? null, position, actorId, resolutionId } },
    });
    // The fight is offered: on the session record (issue #382), by the move it answers.
    if (card) {
      recordEvent("fight.offered", {
        who: { actor: actorId ?? null }, ref: { res: resolutionId ?? null, card: card.id ?? null },
        d: { label: label ?? "", suggestedRank: suggestedRank ?? null },
      });
    }
  } catch (err) {
    console.warn(`${MODULE_ID} | postCombatThresholdCard: chat post failed:`, err?.message ?? err);
  }
}

// GM-side: create (or resume) the combat track from a threshold choice, carrying
// the chosen rank, objective, the vow it serves — by its id across copies and
// its name (SCENE-VOW-THRESHOLD-LINK-BY-NAME) — and Enter the Fray's carried
// opening position. Reuses applyCombatProgress so a double-click resumes the
// same fight instead of duplicating it. Exported so Quench can drive it.
export async function createCombatTrackFromThreshold({ label, rank, vowName, vowId = null, objective, position = null, actorId = null }) {
  const result = await applyCombatProgress(
    {
      moveTarget:    label ?? "the enemy",
      combatRank:    rank,
      markCount:     0,
      objective:     objective || null,
      linkedVowName: vowName || null,
      linkedVowId:   vowId || null,
      beginsFight:   true,    // a new foe is a new fight, whatever else is open (issue #321 U16)
    },
    {
      listTracks:   () => listProgressTracks(),
      // Made by Enter the Fray's commit (the session record's `by`, D12).
      createTrack:  (data) => addProgressTrack(data, { by: { move: "enter_the_fray", res: null } }),
      markProgress: (id) => markProgressById(id, 1, { by: { move: "enter_the_fray", res: null } }),
    },
  );
  if (result?.track) {
    // The threshold's roller rides onto the card: its ⚔ Battle instead is
    // their move (issue #335 Y11).
    await postCombatTrackCard(result, { actorId }).catch(err =>
      console.warn(`${MODULE_ID} | combat track card failed:`, err?.message ?? err));
    await enterCombatTracker(result.track.id, getPlayerActors()).catch(err =>
      console.warn(`${MODULE_ID} | combat tracker open failed:`, err?.message ?? err));
    if (position === "in_control" || position === "bad_spot") {
      const actor = (actorId ? game.actors?.get(actorId) : null) ?? getPlayerActors()[0] ?? null;
      await applyCombatPositionToTrack(result.track.id, position, actor).catch(err =>
        console.warn(`${MODULE_ID} | threshold position apply failed:`, err?.message ?? err));
    }
  }
  return result;
}

// Wire the threshold card's buttons. One choice per card, claimed on the
// canonical GM (relayed "combat.threshold" → cardActions.applyCombatThresholdChoice,
// issue #329 X06): Enter the Fray creates the fight's track, Find another way
// posts the way-out card. A card already taken renders both disabled; a press
// that is not delivered (no GM) re-arms them. The presser's rank, vow and
// objective ride the relay; the label, carried position and roller are the
// card's own.
function registerCombatThresholdHook() {
  if (registerCombatThresholdHook._installed) return;
  registerCombatThresholdHook._installed = true;
  onChatMessageRender((message, root) => {
    if (!message?.flags?.[MODULE_ID]?.combatThresholdCard) return;
    const found = [["sf-enter-fray", "fray"], ["sf-way-out", "wayOut"]]
      .map(([action, choice]) => ({ btn: root.querySelector(`[data-action="${action}"]`), choice }))
      .filter(x => x.btn);
    if (!found.length) return;
    if (liveCardFlags(message)?.thresholdTaken) {
      for (const { btn } of found) btn.disabled = true;
      return;
    }
    const wired = found.map(({ btn, choice }) => {
      const fresh = btn.cloneNode(true);
      btn.replaceWith(fresh);
      return { btn: fresh, choice };
    });
    const buttons = wired.map(w => w.btn);
    for (const { btn, choice } of wired) {
      btn.addEventListener("click", async (event) => {
        event.preventDefault(); event.stopPropagation();
        // The vow chosen: by its id on a card that offers each vow by it
        // (its option names it, `data-vow-name`), else by the name a card
        // posted before offers (SCENE-VOW-THRESHOLD-LINK-BY-NAME).
        const vowSelect = root.querySelector('.sf-threshold-vow');
        const vowValue  = vowSelect?.value || "";
        const vowOption = vowValue ? [...(vowSelect?.querySelectorAll('option') ?? [])].find(o => o.value === vowValue) ?? null : null;
        const vowNamed  = vowOption?.dataset?.vowName ?? null;
        const input = {
          rank:      root.querySelector('.sf-threshold-rank')?.value
                     || root.querySelector('.sf-combat-threshold')?.dataset?.suggestedRank,
          vowId:     vowNamed ? vowValue : "",
          vowName:   vowNamed || vowValue,
          objective: root.querySelector('.sf-threshold-objective')?.value || "",
        };
        for (const b of buttons) b.disabled = true;
        await relayCardAction({
          kind:       "combat.threshold",
          payload:    { messageId: message?.id ?? null, choice, ...input },
          isResolved: () => !!liveCardFlags(message)?.thresholdTaken,
          restore:    () => { for (const b of buttons) b.disabled = false; },
        });
      });
    }
  });
}

// Wire the way-out card's off-ramp buttons: each rolls the matching forced
// move (Face Danger / Compel / Secure an Advantage) so choosing an exit rolls
// it instead of leaving the player to retype the move. The pick relays to the
// canonical GM, which posts it as the card's roller — the threshold card's,
// whose player or a GM may press it; the clicker's PC on a card with none
// (issue #335 Y11).
function registerWayOutHook() {
  if (registerWayOutHook._installed) return;
  registerWayOutHook._installed = true;
  onChatMessageRender((message, root) => {
    if (!message?.flags?.[MODULE_ID]?.wayOutCard) return;
    const buttons = () => root.querySelectorAll('[data-action="sf-way-out-move"]');
    // One off-ramp per card, claimed on the canonical GM (`wayOutTaken`,
    // cardActions.applyWayOutPick): disabled only in the clicker's DOM, a
    // re-render rolled the off-ramp again (issue #325 W11).
    if (liveCardFlags(message)?.wayOutTaken) {
      buttons().forEach(b => { b.disabled = true; });
      return;
    }
    for (const btn of buttons()) {
      const fresh = btn.cloneNode(true);
      btn.replaceWith(fresh);
      fresh.addEventListener("click", async (event) => {
        event.preventDefault(); event.stopPropagation();
        const move = WAY_OUT_MOVES.find(m => m.moveId === fresh.dataset.moveId);
        if (!move) {
          console.warn(`${MODULE_ID} | way-out: unknown move id "${fresh.dataset.moveId}"`);
          return;
        }
        buttons().forEach(b => { b.disabled = true; });
        await relayCardAction({
          kind:       "wayOut.pick",
          payload:    { messageId: message?.id ?? null, moveId: move.moveId, actorId: clickerActorId() },
          isResolved: () => !!liveCardFlags(message)?.wayOutTaken,
          restore:    () => buttons().forEach(b => { b.disabled = false; }),
        });
      });
    }
  });
}

// ── Won-fight vow milestone (#241): surface the vow the fight served ─────────

// Exported for unit testing.
export async function postFightVowMilestoneCard(vowName, marks, actorId = null, { vowId: linkedId = null, resolutionId = null } = {}) {
  // The linked vow's rank + connection link — read from the vow the card's
  // buttons will act on: the roller's own (resolveVowItemCopies; the milestone
  // button marks resolveVowHolderActor's). The first PC's same-named vow used
  // to supply them, so 🤝 Deepen could name another PC's connection (issue
  // #301 B02). Open vows only, as before. A fight linked by the vow's id
  // finds it by that id, whatever it is named now (issue #362 AC46).
  const linked = linkedId ? fightCardVow({ vowId: linkedId, actorId }) : null;
  // By name, only a vow the name names (exactly, or as whole words): the
  // ladder's sole-open-vow rung built the card of a vow deleted since on the
  // table's only other open vow, its id and all (issue #364
  // NO-VOW-ID-CARD-MARKS-WRONG-VOW). With no vow found the card has its name
  // alone, and its ⚑ asks which vow advances.
  const primary = linked ? null : namedVowCopies(vowName, actorId).primary;
  const item = linked ? (linked.state === "open" ? linked.item : null)
    : (primary?.item?.system?.completed === true ? null : (primary?.item ?? null));
  const vowRank        = item?.system?.rank ?? null;
  // Named as its copies are found (vowCopyId: the flag, else the Item's own
  // id): from the flag alone, a sheet vow whose stamp never landed carried
  // null, so 🤝 Deepen's once-only record found the vow by its name only and
  // a rename allowed a second deepen (known-issues
  // FIGHT-PAYOFF-CARD-VOWID-FLAG-ONLY). A fight linked by id keeps it when its
  // vow is fulfilled or gone (issue #364 NO-VOW-ID-CARD-MARKS-WRONG-VOW).
  const vowId          = vowCopyId(item) ?? (linked ? linkedId : null);
  const connectionName = item?.flags?.[MODULE_ID]?.linkedConnectionName ?? null;
  // The connection's card, by its id: the name is what the button says, the
  // id is whose bond it deepens (known-issues VOW-CONNECTION-LINK-BY-NAME).
  const connectionId   = connectionName ? vowLinkedConnectionId(item) : null;
  // ⚑ and 🤝 are offered only where their press would be made, each asked of
  // the gate with its press's own reading (cardActions.applyFightVowMarkMilestone,
  // applyFightVowDeepenBond — issue #407 BUTTON-OFFERED-THEN-REFUSED): ⚑ is a
  // Reach a Milestone on the card's vow, so a full vow gets none — it was
  // offered, and its press refused; 🤝 is a Develop Your Relationship with the
  // vow's person, offered only when they are the roller's connection — the
  // inciting vow's target is a person linked to the vow, not a connection
  // (overhaul 4, D5), and its 🤝 was offered and refused. The presses still ask.
  const [markOffered] = await offerable("reach_a_milestone", [{ targetId: vowId ?? null, target: vowName ?? null }], { actorId });
  const [deepenOffered] = connectionName
    ? await offerable("develop_your_relationship", [{ targetId: connectionId ?? vowConnectionLinkOf({ vowId, vowName, actorId }),
      target: connectionName }], { actorId })
    : [false];
  const safeVow   = escapeChatHtml(vowName ?? "your vow");
  const markBtn = markOffered
    ? `<button type="button" class="entity-btn" data-action="sf-mark-milestone">⚑ Mark milestone (×${marks})</button> `
    : "";
  const deepenBtn = deepenOffered
    ? ` <button type="button" class="entity-btn" data-action="sf-deepen-bond">🤝 Deepen your bond with ${escapeChatHtml(connectionName)}</button>`
    : "";
  try {
    await ChatMessage.create({
      content: `<div class="sf-card sf-fight-vow"><div class="sf-card-header">⚔ Victory — a milestone toward your vow</div>`
        + `<div class="sf-card-body"><p>You won the fight serving &ldquo;${safeVow}&rdquo;.</p>`
        + `<p>${markBtn}`
        + `<button type="button" class="entity-btn" data-action="sf-fulfill-vow">🏁 Attempt to Fulfill</button>${deepenBtn}</p></div></div>`,
      // actorId: the PC whose winning roll ended the fight — the milestone
      // marks their copy of the vow (credit the roller). vowId: the vow whose
      // payoff ledger 🤝 Deepen records on (deepenVowConnectionOnce).
      // resolutionId: the move whose win this is — an upgrade of it to a
      // strong hit raises this card's marks (issue #362 D7).
      flags: { [MODULE_ID]: { fightVowCard: true, vowName, vowId, marks, connectionName, vowRank, actorId,
        ...(connectionId ? { connectionId } : {}),
        ...(resolutionId ? { resolutionId } : {}) } },
    });
  } catch (err) {
    console.warn(`${MODULE_ID} | postFightVowMilestoneCard: chat post failed:`, err?.message ?? err);
  }
}

// GM-side: mark the linked vow `marks` times (scaled by the fight's rank), on
// the PC that actually holds the vow — the card's roller when they hold it,
// else whichever PC does (resolveVowHolderActor). Shared-vow copies on the
// other PCs follow via the updateItem sync hook. Run by
// markFightVowMilestoneOnce for the won-fight card's relay handler
// (src/moves/cardActions.js applyFightVowMarkMilestone), which stamps the
// card applied only on { ok: true }: a refused mark, or no open vow to mark,
// used to be swallowed here and the card stamped anyway (issue #306 R04).
//
// @returns {Promise<{ ok: boolean, reason?: string, error?: string }>}
async function markLinkedVowMilestone(vowName, marks, actorId = null, vowId = null) {
  try {
    // The card's vow is fulfilled, or gone from every sheet: nothing to mark,
    // and no other vow marked in its place (issue #325 W29, issue #345 AA17).
    const closed = linkedVowClosed({ vowName, vowId, actorId });
    if (closed) return { ok: false, reason: closed === "gone" ? "vow-gone" : "vow-completed" };
    // By the card's vow id: the holder's open copy, whatever it is named now
    // (issue #345 AA17 — by name, a renamed vow fell to the winner's sole open
    // vow). A card with no id keeps the name — and asks which vow advances
    // when its name names no open vow (`askUnnamed`): a vow renamed and one
    // deleted look the same by name, and the holder's only other open vow was
    // marked (issue #364 NO-VOW-ID-CARD-MARKS-WRONG-VOW).
    const byId = fightCardVow({ vowId, actorId });
    const action = byId
      ? await applyReachMilestone(byId.holder, byId.item.name ?? vowName ?? null, marks, { itemId: byId.item.id })
      : await applyReachMilestone(resolveVowHolderActor(vowName, actorId), vowName ?? null, marks, { askUnnamed: true });
    if (action === "mark" || action === "pick") return { ok: true };
    console.warn(`${MODULE_ID} | mark linked vow: no open vow "${vowName ?? "?"}" to mark — nothing marked.`);
    return { ok: false, reason: "no-vow" };
  } catch (err) {
    console.warn(`${MODULE_ID} | mark linked vow failed:`, err?.message ?? err);
    return { ok: false, reason: "refused", error: errText(err) };
  }
}

/**
 * The vow a won-fight card serves, by the id it carries (`vowId` — vowCopyId,
 * FIGHT-PAYOFF-CARD-VOWID-FLAG-ONLY): its copies across every PC, whatever
 * they are named now. "open" — `holder` the card's roller when they hold an
 * open copy, else a PC who does, `item` that PC's copy; "completed" — every
 * copy is; "gone" — no PC holds one (deleted). null for a card with no id:
 * its name is all it has. ⚑, 🏁 and the card's retire check resolve the vow
 * through it — by name, once its holder fulfilled, renamed or deleted it,
 * they marked or fulfilled a vow the fight never served (issue #345 AA17;
 * rules/reachability.md §6).
 *
 * @param {{ vowId?: string|null, actorId?: string|null }} card
 * @returns {{ state: "open"|"completed"|"gone", holder?: Actor, item?: Item }|null}
 */
export function fightCardVow({ vowId = null, actorId = null } = {}) {
  if (typeof vowId !== "string" || !vowId) return null;
  const copies = collectPlayerVowItems().filter(e => isVowCopy(e.item, vowId));
  if (!copies.length) return { state: "gone" };
  const open = copies.filter(e => e.item.system?.completed !== true);
  if (!open.length) return { state: "completed" };
  const held = (actorId ? open.find(e => e.actor?.id === actorId) : null) ?? open[0];
  return { state: "open", holder: held.actor, item: held.item };
}

/**
 * Why a won-fight card's vow can no longer be marked or fulfilled from it —
 * "completed" (issue #325 W29) or "gone" — or null while it can. By the
 * card's vow id (fightCardVow): by name the guard read only the card
 * roller's vows, so after the holder — not the winner — fulfilled the vow
 * from the card, ⚑ stayed armed and marked the winner's other vow (issue #345
 * AA17). A card with no id keeps the name: its holder's copy (the roller's
 * when they hold one) is completed, and no open vow carries the name.
 *
 * @param {{ vowName?: string|null, vowId?: string|null, actorId?: string|null }} card
 * @returns {"completed"|"gone"|null}
 */
function linkedVowClosed({ vowName = null, vowId = null, actorId = null } = {}) {
  const byId = fightCardVow({ vowId, actorId });
  if (byId) return byId.state === "open" ? null : byId.state;
  if (!String(vowName ?? "").trim()) return null;
  const vows = getPlayerActors().flatMap(a => readVows(a).map(v => ({ ...v, actorId: a.id })));
  const mine = actorId ? vows.filter(v => v.actorId === actorId) : [];
  return namesCompletedVow(mine.length ? mine : vows, vowName) ? "completed" : null;
}

/**
 * The PC that holds the named vow, preferring `preferredActorId` (the roller /
 * the card's actor) when that PC has a copy. Falls back to the PC owning the
 * resolved vow item, then the preferred actor, then the first PC — never
 * blindly the first PC when another PC is the one holding the vow.
 * Exported for unit testing.
 *
 * @param {string|null} vowName
 * @param {string|null} [preferredActorId]
 * @returns {Actor|null}
 */
export function resolveVowHolderActor(vowName, preferredActorId = null) {
  const preferred = preferredActorId ? (game.actors?.get?.(preferredActorId) ?? null) : null;
  const { primary, copies } = resolveVowItemCopies(vowName, { actorId: preferred?.id ?? null });
  if (preferred && copies.some(({ actor }) => actor?.id === preferred.id)) return preferred;
  return primary?.actor ?? preferred ?? getPlayerActors()[0] ?? null;
}

// GM-side: deepen the connection a vow served, by `marks` rank-based marks on
// its relationship track. Exported for the won-fight card's relay handler
// (src/moves/cardActions.js applyFightVowDeepenBond); a fulfilment's payoff
// and its Retry run it too. Reports, never throws: a refused write, and a
// connection no longer found (severed or deleted), used to be swallowed here
// — the bond silently not deepened (issue #306 R04).
//
// `connectionId` is the connection's card (the vow's `linkedConnectionId`):
// given, it is the one deepened, whatever it is named now, and a card that
// is gone deepens nobody — never another card of that name. Without one (a
// link made by name alone) the name finds it, as before.
//
// A connection whose bond is already forged is not marked (issue #373
// decision 4; decisions.md → "A vow fulfilled for a bonded connection marks no
// progress: it offers the bonded roll"). Develop Your Relationship's own text:
// "If you already share a bond with the connection, do not mark progress.
// Instead, roll +their rank to learn the impact on your legacy." So the step
// is the offer of that roll (offerBondedDevelopRoll), to `actorId` — the
// vow's roller — and it lands when the offer is posted: every caller records
// it on the vow's ledger then, so a vow offers it once. The payoff marked the
// forged bond's track and said so (known-issues VOW-DEEPEN-BONDED-MARKS-TRACK).
//
// @returns {Promise<{ ok: boolean, bonded?: boolean, reason?: string, error?: string }>}
export async function deepenLinkedConnection(connectionName, marks, { connectionId = null, actorId = null, by = null, forVow = null } = {}) {
  try {
    const target = await findOpenConnection(connectionName, connectionId);
    if (!target?.__hostId) {
      console.warn(`${MODULE_ID} | deepen connection: no connection matched "${connectionName ?? connectionId ?? "?"}" — nothing deepened.`);
      // By its card's id, a rename is not why: the card is gone or severed.
      return { ok: false, reason: connectionId ? "connection-gone" : "not-found" };
    }
    if (target.bonded === true) return await offerBondedDevelopRoll(target, { actorId });
    const conn = await import("./entities/connection.js");
    await conn.markRelationshipProgress(target.__hostId, Math.max(1, marks), { by });
    await postDeepenBondCard(target.name ?? connectionName, Math.max(1, marks), { forVow });
    return { ok: true };
  } catch (err) {
    console.warn(`${MODULE_ID} | deepen connection failed:`, err?.message ?? err);
    return { ok: false, reason: "refused", error: errText(err) };
  }
}

/**
 * A vow's deepen for a connection already bonded: no progress, one roll
 * (deepenLinkedConnection). The roll is the pipeline's own bonded Develop
 * Your Relationship — +their rank; a strong hit 2 ticks on the bonds legacy,
 * a weak hit +2 momentum, a strong hit with a match a rank raise
 * (developRelationship.js) — offered, not rolled for the player: a roll is
 * the player's move. The offer is a connection picker with this connection
 * alone, naming the roller, so its pick is claimed once and rolled as them
 * (cardActions.js applyConnectionPick). An offer that does not post is not
 * given: it reports "refused", and the step goes on the GMs' payoff card,
 * whose Retry offers it again.
 *
 * @param {Object} connection — findOpenConnection's record, with `__hostId`
 * @param {{ actorId?: string|null }} [opts] — the vow's roller
 * @returns {Promise<{ ok: boolean, bonded?: boolean, reason?: string }>}
 */
async function offerBondedDevelopRoll(connection, { actorId = null } = {}) {
  const name = connection.name ?? "your connection";
  const card = await postConnectionPickerCard([connection], "develop", {
    actorId,
    prompt: `Your vow served ${name}, and you already share a bond: no progress is marked. `
      + `Roll Develop Your Relationship (+their rank) to learn the impact on your legacy.`,
  });
  if (!card) {
    console.warn(`${MODULE_ID} | deepen connection: the Develop Your Relationship offer for "${name}" did not post — not recorded as given.`);
    return { ok: false, reason: "refused" };
  }
  return { ok: true, bonded: true };
}

/**
 * The won-fight card's 🤝 Deepen (issue #326 D1): a vow sworn for a
 * connection deepens it once. The card's deepen and the vow's fulfilment
 * (payFulfilledVowCopies) each deepened it by the vow's rank marks — one vow,
 * two deepens. Whichever lands first pays: it is recorded on the vow's payoff
 * ledger (`fulfilPayoff.deepen`, every copy), which the fulfilment and its
 * Retry already skip a landed step by; a press after the fulfilment's deepen
 * finds it there and deepens nothing (decisions.md → "A vow deepens its
 * connection once").
 *
 * @param {{ vowName?: string|null, vowId?: string|null, actorId?: string|null,
 *   connectionName?: string|null, connectionId?: string|null, marks?: number }} card
 * @returns {Promise<{ ok: boolean, skipped?: boolean, reason?: string, error?: string }>}
 */
export async function deepenVowConnectionOnce({ vowName = null, vowId = null, actorId = null, connectionName = null, connectionId = null, marks = 1, by = null } = {}) {
  const copies = payoffVowCopies({ vowId, vowName, actorId });
  // A card posted before its vow's link carried the card's id reads it off the vow.
  const linkId = connectionId ?? linkedConnectionIdOf(copies);
  if (payoffStepLanded(copies, "deepen")) {
    // A bond forged by now may have had its roll offered, not its track
    // marked: the note says neither.
    const target = await findOpenConnection(connectionName, linkId).catch(err => {
      console.debug(`${MODULE_ID} | deepen already paid: the connection could not be read — the note names it as the card does:`, err?.message ?? err);
      return null;
    });
    await postDeepenAlreadyPaidCard(target?.name ?? connectionName, vowName, { bonded: target?.bonded === true });
    return { ok: true, skipped: true, reason: "already-deepened" };
  }
  // A bond already forged is offered its roll instead, as the card's roller's
  // (deepenLinkedConnection): recorded the same way, so the vow offers it once.
  const res = await deepenLinkedConnection(connectionName, marks, { connectionId: linkId, actorId, by, forVow: vowName });
  if (res?.ok) await recordPayoffStep(copies, "deepen");
  return res;
}

/**
 * The won-fight card's ⚑ Mark milestone, once per card (issue #336 Y24). The
 * card keeps its effect first and stamps after (issue #306 R04: a mark that
 * did not land leaves the button live — the press is its retry), so a stamp
 * the world refused after the mark landed left the button live too, and the
 * next press — the GM's, a crewmate's, the re-armed button — marked the vow
 * again. The mark is recorded on the vow's payoff ledger by the card that
 * made it (`fulfilPayoff["milestone:<card id>"]`, every copy), as 🤝 Deepen
 * records its deepen: a press that finds it marks nothing, and its stamp is
 * written again. Each won fight's card keeps its own entry — a vow takes a
 * milestone per fight.
 *
 * @param {{ cardId?: string|null, vowName?: string|null, vowId?: string|null,
 *   actorId?: string|null, marks?: number }} card
 * @returns {Promise<{ ok: boolean, skipped?: boolean, reason?: string, error?: string }>}
 */
export async function markFightVowMilestoneOnce({ cardId = null, vowName = null, vowId = null, actorId = null, marks = 1 } = {}) {
  const step = cardId ? `milestone:${cardId}` : null;
  if (step && payoffStepLanded(payoffVowCopies({ vowId, vowName, actorId }), step)) {
    console.debug(`${MODULE_ID} | fight-vow milestone: card ${cardId} already marked "${vowName ?? "?"}" — nothing marked again.`);
    return { ok: true, skipped: true, reason: "already-marked" };
  }
  const res = await markLinkedVowMilestone(vowName, marks, actorId, vowId);
  if (res?.ok && step) await recordPayoffStep(payoffVowCopies({ vowId, vowName, actorId }), step);
  return res;
}

/** The connection card a vow's copies are linked to, by its id — null for a link by name alone, and for none. */
function linkedConnectionIdOf(copies) {
  for (const { item } of copies ?? []) {
    const id = vowLinkedConnectionId(item);
    if (id) return id;
  }
  return null;
}

/**
 * The connection card a vow is linked to, as deepenVowConnectionOnce resolves
 * it for a card that names none by id — for the move gate's reading of the
 * won fight's 🤝 (cardActions.applyFightVowDeepenBond, overhaul 4), so the
 * gate asks of the one the press would deepen.
 *
 * @param {{ vowId?: string|null, vowName?: string|null, actorId?: string|null }} vow
 * @returns {string|null}
 */
export function vowConnectionLinkOf({ vowId = null, vowName = null, actorId = null } = {}) {
  return linkedConnectionIdOf(payoffVowCopies({ vowId, vowName, actorId }));
}

async function postDeepenAlreadyPaidCard(connectionName, vowName, { bonded = false } = {}) {
  const who = `<strong>${escapeChatHtml(connectionName ?? "your connection")}</strong>`;
  const vow = `&ldquo;${escapeChatHtml(vowName ?? "this vow")}&rdquo;`;
  try {
    await ChatMessage.create({
      content: `<div class="sf-card sf-deepen-bond"><div class="sf-card-body"><p>🤝 ${bonded
        ? `${vow} has already counted for your bond with ${who} — a vow does so once.`
        : `Your bond with ${who} has already deepened for ${vow} — a vow deepens it once.`}</p></div></div>`,
      flags:   { [MODULE_ID]: { deepenBondCard: true } },
    });
  } catch (err) {
    console.warn(`${MODULE_ID} | deepen already paid: chat post failed:`, err?.message ?? err);
  }
}

// The campaign's open connection a vow is linked to, as its record plus
// `__hostId`; null when there is none. By the link's card id when it has one
// (`connectionId` — the card itself, under any name; a card that is gone or
// severed is nobody, never a namesake: known-issues
// VOW-CONNECTION-LINK-BY-NAME), else by its name (selectConnection's `strict`
// ladder). A link whose connection was severed names nothing — never the
// sole bonded or active connection in its place (DEEPEN-LINK-FALLBACK: that
// one was deepened); the deepen reports it not found, on the GMs' card.
async function findOpenConnection(connectionName, connectionId = null) {
  const conn = await import("./entities/connection.js");
  const campaignState = game.settings.get(MODULE_ID, "campaignState") ?? {};
  const connections = (campaignState.connectionIds ?? [])
    .map(hostId => { const c = conn.getConnection(hostId); return c ? { ...c, __hostId: hostId } : null; })
    .filter(Boolean);
  if (typeof connectionId === "string" && connectionId) {
    return selectConnection(connections, null, { hostId: connectionId, strict: true });
  }
  if (!connectionName) return null;
  return selectConnection(connections, connectionName, { strict: true });
}

// `forVow`: a won fight's 🤝 Deepen, which spends the vow's one deepen — said
// on its card, so its fulfilment's silence is not a surprise (issue #389 #7,
// FULFILMENT-SILENT-ON-A-SPENT-DEEPEN).
async function postDeepenBondCard(name, marks, { forVow = null } = {}) {
  const once = typeof forVow === "string" && forVow.trim()
    ? ` This is &ldquo;${escapeChatHtml(forVow.trim())}&rdquo;'s deepen — a vow deepens its connection once, so its fulfilment will not deepen it again.`
    : "";
  try {
    await ChatMessage.create({
      content: `<div class="sf-card sf-deepen-bond"><div class="sf-card-body"><p>🤝 Your bond with <strong>${escapeChatHtml(name ?? "your connection")}</strong> deepens — +${marks} milestone${marks === 1 ? "" : "s"} of relationship progress.${once}</p></div></div>`,
      flags:   { [MODULE_ID]: { deepenBondCard: true } },
    });
  } catch (err) {
    console.warn(`${MODULE_ID} | postDeepenBondCard: chat post failed:`, err?.message ?? err);
  }
}

// Resolve the vow a payoff targets and collect every copy of it across PCs.
// Payoffs used to match by exact lowercased name only, while creation/sync/
// reward-link key on the vowId flag — so a renamed vow (or a stale
// linkedVowName snapshot on a combat track / victory card) rolled hits that
// completed nothing and paid nothing (VOW-RENAME-PAYOFF fix). Resolution
// ladder mirrors selectMilestoneVow: exact name → substring (either way) →
// sole open vow; copies then collect by the shared vowId flag when present,
// else by the resolved item's exact name.
//
// The fallback rungs never resolve a DIFFERENT open vow for a name that
// matches a vow already completed: fulfilling vow A completes A first, and
// the later rungs used to resolve another open vow B — the payoff then
// stamped fulfilPaid on B, deepened B's connection and granted B's reward.
// So an exact match on a completed vow skips the substring rung, and any
// match on a completed vow skips the sole-open-vow rung (which is for a name
// that matches NOTHING — a fully renamed vow).
//
// The roller's own vow comes first (issue #301 B02). `itemId` — the exact
// Item a roll scored — outranks every name; then, with `actorId`, that PC's
// own exact-name vow (open, else completed: the sheet or the pipeline may
// have closed it before the payoff runs). Two PCs' INDEPENDENT vows can share
// a name (both "Background Vow", different vowIds), and the global ladder
// below took whichever PC came first — another PC's vow was completed,
// forsaken, stamped paid and rewarded, its rank set the legacy and its
// connection was deepened. The global ladder applies only when the roller
// holds no such vow — and never with `ownOnly`: a write that is a costly
// guess (a recommit) takes the scored Item or the roller's exact-name vow or
// nothing, never another vow by a looser name or the sole open one
// (rules/reachability.md §6; issue #336 Y25, W44's rule for finishVow).
//
// @param {string|null} vowName
// @param {{ actorId?: string|null, itemId?: string|null, ownOnly?: boolean }} [opts]
// @returns {{ primary: {actor, item}|null, copies: Array<{actor, item}> }}
export function resolveVowItemCopies(vowName, { actorId = null, itemId = null, ownOnly = false } = {}) {
  const all  = collectPlayerVowItems();
  const open = all.filter(e => e.item.system?.completed !== true);
  const lo   = String(vowName ?? "").trim().toLowerCase();
  let primary = rollerVowEntry(all, lo, { actorId, itemId });
  if (!primary && ownOnly) return { primary: null, copies: [] };
  const completedMatch = (score) => !!lo && all.some(e =>
    e.item.system?.completed === true && vowNameMatch(e, lo) >= score);
  if (!primary && lo) {
    primary = open.find(e => vowNameMatch(e, lo) === 2) ?? null;
    // An exact name for a vow that is already completed outranks a substring
    // match on another open vow: fulfilling "Find the ship" completes it
    // first, and the substring rung used to resolve the open "Find the ship's
    // captain" instead (payFulfilledVowNative's all-copies fallback then
    // finds the completed vow by its exact name).
    if (!primary && !completedMatch(2)) {
      primary = open.find(e => vowNameMatch(e, lo) === 1) ?? null;
    }
  }
  if (!primary && open.length === 1 && !completedMatch(1)) primary = open[0];
  if (!primary) return { primary: null, copies: [] };
  return { primary, copies: collectVowCopies(all, primary) };
}

// The roller's vow entry for resolveVowItemCopies: the scored Item by id (the
// roller's copy when several PCs carry the id — a duplicated actor keeps its
// items' ids), else the roller's exact-name vow, open before completed.
function rollerVowEntry(all, lo, { actorId = null, itemId = null } = {}) {
  if (typeof itemId === "string" && itemId) {
    const byId = all.filter(e => e.item.id === itemId);
    const hit  = byId.find(e => e.actor?.id === actorId) ?? byId[0] ?? null;
    if (hit) return hit;
  }
  if (!actorId || !lo) return null;
  const own = all.filter(e => e.actor?.id === actorId && vowNameMatch(e, lo) === 2);
  return own.find(e => e.item.system?.completed !== true) ?? own[0] ?? null;
}

// The vow a name names — exactly, or one inside the other as whole words
// (vowNameMatch) — and its copies: resolveVowItemCopies without its
// sole-open-vow rung, which found another vow for a name that names none (a
// vow deleted, or renamed past its name). What a won fight's victory card and
// its reward find by a name alone (issue #364 NO-VOW-ID-CARD-MARKS-WRONG-VOW,
// WON-FIGHT-REWARD-DELETED-VOW-SOLE-OPEN) — and its 🏁, exported for
// cardActions.js applyAttemptFulfilVow (issue #364 ATTEMPT-FULFIL-NO-ID-CARD).
//
// @param {string|null} vowName
// @param {string|null} [actorId] — the roller, whose own vow comes first
// @returns {{ primary: {actor, item}|null, copies: Array<{actor, item}> }}
export function namedVowCopies(vowName, actorId = null) {
  const found = resolveVowItemCopies(vowName, { actorId });
  return found.primary && vowNameMatch(found.primary, String(vowName ?? "").trim().toLowerCase()) > 0
    ? found : { primary: null, copies: [] };
}

// Name-ladder score of a vow entry against a lowercased target: 2 exact,
// 1 one inside the other as whole words, either way (issue #325 W30), 0 no
// match.
function vowNameMatch(entry, lo) {
  const n = (entry.item.name ?? "").trim().toLowerCase();
  if (!n || !lo) return 0;
  if (n === lo) return 2;
  return wholeWordsFit(n, lo) ? 1 : 0;
}

// Every PC's vow Items, as { actor, item } entries (completed ones included).
function collectPlayerVowItems() {
  const all = [];
  for (const actor of getPlayerActors()) {
    const items = actor.items?.contents ?? (Array.isArray(actor.items) ? actor.items : []);
    for (const item of items) {
      if (item?.type === "progress" && item.system?.subtype === "vow") all.push({ actor, item });
    }
  }
  return all;
}

// Every copy of `primary`'s vow across PCs — the copies its id names
// (isVowCopy / vowCopyId: the shared `vowId` flag, else the Item's own id).
// A vow with no `vowId` flag (written on a sheet with no GM connected, or its
// stamp refused) is only itself: the exact-name fallback served pre-vowId
// shared vows, which swearSharedVowForAll never makes, and it took a
// crewmate's independent namesake — two "Background Vow"s — for a copy, so
// one PC's fulfilment completed, paid and stamped the other's (issue #342
// Z59; issue #301 B02's "the roller's own vow").
function collectVowCopies(all, primary) {
  const id = vowCopyId(primary.item);
  return id ? all.filter(e => isVowCopy(e.item, id)) : [primary];
}

// GM-side: deliver the linked vow's promised concrete reward (#241 Phase 2) when
// the fight is won, scaled by the outcome. One-time — the reward's status flips
// from "promised" so a re-win can't re-grant it. `noteIfAbsent` (the fulfil
// path sets it) posts a visible note when NO reward was ever chosen — the
// reward-choice card was ignored at swear time — so a reward-less fulfilment
// stops being a silent mystery. Win-path calls leave it off (a fight can
// legitimately precede the reward pick).
//
// The reward goes to the PC that holds the vow — the roller's copy when they
// hold one (`actorId`), else the copy carrying the promised reward — never
// blindly the first PC (credit the roller). `copies` lets the fulfil payoff
// pass the copies it already resolved: by then the vow is completed, and
// resolveVowItemCopies only resolves OPEN vows, so a fresh lookup found
// nothing and the promised reward was never granted.
//
// Claimed before it is given (issue #306 R04): the status flips on every copy
// first, so nothing grants it twice, and "🎁 Reward earned" is posted only
// once the grant has landed. Both writes' failures were swallowed — the
// status flipped after a refused grant (the reward lost with no word), or
// stayed "promised" after a granted one (granted again by the next win).
// Reports, never throws: a refused claim is step "reward" (nothing given), a
// refused grant after the claim is step "rewardGrant", carrying what to give.
//
// @returns {Promise<{ ok: boolean, skipped?: boolean, step?: string,
//   reason?: string, error?: string, vowId?: string|null }>}
async function grantLinkedVowReward(vowName, outcome, { noteIfAbsent = false, actorId = null, copies: knownCopies = null } = {}) {
  const copies = Array.isArray(knownCopies) && knownCopies.length
    ? knownCopies
    : resolveVowItemCopies(vowName, { actorId }).copies;
  let reward = null, vowId = null, anyRewardFlag = false, rewardHolder = null;
  for (const { actor, item } of copies) {
    const r = item?.flags?.[MODULE_ID]?.reward;
    if (r) anyRewardFlag = true;
    // The claim below is keyed as every copy is found (isVowCopy): the flag,
    // else the Item's own id — keyed on the flag alone, a sheet vow whose
    // stamp never landed kept its reward "promised" and paid it again
    // (issue #342 Z54).
    if (r?.status === "promised") { reward = r; vowId = vowCopyId(item); rewardHolder = actor ?? null; break; }
  }
  if (!reward) {
    if (noteIfAbsent && copies.length && !anyRewardFlag) {
      await ChatMessage.create({
        content: `<div class="sf-ptp-card"><p>ℹ No concrete reward was chosen when this vow was sworn (the reward-choice card was never answered), so none is granted with its fulfilment.</p></div>`,
        flags:   { [MODULE_ID]: { rewardAbsentNote: true, vowName: vowName ?? null } },
      }).catch(err => console.warn(`${MODULE_ID} | reward-absent note failed:`, err?.message ?? err));
    }
    return { ok: true, skipped: true };
  }

  const plan = planRewardGrant(reward, outcome);
  const rollerCopy = actorId ? copies.find(({ actor }) => actor?.id === actorId) : null;
  const pc   = rollerCopy?.actor ?? rewardHolder ?? getPlayerActors()[0] ?? null;
  // A granted reward keeps the outcome it was granted at: a weak-hit win
  // upgraded to a strong one pays the difference, once (issue #362 D7 —
  // upgradeLinkedVowReward).
  if (vowId && !(await setSharedVowReward(vowId, { ...reward, status: plan.status,
    ...(plan.status === "granted" ? { grantedAt: outcome } : {}) })).ok) {
    return { ok: false, step: "reward", reason: "refused", vowId, rewardDescription: reward.description ?? null };
  }
  if (plan.status === "granted") {
    const given = await giveReward(pc, reward, plan);
    if (!given.ok) {
      return {
        ...given, step: "rewardGrant", vowId, pcId: pc?.id ?? null,
        reward: { description: reward.description ?? null, form: reward.form ?? null }, plan,
      };
    }
  }
  await postRewardGrantCard(reward, plan).catch(err =>
    console.warn(`${MODULE_ID} | reward grant card failed:`, err?.message ?? err));
  return { ok: true, vowId };
}

// GM-side: a linked vow's promised reward granted at a weak hit's scale, its
// win upgraded to a strong hit (issue #362 D7, decided B): the strong hit's —
// a supply or momentum reward's second point, a reward of any other form
// without the string the weak hit tied to it. Claimed before it is given, as
// the grant is: `grantedAt` is raised on every copy first, so nothing pays the
// difference twice. A reward granted before `grantedAt` was recorded, one not
// granted, and a lower outcome are left as they stand (`skipped`). A refused
// claim is step "rewardUpgrade" — nothing was given, and the GMs' Retry runs
// this again (runPayoffStep; issue #364 WON-FIGHT-REWARD-UPGRADE-NO-RETRY); a
// refused give after the claim is step "rewardGrant", carrying what to give.
//
// @returns {Promise<{ ok: boolean, skipped?: boolean, applied?: string, step?: string,
//   reason?: string, vowId?: string|null }>}
async function upgradeLinkedVowReward(vowName, outcome, { actorId = null, copies: knownCopies = null } = {}) {
  const copies = Array.isArray(knownCopies) && knownCopies.length
    ? knownCopies
    : resolveVowItemCopies(vowName, { actorId }).copies;
  let reward = null, vowId = null, rewardHolder = null;
  for (const { actor, item } of copies) {
    const r = item?.flags?.[MODULE_ID]?.reward;
    if (r?.status === "granted" && r.grantedAt === "weak_hit") { reward = r; vowId = vowCopyId(item); rewardHolder = actor ?? null; break; }
  }
  if (!reward || outcome !== "strong_hit") return { ok: true, skipped: true };
  const was = planRewardGrant(reward, reward.grantedAt);
  const now = planRewardGrant(reward, outcome);
  const more = Number(now.amount ?? 0) - Number(was.amount ?? 0);
  const rollerCopy = actorId ? copies.find(({ actor }) => actor?.id === actorId) : null;
  const pc = rollerCopy?.actor ?? rewardHolder ?? getPlayerActors()[0] ?? null;
  if (vowId && !(await setSharedVowReward(vowId, { ...reward, grantedAt: outcome })).ok) {
    return { ok: false, step: "rewardUpgrade", reason: "refused", vowId, rewardDescription: reward.description ?? null };
  }
  const plan = { status: "granted", form: reward.form, description: reward.description, ...(more > 0 ? { amount: more } : {}) };
  if (more > 0) {
    const given = await giveReward(pc, reward, plan);
    if (!given.ok) {
      return { ...given, step: "rewardGrant", vowId, pcId: pc?.id ?? null,
        reward: { description: reward.description ?? null, form: reward.form ?? null }, plan };
    }
  }
  const desc = escapeChatHtml(reward.description);
  const body = more > 0
    ? `🎁 The strong hit's reward: <strong>${desc}</strong> <em>(+${more} ${escapeChatHtml(reward.form)} more)</em>`
    : `🎁 The strong hit's reward: <strong>${desc}</strong> — <em>no string attached now</em>`;
  await ChatMessage.create({
    content: `<div class="sf-card sf-reward-grant"><div class="sf-card-body"><p>${body}</p></div></div>`,
    flags:   { [MODULE_ID]: { rewardGrantCard: true, rewardUpgraded: true } },
  }).catch(err => console.warn(`${MODULE_ID} | reward upgrade card failed:`, err?.message ?? err));
  return { ok: true, vowId,
    applied: more > 0 ? `the reward “${reward.description}”: +${more} ${reward.form} more` : `the reward “${reward.description}” without its string` };
}

// Give a granted reward to `pc`: a supply / momentum boost, or the record of
// gear, an asset, a contact or knowledge on its sheet.
// @returns {Promise<{ ok: boolean, reason?: string, error?: string }>}
async function giveReward(pc, reward, plan) {
  if (!pc) return { ok: false, reason: "no-pc" };
  try {
    if (plan?.form === "supply" || plan?.form === "momentum") {
      await applyMeterChanges(pc, { [plan.form]: plan.amount ?? 1 });
    } else if (!(await recordGrantedReward(pc, reward))) {
      return { ok: false, reason: "refused" };
    }
    return { ok: true };
  } catch (err) {
    console.warn(`${MODULE_ID} | grant reward failed:`, err?.message ?? err);
    return { ok: false, reason: "refused", error: errText(err) };
  }
}

async function postRewardGrantCard(reward, plan) {
  const note = plan.withString
    ? ' <em>(with a string — the narrator will introduce a complication)</em>'
    : plan.amount ? ` <em>(+${plan.amount} ${plan.form})</em>` : "";
  const body = plan.status === "granted"
    ? `🎁 Reward earned: <strong>${escapeChatHtml(reward.description)}</strong>${note}`
    : `Reward lost: <strong>${escapeChatHtml(reward.description)}</strong> slipped away.`;
  await ChatMessage.create({
    content: `<div class="sf-card sf-reward-grant"><div class="sf-card-body"><p>${body}</p></div></div>`,
    flags:   { [MODULE_ID]: { rewardGrantCard: true } },
  });
}

// Native payoffs (a vow's fulfilment, a bond's forging) being paid on this
// client — claimed synchronously so two that arrive together pay once.
const _nativePayoffsInFlight = new Set();

// #248 B2: a fulfilled vow pays its linked connection (deepen, scaled by the
// vow's rank) and grants its promised reward (scaled by outcome). Item vows
// (inciting / hand-made) are fulfilled on the foundry-ironsworn sheet, which
// bypasses the journal-track fulfill branch AND never touches our legacy tracks,
// so this also marks the Quests legacy. GM-side (world writes); idempotent per
// vow via the fulfilPaid flag. Exported for unit testing.
//
// `actorId` is the roller; `itemId` the vow Item the roll scored (the
// pipeline knows it). The roller's own vow — open or already completed — is
// the one paid, before any other PC's vow of the same name (issue #301 B02:
// another PC's independent, still-open "Background Vow" took the stamp, the
// reward, the legacy rank and the connection deepen).
export async function payFulfilledVowNative(vowName, outcome, { skipLegacy = false, actorId = null, itemId = null, res = null } = {}) {
  // vowId-first resolution with a name ladder — a renamed vow or stale
  // linkedVowName snapshot still resolves (VOW-RENAME-PAYOFF). The completed
  // filter is bypassed here: the vendor sheet — or the pipeline's
  // completeVowItemByName — may have already marked the copies completed
  // before this payoff runs, so fall back to searching ALL copies with the
  // same name ladder (exact, then substring), preferring the roller's, and
  // then collect EVERY PC's copy of that vow (collectVowCopies — by its id).
  // Collecting only the first PC's copy made a shared vow's reward land on the
  // first PC instead of the roller.
  let { primary, copies } = resolveVowItemCopies(vowName, { actorId, itemId });
  if (!primary) {
    const lo  = String(vowName ?? "").trim().toLowerCase();
    const all = collectPlayerVowItems();
    const exact = all.filter(e => vowNameMatch(e, lo) === 2);
    const named = exact.length ? exact : all.filter(e => vowNameMatch(e, lo) === 1);
    primary = (actorId ? named.find(e => e.actor?.id === actorId) : null) ?? named[0] ?? null;
    copies  = primary ? collectVowCopies(all, primary) : [];
  }
  const item = primary?.item ?? null;
  if (!item) {
    console.debug(`${MODULE_ID} | native-fulfil: no vow item named "${vowName ?? "?"}" — no payoff`);
    return;
  }
  // Pay once per vow — checked and stamped across EVERY copy, so the
  // bookkeeping survives any single copy being deleted or renamed (it used
  // to live only on the first-matched copy).
  const allCopies = copies?.length ? copies : [primary];
  if (allCopies.some(({ item: i }) => i.flags?.[MODULE_ID]?.fulfilPaid)) return;
  // Claimed before the first await (issue #306 R04). The paid flag lands only
  // when its write returns, so two fulfilments of one vow arriving together —
  // a duplicate sheet roll — both passed the check above and both paid:
  // twice the legacy, and the XP of any box it filled. The payoff runs on the
  // canonical GM only, so a claim on this client covers the table.
  const claim = `vow:${item.flags?.[MODULE_ID]?.vowId ?? allCopies.map(c => c.item.id).sort().join(",")}`;
  if (_nativePayoffsInFlight.has(claim)) {
    console.debug(`${MODULE_ID} | native-fulfil: "${item.name}" is already being paid — not paid twice.`);
    return;
  }
  _nativePayoffsInFlight.add(claim);
  try {
    await payFulfilledVowCopies(item, allCopies, vowName, outcome, { skipLegacy, actorId, res });
  } finally {
    _nativePayoffsInFlight.delete(claim);
  }
}

/** A fulfilment's deepen is the fulfilment's (the session record's `by`, D12) — its Retry's too. */
const FULFIL_DEEPEN_BY = Object.freeze({ move: "fulfill_your_vow", res: null });

/** payFulfilledVowNative's payoff, once its claim is held. */
async function payFulfilledVowCopies(item, allCopies, vowName, outcome, { skipLegacy, actorId, res = null }) {
  // The paid flag is the durable claim: nothing is paid until it has landed
  // on a copy (issue #309 N05). A refusal used to be swallowed and the steps
  // ran anyway; with this client's in-flight claim released afterwards, a
  // later duplicate fulfilment found no paid flag and paid it all again.
  let claimed = false;
  for (const { item: i } of allCopies) {
    if (typeof i?.setFlag !== "function") continue;
    try {
      await i.setFlag(MODULE_ID, "fulfilPaid", true);
      claimed = true;
    } catch (err) {
      console.warn(`${MODULE_ID} | native-fulfil: "${i.name ?? i.id}" could not be marked paid:`, err?.message ?? err);
    }
  }

  // The vendor's rank is a ChallengeRank number (issue #325 W01): its name.
  const rank      = item.system?.rank != null ? rankName(item.system.rank) : null;
  const ranksDown = outcome === "weak_hit" ? 1 : 0;
  const legacyTicks    = skipLegacy ? 0 : legacyRewardTicks(rank, ranksDown);
  const connectionName = item.flags?.[MODULE_ID]?.linkedConnectionName ?? null;
  // The connection's card, by its id — whose bond deepens; the name is what
  // the cards say (known-issues VOW-CONNECTION-LINK-BY-NAME).
  const connectionId   = connectionName ? vowLinkedConnectionId(item) : null;
  const marks          = marksForSourceRank(rank);
  // A step the vow's ledger records as landed is never paid again — the
  // ledger a Retry reads (issue #309 N05: a fulfilment that ran after a Retry,
  // or after a refused claim, paid every step again).
  const owed = (step) => !payoffStepLanded(allCopies, step);

  // Each step that lands is recorded on every copy (the Retry's ledger); each
  // that does not is told to the GMs on one card (issue #306 R04 — every
  // failure here went to the console only, and could not be retried).
  const failures = [];
  if (!claimed) {
    // Unclaimed, nothing is applied: the GMs' Retry applies the steps, once.
    if (legacyTicks > 0 && owed("legacy")) failures.push({ step: "legacy", track: "quests", ticks: legacyTicks, reason: "unclaimed" });
    if (connectionName && owed("deepen"))  failures.push({ step: "deepen", connectionName, connectionId, marks, reason: "unclaimed", by: FULFIL_DEEPEN_BY });
    const promised = allCopies.find(({ item: i }) => i?.flags?.[MODULE_ID]?.reward?.status === "promised");
    if (promised && owed("reward")) {
      failures.push({ step: "reward", reason: "unclaimed", rewardDescription: promised.item.flags[MODULE_ID].reward.description ?? null });
    }
  } else {
    const settle = async (step, res, detail) => {
      if (res?.ok) {
        if (!res.skipped) await recordPayoffStep(allCopies, step);
        failures.push(...(res.xpFailures ?? []));   // the legacy's box XP that did not land (issue #309 N06)
      } else {
        failures.push({ ...detail, ...res, step: res?.step ?? step });
      }
    };

    // Quests legacy — the vendor's native fulfil doesn't credit our legacy tracks.
    // skipLegacy: the pipeline fulfil branch pays legacy on its own campaignState
    // object (persisted once at pipeline end) and passes true so this fresh
    // read-modify-write can't race/clobber that persist.
    if (legacyTicks > 0 && owed("legacy")) {
      await settle("legacy", await runLegacyStep("quests", legacyTicks,
        { cause: recordCause({ kind: "move", move: "fulfill_your_vow", res }), creditedTo: actorId ?? null }), { track: "quests", ticks: legacyTicks });
    }

    // Deepen the linked connection (scaled by the vow's rank) — or, its bond
    // already forged, offer the roller its Develop Your Relationship roll
    // (deepenLinkedConnection; issue #373 decision 4). The roller, else the
    // character holding the vow.
    if (connectionName && owed("deepen")) {
      const rollerId = actorId ?? allCopies.find(({ item: i }) => i === item)?.actor?.id ?? null;
      // A fulfilment's deepen is the fulfilment's (the session record's `by`, D12).
      await settle("deepen", await deepenLinkedConnection(connectionName, marks, { connectionId, actorId: rollerId,
        by: FULFIL_DEEPEN_BY }), { connectionName, connectionId, marks, by: FULFIL_DEEPEN_BY });
    } else if (connectionName) {
      // Spent already — a won fight's 🤝 deepened the bond for this vow, and a
      // vow deepens its connection once. The fulfilment says so where its
      // deepen would have been: the sixth live long haul's a84 fulfilled a vow
      // sworn to Tamsin, deepened nothing, rightly, and said nothing (issue
      // #389 #7, FULFILMENT-SILENT-ON-A-SPENT-DEEPEN).
      const target = await findOpenConnection(connectionName, connectionId).catch(() => null);
      await postDeepenAlreadyPaidCard(target?.name ?? connectionName, item.name ?? vowName, { bonded: target?.bonded === true });
    }

    // Grant the promised reward (one-time; scaled by outcome). The fulfil path
    // surfaces a note when no reward was ever chosen.
    if (owed("reward")) {
      await settle("reward", await grantLinkedVowReward(vowName, outcome, { noteIfAbsent: true, actorId, copies: allCopies }), {});
    }
  }

  if (failures.length) {
    // The vow as its copies are found (vowCopyId), so its Retry finds a sheet
    // vow whose stamp never landed after a rename too (known-issues
    // FIGHT-PAYOFF-CARD-VOWID-FLAG-ONLY).
    await postPayoffFailureCard({
      source: "fulfil", vowName: item.name ?? vowName ?? null, vowId: vowCopyId(item),
      actorId, outcome, failures,
    }).catch(err => console.warn(`${MODULE_ID} | native-fulfil: failure card failed:`, err?.message ?? err));
  }
}

// GM-side: mark every copy of the resolved vow completed (shared vows exist
// as one copy per PC; copies collect by vowId, so a renamed copy still
// closes — VOW-RENAME-PAYOFF). Pipeline Fulfill Your Vow companion to
// actorBridge.completeVowItem. Returns { name, rank } of the resolved vow,
// or null when nothing matched. `actorId` / `itemId` (the roller, the scored
// Item) resolve the roller's own vow first — another PC's same-named vow used
// to be the one completed (issue #301 B02). `rank` is the rank's NAME: the
// Item holds the vendor's ChallengeRank number, which paid every vow as a
// dangerous one and threw in the fulfil card (issue #325 W01).
async function completeVowItemByName(vowName, { actorId = null, itemId = null, res = null } = {}) {
  const { primary, copies } = resolveVowItemCopies(vowName, { actorId, itemId });
  if (!primary) return null;
  let anyDone = false;
  for (const { actor, item } of copies) {
    if (item.system?.completed === true) continue;
    // Closed by Fulfill Your Vow — the session record's `by` (overhaul 4, D12).
    const done = await completeVowItem(actor, item.id, recordCause({ kind: "move", move: "fulfill_your_vow", res })).catch(err => {
      console.warn(`${MODULE_ID} | completeVowItemByName failed:`, err?.message ?? err);
      return false;
    });
    anyDone = anyDone || done;
  }
  const rank = primary.item.system?.rank;
  return anyDone ? { name: primary.item.name, rank: rank != null ? rankName(rank) : null } : null;
}

// GM-gated companion to registerNativeProgressRollHook: when a vow is fulfilled
// via the native foundry-ironsworn sheet roll, apply the module payoff (legacy +
// connection deepen + promised reward). Narration is handled separately, on the
// roller's keyed client; this runs on the canonical GM (world writes), reading
// the same broadcast roll card. Fail-safe + logs every skip (decisions.md).
function registerNativeFulfilConsequenceHook() {
  if (registerNativeFulfilConsequenceHook._installed) return;
  registerNativeFulfilConsequenceHook._installed = true;
  Hooks.on("createChatMessage", (message) => {
    try {
      if (!isCanonicalGM()) return;
      const parsed = parseIronswornProgressRoll(message?.content ?? "");
      if (!parsed) return;
      const moveId = classifyProgressRoll(parsed, nativeProgressSubtypeLookup(message, "native-fulfil"));
      if (!moveId) return;
      if (!rolledByPlayerCharacter(message)) {
        console.debug(`${MODULE_ID} | native-fulfil: "${parsed.source || "?"}" is not a player character's roll — no payoff, no recommit.`);
        return;
      }
      // The sheet roll's speaker is the PC who rolled.
      const actorId = typeof message?.speaker?.actor === "string" ? message.speaker.actor : null;
      // Its payoff is the move's: the gate is asked first (overhaul 4, design
      // §6.2) — a vow already closed, a bond already forged, someone who is
      // no connection of the roller's pays nothing, and the GMs are told why
      // (it was a debug line; the roll on the sheet stands). A Fulfill Your
      // Vow is asked of the vow it rolled, by its id (sheetRolledVowReading).
      const rolled = sheetRolledVowReading(moveId, parsed, actorId);
      void import("./moves/contracts/pressGate.js")
        .then(({ gatePress }) => gatePress(moveId, { actorId, reading: { target: parsed.source || null, ...rolled },
          sheetRoll: true, label: "native progress roll" }))
        .then((gate) => { if (gate.ok) payNativeProgressRoll(moveId, parsed, actorId, { itemId: rolled.targetId ?? null, res: message?.id ? `native-${message.id}` : null }); })
        .catch(err => console.warn(`${MODULE_ID} | native progress roll: its payoff failed:`, err?.message ?? err));
    } catch (err) {
      console.warn(`${MODULE_ID} | native-fulfil hook failed:`, err?.message ?? err);
    }
  });
}

/**
 * The vow a Fulfill Your Vow rolled on the system's sheet is asked of the move
 * gate by (registerNativeFulfilConsequenceHook): the roller's own vow of the
 * roll's exact name — the roll card names its Item as the sheet does
 * (resolveVowItemCopies' `ownOnly`, as sheetRolledVowIds) — by its Item id.
 * Asked of no vow, the gate let the payoff through whenever any vow was open,
 * so a forsaken vow rolled beside an open one was paid, and refused it when
 * none was, so a vow ticked complete by hand before its roll paid nothing. A
 * roll whose outcome pays is `rolledOnSheet`: a vow ticked by hand, neither
 * forsaken nor paid, is still that roll's to pay (the maintainer, 2026-11-29;
 * issue #407 NATIVE-VOW-TICKED-BEFORE-FULFIL). A miss is not — its recommit
 * offer's press refuses a closed vow (performVowRecommit), so none is offered.
 * Empty for another move, or a vow of that name the roller does not hold (the
 * gate is asked by the name alone, as before).
 *
 * @param {string} moveId
 * @param {Object} parsed — parseIronswornProgressRoll's
 * @param {string|null} actorId — the PC who rolled
 * @returns {{ targetId?: string, rolledOnSheet?: true }}
 */
function sheetRolledVowReading(moveId, parsed, actorId) {
  if (moveId !== "fulfill_your_vow" || !actorId) return {};
  try {
    const item = resolveVowItemCopies(parsed?.source, { actorId, ownOnly: true }).primary?.item ?? null;
    if (typeof item?.id !== "string" || !item.id) return {};
    return { targetId: item.id, ...(shouldPayFulfilledVow({ moveId, outcome: parsed.outcome }) ? { rolledOnSheet: true } : {}) };
  } catch (err) {
    console.warn(`${MODULE_ID} | native-fulfil: the vow "${parsed?.source ?? "?"}" could not be read — the gate is asked by its name:`, err?.message ?? err);
    return {};
  }
}

/**
 * What a vow's or a bond's progress roll on the system's sheet pays, once the
 * move gate has let it (registerNativeFulfilConsequenceHook): a fulfilment's
 * reward on the roller's copy, a forged bond, a miss's recommit offer.
 *
 * @param {string} moveId — "fulfill_your_vow" | "forge_a_bond" | another progress move
 * @param {Object} parsed — parseIronswornProgressRoll's
 * @param {string|null} actorId — the PC who rolled
 * @param {{ itemId?: string|null, res?: string|null }} [opts] — `itemId`: the vow Item the gate was asked of
 *   (sheetRolledVowReading); `res`: the roll's id on the session record (`native-<card id>`,
 *   recordSheetProgressRoll), what its legacy mark is recorded with (LEGACY-MARK-REACHES-NO-VIEW)
 */
function payNativeProgressRoll(moveId, parsed, actorId, { itemId = null, res = null } = {}) {
  if (shouldPayFulfilledVow({ moveId, outcome: parsed.outcome })) {
    // Their copy gets the reward — the vow the gate was asked of, by its id.
    payFulfilledVowNative(parsed.source, parsed.outcome, { actorId, itemId, res }).catch(err =>
      console.warn(`${MODULE_ID} | native-fulfil consequence failed:`, err?.message ?? err));
  } else if (shouldForgeBond({ moveId, outcome: parsed.outcome })) {
    // BOND-NATIVE-FORGE fix — a Forge a Bond rolled on the vendor sheet
    // used to narrate only; the record kept bonded:false and no legacy.
    // The roller's bond Item names the connection (issue #330 D5).
    payForgedBondNative(parsed.source, { actorId, res }).catch(err =>
      console.warn(`${MODULE_ID} | native-forge consequence failed:`, err?.message ?? err));
  } else if (parsed.outcome === "miss" && (moveId === "fulfill_your_vow" || moveId === "forge_a_bond")) {
    // A sheet roll's miss gets the recommit the pipeline offers (issue
    // #330 D1). The hook acted on hits only, so the player recommitted by
    // hand: the boxes cleared and the rank raised on every copy of the
    // vow, or on the connection's record and its bond Items (issue #331
    // X62).
    offerSheetMissRecommit(moveId, parsed.source, actorId).catch(err =>
      console.warn(`${MODULE_ID} | native recommit offer failed:`, err?.message ?? err));
  }
}

/**
 * The 🔁 Recommit offer for a Fulfill Your Vow or Forge a Bond missed on the
 * sheet (issue #331 X62) — the card the pipeline posts on its own miss (issue
 * #330 D1). A vow: the roller's vow Item of the roll's name (its copies, by
 * their vowId, are recommitted together). A bond: the connection
 * `findSheetBondConnection` resolves — a bond made by hand on the sheet
 * resolves to none, and a connection already bonded has no bond to recommit
 * to, so neither gets an offer.
 *
 * @param {"fulfill_your_vow"|"forge_a_bond"} moveId
 * @param {string|null} source — the roll card's source: the progress Item's name
 * @param {string|null} actorId — the roller
 */
async function offerSheetMissRecommit(moveId, source, actorId) {
  const name = String(source ?? "").trim();
  if (!name) return;
  if (moveId === "fulfill_your_vow") {
    const actor = actorId ? (game.actors?.get?.(actorId) ?? null) : null;
    const item  = actor?.items?.find?.(i => i?.type === "progress"
      && /vow/i.test(String(i?.system?.subtype ?? ""))
      && String(i?.name ?? "").trim().toLowerCase() === name.toLowerCase()) ?? null;
    await postVowRecommitOfferCard({ vowName: item?.name ?? name, itemId: item?.id ?? null, actorId });
    return;
  }
  const target = await findSheetBondConnection(name, actorId);
  if (target?.__hostId && !target.bonded) await postBondRecommitOfferCard(target, actorId);
  else console.debug(`${MODULE_ID} | bond recommit offer skipped — "${name}" is no un-bonded connection the module tracks.`);
}

/**
 * The module connection a Forge a Bond rolled on the sheet is about (issue
 * #330 D5): the roller's bond Item of that name, by the record id it carries
 * (`flags[MODULE].connectionId`, written by every creator — a renamed
 * connection's Item still finds its record), else the one active connection
 * of exactly that name. Never a fallback to another connection: the sheet
 * roll names its Item exactly, so a name no module connection has is a bond
 * the player made by hand, which the module does not track — the ladder's
 * sole-active rung forged the crew's one connection instead. The decided
 * Forge a Bond fallback (issue #301 B01) stays the pipeline's, whose target
 * the narration may only half name.
 *
 * @param {string|null} itemName — the roll card's source: the bond Item's name
 * @param {string|null} [actorId] — the roller (the roll card's speaker)
 * @returns {Promise<Object|null>} the record with `__hostId`, or null
 */
async function findSheetBondConnection(itemName, actorId = null) {
  const conn = await import("./entities/connection.js");
  const campaignState = game.settings.get(MODULE_ID, "campaignState") ?? {};
  const connections = (campaignState.connectionIds ?? [])
    .map(hostId => { const c = conn.getConnection(hostId); return c ? { ...c, __hostId: hostId } : null; })
    .filter(c => c && c.active !== false);
  const wanted = String(itemName ?? "").trim().toLowerCase();
  if (!wanted) return null;
  const actor = actorId ? (game.actors?.get?.(actorId) ?? null) : null;
  const item = actor?.items?.find?.(i => i?.type === "progress"
    && /bond|connection/i.test(String(i?.system?.subtype ?? ""))
    && String(i?.name ?? "").trim().toLowerCase() === wanted) ?? null;
  const keyedId = item?.flags?.[MODULE_ID]?.connectionId ?? null;
  if (keyedId) return connections.find(c => c._id === keyedId || c.__hostId === keyedId) ?? null;
  const named = connections.filter(c => String(c.name ?? "").trim().toLowerCase() === wanted);
  return named.length === 1 ? named[0] : null;
}

// GM-side companion to registerNativeFulfilConsequenceHook for Forge a Bond:
// flip the record to bonded and pay the rank-scaled bonds legacy, exactly as
// the pipeline forgeABond branch does. Idempotent — an already-bonded
// connection pays nothing (the bond can only forge once). Exported for unit
// testing.
export async function payForgedBondNative(connectionName, { actorId = null, res = null } = {}) {
  let claim = null;
  try {
    const conn = await import("./entities/connection.js");
    const target = await findSheetBondConnection(connectionName, actorId);
    if (!target?.__hostId) {
      console.debug(`${MODULE_ID} | native-forge: no module connection is "${connectionName ?? "?"}" — nothing forged.`);
      return;
    }
    if (target.bonded) return; // pay once — the bond can only forge once
    // Claimed before the first await, as payFulfilledVowNative does: two
    // rolls arriving together both found the bond unforged and both paid the
    // bonds legacy (issue #306 R04's sibling).
    if (_nativePayoffsInFlight.has(`bond:${target.__hostId}`)) {
      console.debug(`${MODULE_ID} | native-forge: "${target.name ?? connectionName}" is already being forged — not paid twice.`);
      return;
    }
    claim = `bond:${target.__hostId}`;
    _nativePayoffsInFlight.add(claim);

    // Forged by Forge a Bond rolled on the sheet — the session record's `by` (D12).
    await conn.forgeBond(target.__hostId, { by: { move: "forge_a_bond", res: null } });
    // The bonds legacy, read and written after the await (writeLegacyTicks).
    // A refused write is told to the GMs, with a Retry, and the forge card
    // says the legacy is not yet marked (issue #306 R04 — it was logged, and
    // the card claimed the ticks).
    const ticks  = legacyRewardTicks(target.rank, 0);
    const legacy = ticks > 0
      ? await runLegacyStep("bonds", ticks, { cause: recordCause({ kind: "move", move: "forge_a_bond", res }), creditedTo: actorId ?? null })
      : { ok: true };
    await postForgeABondCard(target, ticks, { legacyPending: !legacy.ok }).catch(err =>
      console.warn(`${MODULE_ID} | native-forge card failed:`, err?.message ?? err));
    // A refused legacy, or a box XP award that did not land (issue #309 N06).
    const failures = legacy.ok ? (legacy.xpFailures ?? []) : [{ step: "legacy", track: "bonds", ticks, ...legacy }];
    if (failures.length) {
      await postPayoffFailureCard({
        source: "forge", connectionName: target.name ?? connectionName ?? null, failures,
      }).catch(err => console.warn(`${MODULE_ID} | native-forge: failure card failed:`, err?.message ?? err));
    }
  } catch (err) {
    console.warn(`${MODULE_ID} | native-forge payoff failed:`, err?.message ?? err);
  } finally {
    if (claim) _nativePayoffsInFlight.delete(claim);
  }
}

// ── Payoff steps that fail on their own (issue #306 R04) ─────────────────────
//
// A vow fulfilled on the sheet, a won fight's promised reward and a bond
// forged on the sheet each apply writes after the move: a legacy, a
// connection's progress, a reward. Each used to swallow its own failure into
// the console — the step lost, nobody told, nothing to retry. Each step now
// returns { ok: true } once its writes have landed, or { ok: false, reason,
// error? }; the ones that did not land go to the GMs on one whispered card
// (postPayoffFailureCard) whose Retry re-runs only them, once ("payoff.retry"
// → src/moves/cardActions.js applyPayoffRetry → retryPayoffSteps). A
// fulfilment's steps are also recorded on every copy of the vow as they land
// (`fulfilPayoff`), so a Retry skips one that did.

const errText = (err) => String(err?.message ?? err ?? "unknown error");

/**
 * A legacy mark as a payoff step (writeLegacyTicks); reports, never throws.
 * Once the ticks land the step is done: a box XP award that did not land
 * rides along as `xpFailures`, a step of its own per PC — re-running the
 * legacy would add its ticks again (issue #309 N06). `mark`: the move that
 * pays it and its roller (LEGACY-MARK-REACHES-NO-VIEW).
 */
async function runLegacyStep(track, ticks, mark = {}) {
  let xpFailures;
  try {
    xpFailures = await writeLegacyTicks(track, ticks, mark);
  } catch (err) {
    console.warn(`${MODULE_ID} | ${track} legacy write failed:`, err?.message ?? err);
    return { ok: false, reason: "refused", error: errText(err) };
  }
  return xpFailures.length ? { ok: true, xpFailures } : { ok: true };
}

// A fulfilment's ledger — has `step` landed? (any copy recording it counts)
function payoffStepLanded(copies, step) {
  return copies.some(({ item }) => item?.flags?.[MODULE_ID]?.fulfilPayoff?.[step] === true);
}

// Record a landed step on every copy. Bookkeeping: a refused write is warned,
// not reported — the step itself landed.
async function recordPayoffStep(copies, step) {
  for (const { item } of copies) {
    if (typeof item?.setFlag !== "function") continue;
    const ledger = item.flags?.[MODULE_ID]?.fulfilPayoff ?? {};
    await item.setFlag(MODULE_ID, "fulfilPayoff", { ...ledger, [step]: true }).catch(err =>
      console.warn(`${MODULE_ID} | payoff ledger write failed on "${item.name ?? item.id}":`, err?.message ?? err));
  }
}

// Every copy of a payoff card's vow (completed ones included): by its vowId
// (isVowCopy — the flag, or the Item's own id for a vow whose stamp never
// landed), else by its exact name, the roller's copy first.
function payoffVowCopies({ vowId = null, vowName = null, actorId = null } = {}) {
  const all = collectPlayerVowItems();
  if (vowId) {
    const byId = all.filter(e => isVowCopy(e.item, vowId));
    if (byId.length) return byId;
  }
  const lo = String(vowName ?? "").trim().toLowerCase();
  const exact = lo ? all.filter(e => vowNameMatch(e, lo) === 2) : [];
  const primary = (actorId ? exact.find(e => e.actor?.id === actorId) : null) ?? exact[0] ?? null;
  return primary ? collectVowCopies(all, primary) : [];
}

const gmUserIds = () => Array.from(game.users ?? []).filter(u => u?.isGM).map(u => u.id);

// The PC meter each suffer move changes — a failure card line shows it as it stands.
const SUFFER_METERS = { lose_momentum: "momentum", endure_harm: "health", endure_stress: "spirit", sacrifice_resources: "supply" };
// The suffer moves that change a vehicle's or a companion's track, not a PC
// meter — the track a Pay the Price receipt names (ptpAssetReceipts).
const SUFFER_ASSET_TRACKS = { withstand_damage: "integrity", companion_takes_a_hit: "health" };

const PAYOFF_REASONS = {
  "refused":   "the world did not save it",
  "site-gone": "the site is no longer on the sector map",
  "sector-gone": "its sector is no longer stored",
  "sector-no-map": "its sector's map is not stored yet",
  "unclaimed": "the vow could not be marked paid, so nothing was applied",
  "not-found": "no connection by that name is open — renamed or deleted?",
  "connection-gone": "that connection is no longer open — severed or deleted?",
  "no-vow":    "no open vow by that name",
  "no-pc":     "no player character to receive it",
  "superseded": "the move's result was upgraded since, and its new outcome stands",
  "card-gone": "the move card is no longer in chat",
  "place-gone": "the place is no longer in the world",
  "victory-card-gone": "the victory card is no longer in chat, and its ⚑ was never pressed",
  "vow-completed": "the vow is fulfilled — nothing to mark",
  "vow-gone":  "the vow is on no character's sheet any more",
  // A suffer step's target, or an asset effect's track, not there at the
  // press — each printed its raw code (issue #364 PAYOFF-RETRY-SUFFER-TARGET-GONE).
  "no-vehicle":   "no vehicle to change",
  "no-companion": "no companion to change",
  "track-gone":   "its progress track is gone",
  "track-done":   "its progress track is finished",
  // A suffer step's mark of progress, and a vehicle's integrity it raises —
  // the suffer card's words (issue #364 PAYOFF-RETRY-SUFFER-PROGRESS-TRACK-GONE).
  "no-fight":        "no open fight was named",
  "fight-gone":      "its fight is gone",
  "fight-over":      "its fight is over",
  "expedition-gone": "its expedition is gone",
  "expedition-over": "its expedition is over",
  "no-expedition":   "no expedition is under way",
  "ambiguous":       "more than one is open — mark it in the Progress Tracks panel",
  "battered":        "the vehicle is battered: a Repair must clear that before its integrity can rise",
  "no-condition":    "the vehicle has no Battered condition to mark",
};

// Why a `final` outcome is owed nothing any more — its line under "Not
// applied — and no longer owed" (retryPayoffSteps). A reason not listed keeps
// its PAYOFF_REASONS text, which already says so (the vow fulfilled, a card no
// longer in chat, a result upgraded since).
const PAYOFF_FINAL_REASONS = {
  "no-pc": "the character's sheet is gone from the world, so there is no one left to receive it",
  "no-vow": "the vow is on no character's sheet any more",
  "no-vehicle": "the vehicle is no longer in the world",
  "no-companion": "the companion is no longer on the character's sheet",
  "track-gone": "its progress track is no longer in the world",
  "track-done": "its progress track is finished, so nothing is left to change on it",
  // A support vehicle's battered mark (issue #364 BATTERED-NO-CONDITION-LOOP).
  "no-condition": "the vehicle has no Battered condition to mark",
  "fight-gone": "its fight is no longer in the world",
  "fight-over": "its fight is over, so nothing is left to mark on it",
  "expedition-gone": "its expedition is no longer in the world",
  "expedition-over": "its expedition is over, so nothing is left to mark on it",
  // Not "no longer owed": what no Retry can run (retryPayoffSteps, `unreadable`).
  "invalid step": "this card's record of the step is not valid, so no Retry can run it",
};

// A payoff outcome's reason in words for a line a player reads — an upgraded
// move card's "Not applied", a warning: the GMs' payoff card's own tables, a
// `final` outcome's text first, and plain words for a code with neither. The
// raw code was printed there, "(vow-gone)" (issue #364 MOVE-CARD-RAW-REASON-CODE).
// Exported for an upgrade's own "Not applied" line — Aid Your Ally's ally gone
// since the move (resultUpgrade.js payAllyMomentum; issue #364
// UPGRADE-ALLY-GONE-BONUS-TO-ROLLER).
export function payoffReasonWords(reason, { final = false } = {}) {
  return (final ? PAYOFF_FINAL_REASONS[reason] : null) ?? PAYOFF_REASONS[reason] ?? "it could not be applied";
}

const PAYOFF_TITLES = {
  fulfil:      (c) => `Vow payoff incomplete — “${c.vowName ?? "your vow"}”`,
  fight:       (c) => `Victory reward incomplete — “${c.vowName ?? "your vow"}”`,
  forge:       (c) => `Bond payoff incomplete — ${c.connectionName ?? "the bond"}`,
  fightButton: (c) => `Victory card not applied — “${c.vowName ?? "your vow"}”`,
  legacyXp:    ()  => `Legacy not shown on a character sheet`,
  suffer:      (c) => `Consequence not applied — ${game.actors?.get?.(c.actorId)?.name ?? "your character"}`,
  upgrade:     (c) => `Upgraded result not fully applied — ${game.actors?.get?.(c.actorId)?.name ?? "your character"}`,
  session:     ()  => `Session momentum not given`,
  sessionClocks: () => `Session-start clock advance not saved`,
  rider:       (c) => `Asset effects not applied — ${game.actors?.get?.(c.actorId)?.name ?? "your character"}`,
  persist:     (c) => `Move not fully saved — ${game.actors?.get?.(c.actorId)?.name ?? "your character"}`,
};

/**
 * Tell the GMs which payoff steps did not land: one card, whispered to every
 * GM, listing each step — what it would apply, why it did not, and the value
 * it changes as it stands now. A save that reached the world but lost its
 * confirmation looks the same as a refused one, so the GM can check before
 * pressing Retry, which re-runs only these steps, once
 * (wirePayoffRetryButton). `retryable: false` (a won-fight card's button,
 * which is itself the retry: its action stays unapplied) posts the report
 * without one. `final`: what a Retry found it can never apply — nothing is
 * owed for it any more — told once on a card with no Retry, which says so
 * (retryPayoffSteps, issue #364 FIGHT-MILESTONE-CARD-GONE-UNPRESSED-RETRY-LOOP).
 * `unreadable`: steps the card's own record makes impossible to run again
 * ("invalid step") — told once on a card with no Retry too, but as what no
 * Retry can apply, to be applied by hand if still owed: nothing says they are
 * owed no longer (issue #364 PAYOFF-RETRY-INVALID-STEP-LOOP).
 * Exported for that button's GM-side handler.
 *
 * @param {{ source: "fulfil"|"fight"|"forge"|"fightButton"|"legacyXp"|"suffer"|"upgrade"|"session"|"sessionClocks"|"rider"|"persist", vowName?: string|null,
 *   vowId?: string|null, actorId?: string|null, outcome?: string|null,
 *   connectionName?: string|null, failures: Array<Object>, retryable?: boolean, final?: boolean,
 *   unreadable?: boolean }} card
 */
export async function postPayoffFailureCard({ source, vowName = null, vowId = null, actorId = null, outcome = null, connectionName = null, failures, retryable = true, final = false, unreadable = false }) {
  const context = { source, vowName, vowId, actorId, outcome, connectionName };
  const lines = [];
  for (const f of failures) lines.push(`<li>${await describePayoffFailure(f, context)}</li>`);
  const title = (PAYOFF_TITLES[source] ?? PAYOFF_TITLES.fulfil)(context);
  const withRetry = retryable && !final && !unreadable;
  const one = failures.length === 1;
  const footer = unreadable
    ? `<p class="sf-card-hint">No Retry is offered: it would read the same record on every press. If ${one ? "this is" : "these are"} still owed, apply ${one ? "it" : "them"} by hand. Only GMs see this card.</p>`
    : final
    ? `<p class="sf-card-hint">Nothing is owed for ${failures.length === 1 ? "this" : "these"} any more, so there is nothing to retry. Only GMs see this card.</p>`
    : withRetry
      ? `<p class="sf-card-hint">Check these values before retrying: a save that reached the world but lost its confirmation looks the same as a refused one. Only GMs see this card.</p>`
        + `<div class="sf-milestone-suggest-row"><button type="button" class="sf-followup-btn" data-action="sf-payoff-retry" `
        + `title="Apply the steps above again — once">↻ Retry these steps</button></div>`
      : `<p class="sf-card-hint">Its button on the victory card is live again — press it to retry. Only GMs see this card.</p>`;
  await ChatMessage.create({
    content: `<div class="sf-ptp-card sf-payoff-failure"><strong>${escapeChatHtml(title)}</strong>`
      + `<p>${unreadable ? `Not applied — and no Retry can apply ${one ? "it" : "them"}:` : final ? "Not applied — and no longer owed:" : "Not applied:"}</p><ul>${lines.join("")}</ul>${footer}</div>`,
    whisper: gmUserIds(),
    // steps: what a Retry re-runs — read from this GM-authored card, never
    // from the click (src/moves/cardActions.js applyPayoffRetry).
    flags: { [MODULE_ID]: {
      payoffFailureCard: true, retryable: withRetry, resolved: false, ...context,
      steps: failures.map(payoffStepRecord),
    } },
  });
}

/**
 * What made a failed step's write, as its Retry carries it — the session
 * record's `by` (overhaul 4, D12): a move's `{ move, res }`, `"hand"` or
 * `"setup"`; null for anything else, or none (RECORD-BY-GAPS: a Retry's
 * deepen and a rider's mark were recorded without it).
 */
function payoffStepBy(by) {
  if (by === "hand" || by === "setup") return by;
  if (!by || typeof by !== "object" || typeof by.move !== "string" || !by.move) return null;
  return { move: by.move, res: typeof by.res === "string" && by.res ? by.res : null };
}

// What a Retry needs of a failed step — its display fields stay on the card's text.
function payoffStepRecord(f) {
  switch (f?.step) {
    case "legacy":      return { step: "legacy", track: f.track ?? null, ticks: f.ticks ?? 0 };
    // connectionId: the connection's NPC card, when the vow's link carries it — whose bond the Retry deepens.
    case "deepen":      return { step: "deepen", connectionName: f.connectionName ?? null, marks: f.marks ?? 1,
      ...(typeof f.connectionId === "string" && f.connectionId ? { connectionId: f.connectionId } : {}),
      ...(payoffStepBy(f.by) ? { by: payoffStepBy(f.by) } : {}) };
    case "rewardGrant": return { step: "rewardGrant", pcId: f.pcId ?? null, reward: f.reward ?? null, plan: f.plan ?? null };
    case "rewardUpgrade": return { step: "rewardUpgrade", rewardDescription: f.rewardDescription ?? null };
    case "milestone":   return { step: "milestone", marks: f.marks ?? 1 };
    case "milestoneUpgrade": return { step: "milestoneUpgrade", cardId: f.cardId ?? null, marks: f.marks ?? 1, lacking: f.lacking ?? null,
      whenPressed: f.whenPressed ?? null };
    case "xp":       return { step: "xp", pcId: f.pcId ?? null, xp: f.xp ?? 0, track: f.track ?? null, boxes: f.boxes ?? 1 };
    case "suffer":      return { step: "suffer", call: f.call ?? null, opts: f.opts ?? {} };
    case "choiceCard":  return { step: "choiceCard", pcId: f.pcId ?? null, moveId: f.moveId ?? null, moveName: f.moveName ?? null,
      sufferPrompt: f.sufferPrompt ?? null, executorOpts: f.executorOpts ?? {}, resolutionId: f.resolutionId ?? null };
    case "upgrade":     return upgradeStepRecord(f);
    case "upgradeOpen": return { step: "upgradeOpen", messageId: f.messageId ?? null, moveName: f.moveName ?? null,
      kinds: (Array.isArray(f.kinds) ? f.kinds : []).filter(k => k === "burn" || k === "improve") };
    case "heldWait":    return { step: "heldWait", messageId: f.messageId ?? null, moveName: f.moveName ?? null,
      by: f.by === "improve" ? "improve" : "burn" };
    case "momentum":    return { step: "momentum", pcId: f.pcId ?? null, amount: f.amount ?? 1, sessionId: f.sessionId ?? null, award: f.award ?? null };
    case "clocks":      return { step: "clocks", sessionId: f.sessionId ?? null,
      clocks: (Array.isArray(f.clocks) ? f.clocks : []).map(c => ({ _id: c?._id ?? null, name: c?.name ?? null, filled: c?.filled ?? 0, segments: c?.segments ?? null })) };
    case "rider":       return { step: "rider", rider: f.rider ?? null, track: f.track ?? null, shipActorId: f.shipActorId ?? null,
      ...(payoffStepBy(f.by) ? { by: payoffStepBy(f.by) } : {}) };
    case "arrival":     return { step: "arrival", locationId: f.locationId ?? null, locationType: f.locationType ?? null, name: f.name ?? null };
    case "site":        return { step: "site", sectorId: f.sectorId ?? null, siteId: f.siteId ?? null, name: f.name ?? null };
    case "uncharted":   return { step: "uncharted", sectorId: f.sectorId ?? null, name: f.name ?? null,
      site: f.site ? { id: f.site.id ?? null, type: f.site.type ?? null, name: f.site.name ?? null, discovered: false,
        gridX: f.site.gridX ?? null, gridY: f.site.gridY ?? null, nearestSettlementId: f.site.nearestSettlementId ?? null,
        actorId: f.site.actorId ?? null, workingLabel: true } : null };
    default:            return { step: f?.step ?? "reward" };
  }
}

// One failed step, as a line of the GM card: what, why, and its value now.
async function describePayoffFailure(f, { vowName, vowId = null, actorId }) {
  const why = escapeChatHtml((f.final === true ? PAYOFF_FINAL_REASONS[f.reason] : null) ?? PAYOFF_REASONS[f.reason] ?? f.reason ?? "it failed")
    + (f.error ? ` <span class="sf-card-hint">(${escapeChatHtml(f.error)})</span>` : "");
  const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
  try {
    switch (f.step) {
      case "legacy": {
        const track = game.settings.get(MODULE_ID, "campaignState")?.legacyTracks?.[f.track];
        const now   = track?.ticks ?? 0;
        return `${escapeChatHtml(LEGACY_LABELS[f.track] ?? f.track)} legacy: +${plural(f.ticks, "tick")} — ${why}. It stands at ${now}/40 ticks now${track?.cleared ? " (cleared)" : ""}.`;
      }
      case "deepen": {
        const target = await findOpenConnection(f.connectionName, f.connectionId ?? null);
        // Named as its card is called now: found by its id, it may have been renamed since.
        const who = escapeChatHtml(target?.name ?? f.connectionName ?? "your connection");
        // A bond already forged takes no progress: the step is the offer of
        // its Develop Your Relationship roll (deepenLinkedConnection).
        if (target?.bonded === true) {
          return `Your bond with ${who}: the offer of a Develop Your Relationship roll (the bond is already forged, so no progress is marked) — ${why}.`;
        }
        const now = target ? ` It stands at ${Number(target.relationshipTicks ?? 0)}/40 ticks now.` : "";
        return `Your bond with ${who}: +${plural(f.marks, "milestone")} of relationship progress — ${why}.${now}`;
      }
      case "suffer": {
        // A suffer pick's write (issue #309 N07): the PC meter it changes, as it stands now.
        // A benefit named for an aided ally or a Heal's patient is theirs, as
        // its Retry applies it (sufferDialog runSufferResolution; a move's
        // refused meters, issue #336 Y16) — and one gone since is nobody's:
        // the line named the roller, whose meter it showed (issue #364
        // AID-ALLY-GONE-BENEFIT-TO-ROLLER).
        const { sufferCallBeneficiaryId } = await import("./moves/sufferDialog.js");
        const forId = sufferCallBeneficiaryId(f.call, f.opts ?? {});
        const pcId  = forId ?? actorId;
        const pc    = pcId ? getActor(pcId) : null;
        const roller = forId && !pc && actorId ? getActor(actorId) : null;
        const who   = pc?.name
          ?? (forId ? `the character ${roller?.name ?? "the roller"} ${forId === f.opts?.allyActorId ? "aided" : "cared for"}` : "the character");
        const meter = f.call?.kind === "meter" ? f.call.meterKey : SUFFER_METERS[f.call?.sufferId];
        const value = meter ? readCharacterSnapshot(pc)?.meters?.[meter] : undefined;
        const now   = value !== undefined ? ` ${escapeChatHtml(pc?.name ?? "")}'s ${meter} stands at ${value} now.` : "";
        return `${escapeChatHtml(summarizeSufferCalls([f.call]))} for ${escapeChatHtml(who)} — ${why}.${now}`;
      }
      case "choiceCard": {
        // A move's suffer-choice card the world refused (ERROR-TEXT-BLAMES-KEY).
        const pc = f.pcId ? (game.actors?.get?.(f.pcId) ?? null) : null;
        const open = f.reason === "refused" ? " Nothing on it has been chosen yet." : "";
        return `${escapeChatHtml(pc?.name ?? "The character")}'s choice card from ${escapeChatHtml(f.moveName ?? "the move")} — ${why}.${open}`;
      }
      case "upgrade":
        // A burn's or an improvement's write after its claim (issue #311 P06).
        return describeUpgradeStep(f, why);
      case "upgradeOpen": {
        // The stamp opening a recorded move card's Burn / Improve (issue #344 A02).
        const { upgradeButtonNames } = await import("./moves/resultUpgrade.js");
        const pc   = actorId ? (game.actors?.get?.(actorId) ?? null) : null;
        const card = f.messageId ? (game.messages?.get?.(f.messageId) ?? null) : null;
        const cf   = card?.flags?.[MODULE_ID] ?? {};
        const open = (f.kinds ?? []).every(k => cf[k]?.originalApplied === true);
        const now  = !card ? " The card is no longer in chat."
          : open ? " It is open now."
          : " Its buttons wait until this lands; the result is recorded, and its roller has not decided.";
        return `${escapeChatHtml(upgradeButtonNames(f.kinds))} on ${escapeChatHtml(pc?.name ?? "the roller")}'s ${escapeChatHtml(f.moveName ?? "move")} card, opened once its result was recorded — ${why}.${now}`;
      }
      case "heldWait": {
        // A held result's wait its Burn / Improve could not close (issue #364 HELD-CARD-WAIT-NOT-CLOSED-STAYS-OPEN).
        const pc   = actorId ? (game.actors?.get?.(actorId) ?? null) : null;
        const card = f.messageId ? (game.messages?.get?.(f.messageId) ?? null) : null;
        const now  = !card ? " The card is no longer in chat."
          : card.flags?.[MODULE_ID]?.awaitingUpgrade?.open !== true ? " It is closed now."
          : " Until it is, the card still offers Keep the result — the upgraded result is paid and narrated already.";
        return `${escapeChatHtml(pc?.name ?? "The roller")}'s ${escapeChatHtml(f.moveName ?? "move")} card, closed to Burn / Improve / Keep once its ${f.by === "improve" ? "Improve Result" : "Burn Momentum"} was applied — ${why}.${now}`;
      }
      case "momentum": {
        // A PC's Begin / End a Session momentum (issue #311 P08).
        const pc  = f.pcId ? (game.actors?.get?.(f.pcId) ?? null) : null;
        const who = escapeChatHtml(pc?.name ?? "a character");
        const now = pc ? ` ${who}'s momentum stands at ${readCharacterSnapshot(pc)?.meters?.momentum ?? "?"} now.` : "";
        return `+${f.amount ?? 1} momentum for ${who}${f.award ? ` (${escapeChatHtml(f.award)})` : ""} — ${why}.${now}`;
      }
      case "rider":
        // An asset effect after a move (issue #315 S08).
        return describeRiderStep(f, why, actorId);
      case "arrival": {
        // A move's arrival whose record the world refused (issue #331 X18).
        const stored = game.settings.get(MODULE_ID, "campaignState") ?? {};
        const here   = stored.currentLocationId ? (currentLocationForEntityId(stored.currentLocationId)?.entity?.name ?? "another place") : "nowhere";
        return `The crew's current location: ${escapeChatHtml(f.name ?? "the destination")} — ${why}. It is ${escapeChatHtml(here)} now.`;
      }
      case "site": {
        // A move's site reveal whose record the world refused (issue #331 X18).
        const sector = (game.settings.get(MODULE_ID, "campaignState")?.sectors ?? []).find(x => x?.id === f.sectorId);
        const site   = sector?.mapData?.discoveries?.find?.(d => d?.id === f.siteId);
        const now    = !site ? (f.final === true ? "" : " It is no longer on the map.") : site.discovered ? " It is charted now." : " It is still uncharted on the map.";
        return `The site ${escapeChatHtml(f.name ?? "it reached")} charted as discovered — ${why}.${now}`;
      }
      case "uncharted": {
        // An uncharted destination whose move record the world refused (issue #362 AC49).
        const sector = (game.settings.get(MODULE_ID, "campaignState")?.sectors ?? []).find(x => x?.id === f.sectorId);
        const onMap  = !!sector?.mapData?.discoveries?.some?.(d => d?.id === f.site?.id);
        const now    = !sector ? (f.final === true ? "" : " Its sector is no longer stored.")
          : onMap ? " It is on the map now."
          : " Until it is, the expedition that set out for it charts nothing when it is finished.";
        return `The uncharted destination ${escapeChatHtml(f.name ?? "the crew set out for")} recorded on the sector map — ${why}.${now}`;
      }
      case "clocks": {
        // A session-start campaign clock advance the world refused (issue #316 T04).
        const live = game.settings.get(MODULE_ID, "campaignState")?.clocks ?? [];
        const parts = (f.clocks ?? []).map(c => {
          const now = live.find(x => x._id === c._id);
          const standing = now ? ` (stands at ${now.filled ?? 0}/${now.segments} now)` : " (no longer on the list)";
          return `${escapeChatHtml(c.name ?? "a clock")} to ${c.filled}/${c.segments ?? "?"}${standing}`;
        });
        return `Begin a Session's campaign clock advance: ${parts.join("; ")} — ${why}. The oracle's roll stands; Retry saves it without rolling again.`;
      }
      case "xp": {
        // A legacy mark's write to a PC's sheet (issue #326 D3): the sheet's
        // legacy, and the XP it shows, as they stand now.
        const pc    = f.pcId ? (game.actors?.get?.(f.pcId) ?? null) : null;
        const who   = escapeChatHtml(pc?.name ?? "a character");
        const label = escapeChatHtml(LEGACY_LABELS[f.track] ?? f.track);
        const now   = pc ? ` ${who}'s sheet shows ${readSheetLegacy(pc, f.track)} ${label} ticks and ${readCharacterSnapshot(pc)?.xp?.value ?? 0} XP now.` : "";
        const earned = f.xp > 0 ? ` (+${f.xp} XP earned by a filled box)` : "";
        return `The ${label} legacy on ${who}'s character sheet${earned} — ${why}.${now}`;
      }
      case "milestone": {
        const vow = readVows(resolveVowHolderActor(vowName, actorId)).find(v => v.name === vowName && !v.completed);
        const now = vow ? ` It stands at ${vow.ticks}/40 ticks now.` : "";
        return `⚑ Milestone ×${f.marks ?? 1} on “${escapeChatHtml(vowName ?? "your vow")}” — ${why}.${now}`;
      }
      case "milestoneUpgrade": {
        // A weak-hit win's milestone raised to the strong hit's (issue #364
        // WON-FIGHT-MILESTONE-UPGRADE-NO-RETRY): the count the victory card
        // shows now, or — its ⚑ pressed — where the vow stands.
        const safeVow = escapeChatHtml(vowName ?? "your vow");
        const victory = typeof f.cardId === "string" ? (game.messages?.get?.(f.cardId)?.flags?.[MODULE_ID] ?? null) : null;
        if (!(Number(f.lacking) > 0)) {
          const shown = victory?.fightVowCard === true ? Number(victory.marks) : NaN;
          const now = !Number.isFinite(shown) ? ""
            : shown >= Number(f.marks)
              ? ` The card shows ×${shown} now, though the raise was not confirmed: a Retry changes nothing.`
              : ` The card shows ×${shown} now.`;
          return `The victory card's ⚑ milestone on “${safeVow}” raised to ×${f.marks ?? 1}, for a win upgraded from a weak hit — ${why}.${now}`;
        }
        const byId = fightCardVow({ vowId, actorId });
        const vow = byId?.item
          ? readVows(byId.holder).find(v => v.id === byId.item.id)
          : readVows(resolveVowHolderActor(vowName, actorId)).find(v => v.name === vowName && !v.completed);
        const now = vow ? ` It stands at ${vow.ticks}/40 ticks now.` : "";
        return `⚑ ${plural(Number(f.lacking), "more milestone mark")} on “${safeVow}”, for a win upgraded from a weak hit after its ⚑ was pressed — ${why}.${now}`;
      }
      case "rewardGrant": {
        const pc   = f.pcId ? (game.actors?.get?.(f.pcId) ?? null) : null;
        const who  = escapeChatHtml(pc?.name ?? "the character");
        // Its holder's sheet gone, on a shared vow: the vow's other
        // characters, whom a GM may give it to by hand (decided — issue #364
        // PAYOFF-RETRY-SHARED-REWARD-HOLDER-GONE). A vow on one sheet alone
        // keeps the line below.
        const others = f.final === true && f.reason === "no-pc" && Array.isArray(f.otherHolders) ? f.otherHolders.filter(Boolean) : [];
        if (others.length) {
          const named = others.map(n => escapeChatHtml(n));
          const list = named.length > 1 ? `${named.slice(0, -1).join(", ")} or ${named.at(-1)}` : named[0];
          return `The promised reward “${escapeChatHtml(f.reward?.description ?? "your reward")}” — recorded as earned, but not given: the character's sheet is gone from the world. `
            + `The vow is shared, so a GM can give it by hand to another of its characters — ${list}.`;
        }
        const form = f.plan?.form;
        const meter = (form === "supply" || form === "momentum") ? readCharacterSnapshot(pc)?.meters?.[form] : undefined;
        const now  = meter !== undefined ? ` ${who}'s ${form} stands at ${meter} now; this adds ${f.plan?.amount ?? 1}.` : "";
        return `The promised reward “${escapeChatHtml(f.reward?.description ?? "your reward")}” — recorded as earned, but not given to ${who}: ${why}.${now}`;
      }
      case "rewardUpgrade": {
        // A weak-hit win's reward raised to the strong hit's, its claim
        // refused (issue #364 WON-FIGHT-REWARD-UPGRADE-NO-RETRY): how the
        // reward is recorded now — a claim that landed unconfirmed leaves
        // the Retry nothing to give.
        const rewards = payoffVowCopies({ vowId, vowName, actorId }).map(({ item }) => item?.flags?.[MODULE_ID]?.reward).filter(Boolean);
        const now = rewards.some(r => r.status === "granted" && r.grantedAt === "weak_hit")
          ? " It is recorded as granted on the weak hit now, and nothing more was given."
          : rewards.some(r => r.status === "granted" && r.grantedAt === "strong_hit")
            ? " It is recorded as the strong hit's now, though nothing more was given: a Retry gives nothing — hand over the difference yourself."
            : "";
        return `The strong hit's share of the promised reward${f.rewardDescription ? ` “${escapeChatHtml(f.rewardDescription)}”` : ""}, for a win upgraded from a weak hit — ${why}.${now}`;
      }
      default:
        // A won fight whose vow is on no sheet at the win: whatever reward it
        // promised left with it, and no other vow's is given in its place
        // (applyWonFightPayoff; issue #364 WON-FIGHT-REWARD-DELETED-VOW-SOLE-OPEN).
        if (f.servedGone === true) {
          return `Any reward promised for “${escapeChatHtml(vowName ?? "the vow")}” — ${why}; none was given, and no other vow's reward in its place.`;
        }
        // A closing line for a step name nothing here runs (a card another
        // version wrote, or a damaged one): named as recorded, never as the reward.
        if (f.final === true && typeof f.step === "string" && f.step && f.step !== "reward") {
          return `The step this card records as “${escapeChatHtml(f.step)}” — ${why}.`;
        }
        return `The promised reward${f.rewardDescription ? ` “${escapeChatHtml(f.rewardDescription)}”` : ""} — ${why}; nothing was given.`;
    }
  } catch (err) {
    console.warn(`${MODULE_ID} | payoff failure line failed:`, err?.message ?? err);
    return `${escapeChatHtml(f.step ?? "A step")} — ${why}.`;
  }
}

/**
 * The GM side of a payoff card's Retry, once the card is claimed: each step
 * runs again unless a fulfilment's ledger says it landed meanwhile, and any
 * that fail again go on a fresh card with its own Retry. A step whose outcome
 * is `final` — nothing a Retry could ever apply, and nothing owed for it: a
 * won fight's milestone raise with the victory card gone and its ⚑ never
 * pressed — goes on no Retry card: the GMs are told once, on a card without
 * one, and the pressed card stays resolved. It went on a fresh Retry card
 * like any other, so every press posted another whose Retry could not succeed
 * (issue #364 FIGHT-MILESTONE-CARD-GONE-UNPRESSED-RETRY-LOOP). So does a
 * step whose character's sheet is gone (PC_GONE), and a reward step whose
 * vow is on no sheet (VOW_GONE). A step answered "invalid step" — by
 * runPayoffStep or any runner it calls: a value out of range, a shape or a
 * step name nothing here runs — goes on no Retry card either: the card's
 * record never changes, so every press read it the same and posted another
 * card whose Retry could not succeed. It is told once as what no Retry can
 * apply (`unreadable`), never as no longer owed (issue #364
 * PAYOFF-RETRY-INVALID-STEP-LOOP). Every value comes from the GM-authored card. Exported for src/moves/cardActions.js applyPayoffRetry.
 *
 * @param {Object} card — the failure card's module flags
 * @returns {Promise<Array<Object>>} the steps that failed again (a `final` one is not among them)
 */
export async function retryPayoffSteps(card) {
  const fulfil = card?.source === "fulfil";
  const copies = (fulfil || card?.source === "fight") ? payoffVowCopies(card ?? {}) : [];
  const failures = [];
  // What a Retry can never apply (`final`): told, with no Retry.
  const settled = [];
  // What no Retry can run — the card's record of the step is not valid: told
  // once too, as not applied and to be applied by hand if still owed.
  const unreadable = [];
  for (const s of Array.isArray(card?.steps) ? card.steps : []) {
    const ledgerStep = s?.step === "rewardGrant" ? "reward" : s?.step;
    // A PC's box XP is on no ledger: only this card's Retry gives it.
    const onLedger = fulfil && s?.step !== "xp";
    if (onLedger && payoffStepLanded(copies, ledgerStep)) continue;
    const res = await runPayoffStep(s, card, copies);
    if (res?.ok) {
      if (onLedger && !res.skipped) await recordPayoffStep(copies, ledgerStep);
      failures.push(...(res.xpFailures ?? []));
    } else if (res?.reason === "invalid step") {
      unreadable.push({ ...s, ...res, final: true, step: s?.step });
    } else if (res?.final === true) {
      settled.push({ ...s, ...res, step: s?.step });
    } else {
      failures.push({ ...s, ...res, step: res?.step ?? s?.step });
    }
  }
  if (settled.length) {
    await postPayoffFailureCard({
      source: card.source, vowName: card.vowName ?? null, vowId: card.vowId ?? null, actorId: card.actorId ?? null,
      outcome: card.outcome ?? null, connectionName: card.connectionName ?? null, failures: settled, final: true,
    }).catch(err => console.warn(`${MODULE_ID} | payoff retry: the card for what is no longer owed failed:`, err?.message ?? err));
  }
  if (unreadable.length) {
    await postPayoffFailureCard({
      source: card.source, vowName: card.vowName ?? null, vowId: card.vowId ?? null, actorId: card.actorId ?? null,
      outcome: card.outcome ?? null, connectionName: card.connectionName ?? null, failures: unreadable, unreadable: true,
    }).catch(err => console.warn(`${MODULE_ID} | payoff retry: the card for what no Retry can run failed:`, err?.message ?? err));
  }
  if (failures.length) {
    await postPayoffFailureCard({
      source: card.source, vowName: card.vowName ?? null, vowId: card.vowId ?? null, actorId: card.actorId ?? null,
      outcome: card.outcome ?? null, connectionName: card.connectionName ?? null, failures,
    }).catch(err => console.warn(`${MODULE_ID} | payoff retry: failure card failed:`, err?.message ?? err));
  }
  return failures;
}

// The names of the characters holding a copy of a payoff card's vow other
// than `pcId`'s — a shared vow's (the crew's inciting vow, flagged
// `sharedVow` on every sheet, or any vow whose copies are on several
// sheets). Empty for a vow on one sheet alone.
function otherVowHolderNames(copies, pcId) {
  const names = new Map();
  for (const { actor } of Array.isArray(copies) ? copies : []) {
    if (actor?.id && actor.id !== pcId && !names.has(actor.id)) names.set(actor.id, actor.name ?? "a character");
  }
  return [...names.values()];
}

// A step's character no longer in the world — its Actor deleted since the
// card was posted (or no longer a player character's): the step names it by
// id, so no later press finds one either. `final`: the GMs' Retry says so
// once, on a card with no Retry — as a plain failure it went on a fresh Retry
// card on every press (retryPayoffSteps; issue #364
// PAYOFF-RETRY-CHARACTER-GONE-LOOP).
const PC_GONE = Object.freeze({ ok: false, final: true, reason: "no-pc" });

// A reward step's vow on no character's sheet any more: no copy by the card's
// vow id, nor by its exact name — fulfilled copies count as there
// (payoffVowCopies), so this is a vow deleted from every sheet, as
// upgradeFightVowMilestone's "vow-gone" is. No reward is left to claim or to
// raise, on this press or a later one: `final`. As a plain failure it went on
// a fresh Retry card on every press (issue #364 PAYOFF-RETRY-VOW-GONE-REWARD-LOOP).
const VOW_GONE = Object.freeze({ ok: false, final: true, reason: "no-vow" });

// Whether a site's uncharted destination record still waits on a Retry: a
// step of the card being retried (claimed before its steps run, it may land
// or go on a fresh Retry card) or of another payoff card in chat whose Retry
// is still live. Until it lands the site is on no map, so a Retry of its
// reveal answers "site-gone" without that being final (runPayoffStep; issue
// #364 PAYOFF-RETRY-SITE-SECTOR-GONE).
function unchartedRecordAwaitsRetry(siteId, card) {
  if (typeof siteId !== "string" || !siteId) return false;
  const holds = (steps) => (Array.isArray(steps) ? steps : []).some(x => x?.step === "uncharted" && x.site?.id === siteId);
  if (holds(card?.steps)) return true;
  return (game.messages?.contents ?? []).some(m => {
    const f = m?.flags?.[MODULE_ID];
    return f?.payoffFailureCard === true && f.retryable !== false && f.resolved !== true && holds(f.steps);
  });
}

// Run one failed step again. The card is GM-authored, but its values are still
// checked: a legacy is one of the three tracks, 1–40 ticks. A record that
// fails its check answers "invalid step", here and in every runner this calls:
// the Retry reads that answer as one no later press can change (retryPayoffSteps).
async function runPayoffStep(s, card, copies) {
  switch (s?.step) {
    case "legacy": {
      const ticks = Math.floor(Number(s.ticks));
      if (!LEGACY_LABELS[s.track] || !(ticks > 0 && ticks <= 40)) return { ok: false, reason: "invalid step" };
      return runLegacyStep(s.track, ticks);
    }
    case "deepen":
      // A step recorded before the link carried its card's id reads it off the vow.
      // A bond forged by now is offered its roll, as the card's roller's.
      return deepenLinkedConnection(s.connectionName ?? null, Math.max(1, Math.floor(Number(s.marks)) || 1),
        { connectionId: (typeof s.connectionId === "string" && s.connectionId ? s.connectionId : null) ?? linkedConnectionIdOf(copies),
          actorId: typeof card?.actorId === "string" && card.actorId ? card.actorId : null,
          // What made it, as the step that failed recorded it (RECORD-BY-GAPS).
          by: payoffStepBy(s.by) });
    case "reward":
      if (!copies.length) return VOW_GONE;
      return grantLinkedVowReward(card.vowName ?? null, card.outcome ?? null, { actorId: card.actorId ?? null, copies });
    case "suffer": {
      // A suffer pick's refused write, applied for the card's PC (issue #309 N07).
      const { runSufferResolution, isRetryableSufferCall, sufferTargetGoneForGood } = await import("./moves/sufferDialog.js");
      const pc = card?.actorId ? (game.actors?.get?.(card.actorId) ?? null) : null;
      if (!isRetryableSufferCall(s.call)) return { ok: false, reason: "invalid step" };
      if (!isPlayerCharacterActor(pc)) return PC_GONE;
      // A target not there is told on this Retry's own card: the executor's
      // "Vehicle not found" card said it again on every press
      // (`skipMissingCard`, a flag of this run alone — never stored).
      const [res] = await runSufferResolution([s.call], pc, { ...(s.opts ?? {}), skipMissingCard: true });
      // The vehicle, companion or track the step names by id gone since, or
      // that track finished: no later press finds it either — `final`, told
      // once with no Retry. It went on a fresh Retry card each time (issue
      // #364 PAYOFF-RETRY-SUFFER-TARGET-GONE). A target it does not name (the
      // command vehicle, the only companion) may be there on a later press.
      if (res?.ok === false && sufferTargetGoneForGood(s.call, s.opts ?? {}, res)) return { ...res, ok: false, final: true };
      return res?.ok === false ? { ...res, ok: false } : { ok: true };
    }
    case "choiceCard": {
      // A move's suffer-choice card the world refused (ERROR-TEXT-BLAMES-KEY):
      // posted for its own PC — unless the move's result was upgraded since,
      // when its new outcome's card stands (issue #311 P03).
      const { upgradeKindFor } = await import("./moves/resultUpgrade.js");
      const { postSufferChoiceCard } = await import("./moves/sufferCard.js");
      const pc = s.pcId ? (game.actors?.get?.(s.pcId) ?? null) : null;
      if (!isPlayerCharacterActor(pc)) return PC_GONE;
      if (!["any", "enumerated"].includes(s.sufferPrompt?.kind)) return { ok: false, reason: "invalid step" };
      // Upgraded since: the claim on the move card (`burn` / `improve`
      // `.consumed`) is never released, so the old outcome's card is owed on
      // no later press either — `final`, told once with no Retry. It went on
      // a fresh Retry card each time (issue #364
      // PAYOFF-RETRY-SUPERSEDED-CHOICE-LOOP).
      if (s.resolutionId && upgradeKindFor(s.resolutionId)) return { ok: false, final: true, reason: "superseded" };
      const card = await postSufferChoiceCard({
        sufferPrompt: s.sufferPrompt, actor: pc, executorOpts: s.executorOpts ?? {},
        moveId: s.moveId ?? null, resolutionId: s.resolutionId ?? null,
      });
      return card ? { ok: true } : { ok: false, reason: "refused" };
    }
    case "upgrade":
      // A burn's or an improvement's write refused after its claim (issue #311 P06).
      return retryUpgradeStep(s);
    case "upgradeOpen": {
      // The stamp opening a recorded move card's Burn / Improve (issue #344
      // A02): its original outcome is on the sheet, so the card opens — what
      // has closed it since (a Keep, a later move, a round's close) still does.
      const { openRecordedUpgrades } = await import("./moves/resultUpgrade.js");
      const card = typeof s.messageId === "string" ? (game.messages?.get?.(s.messageId) ?? null) : null;
      // The move card deleted since: no card to open, now or on any later
      // press — `final`, told once with no Retry. It went on a fresh Retry
      // card each time (issue #364 UPGRADE-OPEN-RETRY-CARD-GONE-LOOP).
      if (!card) return { ok: false, final: true, reason: "card-gone" };
      return openRecordedUpgrades(card, s.kinds);
    }
    case "heldWait": {
      // A held result's wait its Burn / Improve could not close (issue #364
      // HELD-CARD-WAIT-NOT-CLOSED-STAYS-OPEN): closed now, and only closed —
      // the upgraded result was paid and narrated when it was applied. The
      // move card deleted since: nothing to close, on any later press.
      const { closeUpgradedWait } = await import("./moves/heldResult.js");
      const card = typeof s.messageId === "string" ? (game.messages?.get?.(s.messageId) ?? null) : null;
      if (!card) return { ok: false, final: true, reason: "card-gone" };
      return closeUpgradedWait(card, s.by);
    }
    case "rider":
      // An asset effect the world refused after a move (issue #315 S08).
      return retryRiderStep(s, card?.actorId ?? null);
    case "arrival": {
      // A move's arrival whose record the world refused (issue #331 X18):
      // the place it reached, written onto the latest store (on the client's
      // campaignState write chain — CAMPSTATE-CHAIN-REST).
      const placeId = typeof s.locationId === "string" && s.locationId ? s.locationId : null;
      const located = currentLocationForEntityId(placeId);
      // The place deleted since — its record named a document that is gone,
      // or no longer a settlement, location or planet: nowhere to arrive, on
      // this press or a later one. `final`, told once with no Retry. It
      // answered "invalid step", and before that answer was read as final it
      // went on a fresh Retry card each time; as an unreadable record it was
      // then told as one to apply by hand, which nobody can (issue #364
      // PAYOFF-RETRY-ARRIVAL-PLACE-GONE-LOOP). A record that names its place
      // under another type is still not valid.
      if (placeId && !located) return { ok: false, final: true, reason: "place-gone" };
      if (!located || located.type !== s.locationType) return { ok: false, reason: "invalid step" };
      try {
        await serialiseCampaignStateWrite(() => {
          const stored = game.settings.get(MODULE_ID, "campaignState") ?? {};
          return game.settings.set(MODULE_ID, "campaignState", { ...stored, currentLocationId: located.id, currentLocationType: located.type });
        }, "payoff retry: arrival");
        return { ok: true };
      } catch (err) {
        console.warn(`${MODULE_ID} | payoff retry: the arrival was refused again:`, err?.message ?? err);
        return { ok: false, reason: "refused", error: errText(err) };
      }
    }
    case "site": {
      // A move's site reveal whose record the world refused (issue #331 X18).
      const { saveSiteDiscovered } = await import("./sectors/siteDiscovery.js");
      const res = await saveSiteDiscovered({ sectorId: s.sectorId ?? null, siteId: s.siteId ?? null });
      // The site on no stored map, and no record of it waiting on a Retry —
      // nothing removes a site from a map, so nothing can put it back: `final`,
      // told once with no Retry. It went on a fresh Retry card each time. While
      // its uncharted destination's record waits on a Retry (this card's or
      // another's), it can still land (issue #364 PAYOFF-RETRY-SITE-SECTOR-GONE).
      if (res?.reason === "site-gone" && !unchartedRecordAwaitsRetry(s.siteId, card)) return { ...res, final: true };
      return res;
    }
    case "uncharted": {
      // An uncharted destination's record, whose move record the world refused (issue #362 AC49).
      const { saveUnchartedSite } = await import("./sectors/siteDiscovery.js");
      const res = await saveUnchartedSite({ sectorId: s.sectorId ?? null, site: s.site ?? null });
      // No stored sector by that id: no later press finds one — `final`, told
      // once with no Retry. A sector stored without its map ("sector-no-map")
      // can still take it (issue #364 PAYOFF-RETRY-SITE-SECTOR-GONE).
      if (res?.reason === "sector-gone") return { ...res, final: true };
      return res;
    }
    case "clocks": {
      // A session-start clock advance the world refused: the rolled fills are
      // saved, never rolled again, and a clock already there is left (issue #316 T04).
      const entries = (Array.isArray(s.clocks) ? s.clocks : [])
        .filter(c => typeof c?._id === "string" && c._id && Number.isInteger(Number(c.filled)) && Number(c.filled) >= 1 && Number(c.filled) <= 10)
        .map(c => ({ _id: c._id, filled: Number(c.filled) }));
      if (!entries.length) return { ok: false, reason: "invalid step" };
      return applyClockAdvances(entries);
    }
    case "momentum": {
      // A PC's session momentum the world refused — that PC's alone (issue #311 P08).
      const amount = Math.floor(Number(s.amount));
      if (!(amount >= 1 && amount <= 2)) return { ok: false, reason: "invalid step" };
      const pc = s.pcId ? (game.actors?.get?.(s.pcId) ?? null) : null;
      if (!isPlayerCharacterActor(pc)) return PC_GONE;
      try {
        await applyMeterChanges(pc, { momentum: amount });
        return { ok: true };
      } catch (err) {
        console.warn(`${MODULE_ID} | payoff retry: momentum for ${pc.name} refused again:`, err?.message ?? err);
        return { ok: false, reason: "refused", error: String(err?.message ?? err) };
      }
    }
    case "xp": {
      // A legacy mark's sheet write for one PC — the ticks already landed on
      // the shared track (issue #309 N06); the sheet shows the XP it earns
      // (issue #326 D3).
      const xp = Math.floor(Number(s.xp));
      if (!LEGACY_LABELS[s.track] || !(xp >= 0 && xp <= 20)) return { ok: false, reason: "invalid step" };
      const pc = s.pcId ? (game.actors?.get?.(s.pcId) ?? null) : null;
      if (!isPlayerCharacterActor(pc)) return PC_GONE;
      const [failed] = await payLegacyMark(s.track, Math.max(0, Math.floor(Number(s.boxes)) || 0), xp, { pcs: [pc] });
      return failed ? { ...failed, ok: false } : { ok: true };
    }
    case "rewardUpgrade":
      // A weak-hit win's reward raised to the strong hit's, its claim refused
      // (issue #364 WON-FIGHT-REWARD-UPGRADE-NO-RETRY): the upgrade again —
      // claim first, so a reward already raised gives nothing more.
      if (!copies.length) return VOW_GONE;
      return upgradeLinkedVowReward(card.vowName ?? null, "strong_hit", { actorId: card.actorId ?? null, copies });
    case "milestoneUpgrade": {
      // A weak-hit win's milestone raised to the strong hit's, the raise of
      // the victory card's count or the mark refused (issue #364
      // WON-FIGHT-MILESTONE-UPGRADE-NO-RETRY): decided again by the victory
      // card as it stands — a ⚑ pressed since is paid the marks it lacked,
      // once, on the vow's payoff ledger.
      const marks = Math.floor(Number(s.marks));
      if (typeof s.cardId !== "string" || !s.cardId || !(marks >= 1 && marks <= 3)) return { ok: false, reason: "invalid step" };
      const res = await upgradeFightVowMilestone({ cardId: s.cardId, marks, lacking: s.lacking ?? null, whenPressed: s.whenPressed ?? null,
        vowName: card.vowName ?? null, vowId: card.vowId ?? null, actorId: card.actorId ?? null });
      // No open vow to mark, on a card that carries no vow id (neither it nor
      // its victory card): its name is all it has, and no copy by that exact
      // name is on any sheet — fulfilled ones counting, as VOW_GONE reads a
      // reward's vow. Deleted, nothing is left to mark on this press or a
      // later one: `final`, told once with no Retry. It went on a fresh Retry
      // card each time (issue #364 PAYOFF-RETRY-MILESTONE-NO-VOW-ID). A card
      // with a vow id is answered by that id ("vow-gone"), as before.
      if (res?.ok === false && res.reason === "no-vow" && !(typeof res.vowId === "string" && res.vowId)
        && !payoffVowCopies({ vowName: card.vowName ?? null, actorId: card.actorId ?? null }).length) {
        return { ...res, final: true };
      }
      return res;
    }
    case "rewardGrant": {
      const pc = s.pcId ? (game.actors?.get?.(s.pcId) ?? null) : null;
      // The holder's sheet deleted since the claim: no one to give it to. A
      // shared vow's other characters — those holding a copy of it — are
      // named on the closing line, for a GM who wants to give it to one of
      // them by hand: nothing is re-granted (issue #364
      // PAYOFF-RETRY-SHARED-REWARD-HOLDER-GONE, decided — wording only).
      if (!pc) {
        const others = otherVowHolderNames(copies, s.pcId);
        return others.length ? { ...PC_GONE, otherHolders: others } : PC_GONE;
      }
      const given = await giveReward(pc, s.reward, s.plan);
      if (given.ok) {
        await postRewardGrantCard(s.reward, s.plan).catch(err =>
          console.warn(`${MODULE_ID} | reward grant card failed:`, err?.message ?? err));
      }
      return given;
    }
    default:
      return { ok: false, reason: "invalid step" };
  }
}

/**
 * Wire a payoff failure card's "↻ Retry these steps": one press relays to the
 * canonical GM ("payoff.retry" → src/moves/cardActions.js applyPayoffRetry),
 * which claims the card before re-running anything; a claimed card renders
 * disabled, and a press that is not delivered re-arms the button.
 *
 * Exported so tests and Quench can drive it with a synthetic message + root.
 */
export function wirePayoffRetryButton(message, root) {
  const f = message?.flags?.[MODULE_ID];
  if (!f?.payoffFailureCard) return;
  const btn = root?.querySelector?.('[data-action="sf-payoff-retry"]');
  if (!btn) return;
  if (liveCardFlags(message)?.resolved) {
    btn.disabled = true;
    btn.textContent = "↻ Retried";
    return;
  }
  // A deepen with an NPC whose card was deleted since is retired (the
  // delete's stamp — cardActions.retirePayoffDeepenStepsFor): its line is
  // struck through and says why, and the Retry leaves it out. With every
  // step retired there is nothing to retry — the step failed again on each
  // press, onto a fresh card (issue #364 PAYOFF-CARD-DEEPEN-DELETED-NPC).
  const live    = liveCardFlags(message) ?? f;
  const steps   = Array.isArray(live.steps) ? live.steps : [];
  const retired = (Array.isArray(live.retiredSteps) ? live.retiredSteps : []).filter(i => steps[i]);
  if (retired.length) {
    const lines = root.querySelector(".sf-payoff-failure")?.querySelector("ul")?.children ?? [];
    const names = [];
    for (const i of retired) {
      const who = steps[i].connectionName ?? "This connection";
      names.push(who);
      const line = lines[i];
      if (!line) continue;
      line.classList.add("sf-payoff-step-retired");
      line.setAttribute("style", "text-decoration: line-through; opacity: 0.65;");
      line.title = `Retired — ${who}'s card was deleted: there is no bond to deepen`;
    }
    const whose = `${[...new Set(names)].join(", ")}'s card was deleted — there is no bond to deepen`;
    if (retired.length >= steps.length) {
      btn.disabled = true;
      btn.textContent = "↻ Nothing to retry";
      btn.title = whose;
      return;
    }
    btn.title = `Apply the other steps again — once (${whose})`;
  }
  const fresh = btn.cloneNode(true);
  btn.replaceWith(fresh);
  fresh.addEventListener("click", async (event) => {
    event.preventDefault();
    event.stopPropagation();
    fresh.disabled = true;
    await relayCardAction({
      kind:       "payoff.retry",
      payload:    { messageId: message?.id ?? null },
      isResolved: () => !!liveCardFlags(message)?.resolved,
      restore:    () => { fresh.disabled = false; },
    });
  });
}
onChatMessageRender((message, root) => wirePayoffRetryButton(message, root));

// Wire the won-fight card's buttons (wireFightVowButtons) on every render.
function registerFightVowMilestoneHook() {
  if (registerFightVowMilestoneHook._installed) return;
  registerFightVowMilestoneHook._installed = true;
  onChatMessageRender((message, root) => wireFightVowButtons(message, root));
}

/**
 * Wire the won-fight card's buttons. "⚑ Mark milestone" and "🤝 Deepen your
 * bond" are one-shot GM-gated world writes: a click relays to the canonical GM
 * ("fightVow.markMilestone" / "fightVow.deepenBond" →
 * src/moves/cardActions.js), which applies the card's own values once and
 * stamps `resolvedActions.<action>`; an action already applied renders
 * disabled, and a click that is not delivered (no GM) re-arms its button.
 * 🤝 on a card whose NPC was deleted since (`deepenRetired`) renders disabled.
 * "🏁 Attempt to Fulfill" relays too ("fulfilVow.attempt" — wireFulfilAttempt):
 * the GM claims the card and posts the roller's Fulfill Your Vow once.
 *
 * Exported for unit testing.
 */
export function wireFightVowButtons(message, root) {
  const f = message?.flags?.[MODULE_ID];
  if (!f?.fightVowCard) return;

  // The vow this card serves is fulfilled, or on no sheet any more: its
  // milestone and 🏁 are retired on every client and render, and say why —
  // pressed, they acted on the PC's other vow (issue #325 W29). By the card's
  // vow id, whoever fulfilled it (issue #345 AA17).
  const closed = linkedVowClosed({
    vowName: f.vowName ?? null, vowId: typeof f.vowId === "string" ? f.vowId : null,
    actorId: typeof f.actorId === "string" ? f.actorId : null,
  });
  if (closed) {
    for (const action of ["sf-mark-milestone", "sf-fulfill-vow"]) {
      const btn = root?.querySelector?.(`[data-action="${action}"]`);
      if (!btn) continue;
      btn.disabled = true;
      btn.title = closed === "gone"
        ? "The vow this fight served is no longer on any character's sheet"
        : "The vow this fight served is fulfilled";
    }
  }

  // The NPC this card's bond is with had their card deleted since (the delete
  // teardown's stamp — cardActions.retireFightVowDeepenFor): 🤝 is retired on
  // every client and render, and says why — pressed, it told the GMs "not
  // found" (issue #364 WON-FIGHT-CARD-DELETED-NPC).
  if (f.deepenRetired) {
    const btn = root?.querySelector?.(`[data-action="sf-deepen-bond"]`);
    if (btn) {
      btn.disabled = true;
      btn.title = `${f.connectionName ?? "This connection"}'s card was deleted — there is no bond to deepen`;
    }
  }

  const wireRelay = (dataAction, kind, action) => {
    const btn = root?.querySelector?.(`[data-action="${dataAction}"]`);
    if (!btn || btn.disabled) return;
    if (f.resolvedActions?.[action]) {
      btn.disabled = true;
      return;
    }
    const fresh = btn.cloneNode(true);
    btn.replaceWith(fresh);
    fresh.addEventListener("click", async (event) => {
      event.preventDefault(); event.stopPropagation();
      fresh.disabled = true;
      await relayCardAction({
        kind,
        payload:    { messageId: message?.id ?? null },
        isResolved: () => !!liveCardFlags(message)?.resolvedActions?.[action],
        restore:    () => { fresh.disabled = false; },
      });
    });
  };

  wireRelay("sf-mark-milestone", "fightVow.markMilestone", "markMilestone");
  wireRelay("sf-deepen-bond",    "fightVow.deepenBond",    "deepenBond");
  wireFulfilAttempt(message, root, "sf-fulfill-vow");
}

// The live module flags of a rendered card — the ChatMessage in game.messages
// carries the latest update (e.g. a resolved stamp written by the GM).
function liveCardFlags(message) {
  const live = message?.id ? (game.messages?.get?.(message.id) ?? null) : null;
  return (live ?? message)?.flags?.[MODULE_ID] ?? null;
}

async function postCombatTrackCard({ track, created }, { actorId = null } = {}) {
  const label = escapeChatHtml(track?.label ?? "Combat");
  const rank  = track?.rank ? ` (${track.rank})` : "";
  const body  = created
    ? `Created combat track <strong>${label}</strong>${rank}. This fight's progress lives in the Progress Tracks panel.`
    : `Resumed combat track <strong>${label}</strong>${rank}.`;
  // Battle is the alternative to the blow-by-blow track: one roll resolves the
  // whole fight (and ends this track via endCombat). Only offered when the
  // track is freshly established — once progress is on the track, the player
  // has already committed to the blow-by-blow.
  const battleBtn = created
    ? ` <button type="button" data-action="sf-battle" class="entity-btn" title="Resolve the entire fight with a single roll instead of the blow-by-blow track">⚔ Battle instead</button>`
    : "";
  const battleHint = created
    ? `<p class="sf-card-hint">Prefer to settle it in one stroke? <strong>Battle</strong> resolves the whole fight with a single roll instead of marking the track move by move.</p>`
    : "";
  // Stakes up front (#241): how the fight advances, its objective, and the vow
  // it serves (winning is a milestone on that vow).
  const objLine = track?.objective
    ? `<p class="sf-stakes"><strong>Objective:</strong> ${escapeChatHtml(track.objective)}</p>` : "";
  const vowLine = track?.linkedVowName
    ? `<p class="sf-stakes"><em>Winning this fight is a milestone on your vow: &ldquo;${escapeChatHtml(track.linkedVowName)}&rdquo;.</em></p>` : "";
  const stakesLine = `<p class="sf-stakes"><em>${escapeChatHtml(progressPerMilestoneLine(track?.rank ?? "dangerous"))}</em></p>`;
  try {
    await ChatMessage.create({
      content: `<div class="sf-ptp-card"><strong>Enter the Fray</strong><p>${body}</p>`
        + objLine + vowLine + stakesLine
        + `<p><button type="button" data-action="openProgressTracks" class="entity-btn">⊕ Open Progress Tracks</button>${battleBtn}</p>`
        + battleHint
        + `</div>`,
      // trackId / trackLabel: Battle forwards them as forcedMoveTargetId /
      // forcedMoveTarget, so it ends this fight while another is open; actorId
      // is whose Battle it is (cardActions.applyCombatTrackBattle).
      flags:   { [MODULE_ID]: { combatTrackCard: true, created, trackId: track?.id ?? null, trackLabel: track?.label ?? null,
        actorId: typeof actorId === "string" && actorId ? actorId : null } },
    });
  } catch (err) {
    console.warn(`${MODULE_ID} | postCombatTrackCard: chat post failed:`, err?.message ?? err);
  }
}

async function postCombatProgressCard({ track, marksApplied, more = false }) {
  const label = escapeChatHtml(track?.label ?? "Combat");
  const times = `${marksApplied === 1 ? "once" : `${marksApplied} times`}${more ? " more, for the upgraded result," : ""}`;
  // A full track is ended only by Take Decisive Action (FIGHT-PAST-ITS-END:
  // round 8 attacked a full track six times, and no card said it was full).
  const full = Number(track?.ticks) >= 40
    ? `<p class="sf-card-hint">The track is full: another blow marks nothing — <strong>⚔ Attempt to Finish the Fight</strong> decides it.</p>`
    : "";
  try {
    await ChatMessage.create({
      content: `<div class="sf-ptp-card"><strong>Combat progress</strong><p>Marked progress ${times} on <strong>${label}</strong>.</p>${full}</div>`,
      flags:   { [MODULE_ID]: { combatProgressCard: true, marksApplied } },
    });
  } catch (err) {
    console.warn(`${MODULE_ID} | postCombatProgressCard: chat post failed:`, err?.message ?? err);
  }
}

async function postDevelopRelationshipCard(plan) {
  const name = escapeChatHtml(plan?.connection?.name || "your connection");
  let body;
  if (plan.action === "bond-legacy") {
    body = plan.ticks > 0
      ? `Marked ${plan.ticks} tick${plan.ticks === 1 ? "" : "s"} on your bonds legacy track for your bond with <strong>${name}</strong>.`
      : plan.momentum > 0
        ? `Your bond with <strong>${name}</strong> holds — take +${plan.momentum} momentum.`
        : `No lasting benefit from your bond with <strong>${name}</strong> this time.`;
    if (plan.raiseRank && plan.newRank) {
      body += ` Match — ${name}'s rank rises to <strong>${escapeChatHtml(plan.newRank)}</strong>.`;
    }
  } else {
    body = `Marked progress on your relationship with <strong>${name}</strong>.`;
  }
  // A Test Your Relationship hit's own Develop Your Relationship roll, +rank
  // (TEST-RELATIONSHIP-DEVELOP-ROLL).
  const roll = plan?.roll;
  const rollLine = roll
    ? `<p>Develop Your Relationship (+${escapeChatHtml(plan.connection?.rank ?? "rank")}): `
      + `${roll.cancelled ? `<s>${roll.actionDie}</s> (cancelled by momentum)` : roll.actionDie} + ${roll.adds} = <strong>${roll.actionScore}</strong>`
      + ` vs ${roll.challengeDice[0]}, ${roll.challengeDice[1]} — ${escapeChatHtml(String(roll.outcome).replace("_", " "))}${roll.isMatch ? " ✦ match" : ""}.</p>`
    : "";
  try {
    await ChatMessage.create({
      content: `<div class="sf-ptp-card"><strong>Develop Your Relationship</strong>${rollLine}<p>${body}</p></div>`,
      flags:   { [MODULE_ID]: { developRelationshipCard: true, action: plan.action } },
    });
  } catch (err) {
    console.warn(`${MODULE_ID} | postDevelopRelationshipCard: chat post failed:`, err?.message ?? err);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Reach a Milestone — mark progress on the target vow per its rank.
// Shared by the pipeline handler (the reach_a_milestone move) and the
// result-card suggestion button. GM-gated writes inherited via markVowProgress.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Resolve and mark a Reach a Milestone for the given actor. `target` is the
 * optional named vow (interpretation.moveTarget); null lets planReachMilestone
 * auto-select the sole open vow or, when several are open, post a picker card.
 * `itemId` names the vow Item itself (a won-fight card's vow, by its id —
 * issue #345 AA17): that open vow is marked, else none. `askUnnamed` (a
 * won-fight card with no vow id): a target that names no open vow posts the
 * picker, never the sole open vow (planReachMilestone; issue #364
 * NO-VOW-ID-CARD-MARKS-WRONG-VOW).
 *
 * @param {Actor|null} actor
 * @param {string|null} target
 * @param {number} [marks]
 * @param {{ itemId?: string|null, askUnnamed?: boolean, post?: Function|null }} [opts] — `post`: what
 *   schedules its card after the move's roll card (the pipeline's), else it posts at once
 * @returns {Promise<"mark"|"pick"|"none"|null>} what it did — "none": no open
 *   vow, or none the gate lets a pick mark (each full); null when it could not
 *   act here (no PC, not a GM client); rejects when the mark's write is refused
 */
async function applyReachMilestone(actor, target, marks = 1, { itemId = null, askUnnamed = false, res = null, post = null } = {}) {
  // GM-only: vow Item writes are GM-gated (PERSIST-001), and the result card
  // must not claim progress on a client that can't write. In solo-GM play the
  // player is the GM, so this is the normal path. `marks` > 1 applies a major
  // milestone (a won fight scaled by its rank — #241); shared-vow copies on the
  // other PCs are kept in lockstep by the updateItem sync hook.
  if (!actor || !game.user?.isGM) {
    console.debug(`${MODULE_ID} | reach a milestone: ${actor ? "not a GM client" : "no player character"} — nothing marked.`);
    return null;
  }
  // The move's card follows its roll card (`post`: the pipeline's list —
  // CARDS-STILL-ABOVE-THEIR-ROLL, the third live run's a63); a card's press
  // has no roll card, and posts at once.
  const show = (card) => (typeof post === "function" ? post(card) : card());
  // A vow named by its Item (a won-fight card's, resolved by its vow id —
  // issue #345 AA17): that open vow, else nothing — never another by name.
  const vows = readVows(actor);
  const byItem = itemId ? vows.find(v => v.id === itemId && !v.completed) ?? null : null;
  const plan = itemId
    ? (byItem ? { action: "mark", vow: byItem, ticks: milestoneTicks(byItem.rank) } : { action: "none" })
    : planReachMilestone(vows, target, { askUnnamed });
  if (plan.action === "mark") {
    const ticks = plan.ticks * Math.max(1, Math.floor(marks) || 1);
    // Made by Reach a Milestone — the session record's `by` (overhaul 4, D12).
    await markVowProgress(actor, plan.vow.id, ticks, recordCause({ kind: "move", move: "reach_a_milestone", res }));
    await show(() => postReachMilestoneCard(plan.vow, ticks));
  } else if (plan.action === "pick") {
    // The picker offers only the vows a pick may mark, each asked as its pick
    // asks the gate (milestonePicker.applyMilestonePick → gatePress): a full
    // vow was offered and its pick refused, the picker left open (issue #407
    // BUTTON-OFFERED-THEN-REFUSED). None left: no picker.
    const can = await offerable("reach_a_milestone",
      plan.vows.map(v => ({ targetId: v.id ?? null, target: v.name ?? null })), { actorId: actor.id ?? null });
    const offered = plan.vows.filter((_, i) => can[i]);
    if (!offered.length) return "none";
    // The marks ride the picker: a won fight's ×2 that falls to the picker
    // (its vow renamed since) marked the picked vow once (issue #326 W43).
    await show(() => postMilestonePickerCard(offered, actor.id, marks));
  }
  // action "none" → no open vow to mark; the move card's otherEffect already
  // tells the player Reach a Milestone marks vow progress.
  return plan.action;
}

/**
 * Post a picker when several vows are open and none was named. Each button
 * relays one vow to the canonical GM (wireMilestonePickerButtons →
 * milestone.pick → src/moves/milestonePicker.js applyMilestonePick). `marks`
 * (a won fight's milestone count, #241) rides each choice, so the pick marks
 * the vow that many times (issue #326 W43).
 */
async function postMilestonePickerCard(vows, actorId, marks = 1) {
  const count = Math.max(1, Math.floor(Number(marks)) || 1);
  const rows = (vows ?? []).map(v =>
    `<button type="button" class="sf-followup-btn" data-action="sf-milestone-pick" ` +
    `data-vow-id="${escapeChatHtml(v.id ?? "")}" data-actor-id="${escapeChatHtml(actorId ?? "")}">` +
    `${escapeChatHtml(v.name || "vow")} <em>(${escapeChatHtml(v.rank ?? "")})</em></button>`,
  ).join("");
  try {
    await ChatMessage.create({
      content: `<div class="sf-ptp-card"><strong>⚑ Reach a Milestone${count > 1 ? ` (×${count})` : ""}</strong>` +
        `<p>Which vow advances?</p><div class="sf-milestone-picker">${rows}</div></div>`,
      // choices: what the GM-side "milestone.pick" handler validates a relayed
      // click against, and the marks it applies (src/moves/milestonePicker.js
      // applyMilestonePick).
      flags:   { [MODULE_ID]: {
        milestonePicker: true, resolved: false,
        choices: (vows ?? []).map(v => ({ vowId: v.id ?? "", actorId: actorId ?? "", marks: count })),
      } },
    });
  } catch (err) {
    console.warn(`${MODULE_ID} | postMilestonePickerCard: chat post failed:`, err?.message ?? err);
  }
}

/**
 * Post a picker card listing active connections so the player can choose which
 * one to develop or attempt to bond with. action is "develop" | "forge".
 * Forge shows only unbonded connections; develop shows all active ones.
 * `connections` null reads the active connection records (the GM-side
 * "connection.suggest" handler, issue #325 W11). Returns the posted card, or
 * null when there was nothing to offer or the post failed. `actorId` is the
 * move card's roller: the pick is their follow-up, rolled as them (issue #342
 * Z56 — the picker named no roller, so the pick spoke as its presser).
 * `prompt` replaces "Which connection?" — plain text, said as the card's
 * reason: a vow's payoff offering a bonded connection its Develop Your
 * Relationship roll says why no progress was marked (offerBondedDevelopRoll).
 *
 * @param {Array<Object>|null} connections — records with `__hostId`
 * @param {"develop"|"forge"} action
 * @param {{ actorId?: string|null, prompt?: string|null }} [opts]
 * @returns {Promise<ChatMessage|null>}
 */
export async function postConnectionPickerCard(connections, action, { actorId = null, prompt = null } = {}) {
  if (!Array.isArray(connections)) connections = await activeConnectionRecords();
  const eligible = action === "forge"
    ? connections.filter(c => !c.bonded)
    : connections;
  if (!eligible.length) return null;
  const label = action === "develop" ? "🤝 Develop Relationship" : "🔗 Forge a Bond";
  const rows = eligible.map(c =>
    `<button type="button" class="sf-followup-btn" data-action="sf-connection-pick" ` +
    `data-host-id="${escapeChatHtml(c.__hostId ?? "")}" ` +
    `data-pick-action="${escapeChatHtml(action)}" ` +
    `data-connection-name="${escapeChatHtml(c.name ?? "")}">` +
    `${escapeChatHtml(c.name || "connection")} <em>(${escapeChatHtml(c.rank ?? "")})</em></button>`,
  ).join("");
  try {
    return await ChatMessage.create({
      content: `<div class="sf-ptp-card"><strong>${label}</strong>` +
        `<p>${typeof prompt === "string" && prompt.trim() ? escapeChatHtml(prompt.trim()) : "Which connection?"}</p>` +
        `<div class="sf-milestone-picker">${rows}</div></div>`,
      // choices: what the GM-side "connection.pick" handler validates a
      // relayed click against (src/moves/cardActions.js).
      flags: { [MODULE_ID]: {
        connectionPicker: true, pickAction: action, resolved: false,
        choices: eligible.map(c => ({ hostId: c.__hostId ?? "", name: c.name ?? "" })),
        ...(actorId ? { actorId } : {}),
      } },
    });
  } catch (err) {
    console.warn(`${MODULE_ID} | postConnectionPickerCard: chat post failed:`, err?.message ?? err);
    return null;
  }
}

/** The active connection records, each with its host Actor id as `__hostId`. */
async function activeConnectionRecords() {
  const { getConnection: gc } = await import("./entities/connection.js");
  const state = game.settings.get(MODULE_ID, "campaignState") ?? {};
  return (state.connectionIds ?? [])
    .map(hostId => { const c = gc(hostId); return c ? { ...c, __hostId: hostId } : null; })
    .filter(c => c && c.active !== false);
}

async function postCombatFinishCard({ track }) {
  const label = escapeChatHtml(track?.label ?? "Combat");
  try {
    await ChatMessage.create({
      content: `<div class="sf-ptp-card"><strong>Fight over</strong><p><strong>${label}</strong> marked complete.</p></div>`,
      flags:   { [MODULE_ID]: { combatFinishCard: true } },
    });
  } catch (err) {
    console.warn(`${MODULE_ID} | postCombatFinishCard: chat post failed:`, err?.message ?? err);
  }
}

/**
 * A Take Decisive Action weak hit's cost: roll the table once, post its card,
 * land its suffer routes on the roller. The cost seeds the move's own
 * narration (the pipeline's withDecisiveActionCostSeed), so the narration
 * depicts the cost the card shows (TDA-COST-DOUBLE-ROLL). A card the world
 * refuses is logged and the GM told: the cost is paid all the same (issue
 * #362 D12).
 *
 * @param {string|null} [actorId] — the roller
 * @returns {Promise<{ cost: string }|null>} the rolled result's text; null when nothing was rolled
 */
async function postDecisiveActionCostCard(actorId = null) {
  const { rollOracle } = await import("./oracles/roller.js");
  let result;
  try {
    result = rollOracle("decisive_action_cost");
  } catch (err) {
    console.warn(`${MODULE_ID} | decisive_action_cost roll failed:`, err);
    return null;
  }
  void showD100(result.roll);   // 3D dice for the d100 (fire-and-forget, fail-open)
  const routeFooter = result.sufferRoutes.length
    ? `<p><em>Triggers: ${result.sufferRoutes.map(r => `choose a suffer move (-${r.amount})`).join("; ")}.</em></p>`
    : "";
  // Paid whether or not its card posts, as a Pay the Price is (issue #362 D12).
  try {
    await ChatMessage.create({
      content: `<div class="sf-ptp-card"><strong>Decisive Action — Cost</strong><p>d100 = <strong>${result.roll}</strong> · ${escapeChatHtml(result.result)}</p>${routeFooter}</div>`,
      flags:   { [MODULE_ID]: { decisiveActionCostCard: true, sufferRoutes: result.sufferRoutes } },
    });
  } catch (err) {
    console.warn(`${MODULE_ID} | postDecisiveActionCostCard: chat post failed — "${result.result}" is paid all the same:`, err?.message ?? err);
    priceCardRefusedNotice("Decisive Action — Cost", "Take Decisive Action");
  }
  await dispatchPayThePriceSufferRoutes(result.sufferRoutes, actorId, "decisive action cost");
  return result.result && result.result !== "—" ? { cost: result.result } : null;
}

/**
 * Tell the GM whose client paid a price that the world refused its card
 * (issue #362 D12): the price is paid all the same, and the move's narration
 * depicts it. A notice on this screen — the canonical GM's, where the price
 * runs — since a chat card to the GMs would be refused as this one was.
 *
 * @param {string} card — the card's title
 * @param {string} paidFor — the move that paid it
 */
function priceCardRefusedNotice(card, paidFor) {
  if (!game.user?.isGM) return;
  ui.notifications?.warn?.(`Starforged Companion: the world did not save the ${card} card${paidFor ? ` for ${paidFor}` : ""}. The price was paid all the same, and the narration tells it.`);
}

/**
 * The Pay the Price a rolled result routes (`routePayThePrice` — a Face
 * Danger, Strike, Set a Course … miss, Face Defeat): roll the table, post the
 * card under the move that paid it, land its suffer routes on the roller and
 * advance the countdown clocks. Its price seeds the move's own narration
 * (the caller's withPayThePriceSeed), so it asks for no narration of its own.
 * A card the world refuses is logged and the GM told: the price — its routes,
 * the clocks, the seed — is paid all the same (issue #362 D12).
 *
 * @param {string|null} actorId — the roller
 * @param {string|null} moveName — the move that paid it ("Face Danger")
 * @param {string|null} [resolutionId] — the move's resolution: a choice the
 *   price leaves the player (Endure Harm / Stress at 0 — issue #329 X03) is
 *   bound to it, so an upgrade of the move retires it
 * @param {{ upgradeOffered?: boolean, skipClockIds?: string[] }} [opts] —
 *   `upgradeOffered`: the move's card will offer Burn Momentum or Improve
 *   Result, so a resist roll the price owes says to take it first (issue #336
 *   Y18); `skipClockIds`: tension clocks the price leaves alone — a scene
 *   challenge's clock the move's miss filled itself (issue #338 D2)
 * @returns {Promise<{ reversals: Object, price: string }|null>}
 */
export async function postMovePayThePriceCard(actorId = null, moveName = null, resolutionId = null, { upgradeOffered = false, skipClockIds = [], stated = null, deferCard = null } = {}) {
  // The miss stated before the roll is the price, when there is one (issue
  // #353 R1, stakes.js statedPrice): nothing is rolled, and its suffer move —
  // the one route — is dispatched as a rolled route is.
  const statedText = typeof stated?.price === "string" && stated.price.trim() ? stated.price.trim() : null;
  let result;
  if (statedText) {
    result = { roll: null, result: statedText, sufferRoutes: Array.isArray(stated.sufferRoutes) ? stated.sufferRoutes.slice(0, 1) : [] };
  } else {
    const { rollOracle } = await import("./oracles/roller.js");
    try {
      result = rollOracle("pay_the_price");
    } catch (err) {
      console.warn(`${MODULE_ID} | ${moveName ?? "move"} pay_the_price roll failed:`, err);
      return null;
    }
    void showD100(result.roll);   // 3D dice for the d100 (fire-and-forget, fail-open)
  }
  // The price is recorded under the move that paid it: the card and RECENT
  // ORACLE RESULTS said "Face Defeat" for every routed price — a Face Danger
  // miss included — a defeat that never happened (issue #325 W03).
  const paidFor = typeof moveName === "string" && moveName.trim() ? moveName.trim() : "";
  const qBlock  = paidFor ? `<p><em>${escapeChatHtml(paidFor)}</em></p>` : "";
  // "As stated before the roll" only where the roller saw it so (issue #404, STAKES-NEVER-SHOWN).
  const priceLine = statedText
    ? `<p>${statedPricePreface(stated)}: <strong>${escapeChatHtml(result.result)}</strong></p>`
    : `<p>d100 = <strong>${result.roll}</strong> · ${escapeChatHtml(result.result)}</p>`;
  // The price is paid whether or not its card posts (issue #362 D12, decided
  // — as payChosenPrice's is): a refused card dropped the suffer routes, the
  // clocks and the narration's seed, and with the result held its wait had
  // already closed, so nothing could pay it later.
  const postCard = async () => {
    try {
      await ChatMessage.create({
        content: `<div class="sf-ptp-card"><strong>Pay the Price</strong>${qBlock}${priceLine}${sufferRoutesFooter(result.sufferRoutes)}</div>`,
        flags:   {
          [MODULE_ID]: {
            payThePriceCard: true,
            sufferRoutes:    result.sufferRoutes,
            // Its move's resolution: a burn or improvement that reverts the
            // price takes it out of RECENT ORACLE RESULTS (issue #342 Z11).
            oracleMemory:    { name: "Pay the Price", question: paidFor, answer: result.result, ...(resolutionId ? { resolutionId } : {}) },
          },
        },
      });
    } catch (err) {
      console.warn(`${MODULE_ID} | postMovePayThePriceCard: chat post failed — "${result.result}" is paid all the same:`, err?.message ?? err);
      priceCardRefusedNotice("Pay the Price", paidFor);
    }
  };
  // `deferCard`: the price is paid now, and its card posted when the caller
  // says — once the roll card it is the price of is on the table (the
  // pipeline's list; CARDS-STILL-ABOVE-THEIR-ROLL).
  if (typeof deferCard === "function") deferCard(postCard);
  else await postCard();

  // Dispatch the suffer executors first (before clock advance) so meter changes
  // land before the burn button is visible. The receipts are what landed — each
  // route's — so the upgrade reversal undoes only that.
  const landed = await dispatchPayThePriceSufferRoutes(result.sufferRoutes, actorId, `${paidFor || "move"} PtP`, { resolutionId, upgradeOffered });
  const sufferMeterDeltas = landed.flatMap(ptpMeterReceipts);
  const assetDeltas       = landed.flatMap(ptpAssetReceipts);

  const clocksAdvanced = await advanceClocksOnPayThePrice({ skipClockIds }).catch(err => {
    console.warn(`${MODULE_ID} | ${paidFor || "move"} PtP clock advance failed:`, err?.message ?? err);
    return [];
  });

  // No follow-up narration: the move's own narration is seeded with this
  // price (withPayThePriceSeed, issue #321 U03) and depicts it. A second
  // oracle narration told the price again, independently — free to
  // contradict it — for one Claude call more (issue #325 W03).

  // reversals — what the price did, for an upgrade to undo; price — the
  // result the card shows, which the move's narration is seeded with.
  return { reversals: { clocksAdvanced: clocksAdvanced ?? [], sufferMeterDeltas, assetDeltas }, price: result.result };
}

/**
 * The PC-meter losses a Pay the Price route actually caused, for the upgrade
 * reversal to refund: the move the dispatcher ran — "companion in harm's way"
 * runs Endure Harm with no companion — and each meter's before and after, so
 * a loss at 0 refunds nothing. Only the four PC meters; Withstand Damage and
 * Companion Takes a Hit change a vehicle or a companion, whose receipts are
 * ptpAssetReceipts' (issue #354 P2-09). The table's annotation stood in for it, so a burn raised health a
 * clamped loss never took and skipped the fallback's real one (issue #311 P04).
 * Harm or stress past the meter is taken as momentum (`momentumLoss`, issue
 * #314 Q02): that is a receipt of its own, which an improvement refunds and a
 * burn's reset replaces — save a price the burned outcome keeps, whose
 * momentum loss comes off the reset (burnMomentum.js burnMeterChanges, issue
 * #342 Z51).
 *
 * @param {Object|null} landed — dispatchPayThePriceSufferRoute's result
 * @returns {Array<{ move: string, meterKey: string, amount: number, actorId: string|null, before: number, after: number,
 *   overflow?: true, unpreparedMarked?: true, alliesMarked?: string[], momentumClamped?: Object<string, number> }>}
 */
function ptpMeterReceipts(landed) {
  const meterKey = SUFFER_METERS[landed?.move];
  // A vehicle's or companion's loss is its own receipt (ptpAssetReceipts);
  // what it took past 0 came off the payer's momentum, and is a momentum
  // receipt here as a harm's overflow is (issue #354 P2-09).
  if ((!meterKey && !SUFFER_ASSET_TRACKS[landed?.move]) || landed.skipped) return [];
  const receipts = [];
  const amount = meterKey ? Number(landed.before) - Number(landed.after) : 0;
  if (amount > 0) {
    // A supply loss to 0 names whom it marked unprepared — the payer, the
    // allies sharing the supply — so an upgrade that reverts the price clears
    // those marks, and only those, once the refunded supply is above 0
    // (resultUpgrade.js revertPayThePrice; issue #342 D4), and the momentum
    // each mark's lowered maximum clamped away, which it gives back (issue
    // #345 AA46).
    const clamped = meterKey === "supply" ? momentumClampedReceipt(landed.momentumClamped) : null;
    const marks = meterKey === "supply" ? {
      ...(landed.unpreparedMarked === true ? { unpreparedMarked: true } : {}),
      ...(Array.isArray(landed.alliesMarkedIds) && landed.alliesMarkedIds.length ? { alliesMarked: [...landed.alliesMarkedIds] } : {}),
      ...(clamped ? { momentumClamped: clamped } : {}),
    } : {};
    receipts.push({ move: landed.move, meterKey, amount, actorId: landed.actorId ?? null, before: landed.before, after: landed.after, ...marks });
  }
  const m = landed.momentumLoss;
  if (m && m.taken > 0) {
    receipts.push({ move: landed.move, meterKey: "momentum", amount: m.taken, actorId: landed.actorId ?? null, before: m.before, after: m.after, overflow: true });
  }
  return receipts;
}

/**
 * The vehicle integrity or companion health a Pay the Price route took, for
 * the upgrade reversal to put back (issue #354 P2-09). Withstand Damage and
 * Companion Takes a Hit left no receipt — "a burn does not reverse" them — so
 * a miss whose price was "your vehicle suffers damage", burned to a weak hit,
 * kept the damage beside the weak hit's own cost; and since issue #353 R1 a
 * miss's stated cost can be either. One receipt per route that landed a loss:
 * the track's before and after, and what it is — the command vehicle (its
 * Actor), or a support vehicle or companion (its asset Item on the payer).
 *
 * @param {Object|null} landed — dispatchPayThePriceSufferRoute's result
 * @returns {Array<{ move: string, track: "integrity"|"health", amount: number, actorId: string|null,
 *   before: number, after: number, name: string|null, vehicleActorId?: string, itemId?: string }>}
 */
function ptpAssetReceipts(landed) {
  const track = SUFFER_ASSET_TRACKS[landed?.move];
  if (!track || landed.skipped) return [];
  const amount = Number(landed.before) - Number(landed.after);
  if (!(amount > 0)) return [];
  const target = typeof landed.itemId === "string" && landed.itemId ? { itemId: landed.itemId }
    : typeof landed.vehicleActorId === "string" && landed.vehicleActorId ? { vehicleActorId: landed.vehicleActorId }
    : null;
  if (!target) return [];
  return [{ move: landed.move, track, amount, actorId: landed.actorId ?? null,
    before: Number(landed.before), after: Number(landed.after), name: landed.name ?? null, ...target }];
}

/** markUnprepared's `momentumClamped` (PC id → momentum), its whole positive entries only; null when none. */
function momentumClampedReceipt(clamped) {
  if (!clamped || typeof clamped !== "object") return null;
  const entries = Object.entries(clamped).filter(([id, n]) => typeof id === "string" && id && Number.isInteger(n) && n > 0);
  return entries.length ? Object.fromEntries(entries) : null;
}

async function postForsakeVowCard(vowName) {
  try {
    await ChatMessage.create({
      content: `<div class="sf-card sf-card--vow-forsaken"><div class="sf-card-header">⛓ Vow Forsaken: ${escapeHtml(vowName ?? "vow")}</div><div class="sf-card-body"><p>The vow is struck. Envision the fallout — the iron remembers. Any promised reward is lost; resolve the costs on the choice card.</p></div></div>`,
      flags: { [MODULE_ID]: { forsakeVowCard: true, vowName: vowName ?? null } },
    });
  } catch (err) {
    console.warn(`${MODULE_ID} | postForsakeVowCard: chat post failed:`, err?.message ?? err);
  }
}

/** "Epic" for a rank name or the vendor's ChallengeRank number (issue #325 W01); "unknown" for none. */
function rankDisplayLabel(rank) {
  if (rank == null || rank === "") return "unknown";
  const name = rankName(rank);
  return name.charAt(0).toUpperCase() + name.slice(1);
}

async function postFulfillVowCard({ track, legacyTicks, legacyPaid = false }) {
  const rankLabel = rankDisplayLabel(track.rank);
  // Fulfilled on the sheet first: its legacy was paid then (issue #325 W28).
  const legacyLine = legacyPaid
    ? "Quests legacy track: already marked when it was fulfilled on the sheet."
    : `Quests legacy track: <strong>+${legacyTicks} tick${legacyTicks !== 1 ? "s" : ""}</strong> marked.`;
  try {
    await ChatMessage.create({
      content: `<div class="sf-card sf-card--vow-fulfilled"><div class="sf-card-header">⚑ Vow Fulfilled: ${escapeHtml(track.label ?? "vow")}</div><div class="sf-card-body"><p>The <strong>${rankLabel}</strong> vow is complete. ${legacyLine}</p></div></div>`,
      flags: { [MODULE_ID]: { fulfillVowCard: true, trackLabel: track.label, legacyTicks } },
    });
  } catch (err) {
    console.warn(`${MODULE_ID} | postFulfillVowCard: chat post failed:`, err?.message ?? err);
  }
}

// `legacyPending`: the bonds legacy's write did not land — the card says it is
// not yet marked rather than claiming the ticks (the GMs have a Retry).
async function postForgeABondCard(connection, legacyTicks, { legacyPending = false } = {}) {
  const nameLabel = connection.name ?? "connection";
  const rankLabel = rankDisplayLabel(connection.rank);
  const legacyLine = legacyPending
    ? `Bonds legacy track: not yet marked (${rankLabel} rank).`
    : `Bonds legacy track: <strong>+${legacyTicks} tick${legacyTicks !== 1 ? "s" : ""}</strong> marked (${rankLabel} rank).`;
  try {
    await ChatMessage.create({
      content: `<div class="sf-card sf-card--forge-bond"><div class="sf-card-header">⚑ Bond Forged: ${escapeHtml(nameLabel)}</div><div class="sf-card-body"><p>${escapeHtml(nameLabel)} is now bonded. ${legacyLine}</p><p class="sf-stakes"><em>${escapeHtml(progressPerMilestoneLine(connection.rank ?? "dangerous"))}</em></p><p><em>Choose: <strong>Bolster Influence</strong> (add +2) or <strong>Expand Influence</strong> (second role, add +1).</em></p></div></div>`,
      flags: { [MODULE_ID]: { forgeABondCard: true, connectionName: nameLabel, legacyTicks } },
    });
  } catch (err) {
    console.warn(`${MODULE_ID} | postForgeABondCard: chat post failed:`, err?.message ?? err);
  }
}

/**
 * Pay the price a move's choice held (SOJOURN-PTP-ADVISORY): Sojourn's "No
 * relief — Pay the Price" carries the price its narration was seeded with
 * (resolver rollChoicePrice), and its pick pays that price — the card, its
 * suffer routes on the roller, the countdown clocks — as a routed price is
 * paid (postMovePayThePriceCard). It only posted a reminder to roll one, which
 * differed from the narrated price. The option carries the price as it was
 * rolled — its text and the routes it lands — and that is what is paid: read
 * back from the table by its d100, a "Roll twice" rolled its two rows again,
 * so the pick paid two prices the narration never told (issue #362 AC30). A
 * miss stated before the roll is the price the option carries instead
 * (`stated` — nothing was rolled): its card says so, as a routed stated miss's
 * does, and its one suffer move lands (issue #362 AC03). The routes are
 * checked as a relayed `!ptp`'s are (knownPriceRoutes). An option posted
 * before then carries the d100 alone: its row is read back by the roll. No
 * follow-up narration: the move's own depicted it. Runs where the pick is
 * applied — the canonical GM (sufferCard "suffer.pick"); elsewhere its world
 * writes are relayed. A card the world refuses is logged: the price is paid
 * all the same (the pick is claimed).
 *
 * @param {{ roll: number|null, result?: string, sufferRoutes?: Array<Object>, stated?: true, moveName?: string|null }} price
 * @param {Actor} actor — the card's PC, the roller
 * @returns {Promise<{ ok: boolean, reason?: string, price?: string }>}
 */
export async function payChosenPrice(price, actor) {
  if (!isPlayerCharacterActor(actor)) return { ok: false, reason: "no-pc" };
  const rolled = Number.isInteger(price?.roll) && price.roll >= 1 && price.roll <= 100;
  const stated = price?.stated === true && typeof price.result === "string" && !!price.result.trim();
  let result = null;
  if (stated) {
    result = { roll: null, result: price.result.trim(), sufferRoutes: (await knownPriceRoutes(price.sufferRoutes)).slice(0, 1) };
  } else if (rolled && typeof price.result === "string" && price.result.trim() && Array.isArray(price.sufferRoutes)) {
    result = { roll: price.roll, result: price.result.trim(), sufferRoutes: await knownPriceRoutes(price.sufferRoutes) };
  } else if (rolled) {
    const { rollOracle } = await import("./oracles/roller.js");
    try {
      result = rollOracle("pay_the_price", { roll: price.roll });
    } catch (err) {
      console.warn(`${MODULE_ID} | the chosen Pay the Price could not be read:`, err?.message ?? err);
      result = null;
    }
  }
  if (!result?.result) return { ok: false, reason: "invalid" };
  const paidFor = typeof price.moveName === "string" && price.moveName.trim() ? price.moveName.trim() : "";
  const qBlock  = paidFor ? `<p><em>${escapeChatHtml(paidFor)}</em></p>` : "";
  const priceLine = stated
    ? `<p>${statedPricePreface(price)}: <strong>${escapeChatHtml(result.result)}</strong></p>`
    : `<p>d100 = <strong>${result.roll}</strong> · ${escapeChatHtml(result.result)}</p>`;
  await ChatMessage.create({
    content: `<div class="sf-ptp-card"><strong>Pay the Price</strong>${qBlock}${priceLine}${sufferRoutesFooter(result.sufferRoutes)}</div>`,
    flags:   { [MODULE_ID]: {
      payThePriceCard: true,
      sufferRoutes:    result.sufferRoutes,
      oracleMemory:    { name: "Pay the Price", question: paidFor, answer: result.result },
    } },
  }).catch(err => console.warn(`${MODULE_ID} | the chosen Pay the Price's card failed — the price is paid all the same:`, err?.message ?? err));

  if (result.sufferRoutes?.length) {
    if (game.user?.isGM) await dispatchPayThePriceSufferRoutes(result.sufferRoutes, actor.id, `${paidFor || "move"} PtP (chosen)`);
    else await requestGmAction("payThePrice.suffer", { routes: result.sufferRoutes, actorId: actor.id });
  }
  if (game.user?.isGM) {
    await advanceClocksOnPayThePrice().catch(err =>
      console.warn(`${MODULE_ID} | the chosen Pay the Price's clock advance failed:`, err?.message ?? err));
  } else {
    await requestGmAction("payThePrice.advanceClocks", {}).catch(err =>
      console.warn(`${MODULE_ID} | the chosen Pay the Price's clock advance failed:`, err?.message ?? err));
  }
  return { ok: true, price: result.result };
}

/**
 * The Pay the Price card's footer: "Routes to Endure Harm (-1), Endure Stress
 * (-1)." — nothing for none. Each route's suffer move by name, never its id
 * (`withstand_damage`, issue #354 P2-13); an "any" route as the choice it is.
 * `notApplied` (markup, escaped by the caller) says why the routes were not
 * applied (issue #337 Y43).
 */
function sufferRoutesFooter(routes, { notApplied = null } = {}) {
  if (!routes?.length) return "";
  const name = (move) => (move === "any" ? "a suffer move of your choice" : (STATED_SUFFER_MOVES[move] ?? String(move ?? "").replace(/_/g, " ")));
  const list = routes.map(r => `${escapeChatHtml(name(r.move))} (-${r.amount})`).join(", ");
  return notApplied
    ? `<p><em>Routes to ${list} &mdash; not applied: ${notApplied}.</em></p>`
    : `<p><em>Routes to ${list}.</em></p>`;
}

/**
 * The Pay the Price routes a payload or a card carries, as the table
 * annotates them: a known suffer move (or "any"), 1–3, at most four (a "Roll
 * twice" lands two; a roll twice of rolls twice, four) — a relayed `!ptp`'s
 * (applyPayThePriceSufferFromRelay) and a chosen price's (payChosenPrice).
 * Each comes back with those fields alone, and a stated route's vehicle or
 * companion id (issue #362 D11) — an id the executor checks against the
 * payer's own assets.
 *
 * @param {*} routes
 * @returns {Promise<Array<{ move: string, amount: number, soloFallback?: string, vehicleItemId?: string, companionItemId?: string }>>}
 */
async function knownPriceRoutes(routes) {
  const { SUFFER_EXECUTORS } = await import("./moves/sufferExecutor.js");
  const known = (move) => typeof move === "string" && (move === "any" || Object.hasOwn(SUFFER_EXECUTORS, move));
  const assetId = (v) => typeof v === "string" && v.length > 0 && v.length <= 64;
  return (Array.isArray(routes) ? routes : []).slice(0, 4).filter(r =>
    r && known(r.move) && Number.isInteger(r.amount) && r.amount >= 1 && r.amount <= 3
    && (r.soloFallback === undefined || r.soloFallback === null || known(r.soloFallback)))
    .map(r => ({ move: r.move, amount: r.amount,
      ...(r.soloFallback ? { soloFallback: r.soloFallback } : {}),
      ...(assetId(r.vehicleItemId) ? { vehicleItemId: r.vehicleItemId } : {}),
      ...(assetId(r.companionItemId) ? { companionItemId: r.companionItemId } : {}) }));
}

/**
 * gmRelay handler for "payThePrice.suffer" — runs on the canonical GM (issue
 * #325 W10). A typed `!ptp` rolls on its author's client (RUN_ON.AUTHOR); its
 * suffer routes land here, on the typist's PC (`actorId`), where every write
 * they make — the allies Sacrifice Resources marks unprepared with the roller
 * (issue #315 S07) among them — is allowed. The requester must own that PC or
 * be a GM; a player with no PC of their own is refused rather than handed
 * another player's. Each route is checked against the suffer moves the table
 * annotates (a known move, an amount of 1–3).
 *
 * @param {{ routes?: Array<{ move: string, amount: number, soloFallback?: string }>, actorId?: string|null }} payload
 * @param {{ requesterId?: string|null, requester?: User|null, requesterIsGM?: boolean }} [ctx]
 * @returns {Promise<{ applied: boolean, reason?: string, landed?: Array<Object> }>}
 */
export async function applyPayThePriceSufferFromRelay(payload = {}, ctx = {}) {
  const routes = await knownPriceRoutes(payload.routes);
  if (!routes.length) return { applied: false, reason: "no-routes" };

  const actorId = typeof payload.actorId === "string" && payload.actorId ? payload.actorId : null;
  const actor   = actorId ? (game.actors?.get?.(actorId) ?? null) : null;
  if (actorId && !isPlayerCharacterActor(actor)) {
    console.warn(`${MODULE_ID} | !pay-the-price: ${actorId} is not a player character — the price is not applied.`);
    return { applied: false, reason: "not-a-pc" };
  }
  if (actor ? !requesterOwnsActor(actor, ctx) : !ctx?.requesterIsGM) {
    console.warn(`${MODULE_ID} | !pay-the-price: user ${ctx?.requesterId ?? "?"} may not pay ${actor?.name ?? "a price with no PC of their own"} — refused.`);
    return { applied: false, reason: "not-owner" };
  }
  const landed = await dispatchPayThePriceSufferRoutes(routes, actor?.id ?? null, "!pay-the-price");
  return { applied: true, landed };
}

/**
 * Dispatch each route a Pay the Price roll landed on, in order, once — a
 * "Roll twice" lands every leaf's (issue #314 Q03: the leaves' routes were
 * dropped, so "You are harmed / You are stressed" cost nothing). A route whose
 * dispatch throws is logged and the next still runs.
 *
 * A route's write the world refused goes on the GMs' payoff failure card, one
 * card for the price: a `suffer` step whose Retry applies it once — the
 * route's executor whole when its first write was refused (nothing landed),
 * or the second write alone when the meter landed (`retryCall` — its card
 * says "not saved (the GMs have a Retry)"). As a suffer card's pick reports
 * the same refusal (sufferCard reportRefusedCalls); it was a console line,
 * and that Retry was never posted (issue #362 AC59).
 *
 * @param {Array<Object>} routes — rollOracle's `sufferRoutes`
 * @param {string|null} actorId
 * @param {string} where — for the log
 * @returns {Promise<Array<Object>>} the executors' results that came back (ptpMeterReceipts reads them)
 */
async function dispatchPayThePriceSufferRoutes(routes, actorId, where, { resolutionId = null, upgradeOffered = false } = {}) {
  const landed = [];
  for (const route of routes ?? []) {
    const res = await dispatchPayThePriceSufferRoute(route, actorId, { resolutionId, upgradeOffered }).catch(err => {
      console.warn(`${MODULE_ID} | ${where}: suffer dispatch (${route?.move}) failed:`, err?.message ?? err);
      return null;
    });
    if (res) landed.push(res);
  }
  const refused = landed.filter(r => r?.ok === false && r.reason === "refused" && r.retryCall);
  if (refused.length) {
    const { isRetryableSufferCall } = await import("./moves/sufferDialog.js");
    const failures = refused.filter(r => isRetryableSufferCall(r.retryCall)).map(r => ({
      step: "suffer", call: r.retryCall, reason: "refused", error: r.error ?? null,
      opts: { isMiss: true, ...(resolutionId ? { resolutionId, priceCard: true } : {}) },
    }));
    if (failures.length) {
      await postPayoffFailureCard({ source: "suffer", actorId: refused[0].actorId ?? actorId ?? null, failures })
        .catch(err => console.warn(`${MODULE_ID} | ${where}: the refused route's failure card failed:`, err?.message ?? err));
    }
  }
  return landed;
}

/**
 * F16 Phase E: dispatch a Pay-the-Price sufferRoute annotation into the
 * suffer executors. `soloFallback` swaps the route when the rolled entry
 * says "companion in harm's way" but the PC has no companion asset —
 * routes to Endure Harm instead. The dialog (Phase D) lets the GM modify
 * the magnitude before dispatch; if no dialog is available (test env or
 * no-app-v2), the default -1 magnitude fires directly.
 *
 * Credit the roller (decisions.md → "Multiplayer attribution"): the harm lands
 * on `actorId` — the PC whose move missed / who typed `!ptp` — with the first
 * PC only as the fallback when no speaker resolved.
 *
 * @param {{ move: string, amount: number, soloFallback?: string }} route
 * @param {string|null} [actorId]
 * @param {{ resolutionId?: string|null, upgradeOffered?: boolean }} [opts] —
 *   the move that paid the price: the at-0 choice an Endure Harm / Stress
 *   leaves is bound to it (issue #329 X03); `upgradeOffered`, its card will
 *   offer a burn or an improvement (issue #336 Y18)
 * @returns {Promise<Object|undefined>} the executor's result with the move it
 *   ran (`move` — the fallback, when taken) and the PC (`actorId`); nothing
 *   for an "any" route, which posts a picker
 */
async function dispatchPayThePriceSufferRoute(route, actorId = null, { resolutionId = null, upgradeOffered = false } = {}) {
  const { executeSuffer } = await import("./moves/sufferExecutor.js");

  const actor = (actorId ? game.actors?.get?.(actorId) : null) ?? getPlayerActors()[0] ?? null;
  if (!actor) {
    console.warn(`${MODULE_ID} | dispatchPayThePriceSufferRoute: no active character`);
    return;
  }

  // "any" means "player chooses which suffer move" — post the non-blocking B1
  // picker card (never a blocking dialog; see sufferCard.js). A picker the
  // world refuses is the price lost in silence: it goes to the GMs' card as a
  // `choiceCard` step, whose Retry posts it (PTP-ANY-ROUTE-PICKER-REFUSED-SILENT,
  // the persistResolution rule — ERROR-TEXT-BLAMES-KEY).
  if (route.move === "any") {
    const { postSufferChoiceCard } = await import("./moves/sufferCard.js");
    const sufferPrompt = { kind: "any", amount: route.amount ?? 2, count: 1 };
    const executorOpts = { isMiss: true };
    const card = await postSufferChoiceCard({ sufferPrompt, actor, executorOpts });
    if (!card) {
      console.error(`${MODULE_ID} | the world did not save ${actor.name ?? "the roller"}'s Pay the Price picker (make a suffer move -${sufferPrompt.amount}).`);
      await postPayoffFailureCard({ source: "suffer", actorId: actor.id, failures: [{
        step: "choiceCard", pcId: actor.id, moveId: null, moveName: "Pay the Price",
        sufferPrompt, executorOpts, resolutionId: null, reason: "refused",
      }] }).catch(err => console.warn(`${MODULE_ID} | the refused picker's failure card failed:`, err?.message ?? err));
    }
    return;
  }

  // companion_takes_a_hit needs an item id. If the PC has a companion
  // asset, surface it — the one the route names (a stated price's: the
  // companion its move was made for, issue #362 D11), else the only one;
  // otherwise fall back to Endure Harm (the "you are, if alone" branch in the
  // entry text). Several companions and none named: the player is asked
  // which — the first in the list took the hit, whoever the fiction put in
  // harm's way (issue #364 ANY-SUFFER-SUPPORT-VEHICLE, as a suffer card's
  // pick asks since issue #362 AC28). A stated Withstand Damage names the
  // support vehicle its move was rolled for; with none, the command vehicle
  // takes it (a null target is the starship — issue #345 AA14) — and with no
  // command vehicle, the PC's support vehicle: the only one, or the one the
  // player picks. It found "no vehicle to take it".
  const amount = route.amount ?? 1;
  let move = route.move;
  let itemId = null;
  /** Ask which companion / vehicle on a choice card bound to the price, as its other cards are. Nothing lands here. */
  const askWhich = async (sufferPrompt) => {
    const { postSufferChoiceCard } = await import("./moves/sufferCard.js");
    const executorOpts = { isMiss: true, ...(resolutionId ? { resolutionId, priceCard: true } : {}),
      ...(upgradeOffered ? { upgradeOffered: true } : {}) };
    const prompt = upgradeOffered
      ? { ...sufferPrompt, hint: "Burn momentum or improve the result first — choosing here pays the price, and closes them." }
      : sufferPrompt;
    const card = await postSufferChoiceCard({ sufferPrompt: prompt, actor, executorOpts, moveId: move, resolutionId });
    if (!card) {
      console.error(`${MODULE_ID} | the world did not save ${actor.name ?? "the roller"}'s Pay the Price picker (${STATED_SUFFER_MOVES[move] ?? move} -${amount}).`);
      await postPayoffFailureCard({ source: "suffer", actorId: actor.id, failures: [{
        step: "choiceCard", pcId: actor.id, moveId: move, moveName: "Pay the Price",
        sufferPrompt: prompt, executorOpts, resolutionId: resolutionId ?? null, reason: "refused",
      }] }).catch(err => console.warn(`${MODULE_ID} | the refused picker's failure card failed:`, err?.message ?? err));
    }
  };
  if (move === "companion_takes_a_hit") {
    const isCompanion = (i) => i?.system?.category?.toLowerCase?.() === "companion";
    const named = typeof route.companionItemId === "string" && route.companionItemId
      ? actor.items?.find?.(i => i?.id === route.companionItemId && isCompanion(i)) : null;
    if (!named) {
      const { whichCompanionPrompt } = await import("./moves/sufferCard.js");
      const which = whichCompanionPrompt(actor, amount);
      if (which.options.length > 1) return askWhich(which);
    }
    const companion = named ?? actor.items?.find?.(isCompanion);
    if (companion) {
      itemId = companion.id;
    } else if (route.soloFallback) {
      move = route.soloFallback;
    }
  } else if (move === "withstand_damage" && typeof route.vehicleItemId === "string" && route.vehicleItemId) {
    itemId = route.vehicleItemId;
  } else if (move === "withstand_damage") {
    const { vehicleChoicesOf, whichVehiclePrompt } = await import("./moves/sufferCard.js");
    const { vehicleChoices } = vehicleChoicesOf(actor, {});
    if (vehicleChoices.length && vehicleChoices.every(v => v.itemId)) {
      if (vehicleChoices.length > 1) return askWhich(whichVehiclePrompt(vehicleChoices, amount));
      itemId = vehicleChoices[0].itemId;
    }
  }

  let landed;
  try {
    landed = await executeSuffer(move, actor, {
      amount,
      itemId,
      isMiss: true,  // Pay the Price always implies a miss context.
      resolutionId,
      // A move's price: the cards its route posts — the resist roll a harm
      // owes, a redirected loss's picker — are stamped `priceCard`, so a burn
      // to a result that pays the price too keeps them (issue #335 Y09).
      ...(resolutionId ? { priceCard: true } : {}),
      ...(upgradeOffered ? { upgradeOffered: true } : {}),
    });
  } catch (err) {
    // The executor's first write — the meter itself — was refused: nothing of
    // the route landed. The call that applies it whole, for the GMs' Retry
    // (dispatchPayThePriceSufferRoutes; issue #362 AC59).
    console.warn(`${MODULE_ID} | ${STATED_SUFFER_MOVES[move] ?? move} (-${amount}) for ${actor.name ?? "the roller"} was not saved — the GMs have a Retry:`, err?.message ?? err);
    return { move, actorId: actor.id, skipped: true, ok: false, reason: "refused", error: String(err?.message ?? err),
      retryCall: { kind: "suffer", sufferId: move, amount, ...(itemId ? { itemId } : {}) } };
  }
  return { ...landed, move, actorId: actor.id };
}

/**
 * `!reset-momentum [name | all]` — put a character's momentum bases back to
 * 10 / +2 (actorBridge.resetMomentumBases; MOMENTUM-BASE-DRIFTED). A world that
 * played under the old write-back has sheet bases it lowered (7 / 0 in the
 * audit's run), which issue #316 T01 stopped but did not repair: nothing tells
 * a lowered base from one a GM set on purpose, so the repair is asked for.
 * The typist's own character with no name; a named one; `all` every player
 * character. A player resets only a character they own (it is their sheet);
 * a GM any. Runs where it was typed (the sheet write is the owner's or the
 * GM's own).
 */
export function isResetMomentumCommand(message) {
  if (message.flags?.[MODULE_ID]?.resetMomentumCard) return false;
  return /^!reset-momentum(\s|$)/i.test(message.content?.trim() ?? "");
}

async function handleResetMomentumCommand(message) {
  const arg = (message.content?.trim() ?? "").slice("!reset-momentum".length).trim();
  const campaignState = game.settings.get(MODULE_ID, "campaignState") ?? {};
  const pcs = getPlayerActors();
  const owns = (a) => game.user?.isGM || a?.isOwner === true || a?.testUserPermission?.(game.user, "OWNER") === true;
  let targets;
  if (/^all$/i.test(arg)) {
    targets = pcs.filter(owns);
  } else if (arg) {
    const lc = arg.toLowerCase();
    const named = pcs.filter(a => String(a.name ?? "").toLowerCase() === lc);
    targets = named.length ? named : pcs.filter(a => wholeWordsFit(String(a.name ?? "").toLowerCase(), lc));
  } else {
    const own = resolveSpeakerActorId(message, campaignState);
    targets = own ? pcs.filter(a => a.id === own) : [];
  }
  if (!targets.length) {
    ui.notifications?.warn?.(`Starforged Companion: no character to reset${arg ? ` named "${arg}"` : " — name one, or type !reset-momentum all"}.`);
    return;
  }
  const refused = targets.filter(a => !owns(a));
  if (refused.length) {
    ui.notifications?.warn?.(`Starforged Companion: you do not own ${refused.map(a => a.name).join(", ")} — only their owner or a GM can reset their momentum base.`);
    return;
  }
  const lines = [];
  for (const actor of targets) {
    const who = escapeChatHtml(actor.name ?? "A character");
    try {
      const { changed, before } = await resetMomentumBases(actor);
      lines.push(changed
        ? `${who}: base maximum ${before.max} → 10, reset ${before.reset >= 0 ? "+" : ""}${before.reset} → +2`
        : `${who}: already 10 / +2 — nothing changed`);
    } catch (err) {
      console.warn(`${MODULE_ID} | !reset-momentum: ${actor.name ?? actor.id}'s sheet was not saved:`, err?.message ?? err);
      lines.push(`${who}: <strong>not saved</strong> — the world refused the sheet write; try again`);
    }
  }
  await ChatMessage.create({
    content: `<div class="sf-card sf-reset-momentum-card"><div class="sf-card-header">Momentum base reset</div><div class="sf-card-body">`
      + `<ul>${lines.map(l => `<li>${l}</li>`).join("")}</ul>`
      + `<p class="sf-card-hint">The bases each marked impact is taken from: the maximum and reset shown on the sheet are these, less one per impact.</p></div></div>`,
    flags: { [MODULE_ID]: { resetMomentumCard: true } },
  });
}

/** !sever <name> — GM-only: mark a connection lost/severed (kept inactive). */
export function isSeverCommand(message) {
  const text = message.content?.trim() ?? "";
  if (message.flags?.[MODULE_ID]?.severCommandCard) return false;
  return /^!sever(\s|$)/i.test(text);
}

// The missing severance affordance (2026-07 soft-spot cleanup): `active` was
// never set false by any flow, so a lost bond stayed narrator-visible forever.
// Uses connection.js loseConnection (active:false + flags cleared + history
// entry) — audit-preserving; the record is kept, not deleted.
async function handleSeverCommand(message) {
  if (!game.user?.isGM) {
    ui.notifications?.warn("!sever is GM-only (writes the connection record).");
    return;
  }
  const arg = (message.content?.trim() ?? "").slice("!sever".length).trim();
  const conn = await import("./entities/connection.js");
  const campaignState = game.settings.get(MODULE_ID, "campaignState") ?? {};
  const connections = (campaignState.connectionIds ?? [])
    .map(hostId => { const c = conn.getConnection(hostId); return c ? { ...c, __hostId: hostId } : null; })
    .filter(Boolean);
  // Strict: a severance is permanent, so a name that matches nobody severs
  // nobody, and a bare `!sever` acts only when one connection is active —
  // never the develop ladder's sole-bonded guess (issue #321 U14). The typed
  // name is a whole-word fragment OF the connection's name, and a fragment
  // that fits several severs none of them (issue #325 W30).
  const target = selectConnection(connections, arg || null, { strict: true });
  if (!target?.__hostId) {
    const fits = arg ? connectionsNamedByFragment(connections, arg) : [];
    ui.notifications?.warn(fits.length > 1
      ? `Starforged Companion: "${arg}" fits ${fits.length} connections (${fits.map(c => c.name).join(", ")}) — type more of the name. Nobody was severed.`
      : `Starforged Companion: no active connection matched "${arg || ""}"${arg ? "" : " — name the connection (!sever <name>) when several are active"}.`);
    return;
  }
  // `!sever` is the table's own hand (overhaul 4, D7): recorded as the hand.
  await conn.loseConnection(target.__hostId, "Severed (!sever).", "", { by: "hand" });
  await ChatMessage.create({
    content: `<div class="sf-card sf-sever-card"><div class="sf-card-header">💔 Connection severed: ${escapeChatHtml(target.name)}</div><div class="sf-card-body"><p>The relationship is lost. The record is kept (inactive) for the campaign history; the narrator stops treating them as an ally. Envision what this costs you.</p></div></div>`,
    flags:   { [MODULE_ID]: { severCommandCard: true, connectionName: target.name ?? null } },
  });
}

/**
 * Handle a !roll chat command — forces the next undecorated input through
 * the move pipeline regardless of the classifier's decision. GM-only.
 */
async function handleRollCommand(_message) {
  // Batch Mode (issue #340): a round's readings ignore `!roll` — the Round
  // window's "Roll a move instead" reads an action as a move. Nothing is set.
  if (isBatchModeEnabled()) {
    ui.notifications?.info?.("Starforged Companion: Batch Mode is on — use \"Roll a move instead\" in your Round window to roll your action as a move.");
    return;
  }
  if (!game.user.isGM) {
    ui.notifications?.warn("!roll is GM-only (writes campaign state).");
    return;
  }
  const campaignState = game.settings.get(MODULE_ID, "campaignState");
  // A refused write sets nothing, and the card says so (issue #326 W51).
  const marked = await markForceNextAsMove(campaignState);
  await ChatMessage.create({
    content: marked
      ? `<div class="sf-pace-card"><strong>Pacing</strong> <p>Next undecorated input will route to the move interpreter, bypassing the classifier.</p></div>`
      : `<div class="sf-pace-card"><strong>Pacing</strong> <p>!roll was not recorded — the world did not take the write. Try again.</p></div>`,
    flags:   { [MODULE_ID]: { rollCommandCard: true } },
  });
}

function escapeChatHtml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Resolve a name fragment to an entity record by scanning settlement, location,
 * and planet collections in that priority order. Case-insensitive: the exact
 * name, then a name it begins ("Bleak" for Bleakhold), then one name inside
 * the other as whole words, either way (wholeWordsFit — W30's rule for every
 * selection ladder). The raw substring rung found "home" inside "Rockhome", so
 * a Set a Course "for home" made Rockhome the current location and, since the
 * arrival docks the ship by this pick, moved the ship and its token there
 * (issue #345 AA23).
 *
 * On each rung a match in the active sector wins: generated site names repeat
 * across sectors (every derelict is "Derelict Starship" or "Derelict
 * Settlement"), and the first in storage order — the older sector's — set the
 * current location, the ship and its token on the wrong map (issue #342 Z15;
 * the site ladder's rule, issue #321 U48).
 *
 * `siteRecordNames` (the GM's `!at`) adds one exact rung, after the exact
 * name and before the looser ones: the name a site's discovery record keeps —
 * an uncharted destination's working label, its location renamed since, as
 * its Site Discovered card invites — resolved to the site's location by its
 * id (precursorSites.siteNamedExactly; the active sector's first). The
 * location is known here by its new name only, so `!at ‹old working label›`
 * found nothing while a Set a Course by that label arrived (issue #364
 * AT-COMMAND-OLD-LABEL; the course takes the same step in travel.js
 * rerouteUnchartedCourse, issue #362 AC50).
 *
 * `asDestination` (a travel move asking whether the place it sets out for
 * is one the campaign knows — a Set a Course's reroute, travel.js
 * chartedPlaceFor, and the start of a new expedition, before it records an
 * uncharted destination) narrows the whole-word rung one way. A
 * fragment of a place's name still names it ("the gap" for "Archer's
 * rendezvous — the gap"). A destination that holds a place's name is that
 * place only when it is the name and little else — an article, a word for
 * what kind of place it is ("Bleakhold Station", "the Bleakhold settlement";
 * nameMatch.placeNameAndLittleElse). A longer label is a new destination:
 * with a settlement Archer on the map, a first course for "Archer's
 * rendezvous — the gap" was a course to Archer (issue #364
 * COURSE-NEW-LABEL-CONTAINS-SETTLEMENT; a rule, the maintainer's decision).
 *
 * `journeyWords` — the label is an expedition's own: the start of an
 * expedition typed as one (with `asDestination`), and the arrival by name at
 * a Finish an Expedition (its track's label, the line's words for it) — never
 * a course's question, nor the expedition a course is read as, which asks as
 * the course did. With `asDestination` it counts the journey's own words as
 * little else too: an expedition's label may say it is one — "the expedition
 * to Bleakhold", "a journey toward Bleakhold Station" are for Bleakhold; "the
 * wreck beyond Bleakhold" is a new destination. A typed expedition was asked
 * the looser way, so that one was for Bleakhold: no uncharted site was
 * recorded, and its finish docked at the settlement (issue #364
 * EXPEDITION-NEW-LABEL-CONTAINS-SETTLEMENT). Either way the journey words at
 * the label's edges are taken off before the rungs that compare it whole — a
 * name it begins, a fragment of a name (nameMatch.withoutJourneyWords) —
 * after the whole label's exact rung: "the expedition to Bleak" is for
 * Bleakhold, as "Bleak" is, and "expedition to the gap" for a charted
 * "Archer's Rendezvous — The Gap". Compared whole, the first recorded a new
 * uncharted site, the second a second one, and a finish read as one for
 * Bleakhold docked nowhere (issue #364 EXPEDITION-JOURNEY-WORDS-FRAGMENT).
 *
 * The others pass neither: a Set a Course's arrival with no pin to dock at by
 * id reads a place in the words around it (known-issues
 * ARRIVAL-LOCATION-PHRASE-SPLIT), as a finish's does, and `!at` is the GM's
 * own naming, its card saying where it landed.
 *
 * @param {string} name
 * @param {Object} campaignState
 * @param {{ siteRecordNames?: boolean, asDestination?: boolean, journeyWords?: boolean }} [opts]
 * @returns {{ id: string, type: string, entity: Object }|null}
 */
export function resolveCurrentLocationName(name, campaignState, { siteRecordNames = false, asDestination = false, journeyWords = false } = {}) {
  const target = name?.trim().toLowerCase();
  if (!target) return null;

  const groups = [
    ["settlement", campaignState?.settlementIds ?? []],
    ["location",   campaignState?.locationIds   ?? []],
    ["planet",     campaignState?.planetIds     ?? []],
  ];

  // Exact name first, then prefix, then whole words either way.
  // Reads go through the entity registry: settlements/locations/planets are
  // Actor-hosted post-migration, and the original journal-page read here
  // never matched them — `!at <settlement>` reported "not found" for every
  // sector-created place (v1.7.10 finding #5 fallout).
  const candidates = [];
  for (const [type, ids] of groups) {
    for (const id of ids) {
      try {
        const data = readEntityFlag(type, getEntityDocument(type, id));
        if (data?.name) {
          candidates.push({ id, type, entity: data, lc: data.name.toLowerCase() });
        }
      } catch (err) {
        console.warn(`${MODULE_ID} | resolveCurrentLocationName: ${type} ${id} failed:`, err);
      }
    }
  }

  const activeSectorId = campaignState?.activeSectorId ?? null;
  const pick = (fits) => {
    const hits = candidates.filter(fits);
    return (activeSectorId && hits.find(c => c.entity?.sectorId === activeSectorId)) || hits[0] || null;
  };
  // The site whose discovery record keeps this name, as its listed location.
  const byRecordName = () => {
    const actorId = siteNamedExactly(Array.isArray(campaignState?.sectors) ? campaignState.sectors : [], name,
      { activeSectorId })?.site?.actorId;
    return (typeof actorId === "string" && actorId && candidates.find(c => c.type === "location" && c.id === actorId)) || null;
  };
  // An expedition's own label without the journey words at its edges, for
  // the rungs that compare the label whole — a name it begins, a fragment of
  // a name: "the expedition to Bleak" begins no name, "Bleak" begins
  // Bleakhold. Null when there are none to take off, or nothing else is left.
  const core = journeyWords ? withoutJourneyWords(target) : "";
  const bare = core && core !== target ? core : null;
  // A name the label begins — as written, or once the name's own leading
  // article is set aside, as the site ladder takes it (precursorSites
  // normalizeLabel): "Sunk" begins "The Sunken Vaults". Compared with the
  // article kept, a bare "Sunk" began no place for the resolver but both
  // "The Sunken Vaults" and "The Sunken Spire" for the ladder, so nothing
  // broke the tie and a third destination "Sunk" was recorded (issue #407
  // BARE-PREFIX-TWO-SITES-PHANTOM). The label keeps its own article: "the
  // Bleak" is not read as the start of Bleakhold.
  const begins = (lc, label) => lc.startsWith(label) || lc.replace(/^the\s+/, "").startsWith(label);
  // One name inside the other, as whole words. For a destination, a place's
  // name inside it is that place only as its name and little else.
  const within = (c) => (wholeWordsFit(c.lc, target)
    && (!asDestination || wholeWordPattern(target).test(c.lc)
      || placeNameAndLittleElse(target, c.entity.name, c.type, { journey: journeyWords })))
    || (!!bare && wholeWordPattern(bare).test(c.lc));
  return pick(c => c.lc === target)
      ?? (siteRecordNames ? byRecordName() : null)
      ?? pick(c => begins(c.lc, target) || (!!bare && begins(c.lc, bare)))
      ?? pick(within)
      ?? null;
}

/**
 * Handle a programmatic !x (X-Card) message — one that reached
 * createChatMessage (a macro's ChatMessage.create, a socket-relayed post).
 * Typed `!x` never gets here: the chatMessage hook (settingsPanel.js) cancels
 * it before creation and raises the X-Card itself.
 *
 * Runs on the canonical GM only (chat routing, RUN_ON.CANONICAL_GM): it sets
 * the world-scoped xCardActive flag (suppressScene) and posts the X-Card card
 * once (postXCardCard, which carries the GM "Resume" button). With no GM
 * connected the routing warns the author instead — there is no author
 * fallback, since a player client cannot write the flag.
 */
async function handleXCardCommand(_message) {
  const recorded = await suppressScene();
  await postXCardCard({ recorded: recorded !== false, reason: "not-saved" });
}

/**
 * Handle !at chat commands.
 *   !at [name] — set currentLocationId / currentLocationType
 *   !at        — clear currentLocationId / currentLocationType
 *
 * GM-only — world-scoped settings cannot be written by player clients.
 */
async function handleAtCommand(message) {
  const text = message.content?.trim() ?? "";
  const arg  = text.slice("!at".length).trim();

  if (!game.user.isGM) {
    ui.notifications.warn("!at is GM-only (writes campaign state).");
    return;
  }

  // A copy: a refused write must leave this client's cached state as it was
  // (issue #321 U58). The two fields are written onto the store as it is at
  // the write's turn on the client's campaignState write chain
  // (CAMPSTATE-CHAIN-REST).
  const campaignState = { ...game.settings.get(MODULE_ID, "campaignState") };
  const writeCurrentLocation = (id, type) => serialiseCampaignStateWrite(() => game.settings.set(MODULE_ID, "campaignState",
    { ...(game.settings.get(MODULE_ID, "campaignState") ?? {}), currentLocationId: id, currentLocationType: type }), "!at");

  if (!arg) {
    campaignState.currentLocationId   = null;
    campaignState.currentLocationType = null;
    await writeCurrentLocation(null, null);
    await ChatMessage.create({
      content: "<p><strong>Current location cleared.</strong></p>",
      flags:   { [MODULE_ID]: { atCommandCard: true } },
    });
    return;
  }

  // A site is found by the name its discovery record keeps too — the working
  // label the table still uses after the GM renamed its location (issue #364
  // AT-COMMAND-OLD-LABEL).
  const match = resolveCurrentLocationName(arg, campaignState, { siteRecordNames: true });
  if (!match) {
    ui.notifications.warn(`No settlement, location, or planet named "${arg}" found.`);
    return;
  }

  campaignState.currentLocationId   = match.id;
  campaignState.currentLocationType = match.type;
  await writeCurrentLocation(match.id, match.type);
  // The arrival is on the session record (issue #382) — `!at`'s.
  recordEvent("place.arrived", {
    ref: { place: match.id },
    d: { type: match.type ?? null, name: match.entity?.name ?? arg, how: "command" },
  });

  // Fact-continuity §20 — when ship positioning is enabled, treat the
  // GM's `!at` as "the party (and their ship) is here": the place just set
  // as the current location, by its id — re-inferred from the typed name, a
  // fragment ("Bleak") was free text and a namesake in an older sector was
  // that sector's (issue #342 Z15; known-issues AT-PARTIAL-NAME-SHIP).
  await maybeUpdateShipPositionFromName(arg, campaignState, "at_command", { entityId: match.id });

  await ChatMessage.create({
    // The name is the Actor's — model text a GM confirmed, or typed on the
    // sheet — so it is escaped, as every sibling card escapes its names
    // (issue #336 Y28).
    content: `<p>Current location set to <strong>${escapeChatHtml(match.entity.name)}</strong> (${escapeChatHtml(match.type)}).</p>`,
    flags:   { [MODULE_ID]: { atCommandCard: true } },
  });
}

/**
 * Update the command vehicle's persistent position from a free-text
 * destination name. Quietly no-ops when the feature is disabled or no
 * command vehicle is registered. Errors are logged at debug level —
 * a missed position write does not block the originating chat command
 * (`!at`, `set_a_course`) and does not throw into the pipeline.
 *
 * Exported so the move-resolution path, the Entities panel's "Set as
 * current location" (issue #321 U56) and the token-drag arrival reach the
 * same logic.
 *
 * `opts.entityId` names the destination by its host document id when the
 * caller knows it (the Entities panel's place; a token dropped on a sector
 * pin): the position is that place's, and the name only a fallback for an id
 * that resolves to no settlement / planet / location (issue #321 U52, U56).
 * `opts.report`, when given, gets `tokenMoved`: whether the sector-map token
 * now stands on the pin the position names (the Set a Course card says
 * "Token moved" only then — issue #348 PT09) — and, when it did not move,
 * `tokenStayed`: why (syncCommandVehicleTokenToPosition; issue #362 AC53).
 */
export async function maybeUpdateShipPositionFromName(name, campaignState, source = "manual", { entityId = null, report = null } = {}) {
  if (!getShipPositioningEnabled()) return null;
  const ref = typeof name === "string" ? name.trim() : "";
  if (!ref && !entityId) return null;
  if (!game.user?.isGM) return null;            // world-scoped write — GM only

  try {
    const { getCommandVehicleActorId, updateShip } = await import("./entities/ship.js");
    // updateShip resolves by Actor id — the record's `_id` is a module GUID
    // and threw "Ship actor not found" on every write here (finding #5).
    const cvActorId = getCommandVehicleActorId(campaignState);
    if (!cvActorId) return null;
    const position = (entityId ? inferShipPositionFromEntityId(entityId, campaignState, { source }) : null)
      ?? (ref ? inferShipPosition(ref, campaignState, { source }) : null);
    if (!position) return null;
    await updateShip(cvActorId, { position });

    // Cluster C — the map follows the fiction: move the sector-scene Token
    // to the new position. The drag path already moved its own Token
    // (moveCommandVehicleTokenToDestination), so scene_token skips the sync.
    if (source !== "scene_token") {
      const token = await syncCommandVehicleTokenToPosition(position, campaignState, { report }).catch(err => {
        console.debug?.(`${MODULE_ID} | shipPosition: token sync failed:`, err?.message ?? err);
        return null;
      });
      if (report && typeof report === "object") report.tokenMoved = !!token;
    }
    return position;
  } catch (err) {
    console.debug?.(`${MODULE_ID} | shipPosition: update from "${ref}" failed:`, err?.message ?? err);
    return null;
  }
}

/**
 * Handle !sector chat commands (runs on the authoring client only).
 *   !sector            — usage (whispered to the typist)
 *   !sector new        — open the sector creator (GM only)
 *   !sector list       — list all created sectors
 *   !sector {name}     — switch active sector (GM only)
 */
async function handleSectorCommand(message) {
  const text  = message.content?.trim() ?? "";
  const parts = text.slice("!sector".length).trim().split(/\s+/);
  const arg   = parts.join(" ");
  // `new` and `list` are subcommands only as the whole argument: a sector
  // named "New Hope" or "List of Stars" is switched to by its name — `!sector
  // New Hope` opened the Sector Creator (issue #322 V10).
  const sub   = parts.length === 1 ? arg.toLowerCase() : null;

  // A copy: a refused switch must leave this client's cached state as it was
  // (issue #321 U58).
  const campaignState = { ...game.settings.get(MODULE_ID, "campaignState") };

  // Bare `!sector` — show usage (SECTOR-SWITCH-001: it used to do nothing).
  // Whispered to the typist; it's help text, not table news.
  if (!arg) {
    await ChatMessage.create({
      content: "<p><strong>Sectors:</strong> <code>!sector list</code> — list sectors · " +
        "<code>!sector new</code> — create one (GM) · <code>!sector &lt;name&gt;</code> — switch the active sector (GM).</p>",
      flags:   { [MODULE_ID]: { sectorUsage: true } },
      whisper: game.user?.id ? [game.user.id] : [],
    });
    return;
  }

  if (sub === "new") {
    if (!game.user.isGM) {
      ui.notifications.warn("!sector new is available to GMs only.");
      return;
    }
    openSectorCreator();
    return;
  }

  if (sub === "list") {
    const sectors = campaignState.sectors ?? [];
    if (!sectors.length) {
      await ChatMessage.create({
        content: "<p>No sectors created yet. Type <code>!sector new</code> to create one.</p>",
        flags:   { [MODULE_ID]: { sectorList: true, sectorListEmpty: true } },
      });
      return;
    }
    const lines = sectors.map(s =>
      `<li>${escapeChatHtml(s.name)} (${escapeChatHtml(s.regionLabel)})${campaignState.activeSectorId === s.id ? " <em>[active]</em>" : ""}</li>`
    ).join("");
    await ChatMessage.create({
      content: `<p><strong>Sectors:</strong></p><ul>${lines}</ul>`,
      flags: { [MODULE_ID]: { sectorList: true } },
    });
    return;
  }

  // !sector {name} — switch active sector (GM only — writes campaignState).
  // SECTOR-SWITCH-001: a player's switch used to fall through silently.
  if (!game.user.isGM) {
    ui.notifications.warn("!sector <name> (switching the active sector) is GM-only.");
    return;
  }
  const name   = arg;
  const match  = (campaignState.sectors ?? []).find(
    s => s.name.toLowerCase() === name.toLowerCase()
  );
  if (!match) {
    ui.notifications.warn(`Sector "${name}" not found. Use !sector list to see all sectors.`);
    return;
  }
  // Onto the store as it is at this write's turn on the client's
  // campaignState write chain (CAMPSTATE-CHAIN-REST).
  await serialiseCampaignStateWrite(() => game.settings.set(MODULE_ID, "campaignState",
    { ...(game.settings.get(MODULE_ID, "campaignState") ?? {}), activeSectorId: match.id }), "!sector");
  // The narrator's world snapshot holds every sector and its context names
  // the active one, so a switch takes no new snapshot (issue #357 — the
  // table's row says so, and is where that would change).
  reportSnapshotEvent("sector_switched");
  await ChatMessage.create({
    content: `<p>Active sector switched to <strong>${escapeChatHtml(match.name)}</strong>.</p>`,
    flags: { [MODULE_ID]: { sectorSwitch: true } },
  });
}

/**
 * Handle the !shipmap command — build (or rebuild) the command vehicle's
 * deck-plan Scene with the 11 shipboard-combat stations pinned (Battle
 * Stations! mini-game Phase A). GM-only: Scene creation is a world write.
 *
 *   !shipmap          — create the deck plan (reports if one already exists)
 *   !shipmap rebuild  — delete the existing deck plan and generate a fresh one
 */
async function handleShipMapCommand(message) {
  if (!game.user?.isGM) {
    ui.notifications?.warn("Starforged Companion: !shipmap is available to GMs only.");
    return;
  }

  const text    = message.content?.trim() ?? "";
  const sub     = text.replace(/^!(shipmap|ship-map|deckplan)\s*/i, "").trim().toLowerCase();
  const rebuild = ["rebuild", "new", "regen", "regenerate"].includes(sub);

  const campaignState = game.settings.get(MODULE_ID, "campaignState") ?? {};
  const actor = getCommandVehicleActor(campaignState);
  if (!actor) {
    await ChatMessage.create({
      content: "<p>No command vehicle is registered yet. Create your starship first, then run <code>!shipmap</code>.</p>",
      flags:   { [MODULE_ID]: { shipMapCard: true } },
    });
    return;
  }

  const ship     = actor.flags?.[MODULE_ID]?.ship ?? {};
  const existing = findShipMapScene(actor.id);

  if (existing && !rebuild) {
    await ChatMessage.create({
      content: `<p><strong>${escapeHtml(actor.name)}</strong> already has a deck plan: @UUID[${existing.uuid}]{${escapeHtml(existing.name)}}. ` +
        `Run <code>!shipmap rebuild</code> to generate a fresh one.</p>`,
      flags:   { [MODULE_ID]: { shipMapCard: true } },
    });
    return;
  }

  ui.notifications?.info("Starforged Companion: building the ship deck plan…");

  // Rebuild: drop the previous Scene first so repeated runs don't pile up
  // duplicate deck plans.
  if (existing && rebuild) {
    await existing.delete?.().catch(err =>
      console.warn(`${MODULE_ID} | !shipmap: deleting old scene failed:`, err?.message ?? err));
  }

  const scene = await generateShipMapForActor(actor, ship, campaignState, { force: true });
  if (!scene) {
    await ChatMessage.create({
      content: "<p>Ship deck-plan generation failed — see the browser console for details.</p>",
      flags:   { [MODULE_ID]: { shipMapCard: true } },
    });
    return;
  }

  await ChatMessage.create({
    content: `<div class="sf-card sf-card--ship-map">` +
      `<div class="sf-card-header">⚙ Deck Plan Ready</div>` +
      `<div class="sf-card-body">` +
      `<p>Battle stations! @UUID[${scene.uuid}]{${escapeHtml(scene.name)}} is ready — the 11 shipboard-combat stations are pinned on the deck plan.</p>` +
      `<p class="sf-card-hint">Click a station pin to see what that crew role does. Position is tracked per character; Aid Your Ally hands control between crew.</p>` +
      `</div></div>`,
    flags: { [MODULE_ID]: { shipMapCard: true } },
  });
}

/**
 * Apply this outcome's asset consequence riders (consequence-riders feature).
 * Automatic meter riders apply silently; optional / "choose one" / progress
 * riders prompt. A mark that is the outcome's own resolves to the sole track
 * when unambiguous, else the picker. Posts a summary of what landed and what did not; a write
 * the world refused goes to the GMs, with a Retry for it alone (issue #315
 * S08). GM-gated by the caller.
 *
 * A "choose one" an ability's add decided before the roll is settled by
 * whether the confirm kept that ability checked: taken, its option's effects
 * are the outcome's and the others are not offered again (issue #345 AA12).
 * Any other ability the confirm unchecked applies no effect
 * (RIDERS-IGNORE-UNCHECKED).
 *
 * @param {Object} resolution
 * @param {Object} interpretation — carries extractedRiders from the pre-roll pass,
 *   the scan's applicableAbilities and the confirm's appliedAbilityKeys
 * @param {Object} campaignState
 * @param {Actor|null} characterActor
 */
async function applyMoveConsequenceRiders(resolution, interpretation, campaignState, characterActor) {
  // An ability the confirm unchecked does not apply: its riders do not fire
  // (RIDERS-IGNORE-UNCHECKED) — but a "choose one (before rolling)" unchecked
  // chose another of its options, which stay offered.
  const checked = dropUncheckedRiders(interpretation?.extractedRiders,
    interpretation?.applicableAbilities, interpretation?.appliedAbilityKeys);
  const extracted = settlePreRollChoices(checked,
    interpretation?.applicableAbilities, interpretation?.appliedAbilityKeys);
  if (!Array.isArray(extracted) || !extracted.length) return;

  const firing = collectFiringRiders(extracted, resolution.outcome, resolution.isMatch);
  if (!firing.length) return;

  const { automatic, prompted } = partitionRiders(firing);
  const shipActorId = getCommandVehicleActor(campaignState)?.id
    ?? (await import("./entities/ship.js")).getCommandVehicleActorId?.(campaignState)
    ?? null;

  // One outcome per rider that ran: { rider, ok, reason?, error?, track?, shipActorId? }.
  const outcomes = [];
  const withShip = (results) => results.map(o => (o.rider.resource === "integrity" ? { ...o, shipActorId } : o));

  // Automatic meter riders — apply immediately. A supply loss while unprepared
  // goes to a picker bound to this move (issue #336 Y19).
  const resolutionId = resolution._id ?? null;
  // What a rider's track mark was made by, for the session record's `by`
  // (overhaul 4, D12): this move (RECORD-BY-GAPS).
  const riderBy = { move: resolution.moveId ?? null, res: resolutionId };
  outcomes.push(...withShip(await applyMeterRiders(automatic, { characterActor, shipActorId, resolutionId })));

  // Progress riders: a mark that is the outcome's own — not "you may", not one
  // of a "choose one" — marks the sole track when there is exactly one; the
  // rest go to the picker with the other prompted riders. One track settles
  // where an optional or exclusive mark goes, never whether it is taken: the
  // shortcut marked those unasked, and beside the alternative the player chose
  // (issue #315 S02). A finished track is archived, never a target: counted,
  // a sole finished expedition was marked unasked (issue #315 S06). With no
  // open track a mark has nowhere to go, and the summary says so.
  const tracks = (await listProgressTracks().catch(() => [])).filter(t => !t.completed);
  const promptList = [];
  for (const r of prompted) {
    if (r.resource === "progress" && !tracks.length) {
      outcomes.push({ rider: r, ok: false, reason: "no-track" });
    } else if (r.resource === "progress" && !r.optional && !r.choiceGroup && tracks.length === 1) {
      outcomes.push(await applyProgressRider(r, tracks[0], { by: riderBy }));
    } else {
      promptList.push(r);
    }
  }

  // Prompt for optional / choice / ambiguous-progress riders.
  if (promptList.length) {
    const { apply, progress } = await promptRiders(promptList, tracks);
    outcomes.push(...withShip(await applyMeterRiders(apply.filter(r => r.resource !== "progress"),
      { characterActor, shipActorId, resolutionId })));
    for (const { rider, trackId } of progress ?? []) {
      outcomes.push(await applyProgressRider(rider, tracks.find(t => t.id === trackId) ?? { id: trackId }, { by: riderBy }));
    }
  }

  await reportRiderOutcomes(outcomes, characterActor);
}

/**
 * One progress rider's marks on its track — its amount, either sign (issue
 * #315 S03) — applied once the track's save has landed: a refused save is
 * said, never summarised as marked (issue #315 S08).
 *
 * @param {Object} rider
 * @param {{ id: string, label?: string }} track
 * @param {{ by?: Object|null }} [opts] — the move it rides, the session record's `by` (D12): kept on a
 *   refused mark's Retry step
 * @returns {Promise<Object>} the rider's outcome
 */
async function applyProgressRider(rider, track, { by = null } = {}) {
  const at = { rider, track: { id: track.id, label: track.label ?? null }, ...(by ? { by } : {}) };
  try {
    // The track as it stands now: it can finish while the prompt is open, or
    // before a Retry (issue #315 S06).
    const current = await getProgressTrack(track.id);
    if (!current) return { ...at, ok: false, reason: "track-gone" };
    if (current.completed) return { ...at, ok: false, reason: "track-done" };
    const marked = await adjustProgressById(track.id, rider.amount, { by });
    if (!marked) return { ...at, ok: false, reason: "track-gone" };
    return { ...at, track: { id: marked.id, label: marked.label }, ok: true };
  } catch (err) {
    console.warn(`${MODULE_ID} | consequence riders: progress on "${track.label ?? track.id}" failed:`, err?.message ?? err);
    return { ...at, ok: false, reason: "refused", error: errText(err) };
  }
}

// Why an asset effect did not land — said on the summary card.
const RIDER_NOT_APPLIED = {
  "refused":    "the world did not save it (the GMs have a Retry)",
  "no-pc":      "no character to change",
  "no-vehicle": "no command vehicle to change",
  "battered":   "the vehicle is battered: a Repair must clear that before integrity can rise",
  "track-gone": "its track is gone",
  "track-done": "its track is finished",
  "no-track":   "no open progress track",
};

/** An asset effect's line: what it does, on which track, from which asset. */
function riderLine({ rider, track }) {
  const what = track ? `${rider.label} → ${track.label ?? "a track"}` : rider.label;
  return `${escapeChatHtml(what)}${rider.assetName ? ` <em>(${escapeChatHtml(rider.assetName)})</em>` : ""}`;
}

/**
 * The summary of a move's asset effects — the ones that landed, and the ones
 * that did not with why — and, for each write the world refused, a step on
 * the GMs' payoff failure card, whose Retry applies that effect alone.
 *
 * @param {Array<Object>} outcomes — one per rider that ran
 * @param {Actor|null} characterActor — the roller, whose meters the effects change
 */
async function reportRiderOutcomes(outcomes, characterActor) {
  const applied = outcomes.filter(o => o.ok);
  const missed  = outcomes.filter(o => !o.ok);
  if (!applied.length && !missed.length) return;
  // An effect not applied says why: its own line when it has one (HTML from
  // escaped names — a supply loss redirected while unprepared, issue #336
  // Y19), else the reason's.
  const why  = (o) => o.note ?? escapeChatHtml(RIDER_NOT_APPLIED[o.reason] ?? o.reason ?? "it failed");
  const list = (rows) => `<ul>${rows.map(o => `<li>${riderLine(o)}${o.ok ? "" : ` — ${why(o)}`}</li>`).join("")}</ul>`;
  // A supply loss that exhausted the crew's supply marked unprepared (issue
  // #331 X16): the line is the write's, shared by its riders — said once.
  const notes = [...new Set(applied.map(o => o.note).filter(Boolean))].map(n => `<p>${n}.</p>`).join("");
  const body = applied.length
    ? `<strong>✦ Asset effects applied</strong>${list(applied)}${notes}${missed.length ? `<p>Not applied:</p>${list(missed)}` : ""}`
    : `<strong>✦ Asset effects not applied</strong>${list(missed)}`;
  await ChatMessage.create({
    content: `<div class="sf-rider-summary">${body}</div>`,
    flags:   { [MODULE_ID]: { riderSummary: true } },
  }).catch(err => console.warn(`${MODULE_ID} | rider summary card failed:`, err?.message ?? err));

  const failures = missed.filter(o => o.reason === "refused").map(o => ({
    step: "rider", rider: o.rider, track: o.track ?? null, shipActorId: o.shipActorId ?? null,
    ...(o.by ? { by: o.by } : {}), reason: o.reason, error: o.error ?? null,
  }));
  if (failures.length) {
    await postPayoffFailureCard({ source: "rider", actorId: characterActor?.id ?? null, failures })
      .catch(err => console.warn(`${MODULE_ID} | rider failure card failed:`, err?.message ?? err));
  }
}

/**
 * A payoff card's line for a `rider` step: the effect, and the value it
 * changes as it stands now — the track's ticks, the ship's integrity or the
 * PC's meter.
 */
async function describeRiderStep(f, why, actorId) {
  const rider = f.rider ?? {};
  const what  = riderLine({ rider: { label: rider.label ?? "An asset effect", assetName: rider.assetName ?? "" }, track: f.track ?? null });
  if (rider.resource === "progress") {
    const track = f.track?.id ? await getProgressTrack(f.track.id) : null;
    return `${what} — ${why}.${track ? ` It stands at ${Number(track.ticks ?? 0)}/40 ticks now.` : ""}`;
  }
  if (rider.resource === "integrity") {
    const { getShip } = await import("./entities/ship.js");
    const ship = f.shipActorId ? getShip(f.shipActorId) : null;
    return `${what} — ${why}.${ship ? ` ${escapeChatHtml(ship.name ?? "The ship")}'s integrity stands at ${ship.integrity} now.` : ""}`;
  }
  const pc    = actorId ? (game.actors?.get?.(actorId) ?? null) : null;
  const value = readCharacterSnapshot(pc)?.meters?.[rider.resource];
  const now   = value !== undefined ? ` ${escapeChatHtml(pc?.name ?? "")}'s ${escapeChatHtml(rider.resource)} stands at ${value} now.` : "";
  return `${what} for ${escapeChatHtml(pc?.name ?? "the character")} — ${why}.${now}`;
}

/**
 * A payoff card's `rider` step, applied again: the one asset effect the world
 * refused after a move (issue #315 S08) — the card's PC's meters, its ship's
 * integrity or its track. The card is GM-authored, but its rider is still
 * validated as the extractor's output is.
 *
 * @param {Object} s — the step: { rider, track, shipActorId }
 * @param {string|null} actorId — the card's PC
 * @returns {Promise<{ ok: boolean, final?: boolean, reason?: string, error?: string }>}
 */
async function retryRiderStep(s, actorId) {
  const rider = normaliseRider({ ...s?.rider, condition: "any" }, s?.rider?.assetName ?? "");
  if (!rider) return { ok: false, reason: "invalid step" };
  if (rider.resource === "progress") {
    if (!s.track?.id) return { ok: false, reason: "invalid step" };
    const { ok, reason, error } = await applyProgressRider(rider, s.track, { by: payoffStepBy(s.by) });
    // The track the step names by id deleted since, or finished — nothing
    // reopens one: `final`, told once with no Retry. It went on a fresh Retry
    // card each time (issue #364 PAYOFF-RETRY-SUFFER-TARGET-GONE).
    if (reason === "track-gone" || reason === "track-done") return { ok: false, final: true, reason };
    return { ok, reason, error };
  }
  const pc = rider.resource === "integrity" ? null : (actorId ? (game.actors?.get?.(actorId) ?? null) : null);
  if (rider.resource !== "integrity" && !isPlayerCharacterActor(pc)) return PC_GONE;
  const [{ ok, reason, error }] = await applyMeterRiders([rider], { characterActor: pc, shipActorId: s.shipActorId ?? null });
  // A supply loss the PC, unprepared by now, owes to another suffer move: its
  // picker is posted — the step is settled, and a second Retry would post
  // another (issue #336 Y19).
  if (reason === "redirected") return { ok: true };
  // An integrity effect whose vehicle is gone: the step names it by its
  // Actor's id (or names none), so no later press finds one — `final`, told
  // once with no Retry. It went on a fresh Retry card each time (issue #364
  // PAYOFF-RETRY-VEHICLE-GONE-LOOP).
  if (reason === "no-vehicle") return { ok: false, final: true, reason };
  return { ok, reason, error };
}

// Combat blow-by-blow moves after which the player may want to cash in the
// combat progress track via Take Decisive Action. Their result cards carry a
// "Take Decisive Action" button. Enter the Fray (fight just started — no
// progress yet), Take Decisive Action itself, Face Defeat, and Battle are
// excluded.
const TDA_OFFER_MOVES = new Set(["strike", "clash", "gain_ground", "react_under_fire"]);

/**
 * Post the resolved move result to chat.
 *
 * @param {{ id: string, label?: string }|null} [fight] — a combat move's own
 *   fight (the pipeline's moveFight): stamped as combatTrackId /
 *   combatTrackLabel and named on the Finish the Fight button, which forwards
 *   them so the roll it starts scores this fight (TDA-BUTTON-NO-TARGET).
 * @returns {Promise<ChatMessage>} the created message, for the caller (the
 *   move pipeline's moveResultMessage)
 */
async function postMoveResult(resolution, aside = null, burnState = null, improveState = null, milestoneState = null, connectionState = null, fight = null, rollerActorId = null, extraFlags = null) {
  // 3D dice (Dice So Nice) for the action + challenge dice, fed the values the
  // resolver already rolled so the animation matches the card. Fire-and-forget
  // and fail-open — never blocks or breaks the result post. A no-roll move
  // rolled nothing to show.
  if (resolution.rollKind !== "none") void showMoveRoll(resolution);
  const combatMove = TDA_OFFER_MOVES.has(resolution.moveId);
  const namedFight = combatMove && fight?.id ? fight : null;
  return ChatMessage.create({
    content: formatMoveResult(resolution, aside, burnState, improveState, milestoneState, connectionState, namedFight,
      extraFlags?.awaitingUpgrade?.open === true),
    flags: {
      [MODULE_ID]: {
        moveResolution: true,
        resolutionId:   resolution._id,
        // The roller: whose reward a waypoint match's alternative is, and who
        // may take it (cardActions.js applyWaypointOraclePick, issue #316 T06).
        ...(rollerActorId ? { actorId: rollerActorId } : {}),
        ...(combatMove ? { combatMoveCard: true } : {}),
        ...(namedFight ? { combatTrackId: namedFight.id, combatTrackLabel: namedFight.label ?? null } : {}),
        ...(waypointOracleFor(resolution) ? { waypointOracleCard: waypointOracleFor(resolution) } : {}),
        ...(burnState ? { burn: burnState } : {}),
        ...(improveState ? { improve: improveState } : {}),
        ...(milestoneState ? { milestoneSuggestion: milestoneState } : {}),
        ...(connectionState ? { connectionSuggestion: connectionState } : {}),
        ...(repairPointsOf(resolution) ? { repairPoints: repairPointsOf(resolution) } : {}),
        // A Batch Mode round's entry: its round and player (issue #340) —
        // the round finds its cards by them, and a recovery the card of an
        // entry rolled before a reload.
        ...(extraFlags && typeof extraFlags === "object" ? extraFlags : {}),
      },
    },
    // No type field — defaults to "base", which is valid in both v12 and v13.
    // "other" was removed as a valid type in v13 and must not be used.
  });
}

/**
 * The move card's **Keep the result** button and what it means, for a
 * free-flow result held for its roller's choice (issue #354 P2-10;
 * moves/heldResult.js): beside Burn Momentum / Improve Result, it says the
 * result stands — its Pay the Price is paid then, and it is narrated.
 * Wired by wireKeepResultButton; the roller's next line keeps it too.
 *
 * @param {Object} resolution
 * @returns {string} HTML
 */
function renderKeepResultHtml(resolution) {
  const owes = resolution?.consequences?.routePayThePrice
    ? "Nothing has been paid or narrated yet: burn or improve the result, or keep it — the price and the narration follow your choice."
    : "Not narrated yet: burn or improve the result, or keep it — the narration follows your choice.";
  return `<div class="sf-keep-result-row">` +
    `<button type="button" class="sf-followup-btn" data-action="sf-keep-result" title="Keep this result as rolled">Keep the result</button>` +
    `<p class="sf-card-hint sf-keep-result-hint">${owes} Your next line keeps it.</p></div>`;
}

// How a held result was kept, as its card says once settled — by the
// `awaitingUpgrade.resolvedBy` its wait was closed with (heldResult.js).
const KEPT_BY = Object.freeze({
  keep:          "Kept — its price and its narration followed.",
  later:         "Kept by the roller's next line or move.",
  choice:        "Kept — a consequence was chosen on its choice card.",
  // Issue #362 D5: every held result is kept as a session ends, and as Batch Mode begins.
  "session-end": "Kept as the session ended.",
  "batch-mode":  "Kept as Batch Mode was switched on.",
});

/**
 * Wire a held move card's **Keep the result** button. A press relays to the
 * canonical GM ("move.keepResult" → moves/heldResult.js
 * applyKeepResultFromRelay), which closes the wait, pays the held price and
 * narrates the result. Once the wait is over — kept, burned, improved — the
 * button and its hint go: the card's flags say how it was settled.
 *
 * Exported so tests and Quench can drive it with a message + root.
 */
export function wireKeepResultButton(message, root) {
  const row = root?.querySelector?.(".sf-keep-result-row");
  const btn = root?.querySelector?.('[data-action="sf-keep-result"]');
  if (!btn) return;
  const held = liveCardFlags(message)?.awaitingUpgrade;
  if (!held?.open) {
    // Settled: nothing left to ask. A kept result's row says what kept it —
    // the stamp its wait was closed with (`resolvedBy`, heldResult.js), read
    // by nothing until now (issue #362 AC82); a burned or improved card shows
    // its upgrade already.
    const said = KEPT_BY[held?.resolvedBy] ?? null;
    if (said && row?.insertAdjacentHTML) row.insertAdjacentHTML("beforebegin", `<p class="sf-card-hint sf-keep-result-settled">${said}</p>`);
    if (row?.remove) row.remove();
    else btn.disabled = true;
    return;
  }
  const fresh = btn.cloneNode(true);
  btn.replaceWith(fresh);
  fresh.addEventListener("click", async (event) => {
    event.preventDefault();
    event.stopPropagation();
    fresh.disabled = true;
    await relayCardAction({
      kind:       "move.keepResult",
      payload:    { messageId: message?.id ?? null },
      isResolved: () => liveCardFlags(message)?.awaitingUpgrade?.open !== true,
      restore:    () => { fresh.disabled = false; },
    });
  });
}

/**
 * Format a move resolution as an HTML chat card.
 */
function formatMoveResult(resolution, aside = null, burnState = null, improveState = null, milestoneState = null, connectionState = null, fight = null, awaiting = false) {
  const outcomeClass = {
    strong_hit: "sf-strong-hit",
    weak_hit:   "sf-weak-hit",
    miss:       "sf-miss",
  }[resolution.outcome] ?? "";

  const addsStr  = resolution.adds    ? ` + ${resolution.adds}` : "";
  const matchStr = resolution.isMatch ? " ✦ Match"              : "";
  // The card offers Burn Momentum or Improve Result: its follow-ups say to
  // take them first — a follow-up is the roller's next move, which closes
  // them (issue #326 D4; issue #330 D2: ⚑ taken first spent the burn).
  const upgradeOffered = !!(burnState?.canBurn || improveState?.canImprove);

  // Progress moves roll no action die — the score is the track's filled boxes
  // (statValue carries the ticks; progressScore = floor(ticks / 4)). Rendering
  // them through the action-move template printed "+ (0)" and "Action: 0 + N
  // = 0" against a real outcome. A no-roll move (resolver rollKind "none" —
  // Make a Discovery, Reach a Milestone …) has no dice and no outcome to
  // show: it printed "+null (0)" and a "Miss" (issue #316 T05).
  const noRoll = resolution.rollKind === "none";
  const statLine = noRoll
    ? `no action roll — the move's effect applies as written`
    : resolution.isProgressMove
      ? `progress (${resolution.statValue} ticks)`
      : `+${resolution.statUsed} (${resolution.statValue})${resolution.statRule ? `, ${escapeChatHtml(resolution.statRule)}` : ""}`;
  const diceLine = noRoll
    ? ""
    : resolution.isProgressMove
      ? `Progress: <strong>${resolution.progressScore}</strong>
        &nbsp;|&nbsp;
        Challenge: ${resolution.challengeDice[0]}, ${resolution.challengeDice[1]}${matchStr}`
      : `Action: ${resolution.actionDieCancelled
          ? `<s>${resolution.actionDie}</s> (cancelled by momentum -${resolution.actionDie})`
          : resolution.actionDie} + ${resolution.statValue}${addsStr}
        = <strong>${resolution.actionScore}</strong>
        &nbsp;|&nbsp;
        Challenge: ${resolution.challengeDice[0]}, ${resolution.challengeDice[1]}${matchStr}`;

  return `
    <div class="sf-move-result ${outcomeClass}">
      <div class="sf-move-name">${resolution.moveName}</div>
      <div class="sf-move-stat">${statLine}</div>
      ${diceLine ? `<div class="sf-move-dice">
        ${diceLine}
      </div>` : ""}
      ${noRoll ? "" : `<div class="sf-move-outcome">${resolution.outcomeLabel}</div>`}
      ${!noRoll && resolution.isMatch ? `<div class="sf-move-match">${matchLine(resolution.outcome)}</div>` : ""}
      ${resolution.consequences.otherEffect
        ? `<div class="sf-move-effect">${escapeChatHtml(resolution.consequences.otherEffect)}</div>`
        : ""}
      ${aside
        ? `<div class="sf-move-aside">🎲 ${aside}</div>`
        : ""}
      ${resolution.courseRerouted
        ? `<div class="sf-move-effect sf-move-reroute">🧭 ${escapeChatHtml(courseReroutedText(resolution.courseRerouted))}</div>`
        : ""}
      ${reroutedLine(resolution)}
      ${typeof resolution.gateNote === "string" && resolution.gateNote
        ? `<div class="sf-move-effect sf-move-gate-note">⚖ ${escapeChatHtml(resolution.gateNote.replace(/^\w/, c => c.toUpperCase()))}.</div>`
        : ""}
      ${renderBurnButtonHtml(burnState)}
      ${renderImproveButtonHtml(improveState)}
      ${awaiting ? renderKeepResultHtml(resolution) : ""}
      ${renderMilestoneSuggestionHtml(milestoneState, upgradeOffered)}
      ${renderConnectionSuggestionHtml(connectionState, upgradeOffered)}
      ${renderRepairSpendHtml(resolution)}
      ${upgradeOffered && (milestoneState?.eligible || connectionState?.eligible)
        ? `<p class="sf-card-hint">${UPGRADE_FIRST_HINT}</p>`
        : ""}
      ${TDA_OFFER_MOVES.has(resolution.moveId)
        ? `<div class="sf-combat-followup"><button type="button" class="sf-followup-btn" data-action="sf-take-decisive-action" title="Roll your combat progress against the challenge dice to seize the objective">⚔ Attempt to Finish the Fight${fight?.label ? `: ${escapeChatHtml(fight.label)}` : ""}</button></div>`
        : ""}
      ${waypointOracleFor(resolution) === "make_a_discovery"
        ? `<div class="sf-combat-followup"><button type="button" class="sf-followup-btn" data-action="sf-waypoint-oracle" title="The match reveals something wondrous — roll Make a Discovery (marks the discoveries legacy)">🔭 Make a Discovery</button></div>`
        : ""}
      ${waypointOracleFor(resolution) === "confront_chaos"
        ? `<div class="sf-combat-followup"><button type="button" class="sf-followup-btn" data-action="sf-waypoint-oracle" title="The match exposes something dire — roll Confront Chaos">🌀 Confront Chaos</button></div>`
        : ""}
    </div>
  `.trim();
}

/**
 * Which follow-up oracle move an Explore a Waypoint MATCH offers on its result
 * card: strong hit + match reveals something wondrous (Make a Discovery), miss
 * + match exposes something dire (Confront Chaos). These were advisory prose
 * seeds only until the 2026-07 soft-spot cleanup gave them one-click buttons.
 * Each is *instead* of the result's own choice card — a strong hit's reward,
 * a miss's price (issue #364 EXPLORE-WAYPOINT-MATCH-MISS-ADVISORY), whose card
 * offers the miss's "Confront Chaos instead" too (sufferCard.js).
 *
 * @param {{ moveId?: string, outcome?: string, isMatch?: boolean }} resolution
 * @returns {"make_a_discovery"|"confront_chaos"|null}
 */
export function waypointOracleFor(resolution) {
  if (resolution?.moveId !== "explore_a_waypoint" || !resolution?.isMatch) return null;
  if (resolution.outcome === "strong_hit") return "make_a_discovery";
  if (resolution.outcome === "miss")       return "confront_chaos";
  return null;
}

/**
 * Wire the waypoint-match oracle button (Make a Discovery / Confront Chaos).
 * A click relays to the canonical GM ("waypoint.oracle" →
 * src/moves/cardActions.js applyWaypointOraclePick), which claims the card
 * once (`waypointRewardClaimed`), retires the pending ordinary choice and
 * posts the forced follow-up as the roller. The click used to post the move
 * from the clicker's client and only disable its own button: a re-render
 * re-armed it from the unchanged flags, and the match's alternative — the
 * rule's "instead" — stacked on the ordinary +2 momentum (issue #316 T06). A
 * card already claimed, by either reward, renders the button disabled; a click
 * that is not delivered re-arms it. Exported so Quench can drive it with a
 * synthetic message + root.
 */
export function wireWaypointOracleButton(message, root) {
  const oracleMove = message?.flags?.[MODULE_ID]?.waypointOracleCard;
  if (!oracleMove) return;
  const btn = root?.querySelector?.('[data-action="sf-waypoint-oracle"]');
  if (!btn) return;
  const claimed = liveCardFlags(message)?.waypointRewardClaimed;
  if (claimed) {
    btn.disabled = true;
    // A miss's ordinary result is its price, paid on its choice card (issue
    // #364 EXPLORE-WAYPOINT-MATCH-MISS-ADVISORY).
    btn.title = claimed === "ordinary"
      ? (oracleMove === "confront_chaos"
        ? "The price was paid — the match's alternative no longer applies"
        : "The ordinary reward was taken — the match's alternative no longer applies")
      : claimed === "burn" || claimed === "improve"
        ? "The result changed — the match's alternative no longer applies"
        : "Taken";
    return;
  }
  const fresh = btn.cloneNode(true);
  btn.replaceWith(fresh);
  fresh.addEventListener("click", async (event) => {
    event.preventDefault();
    event.stopPropagation();
    fresh.disabled = true;
    await relayCardAction({
      kind:       "waypoint.oracle",
      payload:    { messageId: message?.id ?? null },
      isResolved: () => !!liveCardFlags(message)?.waypointRewardClaimed,
      restore:    () => { fresh.disabled = false; },
    });
  });
}
onChatMessageRender((message, root) => wireWaypointOracleButton(message, root));

// A move card's follow-ups beside its open upgrades (issue #330 D2): the
// follow-up is the roller's next move, and their next move closes the card's
// Burn Momentum / Improve Result (issue #326 D4) — so they come first.
const UPGRADE_FIRST_HINT = "Burn momentum or improve the result first — a follow-up below is your next move, and closes them.";
const UPGRADE_FIRST_TITLE = " — burn momentum or improve the result first: this is your next move, and closes them";

/**
 * Render the "Reach a Milestone" suggestion button for a move-result card.
 * Returns "" when not eligible. Clicking marks vow progress without retyping
 * the move (wireMilestoneSuggestionButton). `upgradeOffered`: the card offers
 * a burn or an improvement, which its titles say to take first.
 */
function renderMilestoneSuggestionHtml(milestoneState, upgradeOffered = false) {
  if (!milestoneState?.eligible) return "";
  const first = upgradeOffered ? UPGRADE_FIRST_TITLE : "";
  return `<div class="sf-milestone-suggest-row">` +
    `<button type="button" class="sf-followup-btn" data-action="sf-reach-milestone" ` +
    `title="Mark progress on your vow per its rank${first}">⚑ Mark Progress on Vow</button>` +
    `<button type="button" class="sf-followup-btn" data-action="sf-attempt-fulfill-vow" ` +
    `title="Roll to fulfill your vow (progress roll)${first}">🏁 Attempt to Fulfill Vow</button>` +
    `</div>`;
}

/**
 * A Repair's hit earns points, spent in the repair dialog (moves/repair.js
 * openRepairDialog): the outcome the dialog starts from, or null for any
 * other move or a miss (which earns none).
 *
 * @param {Object} resolution
 * @returns {{ outcome: "strong"|"weak" }|null}
 */
export function repairPointsOf(resolution) {
  if (resolution?.moveId !== "repair") return null;
  if (resolution.outcome === "strong_hit") return { outcome: "strong" };
  if (resolution.outcome === "weak_hit") return { outcome: "weak" };
  return null;
}

/**
 * The Repair card's "🔧 Spend repair points" — how its points reach the sheet
 * (issue #389 #5, REPAIR-POINTS-UNREACHABLE: the sixth live long haul's a62
 * strong hit listed its points with nothing to spend them by but a typed
 * `!repair`, and the ship stayed at integrity 4 of 5 while the story had her
 * patched). Wired by wireRepairSpendButton.
 */
function renderRepairSpendHtml(resolution) {
  if (!repairPointsOf(resolution)) return "";
  return `<div class="sf-milestone-suggest-row sf-repair-spend-row">` +
    `<button type="button" class="sf-followup-btn" data-action="sf-repair-spend" ` +
    `title="Allocate this Repair's points: integrity, a battered impact, a module, a companion or a device">🔧 Spend repair points</button>` +
    `</div>`;
}

/**
 * Render the "Develop Relationship / Forge a Bond" suggestion buttons for a
 * move-result card. Returns "" when not eligible. Clicking opens a connection
 * picker (wireConnectionSuggestionButtons / wireConnectionPickerButtons).
 * `upgradeOffered` as for the milestone row.
 */
function renderConnectionSuggestionHtml(connectionState, upgradeOffered = false) {
  if (!connectionState?.eligible) return "";
  const first = upgradeOffered ? UPGRADE_FIRST_TITLE : "";
  return `<div class="sf-milestone-suggest-row">` +
    `<button type="button" class="sf-followup-btn" data-action="sf-develop-relationship" ` +
    `title="Mark progress on a connection's relationship track${first}">🤝 Develop Relationship</button>` +
    `<button type="button" class="sf-followup-btn" data-action="sf-forge-bond" ` +
    `title="Attempt to forge a bond with a connection (progress roll)${first}">🔗 Forge a Bond</button>` +
    `</div>`;
}

/**
 * Inject the push-to-talk button into the Foundry chat controls bar.
 *
 * Rewritten without jQuery — Foundry v13 removed jQuery from the global scope.
 * The renderChatLog hook now passes a plain HTMLElement, not a jQuery object.
 *
 * v13 sidebar restructure: the `#chat-controls` id is no longer present in
 * the ApplicationV2 chat tab. v13 wraps the input form in `<section
 * class="chat-controls">` (note: class, not id) inside the chat panel.
 * The selector chain below tries the v13 class selector first, then falls
 * back to a chain of older / alternate selectors so the button still
 * appears across version churn. A console warning fires when no selector
 * matches — without it, the function used to return silently and the user
 * thought the feature was broken.
 */
const PTT_HOST_SELECTORS = [
  ".chat-controls",            // v13: <section class="chat-controls">
  "#chat-controls",            // v12 legacy id
  "#chat form",                // any nested form under the chat container
  '[data-application-part="input"]',  // ApplicationV2 input part
  "section.chat-form",
];

function injectPushToTalkButton(html) {
  // html may be an HTMLElement (v13) or jQuery object (v12) — normalise to Element
  const root = html instanceof HTMLElement ? html : html[0] ?? html;
  if (!root) return;

  // Idempotent: if the button is already injected (e.g. renderChatLog
  // fires multiple times across re-renders), bail.
  if (root.querySelector?.("#sf-ptt-button")) return;

  let controls = null;
  for (const sel of PTT_HOST_SELECTORS) {
    controls = root.querySelector(sel);
    if (controls) break;
  }
  if (!controls) {
    console.warn(
      `${MODULE_ID} | PTT button: no chat-controls container found in renderChatLog ` +
      `root. Tried: ${PTT_HOST_SELECTORS.join(", ")}. Speech-input setting is enabled ` +
      `but the button will not appear. Please report the Foundry version so the ` +
      `selector list can be updated.`,
    );
    return;
  }

  const button = document.createElement("button");
  button.type        = "button";
  button.id          = "sf-ptt-button";
  button.className   = "sf-ptt-button";
  button.title       = "Push to Talk — hold to speak";
  button.setAttribute("aria-label", "Push to Talk");
  button.textContent = "🎙";

  button.addEventListener("mousedown",  (e) => { e.preventDefault(); window._sfSpeechInput?.start(); });
  button.addEventListener("touchstart", (e) => { e.preventDefault(); window._sfSpeechInput?.start(); }, { passive: false });
  button.addEventListener("mouseup",    (e) => { e.preventDefault(); window._sfSpeechInput?.stop(); });
  button.addEventListener("touchend",   (e) => { e.preventDefault(); window._sfSpeechInput?.stop(); });
  button.addEventListener("mouseleave", () => { window._sfSpeechInput?.stop(); });
  // The system interrupts a touch (a notification, a gesture) with touchcancel,
  // not touchend; without this, listening never stops (issue #293).
  button.addEventListener("touchcancel", () => { window._sfSpeechInput?.stop(); });

  controls.prepend(button);
}


// ─────────────────────────────────────────────────────────────────────────────
// HOOKS
// ─────────────────────────────────────────────────────────────────────────────

Hooks.once("init", () => {
  installConsoleInterceptor();
  console.log(`${MODULE_ID} | Initialising`);
  registerCoreSettings();
  registerCombatTrackerSettings();
  registerUISettings();
  registerPrivateChannelSettings();
  registerBatchModeSettings();
  registerCompanionToolbarSettings();
  registerLayoutSettings();
});

Hooks.once("ready", () => {
  // First: which GMs are still loading, and this GM's own page is ready —
  // before any canonical-gated work below. A GM that connected but has not
  // reached its ready is passed over by the election while another GM can
  // act (issue #347 AB03).
  registerGmReadiness();
  registerErrorLogSocket();   // GM listens for relayed non-GM client errors
  flushErrorLogBuffer();
  flushApiTransactionLogBuffer();
  // A GM's entry another GM's concurrent write dropped is put back (issue
  // #342 Z68) — heard from before this load's own advertise.
  registerKeyRegistryHealing();
  // Advertise this client's Claude-key presence so the single-emitter pipeline
  // routes to a keyed GM (no-op for non-GMs; writes only when state changes).
  advertiseClaudeKeyPresence().catch((err) =>
    console.warn(`${MODULE_ID} | keyed-GM advertise failed:`, err));
  // And its ElevenLabs key, so keyless players' audio reaches a GM who can
  // make it (issue #342 Z67).
  advertiseElevenLabsKeyPresence().catch((err) =>
    console.warn(`${MODULE_ID} | audio-keyed GM advertise failed:`, err));
  // And its OpenRouter key, so a new card's automatic portrait is made by a
  // GM who can make it (AUTOSEED-KEYLESS-CANONICAL).
  advertiseOpenRouterKeyPresence().catch((err) =>
    console.warn(`${MODULE_ID} | art-keyed GM advertise failed:`, err));
  console.log(`${MODULE_ID} | Ready`);

  // Show the floating Companion launcher. It replaces the old scene-controls
  // group, which was inert whenever no scene was active (canvas.ready === false
  // — the normal state for theater-of-the-mind play). The toolbar is pinned to
  // the viewport, so it works with or without a map loaded. The layout is
  // applied first, so a phone opens straight into the compact toolbar (#293).
  try { initLayoutMode(); }
  catch (err) { console.warn(`${MODULE_ID} | could not apply the layout:`, err); }
  try { openCompanionToolbar(); }
  catch (err) { console.warn(`${MODULE_ID} | could not open companion toolbar:`, err); }

  // Log the art-generation configuration and surface the most common
  // misconfiguration (no OpenRouter key while sector art is enabled) to the GM.
  if (game.user.isGM) {
    logArtBackendStatus();
  }

  // Re-register any custom oracle tables defined in previous sessions
  // (campaignState.customOracles). Memory-only registration; persistence
  // is via campaignState.
  try { rehydrateCustomOracles(); }
  catch (err) { console.warn(`${MODULE_ID} | rehydrateCustomOracles failed:`, err); }

  // Session ID — world-scoped write (plus the auto-recap Claude call), so a
  // single emitter: the canonical GM. With two GMs connected, plain isGM ran
  // the re-mint / stale-scene close / auto-recap once per GM. Players read
  // from state.
  if (isCanonicalGM()) {
    // A copy: the lock reset and the session mint below change it before the
    // write, and get() hands back the cached value — a refused write left the
    // GM's cache on a session the world never minted (gate closed, a new id
    // on this client's narrator cards), which the next whole-object write
    // carried in (issue #331 X40). A refused mint is retried at the next load
    // or Begin a Session.
    const prevState = foundry.utils.deepClone(game.settings.get(MODULE_ID, "campaignState") ?? {});

    // Reset a stale pendingMove lock — left set if Foundry was closed mid-move.
    // Only a lock nobody connected can still be resolving: held by nobody
    // named, by this client's own earlier page, or by a user who is not
    // active — the W25 handover's rule (releaseLockOfDisconnectedGM). A
    // co-GM who is connected holds a live lock: this GM's load mid-narration
    // released it, and the next line ran a second pipeline beside that one
    // (issue #335 Y07). Its own release (claim token, X08), or the handover
    // when it leaves, frees it.
    const staleLock = prevState.pendingMove ? staleMoveLockAtReady(prevState) : null;
    if (staleLock) {
      prevState.pendingMove = false;
      prevState.pendingMoveBy = null;
      prevState.pendingMoveClaim = null;
      console.log(`${MODULE_ID} | Reset stale pendingMove lock on ready`);
    }

    const priorSessionId = prevState.currentSessionId ?? null;

    // NARR-SESSION-SCENE (narrator-context audit 2026-07): when the session
    // is over, its scene closes before the new one is minted, so its truths
    // migrate to their durable homes instead of rendering into the next
    // session's mixed memory; a session nobody ended first gets its rolling
    // summary brought up to date (rollSessionIfDue). Both await, so only the
    // fields this writes are merged onto the store — endScene persists the
    // scene fields itself. The lock fields are written only to clear the stale
    // lock found above, and only while the store still holds it — a live lock
    // left alone, or a move claimed during these awaits, keeps its own. With
    // nothing to write (no stale lock, no new session) nothing is written: the
    // merge starts from this client's cache, which can lag a co-GM's latest
    // write — the live lock's own release among them — and would carry the old
    // value back over it (issue #335 Y07). Read and written on the client's
    // campaignState write chain, once the write ahead of it has landed
    // (CAMPSTATE-CHAIN-PARTIAL).
    // The session this load replaces is over at once — for Batch Mode rounds
    // and typed lines — though it reads live until the mint lands (issue #342
    // Z24, #345 AA58). Noted before the mint starts and before the chat hook
    // and the round driver are installed below.
    noteSessionBeingReplaced(prevState);
    // Whether the session start's write cleared the stale lock: the GMs are
    // told once it has landed (issue #347 AB14).
    let staleLockCleared = false;
    // One mint at a time on this client: a Begin a Session relayed here during
    // this mint's summary call waits for it to land, then begins the session
    // it minted (SESSION-MINT-RACE).
    serialiseSessionMint(() => initSessionId(prevState).then(updated => serialiseCampaignStateWrite(() => {
      const latest = game.settings.get(MODULE_ID, "campaignState") ?? {};
      const clearLock = !!staleLock && !!latest.pendingMove && (latest.pendingMoveClaim ?? null) === staleLock.claim;
      const minted = (updated?.currentSessionId ?? null) !== priorSessionId;
      if (!clearLock && !minted) return undefined;
      const fields = [
        ...(clearLock ? ["pendingMove", "pendingMoveBy", "pendingMoveClaim"] : []),
        ...(minted ? SESSION_MINT_FIELDS : []),
      ];
      return game.settings.set(MODULE_ID, "campaignState", mergeOwnedFields(updated, fields, "session start"))
        .then(() => { staleLockCleared = clearLock; });
    }, "session start"))).then(async () => {
      noteSessionReplaced();
      if (staleLockCleared) await postMoveLockReleasedCard(staleLockReleasedText(staleLock?.holder ?? null));
      // A world's LAST SESSION and a mid-session summary from before the
      // summary was a view of the record are copied, once, onto their
      // sessions' Session Log pages (issue #382 section 9); then the earlier
      // sessions' summaries the record says are owed are made, if this GM
      // has a key (issue #347 AB15's case).
      keepPreRecordSummaries(game.settings.get(MODULE_ID, "campaignState"))
        .catch(() => {})
        .then(() => refreshStaleSummaries())
        .catch(() => {});
      const freshState = game.settings.get(MODULE_ID, "campaignState");
      // Auto-recap: the "Previously On" campaign recap introduces the session
      // this load started — the boundary is End a Session or four idle hours
      // (issue #286 C4) — and a world's first session has none before it. A
      // "Session gap (hours)" setting decided it apart from the boundary, so
      // it could post mid-session or stay silent at a new one (issue #342 D6).
      // Both are the recap a session's start is told (`sessionStart`): the
      // session this load started is left out of its source, so a Begin that
      // lands meanwhile does not make the session just played an earlier one.
      const newSession = (freshState?.currentSessionId ?? null) !== priorSessionId;
      if (newSession && priorSessionId && getAutoRecapEnabled()) {
        await postCampaignRecap(freshState, { silent: false, sessionStart: true }).catch(err => {
          console.error(`${MODULE_ID} | Auto-recap failed:`, err);
        });
      } else if (newSession) {
        // A new session's first narration carries the campaign recap from
        // its cache (buildNarratorExtras) — refresh it now, off that path.
        getCampaignRecap(freshState, { sessionStart: true }).catch(err =>
          console.warn(`${MODULE_ID} | campaign recap refresh failed:`, err?.message ?? err));
      }

      // The campaign's truths follow the World Truths dialog's newest save
      // (issue #322 V34): a world whose truths were saved in the dialog before
      // each save was written through gets them in worldTruths now, and one
      // never linked links its newest save — before the setup card asks.
      await reconcileSystemTruths().catch(err =>
        console.warn(`${MODULE_ID} | ready: reconciling the World Truths failed:`, err));

      // Notify the GMs if no World Truths have been established yet — posted
      // once (this canonical-GM block) and whispered to every GM: it went to
      // this client's GM alone, so a second GM never saw it (issue #331 X54).
      // One card at a time (issue #362 AC58): a card an earlier load posted
      // stays where it is — replacing it moved it to the foot of the chat on
      // every load, mid-fight in six live rounds' reloads
      // (WORLD-TRUTHS-REMINDER-ON-RELOAD). And it is a setup card: once a
      // session has been begun, a load posts none — a table playing without
      // World Truths has chosen to. Every write that establishes the truths
      // dismisses the cards itself (truths/generator.js).
      const setupState = game.settings.get(MODULE_ID, "campaignState");
      const setupCardUp = (game.messages?.contents ?? []).some(m => m?.flags?.[MODULE_ID]?.setupCard);
      if (!setupState?.worldTruthsSet && !setupCardUp && !setupState?.sessionStartedId) {
        ChatMessage.create({
          content: `<div class="sf-card sf-card--setup">
            <div class="sf-card-header">◈ Campaign Setup</div>
            <p>No World Truths have been established for this campaign.</p>
            <button data-action="openTruthsDialog">Set World Truths ▸</button>
          </div>`,
          flags:   { [MODULE_ID]: { setupCard: true } },
          whisper: gmUserIds(),
        }).catch(err =>
          console.warn(`${MODULE_ID} | truths setup card failed:`, err)
        );
      }
    }).catch(err => {
      console.error(`${MODULE_ID} | Failed to persist session ID:`, err);
    });
  } else if (game.user.isGM) {
    // This GM's own earlier page's move lock is stale whether or not this GM
    // is the canonical one now — its page has no pipeline running. The
    // canonical GM's reset above leaves a lock a connected co-GM holds (Y07),
    // and this load is that co-GM (issue #347 AB04).
    releaseOwnStaleLockAtReady().catch(err =>
      console.warn(`${MODULE_ID} | releasing this GM's earlier page's move lock failed:`, err?.message ?? err));
  }

  if (game.user.isGM) {
    // X-Card resume — clearXCard flips the world-scoped xCardActive flag back
    // off (GM-only write). Exposed on the module API for macros / the console:
    //   game.modules.get("starforged-companion").api.clearXCard()
    const xcardMod = game.modules.get(MODULE_ID);
    if (xcardMod) xcardMod.api = { ...(xcardMod.api ?? {}), clearXCard };

    ensureHelpJournal().catch(err =>
      console.warn(`${MODULE_ID} | Help journal creation failed:`, err.message)
    );

    // ✦ Playtest Quickstart — expose the orchestrator on the module API and
    // ensure the hotbar Macro exists (the Macro body is a one-liner into
    // the API so its logic lives in tested module code).
    import("./session/quickstart.js").then(({ runPlaytestQuickstart, ensureQuickstartMacro }) => {
      const mod = game.modules.get(MODULE_ID);
      if (mod) mod.api = { ...(mod.api ?? {}), runPlaytestQuickstart };
      return ensureQuickstartMacro();
    }).catch(err =>
      console.warn(`${MODULE_ID} | Quickstart macro setup failed:`, err?.message ?? err)
    );

    // ✦ Campaign Start — full campaign-launch sequence (quickstart → envision
    // ship → finalize connections → begin session → inciting incident).
    import("./session/campaignStart.js").then(({ runCampaignStart, ensureCampaignStartMacro }) => {
      const mod = game.modules.get(MODULE_ID);
      if (mod) mod.api = { ...(mod.api ?? {}), runCampaignStart };
      return ensureCampaignStartMacro();
    }).catch(err =>
      console.warn(`${MODULE_ID} | Campaign Start macro setup failed:`, err?.message ?? err)
    );

    // World Journal — create the folder + four category journals if missing.
    // Phase 3 only writes; the combined detection pass that auto-populates is
    // Phase 4. Errors are logged and do not block the rest of the ready hook.
    initWorldJournals().catch(err =>
      console.warn(`${MODULE_ID} | World Journal init failed:`, err?.message ?? err)
    );

    // One-time sector-folder flatten — moves every settlement / planet /
    // location Actor out of the legacy per-type subfolder (Sectors/<Name>/
    // Settlements) into a flat per-sector folder (Sectors/<Name>). Idempotent:
    // when nothing needs moving the function walks the actor list once and
    // returns. Reports counts to the console so the GM can see what changed.
    // These migrations write world documents: the canonical GM runs them —
    // two GMs whose clients reconnected together each ran them (issue #326
    // W54). The help journal, macros and World Journal gate themselves.
    if (isCanonicalGM()) import("./entities/migrator.js").then(async ({ reconcileCommandVehicleIntegrity, flattenSectorActorFolders, scaffoldPcShipFolders, migrateJournalConnectionsToActors, backfillNpcCardSheets, syncEntityRecordNames, moveRecordNotesToSheets, registerUnlistedEntityActors }) => {
      try {
        // Issue #347 AB08 — first, before any ship write mirrors the sheet:
        // a command vehicle's integrity recorded before its STARSHIP asset's
        // track became canonical is reconciled to the lower of the two.
        const ships = await reconcileCommandVehicleIntegrity();
        if (ships.reconciled) {
          console.log(`${MODULE_ID} | ship integrity: reconciled ${ships.reconciled} command vehicle record(s) with their sheet`);
        }
      } catch (err) {
        console.warn(`${MODULE_ID} | ship integrity reconcile failed:`, err?.message ?? err);
      }
      try {
        // Issue #364 SHEET-IMPACT-NO-GM-ASSET-STALE — the same load brings
        // each starship's STARSHIP asset card to its sheet's impacts: one
        // toggled while no GM was connected was never mirrored, and the
        // card's next edit wrote the stale box back over the sheet.
        const cards = await reconcileStarshipAssetConditions();
        if (cards.mirrored) {
          console.log(`${MODULE_ID} | ship impacts: brought ${cards.mirrored} STARSHIP asset card(s) to their sheet's impacts`);
        }
      } catch (err) {
        console.warn(`${MODULE_ID} | ship impacts reconcile failed:`, err?.message ?? err);
      }
      try {
        const state   = game.settings.get(MODULE_ID, "campaignState");
        const summary = await flattenSectorActorFolders(state);
        if (summary.moved || summary.foldersDeleted) {
          console.log(
            `${MODULE_ID} | sector-folder flatten: ` +
            `moved ${summary.moved} actor(s), removed ${summary.foldersDeleted} empty legacy folder(s)`
          );
        }
      } catch (err) {
        console.warn(`${MODULE_ID} | sector-folder flatten failed:`, err?.message ?? err);
      }
      try {
        const scaffold = await scaffoldPcShipFolders();
        if (scaffold.moved) {
          console.log(`${MODULE_ID} | folder scaffold: filed ${scaffold.moved} loose actor(s) into PCs/Starships`);
        }
      } catch (err) {
        console.warn(`${MODULE_ID} | folder scaffold failed:`, err?.message ?? err);
      }
      try {
        const state = game.settings.get(MODULE_ID, "campaignState");
        const conn  = await migrateJournalConnectionsToActors(state);
        if (conn.migrated) {
          console.log(`${MODULE_ID} | connection migration: moved ${conn.migrated} journal connection(s) to NPC-card Actors`);
        }
      } catch (err) {
        console.warn(`${MODULE_ID} | connection migration failed:`, err?.message ?? err);
      }
      try {
        // v1.7.10 findings #1/#4 — pin the Starforged sheet on pre-existing
        // NPC cards (runs after the journal migration so migrated cards are
        // covered in the same pass).
        const sheets = await backfillNpcCardSheets();
        if (sheets.updated) {
          console.log(`${MODULE_ID} | NPC-card sheet backfill: pinned Starforged sheet on ${sheets.updated} card(s)`);
        }
      } catch (err) {
        console.warn(`${MODULE_ID} | NPC-card sheet backfill failed:`, err?.message ?? err);
      }
      try {
        // v1.7.10 finding #2 — reconcile entity record names with Actor
        // renames that happened before the live sync hook existed.
        const state = game.settings.get(MODULE_ID, "campaignState");
        const names = await syncEntityRecordNames(state);
        if (names.synced) {
          console.log(`${MODULE_ID} | entity name sync: reconciled ${names.synced} record(s) to their Actor names`);
        }
      } catch (err) {
        console.warn(`${MODULE_ID} | entity name sync failed:`, err?.message ?? err);
      }
      try {
        // Known-issues VOW-CONNECTION-LINK-BY-NAME — a vow linked to a
        // connection before the link carried its NPC card's id is given it,
        // and a link whose card was renamed takes the card's name. After the
        // name sync above, which settles what each card is called.
        const { reconcileVowLinks } = await import("./entities/connection.js");
        const links = await reconcileVowLinks();
        if (links.stamped || links.renamed) {
          console.log(`${MODULE_ID} | vow links: ${links.stamped} linked to their connection's card, ${links.renamed} renamed after it`);
        }
      } catch (err) {
        console.warn(`${MODULE_ID} | vow link upkeep failed:`, err?.message ?? err);
      }
      try {
        // Known-issues NOTES-PROMOTED-BEFORE — a detail promoted to an NPC
        // card's or ship's record notes before issue #329 X12 made the sheet's
        // Notes tab canonical moves to the tab, where it is shown again.
        const notes = await moveRecordNotesToSheets();
        if (notes.moved || notes.cleared) {
          console.log(`${MODULE_ID} | record notes: moved ${notes.moved} card(s)' promoted details to the Notes tab, cleared ${notes.cleared} duplicate copy(ies)`);
        }
      } catch (err) {
        console.warn(`${MODULE_ID} | record notes move failed:`, err?.message ?? err);
      }
      try {
        // Issue #337 Y34 — an entity Actor whose registration the world
        // refused (a sidebar ship, a draft-confirmed NPC card) is listed.
        // After the connection migration, whose swap it must not duplicate.
        const unlisted = await registerUnlistedEntityActors();
        if (unlisted.listed) {
          console.log(`${MODULE_ID} | entity registration: listed ${unlisted.listed} unregistered entity Actor(s)`);
        }
      } catch (err) {
        console.warn(`${MODULE_ID} | entity registration repair failed:`, err?.message ?? err);
      }
    }).catch(err => console.warn(`${MODULE_ID} | sector-folder flatten dynamic import failed:`, err));
  }

  registerGmRelaySocket();   // canonical-GM action relay (player-invoked world writes)
  // A player's yes/no oracle question asks the canonical GM for its odds
  // when a hidden plan covers its subject (issue #354 P2-31).
  registerOracleConsultSocket();
  // A player's client reads no hidden plan (issue #362 D1): its Private
  // Channel asks the canonical GM for the plans in play, and the canonical GM
  // keeps the table's view of them (the Session panel's What's open).
  registerPlansInPlaySocket();
  registerPlansTableViewSync();
  // Relays emitted while this GM's client was still loading reached no
  // listener and were dropped; tell players the relay is live so they can
  // re-send state (onGmRelayReady — e.g. their Private Lines). Canonical GM
  // only; a debug no-op elsewhere.
  announceGmRelayReady();
  registerChatHook();
  // Batch Mode (issue #340): the canonical GM's round driver — sessions,
  // connections, recovery — and every client's Round window.
  registerBatchModeDriver();
  registerRoundWindowHooks();
  registerActorHook();
  registerSharedSupplyHook();   // crew-shared supply track (co-op/guided rule)
  // Issue #382 — the session record's observers: every sheet change (each
  // client stamps what its own edit changes; the canonical GM records), every
  // narration card as it posts, and the Session Log pages kept in step.
  registerSheetWatch();
  registerRecordCardHook({ inMemory: narratorMemoryCard });
  // Overhaul 2 §8: every narrator card carries the scene it is told in.
  registerSceneStampHook();
  registerSessionLogView();
  registerChronicleScribe();   // issue #382 slice 4: the Chronicle's automatic entries, written from the record
  // A starship's impacts and its STARSHIP asset's Battered / Cursed conditions
  // are one fact: the native impacts canonical, the asset's conditions their
  // mirror (STARSHIP-ASSET-CONDITIONS-UNSYNCED).
  registerStarshipConditionSync();
  // #326 D3: the shared legacy tracks on every PC's sheet — a sheet edit flows
  // back; the canonical GM backfills the sheets once the world is ready.
  registerLegacySheetSyncHook();
  if (isCanonicalGM()) {
    backfillLegacySheets().catch(err =>
      console.warn(`${MODULE_ID} | legacy sheet backfill failed:`, err?.message ?? err));
    // Issue #354 P2-07: Rotating Spotlight is off by default — a world's
    // stored "on" is switched off once, and its GMs told.
    applySpotlightDefaultOff().catch(err =>
      console.warn(`${MODULE_ID} | spotlight default switch-off failed:`, err?.message ?? err));
    // Issue #362 D3: a hidden plan's clock is named by its subject alone —
    // a world's "<subject> — escalation" clocks are renamed once.
    void renamePlanClocksBySubject();
  }
  registerEntityRenameSyncHook();
  registerSheetNotesRemovalHook();         // #364: text taken off an NPC card's or ship's Notes tab takes a new world snapshot
  registerConnectionDeleteHook();          // #362 D10: a GM's delete of an NPC card tears its connection down
  registerStarshipSeedHook();
  registerCommandVehicleHook();
  registerNativeProgressRollHook();
  registerNativeFulfilConsequenceHook();   // #248 B2: native-sheet vow fulfil → deepen bond + grant reward + legacy
  registerOracleMemoryCaptureHook();       // narrator-context 2026-07: !oracle / !ptp results → campaignState.recentOracles
  registerRollingSummaryRefreshHook();     // #286 B7: rolling summary regen after a narrator card posts, off the narration's path
  registerXCardRedirectHook();             // #321 U07: the X-Card's redirect is cleared once the first narration after it posts
  registerStillBrokenNoteHook();           // #399 N16: a narration still broken after its re-ask gets a GM note with its card
  registerXCardLatePostHook();             // XCARD-POST-RACE: a narration whose card posts after the pause is removed with it
  registerDeletedChatHook();               // #347 AB22: the X-Card's pick reads chat as it was, a deleted narration included
  registerConnectionWatch();               // #347 AB19: a narration in flight across a dropped connection is discarded
  registerSessionActivityHook();          // #286 C4: chat activity keeps the session alive (lastSessionTimestamp)
  registerPublishedReflectionHook();       // #286 D1: a published Private Channel reflection's NPC developments → their cards
  registerProgressTrackHooks();
  registerExpeditionCardSync();            // EXPEDITION-FINISH-COUNT-STALE: an Expedition card's 🗺 Finish follows its track
  registerJournalSplitMerge();             // #347 residual: a split World Journal / Progress Tracks journal — the GMs' Merge card
  registerSceneChallengeOffer();           // #353 Phase 3: a countdown's "Begin the scene challenge" card button
  registerClocksPanelHooks();
  registerCombatTrackerHooks();
  registerEntityPanelHooks();
  registerChroniclePanelHooks();             // #306 R11: the open Chronicle panel shows edits the GM applied
  registerDraftCardHooks();
  registerSectorOverviewSync();
  registerSectorSceneHooks();
  registerShipMapSceneHooks();
  // Audio narration — socket relay for cache writes from non-GM clients.
  import("./audio/index.js").then(({ registerAudioSocket, markAudioClientReady }) => {
    registerAudioSocket();
    // Only a narrator card created after this client's start auto-plays —
    // never the chat log rendered at load (issue #322 V15).
    markAudioClientReady();
  }).catch(err => console.warn(`${MODULE_ID} | audio socket registration failed:`, err));
  // Portraits a keyless canonical GM's seed asks of the GM holding the
  // OpenRouter key (AUTOSEED-KEYLESS-CANONICAL).
  import("./art/portraitRouting.js").then(({ registerArtSocket }) => registerArtSocket())
    .catch(err => console.warn(`${MODULE_ID} | art socket registration failed:`, err));
  // Shared inciting-vow — the cross-PC progress sync (no-op on non-canonical
  // clients). Its reward and link picks relay through GM_ACTIONS (issue #325
  // W11: "vow.reward", "vow.link").
  registerSharedVowSyncHook();
  // A vow completed or deleted closes its hidden plan (issue #362 D4; the
  // canonical GM's, on the vow Item's update / delete hook).
  import("./world/secrets.js").then(({ registerPlanSubjectHooks }) => registerPlanSubjectHooks())
    .catch(err => console.warn(`${MODULE_ID} | the hidden plans' vow hooks were not registered:`, err?.message ?? err));
  // Reward-choice card (#241 Phase 2) — pick a proposed reward or write your own.
  registerRewardChoiceHook();
  // Player-authored vows (#248 B1) — a vow made on the sheet gets the same setup
  // (reward proposal + ⚔ Swear it roll). GM-gated createItem detection.
  registerPlayerVowHook();
  // A vow named or re-ranked on its sheet while no GM was connected: the
  // canonical GM brings its unsworn card in step now (issue #364
  // VOW-CARD-RENAME-NO-GM). Bounded, and never throws.
  reconcileUnswornVowCards();
  // Combat threshold (#241) — Enter the Fray vs. way out: button wiring + the
  // GM-side enter-fray relay (track creation is GM-gated).
  registerCombatThresholdHook();
  registerWayOutHook();
  // Recommit relays through gmRelay "expedition.recommit" (issue #321 U20).
  registerRecommitHook();
  // Won-fight vow milestone (#241) — Mark milestone / Fulfill / Deepen bond on a
  // won linked fight; mark + deepen relay to the canonical GM through gmRelay
  // ("fightVow.*" → src/moves/cardActions.js), one-shot per card.
  registerFightVowMilestoneHook();
  registerSettingsHooks();
  // Both upgrades re-narrate through the pipeline's narrator and apply the
  // upgraded outcome's other effects through its applier
  // (UPGRADE-PIPELINE-EFFECTS).
  registerBurnMomentumHook({
    narrate:      narrateUpgradedResolution,
    applyEffects: applyUpgradedOutcomeEffects,
  });
  registerImproveResultHook({
    narrate:      narrateUpgradedResolution,
    applyEffects: applyUpgradedOutcomeEffects,
  });
  // Suffer choices are a non-blocking chat card (never a modal dialog inside the
  // move lock — see sufferCard.js); wire its buttons.
  registerSufferCardHook();
  // A Sojourn miss's "Community needs help": its card's ⚔ Swear an Iron Vow
  // and ✔ It is done (issue #364 SOJOURN-VOW-OPTION-REMINDER-ONLY).
  registerSojournNeedHook();

  // Pacing recent-density buffer is in-memory; clear it on world load so a
  // returning session doesn't inherit the previous run's MOVE count.
  resetRecentDensity();

  // One-time API-key format sanity check. The settings dialog trims on save
  // but does not validate; an OpenRouter key (`sk-or-v1-…`) pasted into the
  // Claude field will silently store and 401 every call. A one-line warn
  // here makes that obvious in the console without blocking module load.
  warnIfClaudeKeyLooksWrong();

  if (game.settings.get(MODULE_ID, "speechInputEnabled")) {
    initSpeechInput();
  }
});

/**
 * Inject the PTT button when speech is enabled. The v13 ApplicationV2 chat
 * sidebar fires multiple hook names depending on Foundry build (renderChatLog
 * stayed for back-compat, renderChatPanel and renderChatTab show up on some
 * builds). Bind to all known candidates — the function is idempotent (returns
 * early if the button already exists), so multiple fires are safe.
 */
const PTT_RENDER_HOOKS = ["renderChatLog", "renderChatPanel", "renderChatTab"];
for (const hookName of PTT_RENDER_HOOKS) {
  Hooks.on(hookName, (_app, html, _data) => {
    if (game.settings.get(MODULE_ID, "speechInputEnabled")) {
      injectPushToTalkButton(html);
    }
  });
}

/**
 * Wire the "Set World Truths" button on setup notification cards.
 * The card is whispered to every GM on ready when no truths are established.
 */
onChatMessageRender((message, root) => {
  if (!message.flags?.[MODULE_ID]?.setupCard) return;
  root.querySelector('[data-action="openTruthsDialog"]')
    ?.addEventListener("click", () => openSystemTruthsDialog());
});

/**
 * Wire the buttons on the Enter the Fray combat-track card:
 *  - "Open Progress Tracks" (playtest finding #9: the combat track lives only
 *    in the module panel and players couldn't find it) opens the panel where
 *    the fight's progress, rank, and in-control / bad-spot position live.
 *  - "Battle instead" (only present on freshly-created tracks) re-posts a forced
 *    battle move to resolve the whole fight in one roll.
 *
 * Exported so Quench can drive it with a synthetic message + root (same pattern
 * as the audio card handlers).
 */
export function wireCombatTrackCardButtons(message, root) {
  if (!message?.flags?.[MODULE_ID]?.combatTrackCard) return;

  const btn = root?.querySelector?.('[data-action="openProgressTracks"]');
  if (btn) {
    const fresh = btn.cloneNode(true);
    btn.replaceWith(fresh);
    fresh.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      openProgressTracks();
    });
  }

  // "Battle instead" — resolve the whole fight in one roll. Re-posts a forced
  // battle move (same forced-move bridge as the NWMA "Roll <move>" button).
  // battle's resolver sets endCombat, so the track created by Enter the Fray
  // is closed when the move resolves.
  // Relayed to the canonical GM, which claims the card once (`battleClaimed`)
  // and posts the forced Battle — the card's own track by id and name — as
  // the card's roller, the threshold card's (their player or a GM may press;
  // the clicker's PC on a card with none — issue #335 Y11;
  // cardActions.applyCombatTrackBattle). It was posted
  // from the clicker's client and disabled only there: a re-render, or
  // another client, rolled Battle again on a finished fight (issue #325 W11).
  const battleBtn = root?.querySelector?.('[data-action="sf-battle"]');
  if (battleBtn) {
    if (liveCardFlags(message)?.battleClaimed) {
      battleBtn.disabled = true;
      return;
    }
    const freshBattle = battleBtn.cloneNode(true);
    battleBtn.replaceWith(freshBattle);
    freshBattle.addEventListener("click", async (event) => {
      event.preventDefault();
      event.stopPropagation();
      freshBattle.disabled = true;
      await relayCardAction({
        kind:       "combatTrack.battle",
        payload:    { messageId: message?.id ?? null, actorId: clickerActorId() },
        isResolved: () => !!liveCardFlags(message)?.battleClaimed,
        restore:    () => { freshBattle.disabled = false; },
      });
    });
  }
}
onChatMessageRender((message, root) => wireCombatTrackCardButtons(message, root));

/**
 * Wire the "Retract the offending fact" button on ◈ Narrative Review cards
 * (fact-continuity scope §10.2). Two-hook pattern per CLAUDE.md: the card
 * HTML is rendered with the button in worldJournal.js
 * postContradictionNotification; the click handler is attached here at
 * render time. The review card is the button's only producer: narrator cards
 * lost theirs in v1.7.25, and the review card is no narration (issue #399,
 * D5 — its audit's N23 took the narrator-card arm out).
 */
onChatMessageRender((message, root) => {
  if (!message.flags?.[MODULE_ID]?.factContinuityReview) return;
  if (!factContinuityEnabledFromSettings()) return;

  const btn = root.querySelector('[data-action="openCorrectionDialog"]');
  if (!btn) return;
  // Clone-replace to drop any listener attached on a prior render.
  const fresh = btn.cloneNode(true);
  btn.replaceWith(fresh);
  fresh.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    openCorrectionDialog(message).catch(err =>
      console.error(`${MODULE_ID} | openCorrectionDialog failed:`, err),
    );
  });
});

/**
 * Wire the "▶ Play" audio button on narrator cards
 * (issue #221 (Audio Narration) §9). The button is rendered hidden by
 * postNarrationCard / postPacedNarrativeCard; this hook unhides it and
 * binds playback when the player has opted in on this client.
 */
onChatMessageRender((message, root) => {
  if (!message.flags?.[MODULE_ID]?.narratorCard) return;
  // Dynamic import keeps module load order tolerant — audio code is
  // optional and shouldn't block chat rendering if it fails to load.
  import("./audio/index.js").then(({ onNarratorCardRendered }) => {
    onNarratorCardRendered(message, root).catch(err =>
      console.warn(`${MODULE_ID} | audio render failed:`, err),
    );
  }).catch(err => console.warn(`${MODULE_ID} | audio module load failed:`, err));
});

// The ironsworn system's change log for a change the module made ("+1
// momentum (now 5)") is said by the system, not the PC (issue #348 PT14).
registerSystemNoteAttribution();

// Wire the "⚔ Swear this vow" button on inciting-incident cards
// (Cluster B — src/session/swearVow.js owns the handler + execution).
registerSwearVowHandler();
// Wire the ⚔ Swear it (roll) button on player-authored vow setup cards (#248 B1).
registerPlayerVowSwearHook();
// Wire the 🤝 Link button on player-authored vow setup cards (#248 B-link).
registerPlayerVowLinkHook();

/**
 * Wire the "↻ Refresh" button on campaign recap cards.
 * The button is rendered for the GM on every non-empty campaign recap card
 * (`src/narration/narrator.js` postCampaignRecap). Forces a regeneration that
 * bypasses the chronicle-length cache.
 */
onChatMessageRender((message, root) => {
  const f = message.flags?.[MODULE_ID];
  if (!f?.recapCard || f.recapType !== "campaign") return;
  const btn = root.querySelector('[data-action="refreshCampaignRecap"]');
  if (!btn) return;
  btn.addEventListener("click", async (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    if (!game.user?.isGM) {
      ui?.notifications?.warn("Refreshing the campaign recap is GM-only.");
      return;
    }
    btn.disabled = true;
    try {
      const fresh = game.settings.get(MODULE_ID, "campaignState");
      await postCampaignRecap(fresh, { forceRefresh: true });
    } catch (err) {
      console.error(`${MODULE_ID} | refreshCampaignRecap failed:`, err);
      ui?.notifications?.warn("Campaign recap refresh failed. Check console.");
    } finally {
      btn.disabled = false;
    }
  });
});

/**
 * Wire the "⚔ Attempt to Finish the Fight" button on combat move result cards
 * (Strike / Clash / Gain Ground / React Under Fire): the progress roll
 * without retyping. A click relays to the canonical GM ("tda.attempt" →
 * cardActions.applyTakeDecisiveActionAttempt), which claims the GM-authored
 * card (`decisiveActionAttempted`) and posts the forced Take Decisive Action
 * once, as the card's roller, with the card's fight by id and name
 * (TDA-BUTTON-NO-TARGET). Only the roller's player or a GM may press it: it
 * posted from the presser's client as the roller, so a crewmate rolled
 * another player's Take Decisive Action — their position, their momentum, a
 * Pay the Price on them (issue #338 D1). A card already pressed renders the
 * button disabled; a click that is not delivered re-arms it. The confirm
 * dialog still appears, so the action is never fired silently.
 *
 * Exported so Quench can drive it with a message + root.
 */
export function wireTakeDecisiveActionButton(message, root) {
  if (!message?.flags?.[MODULE_ID]?.combatMoveCard) return;
  wireRollerFollowup(message, root, "sf-take-decisive-action", "tda.attempt", "decisiveActionAttempted");
}
onChatMessageRender((message, root) => wireTakeDecisiveActionButton(message, root));
// A held result's "Keep the result" (issue #354 P2-10).
onChatMessageRender((message, root) => wireKeepResultButton(message, root));

// A card's forced follow-up that the card's roller makes (issue #338 D1): one
// press per card, relayed to the canonical GM, which claims `claim` and posts
// the move as the roller (cardActions.applyCardRollerFollowup). The clicker's
// PC rides along for a card that names no roller.
function wireRollerFollowup(message, root, dataAction, kind, claim) {
  const btn = root?.querySelector?.(`[data-action="${dataAction}"]`);
  if (!btn) return;
  if (liveCardFlags(message)?.[claim]) {
    btn.disabled = true;
    return;
  }
  const fresh = btn.cloneNode(true);
  btn.replaceWith(fresh);
  fresh.addEventListener("click", async (event) => {
    event.preventDefault();
    event.stopPropagation();
    fresh.disabled = true;
    await relayCardAction({
      kind,
      payload:    { messageId: message?.id ?? null, actorId: clickerActorId() },
      isResolved: () => !!liveCardFlags(message)?.[claim],
      restore:    () => { fresh.disabled = false; },
    });
  });
}

/**
 * Wire a "which fight?" card's buttons (postWhichFightCard). A pick relays to
 * the canonical GM ("whichFight.pick" → cardActions.applyWhichFightPick),
 * which checks it against the card's own fights, claims the card
 * (`whichFightPicked`, the picked fight's id) and posts the move again once,
 * with that fight's id and name, as the original roller — held, not dropped,
 * while another move holds the lock or before a session begins (issue #335
 * Y08). Only the roller's player or a GM may pick: the pick posted from the
 * presser's client with a local disable only, so a crewmate rolled the
 * roller's move and another client — or a player's re-render, who could not
 * stamp the GM's card — picked again (known-issues WHICH-FIGHT-LOCAL-DISABLE,
 * PACED-ROLL-OPEN-PRESS). A pick that is not delivered re-arms the buttons.
 *
 * Exported so tests and Quench can drive it with a message + root.
 */
export function wireWhichFightButtons(message, root) {
  const f = message?.flags?.[MODULE_ID];
  if (!f?.whichFightCard) return;
  const buttons = [...(root?.querySelectorAll?.('[data-action="sf-which-fight"]') ?? [])];
  if (!buttons.length) return;

  const picked = liveCardFlags(message)?.whichFightPicked ?? null;
  if (picked) {
    for (const b of buttons) b.disabled = true;
    return;
  }

  const fresh = buttons.map(btn => {
    const clone = btn.cloneNode(true);
    btn.replaceWith(clone);
    return clone;
  });
  for (const btn of fresh) {
    btn.addEventListener("click", async (event) => {
      event.preventDefault();
      event.stopPropagation();
      for (const b of fresh) b.disabled = true;
      await relayCardAction({
        kind:       "whichFight.pick",
        payload:    { messageId: message?.id ?? null, trackId: btn.dataset.trackId || null, actorId: clickerActorId() },
        isResolved: () => !!liveCardFlags(message)?.whichFightPicked,
        restore:    () => { for (const b of fresh) b.disabled = false; },
      });
    });
  }
}
onChatMessageRender((message, root) => wireWhichFightButtons(message, root));

/**
 * Wire a "which vow?" card's buttons (postWhichVowCard, issue #321 U02). A
 * pick relays to the canonical GM ("fulfilVow.pick" →
 * cardActions.applyFulfilVowPick), which claims the GM-authored card
 * (`resolved`) and posts the move once, as the roller; a re-render or another
 * client finds the claim. A click that is not delivered re-arms the buttons.
 *
 * Exported so tests and Quench can drive it with a synthetic message + root.
 */
export function wireWhichVowButtons(message, root) {
  const f = message?.flags?.[MODULE_ID];
  if (!f?.whichVowCard) return;
  const buttons = [...(root?.querySelectorAll?.('[data-action="sf-which-vow"]') ?? [])];
  if (!buttons.length) return;
  if (liveCardFlags(message)?.resolved) {
    for (const b of buttons) b.disabled = true;
    return;
  }
  const fresh = buttons.map(btn => {
    const clone = btn.cloneNode(true);
    btn.replaceWith(clone);
    return clone;
  });
  for (const btn of fresh) {
    btn.addEventListener("click", async (event) => {
      event.preventDefault();
      event.stopPropagation();
      for (const b of fresh) b.disabled = true;
      await relayCardAction({
        kind:       "fulfilVow.pick",
        payload:    { messageId: message?.id ?? null, itemId: btn.dataset.itemId || null },
        isResolved: () => !!liveCardFlags(message)?.resolved,
        restore:    () => { for (const b of fresh) b.disabled = false; },
      });
    });
  }
}
onChatMessageRender((message, root) => wireWhichVowButtons(message, root));

/**
 * Wire a "which legacy track?" card's buttons (postWhichLegacyCard, issue
 * #331 X63). Each track's pick relays to the canonical GM ("legacy.pick" →
 * cardActions.applyLegacyTrackPick), which claims that track on the card
 * (`legacyRolled.<track>`) and posts the move once for it, as the roller; a
 * re-render or another client finds the claim. The other tracks stay
 * pickable — Continue a Legacy rolls each. A click that is not delivered
 * re-arms its button.
 */
function wireWhichLegacyButtons(message, root) {
  if (!message?.flags?.[MODULE_ID]?.whichLegacyCard) return;
  const rolled = liveCardFlags(message)?.legacyRolled ?? {};
  for (const btn of [...(root?.querySelectorAll?.('[data-action="sf-which-legacy"]') ?? [])]) {
    const track = btn.dataset.track;
    if (rolled[track]) {
      btn.disabled = true;
      continue;
    }
    const fresh = btn.cloneNode(true);
    btn.replaceWith(fresh);
    fresh.addEventListener("click", async (event) => {
      event.preventDefault();
      event.stopPropagation();
      fresh.disabled = true;
      await relayCardAction({
        kind:       "legacy.pick",
        payload:    { messageId: message?.id ?? null, track },
        isResolved: () => !!liveCardFlags(message)?.legacyRolled?.[track],
        restore:    () => { fresh.disabled = false; },
      });
    });
  }
}
onChatMessageRender((message, root) => wireWhichLegacyButtons(message, root));

/**
 * Wire the "⚑ Mark Progress on Vow" suggestion button on a move-result card.
 * A click relays to the canonical GM ("milestone.suggestion" →
 * cardActions.applyMilestoneSuggestion), which claims the GM-authored card
 * (`milestoneMarked`) and posts the forced reach_a_milestone once, as the
 * card's roller — the pipeline then marks the roller's vow (sole open vow →
 * auto-mark; several → picker). The flag was read and never written, so a
 * second client, or a re-render, marked the vow again (issue #321 U20). A
 * click that is not delivered re-arms the button.
 *
 * Exported so Quench can drive it with a synthetic message + root.
 */
export function wireMilestoneSuggestionButton(message, root) {
  const f = message?.flags?.[MODULE_ID];
  if (!f?.milestoneSuggestion?.eligible) return;
  const btn = root?.querySelector?.('[data-action="sf-reach-milestone"]');
  if (!btn) return;

  if (liveCardFlags(message)?.milestoneMarked) {
    btn.disabled = true;
    btn.textContent = "⚑ Milestone marked";
    return;
  }

  const fresh = btn.cloneNode(true);
  btn.replaceWith(fresh);
  fresh.addEventListener("click", async (event) => {
    event.preventDefault();
    event.stopPropagation();
    fresh.disabled = true;
    await relayCardAction({
      kind:       "milestone.suggestion",
      payload:    { messageId: message?.id ?? null, actorId: clickerActorId() },
      isResolved: () => !!liveCardFlags(message)?.milestoneMarked,
      restore:    () => { fresh.disabled = false; },
    });
  });
}
onChatMessageRender((message, root) => wireMilestoneSuggestionButton(message, root));

/**
 * Wire a Repair card's "🔧 Spend repair points": it opens the repair dialog on
 * the clicker's client, from the card's outcome (a burned or improved result's
 * if it was upgraded), and the GM stamps the card `repairSpent` once its
 * points are applied (repair.js applyRepairSpends) — a roll's points are
 * spent once. Exported for tests and Quench.
 */
export function wireRepairSpendButton(message, root) {
  const f = message?.flags?.[MODULE_ID];
  if (!f?.repairPoints) return;
  const btn = root?.querySelector?.('[data-action="sf-repair-spend"]');
  if (!btn) return;
  if (liveCardFlags(message)?.repairSpent) {
    btn.disabled = true;
    btn.textContent = "🔧 Repair points spent";
    return;
  }
  const fresh = btn.cloneNode(true);
  btn.replaceWith(fresh);
  fresh.addEventListener("click", async (event) => {
    event.preventDefault();
    event.stopPropagation();
    const live = liveCardFlags(message) ?? f;
    if (live?.repairSpent) return;
    // A burned or improved Repair spends the result it became.
    const upgraded = [live?.burn, live?.improve].find(u => u?.consumed && /hit$/.test(String(u.previewOutcome ?? "")));
    const outcome = upgraded ? (upgraded.previewOutcome === "strong_hit" ? "strong" : "weak") : live.repairPoints.outcome;
    const { openRepairDialog } = await import("./moves/repair.js");
    await openRepairDialog(message, { outcome, sourceMessageId: message?.id ?? null });
  });
}
onChatMessageRender((message, root) => wireRepairSpendButton(message, root));

/**
 * Wire the per-vow buttons on a Reach a Milestone picker card (posted when
 * several vows are open and none was named). Clicking one asks the canonical
 * GM to mark that vow and resolve the card (milestone.pick →
 * src/moves/milestonePicker.js applyMilestonePick, idempotent per card). The
 * vow write is GM-gated, so a player's click used to disable the buttons and
 * silently do nothing; it now relays.
 *
 * Exported so Quench can drive it with a synthetic message + root.
 */
export function wireMilestonePickerButtons(message, root) {
  const f = message?.flags?.[MODULE_ID];
  if (!f?.milestonePicker) return;
  const btns = root?.querySelectorAll?.('[data-action="sf-milestone-pick"]') ?? [];
  if (f.resolved) {
    for (const b of btns) b.disabled = true;
    return;
  }
  for (const btn of btns) {
    const fresh = btn.cloneNode(true);
    btn.replaceWith(fresh);
    fresh.addEventListener("click", async (event) => {
      event.preventDefault();
      event.stopPropagation();
      const all = root.querySelectorAll('[data-action="sf-milestone-pick"]');
      for (const b of all) b.disabled = true;
      // Not delivered (no GM connected — requestGmAction already told the
      // user), refused, or never resolved → re-arm the buttons so the pick
      // can be retried.
      await relayCardAction({
        kind:    "milestone.pick",
        payload: {
          messageId: message?.id ?? null,
          actorId:   fresh.dataset.actorId || null,
          vowId:     fresh.dataset.vowId || null,
        },
        isResolved: () => !!liveCardFlags(message)?.resolved,
        restore:    () => { for (const b of all) b.disabled = false; },
      });
    });
  }
}
onChatMessageRender((message, root) => wireMilestonePickerButtons(message, root));

/**
 * Wire the "🏁 Attempt to Fulfill Vow" button on move-result cards.
 * Appears alongside "Mark Progress on Vow" when a vow milestone is eligible.
 * A click relays to the canonical GM ("fulfilVow.attempt" →
 * cardActions.applyAttemptFulfilVow), which claims the GM-authored card
 * (`fulfilAttempted`) and posts the forced fulfill_your_vow once, as the
 * card's roller, naming the roller's sole open vow (when the card was posted)
 * by its Item id; with several, the pipeline asks which. The pipeline handles
 * the progress roll, narration, track closure and the quests legacy reward.
 *
 * Exported so Quench can drive it with a synthetic message + root.
 */
export function wireAttemptFulfillVowButton(message, root) {
  if (!message?.flags?.[MODULE_ID]?.milestoneSuggestion?.eligible) return;
  wireFulfilAttempt(message, root, "sf-attempt-fulfill-vow");
}
onChatMessageRender((message, root) => wireAttemptFulfillVowButton(message, root));

// A card's "🏁 Attempt to Fulfill" (the move card's and the won-fight card's):
// one press per card. The click disabled only the clicker's DOM button, so the
// player and the GM — or one client after a re-render — each rolled the vow
// again (known-issues FULFIL-BUTTON-LOCAL-DISABLE). It relays; a card already
// pressed renders it disabled, and a click that is not delivered re-arms it.
function wireFulfilAttempt(message, root, dataAction) {
  const btn = root?.querySelector?.(`[data-action="${dataAction}"]`);
  if (!btn || btn.disabled) return;
  if (liveCardFlags(message)?.fulfilAttempted) {
    btn.disabled = true;
    return;
  }
  const fresh = btn.cloneNode(true);
  btn.replaceWith(fresh);
  fresh.addEventListener("click", async (event) => {
    event.preventDefault();
    event.stopPropagation();
    fresh.disabled = true;
    await relayCardAction({
      kind:       "fulfilVow.attempt",
      payload:    { messageId: message?.id ?? null, actorId: clickerActorId() },
      isResolved: () => !!liveCardFlags(message)?.fulfilAttempted,
      restore:    () => { fresh.disabled = false; },
    });
  });
}

/**
 * Wire the "🗺 Finish the Expedition" button on expedition progress cards.
 * A click relays to the canonical GM ("expedition.finish" →
 * cardActions.applyFinishExpeditionAttempt), which claims the GM-authored
 * card (`expeditionFinishAttempted`) and posts the forced
 * finish_an_expedition once, as the card's roller — the pipeline handles the
 * progress roll, narration, track closure and discoveries legacy. The card's
 * own track rides by label and id, so THIS expedition finishes with several
 * open (EXPEDITION-FINISH-TARGET; issue #306 R06). Only the roller's player
 * or a GM may press it (issue #338 D1).
 *
 * Exported so Quench can drive it with a message + root.
 */
export function wireFinishExpeditionButton(message, root) {
  if (!message?.flags?.[MODULE_ID]?.expeditionProgressCard) return;
  wireRollerFollowup(message, root, "sf-finish-expedition", "expedition.finish", "expeditionFinishAttempted");
}
onChatMessageRender((message, root) => wireFinishExpeditionButton(message, root));

/**
 * Wire the "🤝 Develop Relationship" and "🔗 Forge a Bond" buttons on
 * connection-category move result cards. Clicking opens a connection picker
 * card so the player can choose which connection to act on.
 *
 * Exported so Quench can drive it with a synthetic message + root.
 */
export function wireConnectionSuggestionButtons(message, root) {
  const f = message?.flags?.[MODULE_ID];
  if (!f?.connectionSuggestion?.eligible) return;
  const pairs = [["sf-develop-relationship", "develop"], ["sf-forge-bond", "forge"]];
  const allButtons = () => pairs.map(([a]) => root?.querySelector?.(`[data-action="${a}"]`)).filter(Boolean);
  // One picker per card, claimed on the canonical GM
  // (`connectionSuggestionTaken`, cardActions.applyConnectionSuggestion): each
  // press posted a fresh picker from the clicker's client, so two presses
  // developed the relationship twice (issue #325 W11).
  if (liveCardFlags(message)?.connectionSuggestionTaken) {
    allButtons().forEach(b => { b.disabled = true; });
    return;
  }
  for (const [dataAction, pickAction] of pairs) {
    const btn = root?.querySelector?.(`[data-action="${dataAction}"]`);
    if (!btn) continue;
    const fresh = btn.cloneNode(true);
    btn.replaceWith(fresh);
    fresh.addEventListener("click", async (event) => {
      event.preventDefault();
      event.stopPropagation();
      allButtons().forEach(b => { b.disabled = true; });
      await relayCardAction({
        kind:       "connection.suggest",
        payload:    { messageId: message?.id ?? null, pickAction },
        isResolved: () => !!liveCardFlags(message)?.connectionSuggestionTaken,
        restore:    () => allButtons().forEach(b => { b.disabled = false; }),
      });
    });
  }
}
onChatMessageRender((message, root) => wireConnectionSuggestionButtons(message, root));

/**
 * Wire the per-connection buttons on a connection picker card. Clicking one
 * relays the pick to the canonical GM ("connection.pick" →
 * src/moves/cardActions.js applyConnectionPick), which posts the forced move
 * (develop_your_relationship or forge_a_bond) ONCE — speaking as the picker's
 * roller (the move card's; the clicker's PC, relayed here, only on a picker
 * that names none) so the pipeline credits the roller — and stamps the card resolved. The
 * picker is often authored by someone other than the clicker, so the clicker's
 * own client could not stamp it, and a second click re-rolled the move. A
 * click that is not delivered (no GM connected) re-arms the buttons.
 *
 * Exported so Quench can drive it with a synthetic message + root.
 */
export function wireConnectionPickerButtons(message, root) {
  const f = message?.flags?.[MODULE_ID];
  if (!f?.connectionPicker) return;
  const btns = root?.querySelectorAll?.('[data-action="sf-connection-pick"]') ?? [];
  if (f.resolved) {
    for (const b of btns) b.disabled = true;
    return;
  }
  for (const btn of btns) {
    const fresh = btn.cloneNode(true);
    btn.replaceWith(fresh);
    fresh.addEventListener("click", async (event) => {
      event.preventDefault();
      event.stopPropagation();
      const all = root.querySelectorAll('[data-action="sf-connection-pick"]');
      for (const b of all) b.disabled = true;
      await relayCardAction({
        kind:    "connection.pick",
        payload: {
          messageId:      message?.id ?? null,
          hostId:         fresh.dataset.hostId || null,
          connectionName: fresh.dataset.connectionName || null,
          actorId:        clickerActorId(),
        },
        isResolved: () => !!liveCardFlags(message)?.resolved,
        restore:    () => { for (const b of all) b.disabled = false; },
      });
    });
  }
}

// The PC a card-button click on THIS client acts for — the same ladder as a
// typed message (selected token → bound character → owned PC → the first PC
// only for a GM or in solo play). A player who owns none of those (an
// observer) sends null rather than another player's PC, which the GM-side
// handler would refuse as not theirs.
function clickerActorId() {
  let speakerActor = null;
  try {
    speakerActor = ChatMessage.getSpeaker?.()?.actor ?? null;
  } catch (err) {
    console.debug(`${MODULE_ID} | card click: ChatMessage.getSpeaker failed — using the user's PC:`, err?.message ?? err);
  }
  const actorId = resolveSpeakerActorId(
    { author: game.user ?? null, speaker: { actor: speakerActor } },
    game.settings.get(MODULE_ID, "campaignState"),
  );
  if (game.user?.isGM) return actorId;
  const actor = actorId ? (game.actors?.get?.(actorId) ?? null) : null;
  if (actor && userOwnsActor(actor, game.user)) return actorId;
  console.debug(`${MODULE_ID} | card click: this user owns no player character — the GM resolves the speaker.`);
  return null;
}
onChatMessageRender((message, root) => wireConnectionPickerButtons(message, root));

/**
 * Wire the "Roll <move>" button on NWMA cards.
 * The button appears beneath the italicized move hint on paced-narrative
 * cards whose classifier decision was NARRATIVE_WITH_MOVE_AVAILABLE. A click
 * relays to the canonical GM ("paced.roll" → cardActions.applyPacedRoll),
 * which claims the card (`rolled`) and posts the player's line again once,
 * with `bypassPacing` and the suggested move, as the PC who narrated it
 * (issue #325 W09) — held, not dropped, while another move holds the lock or
 * before a session begins (issue #335 Y08). Only that PC's player or a GM may
 * press it: it posted from the presser's client, so a crewmate rolled
 * another player's move, and a player's press — which may not stamp the
 * GM's card — left the button armed on every other client (known-issues
 * PACED-ROLL-OPEN-PRESS). A click that is not delivered re-arms it.
 */
onChatMessageRender((message, root) => {
  const f = message.flags?.[MODULE_ID];
  if (!f?.pacedNarrative || !f?.suggestedMove || !f?.playerText) return;
  if (liveCardFlags(message)?.rolled) {
    const btn = root?.querySelector?.('[data-action="sf-paced-roll"]');
    if (!btn) return;
    btn.disabled = true;
    btn.textContent = "Rolled";
    return;
  }
  wireRollerFollowup(message, root, "sf-paced-roll", "paced.roll", "rolled");
});

/**
 * Wire a "Not rolled" notice's "Narrate it — no move" (issue #354 P2-01): a
 * typed line whose reading was cancelled is narrated as it stands. A click
 * relays to the canonical GM ("notRolled.narrate" →
 * cardActions.applyNotRolledNarrate), which claims the notice (`narrated`) and
 * posts the line again once, flagged `narrateOnly`, as its speaker. Its
 * author or a GM may press it — the notice is whispered to them.
 */
onChatMessageRender((message, root) => {
  const f = message.flags?.[MODULE_ID];
  if (!f?.moveNotRolledNotice || !f?.narrateOffered) return;
  if (liveCardFlags(message)?.narrated) {
    const btn = root?.querySelector?.('[data-action="sf-narrate-no-move"]');
    if (!btn) return;
    btn.disabled = true;
    btn.textContent = "Narrated";
    return;
  }
  wireRollerFollowup(message, root, "sf-narrate-no-move", "notRolled.narrate", "narrated");
});

/**
 * Wire a "Not rolled" notice's "Roll anyway (GM)" (overhaul 4, D2): a forced
 * move the move gate refused soft is rolled at a GM's word. Shown to GMs only
 * — the notice is whispered to the presser too — and a click relays to the
 * canonical GM ("notRolled.rollAnyway" → cardActions.applyNotRolledRollAnyway),
 * which claims the notice (`rolledAnyway`) and posts the move again once.
 */
onChatMessageRender((message, root) => {
  const f = message.flags?.[MODULE_ID];
  if (f?.moveNotRolledNotice !== "cannot" || !f?.rollAnyway) return;
  const btn = root?.querySelector?.('[data-action="sf-roll-anyway"]');
  if (!btn) return;
  if (!game.user?.isGM) { btn.remove(); return; }
  if (liveCardFlags(message)?.rolledAnyway) {
    btn.disabled = true;
    btn.textContent = "Rolled";
    return;
  }
  wireRollerFollowup(message, root, "sf-roll-anyway", "notRolled.rollAnyway", "rolledAnyway");
});

/**
 * createJournalEntry — capture worldTruthsJournalId the moment the system's
 * "Setting Truths" journal is created, before the page and its content exist.
 *
 * saveTruths() in sf-truths.vue creates the JournalEntry first and the page
 * in a separate async call. When the page content ends up empty (async timing
 * gap in the TruthCategory.randomize() chain), the createJournalEntryPage hook
 * below correctly rejects the empty page via its <h2> guard, leaving
 * worldTruthsJournalId unset. This hook closes that gap by capturing the ID
 * at journal creation time regardless of future page content.
 *
 * worldTruthsSet remains controlled by createJournalEntryPage, which records
 * a page that holds at least one truth (holdsTruths).
 */
Hooks.on("createJournalEntry", async (entry) => {
  if (!isCanonicalGM()) return;   // single emitter for the campaignState write
  if (entry.flags?.[MODULE_ID]) return;

  const systemTitle = game.i18n?.localize?.("IRONSWORN.JOURNALENTRYPAGES.TypeTruth") ?? "";
  if (!systemTitle || entry.name !== systemTitle) return;

  // A copy: a refused write must not leave this client's cached setting
  // claiming the journal is linked (rules/foundry-api.md). Read and written
  // at its turn on the client's campaignState write chain (CAMPSTATE-CHAIN-REST).
  await serialiseCampaignStateWrite(() => {
    const campaignState = { ...game.settings.get(MODULE_ID, "campaignState") };
    if (campaignState.worldTruthsSet) return undefined; // Already recorded with real content
    campaignState.worldTruthsJournalId = entry.id;
    return game.settings.set(MODULE_ID, "campaignState", campaignState);
  }, "truths journal link").catch(err =>
    console.error(`${MODULE_ID} | createJournalEntry: failed to persist journal id:`, err)
  );
});

/**
 * createJournalEntryPage — detect when the system's World Truths dialog saves truths.
 *
 * saveTruths() in sf-truths.vue creates the JournalEntry first, then the page in a
 * separate call. The createJournalEntry hook fires before the page exists (pages.size
 * is 0 at that point), so we listen on createJournalEntryPage instead — the parent
 * journal is accessible as page.parent and is fully constructed.
 *
 * The system journal name matches i18n key IRONSWORN.JOURNALENTRYPAGES.TypeTruth
 * ("Setting Truths" in English). No module flags are written on either document.
 * Content has one <h2> per truth category saved — one is enough (holdsTruths).
 *
 * Every save counts, not only the first: each Save in the dialog creates a NEW
 * journal, and the newest is the campaign's truths. `worldTruthsJournalId` used
 * to stay on the first journal once `worldTruthsSet` was true, so `!lore`
 * summarised — and wrote "The Story So Far" into — the superseded truths
 * (issue #321 U65). And each save's truths are the narrator's too:
 * recordSystemTruths parses the page into `campaignState.worldTruths`, which
 * only the Playtest Quickstart used to write — truths chosen in the dialog
 * reached `!lore` alone (issue #322 V34).
 */
Hooks.on("createJournalEntryPage", async (page) => {
  if (!isCanonicalGM()) return;   // single emitter for the campaignState write

  const entry = page.parent;
  if (!entry) return;

  // Page must be plain text with no flags from our module
  if (page.type !== "text") return;
  if (page.flags?.[MODULE_ID]) return;
  if (entry.flags?.[MODULE_ID]) return;

  // Journal name must match the system's i18n key (locale-safe at runtime)
  const systemTitle = game.i18n?.localize?.("IRONSWORN.JOURNALENTRYPAGES.TypeTruth") ?? "";
  if (!systemTitle || entry.name !== systemTitle) return;

  // The page must hold at least one truth — one category saved is a save
  // (an `<h2>` with a truth under it); it wanted two `<h2>`, so a one-truth
  // save never reached the narrator (issue #325 W35).
  const content = page.text?.content ?? "";
  if (!holdsTruths(content)) return;

  const campaignState = game.settings.get(MODULE_ID, "campaignState") ?? {};
  if (campaignState.worldTruthsSet && campaignState.worldTruthsJournalId === entry.id) return; // Already recorded

  // The saved truths become the campaign's — parsed into worldTruths, which
  // the narrator reads, as well as linked for !lore (issue #322 V34). Owned
  // fields onto the latest store; a refused write leaves the cached setting
  // as it was, and claims nothing. The write dismisses the setup notification
  // card — every one still in chat (truths/generator.js dismissSetupCards:
  // the truths store's own, so the Playtest Quickstart's truths dismiss it
  // too — issue #364 QUICKSTART-SETUP-CARD).
  try {
    await recordSystemTruths(entry.id, content);
  } catch (err) {
    console.error(`${MODULE_ID} | createJournalEntryPage: failed to persist truths state:`, err);
    return;
  }

  ui?.notifications?.info("Starforged Companion: World Truths recorded.");
});

/**
 * updateJournalEntryPage — an edit of the campaign's saved "Setting Truths"
 * page is parsed into `campaignState.worldTruths`, as its save was (issue #337
 * Y39). The dialog has no edit mode — each Save makes a new journal — so a
 * wording is tweaked on the page; only the page's creation was read, so the
 * narrator's WORLD TRUTHS block and the vow scene's Iron truth kept the
 * pre-edit text until the next world load while `!lore` read the page live
 * (rules/reachability.md §5). The linked journal only — by its id, whatever
 * the GM has since named it: a superseded save is not the campaign's truths
 * (the newest save wins), and the system's "Setting Truths" title was
 * required too, so an edit after the GM filed the journal under a name of
 * their own was not re-parsed (issue #342 Z16). The module's own World
 * Truths journal (the Playtest Quickstart's) is skipped by its flags: its
 * page's flag holds the truths and the page text is a printout of them that
 * this parser cannot read back (its sub-table line is an italic paragraph
 * before the quest starter) — the World Truths dialog revises them.
 */
Hooks.on("updateJournalEntryPage", async (page, changed) => {
  if (!isCanonicalGM()) return;   // single emitter for the campaignState write
  if (!foundry.utils.hasProperty(changed ?? {}, "text.content")) return;   // a text edit, not a rename

  const entry = page?.parent;
  if (!entry) return;
  if (page.type !== "text") return;
  if (page.flags?.[MODULE_ID]) return;
  if (entry.flags?.[MODULE_ID]) return;

  if (game.settings.get(MODULE_ID, "campaignState")?.worldTruthsJournalId !== entry.id) return;

  // A page edited down to no truth (or "The Story So Far" `!lore` adds beside
  // it) keeps the stored truths, as the dialog's empty save does.
  const content = page.text?.content ?? "";
  if (!holdsTruths(content)) return;

  try {
    await recordSystemTruths(entry.id, content);
  } catch (err) {
    console.error(`${MODULE_ID} | updateJournalEntryPage: failed to persist the edited truths:`, err);
  }
});
