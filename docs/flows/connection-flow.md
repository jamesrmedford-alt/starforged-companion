# Connection flow — as implemented

A stage-by-stage map of the connection (NPC bond) lifecycle as the code
actually implements it, verified against source (post-PR #257; `!bond`, the
connection picker and the won-fight Deepen button updated for the 2026-10
audit's GM relay). File references name the owning function; line numbers
drift, so search by symbol. Sibling docs: `combat-flow.md`, `vow-flow.md`,
`exploration-flow.md`.

The authoritative record is a `character`-type **Actor** (NPC card) tagged
`flags[MODULE].entityType:'connection'` (FOLDER-002 — never match bare
`type==='character'`), with the connection record on
`flags[MODULE].connection` (`relationshipTicks`, `bonded`, `rank`, `active`)
and the Actor id listed in `campaignState.connectionIds[]`
(`src/entities/connection.js`). **Two mirrors exist**: the entity record
(authoritative — scores Forge a Bond, feeds entity cards) and a PC `progress`
Item with `system.subtype:"bond"` (the vendor sheet's Connections tab and
CHARACTER STATE). Since the BOND-ITEM-MIRROR fix, `markRelationshipProgress`
mirrors `relationshipTicks` onto the bond Items (`setBondItemTicks`), so the
two stay in step; `loseConnection` (`!sever`) writes the record's
`active: false` through as `flags[MODULE].lost` (`setBondItemLost` — issue
#330 D10; a module flag, not the vendor's `completed`, which the sheet shows
as a forged bond); and `forgeBond` writes `bonded: true` through as that
`completed` (`setBondItemForged` — issue #342 Z57: the forge reached the
record only, so the sheet and CHARACTER STATE never showed the bond); and a
rename — `updateConnection`'s, or the NPC card's in the sidebar
(`syncEntityRecordNameOnUpdate`) — renames them (`connection.renameBondItems`
→ `setBondItemName`, found as the connection was named: BOND-ITEM-NAME-STALE,
the Connections tab and CHARACTER STATE kept the old name). The Items are keyed by the record's `_id`
(`flags[MODULE].connectionId`, written by every creator) and matched by it
alone (`actorBridge.bondItemsFor`); the name reaches only an Item with no
key, and only the PC's one of that name — a same-named sibling's Item is
never written, and a renamed connection's Item is still found (issue #314
Q04: `byId || byName` let the name override the key, and the rank writers
passed the host Actor id, which no Item carries).

## 1. Meet (creation)

Four paths converge on `createConnection()` — five with a GM's own NPC: the
Entities panel's **＋ New NPC** (GM only) posts a New Entities card with that
one row (`entityExtractor.offerNewPerson`, `newPerson`), offered to each PC
and No one, so its Confirm makes the card as a detected one is made (issue
#362 D10 — no GM-facing path made an NPC card). It registers the NPC card's id
in `connectionIds` on the caller's copy and on the latest stored campaignState
(`registerEntityIdInStore`, on the GM's campaignState write chain —
CAMPSTATE-CHAIN-REST) — never by writing the caller's copy whole, which
reverted a relayed X-Card when the caller was the move pipeline (issue #300
F14). Sector creation passes `persist: false` and registers everything in its
final `storeSector` write. A creation whose registration the world refused
leaves its card unlisted; the next creation of that name (and sector) adopts
it instead of making a second card (`registry.adoptUnlistedEntityActor` —
every Actor-hosted creator does), and the canonical GM's world load lists any
flagged entity Actor its list misses (`migrator.registerUnlistedEntityActors`
— issue #337 Y34: a retried draft Confirm made a second "Vex"). A Confirm that
then finds the card listed finishes what its creation died before
(`entityExtractor.completeListedEntity`, each step a no-op once done — issue
#342 Z60): the portrait for a card with none, and the scene-ledger facts
recorded under its name promoted to it; its bond is §2's.

- **`make_a_connection` move** — the resolver carries text-only outcomes; the
  actual creation rides the post-narration discovery pass (hits only), on the
  GM that narrated the move — canonical when it claimed the move lock; a
  lower-id keyed GM joining while the narration was written left the hit
  saying "Connection made" with no one made (issue #345 AA34; a round's
  likewise): `runDiscoveryDetection` → `runCombinedDetectionPass` (Haiku —
  shown the player's line beside the narration, so a person the line names
  and the narration only shows is detected under that name, in full:
  known-issues PLAYER-NAMED-PERSON-GETS-NO-CARD, `narrator-context-flow.md`
  §2) →
  `routeEntityDrafts` auto-creates one connection draft — the one the
  player's line names, else the interpreter's target names, else the first
  detected; the hit's figure is chosen before anything is made, the newly
  detected people counted with the pending rows and the known NPCs the move
  names (`chooseConnectionFigure`, `slot.choice`; issue #362 AC19 — the
  first person the detector listed took the hit before the line was read,
  so a bystander the prose named first, or a deckhand beside the known NPC
  the line named, became the roller's connection, and the one the move was
  with was queued; a Batch Mode round's hit chooses the same way, by its
  own entry's line, among the newcomers its own roller met — it took one
  of them before the known NPC its line named was tried)
  (`buildConnectionSeedData` → `createConnection` →
  `registerConnectionOnActiveCharacter`, which also creates the PC's bond
  Item — on the roller's PC: the narration's `actorId` rides
  `runPostNarrationPasses` → `runDiscoveryDetection` → `routeEntityDrafts` —
  then the silent portrait, started, §1 below).
  Its dedup — the detection prompt's ESTABLISHED list, the parse's and the
  route's `entityExistsAnyType` / `entityExistsForName`, the listed NPCs
  `connectNamedFigure` matches; and against the pending draft rows, the
  dismissed names, the records and the reply's other names, a name with or
  without its leading article (`draftNameKey` — "The Ashen Wake" and "Ashen
  Wake" were two pending cards for one ship, known-issues
  DRAFT-CARDS-FOR-ONE-SHIP; a pending person is listed with their pronouns and
  description, issue #397 Code fix 5) — reads the store's entity id lists as well
  as the move's copy (`withStoredEntityIds`): the move holds the copy it
  read before its lock claim, and an NPC the GM confirmed from a draft card
  while the move was confirmed or narrated was in no list it read, so the
  hit made a second card with a second bond (issue #347 AB09).
  When it creates none, an NPC the move names (`namingText`: the player's
  line and the narration — by their whole name, or by their first or last
  name alone as a one-word name is named in any typed line
  (`relevanceResolver.namesOneWordName`: a whole word written with its
  capital, or in address position — issue #364 PART-NAME-CAPITAL-RULE-TWINS:
  the capital check kept here had no address position, so "archer, keep a
  berth for me" named him for relevance and not for the connection; a whole
  name of one word is named the same way — `namesWholeName`, issue #364
  CONNECTION-WHOLE-NAME-ANY-CASE: matched in any case, "an echo on the
  scanner" named an NPC called Echo — while a name of several words is still
  matched whole in any case), a word
  of a name the text names in full being that figure's: "Archer" for Vuldar
  Archer, never Mara Archer beside a "Vuldar Archer" — `figuresNamedIn`,
  issue #362 AC18: the whole name only, so a hit with a known NPC called by a
  short name said "Connection made" and made nothing; and, in a round, a
  figure its own roller met) whom the detection pass leaves out becomes the
  roller's connection (`connectNamedFigure`): a pending draft row is
  confirmed (`confirmDraft` with the roller's `actorId`; issue #325 W23 —
  the card said "Connection made" and nothing was made, and a later Confirm
  bonded the old narration's PC); an active listed NPC card — a crewmate's
  contact — gets the roller's bond Item, no second card ("give focus to an
  existing relationship"; the Item this creates carries the narration's id,
  `bondedByNarrationId` — `registerConnectionOnActiveCharacter`'s
  `narrationId` → `actorBridge.createCharacterBondItem` — as does the bond a
  confirmed row adds to an NPC who exists already: an X-Card on that
  narration takes that bond back, `safety.js` →
  `actorBridge.retractNarrationBondItems`, found by the stamp and never by
  name — the NPC's card stays, a bond the PC held before the hit carries no
  stamp and is not touched, and one the table has marked since stays with
  the GMs whispered whose, `postKeptBondsNotice`; the hit made no card, so the
  X-Card removed the narration and left its bond on the sheet — issue #364
  DELETED-NPC-NAME-REFERENCES, the maintainer's ruling; the bond a confirmed
  row adds carries that row too, `bondedFromDraft` — the card's id and the
  row's index, `confirmDraft`'s link — and the X-Card that takes the bond
  back reopens the row, `retractNarrationBondItems`'s `reopen` →
  `entityExtractor.reopenConfirmedDraftRow`, pending again or as a removed
  NPC's row goes; a kept bond's row stays confirmed — issue #364
  XCARD-BOND-DRAFT-ROW-CONFIRMED: the row stayed confirmed by a beat the
  table removed); a connection row the GM dismissed is taken off
  `dismissedEntities` and confirmed as the roller's, as a pending row is
  (issue #345 AA19 — the detection pass leaves an established or dismissed
  name out). Which one is the player's line's to say (`lineText`; a Batch
  Mode round's hit, its own entry's line — `connectionRollers[].lineText`,
  issue #347 ROUND-CONNECTION-LINE-JOINED: the round's lines joined named
  another player's NPC as the roller's): the one
  it names, else — naming none — the one the narration names, else the one
  the interpreter's target for the move names (free-flow: `narrateResolution`'s
  `moveTarget` → `runPostNarrationPasses` → `routeEntityDrafts`' `targetName`;
  KNOWN-NPC-CONNECTION-NO-TARGET — "I win her over" with two known NPCs in the
  narration got the GMs' notice); several, none
  another player's NPC as the roller's; and its candidates are only the NPCs
  its own line or the narration names — `narrationText` —
  ROUND-CONNECTION-OTHER-LINE-CANDIDATE): the one
  it names, else — naming none — the one the narration names; several, none
  is guessed and the GMs are whispered which (issue #347 AB10 — the first
  pending row named anywhere was confirmed, so a hit with Sable whose
  narration had pending Dace at the bar bonded Dace, and the pending rows
  outranked the known NPC the line named). A hit that ends with no one made
  for any other reason — nobody new detected and no NPC named, a creation
  that failed, a row no longer pending, a round's newcomer it could not
  place — whispers the GMs "Make a Connection — no connection made" too
  (`postNoConnectionNotice`, issue #362 AC18: it was silent under a move
  card saying "Connection made"); a row whose NPC exists already counts as
  made, its bond put on the roller (`confirmDraft` returns that record).
  A Batch Mode round's narration is several characters', so
  each Make a Connection hit in it creates one connection — the figure its
  own character met: the roller's own line names them, else their detected
  description and every clause of the narration naming them, taken
  together, name that character alone (`narrator.js roundFigureOwner`; a
  description naming one acting character and a clause another places them
  nowhere — issue #345 D2, the maintainer's ruling B: the description was
  read first, and a relation it named outranked the clause saying who met
  them) — with that hit's seed, bonded to its roller, and confirms only a pending row
  the round names (its lines or its narration, whole words — W23's test) and
  its own roller met (`runRoundNarrationPasses` → `connectionRollers` →
  `routeEntityDrafts`' slots; issue #342 Z09 — the round's first connection,
  whoever met them, went to the first hit's roller with that roller's seed;
  issue #345 AA09 — without the naming test a one-PC round confirmed the
  newest card's first pending row, an NPC the round never mentioned).
  A figure the round cannot place waits on the draft card, whose connection
  row asks whose it is (the D3 card, "Entity-extraction drafts" below). The auto-created record carries the narration's id
  (`createdFromNarrationId`): an X-Card on that narration deletes the NPC
  card, its bond Items, its `connectionIds` entry and its portraits (the
  "Art:" journal entries and their `artAssetIds` index entries —
  `art/storage.deleteEntityArtAssets`, canonical GM, the index written on a
  copy, on the GM's campaignState write chain — ART-INDEX-WRITE-OFF-CHAIN;
  XCARD-CONNECTION-PORTRAIT-ORPHAN) while the record holds
  nothing beyond its creation, its sheet nothing the table wrote (Notes text
  outside the seed's marked introduction and the portrait block, or a
  Characteristics line the seed did not write — `sheetWrittenByTable`) and no
  bond Item a mark (`retractNarrationConnections` → actorBridge
  `deleteUnmarkedBondItems`);
  one the table has used stays and the GMs are whispered once, naming it
  (issue #338 D6(ii)) — and, with no plan about her, gets a fresh agenda:
  the X-Card's capture undo, which runs first, deleted the one her creation
  filed (stamped with the removed narration), and an agenda is filed only
  where an NPC is created (`planKeptConnectionAgenda` → `secrets.planNpcAgenda`:
  new oracle rolls, no narration stamp, nothing from the removed narration;
  a plan about her card a GM or a kept narration wrote since files nothing —
  issue #364 XCARD-USED-NPC-AGENDA-DELETED). A pending row this path confirms is stamped the same
  way, with the row it confirmed (`confirmDraft`'s `narrationId` →
  `createdFromNarrationId` + `createdFromDraft`): deleted by the X-Card, the
  row goes back to pending (`entityExtractor.reopenConfirmedDraftRow`;
  withdrawn instead when the X-Card removed the row's own narration too; a
  row the GM had dismissed goes back to dismissed — the link's `status`) —
  the NPC came from the earlier narration's draft, which the X-Card kept
  (MAKE-CONNECTION-PENDING-CONFIRM-UNSTAMPED). Either delete hands the
  scene-ledger facts promoted to the card back to its name
  (`ledgers.demoteEntitySubject`, in the same write as the `connectionIds`
  removal): keyed to an id no card answers, a kept narration's facts about the
  NPC fell out of every prompt's scope and out of the scene-end migration.
- **Entity-extraction drafts** — connections detected in any other narration
  queue on the GM-whispered "New Entities Detected" card. **A pending person
  row is tracked as real** until Confirm or Dismiss (the maintainer's call
  after round 8):
  - The card's pending rows are its one store, read by
    `entities/pendingDrafts.js pendingDraftRows`. `whereabouts.js
    pendingPeopleOf` reads them, newest first and at most eight, never a
    dismissed name, a PC's or a recorded person's.
  - They join where people are: [here]'s people, [whereabouts], the frame a
    narration keeps, and a who-vow's people met. Each is matched by its whole
    name (`nameMatch.js` `exact`: `personSaidIn` in prose, `personNamedBy`
    against a frame's entry).
  - THE SCENE lists them, so the fact block names them by the card's name.
  - Confirm keeps them by that name; Dismiss drops them.
  - The detector is told each one by name, pronouns and description, so a
    figure who fits one is not drafted again, and a name a later narration
    gives them renames the row (`applyEntityRenames` → `pendingPersonRowNamed`
    → `carryNameChangeToPendingDrafts`), never onto a name someone already
    holds, never onto the name of another person still pending (the GMs are
    whispered and neither row changes), and only when the narration wrote
    the new name (issue #410, slice 7: round 13 merged a crewman and a
    dockhand into the pending culprit). It is also told who the narration's own fact block has here, so a
    new figure's draft takes the frame's words (issue #397, Code fix 5).

  Confirm creates the
  same way (once per draft on the clicking GM — an in-flight guard, issue
  #302), Dismiss records the name in `dismissedEntities` (a copy of the
  latest store, on the GM's campaignState write chain —
  CACHE-MUTATED-BEFORE-WRITE). The card carries the
  PC its narration was for (flag `actorId`, stamped by every detection path
  that knows it — move, paced, `@scene`, oracle follow-up); a Batch Mode
  round's card carries every acting PC instead (`actorIds`; issue #342 D3).
  **A Confirm records the person — an NPC card, no bond Item on any sheet,
  no `connection.made`** (overhaul 4, D4: a connection is what Make a
  Connection makes; in the long haul's fourth live run the GM's Confirm "as
  the player character's connection" made one no roll had made,
  CONNECTION-MADE-BY-CONFIRMING-A-DRAFT). It amends issue #321 U23 (Confirm
  bonded the card's PC), #342 D3 and #354 P2-16 (a button per PC and **No
  one**) and #362 D10's "offered to each player character": `draftConfirmPick`
  and the **No one** button are gone, and `draftBondHolder` names only a Make
  a Connection's roller. Beside Confirm — pending or confirmed — the row
  offers **🤝 Make a Connection** to each PC the card names (`cardHolders`),
  until that PC has pressed it (the row's `connectionMoves`): a GM's press
  relays `draft.makeConnection` → `applyDraftMakeConnectionFromRelay` on the
  canonical GM, which records the person first if they are not yet, stamps
  the press on the row and posts Make a Connection as that PC with the
  person's card as its target (`forcedMoveTargetId`, held while another move
  resolves); its hit makes the bond by the move's own path (a listed NPC gets
  the roller's bond Item — `connectChosenFigure`), its miss none. A detected person is the one
  already known under part of their name or a near spelling
  (`entities/nameMatch.js` `personNameMatch` — "Archer" for Vuldar Archer, a
  PC's first name; a near spelling is the same letters in another order or a
  doubled letter written once — "Valdur", "Suton" — never another vowel:
  "Seren Okoro" beside "Soren Okoro" is his sister, offered on the card,
  issue #362 AC17), in the detection filter and the draft gate alike, so they
  are not offered again — they are listed, a row read as the known one
  ("Read as Vuldar Archer", `status: "known"`, `readAs`; the parse's `readAs`
  list rides `routeEntityDrafts`' `options.readAs`, one row a name), whose
  **No — a new person** (`draft.newPerson` → `applyDraftNewPersonFromRelay`, a
  GM's press) makes it a pending row with `newPerson` (issue #362 D10, the
  maintainer's answer A — they were dropped with no row and no notice: a PC's
  father introduced as "Captain Sutton" never got a card). A later name of one
  reply is read as the earlier ("Archer" after "Vuldar Archer"), and Confirm's
  own gate applies the person rule: a stale "Archer" row pressed after Vuldar
  Archer was made is read as him, not made a second card with a second bond
  (a `newPerson` row is made; Make a Connection's candidates skip such a row
  for the known one — the coverage's D8). The X-Card withdraws read-as rows
  with the pending ones. The bond Item's creation is marked as the module's
  write (`actorBridge` `moduleWriteOn`), so the system's "Added …" note is
  re-attributed as PT14's are. Each Confirm / Dismiss is a GM's
  press relayed to the canonical GM (`draft.confirm` / `draft.dismiss`), run
  one at a time there — two GMs' simultaneous Confirms each ran on their own
  client and made the NPC twice (DRAFT-CONFIRM-TWO-GMS) — and writes its
  own row's status, one write at a time per card, on the live card
  (`setDraftStatus`) — a whole-card copy written back reverted a row resolved
  meanwhile — and Confirm creates nothing when an entity of that name and
  type already exists (`entityExistsForName`; issue #321 U25), save the bond:
  a connection row's Confirm puts the bond Item on the card's PC when it has
  none (`registerConnectionOnActiveCharacter`, idempotent) — a card the world
  load listed after a refused Confirm (§1, Y34) never reached the sheet
  (known-issues BOND-ITEM-AFTER-RELIST).
  Placeholder-name reveals rename in place rather than duplicating; a reveal
  whose `from` names no recorded placeholder connection drafts the newly
  named NPC (`findPlaceholderConnection` — it used to be dropped, issue #321
  U27). A reveal onto a name someone already holds — a record's whole name,
  or a person's part name or near spelling ("it is Sable" with Sable Ortiz
  known, "Isaac" for the PC Isaac Sutton; the placeholder itself not counted)
  — is refused, and the GMs are whispered which known person it named
  ("Identity revealed — not renamed", `postRenameRefusedCard`): whether the
  two are one person is theirs to say, nothing merges two records (issue
  #362 AC40 — the placeholder was renamed "Sable", a second card answering to
  every "Sable"). A rename carries its narration's id (`renamedBy`), and an X-Card on
  that narration puts the placeholder name back unless the card was renamed
  since; the card's still-pending rows are withdrawn (`xCarded`) — issue
  #335 Y02, #338 D6(i). A revealed name the GM once dismissed from a draft
  card comes off `dismissedEntities` with the rename — as a sidebar rename
  the record follows does (`undismissRecordName`; issue #345 AA55): the name
  index leaves out a record whose name is dismissed, so she vanished from the
  narrator. A narration's un-dismissal — this reveal's, or a Make a
  Connection's on a dismissed NPC (AA19) — is logged with its narration id
  (`campaignState.undismissedByNarration`), and the X-Card's finish
  dismisses the name again once the connection and the rename are settled,
  unless a record still holds it (`restoreNarrationDismissals`,
  XCARD-KEEPS-UNDISMISS).
- **Sector creation** — the canonical local connection, `canonicalLocked`,
  bond Item mirrored to every PC.
- **Inciting incident** — the vow-target NPC (`swearSharedVowForAll` creates
  the connection, a bond Item on every PC who swore the vow — issue #321 U23 —
  and stamps `linkedConnectionName` on the shared vow items, then
  `linkedConnectionId` once the connection's card exists).

The `createActor` seed hook (canonical GM, `autoSeedConnection` on) is not a
fifth path: it populates a card one of the four made (`connectionNeedsSeed`:
the module's connection record present, not yet `seeded`) —
`seedConnectionActor` rolls role/goal/first-look/disposition, writes
biography/notes/pronouns and fires a silent portrait — made where an
OpenRouter key lives: on the canonical GM when it holds one, else asked of
the GM who does (`art/portraitRouting.js`, `gmGate.isArtGM` —
AUTOSEED-KEYLESS-CANONICAL). A character Actor made by
hand in the Actors sidebar carries no module flag: it is never seeded, never
listed in `connectionIds`, and the module takes it for a **player character**
(`isPlayerCharacterActor` — no `entityType`), so it joins the PARTY roster and
the CHARACTER blocks (issue #342 Z73); a GM's own NPC is made with ＋ New NPC
(above).

**Deleting an NPC card** (a GM, in the Actors sidebar) runs the X-Card's
connection teardown on the canonical GM (`connection.registerConnectionDeleteHook`
→ `onConnectionActorDeleted`, issue #362 D10 — it cleaned up nothing): its
`connectionIds` entry goes and the scene-ledger facts keyed to it are handed
back to its name (`unregisterDeletedConnection` → `ledgers.demoteEntitySubject`),
the PCs' bond Items keyed to it are deleted — a bond a player marked (a tick,
a forged bond) is kept and marked lost instead, as a severed one is
(`actorBridge.retireDeletedConnectionBondItems`) — its portraits go
(`art/storage.deleteEntityArtAssets`) and the hidden plans in play whose subject
is the card, by its id, are retired as a GM's Retire does
(`retirePlansAboutDeletedConnection` → `secrets.retireSkeleton`). What named
the NPC goes too (issue #364 DELETED-NPC-NAME-REFERENCES): the vows linked to them lose
the link — a vow's link is the NPC card's **id** (`linkedConnectionId`; a
link made before v1.8.4, or to a name two cards shared, is the **name**
alone, `linkedConnectionName`), so a fight won for the vow still offered
"🤝 Deepen your bond with …" and the vow's fulfilment listed a deepen no
Retry could land: `actorBridge.clearVowLinksToConnection(name, { connectionId, byName })`
clears it on every PC's copy, open or closed — a link that carries the
deleted card's id always; a link by name alone unless another NPC card of that name is
left (`connectionNamedRemains` — the name then means them), and the GMs are
whispered once which vows no longer serve a connection
(`postVowLinksClearedNotice`, flag `vowLinkClearedNotice`). Under the same
test the victory cards already in chat that offer "🤝 Deepen your bond with
…" for that name are stamped `deepenRetired`
(`cardActions.retireFightVowDeepenFor`): the button renders disabled on every
client and says the card was deleted — pressed, it reported "not found"
(issue #364 WON-FIGHT-CARD-DELETED-NPC). The X-Card's own delete of a narration's NPC passes
`{ [MODULE_ID]: { connectionTornDown: true } }`, so the hook runs nothing twice
— the X-Card's teardown is its own (it deletes the bond Items before the card,
keeps the NPC when one is marked, and runs in step with its finish). The two
share the one step that clears what names the NPC
(`connection.clearDeletedConnectionReferences`: the vow links, the GMs'
notice, the victory cards' Deepen): the X-Card's delete skipped it, so a vow
linked to the NPC since its narration — the vow card's Link writes the vow,
not the NPC's record, so the NPC was still "unused" and went with the X-Card —
kept naming a connection that no longer existed (issue #364
XCARD-NPC-DELETE-SKIPS-TEARDOWN). The X-Card's delete retires the plans about
the card as well (the same `retirePlansAboutDeletedConnection`): the
X-Card's undo deletes the plans its narration wrote before the card goes, but
a plan about the NPC that a GM edited in the Secrets panel, or a kept narration
decided, is that writer's and stays — and "used" reads the NPC's record,
sheet and bond marks, never a plan — so the card was deleted and the plan
stayed in play about a subject that no longer existed (issue #364
XCARD-NPC-DELETE-LEAVES-PLAN).

That step retires two more leftovers already in chat (issue #364
PAYOFF-CARD-DEEPEN-DELETED-NPC), as the Deepen button is retired — canonical
GM, a flag on the card, the button rendered disabled with its reason, the
GM-side handler applying nothing:
- a **payoff failure card's deepen step** for that name
  (`cardActions.retirePayoffDeepenStepsFor` — a step that carries the card's
  id, always; one with a name alone, under the namesake test): the card is stamped `retiredSteps`, the
  positions in its `steps` a Retry leaves out (`applyPayoffRetry`) and its
  render strikes through (`index.js` `wirePayoffRetryButton`). Only that step:
  the card's other steps keep their Retry; with every step retired the Retry
  renders disabled ("↻ Nothing to retry") and a press that reaches the GM
  applies and claims nothing. The Retry used to run the deepen again for a
  connection nobody could find, which failed again onto a fresh card;
- a **bond recommit offer** for that card
  (`cardActions.retireBondRecommitOffersFor`, by the offer's `hostId` — the
  card's own id, so whatever the namesake test says): stamped `offerRetired`,
  rendered disabled (`index.js` `registerRecommitHook`), and
  `applyRollerRecommit` recommits nothing for it. Pressed, it used to claim
  the offer and say the connection "is no longer a connection".

What the narration established wins over the seed's rolls (decisions.md,
issue #286 D3): `buildConnectionSeedData` writes the detected (or Make a
Connection seed's) goal to the record's `goal`, and `seedConnectionActor` —
the `createActor` hook and ✦ Finalise alike — rolls only a blank field, and
no first look for a record that has a `description` (the narration's, or the
creation's first look folded into it); the Characteristics and Notes show the
description in its place. The goal went to `motivation`, so the seed rolled a
second goal beside it and a first look over the narrated one (issue #325 W31).
The seed writes only the fields it seeds, each by path, onto the record as it
is when the write lands — it wrote the record it read before its Notes' Claude
call whole, reverting a canonical lock (or any record write) that landed
during the call (issue #326 W69). On the sheet it writes only its own part:
its introduction in the Notes tab, each element marked `sf-seed-intro`
(`entities/seedIntro.js`), and its labelled lines in Characteristics — the
rest of both stays (the GM's paragraphs and lines, a ⤴ promoted detail, the
portrait block), and a tab with no marked introduction gets one at its top
(issue #338 D4; issue #335 Y12 — ↻ Regenerate flavour, which re-runs the seed,
erased a promoted detail from every surface, and a Finalise on an unseeded
card replaced what the GM had typed).

`registerConnectionOnActiveCharacter(record, { actorId, actors, by })` puts the
bond Item on each of `actors`, else on `actorId` when it is a PC, else on the
acting user's own PC (`resolveUserActorId`); it used to go to the first PC
whoever rolled (issue #321 U23). Every caller is a Make a Connection's hit
now (the inciting vow's crew was the other — overhaul 4, D5), and `by` rides
to the bond Item: **`connection.made` is recorded where the bond Item is
made** (`actorBridge.createCharacterBondItem` — once, for an Item that did
not exist; `d: { name, rank, actorId, by }`, `by` `{ move:
"make_a_connection" }` or, for the starting sector's local connection and
the quickstart's, `"setup"`), never where the NPC card is made
(`connection.js createConnection` wrote it, so a person recorded reached the
recap as "made a connection" — D12). `tests/unit/moveOnlyState.test.js`
holds every caller of a bond's writer to a move or setup. The bond adds
(`statEnrichment.enrichBondAdds`) read the roller's own bond Items: a vow
sworn to a person, or a Test with someone the roller holds no bond for,
adds nothing. One portrait per
new card: with Auto-Seed NPC on, the `createActor` seed hook owns a new
connection card's portrait (from the creator's `portraitSourceDescription`)
and the creator's `postCreationEnrichment` skips it (`seedHookOwnsPortrait`);
with it off, the creator generates it — both used to, billing OpenRouter twice
(issue #321 U29). Portraits are generated on a GM's client only (`decisions.md`
→ "Portrait generation"). `postCreationEnrichment` **starts** the portrait and
does not wait for it, and a Make a Connection capture starts it last, after
the bond Item and the ledger promotion: the capture runs inside the narration
call, inside the table's move lock, and waiting on the image, its download and
its upload held that lock, the move's record and the roller's bond for minutes
— for good behind a stalled upload (issue #347 AB01; the upload is bounded
too, AB02). A draft Confirm, a pending row a hit confirms and the inciting
vow's target start it the same way; `generatePortrait` handles finishing late
(an entity deleted meanwhile stores nothing; one image at a time per entity).

## 2. Develop (relationship progress)

- **A connection's moves are made with the roller's connection** (overhaul 4,
  "moves as contracts"): Develop Your Relationship, Test Your Relationship
  and Forge a Bond need a live bond Item on the roller's own sheet for the
  one the move names (`moves/contracts/predicates.js THEIR_CONNECTION` — by
  the picker's host id, the record id the Item is keyed to
  (`flags[MODULE].connectionId`) or the Item's id, else by name, else the
  sole one). An NPC card alone is a person, not a connection
  (FOLDER-002): a Develop with someone the roller has no bond Item for is
  refused, Make a Connection offered — the typed line narrated and told why,
  a pressed one's not-rolled notice. A full relationship track refuses a
  Develop soft, Forge a Bond offered (`ROOM_ON_RELATIONSHIP`); a bonded one
  is never forged again (`NOT_BONDED`); and a social move spoken to a fellow
  player character is roleplay, not a roll (`NOT_AT_A_PC`). The same gate is
  asked by the moves a button makes (`moves/contracts/pressGate.js`
  `gatePress`): the won fight's 🤝 (`cardActions.applyFightVowDeepenBond`,
  Develop Your Relationship with the card's connection — refused, nothing
  deepened, the presser and the GMs told "Not made" and why; and offered on
  the victory card only where that press would be made, `pressGate.js`
  `offerable` with the press's own reading, so the inciting vow's target —
  a person linked to the vow, no connection (D5) — is offered none: issue
  #407 BUTTON-OFFERED-THEN-REFUSED), `!bond` with a
  bond (named, or the table's one — refused before the dice, its author and
  the GMs told; a rank-only `!bond` names no one and is not asked), and a
  Forge a Bond rolled on the sheet (`index.js payNativeProgressRoll` — a
  bond the sheet holds forged already pays nothing, the GMs whispered "No
  payoff"). Two of the roller's connections of one name (a namesake) are a
  connection of theirs (`namedMoreThanOnce`). Make a Connection
  with someone already the roller's is refused soft, Develop offered
  (`NOT_YET_THEIR_CONNECTION`).

- **Something done for a connection, said in the fiction, is at least
  *offered* Develop Your Relationship** (known-issues
  FAVOUR-TO-A-CONNECTION-READ-AS-TALK). A gift of value, a risk taken for
  them, a favour that costs the character time or standing, bringing them
  what they need: the pacing classifier's WHAT ONLY A MOVE CHANGES IS ALWAYS
  OFFERED block names it as its third thing (`pacing/classifier.js` — the
  speaker's connections reach it in the SITUATION block, §3), so the line is
  never plain NARRATIVE; MOVE when the connection is bonded and the social
  dial calls for one. Small talk, news traded, a plain question and a
  courtesy that costs nothing stay narration, and the interpreter's rule 10
  reads both the same way. The readers' plain-line test had "I offer to watch
  Tamsin's counter for an hour while she rests" and a gift of salvage rights
  narrated with nothing offered three readings of four on Haiku 5.5 ("a kind
  offer… with no roll-worthy risk… is plain conversation") — the rule is
  stated whatever the model. The offer's Roll (`cardActions.applyPacedRoll`)
  forces the move with no target and asks no reader, so the connection is
  found from the player's line — the next bullet's `enrichBondedDevelop`
  (`favourPacedRollDevelopsNamedConnection.test.js` walks it); the line rides
  on the Roll's flags as `offerLine` (`offerLine.js lineOf` — the Roll posts
  the move, rolled from the offer above, not the line again: OFFER-FLOW-FRICTION,
  round 7). It carries
  `fromOffer`: the move's narration is told the line was narrated on the
  offer and goes on from there (issue #388 #14, BEAT-TOLD-TWICE;
  `offeredRollGoesOnFromItsOffer.test.js`). A plea for trust or a tie is
  talk to a connection; to someone not yet a connection it is Make a
  Connection's trigger (the reader's rule 4, issue #388 #4).
- **`develop_your_relationship` / `test_your_relationship`** (GM-gated
  pipeline branch): `selectConnection` (a picker's host id → exact →
  one name inside the other as whole words, either way — "Lorenzo" is not Ren,
  issue #325 W30 → sole-bonded → sole-active) + `planDevelopRelationship` —
  **un-bonded** → one rank-step of
  `relationshipTicks` on the record (`markRelationshipProgress`, cap 40);
  **bonded** → the roll is +rank: `enrichBondedDevelop` (statEnrichment.js)
  resolves the connection before the dice — the picker's host id, else the
  name, else, for a Develop Your Relationship that carries no target at all
  (a paced card's Roll), the one active connection the player's line names
  (`namedOnce`: the full name, or a first or last name no other shares —
  with no target it took the sole bonded connection, whoever the line was
  about, and with several known and none bonded it marked nothing) — stamps
  `moveTargetId` / `moveTarget` so this branch marks the same
  one, and makes the rank the stat (`BOND_ROLL_ADDS`, +1 troublesome … +5
  epic; the card reads "+epic (5)" — issue #314 Q06, the pipeline rolled +0
  while `!bond` rolled +rank); the outcome pays `BONDED_DEVELOP_OUTCOMES`
  (`bondedDevelopOutcome`, shared with `!bond` — issue #322 V01: the pipeline
  paid a weak hit 1 tick): strong → 2 bonds-legacy ticks (`addLegacyTicks` on
  the working copy, persisted with the move), weak → +2 momentum (the
  resolver's `momentumChange`, credited to the roller by `persistResolution`;
  a Test Your Relationship hit develops a bonded connection with a Develop
  Your Relationship roll of its own, +rank (`rollBondedDevelop`, `!bond`'s
  dice; its card shows the roll — TEST-RELATIONSHIP-DEVELOP-ROLL: it was paid
  on the test's own +heart roll), whose momentum joins that move's
  consequences), miss → nothing; a strong hit with a match raises the
  connection's rank (`nextRank`, never past epic), mirrored onto the bond
  Items by the record's `_id` (`setBondItemRank` — Q04). The branch is
  `movePipeline.applyDevelopRelationship`; a Burn Momentum or Improve Result
  runs it too, from its `applyOutcomeEffects`, for what the upgraded outcome
  adds (`developmentAdded`: the ticks beyond the recorded outcome's — saved
  with their box XP, `writeLegacyTicks` — and a match's rank raise; a Test
  Your Relationship from a miss develops then): the upgrade did not re-run
  the branch, so a bonded development burned to a strong hit marked nothing
  (BOND-DEVELOP-UPGRADE). Ambiguous target (several active, none named —
  for a Develop Your Relationship, none or two named by the line either)
  silently no-ops; a Test Your Relationship with no target still takes the
  sole-bonded / sole-active fallback alone. `selectConnection`'s `strict` option is for an
  irreversible write (`!sever`): a name resolves the connection it names
  exactly, else the one connection whose name holds it as whole words (the
  typed name a fragment OF the record's name — `!sever Lyssa Chen` severed
  "Chen"; a fragment that fits two severed the first: now neither, and the GM
  is told which it fits — `connectionsNamedByFragment`, issue #325 W30);
  anything else resolves nothing, and an unnamed target resolves only when
  exactly one connection is active — never the sole-bonded fallback (issue
  #321 U14).
- **`!bond [rank] [name]`** — the bonded develop roll
  (`src/moves/bondCommand.js`). `handleBondCommand` runs once, on the
  typist's client (chat routing `RUN_ON.AUTHOR`): it resolves the **named**
  bonded connection (`selectConnection` over active bonded records, `strict`:
  a name matches by itself alone — never the table's one bond in its place,
  BOND-COMMAND-FALLBACK), else, with no name, the **sole** bonded one, and
  that connection's rank drives the adds (`BOND_ROLL_ADDS`, shared with the
  pipeline's bonded roll; a bare rank arg is the untargeted fallback; a name
  that matches nothing warns).
  It rolls, posts the card, and relays the roll's result to the canonical
  GM (`requestGmAction("bond.apply", { outcome, isMatch, … })` →
  `applyBondEffects`), which pays it from the pipeline's table
  (`bondedDevelopOutcome` — issue #322 V01): strong → 2 bonds-legacy ticks
  (`addLegacyTicks`, so filled boxes pay XP), weak → +2 momentum to the
  **roller's** PC (`resolveSpeakerActorId`), and a strong hit with a match on
  a targeted connection raises its rank one step for real (`updateConnection`
  + the bond-Item mirror via `setBondItemRank`, keyed by the record's `_id`
  and name read on the GM — issue #314 Q04). The handler validates the
  client-supplied payload: an outcome that is not a roll result is refused
  (effects named in the payload are ignored), the raise must be exactly
  `nextRank` of the bonded connection's current rank, and momentum goes only
  to a PC the requester owns (or a GM's request). With no GM
  connected the card still posts and `requestGmAction` warns that nothing was
  saved.
- **`deepenLinkedConnection`** — the vow/fight payoff path: marks the
  connection's own `relationshipTicks` (not bonds legacy), scaled by the
  source's rank. A vow deepens its connection once (issue #326 D1): the
  won-fight card's press (`deepenVowConnectionOnce`) and the fulfilment's
  payoff share the vow's `fulfilPayoff.deepen` ledger step — whichever lands
  first pays. **A connection already bonded is not marked** (issue #373
  decision 4 — the move's text: "If you already share a bond with the
  connection, do not mark progress. Instead, roll +their rank"): the step is
  then the offer of that roll — `offerBondedDevelopRoll` posts a connection
  picker with that connection alone, naming the vow's roller and saying why
  no progress was marked — and the pick is the bonded path above (rung 0,
  the card's host id). Recorded on the same ledger step when the offer posts,
  so a vow offers it once; an offer that does not post reports `refused` and
  goes on the GMs' payoff card (`vow-flow.md`, "A deepen for a connection
  already bonded"). The bonded track was marked, and the card said so
  (known-issues VOW-DEEPEN-BONDED-MARKS-TRACK).
- **Suggestion buttons** on connection-category move cards
  (`wireConnectionSuggestionButtons`) relay `connection.suggest` to the
  canonical GM (`cardActions.applyConnectionSuggestion`), which checks the
  presser is the move card's roller's player or a GM (`cardRollerPc` on the
  card's `actorId`, as the same card's ⚑ — a refused press is told whose
  button it is), claims the move card once (`connectionSuggestionTaken`)
  and posts a **connection picker** card (`postConnectionPickerCard` —
  `flags.choices` lists the offered connections; forge offers only un-bonded
  ones; `flags.actorId` carries the move card's roller). Each press used to
  post a fresh picker from the clicker's client, so two presses developed the
  relationship twice (issue #325 W11). A pick relays `connection.pick` to
  the canonical GM (`wireConnectionPickerButtons` → `relayCardAction` →
  `applyConnectionPick`, `src/moves/cardActions.js`), which checks the pick
  is one of the card's choices (its buttons' data attributes for an older
  card) and whose it is (`cardRollerPc`): the picker's roller, whose player
  or a GM may pick — on a picker that names none, the clicker's PC, one the
  requester owns (a player with no PC of their own is refused, only a GM may
  press as nobody — `relayedClickerPc`, issue #331 X19) — claims the card
  (`resolved`, in-flight guarded) and posts the forced Develop Your
  Relationship / Forge a Bond move **once** — speaking as that PC, so the
  pipeline credits the roller although the GM authors the message, and
  naming the picked connection as `forcedMoveTargetId` (its host Actor id)
  and `forcedMoveTarget` (its name). The picker named no roller, so the pick
  spoke as its presser: a GM's press developed the first PC's bond, and a
  crewmate took the roller's follow-up as theirs (issue #342 Z56). The
  picker lists every active connection; a crewmate's own develop is typed. A refused claim posts nothing and a
  failed post releases the claim: it posted first, and a stamp the world
  refused left the picker live for a second Develop (issue #336 Y24). The forced move carries
  `deferWhileBusy`: met by the move lock, it is held on the canonical GM and
  rolled when the lock frees (issue #325 W02 — it was dropped, the card
  already claimed; the hold is stamped on its post, so a GM's reload keeps it
  — issue #407 FORCED-MOVE-HOLD-RELOAD); not rolled — its confirm closed, its start refused — the
  picker gets its press back from the `sourceCard` the move carries (issue
  #347 AB06). A forced move skips the
  interpreter, so those flags are the only way the pick reaches the move: the
  chat pipeline carries them as `interpretation.moveTargetId` /
  `moveTarget`, and enrichment and the develop / forge branches resolve by
  the id first (issue #301 B01 — the flags used to be missing, so forge
  scored 0 or the sole bonded connection's track, and develop marked the
  sole bonded connection). A forge picked for a connection severed, deleted
  or bonded since the picker was posted is not rolled, and the not-rolled
  notice says so, as for a gone fight or vow — the move gate at the roll
  (overhaul 4): severed or deleted, `THEIR_CONNECTION` ("Sable is not Kira's
  connection"); bonded, `NOT_BONDED` ("Sable is already bonded — there is no
  bond to forge", Develop Your Relationship offered) — issue #345 AA50: it
  was rolled at 0, or its card said "Legacy reward marked" over a forge that
  marked nothing. So is a typed forge that names a bonded connection, and a
  Batch Mode round's refusal carries the same words
  (FORGE-NAMED-BONDED-SCORED: it was scored on the bond's own track, then
  the forge skipped it; `enrichProgressTicks` still scores such a forge
  nothing, should the gate not have read the sheet). A click with
  no GM connected, a refusal, or a card still unresolved after
  `RELAY_RECOVERY_MS` (15 s) re-arms the buttons. (The picker used to be
  GM-only; the first 2026-10 fix let any click post the move but only the
  card's owner could stamp it resolved, so it could fire repeatedly.)

> **Since the switch (issue #384, slice 2):** one call reads a typed line — the line reader (`src/moves/reader.js`), told the speaker's sheet, the party, the fights with the speaker's position, the scene challenges, expeditions, the place and the frame (`src/moves/readerSituation.js`) and what can be made now (`src/moves/availability.js`, the move contracts after slice 4), and routed by code (`src/pacing/readAndRoute.js`). The pacing classifier and the move interpreter this paragraph names are retired; `interpretMove` is the reader's roll and chosen modes, and `constrainMoveToPosition` stays in `interpreter.js`.

## 3. Forge the bond

Both readers of a typed line — the pacing classifier and the move interpreter
— are told the speaker's connections and each one's relationship track, in
the SITUATION block they share (`moves/situation.js buildSituationBlock`, read
from the PC's bond Items through `readConnections`): its rank, its progress in
boxes, "full, no bond forged yet" for a full track, "bonded" for a forged one;
a severed connection is left out. The interpreter's rule 10 says a full track
is what Forge a Bond is rolled against and a bonded connection is developed,
not bonded again. Told nothing of it, the interpreter read "Tamsin, I ask you
to forge a bond with me, to Forge a Bond" — her track full — as Make a
Connection (the long haul's second live run, known-issues
NAMED-MOVE-READ-AS-ANOTHER); the classifier was told the names alone until the
block.

> **Since the switch (issue #384, slice 2):** one call reads a typed line — the line reader (`src/moves/reader.js`), told the speaker's sheet, the party, the fights with the speaker's position, the scene challenges, expeditions, the place and the frame (`src/moves/readerSituation.js`) and what can be made now (`src/moves/availability.js`, the move contracts after slice 4), and routed by code (`src/pacing/readAndRoute.js`). The pacing classifier and the move interpreter this paragraph names are retired; `interpretMove` is the reader's roll and chosen modes, and `constrainMoveToPosition` stays in `interpreter.js`.

`forge_a_bond` is a progress move scored from the record's
`relationshipTicks` via `enrichProgressTicks` (see `decisions.md`). On a
**hit — strong or weak** (BOND-WEAK-FORGE fix; the weak hit forges too, with
their request in the fiction) the pipeline branch flips the record
(`forgeBond`: `bonded`, a history entry, and every PC's bond Item marked
forged — `setBondItemForged`; its `secondRole` option is passed by no
caller, and the `allyFlag` it once set was retired with the other
context-injection flags, issue #274),
marks rank-scaled bonds-legacy ticks (`legacyRewardTicks`), and posts the
forge card; a sheet-rolled forge pays the same way via the native consequence
hook (`shouldForgeBond` into `payForgedBondNative`, idempotent —
BOND-NATIVE-FORGE fix) — on the connection the roller's bond Item names, by
the record id it carries, else the one active connection of that exact name,
never a fallback to another (`findSheetBondConnection`, issue #330 D5: a
hand-made bond forged the crew's one connection) — and is narrated by the native progress-roll hook where
a Claude key lives (`vow-flow.md` §4, issue #321 U11), or with the Batch Mode
round while the mode is on (issue #345 D1). On a **miss** the
pipeline posts a recommit offer for the un-bonded connection it rolled
(`postBondRecommitOfferCard`, issue #330 D1): **🔁 Recommit to the Bond**
relays `bond.recommit` (`cardActions.applyBondRecommitOffer`, the roller's
player or a GM, claimed once), and `performBondRecommit` clears the lowest
die's boxes from `relationshipTicks`, steps the record's rank once, writes
both through to the bond Items (`setBondItemTicks` / `setBondItemRank`) and
adds a history entry. A connection bonded, severed or deleted since the miss
gets a short card ("Sable is already bonded — nothing was recommitted"), the
offer closed, and a record write the world refused is whispered to the
presser and the GMs to press again, the claim released
(`cardActions.tellRecommitOutcome`, issue #342 Z58 — both were a console line
on the GM's). A miss rolled on the sheet gets the same offer, for the
connection `findSheetBondConnection` resolves — none for a bond made by hand
or a connection already bonded (`offerSheetMissRecommit`, issue #331 X62: the
consequence hook acted on hits only). Both hooks classify the
sheet roll through one subtype lookup (`nativeProgressSubtypeLookup`,
`src/index.js`), which takes the vendor's `bond` subtype as a connection — the
narration hook accepted only `connection`, so a forge rolled on the sheet's
Connections tab was paid but never narrated (issue #321 U21). There the bonds legacy is written at once
(`writeLegacyTicks`, its box XP only after the write lands); a refused write
leaves the forge card saying the legacy is "not yet marked" and whispers the
GMs a payoff failure card with a Retry (issue #306 R04). A PC's box XP that
is refused once the ticks land goes on that card too, as an `xp` step whose
Retry gives that PC's XP alone (issue #309 N06). The Bolster (+2) / Expand (second role, +1) influence
choice is card text, tracked manually. Once
`bonded`: develop switches to the
bond-legacy branch, `selectConnection` prefers it as the sole-bonded
fallback, and forge affordances exclude it. Forge a Bond's own resolution —
enrichment and the forge branch alike — never falls back to a bonded
connection (`selectConnection`'s `unbonded` option): with no picker id and
no matching name it takes the sole un-bonded connection, else nothing.

## 4. Payoffs and interplay

Vow↔connection linkage lives on the vow item (`linkedConnectionId` — the NPC
card's Actor id — with `linkedConnectionName` beside it, set at inciting
swear or via the vow card's picker). Fulfilment and won-linked-fight
paths deepen the bond (`deepenLinkedConnection` — a bond already forged takes
no progress: its roller is offered the bonded Develop Your Relationship roll
instead, once per vow, §2) and grant the vow's promised
reward; the victory card's 🤝 Deepen button relays `fightVow.deepenBond` to
the canonical GM (`applyFightVowDeepenBond`, one-shot via
`resolvedActions.deepenBond`, values from the GM-authored card — see
`combat-flow.md` §4; it replaced the raw `connection.deepen` socket emit).
`deepenLinkedConnection` reports `{ ok }`: a refused write, or a connection
no longer found (severed or deleted), goes to the GMs instead
of being swallowed (issue #306 R04). **The link is the NPC card, by its id**
(known-issues VOW-CONNECTION-LINK-BY-NAME, fixed v1.8.4; decisions.md → "A
vow's link to a connection is the NPC card, by its id"):

| | |
|---|---|
| canonical | `flags[MODULE].linkedConnectionId` on the vow Item — the connection's host Actor id |
| mirror | `flags[MODULE].linkedConnectionName` — the card's name, as the vow's cards say it |
| writers | the vow card's 🤝 Link (`swearVow.applyPlayerVowLinkFromRelay` → `actorBridge.setVowLinkedConnection(vowId, name, id)` — the name and the id as one Item update, so the sheet watch records one `vow.linked` per link (issue #388 #9); the card's row lists the table's connections as they are now: `createConnection`, a card's rename (`renameVowLinks`) and its deletion (`clearDeletedConnectionReferences`) each call `swearVow.refreshVowCardLinkRows`, so a vow recorded before its connection was met can still be linked, known-issues VOW-CARD-LINK-ONLY-AT-POSTING); the crew's opening vow (`swearSharedVowForAll` → `connection.reconcileVowLinks` once the target's card exists) |
| mirror upkeep | a rename of the card, both paths (`index.js syncEntityRecordNameOnUpdate`, `connection.updateConnection`) → `connection.renameVowLinks` → `actorBridge.renameVowLinksToConnection`; the world-load pass (`connection.reconcileVowLinks`, canonical GM) gives a link by name alone its card's id when one card has the name, and a link whose card was renamed its name |
| readers | the fulfilment's payoff (`payFulfilledVowCopies`), the won-fight card (`postFightVowMilestoneCard` puts `connectionId` on the card; `deepenVowConnectionOnce`), a payoff card's Retry (`runPayoffStep`, the step's `connectionId`) — all through `deepenLinkedConnection(name, marks, { connectionId, actorId })` → `findOpenConnection`: by id when there is one, never falling back to the name; by name (`strict`) for a link with a name alone. `actorId` is the vow's roller, whom a bonded connection's roll is offered to |
| teardown | deleting the card: `clearVowLinksToConnection` and the two chat-card retirements, by the card's id (and by name for name-only links when no namesake is left) |

Left by name: a link whose name named two cards (or none) when it was made
or at the world-load pass; `swearToConnection`'s +1, looked up at the
swearing.
Bonds-legacy ticks accrue on
`campaignState.legacyTracks.bonds`, and every newly filled box now awards XP
to each PC with an earned-XP card (LEGACY-XP-DEAD fix — `addLegacyTicks`
pays 2 XP/box, 1 once the track is cleared; `!bond` routes through it too).

## 5. Narrator awareness

Live surfaces: **entity cards** ("ENTITIES IN SCENE" — the record via
`getConnection`, matched by the relevance resolver) and **CHARACTER STATE**
(the PC's bond *Items* via `readConnections` — the mirror). Since issue #286
(C5) the card shows the rolled `goal` beside the `motivation`, a lost
(`active:false`) or forged (`bonded`) bond, and the last three `history`
events (`forgeBond`, `loseConnection`); the ACTIVE SECTOR roster, which
renders every turn, lists a lost connection apart from the reuse-first cast,
"connection lost: <how>" leading its line and its rolled disposition read as
the initial one (`formatSectorNpcProfile` — issue #325 W37: it offered a
severed NPC as friendly cast); CHARACTER STATE shows each bond's
progress and its rank by name (`readConnections` maps the vendor's numeric
rank through `rankName` — issue #321 U62), a forged one as "bonded" (the
Item's `completed`, issue #342 Z57 — it read "fulfilled", a vow's word), and a severed one apart, under
"Connections lost" (`readConnections`' `lost` — issue #330 D10). The rank is
said for what it is, the standing first: `Connections: Tamsin Okoro (bonded;
the relationship track's rank is dangerous (how long the tie takes to build,
not what the person is like))`, and the entity card's line is `Rank of the
relationship's track: dangerous (how long the tie takes to build, not what
the person is like)` — one wording, `moves/situation.js connectionRankSaid`,
read by `narratorPrompt.js buildCharacterBlock` and the card's field table
(`formatEntityCard`, so both card writers). They read `(dangerous, bonded)`
and `Rank: dangerous` until issue #410 D5, and `@scene` answers took the
rank for the person's nature in 14 of 45 askings; in the words written now,
1 of 45 (BOND-DOWNPLAYED-IN-AN-ANSWER, `test/ci/playwright/measures/bond-rank`). The pacing
classifier and the move interpreter read the same mirror for the speaker alone
— the Connections line of their SITUATION block (`moves/situation.js`:
`- Connections: "Kael Dros" (dangerous, relationship 4 of 10 boxes); "Sable"
(formidable, bonded).`) — and the classifier leans toward a move only for a
line that presses or tests one of them; it was told every NPC card, and leaned
toward a roll whenever a line addressed one (issue #354 P2-04). The vendor
sheet's Connections tab, which the module cannot filter, keeps the lost
bond's Item as history. `background` and `secrets`, which had no production
writer and no reader, are retired from the schema (CONN-BACKGROUND-UNWRITTEN),
and so are `progressTrackId`, `firstAppearance` (written by the inciting vow's
target and Make a Connection's auto-create, read by nothing), `loremasterNotes`
(only ever its empty default) and `playerVisible` (a "GM-only record" switch
nothing implemented — a secret NPC's agenda is its hidden plan) — issue #362
AC81.
The legacy count-only "ACTIVE CONNECTIONS" block
(`buildConnectionsSummary`, "N active connection(s)" from `connectionIds`)
is retired: it counted a lost connection as active beside the roster that
lists it apart (issue #331 X29).

> **Since the switch (issue #384, slice 2):** one call reads a typed line — the line reader (`src/moves/reader.js`), told the speaker's sheet, the party, the fights with the speaker's position, the scene challenges, expeditions, the place and the frame (`src/moves/readerSituation.js`) and what can be made now (`src/moves/availability.js`, the move contracts after slice 4), and routed by code (`src/pacing/readAndRoute.js`). The pacing classifier and the move interpreter this paragraph names are retired; `interpretMove` is the reader's roll and chosen modes, and `constrainMoveToPosition` stays in `interpreter.js`.

**The NPC's hidden agenda (issue #353 Phase 4).** Three creators file an
`npcAgenda` plan right after `createConnection` (`secrets.planNpcAgenda`,
canonical GM): Make a Connection's auto-create (`routeEntityDrafts`, stamped
with the capture's narration — the X-Card that retracts the card takes the
plan too), a confirmed NPC draft (`confirmDraft`) and the inciting vow's
target (`swearSharedVowForAll`). The plan is about the NPC card by id
(`registry.iterEntityDocuments`), its rolls the record's `goal` and `role`, a
Character Disposition and an Action + Theme for what they hide; its truth is
decided by the next narration they are in play for (DECIDE NOW in [6.6]
UNREVEALED — an entity matched, or made in this scene). One plan an NPC. A
Burn Momentum or Improve Result that supersedes the Make a Connection's
narration takes back that narration's other plans and keeps this one with
the card, as filed (`resultUpgrade.plansKeptThroughSupersede` →
`worldJournal.undoNarrationEntries`' `keepPlanAbout` — a supersede deletes no
connection, and nothing files an agenda again: issue #364
BURN-OF-MAKE-A-CONNECTION-DROPS-AGENDA); only the X-Card, which removes the
card, takes it. The
Entities panel marks the card's row with the GM-only ◆ (`plannedSubjects`).
What an NPC hides lives in that plan, not on the record (`secrets` stays
retired — decisions.md, The narrative skeleton).

## Verified defects (all FIXED in the v1.7.30 cycle — resolved ledger in `known-issues.md`)

Each entry below describes the pre-fix behaviour the audit verified; the fix
summary lives in the `known-issues.md` table and the code.

1. **Weak-hit Forge a Bond does nothing mechanical** (BOND-WEAK-FORGE): the
   resolver's weak hit is text-only — no `forgeABond` flag, so `bonded` never
   flips and no legacy marks, contradicting the schema comment ("true after
   Forge a Bond (strong or weak hit)") and the rules (the bond forms once
   their request is met).
2. **Native-sheet Forge a Bond has no entity payoff** (BOND-NATIVE-FORGE):
   the native progress-roll hook narrates only, and the consequence hook pays
   vows only (`shouldPayFulfilledVow`) — a sheet-rolled forge never sets
   `bonded` or marks legacy on the record.
3. **Legacy ticks never convert to XP** (LEGACY-XP-DEAD, module-wide): every
   live path uses `addLegacyTicks`, which only increments
   `campaignState.legacyTracks[key].ticks`; the XP-awarding
   `markLegacyProgress` (2 XP/box) is reachable only via
   `consequences.progressTrackId`, which no resolver sets (the resolver's own
   comments say so). Applies to bonds, quests, and discoveries alike. (Fixed
   by moving the XP award into `addLegacyTicks`; the dead
   `progressTrackId` / `progressMarked` route and `persistResolution`'s
   mark-progress steps, `markLegacyProgress` included, were deleted in the
   2026-10 audit.)
4. **The sheet's bond-Item track never advances** (BOND-ITEM-MIRROR):
   `markRelationshipProgress`/`forgeBond` update the record only; the PC's
   `subtype:"bond"` Item stays at 0 forever, so the vendor Connections tab
   (and CHARACTER STATE ticks) disagree with the record.

## Softer gaps — resolved in the 2026-07 cleanup

- ~~`#syncConnectionEntity` doubly stale~~ — **removed** (connection progress
  lives on `relationshipTicks`, mirrored to bond Items).
- ~~No severance flow / dead flag togglers~~ — **addressed**: new GM
  **`!sever <name>`** command routes through `loseConnection` (record kept
  inactive, history entry, table card; the bond Items marked lost — issue
  #330 D10). It resolves strictly
  (`selectConnection(…, { strict: true })`: exact name, or a whole-word
  fragment of exactly one connection's name — issue #325 W30; bare
  only while one connection is active) — a misspelled name, or a bare
  `!sever` with several active, severed the table's sole bonded connection
  (issue #321 U14). The uncalled `setAllyFlag` /
  `setSceneRelevant` / `clearAllSceneFlags` were removed (superseded by the
  relevance resolver).
- ~~`relationshipTicks` undeclared~~ — **declared** in `ConnectionSchema`.
- ~~`!bond` disconnected~~ — **addressed**: `!bond [rank] [name]` resolves a
  bonded connection (sole-bonded default), uses its rank, and a hit-with-match
  now actually raises the connection's rank.

### Issue #404 (2026-11-28)

- **Where a person is (`whereabouts.js whereaboutsOf`).** A last-known text that names no recorded place falls back to the place the record last had them with the characters (`lastSeenWith`), so the place-check sees them there (CONNECTION-WITH-NO-PLACE). A cutaway that showed them is not such a place (issue #415, slice 1): a closing or a spotlight shows them where the characters are not, and a closing cutaway is told the place `whereaboutsOf` gives them and held to it (NOT SO [cutaway]).
- **A quiet thread is brought back only where its person can appear.** `quietestPlan`'s `canAppear` passes over an npcAgenda whose person `hereOf` puts elsewhere.
