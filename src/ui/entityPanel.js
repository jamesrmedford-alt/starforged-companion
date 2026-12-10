// src/ui/entityPanel.js
// Entity panel — Starforged Companion module
// ApplicationV2 sidebar showing all tracked entities (Connections, Ships,
// Settlements, Factions, Planets) with portrait display, portrait generation /
// regeneration, and a detail view for each entity.
//
// Storage:
//   Entity data  — JournalEntry flags[MODULE_ID][entityType]
//   Art          — ArtAsset records via art/storage.js, indexed by entity.portraitId
//
// Portrait lock (per session decisions):
//   State 0: no portrait        → Generate button shown
//   State 1: portrait, unlocked → Regenerate button shown (one permitted)
//   State 2: portrait, locked   → lock indicator only; no further generation
// Generate / Regenerate show to GMs only: a portrait is generated and stored
// on a GM's client (art/generator.js canKeepPortrait — issue #321 U33).
//
// Output path (Foundry): modules/starforged-companion/src/ui/entityPanel.js

import { generatePortrait, regeneratePortrait, regenerationSpent } from '../art/generator.js';
import { supportsFinalize } from "../entities/finalize.js";
import { loadArtAsset, getDataUri }             from '../art/storage.js';
import { requestGmAction }                      from '../multiplayer/gmRelay.js';
import { serialiseCampaignStateWrite }          from '../multiplayer/campaignStateChain.js';
import {
  getEntityDocument,
  readEntityFlag,
  writeEntityFlag,
  iterEntityDocuments,
  resolveEntityById,
  hasSheetNotes,
  withSheetNotes,
} from '../entities/registry.js';
import { notesAsCardText } from '../narration/narratorPrompt.js';
import { reportSnapshotEvent } from '../narration/snapshotEvents.js';
import { getCommandVehicleAsset } from '../character/actorBridge.js';
import { isNarrationXCarded } from '../context/safety.js';
import { withoutPromotedParagraphs } from '../factContinuity/retractions.js';
import { plannedSubjects } from '../world/secrets.js';
import { offerNewPerson } from '../entities/entityExtractor.js';
import { isRecordWrite } from '../record/events.js';
import { recordPlaceArrival } from '../record/tableSnapshot.js';

/** The GM's "has a plan" marker (issue #353 Phase 4): a sign, no content. */
const PLAN_MARKER = '<span class="sf-plan-marker" title="The narrator holds a hidden plan for this (GM only)">◆</span>';

/** The entity ids a hidden plan is about (secrets.js plannedSubjects). Fail-open. */
function plannedEntityIds() {
  try {
    return plannedSubjects().ids;
  } catch {
    return new Set();
  }
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const MODULE_ID = 'starforged-companion';

const ENTITY_TYPES = {
  connection:  { label: 'Connections',  flag: 'connection',  icon: '⬡' },
  ship:        { label: 'Ships',        flag: 'ship',        icon: '◈' },
  settlement:  { label: 'Settlements',  flag: 'settlement',  icon: '⬟' },
  faction:     { label: 'Factions',     flag: 'faction',     icon: '⬢' },
  planet:      { label: 'Planets',      flag: 'planet',      icon: '◉' },
  location:    { label: 'Locations',    flag: 'location',    icon: '◧' },
  creature:    { label: 'Creatures',    flag: 'creature',    icon: '⬣' },
};

const DETAIL_FIELDS = {
  connection: [
    { key: 'role',        label: 'Role'        },
    { key: 'goal',        label: 'Goal'        },
    { key: 'disposition', label: 'Disposition' },
    { key: 'location',    label: 'Location'    },
    { key: 'notes',       label: 'Notes'       },
  ],
  ship: [
    { key: 'type',      label: 'Type'      },
    { key: 'integrity', label: 'Integrity' },
    { key: 'battered',  label: 'Battered',  bool: true },
    { key: 'cursed',    label: 'Cursed',    bool: true },
    { key: 'notes',     label: 'Notes'     },
  ],
  settlement: [
    { key: 'location',   label: 'Location'   },
    { key: 'population', label: 'Population' },
    { key: 'authority',  label: 'Authority'  },
    { key: 'projects',   label: 'Projects'   },
    { key: 'notes',      label: 'Notes'      },
  ],
  faction: [
    { key: 'type',         label: 'Type'         },
    { key: 'relationship', label: 'Relationship' },
    { key: 'influence',    label: 'Influence'    },
    { key: 'description',  label: 'Description'   },
    { key: 'notes',        label: 'Notes'        },
  ],
  planet: [
    { key: 'type',    label: 'Type'    },
    { key: 'biomes',  label: 'Biomes'  },
    { key: 'peril',   label: 'Peril'   },
    { key: 'feature', label: 'Feature' },
    { key: 'notes',   label: 'Notes'   },
  ],
  location: [
    { key: 'type',        label: 'Type'        },
    { key: 'region',      label: 'Region'      },
    { key: 'status',      label: 'Status'      },
    { key: 'firstLook',   label: 'First look'  },
    { key: 'feature',     label: 'Feature'     },
    { key: 'description', label: 'Description' },
    { key: 'notes',       label: 'Notes'       },
  ],
  creature: [
    { key: 'scale',       label: 'Scale'       },
    { key: 'environment', label: 'Environment' },
    { key: 'form',        label: 'Form'        },
    { key: 'behavior',    label: 'Behavior'    },
    { key: 'rank',        label: 'Rank'        },
    { key: 'description', label: 'Description' },
    { key: 'notes',       label: 'Notes'       },
  ],
};

// ---------------------------------------------------------------------------
// Entity data helpers
// ---------------------------------------------------------------------------

/**
 * Load all entities of every type, with their art assets. Reads through the
 * entity registry so a later phase can flip ship/planet/settlement/location
 * onto Actor documents without touching this loader.
 */
async function loadAllEntities() {
  const campaignState = game.settings.get(MODULE_ID, 'campaignState') ?? {};
  const result = {};

  for (const typeKey of Object.keys(ENTITY_TYPES)) {
    result[typeKey] = [];

    for (const { document, data: stored } of iterEntityDocuments(typeKey)) {
      // The record as the getters give it: an NPC card's pronouns and an NPC's
      // or ship's notes from its sheet (issue #335 Y13, issue #329 X12).
      const data = withSheetNotes(typeKey, document, stored);
      const art = data.portraitId
        ? await loadArtAsset(data.portraitId, campaignState).catch(() => null)
        : null;

      const dataUri = art ? getDataUri(art) : null;

      result[typeKey].push({
        journalId: document.id,
        // Host-document name wins: renaming the Actor in the sidebar is
        // authoritative (v1.7.10 finding #2); the record's denormalised
        // name is the fallback for records mid-create.
        name:      document.name ?? data.name,
        typeKey,
        data,
        art:    art   ? { ...art, dataUri } : null,
      });
    }

    result[typeKey].sort((a, b) => a.name.localeCompare(b.name));
  }

  return result;
}

/**
 * Find a single entity record across all types. `id` is the host document id
 * (journal id today, actor id post-migration for the four migrated types).
 */
async function findEntity(id) {
  const campaignState = game.settings.get(MODULE_ID, 'campaignState') ?? {};
  for (const typeKey of Object.keys(ENTITY_TYPES)) {
    const document = getEntityDocument(typeKey, id);
    if (!document) continue;
    // As the getters give it — the portrait prompt reads an NPC card's
    // pronouns from its sheet (issue #335 Y13).
    const data = withSheetNotes(typeKey, document, readEntityFlag(typeKey, document));
    if (!data) continue;

    const art = data.portraitId
      ? await loadArtAsset(data.portraitId, campaignState).catch(() => null)
      : null;

    const dataUri = art ? getDataUri(art) : null;

    return {
      journalId: id,
      name:      document.name ?? data.name,   // host-document name wins (finding #2)
      typeKey,
      data,
      art: art ? { ...art, dataUri } : null,
    };
  }
  return null;
}

// ---------------------------------------------------------------------------
// ApplicationV2 panel
// ---------------------------------------------------------------------------

const { ApplicationV2, DialogV2 } = foundry.applications.api;

/**
 * The GM's new NPC: a name and what the table sees of them. Resolves the
 * fields (the name trimmed), or null when cancelled or closed (DialogV2.prompt
 * settles on close — rules/foundry-api.md).
 *
 * @returns {Promise<{ name: string, description: string }|null>}
 */
async function promptNewNpc() {
  const content = `<form class="sf-new-npc">
    <label><span>Name</span><input type="text" name="name" maxlength="120" autofocus></label>
    <label><span>Description (optional)</span><textarea name="description" rows="3"></textarea></label>
  </form>`;
  const result = await foundry.applications.api.DialogV2.prompt({
    window:  { title: 'New NPC' },
    content,
    ok: {
      label: 'Add',
      callback: (_event, button) => {
        const form = button?.form;
        const val = (n) => String(form?.querySelector(`[name="${n}"]`)?.value ?? '').trim();
        return { name: val('name').replace(/\s+/g, ' '), description: val('description') };
      },
    },
    rejectClose: false,
  }).catch(() => null);
  return result && typeof result === 'object' && result.name ? result : null;
}

export class EntityPanelApp extends ApplicationV2 {

  static #instance = null;

  #selectedId = null;
  #generatingIds = new Set();

  static DEFAULT_OPTIONS = {
    id: `${MODULE_ID}-entity-panel`,
    classes: [MODULE_ID, 'entity-panel', 'sf-window'],
    tag: 'div',
    window: {
      title: 'Entities',
      resizable: true,
      minimizable: true,
    },
    position: { width: 380, height: 600 },
    actions: {
      selectEntity:       EntityPanelApp.#onSelectEntity,
      backToList:         EntityPanelApp.#onBackToList,
      generatePortrait:   EntityPanelApp.#onGeneratePortrait,
      regeneratePortrait: EntityPanelApp.#onRegeneratePortrait,
      pinTier:            EntityPanelApp.#onPinTier,
      promoteTier:        EntityPanelApp.#onPromoteTier,
      removeTier:         EntityPanelApp.#onRemoveTier,
      toggleCanonicalLock:EntityPanelApp.#onToggleCanonicalLock,
      setCurrentLocation: EntityPanelApp.#onSetCurrentLocation,
      finalizeEntity:     EntityPanelApp.#onFinalizeEntity,
      regenerateFlavor:   EntityPanelApp.#onRegenerateFlavor,
      envisionShip:       EntityPanelApp.#onEnvisionShip,
      shipHistory:        EntityPanelApp.#onShipHistory,
      switchTopTab:       EntityPanelApp.#onSwitchTopTab,
      undismiss:          EntityPanelApp.#onUndismiss,
      newNpc:             EntityPanelApp.#onNewNpc,
    },
  };

  #activeTopTab = 'entities';   // 'entities' | 'dismissed'

  static open() {
    if (!EntityPanelApp.#instance) {
      EntityPanelApp.#instance = new EntityPanelApp();
    }
    EntityPanelApp.#instance.render({ force: true });
    return EntityPanelApp.#instance;
  }

  // -----------------------------------------------------------------------
  // Lifecycle
  // -----------------------------------------------------------------------

  async _prepareContext(_options) {
    const campaignState = game.settings.get(MODULE_ID, 'campaignState') ?? {};
    // The GM's "has a plan" marker on an NPC a hidden plan is about (issue
    // #353 Phase 4). No content; never a player's.
    this._plannedIds = game.user?.isGM ? plannedEntityIds() : new Set();
    // What this render shows, for onSettingChanged to compare against.
    this._stateShown = shownStateFingerprint(campaignState);
    const isCurrentLocation = (id) =>
      !!campaignState.currentLocationId && campaignState.currentLocationId === id;

    if (this.#selectedId) {
      const entity = await findEntity(this.#selectedId);
      return { view: 'detail', entity, isCurrentLocation: isCurrentLocation(this.#selectedId) };
    }

    if (this.#activeTopTab === 'dismissed') {
      return {
        view:               'dismissed',
        dismissedEntities:  campaignState.dismissedEntities ?? [],
        topTab:             'dismissed',
      };
    }

    const groups = await loadAllEntities();
    const sections = Object.entries(ENTITY_TYPES).map(([typeKey, config]) => ({
      typeKey,
      label:    config.label,
      icon:     config.icon,
      entities: groups[typeKey] ?? [],
    })).filter(s => s.entities.length > 0);

    const totalCount = Object.values(groups).reduce((n, arr) => n + arr.length, 0);
    return { view: 'list', sections, totalCount, topTab: 'entities' };
  }

  async _renderHTML(context, _options) {
    let html;
    if (context.view === 'detail') {
      html = this.#renderDetail(context.entity, context.isCurrentLocation);
    } else if (context.view === 'dismissed') {
      html = this.#renderDismissed(context.dismissedEntities);
    } else {
      html = this.#renderList(context.sections, context.totalCount, context.topTab);
    }

    const tmp = document.createElement('div');
    tmp.innerHTML = html.trim();
    return tmp.firstElementChild;
  }

  _replaceHTML(result, content, _options) {
    content.innerHTML = '';
    content.append(result);
  }

  // -----------------------------------------------------------------------
  // List view
  // -----------------------------------------------------------------------

  #renderList(sections, totalCount, topTab = 'entities') {
    // A GM makes an NPC by hand (issue #362 D10): it waits on a New Entities
    // card, whose Confirm makes it as a detected one is made.
    const newNpc = game.user?.isGM
      ? `<button class="entity-btn sf-entity-new-npc" data-action="newNpc"
                title="Make an NPC card by hand — it waits on a New Entities card in chat">＋ New NPC</button>`
      : '';
    const tabs = `
      <div class="sf-entity-toptabs">
        <button class="sf-entity-toptab${topTab === 'entities' ? ' sf-entity-toptab-active' : ''}"
                data-action="switchTopTab" data-tab="entities">Entities</button>
        <button class="sf-entity-toptab${topTab === 'dismissed' ? ' sf-entity-toptab-active' : ''}"
                data-action="switchTopTab" data-tab="dismissed">Dismissed</button>
        ${newNpc}
      </div>`;

    if (totalCount === 0) {
      return `
        <div class="sf-entity-panel sf-entity-list">
          ${tabs}
          <p class="entity-empty-state">
            No entities tracked yet.<br>
            They appear here when created via the entity modules.
          </p>
        </div>`;
    }

    const sectionHtml = sections.map(s => `
      <section class="entity-section" data-type="${s.typeKey}">
        <h3 class="entity-section-title">
          <span class="entity-type-icon">${s.icon}</span>
          ${s.label}
          <span class="entity-count">${s.entities.length}</span>
        </h3>
        <ul class="entity-list">
          ${s.entities.map(e => this.#renderEntityRow(e)).join('')}
        </ul>
      </section>`).join('');

    return `<div class="sf-entity-panel sf-entity-list">${tabs}${sectionHtml}</div>`;
  }

  #renderDismissed(dismissedEntities) {
    const tabs = `
      <div class="sf-entity-toptabs">
        <button class="sf-entity-toptab" data-action="switchTopTab" data-tab="entities">Entities</button>
        <button class="sf-entity-toptab sf-entity-toptab-active"
                data-action="switchTopTab" data-tab="dismissed">Dismissed</button>
      </div>`;

    const list = dismissedEntities.length
      ? dismissedEntities.map(name => `
          <li class="sf-dismissed-row">
            <span class="sf-dismissed-name">${escapeHtml(name)}</span>
            <button class="entity-btn sf-undismiss-btn"
                    data-action="undismiss" data-name="${escapeHtml(name)}">Undismiss</button>
          </li>`).join('')
      : '';

    const body = list
      ? `<ul class="sf-dismissed-list">${list}</ul>`
      : `<p class="entity-empty-state">No dismissed entities. Names dismissed from the entity-discovery
         draft card appear here so you can restore them.</p>`;

    return `<div class="sf-entity-panel sf-entity-dismissed">${tabs}${body}</div>`;
  }

  #renderEntityRow(entity) {
    const thumb = entity.art?.dataUri
      ? `<img class="entity-thumb" src="${escapeHtml(entity.art.dataUri)}" alt="${escapeHtml(entity.name)}" loading="lazy">`
      : `<div class="entity-thumb entity-thumb-placeholder">${ENTITY_TYPES[entity.typeKey].icon}</div>`;

    const lockBadge = entity.art?.locked
      ? '<span class="art-lock-badge" title="Portrait locked">🔒</span>'
      : '';

    return `
      <li class="entity-row" data-action="selectEntity" data-journal-id="${escapeHtml(entity.journalId)}"
          role="button" tabindex="0">
        <div class="entity-thumb-wrap">${thumb}${lockBadge}</div>
        <div class="entity-row-info">
          <span class="entity-row-name">${escapeHtml(entity.name)}${this._plannedIds?.has(entity.journalId) ? PLAN_MARKER : ''}</span>
          ${this.#renderRowSubtitle(entity)}
        </div>
        <span class="entity-row-chevron">›</span>
      </li>`;
  }

  #renderRowSubtitle(entity) {
    const d = entity.data;
    let text = '';
    switch (entity.typeKey) {
      case 'connection':  text = [d.role, d.goal].filter(Boolean).join(' · '); break;
      case 'ship':        text = [d.type, d.integrity ? `Integrity ${d.integrity}` : ''].filter(Boolean).join(' · '); break;
      case 'settlement':  text = [d.location, d.population].filter(Boolean).join(' · '); break;
      case 'faction':     text = [d.type, d.goal].filter(Boolean).join(' · '); break;
      case 'planet':      text = [d.type, d.biomes].filter(Boolean).join(' · '); break;
      // The settlement it is within (issue #393 D3 — `!within`, a confirmed draft).
      case 'location':    text = [d.type, d.status, d.settlementId ? `within ${getEntityDocument('settlement', d.settlementId)?.name ?? 'a settlement no longer on record'}` : ''].filter(Boolean).join(' · '); break;
      case 'creature':    text = [d.scale, d.environment].filter(Boolean).join(' · '); break;
    }
    // Escaped: a name or field holding markup ran as HTML in every client
    // that opened the panel — the GM's included (issue #325 W26).
    return text ? `<span class="entity-row-subtitle">${escapeHtml(text)}</span>` : '';
  }

  // -----------------------------------------------------------------------
  // Detail view
  // -----------------------------------------------------------------------

  #renderDetail(entity, isCurrentLocation = false) {
    if (!entity) {
      return `
        <div class="sf-entity-panel sf-entity-detail">
          <div class="detail-back">
            <button class="entity-btn btn-back" data-action="backToList">← Back</button>
          </div>
          <p class="entity-empty-state">Entity not found.</p>
        </div>`;
    }

    const config = ENTITY_TYPES[entity.typeKey];
    const isGenerating = this.#generatingIds.has(entity.journalId);
    const canonicalLocked = !!entity.data.canonicalLocked;
    const lockToggleTitle = canonicalLocked
      ? 'Canonical fields are locked — narrator may not contradict'
      : 'Canonical fields are unlocked — narrator prefers consistency';
    const lockToggleHtml = `
      <button class="sf-canonical-lock${canonicalLocked ? ' sf-canonical-locked' : ''}"
              data-action="toggleCanonicalLock"
              data-journal-id="${escapeHtml(entity.journalId)}"
              title="${escapeHtml(lockToggleTitle)}">
        ${canonicalLocked ? '🔒 Locked' : '🔓 Unlocked'}
      </button>`;

    const supportsCurrentLocation = ['settlement', 'location', 'planet'].includes(entity.typeKey);
    const currentLocationBtn = supportsCurrentLocation
      ? `<button class="sf-set-current-location${isCurrentLocation ? ' sf-current-location-active' : ''}"
                 data-action="setCurrentLocation"
                 data-journal-id="${escapeHtml(entity.journalId)}"
                 data-type="${escapeHtml(entity.typeKey)}">
           ${isCurrentLocation ? '✓ Current location' : 'Set as current location'}
         </button>`
      : '';

    // Finalize affordance (T1) — generate a grounded narrator description (and a
    // first-time portrait) on demand; once finalized, offer a manual regenerate.
    // ship + connection run their full oracle/module/art seed here (finalize-first,
    // FOLDER-002); settlement/planet/location run the generic flavour pass.
    // Single-sourced from entities/finalize.js (2026-07 test-suite review —
    // this was a hardcoded twin of supportsFinalize's GETTERS list).
    // A GM's to press, as the portrait buttons are (known-issues
    // FINALISE-PLAYER-KEY): Finalise writes the entity's record and starts its
    // portrait — both GM-only — so a player's press billed the description to
    // their own Claude key and then lost it at the refused record write.
    const supportsFinalizeType = supportsFinalize(entity.typeKey) && !!game.user?.isGM;
    const isFinalizing = this.#generatingIds.has(`flavor:${entity.journalId}`);
    const finalizeBtnHtml = !supportsFinalizeType
      ? ''
      : isFinalizing
        ? `<button class="sf-finalize-entity" disabled>Finalising…</button>`
        : entity.data.finalizedAt
          ? `<button class="sf-regenerate-flavor" data-action="regenerateFlavor"
                     data-journal-id="${escapeHtml(entity.journalId)}"
                     title="Regenerate the narrator description from this entity's current details">
               ↻ Regenerate flavour
             </button>`
          : `<button class="sf-finalize-entity" data-action="finalizeEntity"
                     data-journal-id="${escapeHtml(entity.journalId)}"
                     title="Generate a grounded narrator description (and a portrait if art is enabled)">
               ✦ Finalise
             </button>`;

    const isEnvisioning = this.#generatingIds.has(`envision:${entity.journalId}`);
    const isHistorying  = this.#generatingIds.has(`history:${entity.journalId}`);
    const envisionBtnHtml = entity.typeKey !== 'ship'
      ? ''
      : isEnvisioning
        ? `<button class="sf-envision-ship" disabled>Envisioning…</button>`
        : `<button class="sf-envision-ship" data-action="envisionShip"
                   data-journal-id="${escapeHtml(entity.journalId)}"
                   title="Roll supplementary oracles (captain, crew, agenda, initial contact) and weave them into a 2-3 sentence paragraph. Appended to Notes.">
             ✦ Envision
           </button>`;
    const historyBtnHtml = entity.typeKey !== 'ship'
      ? ''
      : isHistorying
        ? `<button class="sf-ship-history" disabled>Generating history…</button>`
        : `<button class="sf-ship-history" data-action="shipHistory"
                   data-journal-id="${escapeHtml(entity.journalId)}"
                   title="Roll Action+Theme backstory beats and a Story Clue, then ask the narrator for a 2-3 paragraph history. Appended to Notes.">
             📜 History
           </button>`;

    // Portraits are generated on a GM's client only (art/generator.js
    // canKeepPortrait — issue #321 U33): the image is billed to the GM's
    // OpenRouter key, only a GM can store it, and the one regeneration locks
    // the portrait for good. A player sees the portrait, not the buttons.
    const paintsPortraits = !!game.user?.isGM;

    let portraitHtml;
    if (entity.art?.dataUri) {
      const lockBadge = entity.art.locked
        ? '<div class="portrait-lock-badge">🔒 Portrait locked</div>'
        : '';
      // A regeneration claim a reload left does not spend it (issue #362 AC56).
      const regenBtn = (paintsPortraits && !entity.art.locked
          && !regenerationSpent(entity.art, entity.typeKey, entity.journalId) && !isGenerating)
        ? `<button class="entity-btn btn-regen" data-action="regeneratePortrait"
                   data-journal-id="${entity.journalId}">
             Regenerate portrait
           </button>`
        : '';
      portraitHtml = `
        <div class="portrait-wrap">
          <img class="entity-portrait" src="${escapeHtml(entity.art.dataUri)}" alt="${escapeHtml(entity.name)} portrait">
          ${lockBadge}
          <div class="portrait-actions">${regenBtn}</div>
        </div>`;
    } else {
      const canGenerate = !!entity.data.portraitSourceDescription;
      const genBtn = !paintsPortraits
        ? ''
        : isGenerating
        ? `<button class="entity-btn btn-generate" disabled>Generating…</button>`
        : canGenerate
          ? `<button class="entity-btn btn-generate" data-action="generatePortrait"
                     data-journal-id="${entity.journalId}">
               Generate portrait
             </button>`
          : `<button class="entity-btn btn-generate" disabled
                     title="No source description yet — portrait will generate after Loremaster's first description">
               Awaiting description
             </button>`;
      portraitHtml = `
        <div class="portrait-wrap portrait-placeholder">
          <div class="portrait-placeholder-icon">${config.icon}</div>
          <div class="portrait-actions">${genBtn}</div>
        </div>`;
    }

    const fields = DETAIL_FIELDS[entity.typeKey] ?? [];
    // Ship impacts: the starship sheet's native system.debility field is
    // canonical (the sheet toggle and the suffer dialog write only that); the
    // flag record's copy is a write-through mirror (decisions.md → "Starship
    // battered: the native sheet field is canonical").
    // An NPC card's or ship's notes are its sheet's Notes tab, shown as text
    // (decisions.md → "An NPC card's or ship's notes are its sheet's Notes
    // tab", issue #329 X12).
    const fieldData = {
      ...entity.data,
      ...(entity.typeKey === 'ship' ? shipImpactsFromSheet(entity.journalId) : {}),
      ...(hasSheetNotes(entity.typeKey) ? notesFromSheet(entity.journalId) : {}),
    };
    const fieldsHtml = fields
      .filter(f => fieldData[f.key] !== undefined && fieldData[f.key] !== null && fieldData[f.key] !== '')
      .map(f => {
        const val = f.bool ? (fieldData[f.key] ? 'Yes' : 'No') : String(fieldData[f.key]);
        return `
          <div class="detail-field">
            <dt class="detail-label">${f.label}</dt>
            <dd class="detail-value">${escapeHtml(val)}</dd>
          </div>`;
      }).join('');

    // The connection's relationship track is `relationshipTicks` (schemas.js
    // ConnectionSchema; markRelationshipProgress writes it, Forge a Bond
    // scores it). The row read `data.progress`, which nothing writes, so it
    // never rendered (issue #322 V11).
    const relTicks = Number(entity.data?.relationshipTicks);
    const progressHtml = entity.typeKey === 'connection' && Number.isFinite(relTicks)
      ? `<div class="detail-progress">
           <span class="detail-label">Progress</span>
           <span class="detail-value">
             ${Math.floor(Math.max(0, Math.min(40, relTicks)) / 4)} / 10 boxes
             (${escapeHtml(entity.data.rank ?? '—')}${entity.data.bonded ? ', bonded' : ''})
           </span>
         </div>`
      : '';

    // History entries are { timestamp, sessionId, entry } (addHistoryEntry);
    // the list used to render each one as "[object Object]".
    const historyHtml = entity.typeKey === 'connection' && entity.data.history?.length
      ? `<details class="detail-history">
           <summary>History (${entity.data.history.length})</summary>
           <ul class="history-list">
             ${entity.data.history.map(h => `<li class="history-item">${escapeHtml(typeof h === 'string' ? h : (h?.entry ?? ''))}</li>`).join('')}
           </ul>
         </details>`
      : '';

    // Last known whereabouts kept at scene end (issue #286 C1) — what the
    // narrator's card says about where this character was.
    const lastKnownRows = Object.entries(entity.data.lastKnown ?? {})
      .filter(([, e]) => String(e?.value ?? '').trim())
      .map(([attr, e]) => `<li>${escapeHtml(attr)}: ${escapeHtml(String(e.value))}${e.sessionNum ? ` <span class="detail-session">(Session ${escapeHtml(String(e.sessionNum))})</span>` : ''}</li>`);
    const lastKnownHtml = lastKnownRows.length
      ? `<div class="detail-last-known">
           <span class="detail-label">Last known</span>
           <ul class="last-known-list">${lastKnownRows.join('')}</ul>
         </div>`
      : '';

    const tierHtml = this.#renderGenerativeTier(entity);
    const headerActions = `
      <div class="detail-header-actions">
        ${lockToggleHtml}
        ${currentLocationBtn}
        ${finalizeBtnHtml}
        ${envisionBtnHtml}
        ${historyBtnHtml}
      </div>`;

    return `
      <div class="sf-entity-panel sf-entity-detail">
        <div class="detail-back">
          <button class="entity-btn btn-back" data-action="backToList">← All Entities</button>
        </div>
        <div class="detail-header">
          <span class="detail-type-icon">${config.icon}</span>
          <div class="detail-titles">
            <h2 class="detail-name">${escapeHtml(entity.name)}</h2>
            <span class="detail-type-label">${config.label.replace(/s$/, '')}</span>
          </div>
        </div>
        ${headerActions}
        ${portraitHtml}
        <dl class="detail-fields">
          ${fieldsHtml}
          ${progressHtml}
        </dl>
        ${lastKnownHtml}
        ${tierHtml}
        ${historyHtml}
      </div>`;
  }

  /**
   * Render the generative-tier section (collapsible) per
   * narrator-entity-discovery scope §3. Pinned entries appear first; promoted
   * entries are filtered out (they live on the canonical fields now).
   */
  #renderGenerativeTier(entity) {
    const tier = Array.isArray(entity?.data?.generativeTier)
      ? entity.data.generativeTier
      : [];
    const visible = tier.filter(e => !e?.promoted);
    if (!visible.length) {
      return `
        <details class="sf-generative-tier sf-generative-tier-empty">
          <summary>Narrator-added details (0)</summary>
          <p class="sf-tier-empty">
            No narrator-added details yet. The combined detection pass appends
            them automatically when the narrator references this entity.
          </p>
        </details>`;
    }

    // Pinned first, then newest first — the order the narrator's entity card
    // uses (append order is recency; migrated truths carry no older
    // sessionNum to sort by — issue #286 A7).
    const sorted = visible.slice().reverse()
      .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));

    const rows = sorted.map((e, idx) => {
      const sessionTag = e.sessionNum
        ? `Session ${escapeHtml(String(e.sessionNum))}`
        : (e.sessionId ? escapeHtml(String(e.sessionId)) : '');
      const pinnedClass = e.pinned ? ' sf-tier-pinned' : '';
      const pinIcon     = e.pinned ? '📌' : '📍';
      const pinTitle    = e.pinned ? 'Unpin' : 'Pin (always include in narrator prompt)';
      return `
        <li class="sf-tier-row${pinnedClass}" data-entry-index="${idx}">
          <div class="sf-tier-meta">
            <span class="sf-tier-session">${sessionTag}</span>
            <button class="sf-tier-pin-btn" data-action="pinTier"
                    data-journal-id="${escapeHtml(entity.journalId)}"
                    data-detail="${escapeHtml(e.detail ?? '')}"
                    title="${escapeHtml(pinTitle)}">${pinIcon}</button>
            <button class="sf-tier-promote-btn" data-action="promoteTier"
                    data-journal-id="${escapeHtml(entity.journalId)}"
                    data-detail="${escapeHtml(e.detail ?? '')}"
                    title="Promote to canonical (append to notes)">⤴</button>
            <button class="sf-tier-remove-btn" data-action="removeTier"
                    data-journal-id="${escapeHtml(entity.journalId)}"
                    data-detail="${escapeHtml(e.detail ?? '')}"
                    title="Remove">✕</button>
          </div>
          <div class="sf-tier-detail">${escapeHtml(e.detail ?? '')}</div>
        </li>`;
    }).join('');

    return `
      <details class="sf-generative-tier" open>
        <summary>Narrator-added details (${visible.length})</summary>
        <ul class="sf-tier-list">${rows}</ul>
      </details>`;
  }

  // -----------------------------------------------------------------------
  // Action handlers
  // -----------------------------------------------------------------------

  static #onSelectEntity(event, target) {
    this.#selectedId = target.dataset.journalId;
    const work = this.render();
    this._lastAction = work;
    return work;
  }

  static #onBackToList(_event, _target) {
    this.#selectedId = null;
    const work = this.render();
    this._lastAction = work;
    return work;
  }

  /**
   * Portraits are a GM's to make (the buttons render for GMs only — issue
   * #321 U33); a player's click on a button left from before tells them so.
   */
  static #paintsPortraits() {
    if (game.user?.isGM) return true;
    ui.notifications?.info?.('Starforged Companion: portraits are generated by the GM.');
    return false;
  }

  /**
   * Generate a portrait using the real generator.js API.
   * generator.js handles prompt building, OpenRouter call, storage, and entity linking.
   */
  static async #onGeneratePortrait(event, target) {
    if (!EntityPanelApp.#paintsPortraits()) return;
    const journalId = target.dataset.journalId;
    if (this.#generatingIds.has(journalId)) return;

    this.#generatingIds.add(journalId);
    this.render();

    try {
      const entity       = await findEntity(journalId);
      if (!entity) throw new Error(`Entity not found: ${journalId}`);

      const campaignState = game.settings.get(MODULE_ID, 'campaignState') ?? {};

      // The generator's own reason, when it gave one (a refused save, no key,
      // another GM making it), stands alone: a generic "failed" beside it
      // said less, and pointed at the console (known-issues
      // ENTITY-PANEL-PORTRAIT-FAILED-TOAST).
      const report = { told: false };
      const asset = await generatePortrait(
        journalId,
        entity.typeKey,
        entity.data,
        campaignState,
        report,
      );

      if (asset) {
        ui.notifications.info(`Portrait generated for ${entity.name}.`);
      } else if (!report.told) {
        ui.notifications.warn(`Portrait generation failed for ${entity.name}. Check console for details.`);
      }
    } catch (err) {
      console.error(`${MODULE_ID} | Portrait generation failed:`, err);
      ui.notifications.warn(`Portrait generation failed. Check console for details.`);
    } finally {
      this.#generatingIds.delete(journalId);
      this.render();
    }
  }

  /**
   * Regenerate a portrait using the real generator.js API.
   * generator.js enforces the one-regeneration policy and locks immediately.
   */
  static async #onRegeneratePortrait(event, target) {
    if (!EntityPanelApp.#paintsPortraits()) return;
    const journalId = target.dataset.journalId;
    if (this.#generatingIds.has(journalId)) return;

    const confirmed = await DialogV2.confirm({
      window:  { title: 'Regenerate Portrait' },
      content: `<p>This is your one permitted regeneration. The new portrait will be <strong>permanently locked</strong>. Continue?</p>`,
    });
    if (!confirmed) return;

    this.#generatingIds.add(journalId);
    this.render();

    try {
      const entity = await findEntity(journalId);
      if (!entity) throw new Error(`Entity not found: ${journalId}`);

      const campaignState = game.settings.get(MODULE_ID, 'campaignState') ?? {};

      const report = { told: false };   // as #onGeneratePortrait's
      const asset = await regeneratePortrait(
        journalId,
        entity.typeKey,
        entity.data,
        campaignState,
        report,
      );

      if (asset) {
        ui.notifications.info(`Portrait regenerated and locked for ${entity.name}.`);
      } else if (!report.told) {
        ui.notifications.warn(`Portrait regeneration failed for ${entity.name}. Check console for details.`);
      }
    } catch (err) {
      console.error(`${MODULE_ID} | Portrait regeneration failed:`, err);
      ui.notifications.warn(`Portrait regeneration failed. Check console for details.`);
    } finally {
      this.#generatingIds.delete(journalId);
      this.render();
    }
  }

  // -----------------------------------------------------------------------
  // Finalize lifecycle handlers (T1)
  // -----------------------------------------------------------------------

  static async #onFinalizeEntity(event, target) {
    await EntityPanelApp.#finalizeFlow(this, target, false);
  }

  static async #onRegenerateFlavor(event, target) {
    await EntityPanelApp.#finalizeFlow(this, target, true);
  }

  // Shared flow for Finalise / Regenerate-flavour. `app` is the panel instance
  // (the static action handler is invoked with `this` bound to it); private
  // fields are reachable through any instance reference.
  static async #finalizeFlow(app, target, force) {
    const journalId = target.dataset.journalId;
    if (!journalId) return;
    // A player's click on a button left from before: nothing is billed
    // (FINALISE-PLAYER-KEY — the buttons render for GMs only).
    if (!game.user?.isGM) {
      ui.notifications?.info?.('Starforged Companion: entities are finalised by the GM.');
      return;
    }

    const key = `flavor:${journalId}`;
    if (app.#generatingIds.has(key)) return;
    app.#generatingIds.add(key);
    app.render();

    try {
      const entity = await findEntity(journalId);
      if (!entity) throw new Error(`Entity not found: ${journalId}`);

      const campaignState = game.settings.get(MODULE_ID, 'campaignState') ?? {};
      const { finalizeEntity } = await import('../entities/finalize.js');
      const result = await finalizeEntity(entity.typeKey, journalId, campaignState, { force });

      if (result.ok && (result.reason === 'finalized' || result.reason === 'regenerated')) {
        const art = result.artTriggered ? ' (portrait generating…)' : '';
        ui.notifications.info(`${force ? 'Regenerated flavour for' : 'Finalised'} ${entity.name}${art}.`);
      } else if (result.reason === 'no-flavor') {
        ui.notifications.warn(`Could not generate a description for ${entity.name} — is your Claude API key set?`);
      } else if (result.reason === 'already-finalized') {
        ui.notifications.info(`${entity.name} is already finalised.`);
      } else {
        ui.notifications.warn(`Finalise failed for ${entity.name}. Check console for details.`);
      }
    } catch (err) {
      console.error(`${MODULE_ID} | finalize failed:`, err);
      ui.notifications.warn('Finalise failed. Check console for details.');
    } finally {
      app.#generatingIds.delete(key);
      app.render();
    }
  }

  // -----------------------------------------------------------------------
  // Ship Envision / History handlers
  // -----------------------------------------------------------------------

  static async #onEnvisionShip(event, target) {
    await EntityPanelApp.#shipEnvisionFlow(this, target);
  }

  static async #onShipHistory(event, target) {
    await EntityPanelApp.#shipHistoryFlow(this, target);
  }

  static async #shipEnvisionFlow(app, target) {
    const journalId = target.dataset.journalId;
    if (!journalId) return;

    const key = `envision:${journalId}`;
    if (app.#generatingIds.has(key)) return;
    app.#generatingIds.add(key);
    app.render();

    try {
      const resolved = resolveEntityById(journalId);
      if (!resolved || resolved.typeKey !== 'ship') {
        ui.notifications.warn('Envision is only available on ship entities.');
        return;
      }
      const actor = resolved.document;

      const {
        envisionShip,
        renderEnvisionHtml,
        appendNotesSection,
      } = await import('../entities/shipEnvision.js');

      const result = await envisionShip(actor, { facet: 'all' });
      const sectionHtml = renderEnvisionHtml(result);

      await ChatMessage.create({
        content:
          `<div class="sf-ship-envision-card">` +
          `<strong>✦ Envision — ${escapeHtml(actor.name)} (all facets)</strong>` +
          sectionHtml +
          `</div>`,
        flags: { [MODULE_ID]: { shipEnvisionCard: true, actorId: actor.id, facet: 'all' } },
      });

      if (game.user?.isGM) {
        await appendNotesSection(actor, 'Envisioned all facets', sectionHtml).catch(err =>
          console.warn(`${MODULE_ID} | panel envision: notes write failed:`, err?.message ?? err));
      }

      ui.notifications.info(`Envisioned new details for ${actor.name}.`);
    } catch (err) {
      console.error(`${MODULE_ID} | envision ship failed:`, err);
      ui.notifications.warn('Envision failed. Check console for details.');
    } finally {
      app.#generatingIds.delete(key);
      app.render();
    }
  }

  static async #shipHistoryFlow(app, target) {
    const journalId = target.dataset.journalId;
    if (!journalId) return;

    const key = `history:${journalId}`;
    if (app.#generatingIds.has(key)) return;
    app.#generatingIds.add(key);
    app.render();

    try {
      const resolved = resolveEntityById(journalId);
      if (!resolved || resolved.typeKey !== 'ship') {
        ui.notifications.warn('History is only available on ship entities.');
        return;
      }
      const actor = resolved.document;

      const {
        composeShipHistory,
        renderHistoryHtml,
        appendNotesSection,
      } = await import('../entities/shipEnvision.js');

      const result = await composeShipHistory(actor, { beats: 3 });
      const sectionHtml = renderHistoryHtml(result);

      await ChatMessage.create({
        content:
          `<div class="sf-ship-history-card">` +
          `<strong>📜 History — ${escapeHtml(actor.name)}</strong>` +
          sectionHtml +
          `</div>`,
        flags: { [MODULE_ID]: { shipHistoryCard: true, actorId: actor.id } },
      });

      if (game.user?.isGM) {
        await appendNotesSection(actor, 'History', sectionHtml).catch(err =>
          console.warn(`${MODULE_ID} | panel history: notes write failed:`, err?.message ?? err));
      }

      ui.notifications.info(`Composed history for ${actor.name}.`);
    } catch (err) {
      console.error(`${MODULE_ID} | ship history failed:`, err);
      ui.notifications.warn('History failed. Check console for details.');
    } finally {
      app.#generatingIds.delete(key);
      app.render();
    }
  }

  // -----------------------------------------------------------------------
  // Generative tier handlers + canonicalLocked toggle
  //
  // The panel is on every user's toolbar, but an entity's record lives on the
  // GM's document (an NPC card Actor, a settlement Actor, a faction journal)
  // that a player's client cannot write: each edit is asked of the canonical
  // GM (#requestEdit → "entity.edit", applyEntityEditFromRelay), locally on
  // that GM and relayed from anyone else (issue #321 U05). A player's lock
  // toggle used to be refused, and Pin / Remove swallowed the refusal.
  // -----------------------------------------------------------------------

  /**
   * Ask the canonical GM for one entity edit, then re-render. Nothing is
   * swallowed: with no GM connected requestGmAction has warned; a refusal the
   * canonical GM's own click gets back is shown; a write that throws is
   * reported. (A relayed edit lands — and every open panel re-renders — when
   * the GM's write reaches the entity.)
   */
  static async #requestEdit(app, edit) {
    try {
      const res = await requestGmAction('entity.edit', edit);
      if (res?.result?.applied === false) {
        ui.notifications?.warn?.(`Starforged Companion: ${ENTITY_EDIT_REFUSAL_TEXT[res.result.reason] ?? 'the entity was not changed.'}`);
      }
    } catch (err) {
      console.error(`${MODULE_ID} | entity panel "${edit.op}" failed:`, err);
      ui.notifications?.error?.('Starforged Companion: the entity change could not be saved — see the console.');
    }
    app.render();
  }

  static async #onPinTier(event, target) {
    const journalId = target.dataset.journalId;
    const detail    = target.dataset.detail;
    if (!journalId || !detail) return;
    await EntityPanelApp.#requestEdit(this, { op: 'pin', entityId: journalId, detail });
  }

  static async #onPromoteTier(event, target) {
    const journalId = target.dataset.journalId;
    const detail    = target.dataset.detail;
    if (!journalId || !detail) return;

    const confirmed = await DialogV2.confirm({
      window:  { title: 'Promote to canonical' },
      content:
        `<p>Promoting this detail appends it to the entity's <strong>notes</strong> field ` +
        `and removes it from the generative-tier display. The narrator will then treat it ` +
        `as canonical (not soft-established).</p>` +
        `<p>Continue?</p>`,
    });
    if (!confirmed) return;

    await EntityPanelApp.#requestEdit(this, { op: 'promote', entityId: journalId, detail });
  }

  static async #onRemoveTier(event, target) {
    const journalId = target.dataset.journalId;
    const detail    = target.dataset.detail;
    if (!journalId || !detail) return;
    await EntityPanelApp.#requestEdit(this, { op: 'remove', entityId: journalId, detail });
  }

  static async #onToggleCanonicalLock(event, target) {
    const journalId = target.dataset.journalId;
    if (!journalId) return;
    await EntityPanelApp.#requestEdit(this, { op: 'lock', entityId: journalId });
  }

  // -----------------------------------------------------------------------
  // Current-location button
  // -----------------------------------------------------------------------

  static #onSetCurrentLocation(event, target) {
    const work = (async () => {
      const journalId = target.dataset.journalId;
      const type      = target.dataset.type;
      if (!journalId || !type) return;
      if (!game.user.isGM) {
        ui?.notifications?.warn('Setting the current location is GM-only (writes campaign state).');
        return;
      }

      // Written on a copy: a refused write must leave this client's cached
      // state as it was (issue #321 U58). Read and written at its turn on the
      // client's campaignState write chain (CAMPSTATE-CHAIN-REST).
      const { campaignState, isAlreadyCurrent } = await serialiseCampaignStateWrite(async () => {
        const cs = { ...(game.settings.get(MODULE_ID, 'campaignState') ?? {}) };
        const current = cs.currentLocationId === journalId;
        cs.currentLocationId   = current ? null : journalId;
        cs.currentLocationType = current ? null : type;
        await game.settings.set(MODULE_ID, 'campaignState', cs);
        return { campaignState: cs, isAlreadyCurrent: current };
      }, 'Set as current location');
      // The party — and their ship — is here, as `!at <name>` has it: the
      // same command-vehicle position update, so the narrator's current
      // location and SHIP POSITION agree (issue #321 U56). Clearing the
      // location moves nothing, like a bare `!at`.
      if (!isAlreadyCurrent) {
        // An arrival on the session record (issue #382), once the write landed.
        void recordPlaceArrival(campaignState, { how: 'panel' });
        await moveShipToLocation(journalId, campaignState);
      }
      this.render();
    })();
    // Expose the in-flight promise so integration tests (clickAction) can
    // await the full async chain. ApplicationV2 dispatches actions
    // fire-and-forget; without this, the second click in the toggle test
    // can race against the first click's settings.set socket round-trip.
    this._lastAction = work;
    return work;
  }

  // -----------------------------------------------------------------------
  // Top-tab switcher + dismissed-entities undo
  // -----------------------------------------------------------------------

  static async #onSwitchTopTab(event, target) {
    const tab = target?.dataset?.tab;
    if (!tab) return;
    this.#activeTopTab = tab;
    this.#selectedId   = null;
    this.render();
  }

  /**
   * "＋ New NPC" (issue #362 D10): the GM names the person, and they wait on a
   * New Entities card in chat — its Confirm records them and makes the card,
   * a connection of nobody's; a character's 🤝 Make a Connection beside it
   * rolls the move with them (overhaul 4, D4; entityExtractor.offerNewPerson).
   * GM-only.
   */
  static async #onNewNpc(_event, _target) {
    if (!game.user?.isGM) {
      ui?.notifications?.warn('Making an NPC by hand is GM-only.');
      return;
    }
    const fields = await promptNewNpc();
    if (!fields?.name) return;
    const card = await offerNewPerson(fields);
    if (card) {
      ui?.notifications?.info?.(`${fields.name} waits on a New Entities card in chat — Confirm records them; a character's 🤝 Make a Connection makes them that character's connection.`);
    }
  }

  static async #onUndismiss(event, target) {
    const name = target.dataset.name;
    if (!name) return;
    if (!game.user.isGM) {
      ui?.notifications?.warn('Undismissing an entity is GM-only (writes campaign state).');
      return;
    }
    // A copy (issue #321 U58), at its turn on the client's campaignState write
    // chain (CAMPSTATE-CHAIN-REST).
    await serialiseCampaignStateWrite(() => {
      const campaignState = { ...(game.settings.get(MODULE_ID, 'campaignState') ?? {}) };
      campaignState.dismissedEntities = (campaignState.dismissedEntities ?? []).filter(n => n !== name);
      return game.settings.set(MODULE_ID, 'campaignState', campaignState);
    }, 'undismiss');
    this.render();
  }

  // -----------------------------------------------------------------------
  // Foundry hooks
  // -----------------------------------------------------------------------

  static registerHooks() {
    Hooks.on('updateJournalEntry', (doc, change) => {
      const instance = EntityPanelApp.#instance;
      if (!instance?.rendered) return;
      if (!foundry.utils.hasProperty(change, `flags.${MODULE_ID}`)) return;
      instance.render();
    });

    // Entity data lives on JournalEntryPage flags, so page-flag mutations
    // (canonicalLocked toggle, generative-tier edits, portraitId writes) only
    // surface via this hook — updateJournalEntry does not fire for embedded
    // page changes.
    Hooks.on('updateJournalEntryPage', (page, change, options) => {
      const instance = EntityPanelApp.#instance;
      if (!instance?.rendered) return;
      // The session record appends to a Session Log page on every beat
      // (issue #382): nothing this panel lists.
      if (isRecordWrite(options)) return;
      if (!foundry.utils.hasProperty(change, `flags.${MODULE_ID}`)) return;
      instance.render();
    });

    Hooks.on('createJournalEntry', () => {
      const instance = EntityPanelApp.#instance;
      if (instance?.rendered) instance.render();
    });

    // A new page on an existing journal can reveal entity data the panel
    // hadn't yet been able to see (entity create flow is two steps:
    // JournalEntry.create then createEmbeddedDocuments("JournalEntryPage")).
    Hooks.on('createJournalEntryPage', (page) => {
      if (!page?.flags?.[MODULE_ID]) return;
      const instance = EntityPanelApp.#instance;
      if (instance?.rendered) instance.render();
    });

    Hooks.on('deleteJournalEntry', (doc) => {
      const instance = EntityPanelApp.#instance;
      if (!instance?.rendered) return;
      if (instance.#selectedId === doc.id) instance.#selectedId = null;
      instance.render();
    });

    // Five of the seven entity types — connection, ship, settlement, planet,
    // location — are hosted on Actors (registry.js HOST_COLLECTION): their
    // records, names and ship impacts change on Actor documents, which the
    // journal hooks above never see (issue #300 F12).
    Hooks.on('createActor', (actor) => {
      const instance = EntityPanelApp.#instance;
      if (!instance?.rendered || !isEntityActor(actor)) return;
      instance.render();
    });

    Hooks.on('updateActor', (actor, change) => {
      const instance = EntityPanelApp.#instance;
      if (!instance?.rendered || !actorUpdateShowsInPanel(actor, change)) return;
      instance.render();
    });

    Hooks.on('deleteActor', (actor) => {
      const instance = EntityPanelApp.#instance;
      if (!instance?.rendered) return;
      const wasSelected = !!actor?.id && instance.#selectedId === actor.id;
      if (wasSelected) instance.#selectedId = null;
      if (wasSelected || isEntityActor(actor)) instance.render();
    });

    // A command vehicle's integrity is its STARSHIP asset's Integrity track
    // (issue #345 AA20) — an embedded Item, so marking it on the sheet fires
    // updateItem, which none of the hooks above see: the panel showed the
    // old value until its next render (ENTITY-PANEL-ASSET-TRACK-STALE).
    Hooks.on('updateItem', (item, change) => {
      const instance = EntityPanelApp.#instance;
      if (!instance?.rendered || !itemUpdateShowsInPanel(item, change)) return;
      instance.render();
    });

    Hooks.on('updateSetting', EntityPanelApp.onSettingChanged);
    Hooks.on('createSetting', EntityPanelApp.onSettingChanged);
  }

  /**
   * campaignState setting hook: the panel shows two of its fields — the
   * current location (a place's "Set as current location" toggle, read live
   * at the press) and the dismissed names (the Dismissed tab). An `!at` or a
   * draft card's Dismiss elsewhere left an open panel stale, and a press on
   * the stale toggle cleared the place it meant to set (issue #331 X56). An
   * open panel re-renders when what it showed changed. Local to this client.
   *
   * @param {{ key?: string }} setting — the Setting document
   */
  static onSettingChanged(setting) {
    if (setting?.key !== `${MODULE_ID}.campaignState`) return;
    const instance = EntityPanelApp.#instance;
    if (!instance?.rendered) return;
    let campaignState;
    try { campaignState = game.settings.get(MODULE_ID, 'campaignState') ?? {}; } catch { return; }
    if (shownStateFingerprint(campaignState) === instance._stateShown) return;
    instance.render();
  }
}

/** The campaignState fields the panel shows, as one comparable string. */
function shownStateFingerprint(campaignState) {
  return JSON.stringify([campaignState?.currentLocationId ?? null, campaignState?.dismissedEntities ?? []]);
}

/**
 * Move the command vehicle to an entity just made the current location — the
 * update `!at <name>` runs (index.js maybeUpdateShipPositionFromName), with
 * the place resolved by its id rather than its name. A quiet no-op when ship
 * positioning is off or there is no command vehicle.
 *
 * @param {string} entityId  the place's host document id
 * @param {Object} campaignState  the state just written (its entity id lists)
 * @returns {Promise<void>}
 */
async function moveShipToLocation(entityId, campaignState) {
  const resolved = resolveEntityById(entityId);
  const name = resolved?.data?.name ?? resolved?.document?.name ?? '';
  const { maybeUpdateShipPositionFromName } = await import('../index.js');
  await maybeUpdateShipPositionFromName(name, campaignState, 'at_command', { entityId });
}

/** True when an Actor hosts a record of one of the panel's entity types. */
function isEntityActor(actor) {
  return Object.keys(ENTITY_TYPES).some(typeKey => !!readEntityFlag(typeKey, actor));
}

/**
 * Whether an Actor update changes what the panel shows: an entity record
 * flag set, edited or removed; or, on an entity Actor, its name (the host
 * name wins over the record's), a ship's impacts, or the Notes tab and an NPC
 * card's pronouns — all read from its sheet (notesFromSheet, issue #329 X12;
 * withSheetNotes, issue #335 Y13). The X-Card takes a promoted detail off the
 * Notes tab after it writes the record (issue #338 D7), so a panel that
 * followed only the record kept showing what it removed (issue #342 Z45).
 */
function actorUpdateShowsInPanel(actor, change) {
  if (!change || typeof change !== 'object') return false;
  const has = (path) => foundry.utils.hasProperty(change, path);
  const touchesRecord = Object.keys(ENTITY_TYPES).some(typeKey =>
    has(`flags.${MODULE_ID}.${typeKey}`) || has(`flags.${MODULE_ID}.-=${typeKey}`));
  if (touchesRecord) return true;
  if (!isEntityActor(actor)) return false;
  return has('name') || has('system.debility') || has('system.notes') || has('system.pronouns');
}

/**
 * Whether an embedded Item update changes what the panel shows: the track of
 * a recorded ship's STARSHIP (command vehicle) asset — the integrity the
 * panel reads (registry withSheetNotes → readCommandVehicleIntegrity).
 */
function itemUpdateShowsInPanel(item, change) {
  if (!change || typeof change !== 'object' || item?.type !== 'asset') return false;
  if (!foundry.utils.hasProperty(change, 'system.track')) return false;
  const actor = item.parent ?? null;
  if (!actor || !isEntityActor(actor)) return false;
  return getCommandVehicleAsset(actor)?.id === item.id;
}

/**
 * The native starship impacts (system.debility.battered / cursed) for a ship
 * Actor, when present as booleans — they override the flag record's mirror.
 *
 * @param {string} actorId
 * @returns {{ battered?: boolean, cursed?: boolean }}
 */
function shipImpactsFromSheet(actorId) {
  const debility = game.actors?.get?.(actorId)?.system?.debility;
  const out = {};
  if (typeof debility?.battered === 'boolean') out.battered = debility.battered;
  if (typeof debility?.cursed === 'boolean')   out.cursed   = debility.cursed;
  return out;
}

/** An NPC card's or ship's notes, as text, from its sheet's Notes tab (issue #329 X12). */
function notesFromSheet(actorId) {
  const notes = game.actors?.get?.(actorId)?.system?.notes;
  return typeof notes === 'string' ? { notes: notesAsCardText(notes) } : {};
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export function openEntityPanel() {
  return EntityPanelApp.open();
}

export function registerEntityPanelHooks() {
  EntityPanelApp.registerHooks();
}


// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ---------------------------------------------------------------------------
// Panel edits on the canonical GM (issue #321 U05)
// ---------------------------------------------------------------------------

/** What the clicker is told when the canonical GM declines their own edit. */
const ENTITY_EDIT_REFUSAL_TEXT = {
  'invalid':   'the panel cannot make that change — nothing was changed.',
  'no-entity': 'that entity is gone — nothing was changed.',
  'no-detail': 'that narrator-added detail is gone — nothing was changed.',
};

const ENTITY_EDIT_OPS = new Set(['lock', 'pin', 'promote', 'remove']);

/**
 * gmRelay handler for "entity.edit" — runs on the canonical GM, which writes
 * entity records for every user's Entities panel. A record lives on a
 * GM-owned document (an NPC card or settlement Actor, a faction's journal),
 * so a player's own write was refused: the canonical-lock toggle threw, and
 * Pin / Remove did nothing, silently (issue #321 U05). Every user may make
 * these edits — the panel is on everyone's toolbar, and Promote asks the
 * clicker to confirm first. The payload is checked against what the panel
 * can produce: an entity the registry resolves, and for Pin / Promote /
 * Remove a narrator-added detail the panel still shows (not promoted). Each
 * edit reads the record and writes it with no await in between — a Promote
 * that first appends to an NPC card's or ship's Notes tab reads the record
 * again after that write (issue #337 Y35).
 *
 * @param {{ op: "lock"|"pin"|"promote"|"remove", entityId?: string, detail?: string }} payload
 * @param {Object} [_ctx]  gmRelay context — no edit is restricted to a role
 * @returns {Promise<{ applied: boolean, reason?: "invalid"|"no-entity"|"no-detail" }>}
 */
export async function applyEntityEditFromRelay(payload = {}, _ctx = {}) {
  const op = payload?.op;
  if (!ENTITY_EDIT_OPS.has(op)) return refusedEntityEdit('invalid', payload);

  const entityId = typeof payload.entityId === 'string' ? payload.entityId : '';
  const resolved = entityId ? resolveEntityById(entityId) : null;
  if (!resolved) return refusedEntityEdit('no-entity', payload);
  const { typeKey, document, data } = resolved;
  const now = new Date().toISOString();

  if (op === 'lock') {
    await writeEntityFlag(typeKey, document, { ...data, canonicalLocked: !data.canonicalLocked, updatedAt: now });
    return { applied: true };
  }

  // Pin / Promote / Remove act on a detail the panel shows — never a promoted one.
  const detail = typeof payload.detail === 'string' ? payload.detail : '';
  const tier   = Array.isArray(data.generativeTier) ? data.generativeTier : [];
  const shown  = (e) => !e?.promoted && (e?.detail ?? '') === detail;
  const idx    = detail ? tier.findIndex(shown) : -1;
  if (idx === -1) return refusedEntityEdit('no-detail', payload);

  let next;
  if (op === 'pin') {
    next = { ...data, generativeTier: tier.map((e, i) => (i === idx ? { ...e, pinned: !e.pinned } : e)) };
  } else if (op === 'promote') {
    // The entry keeps the text the Promote put in the notes beside the
    // narration id it carries: an X-Card on that narration takes the line
    // out of the notes too (retractNarrationCapture — issue #338 D7).
    // A detail of a narration the X-Card removed is not promoted (issue #342
    // Z44): its capture undo takes it off the card, and nothing would take
    // its line off the Notes tab the narrator reads.
    const narrationId = tier[idx]?.narrationId ?? null;
    if (isNarrationXCarded(narrationId)) return refusedEntityEdit('no-detail', payload);
    const mark     = (e) => ({ ...e, promoted: true, promotedAt: now, promotedText: detail });
    const promoted = tier.map((e, i) => (i === idx ? mark(e) : e));
    if (hasSheetNotes(typeKey) && document?.system) {
      // An NPC card's or ship's notes are its sheet's Notes tab: the detail is
      // appended there, where the narrator reads it — the record's own
      // `notes` was a second store nothing showed (issue #329 X12).
      const sheetNotes = String(document.system.notes ?? '');
      await document.update({ 'system.notes': `${sheetNotes}<p>${escapeHtml(detail)}</p>` });
      // The record as it is after that await: a detail the narrator's capture
      // appended meanwhile is kept — the write was built from the record read
      // before it, and dropped it (issue #337 Y35).
      const fresh     = readEntityFlag(typeKey, document) ?? data;
      const freshTier = Array.isArray(fresh.generativeTier) ? fresh.generativeTier : [];
      const at        = freshTier.findIndex(shown);
      // The X-Card played on its narration during that write (it runs
      // unqueued): its undo dropped the entry while it was not yet promoted,
      // so it left the line — or will, reaching this record after the line —
      // and the line goes back off the tab with no promoted entry written
      // (issue #342 Z44). So does one whose entry is gone otherwise (a Remove
      // meanwhile): a line no entry carries reaches no X-Card. An X-Card
      // after this check finds the mark — its undo reads this record only
      // after its own pause, card and journal writes, sent after the mark —
      // and takes both (D7).
      if (at === -1 || isNarrationXCarded(narrationId)) {
        const html = String(document.system.notes ?? '');
        const back = withoutPromotedParagraphs(html, [detail]);
        if (back !== html) await document.update({ 'system.notes': back });
        return refusedEntityEdit('no-detail', payload);
      }
      next = { ...fresh, generativeTier: freshTier.map((e, i) => (i === at ? mark(e) : e)) };
    } else {
      next = {
        ...data,
        notes:          data.notes ? `${data.notes}\n\n${detail}` : detail,
        generativeTier: promoted,
      };
    }
  } else {
    next = { ...data, generativeTier: tier.filter(e => !shown(e)) };
  }
  await writeEntityFlag(typeKey, document, { ...next, updatedAt: now });
  // A Remove rewrites the record to take content back: the record still
  // stands, so the manifest's `record_removed` never fires, and the changed
  // card rode under CHANGED SINCE THE SNAPSHOT while the cached snapshot went
  // on stating the detail as an established fact (rules/narrator-memory.md 7c;
  // issue #362 AC65). The table decides what the event takes.
  if (op === 'remove') reportSnapshotEvent('entity_detail_removed');
  return { applied: true };
}

function refusedEntityEdit(reason, payload) {
  console.warn(`${MODULE_ID} | entity panel "${payload?.op ?? '?'}" on ${payload?.entityId || '?'} not applied (${reason}).`);
  return { applied: false, reason };
}
