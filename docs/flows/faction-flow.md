# Faction lifecycle flow — as implemented

How factions are born, where their state lives, what updates it, and what the
narrator actually sees — verified against source (v1.7.30 cycle). Sibling
docs: `narrator-context-flow.md`, `character-detail-flow.md`,
`connection-flow.md`.

Prompted by: "I'd like the same treatment applied to faction lifecycle".
All five audit defects were **fixed in the same cycle** ("Please address all
identified issues") — §3 is the resolved ledger, §4 the dispositions.

## 1. The two faction stores (and a half)

**World Journal faction entries** (`src/world/worldJournal.js`): pages on
"World Journal — Factions", flag `factionEntry`, shape
`{ factionName, attitude, summary, … }` with `attitude ∈ hostile | neutral |
allied | unknown` (`FACTION_ATTITUDES`). Written by
`recordFactionIntelligence` — from the detection pass (new narrator-named
factions are WJ-surfaced immediately, gated on `entityExistsForName`) and
from `attitudeShift` state transitions. Every detection write — the
auto-surface in `routeEntityDrafts` included, since issue #335 Y02 — carries
the narration's `narrationId`, so an X-Card on that narration deletes a page
it made and restores one it rewrote (`undoNarrationEntries`, issue #329 X01);
the auto-surface was unstamped and the removed faction stayed in [4e]. Read
by `getFactionLandscape` (most recently updated first: up to 3 for the
detection pass, every one for the narrator's [4e] merge — `{ limit }`) and
`!journal faction` commands.

**Identity by name** (issue #336 Y31): one faction is one page and one
stance whatever article, case or spacing names it. Every faction lookup by
name keys on `factionNameKey` (`faction.js` — lowercased, whitespace
collapsed, a leading "the" / "a" / "an" dropped): the record
(`findFactionByName`, an exact match first), the Factions page
(`recordFactionIntelligence` updates the page matching by key under its own
name, and a new page takes the matching record's name; `getFactionEntry`),
the entity gates (`entityExistsForName`'s faction branch,
`entityExistsAnyType`) and the landscape's dedup (`mergeFactionLandscape`).
The detection prompt names factions with the article ("the Compact"), so a
shift for "The Iron Syndicate" used to make a second page and never reach
the "Iron Syndicate" record — one faction, two stances in [4e]. The other
World Journal categories keep exact titles.

**A rename in the Journal sidebar** (issue #345 AA18): the faction's host
JournalEntry is what the GM renames and what the Entities panel shows, so its
name is authoritative, as an Actor's is for the Actor-hosted types. The record's
`name` and the faction's World Journal page (its title and `factionName`,
found by the page's `entityId` backlink to that journal, else by the old name's
key) follow it — live on the canonical GM (index.js's `updateJournalEntry`
hook → `migrator.followEntityJournalRename` → `worldJournal.renameFactionEntry`)
and at world load (`syncEntityRecordNames`). A creature's record follows its
journal the same way. The sync covered Actors only, so the narrator kept the
old name and a narration naming the new one proposed a second faction (a
second Factions page, a draft row for a second record). A Factions page that
already holds the new name is another faction's log and is left alone.

**Faction entity records** (`src/entities/faction.js`): journal-entry-backed
records with the full Starforged shape — type/subtype, influence,
dominion/leadership, `projects[]`, `rumors[]`, quirk, and
`relationship ∈ antagonistic | apathetic | distrustful | does_business |
open_alliance | temporary_alliance | warring | unknown`. Created only by
draft-card confirmation (the Sector Creator rolls a faction's name onto the
sector — `sector.faction` — and makes no record), which since
2026-07 reconciles any WJ intelligence and rolls the faction oracles
(`seedFactionRecord`), then mirrors the faction into the World Journal with
no attitude — the entry keeps the one the narration established (a new
entry starts `unknown`) — backlinked by the record's host JournalEntry id
(`findFactionByName(…).id`, as the reconcile writes it). The mirror passed
`attitude: "unknown"` and the record's `_id`, resetting a hostile faction to
unknown and re-pointing the backlink (issue #321 U28). A creation whose
registration the world refused leaves its journal unlisted; the next creation
of that faction — matched by `factionNameKey` — adopts it instead of making a
second (`registry.adoptUnlistedEntityJournal`, a creature's creator likewise),
and the canonical GM's world load lists a faction or creature journal its list
misses (`migrator.registerUnlistedEntityActors` — known-issues
JOURNAL-ORPHAN-ON-REFUSAL: a retried Confirm made a second journal, the first
left unlisted and never seeded). A creation whose page the world refused after
its journal landed leaves an entry flagged as the faction's with no page —
no record for the adoption or the load listing to read: the next creation of
that faction completes it, giving it its page (the new record, under the id
the entry's `entityId` flag names) before registering it
(`adoptUnlistedEntityJournal`'s `page` — known-issues FACTION-PAGELESS-JOURNAL,
the Chronicle's issue #342 Z62 shape: the retried Confirm made a second
journal and the first stayed empty and unlisted for good; a creature's
creator passes its page too — CREATURE-PAGELESS-JOURNAL). That listing lists the record bare, so a
Confirm that then finds the faction listed (U25's "exists" path) finishes it
— the seed, the stance reconcile and the backlinked World Journal mirror its
creation would have run, each a no-op once done
(`entityExtractor.completeListedEntity` → `reconcileConfirmedFaction` /
`mirrorConfirmedFaction`, the creation's own two steps); and until something
reconciles a record whose stance is still `unknown`, [4e] shows the stance its
World Journal attitude maps to (issue #342 Z60 — the bare record hid the
hostile stance the narration had given it, and the retried Confirm only marked
the row). Read by the relevance resolver → ENTITIES IN SCENE cards
(`formatEntityCard` has a faction field table including `relationship`) and
the entity panel (which shows `relationship` as a label and edits no record
field — the GM's manual stance correction is `!journal faction "Name"
<attitude> — summary`).

**The half-store:** `sector.faction` — a bare control-faction name string on
the active sector, rendered in the ACTIVE SECTOR block. Static, name-only.

## 2. What the narrator actually sees

- **Matched entity cards** render the full record (type, influence,
  `relationship` stance, latest project, quirk, description, generative-tier
  details) when the relevance resolver matches the faction's name — and
  since 2026-07 the [4e] landscape carries the four most recently updated
  factions' stance lines on every call regardless of matching.
- **The faction landscape reaches every narrator call** ([4e], 2026-07):
  `mergeFactionLandscape` merges the entity records (canonical stance +
  type + latest project) with every World Journal faction (a WJ-only one
  gives its attitude + known goal), deduped by name — a record wins its
  name — and ranks them most recently updated first (a faction's time is the
  later of its record's `updatedAt` and its WJ entry's), capped at 4. Until
  issue #342 Z13 the records came first in creation order, so a campaign's
  first four records held the block for good and no newer faction — a fifth
  record, a faction a narration had just named — ever reached it. ACTIVE
  THREATS [4d] and ESTABLISHED LORE [4f] ride the same seam.
  `describeWorldJournalState` still feeds the detection Haiku the three most
  recently updated WJ factions — the newest end of the same recency-ranked
  map the narrator writes with.
- **Generative tier works.** The paced/move tier-update pass is
  type-agnostic (`runNarrationTierUpdate` maps matched ids + types), so a
  matched faction accrues salience-gated development details like any other
  entity — the one narrative write the record receives.

## 3. Audit defects — all resolved (v1.7.30 cycle)

| Code | Class | Defect → fix |
|---|---|---|
| FACTION-PACKET-DEAD | LOSE-PLOT | The assembler packet was built at three callsites and never read → **retired from all live paths** (index Step 8, burn-momentum, improve-result — whose `if (!packet) return` guard had silently aborted re-narration on assembly failure; the 2026-10 post-merge review found those two re-narration calls still passing `null` in the removed packet's argument slot, so `narrateResolution` received `null` for campaignState and re-narration failed into a console warning — now `narrate(synthResolution, campaignState, { speakerActorId })`, describing the PC who rolled). The load-bearing sections now flow through `buildNarratorExtras`: **[4d] ACTIVE THREATS** (top 4), **[4e] FACTION LANDSCAPE** (`mergeFactionLandscape` — records canonical, WJ-only merged in, most recently updated first since issue #342 Z13), **[4f] ESTABLISHED LORE** (recent 5, clipped), gated on the existing `threatsInContext` / `factionLandscapeInContext` / `loreInContext` settings. The assembler module was later deleted outright (#271, see `unreachable-code-audit.md`) |
| FACTION-DUAL-STORE | WRONG-DETAIL | Two unreconciled records per faction → draft-confirm now reconciles: the new entity record inherits the WJ entry's attitude (mapped) and the WJ entry backlinks the record via `entityId` (the host JournalEntry id); the WJ entry remains the intelligence log under the record's canon. Since issue #321 U28 the confirm's WJ mirror keeps the established attitude and that backlink — it wrote `unknown` and the record's `_id` |
| FACTION-ATTITUDE-SPLIT-BRAIN | WRONG-DETAIL | Attitude shifts wrote only the WJ store → `recordFactionIntelligence` itself syncs every attitude write (detection transitions, `!journal faction`, auto-surface) onto `record.relationship` via `ATTITUDE_TO_RELATIONSHIP` (hostile→antagonistic, neutral→apathetic, allied→open_alliance; unknown never overwrites — the record's relationship or, since bug audit 15 AD07, the journal entry's own attitude). The record is the canonical stance home — decisions.md |
| FACTION-RECORD-WRITE-ONCE | LOSE-PLOT | Records frozen at creation → `seedFactionRecord` rolls the Starforged faction oracles (type + per-type subtype, influence, quirk, first project) on draft-confirm, idempotent via the new `seeded` flag; the attitude sync above gives the record its narrative write path; generative-tier accrual unchanged. `addRumor`/`setProject` remain panel/API affordances |
| FACTION-DETECTOR-ONLY-CONTEXT | INVENT-RISK | The narrator never saw the landscape the detector classified against → resolved by [4e]: the narrator now reads the same political map, with a stances-are-established guard sentence |

## 4. Design-level exposure — dispositions (2026-07)

- **Faction stance now has a canonical home**: the entity record's
  `relationship`, with the WJ `attitude` as the coarse intelligence layer
  that maps onto it on every write (decisions.md → "Faction stance: the
  entity record is canonical"). `sector.faction` stays a name-only flavor
  mention (unchanged).
- **No dissolution lifecycle — reaffirmed.** `active` stays dormant until a
  real need appears; the landscape block rotates to the recently updated
  factions (it ranks by recency since issue #342 Z13 — before that it held
  the first four records created).

## 5. What held up under audit

New narrator-named factions get an immediate durable WJ home (auto-surface,
2026-06) instead of dying in an unconfirmed draft — once: the auto-surface
skips a faction this pass's `factionUpdates` (routed first) or an earlier
pass already put on the journal, so one mention is one encounter (issue #331
X33) — and the draft Confirm's backlink and mirror log none on a page that
exists (`encounter: false`; the mirror's description is the first encounter
only of a page it starts — FACTION-CONFIRM-TWO-ENCOUNTERS); the new-faction WJ loop
correctly skips names that already have entity records; matched faction
entity cards render the full record including stance and latest project;
the generative tier accrues narrative development for matched factions;
and `!journal faction "Name" <attitude> — summary` (hostile / neutral /
allied; `unknown`, or none, leaves the stance alone in both stores — the
World Journal entry keeps its attitude as the record keeps its relationship,
bug audit 15 AD07) is the GM's manual stance
correction — `recordFactionIntelligence` writes the World Journal attitude
and maps it onto the record's `relationship` (`applyAttitudeToFactionRecord`).
The entity panel shows the stance but edits no record field: its only edits
are lock / pin / promote / remove (`ENTITY_EDIT_OPS`).
