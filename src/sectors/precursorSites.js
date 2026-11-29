/**
 * STARFORGED COMPANION
 * src/sectors/precursorSites.js — Precursor vaults & derelicts as sector sites.
 *
 * The sector generator builds settlements, planets, and a local connection but
 * never the *sites* a sector's trouble so often points at (precursor vaults,
 * derelicts). This module generates those sites from the canonical Starforged
 * oracle arrays (rulebook "Derelicts" / "Precursor Vaults") and shapes them for
 * createLocation() so they become real `location`-type Actors that sit on the
 * sector map.
 *
 * Sites are placed "unexplored": the player can see something is out there
 * (a dim pin behind an undiscovered passage) but the type, name, and interior
 * stay hidden until the site is discovered — by finishing an expedition toward
 * it, or a manual GM reveal (see src/sectors/siteDiscovery.js). Discovery state
 * lives on the dormant `mapData.discoveries[]` array the original sector scope
 * reserved for exactly this.
 *
 * This module is PURE (no Foundry globals) so the generation, theming, and
 * reveal-selection logic unit-test without a live game. The roll source is
 * injected (defaults to the real oracle roller) the same way the rest of the
 * sector pipeline injects rollD100 / rollTableResult.
 *
 * Source: docs/rules-reference/rulebook-summary.md (Derelicts; Precursor vaults)
 *         docs/rules-reference/playkit-rules-and-coverage.md (oracle arrays)
 */

import { rollOracle as defaultRollOracle } from "../oracles/roller.js";
import { wholeWordsFit } from "../context/relevanceResolver.js";

// Region base site count — lawless frontier carries more wrecks and ruins than
// the settled core (rulebook: the Expanse is the wild edge, the Terminus the
// developed hub). A themed sector trouble adds one of its kind on top.
const SITE_COUNT_BY_REGION = { terminus: 1, outlands: 2, expanse: 3 };

/**
 * Classify a sector trouble as precursor-themed (→ a bonus vault) or
 * derelict-themed (→ a bonus derelict). Returns "vault" | "derelict" | null.
 * Keyword-matched against the SECTOR_TROUBLE table wording; conservative so
 * unrelated trouble adds no themed site.
 *
 * @param {string} trouble
 * @returns {"vault"|"derelict"|null}
 */
export function troubleSiteTheme(trouble) {
  const t = String(trouble ?? "").toLowerCase();
  if (/precursor|ancient|awakening|prophec|dreadful power/.test(t)) return "vault";
  if (/derelict|missing|ghost|abandoned|wreck/.test(t)) return "derelict";
  return null;
}

/**
 * Base site count for a region (no theme boost).
 * @param {string} region
 * @returns {number}
 */
export function siteCountForRegion(region) {
  return SITE_COUNT_BY_REGION[region] ?? 1;
}

/**
 * Plan how many vaults and derelicts a sector gets: a region-scaled base split
 * between the two types, plus one extra of whichever type the trouble implies.
 *
 * @param {string} region
 * @param {string} trouble
 * @returns {{ vault:number, derelict:number }}
 */
export function planSectorSites(region, trouble) {
  const base = siteCountForRegion(region);
  let vault = 0;
  let derelict = 0;
  // Alternate the base allocation starting with derelicts (more common than
  // intact precursor vaults), so a 1-site region leans derelict and a 2-site
  // region gets one of each.
  for (let i = 0; i < base; i++) {
    if (i % 2 === 0) derelict++;
    else vault++;
  }
  const theme = troubleSiteTheme(trouble);
  if (theme === "vault") vault++;
  else if (theme === "derelict") derelict++;
  return { vault, derelict };
}

/** Map an oracle Location result ("Planetside"/"Orbital"/"Deep Space") to a klass. */
function normalizeKlass(location) {
  const l = String(location ?? "").toLowerCase();
  if (l.includes("planet")) return "planetside";
  if (l.includes("orbit")) return "orbital";
  return "deep space";
}

/**
 * Roll a single precursor vault from the canonical exterior + interior oracles.
 * Exterior detail composes the player-facing first look; interior detail is GM
 * prep surfaced on discovery.
 *
 * @param {Function} rollOracle — (tableId) => { result }
 * @returns {Object} site descriptor (no id/status yet)
 */
export function generateVaultSite(rollOracle) {
  const location = rollOracle("vault_location").result;
  const scale    = rollOracle("vault_scale").result;
  const form     = rollOracle("vault_form").result;
  const shape    = rollOracle("vault_shape").result;
  const material = rollOracle("vault_material").result;
  const outer    = rollOracle("vault_outer_look").result;
  const inner    = rollOracle("vault_inner_look").result;
  const purpose  = rollOracle("vault_purpose").result;
  const feature  = rollOracle("vault_feature").result;
  const peril    = rollOracle("vault_peril").result;
  const opp      = rollOracle("vault_opportunity").result;

  const firstLook = `${scale}; ${String(form).toLowerCase()} form, ${String(shape).toLowerCase()}, ${String(material).toLowerCase()}. Outer look: ${outer}.`;
  const description = [
    `A precursor vault in ${String(location).toLowerCase()} space.`,
    `Scale: ${scale}. Form: ${form}. Shape: ${shape}. Material: ${material}.`,
    `Outer first look: ${outer}.`,
    `Interior first look: ${inner}. Apparent purpose: ${purpose}.`,
  ].join(" ");

  return {
    type: "vault",
    name: `Precursor Vault — ${form}`,
    klass: normalizeKlass(location),
    firstLook,
    feature,
    peril,
    opportunity: opp,
    description,
    details: { location, scale, form, shape, material, outer, inner, purpose },
  };
}

/**
 * Pick the location-appropriate derelict type table (SITE-TYPE-TABLE-MISMATCH
 * fix, 2026-07): canonically the type weights vary by where the derelict sits
 * — planetside wrecks skew settlement, deep-space ones skew starship. Pure —
 * exported for unit testing.
 *
 * @param {string} location — rolled "Planetside" | "Orbital" | "Deep Space"
 * @returns {string} oracle table id
 */
export function derelictTypeTableFor(location) {
  const l = String(location ?? "").toLowerCase();
  if (l.includes("planet")) return "derelict_type_planetside";
  if (l.includes("orbit"))  return "derelict_type_orbital";
  return "derelict_type";
}

/**
 * Roll a single derelict from the canonical oracles.
 *
 * @param {Function} rollOracle — (tableId) => { result }
 * @returns {Object} site descriptor (no id/status yet)
 */
export function generateDerelictSite(rollOracle) {
  const location  = rollOracle("derelict_location").result;
  const type      = rollOracle(derelictTypeTableFor(location)).result;  // "Derelict starship" | "Derelict settlement"
  const condition = rollOracle("derelict_condition").result;
  const outer     = rollOracle("derelict_outer_look").result;
  const inner     = rollOracle("derelict_inner_look").result;
  const zoneTable = String(type).toLowerCase().includes("settlement")
    ? "derelict_zone_settlement"
    : "derelict_zone_starship";
  const zone = rollOracle(zoneTable).result;

  const firstLook = `${condition}. Outer look: ${outer}.`;
  const description = [
    `A ${String(type).toLowerCase()} in ${String(location).toLowerCase()} space.`,
    `Condition: ${condition}.`,
    `Outer first look: ${outer}. Inner first look: ${inner}.`,
    `Notable zone: ${zone}.`,
  ].join(" ");

  // Title-case the oracle "Derelict starship/settlement" wording for the name.
  const name = String(type).replace(/\b\w/g, c => c.toUpperCase());

  return {
    type: "derelict",
    name,
    klass: normalizeKlass(location),
    firstLook,
    feature: inner,
    peril: "",
    opportunity: "",
    description,
    details: { location, type, condition, outer, inner, zone },
  };
}

/** Disambiguate repeated names within one sector ("Derelict Starship", "… II"). */
function dedupeNames(sites) {
  const counts = {};
  const seen = {};
  for (const s of sites) counts[s.name] = (counts[s.name] ?? 0) + 1;
  return sites.map(s => {
    if (counts[s.name] <= 1) return s;
    seen[s.name] = (seen[s.name] ?? 0) + 1;
    const numeral = ["I", "II", "III", "IV", "V", "VI"][seen[s.name] - 1] ?? String(seen[s.name]);
    return { ...s, name: `${s.name} ${numeral}` };
  });
}

/**
 * Generate the full set of sites for a sector: region-scaled, trouble-boosted,
 * each rolled from the canonical oracles and stamped unexplored.
 *
 * @param {string} region
 * @param {string} trouble
 * @param {Object} [opts]
 * @param {Function} [opts.rollOracle] — injected roll source (defaults to real roller)
 * @returns {Array<Object>} site descriptors with id/status/discovered set
 */
export function generateSectorSites(region, trouble, { rollOracle = defaultRollOracle } = {}) {
  const plan = planSectorSites(region, trouble);
  const raw = [];
  for (let i = 0; i < plan.derelict; i++) raw.push(generateDerelictSite(rollOracle));
  for (let i = 0; i < plan.vault; i++)    raw.push(generateVaultSite(rollOracle));

  return dedupeNames(raw).map(s => ({
    id: generateId(),
    ...s,
    status: "unexplored",
    discovered: false,
  }));
}

/**
 * Shape a site descriptor for createLocation(). Sites are canonical (like
 * sector settlements) so narrator entity-discovery never overwrites them.
 *
 * @param {Object} site   — a generateSectorSites() descriptor
 * @param {Object} sector — the SectorResult (for region label + sectorId)
 * @returns {Object} createLocation data payload
 */
export function buildSiteLocationData(site, sector) {
  return {
    name:            site.name,
    type:            site.type,                 // → system.subtype ("vault" | "derelict")
    klass:           site.klass ?? null,        // → system.klass (issue #326 W74)
    region:          sector?.regionLabel ?? sector?.region ?? "",
    status:          site.status ?? "unexplored",
    firstLook:       site.firstLook ?? "",
    feature:         site.feature ?? "",
    peril:           site.peril ?? "",
    opportunity:     site.opportunity ?? "",
    description:     site.description ?? "",
    sectorId:        sector?.id ?? null,
    canonicalLocked: true,
  };
}

/** Normalise a destination/site label for matching ("The Vault" ≈ "vault"). */
function normalizeLabel(s) {
  return String(s ?? "").trim().toLowerCase().replace(/^the\s+/, "");
}

// The label an unexplored site's pin shows until it is charted
// (sceneBuilder.createSectorScene's site Notes) — the only name the crew can
// give a site they have not reached.
const UNEXPLORED_PIN_LABEL = normalizeLabel("Unexplored Site");

/**
 * The start-of-a-name rung's hits among `candidates` ({ sector, site }
 * entries): the active sector's sites whose name a normalized label `want`
 * begins, else any sector's; none for an empty label.
 */
function begunBy(candidates, want, { activeSectorId = null, siteName = (site) => site?.name } = {}) {
  if (!want) return [];
  const begins = (c) => normalizeLabel(siteName(c.site)).startsWith(want);
  const active = activeSectorId ? candidates.filter(c => c.sector?.id === activeSectorId && begins(c)) : [];
  return active.length ? active : candidates.filter(begins);
}

/**
 * The sites a label names on selectSectorSite's start-of-a-name rung, each
 * as `{ sector, site }`: of the eligible sites (default: undiscovered), the
 * active sector's whose names the label begins (articles aside), else every
 * sector's. Two or more is a label that begins several sites' names: the
 * ladder takes the one at the place the resolver picks (`placeId`), and with
 * no such place an expedition for it is for none of them — never a new
 * destination of its own (siteDiscovery.labelBeginsSeveralSites; issue #407
 * BARE-PREFIX-TWO-SITES-PHANTOM).
 *
 * @param {Array<{id, mapData?: {discoveries?: Array}}>} sectors — campaignState.sectors
 * @param {string|null} label
 * @param {{ eligible?: (site: Object) => boolean, activeSectorId?: string|null, siteName?: (site: Object) => string }} [opts]
 * @returns {Array<{ sector: Object, site: Object }>}
 */
export function sitesBegunBy(sectors, label, {
  eligible = (site) => !site.discovered,
  activeSectorId = null,
  siteName = (site) => site?.name,
} = {}) {
  const candidates = [];
  for (const sector of sectors ?? []) {
    for (const site of sector?.mapData?.discoveries ?? []) {
      if (site && eligible(site)) candidates.push({ sector, site });
    }
  }
  return begunBy(candidates, normalizeLabel(label), { activeSectorId, siteName });
}

/**
 * Choose the site a reveal, a clear or an expedition link targets, across
 * every stored sector. Mirrors selectExpeditionTrack's matching ladder —
 * exact name → whole words of one inside the other (either direction) →
 * (`requireLabelMatch` only) a name the label begins, when it begins one
 * eligible site's name → type keyword (vault/derelict)
 * when one eligible site of that type remains → the sole eligible site — but
 * runs each rung over ALL sectors before the next, weaker one, so a guess in
 * an earlier sector can never preempt an exact match in a later one (issue
 * #300 F07). Within each rung the active sector is tried first: generated
 * names repeat across sectors ("Derelict Starship"), so a namesake in an
 * older sector must not win (issue #321 U48). The two guessing rungs fire
 * only when unambiguous.
 *
 * A label or link that names one site exactly resolves to that site or to
 * nothing: an explicit site id (the expedition→site link) beats every rung
 * and returns null when its site no longer qualifies (already charted /
 * cleared), and so does an exact name — never a sibling the looser rungs
 * would find instead ("…II" contains "…I"; "vault" in a charted vault's name
 * picks the other vault).
 *
 * @param {Array<{id, mapData?: {discoveries?: Array}}>} sectors — campaignState.sectors
 * @param {string|null} label — the expedition destination / command target
 * @param {Object} [opts]
 * @param {(site: Object) => boolean} [opts.eligible] — which sites qualify
 *   (default: undiscovered; clearing passes discovered-and-not-cleared)
 * @param {string|null} [opts.siteId] — an exact link, tried first (its site
 *   or null; a link to no stored site falls back to the label)
 * @param {string|null} [opts.activeSectorId] — tried first on every rung
 * @param {boolean} [opts.requireLabelMatch] — true skips the sole-site guess,
 *   so only a site the label names returns: by name, whole words, a name it
 *   begins (one site's only — the place resolver's start rung, so the two
 *   agree on the expedition's destination; issue #364
 *   EXPEDITION-PREFIX-SITE-LADDER-MISMATCH) or type
 *   keyword — or, for the pin's own "Unexplored Site", the active sector's one
 *   eligible site (the only way a crew can name a site it has not reached).
 *   Used when STAMPING an expedition→site link at creation and when FINISHING
 *   an expedition (a guess would tie — and chart — unrelated expeditions to
 *   the one remaining site: an expedition to Bleakhold charted the frontier
 *   derelict, issue #342 D7); `!reveal-site` and `!clear-site` keep the guess.
 * @param {string|null} [opts.placeId] — (`requireLabelMatch` only) the place
 *   the label names to the place resolver (index.js
 *   resolveCurrentLocationName's pick, by its host document id) — the one an
 *   expedition for this label docks at. Asked on the start-of-a-name rung
 *   alone, when the label begins several eligible sites' names: the one whose
 *   location Actor it is (`site.actorId`) is the site; a place that is none
 *   of theirs names none, as with no place. The resolver picks one of their
 *   locations — the active sector's first — where this rung named neither,
 *   so an expedition for "the Sunk" with "The Sunken Vaults" and "The Sunken
 *   Spire" unexplored linked no site and recorded none, and its finish docked
 *   at one of them and charted neither (issue #364 RESOLVER-AMBIGUOUS-PREFIX).
 * @returns {{ sector: Object, site: Object }|null}
 */
export function selectSectorSite(sectors, label, {
  eligible = (site) => !site.discovered,
  siteId = null,
  activeSectorId = null,
  requireLabelMatch = false,
  placeId = null,
  // A site's name as the table knows it: its location Actor's, when the
  // caller can read it (siteDiscovery.siteDisplayName) — the record keeps the
  // generated name, so a site the GM renamed matched nothing by its new name
  // (issue #326 W75).
  siteName = (site) => site?.name,
} = {}) {
  const all = [];
  for (const sector of sectors ?? []) {
    for (const site of sector?.mapData?.discoveries ?? []) {
      if (site) all.push({ sector, site });
    }
  }
  const candidates = all.filter(c => eligible(c.site));
  const inActive   = (list) => list.filter(c => activeSectorId && c.sector?.id === activeSectorId);

  if (siteId) {
    const linked = all.find(c => c.site.id === siteId);
    if (linked) return eligible(linked.site) ? linked : null;
  }
  if (!candidates.length) return null;

  const want = normalizeLabel(label);
  if (want) {
    const named = all.filter(c => normalizeLabel(siteName(c.site)) === want || normalizeLabel(c.site.name) === want);
    for (const scope of [inActive(named), named]) {
      if (scope.length) return scope.find(c => eligible(c.site)) ?? null;
    }

    const contains = (c) => wholeWordsFit(normalizeLabel(siteName(c.site)), want);
    for (const scope of [inActive(candidates), candidates]) {
      const sub = scope.find(contains);
      if (sub) return sub;
    }

    // A name the label begins, on the ladder that must name its site — the
    // expedition's (index.js: the start's link, the finish's arrival; the
    // finish's reveal) — as the place resolver's start rung takes it
    // (index.js resolveCurrentLocationName): "the Sunk" for "The Sunken
    // Vaults". Only one: a label that begins two names names neither. Without
    // it the resolver found the vault's location for "the Sunk", so nothing
    // was recorded, the ladder linked nothing, and the finish docked at the
    // vault and charted nothing (issue #364 EXPEDITION-PREFIX-SITE-LADDER-MISMATCH).
    // When it begins several, the one at the place the resolver picks — where
    // the expedition docks — is the one, else none: the resolver picked one of
    // their locations, and the finish docked there and charted neither (issue
    // #364 RESOLVER-AMBIGUOUS-PREFIX).
    if (requireLabelMatch) {
      const hits = begunBy(candidates, want, { activeSectorId, siteName });
      if (hits.length === 1) return hits[0];
      if (hits.length > 1) {
        const atPlace = placeId ? hits.find(c => c.site.actorId === placeId) : null;
        if (atPlace) return atPlace;
      }
    }
  }

  const kinds = [
    ...(/vault|precursor/.test(want)     ? ["vault"]    : []),
    ...(/derelict|wreck|ghost/.test(want) ? ["derelict"] : []),
  ];
  const active = inActive(candidates);
  // The pin's own label names the active sector's one unexplored site — when
  // a label must name its site, the guess below never fires (issue #342 D7).
  if (requireLabelMatch && want === UNEXPLORED_PIN_LABEL && active.length === 1) return active[0];
  for (const scope of [active, candidates]) {
    if (!scope.length) continue;
    for (const kind of kinds) {
      const ofKind = scope.filter(c => c.site.type === kind);
      if (ofKind.length === 1) return ofKind[0];
    }
    if (!requireLabelMatch && scope.length === 1) return scope[0];
  }
  return null;
}

/**
 * The site a label names exactly — by its name as the table knows it (its
 * location Actor's, `siteName`) or by the name its record keeps — whatever
 * its state: unexplored, charted or cleared; the active sector's first; null
 * when none. A question of existence, not of eligibility: selectSectorSite's
 * exact rung returns "that site or nothing" for the site a reveal or a link
 * may still take, so a charted destination named by the working label its
 * record keeps — the GM having renamed its location, as its Site Discovered
 * card invites — read as "no such site", and a course by that label minted a
 * second location, record and pin for it (issue #362 AC50).
 *
 * @param {Array<{id, mapData?: {discoveries?: Array}}>} sectors — campaignState.sectors
 * @param {string|null} label
 * @param {{ activeSectorId?: string|null, siteName?: (site: Object) => string }} [opts]
 * @returns {{ sector: Object, site: Object }|null}
 */
export function siteNamedExactly(sectors, label, { activeSectorId = null, siteName = (site) => site?.name } = {}) {
  const want = normalizeLabel(label);
  if (!want) return null;
  const named = [];
  for (const sector of sectors ?? []) {
    for (const site of sector?.mapData?.discoveries ?? []) {
      if (site && (normalizeLabel(siteName(site)) === want || normalizeLabel(site.name) === want)) named.push({ sector, site });
    }
  }
  return (activeSectorId && named.find(c => c.sector?.id === activeSectorId)) || named[0] || null;
}

function generateId() {
  try { return foundry.utils.randomID(); }
  catch { return Math.random().toString(36).slice(2, 10); }
}
