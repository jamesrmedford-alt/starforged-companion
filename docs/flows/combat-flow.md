# Combat flow — as implemented

A stage-by-stage map of the combat lifecycle as the code actually implements it,
verified against source. File references name the owning function; line numbers
drift, so search by symbol. Sibling docs: `vow-flow.md`, `connection-flow.md`,
`exploration-flow.md` (same treatment for the other lifecycles).

Three cross-cutting facts to hold onto:

- **The move pipeline runs only on the canonical GM client** (`isCanonicalGM()`
  gate at the top of the narration handler in `src/index.js`, whose stages —
  `readMove`, `rollMove` with the per-move consequence branches, `recordMove`,
  `finishMove` — live in `src/moves/movePipeline.js`, issue #340); the inner
  `game.user.isGM` checks on each consequence branch are belt-and-suspenders.
  Its effects credit the **roller**: one `rollerActor` (the message's speaker,
  first PC only as a fallback — a GM's, or at a one-PC table; a PC-less player
  at a table of several is told they need a character and nothing is rolled,
  issue #326 D8) drives the stat enrichment, the decisive-action
  cost and Face Defeat Pay the Price routes, and the won-fight card and reward
  (decisions.md → "Multiplayer attribution"). A miss that routes Pay the
  Price pays the cost the Confirm dialog stated before the roll when there
  is one (`moves/stakes.js` `statedPrice` → `postMovePayThePriceCard`'s
  `stated`: no d100, its one suffer route dispatched as a rolled route is,
  the same receipts on `ptpReversals`), else rolls the table (issue #353 R1).
  A Battle or Clash **weak hit** that routes Pay the Price rolls the table:
  the stated miss is a miss's price only — `rollMove` passes `stated` for a
  miss alone, and a held miss burned or improved to such a weak hit pays the
  table's too (`heldResult.payHeldPrice`, issue #362 AC01). A card-forced
  move — a way-out or Battle button, a paced card's Roll — states the stakes
  its stat reading gives (`statEnrichment.enrichForcedMoveStat`; a one-stat
  move is read for them alone), and a stated Withstand Damage / Companion
  Takes a Hit lands on the support vehicle or companion the move was made
  against (`stakes.statedPrice`'s route targets — issue #362 D11). A move
  rolled on an action stat has none ("I gun the hoverbike across the gap",
  Face Danger +edge): the interpreter names the vehicle or companion beside
  the suffer move (`stakes.missSuffer.target`), `rollMove` resolves that name
  to the roller's own asset before the dice
  (`statEnrichment.resolveStatedSufferTarget` — whole words against their
  support vehicles and companions, never the miss line, never a guess), and
  the route takes it when the move has no target of its own; it landed on
  the command starship (issue #364 ACTION-STAT-VEHICLE-PRICE-NO-TARGET).
  The Confirm dialog and a round's reading name that asset beside the
  stated cost — "Withstand Damage −1 · Hoverbike" — resolved when the
  line is read (`readMove` → `statEnrichment.nameStatedSufferTarget` stamps
  `missSuffer.targetName`; `stakes.sufferRouteLabel` shows it) and re-read
  at the roll; only when the price is known to land there
  (`stakes.statedTargetLands`): a name that matches none of the roller's
  assets, or several, or a move that may be rolled for a vehicle or
  companion of its own, shows the suffer move alone (issue #364
  STATED-TARGET-NOT-SHOWN).
  A price's route that names no companion asks which when the PC has several
  (`index.js` `dispatchPayThePriceSufferRoute` → a choice card of
  `sufferCard.whichCompanionPrompt`, bound to the move as the price's other
  cards are) — the first in the list took the hit; a vehicle route that
  names none is the command vehicle's, and with no command vehicle the PC's
  support vehicle's: the only one, or the one picked on a
  `whichVehiclePrompt` card. A "make a suffer move" card's Withstand Damage
  counts the same vehicles (`sufferCard.vehicleChoicesOf`): open with a
  support vehicle and no starship, and asking which when several could take
  it (issue #364 ANY-SUFFER-SUPPORT-VEHICLE).
- **Card-button world writes run on the canonical GM.** The won-fight buttons
  (§4), Burn Momentum and Improve Result relay through `requestGmAction`
  (`src/multiplayer/gmRelay.js` `GM_ACTIONS` — serialised, one-shot per card,
  a no-GM warning and a re-armed button when the click is not delivered; a
  press refused for whose the card is — not the presser's character, or one
  gone — whispers the presser and the GMs whose button it is, `refusePress`,
  known-issues RELAY-REFUSED-PRESS-UNTOLD).
  In free-flow play a result whose card offers either is **held** (issue
  #354 P2-10; `movePipeline.rollMove` `holdForUpgrade`, `moves/heldResult.js`):
  the card carries `flags.awaitingUpgrade` (the resolution, without the
  hidden rolls behind a plan its narration decides — rolled when it is
  narrated, on the GM: issue #362 AC15) and a **Keep the result** button
  (relay `move.keepResult`), its Pay the Price is not paid and it is not
  narrated until the roller burns, improves or keeps — or goes on: their own
  next line (`keepHeldResultsOf`, `index.js` onMessage — the roller's own
  player's or one spoken as the roller, `actsAsRoller`: a GM's line read as
  the first PC's kept another player's result, issue #362 D5), a move rolled
  for them (`movePipeline.rollMove` keeps it before the dice), their sheet
  roll, `!ptp` or `!oracle` (kept before that narration), or a consequence
  chosen (`closeUpgradesForChoice` → `keepHeldResultForChoice`); End a
  Session, the mint that closes out a session (`rollSessionIfDue` — one over
  by four idle hours never gets End a Session; issue #364
  HELD-RESULT-IDLE-SESSION) and Batch Mode switched on keep every held result
  (`keepEveryHeldResult`), and a round keeps an acting player's before it
  rolls (`batch/driver.js` rollRound — issue #362 AC32). A kept
  result's upgrades close (`kept`), and its card says what kept it where the
  Keep button was (`awaitingUpgrade.resolvedBy` — issue #362 AC82). So in free-flow a burn has no paid price
  to revert; the reversal below is a Batch Mode round entry's — a round pays
  the price at the roll and holds only its narration — and free-flow's with
  the world setting `holdResultForUpgrade` off.
  Burn and Improve open only once the pipeline has persisted the original
  outcome and stamped the card `originalApplied` (until then the button is
  disabled and the GM handler refuses — issue #300 F02). A stamp the world
  refuses is tried again once, then goes to the GMs' payoff card as an
  `upgradeOpen` step whose Retry opens the card — and a held card so reported
  is kept by the automatic keeps above like an opened one (its record is
  done; `heldResult.js` recordedCard — HELD-RESULT-UNOPENED-CARD, issue #407); a Batch Mode round owes the
  stamp from its record and the card alone — a recorded, undecided entry
  whose card offers the upgrade without `originalApplied` (`round.js`
  `upgradeStampOwed`) — offers the upgrade all the same, and a press opens
  the card from that record (`resultUpgrade.js` `openOwedUpgrade`) — the
  refusal was a warning, and the round closed a legal Burn nobody declined
  (issue #344 A02). No copy of the owed stamp is kept on the entry or the
  rolling page, so a recovery on a fresh page, or the GM taking the round
  over, owes it too — unless it cannot tell the move's record ran (not this
  page's, and its card shows neither the stamp nor the GMs' Retry card —
  `recordedCard`): the entry is then marked `rolled.recordUnknown`, and no
  Burn opens on an original perhaps never applied (ROUND-RECEIPTS-PAGE-ONLY,
  issue #407). A committed Burn / Improve whose round write the world refused
  leaves a receipt the round decides the entry from (`driver.js`
  `acceptRoundUpgrade` → `keepUpgradeReceipt`, issue #344 A01): on the result
  card (`roundUpgradeReceipt`) and the canonical GM's page, and — when the
  card refuses it too — on the GM-only world setting
  `batchMode.upgradeReceipts` under its round, cleared once the round decides
  the entry or moves on (`forgetSettledReceipts`), so a reload or a takeover
  never reads the burn as kept-as-rolled (ROUND-RECEIPTS-PAGE-ONLY). A round's result card closes
  by its round's own record — its round still the stored one, still rolling
  or asking, its roller undecided (`round.js` `upgradeClosedByRound`) — which
  the card's `roundClosed` only mirrors: a refused mirror write let a Burn in
  after the round was narrated, and a press refused now writes it again
  (issue #344 A03). Each swaps that
  recorded original for the upgraded outcome, burns the momentum the PC held
  before the move's effects — the live value less the recorded outcome's own
  momentum change (`outcomeMomentum`, as it landed), plus what its Pay the
  Price took; the outcome's own +1 used to count toward burning it away
  (issue #322 V04) — within the bounds from `actorBridge.readMomentumState`,
  and spends the other, so one
  card is upgraded at most once. The pipeline gives each resolution an `_id`
  so the upgrade can strike the original narration card — and retract its
  ledger entries by its `narrationId`; a clock the reversal rewinds out of
  its trigger — full before the rewind, whoever's price filled it (issue
  #342 Z46) — has its trigger vignette struck and retracted the same way
  (issue #338 D8), at the GMs' Retry too when the world refused the rewind
  (UPGRADE-RETRY-REWIND-NO-SUPERSEDE). Each upgrade claims
  the card (`consumed`) before any effect; then (`src/moves/resultUpgrade.js`)
  it reverts the miss's Pay the Price from what each route landed — a "Roll
  twice" lands each leaf's route (issue #314 Q03), and harm past a meter is a
  momentum receipt of its own (Q02), which an improvement refunds and a
  burn's reset replaces; a supply loss to 0 takes back the unprepared marks it
  made once the supply is refunded above 0 — for a burn, before its reset is
  computed, for an improvement before its meter write (issue #342 D4) — and
  gives back the momentum each mark's lowered maximum clamped (the receipt's
  `momentumClamped`; a burn's burner spends it instead, issue #345 AA46);
  the vehicle integrity or companion health a Withstand Damage / Companion
  Takes a Hit route took is a receipt too (`ptpReversals.assetDeltas`, put
  back as a restore — an `assetTrack` upgrade step — issue #354 P2-09), and
  the reverted price's own cards are struck (`supersedePriceCards`, by the
  `priceOf` its suffer cards carry) —
  retires the
  move's pending choice card (bound by `resolutionId`) and posts the upgraded
  outcome's choice for the move's fight, vehicle and companion; a write that
  does not land goes to the GMs' payoff card with a Retry (issue #311 P03–P06).
  A consequence chosen first closes both, and so does the roller's next
  move: the pipeline stamps their earlier cards' open upgrades `laterMove`
  after the new move's persist, and the GM handlers refuse a card a later move
  by its roller follows (`resultUpgrade.closeUpgradesForLaterMove` /
  `laterMoveFollows`, issue #326 D4). A follow-up taken from the same card
  (⚑, 🏁, 🤝, 🔗) is that next move, so a card offering an upgrade says to
  take it first, beside those buttons and in their titles (issue #330 D2).
  So is the resist roll a price's harm or stress owes at 0 (issue #330 D3) —
  and a vehicle's damage or a companion's hit at 0, whose card rolls
  Withstand Damage / Companion Takes a Hit for that vehicle or companion,
  only that roll's own miss posting the vehicle-type cost or the companion's
  fate (issue #362 D8; the step rolled the vehicle-damage d100 itself):
  its 🛡 card and the executor's line say the same while the move still
  offers an upgrade — the move card's (`resultUpgrade.upgradeOpenFor`), or,
  the price paid before that card posts, the pipeline's `upgradeOffered`
  (issue #336 Y18).
  The upgraded outcome's other
  effects run through the pipeline's own applier (`applyOutcomeEffects`,
  `src/index.js` — the branches below are its body), for what the upgrade
  adds over the recorded original: a Strike burned from a miss marks its
  progress on the fight the card named (`targets.combatTrackId`; over by
  then, nothing, and the card says so) and takes its new position; an Enter
  the Fray burned while its threshold card waits puts the new opening
  position on that card (found by the card's `resolutionId`); a Battle burned
  from a lost miss pays the won fight's milestone and reward
  (`applyWonFightPayoff`, shared with the end-of-fight branch), and a Battle
  won on a weak hit and burned or improved to a strong one is paid the
  difference — the victory card's ⚑ raised to the strong hit's marks (or the
  marks it lacks marked once, when ⚑ was pressed) and the promised reward
  granted at the weak hit's scale raised to the strong hit's
  (`payWonFightDifference`, issue #362 D7; a claim of that reward difference
  the world refuses — the `grantedAt` raise — goes to the GMs' payoff card as
  a `rewardUpgrade` step whose Retry runs `upgradeLinkedVowReward` again, as
  a refused give after the claim goes as `rewardGrant`, issue #364
  WON-FIGHT-REWARD-UPGRADE-NO-RETRY; a raise of the victory card's count or
  a mark of the marks it lacks that the world refuses goes on the same card
  as a `milestoneUpgrade` step, whose Retry runs `upgradeFightVowMilestone`
  again — by the victory card as it stands then, so a ⚑ pressed since is
  paid the marks it lacked, once, on the vow's payoff ledger
  `milestone:<card id>:upgrade`; a vow fulfilled or gone since is no step —
  issue #364 WON-FIGHT-MILESTONE-UPGRADE-NO-RETRY; "pressed" is the card's
  stamp or the press's own ledger entry `milestone:<card id>`, so a ⚑ whose
  mark landed with its stamp refused is paid the marks it lacked rather
  than raised — issue #364 FIGHT-MILESTONE-STAMP-REFUSED-UPGRADE); a weak hit
  that pays the price too keeps the miss's Pay the Price (issue #313,
  UPGRADE-PIPELINE-EFFECTS) — its momentum loss (harm or stress past 0)
  coming off the burn's reset, the price being the burned outcome's effect
  (issue #342 Z51) — and the cards it posted, stamped `priceCard`
  (the resist roll its harm owes, a redirected loss's picker): kept as the
  upgraded outcome's, not retired with the superseded outcome's (issue #335
  Y09), and so is a card a kept card's pick posts after the burn — the resist
  roll the redirected loss's Endure Harm owes at 0 (issue #342 Z47). The
  upgraded outcome's narration is seeded as a rolled one's: its own
  behind-the-scenes rolls, and the price it keeps (`upgradedOracleSeeds`,
  `standingPriceOf` — issue #362 AC05). The
  threshold card's buttons relay `combat.threshold` to the canonical GM (its
  older ad-hoc `combat.enterFray` socket is retired — issue #329 X06).
- **A fight played in Batch Mode rounds** (issue #340) uses the same stages.
  Each player's action is read in their Round window — a Strike or Clash
  with two or more fights open gets its **which fight?** pick there instead of
  the card — and confirmed; the round's entries roll in confirm order on the
  canonical GM, each credited to its own PC (`rollMove` → `recordMove`), so an
  Aid Your Ally helps an ally's move only if it was confirmed first. A fight
  move whose fight an earlier entry of the same round ended (a Take Decisive
  Action that won it) is not rolled: the roll stage's move gate refuses it
  (`OPEN_FIGHT` — the fight it names by id is over: `{ refused:
  "open-fight", refusal }`), its card says why, and the round's narration
  tells it as an action with no roll, its premise told (a `[premise]` block
  under the entry). Burn Momentum / Improve Result are
  decided before the one narration; the won-fight card and its payoff are the
  same as a typed move's. A card button's fight move pressed during a round —
  ⚔ Attempt to Finish the Fight, a Which-fight pick — becomes its roller's
  entry (or waits for the next round while one resolves).
- **A move's cards follow its roll card.** What a roll caused is posted below
  the roll's own card (`movePipeline.rollMove`'s `afterMoveCard` — a list the
  stage owns, hands to `applyOutcomeEffects`, and runs once `postMoveResult`
  has posted, in the order it was filled, each entry once). Posted as each
  effect landed, they stood above it, and a reader takes the top card for the
  cause — the long haul's third live run: "Pay the Price" over the Gather
  Information miss it was the price of (a12), "Combat progress" over the Clash
  (a38), "Fight over" and the victory card over the Take Decisive Action
  (a40), a vow's "marked completed", reward note and "⚑ Vow Fulfilled" over
  the Fulfill Your Vow (a64; `vow-flow.md` §4). On the list: the Set a Course
  card (issue #348 PT10), the fight's threshold card (§1), **Combat progress**
  (§2), **Fight over** and the **won fight's payoff** — its victory card, the
  promised reward and its card (§3, §4) — **Take Decisive Action's cost** (§3),
  and a miss's **Pay the Price** when the result offers no upgrade (below). The
  effects land where they always did (the marks, the track's end, the vow's
  close); what moved is the posting, and with it a payoff or price whose own
  function posts its cards. The list is run in the same stage, before it
  returns — nothing on it waits on a person, a held result's wait or a
  narration — and on the way out when anything stops the roll before or at
  its card (a roll card the world refuses, a throw: `rollMove`'s `finally`),
  so what the effects owe is still posted and paid. An upgrade's cards post at
  once: its roll card is on the table (`applyOutcomeEffects`' `followsTheRoll`
  chooses). **Also on it** (CARDS-STILL-ABOVE-THEIR-ROLL, 2026-11-25): every
  other per-move branch's cards — expedition progress, a legacy mark, the
  scene-challenge card, Develop Your Relationship, Reach a Milestone (its card
  or its picker), Forge a Bond, Finish an Expedition and its site, Finish the
  Scene, the recommit offers, Forsake Your Vow — and the system's own notes of
  a bond's, a vow's or a milestone's write, held for them
  (`holdingSystemNotes`). The price of a result that offers Burn Momentum or
  Improve Result and is *not* held — a Batch Mode round's entry, or free-flow
  with `holdResultForUpgrade` off — is still *paid* before the roll card (the
  card's `burn` / `improve` state must carry its receipts, `ptpReversals`,
  from its first write, or an upgrade pressed on it would keep the price
  beside the upgraded outcome); only its card is posted after
  (`postMovePayThePriceCard`'s `deferCard`). **Not on it:** a sworn vow's
  oath scene, which is the swearing itself — the roll follows it.
- **Combat state lives on a journal progress track** (`type: 'combat'` in the
  Starforged Progress Tracks journal flag), not on the Foundry Combat document.
  The Combat document (combat tracker) is a UI mirror, created/deleted
  alongside the track when `combatTrackerEnabled` is on.

## 1. A fight is offered, not forced

`enter_the_fray` is an action move; **all three outcomes** set `enterCombat`
(`src/moves/resolver.js`), differing in the opening position: strong hit → +2
momentum and `in_control`; weak hit → a choose-one (+2 momentum, and you
begin in a bad spot — a `chain` of `momentum` and `combatPosition: "bad_spot"`
— OR in control; positions are binary, so taking the momentum used to set no
position at all, issue #321 U18); miss → `bad_spot`.

The pipeline's `enterCombat` branch (`applyOutcomeEffects`, `src/index.js`)
does **not** create a track. If no open combat track is the foe by name
(`selectCombatTrack`, `src/moves/combat.js`, with `soleFallback: false` — the
one open fight is not a new foe's: it resumed that fight, posted no card and
took the opening position, ENTER-FRAY-SOLE-FIGHT), it posts the **threshold
decision card**
(`buildCombatThresholdHtml`, `src/moves/combatThreshold.js`) — **after the
Enter the Fray's own roll card** (`out.afterMoveCard`, which the pipeline posts
once the roll card is on the table): posted above it, the card read as a choice
the roll had already made, and the long haul's second live run never pressed it
— no fight's track, five beats lost (known-issues
FIGHT-COMMIT-CARD-AFTER-THE-ROLL). Its weak hit's choice card posts after both
and finds it by resolution id at the click:

- header "⚔ A fight looms — <foe>" with the foe from `interpretation.moveTarget`
  ("the enemy" when nothing names one). An Enter the Fray rolled from a card
  that named no foe — a paced card's offer with no reading of its own, as a
  refused Strike's or Clash's is — takes the foe and the fight's rank from
  the line's reading at the Roll (`statEnrichment.js` `readFrayFoe`, the
  reading `enrichForcedMoveStat` makes for its stat): long haul 12's a28 read
  "Ashen Wake" there, kept only the stat and stakes, and began the fight as
  "the enemy" (issue #407, FIGHT-FOE-UNNAMED);
- a **rank select** pre-set from the AI interpreter's `combatRank`
  (default "dangerous") — the player can re-rank before committing;
- a **"This fight serves" vow picker** listing the speaker's open vows;
- a free-text **objective**;
- the carried **opening position line** ("⚑ If you enter this fight, you begin
  in control / in a bad spot") when Enter the Fray's own outcome set one;
- a line saying the roll has not made the fight's track yet — "Your Enter the
  Fray is rolled, but the fight's track is not made yet: set it up here and
  press ⚔ Begin the fight to begin it — or look for a way out instead";
- **⚔ Begin the fight** (`BEGIN_FIGHT_LABEL`; it was "⚔ Enter the Fray", the
  move just rolled) and **🚪 Find another way** buttons.

**One choice per card** (issue #329 X06): both buttons relay
`combat.threshold` to the canonical GM (`cardActions.applyCombatThresholdChoice`),
which claims the GM-authored card (`thresholdTaken`: `"fray"` | `"wayOut"`)
behind an in-flight guard before acting, and a claimed card renders both
buttons disabled on every client — they were disabled in the clicker's DOM
only, so a re-render or another client posted a second way-out card, or began
a won fight again. An effect that does not land releases the claim.
**Begin the fight** (`data-action="sf-enter-fray"`, unchanged) takes the presser's rank, vow (one the card's picker
offers — each of the roller's open vows by its id across copies, its name on
the option; the press sends the id and the GM links the fight by it, checked as
the vows stand now, `thresholdVowLink` → `openThreads.resolveVowChoice`, as the
panel's link is: issue #407, SCENE-VOW-THRESHOLD-LINK-BY-NAME — a name-only
link gave no scene vow line once two open vows shared the name, or the vow was
renamed after the link; a card posted before it offered ids links by name) and objective, with the card's own label, carried position and
roller, and creates the track (the card keeps only its `thresholdTaken`
claim). `createCombatTrackFromThreshold` → `applyCombatProgress`
(`beginsFight: true` — a new foe is a new fight however many are open, one
included: matched by name only, issue #321 U16 / ENTER-FRAY-SOLE-FIGHT) →
`addProgressTrack`; the track carries `label`, `rank`, `ticks`, `objective`,
`linkedVowId`, `linkedVowName`, and gets its `combatState` set from the carried position via
`applyCombatPositionToTrack` (`src/moves/combatTracker.js` — writes the track,
the actor's sheet field, and the combatant badge). A combat-track card posts
(stakes line, **Battle instead** button on fresh tracks; flagged with the
track's `trackId` / `trackLabel`, which Battle forwards) and the Foundry Combat
doc opens with position/range badges. A fight added by hand in the Progress
Tracks panel can be linked to a vow at creation too — the add form's vow
select (issue #353 R3): it carries `linkedVowName` and `linkedVowId`, and a
won linked fight pays off as a threshold fight does (§4) — the vow found by
its id, under its name now (issue #362 AC46). A fight's link is not changed
on its row afterwards.

**Find another way** posts the way-out card (from the canonical GM, once per
threshold card): the `WAY_OUT_PROMPT` nudge plus
one-click **Face Danger / Compel / Secure an Advantage** buttons
(`WAY_OUT_MOVES` / `buildWayOutHtml`), each posting the forced move so
choosing an exit rolls it (2026-07 soft-spot cleanup — it used to be
advisory text only). A pick relays `wayOut.pick` to the canonical GM
(`cardActions.applyWayOutPick`), which claims the card once (`wayOutTaken`)
— disabled only in the clicker's DOM, a re-render rolled the off-ramp again
(issue #325 W11) — and posts the move as the card's roller: the way-out card
carries the threshold card's `actorId`, and that PC's player or a GM may
press it (`cardRollerPc`; the clicker's PC only on a card that names none).
It spoke as the clicker's PC, so a GM's press rolled the first PC's Face
Danger for a fight another PC had entered (issue #335 Y11).

**⚔ Begin the fight is Enter the Fray's commit, asked of the move gate**
(overhaul 4, design §6.2 — `moves/contracts/pressGate.js`): before the card
is claimed. Enter the Fray's row requires nothing, so the press passes by
construction — a precondition put on the row binds the button too. 🚪 Find
another way is no move of its own (its off-ramp is a forced move, gated at
its roll). The Progress Tracks panel's Add of a fight is the table's own
hand and is never asked (D7); its Add of a scene challenge, and the
scene-challenge offer's Begin, are Begin the Scene and are (it too requires
nothing).

**⚔ Begin the fight keeps a held Enter the Fray first** (overhaul 4, slice 5;
D11, amending issue #362 D5 — who goes on keeps it): an Enter the Fray held
for Burn / Improve / Keep was not kept by the press, and the player's next
attack line kept it — the roll was narrated after that line
(HELD-RESULT-NARRATED-AFTER-THE-NEXT-LINE, a38–a41). `cardActions.js`
`applyCombatThresholdChoice` claims the card, then keeps the held result
(`keepHeldRollOf` → `heldResult.keepHeldResultForChoice` — its narration
told the fight begun, the claim read by `fightOfferOf`), then makes the
fight; 🚪 Find another way keeps it before the way-out card. The move card's
own suggestion buttons (⚑ Mark progress, 🏁 Attempt to Fulfill, 🤝 the
connection suggestion) keep their held roll the same way.

**The roll's narration stops before the first blow while the fight is only
offered** (known-issues FIGHT-NARRATED-BEFORE-IT-IS-BEGUN — the long haul's
third live run, a27: under the card above, the Enter the Fray's narration
already had "Your first salvo takes her forward plating"; had the player taken
the way out, the salvo would have stood). The threshold card is on the table
before the roll is narrated (`out.afterMoveCard`), so the narration reads it:
`obligations.unansweredCardsFor` (moved from `resultUpgrade.js`; called through `narrator.js` `withCardsAnswered` where `narrator.js` settles a
price choice, for a move and for a round's entries) finds the card by the
resolution's id (`findThresholdCard`) and puts `fightOffer` on the result —
`"offered"` while the card has no `thresholdTaken`, `"declined"` once it is
`"wayOut"`, with the card's carried `position`; nothing once it is `"fray"`,
or when the roll posted no card (an open fight resumed). The move's user
message's obligations block then carries NOT YET [fight] "THE FIGHT IS STILL
ONLY OFFERED." (`moves/contracts/obligations.js`, overhaul 4 slice 2 — the
words of the block it replaced, `stakes.formatFightOfferBlock`): the scene is brought to the moment before
the first blow lands — where each side stands, the footing the roll gave — and
no further; nothing and no one is hit. A shot or a blow the player's own line
makes is made, its effect left open (issue #404, PLAYERS-SHOTS-UNDONE: it read
"no shot is fired"); a first salvo in the stakes alone is shown as about to
happen, never as done.
Declined, NOT SO [fight] "THE FIGHT WAS NOT BEGUN.": no blow is struck at all. The [stakes]
line calls the stated hit "the opening this roll has won" instead
of "deliver the hit as stated" (the interpreter's stated hit for a27 was "open
with a clean salvo"). No flag from the pipeline is involved, and the track is
still made only on the card.

Combat tracks carry **no promised reward** of their own — `proposeRewards` runs
only for vows; a fight's payoff rides the *linked vow's* promised reward (see
§4). Combat tracks also get no clock (only scene challenges auto-clock).

## 2. During the fight

Progress marks come only from move consequences (`combatProgress` in
`mapConsequences`, applied by `applyOutcomeEffects` — for a rolled outcome,
and for what an upgrade adds over it): Strike hits mark 2; Clash marks 2 (strong) / 1 (weak); Gain
Ground marks only when the player picks that option in its choose-one; React
Under Fire marks none. Marks are rank-aware (`markProgressById` — dangerous = 8
ticks/mark). Misses mark nothing and route Pay the Price; the fight stays open.
The marks land before the move's roll card is built; the "Combat progress"
card that says so is posted after it (`afterMoveCard`, above) — for a held
result too: the marks are the roll's, only its price and narration wait.
An upgrade's added marks (Burn Momentum, Improve Result) post "Marked progress
once more, for the upgraded result", so a second card no longer reads as a
double count. A move made as another, a Strike in a bad spot being a Clash,
carries its reason on the move card: "↪ Strike becomes Clash: the character is
in a bad spot" (`interpretation.rerouted` → `resolution.rerouted` → `index.js
reroutedLine`). It is recorded where the swap happens, with the position
rule's one wording (`combat.js positionReason`): for a typed line, the
reader's parse — its position remap, or the reply's own pick of the pair's
other for a line that says the move ("I Strike at the cutter", `reader.js
positionTwinSaid`) — or the router's gate (`readAndRoute.js` `readAs`, the
gate's `insteadWhy`); for a move chosen on a card, the pipeline's gate. The
first swap recorded is kept (issue #397, Code fix 2: round 8's typed "I
Strike" reached the pipeline already a Clash, and its card said nothing).
Since round 8 (FIGHT-PAST-ITS-END), a full track (40 ticks) is said in three
places:
- The "Combat progress" card adds "The track is full: another blow marks nothing
  — ⚔ Attempt to Finish the Fight decides it" (`index.js`
  `postCombatProgressCard`).
- The reader's situation reads "its track full: only Take Decisive Action ends
  it" (`readerSituation.js`).
- The narration of a Gain Ground, Strike, Clash or React Under Fire carries NOT
  SO [foe] (`table.js` `obliges: ["foe"]`, `obligations.js`). The fight is not
  decided, and on a full track the foe is beaten in all but the deciding blow,
  which is the player's. `narrator.js` `fightStandingOf` reads the track after
  the marks. "destroyed", "dead", "fled", "beaten" or "hulk" in the prose trips
  the judge, and a breach is asked again — and their other forms ("destroys",
  "wreckage", "kills", "dying", "flee", "retreat", "retreated", "explode") and
  possessives ("the hulk's guns") since issue #397's Code fix 4. "Guns silent"
  and "goes dark" are no trip words: harm short of the end is allowed.
A move's marks never begin a fight (overhaul 4, D6 — "Combat is offered, not
forced"): only Enter the Fray's commit, ⚔ Begin the fight on its threshold
card, makes a combat track (`createCombatTrackFromThreshold` →
`applyCombatProgress`'s `beginsFight`). A Strike, Clash, Gain Ground, React
Under Fire, Take Decisive Action or Face Defeat with no fight open is refused
before its dice by the move gate (`moves/contracts/gate.js` `checkMove`,
`OPEN_FIGHT` — at the pacing router's offer, at `readMove` and again at
`rollAndApply`): a typed line is narrated and told why ("No Strike — no fight
is under way.", its card's Roll is Enter the Fray; while a threshold card of
the roller's waits, the reason names its ⚔ Begin the fight instead), a forced
move gets the not-rolled notice. Its narration is told the fight's premise as
not so — never blows landing, a foe hit, damaged or hurt — and the player's
own shot or blow as made, its effect open (the premise's `made`); the offered
Enter the Fray's [offer] says the same, the move deciding the fight begun and
who has the upper hand (`obligations.js` `OFFER_MADE`). The premise read
"never a blow struck, a shot fired or a foe engaged in a fight", and long
haul 12's a27 held the player's return fire back (issue #407,
FIGHT-PREMISE-FORBIDS-THE-SHOT). Their marks with no fight open made a combat
track whose rank, vow and objective were never asked — the create path is
gone: `applyCombatProgress` marks nothing then (`reason: "none"`). With fights
open and none selected — or the fight named by id over — it marks nothing and
says why (`reason: "ambiguous" | "gone"`; the applier warns and lists it as
not applied). It used to begin a phantom "Combat" fight that took the marks
and the position; an unnamed Strike or Clash with two or more open gets the
**Which fight?** card before rolling (§3; issue #321 U16). A Strike or Gain
Ground made in a bad spot is made as a Clash / React Under Fire (and back) by
the gate's `POSITION` reroute, a forced move's too — the interpreter's own
remap (`constrainMoveToPosition`) holds a typed reading the same way.
Gain Ground's pick is made later, on its suffer-choice card: the card carries
the move's own fight (`moveFight`, below — `executorOpts.combatTrackId`, via
`persistResolution`'s targets), and the `combat-progress` call marks that
fight or, gone or finished by then, nothing — the card says so. It used to
re-select the sole open fight at click time: with two open it marked nothing,
and an old choice marked a fight opened after its own finished (issue #309
N04). A card posted before the card carried its fight keeps the sole-open
reading. Its "+1 on your next move" pick (and Secure an Advantage's) grants the
roller `campaignState.nextMoveBonuses[actorId]` (`grantNextMoveBonus`), which
the pipeline adds to that character's next action roll (`consumeNextMoveBonus`,
`src/moves/nextMoveAdd.js`); Secure an Advantage's strong hit grants it through
`applyOutcomeEffects` (`nextMoveBonus` consequence). The pick only posted a
reminder card (issue #322 V02). An Aid Your Ally's are the ally's
(`interpretation.allyActorId`): an ally gone since the move — before a Burn
Momentum or Improve Result of it — takes nothing of the upgraded hit, its +1
or its momentum (`resultUpgrade.js` `payAllyMomentum`), and nor does the
roller; the move card's "Not applied" says why (issue #364
UPGRADE-ALLY-GONE-BONUS-TO-ROLLER — the +1 went to whoever rolled), and of
its position in a fight too ("in control for the character Ash aided — …",
issue #407 ALLY-COMBAT-POSITION-GONE-NO-LINE). An Aid Your Ally made in a
fight is Gain Ground's, and its upgrade pays the upgraded outcome of the move
as it was made (`resolver.js` `upgradedConsequences`, by the outcome's
`aidAs`): mapped by the move's id alone it was Secure an Advantage's, and an
upgraded hit set neither character's position (UPGRADED-AID-IN-A-FIGHT-OUT-
OF-IT). The ally's position from an upgrade goes to the fight its card named,
or to none.

**Position** (`in_control` / `bad_spot`) is **per character** (rulebook,
Battle Stations!; issue #322 V03). The fight's track holds each player
character's own (`positions[actorId]`) beside the fight's last-set one
(`combatState`, `setCombatTrackPosition(trackId, position, actorId)`), so a
position ends with its fight; a foe's badge sets the fight's alone. It is
written to the track and mirrored to the actor + combatant badge
(`applyCombatPositionToTrack`) — the track
first: when that write is refused the function rejects and the mirrors are
left as they were, and each caller catches it (the pipeline lists it as not
applied, a suffer pick reports it refused, the threshold card's create logs
it). Every writer goes through it — the combat tracker's position badge (a
GM's click; the clicked combatant's own flag too; a player's click on their
own character's badge relays the toggle below, and every other badge — and
the range badge, the GM's — renders disabled for a player with a title
naming who may change it, issue #331 X22) and the Progress Tracks
panel's toggle (relayed `progressTrack.edit` op `position`, cycled on the
canonical GM from the clicker's PC's own stored position — the clicker's PC
resolved by `resolveUserActorId`, the fight's position when they have none —
and mirrored to that PC when they own it; it read `game.user.character`, null
for a solo GM, and cycled the fight's position while the PC's own steered the
next move, issue #326 W56; its badge shows that same position — the viewer's
own, the fight's when they have none — where it showed the fight's last-set
one, a crewmate's in a two-character fight, issue #345 AA64; one badge per
character the viewer plays — a GM's every PC, each press naming its own
character (`data-actor-id`) — where a GM running several PCs saw and set only
the first's, POSITION-BADGE-GM-FIRST-PC) included; the
badge wrote only the two mirrors and the toggle only the track, so the
interpreter, TDA, the narrator, the sheet and the badge disagreed (issue #321
U19). The pipeline
writes it to the move's own fight (`moveFight`): the track its progress marked
(or created), else `selectCombatTrack` on the move's target, else the sole
open fight — with several fights open it used to be written only while
exactly one was open (issue #306 R05) — else, with several open and no foe
named, the roller's own fight: the one that records their position
(`selectRollerFight`, `src/moves/combat.js`; issue #326 W45 — written
nowhere before). The same `moveFight` is stamped on the
move card for its Finish the Fight button (§3). The **roller's** position —
their own in the open fight, else the fight's (`getActiveCombatPosition(actorId)`;
for Take Decisive Action, the scored fight's via `combatPositionFor` in
`enrichProgressTicks`) — constrains which combat moves the interpreter
proposes (`constrainMoveToPosition`, `src/moves/interpreter.js`) and drives
the play-kit Take Decisive Action bad-spot downgrade in the resolver. One
value per fight used to apply to every roller: one PC's bad spot remapped
another's Strike to Clash and downgraded their Take Decisive Action (V03).
The weak-hit Enter-the-Fray choice ("You
are in control", or the momentum option's bad spot — issue #321 U18) is a
`combat-position` suffer call (`src/moves/sufferDialog.js`) on the fight the
move was about, as its choice card names it (DELAYED-CHOICE-IDENTITY, N04's
rule): the open fight its foe named (`combatTrackId`), or the threshold card
its move posted (`thresholdResolutionId`, the pipeline's moveTargets) —
still waiting, the position is stashed on that card
(`combatThreshold.stashPositionOnThresholdCard`); entered, it lands on the
fight that card began (the card's `frayTrackId`, stamped by
`applyCombatThresholdChoice` once the track exists); a way out taken, on
none, and the card says so. It resolved the sole open fight, or the newest
threshold card, at click time; a card naming neither still does.

> **Since the switch (issue #384, slice 2):** one call reads a typed line — the line reader (`src/moves/reader.js`), told the speaker's sheet, the party, the fights with the speaker's position, the scene challenges, expeditions, the place and the frame (`src/moves/readerSituation.js`) and what can be made now (`src/moves/availability.js`, the move contracts after slice 4), and routed by code (`src/pacing/readAndRoute.js`). The pacing classifier and the move interpreter this paragraph names are retired; `interpretMove` is the reader's roll and chosen modes, and `constrainMoveToPosition` stays in `interpreter.js`.

**Narrator awareness:** every prose narration carries [4j] OPEN PROGRESS
TRACKS (`buildNarratorExtras` → `listOpenProgressTracks`,
`src/ui/progressTracks.js`): each open fight's label, rank, filled boxes,
objective, position (each character's own by name — "positions: Kira in a
bad spot, Ren in control" — else the fight's) and the vow it serves (named
as it stands now, by the link's id first — `openThreads.trackVowName`; issue
#407), with open expeditions and scene challenges. Until issue #290 this was the
assembler's ACTIVE FIGHT block, which no narration read, and #271 deleted it
unported (TRACKS-UNPORTED). Shipboard fights additionally inject Battle
Stations guidance (`src/moves/battleStations.js`).

## 3. Ending a fight

`endCombat` fires on Take Decisive Action strong/weak, any `battle` outcome,
or Face Defeat (always). The branch completes the track and deletes the Combat
doc; its "Fight over" card, and the won fight's payoff with its cards (§4),
are posted after the move's roll card (`afterMoveCard`, above).

**Take Decisive Action** is a progress move: `enrichProgressTicks`
(`src/moves/statEnrichment.js`) copies the resolved combat track's live ticks
into the roll (score = floor(ticks / 4) vs 2d10), preferring the enriched
track's own `combatState` for the bad-spot downgrade — `listProgressTracks`
carries each fight's `combatState` (it dropped it until issue #306 R05, so
with two fights open no downgrade applied). Entry points: the
"⚔ Attempt to Finish the Fight" button on Strike / Clash / Gain Ground / React
Under Fire cards, typed narration, and the Progress Tracks panel's Roll button
(§5). The button names the move's own fight: `postMoveResult` stamps the
pipeline's `moveFight` as `combatTrackId` / `combatTrackLabel`, and the
button's forced move carries them as `forcedMoveTargetId` /
`forcedMoveTarget`, so with two fights open the roll scores that fight — it
posted no target, scored nothing and was a certain miss
(TDA-BUTTON-NO-TARGET). A card whose fight nothing named (or one posted
before the stamp) posts no target and resolves the sole open fight. The
press relays `tda.attempt` (`wireTakeDecisiveActionButton` →
`cardActions.applyTakeDecisiveActionAttempt`, the `fulfilVow.attempt`
shape): the canonical GM claims the card once (`decisiveActionAttempted`)
and posts the move as the card's roller (its `actorId`) — a GM's press
rolled as the campaign's first PC, their position and +1 momentum (issue
#329 X05) — and only the roller's player or a GM may press it: it posted
from the presser's client, so a crewmate rolled another player's Take
Decisive Action, a Pay the Price on them on a miss, and each client's press
rolled again (issue #338 D1). An older card that names no roller rolls for
the presser's own PC. A TDA
that names no fight while two or more are open — typed narration, or such a
card — is not rolled: the pipeline posts a **Which fight?** card instead
(`postWhichFightCard`, flagged `whichFightCard` with the open fights' ids and
names, the narration and the roller's `actorId`), and a pick
(`wireWhichFightButtons`) relays `whichFight.pick`
(`cardActions.applyWhichFightPick`, D1's `applyCardRollerFollowup` shape):
the canonical GM checks the pick is one of the card's `fights`, refuses a
presser who is neither the roller's player nor a GM, claims the card once
(`whichFightPicked`, the picked fight's id) and posts the move again with
that fight's id, spoken as the original roller. The pick posted from the
presser's client with a local disable only, so a crewmate rolled the
roller's move and another client picked again (known-issues
PACED-ROLL-OPEN-PRESS, WHICH-FIGHT-LOCAL-DISABLE). The pick's post carries
`deferWhileBusy`, so one that meets the move lock — or comes before a
session begins — is held on the canonical GM and rolled when it can be,
not dropped under its stamped card (issue #335 Y08; the hold is stamped on
its post, so a GM's reload keeps it — issue #407 FORCED-MOVE-HOLD-RELOAD); one the pipeline does
not roll gives the card its press back (issue #347 AB06). Since issue #321 U16 a Strike or
Clash that matches no open fight while two or more are open gets the same
card (and an Undertake an Expedition naming no destination among several
open expeditions a "Which expedition?" one — `trackType: "expedition"`, see
`exploration-flow.md` §1). A TDA
**weak hit** also rolls
the `decisive_action_cost` oracle (a d100 card whose 1–40 band routes a suffer
pick) — once, and once the roll card is on the table (`afterMoveCard`; a
progress roll is never held or upgraded, so nothing reads the cost before
then): the card's cost seeds the move's narration
(`withDecisiveActionCostSeed`), and `buildOracleSeeds` rolls none of its own
(`rollsDecisiveActionCost`; the narration depicted one cost and the card
another — TDA-COST-DOUBLE-ROLL, the U03 shape). A TDA **miss** does not end the fight — it routes Pay the Price.

**Battle** (the "⚔ Battle instead" button) is the one-roll alternative: an
action move that ends the fight on every outcome. The button forwards its
card's `trackId` / `trackLabel`, so Battle ends that fight while another is
open — without them, two open fights left it ending neither. The press relays
`combatTrack.battle` (`cardActions.applyCombatTrackBattle`): the canonical GM
claims the card once (`battleClaimed`; `"fight-over"` when its fight already
ended, posting nothing) and posts the Battle as the card's roller — the
threshold card's, stamped on the combat-track card
`createCombatTrackFromThreshold` posts; their player or a GM may press it,
and the clicker's PC stands in only on a card that names none (issue #335
Y11: a GM's press rolled the first PC's Battle); and the
pipeline does not roll a Battle naming a finished fight by id — the move
gate's refusal at the roll (`OPEN_TRACK("combat", { onlyNamed })`: a Battle in
a blur names no fight and needs none), the not-rolled notice, as Take
Decisive Action. The button was disabled only in the
clicker's DOM, so a re-render or another client rolled Battle again on a
finished fight, its +2 momentum or a second Pay the Price (issue #325 W11).
The move gate runs before the pipeline takes Take a Break's +1 or
the roller's next-move bonus, so a Battle that is not rolled leaves both
pending for the next action roll made (issue #331 X17). Both are claimed on
the store before they are added (`consumeNextMoveAdd`, `consumeNextMoveBonus`):
a refused claim adds nothing and leaves the +1 pending, so it never lands on
two rolls (issue #342 Z52). Each claim — and `grantNextMoveBonus` — reads and
writes on the GM's campaignState write chain, once the write ahead of it has
landed (CAMPSTATE-CHAIN-PARTIAL: a claim read inside an oracle capture's round
trip erased the answer).

**Face Defeat** closes the track as a loss (no payoff) and routes Pay the Price.

**One price per result.** A routed Pay the Price (`routePayThePrice` — Face
Defeat on every outcome, the misses above) is rolled once, for its card
(`postMovePayThePriceCard`, which every routed price posts through) — paid
under the move that paid it: once its roll card is on the table when the
result offers no upgrade (`afterMoveCard`), at its keep when it is held, and
before the card only for a result that offers an upgrade and is not held (the
card's Burn / Improve state carries the price's receipts) — and
the pipeline seeds the narration with that card's result
(`withPayThePriceSeed`, `src/moves/resolver.js`); `buildOracleSeeds` rolls no
price at all (its "advisory" roll for a miss that neither routed nor offered
one — Explore a Waypoint's with a match — is retired, issue #364). The
narration used to depict one price while the card showed — and the table
paid — another (issue #321 U03). A card the world refuses does not drop the
price: its routes, the clocks and the seed are paid all the same, and the GM
who paid it is told (`priceCardRefusedNotice` — issue #362 D12; Take
Decisive Action's cost card too). A miss whose price is one of its choices
(Sojourn's "No relief") is seeded with the price its option carries —
rolled once at resolution (`rollChoicePrice`), its text and suffer routes
kept on the option — and its pick pays that price as rolled
(`payChosenPrice`; SOJOURN-PTP-ADVISORY): a "Roll twice" pays the two rows
the narration depicted, never two rolled again (issue #362 AC30). With a miss
stated before the roll, that price is the stated miss — the seed and the
pick's payment, nothing rolled (issue #362 AC03, the #353 R1 rule). A price
that is a choice is narrated as it stands when the narration is written
(`resolution.priceChoice` — `resolver.priceChoiceOf`, for Sojourn's miss as
for Explore a Waypoint's with a match; `resultUpgrade.priceChoiceStatus` →
`resolver.settlePriceChoice`): a free-flow Sojourn miss is narrated before
its card is picked — the price is offered, never "what this miss costs";
a held result's or a Batch Mode round's after it — "No relief" picked: the
price is delivered; "Community needs help" picked (the card's
`chosenIndex`): the price's seed lines go and the narrator is told none is
paid (issue #364 SOJOURN-MISS-PRICE-NARRATED-BEFORE-CHOICE — it was seeded
and told as paid in all three). "Community needs help" is answered on a
card of its own (`src/moves/sojournNeed.js`; issue #364
SOJOURN-VOW-OPTION-REMINDER-ONLY — the pick posted only a "Trigger:
swear_an_iron_vow" reminder, and nothing resolved the Sojourn as the strong
hit the rule gives). The option carries `resolvesAs: "strong_hit"`; its
route call's executor (`sufferDialog.runSufferCall`, the canonical GM) posts
**the community's need** card for the choice card's own resolution —
once the held miss the pick kept has been told (`sufferCard.handleSufferPick`
awaits `closeUpgradesForChoice`'s `keeping`; issue #364
SOJOURN-OATH-NARRATED-BEFORE-MISS: posted at once, its vow could be sworn
and told before the miss), or that a keep of it already being told — its
roller's next line's — has been (`burnMomentum.resultUpgradeSettled`;
SOJOURN-NEED-CARD-DURING-OTHER-KEEP)
(`postSojournNeedCard` — flags `sojournNeedCard`, `resolutionId`, `actorId`,
the stakes shown before the roll; a pick applied from no choice card keeps
the reminder; a card the world refuses hands the pick back,
`reopenSufferCard`). Its two buttons relay `sojourn.need`
(`applySojournNeedFromRelay`; the roller's player or a GM, one press at a
time, a refused press whispered): **⚔ Swear an Iron Vow** writes the vow —
the name and rank typed on the card, or a vow still to be named — on the
roller's sheet (`actorBridge.createCharacterVowItem`, with the card's id as
the vow's own `sojournNeedCard` flag — the one link between the two, made
in the write that makes the vow; the card keeps no vow id, issue #364
SOJOURN-NEED-CARD-VOW-ID-WRITE-REFUSED), which is the existing swear flow's own entry
(vow-flow.md §1: the createItem hook's "🆕 New vow recorded" card and its
⚔ Swear it (roll)); **✔ It is done** is the player's word. The sheet is the
truth about that vow: the card reads it from there (`needVowOnSheet` —
`actorBridge.readNeedVow`), and a vow deleted before its swear was rolled
leaves the card open again — each render offers ⚔ from the sheet, the canonical GM's
`deleteItem` hook writes that back to the card (`releaseNeedsOfDeletedVow`),
and a press writes another vow (issue #364
SOJOURN-VOW-DELETED-BEFORE-SWORN). The Sojourn is
resolved once (`resolveSojournNeed`, the card's `resolved` claimed first) —
by ✔, or when that vow's Swear an Iron Vow has been rolled and narrated
(`movePipeline.finishMove` → `resolveSojournNeedsForVow`, from the vow's
side: the cards its `sojournNeedCard` names, `actorBridge.needCardIdsOfVow`;
the vow is sworn whatever its roll; a swear held for Burn / Improve / Keep
is not told yet, so `finishMove` leaves it and `heldResult.js` resolves the
Sojourn after the held swear's keep, or after its upgrade's narration (told
by `narrateHeldUpgrade` whether or not the card's wait could be closed — a
close the world refused goes to the GMs' Retry, issue #364
HELD-CARD-WAIT-NOT-CLOSED-STAYS-OPEN;
issue #364 SOJOURN-HELD-SWEAR-CLOSEWAIT-REFUSED) —
issue #364 SOJOURN-HELD-SWEAR-ORDER; that the swear has been told is written
on the vow (`sojournSwearTold`, `actorBridge.markNeedVowSwearTold`), and a
resolve refused then — a Batch Mode round is being resolved — or lost to a
reload is made by `resolveToldSojournNeeds`, from what the vows say, once the
round is narrated and closed (`batch/driver.js` `finishRound`), at the
canonical GM's load, and when a GM's leaving or standing down leaves another
GM canonical (issue #364 SOJOURN-NO-SWEEP-ON-GM-TAKEOVER), and once a kept
Sojourn's own narration is written (`heldResult.keepHeldResult`; issue #364
SOJOURN-NARRATION-IN-FLIGHT-NO-RETRY) — issue #364
SOJOURN-VOW-SWORN-WHILE-ROUND-RESOLVING):
the move card reads as an improved
result's does (`buildResolvedCardContent` — "Miss" and its lines struck,
"✦ Resolved as a strong hit", the strong hit's text), and the strong hit is
narrated as a **second beat** (`narrateResolution`, a resolution with
`needAnswered` — its MOVE OUTCOME says "A miss, resolved as a strong hit" —
the stated hit delivered, no `upgradeOf`). The miss's own narration is not
superseded: the demand it told is what the answer answers. The X-Card
pauses that narration as it pauses any (the cards still say resolved); a
miss still held for Burn / Improve / Keep is kept first; and ✔ is refused,
and says so, while a Batch Mode round is being resolved
(`resultUpgrade.roundResolvingNow`) or the kept miss's narration is being
written. The recover moves the strong hit grants stay the table's. Never
answered, the Sojourn stays a miss whose price was declined. The price's
own card
records the price under the move that paid it
(its `oracleMemory.question` — "Face Danger" — which RECENT ORACLE RESULTS
renders) and asks for no follow-up narration: the move's narration depicts
the price. It used to say "Face Defeat" for every routed price and narrate
the price a second time (issue #325 W03).

## 4. The win payoff (linked fights)

On a won fight (`strong_hit`/`weak_hit`, not Face Defeat) whose track links
a vow — by its id (`linkedVowId`, the panel's add: found among the PCs' vow
copies, under the name it carries now — `fightLinkedVow`; by the name it was
linked under, a vow renamed mid-fight left the victory card naming a vow
nobody held, issue #362 AC46; a threshold link carries it too since issue
#407), else by `linkedVowName` (a threshold link made before that) —
the pipeline posts the **victory card** — after the winning move's roll card,
and after "Fight over" (`afterMoveCard`, above) —
(`postFightVowMilestoneCard`, flagged `fightVowCard` with the card's `vowName`,
`marks`, `connectionName`, `vowRank` and the roller's `actorId`):
**⚑ Mark milestone (×N)** — N scales with the *fight's* rank
(`marksForSourceRank`: troublesome/dangerous 1, formidable/extreme 2, epic 3;
weak-hit win −1, min 1), each mark adding ticks by the *vow's* rank
(`milestoneTicks`) to the vow **Item** (`markLinkedVowMilestone` →
`applyReachMilestone` → `markVowProgress`) on the vow's **holder** — the
card's roller when they hold a copy, else the PC holding the resolved vow
(`resolveVowHolderActor`). Both buttons find the vow by the id the card
carries (`vowId`, `fightCardVow`): the holder's open copy by its Item,
whatever it is named now — by name, a vow its holder fulfilled, renamed or
deleted fell through to the winner's or the holder's other vow (issue #345
AA17); a fight linked by id keeps that id on its card whatever became of the
vow (deleted from every sheet before the win, `fightLinkedVow` finds no copy
and the card names it by its old name — the id retires ⚑ and 🏁). A card
with no id keeps the name: it is built only on a vow its name names (exactly
or as whole words — the name ladder's sole-open-vow rung built a deleted
vow's card on the table's only other open vow), and its ⚑ — and the GMs'
Retry of a refused mark — posts the "Which vow advances?" picker when the
name names no open vow (`applyReachMilestone`'s `askUnnamed`,
`planReachMilestone`): a deleted vow and a renamed one look the same by name,
and the holder's only other open vow was marked (issue #364
NO-VOW-ID-CARD-MARKS-WRONG-VOW) — plus **🏁 Attempt to Fulfill** (a forced
`fulfill_your_vow` bridge, which scores the vow's real item ticks — spoken as
the vow's holder, as ⚑ marks it: the card's roller when they hold a copy
(issue #329 X05), else the PC holding the vow the fight served
(`resolveVowHolderActor(vowName, actorId)`, issue #342 D5), with their copy
of the vow by its Item id; relayed `fulfilVow.attempt` and claimed once on
the card, `fulfilAttempted` — the holder's player or a GM may press it, and
a miss's 🔁 recommit offer is the holder's. It was spoken as the card's
roller whoever held the vow: Kira's player was refused her own vow's roll on
the card of a fight Ren won, and Ren's player rolled it as Ren) and
**🤝 Deepen your bond** when the vow links a connection
(`deepenVowConnectionOnce` → `deepenLinkedConnection`, scaled by the vow's
rank). A vow deepens its connection once (issue #326 D1): the press is
recorded on the vow's payoff ledger (`fulfilPayoff.deepen`, the card carries
the vow's id as its copies are found — `vowCopyId`: the `vowId` flag, else
the Item's own id), so the fulfilment's deepen is skipped; a press after the
fulfilment's deepen deepens nothing and posts a short "already deepened"
card. The press's own card says it is the vow's one deepen (`forVow`), and a
fulfilment after it posts the same "already deepened" note where its deepen
would have been (issue #389 #7, FULFILMENT-SILENT-ON-A-SPENT-DEEPEN). (Taken from the flag alone, a sheet vow whose stamp never landed
carried null and was found by its name only: after a rename the press
deepened a second time — known-issues FIGHT-PAYOFF-CARD-VOWID-FLAG-ONLY.) Once the card's vow is
fulfilled — every copy, by the card's vow id, whoever fulfilled it (issue
#345 AA17: the name guard read only the winner's vows, so ⚑ stayed armed
after the holder fulfilled it) — or is on no sheet any more, its milestone
and 🏁 are retired on every client and render, titled why
(`wireFightVowButtons` → `linkedVowClosed`), and a press that reaches the
GM marks or rolls nothing (issue #325 W29). On a card with no vow id (its
vow on no sheet by its name when posted), 🏁 rolls only a vow its name names
(`namedVowCopies`); a name that names none asks with Fulfill Your Vow's own
"Which vow?" card (`postWhichVowCard`, the roller's open vows, each even
alone) and nothing is rolled until a person chooses — the name ladder's
sole-open-vow rung rolled another vow, and with several open the forced move
fell to the roller's one open vow (issue #364 ATTEMPT-FULFIL-NO-ID-CARD; ⚑
asks the same way, NO-VOW-ID-CARD-MARKS-WRONG-VOW). With no open vow to ask
among, the press is refused — "Not made", in the one line a refusal carries,
to the presser and the GMs — and nothing is posted or claimed: the forced
move went out by the name, and with no player character at the table (a GM's
press on a card with no actor) the move gate read no roller and it was
rolled against no progress, a certain miss (issue #407
ATTEMPT-FULFIL-NO-OPEN-VOW). It then grants the
linked vow's promised reward (`grantLinkedVowReward`, `actorId` = the roller),
outcome-scaled (strong = full, weak = reduced/with-a-string, miss = lost) and
one-time (`reward.status` flips from "promised" — written first, as the
grant's claim — and a granted reward records the outcome it was granted at,
`reward.grantedAt`, so a weak-hit win upgraded to a strong hit gets the
strong hit's once: its second point, or its string lifted — the victory card
carries its move's `resolutionId` for the same upgrade, issue #362 D7; of the
served vow's reward alone, `wonFightRewardCopies` as below — a vow deleted
between the win and the upgrade pays nothing more, where the sole open vow's
weak-hit reward was raised, issue #364
WON-FIGHT-UPGRADE-REWARD-DELETED-VOW-SOLE-OPEN); it
lands on the roller's copy when they hold one, else on the
PC holding the promised reward. It is the reward of the vow the fight served
alone (`wonFightRewardCopies`): its copies by the track's `linkedVowId`, else —
a fight linked by name — the vow its name names, exactly or as whole words
(`namedVowCopies`); never the table's sole open vow, the name ladder's last
rung, which granted another vow's promised reward when the fight's vow was
deleted before the win. With no copy left, nothing is granted and the GMs'
payoff card says so, with no Retry ("Any reward promised for … — the vow is on
no character's sheet any more", issue #364
WON-FIGHT-REWARD-DELETED-VOW-SOLE-OPEN). A grant that does not land is not swallowed:
the GMs get a payoff failure card (`postPayoffFailureCard`, source `fight`)
with a one-press Retry, and "🎁 Reward earned" is posted only once the grant
lands (issue #306 R04 — see `vow-flow.md` §4).

Mark milestone and Deepen your bond are one-shot GM writes:
`wireFightVowButtons` relays a click via `relayCardAction`
(`src/moves/cardActions.js`) as `fightVow.markMilestone` /
`fightVow.deepenBond` → `applyFightVowMarkMilestone` /
`applyFightVowDeepenBond` on the canonical GM. The handler takes every value
from the GM-authored card (never the payload), skips an action already in
flight or stamped, and stamps `flags.resolvedActions.<action>` once applied —
only when the step reports it landed (`markFightVowMilestoneOnce` /
`deepenVowConnectionOnce` return `{ ok }`; each records its step on the
vow's payoff ledger — the mark per card, `milestone:<card id>`, the deepen
once per vow — so a re-press after a stamp the world refused marks or
deepens nothing, issue #336 Y24 / #326 D1): a refused mark, no open vow to
mark, or a connection no longer open leaves the action unstamped and
whispers the GMs a report without a Retry (source `fightButton`) — the
re-armed button is the retry (issue #306 R04; the stamp used to land
whatever happened). An applied action renders disabled for everyone, and a
click that is not
delivered (no GM connected — `requestGmAction` warns), or a card still
unstamped after `RELAY_RECOVERY_MS` (15 s), re-arms the button. (They used to
emit raw `vow.markMilestone` / `connection.deepen` socket messages with no
resolved stamp, so a second click — or a re-render on another client —
applied the milestone twice, and with no GM the click silently did nothing.)
A victory card whose connection's NPC card a GM deletes afterwards has its 🤝
retired: the delete teardown stamps `flags.deepenRetired` on each such card
already in chat (`cardActions.retireFightVowDeepenFor`, canonical GM, unless
a namesake card is left), the update re-renders it everywhere with the
button disabled and a title saying why, and the relay handler deepens
nothing for it — a press used to whisper the GMs "not found" (issue #364
WON-FIGHT-CARD-DELETED-NPC; `connection-flow.md`, "Deleting an NPC card").
A card that stamp did not reach reports "not found" as before.

Fulfilling the vow (via the move or the native sheet) completes it everywhere
it lives — journal track *and* actor items (`completeVowItemByName` /
`completeVowItem`) — and pays quests legacy + connection deepen + reward
exactly once (`fulfilPaid` item flag; the pipeline path passes
`skipLegacy: true` to `payFulfilledVowNative` and pays legacy on its own
campaignState object, whose marks `persistResolution` applies to the stored
track — `legacyTracksWithCopyMarks`; it kept the higher record, so a track
lowered on a sheet meanwhile was raised again, LEGACY-SHEET-DECREASE). See `vow-flow.md` §4 for how the
reward finds the roller's copy once every copy is already completed.

Winning a fight grants **no direct XP or legacy** — quests-legacy ticks come
only from vow fulfilment. That's the by-the-book bridge: fight → milestone →
vow → legacy.

## 5. The Progress Tracks panel Roll button

For `combat` and `expedition` rows (`TRACK_TYPE_TO_MOVE`,
`src/ui/progressTracks.js`), the panel's Roll button posts the standard
forced-move bridge (`bypassPacing` + `forcedMoveId` + `forcedMoveTarget` =
the row's label + `forcedMoveTargetId` = the row's id) so the pipeline rolls,
narrates, and applies consequences. The id rides as
`interpretation.moveTargetId`: tick enrichment, the position, the completion
and the recommit offer all take that track (`selectCombatTrack` /
`selectExpeditionTrack` `{ trackId }`), never a same-named sibling, and a row
deleted or finished before the roll resolves rolls nothing — the move gate's
refusal at the roll (`OPEN_FIGHT` / `OPEN_TRACK` by id), the not-rolled notice
("No Strike — "Corsairs" was finished or deleted before the roll. Nothing was
rolled.") instead (issue #306 R06; the `trackGoneCard` guard it replaces).
A `scene_challenge` row rolls Finish the Scene (issue #326 D6): scored from
the challenge's own track (`PROGRESS_TICK_SOURCES.finish_the_scene` →
`sceneChallenge.selectSceneChallengeTrack`), it finishes the scene on every
outcome — the pipeline's `finishScene` consequence completes the track
(`finishSceneChallenge` → `completeProgressTrack`, which retires the tension
clock before the track write), before a weak hit's or miss's Pay the Price
is routed, so the ended scene's clock does not tick. A row whose challenge
was finished or deleted before the roll — a stale render, another player's
Finish the Scene landing first — rolls nothing: the move gate's
`OPEN_TRACK("scene_challenge")` covers it by id, as `OPEN_FIGHT` does a
fight's (issue #342 Z07); a
score of 0 was a certain miss paying a price for a scene already over. In a
Batch Mode round the driver notes Finish the Scene's challenge as read
(`noteReadTrack`), so a second Finish the Scene — pressed or typed — is
refused "ended earlier in this round", as a fight move is.
The ⬡ needs progress on the row (drawn disabled, and its press refused,
at 0 ticks) — except a scene challenge whose tension clock is full: Finish
the Scene is due then, progress or none, so it rolls at 0 ticks too — a
certain miss and Pay the Price (internal `canRollProgress`, the row's
`canRoll` and the press handler alike; the ⬡ was dead exactly then and the
table's ✓ ended the challenge with no move — issue #345 AA68).
Pre-session (the pipeline's session gate would ignore the bridge) it keeps
the bespoke instant display roll (`type: 'progressRoll'` card — display-only
by design).
Within an open challenge, Face Danger and Secure an Advantage are its own
moves (issue #338 D2): `face_danger_scene_challenge` /
`secure_an_advantage_scene_challenge`, which the interpreter types when its
context lists an open `scene_challenge` (never a re-key of the ordinary move
— a fight mid-challenge is a fight; a variant with no challenge open is
resolved as the ordinary move, `sceneChallenge.moveOutsideSceneChallenge` —
as `readMove` reads it and again as `rollMove` rolls it: a Batch Mode entry
read while the challenge was open, rolled after an earlier entry's Finish the
Scene ended it, is the ordinary move, issue #342 Z39). With another challenge
still open that rule keeps the variant, so the round notes the challenge a
variant was read against (`noteReadTrack` → the reading's
`variantChallengeId`) and `rollEntry` rolls it as the ordinary move once that
one has ended (`moveOutsideSceneChallenge`'s `trackId`) — the scoring,
finding the challenge it named over, took the sole open one
(ROUND-VARIANT-TWO-CHALLENGES).
The pacing classifier nominates them for a paced card's Roll too, told of the
open challenge as of a fight (`router.detectOpenSceneChallenges` → its
SCENE CHALLENGE line; a variant it names with none open is the ordinary
move), and the card's hint naming the move a variant varies keeps the
variant (`narrator.reconcileSuggestedMove` — PACING-ROLL-NO-SCENE-CHALLENGE).
The classifier names the challenge the move is part of; the router keeps it,
or the sole open one, on the card by id (`suggestedMoveTargetId`), and the
Roll (`cardActions.applyPacedRoll`) forwards it as `forcedMoveTargetId` (and
a [here] re-ask's Set a Course its place, `narrator.journeyOfferOf`) — with
two challenges open it named none and the scoring asked which
(PACED-VARIANT-NO-TARGET). A Roll pressed after that challenge ended is the
ordinary move, whatever else is open: `readMove` and `rollMove` hand the
move's `moveTargetId` to `moveOutsideSceneChallenge` (its `trackId`), so the
confirm dialog shows, and the dice roll, Face Danger — it was made as the
variant, and its scoring found the challenge it named over: nothing marked,
no momentum on a strong hit (PACED-VARIANT-ROLL-ENDED-CHALLENGE). A Batch
Mode reading keeps it as the no-roll reading's `suggestedTargetId`, and the
Round window's "Roll ⟨move⟩" carries
it (`round.rereadEntry` → `readAs.moveTargetId` → `readAction`'s forced
`moveTargetId`; issue #342 Z38).
An asset ability linked to Face Danger / Secure an Advantage applies to its
variant: the ability scanner and the rider extraction match a variant as its
ordinary move (`sceneChallenge.assetMatchMove` — SCENE-VARIANT-ABILITIES-UNKEYED).
They match an Aid Your Ally as itself and as the move it is made as —
Gain Ground while a fight is open (`movePipeline.aidMadeInFight`, as the roll
resolves it), else Secure an Advantage (`madeAs` — issue #345 AA11).
Their consequences carry `sceneProgress` (marks) and `sceneSegments` (clock
fills), and `applyOutcomeEffects` scores them against the challenge
(`sceneChallenge.scoreSceneChallenge` → `markProgressById` on the track,
`clocks.adjustClockSegments` on its `tensionClockId`), posting the
"⬡ Scene challenge" card — what was marked and filled, and that the scene
is due to finish once the track or clock is full. Face Danger's strong hit
marks progress (twice on a match), its weak hit marks progress and fills a
segment; Secure an Advantage keeps its +2 momentum / +1 next move (with a
match, progress too) and its weak hit's choice; a miss on either fills a
segment (two on a match) and routes Pay the Price, whose clock advance skips
that clock (`advanceClocksOnPayThePrice({ skipClockIds })`) — one fill, not
two. The move card's targets carry the challenge and a receipt of what its
clock fill was (`targets.sceneChallenge`: `trackId`, `clockId`,
`clockBefore`, `clockFilled`, `clockSegments`), so a Burn Momentum or
Improve Result scores the same challenge, marks what its outcome adds and
leaves the clock as the upgraded outcome would have (a miss's segment
burned to a strong hit is taken back, never more than it filled).

> **Since the switch (issue #384, slice 2):** one call reads a typed line — the line reader (`src/moves/reader.js`), told the speaker's sheet, the party, the fights with the speaker's position, the scene challenges, expeditions, the place and the frame (`src/moves/readerSituation.js`) and what can be made now (`src/moves/availability.js`, the move contracts after slice 4), and routed by code (`src/pacing/readAndRoute.js`). The pacing classifier and the move interpreter this paragraph names are retired; `interpretMove` is the reader's roll and chosen modes, and `constrainMoveToPosition` stays in `interpreter.js`.

The panel's edits — add, +, −, ✓, ✕ and the position toggle — are written by
the canonical GM for every user (gmRelay `progressTrack.edit` →
`applyProgressTrackEditFromRelay`, payload checked against what the panel can
produce; a refusal or a write that throws is reported, never swallowed). A
fight's track completed (✓) or removed (✕) from the panel ends its Combat in
the tracker too (`progressTracks.js` `endFightTracker` →
`combatTracker.js` `endCombatTracker`, after the track's plans are closed;
bug audit 15, AD14 — the Combat used to keep running with no track behind
it). The
tracks journal (found by its tracks flag, so a GM may rename it — issue #345
AA62) is `ownership: NONE`, so a player's own write was refused and
the click did nothing; reading the panel never creates the journal, only a
write does (issue #321 U05). Every track write on a client runs one at a
time, each on a fresh read once the previous has landed (`writeTracks`), so
two quick clicks — or a click racing the pipeline's position write — no
longer lose one change (U57).

## 6. Settings, gating, coverage

- `combatTrackerEnabled` (world, default true) is the only combat-specific
  setting — it governs the Combat doc + badges only; the track lifecycle runs
  regardless. Range badges (close/far, "+edge"/"+iron") are UI-only — the
  resolver never reads range.
- Quench batches: **Combat Mechanics** (consequence mapping, live track
  lifecycle, tick-enrichment round-trip, threshold position carry), **Combat
  Card Buttons** (TDA/Battle/panel-roll bridges), **Progress Mechanics**
  (score math + the resolver statValue-carry seam), **Core Resolver Matrix**.
  Unit suites: `resolver.test.js` (incl. the enrich→resolve regression chain),
  `statEnrichment.test.js`, `sufferDialog.test.js`, `combatThreshold.test.js`,
  `combatTracker.test.js`, `progressRollBridge.test.js`.

## Defect history (fixed in the v1.7.30 cycle)

Two defects shipped with the original #241 implementation and were fixed
together (see `decisions.md` → "Progress-move scores come from module data"
and "Enter the Fray's position rides the threshold card"):

1. **Pipeline progress rolls always scored 0.** Nothing copied a track's ticks
   into the resolver's carrier (`statValue`), so TDA, the victory card's
   Attempt to Fulfill, forge-a-bond and finish-expedition buttons all resolved
   as guaranteed misses; the panel's Roll card was display-only with no
   consumer. The whole §4 payoff was unreachable except via `battle`.
2. **Enter the Fray's opening position was discarded** (track didn't exist yet
   at consequence time) and the weak-hit "You are in control" pick applied
   nothing (no `combatPosition` handling in the suffer option mapper).

## Soft spots — resolved in the 2026-07 cleanup

- ~~The way-out button was advisory only~~ — **addressed**: the way-out card
  now carries one-click Face Danger / Compel / Secure an Advantage buttons
  (`WAY_OUT_MOVES` / `buildWayOutHtml`, wired by `registerWayOutHook`), each
  posting the forced move so choosing an exit rolls it.
- ~~The ACTIVE FIGHT block omitted the position~~ — **addressed**: the
  assembler's fight lines now include in-control / bad-spot. *(Issue #290:
  that block never reached a narration — see "Narrator awareness" above; the
  position renders in [4j] OPEN PROGRESS TRACKS.)*
- **Range badges are advisory — reaffirmed deliberate** (no RAW range
  mechanic; the tooltip says so). See `decisions.md` → "Flow-audit soft
  spots".
- **Combat rewards ride the linked vow — reaffirmed deliberate** (same
  decision entry).

### Issue #404 (2026-11-28)

- **An offered fight tells the player's own shots.** The [fight] line for an Enter the Fray whose fight is only offered says no blow lands. A shot or blow of the player's own line is made, its effect left open, and never "no shot is fired". The no-fight [state] fact is told as what is not so (`obligations.js stateTold`).
- **The fight's end is filed.** `provenance.js decidedOfMove` files "You prevail: the fight is won." (and its weak-hit and miss words) for a Take Decisive Action or Battle with no stakes. A won fight linked to a vow stamps `resolution.fightServes` (vow-flow).

### Issue #407 (2026-11-29)

- **An upgraded Aid Your Ally in a fight is Gain Ground's.** Burn Momentum and Improve Result pay the move as it was made (`resolver.js` `upgradedConsequences`, `aidAs`): the ally is put in control on the fight the card named, and a gone ally's position is a "Not applied" line in the words of their +1 and momentum (UPGRADED-AID-IN-A-FIGHT-OUT-OF-IT, ALLY-COMBAT-POSITION-GONE-NO-LINE).
- **A fight offered from a card names its foe.** A forced Enter the Fray whose card named no foe takes it, and the fight's rank, from its line's reading (`statEnrichment.js` `readFrayFoe`): long haul 12's a28 began "the enemy" though the reading named the Ashen Wake (FIGHT-FOE-UNNAMED).
- **The player's own shot is said once, as what happened.** When the line's own "I" fires or strikes and no fight is under way (`obligations.js` `ownShotIn`: the clause is read in parts, so another's shot after the "I" — "I take cover as the cutter strikes", "I move in and the cutter strikes" — is not the line's, and a shot that reads as either's — "… before they can react and shoot" — is taken as theirs, bug audit 15 AD03, `decisions.md` — a refused fight move, an Enter the Fray offered, one rolled with its fight still only offered, or a line with no move offered at all) the request carries TELL `[made]`: the shot or blow the line makes is made in this narration, narrated happening before anything else, its effect left open (`obligations.js`). Said only at the end of the lines that forbid, the shot was told in 25 of 45 kept askings, and in 1 of 15 on the rolled Enter the Fray; with the line, 45 of 45 (issue #410, `measures/players-shot-made`).
- **A refused fight move tells the player's own shot.** `OPEN_FIGHT`'s premise is never a fight already under way, and its `made` tells the line's shot or blow as made, its effect open; the offered Enter the Fray's [offer] says the same (`OFFER_MADE`). Long haul 12's a27 had [premise] "never … a shot fired" beside [state]'s shot made (FIGHT-PREMISE-FORBIDS-THE-SHOT).
