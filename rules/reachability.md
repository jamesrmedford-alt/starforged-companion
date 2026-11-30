# Wiring & data integrity — the dead-feature & drift never-break list

A commit-history review (462 commits, 52 `fix:`) found two bug families that
recur across the *entire* project life — from the earliest F-series playtests
through the T1/T3 entity→Actor migration to the v1.7.30 flow audits — and that
**pass both `npm test` and `npm run lint` every time**. They are two halves of
one concern: a write or a value that never reaches where it needs to.

- **Reachability (read side):** something is produced but nothing consumes it.
  `SITE-ZONE-TABLES-DEAD` (13 tables authored, never registered),
  `FACTION-PACKET-DEAD` (a 17-section packet passed to a parameter nothing
  read), `writeSessionLog` (implemented, never called — F18),
  `CHAR-PC-BLOCK-STARVED` (correct producer + consumer, narrowing adapter
  between), the "surface X to the World Journal / narrator" fixes (Soulbinders
  gap, PROGRESS TRACKS empty, faction descriptions), `FACTION-RECORD-WRITE-ONCE`
  (exported helpers, zero callers), and — 2026-10 — writes a player triggers
  that are GM-gated, so they never land (`SAFETY-PRIVATE-LINES-PLAYER`, the
  Reach a Milestone picker; §8).
- **Data integrity (write side):** one fact lives in two stores and a write
  updates only one. `BOND-ITEM-MIRROR`, `NARR-BOND-RANK-STALE`,
  `LOCATION-DUAL-STORE`, `FACTION-DUAL-STORE` / `FACTION-ATTITUDE-SPLIT-BRAIN`,
  `VOW-FULFIL-SIBLINGS`, and the T1/F3 "write to the Actor, not a dead journal
  page" migration — plus its time-domain twin, a stale whole-object write
  that reverts a concurrent one (`persistResolution` undoing a relayed X-Card,
  2026-10; §9).

Root cause: **reachability and mirror-consistency are invisible properties no
gate checks.** A producer verifies locally; whether anything consumes it — or
whether its mirror still agrees — needs a whole-codebase sweep that
turn-scoped edits skip. These rules make both visible and gateable.

## 1. Reachability gate — nothing ships without a consumer

Before committing a **new** exported function, registered oracle table, oracle
id, world setting, chat command, card flag, or schema field: grep for what
consumes it and confirm the hop that makes it reachable exists.

- **A producer with zero consumers is a bug, not a feature.** Delete it, wire
  it in the same commit, or — if it is a deliberate public API or future hook
  — mark it `// UNWIRED: <who wires it, when>` **and** add a `known-issues.md`
  line. No silent zero-consumer additions.
- The last hop is a *different act* in a *different file*: authoring a table is
  not registering it (`oracles/roller.js`), writing a builder is not calling
  it, adding a setting is not reading it. The prompt's named artifact is done
  when it is **reachable**, not when it **exists**.
- Creation-side twin of CLAUDE.md's "audit consumers when meaning changes" —
  same grep, same same-commit discipline, extended from *on change* to *on
  create*.
- **A comment mention or a Quench-only import is not a consumer.** Count only
  production code that executes: a grep hit in a comment, a JSDoc, a test, or
  `src/integration/quench.js` (test code that merely ships inside the module)
  keeps nothing alive. The 2026-10 audit deleted `setPortraitId` /
  `isReadyForArtGeneration` from all seven entity modules, plus
  `getChronicleForContext`, `annotateEntry` and `shouldApplyMischief`, which
  had looked live only because Quench tests called them. Nor is a
  same-named constant in an unrelated file a use of a setting key — resolve
  the identifier to its definition (or its import) first.
- **A declared test seam is the one exception.** A card flag only tests read
  stays only when it is marked `// TEST SEAM` where it is written,
  `decisions.md` names it, and a composition test holds it to its canonical
  store — the narrator cards' `moveId` / `outcome` and a round entry's
  `outcome`, which the playtest runner and the unit suite read as the move
  as resolved, against the roll on the session record
  (`multiplayerComposition.test.js`, `batchModeTable.test.js`; issue #407).
  Any other flag a test alone reads goes, and the test reads the store.

## 2. Teardown — a superseded path is deleted, not left inert

When a refactor introduces a path that supersedes an old one, remove the old
path in the **same commit**. A green suite after deletion is the proof it was
dead; leaving it is not neutral.

- `FACTION-PACKET-DEAD` left `narrateResolution`'s `packet` parameter and its
  callsite assembly after narration moved to `buildNarratorExtras`; the inert
  `if (!packet) return` guard then silently aborted burn/improve re-narration.
  The safe-looking choice (leave the old path) *was* the bug.
- Additive-only refactors are how you get two paths where one is dead —
  deletion anxiety is the enemy here, not the safeguard.
- **Teardown is bidirectional — retiring a consumer needs the same sweep as
  retiring a producer.** When a change deletes the *reader* of a field or
  section, grep everything it consumed for remaining readers: a write left with
  zero readers is orphaned, not harmless. `LORERECAP-INJECT-ORPHANED` — the
  2026-07 packet retirement deleted the only injector of
  `campaignState.loreRecap`, so `!lore` kept persisting a field nothing read
  and the narrator silently lost the world-lore recap; the issue-#274 review
  caught `forgeBond`'s live `allyFlag` write about to be orphaned the same way.
  Retire the write or re-home the read in the same commit.

## 3. Test the composition, not just the units

For any producer → adapter → consumer chain where the adapter transforms or
narrows, at least one test must exercise the **live composition** — the real
`getActiveCharacter → buildNarratorSystemPrompt`, not
`buildCharacterBlock(handBuiltObject)`.

- `CHAR-PC-BLOCK-STARVED` survived for months *because* `buildCharacterBlock`
  had thorough unit tests fed hand-built full objects. The starving happened in
  the seam nothing exercised. A green unit test proves "this unit works in
  isolation" — it is structurally blind to whether the unit is wired.
- **Fixture state comes from the real producer** (issue #282). A test that
  hand-sets the field its consumer reads proves the consumer, not the hop —
  and when no production code writes that field, it proves a dead feature
  works. Each producer (setting, flag, `campaignState` field, card flag) gets
  at least one test that runs the real writer — on the client that writes it —
  and asserts at the real reader: `tests/unit/multiplayerComposition.test.js`
  on the multi-client harness (Private Lines, oracle results and `!truth` →
  the GM's narration prompt; Take a Break → the next roll; the pipeline's
  roll, on the session record → `!recap session`; a Claude key → command
  routing), or `pipelineNextMoveAdd.test.js` for a single-client hop.
  `RECAP-MATCH-DEAD`: the session recap's "A match was rolled" line read a
  narrator-card `isMatch` flag that no code ever wrote, behind a unit test
  that hand-set it. Pointing the test at the real `postNarrationCard` exposed
  it (the card reads the roll's match from the session record now, issue
  #382 slice 5).

## 4. No speculative API surface

Write the caller and the callee in the same change, or don't write the callee.

- `updateFaction` / `addRumor` / `setProject` / `setSceneRelevant` were all
  exported, all zero-caller — a "complete-looking" entity API written ahead of
  callers that never came.
- A genuinely-wanted API ahead of its callers is a decision → `decisions.md` +
  an `// UNWIRED:` marker, not a silent export.

## 5. Single source of truth — mirrors are write-through, never independent

When one fact lives in two places (a vendor-sheet Item mirroring an entity
record; a World Journal entry beside an entity record; a journal page beside an
Actor flag), declare **one** canonical store and make the other a write-through
mirror updated on **every** change to the canonical value. Two independently
writable stores of one fact will drift — the repo has re-learned this at least
six times.

- The failure is always identical: a *new* write path updates canon and forgets
  the mirror (`BOND-ITEM-MIRROR`, `NARR-BOND-RANK-STALE`), or updates a mirror
  the reader doesn't consult (`LOCATION-DUAL-STORE` — travel-by-move set the
  ship position but not `currentLocationId`), or updates one copy of a fanned
  fact (`VOW-FULFIL-SIBLINGS` — paid one vow copy, not its shared siblings).
- When you add a write to a mirrored fact, grep for **every** store of that
  fact and update all of them, or route the write through the one function that
  fans out (`setBondItemTicks` / `setBondItemRank`; `recordFactionIntelligence`
  syncs `record.relationship` from the WJ attitude).
- `decisions.md` must name the canonical store per fact ("Faction stance: the
  entity record is canonical"; "Progress tracks: single dedicated journal"). A
  fact mirrored with no decision naming the winner is a drift bug waiting to
  happen — record the decision first.

## 6. Resolve identity by stable id, not by mutable display name

Match entities on a persistent id (`vowId`, `siteId`, `connectionId`,
`entityId`), not on a name or label a player can rename or that can collide. A
name/label match is a *fallback* below the id, and it must never mint a
duplicate or silently hit the wrong target.

- `EXPEDITION-FINISH-TARGET` revealed the wrong site because finish matched by
  the expedition's *label*; fixed by stamping a `siteId` FK at creation and
  revealing that exact discovery. `VOW-RENAME-PAYOFF` lost the fulfilment
  payoff when a vow was renamed, because the payoff matched by name; fixed by
  resolving vow copies `vowId`-first. `FOLDER-001` spawned a duplicate sector
  folder every load because "does this folder exist?" matched loosely.
  Placeholder figures were duplicated instead of renamed in place until the
  detector matched the existing record. Issue #301 found three more: the
  connection picker validated its choice's host id and then posted the move
  without it (B01); vow payoffs matched the name across every PC instead of
  the roller's own vow (B02); and the Chronicle was found by
  "Chronicle — {name}" although its journal carried the actor id (B03).
- A cache derived from mutable content is keyed by that content, not by a
  count: the campaign recap kept serving "Vex died." after the entry was
  corrected, because only the entry count was compared (issue #301 B04).
- When only a name is available (narrator prose, a chat command), use a
  **bounded ladder** — exact → whole-word substring → type-keyword-when-unique →
  sole-open — and **stop before guessing** when a wrong guess is costly
  (`requireLabelMatch` on the expedition→site stamp and on the Finish an
  Expedition's reveal is exactly this: no sole-open fallback when *creating*
  a link or when a move *charts* a site — an expedition to Bleakhold charted
  the sector's last unexplored derelict, issue #342 D7; only the GM's
  `!reveal-site` guesses). A rename or an ambiguous name must never fan a
  write to the wrong record.

## 7. World state must survive reload and reconnect

Foundry reloads the world and reconnects clients constantly. Anything created
per-session must be idempotent on reload, and transient locks must reset.

- **Creation guards against re-creating.** `FOLDER-001` (duplicate sector
  folders each load) and "settled settlements moved to Unsorted on reload"
  were both reload re-runs that didn't check for the existing document first.
  A "create the folder / entity" path must be get-or-create keyed on a stable
  id, never an unconditional create.
- **Transient locks reset on `ready`.** A `pendingMove` / `busy` guard
  persisted in world state wedges every later action after a mid-move reload
  (`PLAYTEST-1712 P` — a stale lock triggered a spurious roll). Clear in-flight
  pipeline locks on world ready; see also the `finally`-release constraint in
  CLAUDE.md.
- **Client-local state re-derives on reconnect.** Audio autoplay, PTT, and
  keyed-GM presence are per-client — persist what must survive (autoplay state
  across reconnect) and re-advertise / re-register the rest on `ready`; never
  assume a socket peer's memory carried over. A shared list each client
  advertises itself into is re-advertised on every write of it, too: two GMs
  loading at once each wrote the list they read, and the later write dropped
  the other's id until its next load (the key registries' healing, issue #342
  Z68; the Private Lines list's, issue #345 AA35).

## 8. A GM-gated write on a player-invokable path is a silent failure — relay it

World-scoped settings (`campaignState`) and other users' documents are
GM-writable only. A chat command, card button or dialog that a **player** can
trigger and that guards its write with `if (!game.user.isGM) return` (or
`isCanonicalGM()`) does nothing on that player's client — while the card it
posts claims the effect landed. That is a write that never reaches its store:
the reachability failure on the write side.

- Route the write through `requestGmAction(kind, payload)`
  (`src/multiplayer/gmRelay.js`) and declare the handler in `GM_ACTIONS`. The
  UI (dialog, dice, card) stays on the invoking client; the handler runs once,
  on the canonical GM, serialised behind every other relayed action. With no GM
  connected, `requestGmAction` warns — say so on the card too.
- Handlers take `(payload, ctx)`. Check permissions on `ctx.requesterIsGM` /
  `requesterOwnsActor(actor, ctx)`, never `game.user.isGM` (that is the GM's
  own client). `ctx.requesterId` is **client-asserted**, so also clamp and
  validate payload values to what the UI could legally produce (`bond.apply`
  clamps ticks / momentum; picks must match the card's own choices).
- A one-shot card button is idempotent **on the GM** (in-flight guard + a
  `resolved` / `resolvedActions.<action>` stamp on the card), and its client
  re-arms the button when the click is not delivered (`relayCardAction`). A
  local `disabled` is not a guard — another client, or a re-render, re-arms it.
- A press the handler refuses for whose the card is — `requesterOwnsActor`
  fails, or the card's character is gone — is named with
  `refusePress(ctx, reason, actor)`: the relay has no ack, so the dispatch
  whispers the presser (and the GMs) whose button it is. A refusal logged on
  the GM's console only is a silent no-op on the player's action
  (known-issues RELAY-REFUSED-PRESS-UNTOLD).
- Never call `requestGmAction` from inside a handler on the canonical GM: the
  nested action queues behind its own caller until the caller's run budget
  (`GM_ACTION_TIMEOUT_MS`, or `GM_CLAUDE_ACTION_TIMEOUT_MS` for a `claude: true`
  kind) runs out.
- **Changing *where* code runs needs this audit.** Before the 2026-10 audit
  every client ran every chat command, so the GM's client re-ran a player's
  `!bond`, `!truth`, Set a Flag, … with GM authority and its own dice — those
  writes "worked" by accident. Routing commands to run once (`RUN_ON.AUTHOR`)
  exposed every GM-gated write behind them (`!ptp`'s clock advance stopped
  for players the moment the command ran only on the typist — caught in the
  same audit and relayed as `payThePrice.advanceClocks`). Grep every GM-gated
  write a re-routed path reaches. `SAFETY-PRIVATE-LINES-PLAYER` was the plain case:
  `syncSafetyToCampaignState` returned early on player clients, so no
  player's Private Lines ever reached `campaignState.safety`.

## 9. A long-running pipeline that writes a stale snapshot reverts concurrent writes — merge, don't overwrite

A path that reads `campaignState`, awaits (a confirm dialog, a Claude call,
another relay), then writes the **whole object** back silently reverts every
write that landed in between. The move pipeline did exactly that: a player's
X-Card relayed mid-narration set `xCardActive`, then `persistResolution`
wrote the pre-X-Card snapshot over it — the card said "paused", the narrator
kept going. The narrator-sidecar persist and scene start / end had the same
shape, and so would any Take a Break, safety flag, Private Lines, `!bond` or
`!truth` write that raced them.

- Re-read the store **immediately** before the write (no `await` between the
  read and the `set`) and write only the fields this path owns
  (`writeOwnedFields(campaignState, fields, label)` — or
  `persistCampaignStateFields`, which logs a refusal instead of throwing —
  over `mergeOwnedFields`, `src/factContinuity/sceneLifecycle.js`) — or, when the
  path owns a wide slice, merge per a documented field policy
  (`persistResolution`'s `mergeWithLatestState`: relay-owned fields take the
  stored value, id lists union, legacy ticks take the higher count, scene
  ledgers via `mergeSceneLedgers`). Owning a field is not enough when others
  write it too: the narrator sidecar owns the scene ledgers but a `!truth`
  relay writes them, so its persist merges them (`persistSceneLedgerFields`)
  instead of replacing them. End a Session held its snapshot across a Claude
  call and wrote it whole — reverting a move and resurrecting its released
  `pendingMove` lock.
- **A store can lag the world by a delivery.** Re-reading before the write
  defends against a snapshot held across an await, not against another
  client's write still in flight: a co-GM's write built from a cache that has
  not yet seen a release lands after it and carries the old value back. A
  fact only one client knows is defended by that client — the move lock's
  claimant remembers the claims it released and puts the lock back when a
  write carries one back (`restoreLockOverCarriedBackClaim`,
  LOCK-RESURRECTED-BY-COGM-STALE-WRITE). The lock's three fields are written
  by its own paths only (claim, release, the W25 handover, the ready reset);
  every other writer takes them from the store.
- A safety-critical flag is read **live** at the point of use, not from the
  snapshot (the narrator's `isXCardActive` checks the stored setting too).
- Writers that must not interleave run through one queue (the `gmRelay`
  handler queue on the canonical GM); a merge is still needed for the
  pipeline, which runs outside it. A safety action must not wait in that
  queue behind a slow handler: the X-Card and the Private Lines sync run
  unqueued (issue #345 D5), which is safe only because each reads and writes
  the store with no `await` between, and no handler writes back a snapshot
  held across an `await`.
- **Writers of different kinds share one write chain.** Each writer kind
  serialised against its own kind only — two captures (X44), two clock
  writes (W53) — so a clock advance sent inside the oracle capture's round
  trip still erased the result its Pay the Price card had just recorded, and
  so did the `!oracle` follow-up's scene start (issue #342 Z17). The
  campaignState read-and-set writers on a client run through
  `serialiseCampaignStateWrite` (`src/multiplayer/campaignStateChain.js`),
  each reading the store at its turn, once the write ahead of it has landed —
  the fire-and-forget writers, and since CAMPSTATE-CHAIN-PARTIAL and
  CAMPSTATE-CHAIN-REST every other one: the relay handlers' writes, the
  move's record (`persistResolution`), every `writeOwnedFields` writer, the
  next-move claims and grant, the move lock's paths, the commands' and
  panels' writes, the entity registrations and migrations (a Take a Break or
  a move's record read inside an oracle capture's or an X-Card pause's round
  trip put the cache's old fields back). A new writer joins the chain
  (`tests/unit/campaignStateChainSweep.test.js` fails on one that does not),
  and a chained task never waits on another one (it would wait for itself).
  A task reads the store at its start, with no await before the read or
  between the read and its write. The X-Card's pause is the one write that
  jumps the chain
  (`runCampaignStateWriteNow`): it waits for nothing, and every chained write
  that has not yet read the store waits for it to land — an oracle card
  captured while the pause was on its way carried `xCardActive: false` back
  (CAMPSTATE-CHAIN-PARTIAL).
- **A writer that fires on every message keeps out of campaignState.** The
  chat-activity stamp wrote `{ ...cached, lastSessionTimestamp }` on the
  canonical GM whenever a message landed on a due stamp — and a relayed
  X-Card's, Set a Flag's, Take a Break's or End a Session's own card is such a
  message, created while the handler's write is still on its way: the stamp,
  built from the cache without it, landed after it and undid it (issue #342
  Z01). It is its own setting (`sessionActivity`) now; a fact that is not
  campaignState's to hold gets its own key rather than a whole-object write.

## Detection — the mechanical sweep

The rules above **prevent** new dead surface; they do not **find** existing
dead surface. This file's own cited examples (`addRumor`, `setProject`,
`setSceneRelevant`) sat dead in the tree for months after being written up here
— until the 2026-07 unreachable-code audit
(`docs/flows/unreachable-code-audit.md`, issues #269–#277) swept for them. Run

```bash
node scripts/deadscan.mjs            # advisory report
node scripts/deadscan.mjs --strict   # exit 1 on DEAD findings (CI-suitable)
```

for the mechanical half, in a couple of seconds. It counts consumers in three
corpora — production (`src/` minus `src/integration/`), Quench
(`src/integration/`) and tests (`tests/`) — after stripping comments, so a
comment mention is never a consumer, and with string and template text
blanked, so a name inside a longer string — a function's own log line — is
not one either (issue #326 W82: three exports passed `--strict` on their own
`console.warn`). A string that is one whole identifier (`fn: "applyThing"`, a
string dispatch) and template `${…}` code still count; settings keys are
matched in the text with its strings intact. It reports:

- **DEAD exports** — no consumer anywhere (multi-definition aware: N sibling
  copies with no external consumer are dead N times), unless on `module.api`;
- **DEAD settings** — registered, never read or written in production. Keys
  registered through a constant (`SETTING.KEY` map or a bare `KEY` const) are
  resolved; a reference to that constant counts only in its defining file or
  a file that imports it from there (named, aliased, namespace, dynamic or
  re-exported), so a same-named constant elsewhere cannot mask a dead setting;
  a key the registering file neither defines nor imports is listed as
  unresolved, never guessed;
- **QUENCH-ONLY** exports / settings — used only by `src/integration/`: dead in
  production (the 2026-07 scan counted Quench as a consumer, which is how the
  seven entity art helpers passed it);
- **TEST-ONLY** exports and the informational **TEST-SEAM** bucket (`_reset*`,
  `*ForTests`, `_`-prefixed);
- **UNREACHABLE modules** — no static or literal dynamic import path from a
  production entry point (`module.json` `esmodules`, minus the Quench entry).

`--strict` exits 1 on any DEAD export or setting, and CI runs it that way
after lint (issue #282 item 5). Four unit tests sweep for what the scan
can't see:

- `tests/unit/campaignStateFields.test.js`: every campaignState field (the
  schema keys, plus every field seen on a name that only holds campaignState)
  has a writer **and** a reader in `src/`, and the merge-policy field lists
  name only live fields. A schema default is not a producer. This is the
  2026-10 audit's one-off grep (`progressTrackIds`, `pendingClarification`,
  the End-Session foci) made permanent. Its first run removed eleven dead
  schema fields, re-pointed the Private Channel's location line at the field
  `!at` actually writes, and marked `canonicalTruthSlugs` UNWIRED.
- `tests/unit/hookGates.test.js`: every `create*` / `update*` / `delete*`
  document hook handler (these fire on every client) carries an
  `isCanonicalGM()` or author check, in its body or a same-file helper it
  calls. Handlers that only re-render or mirror into their own client are
  listed as local-only, with the reason, and may contain no shared write;
  one that writes only its own GM's entry of a per-user registry (the key
  registries' healing — the one fact only that GM's browser knows) is listed
  as own-entry, with the reason.
  Its first run gated the sector-overview rewrite, which ran on every
  client.
- `tests/unit/campaignStateChainSweep.test.js`: every
  `game.settings.set(MODULE_ID, "campaignState", …)` in production code runs
  on the client's write chain (§9) — inside a `serialiseCampaignStateWrite`
  / `runCampaignStateWriteNow` / `serialiseClockWrite` call, or in a named
  helper that only such a call reaches — unless listed off it with a reason
  (none today). Its first run listed the 27 writers CAMPSTATE-CHAIN-REST put
  on the chain.
- `tests/unit/campaignStateKeyClassification.test.js`: every campaignState
  field (the same list as `campaignStateFields.test.js`) says who writes it —
  store-owned, an id list, a scene ledger, merged by a rule of its own,
  pipeline-written (naming the pipeline module that assigns it) or unwritten
  — and the classification is checked against `STORE_OWNED_FIELDS`,
  `ENTITY_ID_LISTS` and `SCENE_FIELDS` and against what a move's record
  (`persistResolution`) really writes when the store and the working copy
  differ on every field (§9). The record keeps the working copy for any field
  no list names, so a field only its own writer writes was put back to its
  move-start value by the next move — `crewSupply` and three session fields,
  issue #362 AC55; a new field now fails here until it is classified (issue
  #364 CAMPAIGNSTATE-KEY-CLASSIFICATION).

Known blind spot: a *live*
same-named function masks parallel-dead siblings (`FORMATFORCONTEXT-DEAD` hid
behind the truths module's live `formatForContext`), and the scan cannot see
dead internal functions, dead campaignState fields or a GM-gated write a
player can never land — which is why the flow-trace audits in `docs/flows/`
remain the load-bearing check. Run the scan at least once per release cycle and
after any refactor that retires a path.

## The through-line

`npm test` and `npm run lint` both signal "done" and both are blind to
reachability, mirror drift, identity resolution, reload survival, player-side
GM-gated writes and stale-snapshot overwrites — every rule here guards a
property the gate cannot see unless a test is written to look (the unit-test
stub user is a GM unless a test opts into `asPlayer()`, and a single-client
test never sees a second client or a concurrent write). Issue #282 gave the
suite the means to look — use them:

- The `tests/setup.js` stubs enforce Foundry's permission model: a player's
  world-setting write, a non-author's chat-message edit and an actor update
  without OWNER all reject. Seed fixtures with `withoutPermissionChecks(fn)`
  (or `game.settings._store`), never by turning the checks off around the
  code under test.
- A player-invokable path (§8) is tested on `simulateTable`
  (`tests/helpers/multiClient.js`): type it on a player's client, then
  assert where it ran, what reached `table.world`, and what each client saw.
  Every `CHAT_COMMAND_ROUTES` entry runs under every table shape in
  `multiplayerRouting.test.js`; a new route without a sample there fails.
- A stale-snapshot write (§9) is tested by holding the pipeline on a
  deferred promise while relayed writes land, then releasing it
  (`multiplayerConcurrency.test.js`).
- Real Foundry permissions and socket delivery are checked by the
  second-client E2E suite (`test/ci/playwright/multiplayer.mjs`, run by
  `e2e.sh` after Quench): a GM and a player in two real browsers.

A **flow
trace** — following a value from source until it reaches a sink (or dangles),
and following a fact's writes to every store (or misses one) — is the one
verification act that catches this class, which is why the
`docs/flows/*-flow.md` audits found every instance. When you add a feature to a flow, update that flow doc's
injection/consumption map in the same commit: naming the consumer (and every
store) *is* the gate.
