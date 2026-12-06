# Vow flow — as implemented

A stage-by-stage map of the vow lifecycle as the code actually implements it,
verified against source (post-PR #257; multiplayer attribution and the GM
relay updated for the 2026-10 audit). File references name the owning
function; line numbers drift, so search by symbol. Sibling docs:
`combat-flow.md`, `connection-flow.md`, `exploration-flow.md`.

Multiplayer, up front: module-side vow Item writes run on the **canonical
GM** — the move pipeline (gated on `isCanonicalGM()`), a card click relayed
through `requestGmAction` (`src/multiplayer/gmRelay.js` `GM_ACTIONS`:
`milestone.pick`, `fightVow.markMilestone`, `payThePrice.advanceClocks`; and,
since issue #321, `fulfilVow.pick` and `milestone.suggestion` — and
`fulfilVow.attempt`, a card's 🏁 — which claim
their card and post the forced move once for the pipeline — flagged
`deferWhileBusy`, so one that meets the move lock is held on the canonical
GM and rolled when the lock frees, never dropped with its card claimed:
issue #325 W02 — and handed to the next canonical GM if another takes over;
the hold is stamped on its message (`heldFor` "lock" / "session",
`moves/heldMoves.js`), taken off before it runs, and read back by the
canonical GM at its load and on every GM-load change, so a GM's reload no
longer loses it (issue #407 FORCED-MOVE-HOLD-RELOAD);
one the pipeline does not roll (its confirm closed, its start refused, a
failure before its dice) hands its card the press back, the `sourceCard` it
carries, and whispers its roller "Not rolled" — issue #347 AB06; since issue #338 D1 also a new vow's ⚔ Swear it (roll),
`vow.swearRoll`), and since issue #325 W11 the swear cards' reward pick
and link (`vow.reward`, `vow.link` — `src/session/swearVow.js`
`applyRewardPickFromRelay` / `applyPlayerVowLinkFromRelay`, each claiming its
card once; they were the ad-hoc `vow.setReward` / `vow.linkConnection`
socket relays). Only the vendor sheet writes a vow from the owner's own
client. A press refused for whose the card is (another player's character,
or one gone) whispers the presser and the GMs whose button it is
(`gmRelay.refusePress`, known-issues RELAY-REFUSED-PRESS-UNTOLD).
Effects credit the **roller**: the pipeline's `rollerActor` is the speaker
resolved from the message, first PC only as a fallback — a GM's, or at a
one-PC table; a PC-less player at a table of several rolls nothing (issue
#326 D8; decisions.md → "Multiplayer attribution").

Terminology up front, because it drives every gap below:

- **Item vow** — a foundry-ironsworn Item (`type:"progress"`,
  `system.subtype:"vow"`) embedded on a PC Actor; ticks live in
  `system.current` (0–40). **This is the live store** for inciting, shared,
  and hand-made vows.
- **Journal vow track** — a `type:"vow"` object in the Starforged Progress
  Tracks journal flag. Only `addProgressTrack` creates one, and the panel
  can't (see gaps) — effectively dormant.
- **Matching:** creation, shared-sync, reward-set, and connection-link key
  on the **`vowId` flag** — reward-set, connection-link and the reward's
  granted-or-lost check also take the Item whose own id is the `vowId`
  (`actorBridge.isVowCopy`): a sheet-made vow's cards name it by its Item id,
  and the createItem hook's stamp of that id as the flag can fail
  (known-issues VOW-ID-NEVER-LANDED). A writer that starts from an Item names
  its copies the same way (`actorBridge.vowCopyId`: the flag, else the Item's
  own id) — the reward grant's claim, Forsake's lost flip and the payoff
  Retry's copies: keyed on the flag alone, such a vow's reward stayed
  "promised" after it was granted and was granted again by the fulfilment and
  every later linked win, and a forsaken vow's reward was never lost (issue
  #342 Z54); so does a card that names the vow for a later press — the
  won-fight card's and a fulfilment's payoff-failure card's `vowId`, read by
  🤝 Deepen's once-only record, the Retry and the won-fight card's ⚑ / 🏁 and
  retire check (`fightCardVow`, issue #345 AA17) (from the flag alone they
  carried null, found the vow by its name only, and after a rename deepened
  its connection a second time — known-issues
  FIGHT-PAYOFF-CARD-VOWID-FLAG-ONLY); fulfilment completion and payoff
  resolve through `resolveVowItemCopies` — a name ladder (exact → whole-word substring → sole-open) that
  then collects every copy by the vow's id (`collectVowCopies`: `isVowCopy`
  of `vowCopyId` — the `vowId` flag, else the Item's own id). A vow with no
  `vowId` flag (written on a sheet while no GM was connected, or its stamp
  refused) is only itself: copies used to fall back to every PC's vow of the
  same exact name, so two crewmates' "Background Vow"s fulfilled, paid,
  recommitted and forsook each other (issue #342 Z59). (The old exact-name-only payoff
  matching was the VOW-RENAME-PAYOFF defect, fixed this cycle.) The
  sole-open rung is only for a name that matches nothing: it never applies
  when the name matches (exactly or by substring) a vow that is already
  completed (fulfilling A used to resolve the one other open vow B and pay
  B's payoff). Likewise an exact name for a completed vow skips the substring
  rung, so fulfilling "Find the ship" can't resolve the open "Find the ship's
  captain". The milestone and fulfil ladders honour it too
  (`selectMilestoneVow` / `planReachMilestone`, `selectFulfilVow` —
  `namesCompletedVow`): a name matching only a completed vow marks nothing,
  and a Fulfill Your Vow naming it is not rolled (the "not rolled" card) —
  a won fight's card for a fulfilled vow marked, or scored and paid, the
  PC's other vow (issue #325 W29). **The roller's own vow comes first** (issue #301 B02): given the
  roll's `itemId` (the Item it scored) and/or `actorId` (the roller), the
  resolver takes that Item, else the roller's own exact-name vow (open, then
  completed), before the global ladder — two PCs' *independent* vows can
  share a name (both "Background Vow", different `vowId`s), and the ladder
  used to take whichever PC came first.

## 1. Creation

**Inciting shared vow.** `runIncitingIncident` (`src/session/incitingIncident.js`)
parses the narrator's `Suggested vow / Suggested clock / Immediate crisis /
Vow target` lines into structured `incitingMeta` flags on the card — a label
in Markdown ("**Suggested vow:** …") is a label, and emphasis is stripped from
the value (`matchLabelLine`; the closing `**` leaked into the vow, the clock
and the target's name, which then matched no established NPC — issue #325
W33). The card's
**⚔ Swear this vow** button posts a forced `swear_an_iron_vow` ChatMessage
carrying `incitingSwearMessageId` — the post itself is the relay (the card is
not claimed: in Batch Mode the round driver rolls one press per card — a
press while the card is sworn, or while its swear is already an entry, an
offer or held for the next round, is not rolled and its presser is told,
the `swearPressDropped` notice re-arming their button, issue #342 Z30); the
canonical GM's pipeline swear branch calls `swearSharedVowForAll`
(`src/session/swearVow.js`), which: creates the vow **item on every PC**
(`createCharacterVowItem` — idempotent by `vowId`, carries
`sharedVow`/`linkedConnectionName`/optional deadline clock), creates the
immediate-crisis **tension clock** when the meta has one, records the
**target as a person** — an NPC card the vow is linked to, **no bond Item on
any sheet** (overhaul 4, D5; this **reverses the settled decision of issue
#241 and issue #321 U23**, which made the target a connection on every PC
who swore so the swear could take its +1 — by the rules a vow is sworn +1
only to someone already a connection, and a connection is what Make a
Connection makes; D5 is the design's first decision to take back if the
opening reads worse for it). The sworn card says they are recorded and not
yet anyone's connection, and offers **🤝 Make a Connection** to each PC who
swore (flags `vowTarget: { name, hostId }`, `swornActorIds`; a press relays
`vow.makeConnection` → `swearVow.applyVowTargetMakeConnection`: the move
posted as that PC with the target's card as its target, once a PC — its
player's press or a GM's). The inciting swear's roll adds nothing for its
target now (`enrichBondAdds` reads the roller's bond Items). Only for a
**person** target: the target line carries its kind
(`[person|creature|faction|vessel]`, read from the description's head when it
has none — `vowTargetKind`), and a faction, creature or vessel is neither made
a connection nor linked to the vow (`linkedConnectionName`, `swearToConnection`
— issue #326 W70; the link is the connection's NPC card, by its id —
`linkedConnectionId`, stamped once the card exists — and a GM deleting that
card clears it from every copy —
`connection.tearDownDeletedConnection` → `actorBridge.clearVowLinksToConnection`,
the GMs whispered which vows: the won-fight card kept offering 🤝 Deepen with
the deleted NPC and the fulfilment listed a deepen that could not land,
issue #364 DELETED-NPC-NAME-REFERENCES) — posts the sworn-confirmation card (rank→milestone/legacy
stakes lines), narrates the vow-swearing scene for the PC who rolled the
swear (`swearSharedVowForAll(message, { speakerActorId })` →
`narrateAndPostVowSwearing`; issue #321 U23), and proposes two concrete
**rewards** (`proposeRewards`) + a write-your-own on the reward-choice card.
Chosen rewards land as `flags.reward = {status:"promised", description, form}`
on every copy (`setSharedVowReward`), on the canonical GM (`vow.reward`): the
card is claimed once (`rewardChosen`), and a vow whose reward was already
granted or lost is never promised again — an old card's pick re-promised a
granted reward, so the next linked win or the fulfilment granted a second
(issue #325 W11). A pick of a proposed option carries its index and the
option's `text` as the clicker's render of the card showed it
(`registerRewardChoiceHook`): the card's options are replaced in place when
its vow gets a name (`reproposeVowRewards`), so the canonical GM refuses a
pick whose text is not the card's option at that index (`option-changed` —
nothing promised, the card left open, the clicker whispered to choose
again); the reward promised is always the card's own option, never the
click's text (issue #364 VOW-CARD-RENAME-NO-GM — an index alone promised
whatever sat there after the swap). Nor is one fulfilled or forsaken on every copy with no
reward chosen — nothing would ever grant it: the card is closed
(`rewardChosen: "vow-fulfilled"` / `"vow-forsaken"`) and the presser and the
GMs are whispered why (issue #345 AA52 — it was promised on the finished vow,
"🎁 Reward set" posted). A write that does not land posts no "🎁 Reward set", and
the presser and the GMs are whispered why (issue #329 X07):
`setSharedVowReward` reports `{ ok, reason }` — `refused` releases the claim
for another pick ("could not be saved … choose it again"); `no-copy`, a vow
no character holds any more (its Item deleted; a sheet-made vow whose `vowId`
flag never landed is still found by its Item id — known-issues
VOW-ID-NEVER-LANDED — even one with no module flags at all, both its
createItem stamps refused: the granted-or-lost check read that scope
unguarded and threw, so every pick failed unsaid, issue #342 Z55), closes the card (`rewardChosen: "no-vow"`) — "choose
it again" asked for a retry that could never land (issue #336 Y27).

**Player-authored vows.** `registerPlayerVowHook` (createItem hook, GM-side)
catches sheet-made vows (no `vowId` yet), stamps `vowId = item.id`, and posts
the "🆕 New vow recorded" card: stakes line, **⚔ Swear it (roll)** (forced
`swear_an_iron_vow` without the inciting id — narrates + momentum, creates
nothing twice; spoken as the vow's holder, the card's `actorId` or the PC
holding its `vowId` — issue #329 X05; relayed `vow.swearRoll`:
`applyPlayerVowSwearFromRelay` on the canonical GM claims the card once,
`swearRolled`, and only the holder's player or a GM may press it — it
posted from the presser's client, so a crewmate swore another player's vow,
their momentum and oath scene, issue #338 D1; a vow no character holds any
more is not sworn: the card closes, `vowGone`, and the presser and the GMs
are told — it rolled the momentum and oath scene for a deleted vow,
known-issues SWEAR-ROLL-VOW-GONE; the swear reads the vow as it stands on the
sheet at the press, by the card's `vowId`, and names it by that id — the
sheet's **+ Vow** creates the Item as "Vow" and only then opens it to be
named, so a swear built from the card's `vowName` was "Swear an iron vow:
Vow.", issue #362 AC23 / AC14; a card posted for an Item still named "Vow" is
worded for a vow still to be named — no name, no rank's stakes — and its
rewards are proposed for no name; the hook's `updateItem` listener then
follows the vow's sheet until the vow is sworn from the card —
`followVowOnItsCard`, canonical GM, the card found by the vow's id: a rename
or a rank change re-renders the card with the vow's name, rank and that
rank's stakes, and writes the card's `vowName`, and the first time the vow
gets a name of its own `reproposeVowRewards` proposes its rewards again for
that name on the same reward-choice card (`rewardOptions` and its buttons
replaced in place; a reward already chosen, or no proposal coming back,
leaves the card as it is) — the card and its rewards stayed generic after the
player named the vow, issue #364 VOW-CARD-GENERIC-UNTIL-NAMED; the listener is
the canonical GM's, so an edit made while no GM was connected is followed at
the GM's next load instead — `reconcileUnswornVowCards` (index.js `ready`)
reads the newest 200 chat messages for each vow's open, unsworn card and
sends one that does not show its vow's name and rank through
`followVowOnItsCard`; a card in step costs no write and no Claude call —
issue #364 VOW-CARD-RENAME-NO-GM), a **connection
picker** when connections exist — and from the moment they do: the row was
written once, when the card was posted, so a vow recorded before its
connection was met (Begin a Session's vow, then the session's first NPC) had
no Link and never got one; it is now brought up to date on every open,
unlinked vow card, sworn or not, when a connection is created, renamed or
deleted (`refreshVowCardLinkRows` → `withVowLinkRow`, called by
`connection.js`; canonical GM; known-issues VOW-CARD-LINK-ONLY-AT-POSTING)
(`setVowLinkedConnection`, relayed `vow.link`: the canonical GM checks the
connection exists and claims the card once, `linkedConnection`; a link the
vow did not take releases the claim and whispers the presser, with no
"🤝 Linked" card — issue #329 X07 — and a vow no character holds closes the
Link instead, `vowGone`, saying why — issue #336 Y27), and the same reward offer.

**A vow sworn to see a community's need done.** A Sojourn miss's "Community
needs help" is answered on the community's need card
(`src/moves/sojournNeed.js`; combat-flow.md, issue #364
SOJOURN-VOW-OPTION-REMINDER-ONLY), posted once a held miss the pick kept
has been told, so the oath never comes before the trouble it answers
(issue #364 SOJOURN-OATH-NARRATED-BEFORE-MISS). Its **⚔ Swear an Iron Vow** (relayed
`sojourn.need`, the roller's player or a GM, one press at a time and one
vow per card) writes the vow on the roller's sheet through
`createCharacterVowItem` (no `vowId`; `sojournNeedCard`: the card's chat
message id, as a module flag of the vow) with the name and rank typed on the
card — blank, a vow still to be named — so the hook above posts its "🆕 New
vow recorded" card, as Begin a Session's offer does; a vow the sheet refuses
changes nothing and the presser is told. The vow's `sojournNeedCard` flag is
the one link between the vow and its card — made in the write that makes
the vow, read through `actorBridge` (`vowNeedCardId`, `readNeedVow`,
`needCardIdsOfVow`); the card keeps no vow id (issue #364
SOJOURN-NEED-CARD-VOW-ID-WRITE-REFUSED: it kept the link in a second write
of its own, and a vow whose card write was refused resolved nothing). When
a Swear an Iron Vow for that vow has been rolled and narrated
(`movePipeline.finishMove` — `swornVowId` → `resolveSojournNeedsForVow`,
which finds the card from the vow) the Sojourn it answers is resolved as a
strong hit. A swear held for Burn / Improve / Keep is not narrated at its roll: its
card keeps the vow (`awaitingUpgrade.swornVowId`) and the Sojourn is
resolved once the held swear is told — `heldResult.keepHeldResult`, or
`narrateHeldUpgrade`'s narration of the burned or improved swear (issue #364
SOJOURN-HELD-SWEAR-ORDER: the refuge was narrated before the oath) — also
when the world refused the write that closes the held card's wait:
`narrateHeldUpgrade` then settles the upgraded swear itself — narrated as
a held result's upgrade is, the close left to the GMs' Retry (issue #364
HELD-CARD-WAIT-NOT-CLOSED-STAYS-OPEN) — and the Sojourn follows it
(issue #364 SOJOURN-HELD-SWEAR-CLOSEWAIT-REFUSED: the narration was handed
back to `index.js`, which told the swear with nothing after it). That the
swear has been told is written on the vow (`sojournSwearTold`,
`actorBridge.markNeedVowSwearTold` — beside its `sojournNeedCard`; the card's
`resolved` says whether its Sojourn is resolved), so a resolve that cannot be
made then is made later by the vow, with no press: a Batch Mode round being
resolved refuses it (the round tells its entries once — a participant's held
swear the round keeps before it rolls is told exactly then), and
`resolveToldSojournNeeds` resolves the open cards of the told vows
(`actorBridge.toldNeedCardIds`) once the round is narrated and closed
(`batch/driver.js` `finishRound`), at the canonical GM's load, and when a
GM leaves or their page stands down and leaves this GM canonical
(`registerSojournNeedHook`, on the driver's own takeover hooks — issue #364
SOJOURN-NO-SWEEP-ON-GM-TAKEOVER), and once a kept Sojourn's own narration
is written (`heldResult.keepHeldResult` — a swear told while it was written
is refused, `narration-in-flight`; issue #364
SOJOURN-NARRATION-IN-FLIGHT-NO-RETRY) (issue #364
SOJOURN-VOW-SWORN-WHILE-ROUND-RESOLVING: the refused resolve was only
logged). Only the ⚔ Swear it (roll) of that vow's own card names the vow by id:
a swear typed in chat is not recognised, and the need card's ✔ It is done
resolves the Sojourn instead. That vow deleted from the sheet before it is
sworn is no longer the card's: the card stops saying it is on the sheet and
offers ⚔ again (read from the sheet on every render, and written back to
the card's text by the canonical GM's `deleteItem` hook), and another vow
written from it is the one whose swear resolves the Sojourn (issue #364
SOJOURN-VOW-DELETED-BEFORE-SWORN). Deleted once its swear was told (its
`sojournSwearTold`, read off the deleted Item), it takes nothing back: the
oath was sworn and told, so the `deleteItem` hook resolves the Sojourn as
the swear's own resolve would have; one that must still wait (a round being
resolved) is kept on the card instead (`swornVowDeleted` — the card says the
oath stands and offers no other vow; `resolveToldSojournNeeds` reads it
beside the vows) — decided by the maintainer, issue #364
SOJOURN-TOLD-VOW-DELETED.

**The swear roll itself.** `swear_an_iron_vow` outcomes: strong +2 momentum,
weak +1, miss none (`src/moves/resolver.js`) — the vow is sworn regardless;
the roll shapes momentum and the narration.

## 2. Progress

All real progress lands on **item ticks** (`system.current`) via
`markVowProgress`:

- **Reach a Milestone** (no-roll): pipeline branch →
  `applyReachMilestone(rollerActor, moveTarget)` on the **roller's** vows —
  a named or sole open vow auto-marks (`postReachMilestoneCard`,
  `src/moves/milestonePicker.js` — posted after the move's own card, the
  pipeline's `post`; CARDS-STILL-ABOVE-THEIR-ROLL); several → a picker card whose
  `flags.choices` record the offered (vowId, actorId) pairs and the marks
  the pick applies (a won fight's ×N falls here when its vow was renamed —
  issue #326 W43; a plain Reach a Milestone's picker marks once). Any user's click
  relays `milestone.pick` to the canonical GM → `applyMilestonePick`, which
  checks the pick is one of the card's choices and that the requester owns
  that PC (or is a GM), claims the card (`resolved`) and then marks the vow
  (idempotent, in-flight guarded): a refused claim marks nothing and a
  refused mark releases the claim — it marked first, and a stamp the world
  refused left the picker live for a second mark (issue #336 Y24). A vow fulfilled since the picker posted
  is refused (`vow-completed`, a short card — "was forsaken" for a vow
  forsaken since, issue #345 AA51; the picker stays open for its
  other vows), and `markVowProgress` never marks a fulfilled vow (issue
  #331 X20). A vow deleted since is refused the same way, before the claim
  (`no-vow`, a short card "That vow is no longer on Kira's sheet"; the
  picker resolved only once no vow it offers is open — issue #345 AA53:
  found missing after the claim, it closed the picker for good, unsaid).
  A click with no GM connected, a refusal,
  or a card still unresolved after `RELAY_RECOVERY_MS` (15 s) re-arms the
  buttons (`relayCardAction`, `src/moves/cardActions.js`). The move card's
  "⚑ Mark Progress on Vow" suggestion button leads to a forced
  `reach_a_milestone` move instead (next bullet).
- **A step said in the fiction** is at least *offered* Reach a Milestone
  (known-issues VOW-STEP-SAID-IN-FICTION-NOT-READ). A typed line that states
  a real step toward one of the speaker's open vows — proof found, an
  obstacle overcome, a lead run to ground — attempts nothing and puts nothing
  at stake, and the pacing classifier narrated it with nothing offered
  (twelve readings of twelve in the readers' plain-line test: "the player
  states a conclusion… no action is attempted"). Its WHAT ONLY A MOVE CHANGES
  IS ALWAYS OFFERED block now names it beside recovery (`pacing/classifier.js`
  — the vows reach it in the SITUATION block, §3), and the interpreter's rule
  10 reads such a line as `reach_a_milestone`, with no roll. The hops after
  the classifier's answer:
  - **offered** (NARRATIVE_WITH_MOVE_AVAILABLE) → `router.routePacedInput` →
    `narratePacedInput` posts the paced card with `suggestedMove:
    "reach_a_milestone"` and its Roll button (the narrator's own closing hint,
    when it names another move, takes the button instead —
    `reconcileSuggestedMove`) → the press relays `paced.roll` →
    `cardActions.applyPacedRoll` posts the move, rolled from the offer, as its
    speaker — the line on its flags as `offerLine`, read by `offerLine.js lineOf`
    (OFFER-FLOW-FRICTION, round 7; it posted the line again until then) — with
    `forcedMoveId` → `readMove`'s forced interpretation (the move has no
    stat, so no model is asked) → the confirm dialog → the pipeline branch
    above: the roller's sole open vow is marked by its rank, several ask on
    the picker (`vowStepPacedRollMarksVow.test.js` walks it);
  - **a MOVE** (the dial and the line's commitment) → the interpreter: its
    `reach_a_milestone` reaches the same confirm dialog; its NO MOVE narrates
    the line with the classifier's milestone offered (`readMove`'s
    `noMove.offeredMove`);
  - **in an open fight** an offer is a MOVE (the router's combat backstop),
    so the interpreter reads the line.

> **Since the switch (issue #384, slice 2):** one call reads a typed line — the line reader (`src/moves/reader.js`), told the speaker's sheet, the party, the fights with the speaker's position, the scene challenges, expeditions, the place and the frame (`src/moves/readerSituation.js`) and what can be made now (`src/moves/availability.js`, the move contracts after slice 4), and routed by code (`src/pacing/readAndRoute.js`). The pacing classifier and the move interpreter this paragraph names are retired; `interpretMove` is the reader's roll and chosen modes, and `constrainMoveToPosition` stays in `interpreter.js`.

  A line that also attempts something with stakes is that action's move —
  whose hit carries ⚑ Mark Progress on Vow (next bullet); a line that says
  outright the vow is done is Fulfill Your Vow (§4).
- **Move-card suggestion buttons** ("⚑ Mark Progress on Vow" / "🏁 Attempt to
  Fulfill Vow") on eligible adventure/exploration hits — these post forced
  moves so the GM-side pipeline does the work. "⚑ Mark Progress on Vow"
  relays `milestone.suggestion` (`wireMilestoneSuggestionButton` →
  `cardActions.applyMilestoneSuggestion`): the canonical GM claims the
  GM-authored move card (`milestoneMarked` — read but never written before)
  and posts the forced Reach a Milestone once, as the card's roller; only the
  roller's player or a GM may press it (a card from before the roller was
  stamped marks the clicker's own PC), and a failed post releases the claim
  (issue #321 U20 — every client's press, or a re-render, marked the vow
  again). "🏁 Attempt to Fulfill Vow" relays `fulfilVow.attempt`
  (`wireAttemptFulfillVowButton` → `cardActions.applyAttemptFulfilVow`, the
  same rules: claim `fulfilAttempted`) and posts the forced fulfil once, as
  the card's roller, naming their sole open vow by its Item id
  (`milestoneSuggestion.vowItemId`; with several, the pipeline asks which): a
  GM's press scored and paid the first PC's vow (issue #329 X05), and it was
  disabled only on the clicker's screen, so each client's press rolled again
  (known-issues FULFIL-BUTTON-LOCAL-DISABLE).
- **Won-fight milestone** (see `combat-flow.md` §4): marks scale by the
  fight's rank, ticks-per-mark by the vow's rank. Marked on the vow's
  **holder** — the card's roller (`actorId`) when they hold the vow, else
  whichever PC does (`resolveVowHolderActor`) — once per card (relayed
  `fightVow.markMilestone`; the mark is recorded per card on the vow's
  payoff ledger, `fulfilPayoff["milestone:<card id>"]` — `markFightVowMilestoneOnce`
  — so a re-press after a stamp the world refused marks nothing, issue #336
  Y24). A weak-hit win upgraded to a strong hit after ⚑ was pressed marks
  the marks the press lacked under its own ledger entry,
  `fulfilPayoff["milestone:<card id>:upgrade"]` (`upgradeFightVowMilestone`,
  issue #362 D7): read before the mark and written by it, so the GMs'
  Retry of a mark the world refused (payoff step `milestoneUpgrade`, issue
  #364 WON-FIGHT-MILESTONE-UPGRADE-NO-RETRY) never marks twice. "Pressed"
  there is the card's stamp (`resolvedActions.markMilestone`) **or** the
  press's own ledger entry, `fulfilPayoff["milestone:<card id>"]`: a mark
  whose stamp the world refused left the card unstamped, so by the stamp
  alone the upgrade raised its count and the next press — finding the
  ledger entry — marked nothing, losing the strong hit's extra mark (issue
  #364 FIGHT-MILESTONE-STAMP-REFUSED-UPGRADE). The same ledger entry decides
  a refused raise's Retry once the victory card is deleted: the step keeps
  the marks a press at the card's count would lack (`whenPressed`), paid
  once when the ledger says that press landed — it read "never pressed" and
  refused "victory-card-gone" every time (issue #364
  FIGHT-MILESTONE-RAISE-REFUSED-CARD-GONE). When the ledger says it did not —
  the card gone, its ⚑ never pressed — nothing is owed and nothing can be:
  the outcome is `final`, and the Retry (`retryPayoffSteps`) posts no fresh
  Retry card for it, telling the GMs once on a card with no Retry; as a step
  it failed again on every press, onto another card (issue #364
  FIGHT-MILESTONE-CARD-GONE-UNPRESSED-RETRY-LOOP). Its 🏁 Attempt to Fulfill rolls as the same holder (issue #342 D5 —
  it was the card's roller's, so a crewmate who won the fight rolled another
  PC's vow as themselves), and so the miss's 🔁 recommit offer is theirs.
  Both find the vow by the card's `vowId` (`fightCardVow`): the holder's open
  copy by its Item, renamed or not; fulfilled (whoever fulfilled it) or on
  no sheet, both retire and a press acts on nothing — by name they marked or
  fulfilled the winner's or the holder's other vow (issue #345 AA17). A
  fight linked by id keeps that id on its card even when its vow is gone at
  the win; a card with no id is built only on a vow its name names, and its
  ⚑ (and the GMs' Retry) asks on the milestone picker when the name names no
  open vow — it marked the holder's only other open vow (issue #364
  NO-VOW-ID-CARD-MARKS-WRONG-VOW); its 🏁, with no open vow to ask among, is
  refused at the press and rolls nothing — with no player character at the
  table a GM's press on a card with no actor rolled the vow's name against no
  progress, a certain miss (issue #407 ATTEMPT-FULFIL-NO-OPEN-VOW). The
  card's rank and 🤝 Deepen connection come
  from the same roller-first resolution (`postFightVowMilestoneCard`), not
  the first PC holding a vow of that name.
- **Shared-vow lockstep**: `registerSharedVowSyncHook` copies changed fields
  to sibling copies by `vowId` — `["current","clockTicks","completed","rank"]`
  (`SHARED_VOW_SYNC_FIELDS`; `completed` joined in the VOW-FULFIL-SIBLINGS
  fix, so a native-sheet fulfil closes every crewmate's copy, and `rank` in
  the 2026-07 cleanup — see gaps). Changes queue per vow, the newest value
  per field; a pass writes each copy only the fields that differ, marks its
  writes (`sharedVowMirror`) so they do not cascade, and gives way to a newer
  change mid-pass — an in-flight guard used to drop a change made during a
  pass, and the pass's all-fields write reverted it (issue #322 V32, the
  shared supply's F05 / R03 race). Each copy's write stands alone: a refused
  one is warned and named to the GM, and the pass goes on to the other copies
  and to a queued change — it threw out of the pass (known-issues
  SUPPLY-SYNC-TWINS, the shape issue #331 X52 fixed for the supply).
- **Vow deadline clocks**: `advanceVowClocks` bumps `clockTicks` on Pay the
  Price ("⏳ The clock turns" card) via `advanceClocksOnPayThePrice`
  (`src/clocks/payThePriceClocks.js`) — called directly by the pipeline on
  the canonical GM; a player-typed `!ptp` relays `payThePrice.advanceClocks`
  so the clocks advance once, on the GM — and its suffer routes relay
  `payThePrice.suffer` (`applyPayThePriceSufferFromRelay`, the typist's PC as
  the roller), so the allies a Sacrifice Resources marks unprepared are
  written where that is allowed (issue #325 W10). A player with no PC of
  their own at a table of several relays no route — and no clock advance
  (PTP-PCLESS-CLOCKS-ADVANCE): the card says the price
  was not applied and the typist is whispered why (issue #337 Y43). A shared vow's copies are one clock
  (issue #321 U55): one `lockstep` map rides every PC's call of an advance,
  so the first copy advances and each later copy is set to the value it
  reached (advancing each copy raced the sync hook, which had already moved
  it); the card lists the vow once and fires one trigger vignette
  (`onePerClock`, by `vowId`). The returned entries keep every copy, each
  with its `vowId`, for the reversal below. A Burn Momentum or Improve Result
  that upgrades the miss reverts them via `revertVowClocksForBurn`
  (`resultUpgrade.js` `revertPayThePrice` — issue #311 P05) — in the same
  lockstep: the first copy is rewound a segment and each later copy set to
  the value it reached, one the sync hook already moved left alone, and the
  reversal card says "rewound" once per vow (VOW-CLOCK-REWIND-PER-COPY: each
  copy was rewound from what it read, a second segment off one the hook had
  moved, and said once per copy). A rewind that lands in part leaves only
  the refused Items on the GMs' payoff card, each with the value it is owed
  (`target`); its Retry sets those alone to it (issue #314 Q05 — the whole
  step was queued and the landed clocks were rewound again).

## 3. Narrator awareness

Vows reach the narrator through the CHARACTER STATE block (Background Vow +
other vows; `isBackground` follows the **shared** vow, not merely the
first-created one; each vow's rank by name — `readVows` maps the vendor's
numeric rank through `rankName`, which rendered "(3, progress 2/10)" before
issue #321 U62) and the CAMPAIGN PREMISE block
(`campaignState.incitingIncident`: prose, central figure, first vow, deadline,
immediate crisis — injected into every call). The optional vow-swearing scene
(`narrateVowSwearing`, `vowSwearingNarration` setting) fires from both swear
paths, written for the PC who swore (`speakerActorId`, issue #321 U23), and
records its facts in a scene (`ensureCurrentScene`, issue #321 U34). It is
built from material — the vow's own words, the Iron truth and the recent
narration (`buildVowSwearingUserMessage`, `getRecentNarrationContext`), the
`vow_swearing` role naming no gesture: given the vow's name, "vows are sworn
upon iron" and "pure sensory fiction", with "the iron they touch" in the
role, the oath was one image in all four live long hauls (known-issues
SET-PIECES-SHAPED-BY-THEIR-PROMPT). Vows are
**not** part of the scene frame or relevance-injected entity cards.

**What the two readers of a typed line are told.** The pacing classifier and
the move interpreter are both given the speaker's open vows in their
SITUATION block (`moves/situation.js buildSituationBlock`, through
`readVows`): `- Open vows: "Find who is raiding the Cinder Expanse lanes"
(dangerous, 2 of 10 boxes; sworn to Tamsin Okoro).` — the name, the rank, the
progress in boxes (ticks past a box said too) and the connection the vow is
linked to (`readVows`' `linkedConnectionName`, the flag
`setVowLinkedConnection` writes). A fulfilled or forsaken vow is left out.
Before the block the classifier was told no vow at all, and the interpreter
the names alone; at a table of several the interpreter is still told the
other characters' open vows by name, a shared vow once.

> **Since the switch (issue #384, slice 2):** one call reads a typed line — the line reader (`src/moves/reader.js`), told the speaker's sheet, the party, the fights with the speaker's position, the scene challenges, expeditions, the place and the frame (`src/moves/readerSituation.js`) and what can be made now (`src/moves/availability.js`, the move contracts after slice 4), and routed by code (`src/pacing/readAndRoute.js`). The pacing classifier and the move interpreter this paragraph names are retired; `interpretMove` is the reader's roll and chosen modes, and `constrainMoveToPosition` stays in `interpreter.js`.

**The vow this scene serves** (issue #353 R3 — the vow as the spine). Of
those three places only THE TABLE'S FOCUS THIS SESSION came with an
instruction, so the narrator was told what the vows were but not to play
toward one. `buildNarratorExtras` now reads `extras.sceneVow`
(`session/openThreads.js` `readSceneVow` over every PC's vows, the open
tracks it already read for [4j] and the session's focus), and the beat modes
(move, paced, round, @scene, oracle follow-up) carry **[2.6] THE VOW THIS
SCENE SERVES** at the top of the per-beat context: the vow, its rank,
progress and holders, why it is this scene's, and one instruction — when a
beat achieves something toward it, show that in the fiction; never name its
track, its progress or a milestone (the move card's ⚑ Mark Progress on Vow is
the player's). The vow is chosen by a bounded ladder (`selectSceneVow`):
1. an open track's linked vow — a fight first, then a scene challenge, then
   an expedition, the newest of a kind; a link by `linkedVowId` names that
   vow whatever it is called now and nothing once it is closed — a fight's
   threshold link carries it since issue #407 (SCENE-VOW-THRESHOLD-LINK-BY-NAME);
   one made before, a name alone, names the one open vow of that name;
2. the session's quest focus (`campaignState.sessionFocus.quest`), when it
   names one open vow, exactly or as whole words;
3. the only vow in play — the one quest (below), else, with no quest, the one
   open vow (a lone background vow).
Otherwise there is no line: two quests, no focus and no link is not guessed.

**A quest in play** (`openThreads.questVows`): an open vow besides a PC's
background vow — for this question, the PC's first vow on the sheet that is
not the shared inciting vow (the foundry-ironsworn convention `readVows`'
fallback follows); the shared inciting vow (`readVows` `shared`) is always a
quest, though `isBackground` labels it "Background vow" for the narrator.

## 3b. What is open — Begin, the tracks, the Session panel, End (issue #353 R3, R4)

- **Begin a Session** (`openBeginSessionDialog`, the invoking client): when no
  PC holds a quest, its dialog and card say so ("No vow in play"), and the
  dialog offers Swear an Iron Vow for the user's own PC (`resolveUserActorId`)
  — a vow and its rank. The vow rides the `session.begin` relay (`vow: {
  actorId, name, rank }`), and the canonical GM writes it on that PC's sheet
  once the session is begun (`sessionLifecycleDialogs.js` `swearBeginVow` →
  `actorBridge.createCharacterVowItem`, no `vowId`; the requester must own the
  PC or be a GM — the payload is client-asserted), so the sheet watch records
  its `vow.sworn` in the session it is sworn in, and `registerPlayerVowHook`
  posts its "🆕 New vow recorded" card — ⚔ Swear it (roll), the reward offer,
  the 🤝 link: §1's player-authored path. Made on the pressing client right
  after the Begin was sent (the relay has no answer), a player's vow reached
  the sheet before the GM had begun — at a world's first Begin, minted — the
  session: its `vow.sworn` went to no session, or to the one before, and the
  record named no vow sworn (known-issues VOW-SWORN-UNNAMED-IN-THE-RECORD). A
  vow refused — for its character, or by the sheet — is whispered to the
  requester and the GMs. The Begin card names the vow its dialog swears — "No
  vow was in play besides a background vow: Kira swears one — *the vow*
  (rank). Its card follows." — never "No character has a vow in play … swear
  an iron vow" above it (known-issues BEGIN-CARD-BEFORE-ITS-OWN-VOW: composed
  as though no vow came with it); with no GM connected, that the vow is not
  sworn until one has joined.
- **A track serves a vow** (Progress Tracks panel, `progressTrack.edit`): the
  add form's vow select links any track it creates (a fight added by hand too
  — it then pays off as a threshold fight does, `combat-flow.md` §4), and an
  open expedition's or scene challenge's row links or unlinks it (🔗 — an
  expedition the move pipeline began, which has no creation card to link it
  on). The row's choice survives another client's re-render of the panel
  until its 🔗 is pressed (`_replaceHTML` carries it by track — issue #362
  AC63: it went back to the stored link, and the press linked nothing), and a
  🔗 pressed with "— no vow —" on a track that serves none is said on the
  presser's screen and sends nothing. The canonical GM checks the vow is open as the sheets stand
  (`resolveVowChoice`; refused `no-vow`, said first on the presser's screen,
  since a relayed refusal reaches no player) and stores **`linkedVowId`** (the
  vow's id across copies — canonical) and **`linkedVowName`** (the name it
  was linked under — a fallback: [4j] names the vow by the id first, as the
  panels and [2.6] do, issue #407 TRACK-VOW-NAME-SNAPSHOT-IN-4J; a won fight's
  payoff reads the id first, issue #362 AC46). A fight's
  link stays its threshold card's — by the vow's id and name since issue #407
  (SCENE-VOW-THRESHOLD-LINK-BY-NAME; a name alone before) — and is not changed
  on its row.
- **The Session panel's "What's open"** (`ui/sessionPanel.js`): the open vows
  (one per vow, with rank, boxes, countdown clock and holders), the open
  tracks with the vow each serves (`trackVowName`, by id first) and a scene
  challenge's danger, the running clocks, and from the narrative skeleton the
  unanswered questions and the standing demands the table has been shown —
  never a plan's secrets (`narrator-context-flow.md` lists the reader). A
  line says when no quest is in play.
- **End a Session**: the open vows (`vowChoices`, one per vow) and the PCs'
  connections (`tableConnectionNames`, a severed one left out) are one-click
  choices beside the two focus fields, which stay free text. The quest focus
  chosen there is `sessionFocus.quest` at the next Begin — rung 2 above —
  unless it is the name of a vow already fulfilled or forsaken
  (`openThreads.js closedVowNamed`; issue #388 #13): End's card says so while
  End again can note another, Begin's dialog and card mark it "a vow already
  fulfilled", and `sessionFocus` carries no quest.

**The vow's hidden plan (issue #353 Phase 4).** For a vow that does not ask
who, `narrateAndPostVowSwearing`
asks its scene what is really behind the vow (`resolver.vowPlanRequest`: an
Action + Theme, a `vow` plan about the vow by its stable `vowId` — the swear
passes the inciting card's message id, and a sheet-made vow's ⚔ Swear it
(roll) its card's `vowId`: the forced post's `forcedMoveTargetId`
(`swearVow.buildSwearMovePostForName`), which the pipeline's swear branch
checks names a vow a PC holds and hands on (`movePipeline.swornVowId` — it
went by name alone, so a reworded vow lost its plan, issue #362 AC14); a
typed swear with no vow Item behind it stays name-only); the scene's sidecar `plans` decides
it into the GM-only Secrets journal (`secrets.applyPlanSideData` — a request
about a subject that already has a plan, the same vow sworn again, files no
second one, issue #362 AC14).

**A vow that asks who is decided at its first milestone (issue #410, D3).**
A vow that asks who (`tellingWords.vowAsksWho` — "Find who…", "Learn
whose…", "Punish the one who…", "unmask", "identify"; a who-word that only
says which known people the vow is about, "Protect the miners who work Kessan
Deep", does not ask — it is passed over when it plainly follows those people:
a comma, a name, a word for everyone, a noun with its determiner, a bare
plural; and it asks even then when the vow opens with a finding-out word or
it follows one, a telling word, "about" / "of" / "into", a word for someone
unnamed, or a colon; a vow that reads both ways asks: bug audit 15 AD05,
`decisions.md`) is won by a name (VOW-FULFILLED-UNANSWERED, five live
rounds running). At its oath the story has met almost no one, and the plan
decided there was the opening vignette retold in 7 of 9 kept runs. So:
- **The oath asks for nothing and files nothing.** `narrateAndPostVowSwearing`
  builds no request for such a vow: no DECIDE NOW, no second asking, and no
  plan with its roll alone when no scene is written. Until its milestone the
  vow has no plan record, so no reader of plans holds anything of it: not
  UNREVEALED, not the world snapshot's HIDDEN PLANS, not the Secrets panel,
  and none of [clue], [culprit], [escalation] or [named].
- **The first milestone's narration decides it.** `narrator.js vowPlanOwedFor`
  returns a plan request (`vowPlanRequest`, trigger `vow_milestone`, about
  the vow by its `vowId`) for a Reach a Milestone — or the winning blow of a
  fight that serves the vow — whose vow asks who and has no plan of any
  status. `narrateResolution` puts it first among the narration's plan
  requests, and DECIDE NOW lists it with the people the story has met ("Its
  truth names the one responsible for what the vow sets out to answer — a
  person, by name: one of the people the story has met if one fits (…), else
  a new name"; `narratorPrompt.js whoVowNaming`, issue #415 D2 — it said "the
  one behind it", read in round 14 as the one who set the job). A person the
  character holds a connection with is offered only beside someone else:
  met alone, no one is offered, and the plan takes "a new name, someone the
  story has not met yet" (`storyPeople.js culpritOffer`, issue #415 D1 —
  round 14's a35 offered Tamsin Vey alone, and the plan named her and no
  culprit; `measures/who-vow-ally`). The
  same narration carries no [clue] — and no line of its own under TELL: the
  bare [milestone] line was measured and cut (issue #410 D2,
  `measures/milestone-line`). A Batch Mode round's
  milestone entry asks the same way (`roundVowPlansOwed`). The victory
  card's ⚑ and the milestone picker narrate nothing and decide nothing.
- **"First" is read from the store.** No counter is kept. A milestone whose
  reply decided nothing, whose narration failed, or which the X-Card took
  back (the plan it filed is deleted) leaves the vow with no plan, and the
  next milestone asks again.
- **Filed as decided or not at all** (`skeletons.filedOnlyDecided`,
  `secrets.applyPlanSideData`): a reply with no truth for the request files
  no plan. Every other request is still filed with its rolls alone.
- **The request ends by saying so** (`narratorPrompt.js decidesPlanNote`, the last paragraph of a move's or a round's request): "This narration also decides a plan: DECIDE NOW lists it (id …). Record it under "plans" in your fact block — who is responsible for what the vow sets out to answer, by name — and show none of it in the prose." (Issue #415 D2: it said "who is behind the vow".) Said only under DECIDE NOW, in the system prompt, the plan was decided in 12 of 45 kept askings; with the paragraph, in 45 of 45, each naming someone met (`measures/who-vow-first-milestone`). Not sent on a fulfilment that decides the plan: that narration tells it. Since issue #410 D5 the paragraph lists every plan DECIDE NOW lists, on a paced line's request too (`decidesPlanNote(decides, listed)`, `listed` from `narratorPrompt.js decideNowIds`: each request the narration is asked to decide and each plan in play with no truth yet, less a vow's plan the beat's own move ends). With no who-vow's plan among them the name clause is left out ("Record it under "plans" in your fact block, and show none of it in the prose."); with other plans beside a who-vow's it asks "for <that plan's id>, who is responsible for what the vow sets out to answer, by name". A listed plan was decided in 4 of 45 askings as sent and 45 of 45 with the paragraph (`measures/plans-decided`); no code asks again for one that is no who-vow's.
- **Asked once more for a name.** A reply whose plan for the vow names no one
  (`truthNamesSomeone` — a story's person, or a name the truth gives that is
  no place's, ship's, faction's or the vow's own) is asked again, in
  DECIDE NOW's words and with its offer (`narrator.js whoPlanNamingAsk` →
  `culpritOffer`, `whoVowNaming`; issue #402 change 4; it was the oath's
  reply until D3). A reply that names the character's connection, met alone,
  is not asked again: it names someone. A reply that names someone
  stands; still no one, the first reply stands, and the fulfilment tells what
  was done and what is not known. Nothing draws a name — `secrets.namedIfAWhoVow`'s
  name from the name oracle won round 10's vow with "Talia Tolari", whom the
  table never saw.
- **The next milestone tells the plan's first clue** and decides nothing
  (below, "The plan is played toward").
- **Fulfilled before any milestone.** A Fulfill Your Vow hit on a who-vow with
  no plan (found by the move's `endingTrackIds`; the vow is closed by then)
  carries the request with trigger `vow_end`. UNREVEALED adds **THIS BEAT ENDS
  A VOW — DECIDE IT AND TELL IT**: decide it under DECIDE NOW and state it in
  the prose. The code writes the reveal (`secrets.endingDecisionReveals`, in
  `applyNarratorSidecar`): the plan is filed resolved, and its truth revealed
  when the prose tells any of it (`proseTellsTruth`). The reply's own reveal
  for the request is dropped. A reply that decides nothing files nothing.
  Forsake Your Vow asks for no plan: a forsaken vow's plan is closed with its
  truth untold, so one forsaken before any milestone has no hidden answer.
- **A plan filed earlier with its roll alone** (an oath with no scene, before
  D3) is decided by a milestone on its vow (pinned in play, `planIds`) or by
  its fulfilment, and `buildNarratorExtras` keeps it out of every other
  beat's DECIDE NOW (`skeletons.undecidedWhoVowPlan`).
- **A session's opening vignette is given no who-vow's plan**, decided or not
  (`narrateSessionVignette` → `buildNarratorExtras`' `openingVignette`): none
  in play, and each cut from its copy of the world snapshot
  (`narratorPrompt.withoutPlans`). The spotlight and the closing cutaway are
  given a decided plan as any narration is.

Since round 8, the name is someone the story has met where one fits
(VOW-WON-BY-A-STRANGER, the maintainer's call):
- Who the story has met is one reader's (`world/storyPeople.js storyPeople`:
  its connection cards, the pending drafts — a draft matched only by its whole
  name, and one its narration did not name (`named`, read where it was
  drafted; else the role test) left out — and the names that are no person's;
  issue #402, change 3b). DECIDE NOW
  lists its people (at most eight) and asks for one of them; the second
  asking and the stranger check read the same lists. Its `held` are the
  recorded people a player character holds a connection with — a bond on
  the sheet, not severed (`actorBridge.js connectionHeld`: the bond keyed to
  the person's record, else one of their name) — which `culpritOffer` offers
  only beside someone else (issue #415 D1; two people met are both offered,
  whoever holds them). Whether a person drafted
  from a flashback or a cutaway counts as met is still open
  (CUTAWAY-DRAFT-OFFERED-AS-MET). Round 10's a75 was the readers
  disagreeing: the oath chose "the foreman", the a2 draft, and
  `namedIfAWhoVow`, reading no drafts, appended "Talia Tolari", whom the
  stranger check then took for met.
- A fulfilment's plan is checked before it is handed over (issue #402, change
  3a's R3: `blockCheck.js revealFault`, `narrator.js noteRevealFaults`): one
  that names no one, more than one person, or someone the story has not met is
  reported to the GM on a GM-only ◈ Narrative Review card (kind `plan`,
  `consistencyCheck.js postPlanRevealNote`), once a plan; the narration tells
  the plan as written (D3).
- A new name is shown in play before the truth is revealed: a Reach a
  Milestone on the vow, while the plan's culprit is a stranger, tells
  "<name> enters the story in this beat, by name" ([culprit], TELL — issue
  #402 change 4, `skeletons.vowPlanOwed`).
- **The plan is played toward (issue #402, change 4; D4).** Each Reach a
  Milestone on a vow with a decided plan carries a TELL line with the plan's
  next clue not yet shown ([clue]), and a Fulfill Your Vow that misses one with
  its next escalation step not yet played ([escalation], beside [recommit]).
  `narrator.js vowPlanOwedFor` finds the vow as the move's handler does
  (`selectMilestoneVow` over the roller's vows, `selectFulfilVow` over every
  PC's; a milestone that names no vow, with a background vow open beside the
  quest's, takes the one open vow that has a plan or — a who-vow — waits for
  one; with two such vows nothing is told or decided) and its plan by the vow's
  stable id or name; a who-vow with no decided plan owes no line, and its
  plan is asked for instead (above); the plan is pinned in play
  (`planIds`), its lines ride on the resolution (`planOwed` →
  `obligations.js resultObligations`), and what they play is marked by the
  narration as a forced reveal (`ctx.reveals` → `applyPlanSideData`:
  `revealedBy` / `playedBy`, which the X-Card takes back). The three are
  floors, logged when the prose shows none of it (`checks.js FLOOR_CHECKS`),
  never re-asked. On the canonical GM.
- **A search that promises a name finds a go-between's, held by the plan**
  (CLUE-NAMES-SOMEONE-THE-PLAN-DOES-NOT; the maintainer's call of
  2026-11-29, a go-between only). Round 11's a75 and long haul 12's a71 —
  Gather Information hits on stakes that promised a name, while the who-vow's
  plan was hidden — told "Quint" and "Dessa Halloran", names neither plan
  held, and the reveal never came back to them. A Gather Information hit on
  such stakes (`stakes.js stakesPromiseAName`: "name" or "names", whole, in
  the stated hit — but not "names where / when / what / which / how /
  whether", which is the verb and promises no person: round 13's a9 was sent
  [named] on "A hauler or stevedore names where and when the raiders were
  last seen", and its narration made up a go-between in fifteen askings of
  fifteen, none without the line; issue #410 D5, `measures/named-line`)
  owes the roller's one open who-vow with a plan (`vowAsksWho`; with two,
  nothing is owed) a TELL line, [named] (`vowPlanOwedFor`'s `nameOwed` →
  `skeletons.vowPlanOwed` → `obligations.js`, check class "logged"): the name
  found is someone acting for the one behind the vow, never that one's own
  before the vow is fulfilled, and the reply writes that person into the plan
  — `"plans": [{ id, truth }]`, its Truth word for word with who the person is
  to it added, applied by `secrets.js applyPlanSideData` as any `plans` entry
  is (clues and steps keep their marks). The plan is in play for the beat; no
  clue is forced and nothing checks the reply yet: S17's depth 2 measures it
  (`S17.facts.filed`). The names that rewrite adds are kept on the plan as
  its `goBetweens` (`narrator.js namedPlanOf` → ctx.named → `secrets.js
  applyPlanSideData`, `skeletons.namesAddedToTruth`; only on a beat owed
  [named]), and the readers of who is behind the vow — the stranger line
  (`strangersOfWhoPlans`) and R3 (`noteRevealFaults`) — read the Truth with
  them left out (`skeletons.goBetweensLeftOut`; GO-BETWEEN-COUNTED-AS-CULPRIT,
  issue #407: mark and skip).
- A decided plan whose truth names someone not yet met is told "Not yet in play:
  X …" (`skeletons.strangerNamedIn`, `extras.strangers`). A pending draft is met
  only by its whole name (`exact`, `storyPeople`'s `drafts`); a recorded person by
  a word of their name that is no filler (`skeletons.personMetIn`, which
  `truthNamesSomeone` shares). The line rides with the plan both where it is
  written out and where the world snapshot holds it (IN PLAY FOR THIS
  NARRATION; `narratorPrompt.strangerLine`; issue #397 Code fix 1).
- A plan quiet for three scenes comes back with a clue (A THREAD GONE QUIET,
  `skeletons.quietestPlan`).
No scene
(the setting off, no key, a failure): the oath's request — a vow that asks no
who — is filed with its roll alone (`secrets.fileRequestedPlan`) for a later
narration to decide. A
plan reaches the narrator as [6.6] UNREVEALED while its vow is the one the
scene serves (`extras.sceneVow`, below → `selectRelevantSkeletons`'
`sceneVow`, by the vow's id or name), when the fiction names it, and in the narration of the
Fulfill Your Vow that scores it: the fulfil branch puts the scored copies'
`vowId`s on `resolution.endingTrackIds` (`movePipeline.js`), which
`narrationInputFrom` carries to the narration — and so does a hit rolled on
the character sheet: the roll card's narration names the roller's own vow of
that exact name, by its `vowId` (`registerNativeProgressRollHook` →
`sheetRolledVowIds`, `resolveVowItemCopies`' `ownOnly`; it named none, so a
vow reworded since its plan was filed, or one already closed on the sheet,
was fulfilled with its plan left out — issue #364
NATIVE-FULFIL-NO-ENDING-TRACK). The plan closes with its vow
(issue #362 D4): a copy completed — fulfilled, forsaken, closed on the sheet —
resolves it once no copy of the vow is open, its last copy deleted retires it
(the canonical GM's `updateItem` / `deleteItem` hooks,
`secrets.registerPlanSubjectHooks` → `closePlansAbout`); the fulfil
narration still has it in play to reveal its end (`skeletons.planInPlay` by
its `endingTrackIds`).

**A fulfilment says what the vow asked for, or says it is not yet known**
(known-issues VOW-FULFILLED-WITH-NOBODY-NAMED — the long haul's third live
run, a64: "Find who is raiding the Cinder Expanse lanes" was fulfilled with
"The thing you swore to find has a hand and a seal, and both are named now";
no name is anywhere in the story, and the narration's fact block recorded the
plan's truth as revealed). Three parts:
- the beat that fulfils a vow with a decided plan carries **THIS BEAT ENDS A
  VOW** under UNREVEALED (`narratorPrompt.formatUnrevealedBlock`'s
  `endingSubjectIds`, the move's `endingTrackIds` on the extras): the standing
  rule against stating a truth outright is lifted for that plan, its truth is
  stated in the prose in plain words, and nothing the truth does not hold is
  claimed — where it gives no name there is none, and the narration says what
  is still not known. The vow plan's own line no longer ties "truth" to the
  vow's end: it is revealed by being told. A who-vow fulfilled with no plan
  decided carries **THIS BEAT ENDS A VOW — DECIDE IT AND TELL IT** in its
  place (issue #410, D3; above);
- every Fulfill Your Vow hit's user message carries **THE VOW IS FULFILLED** (the obligations block's TELL [vow] line, `moves/contracts/obligations.js` — the row's `obliges`, overhaul 4 slice 2)
  (`buildNarratorUserMessage`, a round's entry too; a sheet-rolled hit goes
  the same way): never write that an answer is known, named, found or proved
  without stating it — with no plan in play, and no answer in the story, the
  vow ends on what was done;
- **a truth is not marked revealed by a narration that told none of it**
  (`secrets.withoutUntoldTruths` → `skeletons.proseTellsTruth`, in
  `applyNarratorSidecar`): "truth" comes off the reveal, which still ends the
  plan's story; the truth is no scene fact and no lore, its rolls stay hidden,
  and a GM can Reveal now from the Secrets panel;
- **a reveal files what the narration told** (issue #402, change 1b): the
  beat's facts are its own fact block's, and the plan's truth is no scene
  fact of the reveal's — it is filed as Lore pending the GM's confirmation
  (`secrets.onTruthRevealed`, narrator-asserted and unconfirmed; ESTABLISHED
  LORE reads confirmed Lore alone), so the session record holds no
  "established (the GM)" plan for the recap to retell. Round 10's a75 told a
  name and "one hand behind all of it"; the plan's whole text had been filed
  as the GM's. A GM's Reveal now files it confirmed.

## 4. Fulfilment

Scoring: `fulfill_your_vow` is a progress move; `enrichProgressTicks` fills
the roll from the **item's live ticks** (items first, speaker's copies first;
journal track only as fallback) — see `decisions.md` "Progress-move scores
come from module data". The vow scored is `selectFulfilVow`'s
(`src/moves/milestone.js`; issue #321 U02): a picked copy by id (that open
copy, else nothing); else a name — the roller's own vow first, then anyone's,
exact then whole words ("Kade is avenged" never scores "Ade" — issue #325 W30); else one vow per `vowId`, the roller's own open vows
first (a shared vow counts once, scored on the roller's copy). `readVows`
carries each copy's `vowId`, and enrichment takes the roller
(`rollerActorId`). A Fulfill Your Vow that names no vow while several
distinct vows are open is not rolled — it used to score 0, a certain miss:
the pipeline posts a **Which vow?** card (`postWhichVowCard`, flagged
`whichVowCard` with `narration`, the roller's `actorId`, `choices`
`[{ itemId, name }]` and `resolved`). A pick (`wireWhichVowButtons`) relays
`fulfilVow.pick` → `cardActions.applyFulfilVowPick` on the canonical GM,
which checks the pick is one of the card's choices and that the requester
owns the roller's PC (or is a GM), claims the card (`resolved`) and posts the
forced fulfil with the copy as `forcedMoveTargetId`, spoken as the roller; a
failed post releases the claim. A picked vow fulfilled or deleted before the
roll resolves is refused by the move gate at the roll (`OPEN_VOW` by id —
"\"Rescue Dani\" is fulfilled", "… was deleted before the roll"), the
not-rolled notice (overhaul 4; the track-gone guard it replaces). A typed
Fulfill naming a vow already closed by name is still the "vow-gone" card
(`postTrackGoneCard`) — a name resolved, not a precondition.

**The moves a button makes ask the gate too** (overhaul 4, design §6.2 —
`moves/contracts/pressGate.js` `gatePress`, `checkMove` at the roll stage):
a "Which vow?" pick (`milestonePicker.applyMilestonePick`, after its
fulfilled / gone checks, before the claim) and the won fight's ⚑
(`cardActions.applyFightVowMarkMilestone`) are Reach a Milestone — a full vow
refuses a player's press (`ROOM_ON_VOW`, soft: a GM's press is the GM's
word), a closed one any press (`OPEN_VOW`). A refusal marks nothing, and the
presser and the GMs are told in its one line ("Not made", gmRelay
`refusePress` "cannot", the notice carrying `cannotMake`). A card offers such
a button only where its press would be made (`pressGate.js` `offerable` —
the press's own read and check, with no GM's word and nothing told; issue
#407 BUTTON-OFFERED-THEN-REFUSED): the milestone picker
(`index.js applyReachMilestone`, its plan's "pick") lists only the vows a pick
may mark — a full vow is left off, and with none left no picker is posted
(`"none"`) — and the won fight's victory card (`postFightVowMilestoneCard`)
builds ⚑ only for a vow with room, 🤝 only for the roller's connection. The
presses still ask: the sheet may change between. An upgrade's raise of the
card's milestone count finds no ⚑ on a card that never offered one, and
raises nothing (`upgradeFightVowMilestone`). A vow's progress
roll made **on the sheet** asks the gate before its payoff
(`index.js registerNativeFulfilConsequenceHook` → `payNativeProgressRoll`),
of the vow it rolled — the roller's own vow of the roll's exact name, by its
Item id (`sheetRolledVowReading`, `resolveVowItemCopies`' `ownOnly`), which
the payoff then pays by that id. A refusal pays nothing, and the GMs are
whispered "No payoff" and why (it was a debug line; the roll on the sheet
stands). A hit's reading is `rolledOnSheet`: a vow ticked complete by hand
before its roll, neither forsaken nor paid (readVows' `paid`, the
`fulfilPaid` claim), is still that roll's to pay — the maintainer's decision
(issue #407 NATIVE-VOW-TICKED-BEFORE-FULFIL); asked of no vow, it paid
nothing when no other vow was open, and paid a forsaken vow when one was. A
second roll of it is told it "is fulfilled"; a forsaken one "was forsaken".
A miss is not `rolledOnSheet`, so a vow ticked by hand is offered no
recommit, whose press refuses a closed vow (`performVowRecommit`). The
sheet's own ticks and the Progress Tracks panel are the table's hand and are
never asked (D7).

**Pipeline path** (typed, victory-card button, suggestion button, or a
"Which vow?" pick):
`finishVow` closes the journal twin if one exists — by the name of the vow
the roll scored (`tickInfo.label`), else the move's target, and by name only:
a name no journal track carries closes none (issue #326 W44 — the sole-open
rung completed another vow's twin); `completeVowItemByName`
closes **every open item copy** across PCs of the roller's vow — the Item
the roll scored (`tickInfo.trackId`), else the roller's exact-name vow;
payoff via `payFulfilledVowNative` with `skipLegacy:true`, `actorId` = the
roller and the same `itemId` (quests legacy is paid on
the pipeline's own campaignState object, whose marks `persistResolution`
applies to the stored track — `legacyTracksWithCopyMarks`, LEGACY-SHEET-DECREASE) — connection
deepen (`deepenLinkedConnection`, scaled by `marksForSourceRank(rank)`; the
vow's linked connection by its NPC card's id (`linkedConnectionId`), under
whatever name the card has now — or, for a link with a name alone, by that
name, `strict` (known-issues VOW-CONNECTION-LINK-BY-NAME; the link's
writers, mirror and readers are mapped in `connection-flow.md` §4). A link
whose connection is severed or deleted
deepens nothing and goes on the GMs' payoff card, where it deepened the sole
bonded or active connection, DEEPEN-LINK-FALLBACK; a connection **already
bonded** is not marked — the step is the offer of its Develop Your
Relationship roll, +their rank, to the roller, once per vow: see "A deepen for
a connection already bonded" below) +
promised reward (`grantLinkedVowReward` → `planRewardGrant`: strong = full,
weak = reduced/with-a-string, miss = lost; one-time via `reward.status`; the
outcome it was granted at kept as `reward.grantedAt`, so a weak-hit win burned
or improved to a strong hit is paid the difference once —
`upgradeLinkedVowReward`, issue #362 D7; its claim refused, it is a
`rewardUpgrade` step on the GMs' payoff card, whose Retry runs it again —
issue #364 WON-FIGHT-REWARD-UPGRADE-NO-RETRY).
**What the fulfilment posts follows its roll card** (`movePipeline.rollMove`'s
`afterMoveCard`; `combat-flow.md`, "A move's cards follow its roll card"). The
vow closes before the roll card is built — its suggestions read the open vows
— and what says so is posted after it, in the order it always was: the
ironsworn system's own "… marked completed" for each copy, which the close's
write posts, so it is held for the span of that write and posted then
(`actorBridge.holdingSystemNotes` → `postSystemNotes`: re-spoken as any
system note for a module write is, by no Actor, the PC's name leading); the
payoff with its cards (the deepen, "🎁 Reward earned" or the note that no
reward was chosen), run then; and "⚑ Vow Fulfilled". They stood above the
Fulfill Your Vow that caused them (the long haul's third live run, a64). The
Quests legacy is still marked on the pipeline's working copy before the card.
A roll card the world refuses loses none of it: the list is run on the
stage's way out. The miss's recommit offer, Forsake Your Vow's card and Reach
a Milestone's are not on the list — posted before their roll card still.
Because the copies are already completed when the payoff runs,
`payFulfilledVowNative` falls back to searching **all** copies with the same
exact → whole-word substring ladder, preferring the roller's, then collects **every**
PC's copy (by its id, as above) — so the reward lands on the **roller's
copy** when they hold one, else on the PC holding the promised reward (it
used to collect only the first PC's copy, so a shared vow's reward went to
the first PC). No journal track and no item matched → `console.warn`,
nothing completes.

On a **miss** the pipeline posts a recommit offer on the vow it scored
(`postVowRecommitOfferCard`, issue #330 D1 — it was advisory text): **🔁
Recommit to the Vow** relays `vow.recommit` to the canonical GM
(`cardActions.applyVowRecommitOffer`), which checks the presser is the
roller's player or a GM and claims the card (`recommitted`) before
`performVowRecommit` rolls the challenge dice once (`planRecommit`) and
writes every open copy of the roller's vow (`resolveVowItemCopies` with
`ownOnly`: the Item the miss scored, else the roller's exact-name vow —
never another by a looser name or the sole open one; the roller's first —
refused, nothing changed and the claim released) and its journal twin (by
its id or the vow's name only — `selectVowTrack`'s `byNameOnly`, W44's rule;
the sole open journal vow, or the crew's one open Item vow, was rewritten
beside a vow that had no twin — issue #336 Y25; with no Item, the journal
vow recommits from its own ticks): the lowest die's boxes cleared and the rank stepped once, as
the Item holds it (a vendor number or a name — `setVowItemTrack`). A vow
fulfilled since the miss (a later roll, a crewmate's fulfilment, the sheet)
is refused with a short card and the offer stays closed — a fulfilled vow's
track never moves, and the press lowered it and raised its rank on every
copy (issue #335 Y10); a completed copy is never written. A vow forsaken
since (the offer itself invites "Forsake Your Vow, or recommit") is refused
the same way, its card saying it "was forsaken" — it said "is already
fulfilled" (issue #345 AA51). A press that
changes nothing else is said too (`cardActions.tellRecommitOutcome`, issue
#342 Z58 — a console line on the GM's): a refused write is whispered to the
presser and the GMs ("could not be saved … press it again", X07's shape —
the claim released), and a vow deleted since (`no-vow`) gets the short card,
the offer closed; a roller no longer one of the table's PCs is refused as
gone, to a player or a GM (`refusePress` "not-a-pc" — known-issues
RECOMMIT-GONE-ROLLER-WORDING: a GM's press did nothing). The miss is a
progress roll, never burned or improved, so no upgrade retires the offer. A miss
rolled on the sheet gets the same offer, for the roller's vow Item of the
roll's name (`registerNativeFulfilConsequenceHook` → `offerSheetMissRecommit`,
issue #331 X62 — the hook acted on hits only, so the player recommitted by
hand on every copy) — an open vow's: the move gate, asked of the vow the roll
names, refuses one already closed (ticked by hand, forsaken, fulfilled), whose
recommit's press would refuse it (issue #407 NATIVE-VOW-TICKED-BEFORE-FULFIL).

**Native-sheet path**: the vendor progress-roll card is narrated where a Claude
key lives (`registerNativeProgressRollHook` → `nativeRollNarratesHere`, the
`RUN_ON.CLAUDE` ladder decided on every client from shared data): the keyed
canonical GM when a keyed GM is connected, else the roller's own client with
its own key — as the roller's PC (`resolveSpeakerActorId` on the roll card).
A Fulfill Your Vow hit carries the vow it ends (`endingTrackIds`, the roller's
own vow's `vowId` — `sheetRolledVowIds`), so its hidden plan is in play to
reveal its end, as a typed fulfilment's is (§3; issue #364
NATIVE-FULFIL-NO-ENDING-TRACK) — on a GM's client: a player's own key reads no
plan (issue #362 D1).
Narrating only on the roller's client gave a keyless player "Narration
unavailable" at a table whose GM holds the key (issue #321 U11). While Batch
Mode is on, a participant's roll is narrated with the round instead (issue
#345 D1) — while a keyed GM is connected to narrate it; with none, at once
as above (SHEET-ROLL-KEYLESS-ROUND): the canonical GM hands its outcome to the driver
(`sheetRollJoinsRound` / `takeSheetRoll`), which makes it the roller's entry —
ready, `READING_KIND.SHEET_ROLL` carrying the outcome's narration input
(`round.enterSheetRoll`), never rolled again — or holds it for the next round,
stamped on the roll card (`heldFor: "round"`): a reload, or the GM taking
over, rebuilds the hold, its outcome read again from the roll card
(`index.js` `sheetRollOf`, the narration hook's own `sheetRollResolution`),
and one that no longer reads as a vow or bond roll tells the GMs its
narration was lost (`heldMoveNotRebuilt`; issue #407 FORCED-MOVE-HOLD-RELOAD);
the round's one narration tells it. The canonical GM applies consequences
(`registerNativeFulfilConsequenceHook` → the move gate, of the vow the roll
names → `shouldPayFulfilledVow` → full `payFulfilledVowNative` with `actorId`
= the roll card's speaker and `itemId` = that vow's Item, which here also
pays quests legacy — from the roller's vow's rank; a vow ticked complete by
hand before its roll is paid, once — issue #407 NATIVE-VOW-TICKED-BEFORE-FULFIL). Both hooks act only
on a player character's roll (`rolledByPlayerCharacter`; a debug line
otherwise): an NPC or connection card carries the full sheet (FOLDER-002),
and a GM's roll of an NPC's own vow there paid the crew's sole open vow
(stamped `fulfilPaid`, so its real fulfilment paid nothing), offered a
recommit for the NPC card and was narrated as the GM's first PC fulfilling a
vow (issue #336 Y23). Idempotency:
the `fulfilPaid` flag, checked and stamped on every copy, pays once per vow
across both paths — the pipeline's own Quests legacy write checks it too, for
a vow fulfilled on the sheet (which leaves the Item open) and then through the
pipeline (issue #325 W28: it paid the legacy a second time) — and a claim on
the vow (its `vowId`), taken before the
first await, keeps two fulfilments that arrive together (a duplicate sheet
roll) from both passing the check before the flag lands (issue #306 R04). The
flag is also the durable claim: nothing is paid until it has landed on a copy
— refused on every copy, the steps go unapplied onto the GMs' failure card
(reason `unclaimed`), whose Retry pays them once (issue #309 N05: a refusal
was swallowed and the steps ran anyway, so a later duplicate, finding no paid
flag, paid again). The native path, like a Retry, skips any step the vow's
`fulfilPayoff` ledger records as landed. The native Forge a Bond payoff
(`payForgedBondNative`) claims its connection the same way.

**A deepen for a connection already bonded** (issue #373 decision 4;
known-issues VOW-DEEPEN-BONDED-MARKS-TRACK; decisions.md → "A vow fulfilled
for a bonded connection marks no progress: it offers the bonded roll").
Develop Your Relationship lists "completing a quest to their benefit" among
its triggers and says "If you already share a bond with the connection, do
not mark progress. Instead, roll +their rank to learn the impact on your
legacy." So `deepenLinkedConnection` — the one function all three deepen
paths call (the fulfilment's payoff, the won-fight card's 🤝, a payoff card's
Retry) — checks the connection it found:

| | |
|---|---|
| not bonded | `markRelationshipProgress(hostId, marks)` + the "+N milestones of relationship progress" card (`postDeepenBondCard`), as before |
| bonded | no mark and no such card: `offerBondedDevelopRoll` posts a **connection picker with that connection alone** (`postConnectionPickerCard([connection], "develop", { actorId, prompt })` — `flags.connectionPicker`, `choices: [{ hostId, name }]`, `actorId` = the vow's roller: the fulfilment's roller, else the character holding the vow; the won-fight card's or the payoff card's `actorId`), whose text says why no progress was marked. Returns `{ ok: true, bonded: true }` |
| the roll | the picker's own path, unchanged: the roller's player (or a GM) presses the one choice → relay `connection.pick` → `cardActions.applyConnectionPick` claims the card (`resolved`) and posts the forced Develop Your Relationship as the roller, `forcedMoveTargetId` = the connection's card → `enrichBondedDevelop` makes it an action roll +rank → `applyDevelopRelationship`: strong hit 2 ticks on the bonds legacy, weak hit +2 momentum to the roller, a strong hit with a match raises the rank (`connection-flow.md` §2) |
| once per vow | the step "lands" when the offer is posted: each caller records `fulfilPayoff.deepen` on every copy of the vow as it does for a mark, so the other deepen path finds it there and offers nothing (`deepenVowConnectionOnce`'s note then reads "has already counted for your bond with …"). The roll itself is once by the picker's claim |
| the offer does not post | `{ ok: false, reason: "refused" }` — not recorded; the step goes on the GMs' payoff card (its line reads "the offer of a Develop Your Relationship roll (the bond is already forged, so no progress is marked)"), and its Retry runs `deepenLinkedConnection` again with the card's `actorId` |

Offered, not rolled for the player: a roll is the player's move. Before the
decision the bonded connection's track was marked (a dangerous connection at
6 boxes went to 10 on a formidable vow) and the card said its bond deepened.

**A payoff step that does not land** (issue #306 R04, option 2):
`payFulfilledVowCopies` runs three steps after the `fulfilPaid` stamp — the
Quests legacy (`runLegacyStep` → `writeLegacyTicks`: written on a copy, the
filled box's XP awarded only once the write lands — since issue #326 D3 by
writing the shared track to each PC's sheet (`payLegacyMark` →
`sharedLegacies.mirrorLegacyToSheets`, where the sheet derives the XP), each
PC's sheet on its own; one that is refused is an `xp` step of its own,
for that PC alone, since re-running the legacy would add its ticks again,
issue #309 N06; the pipeline's own fulfil marks its working copy, whose box
XP is paid once `persistResolution`'s write lands — issue #326 W52), the connection deepen
(`deepenLinkedConnection` — for a connection already bonded, the offer of its
roll: above), the reward (`grantLinkedVowReward`: the status
flip is the claim, written first; then the grant — `giveReward`; "🎁 Reward
earned" only once it lands). Each returns `{ ok }`; each that lands is
recorded on every copy (`flags.fulfilPayoff.<legacy|deepen|reward>`) — the
won-fight card's 🤝 Deepen records `deepen` there too, so a vow deepens its
connection once, whichever lands first (`deepenVowConnectionOnce`, issue
#326 D1; the fulfilment that finds it landed says so on its own note —
`postDeepenAlreadyPaidCard`, issue #389 #7) — and
those that do not go on one card whispered to the GMs
(`postPayoffFailureCard`, flagged `payoffFailureCard` with the steps a retry
needs) showing each value as it stands now. Its "↻ Retry these steps"
(`wirePayoffRetryButton` → relay `payoff.retry` →
`cardActions.applyPayoffRetry`, GM only, the card GM-authored) claims the
card (`resolved`) before anything runs, then `retryPayoffSteps` re-runs each
step the ledger does not mark landed; any that fail again go on a fresh card.
A step whose outcome is `final` — nothing a Retry could ever apply, nothing
owed for it — goes on no Retry card: the GMs are told once on a card with no
Retry (`postPayoffFailureCard({ final: true })`, `retryable: false`, "Not
applied — and no longer owed"), and the pressed card stays resolved (issue
#364 FIGHT-MILESTONE-CARD-GONE-UNPRESSED-RETRY-LOOP: a won fight's milestone
raise with the victory card deleted and its ⚑ never pressed; and a won
fight's refused milestone mark whose vow was fulfilled, or left every sheet,
before the Retry — issue #364 FIGHT-MILESTONE-RETRY-VOW-FULFILLED-LOOP; on a
card that carries no vow id the vow is found by name alone, and its "no
open vow" is final when no copy by that exact name is on any sheet,
fulfilled ones counting — issue #364 PAYOFF-RETRY-MILESTONE-NO-VOW-ID; and
an `upgradeOpen` step whose move card was deleted — issue #364
UPGRADE-OPEN-RETRY-CARD-GONE-LOOP; and a `choiceCard` step whose move's
result was upgraded since — "superseded": the upgrade's claim on the move
card is never released, so its new outcome's card stands on every later
press too — issue #364 PAYOFF-RETRY-SUPERSEDED-CHOICE-LOOP; and any step
whose character's Actor was deleted since — "no-pc" (`PC_GONE`): a
`suffer`, `choiceCard`, `momentum`, `xp`, `rewardGrant` or `rider` step, an
`upgrade` step's meters or choice card, an `upgrade` step's track to restore
on a deleted character's asset (and on an asset Item gone from a character
still there — issue #364 PAYOFF-RETRY-UPGRADE-ASSET-GONE), and an `upgrade`
step's unprepared clear once
none of its characters is left (one still in the world is cleared — one
deleted made the whole step unreadable, issue #364
PAYOFF-RETRY-UPGRADE-UNPREPARED-ONE-PC-GONE); its line says the character's sheet
is gone (`PAYOFF_FINAL_REASONS`; and a `suffer` step whose benefit is named
for a character deleted since — Aid Your Ally's ally, a Heal's patient
(`sufferDialog.sufferCallBeneficiaryId`): nobody takes it, never the roller,
and its line names no one else — issue #364 AID-ALLY-GONE-BENEFIT-TO-ROLLER)
— for a `rewardGrant` on a shared
vow (its copies on other sheets: the crew's inciting vow, or any vow on several
sheets) the line names the reward and says a GM can give it by hand to another
of the vow's characters, naming them, with nothing re-granted (decided — issue
#364 PAYOFF-RETRY-SHARED-REWARD-HOLDER-GONE) — and End a Session's "waits on a GM's
Retry" note skips a card with no Retry — issue #364
PAYOFF-RETRY-CHARACTER-GONE-LOOP; and a `reward` or `rewardUpgrade` step
whose vow is on no character's sheet any more — "no-vow" (`VOW_GONE`): no
copy by the card's vow id nor its exact name, fulfilled copies counting as
there, so a vow fulfilled since is still paid — issue #364
PAYOFF-RETRY-VOW-GONE-REWARD-LOOP; and an `arrival` step whose place was
deleted since — "place-gone": nowhere to arrive — issue #364
PAYOFF-RETRY-ARRIVAL-PLACE-GONE-LOOP; and a `rider` step's integrity effect,
or an `upgrade` step's vehicle track to restore, whose vehicle Actor is gone
— "no-vehicle", the step names it by id — issue #364
PAYOFF-RETRY-VEHICLE-GONE-LOOP; and a `suffer` step whose vehicle, companion
or cleared mark's track the step names by id is gone since, or that track
finished — Withstand Damage's support vehicle or the vehicle Actor the move
was rolled against, Companion Takes a Hit's companion, an integrity or
companion-health change, a battered mark, a cleared mark of progress
(`sufferDialog.sufferTargetGoneForGood`; and a mark of progress on the fight
or expedition the move was rolled about, gone or over — issue #364
PAYOFF-RETRY-SUFFER-PROGRESS-TRACK-GONE) — and a `rider` step's progress mark
whose track is gone or finished: a target the step does not name (the command
vehicle, the only companion) is looked up at the press and stays on a fresh
Retry card; each reason is told in plain words, where its code was printed,
and the executor's own "Vehicle not found" card is not posted on a Retry press
(`skipMissingCard` — the first failure still posts it) — issue #364
PAYOFF-RETRY-SUFFER-TARGET-GONE; and a `suffer` step's battered mark on a
support vehicle whose asset has no Battered condition ("no-condition": the
vehicle has no Battered condition to mark — issue #364
BATTERED-NO-CONDITION-LOOP); and an `uncharted` step whose sector no
stored sector's id is ("sector-gone": nothing stores a sector again under an
id it had; one stored without its map — sector creation's stub — answers
"sector-no-map" and stays retryable), and a `site` step whose site is on no
stored map with no record of it waiting on a Retry — its `uncharted` step on
this card or on another payoff card whose Retry is live
(`unchartedRecordAwaitsRetry`): nothing removes a site from a map, so only
that record can put it there — issue #364 PAYOFF-RETRY-SITE-SECTOR-GONE).
A step the Retry answers "invalid step" for — its record on the card fails
the runner's check (a value out of range, a shape, a step name nothing
runs), and the record never changes — goes on no Retry card either, but is
not "no longer owed": the GMs are told once on a second kind of closing card
(`postPayoffFailureCard({ unreadable: true })`, `retryable: false`, "Not
applied — and no Retry can apply it", to be applied by hand if still owed —
issue #364 PAYOFF-RETRY-INVALID-STEP-LOOP). The session notes that name
what still waits on a Retry (`outstandingSessionMomentum` /
`outstandingSessionClocks`) read only cards that carry one.
A deepen step whose NPC's card was deleted since is retired and left out
(the card's `retiredSteps` — `cardActions.retirePayoffDeepenStepsFor`, issue
#364 PAYOFF-CARD-DEEPEN-DELETED-NPC; `connection-flow.md`, "Deleting an NPC
card").
A refused claim of the reward is step `reward` (nothing given); a refused
grant after it is step `rewardGrant`, carrying the PC and amount. Each step
used to log to the console only — a refused legacy still paid its XP, a
refused grant still said "Reward earned", a deleted connection was skipped
without a word. The forge's bonds legacy and a won fight's reward report the
same way (sources `forge`, `fight`).

**Forsake Your Vow** now actually clears the vow (VOW-FORSAKE-COSMETIC fix):
the `forsakeVow` consequence drives a GM-gated pipeline branch that marks
every copy of the roller's vow completed + `forsaken` (audit-preserving —
nothing is deleted),
closes the journal twin, flips a still-promised reward to **lost**, and posts
the "⛓ Vow Forsaken" card. The vow is the roller's own, chosen when the move
is read (`readMove` → `milestone.selectForsakeVow`, stamped `moveTargetId`):
by name as Fulfill's (exact, then whole words — a crewmate's vow is never
taken), unnamed their one open vow (a shared vow once); several, or a name
none of theirs answers to, post the "Forsake Your Vow — which vow?" card
(postWhichVowCard `moveId`) and clear nothing; with none, the move card says
no vow was cleared and offers no costs (issue #345 AA16 — the table-wide
sole-open rung counted copies, so two open copies cleared nothing behind
"Vow cleared."; AA49 — a crewmate's exact-name vow beat the roller's
whole-word one). The branch clears that copy (`resolveVowItemCopies`
`itemId` + `ownOnly`) and closes the journal twin by its name alone. The costs suffer-prompt (Endure Stress −2 / Test
Your Relationship / discard an asset / narrative cost) rides alongside as
before. No legacy pays — the vow was abandoned, not achieved.

## Verified defects (all FIXED in the v1.7.30 cycle — resolved ledger in `known-issues.md`)

Each entry below describes the pre-fix behaviour the audit verified; the fix
summary lives in the `known-issues.md` table and the code.

1. **Native-sheet fulfil never completes shared-vow siblings**
   (VOW-FULFIL-SIBLINGS): `SHARED_VOW_SYNC_FIELDS` omits `completed`, and
   `payFulfilledVowNative` pays but never completes items — the vendor sheet
   closes only the rolled copy, so other PCs keep an open (and
   narrator-visible, since it's the Background Vow) copy of a fulfilled vow.
   The pipeline path is unaffected (`completeVowItemByName` loops all PCs).
2. **Renaming a vow breaks its payoff** (VOW-RENAME-PAYOFF): completion and
   payoff match by lowercased name while everything else keys `vowId`. A
   renamed vow can still *roll* a hit (scoring substring-matches) yet complete
   nothing and pay nothing — console-only warnings.
3. **Forsake is cosmetic** (VOW-FORSAKE-COSMETIC): costs are presented; the
   vow is never cleared.

## Softer gaps — resolved in the 2026-07 cleanup

- ~~`fulfilPaid` lived on the first-matched copy~~ — **addressed**: checked
  and stamped across every copy (survives a deleted/renamed copy).
- ~~Rank wasn't synced across shared copies~~ — **addressed**: `rank` joined
  `SHARED_VOW_SYNC_FIELDS` (a shared vow has one rank for the crew).
- ~~Dormant vow item-mirror in `addProgressTrack`~~ — **removed**: journal
  vow tracks no longer mint a second, never-synced item copy.
- ~~Ignored reward card = silent no-reward~~ — **addressed**: fulfilment now
  posts an "ℹ no reward was chosen" note (`grantLinkedVowReward
  noteIfAbsent`) when the reward-choice card was never answered.
- ~~Dead `vow.swearShared` socket branch / stale assembler comment~~ —
  **removed / corrected**.

## Multiplayer gaps — resolved in the 2026-10 audit

- ~~A player's click on the Reach a Milestone picker did nothing~~ (the vow
  write was GM-gated) — **relayed** (`milestone.pick` →
  `applyMilestonePick`, one-shot per card, validated against the card's
  choices and the requester's ownership).
- ~~Reach a Milestone and the won-fight milestone marked the first PC~~ —
  the roller's vows / the vow holder (`rollerActor`,
  `resolveVowHolderActor`).
- ~~The pipeline fulfil payoff never granted the promised reward~~ (the
  copies were already completed, and the reward lookup searched open vows
  only) — `grantLinkedVowReward` now takes the already-resolved copies; and
  ~~a shared vow's reward went to the first PC~~ — every PC's copy is
  collected, so the roller's copy is found.
- ~~Fulfilling vow A with exactly one other open vow B paid B~~ — the
  sole-open rung no longer applies to a name that matches a completed vow;
  ~~nor could an open vow whose name contains A's~~ — an exact name for a
  completed vow skips the substring rung (FULFIL-SUBSTRING-RUNG).
- ~~The won-fight "Mark milestone" button could apply twice (raw socket
  relay, no resolved stamp) and silently did nothing with no GM~~ — relayed
  `fightVow.markMilestone`, one-shot via `resolvedActions.markMilestone`
  (`combat-flow.md` §4).
- ~~Two PCs' independent vows with the same name paid, completed and forsook
  each other~~ (issue #301 B02): the first PC's open copy won the name
  ladder, so it was stamped `fulfilPaid`, granted the reward, set the legacy
  rank and had its connection deepened — and its own later fulfilment paid
  nothing — while the roller's vow stayed unpaid (and, on the pipeline path,
  open). Every resolver caller now passes the roller (and the scored Item
  where known): the fulfil payoff, pipeline completion, Forsake, the
  won-fight card, milestone holder and fight reward.

### Issue #404 (2026-11-28)

- **The culprit is someone met, by name.** A draft named by its role (`storyPeople.js namedByRole`) is no one the story has met: the oath's DECIDE NOW is not offered it, and R3 (`blockCheck.js revealFault`) reports a plan whose only culprit is one. Since long haul 12 (2026-11-29; round 12's cutaway drafted "Spire priest" for "A priest of the Spire's dry cisterns", which the role test read as a name), whether a draft's name was given is read where it is drafted — `entityExtractor.js` runCombinedDetectionPass, `nameMatch.js` nameGivenIn: the whole name written as is in the narration or the player's line, not straight after an article — and kept on its card row as `named`; the role test reads only a draft with no reading.
- **The reveal's facts bind.** A fulfilment's narration's facts about whom the revealed truth names are the GM's (`narrator.js` basisOf).
- **A won fight's milestone tells its clue.** The fight's end (`index.js`) stamps `resolution.fightServes` with the fight's linked vow. A Take Decisive Action or Battle hit that serves it owes the milestone's next clue (`vowPlanOwedFor` as for Reach a Milestone), so the winning blow's narration tells it: the victory card's milestone posts no narration of its own. `movePipeline.js` `narrationInputFrom` carries `fightServes`, so a fight won in a Batch Mode round owes the same (bug audit 15, AD11).
- **A Batch Mode round owes a vow's plan what a single move owes it.** `narrator.js` `roundVowPlansOwed` asks `vowPlanOwedFor` for each entry: the who-vow decision, and the owed lines — a milestone's [clue], a missed fulfilment's [escalation], a fulfilment's [culprit], a search's [named]. Each entry's lines ride a copy of the entries (`input.planOwed`) used for the round's request and its obligations only, never the stored round or the card; the plans are put in play, and the reveals and the named plan go to the round's `applyNarratorSidecar`, so a clue told is marked shown. A line two entries owe is told once: two milestones on one plan in one round show one clue (bug audit 15, AD10; `decisions.md`).

### Issue #410, slice 7 (2026-12-01)

- **A who-vow's plan is decided at its first milestone** (D3): §3b, "A vow that asks who is decided at its first milestone". The oath asks for nothing; the first Reach a Milestone's narration, or the winning blow of a fight that serves the vow, decides it from the people met; a fulfilment before any milestone decides it and tells it; a session's opening vignette is given none of it. The line above ("the oath's DECIDE NOW is not offered it") now reads on the milestone's DECIDE NOW.
