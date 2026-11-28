// src/ui/settingsPanel.js
// Settings Panel + Move Confirmation Dialog — Starforged Companion module
//
// Exports:
//   SettingsPanelApp        — tabbed ApplicationV2: Safety | Mischief | Narrator | About
//   MoveConfirmDialog       — ApplicationV2 dialog replacing confirmInterpretation() stub
//   registerSettings()      — register game.settings (call from init hook)
//   registerSettingsHooks() — wire X-Card chat hook + Private Lines healing + initial safety sync (call from ready hook)
//   openSettingsPanel()     — public opener
//   confirmInterpretation() — await-able wrapper for MoveConfirmDialog
//   getMischiefDial()       — read dial value (for mischief.js / index.js)
//
// Safety config storage fix:
//   Lines/Veils are stored in game.settings (world/client-scoped).
//   The narrator (formatSafetyContext) reads campaignState.safety.lines / .veils / .privateLines.
//   syncSafetyToCampaignState() bridges the two, called on every write and on ready.

import { playXCard, resumeNarrationAfterXCard, bindXCardCard } from '../context/safety.js';
import { serialiseCampaignStateWrite } from '../multiplayer/campaignStateChain.js';
import { settledWithin, WORLD_WRITE_WAIT_MS } from '../multiplayer/settleWithin.js';
import { pageIsStale } from '../multiplayer/connectionWatch.js';
import { isCanonicalGM } from '../multiplayer/gmGate.js';
import { sessionLastSeenAt } from '../session/lifecycle.js';
import { ELEVENLABS_MODELS } from "../audio/elevenlabs.js";
import { onChatMessageRender } from '../system/chatHooks.js';
import { localizeStat, localizeMeter, localizeMove } from '../system/i18n.js';
import { stakesShown } from '../moves/stakes.js';
import { refusalNote } from '../moves/contracts/obligations.js';
import { registerSpotlightDefaultSetting } from '../narration/spotlightDefault.js';
import { defaultSalienceThreshold } from '../world/salience.js';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const MODULE_ID = 'starforged-companion';

// The About tab's per-browser API keys, by setting (KEYS-NOT-CLEARABLE).
const API_KEY_LABELS = Object.freeze({
  claudeApiKey:     'Claude',
  openRouterApiKey: 'OpenRouter',
  elevenLabsApiKey: 'ElevenLabs',
});

/** The About tab's Clear beside a key field — shown only while a key is stored. */
function clearKeyButton(key, isSet) {
  if (!isSet) return '';
  return `<button type="button" class="settings-btn btn-clear-key" data-action="clearApiKey" data-key="${key}"
                  title="Remove the ${API_KEY_LABELS[key]} API key stored in this browser">Clear</button>`;
}

const DIAL_POSITIONS = [
  {
    value: 'lawful',
    label: 'Lawful',
    description: 'Always interprets the most rules-literal reading of player narration. No misdirection. Confirmations are plain.',
  },
  {
    value: 'balanced',
    label: 'Balanced',
    description: 'Default. Interprets with context and intent. Occasional wry asides when interpretation is ambiguous. No mechanical misdirection.',
  },
  {
    value: 'chaotic',
    label: 'Chaotic',
    description: 'May read subtext over surface text. Asides are openly smug. May choose a mechanically distinct but narratively fitting move when interpretation is genuinely ambiguous.',
  },
];

const SETTING = {
  DIAL:                     'mischiefDial',
  GLOBAL_LINES:             'globalSafetyLines',
  GLOBAL_VEILS:             'globalSafetyVeils',
  PRIVATE_LINES:            'privateLines',         // client-scoped
  NARRATION_ENABLED:        'narrationEnabled',
  NARRATION_MODEL:          'narrationModel',
  NARRATION_PERSPECTIVE:    'narrationPerspective',
  NARRATION_TONE:           'narrationTone',
  NARRATION_LEVITY:         'narrationLevity',
  NARRATION_LENGTH:         'narrationLength',
  NARRATION_INSTRUCTIONS:   'narrationInstructions',
  NARRATION_MAX_TOKENS:     'narrationMaxTokens',
  NARRATOR_CONTEXT_CARDS:   'narratorContextCards',
  NARRATOR_SESSION_SUMMARY: 'narratorSessionSummary',
  NARRATOR_WORLD_SNAPSHOT:  'worldSnapshot',          // read by narration/snapshotEvents.js worldSnapshotEnabled
  NARRATOR_SPOTLIGHT:       'narratorSpotlightRotation',
  VOW_SWEARING_SCENE:       'vowSwearingNarration',
  MISS_STATED_STAKES:       'missPaysStatedStakes',   // stakes.js STAKES_SETTING (read there)
  HOLD_FOR_UPGRADE:         'holdResultForUpgrade',   // heldResult.js HOLD_SETTING (read there)
  // ── Character management ─────────────────────────────────────────────────
  CHRONICLE_AUTO_ENTRY:     'chronicleAutoEntry',
  CHRONICLE_SALIENCE:       'chronicleSalienceThreshold',
  // ── Scene interrogation ──────────────────────────────────────────────────
  SCENE_QUERY_ENABLED:      'sceneQueryEnabled',
  SCENE_RESPONSE_LENGTH:    'sceneResponseLength',
  SCENE_CONTEXT_CARDS:      'sceneContextCards',
  // ── Previously On / recap ────────────────────────────────────────────────
  AUTO_RECAP_ENABLED:       'autoRecapEnabled',
  RECAP_GM_ONLY:            'recapGmOnly',
  // ── World Journal ─────────────────────────────────────────────────────────
  WJ_LORE_IN_CONTEXT:          'loreInContext',
  WJ_THREATS_IN_CONTEXT:       'threatsInContext',
  WJ_FACTION_IN_CONTEXT:       'factionLandscapeInContext',
  WJ_CONTRADICTION_NOTIFY:     'contradictionNotifications',
  WJ_SESSION_LOG_AUTOWRITE:    'sessionLogAutoWrite',
  WJ_LORE_SALIENCE:            'loreSalienceThreshold',
  WJ_THREAT_SALIENCE:          'threatSalienceThreshold',
  // The narrative skeleton (issue #353) — read by src/world/secrets.js.
  WJ_SKELETONS:                'narrativeSkeletons',
  WJ_SKELETON_ROLLS:           'narrativeSkeletonsShowRolls',
  // ── Pacing classifier ────────────────────────────────────────────────────
  PACING_ENABLED:              'pacing.enabled',
  PACING_DENSITY_WINDOW:       'pacing.densityWindow',
  PACING_DIAL_COMBAT:          'pacing.dial.combat',
  PACING_DIAL_INVESTIGATION:   'pacing.dial.investigation',
  PACING_DIAL_EXPLORATION:     'pacing.dial.exploration',
  PACING_DIAL_SOCIAL:          'pacing.dial.social',
  PACING_DIAL_DOWNTIME:        'pacing.dial.downtime',
  // ── Fact continuity ──────────────────────────────────────────────────────
  FC_ENABLED:                  'factContinuity.enabled',
  FC_LEDGER_IN_CONTEXT:        'factContinuity.ledgerInContext',
  FC_MAX_LEDGER_TOKENS:        'factContinuity.maxLedgerTokens',
  FC_CONSISTENCY_CHECK:        'factContinuity.consistencyCheck',
  FC_SCENE_FRAME:              'factContinuity.sceneFrame',
  // ── Fact continuity — ship positioning (§20) ─────────────────────────────
  FC_SHIP_POSITIONING:         'factContinuity.shipPositioning',
  FC_SHIP_AUTO_MOVE:           'factContinuity.shipAutoMoveOnCourse',
  FC_SHIP_TOKEN_ENABLED:       'factContinuity.shipTokenEnabled',
  FC_SHIP_TOKEN_SNAP_RADIUS:   'factContinuity.shipTokenSnapRadius',
  // ── Diagnostics ──────────────────────────────────────────────────────────
  API_TX_LOG:                  'apiTransactionLog.enabled',
};

const PACING_DEFAULTS = {
  combat:        9,
  investigation: 6,
  exploration:   6,
  social:        5,
  downtime:      1,
};

// Per-channel auto-capture floors (lore / threats / chronicle). Ordered least →
// most durable; see src/world/salience.js, which also holds each channel's
// default (defaultSalienceThreshold): "significant" for Lore and Threats, so
// transient scene beats are dropped (findings F15 / F17 / F20 / F21);
// "notable" for the Chronicle.
const SALIENCE_CHOICES = {
  trivial:     'Everything (no filtering)',
  scene:       'Scene and above',
  notable:     'Notable and above',
  significant: 'Significant and above',
  defining:    'Campaign-defining only',
};

// The Narration Max Tokens row's range: from a short narration to the
// models' output ceiling. Default 16000.
const NARRATION_MAX_TOKENS_MIN = 300;
const NARRATION_MAX_TOKENS_MAX = 64000;

// The 5.5 models lead; the earlier ones stay offered, so a world that chose
// one keeps a valid choice. Every call's thinking-off form is per model
// (narration/thinking.js, applied in api-proxy.js).
const NARRATION_MODELS = {
  'claude-sonnet-5-5':          'Sonnet 5.5 (richer narration, recommended)',
  'claude-haiku-5-5':           'Haiku 5.5 (fast, economical)',
  'claude-sonnet-5':            'Sonnet 5',
  'claude-sonnet-4-5-20250929': 'Sonnet 4.5 (previous default)',
  'claude-haiku-4-5-20251001':  'Haiku 4.5',
};

const NARRATION_PERSPECTIVES = {
  auto:          'Auto — second person for solo, third person for multiplayer (recommended)',
  second_person: 'Second person — always "you" regardless of party size',
  third_person:  'Third person — always character names regardless of party size',
};

const NARRATION_TONES = {
  wry:              'Wry — knowing, slightly sardonic, aware of the fiction\'s weight (default)',
  grim_and_grounded:'Grim and grounded — sparse, consequential, Ironsworn-canonical',
  operatic:         'Operatic — heightened stakes, vivid imagery',
  noir:             'Noir — world-weary, shadowed, dry',
  matter_of_fact:   'Matter of fact — mechanical, precise, minimal flourish',
};

// Optional tonal-weight axis layered ON TOP of the Tone above (issue #236).
// `default` is a true no-op (no prompt text); Light/Playful permit ordinary
// life and affection while preserving the chosen Tone's voice.
const NARRATION_LEVITIES = {
  default: 'Default — no tonal adjustment (recommended)',
  light:   'Light — let the fiction breathe: ordinary life, small victories, human texture',
  playful: 'Playful — humour and affectionate, fond detail rather than grim',
};

// ---------------------------------------------------------------------------
// game.settings registration
// ---------------------------------------------------------------------------

export function registerSettings() {
  game.settings.register(MODULE_ID, SETTING.DIAL, {
    name:    'Mischief Dial',
    hint:    'Controls how aggressively the module interprets ambiguous player narration.',
    scope:   'world',
    config:  false,
    type:    String,
    default: 'balanced',
    choices: Object.fromEntries(DIAL_POSITIONS.map(d => [d.value, d.label])),
  });

  game.settings.register(MODULE_ID, SETTING.GLOBAL_LINES, {
    name:    'Global Lines (Hard)',
    hint:    'Hard content limits. Always injected first in every Loremaster context packet.',
    scope:   'world',
    config:  false,
    type:    Array,
    default: [
      'No situations that endanger children. Children may not appear as characters in peril under any circumstances.',
    ],
  });

  game.settings.register(MODULE_ID, SETTING.GLOBAL_VEILS, {
    name:    'Global Veils (Soft)',
    hint:    'Soft content limits. Present in context packet but may be acknowledged rather than strictly excluded.',
    scope:   'world',
    config:  false,
    type:    Array,
    default: [
      'Children as plot-significant characters. Children may exist in the setting but may not drive or feature prominently in storylines.',
    ],
  });

  game.settings.register(MODULE_ID, SETTING.PRIVATE_LINES, {
    name:    'Private Lines',
    hint:    "Personal hard limits. Sent to the GM's client so every narration respects them; never shown to other players.",
    scope:   'client',
    config:  false,
    type:    Array,
    default: [],
  });

  // ── Narrator settings ────────────────────────────────────────────────────

  game.settings.register(MODULE_ID, SETTING.NARRATION_ENABLED, {
    name:    'Narration Enabled',
    hint:    'When enabled, Claude narrates the consequence of each move result as atmospheric prose.',
    scope:   'world',
    config:  false,
    type:    Boolean,
    default: true,
  });

  game.settings.register(MODULE_ID, SETTING.NARRATION_MODEL, {
    name:    'Narration Model',
    hint:    'Claude model used for narration. Sonnet produces richer prose; Haiku is faster and cheaper.',
    scope:   'world',
    config:  false,
    type:    String,
    choices: NARRATION_MODELS,
    default: 'claude-sonnet-5-5',
  });

  game.settings.register(MODULE_ID, SETTING.NARRATION_PERSPECTIVE, {
    name:    'Narration Perspective',
    hint:    'Whether the narrator addresses the player as "you" (solo) or by character name (multiplayer).',
    scope:   'world',
    config:  false,
    type:    String,
    choices: NARRATION_PERSPECTIVES,
    default: 'auto',
  });

  game.settings.register(MODULE_ID, SETTING.NARRATION_TONE, {
    name:    'Narration Tone',
    hint:    'Narrative voice and style of the narrator.',
    scope:   'world',
    config:  false,
    type:    String,
    choices: NARRATION_TONES,
    default: 'wry',
  });

  game.settings.register(MODULE_ID, SETTING.NARRATION_LEVITY, {
    name:    'Narration Levity',
    hint:    'Optional tonal-weight adjustment layered on top of the Tone. Light and Playful permit ordinary life, small victories, and affectionate detail while preserving the chosen Tone\'s voice (e.g. "noir, but lighter"). Default applies no adjustment.',
    scope:   'world',
    config:  false,
    type:    String,
    choices: NARRATION_LEVITIES,
    default: 'default',
  });

  game.settings.register(MODULE_ID, SETTING.NARRATION_LENGTH, {
    name:    'Narration Length',
    hint:    'How long a move or paced narration runs. Each step is about 22 words: 3 is about 65 words, in at most 5 short sentences. Range: 1–6.',
    scope:   'world',
    config:  false,
    type:    Number,
    default: 3,
  });

  game.settings.register(MODULE_ID, SETTING.NARRATION_INSTRUCTIONS, {
    name:    'Custom Narrator Instructions',
    hint:    'Additional instructions injected into the narrator system prompt. Leave blank for defaults.',
    scope:   'world',
    config:  false,
    type:    String,
    default: '',
  });

  game.settings.register(MODULE_ID, SETTING.NARRATION_MAX_TOKENS, {
    name:    'Narration Max Tokens',
    hint:    'Maximum tokens for each narration response. Default 16000 (full model output ceiling).',
    scope:   'world',
    config:  false,
    type:    Number,
    default: 16000,
  });

  game.settings.register(MODULE_ID, SETTING.NARRATOR_CONTEXT_CARDS, {
    name:    'Narrator Context Cards',
    hint:    'How many recent narrator cards feed each paced narration and oracle follow-up as fiction context (a move narration takes the last 4). Higher values give the narrator a longer memory horizon. Range 1–50, default 20. Scene questions use their own Scene Context Cards setting.',
    scope:   'world',
    config:  false,
    type:    Number,
    default: 20,
  });

  // ── Character management settings ─────────────────────────────────────────

  game.settings.register(MODULE_ID, SETTING.CHRONICLE_AUTO_ENTRY, {
    name:    'Chronicle Auto-Entry',
    hint:    'Automatically add a chronicle entry after each narration call.',
    scope:   'world',
    config:  false,
    type:    Boolean,
    default: true,
  });

  game.settings.register(MODULE_ID, SETTING.NARRATOR_SESSION_SUMMARY, {
    name:    'Rolling Session Summary',
    hint:    'Maintain a compressed "story so far" of the current session so the narrator keeps the narrative arc of beats that have scrolled past the context-card horizon. Regenerated from the session\'s narration on a small debounce (≈1.5× the context-card depth) and written to the World Journal Session Log at End Session. Adds an occasional low-cost summarisation call.',
    scope:   'world',
    config:  false,
    type:    Boolean,
    default: true,
  });

  game.settings.register(MODULE_ID, SETTING.NARRATOR_WORLD_SNAPSHOT, {
    name:    'World Snapshot',
    hint:    'Send the narrator the whole world — every sector, recorded person, place and ship, the factions, threats, lore and hidden plans — as one stored snapshot, read from the prompt cache on every narration, with what changed since beside it. A new snapshot is taken at Begin a Session, at !scene start / !scene end and after major events. Off: the narrator is sent only the records each beat names, as before.',
    scope:   'world',
    config:  false,
    type:    Boolean,
    default: true,
  });

  game.settings.register(MODULE_ID, SETTING.NARRATOR_SPOTLIGHT, {
    name:    'Rotating Spotlight',
    hint:    'When a beat ends by inviting action, the narrator turns it toward a specific player character, rotating who it draws in across beats. A suggestion only — never gates play; any player may act at any time. It counts characters, not players: one player running two characters is rotated too. No effect with a single character. Off by default.',
    scope:   'world',
    config:  false,
    type:    Boolean,
    // Off by default (issue #354 P2-07): on, it named a character at the end
    // of most beats — at a table of one player running two characters, the
    // other one nearly every time.
    default: false,
  });

  // Whether the one-time switch-off of a stored Rotating Spotlight "on" has
  // run in this world (issue #354 P2-07) — registered by its own module.
  registerSpotlightDefaultSetting();

  game.settings.register(MODULE_ID, SETTING.VOW_SWEARING_SCENE, {
    name:    'Vow-Swearing Scene',
    hint:    "When a vow is sworn, generate a brief atmospheric scene of the oath being made, grounded in your campaign's Iron truth (how the Ironsworn bind their vows). Honors the global narration toggle.",
    scope:   'world',
    config:  false,
    type:    Boolean,
    default: true,
  });

  game.settings.register(MODULE_ID, SETTING.MISS_STATED_STAKES, {
    name:    'Miss Pays the Stated Stakes',
    hint:    'Before a roll, the Confirm Move dialog says what a hit gets and what a miss costs. On: a miss that pays the price pays that stated cost — the most obvious negative outcome of what was attempted — with any harm, stress or loss it names. Off: the Pay the Price table is rolled, as before. A miss with no stated cost always rolls the table.',
    scope:   'world',
    config:  false,
    type:    Boolean,
    default: true,
  });

  game.settings.register(MODULE_ID, SETTING.HOLD_FOR_UPGRADE, {
    name:    'Ask Before Paying and Narrating',
    hint:    'In free-flow play, when a result can be upgraded — Burn Momentum or an asset\'s Improve Result is offered — its card asks the roller to burn, improve or keep it before its Pay the Price is paid and before it is narrated. Their next line keeps it. Off: the price is paid and the result narrated at once, as before; a burn or an improvement then undoes the price and strikes the narration. Batch Mode rounds always ask before their narration.',
    scope:   'world',
    config:  false,
    type:    Boolean,
    default: true,
  });

  game.settings.register(MODULE_ID, SETTING.CHRONICLE_SALIENCE, {
    name:    'Chronicle Capture Threshold',
    hint:    'Minimum salience for an automatic chronicle entry to be recorded. By default a beat that may echo later is kept (notable and above) and fleeting scene beats are skipped; the player can still add smaller notes by hand. One of: trivial, scene, notable, significant, defining.',
    scope:   'world',
    config:  false,
    type:    String,
    choices: SALIENCE_CHOICES,
    default: defaultSalienceThreshold('chronicle'),
  });

  // ── Scene interrogation settings ──────────────────────────────────────────

  game.settings.register(MODULE_ID, SETTING.SCENE_QUERY_ENABLED, {
    name:    'Scene Interrogation Enabled',
    hint:    'When enabled, messages starting with @scene are routed to the narrator as free-form scene questions.',
    scope:   'world',
    config:  false,
    type:    Boolean,
    default: true,
  });

  game.settings.register(MODULE_ID, SETTING.SCENE_RESPONSE_LENGTH, {
    name:    'Scene Response Length (sentences)',
    hint:    'The most sentences an @scene answer runs to: it gives the fact asked for and stops. Range: 1–4.',
    scope:   'world',
    config:  false,
    type:    Number,
    default: 2,
  });

  game.settings.register(MODULE_ID, SETTING.SCENE_CONTEXT_CARDS, {
    name:    'Scene Context Cards',
    hint:    'Number of recent narration cards included as context for scene interrogation. Range: 1–6.',
    scope:   'world',
    config:  false,
    type:    Number,
    default: 3,
  });

  // ── Previously On / recap ────────────────────────────────────────────────

  // The recap follows the session boundary (End a Session, or four hours with
  // no chat activity — issue #286 C4): it posts when a world load starts a new
  // session. The "Session Gap Threshold (hours)" setting that decided it was
  // retired (issue #342 D6): it set only the recap, not the boundary, so the
  // recap could post mid-session or stay silent at a new one. A world that
  // stored a value keeps it, unread — nothing gets an unregistered setting.
  game.settings.register(MODULE_ID, SETTING.AUTO_RECAP_ENABLED, {
    name:    'Auto Recap at Session Start',
    hint:    'When enabled, a campaign recap is automatically posted to chat when a world load starts a new session (after End a Session, or four hours with no chat activity).',
    scope:   'world',
    config:  false,
    type:    Boolean,
    default: true,
  });

  game.settings.register(MODULE_ID, SETTING.RECAP_GM_ONLY, {
    name:    'Recap GM-Only',
    hint:    'When enabled, only the GM can trigger recap generation via /recap commands.',
    scope:   'world',
    config:  false,
    type:    Boolean,
    default: true,
  });

  // ── World Journal ─────────────────────────────────────────────────────────

  game.settings.register(MODULE_ID, SETTING.WJ_LORE_IN_CONTEXT, {
    name:    'Confirmed Lore in Narrator Context',
    hint:    'When enabled, confirmed World Journal lore is injected into the narrator context as a hard constraint.',
    scope:   'world',
    config:  false,
    type:    Boolean,
    default: true,
  });

  game.settings.register(MODULE_ID, SETTING.WJ_THREATS_IN_CONTEXT, {
    name:    'Active Threats in Narrator Context',
    hint:    'When enabled, active and immediate threats are injected into the narrator context.',
    scope:   'world',
    config:  false,
    type:    Boolean,
    default: true,
  });

  game.settings.register(MODULE_ID, SETTING.WJ_FACTION_IN_CONTEXT, {
    name:    'Faction Landscape in Narrator Context',
    hint:    'When enabled, the faction attitude landscape (up to 3 factions) is injected into the narrator context.',
    scope:   'world',
    config:  false,
    type:    Boolean,
    default: true,
  });

  game.settings.register(MODULE_ID, SETTING.WJ_CONTRADICTION_NOTIFY, {
    name:    'Contradiction Notifications',
    hint:    'When enabled, the GM is notified via chat card when the narrator may have contradicted a confirmed lore entry or an established scene fact. Note: turning this off silences the consistency check\'s review cards too — catches then land only in the Pacing Telemetry journal.',
    scope:   'world',
    config:  false,
    type:    Boolean,
    default: true,
  });

  game.settings.register(MODULE_ID, SETTING.WJ_SESSION_LOG_AUTOWRITE, {
    name:    'Session Log Auto-Write',
    hint:    'When enabled, a session-log page is written automatically at session end.',
    scope:   'world',
    config:  false,
    type:    Boolean,
    default: true,
  });

  game.settings.register(MODULE_ID, SETTING.WJ_LORE_SALIENCE, {
    name:    'Lore Capture Threshold',
    hint:    'Minimum salience for an auto-detected lore entry to be recorded. Conservative by default — transient scene beats are dropped so Lore holds durable world facts. One of: trivial, scene, notable, significant, defining.',
    scope:   'world',
    config:  false,
    type:    String,
    choices: SALIENCE_CHOICES,
    default: defaultSalienceThreshold('lore'),
  });

  game.settings.register(MODULE_ID, SETTING.WJ_SKELETONS, {
    name:    'Narrative Skeletons',
    hint:    'When the story introduces something that carries a mystery, a threat or an arc — a new enemy, a question the characters are meant to answer — the narrator decides what is really true about it, keeps it in the GM-only World Journal — Secrets journal, and plays toward it without stating it. Off: nothing is planned, and existing plans are not shown to the narrator.',
    scope:   'world',
    config:  false,
    type:    Boolean,
    default: true,
  });

  game.settings.register(MODULE_ID, SETTING.WJ_SKELETON_ROLLS, {
    name:    'Show Hidden Oracle Rolls',
    hint:    'The oracle rolls behind a narrative skeleton\'s plan are kept hidden until its truth is revealed, then shown. On: they are shown to the table as soon as the plan is made.',
    scope:   'world',
    config:  false,
    type:    Boolean,
    default: false,
  });

  game.settings.register(MODULE_ID, SETTING.WJ_THREAT_SALIENCE, {
    name:    'Threat Capture Threshold',
    hint:    'Minimum salience for an auto-detected threat to be recorded. Conservative by default — scene-level complications are dropped so Threats holds campaign-level dangers. One of: trivial, scene, notable, significant, defining.',
    scope:   'world',
    config:  false,
    type:    String,
    choices: SALIENCE_CHOICES,
    default: defaultSalienceThreshold('threats'),
  });

  // ── Pacing classifier ────────────────────────────────────────────────────

  game.settings.register(MODULE_ID, SETTING.PACING_ENABLED, {
    name:    'Pacing Classifier Enabled',
    hint:    'Master switch. When enabled, the line reader (Claude Sonnet 5.5) reads undecorated chat input and the dials decide whether it triggers a move, is handled as narration, or is narrated with an inline move suggestion. When disabled, every input is read as a move.',
    scope:   'world',
    config:  false,
    type:    Boolean,
    default: true,
  });

  game.settings.register(MODULE_ID, SETTING.PACING_DENSITY_WINDOW, {
    name:    'Pacing Density Window',
    hint:    'Number of recent inputs considered for the recent-move-density signal. Higher values smooth pacing, lower values react faster. Range: 3–10.',
    scope:   'world',
    config:  false,
    type:    Number,
    default: 5,
  });

  game.settings.register(MODULE_ID, SETTING.PACING_DIAL_COMBAT, {
    name:    'Pacing Dial — Combat',
    hint:    'How move-leaning combat scenes should be — a fight, and any other immediate physical danger (a fire, a hull breach, a collapse). 10 = almost every input is a move. 0 = almost never.',
    scope:   'world',
    config:  false,
    type:    Number,
    default: PACING_DEFAULTS.combat,
  });

  game.settings.register(MODULE_ID, SETTING.PACING_DIAL_INVESTIGATION, {
    name:    'Pacing Dial — Investigation',
    hint:    'How move-leaning investigation scenes should be. 0–10.',
    scope:   'world',
    config:  false,
    type:    Number,
    default: PACING_DEFAULTS.investigation,
  });

  game.settings.register(MODULE_ID, SETTING.PACING_DIAL_EXPLORATION, {
    name:    'Pacing Dial — Exploration',
    hint:    'How move-leaning exploration scenes should be. 0–10.',
    scope:   'world',
    config:  false,
    type:    Number,
    default: PACING_DEFAULTS.exploration,
  });

  game.settings.register(MODULE_ID, SETTING.PACING_DIAL_SOCIAL, {
    name:    'Pacing Dial — Social',
    hint:    'How move-leaning social scenes should be. Default 5 — pressing a connection on intent or stakes reads as a move; idle chat reads as narrative. 0–10.',
    scope:   'world',
    config:  false,
    type:    Number,
    default: PACING_DEFAULTS.social,
  });

  game.settings.register(MODULE_ID, SETTING.PACING_DIAL_DOWNTIME, {
    name:    'Pacing Dial — Downtime',
    hint:    'How move-leaning downtime scenes should be. Default 1 — downtime is mostly narrative. 0–10.',
    scope:   'world',
    config:  false,
    type:    Number,
    default: PACING_DEFAULTS.downtime,
  });

  // ── Fact continuity — see issue #227 (Fact Continuity) §12 ──────────────

  game.settings.register(MODULE_ID, SETTING.FC_ENABLED, {
    name:    'Fact Continuity Enabled',
    hint:    'Master switch. When enabled, the narrator records scene truths and current state via a structured sidecar, and the active-scene ledger is fed back into subsequent narrator calls.',
    scope:   'world',
    config:  false,
    type:    Boolean,
    default: true,
  });

  game.settings.register(MODULE_ID, SETTING.FC_LEDGER_IN_CONTEXT, {
    name:    'Inject Active-Scene Ledger Into Narrator Context',
    hint:    'When enabled, the narrator system prompt receives a Section 6.5 block listing binding truths and current state for in-scope subjects. Has no effect when Fact Continuity is disabled.',
    scope:   'world',
    config:  false,
    type:    Boolean,
    default: true,
  });

  // "Sidecar Required" (`factContinuity.sidecarRequired`) is retired: nothing
  // read it, and the only thing it could gate — the warning on a narrator reply
  // with no sidecar fence — is a genuine loss that always warns
  // (NARR-SIDECAR-SILENT; "No silent failures"). Whether there is a sidecar at
  // all is FC_ENABLED's (issue #345 AA65). A stored value stays, unread.

  game.settings.register(MODULE_ID, SETTING.FC_MAX_LEDGER_TOKENS, {
    name:    'Max Ledger Tokens',
    hint:    'Cap on the lines of the active-scene ledger block that can be left out: what the narration described, then the standing state, shed oldest first when they exceed it. The scene, what binds and the corrections are never dropped, and do not count against it.',
    scope:   'world',
    config:  false,
    type:    Number,
    default: 400,
  });

  game.settings.register(MODULE_ID, SETTING.FC_CONSISTENCY_CHECK, {
    name:    'Consistency Check',
    hint:    'After every narration, run a Haiku audit pass that checks the prose against the active-scene ledger (frame, truths, retracted facts, state, ship position). High-confidence contradictions surface on the existing GM-only Narrative Review card. Fire-and-forget (~$0.0004 per narration, no added latency); on by default — the only active contradiction defense.',
    scope:   'world',
    config:  false,
    type:    Boolean,
    default: true,
  });

  game.settings.register(MODULE_ID, SETTING.FC_SCENE_FRAME, {
    name:    'Scene Frame',
    hint:    'The narrator maintains a per-scene snapshot — where the scene is set, who is present, what is happening — emitted with every response and injected into every narrator call. Subjects in the frame keep their ledger entries and entity cards in scope even on turns that don\'t name them. Prevents location/premise drift; on by default.',
    scope:   'world',
    config:  false,
    type:    Boolean,
    default: true,
  });

  // Fact-continuity §20 — ship positioning. Four settings gate the full
  // feature: master toggle, the set_a_course auto-update, the sector-
  // Scene Token affordance, and the Token snap radius.
  game.settings.register(MODULE_ID, SETTING.FC_SHIP_POSITIONING, {
    name:    'Ship Positioning',
    hint:    'Track the command vehicle’s position (sector / planet / nearest settlement) and surface it in the narrator’s system prompt. Position updates from `!at`, non-miss `set_a_course`, narrator sidecar, and (when enabled) sector-Scene Token drag.',
    scope:   'world',
    config:  false,
    type:    Boolean,
    default: true,
  });

  game.settings.register(MODULE_ID, SETTING.FC_SHIP_AUTO_MOVE, {
    name:    'Auto-Move Ship on Set a Course',
    hint:    'When enabled, a strong / weak hit on Set a Course or Finish an Expedition updates the command vehicle’s position to the destination named in the player’s narration, and the sector-scene Token moves to match. Disable to force manual `!at` after every travel resolution. Has no effect when Ship Positioning is disabled.',
    scope:   'world',
    config:  false,
    type:    Boolean,
    default: true,
  });

  game.settings.register(MODULE_ID, SETTING.FC_SHIP_TOKEN_ENABLED, {
    name:    'Sector-Scene Ship Token',
    hint:    'Place a Token representing the command vehicle on the sector Scene. With Ship Positioning and Auto-Move Ship on Set a Course on, dragging the Token onto a settlement Note pin fires the same Set a Course pipeline a chat-typed move would, and the Token moves onto the pin on a hit (it stays put on a miss); with either off, the drag simply moves the Token.',
    scope:   'world',
    config:  false,
    type:    Boolean,
    default: true,
  });

  game.settings.register(MODULE_ID, SETTING.FC_SHIP_TOKEN_SNAP_RADIUS, {
    name:    'Ship Token Snap Radius (grid cells)',
    hint:    'How close the Token must come to a settlement Note pin to count as a destination drop. 0 = exact-cell overlap; 2 = forgiving. Default 1.',
    scope:   'world',
    config:  false,
    type:    Number,
    default: 1,
  });

  game.settings.register(MODULE_ID, SETTING.API_TX_LOG, {
    name:    'API Transaction Log',
    hint:    'Record each Anthropic API call (model, input tokens, output tokens) to the "Starforged Companion — API Log" journal entry. GM only.',
    scope:   'world',
    config:  false,
    type:    Boolean,
    default: true,
  });
}

// ---------------------------------------------------------------------------
// Settings helpers — read
// ---------------------------------------------------------------------------

// The Private Channel's master switch — registered by src/private-channel/index.js.
const PRIVATE_CHANNEL_ENABLED = 'privateChannel.enabled';

/** A setting's value, or `fallback` when it is unset or unregistered. */
function readSetting(key, fallback) {
  try { return game.settings.get(MODULE_ID, key) ?? fallback; } catch { return fallback; }
}

function getDial()         { return game.settings.get(MODULE_ID, SETTING.DIAL); }
function getGlobalLines()  { return game.settings.get(MODULE_ID, SETTING.GLOBAL_LINES) ?? []; }
function getGlobalVeils()  { return game.settings.get(MODULE_ID, SETTING.GLOBAL_VEILS) ?? []; }
function getPrivateLines() { return game.settings.get(MODULE_ID, SETTING.PRIVATE_LINES) ?? []; }

// ---------------------------------------------------------------------------
// Narrator settings helpers — read
// ---------------------------------------------------------------------------

function getNarrationEnabled()      { return game.settings.get(MODULE_ID, SETTING.NARRATION_ENABLED)      ?? true; }
function getNarrationModel()        { return game.settings.get(MODULE_ID, SETTING.NARRATION_MODEL)        ?? 'claude-sonnet-5-5'; }
function getNarrationPerspective()  { return game.settings.get(MODULE_ID, SETTING.NARRATION_PERSPECTIVE)  ?? 'auto'; }
function getNarrationTone()         { return game.settings.get(MODULE_ID, SETTING.NARRATION_TONE)         ?? 'wry'; }
function getNarrationLevity()       { return game.settings.get(MODULE_ID, SETTING.NARRATION_LEVITY)       ?? 'default'; }
function getNarrationLength()       { return game.settings.get(MODULE_ID, SETTING.NARRATION_LENGTH)       ?? 3; }
function getNarrationInstructions() { return game.settings.get(MODULE_ID, SETTING.NARRATION_INSTRUCTIONS) ?? ''; }
function getNarrationMaxTokens()    { return game.settings.get(MODULE_ID, SETTING.NARRATION_MAX_TOKENS)   ?? 16000; }
export function getNarratorContextCards() {
  const v = Number(game.settings.get(MODULE_ID, SETTING.NARRATOR_CONTEXT_CARDS));
  if (!Number.isFinite(v)) return 20;
  return Math.max(1, Math.min(50, Math.round(v)));
}

function getNarratorSessionSummary() {
  return game.settings.get(MODULE_ID, SETTING.NARRATOR_SESSION_SUMMARY) ?? true;
}

function getNarratorSpotlight() {
  return game.settings.get(MODULE_ID, SETTING.NARRATOR_SPOTLIGHT) ?? false;
}

function getVowSwearingScene() {
  return game.settings.get(MODULE_ID, SETTING.VOW_SWEARING_SCENE) ?? true;
}

// ── Previously On / recap ────────────────────────────────────────────────
function getAutoRecapEnabled() { return game.settings.get(MODULE_ID, SETTING.AUTO_RECAP_ENABLED) ?? true; }
function getRecapGmOnly()      { return game.settings.get(MODULE_ID, SETTING.RECAP_GM_ONLY)      ?? true; }

// ── Pacing classifier ────────────────────────────────────────────────────
function getPacingEnabled()       { return game.settings.get(MODULE_ID, SETTING.PACING_ENABLED) ?? true; }
function getPacingDensityWindow() { return game.settings.get(MODULE_ID, SETTING.PACING_DENSITY_WINDOW) ?? 5; }
function getPacingDials() {
  return {
    combat:        game.settings.get(MODULE_ID, SETTING.PACING_DIAL_COMBAT)        ?? PACING_DEFAULTS.combat,
    investigation: game.settings.get(MODULE_ID, SETTING.PACING_DIAL_INVESTIGATION) ?? PACING_DEFAULTS.investigation,
    exploration:   game.settings.get(MODULE_ID, SETTING.PACING_DIAL_EXPLORATION)   ?? PACING_DEFAULTS.exploration,
    social:        game.settings.get(MODULE_ID, SETTING.PACING_DIAL_SOCIAL)        ?? PACING_DEFAULTS.social,
    downtime:      game.settings.get(MODULE_ID, SETTING.PACING_DIAL_DOWNTIME)      ?? PACING_DEFAULTS.downtime,
  };
}

// ── Fact continuity ──────────────────────────────────────────────────────
export function getFactContinuityEnabled()        { return game.settings.get(MODULE_ID, SETTING.FC_ENABLED)             ?? true; }
export function getFactContinuityLedgerInContext(){ return game.settings.get(MODULE_ID, SETTING.FC_LEDGER_IN_CONTEXT)   ?? true; }
export function getFactContinuityMaxLedgerTokens(){ return game.settings.get(MODULE_ID, SETTING.FC_MAX_LEDGER_TOKENS)   ?? 400; }
export function getFactContinuityConsistencyCheck(){ return game.settings.get(MODULE_ID, SETTING.FC_CONSISTENCY_CHECK)  ?? true; }
export function getFactContinuitySceneFrame()      { return game.settings.get(MODULE_ID, SETTING.FC_SCENE_FRAME)        ?? true; }

// Ship positioning (§20) — feature-gated via a master toggle plus three
// per-trigger toggles. All four default to "on" so a fresh world that
// upgrades to this version gets the full experience without configuration.
// Reads tolerate the settings being unregistered (unit tests, early init).
export function getShipPositioningEnabled() {
  try { return game.settings.get(MODULE_ID, SETTING.FC_SHIP_POSITIONING) !== false; } catch { return true; }
}
export function getShipAutoMoveOnCourse() {
  try { return game.settings.get(MODULE_ID, SETTING.FC_SHIP_AUTO_MOVE) !== false; } catch { return true; }
}

// ---------------------------------------------------------------------------
// Settings helpers — write (always sync to campaignState after writing)
// ---------------------------------------------------------------------------

async function setDial(val) {
  await game.settings.set(MODULE_ID, SETTING.DIAL, val);
  // Dial doesn't live in campaignState.safety — no sync needed
}

/**
 * The table's Lines and Veils are world settings, written whole from this
 * client's copy. A page whose connection dropped may hold a list without a
 * co-GM's edit made meanwhile and would write it away, so it saves none until
 * it reloads (issue #347 AB19-STALE-CACHE-WRITES).
 */
function refuseSafetyWriteIfStale() {
  if (pageIsStale()) {
    throw new Error("this browser lost its connection to the server and may have missed changes made meanwhile. Reload it (F5), then make the change again.");
  }
}

async function setGlobalLines(arr) {
  refuseSafetyWriteIfStale();
  await game.settings.set(MODULE_ID, SETTING.GLOBAL_LINES, arr);
  await syncSafetyToCampaignState();
}

async function setGlobalVeils(arr) {
  refuseSafetyWriteIfStale();
  await game.settings.set(MODULE_ID, SETTING.GLOBAL_VEILS, arr);
  await syncSafetyToCampaignState();
}

async function setPrivateLines(arr) {
  await game.settings.set(MODULE_ID, SETTING.PRIVATE_LINES, arr);
  await syncSafetyToCampaignState();
}

// This client's Safety-list edits — Lines, Veils and Private Lines — run one
// at a time, each reading its list as stored when its turn comes, once the
// edit ahead of it has landed: its list write and its campaignState sync.
// Two ✕ — or two Adds — inside one round trip each read the list as it was
// before either, and the second write put back the item the first had removed,
// or dropped the one it had added (issue #347 SAFETY-LIST-EDITS-ONE-ROUND-TRIP).
// An edit whose write is never answered is waited on for at most
// WORLD_WRITE_WAIT_MS, then warned past.
let _safetyEdits = Promise.resolve();

/**
 * Run a Safety-list edit after this client's edits ahead of it. `edit` reads
 * its list itself, at its turn. A refused or failed edit is reported to its
 * user — the list stays as it was — and rejects, as the edit did before; the
 * next edit runs either way.
 *
 * @param {() => Promise<void>} edit
 * @returns {Promise<void>}
 */
function queueSafetyEdit(edit) {
  const run = settledWithin(_safetyEdits, WORLD_WRITE_WAIT_MS, 'a Safety list edit ahead of this one')
    .then(() => edit())
    .catch((err) => {
      ui.notifications?.error?.(`Starforged Companion: the Safety list change was not saved — ${err?.message ?? err}`);
      throw err;
    });
  _safetyEdits = run.then(() => undefined, () => undefined);
  return run;
}

/**
 * Add a Line, Veil or Private Line — appended to the list as stored at the
 * edit's turn (queueSafetyEdit).
 * @param {() => string[]} read — the list as stored
 * @param {(arr: string[]) => Promise<void>} write — its writer (sync included)
 * @param {string} text
 * @returns {Promise<void>}
 */
function addSafetyItem(read, write, text) {
  // A new array: `get` returns the cached setting, which a refused write
  // must leave as it was (issue #321 U58).
  return queueSafetyEdit(() => write([...read(), text]));
}

/**
 * The ✕ beside a Line, Veil or Private Line: remove the item its row shows —
 * the text the button carries (`data-item`), looked up in the list as stored
 * at the edit's turn — never the item at the row's position when the pane was
 * drawn. The pane re-renders only once its own writes have landed, and never
 * for another GM's edit, so a position goes stale under a drawn row: a second
 * press on the same ✕ before the re-render, or a co-GM's pane drawn before
 * another removal, deleted a hard limit nobody chose (issue #347 AB12). An
 * item that is gone already removes nothing. Either way the pane is redrawn to
 * show the list as it is. The pressed ✕ is disabled while its edit waits and
 * writes; a refused write re-enables it, so the press can be retried.
 * @param {{ render: Function }} app — the panel
 * @param {HTMLElement|{ dataset: object }} target — the pressed ✕
 * @param {() => string[]} read — the list as stored
 * @param {(arr: string[]) => Promise<void>} write — its writer (sync included)
 */
async function removeSafetyItem(app, target, read, write) {
  const text = target?.dataset?.item;
  if (typeof text !== 'string' || target.disabled) return;
  target.disabled = true;
  try {
    await queueSafetyEdit(async () => {
      const list = read();
      const at = list.indexOf(text);
      if (at < 0) return;
      // A new array: `get` returns the cached setting, which a refused write
      // must leave as it was (issue #321 U58).
      await write(list.filter((_, i) => i !== at));
    });
  } finally {
    target.disabled = false;
  }
  app.render();
}

// ---------------------------------------------------------------------------
// Safety sync — bridges game.settings → campaignState.safety
// ---------------------------------------------------------------------------

/**
 * Sync the current safety settings into campaignState.safety so that
 * assembler.js / safety.js always have live values.
 *
 * Called automatically after every write to Lines/Veils/PrivateLines,
 * and once from registerSettingsHooks() on the ready hook to initialise.
 *
 * Private Lines are stored in campaignState as an array of
 * { playerId, lines } objects — one entry per player. Each client only
 * updates its own entry; other players' entries are preserved.
 * This matches the shape that safety.js's resolvePrivateLines() expects.
 * An entry another client's write drops is put back by its own user's
 * client (registerPrivateLinesHealing, issue #345 AA35).
 */
async function syncSafetyToCampaignState() {
  // campaignState is world-scoped — only the GM can write it. A non-GM
  // player's Private Lines live in their client-scoped game.settings; the
  // narrator reads safety config from campaignState, so a player's lines are
  // relayed to the canonical GM (SAFETY-PRIVATE-LINES-PLAYER).
  if (!game.user?.isGM) {
    await relayPrivateLinesToGm();
    return;
  }

  try {
    // Read and written at its turn on the client's campaignState write chain
    // (CAMPSTATE-CHAIN-REST).
    await serialiseCampaignStateWrite(() => {
      // Written on a copy, the safety object too: a refused write must leave
      // this client's cached state as it was (issue #321 U58).
      const campaignState = { ...(game.settings.get(MODULE_ID, 'campaignState') ?? {}) };
      campaignState.safety = { ...(campaignState.safety ?? {}) };

      // Global Lines and Veils — GM-controlled, world-scoped
      campaignState.safety.lines = getGlobalLines();
      campaignState.safety.veils = getGlobalVeils();

      // Private Lines — client-scoped, keyed by player ID in campaignState
      // Each player only writes their own entry; others are preserved
      const userId = game.user?.id;
      if (userId) {
        campaignState.safety.privateLines = withPrivateLinesEntry(
          campaignState.safety.privateLines, userId, storedFormOfPrivateLines(getPrivateLines()));
      }

      return game.settings.set(MODULE_ID, 'campaignState', campaignState);
    }, 'safety sync');
  } catch (err) {
    // Non-Foundry context (tests) or settings not yet available
    console.warn(`${MODULE_ID} | syncSafetyToCampaignState: could not sync:`, err.message);
  }
}

/**
 * Player client: send this player's Private Lines to the canonical GM, who
 * writes them into campaignState.safety.privateLines (applyPrivateLinesSync).
 * With no GM connected the sync is deferred — registerSettingsHooks re-runs it
 * when the canonical GM announces its relay is ready (onGmRelayReady) — so no
 * warning toast on every player login.
 */
async function relayPrivateLinesToGm() {
  try {
    const { requestGmAction, hasActiveGM } = await import('../multiplayer/gmRelay.js');
    if (!hasActiveGM()) {
      console.debug(`${MODULE_ID} | Private Lines sync deferred — no GM connected; it re-runs when a GM's relay is ready.`);
      return;
    }
    await requestGmAction('safety.syncPrivateLines', { lines: getPrivateLines() });
  } catch (err) {
    console.warn(`${MODULE_ID} | Private Lines relay failed:`, err?.message ?? err);
  }
}

/**
 * GM-relay handler for `"safety.syncPrivateLines"` (GM_ACTIONS in
 * src/multiplayer/gmRelay.js) — runs on the canonical GM. Replaces the
 * requesting player's entry in campaignState.safety.privateLines; an empty
 * list removes the entry. The player id comes from the relay context, never
 * the payload, so a client can only write its own lines.
 *
 * Runs unqueued, as the X-Card does (gmRelay UNQUEUED_ACTIONS, issue #345
 * D5): queued behind a Claude-calling handler, a line just added was missing
 * from every move narrated meanwhile. Its write is one read-and-set at its
 * turn on the client's campaignState write chain, which orders it against
 * every other write — another player's sync included.
 *
 * @param {{ lines?: string[] }} payload
 * @param {{ requesterId?: string|null }} ctx
 * @returns {Promise<boolean>} true when campaignState was written
 */
export async function applyPrivateLinesSync(payload = {}, ctx = {}) {
  const playerId = ctx?.requesterId;
  if (!playerId) {
    console.warn(`${MODULE_ID} | Private Lines sync: no requesting user — ignored.`);
    return false;
  }
  const lines = storedFormOfPrivateLines(payload?.lines);

  // Written on a copy, the safety object too (issue #321 U58), at its turn on
  // the client's campaignState write chain (CAMPSTATE-CHAIN-REST).
  await serialiseCampaignStateWrite(() => {
    const campaignState = { ...(game.settings.get(MODULE_ID, 'campaignState') ?? {}) };
    campaignState.safety = { ...(campaignState.safety ?? {}) };
    campaignState.safety.privateLines = withPrivateLinesEntry(campaignState.safety.privateLines, playerId, lines);
    return game.settings.set(MODULE_ID, 'campaignState', campaignState);
  }, 'Private Lines');
  return true;
}

/**
 * Private Lines as campaignState stores them: trimmed, non-empty strings of
 * at most 500 characters. Both writers store this form — a GM's own sync and
 * the relay handler — and the healing compares it, so a line the store
 * shortens never reads as dropped (no re-sync loop).
 *
 * @param {*} lines
 * @returns {string[]}
 */
function storedFormOfPrivateLines(lines) {
  return (Array.isArray(lines) ? lines : [])
    .filter(l => typeof l === 'string' && l.trim())
    .map(l => l.trim().slice(0, 500));
}

/**
 * campaignState.safety.privateLines with `userId`'s entry set to `lines`
 * (stored form): every other user's entry kept, and no entry at all for an
 * empty list (no noise in the state).
 */
function withPrivateLinesEntry(privateLines, userId, lines) {
  const others = (Array.isArray(privateLines) ? privateLines : []).filter(e => e?.playerId !== userId);
  return lines.length > 0 ? [...others, { playerId: userId, lines }] : others;
}

/** True when campaignState.safety.privateLines states `userId`'s lines as `lines`: one entry holding exactly them, or none for an empty list. */
function privateLinesEntryHolds(privateLines, userId, lines) {
  const own = (Array.isArray(privateLines) ? privateLines : []).filter(e => e?.playerId === userId);
  if (!lines.length) return own.length === 0;
  return own.length === 1 && Array.isArray(own[0]?.lines)
    && own[0].lines.length === lines.length && own[0].lines.every((l, i) => l === lines[i]);
}

/** True when `campaignState` holds THIS client's own Private Lines as its client setting has them. */
function holdsOwnPrivateLines(campaignState, userId) {
  return privateLinesEntryHolds(campaignState?.safety?.privateLines, userId, storedFormOfPrivateLines(getPrivateLines()));
}

// ---------------------------------------------------------------------------
// Private Lines healing — each user's own client keeps its entry right
// ---------------------------------------------------------------------------

/**
 * Put THIS user's own entry in campaignState.safety.privateLines back
 * whenever a campaignState write leaves it wrong (issue #345 AA35,
 * PRIVATE-LINES-TWO-GM-LOST-UPDATE — the key registries' healing, issue #342
 * Z68, for this list). Every GM writes its own entry from its cached
 * campaignState, keeping the others it can see, at `ready` and on every
 * Lines / Veils / Private Lines edit, and the canonical GM writes each
 * player's relayed lines; the write chain orders writes on one client only.
 * So two writes inside one round trip — two GMs loading at once, a co-GM's
 * sync against a player's relayed lines — each read the list before the
 * other's landed, and the later one dropped the other's entry: that user's
 * hard limits were missing from every narration a GM's client built until
 * their next load or edit, and nobody was told. Every client now hears each
 * campaignState write and re-syncs when the list misstates it — a GM writes
 * its own entry, a player relays its lines to the canonical GM — and only
 * then, so the list converges and the hook cannot loop. A user's client
 * setting is the canonical store; this keeps the stored copy written through.
 * Registered at `ready`, before the load's own sync.
 */
function registerPrivateLinesHealing() {
  Hooks.on('updateSetting', onCampaignStateWritten);
  Hooks.on('createSetting', onCampaignStateWritten);
  // And the global Lines / Veils copy beside them (SAFETY-GLOBAL-LISTS-CROSS-WRITE).
  Hooks.on('updateSetting', onSafetyListsWritten);
  Hooks.on('createSetting', onSafetyListsWritten);
}

/** A world setting landed: when it is campaignState and misstates this user's Private Lines, re-sync them. */
function onCampaignStateWritten(setting) {
  if (setting?.key !== `${MODULE_ID}.campaignState`) return undefined;
  const userId = game.user?.id;
  if (!userId) return undefined;
  try {
    if (holdsOwnPrivateLines(game.settings.get(MODULE_ID, 'campaignState'), userId)) return undefined;
  } catch (err) {
    console.warn(`${MODULE_ID} | Private Lines: could not check this user's stored entry:`, err?.message ?? err);
    return undefined;
  }
  const resync = game.user.isGM ? restoreOwnPrivateLines(userId) : relayPrivateLinesToGm();
  return resync.catch(err =>
    console.warn(`${MODULE_ID} | Private Lines: re-sync after a write that dropped them failed:`, err?.message ?? err));
}

/**
 * GM client: write this GM's own entry onto the store as it is at the write's
 * turn on the client's campaignState write chain — and only when it is still
 * wrong then (this GM's own sync may have been on its way).
 */
function restoreOwnPrivateLines(userId) {
  return serialiseCampaignStateWrite(() => {
    const stored = game.settings.get(MODULE_ID, 'campaignState') ?? {};
    if (holdsOwnPrivateLines(stored, userId)) return undefined;
    const safety = { ...(stored.safety ?? {}) };
    safety.privateLines = withPrivateLinesEntry(safety.privateLines, userId, storedFormOfPrivateLines(getPrivateLines()));
    return game.settings.set(MODULE_ID, 'campaignState', { ...stored, safety });
  }, 'Private Lines restore');
}

/**
 * The global Lines and Veils in campaignState.safety, kept as the world
 * settings have them (SAFETY-GLOBAL-LISTS-CROSS-WRITE — AA35's heal for these
 * lists). Every GM writes them from the settings at `ready` and on each
 * Safety edit (syncSafetyToCampaignState), from its cached campaignState, so a
 * co-GM's write built before a GM's edit landed after it, carrying the old
 * lists, and the narrator read them until the next sync. The settings are
 * the canonical store and every GM shares them; the canonical GM — the one
 * writer, so two GMs never trade writes — puts the stored copy back when a
 * campaignState write, or a list's own setting landing, leaves them apart.
 * Not from a page whose connection dropped: its settings may be stale
 * (issue #347 AB19-STALE-CACHE-WRITES). Fire-and-forget; never throws.
 *
 * @param {Object} setting — the Setting document written
 */
function onSafetyListsWritten(setting) {
  const key = setting?.key;
  if (key !== `${MODULE_ID}.campaignState` && key !== `${MODULE_ID}.${SETTING.GLOBAL_LINES}`
      && key !== `${MODULE_ID}.${SETTING.GLOBAL_VEILS}`) return;
  try {
    if (!game.user?.isGM || !isCanonicalGM() || pageIsStale()) return;
    if (holdsGlobalSafetyLists(game.settings.get(MODULE_ID, 'campaignState'))) return;
  } catch (err) {
    console.warn(`${MODULE_ID} | Lines and Veils: could not check the stored copy:`, err?.message ?? err);
    return;
  }
  serialiseCampaignStateWrite(() => {
    // Only when it is still wrong at this write's turn (a sync may have been on its way).
    const stored = game.settings.get(MODULE_ID, 'campaignState') ?? {};
    if (holdsGlobalSafetyLists(stored)) return undefined;
    const safety = { ...(stored.safety ?? {}), lines: getGlobalLines(), veils: getGlobalVeils() };
    return game.settings.set(MODULE_ID, 'campaignState', { ...stored, safety });
  }, 'Lines and Veils restore').catch(err =>
    console.warn(`${MODULE_ID} | Lines and Veils: re-sync after a write that misstated them failed:`, err?.message ?? err));
}

/**
 * True when campaignState.safety holds the world's global Lines and Veils
 * exactly as their settings do — or holds no safety copy at all: a state
 * never synced is the ready-time sync's (syncSafetyToCampaignState), and a
 * stale write carries the copy its GM had synced.
 */
function holdsGlobalSafetyLists(campaignState) {
  const same = (a, b) => {
    const x = Array.isArray(a) ? a : [];
    const y = Array.isArray(b) ? b : [];
    return x.length === y.length && x.every((v, i) => v === y[i]);
  };
  const safety = campaignState?.safety;
  if (!safety || typeof safety !== 'object') return true;
  return same(safety.lines, getGlobalLines()) && same(safety.veils, getGlobalVeils());
}

// ---------------------------------------------------------------------------
// X-Card hook
// ---------------------------------------------------------------------------

/**
 * Typed X-Card commands, intercepted before the message is created (the
 * `chatMessage` hook fires only on the typing client):
 *   `!x`        — anyone: playXCard() asks the canonical GM to record the
 *                 pause (gmRelay "xcard.activate") and posts the X-Card card.
 *   `!x clear`  — GM only: resumeNarrationAfterXCard(); a player is warned.
 * Exact-match semantics: `!xyz` / `!x foo` pass through untouched.
 *
 * Also binds the X-Card card's GM-only "Resume narration" button on render.
 * Called from registerSettingsHooks() (the `ready` hook in src/index.js).
 */
function registerXCardHook() {
  Hooks.on('chatMessage', (_chatLog, message, _chatData) => {
    const text = String(message ?? '').trim().toLowerCase();

    if (text === '!x') {
      playXCard().catch(err =>
        console.error(`${MODULE_ID} | X-Card: !x failed:`, err));
      return false;
    }

    if (/^!x\s+clear$/.test(text)) {
      resumeNarrationAfterXCard().catch(err =>
        console.error(`${MODULE_ID} | X-Card: !x clear failed:`, err));
      return false;
    }

    return true;
  });

  onChatMessageRender(bindXCardCard);
}

// ---------------------------------------------------------------------------
// ApplicationV2 — Settings Panel
// ---------------------------------------------------------------------------

const { ApplicationV2 } = foundry.applications.api;

export class SettingsPanelApp extends ApplicationV2 {

  static #instance = null;
  #activeTab = 'safety';

  static DEFAULT_OPTIONS = {
    id:      `${MODULE_ID}-settings`,
    classes: [MODULE_ID, 'settings-panel', 'sf-window'],
    tag:     'div',
    window: {
      title:       'Starforged Companion — Settings',
      resizable:   false,
      minimizable: true,
    },
    position: { width: 520, height: 'auto' },
    actions: {
      switchTab:              SettingsPanelApp.#onSwitchTab,
      addLine:                SettingsPanelApp.#onAddLine,
      removeLine:             SettingsPanelApp.#onRemoveLine,
      addVeil:                SettingsPanelApp.#onAddVeil,
      removeVeil:             SettingsPanelApp.#onRemoveVeil,
      addPrivateLine:         SettingsPanelApp.#onAddPrivateLine,
      removePrivateLine:      SettingsPanelApp.#onRemovePrivateLine,
      setDial:                     SettingsPanelApp.#onSetDial,
      saveNarratorSettings:        SettingsPanelApp.#onSaveNarratorSettings,
      savePacingSettings:          SettingsPanelApp.#onSavePacingSettings,
      saveFactContinuitySettings:  SettingsPanelApp.#onSaveFactContinuitySettings,
      saveApiKeys:                 SettingsPanelApp.#onSaveApiKeys,
      clearApiKey:                 SettingsPanelApp.#onClearApiKey,
      saveAudioSettings:           SettingsPanelApp.#onSaveAudioSettings,
      refreshAudioBudget:          SettingsPanelApp.#onRefreshAudioBudget,
    },
  };

  static open() {
    if (!SettingsPanelApp.#instance) {
      SettingsPanelApp.#instance = new SettingsPanelApp();
    }
    SettingsPanelApp.#instance.render({ force: true });
    return SettingsPanelApp.#instance;
  }

  // -----------------------------------------------------------------------
  // Lifecycle
  // -----------------------------------------------------------------------

  async _prepareContext(_options) {
    const campaignState = (() => {
      try { return game.settings.get(MODULE_ID, 'campaignState') ?? {}; }
      catch { return {}; }
    })();

    return {
      activeTab:             this.#activeTab,
      isGM:                  game.user.isGM,
      dial:                  getDial(),
      dialPositions:         DIAL_POSITIONS,
      globalLines:           getGlobalLines(),
      globalVeils:           getGlobalVeils(),
      privateLines:          getPrivateLines(),
      narrationEnabled:      getNarrationEnabled(),
      narrationModel:        getNarrationModel(),
      narrationPerspective:  getNarrationPerspective(),
      narrationTone:         getNarrationTone(),
      narrationLevity:       getNarrationLevity(),
      narrationLength:       getNarrationLength(),
      narrationInstructions: getNarrationInstructions(),
      narrationMaxTokens:    getNarrationMaxTokens(),
      narratorContextCards:  getNarratorContextCards(),
      narratorSessionSummary: getNarratorSessionSummary(),
      worldSnapshot:         readSetting(SETTING.NARRATOR_WORLD_SNAPSHOT, true),
      narratorSpotlight:     getNarratorSpotlight(),
      vowSwearingScene:      getVowSwearingScene(),
      missPaysStatedStakes:  readSetting(SETTING.MISS_STATED_STAKES, true),
      holdResultForUpgrade:  readSetting(SETTING.HOLD_FOR_UPGRADE, true),
      narrationModels:       NARRATION_MODELS,
      narrationPerspectives: NARRATION_PERSPECTIVES,
      narrationTones:        NARRATION_TONES,
      narrationLevities:     NARRATION_LEVITIES,
      autoRecapEnabled:      getAutoRecapEnabled(),
      recapGmOnly:           getRecapGmOnly(),
      // Documented in the help's Settings Reference, registered config:false
      // and rendered nowhere until issue #322 V06.
      sceneQueryEnabled:     readSetting(SETTING.SCENE_QUERY_ENABLED, true),
      sceneResponseLength:   readSetting(SETTING.SCENE_RESPONSE_LENGTH, 2),
      sceneContextCards:     readSetting(SETTING.SCENE_CONTEXT_CARDS, 3),
      // config:false with no row: the API log could be switched off only from
      // the console (issue #326 W78).
      apiTransactionLog:     readSetting(SETTING.API_TX_LOG, true),
      chronicleAutoEntry:    readSetting(SETTING.CHRONICLE_AUTO_ENTRY, true),
      chronicleSalience:     readSetting(SETTING.CHRONICLE_SALIENCE, defaultSalienceThreshold('chronicle')),
      salienceChoices:       SALIENCE_CHOICES,
      worldJournal: {
        privateChannel:             readSetting(PRIVATE_CHANNEL_ENABLED, true),
        loreInContext:              readSetting(SETTING.WJ_LORE_IN_CONTEXT, true),
        threatsInContext:           readSetting(SETTING.WJ_THREATS_IN_CONTEXT, true),
        factionInContext:           readSetting(SETTING.WJ_FACTION_IN_CONTEXT, true),
        contradictionNotifications: readSetting(SETTING.WJ_CONTRADICTION_NOTIFY, true),
        sessionLogAutoWrite:        readSetting(SETTING.WJ_SESSION_LOG_AUTOWRITE, true),
        loreSalience:               readSetting(SETTING.WJ_LORE_SALIENCE, defaultSalienceThreshold('lore')),
        threatSalience:             readSetting(SETTING.WJ_THREAT_SALIENCE, defaultSalienceThreshold('threats')),
        narrativeSkeletons:         readSetting(SETTING.WJ_SKELETONS, true),
        skeletonRollsShown:         readSetting(SETTING.WJ_SKELETON_ROLLS, false),
      },
      pacingEnabled:         getPacingEnabled(),
      pacingDensityWindow:   getPacingDensityWindow(),
      pacingDials:           getPacingDials(),
      pacingSceneOverride:   campaignState?.pacing?.sceneOverride ?? null,
      factContinuity: {
        enabled:           getFactContinuityEnabled(),
        ledgerInContext:   getFactContinuityLedgerInContext(),
        maxLedgerTokens:   getFactContinuityMaxLedgerTokens(),
        consistencyCheck:  getFactContinuityConsistencyCheck(),
        sceneFrame:        getFactContinuitySceneFrame(),
        shipPositioning:     getShipPositioningEnabled(),
        shipAutoMove:        getShipAutoMoveOnCourse(),
        shipTokenEnabled:    readSetting(SETTING.FC_SHIP_TOKEN_ENABLED, true) !== false,
        shipTokenSnapRadius: readSetting(SETTING.FC_SHIP_TOKEN_SNAP_RADIUS, 1),
      },
      sessionNumber:         campaignState.sessionNumber         ?? 0,
      currentSessionId:      campaignState.currentSessionId      ?? '',
      // The mint or the latest chat activity, whichever is later (issue #342 Z01).
      lastSessionTimestamp:  sessionLastSeenAt(campaignState),
      // Populated for every client — all three keys are client-scoped
      // (per-browser BYOK), so a player can manage their own. The render only
      // shows players the keys they use (Claude for the Private Channel,
      // ElevenLabs for audio); OpenRouter image generation stays GM-only.
      apiKeys: {
        claudeKeySet:     !!game.settings.get(MODULE_ID, 'claudeApiKey'),
        openRouterKeySet: !!game.settings.get(MODULE_ID, 'openRouterApiKey'),
        elevenLabsKeySet: !!game.settings.get(MODULE_ID, 'elevenLabsApiKey'),
      },
      audio: {
        enabled:         (() => { try { return game.settings.get(MODULE_ID, 'audio.enabled') === true; } catch { return false; } })(),
        narratorVoiceId: (() => { try { return game.settings.get(MODULE_ID, 'audio.narratorVoiceId') ?? ''; } catch { return ''; } })(),
        npcVoiceId:      (() => { try { return game.settings.get(MODULE_ID, 'audio.npcVoiceId') ?? ''; } catch { return ''; } })(),
        npcVoiceFeminine:  (() => { try { return game.settings.get(MODULE_ID, 'audio.npcVoiceFeminine')  ?? ''; } catch { return ''; } })(),
        npcVoiceMasculine: (() => { try { return game.settings.get(MODULE_ID, 'audio.npcVoiceMasculine') ?? ''; } catch { return ''; } })(),
        npcVoiceNeutral:   (() => { try { return game.settings.get(MODULE_ID, 'audio.npcVoiceNeutral')   ?? ''; } catch { return ''; } })(),
        modelId:         (() => { try { return game.settings.get(MODULE_ID, 'audio.modelId') ?? 'eleven_flash_v2_5'; } catch { return 'eleven_flash_v2_5'; } })(),
        speed:           (() => { try { return Number(game.settings.get(MODULE_ID, 'audio.speed') ?? 1.0); } catch { return 1.0; } })(),
        clientEnabled:   (() => { try { return game.settings.get(MODULE_ID, 'audio.clientEnabled') === true; } catch { return false; } })(),
        autoplay:        (() => { try { return game.settings.get(MODULE_ID, 'audio.autoplay') === true; } catch { return false; } })(),
        volume:          (() => { try { return Number(game.settings.get(MODULE_ID, 'audio.volume') ?? 0.8); } catch { return 0.8; } })(),
      },
    };
  }

  async _renderHTML(context, _options) {
    const tabs = [
      { id: 'safety',   label: 'Safety'   },
      { id: 'mischief', label: 'Mischief' },
      { id: 'narrator', label: 'Narrator' },
      { id: 'audio',    label: 'Audio'    },
      { id: 'about',    label: 'About'    },
    ];

    const tabNav = tabs.map(t => `
      <button class="settings-tab-btn ${t.id === context.activeTab ? 'is-active' : ''}"
              data-action="switchTab" data-tab="${t.id}">
        ${t.label}
      </button>
    `).join('');

    let paneHtml;
    switch (context.activeTab) {
      case 'safety':   paneHtml = this.#renderSafetyPane(context);   break;
      case 'mischief': paneHtml = this.#renderMischiefPane(context); break;
      case 'narrator': paneHtml = this.#renderNarratorPane(context); break;
      case 'audio':    paneHtml = this.#renderAudioPane(context);    break;
      case 'about':    paneHtml = this.#renderAboutPane(context);    break;
    }

    const html = `
      <div class="sf-settings-panel">
        <nav class="settings-tab-nav">${tabNav}</nav>
        <div class="settings-pane">${paneHtml}</div>
      </div>
    `;

    const tmp = document.createElement('div');
    tmp.innerHTML = html.trim();
    return tmp.firstElementChild;
  }

  _replaceHTML(result, content, _options) {
    content.innerHTML = '';
    content.append(result);
  }

  // -----------------------------------------------------------------------
  // Pane renderers
  // -----------------------------------------------------------------------

  #renderSafetyPane(ctx) {
    const renderList = (items, removeAction, addAction, inputName, placeholder, label, description) => `
      <div class="safety-list-block">
        <div class="safety-block-header">
          <strong>${label}</strong>
          <span class="safety-block-desc">${description}</span>
        </div>
        <ul class="safety-item-list">
          ${items.length
            ? items.map((item) => `
              <li class="safety-item">
                <span class="safety-item-text">${escapeAttr(item)}</span>
                ${ctx.isGM || addAction.includes('Private')
                  ? `<button class="settings-btn btn-remove-item" data-action="${removeAction}"
                             data-item="${escapeAttr(item)}" title="Remove">✕</button>`
                  : ''}
              </li>`).join('')
            : '<li class="safety-item safety-item-empty">None set.</li>'
          }
        </ul>
        ${ctx.isGM || addAction.includes('Private') ? `
          <div class="safety-add-row">
            <input class="settings-input" name="${inputName}" type="text"
                   placeholder="${placeholder}" maxlength="200">
            <button class="settings-btn btn-add-item" data-action="${addAction}">Add</button>
          </div>
        ` : '<p class="safety-readonly-note">Set by GM.</p>'}
      </div>
    `;

    const gmNote = ctx.isGM ? '' : `
      <p class="safety-gm-note">
        Global Lines and Veils are set by the GM. Your Private Lines are sent to the GM and never shown to other players &mdash; though they are stored in shared world data a browser console can read.
      </p>
    `;

    return `
      <div class="safety-pane">
        ${gmNote}
        ${renderList(
          ctx.globalLines, 'removeLine', 'addLine', 'newLine',
          'No situations that endanger…',
          'Lines — Hard Limits',
          'Absolute. Content matching a Line will never appear regardless of other settings.',
        )}
        ${renderList(
          ctx.globalVeils, 'removeVeil', 'addVeil', 'newVeil',
          'Children as plot-significant characters…',
          'Veils — Soft Limits',
          'Present in context packets. Content will be redirected, not strictly excluded.',
        )}
        <hr class="safety-divider">
        ${renderList(
          ctx.privateLines, 'removePrivateLine', 'addPrivateLine', 'newPrivateLine',
          'My personal hard limit…',
          'Private Lines — Your personal hard limits',
          "Sent to the GM's client so every narration respects them. Not shown to other players, and the narrator never mentions them.",
        )}
        <div class="safety-xcard-note">
          <strong>X-Card:</strong> Type <code>!x</code> in chat at any time to immediately suppress the current scene.
        </div>
      </div>
    `;
  }

  #renderMischiefPane(ctx) {
    const dialHtml = ctx.dialPositions.map(pos => `
      <label class="dial-option ${pos.value === ctx.dial ? 'is-selected' : ''}"
             data-action="setDial" data-value="${pos.value}"
             role="radio" aria-checked="${pos.value === ctx.dial}" tabindex="0">
        <div class="dial-option-header">
          <span class="dial-radio ${pos.value === ctx.dial ? 'is-checked' : ''}"></span>
          <span class="dial-label">${pos.label}</span>
          ${pos.value === ctx.dial ? '<span class="dial-current-badge">Current</span>' : ''}
        </div>
        <p class="dial-description">${pos.description}</p>
      </label>
    `).join('');

    const gmNote = ctx.isGM ? '' : `
      <p class="dial-player-note">Mischief and pacing are controlled by the GM.</p>
    `;

    const dis = ctx.isGM ? '' : 'disabled';
    const dials = ctx.pacingDials ?? {};
    const dialRow = (name, label, value) => `
      <div class="pacing-dial-row">
        <label class="pacing-dial-label" for="sf-pacing-${name}">${label}</label>
        <input class="settings-input pacing-dial-input" id="sf-pacing-${name}"
               name="pacing.dial.${name}" type="number" min="0" max="10" step="1"
               value="${value}" ${dis}>
      </div>
    `;

    const overrideLabel = ctx.pacingSceneOverride?.label
      ? `${ctx.pacingSceneOverride.label} (${ctx.pacingSceneOverride.modifier >= 0 ? '+' : ''}${ctx.pacingSceneOverride.modifier})`
      : 'none';

    return `
      <div class="mischief-pane">
        ${gmNote}
        <h4 class="mischief-section-heading">Mischief Dial</h4>
        <div class="dial-options ${!ctx.isGM ? 'dial-readonly' : ''}">
          ${dialHtml}
        </div>
        <div class="dial-ceiling-note">
          <strong>Note:</strong> Safety configuration is always a hard ceiling on the mischief layer.
          Active Lines and Veils are injected before any mischief is applied, regardless of dial setting.
        </div>

        <hr class="mischief-divider">
        <h4 class="mischief-section-heading">Pacing Classifier</h4>
        <p class="pacing-pane-intro">
          When enabled, a small Claude call (Sonnet 5.5) decides whether each undecorated chat input should
          trigger a move, be handled as pure narration, or end with an inline move suggestion.
          Dials below set how move-leaning each scene type should be on a 0–10 scale.
          <strong>Combat</strong> is a fight and any other immediate physical danger —
          a fire, a hull breach, a collapse.
        </p>
        <div class="pacing-field">
          <label class="pacing-field-label">
            <input type="checkbox" name="pacing.enabled"
                   ${ctx.pacingEnabled ? 'checked' : ''} ${dis}>
            Enable pacing classifier
          </label>
        </div>
        <div class="pacing-dials-grid">
          ${dialRow('combat',        'Combat',        dials.combat        ?? PACING_DEFAULTS.combat)}
          ${dialRow('investigation', 'Investigation', dials.investigation ?? PACING_DEFAULTS.investigation)}
          ${dialRow('exploration',   'Exploration',   dials.exploration   ?? PACING_DEFAULTS.exploration)}
          ${dialRow('social',        'Social',        dials.social        ?? PACING_DEFAULTS.social)}
          ${dialRow('downtime',      'Downtime',      dials.downtime      ?? PACING_DEFAULTS.downtime)}
        </div>
        <div class="pacing-field">
          <label class="pacing-field-label" for="sf-pacing-window">Density window</label>
          <input class="settings-input pacing-dial-input" id="sf-pacing-window"
                 name="pacing.densityWindow" type="number" min="3" max="10" step="1"
                 value="${ctx.pacingDensityWindow ?? 5}" ${dis}>
          <span class="pacing-field-hint">Number of recent inputs considered for pacing recovery. 3–10.</span>
        </div>
        <p class="pacing-override-line">
          <strong>Scene override:</strong> ${overrideLabel}
          <span class="pacing-field-hint">— change with <code>!pace hot</code>, <code>!pace quiet</code>, or <code>!pace clear</code>.</span>
        </p>
        ${ctx.isGM ? `
          <div class="pacing-actions">
            <button class="settings-btn btn-save-pacing" data-action="savePacingSettings">Save Pacing Settings</button>
          </div>
        ` : ''}

        <hr class="mischief-divider">
        <h4 class="mischief-section-heading">Fact Continuity</h4>
        <p class="pacing-pane-intro">
          The narrator records binding scene truths and current state via a structured sidecar
          attached to every response. The active-scene ledger is fed back into subsequent
          narrator calls so established facts stay consistent.
        </p>
        <div class="pacing-field">
          <label class="pacing-field-label">
            <input type="checkbox" name="factContinuity.enabled"
                   ${ctx.factContinuity.enabled ? 'checked' : ''} ${dis}>
            Enable fact continuity
          </label>
        </div>
        <div class="pacing-field">
          <label class="pacing-field-label">
            <input type="checkbox" name="factContinuity.ledgerInContext"
                   ${ctx.factContinuity.ledgerInContext ? 'checked' : ''} ${dis}>
            Inject the active-scene ledger into the narrator system prompt
          </label>
        </div>
        <div class="pacing-field">
          <label class="pacing-field-label" for="sf-fc-max-tokens">Max ledger tokens</label>
          <input class="settings-input pacing-dial-input" id="sf-fc-max-tokens"
                 name="factContinuity.maxLedgerTokens" type="number" min="100" max="2000" step="50"
                 value="${ctx.factContinuity.maxLedgerTokens}" ${dis}>
          <span class="pacing-field-hint">Cap on the Section 6.5 block's lines that can be left out — what the narration described, then the standing state. The scene and what binds are never dropped, and do not count against it.</span>
        </div>
        <div class="pacing-field">
          <label class="pacing-field-label">
            <input type="checkbox" name="factContinuity.sceneFrame"
                   ${ctx.factContinuity.sceneFrame ? 'checked' : ''} ${dis}>
            Scene frame
          </label>
          <span class="pacing-field-hint">The narrator maintains a per-scene snapshot (where / who is present / what is happening) injected into every call. Subjects in the frame stay in scope on turns that don't name them. Prevents location and premise drift.</span>
        </div>
        <div class="pacing-field">
          <label class="pacing-field-label">
            <input type="checkbox" name="factContinuity.consistencyCheck"
                   ${ctx.factContinuity.consistencyCheck ? 'checked' : ''} ${dis}>
            Consistency check
          </label>
          <span class="pacing-field-hint">Two quick Haiku checks on each narration. Before it posts, the narration is read for slips such as a refused move told as done, a fight or a price told before it is chosen, or an oracle's answer contradicted; what it finds is logged to the API Log, and the narration posts as written. After it posts, the prose is audited against the scene frame, binding truths, retracted facts, current state and ship position, and high-confidence contradictions of a truth, a state or a recorded identity surface on the GM Narrative Review card. Both run on the GM's key: a narration made on a player's own key gets neither. About $0.0004 a call; on by default.</span>
        </div>
        <div class="pacing-field">
          <label class="pacing-field-label">
            <input type="checkbox" name="factContinuity.shipPositioning"
                   ${ctx.factContinuity.shipPositioning ? 'checked' : ''} ${dis}>
            Ship positioning
          </label>
          <span class="pacing-field-hint">Track the command vehicle's position (sector / planet / nearest settlement) and give it to the narrator. Updates from !at, a hit on Set a Course or Finish an Expedition, the narrator, and the sector-scene ship token.</span>
        </div>
        <div class="pacing-field">
          <label class="pacing-field-label">
            <input type="checkbox" name="factContinuity.shipAutoMoveOnCourse"
                   ${ctx.factContinuity.shipAutoMove ? 'checked' : ''} ${dis}>
            Auto-move the ship on Set a Course
          </label>
          <span class="pacing-field-hint">A hit on Set a Course or Finish an Expedition moves the ship's record and token to the destination you named. The characters arrive either way. Off: move the ship with !at.</span>
        </div>
        <div class="pacing-field">
          <label class="pacing-field-label">
            <input type="checkbox" name="factContinuity.shipTokenEnabled"
                   ${ctx.factContinuity.shipTokenEnabled ? 'checked' : ''} ${dis}>
            Sector-scene ship token
          </label>
          <span class="pacing-field-hint">Place a token for the command vehicle on each new sector scene. With ship positioning and auto-move on, dropping it on a settlement pin sets a course there.</span>
        </div>
        <div class="pacing-field">
          <label class="pacing-field-label" for="sf-fc-snap-radius">Ship token snap radius (grid cells)</label>
          <input class="settings-input pacing-dial-input" id="sf-fc-snap-radius"
                 name="factContinuity.shipTokenSnapRadius" type="number" min="0" max="5" step="1"
                 value="${ctx.factContinuity.shipTokenSnapRadius}" ${dis}>
          <span class="pacing-field-hint">How close the token must come to a settlement pin to count as a drop on it. 0 = the same cell; default 1.</span>
        </div>
        ${ctx.isGM ? `
          <div class="pacing-actions">
            <button class="settings-btn btn-save-pacing" data-action="saveFactContinuitySettings">Save Fact Continuity Settings</button>
          </div>
        ` : ''}
      </div>
    `;
  }

  #renderNarratorPane(ctx) {
    const renderSelect = (name, value, options, disabled = false) => {
      const opts = Object.entries(options)
        .map(([v, label]) => `<option value="${v}" ${v === value ? 'selected' : ''}>${label}</option>`)
        .join('');
      return `<select class="settings-input" name="${name}" ${disabled ? 'disabled' : ''}>${opts}</select>`;
    };

    const gmOnly = !ctx.isGM;
    const dis    = gmOnly ? 'disabled' : '';

    return `
      <div class="narrator-pane">
        ${gmOnly ? '<p class="safety-gm-note">Narrator settings are controlled by the GM.</p>' : ''}
        <div class="narrator-field">
          <label class="narrator-field-label">
            <input type="checkbox" name="narrationEnabled" ${ctx.narrationEnabled ? 'checked' : ''} ${dis}>
            Enable narration
          </label>
          <span class="narrator-field-hint">When enabled, Claude narrates the consequence of each move as atmospheric prose.</span>
        </div>
        <div class="narrator-field">
          <label class="narrator-field-label">Model</label>
          ${renderSelect('narrationModel', ctx.narrationModel, ctx.narrationModels, gmOnly)}
        </div>
        <div class="narrator-field">
          <label class="narrator-field-label">Perspective</label>
          ${renderSelect('narrationPerspective', ctx.narrationPerspective, ctx.narrationPerspectives, gmOnly)}
        </div>
        <div class="narrator-field">
          <label class="narrator-field-label">Tone</label>
          ${renderSelect('narrationTone', ctx.narrationTone, ctx.narrationTones, gmOnly)}
        </div>
        <div class="narrator-field">
          <label class="narrator-field-label">Levity</label>
          ${renderSelect('narrationLevity', ctx.narrationLevity, ctx.narrationLevities, gmOnly)}
          <span class="narrator-field-hint">Layers on top of Tone. Light/Playful permit ordinary life, small victories, and affectionate detail while keeping the chosen Tone's voice (e.g. "noir, but lighter"). Default makes no change. No effect on recaps.</span>
        </div>
        <div class="narrator-field">
          <label class="narrator-field-label">Length</label>
          <input class="settings-input narrator-number-input" name="narrationLength"
                 type="number" min="1" max="6" value="${ctx.narrationLength}" ${dis}>
          <span class="narrator-field-hint">Move and paced narration. Each step is about 22 words: 3 is about 65 words, in at most 5 short sentences (shorter still with audio narration on). <code>@scene</code> answers use Scene Response Length; recaps, vignettes and other beats set their own length.</span>
        </div>
        <div class="narrator-field">
          <label class="narrator-field-label">Context cards (memory horizon)</label>
          <input class="settings-input narrator-number-input" name="narratorContextCards"
                 type="number" min="1" max="50" value="${ctx.narratorContextCards}" ${dis}>
          <span class="narrator-field-hint">How many recent narrator cards each narration sees as fiction context. Default 20 (full session memory). Range 1–50.</span>
        </div>
        <div class="narrator-field">
          <label class="narrator-field-label">
            <input type="checkbox" name="${SETTING.API_TX_LOG}" ${ctx.apiTransactionLog ? 'checked' : ''} ${dis}>
            API transaction log
          </label>
          <span class="narrator-field-hint">Record each Claude call (model, tokens, latency) to the "Starforged Companion — API Log" journal.</span>
        </div>
        <div class="narrator-field">
          <label class="narrator-field-label">
            <input type="checkbox" name="narratorSessionSummary" ${ctx.narratorSessionSummary ? 'checked' : ''} ${dis}>
            Rolling session summary
          </label>
          <span class="narrator-field-hint">Keep a compressed "story so far" of the session so the narrator remembers the arc of beats older than the context-card horizon. Regenerated on a small debounce and saved to the Session Log at End Session.</span>
        </div>
        <div class="narrator-field">
          <label class="narrator-field-label">
            <input type="checkbox" name="worldSnapshot" ${ctx.worldSnapshot ? 'checked' : ''} ${dis}>
            World snapshot
          </label>
          <span class="narrator-field-hint">Send the narrator the whole world — sectors, people, places, factions, threats, lore and hidden plans — as one stored snapshot it reads from the prompt cache, with what changed since. A new one is taken at Begin a Session, at a scene's start or end, and after major events. Off: only the records each beat names are sent, as before.</span>
        </div>
        <div class="narrator-field">
          <label class="narrator-field-label">
            <input type="checkbox" name="narratorSpotlightRotation" ${ctx.narratorSpotlight ? 'checked' : ''} ${dis}>
            Rotating spotlight (two or more characters)
          </label>
          <span class="narrator-field-hint">When a beat invites action, the narrator turns it toward a specific player character, rotating who it draws in across beats. A nudge to keep everyone involved — never gates play; any player may act at any time. It counts characters, not players: one player running two characters is rotated too. Off by default.</span>
        </div>
        <div class="narrator-field">
          <label class="narrator-field-label">
            <input type="checkbox" name="vowSwearingNarration" ${ctx.vowSwearingScene ? 'checked' : ''} ${dis}>
            Vow-swearing scene
          </label>
          <span class="narrator-field-hint">When a vow is sworn, the narrator paints a brief scene of the oath being made, grounded in your campaign's Iron truth (how the Ironsworn bind their vows).</span>
        </div>
        <div class="narrator-field">
          <label class="narrator-field-label">
            <input type="checkbox" name="missPaysStatedStakes" ${ctx.missPaysStatedStakes ? 'checked' : ''} ${dis}>
            A miss pays the stated stakes
          </label>
          <span class="narrator-field-hint">The Confirm Move dialog says what a hit gets and what a miss costs. On: a miss that pays the price pays that stated cost. Off: the Pay the Price table is rolled.</span>
        </div>
        <div class="narrator-field">
          <label class="narrator-field-label">
            <input type="checkbox" name="holdResultForUpgrade" ${ctx.holdResultForUpgrade ? 'checked' : ''} ${dis}>
            Ask before paying and narrating
          </label>
          <span class="narrator-field-hint">When Burn Momentum or Improve Result is offered, the move card asks the roller to burn, improve or keep the result before its price is paid and before it is narrated; their next line keeps it. Off: paid and narrated at once, and a burn undoes them.</span>
        </div>
        <div class="narrator-field">
          <label class="narrator-field-label">Custom instructions</label>
          <textarea class="settings-input narrator-instructions" name="narrationInstructions"
                    rows="3" maxlength="500" placeholder="Additional instructions for the narrator…"
                    ${dis}>${ctx.narrationInstructions}</textarea>
        </div>
        <div class="narrator-field">
          <label class="narrator-field-label">Narration max tokens</label>
          <input class="settings-input narrator-number-input" name="narrationMaxTokens"
                 type="number" min="${NARRATION_MAX_TOKENS_MIN}" max="${NARRATION_MAX_TOKENS_MAX}" step="100" value="${ctx.narrationMaxTokens}" ${dis}>
          <span class="narrator-field-hint">Hard cap on each narration's output, in tokens. Default 16000 — the length setting shapes the prose; a low cap cuts it off.</span>
        </div>
        <hr class="narrator-divider">
        <h4 class="narrator-section-heading">Scene Interrogation (@scene)</h4>
        <div class="narrator-field">
          <label class="narrator-field-label">
            <input type="checkbox" name="sceneQueryEnabled" ${ctx.sceneQueryEnabled ? 'checked' : ''} ${dis}>
            Enable @scene questions
          </label>
          <span class="narrator-field-hint">A message starting with @scene asks the narrator a question about the story. It answers plainly, with no move, and nothing in the answer is recorded.</span>
        </div>
        <div class="narrator-field">
          <label class="narrator-field-label">Scene response length (sentences)</label>
          <input class="settings-input narrator-number-input" name="sceneResponseLength"
                 type="number" min="1" max="4" value="${ctx.sceneResponseLength}" ${dis}>
          <span class="narrator-field-hint">The most sentences an @scene answer runs to — it gives the fact and stops. Default 2.</span>
        </div>
        <div class="narrator-field">
          <label class="narrator-field-label">Scene context cards</label>
          <input class="settings-input narrator-number-input" name="sceneContextCards"
                 type="number" min="1" max="6" value="${ctx.sceneContextCards}" ${dis}>
          <span class="narrator-field-hint">Recent narration cards each @scene answer sees as context. Default 3.</span>
        </div>
        <hr class="narrator-divider">
        <h4 class="narrator-section-heading">Previously On / Recap</h4>
        <div class="narrator-field">
          <label class="narrator-field-label">
            <input type="checkbox" name="autoRecapEnabled" ${ctx.autoRecapEnabled ? 'checked' : ''} ${dis}>
            Auto recap at session start
          </label>
          <span class="narrator-field-hint">Post a campaign recap to chat automatically when a world load starts a new session — after End a Session, or four hours with no chat activity.</span>
        </div>
        <div class="narrator-field">
          <label class="narrator-field-label">
            <input type="checkbox" name="recapGmOnly" ${ctx.recapGmOnly ? 'checked' : ''} ${dis}>
            GM-only recap commands
          </label>
          <span class="narrator-field-hint">Restrict !recap commands to the GM to prevent API call spam in multiplayer.</span>
        </div>
        <hr class="narrator-divider">
        <h4 class="narrator-section-heading">Character Management</h4>
        <div class="narrator-field">
          <label class="narrator-field-label">
            <input type="checkbox" name="chronicleAutoEntry" ${ctx.chronicleAutoEntry ? 'checked' : ''} ${dis}>
            Auto-write Chronicle entries
          </label>
          <span class="narrator-field-hint">Write a short Chronicle entry after each narrated turn that clears the threshold below.</span>
        </div>
        <div class="narrator-field">
          <label class="narrator-field-label">Chronicle capture threshold</label>
          ${renderSelect('chronicleSalienceThreshold', ctx.chronicleSalience, ctx.salienceChoices, gmOnly)}
        </div>
        <hr class="narrator-divider">
        <h4 class="narrator-section-heading">World Journal</h4>
        <div class="narrator-field">
          <label class="narrator-field-label">
            <input type="checkbox" name="privateChannel.enabled" ${ctx.worldJournal.privateChannel ? 'checked' : ''} ${dis}>
            Private Channel
          </label>
          <span class="narrator-field-hint">The ✦ toolbar button for each player's private narrator conversation. Off hides it for everyone.</span>
        </div>
        <div class="narrator-field">
          <label class="narrator-field-label">
            <input type="checkbox" name="loreInContext" ${ctx.worldJournal.loreInContext ? 'checked' : ''} ${dis}>
            Confirmed lore in narrator context
          </label>
        </div>
        <div class="narrator-field">
          <label class="narrator-field-label">
            <input type="checkbox" name="threatsInContext" ${ctx.worldJournal.threatsInContext ? 'checked' : ''} ${dis}>
            Active threats in narrator context
          </label>
        </div>
        <div class="narrator-field">
          <label class="narrator-field-label">
            <input type="checkbox" name="factionLandscapeInContext" ${ctx.worldJournal.factionInContext ? 'checked' : ''} ${dis}>
            Faction landscape in narrator context
          </label>
        </div>
        <div class="narrator-field">
          <label class="narrator-field-label">
            <input type="checkbox" name="contradictionNotifications" ${ctx.worldJournal.contradictionNotifications ? 'checked' : ''} ${dis}>
            Contradiction notifications
          </label>
          <span class="narrator-field-hint">A chat card when a narration may contradict confirmed lore or an established scene fact. Off silences the consistency check's review cards too.</span>
        </div>
        <div class="narrator-field">
          <label class="narrator-field-label">
            <input type="checkbox" name="sessionLogAutoWrite" ${ctx.worldJournal.sessionLogAutoWrite ? 'checked' : ''} ${dis}>
            Session Log auto-write
          </label>
        </div>
        <div class="narrator-field">
          <label class="narrator-field-label">
            <input type="checkbox" name="narrativeSkeletons" ${ctx.worldJournal.narrativeSkeletons ? 'checked' : ''} ${dis}>
            Narrative skeletons
          </label>
          <span class="narrator-field-hint">The narrator decides what is really true about a new enemy or a question the story poses, keeps it in the GM-only Secrets journal, and plays toward it without stating it.</span>
        </div>
        <div class="narrator-field">
          <label class="narrator-field-label">
            <input type="checkbox" name="narrativeSkeletonsShowRolls" ${ctx.worldJournal.skeletonRollsShown ? 'checked' : ''} ${dis}>
            Show hidden oracle rolls at once
          </label>
          <span class="narrator-field-hint">Off: a plan's oracle rolls are shown to the table when its truth is revealed. On: as soon as the plan is made.</span>
        </div>
        <div class="narrator-field">
          <label class="narrator-field-label">Lore capture threshold</label>
          ${renderSelect('loreSalienceThreshold', ctx.worldJournal.loreSalience, ctx.salienceChoices, gmOnly)}
        </div>
        <div class="narrator-field">
          <label class="narrator-field-label">Threat capture threshold</label>
          ${renderSelect('threatSalienceThreshold', ctx.worldJournal.threatSalience, ctx.salienceChoices, gmOnly)}
        </div>
        ${ctx.isGM ? `
          <div class="narrator-actions">
            <button class="settings-btn btn-save-narrator" data-action="saveNarratorSettings">Save Narrator Settings</button>
          </div>
        ` : ''}
      </div>
    `;
  }

  // -----------------------------------------------------------------------
  // Audio pane — issue #221 (Audio Narration) §5
  //
  // GM section: world-scoped voice/model/speed/master toggle + budget
  // refresh button. Player section: per-client enable / volume / autoplay.
  // -----------------------------------------------------------------------
  #renderAudioPane(ctx = {}) {
    const a = ctx.audio ?? {};
    const escAttr = (s) => String(s ?? '').replace(/"/g, '&quot;').replace(/</g, '&lt;');

    // Single-sourced from audio/elevenlabs.js (2026-07 test-suite review —
    // this was a hardcoded drift mirror of ELEVENLABS_MODELS).
    const MODEL_OPTIONS = ELEVENLABS_MODELS;

    const modelOptionsHtml = MODEL_OPTIONS.map(m => `
      <option value="${escAttr(m.id)}" ${a.modelId === m.id ? 'selected' : ''}>${m.label}</option>
    `).join('');

    const gmBlock = ctx.isGM ? `
      <fieldset class="settings-fieldset">
        <legend>World audio settings (GM)</legend>
        <p class="settings-field-hint">
          These controls are shared across all players. Voice IDs come from your
          ElevenLabs voice library — paste the ID, not the display name.
        </p>
        <div class="settings-field">
          <label class="settings-field-label">
            <input type="checkbox" name="audio.enabled" ${a.enabled ? 'checked' : ''}>
            Enable audio narration for this world
          </label>
        </div>
        <div class="settings-field">
          <label class="settings-field-label" for="sf-audio-narrator-voice">Narrator voice ID</label>
          <input class="settings-input" type="text" id="sf-audio-narrator-voice"
                 name="audio.narratorVoiceId" value="${escAttr(a.narratorVoiceId)}"
                 placeholder="e.g. 21m00Tcm4TlvDq8ikWAM" autocomplete="off" spellcheck="false">
        </div>
        <div class="settings-field">
          <label class="settings-field-label" for="sf-audio-npc-voice">NPC voice ID (default)</label>
          <input class="settings-input" type="text" id="sf-audio-npc-voice"
                 name="audio.npcVoiceId" value="${escAttr(a.npcVoiceId)}"
                 placeholder="e.g. pNInz6obpgDQGcFmaJgB" autocomplete="off" spellcheck="false">
        </div>
        <div class="settings-field">
          <label class="settings-field-label" for="sf-audio-npc-voice-fem">NPC voice — feminine (she/her)</label>
          <input class="settings-input" type="text" id="sf-audio-npc-voice-fem"
                 name="audio.npcVoiceFeminine" value="${escAttr(a.npcVoiceFeminine)}"
                 placeholder="optional — falls back to default NPC voice" autocomplete="off" spellcheck="false">
        </div>
        <div class="settings-field">
          <label class="settings-field-label" for="sf-audio-npc-voice-masc">NPC voice — masculine (he/him)</label>
          <input class="settings-input" type="text" id="sf-audio-npc-voice-masc"
                 name="audio.npcVoiceMasculine" value="${escAttr(a.npcVoiceMasculine)}"
                 placeholder="optional — falls back to default NPC voice" autocomplete="off" spellcheck="false">
        </div>
        <div class="settings-field">
          <label class="settings-field-label" for="sf-audio-npc-voice-neut">NPC voice — neutral (they/them)</label>
          <input class="settings-input" type="text" id="sf-audio-npc-voice-neut"
                 name="audio.npcVoiceNeutral" value="${escAttr(a.npcVoiceNeutral)}"
                 placeholder="optional — falls back to default NPC voice" autocomplete="off" spellcheck="false">
        </div>
        <div class="settings-field">
          <label class="settings-field-label" for="sf-audio-model">Model</label>
          <select class="settings-input" id="sf-audio-model" name="audio.modelId">
            ${modelOptionsHtml}
          </select>
        </div>
        <div class="settings-field">
          <label class="settings-field-label" for="sf-audio-speed">Playback speed: ${Number(a.speed).toFixed(2)}×</label>
          <input class="settings-input" type="range" id="sf-audio-speed"
                 name="audio.speed" min="0.7" max="1.5" step="0.05"
                 value="${escAttr(a.speed)}">
        </div>
        <div class="settings-field">
          <button class="settings-btn" data-action="refreshAudioBudget">
            ⟳ Check ElevenLabs usage
          </button>
          <p class="settings-field-hint">
            Shows characters used / limit in a toast. Read-only; no hard cutoff.
          </p>
        </div>
      </fieldset>
    ` : `
      <p class="safety-readonly-note">
        Voice and model selection are configured by the GM.
      </p>
    `;

    return `
      <div class="audio-pane">
        ${gmBlock}

        <fieldset class="settings-fieldset">
          <legend>Your client</legend>
          <p class="settings-field-hint">
            Each player decides whether audio plays on their own client. The
            ElevenLabs API key is entered in the About tab.
          </p>
          <div class="settings-field">
            <label class="settings-field-label">
              <input type="checkbox" name="audio.clientEnabled"
                     ${a.clientEnabled ? 'checked' : ''}>
              Enable audio narration on this client
            </label>
          </div>
          <div class="settings-field">
            <label class="settings-field-label" for="sf-audio-volume">
              Volume: ${Math.round(Number(a.volume) * 100)}%
            </label>
            <input class="settings-input" type="range" id="sf-audio-volume"
                   name="audio.volume" min="0" max="1" step="0.05"
                   value="${escAttr(a.volume)}">
          </div>
          <div class="settings-field">
            <label class="settings-field-label">
              <input type="checkbox" name="audio.autoplay"
                     ${a.autoplay ? 'checked' : ''}>
              Auto-play narrator audio when a card appears
            </label>
            <p class="settings-field-hint">
              Off by default. Browsers require a user gesture before audio can
              play — the first card after a page load shows a brief
              "click anywhere" overlay.
            </p>
          </div>
        </fieldset>

        <div class="settings-actions">
          <button class="settings-btn" data-action="saveAudioSettings">Save Audio Settings</button>
        </div>
      </div>
    `;
  }

  #renderAboutPane(ctx = {}) {
    const sessionLabel = ctx.sessionNumber
      ? `#${ctx.sessionNumber} — ${ctx.currentSessionId ? ctx.currentSessionId.slice(0, 8) : 'not started'}`
      : 'not started';

    // When the session was last seen live — the mint, then chat activity
    // (src/session/lifecycle.js).
    const sessionLastActive = ctx.lastSessionTimestamp
      ? new Date(ctx.lastSessionTimestamp).toLocaleString()
      : '—';

    return `
      <div class="about-pane">
        <h3 class="about-module-name">Starforged Companion</h3>
        <p class="about-desc">
          Move interpretation, narration, entity tracking, and art generation for Ironsworn: Starforged.
        </p>
        <dl class="about-fields">
          <div class="about-field">
            <dt>Current session</dt>
            <dd>${sessionLabel}</dd>
          </div>
          <div class="about-field">
            <dt>Session last active</dt>
            <dd>${sessionLastActive}</dd>
          </div>
          <div class="about-field">
            <dt>Move AI</dt>
            <dd>claude-sonnet-5-5 (Sonnet 5.5) · reads each line: is it a move, and which · system prompt cached</dd>
          </div>
          <div class="about-field">
            <dt>Narration AI</dt>
            <dd>claude-sonnet-5-5 (Sonnet 5.5) default · configurable in Narrator tab · system prompt cached</dd>
          </div>
          <div class="about-field">
            <dt>Art generation</dt>
            <dd>OpenRouter · FLUX.2 Pro by default · model configurable in module settings</dd>
          </div>
          <div class="about-field">
            <dt>Foundry target</dt>
            <dd>v12 minimum · v13 verified</dd>
          </div>
        </dl>
        <div class="about-api-keys">
          <h3 class="about-section-title">API Keys</h3>
          <p class="about-api-note">
            ${ctx.isGM
              ? `These keys are stored in your browser only and are never sent to
                 Foundry's server or visible to other players.`
              : `Your personal keys — stored in this browser only, never sent to
                 Foundry's server or shared with the GM or other players. The
                 Claude key powers your Private Channel; the ElevenLabs key
                 enables narrator audio on your client.`}
          </p>
          <div class="api-key-field">
            <label class="api-key-label" for="sf-claude-key">
              Claude API Key
              ${ctx.apiKeys.claudeKeySet
                ? '<span class="api-key-status api-key-set">● Set</span>'
                : '<span class="api-key-status api-key-unset">○ Not set</span>'}
            </label>
            <input class="settings-input api-key-input" type="password"
                   id="sf-claude-key" name="claudeApiKey"
                   placeholder="sk-ant-..."
                   autocomplete="off" spellcheck="false">
            ${clearKeyButton('claudeApiKey', ctx.apiKeys.claudeKeySet)}
          </div>
          ${ctx.isGM ? `
            <div class="api-key-field">
              <label class="api-key-label" for="sf-openrouter-key">
                OpenRouter API Key (image generation)
                ${ctx.apiKeys.openRouterKeySet
                  ? '<span class="api-key-status api-key-set">● Set</span>'
                  : '<span class="api-key-status api-key-unset">○ Not set</span>'}
              </label>
              <input class="settings-input api-key-input" type="password"
                     id="sf-openrouter-key" name="openRouterApiKey"
                     placeholder="sk-or-v1-..."
                     autocomplete="off" spellcheck="false">
              ${clearKeyButton('openRouterApiKey', ctx.apiKeys.openRouterKeySet)}
            </div>
          ` : ''}
          <div class="api-key-field">
            <label class="api-key-label" for="sf-elevenlabs-key">
              ElevenLabs API Key (audio narration)
              ${ctx.apiKeys.elevenLabsKeySet
                ? '<span class="api-key-status api-key-set">● Set</span>'
                : '<span class="api-key-status api-key-unset">○ Not set</span>'}
            </label>
            <input class="settings-input api-key-input" type="password"
                   id="sf-elevenlabs-key" name="elevenLabsApiKey"
                   placeholder="sk_..."
                   autocomplete="off" spellcheck="false">
            ${clearKeyButton('elevenLabsApiKey', ctx.apiKeys.elevenLabsKeySet)}
          </div>
          <div class="api-key-actions">
            <button class="settings-btn btn-save-keys" data-action="saveApiKeys">
              Save Keys
            </button>
            <span class="api-key-save-note">
              Leave a field blank to keep the existing value; Clear removes a stored key.
            </span>
          </div>
        </div>
      </div>
    `;
  }

  // -----------------------------------------------------------------------
  // Action handlers (static — bound via DEFAULT_OPTIONS.actions)
  //
  // Each handler records its in-flight promise on `this._lastAction` so that
  // integration tests can await the full async chain after dispatching a real
  // DOM click event. ApplicationV2's action dispatcher invokes handlers
  // fire-and-forget, so without this hook there is no way for a test to wait
  // for multi-step persistence (e.g. game.settings.set + syncSafetyToCampaignState)
  // to settle before re-reading state. On hosted environments like Forge VTT,
  // world-scoped settings writes round-trip to the server and exceed the
  // microtask window the test helper otherwise relies on.
  // -----------------------------------------------------------------------

  static #onSwitchTab(event, target) {
    const work = (async () => {
      this.#activeTab = target.dataset.tab;
      this.render();
    })();
    this._lastAction = work;
    return work;
  }

  static #onSetDial(event, target) {
    const work = (async () => {
      if (!game.user.isGM) return;
      await setDial(target.dataset.value);
      this.render();
    })();
    this._lastAction = work;
    return work;
  }

  static #onAddLine(_event, _target) {
    const work = (async () => {
      if (!game.user.isGM) return;
      const input = this.element.querySelector('[name="newLine"]');
      const text = input?.value.trim();
      if (!text) return;
      await addSafetyItem(getGlobalLines, setGlobalLines, text);   // sync included
      this.render();
    })();
    this._lastAction = work;
    return work;
  }

  static #onRemoveLine(_event, target) {
    const work = (async () => {
      if (!game.user.isGM) return;
      await removeSafetyItem(this, target, getGlobalLines, setGlobalLines);   // sync included
    })();
    this._lastAction = work;
    return work;
  }

  static #onAddVeil(_event, _target) {
    const work = (async () => {
      if (!game.user.isGM) return;
      const input = this.element.querySelector('[name="newVeil"]');
      const text = input?.value.trim();
      if (!text) return;
      await addSafetyItem(getGlobalVeils, setGlobalVeils, text);   // sync included
      this.render();
    })();
    this._lastAction = work;
    return work;
  }

  static #onRemoveVeil(_event, target) {
    const work = (async () => {
      if (!game.user.isGM) return;
      await removeSafetyItem(this, target, getGlobalVeils, setGlobalVeils);   // sync included
    })();
    this._lastAction = work;
    return work;
  }

  static #onAddPrivateLine(_event, _target) {
    const work = (async () => {
      const input = this.element.querySelector('[name="newPrivateLine"]');
      const text = input?.value.trim();
      if (!text) return;
      await addSafetyItem(getPrivateLines, setPrivateLines, text);  // sync included
      this.render();
    })();
    this._lastAction = work;
    return work;
  }

  static #onRemovePrivateLine(_event, target) {
    const work = (async () => {
      await removeSafetyItem(this, target, getPrivateLines, setPrivateLines);  // sync included
    })();
    this._lastAction = work;
    return work;
  }

  static #onSaveNarratorSettings(_event, _target) {
    const work = (async () => {
      if (!game.user.isGM) return;
      const el = this.element;

      const enabled      = el.querySelector('[name="narrationEnabled"]')?.checked ?? true;
      const model        = el.querySelector('[name="narrationModel"]')?.value         ?? 'claude-sonnet-5-5';
      const perspective  = el.querySelector('[name="narrationPerspective"]')?.value   ?? 'auto';
      const tone         = el.querySelector('[name="narrationTone"]')?.value           ?? 'wry';
      const levity       = el.querySelector('[name="narrationLevity"]')?.value          ?? 'default';
      const lengthRaw    = el.querySelector('[name="narrationLength"]')?.value;
      const length       = Math.max(1, Math.min(6, Number(lengthRaw) || 3));
      const contextRaw   = el.querySelector('[name="narratorContextCards"]')?.value;
      const contextCards = Math.max(1, Math.min(50, Number(contextRaw) || 20));
      const sessionSummary = el.querySelector('[name="narratorSessionSummary"]')?.checked ?? true;
      const spotlight    = el.querySelector('[name="narratorSpotlightRotation"]')?.checked ?? false;
      const vowScene     = el.querySelector('[name="vowSwearingNarration"]')?.checked ?? true;
      const instructions = el.querySelector('[name="narrationInstructions"]')?.value.trim() ?? '';

      const autoRecapEnabled = el.querySelector('[name="autoRecapEnabled"]')?.checked ?? true;
      const recapGmOnly      = el.querySelector('[name="recapGmOnly"]')?.checked ?? true;

      // The rows issue #322 V06 added: documented, but nothing could set them.
      const checked = (name, fallback) => el.querySelector(`[name="${name}"]`)?.checked ?? fallback;
      const number  = (name, min, max, fallback) => {
        const n = Math.round(Number(el.querySelector(`[name="${name}"]`)?.value));
        return Number.isFinite(n) && n > 0 ? Math.max(min, Math.min(max, n)) : fallback;
      };
      const salience = (name, channel) => {
        const v = el.querySelector(`[name="${name}"]`)?.value;
        return Object.hasOwn(SALIENCE_CHOICES, v ?? '') ? v : defaultSalienceThreshold(channel);
      };
      const maxTokens = number('narrationMaxTokens', NARRATION_MAX_TOKENS_MIN, NARRATION_MAX_TOKENS_MAX, 16000);

      await Promise.all([
        game.settings.set(MODULE_ID, SETTING.NARRATION_ENABLED,      enabled),
        game.settings.set(MODULE_ID, SETTING.NARRATION_MODEL,        model),
        game.settings.set(MODULE_ID, SETTING.NARRATION_PERSPECTIVE,  perspective),
        game.settings.set(MODULE_ID, SETTING.NARRATION_TONE,         tone),
        game.settings.set(MODULE_ID, SETTING.NARRATION_LEVITY,       levity),
        game.settings.set(MODULE_ID, SETTING.NARRATION_LENGTH,       length),
        game.settings.set(MODULE_ID, SETTING.NARRATOR_CONTEXT_CARDS, contextCards),
        game.settings.set(MODULE_ID, SETTING.NARRATOR_SESSION_SUMMARY, sessionSummary),
        game.settings.set(MODULE_ID, SETTING.NARRATOR_WORLD_SNAPSHOT,  checked('worldSnapshot', true)),
        game.settings.set(MODULE_ID, SETTING.NARRATOR_SPOTLIGHT,       spotlight),
        game.settings.set(MODULE_ID, SETTING.VOW_SWEARING_SCENE,       vowScene),
        game.settings.set(MODULE_ID, SETTING.MISS_STATED_STAKES,       checked('missPaysStatedStakes', true)),
        game.settings.set(MODULE_ID, SETTING.HOLD_FOR_UPGRADE,         checked('holdResultForUpgrade', true)),
        game.settings.set(MODULE_ID, SETTING.NARRATION_INSTRUCTIONS, instructions),
        game.settings.set(MODULE_ID, SETTING.AUTO_RECAP_ENABLED,     autoRecapEnabled),
        game.settings.set(MODULE_ID, SETTING.RECAP_GM_ONLY,          recapGmOnly),
        game.settings.set(MODULE_ID, SETTING.NARRATION_MAX_TOKENS,   maxTokens),
        game.settings.set(MODULE_ID, SETTING.SCENE_QUERY_ENABLED,    checked('sceneQueryEnabled', true)),
        game.settings.set(MODULE_ID, SETTING.API_TX_LOG,             checked(SETTING.API_TX_LOG, true)),
        game.settings.set(MODULE_ID, SETTING.SCENE_RESPONSE_LENGTH,  number('sceneResponseLength', 1, 4, 2)),
        game.settings.set(MODULE_ID, SETTING.SCENE_CONTEXT_CARDS,    number('sceneContextCards', 1, 6, 3)),
        game.settings.set(MODULE_ID, SETTING.CHRONICLE_AUTO_ENTRY,   checked('chronicleAutoEntry', true)),
        game.settings.set(MODULE_ID, SETTING.CHRONICLE_SALIENCE,     salience('chronicleSalienceThreshold', 'chronicle')),
        game.settings.set(MODULE_ID, PRIVATE_CHANNEL_ENABLED,        checked('privateChannel.enabled', true)),
        game.settings.set(MODULE_ID, SETTING.WJ_LORE_IN_CONTEXT,     checked('loreInContext', true)),
        game.settings.set(MODULE_ID, SETTING.WJ_THREATS_IN_CONTEXT,  checked('threatsInContext', true)),
        game.settings.set(MODULE_ID, SETTING.WJ_FACTION_IN_CONTEXT,  checked('factionLandscapeInContext', true)),
        game.settings.set(MODULE_ID, SETTING.WJ_CONTRADICTION_NOTIFY, checked('contradictionNotifications', true)),
        game.settings.set(MODULE_ID, SETTING.WJ_SESSION_LOG_AUTOWRITE, checked('sessionLogAutoWrite', true)),
        game.settings.set(MODULE_ID, SETTING.WJ_LORE_SALIENCE,       salience('loreSalienceThreshold', 'lore')),
        game.settings.set(MODULE_ID, SETTING.WJ_THREAT_SALIENCE,     salience('threatSalienceThreshold', 'threats')),
        game.settings.set(MODULE_ID, SETTING.WJ_SKELETONS,           checked('narrativeSkeletons', true)),
        game.settings.set(MODULE_ID, SETTING.WJ_SKELETON_ROLLS,      checked('narrativeSkeletonsShowRolls', false)),
      ]);

      ui.notifications?.info('Starforged Companion: Narrator settings saved.');
      this.render();
    })();
    this._lastAction = work;
    return work;
  }

  static #onSavePacingSettings(_event, _target) {
    const work = (async () => {
      if (!game.user.isGM) return;
      const el = this.element;

      const enabled = el.querySelector('[name="pacing.enabled"]')?.checked ?? true;
      const windowRaw = el.querySelector('[name="pacing.densityWindow"]')?.value;
      const densityWindow = Math.max(3, Math.min(10, Number(windowRaw) || 5));

      const read = (name, fallback) => {
        const v = Number(el.querySelector(`[name="pacing.dial.${name}"]`)?.value);
        return Math.max(0, Math.min(10, Number.isFinite(v) ? v : fallback));
      };
      const dials = {
        combat:        read('combat',        PACING_DEFAULTS.combat),
        investigation: read('investigation', PACING_DEFAULTS.investigation),
        exploration:   read('exploration',   PACING_DEFAULTS.exploration),
        social:        read('social',        PACING_DEFAULTS.social),
        downtime:      read('downtime',      PACING_DEFAULTS.downtime),
      };

      await Promise.all([
        game.settings.set(MODULE_ID, SETTING.PACING_ENABLED,             enabled),
        game.settings.set(MODULE_ID, SETTING.PACING_DENSITY_WINDOW,      densityWindow),
        game.settings.set(MODULE_ID, SETTING.PACING_DIAL_COMBAT,         dials.combat),
        game.settings.set(MODULE_ID, SETTING.PACING_DIAL_INVESTIGATION,  dials.investigation),
        game.settings.set(MODULE_ID, SETTING.PACING_DIAL_EXPLORATION,    dials.exploration),
        game.settings.set(MODULE_ID, SETTING.PACING_DIAL_SOCIAL,         dials.social),
        game.settings.set(MODULE_ID, SETTING.PACING_DIAL_DOWNTIME,       dials.downtime),
      ]);

      ui.notifications?.info('Starforged Companion: Pacing settings saved.');
      this.render();
    })();
    this._lastAction = work;
    return work;
  }

  static #onSaveFactContinuitySettings(_event, _target) {
    const work = (async () => {
      if (!game.user.isGM) return;
      const el = this.element;

      const enabled          = el.querySelector('[name="factContinuity.enabled"]')?.checked          ?? true;
      const ledgerInContext  = el.querySelector('[name="factContinuity.ledgerInContext"]')?.checked  ?? true;
      const consistencyCheck = el.querySelector('[name="factContinuity.consistencyCheck"]')?.checked ?? false;
      const sceneFrame       = el.querySelector('[name="factContinuity.sceneFrame"]')?.checked       ?? true;
      const maxRaw           = el.querySelector('[name="factContinuity.maxLedgerTokens"]')?.value;
      const maxTokens        = Math.max(100, Math.min(2000, Number(maxRaw) || 400));
      // Ship positioning's four rows (issue #322 V06 — documented, never rendered).
      const shipPositioning  = el.querySelector('[name="factContinuity.shipPositioning"]')?.checked       ?? true;
      const shipAutoMove     = el.querySelector('[name="factContinuity.shipAutoMoveOnCourse"]')?.checked  ?? true;
      const shipToken        = el.querySelector('[name="factContinuity.shipTokenEnabled"]')?.checked      ?? true;
      const snapRaw          = Math.round(Number(el.querySelector('[name="factContinuity.shipTokenSnapRadius"]')?.value));
      const snapRadius       = Number.isFinite(snapRaw) ? Math.max(0, Math.min(5, snapRaw)) : 1;

      await Promise.all([
        game.settings.set(MODULE_ID, SETTING.FC_ENABLED,             enabled),
        game.settings.set(MODULE_ID, SETTING.FC_LEDGER_IN_CONTEXT,   ledgerInContext),
        game.settings.set(MODULE_ID, SETTING.FC_MAX_LEDGER_TOKENS,   maxTokens),
        game.settings.set(MODULE_ID, SETTING.FC_CONSISTENCY_CHECK,   consistencyCheck),
        game.settings.set(MODULE_ID, SETTING.FC_SCENE_FRAME,         sceneFrame),
        game.settings.set(MODULE_ID, SETTING.FC_SHIP_POSITIONING,    shipPositioning),
        game.settings.set(MODULE_ID, SETTING.FC_SHIP_AUTO_MOVE,      shipAutoMove),
        game.settings.set(MODULE_ID, SETTING.FC_SHIP_TOKEN_ENABLED,  shipToken),
        game.settings.set(MODULE_ID, SETTING.FC_SHIP_TOKEN_SNAP_RADIUS, snapRadius),
      ]);

      ui.notifications?.info('Starforged Companion: Fact Continuity settings saved.');
      this.render();
    })();
    this._lastAction = work;
    return work;
  }

  /**
   * The About tab's Clear beside a stored key (known-issues
   * KEYS-NOT-CLEARABLE): the fields render empty and Save Keys writes only a
   * non-empty one, so no module UI could remove a stored Claude, OpenRouter
   * or ElevenLabs key — Y40's "cleared key" branch was reachable only from
   * the console. Clearing writes the empty key, so its `onChange` takes a
   * GM out of the matching key registry as entering one put them in.
   */
  static #onClearApiKey(_event, target) {
    const work = (async () => {
      const key   = target?.dataset?.key;
      const label = API_KEY_LABELS[key];
      if (!label) return;
      // The OpenRouter field is a GM's (it renders for GMs only).
      if (key === 'openRouterApiKey' && !game.user?.isGM) return;
      const confirm = foundry.applications?.api?.DialogV2?.confirm;
      if (typeof confirm === 'function') {
        const ok = await confirm({
          window:  { title: `Clear ${label} API key` },
          content: `<p>Remove the ${label} API key stored in this browser? Enter it again to use it.</p>`,
        });
        if (!ok) return;
      }
      await game.settings.set(MODULE_ID, key, '');
      ui.notifications?.info?.(`Starforged Companion: ${label} API key cleared.`);
      this.render();
    })();
    this._lastAction = work;
    return work;
  }

  static #onSaveApiKeys(_event, _target) {
    const work = (async () => {
      // No GM gate — all three keys are client-scoped (per-browser BYOK), so a
      // player saves their own. Fields not rendered for this client (OpenRouter
      // is GM-only) resolve to null below and are skipped.
      const panel          = this.element;
      const claudeKey      = panel.querySelector('[name="claudeApiKey"]')?.value?.trim();
      const openRouterKey  = panel.querySelector('[name="openRouterApiKey"]')?.value?.trim();
      const elevenLabsKey  = panel.querySelector('[name="elevenLabsApiKey"]')?.value?.trim();

      if (claudeKey) {
        await game.settings.set(MODULE_ID, 'claudeApiKey', claudeKey);
      }
      if (openRouterKey) {
        await game.settings.set(MODULE_ID, 'openRouterApiKey', openRouterKey);
      }
      if (elevenLabsKey) {
        await game.settings.set(MODULE_ID, 'elevenLabsApiKey', elevenLabsKey);
      }

      if (claudeKey || openRouterKey || elevenLabsKey) {
        ui.notifications.info('Starforged Companion: API keys saved.');
      }

      this.render();
    })();
    this._lastAction = work;
    return work;
  }

  // -----------------------------------------------------------------------
  // Audio tab — audio narration settings (issue #221 (Audio Narration) §5).
  // Action handler defined as static private; the audio pane renderer
  // composes the markup based on isGM (world fields hidden for non-GMs).
  // -----------------------------------------------------------------------

  static #onSaveAudioSettings(_event, _target) {
    const work = (async () => {
      const panel = this.element;

      // World-scoped (GM only).
      if (game.user.isGM) {
        const enabled       = !!panel.querySelector('[name="audio.enabled"]')?.checked;
        const narratorVoice = panel.querySelector('[name="audio.narratorVoiceId"]')?.value?.trim();
        const npcVoice      = panel.querySelector('[name="audio.npcVoiceId"]')?.value?.trim();
        const npcVoiceFem   = panel.querySelector('[name="audio.npcVoiceFeminine"]')?.value?.trim()  ?? '';
        const npcVoiceMasc  = panel.querySelector('[name="audio.npcVoiceMasculine"]')?.value?.trim() ?? '';
        const npcVoiceNeut  = panel.querySelector('[name="audio.npcVoiceNeutral"]')?.value?.trim()   ?? '';
        const modelId       = panel.querySelector('[name="audio.modelId"]')?.value?.trim();
        const speed         = Number(panel.querySelector('[name="audio.speed"]')?.value);

        await game.settings.set(MODULE_ID, 'audio.enabled', enabled);
        if (narratorVoice) await game.settings.set(MODULE_ID, 'audio.narratorVoiceId', narratorVoice);
        if (npcVoice)      await game.settings.set(MODULE_ID, 'audio.npcVoiceId',      npcVoice);
        // Pronoun-keyed voices persist even when empty (empty = fall back to default).
        await game.settings.set(MODULE_ID, 'audio.npcVoiceFeminine',  npcVoiceFem);
        await game.settings.set(MODULE_ID, 'audio.npcVoiceMasculine', npcVoiceMasc);
        await game.settings.set(MODULE_ID, 'audio.npcVoiceNeutral',   npcVoiceNeut);
        if (modelId)       await game.settings.set(MODULE_ID, 'audio.modelId',         modelId);
        if (Number.isFinite(speed)) await game.settings.set(MODULE_ID, 'audio.speed', speed);
      }

      // Client-scoped (anyone).
      const clientEnabled = !!panel.querySelector('[name="audio.clientEnabled"]')?.checked;
      const autoplay      = !!panel.querySelector('[name="audio.autoplay"]')?.checked;
      const volume        = Number(panel.querySelector('[name="audio.volume"]')?.value);

      await game.settings.set(MODULE_ID, 'audio.clientEnabled', clientEnabled);
      await game.settings.set(MODULE_ID, 'audio.autoplay',      autoplay);
      if (Number.isFinite(volume)) await game.settings.set(MODULE_ID, 'audio.volume', volume);

      ui.notifications.info('Starforged Companion: Audio settings saved.');
      this.render();
    })();
    this._lastAction = work;
    return work;
  }

  static #onRefreshAudioBudget(_event, _target) {
    const work = (async () => {
      try {
        const { fetchSubscription } = await import('../audio/elevenlabs.js');
        const key = game.settings.get(MODULE_ID, 'elevenLabsApiKey') ?? '';
        if (!key) {
          ui.notifications.warn('Starforged Companion: ElevenLabs key not set.');
          return;
        }
        const { used, limit } = await fetchSubscription(key);
        ui.notifications.info(
          `ElevenLabs usage: ${used.toLocaleString()} / ${limit.toLocaleString()} characters`,
        );
      } catch (err) {
        console.warn(`${MODULE_ID} | audio budget refresh failed:`, err);
        ui.notifications.error('Starforged Companion: Could not read ElevenLabs usage.');
      }
    })();
    this._lastAction = work;
    return work;
  }
}

// ---------------------------------------------------------------------------
// ApplicationV2 — Move Confirmation Dialog
// ---------------------------------------------------------------------------

export class MoveConfirmDialog extends ApplicationV2 {

  #resolve = null;
  #interp  = null;
  #decided = false;
  // A card button's move (or another forced move): there is no line to
  // re-word, so its cancel button reads "Cancel".
  #forced  = false;

  // Most-recently-prompted instance, exposed so callers (and Quench tests)
  // can locate the in-flight dialog without scanning foundry.applications.instances
  // (which is a Map in v13 and unfriendly to Object.values()).
  static #pending = null;
  static get pending() { return MoveConfirmDialog.#pending; }

  // No static `id` — each prompt() creates an instance with a unique id.
  // A singleton id makes ApplicationV2 reuse the prior entry in
  // foundry.applications.instances; the new instance can then inherit a
  // sticky #decided=true from the old close() and the next #onAccept
  // becomes a no-op, hanging the prompt promise.
  static DEFAULT_OPTIONS = {
    classes: [MODULE_ID, 'move-confirm-dialog', 'sf-window'],
    tag:     'div',
    window: {
      title:       'Confirm Move Interpretation',
      resizable:   false,
      minimizable: false,
    },
    position: { width: 440, height: 'auto' },
    actions: {
      accept: MoveConfirmDialog.#onAccept,
      reject: MoveConfirmDialog.#onReject,
      narrate: MoveConfirmDialog.#onNarrate,
    },
  };

  /**
   * Show the dialog for an interpretation and return the player's choice.
   * Awaits the inner render so the instance is fully wired (DOM in place,
   * action handlers bound) before the returned promise can be observed.
   * @param {object} interpretation
   * @param {{ forced?: boolean }} [opts] — a forced move (a card button's)
   * @returns {Promise<boolean|"narrate">} true to roll; false when cancelled
   *   or closed; "narrate" for a typed line that is no move at all — it is
   *   narrated as it stands (issue #354 P2-01; never offered for a forced move)
   */
  static async prompt(interpretation, { forced = false } = {}) {
    const dialog = new MoveConfirmDialog({
      id: `${MODULE_ID}-move-confirm-${foundry.utils.randomID()}`,
    });
    dialog.#interp = interpretation;
    dialog.#forced = forced === true;
    const result = new Promise((resolve) => { dialog.#resolve = resolve; });
    MoveConfirmDialog.#pending = dialog;
    await dialog.render({ force: true });
    return result;
  }

  async _prepareContext(_options) {
    const interp   = this.#interp ?? {};
    const dialLabel = DIAL_POSITIONS.find(d => d.value === getDial())?.label ?? 'Balanced';
    return {
      moveId:          interp.moveId    ?? '—',
      statUsed:        interp.statUsed  ?? '—',
      rationale:       interp.rationale ?? '',
      // What a hit gets and a miss costs, before the roll (issue #353 R1).
      stakes:          interp.stakes ?? null,
      mischiefApplied: !!interp.mischiefApplied,
      mischiefAside:   interp._mischiefAside ?? '',
      applicableAbilities: Array.isArray(interp.applicableAbilities) ? interp.applicableAbilities : [],
      dialLabel,
      forced:          this.#forced,
      // The move gate's soft refusal (overhaul 4, D2): the sheet says the
      // move would change nothing. Accept rolls it at the GM's word.
      softRefusal:     interp.softRefusal?.why ? interp.softRefusal : null,
    };
  }

  async _renderHTML(context, _options) {
    const mischiefBlock = context.mischiefApplied && context.mischiefAside ? `
      <div class="confirm-mischief-aside">
        <span class="mischief-label">Mischief (${context.dialLabel})</span>
        <p class="mischief-aside-text">${escapeAttr(context.mischiefAside)}</p>
      </div>
    ` : '';

    const abilitiesBlock = renderApplicableAbilitiesBlock(context.applicableAbilities, context.statUsed);
    const refusalBlock = context.softRefusal ? `
      <div class="confirm-cannot-make">
        <span class="confirm-field-label">The sheet says</span>
        <p class="confirm-cannot-make-text">${escapeAttr(refusalNote(context.softRefusal))}</p>
        <p class="sf-ability-hint">Accept rolls it anyway, at the GM's word; the move card says so.</p>
      </div>` : '';

    const html = `
      <div class="sf-move-confirm">
        <div class="confirm-move-row">
          <span class="confirm-field-label">Move</span>
          <span class="confirm-field-value confirm-move-id" data-move-id="${escapeAttr(context.moveId)}">${escapeAttr(moveLabel(context.moveId))}</span>
        </div>
        <div class="confirm-move-row">
          <span class="confirm-field-label">Stat</span>
          <span class="confirm-field-value confirm-stat">${escapeAttr(statLabel(context.statUsed))}</span>
        </div>
        <div class="confirm-rationale">
          <span class="confirm-field-label">Interpretation</span>
          <p class="confirm-rationale-text">${escapeAttr(context.rationale)}</p>
        </div>
        ${refusalBlock}
        ${renderStakesBlock(context.stakes)}
        ${mischiefBlock}
        ${abilitiesBlock}
        <div class="confirm-actions">
          <button class="settings-btn btn-accept" data-action="accept">Accept — Roll</button>
          ${context.forced ? '' : `<button class="settings-btn btn-narrate" data-action="narrate" title="This line is not a move: nothing is rolled, and the narrator carries the scene on from it as it stands.">No move — narrate</button>`}
          <button class="settings-btn btn-reject" data-action="reject" title="${context.forced ? 'Nothing is rolled; the button that made this move can be pressed again.' : 'Nothing is rolled; your line goes back in your chat box to re-word and send again.'}">${context.forced ? 'Cancel' : 'Cancel — re-word'}</button>
        </div>
      </div>
    `;

    const tmp = document.createElement('div');
    tmp.innerHTML = html.trim();
    return tmp.firstElementChild;
  }

  _replaceHTML(result, content, _options) {
    content.innerHTML = '';
    content.append(result);
  }

  // Single resolution gate — the first call wins. Prevents close() from
  // clobbering an explicit accept/reject when the framework runs both paths
  // (action handler resolves true, then close() races to resolve false).
  #settle(value) {
    if (this.#decided) return;
    this.#decided = true;
    const r = this.#resolve;
    this.#resolve = null;
    if (MoveConfirmDialog.pending === this) MoveConfirmDialog.#pending = null;
    r?.(value);
  }

  async close(options) {
    // External close (X button, escape, programmatic) is treated as cancel.
    // No-op if the user already accepted or rejected.
    this.#settle(false);
    return super.close(options);
  }

  static async #onAccept(_event, _target) {
    // Sum the adds value from each checked ability before settling so the
    // pipeline can apply them to interpretation.adds. The interpretation
    // object is shared by reference with the caller.
    try {
      const { total, applied, pickedStat, pickedStatAssetId } = readMoveAbilitiesForm(this.element ?? document);
      if (this.#interp) {
        this.#interp.appliedAbilityAdds  = total;
        this.#interp.appliedAbilityKeys  = applied;
        this.#interp.appliedStatReplacement = pickedStat || null;
        // Whose "+its health" / "+integrity" was picked, when two assets
        // offered it (COMPANION-TRIGGER-SWAP-UNCUED).
        this.#interp.appliedStatAssetId = pickedStatAssetId || null;
        // A soft refusal accepted: the GM's word over the sheet's (D2) — the
        // roll's gate passes it, and the move card says so.
        if (this.#interp.softRefusal) this.#interp.gateOverride = true;
      }
    } catch (err) {
      console.warn(`${MODULE_ID} | MoveConfirmDialog: failed to read ability checkboxes:`, err.message);
    }
    this.#settle(true);
    this.close({ animate: false });
  }

  static async #onReject(_event, _target) {
    this.#settle(false);
    this.close({ animate: false });
  }

  // "No move — narrate" (issue #354 P2-01): the line is narrated as it
  // stands. Not offered for a forced move, and never settled as one.
  static async #onNarrate(_event, _target) {
    this.#settle(this.#forced ? false : 'narrate');
    this.close({ animate: false });
  }
}

/**
 * What the confirm form's checked abilities and stat radio chose — the
 * confirm dialog's accept, and a Batch Mode Round window's Confirm (issue
 * #340), read the one form the same way: the checked abilities' adds and
 * keys, and a stat substitution only when the picked radio is one a checked
 * ability offers (unchecking the gating ability turns it off).
 *
 * A radio for one asset's own meter (`stat@assetId` — two companions'
 * "+its health") picks that asset too (`pickedStatAssetId`,
 * COMPANION-TRIGGER-SWAP-UNCUED), only while its ability is checked.
 *
 * @param {ParentNode} root — the element holding the form
 * @returns {{ total: number, applied: string[], pickedStat: string, pickedStatAssetId: string }}
 */
export function readMoveAbilitiesForm(root) {
  const checked = root?.querySelectorAll?.('.sf-applicable-ability-cb:checked') ?? [];
  let total = 0;
  const applied = [];
  const offeredStats = new Set();
  const offeredByAsset = new Set();
  checked.forEach(cb => {
    const n = Number(cb.dataset.adds ?? 0);
    if (Number.isFinite(n) && n > 0) total += n;
    if (cb.dataset.key) applied.push(cb.dataset.key);
    const stat = cb.dataset.statReplacement;
    if (stat) offeredStats.add(stat);
    if (stat && cb.dataset.assetId) offeredByAsset.add(`${stat}@${cb.dataset.assetId}`);
  });
  // Stat substitution — apply only when the selected radio matches one
  // of the offered stats and at least one ability advertising that
  // substitution is currently checked. Otherwise the user has
  // unchecked the gating ability and the substitution must not fire.
  let pickedStat = '';
  let pickedStatAssetId = '';
  const picked = root?.querySelector?.('input[name="sf-stat-sub"]:checked');
  const candidate = String(picked?.value ?? '').trim();
  const at = candidate.indexOf('@');
  if (at > 0) {
    if (offeredByAsset.has(candidate)) {
      pickedStat = candidate.slice(0, at);
      pickedStatAssetId = candidate.slice(at + 1);
    }
  } else if (candidate && offeredStats.has(candidate)) {
    pickedStat = candidate;
  }
  return { total, applied, pickedStat, pickedStatAssetId };
}

/**
 * What the roll is for, before it (issue #353 R1): what a hit gets, and what
 * a miss costs when that is its price (stakes.js stakesShown) — the Confirm
 * dialog's and a Batch Mode round reading's. '' for none.
 *
 * @param {Object|null} stakes — the interpretation's
 * @returns {string}
 */
export function renderStakesBlock(stakes) {
  const shown = stakesShown(stakes);
  if (!shown.length) return '';
  const rows = shown.map(s => (s.kind === 'hit'
    ? `<p class="confirm-stake confirm-stake-hit"><strong>On a hit:</strong> ${escapeAttr(s.text)}</p>`
    : `<p class="confirm-stake confirm-stake-miss"><strong>On a miss:</strong> ${escapeAttr(s.text)}${s.cost ? ` <span class="confirm-stake-cost">(${escapeAttr(s.cost)})</span>` : ''}</p>`)).join('');
  return `<div class="confirm-stakes"><span class="confirm-field-label">At stake</span>${rows}</div>`;
}

/**
 * The confirm form's "Applicable abilities" block — the confirm dialog's,
 * and a Batch Mode Round window's (issue #340): one form, not a copy.
 *
 * @param {Array<Object>} abilities — the reading's applicable abilities
 * @param {string} currentStat — the move's listed stat
 * @returns {string} HTML ('' with no abilities)
 */
export function renderMoveAbilitiesForm(abilities, currentStat) {
  return renderApplicableAbilitiesBlock(abilities, currentStat);
}

/**
 * Build the "Applicable abilities" block shown above the dialog's accept
 * / reject buttons. Each ability gets a checkbox the player can toggle.
 * Pre-checked when the heuristic / Haiku identified a non-zero adds
 * value, since the most common reason an ability surfaces is to add to
 * the roll; player can uncheck if it doesn't apply this turn.
 */
function renderApplicableAbilitiesBlock(abilities, currentStat) {
  if (!Array.isArray(abilities) || abilities.length === 0) return '';
  const items = abilities.map(a => {
    const adds      = Number(a.adds ?? 0);
    const stat      = typeof a.statReplacement === 'string' ? a.statReplacement : '';
    // Pre-check when there's a numeric add, a stat substitution or an effect
    // on the outcome (the pre-roll pass's riders) — concrete mechanical
    // effects the player will almost always want to apply when the ability
    // fires. Unchecked, none of them applies: an unchecked ability's riders
    // do not fire (RIDERS-IGNORE-UNCHECKED).
    const checked   = (adds > 0 || stat || a.hasRiders === true) ? 'checked' : '';
    // An add the text names as a value the sheet holds ("add +heart", "add
    // +its health") shows the number the scanner read for it, and what it is
    // (issue #336 Y22) — there is no adds input to type one (issue #322 V02).
    const from      = adds > 0 && typeof a.addsFrom === 'string' && a.addsFrom ? a.addsFrom : '';
    const addsLabel = adds > 0
      ? `<span class="sf-ability-adds"${from ? ` title="Adds +${escapeAttr(from)}"` : ''}>+${adds}${from ? ` (${escapeAttr(from)})` : ''}</span>`
      : '';
    // An add that costs a weak hit when taken (the Hoverbike's afterburner:
    // "If you do, count a weak hit as a miss") says so beside it; checked, the
    // roll's weak hit is a miss (resolveMove — HOVERBIKE-WEAK-AS-MISS-UNAPPLIED).
    const costLabel = adds > 0 && a.weakHitAsMiss
      ? `<span class="sf-ability-cost" title="Taking this add counts a weak hit as a miss">— a weak hit counts as a miss</span>`
      : '';
    // A swap names its stat as the Stat row does — a meter an asset lets you
    // roll ("+its health" is companion_health) is humanised, never shown raw
    // (issue #345 AA10).
    const subLabel  = stat ? `<span class="sf-ability-stat-sub" title="May substitute the listed stat">↻ +${escapeAttr(statLabel(stat))}</span>` : '';
    const tag       = a.source === 'command_vehicle' ? 'Vehicle' : (a.category || 'Asset');
    const summary   = a.summary ? `<div class="sf-ability-summary">${escapeAttr(a.summary)}</div>` : '';
    const sourceTag = a.detection === 'structured' ? '🔗 explicit' : '✨ inferred';
    return `
      <label class="sf-applicable-ability-row">
        <input type="checkbox" class="sf-applicable-ability-cb"
               data-key="${escapeAttr(a.key)}"
               data-adds="${adds}"
               data-stat-replacement="${escapeAttr(stat)}"
               data-asset-id="${escapeAttr(a.source === 'character' && a.assetId ? a.assetId : '')}"
               ${checked}>
        <span class="sf-ability-name">${escapeAttr(a.assetName)}${a.abilityName ? ` — ${escapeAttr(a.abilityName)}` : ''}</span>
        <span class="sf-ability-tag">[${escapeAttr(tag)}]</span>
        ${addsLabel}
        ${costLabel}
        ${subLabel}
        <span class="sf-ability-detection" title="${sourceTag}">${sourceTag}</span>
        ${summary}
      </label>`;
  }).join('');

  // Build the stat-override block — one radio per unique replacement stat
  // advertised by the ability list, plus a "Keep listed stat" default. A
  // stat two of the character's assets offer as their own meter (two
  // companions' "+its health") gets a radio per asset, naming it: the roll
  // is that one's — with one radio the healthiest was rolled
  // (COMPANION-TRIGGER-SWAP-UNCUED).
  const uniqueStats = Array.from(new Set(
    abilities
      .map(a => (typeof a.statReplacement === 'string' ? a.statReplacement : ''))
      .filter(Boolean),
  ));
  const ownersOf = (stat) => {
    const byAsset = new Map();
    for (const a of abilities) {
      if (a.statReplacement === stat && a.source === 'character' && a.assetId && !byAsset.has(a.assetId)) byAsset.set(a.assetId, a.assetName ?? 'asset');
    }
    return byAsset;
  };
  const statRadios = uniqueStats.flatMap(stat => {
    const owners = ownersOf(stat);
    return owners.size > 1
      ? [...owners].map(([assetId, assetName]) => ({ value: `${stat}@${assetId}`, label: `Substitute +${statLabel(stat)} (${assetName})` }))
      : [{ value: stat, label: `Substitute +${statLabel(stat)}` }];
  });
  const statSubBlock = uniqueStats.length ? `
    <div class="confirm-stat-substitution" data-current-stat="${escapeAttr(currentStat || '')}">
      <span class="confirm-field-label">Stat substitution</span>
      <div class="sf-stat-sub-row">
        <label class="sf-stat-sub-option">
          <input type="radio" name="sf-stat-sub" value="" checked>
          Keep listed (+${escapeAttr(currentStat ? statLabel(currentStat) : '?')})
        </label>
        ${statRadios.map(r => `
          <label class="sf-stat-sub-option">
            <input type="radio" name="sf-stat-sub" value="${escapeAttr(r.value)}">
            ${escapeAttr(r.label)}
          </label>`).join('')}
      </div>
      <p class="sf-ability-hint">Only available when a checked ability allows a stat swap.</p>
    </div>` : '';

  return `
    <div class="confirm-applicable-abilities">
      <span class="confirm-field-label">Applicable abilities</span>
      <div class="sf-ability-list">${items}</div>
      <p class="sf-ability-hint">Uncheck any that don't apply this turn. Checked items add to your roll and apply their effects on the outcome.</p>
      ${statSubBlock}
    </div>`;
}

// Stat / meter slugs the interpreter may return as statUsed (interpreter.js
// statValid). Stats and the three character meters localise through
// src/system/i18n.js; anything else (integrity, companion_health, a future
// slug) is humanised rather than shown raw.
const CONFIRM_STAT_SLUGS  = new Set(['edge', 'heart', 'iron', 'shadow', 'wits']);
const CONFIRM_METER_SLUGS = new Set(['health', 'spirit', 'supply']);

function humaniseSlug(slug) {
  return String(slug ?? '')
    .split('_')
    .filter(Boolean)
    .map(w => w[0].toUpperCase() + w.slice(1))
    .join(' ');
}

/** Localised label for the confirm dialog's Stat row. '—' passes through. */
function statLabel(statUsed) {
  if (!statUsed || statUsed === '—') return '—';
  if (CONFIRM_STAT_SLUGS.has(statUsed))  return localizeStat(statUsed);
  if (CONFIRM_METER_SLUGS.has(statUsed)) return localizeMeter(statUsed);
  return humaniseSlug(statUsed);
}

/** Localised label for the confirm dialog's Move row. '—' passes through. */
function moveLabel(moveId) {
  if (!moveId || moveId === '—') return '—';
  return localizeMove(moveId);
}

function escapeAttr(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export function openSettingsPanel() {
  return SettingsPanelApp.open();
}

/**
 * Show the move confirm dialog and await the choice: true to roll, false when
 * it is cancelled or closed (nothing is rolled — index.js tells the table and
 * hands a card's button back), or "narrate" when a typed line is no move at
 * all and is to be narrated as it stands (issue #354 P2-01).
 *
 * @param {object} interpretation
 * @param {{ forced?: boolean }} [opts] — a forced move: its cancel reads "Cancel"
 * @returns {Promise<boolean|"narrate">}
 */
export async function confirmInterpretation(interpretation, opts = {}) {
  return MoveConfirmDialog.prompt(interpretation, opts);
}

/**
 * Register hooks. Called from index.js ready hook.
 * Also runs the initial safety sync so campaignState.safety is populated
 * from whatever is currently in game.settings before the first move fires.
 */
export function registerSettingsHooks() {
  registerXCardHook();

  // This user's own Private Lines entry, when another client's concurrent
  // write drops it, is put back (issue #345 AA35) — heard from before this
  // load's own sync.
  registerPrivateLinesHealing();

  // Initialise campaignState.safety from current game.settings values.
  // This covers first load and the case where settings existed before this
  // sync mechanism was deployed.
  syncSafetyToCampaignState().catch(err =>
    console.warn(`${MODULE_ID} | Initial safety sync failed:`, err.message)
  );

  // A player whose lines could not reach a GM on load (none connected, or the
  // GM still loading) re-sends them when the canonical GM announces its relay
  // listener is up. GM-pull, not a `userConnected` push: userConnected fires
  // at the START of the GM's page load, before the GM's `ready` hook installs
  // the relay listener, so a re-send from there was always dropped.
  if (!game.user?.isGM) registerPrivateLinesGmPull();
}

/**
 * Player client: answer the canonical GM's relay-ready broadcast
 * (gmRelay.onGmRelayReady) with this player's Private Lines. Simultaneous
 * answers from several players do not race on campaignState.safety.privateLines:
 * each sync's write reads the store at its turn on the GM's campaignState
 * write chain (it runs unqueued, issue #345 D5).
 */
function registerPrivateLinesGmPull() {
  import('../multiplayer/gmRelay.js')
    .then((gmRelay) => {
      if (typeof gmRelay.onGmRelayReady !== 'function') {
        console.error(`${MODULE_ID} | Private Lines: gmRelay.onGmRelayReady is missing — lines will not re-sync when a GM becomes ready.`);
        return;
      }
      gmRelay.onGmRelayReady(() => {
        relayPrivateLinesToGm().catch(err =>
          console.warn(`${MODULE_ID} | Private Lines re-sync on GM ready failed:`, err?.message ?? err));
      });
    })
    .catch(err =>
      console.warn(`${MODULE_ID} | Private Lines: could not register the GM-ready re-sync:`, err?.message ?? err));
}

export { getDial as getMischiefDial };
export { getAutoRecapEnabled, getRecapGmOnly };
