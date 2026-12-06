# Fifteenth bug audit — coverage appendix

What each reader of the [fifteenth bug audit](bug-audit-15-2026-12-05.md) read, what it reported, and what became of each report. Audited commit `0fc58c2`.

How to read a section:

- **Candidates** — every defect a reader reported, with what became of it: a finding's ID (AD…); "refuted by its checker", "already recorded" or "a decision, not a defect", each with the checker's reason; "dropped by the lead", with the lead's reason; or "not checked".
- **Traced and found sound** — what the reader followed end to end and found correct. These are the readers' own words, not re-checked by the lead.
- **Decision rows (the reader's)** — behaviour the reader thought might be meant. The ones the lead judged worth the maintainer's time are D1–D14 in the report; the rest are here only.
- **Not covered** — what the reader says it did not finish. A reader that reported any is marked as not having finished everything its brief asked.

Totals: 157 reading tasks, 180 candidates, 947 "sound" lines, 316 reader decision rows, 569 "not covered" lines. 176 candidates were checked: 133 confirmed, 23 refuted, 5 already recorded, 13 a decision, 2 not showable offline. The lead dropped 7 of the confirmed rows and merged the rest into the report's findings.

The readers and checkers were Sonnet subagents. Their text is given as written, apart from the lead's IDs.

## First pass — every file, slice by slice

### IDX01 — `src/index.js` 1–1746

Traced and found sound:
- Move pipeline onMessage (932-1382): the lock is claimed before any async work. Every early return (noMove, refused, targetChoice, cancelled, rolled.refused, narrate) is inside the try, so the finally releases it. The finally retries once and says so if the release is refused twice (postMoveLockNotReleasedCard).
- Single-emitter and session gates (978-1022): commands are consumed on every client and run per route policy. After the canonical-GM gate and the session gate, held forced moves are stamped before the notice. The no-session notice is whispered.
- Move lock release (1457-1467) and the stale-lock reset at ready (1532-1572): a leaving GM's lock is released only by the canonical GM, and only if it names that GM or nobody. Another connected user's lock is never reset. releaseOwnStaleLockAtReady re-checks user and claim on the write chain.
- Move lock restore and put-back hooks (1617-1726): restoreLockOverCarriedBackClaim and restoreLiveClaimOverStaleWrite act only for the claimant (pendingMoveBy equals game.user.id, or the live claim). They write copies on serialiseCampaignStateWrite and check the claim token again inside the chain. releaseLockOfAbsentClaimant is canonical-GM gated with a per-claim dedupe set, and the claim-token release leaves a later claim alone (releasePendingMoveLock, 3896-3932).
- Held forced-move bookkeeping (1736-1860): holdForcedMove dedupes by message id, and the stamp is written before the notice. The refused-claim re-hold sets the wait-for-write flag and schedules a bounded retry. The updateSetting hook clears the wait flag and the retry counter.
- Key-advertise and settings onChange handlers (317-370, 399-401, 589): the refusal paths are warned. Scopes are consistent (key settings are client, registries are world). tellLineTooShort (2088) is author-only and whispered to the author.
- !lore (777-786) passes the cached campaignState, but generateLoreRecap (truths/generator.js:638-644) writes only loreRecap, on a copy, through writeOwnedFields, and sets the cache after the write lands. So no stale whole-object write comes from that command.

Decision rows (the reader's):
- src/index.js:1129-1136: a player with no character at a table of two or more PCs gets a notice, but only after routePacedInput (1110) has already run. A line from that player the pacing router classifies as narrate-only (runMove false, line 1121) is narrated with speakerActorId null instead of reaching the no-character notice. This may be deliberate, since narration without a roll needs no character, but nothing I grepped records it.
- src/index.js:798-809 (!recap) and 777-786 (!lore): both hand the live cached campaignState to postSessionRecap, postCampaignRecap and generateLoreRecap, while @scene (757) deliberately uses a deepClone working copy (issue #329 X09). generateLoreRecap writes on a copy, so it is safe. I did not trace the postSessionRecap or postCampaignRecap mutations of the passed object.

Not covered:
- The callee bodies of the command handlers in CHAT_COMMAND_ROUTES defined after line 1746 (handleXCardCommand, handleOracleCommand, handlePayThePriceCommand, handleSeverCommand, handleResetMomentumCommand and others). Those belong to the other slices.
- drainDeferredForcedMoves, requeueHeldForcedMoves, restoreLineOnNotRolledNotice, moveNotRolled, postSessionGateNotice and applyOutcomeEffects, which the slice calls but which are defined later in the file.
- The internals of readMove, rollMove, recordMove and finishMove in moves/movePipeline.js, and of dispatchChatCommand in multiplayer/commandRouting.js. I checked only their call contracts at the call sites.

### IDX02 — `src/index.js` 1747–3492

Traced and found sound:
- Held-move drain (drainDeferredForcedMoves): the canonical-GM gate, the _heldMoveTaking guard released in .finally, the refused path (unshift, wait for a landed write, bounded retry) and the 'elsewhere' path all hold. A throw in takeHeldFor is also caught and re-drained.
- handOverHeldForcedMoves / handOverReady / holdHandedOverForcedMoves: GM-only check on the relay, stamps landed before the hand-over, kept-on-failure, and no double roll once the stamp is gone.
- Aid Your Ally on upgrade: resultUpgrade.js:1984-1985 feeds targets.allyActorId into interpretation.allyActorId, so the +1 and position go to the ally. A gone ally gets nothing, as the recorded UPGRADE-ALLY-GONE-BONUS-TO-ROLLER fix intends.
- Arrival logic for Set a Course / Finish an Expedition: Ship Positioning off still moves the characters; an upgrade arrives only from a recorded miss; an upgrade's location write goes through writeOwnedFields with a failure step on the payoff card.
- Not-rolled and session-gate notices: model and user text goes through escapeChatHtml, or is stored only as a flag and parsed in an inert <template> on restore. Whispers go to the author, the roller's owners and the GMs.
- Combat upgrade path: marks are the difference over the original, applied to the stamped fight by id, with a 'fight over' note when it is gone. The won-fight payoff branches (miss to hit, weak to strong) are mutually exclusive.

Decision rows (the reader's):
- src/index.js:2857-2861 - a Set a Course miss clears currentLocationId and moves the ship to 'under way' (setOut + shipSetsOut) before any arrival; reads as deliberate (issue #393 D1) but I did not find it in decisions.md.
- src/index.js:2253-2262 and 2248 - a held forced move whose takeHeldFor rejects is dropped from the in-memory queue, but its stamp stays on the message. It is re-read only on the next reload or GM change, and no toast says so. I judged it too speculative to report as a candidate.

Not covered:
- Bodies of the imported helpers (markHeldFor, takeHeldFor, heldStateOf in moves/heldMoves.js; scoreSceneChallenge; selectCombatTrack; fightLinkedVow; wonFightRewardCopies) were not read. I took their contracts from the call sites.
- The tail of applyWonFightPayoff, past line 3539, is outside the slice.
- The sceneSegments upgrade arithmetic (sceneSegs is not a delta against orig, and relies on the receipt) was not checked against sceneChallenge.js.

### IDX03 — `src/index.js` 3493–5238

Candidates:
- **IDX03.1** SCENE-END-NO-SCENE-REPORTS-SAVED (src/index.js:5102) — A GM typing !scene end when no scene is open gets a 'Scene ended' card and a forced rolling-summary refresh, though nothing ended. → AD99
- **IDX03.2** RENAME-BOND-ITEM-OLD-NAME-LOST (src/index.js:4094) — After an NPC card is renamed in the sidebar, bond Items with no connection id are looked up by the record's name, which may already be the new name, so they are not renamed. → AD108

Traced and found sound:
- claimPendingMoveLock and releasePendingMoveLock: the in-flight marker is cleared in a finally, a claim that times out is released when it lands late, and the write runs on the chain over a copy of the store.
- momentumRecalcRunsHere: exactly one runner per edit (canonical GM for player edits; lowest-id active owner for GM edits; canonical GM as fallback).
- Native sheet-roll hooks: recordSheetProgressRoll and the narration hook both exclude NPC cards through isPlayerCharacterActor. The record is written only on the canonical GM, and narration runs on one client.
- upgradeFightVowMilestone and payWonFightDifference: the card-gone, pressed and unpressed paths, and the once-only upgrade ledger id, were consistent with their comments.
- The createActor, createItem and deleteItem seed and command-vehicle hooks are all canonical-GM gated.
- handleClearSiteCommand, handleRevealSiteCommand, handleJournalCommand and handlePaceCommand check GM, and chat content is escaped through escapeChatHtml. applyPaceCommand writes a copy and updates the cache only after the write lands.

Decision rows (the reader's):
- src/index.js:5170 handleJournalCommand hands the cached campaignState object directly to executeJournalCommand, unlike the deepClone working copies used by handleSceneCommand and handleIncitingIncidentCommand. It is harmless unless executeJournalCommand mutates it before a refused write.

Not covered:
- Callee internals (grantLinkedVowReward, upgradeLinkedVowReward, markFightVowMilestoneOnce, executeJournalCommand) were not read.
- decisions.md was not grepped for either candidate.
- handlePaceCommand after line 5284 is outside the slice.

### IDX04 — `src/index.js` 5239–6984

Candidates:
- **IDX04.1** THRESHOLD-POSITION-FIRST-PC-FALLBACK (src/index.js:6672) — Enter the Fray's opening position (in control / bad spot) is applied to the first player character when the threshold card carries no actorId. → refuted by its checker — The only production poster, src/index.js:3221-3227, passes `actorId: speakerActor?.id ?? null`. At a multi-PC table that value is null only when resolveSpeakerActorId gave no PC. The pipeline returns before rolling in that case (src/index.js:1129), so no Enter the Fray card is posted. At a solo table the first-PC fallback is the only PC and is correct. I did not check whether `speakerActor` can be null while `speaker

Traced and found sound:
- !pace: GM-gated. applyPaceCommand writes through persistPacing on a copy and mutates the caller's object only after the write lands.
- !oracle yes: the two-word alias is tried before the one-word alias, so 'almost certain' and 'small chance' parse correctly. The card shows the typed odds, and the consulted odds are used only for the roll.
- !pay-the-price: noPayer gates the oracleMemory flag, the suffer route, the clock advance and the narration. Roller attribution comes from resolveSpeakerActorId.
- captureOracleResult: runs under serialiseCampaignStateWrite, which propagates rejections (campaignStateChain.js:112), so writeLegacyTicks cannot reach 'marked' undefined. It takes a copy of the ring before the write.
- redrawExpeditionFinishButtons and its hook: canonical-GM-gated, serialised through a queue that never rejects, and keyed by trackId.
- performRecommit, performVowRecommit and performBondRecommit: closed or gone targets are refused before the dice are rolled, and the bond mirror writes are failure-tolerant.

Decision rows (the reader's):
- src/index.js:6191-6192 performVowRecommit: when the journal twin is the only record, ticks and rank come from the twin; updateTrackFields(twin.id, next) at 6208 passes no `by`, unlike performRecommit at 6067, so the session record may omit the cause for a vow recommit. This looks like a gap, but it may be deliberate.
- src/index.js:5548 noPayer = !speakerActorId && !game.user?.isGM: a GM typing !ptp with no speaker actor pays and narrates for no PC (actorId null relayed to payThePrice.suffer). That is consistent with the GM exception, but nothing at this line records it.

Not covered:
- Callee modules (cardActions apply* handlers, sharedLegacies mirrorLegacyToSheets, vow copy resolution) were not traced.
- docs/known-issues.md and docs/decisions.md were not grepped, because the one candidate is unverified.
- The function straddling line 6984, deepenLinkedConnection, was read to its end at 6985. offerBondedDevelopRoll (7003-7015) was read as well.

### IDX05 — `src/index.js` 6985–8730

Candidates:
- **IDX05.1** NATIVE-FORGE-FAILURE-SILENT (src/index.js:7834) — A sheet Forge a Bond whose record write fails part-way is only console-warned. No GM failure card is posted and the bonds legacy is never paid. → AD61
- **IDX05.2** RETRY-LEGACY-NO-CAUSE-ATTRIBUTION (src/index.js:8419) — A Retry of a failed legacy step re-marks the legacy with no cause and no creditedTo. The original path passes the move, the res and the roller, so the retried mark loses its attribution on the session record and the roller's sheet credit. → AD64

Traced and found sound:
- payFulfilledVowNative claims the vow synchronously in _nativePayoffsInFlight and releases it in a finally. It sets the durable fulfilPaid flag before paying, and unclaimed work goes to the GM Retry card.
- resolveVowItemCopies / rollerVowEntry / namedVowCopies prefer the scored item id, then the roller's exact-name vow, and never pick the sole open vow when ownOnly is set or when a completed vow matches.
- registerNativeFulfilConsequenceHook gates on isCanonicalGM and rolledByPlayerCharacter, and credits the roller from message.speaker.actor, not game.user.character.
- payForgedBondNative's claim set is released in a finally. Its sole-active-connection fallback was removed, so findSheetBondConnection matches by keyed id or exact unique name.
- postPayoffFailureCard and describePayoffFailure escape every interpolated name, error and reason. The steps are taken from the GM-authored card flags, not from the click.
- wirePayoffRetryButton and wireFightVowButtons relay to the canonical GM and re-arm the button via restore. The payoff Retry and the fight-card buttons disable when resolved or retired.

Decision rows (the reader's):
- src/index.js:8332-8336 retryPayoffSteps only records a Retry-landed step on the vow ledger when source === 'fulfil', so a 'fight' card's deepen retry is not recorded as fulfilPayoff.deepen. The fulfilment could then deepen the same connection again, against the 'a vow deepens once' decision. Unverified: whether fight cards ever carry a 'deepen' step.
- src/index.js:7328 and 7377 grantLinkedVowReward and upgradeLinkedVowReward fall back to getPlayerActors()[0] when neither the roller nor the reward holder resolves. This is the first-PC fallback, but it is only reached when the copies hold no actor.

Not covered:
- Callee bodies not opened: deepenLinkedConnection, writeLegacyTicks, selectConnection, runSufferResolution, upgradeFightVowMilestone, retryUpgradeStep, retryRiderStep, applyClockAdvances.
- Not checked against decisions.md: the payoff-ledger and fulfilPayoff semantics, beyond the 'a vow deepens its connection once' rule quoted in comments.
- Whether a failure card of source 'fight' can carry a 'deepen' step (the ledger question in decisionRows).

### IDX06 — `src/index.js` 8731–10476

Candidates:
- **IDX06.1** SHIPMAP-REBUILD-DELETES-BEFORE-GENERATE (src/index.js:10201) — `!shipmap rebuild` deletes the existing deck-plan Scene before the replacement is generated, so a failed generation leaves the ship with no deck plan. → AD75

Traced and found sound:
- wireFightVowButtons: closed vows disable both buttons, resolvedActions disables the relay buttons, and an undelivered click re-arms via restore.
- applyPayThePriceSufferFromRelay: routes are validated through knownPriceRoutes, the actor must be a PC, and the requester must own it or be a GM; the payload is not trusted.
- payChosenPrice: the actor is an explicit PC, the suffer routes go through the GM relay when the client is not a GM, and the clock advance is relayed too.
- dispatchPayThePriceSufferRoutes and dispatchPayThePriceSufferRoute: errors are caught per route and a refused write becomes a Retry step on the failure card; the first-PC fallback applies only when no actorId was supplied.
- handleSeverCommand and selectConnection(strict): inactive connections are filtered inside selectConnection, an ambiguous fragment severs nobody, and the command is GM-gated.
- handleAtCommand and handleSectorCommand: campaignState writes go through serialiseCampaignStateWrite onto the live store, the commands are GM-gated, and names are escaped in the cards.
- postMilestonePickerCard, postConnectionPickerCard and the Pay the Price / rider cards: user and model names go through escapeChatHtml or escapeHtml.

Not covered:
- Callee modules (sufferExecutor, cardActions relay handlers, heldResult, applyMeterRiders) were not read beyond selectConnection.
- docs/known-issues.md and docs/decisions.md were not grepped for the one candidate.
- The first lines of this slice (8731 onward) fall inside wireFightVowButtons, which begins at 8717 and was read in full.

### IDX07 — `src/index.js` 10477–12221

Candidates:
- **IDX07.1** TRUTHS-RESAVE-EMPTY-PAGE-GAP (src/index.js:12112) — On a second World Truths save, the new journal is not linked if its page is created empty and filled afterwards, so the narrator and !lore keep the old truths. → dropped by the lead — the system dialog creates the page with its content (index.js:12123 comment); the empty-then-filled order needs a hand-made journal

Traced and found sound:
- Keep-result, waypoint-oracle, roller-followup, which-fight, which-vow, which-legacy, milestone, fulfil and connection buttons all relay to the canonical GM and re-arm on non-delivery. The GM-side apply functions (applyFulfilVowPick, applyLegacyTrackPick, applyMilestonePick) re-check card ownership, the player-character type and the inFlight claim, so a forged or stale press is refused.
- Ready hook stale pendingMove reset: the canonical GM clears only a lock that nobody connected holds, merges owned fields onto the latest store on the write chain, and a co-GM releases its own stale lock.
- clickerActorId follows the typed-message ladder and returns null for a non-owning player, so the GM side resolves the speaker rather than crediting the GM or the first PC.
- The createJournalEntry, createJournalEntryPage and updateJournalEntryPage hooks are canonical-GM gated and write through serialiseCampaignStateWrite or recordSystemTruths.
- Ready-time migrations run only for the canonical GM, and each is individually try/caught.

Not covered:
- Bodies of the functions called from the ready hook (registerGmRelaySocket, the registerXxxHook family, the migrator functions) were not read.
- Whether the live system actually creates the truths page empty and fills it later was not checked in vendor/foundry-ironsworn.

### NAR01 — `src/narration/narrator.js` 1–1595

Traced and found sound:
- watchXCard.interrupted/stopped: drop, stale-page and X-card-play-count checks are read live from the store; reasons map to the right discard wording
- narrateWithBeatClaim/beatVariety: the shape claim is released in a finally, so a failed or thrown narration cannot wedge liveBeatClaims
- buildNarratorExtras hidden-plan path: listSkeletons reads secret pages (GM-only), undecided who-vow plans are cut by decidedHere, opening-vignette who-vow plans go to withheldPlanIds; the whole block is wrapped in try/catch and fails open
- auditCampaignState/liveSceneLedger: both return the caller's object when the stored state is another session, otherwise merge via mergeSceneLedgers, so a retracted truth stays retracted
- sessionStartRecap: gated on no prior narrator card, validity-keyed cache (isRecapCacheCurrent), and generation only on a GM client
- buildPrivateChannelStory: a GM reads plans locally, a player asks the GM through requestPlansInPlay; both paths fail open

Decision rows (the reader's):
- src/narration/narrator.js:424-426 - _discardedForDrop and _discardedForStale are module-level flags shared by every concurrent narration. interrupted() resets them on each call, and xCardDiscardReason reads them later. If two narrations overlap, one narration's reset could change the wording of the other's discard card. This is cosmetic wording only, and xCardDiscardReason may be called synchronously right after interrupted().
- src/narration/narrator.js:1498-1504 - buildPrivateChannelStory lets a GM read listSkeletons() through selectRelevantSkeletons with no decided-plan filter. The main path filters with decidedHere/shownHere, so an undecided who-vow plan may reach a GM's private-channel prompt. This is probably harmless for a GM, but the code does not record the difference.

Not covered:
- isRecapCacheCurrent, campaignRecapCacheKey, getCampaignRecap, sessionNarratorCards and cachedRollingSessionSummary are defined after line 1595 and were not read
- the function straddling line 1595 (reportNarratedMove) was read only to its end near line 1614; callers were not traced
- requestPlansInPlay (world/secrets.js) was not read, so whether its relay answer honours the 'decided only' rule is unchecked

### NAR02 — `src/narration/narrator.js` 1596–3190

Candidates:
- **NAR02.1** NO-KEY-EXIT-FILES-NO-PLAN-REQUESTS (src/narration/narrator.js:1684) — With no Claude key, narrateResolution and narrateRound post a fallback card and file none of the hidden plans the move owes. The X-Card exit does file them. → AD38
- **NAR02.2** RELEVANCE-FAIL-DEFAULT-EMBELLISHMENT (src/narration/narrator.js:1716) — When resolveRelevance throws, the class falls back to embellishment for every move. A Make a Connection hit then creates no connection, though the card says one was made. → refuted by its checker — The failure state cannot be produced by the real producers. resolveRelevance's only read is collectAllEntities (src/context/relevanceResolver.js:382). That function wraps every journal getter call in try/catch and continues (lines 398-403), so a journal read error never throws. The rest of the function copes with bad input. fullNameKey filters entities with a bad name before indexing. indexNames filters dismissedEnti
- **NAR02.3** SIDECAR-APPLIED-CARD-POST-FAILS (src/narration/narrator.js:1873) — applyNarratorSidecar writes the ledgers, truths and plans under narrationId before the narration card is posted. If ChatMessage.create throws, a fallback card carrying no narrationId is posted and the facts stay filed. → AD60

Traced and found sound:
- narrateResolution X-Card gates: paused exit, interrupted after the reply, and interrupted after the naming re-ask all file the plan requests and post the paused card.
- narrateRound supersession: superseded() is checked after the call, after the naming re-ask and before the fallback, so a late reply posts nothing and files no sidecar.
- narrateRound retry loop: a rate limit continues once, other errors break, and an empty reply breaks with EMPTY_REPLY_REASON.
- Round card HTML: actor names, outcomes, said lines, the fallback lines and the round number are all escaped, and player text is passed through sanitizePlayerText.
- runRoundNarrationPasses and runPostNarrationPasses are gated on game.user.isGM, as decided under issue #345 AA34. A round with only miss connections returns before any detection.
- roundFigureOwner and actingPcsNamedIn escape the names through wholeWordPattern, with no RegExp injection, and an ambiguous figure resolves to null.
- sceneRingText: room, limit and beforeMax arithmetic is clamped, and an unstamped session falls through to the session ring.

Decision rows (the reader's):
- src/narration/narrator.js:1636 reportNarratedOracle: a chosen complication reports no snapshot event here, and the comment says the plan store reports it. This looks like a deliberate hand-off but it is not checked in this slice.
- src/narration/narrator.js:2304 and 2056 read globalThis.game.user.isGM for withHiddenRolls rather than isCanonicalGM(). With two GMs, a round or move narrated by a non-canonical GM would roll hidden dice, but narration is claimed on the canonical GM, so this is likely deliberate and unrecorded.

Not covered:
- Callee bodies were not read: narrateKeepingObligations, applyNarratorSidecar, vowPlanOwedFor, withHiddenRolls, lessPlansAlreadyFiled's planFiledFor, and postFallbackCard.
- docs/decisions.md was not grepped.
- sceneRingText was read to its end at line 3212, so the slice is complete.

### NAR03 — `src/narration/narrator.js` 3191–4785

Traced and found sound:
- getCampaignRecap: cache keyed by the source hash; the sessionStart view changes the source text, so the full and session-start recaps do not collide. The write is canonical-GM gated and serialised, and a reply made across a correction is discarded.
- getRollingSessionSummary and refreshRollingSessionSummary: the in-flight guard is released in finally and a stale one is passed after 5 minutes. A reply made across a correction is discarded, and the canonical write will not replace a summary made from more of the session.
- applyRelayedSessionSummary: the payload is bounded and validated, the span hash is re-checked on the GM, and a keyed GM ignores relays.
- xCardedNarrationCards, withStruckByUpgrade and applyXCardToNarratorMemory: deleted-message ghosts, late-session cards, round boundaries and upgrade-struck cards are all handled, and the X-Card retraction and the paused write are synchronous on one copy of the state.
- persistDeletedRecord: canonical-GM gated, batched on the campaignState write chain, and the queued flag is reset in the callback and in the catch.
- interrogateScene: the X-Card is checked before and after the call, the rate-limit retry repeats the same checks, and no fact block is applied or relayed.
- registerXCardRedirectHook and clearXCardRedirect: gated on the canonical GM, skip fallback, reflection, scene-answer and xCarded cards, and re-read the latest store on the write chain.

Decision rows (the reader's):
- src/narration/narrator.js:4751 - sceneAnswerText runs the @scene consistency check on `game.user.isGM === true`, not `isCanonicalGM()`. With two GMs connected, the check can run on both if the answer is produced on a GM client, but only the client that answered runs it. The comment cites the AA34 gate, so this looks deliberate, but I did not find it recorded in decisions.md.
- src/narration/narrator.js:4090 - getCampaignRecap builds the recap prompt with `getActiveCharacter(campaignState)`, which falls back to the first PC. The recap is cached world-wide and keyed only by the source hash, so a recap made from a player's client carries whichever PC the fallback picked. The effect is minor, and it may be deliberate.

Not covered:
- Bodies of helpers defined elsewhere (summaryState, summarySourceThrough, writeRecordView, citedRecap, retractNarrations, serialiseCampaignStateWrite, watchXCard).
- Whether buildNarratorExtras('campaign_recap') puts hidden plan text in a prompt built on a player client, since postCampaignRecap can be called from a player client and the recap card is public. It is outside this slice and I did not trace it.
- narrateOracleFollowup's body (line 4814 onward) is outside the slice.

### NAR04 — `src/narration/narrator.js` 4786–6380

Candidates:
- **NAR04.1** ORACLE-FOLLOWUP-CARD-POST-FAIL-AFTER-SIDECAR (src/narration/narrator.js:4912-4920) — If posting the oracle narration card throws, the sidecar is already applied (a complication's plan step is advanced) but no card exists and the player is told nothing. → AD60

Traced and found sound:
- narrateClockAdvancement: the finally re-arms the plan clock on every exit except narrated=true. X-Card, rewound trigger, empty reply, retry failure and throw all reach it.
- narrateKeepingObligations ask wrappers return null on re-ask once the X-Card has interrupted, and each path checks xCard.interrupted before applyNarratorSidecar. Oracle, vignette, clock, vow, inciting and paced all do.
- narratePacedInput rate-limit retry applies the same offer, obligations and journey handling as the first try, and posts a failed card on every failure exit.
- narrateOracleFollowup empty-text path and thrown-error path both file unanswered plan requests, and sideDataApplied stops a double file.
- narrateAndPostVowSwearing files the plan request itself when no text is produced, and the card text goes through proseToHtml.
- postOracleNarrationCard escapes the header and renders prose through proseToHtml.

Decision rows (the reader's):
- src/narration/narrator.js:5780 narrateVowSwearing calls getActiveCharacter(campaignState, speakerActorId) with no null guard. A roller with no PC (rollerActor?.id ?? null at movePipeline.js:1401) is narrated as the first PC, while narrateOracleFollowup (4848) and narratePacedInput (6086) deliberately narrate such a roller as no one (Z50 rule). Possibly deliberate for the inciting vow's shared exception, but the Swear an Iron Vow move path is not recorded as such.
- src/narration/narrator.js:5303-5304 revealFaultsNoted.add(r.id) runs before the void postPlanRevealNote, which is not awaited. If the post fails, the plan is never reported again until reload. Looks like a deliberate once-per-plan dedupe, but the failure case is unrecorded.
- src/narration/narrator.js:6375 scheduleNarrationCapture gates on game.user?.isGM rather than isCanonicalGM(). The doc comment says the caller already re-checked canonical GM, so a second GM's client might double-capture only if applyNarratorSidecar returns text for non-canonical GMs. Not verified.

Not covered:
- Callee bodies such as applyNarratorSidecar, narrateKeepingObligations and ensureCurrentScene were not read; they sit outside the slice.
- Did not verify whether applyNarratorSidecar gates single-emitter writes on isCanonicalGM for the relay path.
- Lines 6380-6417 were read; the straddling function ends at 6380.

### NAR05 — `src/narration/narrator.js` 6381–7975

Candidates:
- **NAR05.1** RELAYED-PLAN-REQUESTS-DROPPED-ON-SCENE-TURN (src/narration/narrator.js:7982) — A relayed narration's plan requests (their oracle rolls) are thrown away when the scene turned or the X-Card fired between the player's call and the GM receiving it, although the local path files them whatever happens to the fact block. → AD40

Traced and found sound:
- applyNarratorSidecar fact-continuity-off path: owed plan requests and forced reveals are still filed (applyOwedPlanSideData), and the prose is returned.
- applyNarratorSidecar parse-error or missing-fence path: plan requests are filed through the empty-sidecar branch, and forced reveals go first.
- applyRelayedNarratorSidecar: reveals are cleared, plans are limited to the request refs with sameAs blanked, entries are capped, and narrationId and oracleCardId are regex-checked.
- noteStillBroken / registerStillBrokenNoteHook: the held note is deleted before the fallback/X-card check, so it is not posted twice or leaked.
- extractMoveFromNarrationHint and reconcileSuggestedMove: the matchAll regexes are not stateful, and the PC-directed social guard and the scene-challenge variant mapping are consistent.
- formatActiveSector: undiscovered sites are excluded from the charted block, and vault and derelict locations are filtered out of Known locations.

Decision rows (the reader's):
- src/narration/narrator.js:7835 audits on game.user.isGM while the sidecar apply at 7805 uses isCanonicalGM(); the comment calls this deliberate (AA34, N26, N27), but a two-GM table could differ in who audits versus who applies.
- src/narration/narrator.js:7203 and 7321 put resolution.moveName and outcomeLabel into chat HTML unescaped (postNarrationPausedCard, postFallbackCard); they are internal strings, so this is low risk.
- src/narration/narrator.js:7870 relayNarratorSidecar with no active GM drops the plan requests with only a debug log; this is probably accepted, as the comment says nothing can be recorded.

Not covered:
- The bodies of imported helpers (applySidecarSideData, standingForcedReveals, normaliseSidecar, withoutUntoldTruths) were not traced.
- Whether gmRelay dispatches only on the canonical GM was not verified.

### NAR06 — `src/narration/narrator.js` 7976–9570

Traced and found sound:
- Relayed sidecar apply (7964-8018): re-normalises the payload, bounds it, drops it for an ended scene or an X-Carded narration, and with fact continuity off files only plan side data (no ledger write). Relayed reveals are re-checked against what this GM would force (standingForcedReveals), so a player client cannot inject reveals.
- Oracle-answer read (8245-8259): a relayed card must be authored by the relaying player unless the requester is a GM, so a player cannot file an answer from someone else's card.
- applySidecarSideData (8470-8708): ledger writes go through persistSceneLedgerFields onto the latest store; sceneFrame is gated by the setting and the bookend rule; ship/position changes are filtered by journeyOffered, movesTheShip and factBinds; the plan side data gets relayed=true and named=null on the relayed path. The caller is gated by applySidecarHere (line 7816), so the plain game.user.isGM check at 9526 is redundant rather than a double-emit.
- countSceneQuestionBeat, playersFrame and bookendFrame (8359-8435): the question-beat count and the let-go branch are consistent.
- restoreShipPositionAfterXCard (9463-9505): walks the previous chain while the narration is removed, restores every key, and falls back to the token sync. getShip is imported at the top of the file (line 83), so the dynamic import that omits it is fine.
- callNarratorAPI (8873-8941): records the response, logs usage, warns on max_tokens, and throws on empty text.
- maybeAdvanceSpotlight (9021-9070): persists on the canonical GM only, through the campaignState write chain.

Not covered:
- I did not trace the callers that set applySidecarHere (line 7816) beyond confirming the gate exists.
- I did not check docs/known-issues.md or docs/decisions.md in depth: no candidate was kept, so no search was needed.
- I did not read the bodies of helpers defined outside the slice (applySidecar, applyPlanSideData, persistSceneLedgerFields, applySceneFrame).

### NARP01 — `src/narration/narratorPrompt.js` 1–1573

Traced and found sound:
- buildLedgerBlock soft cap: over() counts only standing and described. Colour sheds state before truths, then standing sheds non-whereabouts attributes before location, vessel and condition. THE SCENE, WHAT BINDS, CORRECTED, PLAY LET THESE GO and the ship are never shed. Matches the documented invariant.
- State entries are not checked for `retracted` in buildLedgerBlock, but retractNarrations removes them from sceneState.bySubject through stateEntryWithout, so the omission is harmless.
- entryBasis always returns a key of BASIS_LABELS for entries that bind(), so WHAT BINDS and STANDING NOW never print '(undefined)'.
- sceneForReading and buildLedgerBlock give the same read to the narrator and the reader (formatSceneForReading). The sceneBegan anchor requires a truthy sceneId equal to currentSceneId, so a stale anchor is not shown.
- commandVehicleLines reads integrity and debility from the actor sheet first and falls back to the flag mirror. The lone-ship fallback excludes NPC ships. The error path returns empty strings and does not throw.
- appendSidecarInstruction branches on sceneFrameEnabled and skeletonsEnabled consistently. The 'other than a player character' wording and the sceneFrame location rule appear only when the frame is on.
- selectCardTierEntries and formatEntityCard: promoted entries are excluded, trait slots are held for binding traits, and shared field values are shown once.

Decision rows (the reader's):
- src/narration/narratorPrompt.js:1438 - formatEntityCard prints 'with the characters, between places' for any lastSeen record whose place has no name. A record whose place was deleted or unresolved would read as 'between places'. This is probably intended and nothing records it. I could not tie it to a writer that stores a place without a name.
- src/narration/narratorPrompt.js:1450 - generativeTier `detail` text and a card's `name` (line 1405) go into the card without collapsing newlines, while Notes are whitespace-collapsed. A narrator-added detail containing a line starting with '##' could pose as a prompt heading. Low risk, since the text comes from the model's own sidecar.
- src/narration/narratorPrompt.js:649 - PLAY LET THESE GO echoes `e.text` (a model-written question) verbatim inside quotes. This is a prompt-injection-shaped surface, but the text is the narrator's own output.

Not covered:
- namesNowWriter, normaliseLetGo and the other helpers defined after line 1573 were not read; I only assumed their contracts.
- ROLE_DESCRIPTIONS from line 1605 on (the move and round role text) is outside this slice. I read it only as far as line 1620.

### NARP02 — `src/narration/narratorPrompt.js` 1574–3146

Traced and found sound:
- withoutHiddenPlans / withoutPlans: heading match, cut to the next '\n### ' (the '#### ' entries do not match it), id escaped for the RegExp, and the fallback to withoutHiddenPlans when the section ends up empty all work. worldSnapshot.js:148 demotes '###' to '####', so the plan entry headings do match the withoutPlans regex.
- scene_interrogation hides plans on every path in this function: snapshot text and changesText run through withoutHiddenPlans, and UNREVEALED is skipped (`!isMetaMode && !answering`). The opening-vignette `withheld` ids are cut from both the snapshot and the changes text.
- Private Channel (buildSharedStorySections via narrator.js:1479-1510): a player client gets plans only from the canonical GM through requestPlansInPlay, which the code comments record as decided (#362 D1). The world snapshot is null on a player's own key (narrator.js:978), so no plans reach a player-built prompt through it.
- Section ordering and the cache split hold: standing has no per-beat or per-mode values, with the perspective and length in the mode block and the X-Card, oracle seeds and names block in the beat block. With a snapshot the [4c] last-session, [4d]-[4g], [5], [5b] and [6] sections are skipped and not sent twice. splitNarratorSystemPrompt finds the blocks by their headings.
- formatNameChangesBlock sees every text the call sends (standing, snapshot, loreAsKept, mode, parts) and is spliced in at namesAt, ahead of the ledger. A rename therefore shows up whether the old name sits in the cached blocks or in the context.
- resolveNarrationPerspective with 'auto': more than one acting PC gives third person, then the recorded session perspective, then a count of active non-GM users, with a try/catch fallback.

Decision rows (the reader's):
- src/narration/narratorPrompt.js:2052-2053 — resolveNarrationPerspective returns an explicit setting unchanged (`if (setting !== 'auto') return setting;`) before it checks actingCharacters. A Batch Mode round with 2 or more acting PCs under an explicit 'second_person' setting gets "you" for all of them. PERSPECTIVE_DESCRIPTIONS.second_person says never to call anyone else "you", and the PARTY block says never to merge the PCs. The docstring says explicit values pass through unchanged, so this is probably deliberate, but I did not find it recorded in decisions.md.

Not covered:
- formatSnapshotPlan and the plan entry layout at narratorPrompt.js:3214 (past my slice). I did not check that a plan entry never holds a blank line before its end, which withoutPlans assumes. I confirmed only that worldSnapshot.js demotes the heading to '####'.
- narrator.js inPlayFor and withheldPlanIds production (briefly seen, not traced).
- The bodies of the format* helpers called from buildNarratorSystemBlocks (formatClocksBlock, formatProgressTracksBlock, buildCharacterBlock, buildPartyBlock). They are outside this slice.

### NARP03 — `src/narration/narratorPrompt.js` 3147–4718

Candidates:
- **NARP03.1** DECIDE-NOW-IDS-VS-BLOCK-VOW-ENDING-MISMATCH (src/narration/narratorPrompt.js:4135) — The ids list for the last-paragraph reminder and the DECIDE NOW block use different tests for a plan whose vow this beat ends. → AD29
- **NARP03.2** VOW-ENDING-PLAN-TRIMMED-BY-BUDGET (src/narration/narratorPrompt.js:3446) — A decided vow plan that the beat ends can be cut by the UNREVEALED token budget, yet THIS BEAT ENDS A VOW still points at its Truth line. → AD30

Traced and found sound:
- planSubjectName/planNamedNow/skeletonHeading: the rename is applied before heading construction in formatUnrevealedBlock and formatSnapshotPlan, with a fallback to the stored name when the id lookup fails
- formatSkeletonEntry, vowEndingLines and formatUnrevealedBlock respect truthWithheld (X-Card): the truth is hidden and the vow-ending reveal is skipped
- formatUnrevealedBlock request wiring: narratorPrompt.js:2908 passes decideNowRequests as planRequests, consistent with decideNowIds' fallback
- formatProgressTracksBlock and buildCharacterBlock progress units: ticks/4 for tracks and actorBridge progress as floor(ticks/4) both give boxes out of 10
- buildPartyBlock acting/speaking marks and the 2-PC minimum
- buildNarratorUserMessage/buildRoundUserMessage: player lines go through sanitizePlayerText; obligations and the decides note are placed last

Decision rows (the reader's):
- narratorPrompt.js:3935 stripHtml removes any `<letter...>` span, so player text such as 'if a<b and c>d' loses the enclosed words. It looks deliberate as tag stripping, and nothing records the trade-off.
- narratorPrompt.js:4496 buildWorldTruthsBlock reads `v.title` on each worldTruths value with no null guard, so a null entry would throw. It is only reachable if storage ever holds null.

Not covered:
- The bodies of formatObligationsBlock/obligationsFor (other slice)
- selectRelevantSkeletons ordering (to confirm whether ending plans come first)
- entityNameById and vowNameById behaviour

### NARP04 — `src/narration/worldSnapshot.js`, `src/narration/worldSnapshotStore.js`, `src/narration/snapshotEvents.js`

Traced and found sound:
- resolveWorldSnapshot: pendingSnapshotEvents, collectWorldUnits and clearSnapshotEvents run with no await between them, so an event reported during the write is not swallowed. Player clients and non-canonical GMs return null and never write.
- Manifest diff (hashText over each unit's text): a changed, new or removed unit shows up in changesText or forces a new snapshot (record_removed). The cache key cannot go stale, because the stored text is sent unchanged and everything that differs rides in CHANGED SINCE THE SNAPSHOT.
- unitText neutralises '---' rules and '#'..'###' headings in record text, so no unit can open a new prompt section. The plan heading '### ...' is demoted to '####'.
- Hidden plans live only in the Secrets journal page flag (GM-only) and in the GM client's prompt. The world setting holds one opaque out_of_date mark, so no plan event name reaches players.
- persistEvents / clearSnapshotEvents / _answered: after the snapshot clears a mark, an event reported mid-write is still marked afresh, because storedEvents filters answered marks. A failed settings.set leaves the event in _local, so it stands on this client.
- renderSnapshotPage escapes every interpolated value (cause ids, descriptions, text), so the stored page body carries no HTML injection.

Decision rows (the reader's):
- src/narration/worldSnapshot.js:376 and :387 - memoryUnits falls back to sessionId 'between-sessions' for any summary without a sessionId. sessionUnitKey then gives every such summary the same key, and sortedUnits (:477) dedups by key. If earlierSessionStories returns two or more id-less stories, only one reaches the snapshot. I did not confirm that summaryView.js can return more than one id-less story, so this is unproven.
- src/narration/worldSnapshot.js:271 and :296 - a connection whose sectorId names a sector that is no longer in campaignState.sectors appears in no sector roster and not in the 'People with no sector' unit, because that unit only takes entities with a falsy sectorId. Its card is still in ENTITIES, but the cast-reuse list omits it. Nothing records whether this is deliberate.
- src/narration/snapshotEvents.js:266 - dropAnsweredFromStore writes {events: kept}, computed from a read taken before the awaited settings.set. With two GMs, a mark another GM wrote between that read and this write lands is overwritten, and that snapshot-out-of-date mark is lost. The header comment at :281-286 admits a residual of this kind, so it is probably accepted.

Not covered:
- narratorPrompt.js formatEntityCard, formatSnapshotPlan and loreLine, and the callers that consume resolveWorldSnapshot (narrator.js), were not read beyond a short look at formatSnapshotPlan.
- summaryView.js earlierSessionStories, openThreads.js distinctOpenVows/tableVows and whereabouts.js withCardWhereabouts were not traced.
- I did not grep docs/known-issues.md or docs/decisions.md, since no candidate was kept.

### NARP05 — `src/narration/proseVariety.js`, `src/narration/narratorDebug.js`, `src/narration/spotlight.js`, `src/narration/spotlightDefault.js`, `src/narration/thinking.js`, `src/narration/failureReason.js`, `src/narration/closingOfferLine.js`, `src/narration/nativeProgressRoll.js`

Candidates:
- **NARP05.1** ECHOED-QUOTE-DROPS-REAL-LINE (src/narration/proseVariety.js:305) — A narration's closing standalone spoken line is deleted when its words merely appear anywhere in the earlier prose, not only when the line is an actual echo of a quote. → AD04
- **NARP05.2** OFFER-LINE-MATCHES-EMPHASISED-DIALOGUE (src/narration/closingOfferLine.js:31) — Any final italic or bold sentence is read as the closing offer line, including an ordinary emphasised closing sentence, so it is cut from judging and the worn-detail text and read as a move hint. → already recorded by its checker — decisions.md:652 (issue #399 N32) defines the detector as "the closing sentence in emphasis, italic or bold ... a sentence, so an emphasised name or word that ends the prose is none", read only where an offer was given. An emphasised closing sentence such as *Run.* is exactly what that entry says to treat as the offer line. Tests/unit/offerLineOneDetector.test.js pins the line "She says it was *nothing*." as no offer

Traced and found sound:
- selectSpotlight: ordering by id, round-robin pointer and acting-PC skip give the right next PC. The roster comes from getPlayerActors (PC-only) at narrator.js:9026.
- nativeProgressRoll outcome: score > c1 and score > c2 gives strong, weak or miss, matching the rules (progress must beat the dice).
- spotlightDefault: set the setting off first, then write the marker, and run only from the canonical GM at index.js:11278.
- recordNarratorFactBlock matches a capture by responseText and is called from narrator.js:4746, 7713 and 7724, so a producer and consumer exist.
- thinkingOffFor: exact-id regexes avoid the claude-sonnet-5 / claude-sonnet-5-5 prefix clash, and api-proxy.js:80 applies it only when body.thinking is undefined.
- narratorDebug HTML output escapes every interpolated value (escapeHtml).

Decision rows (the reader's):
- src/narration/failureReason.js:35 maps HTTP 403 to 'the Claude API key was refused', but 403 can also be a proxy or permission block, which the file's own ERROR-TEXT-BLAMES-KEY note says it wants to avoid. No recorded decision found.
- src/narration/narratorDebug.js:312 redacts Private Lines only on lines starting '- '. A private line holding a newline puts its continuation text in the GM-only debug card unredacted. GM-only whisper, so low impact, and the card's note says Private Lines are not shown.
- src/narration/spotlightDefault.js:54 gates on game.user.isGM, not isCanonicalGM(). The sole caller (index.js:11273) is already inside isCanonicalGM(), so it is not reachable from a second GM.

Not covered:
- Callers of lengthBudget, wornDetails and keptShowing in narrator.js beatVariety were not traced: how storyNamesOf feeds `names`, and whether the closing offer line is stripped correctly.
- src/index.js native-roll hooks around lines 4383 and 7634 were not read, so the GM and roller ladder and the PC attribution in them are unchecked.
- Model-id thinking forms in thinking.js depend on external API behaviour and were not verified beyond decisions.md.

### PIPE01 — `src/moves/movePipeline.js` 1–1180

Traced and found sound:
- rollMove's try/finally runs postAfterMoveCard on every exit, so queued cards, payoffs and prices post even when rollAndApply throws or the gate refuses the roll.
- Held-result flow: the Pay the Price is deferred through heldPrice, and the held card carries jsonCopy(withoutHiddenRolls(resolution)), so hidden plan rolls do not reach players. If postMoveResult returns no card, the held price is paid at once and held comes back false.
- Roller attribution in rollAndApply: rollerFor() resolves the speaker's actor, and the first-PC fallback goes through getPlayerActors(), which applies isPlayerCharacterActor. Vow, bond, momentum and ability scans all use rollerActor. The vow-finishing branches pass actorId and itemId, with ownOnly for forsake.
- Negative-momentum cancellation: resolveMove is given readMomentumState(rollerActor).value, and rollBondedDevelop uses cancelsActionDie. The cancelled die scores 0 through calcActionScore.
- Next-move +1 claims (consumeNextMoveAdd, consumeNextMoveBonus) are made after the move gate and the clarification dialog, so a refused or gated move does not spend them.
- interpretationForRoll and defaultChoices work on a jsonCopy of the reading and validate each ability key against the offered set. Ability adds and the stat substitution cannot be forged from outside the offer. For a legacy target the label is used instead of an id, which matches what legacyTrackNamed reads.
- readMove returns before any ability scan or rider extraction when the line is no move, unsure or hard-refused. The target-choice paths return before the scans unless gatherChoices is set.

Decision rows (the reader's):
- src/moves/movePipeline.js:1373-1404: Swear an Iron Vow runs its effects at roll time, even when the result is held for Burn, Improve or Keep. The inciting swearSharedVowForAll and the narrateAndPostVowSwearing scene post before the roller chooses, while the Pay the Price and the narration are held. A miss burned to a hit therefore leaves an oath scene already posted. The comment at 1955 shows the Sojourn resolution was deliberately moved to the held path, but nothing records that the scene itself is intentionally posted before the hold.
- src/moves/movePipeline.js:1242-1252: the next-move +1 claims (consumeNextMoveAdd, consumeNextMoveBonus) are persisted before resolveMove and before onDiceRolled. If enrichBondAdds or resolveMove throws, the claimed +1 is spent with no roll. The failure window is narrow and the intent is to avoid double-claiming (issue #342 Z52). I could not find a record of whether a throw after the claim is accepted.
- src/moves/movePipeline.js:1345-1572: every post-roll branch (develop, reach a milestone, swear, forge, finish expedition, finish scene, recommit offers) is gated on game.user.isGM, not isCanonicalGM(). The header says the stages run only on the canonical GM, so this is only reachable on a non-canonical GM if a caller skips the gate. I did not trace the callers.

Not covered:
- Callees were not read: applyOutcomeEffects and postMoveResult (src/index.js), and heldResult.js, resultUpgrade.js and burnMomentum.js. These are the upgrade and keep paths.
- Whether index.js:7792, the upgrade-side copy of the Forge a Bond branch, fully mirrors the pipeline branch for a Burn or Improve that turns a miss into a hit. I saw it exists and looks like a deliberate mirror, but I did not read it.
- resolver.js resolveMove momentum arithmetic and the max/reset rules with impacts were not read.

### PIPE02 — `src/moves/movePipeline.js` 1181–2359

Traced and found sound:
- Held-result path: price held in heldPrice, paid by payPrice only when not held; if the roll card is refused (no moveResultMessage) the held price is paid at 1996-2003 and held=false, so no stranded price
- Hidden rolls: awaitingUpgrade.resolution, moveContext.planRequests and narrationInputFrom all go through withoutHiddenRolls, so GM-only plan rolls do not reach card flags or the round setting
- Forge a Bond weak hit pays full legacy ticks (legacyRewardTicks(rank, 0)), matching the rules table 'weak: as strong but they ask something'
- applyDevelopRelationship upgrade diffing: a Test Your Relationship already developed by the recorded hit returns null (2080), and a bonded Develop upgrade subtracts the recorded plan via developmentAdded; no double-apply found
- recordMove: a refused record is caught via moveRecordRefused and reported with Retry; the Burn/Improve stamp is retried once and then reported; other errors rethrow to the caller's finally
- finishMove skips the Sojourn resolution for a held swear (rolled.held) and leaves it to the held-result keep/upgrade path

Decision rows (the reader's):
- src/moves/movePipeline.js:1242-1252 - the Take a Break 'Move on' +1 and the roller's 'next move' bonus are claimed from the store before resolveMove/onDiceRolled; if anything throws between the claim and the roll (for example resolveAidedAlly at 1256, or onDiceRolled at 1301 refusing the round stamp), the one-shot add is spent with no roll. Could not confirm whether a caller restores the claim, and nothing recorded was found.
- src/moves/movePipeline.js:2012 and 1567-1588 - the recommit offer cards for a Fulfill Your Vow or Forge a Bond miss post immediately, with no upgrade state. This is fine only because progress rolls are never held, burned or improved (comment at 1741-1744). If a progress move could ever carry Burn or Improve, the offer would outlive an upgraded hit.

Not covered:
- Callers of rollMove and its lock/finally handling (outside slice, before line 1181 and in index.js)
- heldResult.js, applyOutcomeEffects, buildBurnState/buildImproveState and persistResolution internals (outside slice, not traced)
- Whether consumeNextMoveAdd/consumeNextMoveBonus claims are restored if something throws between the claim (1242/1249) and the dice (1295)

### PIPE03 — `src/moves/persistResolution.js`, `src/moves/heldResult.js`, `src/moves/heldMoves.js`, `src/moves/nextMoveAdd.js`

Traced and found sound:
- keepHeldResult: claimResultUpgrade then try/finally releaseResultUpgrade covers every exit (no-resolution, claim-refused, narration throw); closeWait happens before payment so no double pay.
- recordEvent and recordLedgerChanges swallow their own errors, so the unguarded recordEvent call at heldResult.js:247 and the in-try recordLedgerChanges at persistResolution.js:153 cannot flip a landed write into a refusal.
- persistResolution meter writes and record write are independent; a refused meter write is noted in meterFailures and does not skip the record; record write is read-merge-write on the campaignState chain with no await between read and set.
- nextMoveAdd consume/grant: claim on store first, working-copy delete only after the write lands; a refused claim adds nothing, so no double +1.
- heldMoves markHeldFor/takeHeldFor: per-message chain with bounded waits, late-landing writes reconciled via _own, clear precedes run so a reload cannot run a move twice.
- applyKeepResultFromRelay checks requesterOwnsActor against the card's roller, not the GM, and falls back to GM-only when the actor is unknown.

Decision rows (the reader's):
- src/moves/persistResolution.js:109-117: an Aid Your Ally hit (beneficiary === 'ally') with no targets.allyActorId (or an unresolvable id) leaves `ally` null, so the ally's momentum is credited to the roller; not recorded as far as I checked, and low confidence it is reachable.

Not covered:
- Callers in index.js/movePipeline.js/resultUpgrade.js were not traced (budget): whether the held resolution stored on the card keeps routePayThePrice, heldPrice and stakes was not verified.
- narrateResolution's own campaignState persistence (workingState() read at heldResult.js:214) was not checked for lost-update races with concurrent writes.

### PIPE04 — `src/moves/resultUpgrade.js` 1–1051

Candidates:
- **PIPE04.1** UPGRADE-STEP-RECORD-DROPS-VIGNETTE-ID (src/moves/resultUpgrade.js:552) — The GMs' Retry of a refused tension-clock rewind loses the trigger vignette id, so a hidden plan's clock is not put back and its vignette is not struck by id. → AD66
- **PIPE04.2** BURN-REVERT-SKIPS-ALLY-MOMENTUM-REFUND (src/moves/resultUpgrade.js:816) — A burn skips the refund of every PC's momentum loss on the price receipt, although only the burner's momentum is reset. → refuted by its checker — No real producer puts a momentum receipt on a PC other than the roller. ptpMeterReceipts (src/index.js:9218-9246) emits a momentum receipt only for `landed.move` lose_momentum, or for a harm, stress, companion or vehicle overflow. Each carries `actorId: landed.actorId`, which dispatchPayThePriceSufferRoute sets to the PC whose move missed (src/index.js:9543-9546). That PC is the burner, and the burn resets that PC's 

Traced and found sound:
- claimUpgradeCard writes `consumed` before any effect and returns false on a refusal. It does not throw.
- openRecordedUpgrades and closeRoundCard only set flags the card does not already have and never throw.
- applyUpgradeStep puts every refused or thrown step on `failures` with its reason. `res.ok` is checked.
- The unprepared step clears the mark first and then gives back momentum. A refused clear stays owed with its momentumBack (UNPREPARED-RETRY-NO-MOMENTUM).
- forgetRevertedPrice runs on the canonical GM only, inside serialiseCampaignStateWrite, on a copy of the stored state. It does not revert a concurrent campaignState write.
- retryUpgradeStep checks that the PC is a player character through isPlayerCharacterActor before a meters, choiceCard or assetTrack retry. It marks a deleted actor `final`.
- revertPayThePrice reports the unwound clock and vow-clock lines only after the write lands. Owed vow copies are excluded per vowId.

Decision rows (the reader's):
- src/moves/resultUpgrade.js:563-564 (upgradeStepRecord): the retried `meters` and `assetTrack` steps drop `res` (the cause for the session record) and `quietNote`, so a Retry's write carries no resolution cause. The write still lands. This is cosmetic at most, and it is not recorded as deliberate.

Not covered:
- Lines 1055 to 2102 of resultUpgrade.js, which belong to other readers.
- The callers of claimUpgradeCard and the Burn and Improve handlers, which decide whether a double press on the card can claim twice. I did not trace the atomicity of the `consumed` check against the `message.update`.
- The suffer routes' receipt shapes (sufferExecutor and ptpMeterReceipts), so I could not confirm whether an ally momentum receipt exists.

### PIPE05 — `src/moves/resultUpgrade.js` 1052–2102

Traced and found sound:
- retractSupersededNarrations: canonical-GM gated; retracts on the caller's working copy before the stored-ledger early return; persists a copy of the stored state through persistSceneLedgerFields. recordNarrationsRemoved cannot throw for by='superseded', so it cannot skip the ledger retraction.
- undoSupersededPlans: the plan undo and the clock undo each sit in their own try/catch, so one failing does not skip the other.
- supersedeTriggerVignettes, strikeTriggerVignetteCards: canonical-GM gated, card.update errors caught per card, and the in-flight vignette case defers through noteRewindDuringVignette.
- closeUpgradesForChoice, reopenUpgradesForUndoneChoice, closeUpgradesForLaterMove, laterMoveFollows: all keyed on the roller's actorId from the card flags, not on game.user.character. keepHeldResultForChoice has a .catch, so the keep promise never rejects.
- retireOutcomeChoiceCards, keepPriceCard, reconcileChoices: cards with a pick or resolved flag are left alone, and the kept price cards are marked upgraded.
- momentumShares, upgradeAllyId, payAllyMomentum: allyId is null when it equals the roller, a gone or non-PC ally is skipped via isPlayerCharacterActor, and nothing is credited to the roller.
- effectsNoteHtml escapes applied and notApplied through escapeHtml. retireChoiceCard and supersededVignetteContent build HTML only from static strings plus existing card content.

Not covered:
- I did not read callers of applyUpgradeStep, keepHeldResultForChoice, reopenSufferCard or the worldJournal undo functions. They sit outside this slice.
- I did not check the arithmetic of 'less what the recorded hit already paid' in the ally momentum caller, because the subtraction happens outside this slice.

### PIPE06 — `src/moves/improveResult.js`, `src/moves/burnMomentum.js`

Candidates:
- **PIPE06.1** IMPROVE-FULL-CLOCK-FREE (src/moves/improveResult.js:130) — An improve-the-result ability whose per-ability clock is already full is still offered and applies the strong hit for free. → a decision, not a defect by its checker — The code path is real (src/moves/improveResult.js:130-131 never reads clockTicks, and :475 clamps), but whether a full per-ability clock should block the ability depends on the asset's printed text. That text is not in the repo (no asset data under vendor/ or docs/rules-reference), and nothing in decisions.md or known-issues.md covers a full improve clock. The "Post-roll improve" decision at decisions.md:9961-9982 sa

Traced and found sound:
- applyBurnFromRelay and applyImproveFromRelay: claimResultUpgrade is taken only after all the awaits, and releaseResultUpgrade runs in a finally. consumed is re-read in handleBurnClick and handleImproveClick, so two clicks cannot double-apply.
- The burn and improve exclusion goes through resultUpgradeBlocker (other.consumed means already-upgraded), checked at render and again at press by pressBlocker.
- Credit the roller: both handlers resolve the actor from the card's actorId through getActor, with no first-PC fallback. A deleted PC returns no-actor and applies nothing.
- Aid Your Ally: burn and improve both split momentum with momentumShares (roller and ally), and the ally difference is paid through payAllyMomentum.
- Burn arithmetic: burnableMomentum takes the pre-move momentum (live value minus the outcome's momentum change plus what the price took, plus the price's clamped momentum) and clamps it to min and max. A kept price comes off the reset value (burnMeterChanges).

Decision rows (the reader's):
- src/moves/burnMomentum.js:716 applyMomentumBurn is called with momentum.impactCount read before revertPayThePrice (:744), so it is the pre-revert count. Only .outcome and .isMatch are used afterwards, and the reset is re-read at :749, so this looks harmless and I am not sure it matters.
- src/moves/burnMomentum.js:749-766 momentum is read at :705 before revertPayThePrice, and the burn delta is target minus that stale live value. If a revert ever refunded momentum, the burn would land at the wrong value. The code comment says 'A burn refunds no momentum', but I did not verify that revertPayThePrice never touches momentum, for example by re-raising the maximum and restoring a clamp.
- src/moves/improveResult.js:466 and :475 When the ability has no clock or it cannot be resolved, the result is still improved and the cost is left to a card note for the player to apply. The header comment calls this deliberate, but decisions.md has no row for the case where the clock write itself fails (:482), which also upgrades the result for free.
- src/moves/burnMomentum.js:969 buildSupersededNarrationContent uses a non-greedy /<div class="sf-narration-prose">([\s\S]*?)<\/div>/. If narration prose ever contains a nested div, only the part up to the first inner closing div is struck through. I did not check how narrator cards render the prose.

Not covered:
- resultUpgrade.js functions (claimUpgradeCard, revertPayThePrice, reconcileChoices, applyUpgradedOutcomeEffects, renarrateUpgrade, payAllyMomentum, upgradeAllyId) and resolver.js (canBurnMomentum, applyMomentumBurn, upgradedConsequences) were not read. Negative-momentum handling and impact-reduced reset arithmetic live there.
- The pipeline callers of buildBurnState and buildImproveState and the originalApplied stamp in index.js and the held-result code were not traced.
- Whether the stale deepClone of campaignState (burnMomentum.js:795, improveResult.js:416) reverts a concurrent write depends on what applyEffects and renarrateUpgrade write back. I did not trace it.

### READ01 — `src/moves/resolver.js` 1–1163

Traced and found sound:
- calcOutcome / calcProgressOutcome: ties go to the challenge dice, a match is c1===c2, and progress boxes are floor(ticks/4). Both match the rules.
- calcActionScore caps the score at 10, and cancelsActionDie only fires when momentum is below 0 and the die equals -momentum.
- canBurnMomentum compares outcome ranks, rejects progress moves and momentum <= 0, and handles weakHitAsMiss. applyMomentumBurn resets momentum to 2/1/0 by impact count, per the rules. Its production callers are burnMomentum.js:406 and burnMomentum.js:716.
- The combat entries (Strike, Clash, Enter the Fray, Gain Ground, React Under Fire, Take Decisive Action, Battle) match playkit lines 123-136. That covers Clash's weak hit marking progress once and Strike's marking it twice.
- Gather Information, Check Your Gear, Set a Course, Make a Discovery, Confront Chaos and the Explore a Waypoint outcomes match playkit lines 86-118.
- The aidYourAllyConsequences / upgradedConsequences pair routes a fight Aid as Gain Ground and keeps the aidAs tag across an upgrade.
- The suffer moves (Endure Harm, Endure Stress, Withstand Damage, Companion Takes a Hit) have enumerated prompts with requires and atZeroChoice. The Heal and Hearten weak hits chain the recovery then the cost through withCost.

Decision rows (the reader's):
- src/moves/resolver.js:945-950 face_defeat sets endCombat:true on every call, while the play kit (playkit line 135) says the fight continues if objectives remain. decisions.md around lines 10085 and 8732 appears to record Face Defeat closing the track, so this is probably deliberate. I did not read those rows in full.
- src/moves/resolver.js:438-451 begin_a_session and end_a_session grant +1 momentum unconditionally. The comments say it is optional, on the vignette or on noting a focus. Nothing I read gates it on the player taking that option, and contracts/table.js marks both moves 'table' (they may never reach the resolver).

Not covered:
- I read only the consequence handlers. Callers that apply these flags (index.js applyOutcomeEffects, sufferExecutor) are outside the slice.
- I did not check the begin_a_session / end_a_session handlers (lines 438-451) for a reachable production path. They give an unconditional momentumChange of 1, but contracts/table.js gates both moves as 'table', so they are probably not resolved through the resolver.

### READ02 — `src/moves/resolver.js` 1164–2326

Traced and found sound:
- Heal, Hearten, Resupply and Repair outcome text and weak-hit costs match the play-kit table (docs/rules-reference/playkit-rules-and-coverage.md lines 162-165). The unprepared and !unprepared gates on Resupply are present on both the strong-hit and weak-hit paths.
- resolveMove: a progress move reads the ticks from statValue, an action move uses calcActionScore with the cancelled action die as 0, and a move with no roll gets a null outcome. The Take Decisive Action bad-spot downgrade follows the play kit.
- rollChoicePrice, withChoicePrice, priceChoiceOf and settlePriceChoice: the stated price takes priority and is not rolled, a failed roll returns null, and the declined status strips the price, new-enemy and delayed-price seed lines.
- withoutHiddenRolls blanks the oracleSeeds of every skeletonRequests entry, but withHiddenRolls re-rolls only expedition requests. The only producer that puts requests into the stored skeletonRequests is index.js:2903, and it adds expedition requests only. Vow plan requests are built by narrator.js at narration time, so no vow plan seeds are lost.
- buildOracleSeeds is wrapped in a try/catch, and every table roll goes through safeRoll or safeRollPaired, which return null on failure. A failed roll adds no seed line instead of throwing. Where the pipeline rolls the price or cost itself (routePayThePrice, rollDecisiveActionCost), no second roll happens here.
- buildLoremasterContext handles rollKind none, a cancelled action die, a burned momentum, an improved result and a progress move, and it tolerates challengeDice that is missing or the wrong length.

Decision rows (the reader's):
- src/moves/resolver.js:1413-1420 — a weak hit that the taken Hoverbike add counts as a miss is turned into a miss after the Take Decisive Action bad-spot downgrade, so the two cannot stack. The order looks deliberate, but I found no decisions.md row that records it.
- src/moves/resolver.js:1364-1366 — rollKind trusts interpretation.rollKind === "action" for any non-progress move. The interpretation object is produced by the enrichment step, not directly by model JSON, so I did not report it. I did not trace the enrichment that sets it.

Not covered:
- calcProgressOutcome and calcActionScore (the cap of 10, tick-to-box conversion) and mapConsequences dispatch live outside this slice. I did not verify what a progress move does when statValue is undefined, because enrichProgressTicks runs upstream.
- The suffer-prompt option fields (chain, requires, route, mark) are executed in other files. I did not verify that each consumer handles every field used in this slice.

### READ03 — `src/moves/interpreter.js`, `src/moves/reader.js`, `src/moves/readerSituation.js`, `src/moves/readerCatalogue.js`, `src/moves/situation.js`

Candidates:
- **READ03.1** ROLL-NULL-REPLY-FALLBACK-FACE-DANGER (src/moves/interpreter.js:140) — A roll the player asked for, answered by the model with move null, becomes a low-confidence Face Danger +wits labelled 'API response could not be parsed'. → AD33
- **READ03.2** EXPECTED-SLUG-UNKNOWN-SILENTLY-OPEN (src/moves/interpreter.js:132) — A card-chosen move whose slug is not in MOVES is silently read in open mode, so the model picks any move or none. → refuted by its checker — The only production caller of interpretMove with expectedMoveSlug is readStat at src/moves/movePipeline.js:450. It is reached only via enrichForcedMoveStat (src/moves/statEnrichment.js:558-559) and readForcedTravelDestination (src/moves/travel.js:133). enrichForcedMoveStat returns early before calling interpret unless MOVES[moveId].stat is non-empty, so a slug MOVES does not know never reaches interpretMove. travelDe

Traced and found sound:
- parseReading holds stat to the move's list (chosen always, Chaotic excepted) and nulls it for progress and no-roll moves
- parseReading takes numbers (statValue, adds, progressTicks) as 0 from the module, never from the model
- expeditionRank and combatRank are free text in the reader, but their consumers (expedition.js:123 normalizeExpeditionRank, combat.js:137 normalizeCombatRank) normalise them
- The position remap is applied to a non-chosen move before the stat check and the stakes, and Heal's situation is whitelisted (case-sensitive)
- readLine never throws, and its single retry is only on a rate limit
- Forsake Your Vow completes the vow Item (movePipeline.js:1709-1712), so readSituation's !completed filter excludes forsaken vows from the SITUATION
- readSituation and readMoveSituation exclude NPC cards through isPlayerCharacterActor, and the party comes from getPlayerActors()
- listOpenProgressTracks and readTracks both drop completed tracks

Decision rows (the reader's):
- src/moves/reader.js:132-135 positionTwinSaid: if the reply picked Clash in a bad spot and the line says 'strike' anywhere ('I strike the console'), the card is marked rerouted 'Strike becomes Clash' although nothing was remapped. This looks cosmetic and is probably deliberate (issue #397 Code fix 2).
- src/moves/reader.js:581 healSituation is matched case-sensitively against the reply while the other words are lower-cased, so 'Self' gives a null healSituation. Mild.
- src/moves/interpreter.js:236 the fallback reading takes Face Danger +wits, the first listed stat for a chosen move, and the confirm dialog is the only guard. This is documented in a comment as deliberate.

Not covered:
- src/moves/resolver.js, which the slice description mentions but does not include. The outcome table, meter changes, progress marks, legacy and suffer routing were not checked against the playkit rules.
- src/pacing/readAndRoute.js, contracts/available.js and gate.js (callers and callees of the slice)
- I did not grep docs/known-issues.md or docs/decisions.md. The recorded field is therefore 'not checked' for both candidates.
- I did not check whether combat.js combatPositionFor and situation.js positionFor give the same position.

### READ04 — `src/moves/stakes.js`, `src/moves/offerLine.js`, `src/moves/statEnrichment.js`

Traced and found sound:
- normaliseStakes: model JSON is validated (known suffer move via Object.hasOwn, amount clamped 1-3, miss line required, target only kept for targeted suffer moves); reader.js:583 is the only producer and always runs it, then withPriceSource.
- Stated target resolution: resolveStatedSufferTarget and nameStatedSufferTarget and statedTargetLands agree, and matching is by namedOnce against the roller's own assets, so there is no cross-character leak.
- PICK_HIGHER_OF (Endure Harm: health/iron; Endure Stress: spirit/heart) and Heal self-mend PICK_LOWER_OF (iron/wits) match the move text, and a Confirm-dialog stat substitution stands.
- enrichProgressTicks: score falls to 0 when a source resolves nothing, so the model's statValue is never trusted; a bonded Forge a Bond resolves 0; a cleared legacy track scores 40 ticks; legacy ticks are clamped 0-40.
- enrichBondAdds: Test Your Relationship +1 bonded; Swear an Iron Vow +1 to a connection and +2 for a bond; the add is credited only when the roller holds the bond Item.
- lineOf trusts offerLine only from a GM-authored message with the fromOffer flag. offerRollContent escapes the move name.

Decision rows (the reader's):
- src/moves/statEnrichment.js:559 enrichForcedMoveStat returns before reading the line when PICK_HIGHER_OF[moveId] is set, so a forced Endure Harm or Endure Stress (suffer-card resist buttons) never gets stakes read. This is probably deliberate, because a suffer move's miss pays no stated price. It is not recorded as far as this slice shows, and I did not grep decisions.md.
- src/moves/statEnrichment.js:132-133 a self-mend Heal on a tie picks iron (a), which has the same value as wits, so the result is unaffected. No defect, noted only because statUsed shown on the card could differ from the player's expectation.

Not covered:
- Callers in movePipeline.js, reader.js and resolver.js were not traced beyond the grep for normaliseStakes and enrichForcedMoveStat. The resolver's outcome table and meter changes were out of this slice.
- wholeWordPattern in relevanceResolver.js was assumed to escape regex metacharacters in names. I did not verify it.
- docs/known-issues.md and docs/decisions.md were not grepped, because no candidates were kept.

### READ05 — `src/moves/abilityScanner.js`, `src/moves/mischief.js`

Traced and found sound:
- Haiku reply parsing (topLevelObjects, parseHaikuResponse): invalid chunks are skipped, keys are de-duplicated, and statReplacement is checked against SUBSTITUTABLE_STATS.
- Haiku call failure (haikuFallback, lines 311-315): returns [] and logs a warning. It never picks an ability, and movePipeline.js:647 also catches the scan failing.
- Add extraction (addFor, firstAddIn): the add is capped at 1-5, 'next'-roll adds are skipped, outcome sentences of the move's own trigger are skipped, and value adds resolve from the roller's stats or the asset's own track.
- Scene-challenge variants and Aid Your Ally resolve to the ordinary move through assetMatchMove (sceneChallenge.js:106-115), so the move-name match is consistent between the structured pass, the Haiku prompt, and add and stat extraction.
- mischief.js framing and asides: the only production callers are reader.js:386 (narration is the player's line text) and movePipeline.js:532. The output is flavour or prompt text only, with no rules effect.

Decision rows (the reader's):
- src/moves/abilityScanner.js:501-509: when any ability is linked to the move by an @Compendium link, the Haiku pass is skipped entirely. An unlinked general-trigger ability (not a companion trigger) is then never offered for that move. The comment block at 493-497 suggests this is known, but I found no decisions.md entry.
- src/moves/abilityScanner.js:329 and 604: Haiku's statReplacement is trusted when it is in the whitelist, with no check that the ability text supports it. For example, 'integrity' can be returned for an ability that holds no vehicle track. The roll's behaviour then depends on statEnrichment, which I did not read.
- src/moves/mischief.js:292: the chaotic aside regex /talk|ask|convince|persuade/ matches 'task', 'mask' and similar words. The effect is flavour text only.

Not covered:
- I did not trace actorBridge readers (readCompanionHealth, readAssetIntegrity, listCompanionAssets) or consequenceRiders.settlePreRollChoices.
- I did not check whether mischief.js getMoveCategory covers every move id the reader can emit.
- I did not grep decisions.md or known-issues.md, because no candidate was kept.

### READ06 — `src/pacing/readAndRoute.js`, `src/pacing/router.js`, `src/pacing/telemetry.js`, `src/pacing/dials.js`

Candidates:
- **READ06.1** PACING-TELEMETRY-ISGM-NOT-CANONICAL (src/pacing/telemetry.js:49) — Pacing-decision and Narrator-Usage telemetry pages are written by every GM client, so a two-GM table loses or splits rows, unlike the Consistency page, which was fixed to use the canonical GM. → refuted by its checker — The pacing and narration callers are already single-emitter on the canonical GM upstream (src/index.js:978 `if (!isCanonicalGM()) return;` before routePacedInput/narrateLineWithoutMove), so a second GM client never reaches writePacingDecision or the narrator-usage writer on the real paths. The telemetry-level isGM gate is not where single-emission is enforced. The only non-canonical-GM caller I found is prewarmNarrat

Traced and found sound:
- routeReading rows 1-8: the blocked, gate-instead, fellow-PC, fight, asked, no-roll, dial band and demotion order matches its documented table. Row 8 only demotes.
- effectiveDial: handles NaN, rounds, and clamps to 0-10; an unknown category gives 0, which is the low band, and nothing worse.
- readAs: with a null interpretation it returns {...reading, moveId}, and movePipeline.js:767 requires reading.interpretation, so that case falls back to a re-read instead of a half-built reading.
- Telemetry HTML rendering escapes player text, move and category with escapeHtml in renderHtml, renderConsistencyHtml and renderUsageHtml.
- appendEntry copies the stored array before appending and caps it at 200, so a refused write does not leave this client's page changed.
- decidePacing's !roll and master-switch early returns happen before any density or telemetry write, and forceNextAsMove is spent only under the move lock.

Decision rows (the reader's):
- src/pacing/readAndRoute.js:229-235 a failed reading returns runMove:true with moveId null, so the move reader re-reads the line and a model failure still leads to a roll. The header comment calls this deliberate (D13) and nothing in decisions.md that I grepped contradicts it. It does count a MOVE in the density window.
- src/pacing/readAndRoute.js:159 and 163: when a fight is open, a line routes to roll even for a move with no roll (a Reach a Milestone-type move), because row 4 comes before row 6. The comment says 'a fight never hedges', but the effect on no-roll moves is not recorded.
- src/pacing/router.js:436 consumeForceMove and :541 persistPacing gate on game.user.isGM, not isCanonicalGM(). Both do a read-modify-write on the chain, so this is low risk, and I did not find it recorded.

Not covered:
- Callee modules (reader.js, gate.js, readerSituation.js, situation.js, narrator.js narratePacedInput) were outside this slice and were not read.
- Whether a second GM client actually runs the pacing path was not traced.

### CONT01 — `src/moves/contracts/obligations.js`

Candidates:
- **CONT01.1** OWNSHOT-READS-ANOTHERS-SHOT (src/moves/contracts/obligations.js:925) — ownShotIn takes a foe's shot or blow written after the player's "I" for the player's own, so the narration is told to fire the player's guns. → AD03
- **CONT01.2** STATE-NAMEDIN-GENERIC-WORD (src/moves/contracts/obligations.js:882) — namedIn treats any 3-or-more-letter word of a connection's name as naming it, so a connection called "The Broker" or "Old Vey" counts as touched by any line containing "the" or "old". → AD17

Traced and found sound:
- resultObligations -> mendResultLines: R1 and R2 mends swap the stakes line and insert [spend] after it; SPEND_EFFECTS lookup is null-safe.
- unansweredCardsFor: wraps card reads in try/catch, never throws, and drops the pick-later cards (priceChoice skip) correctly.
- markChosenCostsTold: the optional chain `message?.update?.(...).catch(...)` short-circuits as a whole on a missing message, so no TypeError.
- fightOfferOf: returns null on thresholdTaken 'fray', 'declined' on 'wayOut', 'offered' otherwise, and only for enter_the_fray.
- obligationsFor mode gating: journey moves skip [here] and [whereabouts], arrival only on hit of set_a_course or finish_an_expedition, and every contract `obliges` token in table.js (vow, milestone, recommit, fight, foe) has a consumer in resultObligations.

Decision rows (the reader's):
- src/moves/contracts/obligations.js:1222 TRAVEL_WORDS lacks common travel verbs (leave, depart, dock, approach, warp, walk, board), so a Set a Course hit from "I leave for Hollow Spire" gets TELL [journey] "THE JOURNEY WAS NOT ASKED FOR IN WORDS". The check class is logged, so it is advisory only; no record found of whether the list is deliberately narrow.
- src/moves/contracts/obligations.js:1145 markChosenCostsTold gates on game.user.isGM === true while its doc comment says canonical GM. The stamp is idempotent per narration id, so two GMs would at worst write the same value; not recorded as deliberate.
- src/moves/contracts/obligations.js:1114 choicesChosenSince returns any roller's unannounced picks, naming who in the line (documented "any roller's"). It looks deliberate for solo play, and the table-play variant is not recorded in decisions.md as far as I grepped.

Not covered:
- Callers (narrator.js vowPlanOwedFor, settlePriceChoice, situation snapshot timing for Forge a Bond's [state] 'no bond is forged' fact) and blockCheck.js instructionFaults were not read.
- checks.js held-checks for these kinds were not read, so the claim that kinds have matching checks is untested.

### CONT02 — `src/moves/contracts/checks.js`

Candidates:
- **CONT02.1** UNSAID-QUOTE-SPLIT-BEFORE-BLANK (src/moves/contracts/checks.js:542) — [unsaid] splits the prose into sentences before blanking quoted speech, so a quote of two or more sentences by another character is not blanked and an NPC's "you tell/say ..." is read as the PC speaking, re-asking a clean narration. → AD28

Traced and found sound:
- certainViolations/CERTAIN_CHECKS: the 11 obligations.js rows with check "certain" (quote, match, sheet, apparatus, unsaid, arrival, here, answered, person, cutaway, material) each have an entry in CERTAIN_CHECKS, and no entry lacks a row.
- FLOOR_CHECKS: the 7 floor rows (letgo, chosen, chosen-since, vow, clue, culprit, escalation) each have a check, and floorViolations dispatches reask versus logged by action.
- narrateKeepingObligations: a throwing or prose-less re-ask keeps the first draft, a redraft that adds a certain breach is not posted, and the judge runs at most once. The judge's timeout is cancelled with an AbortController (apiPost accepts signal) and its timer is cleared in a finally.
- hereViolations/arrival: `arrival` passes places: [] so only the present-person reading runs, which matches its comment. A remote entry exempts a person, and `away from`/`bound for` frame wording is exempted.
- personViolations and toldSentences blank quoted speech over the whole text before splitting, and escape names with escapeRe. placeIn escapes place names.
- MULTIWORD_MOVE_NAMES is built at module load through moveDisplayName, which falls back to a title-cased id for ids with no i18n key, so a move id with no key does not throw.

Decision rows (the reader's):
- src/moves/contracts/checks.js:86 METER_TERM flags a capitalised Health/Spirit/Supply/Momentum after a lowercase word and a space, so a ship or place name such as "the Spirit of Aldebaran" re-asks the narration as table apparatus. It is narrow, re-asks only once, and is not recorded.
- src/moves/contracts/checks.js:112 DRAFT_TALK matches `the player` and `can be read as` anywhere in the prose, so ordinary prose such as "the player piano" is re-asked as the narration talking about its own drafting. The comment says it was measured on 823 narrations, so this is probably accepted.
- src/moves/contracts/checks.js:469 and 505 NOT_AT treats `off`, `past` and `outside` before the recorded place as moving the cutaway scene away from it. "a cargo bay off Hollow Spire" with nothing after the name gets a [cutaway] violation, while "off the Hollow Spire docks" is exempted. This is deliberate for part-of-place names, but it is unclear whether the bare form is accepted.
- src/moves/contracts/checks.js:340 WOUND_TOLD includes `a burn` and `the burn`, so "the burn pushes you into your seat" (a thruster burn) counts as a wound told on a refused Heal's [premise] "no wound is marked".
- src/moves/contracts/checks.js:517 SPEECH_TOLD and SPEECH_QUOTED match only the present-tense verb forms ("you say", not "you said" or "you told"), so a past-tense narration of a button-made move never trips [unsaid]. I am assuming narrations are in the present tense; it is not recorded.

Not covered:
- Callers that build the obligation lines and their context (the `o` payloads for here, material, answered and cutaway) are outside this slice.
- oracleTelling.js placeWordsOf/atPlaceIn, nameMatch.js personSaidIn, sidecarParser.extractSidecar and tellingWords.tellingStems were not read.
- I did not check whether the localizeMove result at module load differs by language when i18n is not yet ready (MULTIWORD_MOVE_NAMES is computed at import time).

### CONT03 — `src/moves/contracts/predicates.js`, `src/moves/contracts/table.js`, `src/moves/contracts/pressGate.js`, `src/moves/contracts/blockCheck.js`, `src/moves/contracts/gate.js`, `src/moves/contracts/available.js`

Candidates:
- **CONT03.1** NOT-AT-A-PC-FIRSTNAME-NPC (src/moves/contracts/predicates.js:451) — A Compel or Make a Connection aimed at an NPC who shares a first or last name with a fellow PC is refused as 'spoken to a fellow player character' (hard, no override). → AD18

Traced and found sound:
- gate.js checkMove: the reroute pair (strike to clash, gain_ground to react_under_fire) is re-checked once against the twin's own contract, and the one-step limit holds. Soft preconditions are skipped while a fight is open, the reader-settled skip honours readAsNoMove, and a test that throws holds.
- table.js row ids versus schemas MOVES keys, checked by running both: every MOVES id has a row. The only extra row is begin_the_scene, which the header documents.
- pressGate.gatePress: fails open when the situation cannot be read, and the GM override is passed only for soft failures. tellGms HTML-escapes the note, and the same read and check back both press and offerable.
- Heal patient flow: gateReadingOf sets patient.self for the self and treated situations, so a self-heal at full health is not excused by a hurt ally. A companion patient reads only the roller's companions.
- blockCheck R1 and R2: R2 fires only for repair hits, and narrator.js and obligations.js both consume SPEND_EFFECTS, so the producer has consumers. Sojourn is correctly absent, since the playkit's Sojourn spends no points. R1 acts only when the outcome's consequences are known.
- available.js availableMoves and formatAvailableMoves: run at the offer stage with an empty line, so NOT_AT_A_PC is not misapplied. Reroutes surface as `instead`.

Decision rows (the reader's):
- src/moves/contracts/predicates.js:396-407: NOT_YET_THEIR_CONNECTION refuses (soft) a Make a Connection with an existing connection, though the move trigger reads 'or give focus to an existing relationship'. This looks deliberate, since the soft refusal offers Develop Your Relationship, but I found no decisions.md row for it.
- src/moves/contracts/predicates.js:322: Fulfill Your Vow (own=false) accepts a vow id that belongs to a crewmate (anyVowById searches the party) even when the roller holds their own open vows, where the rules say you fulfil your own. This may be intended for shared vows (the `shared` flag), and I did not trace who is paid.
- src/moves/contracts/gate.js:86: every soft precondition, including ROOM_ON_VOW and the recovery checks, is skipped while any fight is open. That holds even when the roller is in no fight, such as a Heal at full health made mid-fight by another PC. The header says it is deliberate, but it is unrecorded for the multi-PC case.

Not covered:
- The callers' handling of a refusal: refusePress in gmRelay.js, and the sheetRoll hook in index.js that decides whether the GMs are told once or once per GM client. gatePress/tellGms has no canonical-GM gate of its own.
- situation.js readRoller and readMoveSituation were read only where they feed the predicates (lines 205-395). The party read with own:false leaves companions and vehicles null, which I treated as unknown.
- obligations.js and the narrator's consumers of the premise/never text were not read.
- Whether the connection picker's targetId can be a host Actor id missing from `people` (hostOf), which would make THEIR_CONNECTION hard-refuse a genuine connection. I did not trace it.

### CONT04 — `src/moves/consequenceRiders.js`, `src/moves/riderDialog.js`, `src/moves/rewards.js`

Traced and found sound:
- Rider extraction: the reply is parsed through topLevelObjects, entries are matched by key, and a duplicate ability key is skipped. A malformed or empty reply gives [] and the caller falls back to surfacing the ability text.
- applyMeterRiders / writeCharacterMeters: deltas are summed per meter. An unprepared supply loss is redirected to the suffer picker and written as 0. markUnprepared runs only when the write's supply delta is negative and the supply is then 0. Ship integrity goes through changeIntegrity, so a battered vehicle refuses a rise.
- settlePreRollChoices / dropUncheckedRiders: a taken pre-roll choice un-groups the chosen option's riders and drops the others. An untaken choice drops its own option, and a rider that names no option is kept. With no appliedKeys array every rider stands.
- riderDialog groupPromptedRiders and readSelection: groups are keyed by `key` plus `choiceGroup`, and radio and track names are indexed consistently. A closed or failed dialog resolves to `{apply: [], progress: []}` inside try/catch, so there is no stall.
- rewards.js: shortenAtWord stays within 120 characters. planRewardGrant scales supply and momentum with the hit and gives other forms a string on a weak hit. legacyRewardLine uses legacyRewardTicks(rank, 0) for a strong hit and (rank, 1) for a weak hit, which matches the play-kit rule 'weak: reward one rank lower'. Reward HTML is escaped.

Decision rows (the reader's):
- src/moves/riderDialog.js:94 pre-checks the first option of every 'choose one' radio group (`oi === 0 ? " checked" : ""`), so pressing Apply without touching the form takes the first option's effect. 'Neither' exists but is not the default. Possibly deliberate, but nothing I saw records it.
- src/moves/consequenceRiders.js:87 `optional: !!raw.optional` is applied after normaliseRider's own validation. A string 'false' from the model would be truthy, which makes the rider optional (prompted) rather than automatic. That is the safe direction, so it is probably harmless.
- src/moves/consequenceRiders.js:80 allows a negative `progress` rider (only `amount === 0` and `|amount| > 5` are rejected). The progress path then marks it as a positive mark, assuming the caller ignores the sign. I did not trace the caller, since it is outside my slice.

Not covered:
- The contracts layer (gate.js, pressGate.js, blockCheck.js and the contract rows) is not in this slice, so none of the contract, precondition, obligation or check defect classes could be examined.
- The callers of applyMeterRiders, promptRiders, proposeRewards and planRewardGrant were not traced, including GM gating, the credited actor and the progress-mark path.
- I did not check the Sojourn or Repair point-spending arithmetic, since it is not in this slice.

### CONT05 — `src/moves/sojournNeed.js`, `src/moves/repair.js`

Candidates:
- **CONT05.1** REPAIR-ZERO-SPEND-BURNS-POINTS (src/moves/repair.js:338) — Pressing Apply on a Repair card's dialog with nothing allocated (or with the vehicle spends that cannot land) stamps the card repairSpent, so the roll's points are gone and the button disappears. → AD15
- **CONT05.2** REPAIR-DOUBLE-APPLY-NO-SPENT-CHECK (src/moves/repair.js:289) — The GM-side handler never checks whether the source card is already repairSpent, so one roll's points can be applied twice (integrity and supply paid twice). → AD51
- **CONT05.3** REPAIR-OUTCOME-SITUATION-CLIENT-ASSERTED (src/moves/repair.js:253) — A relayed repair.apply takes situation and outcome from the payload, so a card for a weak hit can be spent as a strong facility repair, and a miss earns no card but !repair can still award points. → dropped by the lead — decision row - the dialog offers the Outcome select by design; whether the GM side should cross-check it against the card is the maintainer's call

Traced and found sound:
- Sojourn need card claim: resolved flag claimed first, inFlight set released in finally in both applySojournNeedFromRelay and resolveNeedsAnsweredByVow
- Sojourn need press: actor taken from card actorId with isPlayerCharacterActor and requesterOwnsActor, so no NPC card or GM-credit mix-up
- Repair supply trade: paid before any repair, refunded on partial debit, unprepared marked after payment, owner checked against the requester
- Repair vehicle spends: clear battered before integrity, battered read from the canonical native debility
- normaliseAllocation re-clamps every count and re-derives earned from the table; points table matches the rulebook (5/3, 3/1, 2/0, trade max 3, costs 2/2/1/1/3/2)

Decision rows (the reader's):
- src/moves/sojournNeed.js:456 / 348: the 'It is done' press resolves the Sojourn as a strong hit on the player's word with no proof, and works even while an unsworn vow is on the sheet (the header says it is deliberate: 'the player's word, no proof'), but the vow-on-sheet-then-done path leaves a vow whose later swear resolves nothing; no decision row says that is intended.
- src/moves/repair.js:324: companion +health spends are advisory only ('apply manually'), yet they still consume points and count toward the card being stamped spent.

Not covered:
- actorBridge readNeedVow/needCardIdsOfVow/markNeedVowSwearTold internals
- gate.js/pressGate.js/blockCheck.js contract rows for repair and sojourn
- resolver.js mapConsequences output for sojourn strong_hit
- gmRelay requestGmAction dedupe and recordChoice behaviour for repair.apply

### SUFF01 — `src/moves/sufferCard.js`, `src/clocks/payThePriceClocks.js`

Candidates:
- **SUFF01.1** SUFFER-MULTIANY-REOPEN-KEEPS-PICK (src/moves/sufferCard.js:869) — When a pick of a multi-pick "any" card (two suffer moves) is handed back (no follow-up card could be posted), the pick still counts as made, so the player pays one suffer move fewer than the rules owe. → AD56

Traced and found sound:
- applySufferPickFromRelay: checks run in order: card exists, resolved or in-flight guard, upgrade supersede, card actor by id, offered pick, requesterOwnsActor, then a try/finally that releases _picksInFlight.
- handleSufferPick: the card is claimed (resolved stamp) before any effect, and a refused claim applies nothing.
- runSufferResolution catches per-call throws and returns ok:false/refused, so a throw cannot leave the card claimed with an unreported failure; reportRefusedCalls posts a retry card.
- advanceClocksOnPayThePrice: the vignette in-flight counter is decremented in a finally, and the resolve() in the outer finally settles the _triggerVignettes promise.
- triggerVignettesSettled: bounded by a 60s timeout and clears its timer in a finally.
- Companion and vehicle targeting on the card use the named companionItemId, vehicleItemId and vehicleActorId before any default, and several candidates with none named raise a which-picker.

Decision rows (the reader's):
- src/moves/sufferCard.js:926 - a multi-pick card (multi true) whose pick found no companion or vehicle (NO_TARGET) is not handed back: the pick stays counted and the card says only "Not applied", so that suffer move is lost. This looks inconsistent with the single-pick re-open, and nothing records it as deliberate.
- src/clocks/payThePriceClocks.js:148 - Pay the Price advances the vow clocks of every player actor (getPlayerActors()), not only the roller's. A shared-vow lockstep is documented, but no decision was found for advancing every PC's personal vow clock on one PC's price.

Not covered:
- runSufferResolution, executeSuffer and the executors in sufferDialog.js and sufferExecutor.js: the amounts, at-0 choices and impact marking are outside this slice.
- gmRelay.relayCardAction and refusePress behaviour, and requesterOwnsActor, were not read.
- resultUpgrade.js closeUpgradesForChoice and reopen semantics were not read.
- clocks.advanceTensionClocksForPayThePrice and actorBridge.advanceVowClocks were not read.

### SUFF02 — `src/moves/sufferDialog.js`

Traced and found sound:
- resolveSufferSelection and optionToCalls: the chain, route, suffer, any and meter branches. The meter-loop skip list leaves only numeric fields, so the string and array fields (atZeroChoice, amountPick, itemId, price) cannot become meter writes.
- runSufferCall meter and clear-impact: a named Aid Your Ally ally or Heal patient who is gone returns no-pc before any write (line 446), so nothing falls back to the roller. The positive-momentum, positive-health and wounded-clear branches go to the named ally or patient.
- lossPastZero: overflow is -delta minus the amount actually taken, so integrity or companion health at 0 turns the whole loss into momentum. A partial take, such as delta -2 from 1, overflows 1. Refused or not-ok writes return unchanged.
- resistSubject: companion_takes_a_hit uses getCompanionAsset(actor, itemId). It resolves by id, and with no id picks a companion only when exactly one exists (actorBridge.js:1005-1008), so it never takes the first of several. withstand_damage resolves the named support vehicle by id and returns no-vehicle when it is gone.
- runSufferResolution: each call is wrapped in try/catch and a refused write becomes { ok:false, reason:'refused' }, so a thrown write is not reported as success and the sequence is not wedged.
- markVehicleImpact: a named support vehicle can only be marked battered, never cursed. Otherwise it uses the named vehicle actor or the command vehicle, and returns no-vehicle when neither exists.
- postDeferredCard and crewClearedNote: the names that reach HTML are escaped (sufferExecutor.js:958, escapeHtml in this file). The one unescaped interpolation, the route in the 'Trigger: ${call.route}' title at line 748, comes from module table data, not from a user.

Decision rows (the reader's):
- src/moves/sufferDialog.js:678-693 (combat-position click-time fallback): when the card names neither thresholdResolutionId nor combatTrackId and no combat track is open, the local stashPositionOnThresholdCard (line 392, which duplicates the imported stashOnOwnThresholdCard) writes the position onto the newest combatThresholdCard message regardless of thresholdTaken. If the player took a way out, nothing ever reads the position, yet the result is { stashed: true, skipped: false } and the card reports success. This is only reachable for legacy cards that carry neither id, so it is probably deliberate or stale and nothing records it.
- src/moves/sufferDialog.js:1148-1150 (isOptionAvailable): an unrecognised `requires` string fails open and the option stays selectable. The comment says this is deliberate, but a typo in a table's requires string would silently drop the gate.

Not covered:
- The callers of runSufferResolution (sufferCard.js, index.js payChosenPrice) and the sufferExecutor.js internals (executeSuffer, overflowToMomentum, offerAtZeroChoiceAfterMiss, markUnprepared). Double-press claiming, roller-only gating and X-close handling live there, not in this slice.
- docs/known-issues.md and docs/decisions.md were not grepped, because no candidate was kept.

### SUFF03 — `src/moves/sufferExecutor.js`

Traced and found sound:
- loseMomentum: remaining = amount - max(0, before-after) with applyMeterChanges clamping at MOMENTUM_MIN; actorBridge writes via a direct doc.update, so the re-read after the write is fresh and the minimum redirect posts correctly.
- endureHarm/endureStress: splitOverflow charges only the meter's absorbed part, the overflow goes to momentum, and the resist card (resistOwed) or the at-0 choice card (impactChoice) is posted exclusively by resistMiss; a miss no longer marks an impact and rolls the table.
- sacrificeResources: unprepared at any supply redirects to a picker without a supply write; at 0 it marks the payer and the supply allies, and a refused mark is isolated by afterMeter so a Retry does not re-charge the supply.
- companionTakesAHit/withstandDamage: a refused write throws (reason 'refused'), a missing target posts one card, and the overflow is computed from before/after returned by the bridge; a named vehicleItemId that is not a support vehicle yields no-vehicle rather than falling back to the command vehicle.
- markUnprepared/clearUnprepared: momentum clamped by the lowered max is recorded by pc id; ally write failures are caught and named.
- Card posting helpers (postAtZeroChoice, postResistRoll, offerVehicleCost, noteCompanionAtZero, postMinimumRedirect) all catch their own failures and cannot wedge the caller; companion and vehicle names are escaped before they reach card HTML.

Decision rows (the reader's):
- src/moves/sufferExecutor.js:1308-1311 and 670-675: executeSuffer strips `itemId` out of the opts before calling companionTakesAHit/withstandDamage, and noteCompanionAtZero (line 673-675) / vehicleNow (line 639-651) rely on `opts.companionItemId` / `opts.vehicleItemId`. For a PC with two companions or support vehicles, if the picker's pick named an asset only through `itemId`, the later at-zero miss card (sufferDialog.js:543) resolves 'the only companion' (null when there are several, so no card) or falls back to the command vehicle. This depends on whether the miss card's executorOpts carry the id, which I did not trace.
- src/moves/sufferExecutor.js:1025-1059: a PC who is unprepared and has supply above 0 never pays the supply on Sacrifice Resources, only the redirect picker. This matches the vendored text and the decision in issue #338 D3, but I did not grep for a decisions.md row.
- src/moves/sufferExecutor.js:793: endureHarm treats resistMiss at health 0 after this -1 landed (health went 1 to 0 on the miss itself) as an at-0 choice. The rule says 'if your health is 0, you must also…', so it is plausibly right, but I did not check the playkit wording for whether a miss that takes health to 0 triggers it.

Not covered:
- Button press authorisation, double-press claims and dialog-close settlement live in sufferCard.js and sufferDialog.js, outside this slice.
- Callers of offerAtZeroChoiceAfterMiss pass executor opts from the miss card; I did not trace whether a support vehicle or companion chosen on the picker (positional itemId in executeSuffer) reaches opts.vehicleItemId / opts.companionItemId on the later at-zero call (see decisionRows).
- changeIntegrity and applyCompanionHealthChange internals were not read.
- I did not run docs/known-issues.md or docs/decisions.md greps, since no candidate was kept.

### SUFF04 — `src/moves/cardActions.js` 1–1189

Traced and found sound:
- connection.pick (applyConnectionPick): the choice is checked against the card's own choices, then the claim is stamped before the post, the claim is released if the post fails, and an in-flight key is cleared in finally. The roller comes from the card's actorId, with an ownership check in cardRollerPc.
- waypoint.oracle (applyWaypointOraclePick): a burned or improved result, or an ordinary reward already chosen, closes the alternative without posting. Otherwise the claim comes before the post and is released if the post fails. It keeps the PC check and the requester-ownership check.
- fulfilVow.pick, legacy.pick and milestone.suggestion: each checks the press against the card's own choices, then the roller's PC and ownership, then claims before posting and releases on failure. Legacy claims per track, so a second track stays open.
- fulfilVow.attempt (applyAttemptFulfilVow): the vow is resolved by id first and then by whole-word name. With no match it asks Which vow? or refuses the press without claiming the card. The claim is released if the Which-vow post fails.
- applyCardRollerFollowup and its thin wrappers (tda.attempt, expedition.finish, paced.roll, notRolled.narrate, notRolled.rollAnyway): the card is checked, then the already-pressed and in-flight guards, then a PC and ownership refusal that does not claim. The claim is stamped before the post and released if the post fails, and the track id and label ride along. A GM's press on a player's own line keeps that line's speaker instead of the first PC.
- releaseSourceCard and sourceCardFlag: a hand-back is trusted only from a GM-authored forced move. The claim path is validated by regex and released only while the card still holds the value the press set. The null-versus-false release matches the claim writers.

Not covered:
- Slice 1-1189 contains no suffer-move logic (Endure Harm, Pay the Price, Withstand Damage and so on). It holds only the generic card-button relay handlers, so the suffer-routing and Pay the Price items in the brief had nothing to test here. I did not open the suffer-routing audit doc or combat-flow.md, because nothing in this slice touched them.
- I did not read the callees outside the slice: keepHeldResultForChoice, reopenSufferCard, fightCardVow, namedVowCopies, resolveVowHolderActor, postWhichVowCard, retireOutcomeChoiceCards, requesterOwnsActor, refusePress. I did not check the gmRelay handler registration or the index.js button binders.
- I did not grep docs/known-issues.md or docs/decisions.md, because I kept no candidates.

### SUFF05 — `src/moves/cardActions.js` 1190–2378

Candidates:
- **SUFF05.1** BATTLE-FIGHT-OVER-ON-LOOKUP-ERROR (src/moves/cardActions.js:1644) — A failed track listing is read as "the fight is over", so the Battle button is closed for good without rolling. → AD57

Traced and found sound:
- applyCombatThresholdChoice: the claim and in-flight guard are released in a finally, the claim is cleared when the way-out card post or the track creation fails, and frayTrackId is stamped after creation.
- applyWayOutPick and applyCombatTrackBattle: cardRollerPc refuses a non-PC or a non-owner before claiming, the claim is released on a failed post, and the inFlight key is deleted in a finally.
- thresholdVowOptions: the esc() used by buildWayOutHtml/combatThreshold.js:153 and the unescape here agree, and thresholdVowLink resolves the vow by id and drops one that has since gone.
- applyRollerRecommit: the NPC-actor check uses isPlayerCharacterActor, ownership is checked, the claim is released on write-refused, and the retired offer is refused before claiming.
- applyPayoffRetry and applyFightVowAction: the claim, the in-flight key and the failure card are handled correctly. retiredAt indices are filtered consistently with retirePayoffDeepenStepsFor, and a gate refusal returns false before any claim is stamped.
- retireFightVowDeepenFor, retirePayoffDeepenStepsFor and retireBondRecommitOffersFor: all are gated on isCanonicalGM, and namesDeletedConnection prefers the stable id over the name.

Decision rows (the reader's):
- src/moves/cardActions.js:1749-1772 applyCombatThresholdChoice has no roller or ownership check. Any player can press Begin the fight or Find another way on another PC's threshold card. The doc comment says "anyone at the table may press", but I did not find it recorded in decisions.md.
- src/moves/cardActions.js:1961-1965 applyConnectionSuggestion checks ownership only when the card names a roller. On a card with no actorId, any user's press posts a picker with actorId null, so the pick speaks as the presser. The doc says "A card that names none stays the presser's", and the case may not be recorded.
- src/moves/cardActions.js:1346-1385 applyRecommitOffer for an expedition, and applyFightVowAction at 2221-2257, accept presses from any user. The comments say the expedition is the crew's and that any user may click, so this looks deliberate.
- src/moves/cardActions.js:1470-1479 and 1372-1385 claim `recommitted` before perform. A perform that throws, rather than returning reason write-refused, leaves the offer claimed and nothing recommitted. The exception only reaches the relay caller. I did not check whether perform*Recommit can throw.

Not covered:
- applyCardRollerFollowup, gatePress, sourceCardFlag, refusePress, requesterOwnsActor and the _inFlight definition live outside the slice and were not read.
- The suffer moves and Pay the Price are not in this part of the file (lines 1190-2378). The suffer-routing audit docs, the combat-flow doc and the playkit rules text were not read.
- I did not grep known-issues.md or decisions.md for the single candidate.
- performRecommit, performVowRecommit, performBondRecommit and createCombatTrackFromThreshold in index.js were not traced.

### MOVX01 — `src/moves/combatTracker.js`, `src/moves/combat.js`, `src/moves/combatThreshold.js`, `src/moves/battleStations.js`, `src/moves/sceneChallenge.js`, `src/moves/sceneChallengeOffer.js`, `src/moves/expedition.js`, `src/moves/travel.js`

Candidates:
- **MOVX01.1** COMBAT-DOC-ORPHANED-BY-PANEL-END (src/ui/progressTracks.js:1599 (with src/moves/combatTracker.js:140)) — Completing or removing a fight's track from the Progress Tracks panel leaves its Foundry Combat document open, with badges, bound to a closed or deleted track. → AD14
- **MOVX01.2** THRESHOLD-STASH-IGNORES-TAKEN (src/moves/combatThreshold.js:95) — stashPositionOnThresholdCard writes a position onto a threshold card that has already been taken and reports it as applied. → AD54

Traced and found sound:
- selectCombatTrack / selectExpeditionTrack / selectSceneChallengeTrack: id lookup returns the open track or null, never a same-named sibling; the sole-fallback rungs are gated by soleFallback.
- applyCombatProgress / applyExpeditionProgress: created track is marked via injected markProgress. Ambiguous, gone and none reasons return before any create. The phantom Explore a Waypoint expedition is blocked by the EXPEDITION_OR_SITE precondition in contracts/table.js:128.
- legacyRewardTicks, LEGACY_REWARD (1/2/4/8/12 ticks) and planRecommit (lowest die x 4 ticks cleared, rank +1 clamped at epic) match the play kit.
- scoreSceneChallenge receipt arithmetic: delta = min(segments, room) - clockFilled never over-fills the clock. A retired clock id is not touched because only open challenges are picked.
- completeProgressTrack and the panel 'complete' case retire the paired clock before completing the track, and the scene-challenge offer press claims the card once, with the claim released in the catch.
- applyCombatPositionToTrack: track written first, mirrors after, with PC vs foe split by isPlayerCharacterActor. The badge click path is GM-only or owner-relayed through progressTrack.edit.
- rerouteUnchartedCourse / chartedPlaceFor ordering: exact name, then site record name (moveTargetId set), then looser resolver rungs.

Decision rows (the reader's):
- src/index.js:6672 createCombatTrackFromThreshold falls back to `getPlayerActors()[0]` (first PC) for the opening position when the card's actorId is missing or the actor is gone. This credits the first PC, not the roller. It is probably rare, because the card carries actorId.
- src/moves/combat.js:136 applyCombatProgress creates the track with `label: moveTarget ?? "Combat"`. An empty or whitespace moveTarget gives an empty-label fight, unlike expedition.js:124, which trims and falls back to UNNAMED_EXPEDITION_LABEL. createCombatTrackFromThreshold passes `label ?? "the enemy"`, which does not catch "".
- src/moves/combatTracker.js:97 enterCombatTracker: Combat.create runs and setFlag(trackId) follows in a second write. A failure or a re-render in between leaves an unlinked Combat that findCombatForTrack never finds, so endCombatTracker cannot delete it.
- src/index.js:6669 enterCombatTracker adds every PC from getPlayerActors() as a Combatant, not only the fight's participants.

Not covered:
- Callers in index.js were traced only around lines 3320-3430, 2864-2905 and 6640-6700. The cardActions.applyCombatThresholdChoice body and the relay handlers were not read in full.
- setCombatTrackPosition in ui/progressTracks.js, retirePairedClock, adjustClock and ticksPerMark (rank to ticks) were not read. I did not verify tick arithmetic per rank.
- Whether a quench or e2e path depends on the Combat doc cleanup was not checked.

### MOVX02 — `src/moves/vow.js`, `src/moves/milestone.js`, `src/moves/milestonePicker.js`, `src/moves/legacyTracks.js`, `src/moves/developRelationship.js`, `src/moves/bondCommand.js`

Candidates:
- **MOVX02.1** BOND-APPLY-FIRST-PC-MOMENTUM (src/moves/bondCommand.js:207) — A weak-hit !bond whose roller could not be resolved pays its +2 momentum to the first player character, not to the roller. → refuted by its checker — The null-roller state cannot reach the fallback with a wrong payee. resolveUserActorId (src/multiplayer/speaker.js) returns null only for a non-GM author when more than one PC exists and the author owns none. That requester is a non-GM who owns no PC. At bondCommand.js:211 requesterOwnsActor (src/moves/burnMomentum.js:615) therefore refuses the momentum. A GM author always resolves to the first PC upstream, which is 

Traced and found sound:
- markLegacyTrack: multi-box and multi-cycle rollover, with 2 XP per box in the first cycle and 1 XP per box after a clear. Verified by hand for ticks=38 plus 6, and for ticks=0 plus 80.
- legacyTracksWithCopyMarks, legacyProgress and legacyTrackFromProgress are consistent inverses. Marks on a copy are applied to the stored record rather than by max.
- applyMilestonePick: claim before mark, claim released on a refused write, _inFlight released in finally, pick validated against the card's own (vowId, actorId) choices, owner check applied.
- selectVowTrack and finishVow select by name only (byNameOnly) and complete by track id. Verified legacyRewardTicks is called with the track rank and ranksDown.
- selectFulfilVow, selectForsakeVow and selectMilestoneVow: closed-vow names resolve nothing, shared vows are deduplicated by vowId, and the roller's own copy is preferred.
- applyBondEffects: the rank raise is re-validated against the connection's current rank (exactly one step). Ticks are marked on a clone inside serialiseCampaignStateWrite, and XP is paid only after the save lands.
- BONDED_DEVELOP_OUTCOMES and bondedDevelopOutcome: strong hit 2 ticks, weak hit +2 momentum, and a rank raise only on a strong hit with a match. This matches the play kit.

Decision rows (the reader's):
- src/moves/bondCommand.js:67-69,74: `!bond epic` with exactly one bonded connection uses the connection's own rank (`target?.rank ?? rankArg`) and ignores the explicit rank argument. The roll adds and the match rank-raise follow the connection, not what the user typed. This may be intended ('bare rank is the untargeted fallback') but is not recorded as a decision.
- src/moves/developRelationship.js:191-193: in non-strict `selectConnection` with `unbonded`, the first whole-word match goes through `named()`. If that match is a bonded connection, the result is null, even when a different un-bonded connection also matches the name. The sole-unbonded fallback is skipped because the function returns first. Probably deliberate under FORGE-NAMED-BONDED-SCORED, but it is ambiguous for names that fit two connections.
- src/moves/legacyTracks.js:50-52,82-88: a stored track frozen at ticks=40 (pre-T02 cap) is treated as already having its tenth box paid. The next mark clears it with 0 XP for that box. This looks deliberate, since the comment says 'the next mark clears it', but the XP treatment is not recorded.

Not covered:
- Callers in src/index.js (applyReachMilestone, addLegacyTicks, awardSavedLegacyXp, postMilestonePickerCard) and persistResolution.js were not read.
- docs/known-issues.md and docs/decisions.md were not grepped for the candidate, because of the call budget.
- The docs/flows/*.md maps and playkit-rules-and-coverage.md were not read. Rules were checked from memory and the module's own comments.
- resolveSpeakerActorId (when it returns null), requesterOwnsActor, and gatePress internals.
- The RANK_TICKS table in src/schemas.js (only the rankTicks wrapper was read) and expedition.js legacyRewardTicks.

### MOVX03 — `src/moves/shipMapScene.js`, `src/moves/shipMapVision.js`, `src/moves/shipMapArt.js`

Candidates:
- **MOVX03.1** SHIPMAP-DUPLICATE-SCENE-RACE (src/moves/shipMapScene.js:484) — The deck-plan idempotency check runs before the slow art and vision awaits, so two overlapping runs each create a Scene for the same ship. → AD87
- **MOVX03.2** SHIPMAP-REBUILD-DELETE-FIRST (src/index.js:10201) — `!shipmap rebuild` deletes the existing deck plan before the new one exists. If the new one fails, the ship has no deck plan. If the delete fails, a duplicate is created. → AD75

Traced and found sound:
- Vision coordinate validation: required stations must all be present and finite, within 0-1, and spread; optional ids fall back per feature in buildDeckFeatureNoteData.
- Pin placement maps fractions over the scene rect using the scene-rect offset, with a fixed-grid fallback when a coordinate is missing or non-finite.
- Module slot assignment reserves station and galley cells and drains the fallback band, so pins do not collide.
- Deck-pin click handling: the prototype override suppresses the default and the hook path cannot double-notify.
- Art upload: createDirectory and upload are bounded by the FilePicker deadline, failures return null, and the schematic hull is the fallback.
- `!shipmap` is GM-gated at the handler, so the Scene.create permission requirement is met.

Decision rows (the reader's):
- src/moves/shipMapVision.js:146 always sends media_type image/png, but the OpenRouter image may be JPEG/WebP. Whether openRouterImage normalises to PNG was not checked.
- src/moves/shipMapScene.js:301-340 hull polygon spans grid rows 2-8, but fallback module cells sit at gridY 9, outside the hull outline. Probably cosmetic.

Not covered:
- src/art/openRouterImage.js and src/net/uploadResult.js internals.
- Whether duplicate-named installed modules produce duplicate `module:<slug>` feature ids. This would stack the vision pins and was judged too unlikely to report.
- This slice contains no combat, vow, clock or legacy-track logic.

### MOVX04 — `src/clocks/clocks.js`, `src/clocks/planClockPacing.js`

Candidates:
- **MOVX04.1** CLOCK-RETRY-ADVANCE-IGNORES-RETIRED (src/clocks/clocks.js:842) — The GM's Retry of a refused Begin a Session clock advance can fill a clock that has been retired since, and fire its trigger vignette. → AD55

Traced and found sound:
- Pay the Price tension advance (advanceTensionClocksForPayThePrice) skips retired, full and skipIds clocks inside the queue, on a deepClone copy.
- fillOneSegment decides wasFull on the clock as the queued write reads it (mutateClock before/after), so two quick presses cannot trigger twice.
- pacePlanClock, unpacedClock, restoreClocksPacedBy and rerunRetiredPlanClock compose correctly for the retire and empty pacings: pacedFrom is stamped, the undo is capped at segments-1, and retireClock and reset clear the stamp.
- revertTensionClocksForBurn plan branch (putBack, left, closed) and generic branch (rewind by 1, report untriggered only when it was full) are consistent with the receipt shapes. Callers in resultUpgrade are canonical-GM gated.
- advanceCampaignClocksForBeginSession keeps its rolls when the write is refused (saved:false) and does not roll a full or retired clock.
- Every clock writer works on a deepClone copy inside serialiseCampaignStateWrite, so a refused write leaves the cached state alone.

Decision rows (the reader's):
- src/clocks/clocks.js:949-999 and 1153: advanceClock, fillClock and mutateClock (panel buttons, !clock reset) do not check active === false, so a GM can advance, fill or reset a retired clock by hand. It is probably deliberate GM override, but it is not recorded.
- src/clocks/clocks.js:1166-1185: findClockByArg matches by name (exact, then prefix). Duplicate names resolve to the first clock, and an unquoted multi-word name is silently cut to its first word. The panel uses ids; the chat verbs are GM-typed.
- src/clocks/clocks.js:1072: gmGate uses game.user.isGM rather than isCanonicalGM. Two GMs clicking the same clock each write; the queue and the isFull check inside the write prevent a double trigger, but not two separate fills.

Not covered:
- Callers outside the slice (secrets.js pacing, progressTracks.js challenge retirement, narrateClockAdvancement) were only spot-checked for GM gating, not read in full.
- The Begin a Session CLOCK-ADVANCE-LOST-AT-BEGIN path in sessionLifecycleDialogs.js was not traced beyond the call site.

### EXTR01 — `src/entities/entityExtractor.js` 1–1523

Candidates:
- **EXTR01.1** RENAME-PLACEHOLDER-STALE-LIST (src/entities/entityExtractor.js:1326) — A placeholder NPC the GM confirmed while a move was resolving is shown to the detector as a placeholder, but the rename that names it is then dropped. The real name is drafted as a second NPC beside it. → AD80
- **EXTR01.2** DISMISSED-STALE-COPY-IN-PARSE (src/entities/entityExtractor.js:726) — The detection parse and the prompt read dismissed names from the move's stale campaignState copy. A name the GM dismissed while the move ran is drafted again on a new card. → AD81

Traced and found sound:
- runCombinedDetectionPass: retry loop, empty-detection fallback, and a GM toast on both a thrown API error and an unparseable reply.
- detectionFromParsed validation: pronouns, role and goal are sanitised, the `named` flag is stripped from the reply, and a reply that names an entity twice with or without an article is deduped by draftNameKey.
- routeEntityDrafts: the X-Card checks before and after each write; the cross-type, pending and queued dedup; the readAs path.
- applyEntityRenames: the GM gate, the refusal of a rename onto a known person, a pending person or an existing entity, and escaped HTML in both notice cards.
- buildConnectionSeedData and normalisePronounSet: draft values win over the oracle seed.

Decision rows (the reader's):
- src/entities/entityExtractor.js:1234 and :1253-1260: the named === false guard (the narration never wrote the name) applies only to a pending-draft rename. A recorded placeholder card is renamed to any detector-supplied `to` even if the narration never wrote it. Nothing records that the asymmetry is deliberate.
- src/entities/entityExtractor.js:175-177: isPlaceholderName treats any name starting with 'The' (e.g. a properly named 'The Archivist') or containing figure, operative, individual, stranger, newcomer or silhouette as a placeholder. Such a card can be auto-renamed by a model rename. Not obviously recorded.
- src/entities/entityExtractor.js:1265 and :1365-1367: anotherPendingPersonNamed matches only the whole pending name. A rename to 'Oren' while 'Oren Vashti' is pending is not refused, because knownPersonFor in the rename path is not given the pending names.
- src/entities/entityExtractor.js:1003-1006: if anything after createConnection throws (postCreationEnrichment or planNpcAgenda, which are not individually guarded), the entity is both in created and pushed to queued after slot.done is set. That yields a draft card for a connection that already exists, and a second Actor on Confirm. Not confirmed reachable: both callees may be fail-open.

Not covered:
- Helper bodies past line 1529 (freshDetectedPeople, connectNamedFigure, carryNameChangeToPendingDrafts, pendingDraftRows) and the nameMatch.js and pendingDrafts.js internals were not read.
- I did not check whether the narrator.js callers refresh campaignState before they call parseDetectionResponse or applyEntityRenames.

### EXTR02 — `src/entities/entityExtractor.js` 1524–3046

Candidates:
- **EXTR02.1** TIER-WRITE-STALE-ARRAY (src/entities/entityExtractor.js:2544-2552 (persistGenerativeTier) and 2589-2601 (appendMigratedTruthToTier)) — Two tier writers read the whole flag object, await the write, and replace the generativeTier array wholesale, so a concurrent writer's detail is lost. → AD79

Traced and found sound:
- Draft Confirm/Dismiss/newPerson presses go through relayCardAction to the canonical GM; relayedDraftPress checks requesterIsGM and that the card and row exist.
- applyDraftMakeConnectionFromRelay: the holder must be on the card and the row pending or confirmed; the connectionMoves stamp is written through changeDraftRows before posting and is released in the catch if the post fails.
- renderDraftCardHtml escapes every model-supplied string (name, description, readAs, actor name) with escapeHtml.
- promoteNewEntityLedgerSubjects re-keys the ledgers on a deep copy inside serialiseCampaignStateWrite, so it never mutates the cached setting, and it fails open.
- findEntityForLoreRouting: the exact name is picked first, then the active sector for namesakes, then a single variant. Two matches return null, which is safe.
- isPlayerCharacterName excludes NPC cards by flags[MODULE_ID].entityType; namesPlayerCharacterInFull uses getPlayerActors.

Not covered:
- Callee bodies outside the slice (knownPersonNamed, personNameMatch, nameWithin, confirmDraft, changeDraftRows, handleDraftConfirm). I did not trace them.
- I did not grep docs/known-issues.md or docs/decisions.md in depth, because I kept only one low-confidence candidate.

### EXTR03 — `src/entities/entityExtractor.js` 3047–4567

Candidates:
- **EXTR03.1** CONFIRM-DRAFT-UNGUARDED-CONCURRENT (src/entities/entityExtractor.js:3582-3583) — A Make a Connection hit confirming a pending row and a GM's Confirm of the same row can both create the NPC, giving two Actors. → AD82

Traced and found sound:
- handleDraftDismiss writes dismissedEntities through serialiseCampaignStateWrite on the latest store and then marks the row, so it does not clobber concurrent campaignState writes.
- changeDraftRows per-card write queue: release in finally, re-reads the live rows, and the map entry is cleared only if it is still its own promise.
- undismissEntityName and restoreNarrationDismissals: write chain, X-carded narration guard and log cap are consistent, and the restore skips names a record now holds.
- withdrawNarrationDrafts and reopenConfirmedDraftRow: status transitions (pending, known and confirmed to xCarded or pending or dismissed) are consistent, and confirmed or dismissed rows are left alone.
- figuresNamedIn and chooseConnectionFigure: a full-name match claims its words so a part-name does not also pick a sibling, and several matches give a notice instead of a guess.
- callHaiku, collectEstablishedEntityNames and collectPendingDraftNames: no key gives an empty string, truncation is logged, and PCs come from getPlayerActors with the entityType exclusion.

Decision rows (the reader's):
- src/entities/entityExtractor.js:4111 carryNameChangeToPendingDrafts and :3888 undismissRecordName gate on game.user.isGM, not isCanonicalGM, so with two GMs both rewrite the same card and campaignState. The writes are idempotent per card and per name, so it is probably tolerated; nothing in the slice records it.
- src/entities/entityExtractor.js:4184-4203 updateDraftCard writes the content and then the flag in two separate awaits, and swallows errors. changeDraftRows then returns truthy, so applyDraftNewPersonFromRelay reports applied:true even when the write failed. A partial failure leaves the rendered card out of step with flags.drafts.
- src/entities/entityExtractor.js:3957-3959 postNoConnectionCard whispers to collectGmIds(), which returns [] on error. In Foundry an empty whisper array means a public message, so a GM-only notice could go public. It only happens if game.users is malformed.

Not covered:
- relayedDraftPress body (line 2955) and the first part of the draft relay handlers lie before the slice.
- The implementations of knownPersonFor, entityExistsForName, nameMatch and wholeWordPattern are outside the slice.
- createCharacterBondItem and the actorBridge idempotency are outside the slice.

### EXTR04 — `src/entities/nameMatch.js`, `src/entities/pendingDrafts.js`, `src/entities/finalize.js`

Candidates:
- **EXTR04.1** PERSON-SAID-IN-NAME-NOT-NORMALISED (src/entities/nameMatch.js:349-352) — A person whose name carries punctuation (Dr. Chen, St. Elmo, a possessive) is never found in narration by their whole name, so a pending draft with such a name loses its whereabouts and sightings. → AD16
- **EXTR04.2** PERSON-SAID-IN-FILLER-PART-WORD (src/entities/nameMatch.js:352) — The non-exact name-part rule accepts any name word of 3+ letters, including 'the', 'and' and titles, so a recorded person is 'said' in almost any narration. → AD01
- **EXTR04.3** FINALIZE-NO-CANONICAL-GATE-DOUBLE-RUN (src/entities/finalize.js:218-253) — The finalize idempotence check is read before an await, and the callers use plain isGM and a per-client guard, so two GMs (or a Begin run plus a panel click) each run the flavour call and the portrait. → dropped by the lead — two GMs pressing the same Finalise button at the same moment; a button press is not a pipeline emitter

Traced and found sound:
- nameWords/personNameMatch: 'Archer Voss' vs 'Vuldar Archer' (two words each, two differ) correctly gives null, so no cross-name merge
- misspelledWord is narrow (same skeleton plus anagram or doubled letter, 5+ letters), and editDistance early exit is correct
- withoutTitle/isBareTitle: a bare title keeps itself, a trailing dot is handled, and the planIsAbout caller in secrets.js treats a bare title as same-only
- nameGivenIn: the regex is built from escapeRegExp pieces with the u flag, so special characters are safe, and the leading-article and sentence-start handling is consistent
- withoutJourneyWords/placeNameAndLittleElse traced with examples and found consistent with their docs
- pendingDraftRows validates every field type, never throws, and skips rows with a status; finalizeViaSeed releases nothing it takes and returns structured failures

Decision rows (the reader's):
- src/entities/nameMatch.js:120-124 personNameMatch 'part' matches a single word to either the first or the last name, so 'Okoro' is both Tamsin Okoro and Jonas Okoro (siblings): the dedupe gate treats a new sibling as already known. It follows the spotlight frameNamesPc rule but is not recorded as deliberate for non-PC people.
- src/entities/nameMatch.js:410-413 sameSubject accepts a single word that ends the other name, so 'Station' matches 'Kessan Station' and 'Bleakhold Station'. Plans about different stations can collapse into one.
- src/entities/finalize.js:230-234 Regenerate (force) overwrites the record's description with generated text, including any text the GM edited. The panel button is explicit, so probably intended, but model output goes into description unescaped (rendering path not checked).

Not covered:
- Callers of personNameMatch/nameWithin in entityExtractor.js and siteDiscovery.js (outside this slice): the dedupe-gate behaviour for part and spelling matches was not traced.
- Whether description text written by finalize.js is rendered as HTML in the panel (updateSettlement and entityPanel render path).
- apiPost timeout behaviour for generateEntityFlavor (api-proxy.js not read).

### ENTS01 — `src/entities/connection.js`

Candidates:
- **ENTS01.1** CONNECTION-UPDATE-STALE-WHOLE-RECORD (src/entities/connection.js:203) — updateConnection writes the whole connection record back from a snapshot read before an async write, so two overlapping updates to different fields (ticks vs lock vs history) can revert each other. → AD77
- **ENTS01.2** CONNECTION-ADOPT-DROPS-NEW-DATA (src/entities/connection.js:74) — createConnection returns an earlier unlisted same-named card as it was and ignores the fields the caller passed, such as rank, role, description and the vow target data. → a decision, not a defect by its checker — Adopting an unlisted same-name/same-sector card instead of making a second one is deliberate (decisions.md:5003 Y34, registry.js:436-471, pinned by tests/unit/refusedRegistrationOrphan.test.js). The real retry path (a refused draft Confirm, then Confirm again) re-sends the same draft data, so the dropped fields are not visible there. Whether adoption should also merge the caller's new fields is not recorded anywhere,

Traced and found sound:
- Teardown of a deleted NPC card (onConnectionActorDeleted -> tearDownDeletedConnection) is canonical-GM gated, skips the X-Card's own delete via TORN_DOWN_OPTION, and every step is idempotent.
- retractNarrationConnections only deletes bond Items when none are marked (actorBridge.deleteUnmarkedBondItems returns early if any is marked), so there is no half-deleted bond state.
- createConnection's record _id differs from the Actor id; callers resolve the host id through findHostDocumentId, so this is not a wrong-id bug.
- unregisterDeletedConnection does its read and write inside serialiseCampaignStateWrite with no await in between.
- markRelationshipProgress ticks per rank match RANK_TICKS (troublesome 12, dangerous 8, formidable 4, extreme 2, epic 1) and the track is capped at 40.
- The createActor seed hook is canonical-GM gated, and seedConnectionActor writes its fields by path, which avoids the stale whole-record revert.

Decision rows (the reader's):
- src/entities/connection.js:358 markRelationshipProgress reports ticksAdded unclamped while newTicks is capped at 40, so the caller may announce more ticks than were applied. Probably cosmetic and not recorded.
- src/entities/connection.js:1030 seed rewrites firstLook to a single-element array and drops any further entries of an existing multi-entry firstLook array. This may be deliberate and is not recorded.
- src/entities/connection.js:215 updateConnection writes the record flag first and the Actor name second, with no rollback if document.update fails (for example for a user without ownership). The record name and card name can then drift.

Not covered:
- Did not trace the callers of markRelationshipProgress, addHistoryEntry, forgeBond or loseConnection for player-client ownership failures.
- Did not read actorBridge setBondItem* internals (multi-PC handling) or the ledgers.js demoteEntitySubject mutation semantics.
- Did not check whether the vow card refresh (refreshVowCardLinkRows) is gated to the canonical GM.

### ENTS02 — `src/entities/ship.js`

Candidates:
- **ENTS02.1** UPDATESHIP-STALE-WHOLE-RECORD-WRITE (src/entities/ship.js:413) — updateShip reads the whole ship record, awaits item and actor writes, then writes the whole record back. A position or integrity write that lands in between is reverted. → AD78

Traced and found sound:
- createShip and registerEntityId: the id is pushed to campaignState.shipIds only after the store accepted it, and adoptUnlistedEntityActor prevents a duplicate on a retry.
- updateShip cursed rule: a record or native cursed value, with updates.cursed === false, forces true. The native impact and the asset mirror are written only when they differ.
- updateShip integrity: with a track present it clamps to sheet.min..max, writes the track first, and reconciles an unreconciled record by taking the lower value, with a GM whisper.
- changeIntegrity and repairIntegrity: a battered ship refuses a raise, `restore` bypasses the rule, and errors are returned rather than thrown.
- registerStarshipConditionSync: both hooks are canonical-GM gated, skip the module's own mirror write (conditionMirror), and refuse an untick of cursed on an untracked ship.
- getCommandVehicle and getCommandVehicleActorId: they agree on precedence, flagged first, then a lone non-npcShip candidate. getCommandVehicleActorId returns the Actor id rather than the record _id.

Decision rows (the reader's):
- src/entities/ship.js:1017 — seedStarshipActor sets isCommandVehicle true when the actor has a Command Vehicle asset, even if another starship is already flagged. getCommandVehicle (:231) then picks the first flagged ship by shipIds order. This looks like a deliberate lone-ship / first-flagged rule, but no decision records it for two STARSHIP-asset ships.
- src/entities/ship.js:173-178 — createShip stores `notes` in the flag copy and on system.notes, while getShip reads the sheet's notes. The flag copy is never cleared at creation, unlike updateShip (:502). Harmless if nothing reads it.

Not covered:
- The bodies of actorBridge's readCommandVehicleIntegrity, setCommandVehicleIntegrity and setCommandVehicleConditions, and unreconciledRecordIntegrity (other slice).
- The createActor hook in src/index.js that calls registerStarshipActorLight and seedStarshipActor.
- The Foundry setFlag merge semantics, taken from memory and from the known-issues SHIP-POSITION-FLAG-MERGE row.

### ENTS03 — `src/entities/migrator.js`, `src/entities/registry.js`

Candidates:
- **ENTS03.1** FLATTEN-STEP2-FOLDER-DOC-COMPARE (src/entities/migrator.js:508) — Legacy Settlements/Planets/Locations folders are never removed on a real v13 world, so the cleanup step is dead and reports 0. → AD112
- **ENTS03.2** MIGRATE-STALE-WHOLE-CAMPAIGNSTATE-WRITE (src/entities/migrator.js:161) — `!migrate-entities` writes back the whole campaignState snapshot it took before many awaits, reverting changes made meanwhile, except the three pendingMove fields. → already recorded by its checker — docs/known-issues.md ~2784-2792 lists MIGRATE-STALE-WRITE as open: "`!migrate-entities` (`migrator.js` writes its whole state after awaits)... Since the eleventh audit's open items the migrator's writes are on the campaignState write chain (CAMPSTATE-CHAIN-REST) but still write its whole snapshot". docs/decisions.md:4328 says "The load-time entity migration still writes a snapshot held across its awaits (known-issues
- **ENTS03.3** FACTION-RENAME-MIRROR-NEVER-RETRIED (src/entities/migrator.js:807) — The faction record is renamed before the World Journal page, and the page's rename result is ignored, so a failed mirror rename is never retried. → AD74

Traced and found sound:
- registerEntityId / registerEntityIdInStore: the id is unioned onto the latest store at its turn on the write chain, and the caller's copy is pushed only after the world took it
- registerUnlistedEntityActors: skips sidebar duplicates by record _id, skips sector leftovers, and unions onto the latest store in one chained write
- migrateJournalConnectionsToActors: saves the swap before deleting the journals, reuses a card made earlier by record _id, and leaves dangling ids alone
- scaffoldPcShipFolders: excludes NPC cards (entityType flag) from the PCs folder
- withSheetNotes: pulls notes, pronouns, command-vehicle integrity and battered/cursed from the sheet, with a record fallback when the sheet has no native field
- adoptUnlistedEntityActor / adoptUnlistedEntityJournal: match by case-blind name plus sector and skip listed ids

Decision rows (the reader's):
- src/entities/migrator.js:280-283 deleteOrphanSectorsJournal deletes any journal named 'Starforged Sectors' immediately, unflagged and not waiting for the 7-day window, even though earlier steps in the same run may have recorded errors.
- src/entities/migrator.js:303-312 runCleanup deletes every journal flagged migrated.at older than 7 days without checking that the target Actor (migrated.toActorId) still exists, so a journal is the only copy if the GM deleted the Actor.
- src/entities/migrator.js:755 backfillNpcCardSheets pins the Starforged sheet on every character Actor without a sheetClass, PCs included. Its comment says this is deliberate (v1.7.11 finding A).
- src/entities/migrator.js:214 reparentSectorRecordJournals compares journal.folder (a Folder document in v13) with targetFolder (an id from getOrCreateSectorJournalFolder). The values may never be equal, so the journal is updated and counted as moved on every run. Only the summary count is affected.

Not covered:
- updateShip and unreconciledRecordIntegrity internals (src/entities/ship.js, actorBridge): reconcileCommandVehicleIntegrity's claim that updateShip(id, {}) reconciles both stores was not verified
- index.js callers for the ready-time passes: whether they are canonical-GM gated across two GMs (migrateJournalConnectionsToActors, registerUnlistedEntityActors)
- Actor deletion hooks, bond Items and rename propagation to PC bond Items live outside this slice

### ENTS04 — `src/entities/shipEnvision.js`, `src/entities/faction.js`, `src/entities/settlement.js`, `src/entities/planet.js`

Candidates:
- **ENTS04.1** SHIP-HISTORY-TRAILING-NUMBER-NAME (src/entities/shipEnvision.js:525-531) — `!ship history <ship name ending in a number>` reads the number as the beat count and then fails to find the ship. → AD21

Traced and found sound:
- createSettlement and createPlanet: adopt-or-create, then register the id first, and push to the caller's copy only when registration succeeded.
- updateSettlement and updatePlanet: system.klass and system.description are mirrored from the flag record, and klass is normalised.
- findFactionByName and factionNameKey: matching by article, case and spacing is consistent across the exact-name and key paths.
- mergeFactionLandscape: dedupes by key, takes the later of the two update times, and sorts stably under the cap.
- shipEnvision HTML paths: every model-sourced and oracle-sourced string goes through escapeHtml before it reaches chat content or notes.
- All oracle ids used by faction seeding and the ship envision bundles exist in roller.js.

Decision rows (the reader's):
- src/entities/faction.js:194-209 applyAttitudeToFactionRecord overwrites any established fine-grained stance (warring, does_business, temporary_alliance, distrustful) whenever the coarse World Journal attitude (hostile, neutral, allied) maps to a different stance. A 'warring' record whose narration is re-detected as 'hostile' drops to 'antagonistic', and a 'does_business' record with 'neutral' drops to 'apathetic'. decisions.md:8269 covers the attitude-to-stance sync itself, but I did not confirm that it covers this downgrade.
- src/entities/shipEnvision.js:315-321 appendNotesSection reads actor.system.notes, appends, then writes the whole string through updateShip. Two near-simultaneous !ship envision and !ship history runs on the same ship can drop one of the sections. This is possible but unlikely, because a single GM client runs the command.
- src/entities/faction.js:222-259 seedFactionRecord builds updates (projects, quirk, influence) from a snapshot taken before an awaited dynamic import. updateFaction then spreads those updates over the fresh record, so an edit made in that window to quirk, influence or projects is reverted. The window is tiny.
- src/entities/shipEnvision.js:554 resolveShipActor takes the first tracked starship flagged isCommandVehicle. If two ships carry the flag, the pick follows shipIds order. I did not check whether ship.js enforces a single command vehicle.

Not covered:
- registry.js helpers (adoptUnlistedEntityActor, adoptUnlistedEntityJournal, registerEntityId, writeEntityFlag), which sit outside this slice.
- ship.js updateShip notes dual-sync and whether it enforces a single command vehicle.
- The seeded-vs-unseeded oracle result formats (for example rollOracle returning '—').

### ENTS05 — `src/entities/creature.js`, `src/entities/location.js`, `src/entities/folder.js`, `src/entities/starshipModules.js`, `src/entities/seedIntro.js`

Traced and found sound:
- createCreature: adopt-or-create path, store first then push to the caller's copy; renderEntityBody escapes &, < and >, so model text cannot inject HTML.
- createLocation: klass is split off before the record spread and written to system.klass; the sector folder is resolved with an Unsorted fallback.
- ensureFolderPath: parent comparison goes through folderParentId, so the FOLDER-001 duplicate-per-load bug is not reproduced; a failed Folder.create returns null, so entities land at the root instead of throwing.
- pickModulesForRolledIdentity: ties break by canonical index; limit 0 and empty text return []; unknown text returns [].
- writeSeedIntro/markedElements: slice-based splicing, so a `$` in introHtml is safe; the first marked element is replaced by the intro and the rest are removed, leaving GM paragraphs between them untouched; an unclosed marked tag removes only its opening tag; a tab with no marked element puts the intro below the portrait block.
- updateLocation: a rename updates both the flag record (via ...updates) and document.name, so the mirror stays in step on that path.

Decision rows (the reader's):
- src/entities/folder.js:102-137 ensureFolderPath has no in-flight promise dedup: two concurrent first calls for the same path (two GMs, or two creations racing before the folder exists) both miss game.folders.find and both Folder.create, giving duplicate same-named sector folders. I found no Promise.all caller in src/ that triggers this on one client, and known-issues only records the FOLDER-001 parent-getter fix, so it is not recorded. I could not tie it to a concrete trigger, so I am not reporting it as a candidate.
- src/entities/location.js:160-185 updateLocation does not write system.klass, and the record flag never holds klass (createLocation strips it at :85). A later edit of a site's class through this helper cannot land. No caller was shown to pass klass, so this may be deliberate.

Not covered:
- Callers of these helpers outside the slice (registry.js adoptUnlistedEntityActor and adoptUnlistedEntityJournal, writeEntityFlag atomicity).
- Rename sync for location Actors edited directly on the sheet (flag name versus actor name). Only the journal-entry rename hook at src/index.js:4150 was seen.
- Where getCurrentSiteKind and pickModulesForRolledIdentity are consumed.

### FCA01 — `src/factContinuity/ledgers.js`

Traced and found sound:
- applySidecar truth dedup/strike/X-card block: findEquivalentTruth over caller copy plus storedLedger, findSessionStrike with blocked:true, SUPERSEDED excluded; restatement raises basis on own copy only
- retractNarrations: truths, kept strikes (facts/narrated -> blocked), state chains and frame chain restored via stateEntryWithout/relinkStateChain without mutating inputs; handles missing sessionRetractions
- setTruth/strikeTruth/replaceTruth permission gates: player cannot lift GM strike (kept entries carry retractedBy/asserter per retractions.js:604-605) nor X-Card/Replace blocks; replaceTruth refuses already-retracted entries
- applySceneFrame: previous chain bounded, question/letGo/pronouns kept across same-scene frames, sceneLocation back-fill limited to same narrationId
- subjectKey/subjectFromStateKey entity: prefix round trip; promoteTextSubject/demoteEntitySubject reindex state and truths

Decision rows (the reader's):
- src/factContinuity/ledgers.js:186-227 - stateChanges have no re-assertion block: strikeStateValue (1308) just splices the entry and nothing like findSessionStrike is consulted, so a narrator that restates a value the GM struck (or an X-Carded value that is not restored) re-enters it next beat, unlike truths (118-156). Likely deliberate (state is last-write-wins) but not seen recorded.
- src/factContinuity/ledgers.js:705-711 - promoteTextSubject merge overwrites an existing entity-keyed state entry of the same attribute with the older text-keyed one regardless of updatedAt; plausibly intended 'promote wins' but unrecorded.
- src/factContinuity/ledgers.js:1181 - keptStrikeStandsAt uses word-substring containment, so a strike kept at 'dock' also stands at 'dock office'; deliberate per AA28 wording but broad.

Not covered:
- Callers (narrator.js persist, chatCommands.js, sceneLifecycle.js) and whether they serialise ledger writes or gate on isCanonicalGM were not traced; ledgers.js itself is pure and performs no I/O.
- provenance.js, pronouns.js and relevanceResolver.resolveEntityName internals not read.

### FCA02 — `src/factContinuity/sceneLifecycle.js`

Candidates:
- **FCA02.1** END-SCENE-LATE-FACTS-WINDOW (src/factContinuity/sceneLifecycle.js:454-465) — A narration's truths persisted after endScene's last late-fact re-read but before its final write are cleared unmigrated, which the W24 fix was meant to stop. → AD83
- **FCA02.2** ENTITY-TRUTH-DROPPED-WHEN-TIER-WRITE-FAILS (src/factContinuity/sceneLifecycle.js:554-560) — A binding entity-kind scene truth whose entity cannot be resolved at scene end is skipped, not archived to Lore, and is lost with the scene. → a decision, not a defect by its checker — The source reads as the candidate says, but dropping a deleted or unresolvable entity's fact looks like a reasonable choice and nothing records it either way. tests/unit/sceneLifecycle.test.js:235-253 ('still discards ledgers when the migration helpers reject') makes appendMigratedTruthToTier return false for an entity truth and asserts summary.skipped is 2 and the ledgers are cleared. That pins the skip-and-discard 
- **FCA02.3** TURN-UNSTAMPED-TRUTH-FILED-ON-NEW-PLACE (src/factContinuity/sceneLifecycle.js:885-892) — On a place-change scene turn, an unstamped scene truth is filed on the place the characters arrived at, not the one it was told at. → a decision, not a defect by its checker — decisions.md:7254-7256 deliberately records "An unstamped truth falls back to the end-of-scene place", and tests/unit/scenePlacePerTruth.test.js ("an older truth with no stamp falls back to the place the scene ended at") pins it. No turn-specific rule is recorded. A turn that follows a place change is the one case where "ended at" could mean either place. The trigger is also narrow: it needs an unstamped truth AND an

Traced and found sound:
- startScene/turnSceneIfDue/openScene: the _sceneStartTail promise chain releases in finally, and the 10s wait means a stuck start cannot block later ones
- persistEndedScene keeps a scene that started elsewhere open (the `another` case) and writes only the session retractions
- mergeSceneLedgers: union by id, a retraction sticks, an X-Card retraction wins, a restatement raises the basis without lowering it
- writeSceneLedgerFields: always writes a copy, and skips the ledger write when the scene changed unless `onto` is given
- keepLastKnownWhereabouts: re-keep passes are bounded and start from fixed bases; X-carded values are rolled back
- placeNamedBy escapes names with escapeRegExp and uses unicode word boundaries
- framedAtThePlace: a cutaway is taken whole, and a non-cutaway frame naming another recorded place keeps the prior where

Not covered:
- Callers' canonical-GM gating of startScene/endScene/turnSceneIfDue
- sceneTurns.js, retractions.js, ledgers.js internals
- Whether turnIfDue returning `due` after a failed endScene persist (the store then re-adopted by openScene's adoptStoredScene) misreports a turn: low, left unexplored
- mergeSceneLedgers keeping the working copy's sceneState over a concurrent !state strike: documented in the code as deliberate, not checked against known-issues

### FCA03 — `src/factContinuity/sceneTurns.js`, `src/factContinuity/earlierScenes.js`, `src/factContinuity/sidecarParser.js`, `src/factContinuity/provenance.js`, `src/factContinuity/oracleTelling.js`

Traced and found sound:
- extractSidecar: a ```json fence, a bare fence with an object body, an unclosed fence (truncated -> parseError, no partial data) and a bare unfenced object after the prose all parse. Text after the first block never reaches the prose. When two blocks are present, the last one wins.
- keepTheStrike runs read-modify-write of campaignState inside serialiseCampaignStateWrite on the latest store, and refuses when the session id has changed. The record event and the name change are only recorded after the write lands.
- findEarlierSceneTruth requires an exact id or a 4+ character unique prefix, and treats a prefix shared with the active ledger as ambiguous.
- sceneTurnDue gives the place first, the ship second (suppressed while an expedition is open), then tracks. A track the beat itself ended is exempt for that beat, and the next beat turns the scene. Time skip and Sojourn come last.
- decidedOfMove files nothing for an unrolled move, for a knowledge-promising hit stake, or for a miss without priceStated. atACost strips the claimed clean-success words from a weak-hit line, and the global-flag regex is safe under String.replace.
- oracleTelling: tellingOf, toldFact and toldAnswerOf round-trip. A place name with no 4+ letter word gives empty placeWordsOf, and both callers (checks.js:461, narrator.js:267) guard on that, so the check cannot always fail.

Decision rows (the reader's):
- src/factContinuity/sceneTurns.js:256 - sceneTurnDue reports a 'place' turn 'the characters have reached <live place>' whenever the anchor has no place and the beat's move is set_a_course/finish_an_expedition, even when the roll was a miss. The arrival is judged on the move id alone, not the outcome, and the live place may be the origin the characters never left. Reachable only for a scene begun with no recorded place. I did not trace whether sceneLifecycle.js turnSceneIfDue runs before or after resolution, so this stays unconfirmed.
- src/factContinuity/sceneTurns.js:77-83 - TIME_SKIP phrases ('the next night', 'overnight', 'wait for the day', 'N years later') match anywhere in the player's line, including text that is not the characters skipping time ("what's on the next night shift roster?", "I send an overnight package"). Each match turns the scene with cause 'time'. The header says the patterns were run over the kept long-haul lines, so this may be accepted. Nothing in decisions.md was checked.
- src/factContinuity/sidecarParser.js:324-361 - normaliseSceneFrame returns null when location, situation, present and remote are all empty, so a frame carrying only `question` or `questionAnswered:true` is dropped along with its question. Likely accepted because 'keep the previous frame' is the stated behaviour, but it is not recorded.
- src/factContinuity/earlierScenes.js:108,188 - the permission check uses `asserter: was.by ?? 'narrator'` from the record, while canCorrectTruth tests `truth.asserter !== 'gm'`. If sessionTruthsAsRecorded gives GM-set truths a `by` other than 'gm' (for example a basis-style value or a user id), a player could strike a GM truth from an earlier scene. I did not read record/read.js to confirm what `by` holds, and the relay path may be GM-only anyway.

Not covered:
- ledgers.js, sceneLifecycle.js, chatCommands.js, retractions.js and record/read.js are outside this slice. The truth-strike permission path and the turnSceneIfDue timing relative to move resolution are only inferred from the call sites.
- docs/known-issues.md and docs/decisions.md were not grepped, because no candidate was kept.

### FCB01 — `src/factContinuity/consistencyCheck.js`, `src/factContinuity/nameChanges.js`

Candidates:
- **FCB01.1** AUDIT-TRUNC-NO-SALVAGE (src/factContinuity/consistencyCheck.js:390) — A max_tokens-truncated audit reply loses every catch, though the code comment says the parse salvages what it can. → AD32

Traced and found sound:
- runConsistencyCheck is gated to the GM whose client narrated (narrator.js:4751 and :7835). The per-scene dedup key is claimed before the await and released on failure. The X-Card is re-checked before each card and after the card posts.
- withNameChange chain handling: A→B then B→C is carried as A→C. A repeated `from` keeps the newest. The cap keeps the newest.
- writeNewNames: the whole old name, the distinctive part and the short form are collected as spans, the longest wins, overlaps are dropped, and edits inside a standing new name are skipped. All names go through escapeRegExp.
- recordNameChange does its read-modify-write inside serialiseCampaignStateWrite and releases cleanly on error. It returns false rather than throwing.
- readAuditReply validates the shape: contradictions must be an array, fields are coerced to strings, and an unknown kind or confidence is normalised. A finding keyed by a model-given id is never used; truth ids resolve from the ledger.
- nameSwapOf and nameCorrectionOf use the NAMING lead-word test, so a 'docked at X' to 'docked at Y' correction is not treated as a rename, and X-Card or superseded retractions are excluded.

Decision rows (the reader's):
- src/factContinuity/nameChanges.js:230 — withNameChange drops the earlier A→B when B→A arrives, but still pushes B→A. The doc comment says it 'drops the one it undoes'. Pushing B→A is arguably right, because text written while the thing was named B should now read A, so it may be deliberate. Nothing I found records it. A simultaneous swap of two cards' names (A↔B) would collapse into one change.
- src/factContinuity/nameChanges.js:231 — a change with the same `from` replaces the earlier one regardless of entityId. Two distinct things that once shared an old name lose one change. This is unlikely, and unrecorded.

Not covered:
- Callers of recordNameChange and the sidebar rename sync were not traced beyond the slice.
- entityExtractor.carryNameChangeToPendingDrafts, buildLedgerBlock, and the checks.js judge helpers were not read.
- The docs/known-issues.md and docs/decisions.md greps were not run for the two decisionRows or for the candidate.

### FCB02 — `src/factContinuity/retractions.js`, `src/factContinuity/whereabouts.js`

Candidates:
- **FCB02.1** WHEREABOUTS-SHARED-NAME-WORD (src/factContinuity/whereabouts.js:118) — Two recorded people who share a name word (a title like Captain, a first or last name) are taken for each other in the whereabouts reads, so one is placed or kept away because of the other. → AD01
- **FCB02.2** XCARD-RENAME-CHAIN-REVERT (src/factContinuity/retractions.js:390) — The X-Card puts a renamed placeholder back only one step, and only on the connection record. → AD25

Traced and found sound:
- propagateRetraction: tier details are dropped by same-session overlap only; pinned and promoted details are kept; lore is matched by subject and fact.
- mentionsSubject: the label is escaped and the possessive guard is correct.
- rememberSessionRetractions / rememberNarratedTruths: they preserve each other's keys in sessionRetractions regardless of call order, and the caps work.
- retractNarrationCapture: reads each record right before writing it; lastKnownWithout falls back along the chain correctly; promoted notes are removed from both the sheet and the record.
- placeSaidIn escapes the name before building the RegExp.
- lineGoesTo: quoted speech is stripped, the NOT_GONE guard works, and possessive parts are handled.

Not covered:
- The callers in narrator.js, worldSnapshot.js, checks.js and ledgers.js were not traced, nor were nameChanges.js or the consistency-check JSON handling. They are outside this slice.
- undoNarrationEntries and retractSessionLore internals in worldJournal.js were not read.
- Whether writeEntityFlag merges null values for the lastKnown reversion was not verified.

### FCB03 — `src/factContinuity/shipPosition.js`, `src/factContinuity/pronouns.js`, `src/factContinuity/correctionDialog.js`, `src/factContinuity/placeClaims.js`, `src/factContinuity/sheetClaims.js`

Candidates:
- **FCB03.1** METER-CLAIM-YOU-WORD-DROPS-NPC-FACT (src/factContinuity/sheetClaims.js:44-47) — A truth or state change that only mentions an unrelated meter word, a change word and 'you/your' is discarded as if it were the player's meter, so a world fact never reaches the ledger. → AD31
- **FCB03.2** STRIKE-PROPAGATE-BEFORE-PERSIST (src/factContinuity/correctionDialog.js:264-265) — The dialog Strike takes back the tier details and session Lore before the strike is persisted. If the persist is then refused, the truth stays in the ledger while its copies are gone. → AD84

Traced and found sound:
- inferShipPosition seed resolution: whole name, then possessive-stripped name, then word scan that reads past non-place hits and stops at destination words (whereSheIsOf), is consistent with its callers
- formatShipPositionLine docked or near wording is derived from the updatedBy source, with a legacy scene_token guard
- emptyPosition writes every key, so the setFlag key-by-key merge cannot leave stale narrationId, previous or tokenBefore
- correctionDialog HTML: every interpolated value goes through escape(), and every row action works on a fresh workingCopy persisted through the serialised merge-write
- strikeEarlierSceneTruth persists the strike first and propagates after, with the permission check inside it
- placeClaims keeps a PC's place claim only when that PC is in the scene
- pronouns.js is pure and its regexes escape names; the check is log-only and its quote handling looks consistent

Not covered:
- The callers that apply the ship position and currentLocationId together (not in slice, not traced)
- nameChanges.js, whereabouts.js and retractions.js internals beyond propagateRetraction's head
- Whether known-issues rows hold an exact entry for the sheetClaims 'you' rule (grep output lines were truncated)
- placeClaims: `clean(p).includes(clean(name))` is a substring match, so with several PCs 'Mira' matches a present 'Miranda'. Judged too marginal to report.

### FCB04 — `src/context/safety.js`, `src/factContinuity/chatCommands.js`

Candidates:
- **FCB04.1** STATE-STRIKE-SET-IGNORES-PLAYER-PERMISSION (src/factContinuity/chatCommands.js:340) — A player's relayed `!state strike` removes a GM-authored state value, and `!state set` overwrites one. The `!truth` path refuses both. → a decision, not a defect by its checker — The source matches the candidate. strikeStateValue (ledgers.js:1308) takes no ctx, and setStateValue (ledgers.js:1331-1340) only uses ctx.actor to pick the basis, so a player's set replaces a GM entry in place. Nothing in the repo says whether state should be protected the way truths are. The 2026-10 multiplayer split in the chatCommands.js header is written about truths ("a player could strike a GM-authored truth").

Traced and found sound:
- X-Card pause write: runCampaignStateWriteNow on a copied cs, narrator pre-imported before the read, xCardPlays monotonic, and a failed write posts a 'not saved' card on the relay path.
- The late-post hook onNarrationPostedDuringPause is canonical-GM-gated, skips non-narration card families, and runs the removal on the serialised chain with a session-id check.
- Private Lines: a GM client gets all lines sorted by playerId; a player client gets only its own lines, read from its client setting. formatOwnSafetyContext for another userId falls back to the campaignState copy filtered by that id.
- clearXCard and resumeNarrationAfterXCard use a copied cs, check GM, and release the button on failure, with try/catch around the click handler.
- applyFactContinuityCommand: the permission context is built from ctx.requesterIsGM, work happens on a deepClone, and the persist writes only the changed field with the rename in the same onto-write.
- escapeHtml is applied to every user or model string in the X-Card notice cards and the command result cards.

Decision rows (the reader's):
- src/context/safety.js:359 (finishXCardRemoval): `await narrator.flagXCardedCards(removal.cards)` and `await narrator.restoreShipPositionAfterXCard(ids)` sit outside any try, although the doc says 'Fail-open per step'. persistDeletedRecord, called in flagXCardedCards, is not guarded. If it throws, the pause is already written but the capture retraction, connection and bond undo, and chronicle undo are skipped, and suppressScene rejects. It is probably unreachable in practice.
- src/context/safety.js:1-27, 819-826: the campaignState.safety.privateLines copy is world-scoped, so every client receives other players' private Lines. The header names this explicitly, so it is a known limitation and not a prompt leak.
- src/factContinuity/chatCommands.js:155-172 (postTruthList): a player's `!truth list` lists every live truth, GM-authored ones included, marked only 'GM's — only a GM can strike it'. It looks deliberate, since the id is needed to strike, but nothing records whether GM-authored truths are meant to be visible to players.

Not covered:
- The bodies of ledgers.js, retractions.js, nameChanges.js, earlierScenes.js, narrator.js applyXCardToNarratorMemory, and record.js were not read beyond the targeted greps.

### SKEL01 — `src/world/secrets.js`

Candidates:
- **SKEL01.1** TABLE-VIEW-STALE-ON-JOURNAL-DELETE (src/world/secrets.js:380) — Deleting the whole Secrets journal never refreshes the table's view, so players keep seeing open questions and demands from plans that no longer exist. → AD41
- **SKEL01.2** REVEAL-NOW-CARD-BEFORE-MARK (src/world/secrets.js:1998) — The GM's Reveal now posts the truth card and files confirmed lore before it marks the plan revealed, so a failed or refused mark leaves the truth public while the plan stays unrevealed. → AD42

Traced and found sound:
- Plan reads on a player client: secretPages returns [] unless game.user.isGM, and plansInPlayFor strips undo marks and rolls from the relay payload.
- updateSkeleton and createSkeleton: serialised queue, an X-Card check before and after each write, and a narration-stamp history that is kept once per narration.
- Narration-side plan writes (applyPlanSideData, planNpcAgenda, planSignificantThreat, planNarratedThreat, closePlansAbout) gate on isCanonicalGM, and the panel writes use byGm with isGM. Guards are released in finally (requestPlansInPlay timer and waiting map).
- postSecretCard and postRollsCard escape every model-supplied string (subject, truth, rolls) before it goes into chat HTML.
- Clock handling: retirePlanClock, retireClocksOfDeletedPlans and paceAfterReveal respect heldBySceneChallenge. A relayed countdown is not matched to a plan by id.
- closeVowPlanIfEnded counts the other PCs' vow copies, excludes the item being closed, and uses getPlayerActors (no NPC cards).

Not covered:
- Helpers in skeletons.js (applyRevealToSkeleton, nameMentioned, selectRelevantSkeletons, proseTellsTruth) were not read.
- The worldJournal.js writeEntryPage and undoNarrationEntries internals.
- Callers of the closePlansAbout, retireSceneMysteries and carrySceneMysteries lifecycle emitters.
- decisions.md was not grepped, so the two candidates are checked against known-issues only.
- I did not check whether the panel hides Reveal now for an already revealed plan.

### SKEL02 — `src/world/skeletons.js`, `src/world/storyPeople.js`, `src/world/tellingWords.js`, `src/world/salience.js`

Candidates:
- **SKEL02.1** NAMEMENTIONED-POSSESSIVE-NAME-NEVER-MATCHES (src/world/skeletons.js:634-638) — A plan subject, alias or person whose own name contains a possessive ("Mira's Debt", "Archer's Rest") is never found by nameMentioned, even in its own exact words, so the plan is not shown to the narrator and the name is not read as met. → AD02
- **SKEL02.2** WHO-VOW-RELATIVE-PRONOUN-FALSE-POSITIVE (src/world/tellingWords.js:43) — vowAsksWho treats any vow containing the word "who", "whom" or "whose" as a who-vow, including ordinary relative clauses, so the vow gets the who-vow plan flow. → AD05
- **SKEL02.3** SAMEQUESTION-SUBSTRING-MERGES-DISTINCT-MYSTERIES (src/world/skeletons.js:1153) — sameQuestion treats one question as the same as another when its words are a character substring of the other's, so a short question can swallow a different, longer one. → AD19

Traced and found sound:
- normaliseSkeleton/normalisePlans/normaliseReveals: every field bounded and typed, ids matched against ID_RE, marks kept only while what they mark stands.
- applyRevealToSkeleton: a truth the X-Card withheld or one with no text is not revealed, and an already-played step or shown clue keeps its mark.
- selectRelevantSkeletons/planInPlay: a resolved plan is in play only when its subject id is among the ending ids, and ordering and the cap hold.
- planFiledFor/seedsWithPlannedEnemy/planRequestsFromSeeds: a re-narration of the same resolution reuses the filed plan's rolls and files no second plan.
- salience.js passesSalience/getSalienceThreshold: unknown values fail open, the settings read is wrapped, and tier ordering is derived from one list.
- storyPeople/culpritOffer: the player-character and command-vehicle exclusion goes through getPlayerActors, and a lone held connection yields newOnly.

Decision rows (the reader's):
- src/world/skeletons.js:606 applyPlanToSkeleton renames subject.name from a narrator plan for a vow plan with no alias kept of the old name. whoVowPlan (672) and the vowAsksWho readers reread the mutable name, so a rename from "Find who is raiding..." to "the raiders" turns a who-vow into an ordinary vow. This follows the 'narrated fact wins' rule but is not recorded for vows.
- src/world/skeletons.js:896 proseTellsTruth returns true for a truth with no telling words. The doc comment says so, and no decision row was checked.
- src/world/tellingWords.js:63 words() strips every non a-z0-9' character, so accented or non-Latin names ("Zoe" with a diaeresis, "Rios" with an accent) split into fragments or vanish. nameMentioned on a wholly non-ASCII name always returns false, while namesWrittenIn uses \p{L}, so the two readers disagree.

Not covered:
- The callers in secrets.js, narrator.js and worldJournal.js: I traced only the nameMentioned, vowAsksWho and sameQuestion consumers by grep, not the relay or the two-GM writes.
- I did not run any test to confirm the possessive mismatch; it is read from the code.
- I did not read the issue #353 body or the docs/decisions.md sections on hidden plans.

### SKEL03 — `src/session/sceneSeeds.js`, `src/session/openThreads.js`, `src/context/relevanceResolver.js`

Traced and found sound:
- sceneSeeds placeResult: zone results (Community, Engineering, Living, Medical, Operations, Production, Research) match registered derelict_area_* ids for both the starship and settlement zone tables; the NEW_ZONE redraw is bounded and returns null cleanly.
- sceneSeeds numbering: formatMaterial, markSeedsUsed and seedsForFlags all use the same numbered() filter. sidecarParser.normaliseBuiltFrom coerces n to an integer and caps it, so markSeedsUsed's strict e.n === i+1 is safe.
- sceneSeeds rendering: renderSeedsLine and renderSceneRolls escape all seed text, including the model-supplied 'used' words. renderSceneRolls only reads the flag and never rolls, so there is no per-client rolling.
- chooseSeed / aboutSeed: the weighted pick covers 1..faces with a last-element fallback, and the 'two' path excludes the first pick by object identity (the same references filtered by chooseSeed).
- openThreads vow linking: linkedOpenVow resolves by id first and then by a unique name only. resolveVowChoice and vowNameById match by id (vowId or Item id) and are fail-closed on closed or deleted vows.
- relevanceResolver: wholeWordPattern escapes names, and namesOneWordName guards one-word names. parseClassificationJson fails open to impliedEntity=false. The classification cache is only written on success, and entity refs are built from entity collections, so NPC cards are tagged entityType 'connection' and not returned as PCs.

Decision rows (the reader's):
- src/session/openThreads.js:92-104 questVows: a PC's 'background vow' is whichever vow comes first on the sheet that is not shared, including a completed one. If the first vow is fulfilled, the PC's remaining original background vow counts as a quest. That would make 'questInPlay' true and satisfy the Begin a Session 'no vow in play' check, although only a background vow is open. This may be deliberate (it follows the foundry-ironsworn first-vow convention) but I did not find it recorded.
- src/session/openThreads.js:97-99 questVows: PCs with a null actorId all share the key '' in `seen`, so only the first such PC's first vow is treated as background. Only reachable with actors that have no id, so very unlikely.
- src/context/relevanceResolver.js:521 parseClassificationJson returns the model's referenceType string unvalidated (not limited to pronoun/role/possessive/none). Currently only echoed in the result and never branched on, so harmless.

Not covered:
- Callers of sceneSeeds (sessionLifecycleDialogs, endSessionVignette, spotlightVignette): whether the canonical-GM gate and the single roll hold there. These are outside the slice.
- No hidden-plan, skeleton or Secrets-journal code exists in this slice. openThreads.js explicitly never reads a plan, so the plan-leak and plan-relay families could not be checked here.
- Entity getters (getConnection etc.) and actorBridge.getPlayerActors were not read beyond the grep for the vow fields.

### WJ01 — `src/world/worldJournal.js` 1–1519

Candidates:
- **WJ01.1** FACTION-PAGE-RENAME-FLAG-OVERWRITE (src/world/worldJournal.js:932) — A faction page the GM renamed in the journal sidebar has its identity flag rewritten to the new page name on the next mention. The next mention of the old name then starts a duplicate page. → AD22
- **WJ01.2** NARRATION-HISTORY-CAP-DELETES-OLDER-ENTRY (src/world/worldJournal.js:465) — The provenance history keeps only 3 earlier versions. If four or more removed narrations each rewrote an entry, the X-Card finds no surviving version and deletes the whole entry, even though a pre-narration version once existed. → AD104

Traced and found sound:
- recordThreat and updateThreatSeverity escalation: escalationSeverity compares SEVERITY_ORDER correctly (lower number is more urgent). An immediate threat is never lowered, and a resolved threat that escalates goes to active.
- findThreatPageVariant follows mergedInto chains with a seen-set loop guard. recordThreat resolves the variant name to the kept page's flag name, so a merged-away page is not reopened by the detector.
- recordLoreDiscovery: a narrator write never overturns a GM-ruled entry (isGmRuledLore). retracted, retractedAt and revealOf are always written explicitly, so setFlag's key-by-key merge leaves no stale value.
- retractSessionLore and restoreStruckLore: the retractedByTruth and confirmedBeforeStrike round trip is symmetric, and an entry held by another strike is handed on instead of restored.
- getOrCreateSessionLogPage: the in-flight map keyed by sessionId is set synchronously before the first await after the sync part of the creator, and cleaned up in a finally. Two concurrent makers share one creation.
- mergeDuplicateThreats: GM-only, closes the other pages (resolved plus mergedInto) instead of deleting them, merges history without duplicate summaries, and is capped by cappedThreatHistory.

Not covered:
- Lines 1597 onward (helpers revealTakenBack, supersededRevealOf and so on) were read only as far as line 1680. withoutStepsPlayedBy, linkKept, planKeptAsFiled, revertFactionStances and withdrawRollsCardsOfReveals are defined outside my slice and were not traced.
- renderPageBody, getOrCreateJournal, findJournal, escapeHtml and postContradictionNotification are in the second half of the file. I did not trace them, so the HTML round-trip and contradiction card dedup are not audited here.
- I did not trace the callers of the entityExtractor routeWorldJournalResults loop for concurrent upsertPage duplicates. upsertPage is a find-then-create with no lock, so two overlapping captures of the same new title could create two pages.

### WJ02 — `src/world/worldJournal.js` 1520–3038

Candidates:
- **WJ02.1** JOURNAL-CMD-DOUBLE-HYPHEN-TEXT (src/world/worldJournal.js:2423) — The documented `--` separator of !journal leaves a stray '- ' at the start of the stored text, so the GM's ruling is filed as '- the fact'. → AD103
- **WJ02.2** WJ-LAZY-JOURNAL-CREATE-RACE (src/world/worldJournal.js:2723) — Two overlapping first writes to a category whose journal is missing can each create a journal, splitting the record. → AD86

Traced and found sound:
- revertFactionStances: newest-first undo only reverts a stance the record still holds, so a later GM edit stands
- undoNarrationEntries version restore: writes explicit null for the keys setFlag would merge (revealOf, recordStance, secrets marks)
- withdrawRollsCards and withdrawRollsCardsOfReveals: gated on isCanonicalGM and idempotent through rollsWithdrawn
- renderPageBody: every interpolated field goes through escapeHtml, and the flag is the record, so the round trip is stable
- findPageByName and findFactionPage: look up by entry flag before page name, so a GM rename of a page does not make a duplicate
- renameFactionEntry: refuses to merge into a page that already holds the new name's key
- hiddenPlansInPlayWithout agrees with undoNarrationEntries about which version stands and which plans reopen

Decision rows (the reader's):
- src/world/worldJournal.js:2978 whispers to game.users.filter(u=>u.isGM), and an empty list would make the Narrative Review card public. The code treats a missing game.users as impossible and this is not recorded.
- src/world/worldJournal.js:3017 withdrawReviewCards gates on game.user.isGM rather than isCanonicalGM. With two GMs the second delete throws and is caught, so the effect is only a warning.

Not covered:
- Callers of postContradictionNotification and their canonical-GM gating, only partly traced: entityExtractor.js:1937 and consistencyCheck.js:206/600/640.
- Whether `previous` is capped, which would make planVersionFiled's 'oldest version' wrong.
- The first 1,520 lines of the file, which are outside this slice.

### WJ03 — `src/world/worldJournalPanel.js`, `src/world/journalSplitMerge.js`, `src/world/clarificationDialog.js`

Traced and found sound:
- Merge press (journalSplitMerge.js:252-324): the claim is released on failure and held on stale or success, _inFlight is cleared in a finally, and a repeated press copies only the pages still missing because extraEntries is re-read each time.
- Keep separate (336-357): a failed stamp releases the claim and tells the GMs. The path runs inside applyJournalMerge's try/finally.
- ClarificationDialog: close() settles through the #decided gate, so the X button resolves the prompt as 'none'. The dialog id is unique per instance, so there is no sticky #decided across prompts.
- Panel HTML: every interpolated name, title, detail and secret field goes through escapeHtml, and the data-* attributes are double-quoted.
- Panel actions: each GM-gated handler checks isGM before writing. The secrets section and the plan markers are built only when isGM, and openWorldJournalPanel refuses non-GM users.
- Contradiction card parse: the name is decoded once from an escaped <strong> and prefers the flag's subject. Override refuses a fact-continuity card rather than promoting lore by name.

Decision rows (the reader's):
- src/world/worldJournalPanel.js:125, 146, 228: Confirm lore, Dismiss assertion and Change severity gate on game.user.isGM, not isCanonicalGM(). They write campaignState or journal pages from any GM's click. This is probably tolerable because the writes are idempotent and user-initiated.
- src/world/worldJournalPanel.js:446 and 234: the severity select identifies the threat by its mutable name (data-name). With a duplicate-named threat page (the thing the Merge button repairs) the change targets whichever page updateThreatSeverity matches first.
- src/world/journalSplitMerge.js:157 and 169: when the 'secrets' category is split, the whispered merge card lists the Secrets-journal page names (plan subjects) in plain text. The panel deliberately collapses plans so a solo GM-player does not see them. It is GM-whispered only, but it weakens the X-Card and spoiler stance of issue #353.

Not covered:
- worldJournal.js internals (promoteLoreToConfirmed, updateThreatSeverity, findDuplicateThreats, journalEntryMatch, journalHoldsEntry), which are outside the slice.
- mergeTracksIntoLive and relayCardAction behaviour.
- secrets.js editSkeleton, revealSkeletonNow and retireSkeleton.

### WJ04 — `src/oracles/roller.js`, `src/oracles/customOracles.js`, `src/oracles/oracleConsult.js`, `src/oracles/oracleMemory.js`, `src/oracles/oracleFollowup.js`

Traced and found sound:
- rollYesNo: ORACLE_ODDS in schemas.js is 10/25/50/75/90 with r <= threshold meaning yes. The match rule (tens === ones, with 100 read as 00) is right at rolls 1, 11, 99 and 100.
- rollOracle and resolveDirective: the die comes from the table (custom tables use dieSizeForTable, built-ins d100), findResult is inclusive on both ends, and Roll twice, Roll three times, '(roll twice)' headings, action_theme, descriptor_focus and ref rows resolve with a depth cap and carry sufferRoutes from the leaves.
- customOracles save and remove: both re-read campaignState inside serialiseCampaignStateWrite and write a copy. The local registry is updated only after the write lands, and syncCustomOraclesFromState runs on every client from the updateSetting hook, so tables survive reload. Built-in ids cannot be overwritten or removed. Entry validation rejects gaps, overlaps and a start other than 1. Chat HTML is escaped.
- oracleConsult: the plan truth leaves the GM's client only as one of five odds words. The ask id is validated, the question is capped, and the asker waits at most 8 s and clears its timer and map entry in a finally. The odds matcher checks 'unlikely' before 'likely', so the substring overlap is handled.
- oracleMemory: the ring is capped at 8 and the drops by resolutionId and cardId replace the array without mutating other fields. oracleFollowup: the relay handler checks that the card is a raw oracle card, checks the author, and narrates a card once. dropOracleCardResult reads at its turn on the write chain and is canonical-GM only.

Decision rows (the reader's):
- src/oracles/oracleConsult.js:151-164 and 119: the consult answer travels on the shared module socket (GM_RELAY_SOCKET) with only the ask id as a check. Any client that sees the broadcast ask id can send a forged oracleConsult.answer and set the odds, and every client sees the plan-derived odds word (almost_certain or small_chance, which reveals the hidden truth). This looks like the trust model of decisions.md W81, but I did not find a decision that covers it, so I am not claiming a defect.
- src/oracles/oracleFollowup.js:77 and 109-113: the _narrated set is per GM client and is marked before the narration runs. If the canonical GM changes mid-session, the same raw card can be narrated twice. A failed narration is never retried, which is deliberate for a 'garnish' narration but unrecorded.
- src/oracles/roller.js:455-456 and 479-481: a Roll twice that lands on Roll twice again nests (4 leaves, up to the depth cap of 4). At the cap, the literal 'Roll twice' text is returned as the result. The play-kit text has no 'roll twice' rule to check against (grep found none), so I could not tell whether it is deliberate.

Not covered:
- Callers in src/index.js (handleOracleCommand, the oracleMemory capture hook) and the gmRelay handlers were not read beyond the resolveOracleTableId lookup at src/index.js:5420-5428.
- The table data files under src/oracles/tables/ were only grepped for directive wordings, not checked row by row against the rulebook.
- Nothing in this slice touches World Journal pages or the truths generator.

### WJ05 — `src/truths/generator.js`, `src/truths/tables.js`

Traced and found sound:
- rollCategory/findEntry: d100 with inclusive min/max; every table covers 1-100 with no gap or overlap (3 entries 1-33/34-67/68-100; sub-tables contiguous), so rolls 1 and 100 resolve
- storeWorldTruths: journal chosen by flag or recorded id (not by name), write goes through writeOwnedFields limited to WORLD_TRUTHS_FIELDS, caller copy mutated only after the write lands
- parseSystemTruthsHtml/htmlText: tags stripped before entities decoded, so an escaped '&lt;x&gt;' in a truth stays text; custom vs inspiration paragraph handled; round trip of module output is not re-parsed (flag is canonical for module journal)
- reconcileSystemTruths: leaves a module-owned linked journal alone, newest-save-wins comparison by _stats.createdTime, writes only on difference
- generateLoreRecap: recap persisted via owned-field write on the chain, error surfaced to user, chat card output escaped through proseToHtml; Claude output is plain prose and is only displayed and stored in loreRecap
- formatTruthsAsHtml interpolates table text unescaped, but its inputs are only the static TRUTH_TABLES/SUB_TABLES strings (rolled), never model or user text

Decision rows (the reader's):
- src/truths/generator.js:713 - for a non-module (system dialog) journal, !lore summarises entry.pages.contents[0] rather than the page truthsPageHtml selected; if a GM reorders or adds a page ahead of the truths page, the recap reads the wrong page (or hits the empty-page warning). Unrecorded, low impact.
- src/truths/generator.js:695 - the worldTruthsJournalId repair in callLoreRecapNarrator gates on game.user.isGM, not isCanonicalGM(); with two GMs running !lore concurrently both write the link (idempotent same-value write through the chain, so likely harmless).

Not covered:
- Callers of storeWorldTruths, recordSystemTruths and reconcileSystemTruths (index.js and hooks) and writeOwnedFields in src/factContinuity/sceneLifecycle.js were not traced, as they are outside the slice
- Did not check the table texts against the verbatim Starforged truths book; ranges and the sub-table die sizes are consistent with the usual d100 splits

### SESS01 — `src/session/swearVow.js`

Candidates:
- **SESS01.1** SWORN-CARD-CLOCK-SEGMENTS-UNCOERCED (src/session/swearVow.js:78) — The sworn card announces a clock size (for example a 5-segment clock) that the vow item never gets, because the item silently coerces unsupported sizes to 6. → refuted by its checker — The only producer of incitingMeta.clock is splitSuggestedClock (src/session/incitingIncident.js:121-139), which snaps any requested count to the nearest of [4,6,8,10,12]. That is the same set createCharacterProgressItem accepts, so plan.vow.clock.max is always valid and the coercion to 6 never fires on a real path. The reader said they had not checked this.
- **SESS01.2** SWORN-CARD-CRISIS-SEGMENTS-UNESCAPED (src/session/swearVow.js:402) — The immediate-crisis segment count from the card meta is put into chat HTML without escaping, and the clock is created with the unvalidated value. → refuted by its checker — The only producer of meta.immediateCrisis is splitImmediateCrisis (src/session/incitingIncident.js:158-177). It matches /\((\d+)\s*segments?\)\s*$/ and requires digits only. It then snaps the value to a member of VALID_TENSION_SEGMENTS, so segments is always a validated number. Malformed model JSON cannot reach the field, because it is parsed from a text label line and not from JSON. Both the card (incitingIncident.j

Traced and found sound:
- applyCardRollerFollowup (src/moves/cardActions.js:1028) releases the claim when the forced post throws, so applyPlayerVowSwearFromRelay does not leave swearRolled stuck on a failed post. A session-gate drop is handled through sourceCardFlag and releaseSourceCard (src/index.js:2023), which I did not read.
- applyRewardPickFromRelay: the in-flight set and the rewardChosen claim are released or closed on every branch inside try/finally. The stale-option text check works. The reward is always the card's own option text, never the click's.
- registerSharedVowSyncHook: queued newest-wins pass with a per-copy try/catch, a mirror option against re-entry, canonical-GM gate, and sync.running reset in finally.
- createCharacterVowItem stamps vowId and sharedVow in the create call itself (actorBridge.js:2326-2340), so the createItem hook's shouldOfferVowSetup cannot double-offer a shared vow copy.
- applyPlayerVowSwearFromRelay and applyVowTargetMakeConnection: the holder or a GM is checked by applyCardRollerFollowup, using the card's actorId and not the payload's. offers() restricts the PC to the card's swornActorIds. There is a one-claim-per-PC key.
- applyPlayerVowLinkFromRelay: the claim is made before the write, and the claim is released on no-copy and on write-refused. The connection is looked up by id in campaignState.connectionIds, and a duplicate name links by name only.

Decision rows (the reader's):
- src/session/swearVow.js:263-292: the vow target NPC is created, and its enrichment and agenda planning run, before markCardSworn (line 307). Two concurrent swears of the same card, both passing the alreadySworn check from the unmarked card, would each run createClock for the immediate crisis (line 247, not idempotent) and propose rewards twice. This looks serialised by the move pipeline lock, but nothing in this file records that.
- src/session/swearVow.js:1053 and 1037-1041: refreshVowCardLinkRows still rewrites the link row of a player-vow card whose swear has already been rolled (it filters on playerVowCard, not linkedConnection and not vowGone, but not on swearRolled). A link made after the swear is still allowed. Probably intended; not recorded.
- src/session/swearVow.js:1313-1317: reconcileUnswornVowCards marks a vowId as seen from the newest card before checking whether that card is swearRolled. This is correct for the newest-card rule, but an older open card for the same vow is never looked at.

Not covered:
- I did not read src/index.js's GM-side swear branch, the createConnection internals, or the narrateAndPostVowSwearing write-back of campaignState (whether the working copy at :192-195 is saved as a whole object).
- I did not read docs/flows/vow-flow.md or session-record-flow.md, and I did not grep docs/known-issues.md or docs/decisions.md for the two low candidates.
- setSharedVowReward, setVowLinkedConnection and reconcileVowLinks live in other files and were not read.

### SESS02 — `src/session/lifecycle.js`, `src/session/incitingIncident.js`, `src/session/campaignStart.js`, `src/session/quickstart.js`

Traced and found sound:
- Session mint: rollSessionIfDue then mintSession then the caller's persist of SESSION_MINT_FIELDS. The held-result keep is merged back field by field, the scene is closed under the old id, and the mint note clears via noteSessionReplaced. Campaign Start's Begin and applyBeginSession both wait on sessionMintsSettled and work on a deepClone.
- Idle logic: sessionNeedsMint, sessionInPlay and touchSessionActivity measure from the later of the mint stamp and the activity stamp. A stamp only counts for the session it names. Ended or idle sessions are never revived. The in-flight flag is released in a finally and the stamp has its own setting, so it cannot overwrite campaignState.
- mintSession session numbering: an unbegun closing session hands its number on, and a begun or active one increments it. closingSessionUnbegun and the summary skip agree with that.
- Inciting-incident parsing: matchLabelLine uses constant labels only, so no unescaped model text reaches a RegExp. Clock and crisis segment counts snap to supported sizes, and a missing or zero count gives null. Card prose goes through proseToHtml, which escapes & < > and the double quote. Every other model-derived field goes through escapeHtml.
- runIncitingIncident premise persist: it writes onto the store through persistSceneLedgerFields, not the whole cached state. It sets the premise on the caller's object only after reading the store back. A refused write posts the whispered premise-not-saved notice.
- Campaign Start: the confirm dialog's catch and its close return a falsy value, so it settles. Every phase is try/caught. Phase 4 writes only its own fields via writeOwnedFields. Quickstart is GM-gated, and its stat array and distinct-pick helpers are correct.

Decision rows (the reader's):
- src/session/campaignStart.js:165-175: Campaign Start's Begin stamps sessionStartedId and flips the gate, but skips what applyBeginSession does around it (sessionLifecycleDialogs.js:485-508). It does not clear questFocus or connectionFocus, does not set sessionFocus, does not record the session.begun edge, and does not call reportSnapshotEvent('session_begin'). record.js:218-240 appears to reopen the record with a session.begun at the next event, so this is probably deliberate (the file header says campaign-start sessions open clean). Nothing in decisions.md records it.
- src/session/incitingIncident.js:458 and :528: the premise persist and the post-narration capture are gated on game.user.isGM, not isCanonicalGM(). With two GMs, an explicit !incite or Session-panel press on each would write the premise twice. A player-client !incite correctly skips both. This is probably acceptable because the action is explicit, but it is unrecorded.
- src/session/campaignStart.js:136-144: phase 3 passes the cached campaignState from game.settings.get (readCampaignState does not clone it) into finalizeEntity, while phases 4 and 5 deepClone. If finalizeEntity mutates its argument, a refused write would leave the cache ahead of the world. I did not trace finalizeEntity.

Not covered:
- Callers of runIncitingIncident (the Session panel, the !incite relay in index.js) and the ⚔ Swear this vow click handler: they are outside this slice, so double-swear, wrong-PC credit and abandoned-swear sheet state were not examined.
- applyBeginSession, applyEndSession, applySafetyFlag and applyTakeBreak payload trust (src/safety/sessionLifecycleDialogs.js): only lines 430-560 were read, for comparison with Campaign Start's Begin.
- keepEveryHeldResult, endScene, getRollingSessionSummary and persistSceneLedgerFields internals.
- Vignettes, the cutaway or spotlight, and the Private Channel: none are in this slice.

### SESS03 — `src/session/galleyVignette.js`, `src/session/endSessionVignette.js`, `src/session/spotlightVignette.js`, `src/session/vignetteHistory.js`, `src/session/sceneRecords.js`

Traced and found sound:
- collectGalleyParticipants: PC roster comes from getPlayerActors, which excludes NPC cards. Present/absent is split by user.active, with the GM-run PC present only while a GM is online and no player owns it. Traced and consistent.
- postGalleyVignetteCard, postEndSessionVignetteCard and postSpotlightVignetteCard: model prose goes through proseToHtml, which strips markup and then escapes &, <, > and quotes. The closing's npcName goes through escapeHtml. No unescaped model text reaches chat content.
- chooseClosingSubject: the table's connection focus is used only when it fits exactly one connection and that person was not with the characters. Otherwise the die runs over the people who were not present, excluding the last closing's subject while another exists, then falls back to a settlement pool. No empty-pool crash: chooseSeed returns null and composeClosingScene returns null (no closing).
- composeSpotlightScene: rejects any roll that is not an integer in 1..100 and reads the result from the oracle table itself, so a relayed player payload cannot put words in the prompt. The 'introduce' latitude is applied only when the about pool is empty.
- sceneRecords readers: all go through readOr (fail-open). tableClocksOnRecord omits hidden-plan clocks (planId). connectionsInPlay omits severed connections (active false). sectorSettlements prefers the canonical settlement records and applies the sector filter.
- vignetteHistory.earlierVignettes: skips X-Carded, burn-superseded and fallback cards, and takes the newest N whole. Pure.

Decision rows (the reader's):
- src/session/endSessionVignette.js:174 and :216 decide who was with the characters using wholeWordsFit(n, o.name). That helper (src/context/relevanceResolver.js:621) is symmetric: it passes if either string contains the other as whole words. A present entry 'Ash Kovac' therefore also rules out a different connection named 'Ash' as the closing subject. Likewise a frame location 'Hollow Spire docks' rules out a settlement 'Hollow Spire Annex'. This is identity by name rather than by stable id. It is bounded by the whileAnother fallback and needs a name-collision input, so I could not tie it to a concrete wrong result.
- src/session/galleyVignette.js:386-390 removes the player characters from 'With them at the end' by lowercased actor name (a name-keyed Set). A recorded NPC card sharing a PC's name would be dropped. Low value and unlikely.
- src/session/galleyVignette.js:102 treats a player as owning an actor via testUserPermission(user, 'OWNER') or ownership level 3. In a world where an actor's default ownership is OWNER, every connected player owns every PC. A PC with no connected assigned user then falls to absent instead of GM-present, because `!owner` is false. That depends on the world's ownership setup, so it is not a clear defect.

Not covered:
- The begin/end session orchestration itself (src/safety/sessionLifecycleDialogs.js beginSessionOnce, endSessionOnce, narrateSpotlightAtBegin; the relayed applyBeginSession and applyEndSession) is outside this slice. I only confirmed the callers at sessionLifecycleDialogs.js:657-731 and :1113-1127.
- sceneSeeds.js (chooseSeed, rollOpeningSeeds, formatMaterial) was not read, so the weighted die and its handling of empty pools are unverified.
- Private Channel, the vow-swear paths and the safety dialogs are not in this slice.
- known-issues.md and decisions.md were not grepped, because no candidates were kept.

### SESS04 — `src/safety/sessionLifecycleDialogs.js`

Candidates:
- **SESS04.1** CLOSING-VIGNETTE-SCENE-END-STALE-SESSION (src/safety/sessionLifecycleDialogs.js:1148) — The closing cutaway's deferred endScene can clear the scene of a session Begun in the meantime. → refuted by its checker — endScene's final write is guarded against exactly this. persistEndedScene (sceneLifecycle.js:460-463) reads the store's currentSceneId. If it differs from the scene being ended, it sets `another` and passes an empty field list to mergeOwnedFields, so no scene field is written onto the latest store and the new session's scene stays open. The reader had not read this part of endScene.

Traced and found sound:
- Begin a Session runs once per session. sessionAlreadyBegun is checked on the client, then re-checked on the canonical GM at 472 on a clone after rollSessionIfDue. _beginChain with a bounded wait serialises it, and the begun stamp is written before the start effects, so clocks, momentum and vignettes do not double.
- End a Session runs once. sessionAlreadyEnded gates endSessionOnce, correctEndedSession pays the bonus only for the first focus (hasFocus), and the gate write goes through writeOwnedFields before the Claude calls. The relayed-failure notes are posted, and the write error is rethrown after the note.
- swearBeginVow trusts nothing from the payload. The actor must be a PC via isPlayerCharacterActor, the requester must pass requesterOwnsActor (ctx.requester is resolved on the GM from the relay, runGmAction gmRelay.js:436), the name is cut, the rank is whitelisted, and the failure whispers go to the requester and the GMs only.
- Private safety flags are filtered out of the dialog's list and count for non-GMs (73-74). All user, relay and model strings reaching HTML go through escapeHtml or proseToHtml.
- Opening-scene chain: spotlight, then clock vignettes, then galley, each waiting on the one before it through settledWithin with a 60 s bound. The spotlight scene is ended only when it opened its own scene (sceneBefore null). includeGalley=false skips the galley and warms the cache only when nothing else narrates.
- Momentum failures: each PC's award is its own write, and refused awards go to the payoff failure card with a Retry. The already-ended and already-begun notes name the outstanding Retry items.

Decision rows (the reader's):
- src/safety/sessionLifecycleDialogs.js:1375-1380 applyMomentumToAllPlayers gives +1 momentum to every PC from getPlayerActors(), including PCs whose players are absent, for the Spotlight Vignette and the End focus. This may be deliberate ('all players'). The play kit says the player takes it; nothing found records the choice.
- src/safety/sessionLifecycleDialogs.js:995-1021 endSessionOnce keeps held results (keepEveryHeldResult) but never checks campaignState.pendingMove or an open move or round before ending the session. A move mid-resolution can finish into the ended session. It may be accepted because the held-result decision (#362 D5) covers only held results.
- src/safety/sessionLifecycleDialogs.js:436-443 applyBeginSession takes vignetteRolled from the payload, and any player's client can assert it, so one Begin can grant all PCs +1 momentum without a roll. Anyone may press Begin, so this may be deliberate trust.
- src/safety/sessionLifecycleDialogs.js:736-744 writeSpotlightVignette sets narrated=true only after postSpotlightVignetteCard resolves. If the card post throws after narration, the catch leaves narrated false and postSpotlightUnwrittenCard also posts 'the narrator did not write it', so the table sees a narrated card and a note saying none was written. Low impact.

Not covered:
- The dialogs' DialogV2.prompt rejectClose behaviour on X-close, and their callers (the !begin-session and !end-session chat commands).
- The bodies of endScene's final write, advanceCampaignClocksForBeginSession, composeSpotlightScene and keepEveryHeldResult, which were not read in full.
- Vow-flow, private-channel and vignette modules outside this file.

### SESS05 — `src/safety/sessionDialogs.js`, `src/private-channel/app.js`, `src/private-channel/narrate.js`, `src/private-channel/context.js`, `src/private-channel/transcript.js`, `src/private-channel/publish.js`, `src/private-channel/index.js`

Candidates:
- **SESS05.1** PRIVATE-CURRENT-LINE-SENT-TWICE (src/private-channel/app.js:258) — Every private-channel narrator call carries the player's current line twice: once as the last transcript turn and again as PLAYER MESSAGE. → AD34

Traced and found sound:
- Take a Break: DialogV2.wait uses rejectClose:false, so closing with X resolves null and the dialog returns without a request. 'Move on' goes through the GM relay and a throw becomes an honest not-recorded note.
- Set a Flag and Change Your Fate use DialogV2.prompt, whose rejectClose defaults to false (foundry-api-reference.md:692). Closing with X settles the promise.
- applySafetyFlag, applyTakeBreak and applyPrivateJournalCreate: the payload is sanitised (text trimmed and capped, visibility coerced), the author comes from ctx.requester, and writes go through serialiseCampaignStateWrite on a copy.
- publishToMainChat and applyPrivateChannelPublish: the publishing userId is honoured from the payload only when ctx.requesterIsGM. The ask is released in a finally, the wait is bounded, and a late answer is still told. The X-Card is re-checked after the Private Lines check.
- PrivateChannelApp #onSend and #onPublish: busy and publishing are cleared in finally, and an unanswered line is handed back to the input box.
- transcript.js flush chain: batches leave the buffer only after the page write lands. A failed batch is re-queued ahead of newer turns, and loadSessionTurns reads writing, batches and page without duplicating them. The journal is owner-flagged per user rather than found by name.

Decision rows (the reader's):
- src/private-channel/transcript.js:536 `if (html && current.endsWith(html)) return page;` is the idempotency check for a retry. A later batch whose rendered HTML is byte-identical to the page tail would be silently dropped as 'already written'. This needs an identical exchange, so it is unlikely. The check is not recorded as deliberate beyond AB05.
- src/private-channel/publish.js:299-301 checks a reflection only against the OTHER players' Private Lines when any exist, and against all lines when it does check. If only the publisher has lines, nothing is checked. This follows the stated design (the publisher's own narrator already ran under their lines).
- src/safety/sessionDialogs.js:84 whispers a private flag to the GMs, but applySafetyFlag stores it in the world-readable campaignState.safetyFlags. known-issues.md around lines 1707 and 3378 already records this as 'world data a console can read'. I dropped it as already recorded.
- src/safety/sessionDialogs.js:293 stores Take a Break's +1 as a single world-level nextMoveAdd, which the next roll by any PC consumes, and a second Take a Break overwrites it instead of stacking. This matches the rule's 'you or an ally takes +1' reading, but no decision row was grepped for it.

Not covered:
- Callers of the gmRelay handlers (GM_ACTIONS registration and ctx.requesterIsGM construction in src/multiplayer/gmRelay.js) were not read. I trusted the ctx contract as documented.
- sessionLifecycleDialogs.js (Begin/End a Session) is outside this slice. Only the flag-listing lines 55-95 were read, to check that private flags are filtered for non-GMs.
- speaker.js resolveUserActorId and the narrator.js helpers (buildPrivateChannelStory, getActiveCharacter) were not audited. I treated their behaviour as documented.

### REC01 — `src/record/record.js`, `src/record/store.js`, `src/record/events.js`, `src/record/pages.js`, `src/record/cards.js`, `src/record/read.js`

Candidates:
- **REC01.1** READ-MUTATES-STORED-SNAPSHOT (src/record/read.js:406) — The read rewrites names inside the stored session.begun / session.ended objects in memory, so a rename that is later undone still shows the new name until the client reloads. → dropped by the lead — checker refuted the visible effect; only an in-memory in-place write with no wrong output
- **REC01.2** RESUMED-OPEN-MARKED-BEFORE-WRITE (src/record/record.js:231) — The session is marked as opened before the batch lands, so if the first write fails the mid-session-upgrade session.begun is never retried and the session's record never opens. → AD73
- **REC01.3** DID-DEDUPE-KEY-TOO-COARSE (src/record/read.js:104) — The shared-vow copy dedupe key is kind + vow + to + how + connectionName, so a later, genuinely separate change to the same vow with the same values is dropped from the read. → AD96

Traced and found sound:
- Append path (record.js queueEvents, flush, store.js appendRecordEvents): one dotted update a page, seq taken from max(stored seq, _seqSeen), serial on _chain, and onRecordChain orders the X-Card blank after the narration.removed event.
- Relay path (applyRecordAppendFromRelay): only a GM requester is accepted, each event is rebuilt against its row, the batch is capped at 50 events and the text at 20k characters, and the X-Card blank check uses the canonical GM's own campaignState.
- buildEvent: the field and ref whitelist, plain-JSON copy of d, and late events stamped with an already X-Carded narration id stored blanked and marked removed.
- blankRemovedNarrations: updates every page, writes null to the row's blank fields (needed for key-by-key merge), skips events already removed, and guards the text write with typeof string.
- readRecord corrections order: superseded dropped first, an X-Card keeps the move and the sheet changes, a truth that waits for its narration joins that narration's beat, and a strike removes the entry and sets leaveOut only for non-X-Card strikes. The `through` span includes correction kinds, so a view over a span is made stale by a later correction.
- cards.js card hook: canonical-GM-gated, bond roll cards recorded once by message id (ref.res bond-<id>), narration needs narrationText, and the question event is recorded before the narration event.

Decision rows (the reader's):
- src/record/store.js:174 and read.js:529 — an X-Card blanks only events stamped with the removed narration's id (ref.nar). The player's own `line` event text (and a `choice` or other event stamped with only a res id) stays stored in the page flag, and is hidden only at read (b.line = null). The decision D3 text says a safety tool must not leave what it removed retrievable, but a line is the player's words, not the narration's. Unrecorded whether the line is meant to stay stored.
- src/record/record.js:205 — a stale page drops the whole batch of events with only a console.warn (no card to the GM). Matches the header's 'a stale page writes nothing', but the loss is invisible to the table.
- src/record/read.js:699 — correctNames overwrites sheet.changed `name` with the owning actor's current name even for asset-track changes, whose recorded `name` is item.name (sheetWatch.js:248). The item name is dropped and the speaker-prefix in sessionLogView.js:84 and recapView.js:99 shows the owner. changeText ignores name, so only the prefix is affected. Probably harmless, but unrecorded.
- src/record/read.js:197 — recordStamp's comment says event ids are 'unique, and growing', but newId is foundry randomID (random, not monotonic). The stamp still changes on every append because seq and count change, so it is harmless, but the comment is wrong.
- src/record/read.js:239 — campaignCorrections carries removals and renames across sessions but not truth.struck / truth.confirmed. A strike recorded on a later session's page against an earlier session's truth does not reach that session's read. earlierScenes.js:235 files the strike under the truth's own session, which covers that path; other strike writers (retractions.js, correctionDialog.js) were not traced for the session they stamp.

Not covered:
- phrasing.js wording (not in this slice)
- callers of recordEvent and the sheet watch (sheetWatch.js, gmRelay recordChoice, ledgerDiff.js)
- summaryView / recapView / sessionLogView cache keying
- Chronicle code (chronicle.js, chronicleView.js)
- session boundary stamping: which session an event gets after End a Session (lives in the lifecycle code that clears currentSessionId)
- journal page size growth: all events of a session sit in one flag on one page, with no split

### REC02 — `src/record/recapView.js`, `src/record/summaryView.js`, `src/record/sessionLogView.js`, `src/record/sessionCardView.js`, `src/record/chronicleView.js`

Traced and found sound:
- Summary view to Session Log page: the story is part of the log's sourceHash, and narrator.js:4299 and :4440 call renderSessionLog after writeRecordView(sessionId,'summary',...), so a new summary does reach the page.
- summaryState validity: the view is checked against the source rebuilt through view.through, so a correction inside the span invalidates it and later play only makes it behind. Sound.
- citedRecap and summarySource: sentences with no sent id are dropped, question beats are unnumbered, and struck truths are listed as did-not-happen. Sound.
- Session Log renderNow runs on the record chain and only on the canonical GM. The hash covers read.hash, story, page name and the enabled flag, so toggling sessionLogAutoWrite re-renders. All text goes through escapeHtml.
- sessionCardView builds its HTML with escapeHtml on every dynamic field. Burned or improved moves appear once, because the read has already folded them into one move.
- chronicleView scribe, retractStruck and retractSuperseded are all canonical-GM gated. entryTellsItsBeat and entryReadsItsBeat fail open when there is no event id, session or hash, and that is documented in the file.

Decision rows (the reader's):
- src/record/recapView.js:164 and :174 build beat ids as `s${session.number}-${n+1}`, falling back to `s${i + 1}` when a session has no number. Two sessions that share a number (summaryView.js:378 uses findLast 'newest of that number', which suggests duplicates are expected), or an unnumbered session at index 1 beside a numbered Session 2, would give duplicate ids. `unspent[l.id]` would be overwritten and a citation would be ambiguous. I could not show how a duplicate number arises, so it is not a candidate.
- src/record/recapView.js:180 keeps only the last 24 lines of each non-newest session, after the lasting filter. A session with more than 24 LASTING beats loses its oldest lasting beats silently, and the 'left out for length' note appears only for the size cut at :195. The oldest lasting beats are never told, and citedRecap's missing list cannot ask for them.
- src/record/sessionCardView.js:131 counts every beat with a `move` as 'resolved', progress moves and moves with no outcome included, and only strong hits are tallied. This is probably intended wording.

Not covered:
- read.js, pages.js, store.js and phrasing.js internals (outside the slice). I did not check how readRecord assigns session `number`, or whether two sessions can share one.
- character/chronicle.js (retractChronicleOfNarrations) and chronicleWriter.js, so I could not tell whether a non-owner client's Chronicle write is refused silently.
- The narrator.js callers of summaryState, summarySource and the recap view.
- Whether summaryView's module-level memo goes stale on a live actor rename. The fingerprint holds no actor names, and I did not trace it.

### REC03 — `src/record/phrasing.js`, `src/record/sheetWatch.js`, `src/record/ledgerDiff.js`, `src/record/trackDiff.js`, `src/record/tableSnapshot.js`, `src/character/chronicle.js`, `src/character/chronicleKeeps.js`

Candidates:
- **REC03.1** CHRONICLE-AUTO-ENTRY-DOWNGRADED-ON-PLAYER-RELAY (src/character/chronicle.js:336) — An automatic Chronicle entry requested from a non-GM client reaches the canonical GM as a plain player annotation: its type, narrationId, eventId and sourceHash are dropped, so X-Card, strike and supersede cannot take it back. → refuted by its checker — The scribe can never run on a player's client. It is scheduled only from a record listener that starts with `if (!isCanonicalGM()) return;` (src/record/chronicleView.js:206). `writeChronicleEntry` also refuses non-GM clients with `if (!globalThis.game?.user?.isGM) return null;` (src/character/chronicleWriter.js:171). The relay therefore always carries `requesterIsGM` true for the writer's adds, and `addableEntry` kee
- **REC03.2** CHRONICLE-WRITER-RELAYED-ADD-REPORTED-WRITTEN (src/character/chronicle.js:271) — On a non-canonical client requestChronicleEdit resolves {ok:true, relayed:true} with no result, so the writer treats a refused or never-applied add as written. → refuted by its checker — The only production path to writeChronicleEntry is registerChronicleScribe (src/record/chronicleView.js:206), which starts with `if (!isCanonicalGM()) return;`. On the canonical GM, requestGmAction (gmRelay.js:655-658) runs the action locally and returns {ok:true, relayed:false, result}, so a refusal shows as applied:false and is caught at chronicleWriter.js:241. The relayed:true branch (gmRelay.js:676) is never reac
- **REC03.3** PROGRESS-BOXES-HIDE-TICK-MOVE (src/record/phrasing.js:155) — A progress mark of fewer than 4 ticks is worded as 'progress on X 1 → 1 boxes', which says nothing moved. → AD97

Traced and found sound:
- chronicle writeChronicle per-actor promise chain: a failed write never wedges the chain, and the tail is cleaned up
- chronicle findChronicleJournals: identity by flag, a legacy journal adopted only when the name is unique, a merged split journal folded on the next write
- chronicle applyChronicleEditFromRelay: ownership check, re-type and delete GM-only, text clamped, ids regex-checked
- trackDiff.trackEvents: vow and connection twins excluded, an unfinished removal gives track.ended with completed:false, a new track gives begun with no spurious progress.marked
- ledgerDiff.ledgerEvents: set, confirmed and struck separated by truth id, and an X-Card or supersede retraction not counted as a table strike
- tableSnapshot.recordSessionEdge: sheets are read before the first await and the event is stamped with the earlier time
- sheetWatch: before value stamped on the requesting client, only the canonical GM records, mirror and module causes distinguished, a hand edit gets by:'hand'

Not covered:
- Callers that supply recordCause to sheet writers, and moduleWriteInFlight timing: a GM hand edit overlapping a module write on the same actor could be tagged module (not traced)
- Whether the scribe can run on a non-GM client (needed to confirm candidate 1)
- read.js consumers of these events, and the append, page-size and id-collision behaviour of record.js (outside the slice)
- chronicleKeeps.lastingChangeOf labels a progress-move miss 'a track brought to its end'; not traced to see whether the label reaches any view

### REC04 — `src/character/chronicleWriter.js`, `src/character/chroniclePanel.js`

Traced and found sound:
- Scribe trigger: registerChronicleScribe gates on isCanonicalGM() (chronicleView.js:206) before scheduling, so two GMs do not both write; the writer's own game.user.isGM check is then redundant but harmless.
- Subject PC: resolveActorId checks isPC(actorId) for the narration actor, uses the round cast filtered to PCs (name matched case-insensitively, else first cast member), so NPC character actors do not get Chronicles from the scribe path.
- Write path: requestChronicleEdit -> gmRelay 'chronicle.edit' -> applyChronicleEditFromRelay checks requesterOwnsActor, X-Card (isNarrationXCarded) and entryTellsItsBeat at the add's turn on the actor's write chain; a non-owner refusal is surfaced by the panel's #edit warning, not silent.
- Panel edits go by entry id against stored entries (changeEntry), not the panel's stale copy, so a pin/delete/re-type cannot erase an entry written since the last render.
- Panel HTML: every interpolated value (actorName, type, id, text, date) goes through escapeHtml; model text from the scribe cannot inject markup. parseEntry tolerates fenced, malformed or missing JSON by returning null (no write).
- Hook registerChroniclePanelHooks compares page.parent flag chronicleActorId (stable id) with the panel's actorId, so a renamed actor still re-renders.

Decision rows (the reader's):
- src/character/chronicleWriter.js:456 and :461 - resolveActorId returns a non-PC narrationActorId's beat to campaignState.characterIds[0] / the first player Actor when the narration's actorId is not a player character, so the beat could land in the wrong PC's Chronicle. The header comment names this fallback deliberately (first PC only for a narration that names none), but a narration that names a non-PC actor (not 'none') is not recorded as covered.
- src/character/chronicle.js:53 (called from chronicleWriter.js:240) - addChronicleEntry has no idempotency by eventId: a second scheduleChronicleEntry for the same narration event (a record event re-announced through onRecordWritten, e.g. after a re-write of the same event) would append a duplicate automatic entry. I found no re-announce path in my slice, so I did not keep it as a candidate; it is worth checking against onRecordWritten's callers.
- src/character/chroniclePanel.js:191 - togglePin flips the pin as last rendered (!shown?.pinned), not the stored value; two clients toggling the same entry both send pinned:true. Idempotent absolute value rather than a toggle, probably intended and trivial.

Not covered:
- gmRelay.requestGmAction behaviour with no GM connected or with two GMs (outside slice)
- onRecordWritten callers and whether an event can be announced twice (record/ store, outside slice)
- chronicle.js writeChronicle chain and page-size splitting of the Chronicle journal page (outside slice)
- beatSource/factLines/ownWords in record/chronicleView.js lines 1-100 and phrasing.js wording

### CHAR01 — `src/character/actorBridge.js` 1–1294

Traced and found sound:
- applyMeterChanges: reads live sheet values, clamps health 0..5 (4 wounded house rule, recorded), spirit 0..5 (3 shaken), supply 0..5, momentum -6..momentumMax; writes only .value; refuses stale page; invalidates the snapshot cache.
- Snapshot cache: invalidated by writes in this file, by the updateActor hook, and by createItem/updateItem/deleteItem hooks (index.js:3967-3969), so asset/vow reads are not stale.
- isPlayerCharacterActor / getPlayerActors exclude NPC cards via the entityType flag, and no PC-only path in this slice resolves through game.user.character (getActor's default is explicit and documented).
- moduleUpdate / moduleWriteOn release the in-flight counter in finally; holdingSystemNotes releases its holder on both the success and error paths.
- readAssetAbilityTexts filters on a.enabled and reads abilities[].description; companion and vehicle track writes clamp to track.min..max and report refused writes instead of throwing.
- sheetXp matches the documented legacy formula: 2 XP a box, 1 XP a box past 40 ticks, minus spent.
- writeSheetLegacy and writeSheetSupply skip a write when the value is already there, and both go through the stale-page refusal.

Decision rows (the reader's):
- src/character/actorBridge.js:816-817 wounded caps health at 4 and shaken caps spirit at 3 (applyMeterChanges). This is not in the rulebook. It IS recorded as a house rule (decisions.md 'Issue #362 D9', playkit coverage line 63), so it is not a candidate.
- src/character/actorBridge.js:1230-1232 setCommandVehicleConditions writes the STARSHIP asset and does not call invalidateActorCache. Only the Item-owner hook covers it. Low impact because the hook index.js:3967-3969 invalidates the owner on updateItem, so it is probably fine.

Not covered:
- momentumBounds, meterValue, countImpacts and recalculateMomentumBounds (lines 2500-2587) are outside the slice; only their call sites here were checked.
- I did not check the vendor schema field by field for system.track, system.conditions or system.legacies. Those paths agree with the file's own comments citing vendor asset.ts and character.ts.
- The callers of holdingSystemNotes and withoutSystemNotes were not traced, so concurrent-span interleaving was not tested.

### CHAR02 — `src/character/actorBridge.js` 1295–2587

Candidates:
- **CHAR02.1** BOND-RANK-NUMERIC-MIRROR (src/character/actorBridge.js:2238-2249 (and :2317-2319 on create)) — The bond rank mirror writes the rank name into a field the code elsewhere says the vendor stores as a number, and its equality guard can never match. → AD109
- **CHAR02.2** BOND-MIRROR-COUNT-ON-FAILURE (src/character/actorBridge.js:2015-2019) — The bond mirror writers count and cache-invalidate an item whose write was refused, so the return value claims it was updated. → dropped by the lead — no caller reads the count (checker); no visible effect
- **CHAR02.3** VOW-LINK-CLEAR-HALF-WRITE (src/character/actorBridge.js:1721-1727) — clearVowLinksToConnection clears the name and the id in two separate writes, so a refusal between them leaves a vow with an id and no name. → AD71

Traced and found sound:
- applyCompanionHealthChange and applyVehicleAssetIntegrityChange: clamped to the track min..max, no-op without a write, refused writes returned and not thrown
- momentumBounds and recalculateMomentumBounds: max 10 minus impacts, reset 2 minus impacts clamped at 0, only a clamp write, bases never written back
- advanceVowClocks and revertVowClocksForBurn: the lockstep map keeps shared-vow copies in one clock, with no double advance or double rewind
- bondItemsFor: a keyed item matches by connectionId alone, and the name fallback applies only to the unkeyed single same-named item
- markVowProgress, setVowItemTrack and completeVowItem: write system.current (0-40), skip completed vows, rank handled in both numeric and name form
- createCharacterProgressItem: idempotent by flag, goes through moduleWriteOn, failures return null

Decision rows (the reader's):
- src/character/actorBridge.js:1837 recordGrantedReward reads grantedRewards then writes the whole list back (read-modify-write). Two rewards granted in one tick, such as two PCs' shared vow fulfilled at once, can drop one. It is probably tolerated, and nothing records it.
- src/character/actorBridge.js:2083-2101 deleteUnmarkedBondItems calls refuseStaleActorWrite and item.delete with no try/catch while its neighbours say 'never throws'. A refusal part-way leaves some PCs' bond Items deleted and others not, and the exception reaches the X-Card finish.

Not covered:
- vendor/foundry-ironsworn is empty in this checkout, so the real progress rank field type could not be verified
- refuseStaleActorWrite, staleChecked and moduleWriteOn are defined outside the slice and were not read
- Callers' use of the setBondItem* return counts was not traced

### CHAR03 — `src/multiplayer/sharedSupply.js`, `src/multiplayer/sharedLegacies.js`, `src/multiplayer/speaker.js`, `src/system/ironswornAssets.js`, `src/system/ironswornPacks.js`, `src/system/campaignTruths.js`, `src/system/encounterSpawn.js`, `src/system/i18n.js`, `src/system/htmlEntities.js`, `src/system/chatHooks.js`

Candidates:
- **CHAR03.1** PACK-LOOKUP-NULL-CACHED-ON-TRANSIENT-FAILURE (src/system/ironswornPacks.js:126) — A move or asset lookup that failed only because the pack or its index was not ready is cached as null for the rest of the session. → refuted by its checker — The state the scenario needs (a pack or index "not ready yet", then ready) cannot be produced by the real callers. Foundry registers game.packs at init, and getIndex() at src/system/ironswornPacks.js:64 awaits pack.getIndex(), so a lookup waits for the index instead of seeing it missing. The callers only run after ready, from user-driven flows: interpreter.js:86 (a move), ship.js:1105 and quickstart.js:278 (assets), 

Traced and found sound:
- sharedSupply preUpdateActor stamp -> updateActor delta queue -> canonical-GM writeSheetSupply mirror: clamped 0..5, the mirror option prevents a cascade, a refused write is isolated per PC, and the pass runs in a try/finally.
- sharedLegacies sheet edit -> delta applied to the stored track inside serialiseCampaignStateWrite -> mirror to all PCs; a lagging sheet cannot lower the crew's track, and the running flag is released in a finally.
- speaker.resolveSpeakerActorId: lineAuthorId is trusted only when the posting author isGM, a non-PC speaker falls through, and a player with no PC gets null when several PCs exist.
- encounterSpawn: card name and rank are escaped; the description is compendium-sourced HTML, which is trusted. GM placement falls back to a chat card on failure.
- htmlEntities decodes in a single pass, so '&amp;lt;' stays '&lt;'.

Decision rows (the reader's):
- src/multiplayer/speaker.js:113-117 honours message.speaker.actor for any author, so a player who selects another PC's token speaks as that PC. This looks deliberate (the 'strongest statement of intent' comment) but no decisions.md row was checked.
- src/multiplayer/speaker.js:186-187 fallback ownership check treats ownership.default === OWNER as owning every PC. It only runs when testUserPermission is absent (test mocks), so it is probably unreachable in production.
- src/multiplayer/sharedLegacies.js:84 credits sheets[0] when creditedTo matches no sheet. The doc comment says 'else the first written', so it is likely deliberate.
- src/multiplayer/sharedSupply.js:240 createActor sets a new PC's supply from mostHeld(held, held[0]) and ignores the stored crewSupply that the tie-break elsewhere uses. In a two-PC tie the new PC may take the lagging sheet's value.

Not covered:
- Callers of writeSheetSupply and writeSheetLegacy in actorBridge.js were not read; the clamp and the refusal-relay behaviour there are assumed.
- docs/known-issues.md and docs/decisions.md were not grepped for any item, because of the budget.
- The vendored schema was not checked for the field paths used (system.supply.value, system.legacies.<track>).

### CHAR04 — `src/art/generator.js`, `src/art/storage.js`, `src/art/promptBuilder.js`, `src/art/openRouterImage.js`, `src/art/portraitRouting.js`, `src/art/notesPortrait.js`

Candidates:
- **CHAR04.1** AUTH-ERROR-SUBSTRING-MATCH (src/art/generator.js:540) — Any OpenRouter error whose body text contains the digits 401 or 403 anywhere is reported to the GM as a permanent auth/billing error and skips the content-moderation retry. → AD110
- **CHAR04.2** REGEN-CLAIM-NOT-RECHECKED (src/art/generator.js:413) — Two GMs pressing Regenerate at nearly the same time both claim and both buy a regenerated image, because the regeneration claim is a blind whole-asset write with no read-back check. → dropped by the lead — two GMs pressing the same button inside one round trip
- **CHAR04.3** FIRST-PORTRAIT-STORE-THROW-LOSES-IMAGE (src/art/generator.js:189) — If storeArtAsset throws on a first portrait, the bought image is discarded and the error propagates uncaught, so the next Generate buys it again. → AD72

Traced and found sound:
- First-portrait claim/release flow: the in-flight slot is released in a finally, the record claim is released in a finally, and a stale own claim is ignored.
- Regeneration claim lifecycle: reload-stale claims lapse via regenerationClaimStands and the TTL; an image that could not be made gives the regeneration back; a refused link spends it and discards the page-less entry.
- Upload filename `${document.id}-${assetId}.png` is unique per asset, so there is no path collision. Uploads go through withFilePickerDeadline, and uploadedPath prefers the server's returned path.
- campaignState artAssetIds writes go through serialiseCampaignStateWrite on the latest stored state, so no stale whole-object write.
- promptBuilder sanitisation and truncation: the neutral fallback prompt differs from the main prompt, and quoted dialogue is stripped.
- openRouterImage payload extraction: tolerates multiple response shapes, the URL download is bounded by fetchWithTimeout, and the header value is Latin-1 sanitised.

Decision rows (the reader's):
- src/art/portraitRouting.js:67-71 and :83-93: any connected client, players included, can emit art.portrait.request, and the art GM then spends its own OpenRouter key on one first portrait for any seeded entity that has a source description and no portrait. The comment says this is bounded by the generator's claim policy. It is a one-image cost cap, not authorisation.
- src/art/generator.js:690: attachPortraitToActor reads document.system.notes (line 690) after the upload await (line 677) and then writes the full notes back, so a GM edit to Notes during the upload window could be overwritten. The window is small.
- src/art/portraitRouting.js:53: a client that holds an OpenRouter key but is not a GM (a player who set the client-scope key) takes the generatePortrait branch, which returns null at canKeepPortrait, and never asks the art GM.

Not covered:
- src/net/uploadResult.js, src/entities/registry.js writeEntityFlag semantics, and gmGate.js (isArtGM, advertiseOpenRouterKeyPresence) were not read.
- Callers of generatePortraitWhereKeyLives (seeds, entityExtractor) were not traced for double invocation.

### CHAR05 — `src/audio/index.js`, `src/audio/playback.js`, `src/audio/cache.js`, `src/audio/elevenlabs.js`, `src/audio/segments.js`

Candidates:
- **CHAR05.1** AUTOPLAY-GESTURE-OVERLAY-ONE-SHOT (src/audio/index.js:1067) — With Auto-play on and no click yet, only the first narrator card gets a gesture callback. Every later card is marked played anyway and never auto-plays. → AD111

Traced and found sound:
- Keyless player synth path: resolveSegmentSrc -> requestGmSynthesis -> handleSynthRequest (hash check, narrator-card check, synthesiseToCacheOnce) -> audio.synth.done -> relayedClipPath/isCachePathFor. The in-flight map is cleared in a finally, the timeout always settles, and a forged path is ignored.
- synthesiseToCacheOnce, _synthBytesInFlight and _unsavedClips: a failed upload keeps the bytes for a retry without re-billing, and in-flight entries are released in a finally.
- PlaybackSession pause, resume, stop and generation handling across segment boundaries, including pause during a segment load, stop while a src promise is pending, and single-active-session takeover. No stall found, and _resumeGap is released by stop().
- Settings scopes: elevenLabsApiKey is client-scoped, which is correct for BYOK. The voice, model and speed settings are world-scoped, so the hash computed on the player and on the GM agree. audio.volume, autoplay and clientEnabled are client-scoped.
- segments.js: splitSegments handles unclosed or stray npc tags with no tag text reaching TTS. proseToHtml escapes before adding emphasis, so no HTML injection.
- cache.js: cacheKey is content-addressed over text, voice, model and speed with NUL separators and no field-shift collision; positive-only memo; FilePicker calls are bounded by a deadline.

Decision rows (the reader's):
- src/audio/index.js:944-952 and :865-872 - a card re-rendered while a session is LOADING or PLAYING gets a fresh Play button labelled 'idle'. Clicking it during LOADING builds a second PlaybackSession, which stops the first. During PLAYING, the new button's label is not driven by the session, because onStateChange is bound to the old detached button. Probably tolerated UX, but not recorded.
- src/audio/index.js:895-896 - claimAutoplayOnce persists the played-list entry before the gesture click and before synthesis succeeds. A reload before the click, or an autoplay failure, means the card never auto-plays again. Likely deliberate (F14), not explicitly recorded for the failure case.
- src/audio/index.js:554-575 - a keyless audio GM files relayed bytes under any narrator-card clip hash with no check of the audio itself, so a player can pre-fill a card's audio. The comments name this as accepted (D10/D11).

Not covered:
- src/multiplayer/gmGate.js (isAudioGM, hasKeyedActiveGM, hasAudioKeyedActiveGM) was not read, so how other clients learn which GM holds a key is unverified.
- src/net/uploadResult.js and fetchWithTimeout.js were not read.
- The renderChatMessage wiring in src/index.js was not read beyond the settings registration.

### BATCH01 — `src/batch/driver.js` 1–1546

Candidates:
- **BATCH01.1** ROUND-LINE-RECORDED-TWICE-ON-RETRY (src/batch/driver.js:1174) — An entry whose roll failed before its dice is rolled again on Send now or recovery, and its action line goes onto the session record a second time. → AD46

Traced and found sound:
- queueRoundWrite: the read, the pure transition and the set run with no await between them, on one chain, and a stale page throws instead of writing.
- startResolutionClaimed and rollRound release the lock in a finally. A refused release is retried and then added to _unreleasedClaims, which claimRoundLock reclaims.
- advanceRound: one pass at a time, the _advanceAgain flag has no gap, the loop is bounded at 50, and the finally clears _advancing.
- openRoundIfDue is get-or-create inside the transition, so two calls cannot open two rounds.
- keepUpgrades: receipted users are excluded and an empty userIds keeps nobody, which matches keepUndecidedUpgrades. In-flight upgrades are kept only after their grace.
- rollEntry credits the entry's own actorId. A PC that is gone is refused rather than falling back to the first PC, and a sheet roll rolls nothing.

Decision rows (the reader's):
- src/batch/driver.js:1138-1139 rollRound awaits Promise.allSettled over _readings promises while it holds the move lock. A readAction that never settles holds the lock and the round in ROLLING. This depends on whether readAction has a timeout, which is outside the slice.
- src/batch/driver.js:561-576 closeCollectingRound reads `before` before the queued write, and the notice's author list and holdCardMoves use that older copy. A submission written ahead of it on the chain is not in the author notice. I could not make this reachable, because a submission needs the collecting phase and the window is only the queue wait.
- src/batch/driver.js:437-442 narrationWaitsForKey waits for any keyed GM the registry lists, even one offline. The comment says this is deliberate (issue #347 D3). The round waits until a keyed GM returns or the session ends.

Not covered:
- The rest of driver.js past line 1546: recovery, relay handlers, narrateTheRound and the sheet-roll helpers such as _sheetRolls.
- src/batch/round.js transitions, other than the few I grepped.
- readAction's timeout behaviour.

### BATCH02 — `src/batch/driver.js` 1547–3092

Candidates:
- **BATCH02.1** RECOVERY-CLOSE-SKIPS-MODE-OFF-AND-HELD-MOVES (src/batch/driver.js:2866) — A resolving round closed by recovery because its session ended never turns Batch Mode off when a GM had chosen 'Send now, then turn off', and never drains the free-flow moves it held, so the mode stays on and held moves wait for some later round. → AD47

Traced and found sound:
- keepUpgrades -> applyUpgradeReceipts -> upgradeReceiptOf/decideUpgrade: receipted entries are excluded from the keep, so a committed Burn is never kept as the result it replaced.
- narrateTheRound: the lock is claimed, then claim and narrate run inside try/finally, so _narratingRoundId is always reset and the lock released unless a superseded stale page deliberately skips the release.
- writeReceipts: world writes are serialised on one promise chain, gated on isCanonicalGM and pageIsStale, and computed from the latest stored value. forgetSettledReceipts only drops entries that are decided or belong to another round.
- joinHeldMoves / runHeldFreeFlowMoves: ids leave the lists as they are taken and _heldInHand is released in finally, so a throw does not wedge _runningHeld; a refused stamp clear puts the id back and stops the drain.
- takeForcedMove / takeSheetRoll: the roller is resolved from the card's speaker actor and matched to a participant, never from game.user.character; a non-participant runs as free-flow or is held until the round closes.
- onUserConnected: a leaving roller's undecided upgrade is kept, the resolver's leaving triggers recoverRound('resolver-left'), a GM leaving triggers 'gm-left', and the hook is canonical-GM gated.

Decision rows (the reader's):
- src/batch/driver.js:2866-2870: recovery closes an ended session's resolving round without finishRound, so its asset riders (finishMove) never run, though the comment says this is deliberate (2869). It is unrecorded whether the riders owed to the moves already rolled are intentionally dropped.
- src/batch/driver.js:1678-1682: keepUpgrade has no try/catch around queueRoundWrite(decideUpgrade). A refused write rejects to the relay handler and skips closeCardUpgrades and advanceRound. Other keep paths catch the error. Unclear whether the relay layer reports the rejection to the requester.

Not covered:
- round.js decideUpgrade and enterSheetRoll internals, and the advanceRound guard against a concurrent pass during recoverRound's takeover branch, were not read.
- relay.js handlers and gmGate election were out of this slice.

### BATCH03 — `src/batch/round.js`, `src/batch/roundView.js`

Candidates:
- **BATCH03.1** ROUND-SUBMIT-DROPS-CARD-MOVE (src/batch/round.js:380) — Rewriting and re-submitting after a card-move entry's reading failed discards the card move: it is neither rolled nor held, and its card stays claimed. → AD09
- **BATCH03.2** ROUND-PARTICIPANTS-SAME-PC-TWICE (src/batch/round.js:199) — Two connected users resolving to the same PC each get their own entry, so one character acts twice in a round. → AD48

Traced and found sound:
- Collecting -> rolling -> upgrading -> narrating transitions (beginResolution, fixActing, beginUpgrades, beginNarration, claimNarration) each return a new round and refuse out-of-phase calls.
- withdrawEntry, passEntry, offerForcedMove and enterSheetRoll route displaced card moves through offerKept, parked and held, consistently with takeCardMoves.
- validateChoices checks abilities, stat replacement, statAssetId and target against the reading, so a forged confirm cannot exceed what the window offered. driver.refusalFor covers blocked, unconfirmed readings under Send now.
- readingMayLand and the stale-submission checks stop a superseded reading from landing on a newer entry.
- keepUndecidedUpgrades and inFlightLapsed bound the upgrade-in-flight wait, and an unparseable timestamp counts as lapsed, so a round cannot wait forever.
- roundView tableView and gmView show other players only READY text while collecting, and entry text never reaches innerHTML here (the window escapes it).

Decision rows (the reader's):
- src/batch/round.js:1049-1061 decideUpgrade: with a userId that has no entry while round.acting is set and the phase is ROLLING or UPGRADING, `entry.rolled` is read on undefined and throws a TypeError rather than a RoundRefusal. The handler is unlikely to pass such an id, because it takes it from the card flag roundUserId.
- src/batch/roundView.js:9-12 says an unsubmitted draft never leaves its browser, but the full round (every player's text, reading, mischiefAside and stakes, including passed and unconfirmed entries) lives in the world setting batchMode.round, which any client can read. Players could see other players' pending readings through the settings API. This may be accepted because the window filters the view.
- src/batch/round.js:377 submitEntry returns early on a repeated submissionId before checking status. A delayed duplicate relay of an earlier submission, arriving after withdraw (which sets submissionId to null), would re-submit the withdrawn action. This only matters if the relay can redeliver.

Not covered:
- src/batch/driver.js, relay.js and roundWindow.js beyond targeted greps: not read, so the lock and finally handling, the relay timeouts and canonical-GM election are not assessed here.

### BATCH04 — `src/batch/relay.js`, `src/multiplayer/gmRelay.js`, `src/multiplayer/settleWithin.js`, `src/multiplayer/connectionWatch.js`

Candidates:
- **BATCH04.1** STALE-GM-UNKNOWN-TO-LATE-CLIENT (src/multiplayer/gmRelay.js:311 (hasActiveGM) with src/multiplayer/gmGate.js:154 (gmPageCanAct)) — A player who loads or reloads after the sole GM's page went stale never learns it is stale, so a relay is accepted ({ok:true, relayed:true}) and dropped with no warning. → AD76

Traced and found sound:
- Queue release: enqueueGmAction releases in a finally and clears _queueTail only when it is still the tail; a rejecting handler cannot poison the chain.
- Batch relay entryAction: the acting entry is the requester's, the round id is checked inside queueRoundWrite, and refusals whisper the requester, so a stale or forged round id is refused and told.
- settledWithin never rejects, always clears its timer, and returns true for a rejected promise, which is the intended 'settled' meaning.
- registerConnectionWatch: stale is sticky until reload, the stale listeners run on every reconnect, and the reload dialog is not awaited by any lock.
- Batch GM-only controls (sendNow, discard, discardThenOff) all gate on ctx.requesterIsGM and re-check the round id and phase against the stored round.

Decision rows (the reader's):
- src/multiplayer/gmRelay.js:671-676 requestGmAction emits the relay and returns ok:true when the elected GM may still be loading or the message is dropped. The header describes this as fire-and-forget with pull-based onGmRelayReady, so it is probably deliberate, but I found no recorded decision for non-Private-Lines kinds. Batch round actions have no retry other than the refusal whisper.
- src/multiplayer/gmRelay.js:763-772 and gmGate.js:130: the GM_PAGE_STALE_KIND handler only checks that the userId names a GM. The sender is client-asserted, so any player can emit a stale announcement for the GM and make every client pass that GM over in the election and take over its work. Plausibly covered by the Trust model section, which is not stated for this kind.
- src/multiplayer/gmRelay.js:397-411 (waitForPrevious): a successor waits only for its immediate predecessor, so a hung action A and the timed-out B run concurrently, interleaving campaignState writes. The header documents this, so it is likely deliberate.

Not covered:
- Bodies of driver.js (queueRoundWrite, startReading, advanceRound, requestSendNow, closeCollectingRound) and round.js transitions were not read beyond submitEntry and the signatures.
- docs/known-issues.md and docs/decisions.md were barely grepped, so the single candidate's recorded status is unverified.
- Handlers for the other 60 relay kinds were not examined, only the dispatch and queue code.

### BATCH05 — `src/multiplayer/gmGate.js`, `src/multiplayer/campaignStateChain.js`, `src/multiplayer/commandRouting.js`

Traced and found sound:
- serialiseCampaignStateWrite: a task that throws, or a stale page, still hits the finally block, which marks the entry started and settled, calls release() and clears _tail. A failed write does not poison the chain.
- waitForWriteAhead is bounded at 10s from the predecessor's start and clears its timer in a finally. A hung predecessor cannot hold later writes.
- isCanonicalGM / hasKeyedActiveGM / keyedPool / isKeyedServer all run over electableGMs(). A stale self is excluded and a stale or loading GM is dropped while another can act. When every GM is stale or loading the pool falls back to all of them. hasKeyedActiveGM adds gmPageCanAct, so a stale sole keyed GM routes RUN_ON.CLAUDE commands to the author.
- commandRouting CANONICAL_GM: hasActiveGM (gmRelay.js:311) uses gmPageCanAct, so a sole stale GM gives the author the 'no GM connected' warning rather than a silent drop.
- Key-registry healing: advertiseKeyPresence writes only when membership is wrong, so the updateSetting/createSetting hook converges and cannot loop. Concurrent calls from the same GM write the same value.

Decision rows (the reader's):
- src/multiplayer/campaignStateChain.js:147 refuseIfStale() runs inside runCampaignStateWriteNow, the X-Card pause path. A GM whose page went stale cannot write the safety pause, only throw; the header (lines 34-36) says a safety write must not wait. The refusal is documented under AB19, but no row records that the X-Card is deliberately included. Callers must surface the error.
- src/multiplayer/gmGate.js:85-89 noteGmLoading marks any connecting user as loading without an isGM check (the call site gmRelay.js:760 was not checked in full). A player who connects and is later promoted to GM stays 'loading' until a ready announcement, and is passed over in the election while another GM can act. Likely harmless and unrecorded.
- src/multiplayer/gmGate.js:174 and :86-87: each client holds its own view of other GMs' loads, and a GM never counts itself as loading. During a lower-id GM's load the loading GM can believe it is canonical while the older GM believes the older GM is. The window is short and is the documented AB03 trade-off (lines 43-58).

Not covered:
- The relay queue, handlers and payload trust in gmRelay.js, and Batch Mode round state: outside this slice.
- The call site gmRelay.js:755-760 was only seen through grep context, so whether it filters non-GM users is unverified.
- pageIsStale in connectionWatch.js was not read.

### UI01 — `src/ui/settingsPanel.js` 1–1495

Candidates:
- **UI01.1** PACING-FIELD-EMPTY-SAVES-ZERO (src/ui/settingsPanel.js:2309) — Clearing a pacing dial or the ship-token snap radius field and saving stores 0 rather than keeping the default or current value. → AD105

Traced and found sound:
- Safety list add and remove: removeSafetyItem looks the item up by text (data-item) at the edit's turn on the queueSafetyEdit chain. The ✕ is disabled and re-enabled in a finally, and copies are written, never the cached array.
- Private Lines relay: player syncSafetyToCampaignState goes to relayPrivateLinesToGm, and applyPrivateLinesSync takes the player id from the relay ctx, not the payload. It trims, caps lines at 500 characters, drops non-strings, and is serialised on the campaignState chain.
- Private Lines healing: onCampaignStateWritten compares in stored form, so there is no re-sync loop, and a player with no GM connected returns early without looping.
- Safety pane escaping: item text and data-item both go through escapeAttr (& < > "), and the DOM decode of data-item round-trips to the stored string.
- Safety pane GM gating: global Lines and Veils add/remove controls render only for a GM, and the handlers re-check game.user.isGM. Private Lines are open to every user, and that setting is client-scoped.
- Dial/pacing/FC panes: for a non-GM the inputs are disabled and the Save buttons are not rendered. The save handlers return early for non-GMs. The pacing and FC saves each read only their own controls, so neither resets the other's settings. The scene-override label comes only from the constant SCENE_OVERRIDES (router.js:493), so interpolating it unescaped at line 1513 is not exploitable.

Decision rows (the reader's):
- src/ui/settingsPanel.js:2344 reads factContinuity.consistencyCheck with `?? false` while every sibling and the registered default (line 656) are true. The control is always rendered for a GM, so it is only reachable if the control is missing. This is probably deliberate or inert, and nothing records it.
- src/ui/settingsPanel.js:949-965 and :1019-1024: a non-canonical GM's syncSafetyToCampaignState writes campaignState directly. onSafetyListsWritten (1143) then lets the canonical GM correct it afterwards. This looks like a deliberate eventual-consistency design (AB19 / AA35), but the transient double write is not recorded in decisions.md as intended.

Not covered:
- Handlers after line 1495 other than the few I read (#onSaveNarratorSettings, pacing and FC saves, Add/Remove line handlers, #onClearApiKey, escapeAttr), including the rest of #renderNarratorPane, the Audio and About panes, registerSettingsHooks and MoveConfirmDialog: these lie in the other half of the file.
- gmRelay.js, safety.js and campaignStateChain.js internals: only their call sites in this slice were checked.

### UI02 — `src/ui/settingsPanel.js` 1496–2990

Candidates:
- **UI02.1** NARRATOR-INSTRUCTIONS-TEXTAREA-UNESCAPED (src/ui/settingsPanel.js:1755) — The GM's custom narrator instructions go into the textarea body unescaped, so text containing `</textarea>` or an HTML entity is cut off or changed, and Save Narrator Settings writes the damaged text back. → AD106

Traced and found sound:
- Narrator, pacing and fact-continuity saves are GM-gated, and every control they read is rendered on the same pane as the Save button, so no hidden field is reset to a default.
- Pacing dial, density window, snap radius, length and context-card number reads are clamped and NaN-safe (2233-2235, 2247-2248, 2306-2310, 2347, 2352-2353).
- API key save and clear: the player-scoped keys need no GM gate, and the OpenRouter field is skipped for non-GMs. Clear validates the key against API_KEY_LABELS, and closing the confirm dialog with the X returns without clearing.
- MoveConfirmDialog: #settle is single-shot, close() settles false, and each prompt gets a unique id, so the promise cannot hang or be double-resolved. All interpolated text goes through escapeAttr.
- readMoveAbilitiesForm and renderApplicableAbilitiesBlock: a stat swap applies only when its radio matches a checked ability's offered stat. A per-asset radio requires the same asset's ability to be checked. Names and keys are escaped.
- The narration model dropdown keeps the older models on purpose (settingsPanel.js:160-169), so a world on an older model is not silently reset on save.

Decision rows (the reader's):
- src/ui/settingsPanel.js:2457-2458: the Audio save skips an empty narrator voice ID (`if (narratorVoice)`) and an empty default NPC voice ID, but writes the pronoun-keyed voices even when empty. A GM cannot clear the narrator or default NPC voice from the panel. Probably deliberate (a required value), but not recorded.
- src/ui/settingsPanel.js:2456-2474: the Audio save writes each setting in a separate awaited call. A failure partway leaves the panel half-saved with no re-render. This matches the other save handlers, and the narrator, pacing and fact-continuity saves have the same shape (Promise.all with no catch).
- src/ui/settingsPanel.js:2344: consistencyCheck falls back to `?? false` while the hint at 1610 says 'on by default' and the other fact-continuity booleans fall back to true. This is reachable only if the checkbox is missing from the DOM, which does not happen on the GM form, so it is inert.

Not covered:
- removeSafetyItem, addSafetyItem, registerPrivateLinesHealing and relayPrivateLinesToGm are defined outside this slice and were not read.
- The _prepareContext ctx shaping at about line 1285 was only spot-checked for the ctx key names used in this slice.

### UI03 — `src/ui/entityPanel.js`

Candidates:
- **UI03.1** PANEL-ENVISION-HISTORY-PLAYER-RUN (src/ui/entityPanel.js:526) — The Envision and History buttons show on a player's ship detail view. A player's press runs the Claude and oracle work on the player's client, posts the card, and writes nothing to the ship's Notes tab. → already recorded by its checker — The behaviour is recorded as deliberate. decisions.md:3701 says "FINALISE-PLAYER-KEY ... Finalise and Regenerate flavour are GM-only buttons ... Envision and History stay as they are." The known-issues.md:1250 row says "Envision and History are unchanged: a player's press posts its chat card on their own key, and only a GM's press also appends to Notes (src/ui/entityPanel.js)." The candidate's claim that these two bu

Traced and found sound:
- applyEntityEditFromRelay reads the raw record via resolveEntityById (not the sheet-merged one), so a lock, pin or remove does not write sheet notes, integrity or pronouns back into the flag record.
- The Promote path for sheet-notes types re-reads the record after the await and refuses if the X-Card or a Remove took the entry meanwhile.
- Every user-controlled string in the list, detail, tier and dismissed views goes through escapeHtml, which also escapes quotes. The data-detail attributes round-trip through dataset.
- The generate, regenerate, finalise, envision and history flows release #generatingIds in a finally.
- The set-current-location toggle and undismiss run on a copy inside serialiseCampaignStateWrite and are GM-gated.
- The delete hooks clear #selectedId, and #renderDetail handles a missing entity.

Decision rows (the reader's):
- src/ui/entityPanel.js:1065-1101: Pin, Promote, Remove and the lock toggle are open to every user, and Remove takes a narrator detail off the card for everyone. The comment at 1052-1062 says this is deliberate, and nothing in decisions.md was checked for it.
- src/ui/entityPanel.js:600-609 and 639-641: players see every record field on the detail view (connection goal and notes, lastKnown, generativeTier). If a GM-authored note on an NPC card or sheet is meant to be hidden from players, this panel shows it. Nothing was found that marks notes as GM-only.
- src/ui/entityPanel.js:723 and 1456: pin, promote and remove identify a tier entry by its detail text. Two unpromoted entries with the same text make a click on the second row act on the first, and Remove drops both. Low impact; whether duplicate details can occur was not traced.
- src/ui/entityPanel.js:1135-1137: moveShipToLocation (a dynamic import of ../index.js plus a position update) throws unhandled after the campaignState write has landed, so the final this.render() is skipped. The panel then stays stale until a hook re-renders it.

Not covered:
- The imported helpers (registry.js, finalize.js, shipEnvision.js, gmRelay.js) were read only where cited.
- The Foundry live-render behaviour of ApplicationV2 actions and hooks was not exercised, and the CSS and templates were not read.

### UI04 — `src/ui/progressTracks.js`

Candidates:
- **UI04.1** TRACKS-READ-BLIND-ON-PLAYER-CLIENT (src/ui/progressTracks.js:1166) — Combat position, open-track list and the panel read the NONE-ownership tracks journal from a player's client, where Foundry may not deliver it, so the player sees no tracks and gets no bad-spot downgrade. → refuted by its checker — The scenario's mechanical path is not reachable. The move pipeline's stages run on the canonical GM only: src/moves/movePipeline.js:21 says "The stages run on the canonical GM only: the callers gate on isCanonicalGM()". The calls at movePipeline.js:357 and :1088 are inside those stages. The GM owns the journal, so getActiveCombatPosition and the narrator's OPEN PROGRESS TRACKS block read it fine there. A player's rol
- **UI04.2** ADD-TRACK-REFRESH-DEAD-ACCESS (src/ui/progressTracks.js:1326) — addProgressTrack's 'refresh the panel if it is open' reads a private static through a name-mangled property that does not exist, so it never refreshes. → dropped by the lead — a dead line with no visible effect (the journal hook re-renders the panel); listed in the coverage appendix

Traced and found sound:
- Rank ticks per mark (troublesome 12, dangerous 8, formidable 4, extreme 2, epic 1) match Starforged, and mark and clear clamp to 0..40.
- Remove, complete, mark, clear and link ops act by track id, not label, so two same-named tracks are not confused. The relay 'remove' and 'complete' hold the clock-first, idempotent ordering.
- Every label, vow name and actor name in the panel HTML and the remove-confirm dialog goes through escapeHtml, including attribute values (quotes escaped). Ids are randomID.
- writeTracks serialises writes through _writeTail and bounds each world write, and a failed write does not block the next.
- The position toggle resolves the clicker's PC, checks it is a player character the requester owns (isPlayerCharacterActor and requesterOwnsActor), and cycles that character's own position.
- Display progress roll scoring (floor(ticks/4) against two d10, strict greater-than) matches the rules.

Decision rows (the reader's):
- src/ui/progressTracks.js:1571-1580: the relayed 'mark' and 'clear' ops accept any user's request on any open panel track with no ownership or role check on the track. The doc comment at 1504-1507 says every user may make every panel edit, but the narrower point that a player can mark progress on a fight or expedition they are not part of is not recorded as a decision.
- src/ui/progressTracks.js:1027: a relayed add that the canonical GM refuses (for example the Begin the Scene gate returning 'cannot', or a 'no-vow' refusal) reaches no non-GM clicker, so `made` is true and the typed name stays cleared. The code comment at 1014-1015 documents this only for the vow check.

Not covered:
- Callee internals: settledWithin, gmRelay, combatTracker.applyCombatPositionToTrack, openThreads.resolveVowChoice, clocks retire/remove, replaceKeepingInput.
- Live Foundry rendering and the ApplicationV2 action dispatch.

### UI05 — `src/ui/roundWindow.js`, `src/ui/sessionPanel.js`

Candidates:
- **UI05.1** ROUND-ENTER-IME-SUBMIT (src/ui/roundWindow.js:240) — Pressing Enter to confirm an IME composition (Japanese, Chinese, Korean) in the round textarea submits the half-composed action. → AD49

Traced and found sound:
- sessionPanel renderOpenThreads: every user or model string (vow, track, clock, demand and question text, and the joined meta text including vowName) goes through escapeHtml, and quotes are escaped.
- roundWindow _renderHTML and #ownHtml, #readingHtml, #upgradeHtml, #gmHtml: all text and attribute values go through escapeHtml, which also escapes the single quote. renderStakesBlock and renderMoveAbilitiesForm output come from settingsPanel.js, outside this slice.
- #send: busy is cleared in a finally, a failed relay clears #pending, and the recovery timer is cleared in onRoundUpdate and _onClose.
- toggleBatchMode: DialogV2.wait is called with rejectClose:false, so closing it with the X resolves null and counts as cancel. Only a GM can run it, and the mode-off write is GM-gated.
- _replaceHTML and readingPicks: the reading's picks and the textarea caret are restored only when the submission id matches, and the draft lives in #draft, so a re-render does not lose typed text.
- SessionPanelApp hooks are registered once, guarded by #instance, so listeners do not double-fire. The idle timer is cleared on every _prepareContext and on _onClose.

Decision rows (the reader's):
- src/ui/roundWindow.js:968 draftAfterRound returns mine.setAside.text whenever the draft is empty and the entry still carries setAside. A player who deliberately clears the refilled draft gets it refilled on the next round change while that entry stays in the round. Probably intended (the text is kept as a draft), but nothing records it.
- src/ui/roundWindow.js:997 roundCardTookDraft matches the newest round card's playerText against the current draft at load (line 932). A player whose new-round draft equals their previous round's text, for example 'I attack', would have that draft cleared on reload. Edge case; it looks like an accepted trade-off.
- src/ui/roundWindow.js:540 In #send, if #flushDraft or setRoundDraft rejects, #pending stays set with timer null and the error propagates out of the action handler. The window then never shows 'not received' or Send again for that submission. The relay was never attempted, so it is unlikely in practice.

Not covered:
- The view-model privacy (whether other players' picks are hidden) is decided in src/batch/roundView.js, which is outside this slice. The window renders view.table, view.progress and view.gm as given.
- The relay handlers for batch.* actions, driver.js and the progressTracks.js track logic were not read.
- renderStakesBlock and renderMoveAbilitiesForm in settingsPanel.js, which build part of the round window's HTML, were not read.
- sessionDialogs.js and sessionLifecycleDialogs.js were not read, so Begin/End Session's gating and relays are untraced.

### UI06 — `src/ui/companionToolbar.js`, `src/ui/companionToolbarTools.js`, `src/ui/layoutMode.js`, `src/ui/keepTypedInput.js`, `src/input/speechInput.js`, `src/sectors/sectorPanel.js`

Traced and found sound:
- Toolbar tool visibility: GM-only tools gated by isGM; Round shown only for batch mode on and (participant or GM); companionToolbarTools is pure and clamp handles NaN.
- Toolbar drag: window listeners added only on pointerdown and removed in stop() for up/cancel, so a mid-drag re-render leaves no leaked listeners; compact menu outside-tap listener is removed on close and in close().
- layoutMode: decideLayout pure and consistent; applyLayout listener errors isolated; initLayoutMode idempotent for the resize and matchMedia listeners.
- speechInput: one controller per client (destroy before re-init), held/released/running state machine handles early release and quick re-press, destroy sets held=false so onend cannot restart, injection is local to the pressing client and does not submit over an existing draft.
- sectorPanel: #busy released in finally, pipeline idempotent per sector id with in-flight map released in finally, rollback only when the sector is not stored, openSectorCreator GM-gated.
- keepTypedInput: only used with text/select/textarea fields (clocks add form, progress tracks add form, private channel textarea), so the value-only restore is correct for current callers; no radios or checkboxes found in those forms.

Decision rows (the reader's):
- src/sectors/sectorPanel.js:141,155,165,175,534,519: sector, settlement and connection names, trouble and projects are interpolated into innerHTML and ChatMessage content with no escaping. They come from static oracle tables today, so not exploitable unless custom oracles or narrator stubs feed these fields; record as deliberate or add escaping.
- src/input/speechInput.js:176-185 with 163: onerror sets CLASS_ERROR (not-allowed) but onend then immediately calls setButtonState(null), so the error styling is cleared at once; the permanent notification still shows, so this is cosmetic.
- src/sectors/sectorPanel.js:449-452: the Sector Created card (trouble, settlements) is a public ChatMessage; looks fine if the sector is meant to be table-visible, but nothing records that the sector trouble is not GM-only.

Not covered:
- Callers in index.js for the PTT button handlers (mousedown/mouseup/mouseleave wiring) were not traced.
- sectorGenerator.js, sectorMap.js and the entity builders were out of slice, so whether sector name or settlement name text can ever be user- or model-supplied was not checked.

### SECT01 — `src/sectors/sectorGenerator.js`

Candidates:
- **SECT01.1** STUB-RAW-HTML (src/sectors/sectorGenerator.js:934) — A narrator stub from Claude that begins with "<" is written into the settlement Actor description as raw HTML, unescaped. → a decision, not a defect by its checker — The raw-HTML passthrough is documented and pinned as intended, not an accident. The JSDoc at src/sectors/sectorGenerator.js:917 says the prose is "narrator-generated atmospheric prose, HTML or plain". tests/unit/sectorGenerator.test.js:822-846 asserts that "<p>You arrive at a windswept dome.</p>" passes through unescaped and that "<p>Just prose.</p>" is returned exactly. Nothing in docs/decisions.md or docs/known-iss

Traced and found sound:
- generateSector passage chain: Terminus 4/3, Outlands 3/2 and Expanse 2/1 each end with one edge passage and every fromId and toId is a real settlement id
- uniqueSettlementName and generateSectorName terminate, because the numeral fallbacks extend past NAME_NUMERALS
- persistSectorOntoStore re-reads the latest campaignState inside serialiseCampaignStateWrite and merges entity id lists, so a stale whole-object write cannot revert concurrent writes
- createSectorJournal escapes sector name, trouble, region and stub text
- createEntityJournals failure rollback is recorded as SECTOR-CREATE-PARTIAL (decisions.md:3693)
- rollTableResult directive handling is depth-capped and bounded, so a directive row cannot loop forever
- layoutDiscovery and freeSiteCell fall back safely when the slots are full; the periphery cells beyond the 10x8 grid are deliberate (issue #362 AC51)

Not covered:
- Callee bodies in precursorSites.js, entities/settlement.js, entities/connection.js, apiPost and recordThreat, which are outside the slice
- Whether createSettlement can skip its push to settlementIds (name dedupe), which would make campaignState.settlementIds[beforeLen] pick the wrong actor or null

### SECT02 — `src/sectors/sceneBuilder.js`, `src/sectors/sectorSceneHooks.js`

Candidates:
- **SECT02.1** TOKEN-NUDGE-SELF-COURSE (src/sectors/sectorSceneHooks.js:206) — Nudging the docked ship token a short distance cancels the move and rolls a Set a Course to the settlement the ship is already at. → a decision, not a defect by its checker — The code does what the candidate says, but decisions.md (about line 9885, "Ship position: a sector-map token is authoritative when present") records the radius rule on purpose. "Dropping the token ON a pin (snap radius) still routes through the Set a Course move — travel under stakes costs a roll; an off-pin drop is a position note... The radius split is the predictable rule for which is which." Nothing there or in k

Traced and found sound:
- createSectorScene offset handling: Notes, passage Drawings, site Notes and the ship Token all use sceneRectOffset consistently, and an anchored Note's x,y is already absolute.
- Token hook re-entry: POSITION_SYNC_OPTION is honoured by preUpdateToken, createToken and updateToken, and all programmatic token moves (sync, drag commit, X-Card restore, placement of an already-positioned ship) pass it.
- Single-emitter writes: updateToken, createToken and the pin rename are gated on isCanonicalGM; the fiction-to-token sync uses isGM, but its move is idempotent.
- checkedTokenDragCourse validates scene flag, command-vehicle token and settlement-pin coordinates before any token is moved from a chat-flag payload.
- findSettlementNoteById excludes planet and stellar pins and matches both the generator id and the Actor id.
- addSiteToScene and restyleSiteOnScene match by siteId flag, are idempotent, and catch their own failures.

Decision rows (the reader's):
- src/sectors/sceneBuilder.js:507-515: an undiscovered site's Note is global:true and carries flags siteType (vault/derelict), actorId and discovered:false in a Scene document that players can read. The label is hidden, but the type of the hidden site and its Actor id are in player-readable flag data. Not recorded as deliberate that I found.
- src/sectors/sectorSceneHooks.js:143: handleSectorNoteClick calls actor.sheet.render(true) for any sector pin, including an undiscovered site's pin that players can see. A player without Observer permission on the GM-only site Actor gets Foundry's permission error thrown inside the hook/prototype wrapper (the wrapper catches and logs it, then falls through to the original journal-open path with no entryId). This is cosmetic.
- src/sectors/sectorSceneHooks.js:642-646: planTokenSync picks the first sector Scene matching the sectorId, or any sector Scene when sectorId is null. A re-run sector creation with a duplicate Scene for the same sectorId would sync the wrong Scene's token. createSectorScene (sceneBuilder.js:80) does not check for an existing Scene with the same flags.sectorId. Whether sectorPanel.js:435 guards against re-running was not traced.

Not covered:
- Callers outside the slice: sectorPanel.js:435 (whether re-running creation can duplicate Scenes), siteDiscovery.js, and the sector generator's validation of gridX/gridY from Claude output (NaN coordinates would fail the whole Note batch, which is caught and logged).
- decisions.md was not grepped for the nudge or snap behaviour.

### SECT03 — `src/sectors/siteDiscovery.js`, `src/sectors/precursorSites.js`, `src/sectors/sectorOverview.js`, `src/sectors/sectorArt.js`, `src/sectors/sectorMap.js`

Candidates:
- **SECT03.1** SITE-KIND-RUNG-SUBSTRING (src/sectors/precursorSites.js:422) — An expedition to a settlement or station whose name merely contains 'vault', 'wreck' or 'ghost' is linked to, and on finish reveals, the sector's one unexplored site of that type. → AD20
- **SECT03.2** SECTOR-ART-DEAD-TROUBLE-MODIFIERS (src/sectors/sectorArt.js:61) — Two of the six trouble visual modifiers are keyed to strings the sector trouble oracle never produces, so they never apply. → AD113

Traced and found sound:
- revealSectorSite/clearSectorSite/saveSiteDiscovered: the flag is written by site id on the latest stored state through serialiseCampaignStateWrite, as a copy. It does not revert concurrent writes, and a refused write rejects.
- recordUnchartedDestination: it checks selectExpeditionSite and siteNamedBy first, so reload or re-run does not duplicate. It creates the location before the record, records nothing if creation fails, and copies sectors along the path.
- sectorOverview updateActor sync: gated on isCanonicalGM, debounced per sector, and the page rewrite is marker-based and leaves the narrator stub untouched. The hook is registered once.
- postSiteDiscoveryCard and sectorMap: model and GM text is escaped (escapeSiteHtml, escapeXml) before going into chat or SVG; only data-id is unescaped, and it is a generated id.
- generateSectorSites oracle ids (vault_*, derelict_type_planetside/orbital, derelict_zone_*) are all registered in roller.js. Region site counts and trouble themes match the SECTOR_TROUBLE wording (Precursor / Prophecies / missing).
- sectorArt upload: createDirectory and upload are bounded by withFilePickerDeadline, the API key is never logged (set/unset only), and a failed upload returns null with a notification.

Decision rows (the reader's):
- src/sectors/precursorSites.js:389-391: the exact-name rung returns on the first non-empty scope (active sector's namesakes) with `scope.find(eligible) ?? null`. A charted 'Derelict Starship' in the active sector hides an undiscovered 'Derelict Starship' in an older sector, so `!reveal-site derelict starship` returns null. Generated names repeat across sectors. The docstring says an exact name resolves to 'that site or nothing', but the rung is not recorded as covering cross-sector namesakes.
- src/sectors/precursorSites.js:270-275 begunBy: the start-of-a-name rung uses a raw `startsWith` on the normalized label, not whole words. A short label such as 'Ar' begins 'Archive Vault'. Documented as the resolver's start rung (#364), but short bare prefixes are not discussed.
- src/sectors/sectorOverview.js:116: `@UUID[Actor.id]{name}` only HTML-escapes the name. A settlement name containing '}' or ']' truncates or breaks the enricher link. Cosmetic.

Not covered:
- sceneBuilder.js (restyleSiteOnScene, addSiteToScene) and the Scene, Note and ship-token drift: outside the slice.
- The callers in index.js and the move pipeline that stamp siteId and placeId: only grepped, not read.
- nameMatch.js generatedName/withoutJourneyWords and relevanceResolver.wholeWordsFit internals.

### SECT04 — `src/schemas.js`, `src/api-proxy.js`, `src/net/fetchWithTimeout.js`, `src/net/uploadResult.js`, `src/logging/apiTransactionLog.js`, `src/logging/errorLog.js`, `src/dice/diceAnimation.js`, `src/help/helpJournal.js`

The reader reported it did not finish everything its brief asked (see "Not covered").

Traced and found sound:
- src/net/fetchWithTimeout.js: the timer is cleared on every exit path. A cancel before the request starts, during the fetch and during a body read all give AbortError, and a timeout gives the labelled error. A fresh AbortController is made per call. The external listener is removed in done().
- src/api-proxy.js apiPost: the error body is read with a text() fallback, and the 401 hint logs only the first 7 characters of the key (the constant `sk-ant-` prefix), so the key is not leaked. It makes one request per call with no retry, so there is no double-charge. Usage is logged only when `data.usage` exists.
- src/logging/apiTransactionLog.js: the buffer is dropped on non-GM clients after ready and at flush. Writes go through a serialised queue, so the `_writing` guard cannot drop an entry. The page rotates at 500 entries. Labels are sanitised, and the model name comes from the caller's own body.
- src/logging/errorLog.js: the relay handler checks isCanonicalGM() and validates each relayed entry against ENTRY_RE (so no live markup is filed). Entries are HTML-escaped, and the page rotates at 200.
- src/dice/diceAnimation.js: every caller uses `void` (fire-and-forget), showGroup falls back to Promise.resolve(false) when Dice So Nice is absent, and a showForRoll rejection is caught. There is no stall path.
- src/net/uploadResult.js withFilePickerDeadline: the timer is cleared in a finally block, a late rejection is swallowed, and uploadedPath returns null on failure rather than a built path.
- src/schemas.js rankTicks/rankName/toMoveId/moveRollKind: the tick table (12/8/4/2/1) matches the rules, numeric and string ranks both resolve, and unknown ids fall back safely. The MOVES stat lists I checked matched Starforged.

Decision rows (the reader's):
- src/index.js:347 registers the campaignState setting with `default: { ...CampaignStateSchema }`. That is a shallow copy, so nested objects and arrays (worldTruths, safety, sectors, sceneTruths and so on) are shared with the module-level constant. This is only a defect if some caller mutates the object it gets back from game.settings.get without deep-cloning it. The callers I sampled (index.js:757, 4410, 4937, 5083) all deepClone first. I did not check every caller, and I could not confirm whether Foundry v13 clones a setting's default on get. Nothing is recorded in decisions.md or known-issues.md.
- src/logging/errorLog.js:190 and src/logging/errorLog.js:77-79: a non-canonical GM writes its own errors straight to the journal because the check is `user.isGM`, not `isCanonicalGM()`. With two GMs, both read-modify-write the same page, so one write can overwrite the other. Both may also call JournalEntry.create when the named journal is missing, giving duplicate log journals. Likely just a minor log loss, so I left it as a decision row.

Not covered:
- src/help/helpJournal.js is a 652 KB file of long single-line HTML strings (line 106 alone is 466 KB). I read only the first 40 lines, cut to 200 characters each: CONTENT_VERSION, JOURNAL_NAME and the page names. I did not read the page bodies, so that file is not read in full. The lead already checked the version pin.
- I did not follow the callers of the MOVES taxonomy (narratorClass and stat lists) beyond a rules sanity check.
- I did not trace the sector, site and exploration flows, because none of the slice files contain sector logic.

## Second pass — the GM relay handlers

### RLY01 — relay handlers `xcard.activate`, `safety.setFlag`, `session.takeBreak`, `safety.syncPrivateLines`, `session.begin`, `session.end`, `bond.apply`

The reader reported it did not finish everything its brief asked (see "Not covered").

Candidates:
- **RLY01.1** BOND-APPLY-NO-CARD-GUARD (src/moves/bondCommand.js:187) — bond.apply pays a bonded roll's ticks and momentum every time it runs; nothing on the GM side checks that the roll's card was already spent, or reads the outcome from the card. → refuted by its checker — No real producer sends bond.apply twice for one roll. The only caller is the !bond handler (bondCommand.js:157). It makes a new card for every roll, then calls requestGmAction once. requestGmAction (gmRelay.js:671) is a single fire-and-forget socket.emit. It has no timeout, retry or resend, so the "timeout or reconnect re-send" has no code behind it. !bond is a typed chat command, not a card button, so there are no "
- **RLY01.2** BEGIN-VOW-DOUBLE-SWORN (src/safety/sessionLifecycleDialogs.js:476) — A repeated session.begin (double press or re-send) on an already-begun session still swears the dialog's vow again, so the character gets a duplicate vow item. → AD88
- **RLY01.3** BOND-MOMENTUM-FIRST-PC-FALLBACK (src/moves/bondCommand.js:207) — When the payload's actorId is null or no longer resolves to an actor, the weak-hit momentum goes to the first player actor instead of being refused. → already recorded by its checker — decisions.md (~line 10685) says the first-PC fallback applies when no speaker is resolved (solo-GM). tests/unit/bondCommand.test.js:222 is named 'falls back to the first PC when the roller is unknown (GM requester)' and asserts exactly the behaviour the candidate calls a defect. Non-GM requesters are refused at bondCommand.js:211 unless they own that PC.

Traced and found sound:
- applyTakeBreak: sets nextMoveAdd as an overwrite, so repeats are idempotent; the write is serialised and on a copy; the requester is told on failure.
- applyPrivateLinesSync: takes the player id from ctx.requesterId, replaces the entry, and runs on the write chain.
- applyEndSession: sessionAlreadyEnded is checked on the GM against the stored state; momentum is paid once; the chain is bounded.
- applyBeginSession start effects: guarded by the stored sessionStartedId and a chain timeout; a failed write posts a not-started card.
- suppressScene: reads and writes on a copy on the write chain, and posts a not-saved card on a relayed failure.

Decision rows (the reader's):
- src/safety/sessionDialogs.js:128 applySafetyFlag appends a new safetyFlags entry on every call with no dedupe, so a re-sent or double-pressed Set a Flag lists the same flag twice at Begin review. It is cosmetic, and it is unrecorded whether duplicates are meant to be allowed.
- src/context/safety.js:207 suppressScene increments xCardPlays on every call, so a double X-Card press counts two plays. This is probably deliberate (the count only grows), but it is not recorded as intended.

Not covered:
- The gmRelay request/ack plumbing: whether the relay re-sends, and request queueing, were not read in full.
- The rest of applyBeginSession after line 560 (galley and clock vignettes) was not read.
- The rest of applyEndSession after line 1129 (the recap refresh) was not read.
- The correctEndedSession and applyMomentumToAllPlayers bodies were not read.
- createCharacterVowItem dedupe behaviour was not checked.
- requesterOwnsActor trust semantics were not read.

### RLY02 — relay handlers `factContinuity.command`, `oracle.narrate`, `oracle.forgetResult`, `repair.apply`, `payThePrice.advanceClocks`, `payThePrice.suffer`, `forcedMove.hold`

Candidates:
- **RLY02.1** REPAIR-APPLY-NO-GM-SPENT-CHECK (src/moves/repair.js:289) — Repair points can be spent twice from one Repair card, because only the pressing client checks repairSpent and the GM handler never does. → not checked — a duplicate: the same defect as CONT05.2 (AD51)
- **RLY02.2** REPAIR-OUTCOME-FROM-PAYLOAD (src/moves/repair.js:290) — The GM handler trusts the situation and outcome the player's dialog sends, even though the source card holds the real outcome, so a weak-hit Repair can be spent as a strong hit. → not checked — a duplicate: the same question as CONT05.3 (decision D1)

Traced and found sound:
- forcedMove.hold (index.js:2332): GM-only requester, re-reads each message's heldFor stamp, skips ids already deferred or drained, so a re-send does not roll a move twice.
- oracle.forgetResult (oracleFollowup.js:179): card must be a raw oracle card, author or GM only, and the drop runs on serialiseCampaignStateWrite against the latest store. It is idempotent because dropOracleResultsFor returns false when the entry is already gone.
- oracle.narrate (oracleFollowup.js:95): narrates the card's own oracleNarration, checks the author and the PC speaker's owner, and adds the claim to _narrated synchronously before the first await, so concurrent double relays narrate once within one GM page lifetime.
- factContinuity.command (chatCommands.js:196): re-parses the text on the GM, takes isGM from the relay context, works on a deepClone, and persists only the changed ledger field via persistSceneLedgerFields. A double press of `!truth set` or `!truth strike` is idempotent: set is deduplicated by setTruth, and strike reports 'already retracted'.
- applyPayThePriceSufferFromRelay checks isPlayerCharacterActor and requesterOwnsActor, and validates routes by move, amount and asset-id length.

Decision rows (the reader's):
- src/index.js:9460 applyPayThePriceSufferFromRelay takes the routes (move, amount) from the payload, not from a stored Pay the Price card. There is no spent claim and no card check, so the same routes can be relayed any number of times against the requester's own PC. It is only self-harm today, but nothing records that the card is deliberately not the authority, unlike oracle.narrate (decisions W81).
- src/clocks/payThePriceClocks.js:312 advanceClocksForPayThePriceRelay ignores payload and ctx. Any connected client's payThePrice.advanceClocks call advances every countdown clock, with no check that a Pay the Price card was just posted, so a re-send ticks the clocks again.
- src/oracles/oracleFollowup.js:77 _narrated is an in-memory Set on the GM page. It is added to before the narration runs, so a failed narration (runOracleFollowup returns null on error) leaves the card permanently un-narrated, and a GM reload or canonical-GM takeover forgets which cards were narrated. The claim is never persisted to the card flags.
- src/multiplayer/gmRelay.js:671 A relayed requestGmAction returns {ok:true, relayed:true} with no handler result. A refused repair.apply (rejected or unpaid) tells the requesting player nothing beyond a public Repair card, and handlers that return applied:false in silence, such as payThePrice.suffer not-owner and not-a-pc, leave the player's card looking as if it worked.

Not covered:
- Did not read setTruth, strikeTruth, persistSceneLedgerFields or strikeEarlierSceneTruth bodies for interleaving beyond the handler's own await points.
- Did not read advanceClocksOnPayThePrice (payThePriceClocks.js:1-230) for stale-clock handling or double-advance protection.
- Did not read dispatchPayThePriceSufferRoute beyond line 9560 or the suffer executors, so a partial failure across several routes was not traced.
- Did not read paySupplyTrade past line 409 or applyVehicleSpends, so half-done repair failure (the supply was paid but the vehicle write was refused) was not checked.
- Did not inspect the gmRelay requester-identity trust model (client-asserted requesterId).

### RLY03 — relay handlers `record.append`, `telemetry.consistency`, `narrator.sidecar`, `narrator.summary`, `draft.confirm`, `draft.dismiss`, `draft.newPerson`

Candidates:
- **RLY03.1** CONSISTENCY-RELAY-UNGATED-UNBOUNDED (src/pacing/telemetry.js:136) — The relayed Consistency Check row is written with no GM check and no shape check, so one malformed row can break that telemetry page for the rest of the world's life. → dropped by the lead — decision row - the real sender cannot produce the malformed row (classifyAuditFindings maps every element first); only a hand-made payload can
- **RLY03.2** DRAFT-RELAY-REPORTS-APPLIED-WHEN-NOT (src/entities/entityExtractor.js:2985) — The draft.confirm and draft.dismiss handlers return {applied:true} even when nothing was created or dismissed. → refuted by its checker — The `{applied:true}` return value of `applyDraftConfirmFromRelay` and `applyDraftDismissFromRelay` is read by nothing, so no player or GM is misled. `runGmAction` (gmRelay.js:446-450) passes the result to `recordChoice` only when `entry.record === true`. The `draft.confirm` and `draft.dismiss` rows (gmRelay.js:208-209) have no `record` flag; only `draft.makeConnection` at line 213 does. `tests/unit/sessionRecordEvent

Traced and found sound:
- draft.confirm: the check against the stored card row (status === pending) is on the GM side, in confirmDraft. The relay queue serialises presses and changeDraftRows serialises card writes, so a double press or two GMs cannot create the entity twice.
- draft.makeConnection: the connectionMoves claim is stamped on the row through changeDraftRows before the ChatMessage.create await, and it is released on failure. This is not in the assigned list, but it was read.
- draft.newPerson: the row is changed only if its status is still DRAFT_KNOWN, inside the serialised row write, and the result is reported as applied: !!rows.
- narrator.summary: the stale check (the hash of the span on the GM side, plus the standing summary's `through`), the bounds on the payload fields, and the refused write reported as stored:false.
- record.append: ctx.requesterIsGM is required, events are capped, and each event is rebuilt through buildEvent. A stale page only logs a warning, which is acceptable.
- narrator.sidecar: the scene-ended check (sceneId against currentSceneId), the X-Card check on narrationId, plans filtered to the request refs, reveals dropped, and the work done on a deepClone of campaignState.

Decision rows (the reader's):
- src/narration/narrator.js:7964 applyRelayedNarratorSidecar does not check ctx.requesterIsGM or that the requester is a PC owner, and it does not dedupe on narrationId. A second delivery of the same sidecar, such as a re-send, would re-apply truths and state changes. The header comment says this is the same trust as the player's prose. Nothing in decisions.md was checked for a dedupe decision.
- src/entities/entityExtractor.js:2892 sends payload.pick (btn.dataset.actorId), but relayedDraftPress, applyDraftConfirmFromRelay and applyDraftDismissFromRelay never read it. This is a producer with no consumer, and the comment at 2889 suggests it was deliberately retired.

Not covered:
- applySidecarSideData internals (the scene start and ledger write interleaving)
- relayCardAction's handling of the handler's return value in src/moves/cardActions.js
- requestGmAction's timeout and re-send behaviour

### RLY04 — relay handlers `draft.makeConnection`, `move.burnMomentum`, `move.improveResult`, `move.keepResult`, `sojourn.need`, `milestone.pick`, `connection.pick`

Candidates:
- **RLY04.1** DRAFT-MAKECONN-STAMP-NEVER-RELEASED (src/entities/entityExtractor.js:3033) — The 🤝 Make a Connection press is stamped on the draft row for good, but if the pipeline never rolls the forced move, nothing hands the press back and that PC loses the button. → AD107

Traced and found sound:
- move.burnMomentum: the GM side re-checks burn.consumed and the in-flight set, then pressBlocker, then ownership from ctx.requester, then claimResultUpgrade; handleBurnClick re-reads consumed and claims the card (claimUpgradeCard) before any effect; the claim is released in a finally. The acting actor comes from burn.actorId.
- move.improveResult: same shape as burn. The consumed flag is checked GM-side, the claim is taken before effects, ownership comes from ctx, and the actor comes from improve.actorId.
- move.keepResult: isAwaitingUpgrade is read live on the GM, then requesterOwnsActor against the card's actor. keepHeldResult claims the in-flight set, refuses when burn or improve has been consumed, closes the wait before paying, and releases in a finally.
- sojourn.need: card flags resolved and _inFlight are checked GM-side. The actor comes from the card, filtered through isPlayerCharacterActor. Ownership comes from ctx and the press is refused otherwise. A refused vow write returns vow-not-saved and the presser is told. The vow is written once via the needVowTaken sheet check. _inFlight is released in a finally.
- milestone.pick: resolved and _inFlight are checked on the GM, and the pick must match a button the card offers. The claim is written before the mark and released if the mark is refused. Fulfilled and deleted vows are handled, and the vow is resolved by id.
- connection.pick: resolved and _inFlight are checked GM-side. The pick is validated against flags.choices, the claim is written before the post, and the claim is released on post failure. The roller comes from the card and sourceCardFlag hands the claim back if the move is not rolled.
- draft.makeConnection double-press: relayedDraftPress requires a GM, the holder must be one the card offers, and a changeDraftRows stamp check refuses a repeat.

Decision rows (the reader's):
- src/entities/entityExtractor.js:3024: applyDraftMakeConnectionFromRelay finds the person's record by name with listedConnectionNamed(draft.name, stored). Two listed connections with the same name could resolve to the wrong NPC card. Not recorded anywhere I grepped, and it may be intended because draft rows carry only a name.
- src/moves/milestonePicker.js:96-98: when the picker card has no actorId, the pick falls back to getPlayerActors()[0]. This is only reachable for old cards without the data attribute, and the comment says so. It looks deliberate for old cards.

Not covered:
- gmRelay.js dispatch and queue internals (runGmAction, the record/claude flags, reply timeouts) were not read, so re-send after timeout or reconnect is judged only by the handlers' own GM-side guards.
- The bodies of claimUpgradeCard, claimResultUpgrade, pressBlocker, cardRollerPc, resolveSojournNeed, confirmDraft and changeDraftRows were not read.
- The senders of burn, improve and keep (index.js) were not read in full.

### RLY05 — relay handlers `waypoint.oracle`, `combatTrack.battle`, `wayOut.pick`, `combat.threshold`, `connection.suggest`, `vow.reward`, `vow.link`

Traced and found sound:
- waypoint.oracle (cardActions.js:390-473): GM-side claim on the card flag waypointRewardClaimed plus _inFlight, burn/improve and ordinary-chosen closures, owner-or-GM check against the card's actorId, claim released if the post fails, finally releases the guard.
- combatTrack.battle (1619-1681): battleClaimed checked from the stored card, fight-over check by stable trackId, roller resolved from the card via cardRollerPc, claim released on post failure.
- wayOut.pick (1866-1917): wayOutTaken claim on the GM side, move validated against WAY_OUT_MOVES, roller from the card, claim released on failure.
- combat.threshold (1749-1849): thresholdTaken claim before the track is made, released on not-created and post-failed; keepHeldRollOf swallows its errors so nothing throws between claim and release; the vow is resolved by id from the card's own options.
- connection.suggest (1942-1993): connectionSuggestionTaken claim, released when the picker cannot be posted, roller taken from the card.
- vow.reward (swearVow.js:703-789): rewardChosen claim, granted/lost and closed-everywhere refusals, option-changed check, refused writes release the claim and whisper the requester; the in-flight guard is released in a finally.
- vow.link (1474-1524): linkedConnection and vowGone checked on the stored card, the connection is resolved by id when the name is unique, refused writes release the claim and tell the requester. gmRelay.js runs all handlers through one promise queue, so the claim-after-await ordering cannot interleave on a normal path.

Decision rows (the reader's):
- src/moves/cardActions.js:1749 applyCombatThresholdChoice ignores ctx entirely, so any player can press Begin the fight or Find another way, and set the rank, vow and objective, on another player's threshold card. The docstring says anyone at the table may press, but I did not grep decisions.md for it.
- src/moves/cardActions.js:1866 applyWayOutPick and 1619 applyCombatTrackBattle do not check that the fight is still open when the card has no trackId. Battle checks only when f.trackId is set, and wayOut.pick never checks. A stale way-out card pressed after the fight ended still rolls the off-ramp move.
- src/session/swearVow.js:1474 applyPlayerVowLinkFromRelay and 703 applyRewardPickFromRelay take no requester check (any user may act). Both docstrings say the card is the table's. It looks deliberate but I did not grep decisions.md for it.

Not covered:
- I did not read the sender code in src/index.js (6725, 6766, 10720, 11459, 11939) or the helpers requesterOwnsActor, refusePress, sourceCardFlag, retireOutcomeChoiceCards, setVowLinkedConnection and setSharedVowReward.
- I did not run the greps of docs/known-issues.md and docs/decisions.md, because I kept no candidates.
- I did not check the gmRelay queue-timeout path (a stalled action lets the next one run anyway), which could break the claim-before-await reasoning for vow.link if a queued action stalled.

### RLY06 — relay handlers `vow.makeConnection`, `fightVow.markMilestone`, `fightVow.deepenBond`, `suffer.pick`, `payoff.retry`, `journal.merge`, `sceneChallenge.begin`

Candidates:
- **RLY06.1** SCENE-CHALLENGE-BEGIN-NO-INFLIGHT (src/moves/sceneChallengeOffer.js:97) — Two Begin presses reaching the canonical GM together can both pass the already-begun check and make two scene_challenge tracks, because the claim is a plain flag update with no in-memory guard. → refuted by its checker — The candidate's premise, "nothing in the relay serializes two requests for one card", is false. src/multiplayer/gmRelay.js:39-41 documents that every action runs through ONE promise queue on the canonical GM, local and socket paths alike. runGmAction (gmRelay.js:425-452) returns enqueueGmAction(kind, task) for every kind except the two UNQUEUED_ACTIONS (xcard.activate, safety.syncPrivateLines). "sceneChallenge.begin"
- **RLY06.2** PAYOFF-RETRY-STEP-THROW-STRANDS-CARD (src/moves/cardActions.js:2316) — If retryPayoffSteps throws partway, the failure card has already been stamped resolved, so the remaining steps are lost with no new card and a button reading Retried. → refuted by its checker — Every runner that runPayoffStep calls is written to report failure and never throw, so the candidate's "a step throws" precondition has no real producer. The claim-first and no-catch structure at cardActions.js:2316-2322 is real, but it only matters if a runner throws, and none of the ones I read does.

Traced and found sound:
- fightVow.markMilestone and deepenBond: applyFightVowAction is guarded on the GM side by the resolvedActions stamp and an _inFlight key. The effect is also once-per-card on the vow's payoff ledger (markFightVowMilestoneOnce, deepenVowConnectionOnce), a completed or gone vow returns false, and a deleted NPC is covered by deepenRetired. Amounts and the roller come from the card flags, not the payload.
- suffer.pick: checks resolved and _picksInFlight on the GM, refuses an upgraded result, reads the PC from card.actorId, validates the pick against the card's offers, requires ownership, and writes its claim (resolved or picked) before any effect.
- journal.merge: GM-only, card must be GM-authored, claim 'merging' with an _inFlight guard, stale-live-journal check by liveId, claim released on error with a whispered notice, and a re-press copies only what is still missing.
- vow.makeConnection and every applyCardRollerFollowup user: per-PC claim stamped before the post behind an _inFlight key, released if the post fails, roller must be in swornActorIds and pass isPlayerCharacterActor, and ownership is checked against the relay ctx rather than game.user.
- payoff.retry: GM-only, GM-authored card, claim before any step, retired steps filtered out; the claim failure path releases the in-flight key in a finally.

Decision rows (the reader's):
- src/session/swearVow.js:366-375: vow.makeConnection resolves its target from the name and hostId stored on the sworn card when it was posted. The handler never re-checks that the person's NPC card still exists. If a GM deletes that NPC, the press still posts 'I make a connection with <name>' with forcedMoveTargetId pointing at a deleted actor. The handler also skips the gatePress that the other button-made moves use (fightVow.markMilestone, fightVow.deepenBond, sceneChallenge.begin). Unrecorded whether the stale id is deliberate or the gate was omitted.
- src/moves/cardActions.js:2008: fightVow.markMilestone and fightVow.deepenBond deliberately skip the requester-ownership check ('Any user may click'). Credit goes to the card's own actorId, so it is not misattributed. Noting it only because the sibling handlers refuse non-owners.

Not covered:
- Did not read applySufferPickFromRelay's remaining branches (takeWaypointAlternative, multi-select picked-index bookkeeping, executor meter writes) beyond handleSufferPick's claim stage.
- Did not read mergeTracksIntoLive, extraEntries or differingEntries in journalSplitMerge.js, or the internals of markLinkedVowMilestone, deepenLinkedConnection and grantLinkedVowReward (which would settle whether a step can throw).
- Did not read relayCardAction or the gmRelay.js dispatch to check timeout and re-send behaviour, since the lens said not to read gmRelay.js whole.

### RLY07 — relay handlers `fulfilVow.pick`, `legacy.pick`, `milestone.suggestion`, `fulfilVow.attempt`, `tda.attempt`, `expedition.finish`, `vow.swearRoll`

Candidates:
- **RLY07.1** FULFIL-ATTEMPT-GONE-SILENT (src/moves/cardActions.js:823) — A won-fight card's Attempt to Fulfill pressed after its vow was fulfilled or deleted is dropped with only a console warning. The player gets no notice, and the button re-enables itself after the recovery timer. → a decision, not a defect by its checker — Not provable as a defect: decisions.md:4122-4126 (AA17) records the behaviour: both buttons retire when the vow is fulfilled or gone, "titled why, and a stale press marks or rolls nothing". The sibling ⚑ handler (cardActions.js:2030) is equally silent on vow-completed/vow-gone and its comment says "no failure card". wireFightVowButtons (index.js:8725) disables the button on every render, so the press only reaches the

Traced and found sound:
- All seven handlers write the claim flag on the GM-authored card before the post. A claim-refused write returns without posting, and a failed post releases the claim.
- The _inFlight keys are released in a finally in every handler. The check-to-add gap in applyAttemptFulfilVow, which has awaited dynamic imports between them, is covered by gmRelay's single GM-side promise queue (enqueueGmAction). Fulfil-attempt is not in UNQUEUED_ACTIONS.
- Requester and roller come from ctx and the card. actorId is the card's own, and the payload actorId is used only for a card with no roller, with the requester required to own it. isPlayerCharacterActor excludes NPC cards, and a GM must own the roller via requesterOwnsActor.
- fulfilVow.pick and legacy.pick validate the pick against the card's own stored choices and tracks, not against the payload. Legacy claims per track, so the other tracks stay open.
- tda.attempt and expedition.finish go through applyCardRollerFollowup. They carry the track id and label. A stale or finished track is refused by the OPEN_FIGHT and OPEN_TRACK gate predicates, which test the id (predicates.js:192-259). Finish and recommit target resolution is by id (selectCombatTrack and selectExpeditionTrack return null for a gone id, so nothing completes).
- vow.swearRoll resolves the holder from card.actorId or the vowId holder. The vow-gone card is closed and the requester is told. The swear name is re-read from the live Item.

Decision rows (the reader's):
- src/moves/cardActions.js:735 applyMilestoneSuggestion posts reach_a_milestone with no forcedMoveTargetId, while its sibling applyAttemptFulfilVow:880-919 sends the card's f.milestoneSuggestion.vowItemId. Suppose the card was made when the roller's only open vow was A, and A is later fulfilled while the roller opens vow B. A press of the card's Mark Progress then lets the pipeline mark B, the sole open vow, instead of A, which is the stale-target case. The attempt path pins it by id. Looks like an unrecorded asymmetry. The card's buttons are not retired when A is fulfilled, which I did not verify.
- src/session/swearVow.js:1396 applyPlayerVowSwearFromRelay runs its vow-gone branch before any requester-ownership check, so any relaying user can close another player's swear card. This is harmless because the vow is gone, but nothing records it as deliberate.

Not covered:
- I did not read gmRelay's requestGmAction or its reply and timeout path in full, only the queue header and the relayCardAction recovery.
- I did not trace the move-gate's treatment of a completed vow id for fulfilVow.pick and forsake picks beyond the OPEN_VOW predicates' helper functions.
- I did not read refusePress or sourceCardFlag internals. I did not check whether a forced move refused later by the pipeline or move lock leaves the card claimed with no retry.

### RLY08 — relay handlers `paced.roll`, `notRolled.narrate`, `notRolled.rollAnyway`, `whichFight.pick`, `expedition.recommit`, `vow.recommit`, `bond.recommit`

Candidates:
- **RLY08.1** RECOMMIT-CLAIM-LEAKS-ON-THROW (src/moves/cardActions.js:1470) — A vow/bond/expedition recommit that throws after the claim lands leaves the offer permanently claimed: the player's card is dead and no recommit happened. → AD67
- **RLY08.2** VOW-RECOMMIT-TWIN-DRIFT-REPORTED-OK (src/index.js:6206) — When the Item copy is written but the journal twin write fails, the recommit still reports success and the journal vow track keeps its old ticks and rank. → AD68

Traced and found sound:
- applyCardRollerFollowup (paced.roll, notRolled.narrate, notRolled.rollAnyway, whichFight.pick) checks the stored card flag on the GM (`f[claim]`) and the `_inFlight` key before the first await. It claims before the post and releases the claim and `_inFlight` in `finally` when the post fails, so a double press or two clients cannot spend one card twice.
- Ownership in applyCardRollerFollowup comes from the card roller (`spec.roller` / `f.actorId`) and `requesterOwnsActor(actor, ctx)`, with the PC check via isPlayerCharacterActor. Only a card that names no roller falls back to the client-sent payload.actorId, and that must be owned by the requester. A GM press of a player's line takes the lineSpeaker/lineAuthorId path instead of the first PC.
- whichFight.pick validates the client-asserted trackId against the card's own `fights` (`offers`), and stamps the claim with the picked fight id. rollAnyway refuses non-GM requesters before anything is read.
- applyRecommitOffer and applyRollerRecommit claim `recommitted` before the first perform await, with an `_inFlight` guard and the check done on the GM against the card flag. A write-refused result releases the claim. A target that is gone, finished or bonded is resolved by stable id (trackId, hostId, itemId) with an outcome card whispered or posted to the presser.
- applyRollerRecommit refuses retired offers (`offerRetired`) and rollers who are no longer PCs, and checks ownership against the card actorId rather than game.user.character.

Decision rows (the reader's):
- src/index.js:6210-6214: a refused twin write after a successful Item write on vow recommit is warned only, and the press reports success. Mirror drift is possible. This looks like deliberate best-effort behaviour, but nothing records it.
- src/moves/cardActions.js:1305-1321: whichFight.pick checks the pick against the card's own `fights` list but not that the picked track is still open. A fight completed or deleted since the card posted is forced as `forcedMoveTargetId`, and the pipeline has to resolve or reject it. I did not trace how the pipeline handles a stale id.

Not covered:
- gmRelay.js dispatch, record:true handling and reply or timeout semantics (what the requester sees when a handler throws, and how relayCardAction treats a { posted:false } result). I did not read them.
- The movePipeline handling of a stale forcedMoveTargetId (a completed or deleted fight or track) after whichFight.pick, paced.roll or rollAnyway.
- The deferWhileBusy hold of the reposted forced move: whether a held move that is later dropped leaves the card claimed.
- helpers refusePress, requesterOwnsActor and sourceCardFlag internals.

### RLY09 — relay handlers `chronicle.edit`, `progressTrack.edit`, `entity.edit`, `privateChannel.createJournal`, `privateChannel.publish`, `batch.submit`, `batch.withdraw`

Candidates:
- **RLY09.1** ENTITY-LOCK-RELATIVE-TOGGLE (src/ui/entityPanel.js:1449) — The Entities panel's canonical-lock button relays no target value, so the GM flips whatever is stored. A stale or doubled press undoes the intended lock, and the player's card shows the wrong state. → a decision, not a defect by its checker — Toggle semantics are real in the source, but the candidate needs a stale or doubled press. The panel re-renders on every flag write, so that window is small. tests/unit/entityPanelRelay.test.js:121 ("the canonical-lock toggle locks, and a second click unlocks") pins the relative toggle as the design. Nothing in docs/known-issues.md or docs/decisions.md records or forbids it. A failing probe would have to assert a des

Traced and found sound:
- batch.submit and batch.withdraw: entryAction resolves the requester from ctx.requesterId and checks round id and phase on the GM side inside queueRoundWrite. Stale rounds are refused and the requester is whispered the reason. No claim is left unreleased.
- privateChannel.createJournal: the requester comes from ctx, and findPrivateJournals runs before create. The relay queue serialises calls, so two flushes make one journal.
- privateChannel.publish: a GM may name the user, a player publishes as the requester, the X-Card is checked before and after the Claude call, and the answer returns over the socket with the ask id. The handler catches errors and returns outcome 'failed'.
- chronicle.edit: the actor is checked with requesterOwnsActor, type and delete are GM-only, text is clamped, and the entry is found by id inside writeChronicle. A missing entry returns refused('no-entry').
- progressTrack.edit complete, remove and linkVow: each re-checks that the track is open, by id, on the GM side. A paired-clock failure leaves the track open and returns 'clock'. Vow links are resolved by id.
- progressTrack.edit position: the mirror actor must be a PC the requester owns (positionMirrorActor with isPlayerCharacterActor and requesterOwnsActor).

Not covered:
- Internals of writeChronicle, updateTrack and writeTracks (their serialisation was assumed from comments).
- gmRelay.js queueing and ctx construction.
- batch/round.js transition functions (submitEntry, withdrawEntry).
- Duplicate-add idempotence for progressTrack.edit 'add' and chronicle.edit 'add': a re-send creates a second track or entry. I judged this too weak to report, since each press is a separate user action.

### RLY10 — relay handlers `batch.pass`, `batch.confirm`, `batch.reread`, `batch.keep`, `batch.sendNow`, `batch.discard`, `batch.discardThenOff`

Traced and found sound:
- batch.pass, batch.confirm and batch.reread: entryAction takes the requester from ctx.requesterId and checks the round id and phase inside queueRoundWrite against the freshly read stored round. confirmEntry checks submissionId and returns the round unchanged when the entry is already READY, so a double press or a re-send changes nothing. Stale and refused cases are whispered back to the requester through tellRequester.
- batch.reread: rereadEntry checks submissionId, requires a READ narrative reading, and requires moveId to equal the reading's own suggestedMove, so a payload cannot name a move it was not offered. A second reread with the old submissionId is refused as stale.
- batch.keep: decideUpgrade (round.js:1054) returns the round unchanged if the upgrade is already decided. It refuses while an upgrade is in flight, and the decision is written inside the queue, so a double Keep, or a Keep racing a Burn or a Send now, is applied once.
- batch.sendNow and batch.discardThenOff: requireGm uses ctx.requesterIsGM. requestSendNow and requestDiscardThenOff run only on the canonical GM and decide from the stored round inside the round chain. A stale dialog's roundId is checked for sendNow. Refusals map to whispers or notifications.
- batch.discard: roundId and phase are checked, and closeCollectingRound re-checks the phase inside queueRoundWrite and returns null when it is not collecting, so a double Discard does not close a second round. The authors' notice is sent only when this call actually closed the round.
- Error paths: the relay's catch whispers 'could not be saved' when the setting write throws, and a write that throws leaves the stored round unchanged because the setting write is the commit. The pendingMove lock is not touched by these handlers.

Decision rows (the reader's):
- src/batch/relay.js:282-286 applyBatchDiscard: the collecting check at 278 is read outside the write queue. If the last confirm or a Send now moves the round to rolling before closeCollectingRound's queued write runs, closeCollectingRound returns null (driver.js:564) and the GM is told 'The round could not be discarded — try again.' The true reason is that the round began resolving. The failure is truthful but its message is misleading. It cannot double-apply, because the transition re-checks phase inside queueRoundWrite.
- src/batch/relay.js:180-203 applyBatchKeep: unlike requestSendNow (driver.js:898, ROUND-SEND-NOW-KEEPS-UNDER-XCARD), a relayed keep does not check the X-Card before deciding the upgrade. A stale or forged relay can record a player's own Keep under the X-Card. It is harmless: the decision is the player's own, and advanceRound gates narration on the X-Card (driver.js:815). I found no recorded decision either way.
- src/batch/relay.js:187-190 applyBatchKeep: when the upgrade is already decided or the entry is not recorded, it returns ok:true 'nothing-to-decide' without telling the requester anything and without running advanceRound. A Keep pressed after the upgrade was decided another way (Burn or Improve landed) is a silent no-op, which looks intentional.

Not covered:
- Not read in full: the bodies of driver.js advanceRound, startReading and openRoundIfDue, and gmRelay.js's runGmAction and queue. Their interleaving with these handlers is outside this lens.
- Did not check how roundWindow's #relay wraps requestGmAction, and so did not check re-send after a timeout.
- I assumed that a second press of a round window button, after a timeout or reconnect, reaches the handlers with the same roundId and submissionId.

## Second pass — the flow maps

### FLW01 — flow map `docs/flows/combat-flow.md` 267–571

Candidates:
- **FLW01.1** ACTOR-COMBAT-POSITION-MIRROR-NEVER-CLEARED (src/moves/combatTracker.js:289) — A fight's end never clears the PC's sheet combatPosition mirror, so the next fight's badge opens on the old fight's position while the track holds none. → AD52

Traced and found sound:
- Threshold card claim: applyCombatThresholdChoice claims thresholdTaken behind _inFlight and releases the claim on failure of the way-out post or track creation; the in-flight key is released in finally (cardActions.js:1766-1849).
- Weak-hit position choice vs threshold card: ownCombatPositionTarget handles waiting (stash on the card), fray (frayTrackId), wayOut and fight-gone cases as the map says (sufferDialog.js:885-896).
- Fight selection ladder: selectCombatTrack, selectRollerFight and applyCombatProgress follow the map: soleFallback false for beginsFight, the 'gone' / 'ambiguous' / 'none' reasons, and no track created for a move's marks (combat.js:54-152).
- moveFight resolution (index.js:3316-3337) matches the map, and its readers are the position write, the finish and the TDA button.
- Take Decisive Action scoring (enrichProgressTicks, statEnrichment.js:909-929) and the fight end (finishCombat) use the same selectCombatTrack(label, trackId) ladder, and the roller's own position comes from combatPositionFor.
- Per-character position write: setCombatTrackPosition writes combatState and positions[actorId] in one updateTrack write (progressTracks.js:1264-1274). withCharacterPositions resolves names from ids for the narrator only (progressTracks.js:1220-1227).
- Held Enter the Fray: Begin the fight keeps the held roll via keepHeldRollOf, after the claim and before the way-out card or the track, and the keep closes Burn/Improve through closeWait.

Decision rows (the reader's):
- src/moves/combatThreshold.js:114-125 stashPositionOnThresholdCard does not check thresholdTaken although its doc says 'while it still waits'. The only call that skips the waiting check is index.js:3374, an upgrade of an Enter the Fray. If an upgrade could reach a card already claimed ('fray' or 'wayOut'), it would report 'once you enter the fight' and write the position to a card nobody reads again. Probably unreachable because Begin the fight keeps the held roll first, which closes Burn/Improve, but nothing asserts it for an Enter the Fray that was not held.
- src/index.js:6672 createCombatTrackFromThreshold falls back to getPlayerActors()[0] when the card's actorId is null or the actor has been deleted, so the opening position and the sheet mirror land on the first PC. Probably only for old cards or a deleted roller, but it is the 'first PC' stand-in the repo forbids.
- src/moves/cardActions.js:1787-1843: the claim is thresholdTaken='fray' first and frayTrackId is stamped only after the track exists. A weak-hit choice card pressed in that window reads thresholdTaken fray with no frayTrackId and reports 'fight-gone' (sufferDialog.js:891). It is a small in-flight window and the stamp comment accepts a refused stamp, but the timing window is not recorded.

Not covered:
- map stale: combat-flow.md:566 says the [4j] vow is named by link id first through openThreads.trackVowName; I did not open trackVowName.
- Not verified: Batch Mode round entry, native sheet roll entry and the Retry-of-failed-step paths for the combat hops. I traced the chat, card-button, relayed-press, held-result and upgrade entry paths only.
- Not verified: constrainMoveToPosition, the gate's POSITION reroute and positionReason, readAndRoute, the Which fight? card, readerSituation, fightStandingOf and the obligations NOT SO [foe] / [fight] blocks (obligations.js:1068 read only as a grep hit).
- Not verified: the Progress Tracks panel position toggle (progressTracks.js:1596, applyProgressTrackEditFromRelay) and resolveUserActorId.
- Not verified: payoff steps (applyWonFightPayoff, payWonFightDifference) and nextMoveAdd.js.

### FLW02 — flow map `docs/flows/combat-flow.md` 572–1036

The reader reported it did not finish everything its brief asked (see "Not covered").

Candidates:
- **FLW02.1** TDA-POSITION-LEAKS-FROM-OTHER-FIGHT (src/moves/movePipeline.js:1275) — A Take Decisive Action aimed at fight B, where the roller has no recorded position, takes the roller's bad spot from fight A and is downgraded. → AD53

Traced and found sound:
- tda.attempt: wireTakeDecisiveActionButton -> wireRollerFollowup -> applyTakeDecisiveActionAttempt -> applyCardRollerFollowup. It claims the card (decisiveActionAttempted) before posting and releases the claim in a catch if the post fails. It checks isPlayerCharacterActor and requesterOwnsActor, and it posts forcedMoveTargetId from the combatTrackId that postMoveResult stamped. All of this matches the map.
- whichFight.pick: applyWhichFightPick checks the pick against card.fights, stamps whichFightPicked with the fight id, and posts with deferWhileBusy and sourceCardFlag. It reuses the card's moveId and narration, which fits the Strike and Clash case.
- combatTrack.battle: applyCombatTrackBattle checks the fight is still open by id, writes 'fight-over' with no post when it is gone, and otherwise claims the card with battleClaimed, posts as the card's roller PC, and releases the claim in a catch with an in-flight guard in a finally.
- fightVow.markMilestone and fightVow.deepenBond: applyFightVowAction stamps resolvedActions only when step.ok is true, and posts a non-retryable failure card otherwise. markFightVowMilestoneOnce and deepenVowConnectionOnce record the ledger step 'milestone:<card id>' and 'deepen' respectively.
- Weak-hit-to-strong upgrade of a won fight: applyOutcomeEffects branches on `upgrade && stamped`, reads the fight by targets.combatTrackId, and calls payWonFightDifference. upgradeFightVowMilestone raises the card's marks before the press, or marks only the missing marks once on the ledger, as the map says.
- TDA weak-hit cost: movePipeline.js:1745 pushes postDecisiveActionCostCard to afterMoveCard. It rolls once, posts the card, and dispatches the suffer routes. The oracleSeeds get the cost seed afterwards, and buildOracleSeeds skips its own roll through rollsDecisiveActionCost.
- Batch Mode: noteReadTrack stamps reading.trackId and trackLabel at the read, and refusalFor re-checks the track by id with checkMove at the roll. A fight that ended earlier in the round is refused and not rolled.

Decision rows (the reader's):
- src/ui/progressTracks.js:457-468 and src/multiplayer/speaker.js:138-140: the panel's Roll button posts a forced-move message with no actorId and no lineAuthorId. A GM pressing Roll on a fight in a multi-PC campaign resolves, via resolveUserActorId step 3, to the campaign's first PC. Take Decisive Action, Finish the Scene and Finish an Expedition are then rolled for that PC and use that PC's position. The card-button paths (tda.attempt, whichFight.pick, combatTrack.battle) were changed to name the card's roller for exactly this case (issues #329 X05, #338 D1, #335 Y11). Nothing records the panel path as deliberate.

Not covered:
- I did not trace the pipeline stage that posts the 'Which fight?' card (movePipeline.js:698-710) or the TDA no-target gate beyond the card handler.
- I did not verify Retry of a failed step end to end: runPayoffStep, retryPayoffSteps, the held-result Keep paths, or the Pay the Price held-versus-upgrade ordering and routePayThePrice.
- I did not read Take a Break and next-move consumption, or the consumeNextMoveAdd and consumeNextMoveBonus claims on the GM's campaignState write chain.
- I did not trace wonFightRewardCopies, grantLinkedVowReward or fulfilPaid, nor the sojourn need card machinery (§3 end), nor the scene challenge scoring in §5 (scoreSceneChallenge, the targets.sceneChallenge receipt).
- I did not verify the native sheet roll path into a fight, nor the relay from a player client for the panel edits (applyProgressTrackEditFromRelay, writeTracks).
- Map stale: the map's second paragraph, below the 'Since the switch' note, still names the retired pacing classifier and interpreter. The note itself says so.
- Dropped as unreachable: a Take Decisive Action miss burned or improved into a hit. Progress rolls are never held or upgraded (movePipeline.js:1741-1744), so the applyOutcomeEffects upgrade branch for endCombat is only reachable for Battle.

### FLW03 — flow map `docs/flows/vow-flow.md` 91–515

Candidates:
- **FLW03.1** VOW-CARD-REWARD-LINK-NO-OWNER-CHECK (src/session/swearVow.js:703) — Any player can pick the reward or link a connection on another player's sheet-made vow card; only the swear press checks the presser owns the vow. → a decision, not a defect by its checker — The source states the behaviour is intended. The docstring of applyRewardPickFromRelay (swearVow.js ~L690) says "Any user may pick, as the card is the table's". The docstring of applyPlayerVowLinkFromRelay says "Any user may link, as the card is the table's." The #338 D1 owner rule exists to stop another player rolling a character's move (decisions.md ~L4486). A reward pick or a connection link is a table-level choic
- **FLW03.2** VOW-CARD-REBUILD-REOFFERS-LINK (src/session/swearVow.js:1216) — Renaming or re-ranking a vow after it was linked rebuilds its card with a fresh, live Link row, although the link is already claimed. → refuted by its checker — Linking never removes the Link row from the card's content. applyPlayerVowLinkFromRelay (swearVow.js ~1495) only sets flags.linkedConnection and posts a separate notice. So a linked card already carries the Link row in its stored HTML. The render hook registerPlayerVowLinkHook (swearVow.js ~1436-1445) disables the button whenever liveFlags(message).linkedConnection is set: `if (taken()) { btn.disabled = true; return;

Traced and found sound:
- swearSharedVowForAll: vow Item on every PC by vowId (idempotent), crisis clock, target NPC card plus reconcileVowLinks, sworn card, markCardSworn, oath scene, reward proposal. All as the map says.
- applyMilestonePick: validates against flags.choices, checks requester owns the PC, claims before marking and releases the claim on a refused mark. Matches the map.
- applyMilestoneSuggestion and applyAttemptFulfilVow: claim on the GM-authored card, in-flight guard, claim released on a failed post. Matches the map.
- registerSharedVowSyncHook: per-field queue, newest value wins, mirror option stops cascades, each copy's write is isolated. Matches the map.
- Sojourn need chain: finishMove -> resolveSojournNeedsForVow -> markNeedVowSwearTold -> resolveNeedsAnsweredByVow. Held swears go through heldResult.resolveNeedsOfToldSwear in both keepHeldResult and narrateHeldUpgrade (in a finally). Batch Mode runs resolveToldNeeds before finishMove at finishRound. Matches the map.
- questVows, selectSceneVow and linkedOpenVow: resolve by linkedVowId/vowKey, then focus, then the only vow, as the map says.

Decision rows (the reader's):
- src/moves/milestonePicker.js:164-173 and src/character/actorBridge.js:1363-1376 - markVowProgress returns silently for a missing or completed item or 0 ticks, so applyMilestonePick can claim the picker, post the 'Reach a Milestone' card and return marked:true with nothing written. The vow was read a few lines earlier, so only a race reaches it. Nothing records whether this is deliberate.
- src/moves/movePipeline.js:1365-1367 - a refused vow-progress write in the pipeline's Reach a Milestone branch is only console.warn'd (applyReachMilestone is called with .catch), so the player sees no card and no whisper that the milestone did not land. The picker and relay paths whisper such refusals. Nothing records this as deliberate.
- src/session/swearVow.js:263 - the vow target's NPC card is created only when `plan.createTarget && campaignState`. If the campaignState read at :194 fails, the swear goes through with no target card and only the vow's name link. Nothing records this.

Not covered:
- map stale: docs/flows/vow-flow.md lines 343 and 485 are blockquotes ('Since the switch (issue #384)') saying the pacing classifier and move interpreter are retired. The paragraphs around them (about 313-342 and 473-483) still describe those retired readers. I did not check the replacement path.
- Not verified: fulfil, forsake and payoff (section 4 and later, past line 515 of the map). The slice ended at line 515.
- Not verified hop by hop: the won-fight milestone ledger (fulfilPayoff 'milestone:<card id>' and ':upgrade', retryPayoffSteps), and the shared-vow deadline-clock lockstep and rewind (advanceVowClocks, revertVowClocksForBurn).
- Not verified: reconcileVowLinks and renameVowLinksToConnection in connection.js, the clearVowLinksToConnection teardown, the deleteItem hook that resolves Sojourn need cards, the need card render, and the registerSojournNeedHook takeover sweep.
- Not verified: the Batch Mode entry path for sheet-made vow cards (forced swear held for next round) beyond finishRound/rolledFor.

### FLW04 — flow map `docs/flows/vow-flow.md` 516–801

Candidates:
- **FLW04.1** BATCH-ROUND-DROPS-VOW-PLAN-OWED (src/narration/narrator.js:2129-2141 (roundWhoVowDecisions); src/moves/movePipeline.js:2233 (narrationInputFrom)) — In a Batch Mode round the vow plan's owed lines (the TELL [clue], [escalation], [culprit] and [named] lines) and forced reveals are never computed. The round keeps only `decide`/`request` from vowPlanOwedFor. A Reach a Milestone entry for a vow whose plan is already decided therefore tells no clue and marks none shown. → AD10
- **FLW04.2** BATCH-FIGHT-WIN-LOSES-FIGHTSERVES (src/moves/movePipeline.js:2211-2239 (narrationInputFrom); src/narration/narrator.js:8153-8154) — A fight win that serves a vow is narrated with the vow's first milestone (the who-vow plan decision, or the clue). Batch Mode round entries and burn/improve upgrades drop `resolution.fightServes`, so that narration never asks for the plan. → AD11
- **FLW04.3** BATCH-MILESTONE-LOSES-MOVETARGET (src/narration/narrator.js:2133 and 8164) — The round path calls vowPlanOwedFor with no `moveTarget`, and the entry input has none. A Reach a Milestone that names one of two open vows with plans picks by the fallback only, so the wrong vow's plan or none is chosen. → AD45

Traced and found sound:
- Sheet-rolled Fulfill Your Vow gets endingTrackIds by vowId: sheetRolledVowIds -> resolveVowItemCopies(ownOnly) -> rollerVowEntry, which falls back to the roller's completed own[0], so a vow already closed by the payoff hook still resolves (index.js:4241, 7214-7223).
- Pipeline Fulfill Your Vow sets endingTrackIds from every copy's flags.vowId (movePipeline.js:1634-1639) and narrationInputFrom copies endingTrackIds, so a round entry's fulfilment still reaches vowPlanOwedFor's `ended` branch (narrator.js:8161-8187).
- swearBeginVow checks isPlayerCharacterActor and requesterOwnsActor, cleans the name and rank, and whispers the requester and GMs on refusal (sessionLifecycleDialogs.js:225-255); the relay carries the vow after the session begins (516-521).
- Won-fight payoff on a Battle upgraded from miss to hit uses the stamped track and applyWonFightPayoff (index.js:3429-3438), and the weak-to-strong difference is paid once via payWonFightDifference.
- The sheet fulfil roll holds the canonical-GM gate (isCanonicalGM) for the payoff hook and the record, and credits the roller via message.speaker.actor (index.js:7631-7653).

Decision rows (the reader's):
- src/safety/sessionLifecycleDialogs.js:476 and 521: swearBeginVow runs on the 'already begun' branch too, and createCharacterVowItem is called with no vowId or idempotency key (line 238). A second Begin press with the same vow dialog (double-click, or a relay resend) swears a duplicate vow Item on the same PC. The code comments say 'sworn into the session under way' on purpose, but no duplicate guard is recorded.
- src/index.js:7649-7653 and 4413: a sheet-rolled Fulfill Your Vow narrates with endingTrackIds (THE VOW IS FULFILLED, plan reveal) from sheetRollResolution regardless of gatePress. If the gate refuses the payoff (a vow already closed or forsaken), the narration still tells the vow fulfilled and reveals its plan, while no payoff is paid and the vow is not closed by this roll. Whether narration should follow the gate is not recorded.

Not covered:
- Not read: secrets.applyPlanSideData, registerPlanSubjectHooks / closePlansAbout, endingDecisionReveals, withoutUntoldTruths and the other secrets.js/skeletons.js plan write paths. The map's later reveal and filing hops were not verified.
- Not read: progressTracks.js `progressTrack.edit` (resolveVowChoice, the relay refusal), sessionPanel 'What's open', End-a-Session vowChoices and closedVowNamed. The map's section 3b track-link hops were only grepped.
- Not read: narrateAndPostVowSwearing and the swearVow.js plan-request path (vowPlanRequest, forcedMoveTargetId and swornVowId threading).
- Retry of a failed step and the relay-from-player-client entry paths were not traced for the vow-plan hops.
- Not verified: whether Batch Mode round Forsake or recommit paths carry vow ids.
- Map stale (probably): vow-flow.md:617-618 says a Batch round's milestone entry 'asks the same way'. Per the candidates, only the DECIDE NOW request is shared with the single-move path, not the clue, escalation and named lines or the fight-win trigger.

### FLW05 — flow map `docs/flows/vow-flow.md` 802–1160

Candidates:
- **FLW05.1** PIPELINE-LEGACY-IGNORES-LEDGER-WHEN-UNCLAIMED (src/moves/movePipeline.js:1635) — The pipeline's Quests-legacy double-pay guard reads only the `fulfilPaid` flag. A sheet fulfilment whose claim was refused and whose legacy was paid by the GM's Retry has the `fulfilPayoff.legacy` ledger entry but no `fulfilPaid`, so a later typed fulfilment pays the legacy again. → AD63

Traced and found sound:
- Which-vow pick: applyFulfilVowPick checks the card, the pick is one of its choices, and the requester owns the roller's PC. It claims `resolved`, posts the forced fulfil with `forcedMoveTargetId`, and releases the claim on a failed post inside a finally for _inFlight. It matches the map.
- selectFulfilVow, enrichProgressTicks and the pipeline fulfil branch: the Item id from the pick scores that copy only. finishVow closes the journal twin by name only (byNameOnly). completeVowItemByName and payFulfilledVowNative resolve the roller's copy by id even after completion (rollerVowEntry searches completed items), so the payoff runs on the right vow.
- payFulfilledVowCopies: the `fulfilPaid` claim is stamped before any step, and the `unclaimed` branch applies nothing and puts the steps on the failure card. Each landed step is written to the `fulfilPayoff` ledger on every copy, and `_nativePayoffsInFlight` is released in a finally.
- Vow recommit: applyRollerRecommit checks the card, the PC (isPlayerCharacterActor) and ownership, claims `recommitted` before the roll, and releases the claim on write-refused. performVowRecommit uses ownOnly, byNameOnly for the twin, and refuses completed copies. A journal track id passed as itemId still finds the twin through `openVows.find(t => t.id === itemId)`.
- Milestone picker and the won-fight ⚑: the gate is asked before the claim, and the claim is released on a refused write. markFightVowMilestoneOnce is recorded on the ledger.
- Payoff Retry: applyPayoffRetry is GM-only and requires a GM-authored card. It claims `resolved` before running, deletes _inFlight in a finally, and skips steps the ledger marks landed. The fightButton failure cards are `retryable:false`, so a fight's 🤝 deepen has no Retry path that could bypass `deepenVowConnectionOnce`.
- The native sheet hook runs only on the canonical GM and only for a player character's roll. It asks the gate by Item id (`sheetRolledVowReading`) and passes `itemId` to the payoff.

Not covered:
- map stale: none found among the hops checked.
- Not opened: the Batch Mode hold and reload rebuild (takeSheetRoll / sheetRollOf / enterSheetRoll), `registerNativeProgressRollHook` and `sheetRolledVowIds` for `endingTrackIds`, `postWhichVowCard`, the `pressGate.js` `offerable` and `gatePress` internals, `postFightVowMilestoneCard`, `upgradeFightVowMilestone`, `grantLinkedVowReward` and `planRewardGrant` beyond the signature, `upgradeLinkedVowReward`, and the `runPayoffStep` cases after `arrival`.
- Not examined: the `fulfilPayoff` ledger is a read-modify-write (`{...ledger,[step]:true}` in recordPayoffStep), so two ledger records on one copy that interleave could drop one. I saw no concurrent writer on a reachable path.
- The pipeline branches at movePipeline.js:1567, 1600 and 1684 gate on `game.user.isGM`, not `isCanonicalGM()`. The stage header at movePipeline.js:21 says the callers gate on isCanonicalGM, so this is probably deliberate and I did not report it.

### FLW06 — flow map `docs/flows/connection-flow.md` 37–448

Candidates:
- **FLW06.1** BURN-IMPROVE-MAKE-CONNECTION-TARGET-LOST (src/index.js:876) — A Make a Connection hit reached by Burn Momentum or Improve Result no longer knows which NPC the move was with, so with two known NPCs in the narration no connection is made and the GMs are only whispered. → AD90
- **FLW06.2** DRAFT-MAKE-CONNECTION-RELAY-READ-AS-SILENT (src/entities/entityExtractor.js:3022) — Pressing Make a Connection on a pending draft row whose name the person rule reads as someone known does nothing the user can see. → a decision, not a defect by its checker — The code path is real, but the press is not silent. confirmDraft flips the row to 'known', and the card then renders "Read as <strong>Vuldar Archer</strong>" with a "No — a new person" button (entityExtractor.js ~2783-2791), so the player sees the row change. The Make a Connection button is removed on a known row. That matches the settled #362 D10 design, where a row read as a known person is not made or offered a bo

Traced and found sound:
- Free-flow hit: runPostNarrationPasses(actorId, narrationId, moveTarget) → runDiscoveryDetection → routeEntityDrafts → connectionSlots → chooseConnectionFigure → createConnection (stamped createdFromNarrationId) → registerConnectionOnActiveCharacter(actorId) → promote ledger → postCreationEnrichment (starts the portrait, not awaited) → planNpcAgenda. This matches the map, and the X-Card removed() guards sit between the hops.
- connectNamedFigure / connectChosenFigure: pending → confirmDraft with actorId and narrationId stamps createdFromNarrationId and createdFromDraft. Listed → bond with narrationId. Dismissed → undismissEntityName then confirmDraft with dismissed:true. The no-connection notice fires unless the narration was X-Carded, as the map says.
- createCharacterBondItem: idempotent per connectionId, records connection.made only for an Item that did not already exist, and stamps bondedByNarrationId and bondedFromDraft only on creation, so a pre-existing bond is never re-stamped.
- draft Confirm: handleDraftConfirm's in-flight guard, the entityExistsForName gate, the person-rule read-as gate, no bond without opts.actorId (draftBondHolder), and the X-Card re-check before the row is marked confirmed all match the map.
- Deleted NPC card teardown: onConnectionActorDeleted is gated on isCanonicalGM and the entityType flag, and the connectionTornDown option stops the X-Card path from running it twice. unregisterDeletedConnection works on the latest store inside the write chain, and clearVowLinksToConnection matches by linkedConnectionId first, then by name.
- Batch round: runRoundNarrationPasses builds connectionRollers per hit with the entry's actorId, its own lineText and the owner() test, and connectionSlots keys candidates to the hit's own line plus the narration. A hit with no actorId owns nothing, so it is never credited to the GM.

Not covered:
- Not opened: createConnection internals in connection.js, the seed hook (seedConnectionActor / connectionNeedsSeed), registerEntityIdInStore, swearSharedVowForAll, sector-creation bond mirroring, and retractNarrationBondItems / reopenConfirmedDraftRow. The slice was budget-limited to about 35 calls.
- Not opened: namedConnectionCandidates, freshDetectedPeople, roundFigureOwner, completeListedEntity and migrator.registerUnlistedEntityActors, so those hops are unverified.
- Map and code notes: postNoConnectionNotice is only reached through connectNamedFigure. A hit whose single detected figure is created and then fails inside the try (after createConnection) is pushed to `queued` AND may already be in created. Every step after createConnection is fail-open or never throws, so I could not make it reachable.
- decisionRows: bond Item creation failure on a stale page, or an Item.create error, is swallowed. createCharacterProgressItem returns null, registerConnectionOnActiveCharacter ignores it, connectChosenFigure returns 'made', and the narration card says 'Connection made' with no bond and no GM notice. This looks recorded by STALE-PAGE-ACTOR-WRITES ('the others warn'), but the Item.create failure case is not recorded. entityExtractor.js:986, 3593, actorBridge.js:2344.
- decisionRows: tearDownDeletedConnection (connection.js:660-671) runs its steps in sequence with no per-step guard. A throw in retireDeletedConnectionBondItems skips clearDeletedConnectionReferences, the portrait delete and the plan retire, with no retry. The map says each step is a no-op once done, but nothing re-runs them.
- map stale: the map says the auto-created hit's bond Item 'carries the narration's id'. The primary routeEntityDrafts path at entityExtractor.js:986 passes no narrationId, and only connectNamedFigure / confirmDraft do. The X-Card reaches that bond through the card's createdFromNarrationId teardown instead, so the code is consistent and only the map's wording is loose.
- map stale: the map says the round's slot uses the interpreter's target; connectionSlots gives round slots no targetName (only free-flow). Rounds choose by their own line, which the map describes.

### FLW07 — flow map `docs/flows/connection-flow.md` 449–819

The reader reported it did not finish everything its brief asked (see "Not covered").

Candidates:
- **FLW07.1** FORGE-PIPELINE-FORGEBOND-FAILURE-SWALLOWED (src/moves/movePipeline.js:1424) — A typed or paced Forge a Bond hit whose record write fails still marks the bonds legacy and posts the 'Bond Forged' card, so the connection stays un-bonded and can be forged and paid again. → AD62
- **FLW07.2** BOND-COMMAND-MOMENTUM-FIRST-PC-FALLBACK (src/moves/bondCommand.js:207) — The GM-side handler for a relayed !bond weak hit credits the +2 momentum to the first player character when the payload names no roller (or a stale one). The flow map says the momentum goes to the roller's PC. → a decision, not a defect by its checker — The first-PC fallback is pinned as intended by an existing unit test, tests/unit/bondCommand.test.js:222 ('falls back to the first PC when the roller is unknown (GM requester)'). The header comment at line 9 also mentions the first PC. Nothing in decisions.md or known-issues.md records it as deliberate or as an open defect. The comment at bondCommand.js:153-156 says the momentum never goes to "the first PC in the wor

Traced and found sound:
- connection.pick: applyConnectionPick validates the pick against the card's choices, runs cardRollerPc, claims `resolved` before the post, speaks as the roller, passes forcedMoveTarget and forcedMoveTargetId, and releases the claim in a catch with _inFlight cleared in a finally. This matches the map.
- bond.apply: applyBondEffects pays only from bondedDevelopOutcome, requires the raise to be exactly nextRank on a bonded connection, writes ticks on a copy inside serialiseCampaignStateWrite, pays box XP only after the save, and mirrors the rank by record _id. This matches the map.
- bond.recommit: applyRollerRecommit checks PC and owner, claims before performing, releases the claim only on write-refused, and performBondRecommit writes the record then setBondItemTicks, setBondItemRank and a history entry. This matches the map.
- findSheetBondConnection and payForgedBondNative: the Item's connectionId is preferred, then a unique exact name, never another connection. The in-flight claim is released in a finally and a bonded record pays once. This matches the map.
- deepenLinkedConnection: a bonded target gets offerBondedDevelopRoll and no track mark. postDeepenBondCard swallows its own post failure, so a mark that landed is not retried as refused.
- applyDevelopRelationship: it resolves the target by host id first, applies developmentAdded for Burn and Improve upgrades, and mirrors the rank by _id. The upgrade interpretation gets moveTargetId from the moveContext stamped at record time (movePipeline.js:1900-1904).

Decision rows (the reader's):
- src/moves/movePipeline.js:2131-2134 and 2141 - an un-bonded Develop Your Relationship swallows a failed markRelationshipProgress (`.catch(console.warn)`), then still posts postDevelopRelationshipCard(plan), which says progress was marked. It is the same swallow-then-announce shape as FORGE-PIPELINE-FORGEBOND-FAILURE-SWALLOWED and may be deliberate best-effort. Nothing in decisions.md or known-issues.md records it.
- src/moves/cardActions.js:1961-1965 - applyConnectionSuggestion skips the cardRollerPc ownership check when the move card has no actorId, so any user can press Develop or Forge on such a card and claim it. It is probably intended for legacy cards.

Not covered:
- Not read: statEnrichment.enrichProgressTicks, selectConnection's strict and unbonded ladders, the gatePress and predicates internals, the Batch Mode round's forced-target path (batch/driver.js:2415 only located), wireConnectionPickerButtons' RELAY_RECOVERY_MS re-arm, the deferWhileBusy hold and reload (index.js:1986 and 1214), the section 4 vow-link writers and teardown, the section 5 narrator surfaces, and the NPC agenda plan. The slice is therefore not read in full.
- Forge a Bond cannot be upgraded by Burn Momentum or Improve Result, because applyOutcomeEffects has no forgeABond branch and Forge a Bond is a progress move. I treated this as unreachable and did not verify the Improve Result predicates.
- map stale: the map says setBondItemForged is called by forgeBond for 'every PC's bond Item'. The code does call it in connection.js forgeBond, but a mirror failure is only console-warned. That is consistent with the map's 'best-effort' language elsewhere.

### FLW08 — flow map `docs/flows/exploration-flow.md` 23–375

Candidates:
- **FLW08.1** ARRIVAL-RETRY-STALE-OVERWRITE-NO-RECORD (src/index.js:8516) — The GM's Retry of a refused arrival writes the old place over wherever the crew is now, and never records the arrival on the session record. → AD69
- **FLW08.2** EXPEDITION-SITE-LINK-SILENT (src/index.js:2985) — If the track's siteId write fails after the uncharted site is recorded, the expedition is left unlinked and nobody is told. → AD70
- **FLW08.3** COURSE-REROUTED-NOT-ON-UPGRADE (src/index.js:2911) — An upgrade of a Set a Course that was read as an expedition asks its label with the journey words that the original pipeline run left out. → AD91

Traced and found sound:
- setOut and shipSetsOut: a Set a Course miss clears currentLocationId on the working copy and moves the ship under way only when her record names the place left, and only on a GM client. Matches map section 1.
- applyExpeditionProgress and selectExpeditionTrack: soleFallback is false for a named destination; ambiguous and gone reasons surface in notApplied; no phantom track is begun. Matches the map.
- Token-drag: dispatchSetACourseFromTokenDrag sends forcedMoveTargetId and the checkedTokenDragCourse payload; the pipeline and the batch driver (forcedFromFlags) both validate the payload through checkedTokenDragCourse.
- redrawExpeditionFinishButtons: gated by isCanonicalGM, skips pressed, completed or gone tracks, serialised through a promise queue, and fires from the updateJournalEntry flags.tracks hook plus once at ready.
- expedition.finish relay: applyFinishExpeditionAttempt goes through applyCardRollerFollowup, which claims the card before posting, releases the claim in a catch when the post fails, uses an in-flight guard cleared in a finally, and refuses a non-PC actor or non-owner.
- recordUnchartedDestination: creates the Actor first and records nothing when that fails; the record goes on the working copy via copy-on-path (no in-place edit of the cached setting); saveUnchartedSite is idempotent by site id and serialised on the campaignState write chain.

Decision rows (the reader's):
- src/moves/expedition.js:118-120 — an Undertake an Expedition with several open expeditions and no destination marks nothing (reason "ambiguous"). The pipeline notes it in notApplied after the roll, even though the map says a Which expedition? card posts before rolling. I did not verify that pre-roll card path, so the roll may already have been paid by then.
- src/index.js:2998 — a recorded-uncharted expedition begun at a site (atSite && bound.recordedNow) does not set the crew out. This looks intended per the comment at 2989-2995, but I found no decisions.md row for it.

Not covered:
- map stale: the line-196 blockquote says the classifier and interpreter paragraphs of section 0.5 are retired, yet the section still describes them as live. The map says so itself.
- Not opened in detail: Which expedition? card and whichFight.pick relay; the batch round's call into the pipeline (src/batch/round.js, driver.js); selectExpeditionSite, selectSectorSite and labelBeginsSeveralSites ladder internals; handleSettlementPinRename; waypointExpedition and expeditionPlanRequest hidden-roll handling (withoutHiddenRolls and withHiddenRolls).
- Not verified: inferShipPositionFromEntityId and maybeUpdateShipPositionFromName internals; readForcedTravelDestination's two interpret calls; native sheet roll entry (sheetRollResolution) for the courseRerouted and sceneDestination steps, which run only inside movePipeline.
- Known accepted trade-off, dropped: persistResolution keeps the working copy's `sectors` and currentLocationId wholesale, so the uncharted record and arrival can overwrite relay writes made mid-move. Recorded in the decisions.md 'Trade-offs accepted (no baseline)' section, as persistResolution.js:302-312 cites.

### FLW09 — flow map `docs/flows/exploration-flow.md` 376–663

Traced and found sound:
- Waypoint match alternative: the 'waypoint.oracle' relay is registered in gmRelay (src/multiplayer/gmRelay.js:224). applyWaypointOraclePick (cardActions.js:390-473) claims once under an in-flight guard, refuses a non-PC card actor and a non-owner, closes the claim after a burn/improve or an ordinary pick, releases the claim if the forced post fails, and retires the ordinary choice cards. The in-flight key is cleared in a finally.
- Choice-card 'Confront Chaos instead' (sufferCard.js:663-705) goes through the same applyWaypointOraclePick on the move card. It claims nothing on the choice card first, so a refusal leaves the price payable.
- Explore a Waypoint expedition identity: waypointExpedition (movePipeline.js:2185) resolves the track at roll time and carries it as expeditionTrackId in moveTargets (movePipeline.js:1893-1894). The expedition-progress executor (sufferDialog.js:625-653) marks that one or reports over/gone, never the sole open one at click time. With none open it reports 'no-expedition' and begins nothing. Several open and unnamed gives 'ambiguous'. All match the map.
- Finish an Expedition: applyOutcomeEffects (movePipeline.js:1331) runs before the finishExpedition block (movePipeline.js:1444), so expeditionArrival (index.js:2569) still finds the open track and its siteId. The reveal uses revealSectorSite with the same siteId/placeId/journeyWords. persistSiteFlag re-reads the store on the write chain, or uses the pipeline's working copy through the injected seam (siteDiscovery.js:515-554). The arrival location and site go on the working copy via noteUnsavedOnCopy, so the Retry steps 'arrival' and 'site' exist (index.js:8499-8537).
- Burn/Improve cannot reach finish_an_expedition: burnMomentum.js:387 excludes progress moves, so the pipeline-only finishExpedition/legacy/site-reveal block has no upgrade-path gap.
- Recommit offer: applyRecommitOffer (cardActions.js:1346-1385) claims once, releases the claim on 'write-refused', and tells the presser. The offer track is selected by moveTargetId, so same-named expeditions do not collide. planRecommit matches the play-kit rule (lowest die x 4 ticks cleared, rank +1).
- Finish card button: applyFinishExpeditionAttempt forwards both trackLabel and trackId, and the redraw (index.js:5788) is canonical-GM gated.

Decision rows (the reader's):
- src/moves/cardActions.js:1078 and src/moves/cardActions.js:1155: the Finish the Expedition button claims `expeditionFinishAttempted` on press and never releases it after a miss. The track stays open and the recommit offer is posted, but redrawExpeditionFinishButtons (src/index.js:5794) skips the card for good, so the progress card cannot offer a second Finish. The player has to use the panel Roll or type it. The flow doc says only that a pressed card is left as it is; no row says a miss should leave it spent.
- src/index.js:8516-8519: the 'arrival' Retry writes the stored currentLocationId/Type unconditionally. If the arrival write was refused, the crew then moved elsewhere (`!at` or a later arrival), and a GM presses Retry on the old failure card, the location reverts to the older arrival. It is an explicit GM press, and nothing records whether a stale step should be dropped when the location has since changed.

Not covered:
- Not verified: the narration-side hops of the map (priceChoiceStatus / settlePriceChoice, the obligations block, journeyOfferOf, hereViolations). I only did the producer-to-consumer hops for the waypoint, finish and site flows.
- Not verified: the `!at` and Entities panel dual-store writes (maybeUpdateShipPositionFromName, syncCommandVehicleTokenToPosition, the resolveCurrentLocationName ladders).
- Not verified: Batch Mode round persistence of priceChoice and held-result card ordering, and resultUpgrade.waypointAlternativeTaken / reopenRetiredChoiceCards.
- Not verified: the Progress Tracks panel Roll path and the `!reveal-site` path (index.js:5013).
- Map stale: none found in the lines I traced.

### FLW10 — flow map `docs/flows/narrator-context-flow.md` 21–480

The reader reported it did not finish everything its brief asked (see "Not covered").

Candidates:
- **FLW10.1** WORLDBUILD-PROMPTS-NO-SAFETY (src/entities/shipEnvision.js:598) — The `!ship envision`/`!ship history` prompts, `generateNarratorStubs` and `generateLoreRecap` send no Lines, Veils, Private Lines or X-Card gate to the model, while the map says every other narrator call carries [1]. → AD06
- **FLW10.2** ROUND-CARD-POST-FAIL-FACTS-ORPHANED (src/narration/narrator.js:2462) — If posting a round narration card throws after its sidecar was applied, a fallback card is posted and the narration's truths and state changes stay stamped with a narrationId that no card carries. → AD60

Traced and found sound:
- Relayed narrator sidecar (relayNarratorSidecar -> 'narrator.sidecar' -> applyRelayedNarratorSidecar): re-normalised and bounded, drops on scene mismatch and on X-Card'd narrationId, reveals stripped, plans filtered to the request refs, ensureCurrentScene is canonical-GM-gated. Matches the map.
- Private Lines: player relay -> applyPrivateLinesSync (id from the relay context, not the payload, on the campaignState write chain) -> healing hooks; both writers store the same normalised form so healing cannot loop. Own lines are read from the client setting for a player-built prompt. Matches the map.
- X-Card pause and late post: suppressScene writes at once through runCampaignStateWriteNow with a counter; onNarrationPostedDuringPause is canonical-GM-gated and serialised. Matches the map.
- Oracle follow-up routing: all four call sites pass the raw card's id; narrateOracleFollowupOnGm checks the card flag (oracleCommandCard or payThePriceCard), the author, a once-only set, and speaker ownership. The chosen-complication card carries oracleCommandCard.
- narrateRound: CHARACTER blocks by actor id with isPlayerCharacterActor; cards answered per move entry; plan requests filed on pause, empty reply and failure; supersede checked after the call; capture is GM-only and each detection errors are caught inside runDiscoveryDetection.
- Native sheet roll narration: nativeRollNarratesHere ladder and the Batch Mode join, with keepHeldResultsOf run first on the canonical GM; matches the map.

Decision rows (the reader's):
- src/entities/shipEnvision.js:598, src/truths/generator.js:605, src/sectors/sectorGenerator.js:1228: the world-building Claude calls carry no Lines/Veils/Private Lines and no X-Card gate. This may be deliberate, since they are GM-run generators, but no decisions.md row says so.
- src/moves/contracts/obligations.js:1120-1121 choicesChosenSince reads any roller's picked-after-narration cost cards (labelled with that actor's name) into whoever's narration comes next. The comment says accepted for tables; it is not checked against decisions.md.

Not covered:
- Only part of the budget used: map lines 21-480 were read in full, but the hop checks covered the relay sidecar, Private Lines/X-Card, round narration, oracle follow-up, native roll and @scene paths. Not source-checked: the session vignettes (composeOpeningScene, composeClosingScene, whereLastSessionStopped), getLastStoryNarration, the Private Channel plansInPlay relay, and the keyedGmUserIds ladder in gmGate.js.
- applySidecarSideData's own write serialisation (whether it reads and writes campaignState on the write chain) was not checked.
- map stale: none found.

### FLW11 — flow map `docs/flows/narrator-context-flow.md` 481–940

The reader reported it did not finish everything its brief asked (see "Not covered").

Candidates:
- **FLW11.1** UPGRADE-RETRY-DROPS-VIGNETTE-NARRATION-ID (src/moves/resultUpgrade.js:552) — A GM's Retry of a refused tension-clock rewind loses the price's trigger-vignette id, so a plan clock whose trigger was later repeated strikes the wrong vignette or none, and rewinds the wrong clock state. → AD66

Traced and found sound:
- X-Card pause write: suppressScene -> applyXCardToNarratorMemory sets xCardedNarrationIds, recentOracles, clocks, xCardRedirect in one write on the canonical GM's write chain. finishXCardRemoval runs the record first, then flags the cards, restores the ship, undoes the capture, withdraws review cards, retracts chronicle entries, connections and bonds, restores dismissals and propagates retractions. Each step is fail-open.
- xCardedNarrationCards plus withStruckByUpgrade: the beat walk matches the map (round boundary, forced-move boundary, 2-minute window, late-session beat, upgradeOf pulls in the struck originals).
- registerXCardRedirectHook / clearXCardRedirect: canonical-GM gated, serialised write chain, re-reads the store, skips a fallback, published reflection, sceneResponse or xCarded card. Matches the map.
- isNarrationXCarded reads the stored setting, not a caller copy. applyRelayedNarratorSidecar re-reads the stored state, drops a removed narration, and drops a sidecar from a scene that has ended.
- restoreShipPositionAfterXCard walks the previous chain past removed narrations, writes a full emptyPosition merge, and restores the token from tokenBefore with a fallback to the pin sync.
- retractSupersededNarrations is canonical-GM gated, writes the record, undoes plans, and retracts on both the working copy and a store copy. persistDeletedRecord batches deletions into one write on the campaignState write chain.

Decision rows (the reader's):
- src/moves/resultUpgrade.js:1372-1402: supersedeTriggerVignettes only matches a trigger vignette whose sessionId equals the current session (except a paced clock found by narrationId). A burn or Retry run after a new session has begun leaves the earlier session's vignette live beside a rewound clock. Probably unreachable because Burn only reaches the latest move, but nothing records the cross-session behaviour.
- src/moves/burnMomentum.js:936-941: supersedeOriginalNarration finds the card by narratorCard and resolutionId from any session and does not check xCarded. The comment at narrator.js:2724 says a round card's resolutionId is '' on purpose, so a burn of a Batch Mode round move strikes nothing and leaves the round card standing. This looks deliberate but is not found in decisions.md.

Not covered:
- Did not verify the world snapshot hops (worldSnapshotStore, snapshotEvents, SNAPSHOT_EVENTS reporters, resolveWorldSnapshot), the system-prompt section map or the section-by-section builders, which are lines 768-940 of the map.
- Did not open watchXCard / the narration interrupted checks, connectionWatch, narratePacedInput, publishToMainChat or requestPrivateNarration.
- Did not verify retractNarrationCapture / undoNarrationEntries, retractNarrationConnections, mergeSceneLedgers, or the scene-end migration checks.
- Did not check undoSupersededPlans, strikeTriggerVignetteCards or the TRIGGER-VIGNETTE-POST-WINDOW late-strike path in payThePriceClocks.js.

### FLW12 — flow map `docs/flows/narrator-context-flow.md` 941–1400

The reader reported it did not finish everything its brief asked (see "Not covered").

Traced and found sound:
- Chosen-cost-after-narration: sufferCard.js:847 stamps pickedAfterNarration, obligations.js:1114 choicesChosenSince reads it, and markChosenCostsTold (narrator.js:1894/1951/2466/6184/6226) stamps toldBy after the card posts on both the first try and the rate-limit retry of narrateResolution and narratePacedInput. The excluded ids match the ids stamped on the cards (resolution._id, round input.resolutionId).
- Oracle memory: the !oracle/!ptp card flag oracleMemory goes through the isCanonicalGM createChatMessage hook (index.js:5622) and captureOracleResult on serialiseCampaignStateWrite, onto a copy of the ring. The reader is narrator.js:757 readRecentOracleResults. The drop paths all use the same ids: the X-Card path (narrator.js:3867, xCardedOracleResults), the Burn/Improve revert (resultUpgrade.js:1000 forgetRevertedPrice, canonical-GM and write-chain gated) and the oracle follow-up (oracleFollowup.js:200).
- Beat shape: the beatShape stamp is written by the move card (narrator.js:1818), the round card (2464 and 2771) and the paced card (6182 and 6224). lastBeatShapeId reads chatAsItWas. The claim is added in beatVariety and released in narrateWithBeatClaim's finally.
- Pinned Chronicle: the writer chronicle.js:183 sets entry.pinned, readPinnedEntriesOf reads the same entries, and narratorPrompt.js:2938 consumes extras.pinnedChronicle per round character. campaign_recap is correctly skipped.
- applyRelayedSessionSummary: the gmRelay.js:206 entry exists. The handler checks the source hash, that no summary covering more already stands, and the refused-write path. It returns a reason on every early exit.
- UNREVEALED / plan requests: a player's client gets empty unrevealed (narrator.js:858) and still files planRequests. The Private Channel gates on GM for the plan read (1498).

Not covered:
- Only about 17 tool calls were used, so most of lines 941-1400 was not verified hop by hop. Not opened: the contract gate hops (checkMove, rollAndApply refusalFor, applyNotRolledRollAnyway), the narrateKeepingObligations checks classes, the nameChanges/withNameChangesNoted hops, the scene ledger shedding, relevanceResolver, ring scene stamping (ringSceneOf), the summary regen hook, and the batch round obligations.
- Minor note, not a defect: markChosenCostsTold gates on game.user.isGM (obligations.js:1145) while the map and the doc comment say canonical GM. With two GMs both stamp the same narrationId, which is idempotent, so I dropped it.
- Minor note, not a defect: choicesChosenSince does not exclude priceCard === true or upgraded cards the way choiceCardsOf does (obligations.js:1120). A post-narration price-card pick would be told as [chosen-since], which looks intended and was not confirmed as a bug.
- Map stale: none confirmed.

### FLW13 — flow map `docs/flows/narrator-context-flow.md` 1401–1848

The reader reported it did not finish everything its brief asked (see "Not covered").

Candidates:
- **FLW13.1** ROSTER-PERSON-SEEN-BY-SHARED-WORD (src/factContinuity/whereabouts.js:118) — A recorded NPC who shares any word of their name with a PC or another person is read as present in every scene that person is in. Their card then says LAST SEEN with the characters at that place, and [whereabouts] and [here] place them there. → AD01

Traced and found sound:
- The `keepHeldResultsOfClosingSession` write-back copies the keep's changed fields from the store, leaves caller-changed fields alone, and swallows errors, as the map says. `rollSessionIfDue` runs it before the summary and the scene close.
- `touchSessionActivity` writes its own `sessionActivity` setting, is canonical-GM gated, throttled, never revives an over session, and releases `_stampInFlight` in a `finally`.
- `logConsistencyDecision` writes only on the canonical GM and relays a co-GM's row through `requestGmAction`, as the map's N27 says.
- `buildNarratorExtras` reads elsewhere only for move, paced and round modes, here for those plus the oracle follow-up, and pending people for the six listed modes. `roundLinesOf` drops here and whereabouts when the round holds a journey move.
- `placeSaidIn` escapes the place name before building its RegExp. `pendingPeopleOf` matches by whole name and filters dismissed, recorded and PC names.
- `noteSessionBeingReplaced` is set at every mint's start and cleared by `noteSessionReplaced`. A refused mint leaving the note set is documented as deliberate.

Decision rows (the reader's):
- src/factContinuity/whereabouts.js:118 and :346: roster people are matched by any word of their name (non-exact `personSaidIn`), while pending drafts use the whole name (decisions.md:728). The asymmetry is not recorded as deliberate for roster people, and a surname shared with a PC makes the match wrong.
- src/narration/narrator.js:7592 `noteStillBroken` gates on `game.user.isGM`, not `isCanonicalGM()`. The note is posted only by the authoring client (`isAuthoringClient`), so it probably cannot double-post, but nothing records that the GM-only review card is deliberately posted by whichever GM narrated.
- src/pacing/telemetry.js:156: `writeConsistencyDecision` drops `entry.sessionNumber`, which `logObligationVerdict` and `notePronounBreaks` both pass, so Consistency Check rows carry no session number. Possibly harmless; nothing reads the field.

Not covered:
- Not verified: `applyBeginSession` and `applyEndSession` once-per-id behaviour, the recap pipeline (`citedRecap`, `recapText`, `sourceHash`), the `checks.js` violation functions and `judgedView`, the obligation judge's fail-open and 4 s behaviour, the Batch Mode driver's entry paths, Retry and burn/improve paths, and the relay from player clients.
- Not verified: the `diceFactsOf` and `answeredOwed` tail, `toldAnswerOf`, `fightStandingOf`, `markChosenCostsTold`, `blockCheck` R1 to R3 and `mendResultLines`.
- map stale: none found. The map's claim that [here] is told on every beat of play but a journey's move matches the code: `extras.here` is computed for journey moves and [here]'s checks are skipped for them.
- Fewer than 35 tool calls were spent, and several of the map's hops were opened only at the producer, not on every entry path.

### FLW14 — flow map `docs/flows/narrator-context-flow.md` 1849–2220

Candidates:
- **FLW14.1** ORACLE-FOLLOWUP-XCARD-INTERRUPT-DROPS-PLAN-REQUESTS (src/narration/narrator.js:4911) — An X-Card played while a Pay the Price oracle follow-up is being written discards the reply and files none of the plan requests it was asked to decide, so the new enemy's hidden rolls are lost. → AD39
- **FLW14.2** RELAYED-SIDECAR-SCENE-MISMATCH-DROPS-OWED-PLAN-REQUESTS (src/narration/narrator.js:7982) — A relayed narrator side-data payload whose scene has ended is dropped whole, including the plan requests the code owes (a price's new enemy, an expedition's plan) that carry no scene dependence. → AD40

Traced and found sound:
- applyNarratorSidecar ordering: withoutUntoldTruths, then withoutMeterClaims, then withoutPlaceClaims (only while the frame is on), then endingDecisionReveals, with forced reveals placed first (narrator.js:7751-7766). This matches the map.
- Fact-continuity-off path: applyOwedPlanSideData files the plan requests and forced reveals stamped with the narration id, only for a reply with prose, on the canonical GM or relayed. The relay handler's FC-off branch applies only those (7995-8001). This matches the map.
- narrateResolution and narrateRound exits: sideDataApplied is set before the card posts, so a post error or a rate-limit retry does not file the requests twice. The empty-reply, failed-call and X-Card-paused exits call fileUnansweredPlanRequests or filePausedPlanRequests. This matches the map.
- relayNarratorSidecar sends reveals:[] plus a separate forced payload. applyRelayedNarratorSidecar drops plans that are not answers to its own requests, clears sameAs, and re-derives forced reveals through standingForcedReveals. applyPlanSideData is then passed relayed:true so applyCountdown uses byId:false. This matches the map.
- narrateClockAdvancement: the finally block re-arms the plan clock on every non-narrated exit (X-Card, key missing, rewound trigger, empty reply, failure). rearmUnplayedPlanClock leaves a clock that is no longer full, retired, or held by a scene challenge.
- applyPlanSideData ordering is requests, then plans by id, then open questions, then reveals (X-Card-overtaken reveals withheld), then new threats, then countdown. The who-vow ending reveal is filed under the new plan's id through filedAs. This matches the map.

Decision rows (the reader's):
- src/narration/narrator.js:7982 and :7986: a relayed payload for an ended scene or an X-Carded narration is dropped whole, including its owed plan requests (possibly deliberate; the JSDoc only justifies dropping ledger facts).
- src/narration/narrator.js:4826: narrateOracleFollowup returns early while the X-Card is active, before the price's new-enemy seeds are rolled or any plan request is built. The raw Pay the Price card stands with 'reveals a new enemy' and no plan is ever filed for it. The move and round entries file in this situation (1676, 2314). Nothing records this as deliberate.
- src/narration/narrator.js:5661, :5662 and :5664: narrateClockAdvancement returns null on X-Card, a rewound trigger or an empty reply, and its finally re-arms the clock. If scheduleNarrationCapture at 5672 threw after applyNarratorSidecar had already marked the step played, narrated stays false and the clock is re-armed while the step is recorded as played. This is very unlikely and unconfirmed.

Not covered:
- Not opened: undoNarrationEntries, retractSupersededNarrations, undoSupersededPlans, plansKeptThroughSupersede and the planClockPacing.js rewind paths. That was the Burn, Improve and X-Card undo half of the map, about 1900-2050.
- Not opened: sidecarParser.extractSidecar fence handling (map lines 1857-1872), ledgers.js dedup and supersede, applySceneFrame, framedAtThePlace and the ship-position routing (restatesWhereSheIs, inferShipPosition).
- Not opened: the post-narration capture, tier-pass and detection hops (scheduleNarrationCapture, runPostNarrationPasses, runRoundNarrationPasses, the draft card's actorId and actorIds) in map lines 2184-2220, and the session-vignette builtFrom and renderSceneRolls hop.
- Not opened: the @scene answer path (sceneAnswerText, interrogateScene), the Retry button path, the native sheet roll path, and the vow-scene fileRequestedPlan.
- Map stale: the map says the oracle follow-up files unanswered plan requests 'from its exits' without distinguishing the X-Card-interrupted exit, which does not file (reported as a candidate rather than a stale map).

### FLW15 — flow map `docs/flows/narrator-context-flow.md` 2221–2597

Traced and found sound:
- Oracle-memory ring: the createChatMessage hook (index.js:5622) gates on isCanonicalGM and stamps cardId from message.id. captureOracleResult runs on the campaignState write chain, copies the ring before writing, and recordOracleResult carries resolutionId and cardId. dropOracleResultsFor filters by both ids, as the map says.
- Burn/Improve revert: revertPayThePrice calls forgetRevertedPrice, which reads the store on the write chain, copies it and calls dropOracleResultsOf. The routed move price stamps resolutionId (index.js:9163). The Sojourn chosen price (index.js:9387) carries no resolutionId, but a pick closes the upgrade offer, so it is not reachable.
- persistSceneLedgerFields / writeSceneLedgerFields: reads latest on the chain, merges via mergeSceneLedgers, writes only the owned fields onto a copy of the latest store, and applies onto even when the scene changed. mergeSceneLedgers matches the map: it takes the store's scene on an id mismatch, retracts X-Carded narrations, and unions truths by id with sticky retractions.
- persistResolution mergeWithLatestState: STORE_OWNED_FIELDS contains every relay-owned field the map names (xCardActive, safety, safetyFlags, nextMoveAdd, nextMoveBonuses, clocks, recentOracles, sessionRetractions, loreRecap, xCardedNarrationIds). It runs on the write chain with no await between the read and the write.
- Narration cards carry narrationId: galley, end-session, spotlight vignettes and clock vignettes make newNarrationId and pass it to both narration and card. postFallbackCard deliberately carries none, as the comment at narrator.js:7795 says.
- Dice facts: moveDiceFacts is computed once per narrateResolution and passed to applyNarratorSidecar on the first try and the rate-limit retry. The round path files each entry's own facts (narrator.js:2456). applySidecar files them even with an empty sidecar. The move pipeline is canonical-GM-only, so decidedFacts not being relayed (relayNarratorSidecar) is consistent.
- oracleAnswerOf reads the yes/no answer from the card on the GM and checks card authorship against ctx.requesterId for relayed narrations unless the requester is a GM.

Not covered:
- map stale: none confirmed. The map's Batch Mode round `moveDiceFacts(e.input)` passes no moveTarget, so each entry's fact is about its own `moveTarget` or else the scene. That matches the map's 'each theirs', not a defect.
- Not verified in the budget: carryNameChangeToPendingDrafts and applyEntityRenames, DETECTION_MAX_TOKENS and notifyDetectionFailure, the adoptStoredScene and 10 s scene-start serialisation, migrateLateSceneFacts and persistEndedScene, propagateRetraction and restoreStruckLore, the earlierScenes truth list relay, keptStrikeStandsAt place gating, setBondItemRank mirroring.
- Not verified: Retry of a failed payoff step re-entering the narration or sidecar path, and the native-sheet roll entry into narrateResolution.
- Not verified: applyRelayedSessionSummary has no canonical-GM check in the function itself. The gate is presumably in the gmRelay dispatcher, which I did not open.

### FLW16 — flow map `docs/flows/narrator-consistency-flow.md` 1–421

Candidates:
- **FLW16.1** DIALOG-STRIKE-SKIPS-NAME-CORRECTION (src/factContinuity/correctionDialog.js:260) — Striking a name truth from the Narrative Review correction dialog never records the name change that `!truth strike` records, so the struck name keeps reaching later prompts and sessions. → AD100
- **FLW16.2** SIDECAR-APPLIED-THEN-CARD-FAILS-LEAVES-ORPHAN-IDS (src/narration/narrator.js:1891) — If the narration card's ChatMessage.create rejects after applyNarratorSidecar has run, the fallback card carries no narrationId but the truths, state, frame and plans were already filed under that id, and the audit is already in flight. → AD60

Traced and found sound:
- Review-card path: runConsistencyCheck → applyStateTransition('factContinuity') → postContradictionNotification posts a GM-only whisper with escaped fields, and `reviewOf` is wired to withdrawReviewCards.
- The `!truth` / `!state` relay: the author validates, the canonical GM re-parses, permissions come from requesterIsGM, and persistSceneLedgerFields writes only the changed ledger field onto the latest store.
- Still-broken note: noteStillBroken is gated on isGM, the hook is gated on isAuthoringClient, and the held entry is deleted on card creation or aged out at 20, with the xCarded and fallback skips.
- Relayed narrator.sidecar: the payload re-normalises, bounds entries, drops reveals and stale-scene or X-carded narrations, and filters plans to its own requests.
- The `@scene` answer: sceneAnswerText records nothing but still audits on the narrating GM with narrationKind 'scene-answer', as the map says.
- Correction dialog Replace: the name swap rides the same write through `onto` and recordNameChanged runs after the write lands.

Decision rows (the reader's):
- src/factContinuity/chatCommands.js:340 and src/factContinuity/ledgers.js:1308 and 1331: `!state strike` and `!state set` (and the dialog's strike-state and replace-state) carry no requesterIsGM check. A player can strike a GM-set state entry, or overwrite it with a basis:'player' entry. correctionDialog.js:203 says "state is no-asymmetry (scope §10.1)", so this is probably deliberate, but the flow doc says only that a player cannot strike a GM-asserted truth. decisions.md and known-issues.md grepped for strikeStateValue and `state strike` hold no row.
- src/world/worldJournal.js:2986-2989: a lore-contradiction review card (entryType lore) carries factContinuityReview:false and reviewOf:null. withdrawReviewCards (worldJournal.js:3021) therefore never deletes it when the X-Card removes the narration it quotes. Narration-linked fact-continuity cards are withdrawn, so this is an unrecorded asymmetry.
- src/narration/narrator.js:7835 and 7805: the audit runs on `game.user.isGM` while the sidecar is applied only on isCanonicalGM(). On a keyed non-canonical GM the sidecar is relayed, not applied, so auditCampaignState has none of the narration's own just-filed entries. The flow doc §1 records the gate (AA34 and N26), but not that the ledger the audit reads then lacks the narration's own entries.

Not covered:
- map stale: §3 says NARRCHK-TRUNC-SILENT fixed with `max_tokens: 1000`, while §1 says MAX_TOKENS 1300. Only one of the two can be current (I did not read consistencyCheck.js's MAX_TOKENS constant).
- map stale: §1 says 'all nine narrator paths'. There are eight applyNarratorSidecar call sites (move, round, oracle follow-up, session vignette, clock advance, vow swearing, inciting incident, paced) plus the `@scene` sceneAnswerText audit, so the count depends on how they are grouped. §3 says 'all twelve' sites. Neither count matches the grep.
- map stale: §1 lists the obligations as the move's, the paced line's, the round's and the oracle follow-up's. The session-vignette, clock, vow and inciting call sites pass none, which matches §1b's 'certain-only' wording for the set-pieces but is not stated in §1.
- not traced: the judge pass (narrateKeepingObligations, judgeNarration, JUDGE_KINDS_ASKED), the Retry-after-failed-step path, the Burn/Improve re-narration (upgradeOf) audit and dedup behaviour, the WJ panel's Dismiss and Override, nameChanges.js withNameChanges and shortFormsInUse, applySidecarSideData's merge, and the Pacing Telemetry journal relay (applyRelayedConsistencyDecision). The budget did not reach them.
- verified without a defect: the audit's gate and dispatch (narrator.js:7835); runConsistencyCheck's early returns (X-Card, empty ledger, no key); the GM-whisper on postContradictionNotification with escapeHtml on every model-derived string; the correction dialog's persistSceneLedgerFields read-merge-write; applyFactContinuityCommand's requester-permission handling and persist-only-the-changed-field; the applyRelayedNarratorSidecar drops (scene ended, X-Carded, reveals stripped).

### FLW17 — flow map `docs/flows/session-record-flow.md` 1–310

The reader reported it did not finish everything its brief asked (see "Not covered").

Candidates:
- **FLW17.1** UPGRADE-RECORDED-IN-CURRENT-SESSION-NOT-ITS-MOVES (src/moves/burnMomentum.js:768) — A Burn, Improve or Keep pressed in a later session is recorded on the later session's page. The move's own session never shows the upgrade, and the later page drops it. → AD92
- **FLW17.2** SHEET-WATCH-OVERLAPPING-WRITES-DOUBLE-ATTRIBUTE (src/record/sheetWatch.js:144) — Two overlapping updates to one PC's sheet each stamp the same before-facts. The second update's event repeats the first update's change and credits it to the second cause. → AD85

Traced and found sound:
- recordEvent / applyRecordAppendFromRelay: a GM-only gate, an event rebuilt against its row, the relay requester must be a GM, one write chain, and a stale page writes nothing. This matches the map.
- `line` from the chat hook: recorded after the canonical-GM and session gates and after speaker resolution. The batch driver's round line carries `round.sessionId`, with a guard against recording twice for an entry whose roll began.
- Native sheet progress roll: `recordSheetProgressRoll` is canonical-GM gated, and its `native-<id>` res matches `sheetRollResolution._id` for the narration card.
- `!bond` roll: the `bondRoll` card flags are read by the canonical GM's createChatMessage hook, with the res `bond-<id>`. The card needs no sessionId because the default is the current session.
- Round narration card: it deliberately carries an empty resolutionId and joins by `ref.round`. `move.resolved` carries `round` from `cardFlags.roundId`, which the driver sets at line 1325.
- `recordChoice`: it is skipped on a refusal (a `_refusedPresses` entry, or `applied`, `posted` or `ok` === false). The sampled cardActions handlers all return `{posted:false}` on a refusal.
- `supersedeOriginalNarration` and `retractSupersededNarrations`: they are canonical-GM gated, record `narration.removed` with `by: superseded`, and retract ledger entries on both the working copy and the store.

Decision rows (the reader's):
- src/moves/movePipeline.js:1978 (and burnMomentum.js:769, improveResult.js:393, heldResult.js:247): `who.user` is `game.user?.id`, the canonical GM that runs the pipeline, not the roller's user. `who.actor` is correct, but any view that reads `who.user` of a move or upgrade beat as the roller sees the GM. This may be deliberate if only `who.actor` is read.
- src/moves/burnMomentum.js:932: `supersedeOriginalNarration` finds the card by `resolutionId`, and a Batch Mode round's narration card has `resolutionId: ''`. A Burn or Improve on a round entry after the round was narrated therefore supersedes nothing. The map says upgrades are decided before the round is narrated, so this holds only if no upgrade can land after the round card.

Not covered:
- I did not read the whole of lines 1-310. I read the record, producer, read and burn/improve/keep hops, and skimmed the view-consumer rows against read.js only briefly.
- Not verified in source: `place.arrived` (persistResolution, !at, entityPanel), `clock.advanced`, `writeTracks`/`trackDiff`, `reward.granted`, `connection.*` events, the chronicle scribe, summaryView staleness/hash, and the relay `narrator.summary`.
- The batch driver's re-record of a `line` when `rollEntry` throws for a not-yet-recorded narrative entry (driver.js:1174, `rollBegun` guard) was not traced.
- Map stale: the map says a player's client 'records nothing', but `recordEvent` returns false for any non-GM. The effect is the same, since every site runs on a GM.
- Map stale: the map says `move.resolved` is recorded 'once the roll card is on the table'. It is skipped when `postMoveResult` returns no message, which the map half-states ('a roll whose card the world refused records nothing').

### FLW18 — flow map `docs/flows/faction-flow.md` 1–166

Candidates:
- **FLW18.1** FACTION-ATTITUDE-UNKNOWN-OVERWRITES (src/world/worldJournal.js:892) — A faction mention that carries attitude "unknown" (or an empty string) wipes the faction's established hostile, neutral or allied attitude on its World Journal page. → AD07
- **FLW18.2** FACTION-ATTITUDE-FREE-TEXT (src/entities/entityExtractor.js:532) — The detector is never given the attitude vocabulary, and the attitude it returns is stored on the World Journal page unvalidated, so the stance silently fails to reach the faction record. → AD27

Traced and found sound:
- factionNameKey / findFactionByName / findFactionPage: article, case and spacing variants resolve to one record and one page; recordFactionIntelligence adopts the matching record's name for a new page.
- recordFactionIntelligence to applyAttitudeToFactionRecord to record.relationship write-through for mapped attitudes (hostile, neutral, allied), with recordStance captured and put back by revertFactionStances only when the record still holds the narration's stance.
- Draft Confirm path: reconcileConfirmedFaction (seed, then attitude sync, then backlink with encounter:false) and mirrorConfirmedFaction (no attitude, host id backlink) match the map.
- Narrator [4e]: narrator.js:778-782 passes listFactions plus getFactionLandscape(limit Infinity) to mergeFactionLandscape. Dedup is by factionNameKey, ranking is by max(record, WJ) time, and an unknown record stance takes the mapped WJ attitude.
- Rename: index.js updateJournalEntry hook is canonical-GM gated, then followEntityJournalRename writes the record, then renameFactionEntry finds the page by entityId backlink (else old-name key) and refuses a collision. Ready-time syncEntityRecordNames repeats it.
- `!journal faction`: GM-gated handleJournalCommand, qualifier vocabulary validated by parseJournalCommand, then executeJournalCommand then recordFactionIntelligence.

Decision rows (the reader's):
- src/entities/entityExtractor.js:1922 - a detector factionUpdates entry (with attitude and summary) for a faction that already has an entity record is skipped, so such a faction's World Journal encounter log and attitude only move through stateTransitions or `!journal`. The map says the WJ loop skips record-backed factions, but the prompt tells the detector to list every named faction with an attitude. Probably deliberate, but no row records it.
- src/world/worldJournal.js:932 - pageName = existingPage?.name takes the page TITLE, while the lookup also matches the flag factionName. If a GM renames a Factions page by hand in the sidebar, the next write sets factionName to the new title. That no longer matches the record's name key, so mergeFactionLandscape could show the faction twice (record plus WJ-only). Niche, and the page title may be intended to win.

Not covered:
- map stale: faction-flow.md:162 says `unknown` leaves the stance alone. That holds for record.relationship but not for the World Journal attitude (see candidate 1).
- Not traced: Batch Mode, burn, improve and Retry entry paths into routeWorldJournalResults (only the single caller chain was checked); undoNarrationEntries body at worldJournal.js:1477 (only revertFactionStances read); registry.adoptUnlistedEntityJournal and migrator.registerUnlistedEntityActors; completeListedEntity; the entity-card rendering of relationship; worldSnapshot.js:318 use of mergeFactionLandscape with Infinity cap.
- Not checked: whether describeWorldJournalState's limit-3 view (the detector sees only the three newest WJ factions) makes an attitudeShift for an older record-backed faction impossible to emit. That reads as design, not a defect.

### FLW19 — flow map `docs/flows/site-flow.md` 1–141

Candidates:
- **FLW19.1** UPGRADE-FINISH-EXPEDITION-NOT-COMPLETED (src/moves/movePipeline.js:1444) — A Finish an Expedition miss burned or improved to a hit docks the crew at the site but never completes the expedition track, pays no legacy, and never charts (reveals) the site. → refuted by its checker — A Finish an Expedition miss can never be burned or improved to a hit. It is a progress move, and both upgrade builders return null for progress rolls (burnMomentum.js:387, improveResult.js:121), so the scenario's precondition cannot be produced. decisions.md:4965 states the same for the recommit: "its move is a progress roll, never burned or improved". In my probe run the real pipeline posted a Finish an Expedition m

Traced and found sound:
- revealSectorSite -> persistSiteFlag -> withSiteFlag: the flag is set on a copy, with the record found by identity or by sector id and site id. A refused write rejects and leaves the stored state unchanged. This matches the map section 2.
- Finish-expedition reveal (movePipeline.js:1485-1505): siteId, requireLabelMatch, placeId and journeyWords are passed. setState folds sectors into the working copy. noteUnsavedOnCopy feeds the Retry card, which saveSiteDiscovered then handles. All hops exist and match the map.
- recordUnchartedDestination: creates the Actor first (a refused creation records nothing). It copies the sector along the path, places the pin, and the caller saves via saveUnchartedSite (upgrade) or noteUnsavedOnCopy (pipeline), with Retry case 'uncharted' at index.js:8538.
- !clear-site and !reveal-site are GM-gated and routed RUN_ON.AUTHOR (index.js:722-723). The card text is escaped (escapeChatHtml and escapeSiteHtml), and the first look comes from the location Actor.
- expeditionArrival (index.js:2569) and the reveal use the same ladder (siteId, placeId, journeyWords), so the docked site and the charted site agree on the roll path.
- saveUnchartedSite and the persist step run on serialiseCampaignStateWrite and re-read the latest stored state, so no stale whole-state overwrite.

Decision rows (the reader's):
- src/index.js:2985 `if (linked) await updateTrackFields(result.track.id, { siteId: linked.site.id });` sits inside a try whose catch only does console.debug. A refused link write silently leaves the track unlinked while the uncharted record and location Actor exist. The finish then falls back to the label ladder, which probably still matches by working label, so it may be deliberate, but nothing records it.
- src/index.js:5016 `!reveal-site` calls revealSectorSite with no setState, and its Actor and scene steps are tolerant of failure. A failed restyle or status update still posts the Site Discovered card and persists the flag. This matches the map's 'tolerating per-step failures' claim, so probably deliberate.

Not covered:
- Not read: precursorSites.js generateSectorSites and selectSectorSite internals, sceneBuilder pin restyle and addSiteToScene, the narrator formatActiveSector Charted sites block, getCurrentSiteKind and buildOracleSeeds. I stopped after about 22 tool calls, having traced the discovery, reveal, clear and retry hops.
- Batch Mode round path for Finish an Expedition (batch/driver.js) not checked. Whether it goes through rollAndApply (reveal present) or a separate applier was not verified.
- Relay from a player client for a Finish an Expedition roll not traced. The finish block uses game.user.isGM rather than isCanonicalGM at movePipeline.js:1444, which I assumed runs only on the canonical GM.
- map stale: site-flow.md section 2 says only Finishing an Expedition and !reveal-site reveal. Burn or Improve of a Finish an Expedition miss is a third entry path, and it is the one that skips the reveal (candidate above).
- map stale: the 'First look' card line is described as fail-open. The code matches, and the uncharted site has an empty firstLook so the line is simply omitted.

### FLW20 — flow map `docs/flows/character-detail-flow.md` 1–113

Traced and found sound:
- PC path: Actor system.pronouns and callsign go through readCharacterSnapshot (actorBridge.js:398-442), then getActiveCharacter (narrator.js:9228) as a full snapshot, then buildCharacterBlock. The snapshot cache is dropped on every updateActor (index.js:3974) and on createItem, updateItem and deleteItem (index.js:3967-3969), so sheet edits and Item progress reach the next narration.
- PARTY roster: buildPartyContext (narrator.js:9083-9113) reads cached snapshots for getPlayerActors() only, so NPC cards are excluded. A Batch Mode round is filtered by actor id, not by name. buildPartyBlock (narratorPrompt.js:4432-4474) renders pronouns and callsign per member.
- NPC pronoun overlay: getConnection and listConnections (connection.js:162-184) go through withSheetNotes (registry.js:205-223), which takes a non-empty sheet value over the record's. The consumers I traced all read through those getters: entity cards (narrator.js:6808/6818 via ENTITY_GETTERS, worldSnapshot.js:199-225), the ACTIVE SECTOR roster (narrator.js:6909), cardPronounsOf (narrator.js:5231), the audio voice (audio/index.js:253-254), RECORDED IDENTITIES (consistencyCheck.js:816-817), the galley stopPronouns (galleyVignette.js:425-429), and the portrait route (portraitRouting.js:90).
- seedConnectionActor (connection.js:1015) prefers the sheet pronouns, then the record's, then a roll, and writes system.pronouns together with the flag path pronouns. The Notes and Characteristics are written by path against the live actor after the awaited Claude call, so no stale whole-object write reverts a concurrent edit.
- Speaker resolution (multiplayer/speaker.js:95-121) accepts message.speaker.actor only when isPlayerCharacterActor is true. The @scene, oracle-followup and paced paths pass no character when there is no speaker (narrator.js:4645, 4848, 6086), so no PC is guessed.

Decision rows (the reader's):
- src/narration/narrator.js:9236-9238 getActiveCharacter(campaignState, speakerActorId) accepts any existing actor id (game.actors.get) with no isPlayerCharacterActor check, and falls through to the first PC for a stale or null id. Every speaker-bearing caller was seen to pre-filter: resolveSpeakerActorId in src/multiplayer/speaker.js:114-116 and partyBlocksFor at narrator.js:5130. The speakerless callers (narrator.js:4089 recap, 5155 and 5466 fail-open vignettes) deliberately take the first PC. Not a defect on any path I traced, but the guard lives only in the callers.
- src/entities/connection.js:199-230 updateConnection returns the raw stored record (readEntityFlag, not withSheetNotes), so its return value carries the record's pronouns, not the sheet's. This is harmless today: UPDATERS in src/entities/finalize.js:55-60 has no connection entry, and connections go through the seed route (SEED_FINALIZE_TYPES), so the portrait calls at finalize.js:246 and :313 never receive a connection record. If a connection updater is ever added there, the portrait prompt would lead with the stale record pronouns instead of the sheet's (Y13).

Not covered:
- map stale: the doc says the sheet's pronouns reach the 'ACTIVE SECTOR roster'. The code goes through listConnections and formatSectorNpcProfile, which is correct. Only the map's naming is loose.
- Not traced: the per-element rendering inside buildCharacterBlock (narratorPrompt.js ~4540-4600), readVows/readConnections rankName, the readAssets description reduction, and the Quench-only asserts.
- Not traced: the relay path from a player client for narration (the code builds the prompt wherever it runs). The private-channel/context.js:112 and publish.js:368 hops were read only at the call line.
- Not traced: the NPC-pronoun establishment path through entityExtractor (draft Confirm and auto-create to createConnection, normalisePronounSet), the swearVow splitVowTarget parenthetical, and the sidecar identity-anchor prompt text.
- Not traced: the Galley and end-session vignette snapshot hop beyond galleyVignette.js:154-167 and 415-431. The stopPronouns name match is by name within a scene frame, which is inherent to frame data.

## Second pass — recently fixed rows

### FIX01 — fixed rows, `docs/known-issues.md` 26–50

The reader reported it did not finish everything its brief asked (see "Not covered").

Candidates:
- **FIX01.1** ANSWERED-OWED-MET-BY-A-CUTAWAY-FRAME (src/narration/narrator.js:277) — The oracle's YES survivor stops being owed once a cutaway narration shows someone present at the place, though the characters never met them. → AD35

Traced and found sound:
- SIDECAR-CLOSED-FENCE-ONLY: trailingBareSidecar is reached only when no fenced block exists, and its lone-fence strip fires in both the parse and the cut-off paths. I found no sibling reader of the sidecar left on the old behaviour.
- CUTAWAY-FILES-LAST-SEEN: lastSeenWith, departedWith and placeAtTime all skip cutaway scenes. whereaboutsGiven reaches the record only through lastSeenWith. hereOf uses currentLocationId, not a scene frame.
- STAKES-HIT-FILED-UNTOLD: decidedOfMove is the only filer of stakes as dice facts. Its two callers, narrateResolution (line 1828) and the round entries (line 2456), both go through moveDiceFacts. Burn and improve re-narrations pass resolution.stakes unchanged.
- WHO-VOW D1: culpritOffer is read by the plan request (narrator.js:952), the naming re-ask (5858) and the prompt (narratorPrompt.js:2911). The re-ask check (5855) still accepts a plan that names the held connection. decisions record 'no new check' for D2, so I treated that as deliberate.
- connectionHeld reads the bond Items through bondItemsFor and honours the lost flag, so a severed bond does not count as held.

Decision rows (the reader's):
- src/narration/narrator.js:5855 whoPlanNamingAsk accepts a who-vow plan whose truth names only the held connection, when culpritOffer said newOnly. The known-issues row says D2 was built 'with no new check', so this looks deliberate, but decisions.md was not grepped for it.

Not covered:
- Rows 26-38 are exploration and measurement rows, so I skipped them. I did not read rows 47 and 48, which are open, or rows 44 and 40, which are marked open or not approved.
- I did not read PRONOUN-CHECK-READS-AN-OWNER-AS-THE-SUBJECT (pronouns.js ACTOR_BEFORE) or PROSE-SCORE-REPAIR-WORDS-MISREAD. Both only log or score a harness.
- I did not read ANSWERED-OWED's lineGoesTo helper tokens in full (GOING, GOING_INTO, TAKING). I also did not check the batch driver, a relayed narration or the Private Channel for other callers that pass a different line.
- I did not read the cutawayPlaceOf and cutawayViolations path in checks.js, or the sceneLifecycle framedAtThePlace change.

### FIX02 — fixed rows, `docs/known-issues.md` 51–75

The reader reported it did not finish everything its brief asked (see "Not covered").

Candidates:
- **FIX02.1** RENAME-OF-RECORDED-PLACEHOLDER-IGNORES-NAMED-GATE (src/entities/entityExtractor.js:1237-1275) — The 'a rename lands only if the narration wrote the new name' gate was added to the pending-draft path only; a rename of a recorded placeholder connection ('Unknown Figure') still lands on a name the narration never wrote. → a decision, not a defect by its checker — The `named === false` gate is deliberately written for pending drafts only: the applyEntityRenames docstring says "A pending draft takes a new name only when the narration wrote it", and decisions.md:151 says "A pending person takes a new name only when the narration or the player's line wrote it". Only the second rule, no rename onto a pending name, is stated for "a pending row or a recorded placeholder". Nothing re
- **FIX02.2** REPAIR-CHAT-COMMAND-SPEND-NOT-LINKED-TO-ITS-CARD (src/moves/repair.js:93-95) — The `!repair` chat command opens the same dialog without sourceMessageId, so a spend made that way never stamps repairSpent on the roll's card and never marks the move spent on the record. → already recorded by its checker — docs/decisions.md:321 ("Fights and repair") records this behaviour in so many words: "A typed `!repair` (no card) now records a choice that no view shows." The decision accepts that a `!repair` spend is not tied to a Repair card. repair.js:22-24 and :123-127 describe `!repair` and the card's 🔧 button as two entry points, and only the button passes sourceMessageId. A free-typed `!repair` has no way to name a card, whi

Traced and found sound:
- PLAN-SUBJECT-KEEPS-OLD-NAME: every prompt printer of a plan's subject (narrator.js 874, 4885, 5622; oracleConsult.js 60-95; worldSnapshot planUnits; narratorPrompt skeletonHeading) goes through planSubjectName; the raw r.subject.name uses are only vowAsksWho tests or GM-only panels.
- WHAT-BINDS-KEEPS-OLD-NAMES, sibling session-opening path: galleyVignette recordedStop reads binds and present from readRecord, and read.js correctNames rewrites t.fact, t.subject and where.present/last with writeNewNames, so the opening vignette is covered.
- ORACLE-FOLLOWUP-THIRD-PERSON: the [person] line reaches the oracle, complication and set-piece modes through beatPersonOf. The @scene 'answer' mode has none, which looks intended (it answers the table's question).
- REPAIR-SPENT: the card 🔧 path through burned and improved results passes the upgraded outcome and sourceMessageId, and gmRelay recordChoice reads it. A refused spend (applied:false) records nothing and leaves the button live.
- DETECTOR-RENAME pending-row path: applyEntityRenames applies both the named===false gate and anotherPendingPersonNamed, and the card path applies the pending-name refusal.

Not covered:
- Rows 51-61 are open or narrative/harness rows and were skipped by the instructions.
- KEPT-SHOWING-NAMES-A-PERSON and ORACLE-FOLLOWUP-KEPT-SHOWING: sibling modes such as scene_interrogation and clock_advance were not checked for the refrain line.
- MISS-HARM-UNTOLD: the Endure Harm miss-cost line was not checked on the round-entry (Batch Mode) and burned/improved result paths.
- DICE-LINE and the IN-PLAY label: not traced, cosmetic and moot.
- PLAN-SUBJECT: consistencyCheck.js:602 postPlanRevealNote labels the GM whisper with the stored plan.subject.name, not the current name. This is minor and untraced.

### FIX03 — fixed rows, `docs/known-issues.md` 76–100

The reader reported it did not finish everything its brief asked (see "Not covered").

Traced and found sound:
- ORACLE-CONSULT-FINDS-PLAN-BY-OLD-NAME: oracleConsult.js planForQuestion reads the name now (planSubjectName with campaignState.nameChanges) plus the stored name and aliases. oddsFromPlan sends the subject by its name now. The only consult entry is the !oracle command (index.js:5365 consultedOdds), with the GM and player-relay paths both reaching oddsFromPlan. Clocks' rollYesNo takes no plan question, so there is no sibling path.
- FIGHT-FOE-UNNAMED: statEnrichment.js readFrayFoe is applied inside enrichForcedMoveStat. Its callers are movePipeline.js:470 (any forced move with no offer reading) and :486 (after the uncharted-course reroute). An offer's Roll uses applyOfferReading (:464). A foe the card named stands. I found no sibling forced path that builds an Enter the Fray with no foe.
- LAST-KNOWN-SPOT-WITH-NO-PLACE: formatEntityCard has only three callers. narrator.js:6818 and worldSnapshot.js:225 both go through withCardWhereabouts for connections. narrator.js:6873 formats the current location, which is a place and not a person.
- SCENE-FIRST-BEAT-UNCOUNTED: sceneNarrationsOf has the single caller narrator.js:617-618, which passes the opening flag.
- GO-BETWEEN-COUNTED-AS-CULPRIT: the readers of who a Truth names are narrator.js:5299 (R3), :5334 (stranger) and :5855 (whoPlanNamingAsk). Only :5855 skips goBetweensLeftOut. It runs only when the plan is first decided, before any go-between exists, so it is not a defect.
- SITUATION-FIGHT-VOW-NAME-UNREAD: the vow-name snapshot read in situation.js is gone. The index.js uses of linkedVowName (3407, 3421, 3433, 3448) only gate on the link existing, and the payoff reads the vow by id through fightLinkedVow.

Decision rows (the reader's):
- src/narration/narrator.js:8153-8167 and src/index.js:3408: resolution.fightServes carries the vow's name as it was when the fight was linked (track.linkedVowName). planOf matches a plan by id OR by sameSubjectName(name). A vow renamed after the fight was linked, where the plan's subject has no id, would miss its plan; if the old name is now another vow's name, it would match that vow's plan. I did not confirm the trigger, and I did not check whether the id is always present.

Not covered:
- Row 76 (open) and the rows that record only measures or tests (79, 81, 83, 86, 87, 90, 91) were skipped as the lens directs.
- HULL-CHANGE-NOT-IN-THE-RECORD is open, so I did not report it.
- REFUSED-SHEET-BESIDE-AN-OFFER (obligations.js obligationsFor) and the [made] and [premise] lines in obligations.js are prose requests to the narrator. I did not trace their sibling paths.
- SUMMARY-PUTS-THE-REPAIR-ON-THE-CUTTER: I did not read summaryView.js shipLinesOf, including for a session with no ship or with several.
- I did not trace the X-Card undo path for the go-between marks in secrets.js applyPlanSideData (around line 1122).
- I did not check CONNECTION-WITH-NO-PLACE's lastSeenWith against the other record kinds (ship, settlement, faction).
- Known-issues rows 93-100 were not read. I stopped at about 20 tool calls.

### FIX04 — fixed rows, `docs/known-issues.md` 101–125

The reader reported it did not finish everything its brief asked (see "Not covered").

Traced and found sound:
- SCENE-ANSWER-SEES-HIDDEN-PLANS: narratorPrompt.js:2549-2561 cuts HIDDEN PLANS from the snapshot text and changesText for scene_interrogation, and :2900 `!isMetaMode && !answering` keeps UNREVEALED out. I found no other hidden-plan injector for that mode in narratorPrompt.js.
- QUIET-THREAD-BROUGHT-BACK-ELSEWHERE: narrator.js:888-890 builds canAppear from extras.here.people. hereOf (whereabouts.js:466-492) lists exactly the people recorded at another place, so the filter has the right polarity. quietestPlan is called only for move, paced and round modes, and extras.here is set for all three (:723).
- REVIEW-CARD-READ-AS-A-NARRATION: worldJournal.js:2979-2994 no longer sets narratorCard. The X-Card's withdrawReviewCards (safety.js:384) matches on factContinuityReview and reviewOf. All review-card posters I found (consistencyCheck.js:222 and :645, the plan and obligation notes) set narrationId, so the X-Card withdraws all of them. consistencyCheck.js:231 also withdraws a card that posts after the X-Card.
- REPAIR-TOLD-DONE-BY-THE-SUMMARY: both summary producers (narrator.js:4103-4114 for the campaign recap, :4249-4262 for the rolling session summary) run citedRecap, the ask-again, and spendAsRecorded. I found no third producer of recap or summary text that skips that path.
- N28 (Batch Mode round carries [here], [whereabouts], [dice], [person] and [quote]): narrator.js:7458-7467 roundLinesOf covers the lines. A journey round sets here and whereabouts to null on purpose.

Not covered:
- I read known-issues rows 101-125 in full, but I traced only rows 106, 109, 112-116 and 104 into the source, about 22 tool calls. Rows 101-103, 105, 107-108, 111, 117-125 are narrator-quality, test-measurement or runner rows, so I skipped them.
- I did not trace the judge, audit and consistency relay rows (N26/N27 canonical-GM single writer for the Consistency Check page, telemetry.consistency relay) in source.
- I did not trace the N7 abort-signal path (the 4 s cutoff) or N9 (a redraft that adds a breach is not posted).
- I did not check the private-channel narrate.js path (publish.js, narrate.js) against the hidden-plan and X-Card fixes.
- I did not check whether the hidden plan for a plan kind other than npcAgenda, a threat with a person subject, can be brought back quietly while its person is elsewhere. canAppear filters only kind === 'npcAgenda' (narrator.js:889). I did not confirm whether that is intended.

### FIX05 — fixed rows, `docs/known-issues.md` 126–150

The reader reported it did not finish everything its brief asked (see "Not covered").

Candidates:
- **FIX05.1** REPAIR-CARD-SPEND-NOT-IDEMPOTENT (src/moves/repair.js:289) — A Repair roll's points can be spent more than once, because the GM handler never checks whether the card is already stamped repairSpent. → AD51
- **FIX05.2** ROLL-ANYWAY-LOSES-THE-OFFER-LINE (src/index.js:1987) — 'Roll anyway (GM)' on a refused offer Roll reposts the move with the 'rolled from the offer above' text as the player's line, and without offerLine or fromOffer. → AD94

Traced and found sound:
- Row 142 (CHOSEN-COST-TOLD-TWICE): sufferDialog.js:1042 passes sufferCardId into the oracle follow-up spec. The relayed handler oracleFollowup.js:137 carries it. runOracleFollowup:233 turns it into toldCardId, and narrator.js:4923/4939 calls markChosenCostsTold. The relayed path matches the local path.
- Row 150 (REPAIR-POINTS-UNREACHABLE): the card button's outcome follows a burned or improved result (index.js:11793). The GM stamps repairSpent after a successful apply. A refused or unpaid apply returns early and leaves the card unstamped, so the button can be retried.
- Row 148 (SIDECAR-NOTE-IN-THE-PROSE): extractSidecar is the single parser. Its callers (checks.js:174, 1154, 1199, narrator.js:4745, 7719, 8232, 8762) all use its prose output.
- Row 134 (OFFER-FLOW-FRICTION): lineOf is read by the pipeline (index.js:905, 1054) and Batch Mode (driver.js:2446). It is trusted from a GM-authored post only, which matches the applyPacedRoll post.

Decision rows (the reader's):
- src/moves/repair.js:131-232: the dialog's situation select defaults to 'field' and is free-choice, and the GM re-derives earned points from the payload's situation and outcome, not from the Repair card's own flags.repairPoints. A card-button spend can therefore claim a facility strong hit on a weak field roll (5 points instead of 1). This is probably the honour-system design inherited from `!repair`, but nothing records that the card button was meant to keep it.
- src/oracles/oracleFollowup.js:109-113: _narrated.add(messageId) happens before the narration runs, and runOracleFollowup returns null on failure. A failed follow-up for a chosen complication's card cannot be re-requested, and the cost card is never stamped told. Not verified whether the card button offers a retry.

Not covered:
- Rows 126-133, 135-139, 144-149 are mostly narrator-quality or measurement rows. I did not trace their code (pronouns, fact-block filing, whereabouts and plan clue lines).
- Row 142: only the oracle follow-up path was checked for the told stamp. Other narration paths that tell a chosen cost were not traced, such as Batch Mode and the relayed oracle.narrate with no sufferCardId.
- Rows 143 and 146: the harm check and placeClaims were not read against ship, NPC or Batch Mode siblings.
- Row 141: fightHeldToItsTrack was not checked on the Batch Mode path.
- Row 148: all extractSidecar callers were listed but only its own definition was confirmed.
- Row 134: after the roll-anyway finding, only the other message.content readers in index.js were skimmed (:1979, :2102). Batch driver.js:2320 keepTableTalk uses raw content, but that is for non-move table talk.

### FIX06 — fixed rows, `docs/known-issues.md` 151–175

The reader reported it did not finish everything its brief asked (see "Not covered").

Candidates:
- **FIX06.1** VOW-LINK-ID-BACKFILL-RECORDED-AS-A-TIE (src/record/sheetWatch.js:221) — Giving an older name-only vow link its card id at world load is logged as a new 'tied the vow ... to X', so the recap says the vow was tied again. → AD98
- **FIX06.2** SHIP-DESTINATION-PHRASE-KEPT-AS-POSITION (src/factContinuity/shipPosition.js:150) — A ship-position seed that names only a destination (nothing before 'bound for') is still kept whole as the ship's free-text position. → refuted by its checker — The free-text fallback is deliberate and pinned by a test. tests/unit/shipBoundForIsNoPosition.test.js asserts that a31's phrase 'leaving the clipped hauler, bound for Bleakhold Station' gives `{ nearestSettlementId: null, freeText: A31 }` and that the formatted line does not match /near Bleakhold/. Its header says "a place after a destination's words ... is no position there, and the phrase is kept as its words". Th

Traced and found sound:
- Fulfilment deepen vs won-fight deepen: deepenVowConnectionOnce and payFulfilledVowCopies share the fulfilPayoff.deepen ledger. The fulfil-source Retry skips a landed step (index.js:8332), so no double deepen.
- RENAME-RECORDED-AS-A-TIE for a real rename: renameVowLinksToConnection keeps the id and changes the name, so sheetWatch:221 gives tied=false.
- Fight-vow deepen button: applyFightVowAction releases _inFlight in a finally and re-arms the button on failure.
- Fight-source failure cards for the deepen button are retryable:false, so no unguarded Retry of deepen exists there.

Decision rows (the reader's):
- src/index.js:7569-7577: when a fulfilment finds its deepen already spent, it posts the 'already counted' card on every fulfilment path. The 'unclaimed' branch (7533-7540) does not post it. Not recorded as deliberate.
- src/index.js:8332: retryPayoffSteps checks and writes the fulfilPayoff ledger only when source is 'fulfil'. Fight-source cards carry only reward and milestone steps today (fightButton cards are non-retryable, cardActions.js:2247), so no double deepen is reachable now. A deepen step on a fight card would bypass the once-per-vow guard.

Not covered:
- Rows 151, 155, 156, 158-163, 165-171 (narrator-context, prompt and check rows): not traced to sibling paths.
- Row 157 applyShipPositionChanges in narrator.js: only the inferShipPosition half was read.
- The race between the 🤝 deepen button and a fulfilment running at the same moment: the window is only the deepenLinkedConnection await, so not pursued.
- Rows 172-175 (runner and check changes): skipped as test-only or document-only.

### FIX07 — fixed rows, `docs/known-issues.md` 176–200

The reader reported it did not finish everything its brief asked (see "Not covered").

Candidates:
- **FIX07.1** WAYPOINT-UPGRADE-REOFFERS-STRIPPED-PROGRESS-PICK (src/moves/burnMomentum.js:719) — An Explore a Waypoint at a site with no expedition, weak hit then Burn Momentum or Improve Result to a strong hit, offers the "Mark expedition progress" pick that the fix removes on the first roll. The pick lands on nothing. → AD93
- **FIX07.2** BEGIN-REPLAY-RESWEARS-VOW (src/safety/sessionLifecycleDialogs.js:476) — A second Begin a Session for the same session swears the dialog's vow again, so the character gets a duplicate vow Item and a second "New vow recorded" card. → AD88

Traced and found sound:
- PHANTOM-FIGHT-FROM-A-MARK: applyCombatProgress creates a track only when beginsFight is true, and the soleFallback and reason none/ambiguous/gone branches all return before createTrack. The index.js:3275 caller does not pass beginsFight.
- PHANTOM-EXPEDITION: applyExpeditionProgress's create path is reached only by Undertake an Expedition's expeditionProgress flag. Explore a Waypoint's pick goes through the sufferDialog executor, which refuses with no-expedition, ambiguous or gone.
- CONNECTION-MOVE-WITH-A-STRANGER: the native sheet progress roll hook (index.js:7651), the won-fight Deepen button (cardActions.js:2064) and the !bond command (bondCommand.js:94) each call gatePress before paying.
- DRAFT-CARDS-FOR-ONE-SHIP: carryNameChangeToPendingDrafts keys on draftNameKey, rewrites the name and description, and is called from recordNameChanged, which only the canonical GM reaches.
- REWARD-TEXT-CUT-MID-WORD: parseRewardProposals is the only model-reward parse, and it applies shortenAtWord. The player's own text cut at 120 is recorded as not covered.
- END-FOCUS-ON-A-FULFILLED-VOW: the Begin dialog, the Begin card and the narrator's sessionFocus all go through closedVowOf, and the End card and its correction card go through questFocusItem.

Decision rows (the reader's):
- src/safety/sessionLifecycleDialogs.js:1068 — End a Session still pays +1 momentum to all players for a quest focus that names an already fulfilled or forsaken vow. The closedVowOf fix only words the card and Begin. Row 194 does not say whether the award is meant to stay.
- src/moves/sufferDialog.js:635 — with no expeditionTrackId on the card, a click-time sole-open-expedition fallback still marks whatever expedition is open then. This is documented as the old-card reading, so it is probably deliberate.

Not covered:
- Rows 176-184 and 187-191 are about narrator prose quality and live-run measures, not code paths I could test, so I skipped them.
- I did not trace the Retry and batch-mode paths for the NAMED-MOVE or HELD-RESULT-NARRATED rows.
- I did not check the beginsFight sibling paths in combat threshold card creation (index.js:6644).
- I did not trace the full chosen-cost TELL [chosen-since] stamping path (CHOSEN-COST-NEVER-TOLD) for two GMs or reload.
- I did not read the SessionLog correctNames path (STRUCK-NAME-REWRITTEN-AS-THE-NEW-NAME).

### FIX08 — fixed rows, `docs/known-issues.md` 201–225

The reader reported it did not finish everything its brief asked (see "Not covered").

Candidates:
- **FIX08.1** CONNECTION-PICKER-OFFERS-FULL-TRACK (src/index.js:8997) — The Develop Your Relationship connection picker still offers a connection whose relationship track is full, and its press is refused after the picker has been claimed. The 2026-11-29 fix covered only the milestone picker and the won-fight card. → AD59
- **FIX08.2** SHEET-MISS-RECOMMIT-OFFER-BY-NAME-NOT-GATED-ID (src/index.js:7745) — The sheet-miss recommit offer picks the vow Item by first exact name match, not by the id the gate was asked of. With two same-named vows, one closed, the offer can name the closed one and its press is refused. → AD24

Traced and found sound:
- Fight victory card (index.js:6779-6845): the ⚑ and 🤝 buttons are gated through offerable with the same readings the presses use, and a card with no vow still offers the picker route.
- Milestone picker (index.js:8933-8939): the offerable filter is applied per vow, and a 'none' return is propagated when no vow is left.
- Sheet Fulfill Your Vow hit (index.js:7649-7708): the gate is asked of the roller's own vow by id, rolledOnSheet is set only for a paying outcome, and the payoff receives itemId.
- Expedition Finish redraw (index.js:5788-5848): it is canonical-GM-gated, serialized through a promise chain, skips cards already pressed, and is triggered by the updateJournalEntry hook on the tracks flag as well as at load. The only producer of the button is the card poster and its redrawer.
- Pipeline Fulfill Your Vow (movePipeline.js:1600-1676): a hand-ticked vow is refused by the gate's OPEN_VOW predicate, which fits the decision that only the sheet roll pays a hand-ticked vow.

Decision rows (the reader's):
- src/index.js:7676-7691 sheetRolledVowReading asks the gate by vow id for Fulfill Your Vow but only by name for Forge a Bond (index.js:7651 `target: parsed.source`), while payForgedBondNative resolves through the bond Item's connectionId. A connection renamed on the record but not on the roller's bond Item is gated by a name that no longer matches. Whether the gate then fails open or refuses is unrecorded.
- src/index.js:8064 and 8083: payoffStepRecord keeps `by` for only the deepen and rider steps. The legacy, milestone and xp Retry steps carry none. This is probably deliberate, since legacy marks are recorded as mirrors (known-issues line 225), but nothing records it for the Retry path.

Not covered:
- Rows 209-213 and 215-225 were read but not traced in depth. Most are runner, test or document changes.
- The name-change rows 215 and 216 (writeNewNames, withNameChangesNoted) were not opened in the source.
- The RECORD-BY-GAPS `by` plumbing through updateTrackFields and performRecommit was not traced.
- The TRUTH-OF-AN-EARLIER-SCENE strike path (earlierScenes.js) was not read.
- The forge-picker eligibility against the forge gate was not checked beyond the bonded filter.

### FIX09 — fixed rows, `docs/known-issues.md` 226–250

The reader reported it did not finish everything its brief asked (see "Not covered").

Candidates:
- **FIX09.1** LEGACY-MARK-CAUSE-LOST-ON-CREDITED-SHEET-SKIP-OR-REFUSAL (src/multiplayer/sharedLegacies.js:84) — A move's legacy mark is told on the session record only if the single credited sheet's write lands; if that sheet is refused or already holds the value, every other sheet is written as a mirror and no view shows the mark. → AD65

Traced and found sound:
- Legacy mark pipeline: addLegacyTicks defers XP until the copy's write lands, then payLegacyMark mirrors to all PCs; writeLegacyTicks reads and writes campaignState on the serialised chain, so the mark itself is sound.
- Chronicle supersede/strike/X-Card: addChronicleEntry checks isNarrationXCarded and entryTellsItsBeat at the write's turn on the actor's chain. The retract paths (retractNarrationChronicle, retractStruck, retractSuperseded) all reach removeChronicleEntries, with matching by narrationId or eventId and pinned/edited entries kept.
- PLAYER-NAMED-PERSON-GETS-NO-CARD: the move/discovery path passes playerLines (options.playerLines ?? writtenLine(resolution)), the paced path passes playerText, the round path passes each character's line. Oracle follow-up and vignette capture pass none, which the code comments say is intended.
- Scene question expiry (countSceneQuestionBeat): the count is kept on the frame, so it survives a reload; a bookend does not advance it; a let-go question goes on letGo.

Not covered:
- Rows 227-232 and 235-236 are tests, measurements or open rows and were skipped.
- Reader and pacing rows 243-245 were not traced to their sibling paths: no Batch Mode vs free-flow check, no check of whether the milestone offer reaches the Retry path.
- CORRECTED-NAME-SHORT-FORM (shortFormsInUse) and NARRATION-NAMES-THE-OUTCOME were not checked on the oracle, scene and recap prompt siblings.
- SCENE-ANSWER-NOT-A-CAMERA: not checked for the @scene sidecar and frame-capture siblings.
- VOW-FULFILLED-WITH-NOBODY-NAMED: not checked on secrets.withoutUntoldTruths across the native-sheet and card-button fulfil paths.
- EXPLORE-ROUND-3-RUNNER: runner code was not read.

### FIX10 — fixed rows, `docs/known-issues.md` 251–275

The reader reported it did not finish everything its brief asked (see "Not covered").

Candidates:
- **FIX10.1** READY-RENAME-REPAIR-NOT-TOLD (src/entities/migrator.js:852) — A card or journal renamed while no canonical GM was connected is repaired at the next ready, but the rename is never recorded in nameChanges. The narrator is never told the old name is not an alias, and a renamed connection's bond Items and vow links keep the old name. → AD101

Traced and found sound:
- Move gate (HEAL-ROLLED-AT-FULL-HEALTH): checkMove is called at the pacing offer (readAndRoute.js:221), at read and roll (movePipeline.js:414, 500, 1117), at the pressed card (pressGate.js:41) and in Batch (batch/driver.js:1422), so the sibling paths are covered.
- Live rename sync: the Actor hook covers connection, ship, settlement, planet and location, and the journal hook covers faction and creature. Both call recordNameChange with entityId.
- Name changes from !truth, the correction dialog and earlier-scenes edits all call withNameChange and recordNameChanged.

Not covered:
- CARDS-STILL-ABOVE-THEIR-ROLL / FIGHT-COMMIT-CARD-AFTER-THE-ROLL: sibling per-move branches and Batch Mode not traced
- SPOTLIGHT-VIGNETTE-UNNARRATED and the closing cutaway ring line: not traced
- NAMED-MOVE-READ-AS-ANOTHER, SHEET-MOVE-OFFERED-NOTHING: prompt changes, not traced
- Delete and merge paths for name changes: not checked
- Whether the live rename hook handles a rename made by a player client (a non-GM owner of the actor)

### FIX11 — fixed rows, `docs/known-issues.md` 276–290

Candidates:
- **FIX11.1** VOW-LINK-REFRESH-SKIPPED-ON-ADOPTED-CONNECTION (src/entities/connection.js:76) — A connection card adopted by createConnection never refreshes the open vow cards' Link rows, so a vow recorded before it still has no Link. → AD102

Traced and found sound:
- VOW-DEEPEN-BONDED-MARKS-TRACK: all three deepen callers (fulfilment at index.js:7567, won-fight deepenVowConnectionOnce at 7047, payoff Retry runPayoffStep at 8424) go through deepenLinkedConnection and its bonded check at 6976, and each passes a roller actorId.
- VOW-DEEPEN once-only: deepenVowConnectionOnce records the 'deepen' ledger step only when res.ok, and the bonded offer returns ok:true only if the card posted, so a refused offer stays retryable.
- VOW-CARD-LINK-ONLY-AT-POSTING rename and delete: renameVowLinks (connection.js:271) and clearDeletedConnectionReferences (757) both refresh, and the sidebar rename at index.js:4095 reaches renameVowLinks.
- VOW-CARD-LINK refresh is canonical-GM gated, filters out linked and gone cards, and followVowOnItsCard rebuilds the card from the current connection list.
- Card rename recording of nameChanges: updateActor (actor types connection, ship, settlement, planet, location) and updateJournalEntry (faction, creature) both call recordNameChange, which is canonical-GM gated.
- payoffFailureCard carries actorId, so a Retry of a bonded deepen offers the roll to the vow's roller rather than the GM.

Decision rows (the reader's):
- src/index.js:4103 and src/entities/connection.js:199: a rename through updateConnection({name}) writes the record and the Actor name, so the updateActor sync hook returns early (record.name === newName) and recordNameChange is never called on that path. The code comments say narration reveals and X-Card reverts deliberately skip it. Other callers of updateConnection/updateSettlement/updateShip/updateLocation/updatePlanet with a name would skip the NAMES THE TABLE CHANGED note, and I found none in src beyond retractions.js:398. If a GM edit path ever uses them, it is unrecorded.

Not covered:
- Rows 276-290 are mostly exploration-runner, measurement or limit rows with no module code (replay, ledger, budget pricing, checks); the scripts/ runner code was not read.
- CORRECTION-AND-RENAME-DO-NOT-REACH-THE-RECORD: only the rename writers were checked. The narrator context injection, the session-summary source and the recap were not traced for every mode.
- VOW-CARD-LINK: I did not verify that the delete hook's refresh runs after the deleted id has left connectionIds, so a stale name could stay on the Link row.
- Native-sheet Fulfil path (payNativeProgressRoll) bonded-offer behaviour was only checked at its failure-card call, not in full.

### FIX12 — fixed rows, `docs/known-issues.md` 301–381

The reader reported it did not finish everything its brief asked (see "Not covered").

Traced and found sound:
- VOW-CONNECTION-LINK-BY-NAME: both rename paths (entities/connection.js:225-227 `updateConnection`, index.js:4094-4095 sidebar rename) call renameVowLinks. The sidebar hook returns early because `updateConnection` has already written the new name into the record, so there is no double rename. The delete paths (connection.js:543-550 and 629-668) both call `clearDeletedConnectionReferences`.
- VOW-CARD-LINK-ONLY-AT-POSTING: `refreshVowCardLinks` runs on create (connection.js:128), on rename (:271) and on delete (:757). `refreshVowCardLinkRows` is canonical-GM gated, skips cards that are already linked or have `vowGone`, and never throws.
- RECAP-TAKES-CLOSING-VIGNETTE-AS-THE-SCENE: sessionLifecycleDialogs.js:1147-1150 ends the closing vignette's scene on a working copy of the state, whether the narration succeeded, failed, or opened no scene. The recap runs after it, on the freshly read state. The spotlight vignette (:747) ends only a scene it opened itself (`!sceneBefore`).
- Every raw `game.settings.set(MODULE_ID, 'campaignState', ...)` in src/ except the clocks `writeState` (clocks/clocks.js:1084) has `serialiseCampaignStateWrite` or a chain wrapper within 40 lines before it. I checked this with a script. `writeState` itself is only called from inside `serialiseClockWrite`, which wraps `serialiseCampaignStateWrite`. That covers `retireClock`, the PLAYTHROUGH-SEED row's hidden-plan clock retirement, and `forgetRevertedPrice` (the burn/improve path).
- CHATMESSAGE-USER-DEPRECATED: the only reads of a message's `.user` left in src/ are bondCommand.js:96 and speaker.js:69, and each sits behind `author` (`author ?? user`). entities/migrator.js:59 is the same.
- CHRONICLE-ENTRIES-MISS-THE-BEAT and the lasting-keeps rule: `lastingChangeOf` is called from record/read.js:94, and its value reaches `writeChronicleEntry`'s `keptWhateverRated`. A burn or improve is handled by `retractSuperseded` in record/chronicleView.js, which re-scribes from the new narration event.
- PACING-LOW-DIAL, SESSION-SUMMARY-CUT-OFF and CHRONICLE-EMPTY-AFTER-LIVE-SESSION: the code the rows name has been replaced. `decidePacing` now delegates to `readAndRoute`, and the rolling summary is now `citedRecap`-based. The chronicle floor default comes from `defaultSalienceThreshold` for both the setting registration and the reader.

Decision rows (the reader's):
- src/session/swearVow.js:231 writes a name-only link (`linkedConnectionName: meta?.target?.name && isPersonTarget(meta.target) ? meta.target.name : null`), and src/character/actorBridge.js:2287-2290 (`createCharacterVowItem`) has no `linkedConnectionId` field. The id is stamped afterwards by `reconcileVowLinks()` at swearVow.js:297-303. That call is one-shot and swallows errors, and the docstring of `renameVowLinksToConnection` says a rename skips any vow with no id (actorBridge.js:1764). If the stamp fails or the name is ambiguous, a later card rename leaves the vow on the old name until the next world load. known-issues 'Left as they are' (1) covers the ambiguous case. The stamp-failure case is not recorded, but it is warned, so I did not keep it.

Not covered:
- I did not trace the rows that record only test runs or document changes (EXPLORE-*, PLAYTHROUGH-* runner rows, CLOUD-*, the generated-sequences prose).
- I did not read pacing/readAndRoute.js, so I could not check whether the low-dial hold of PACING-LOW-DIAL-QUESTION-TO-CONNECTION survived the reader switch. It may now live in a different place, or may be gone.
- OFFERED-MOVE-NARRATED-AS-DONE, SHEET-MOVE-OFFERED-NOTHING and the narrator-prompt rows (opening scene crew and stat wording, vignetteHistory) are prompt-text fixes. I did not check whether Batch Mode or relayed narration builds its prompt without the new SUGGESTED MOVE sentence.
- I did not check the 'Left as they are' item (2) of VOW-CONNECTION-LINK-BY-NAME: `swearToConnection`, the +1 for swearing to a bonded connection, is still looked up by name. I treated it as recorded.
- I did not check whether the Link press's `connectionName` carried by the select can go stale when a card is renamed between the refresh and the press. The consequence is small: the press falls back to a name-only link or 'no-such-connection'.

### FIX13 — fixed rows, `docs/known-issues.md` 382–526

The reader reported it did not finish everything its brief asked (see "Not covered").

Candidates:
- **FIX13.1** PLAN-CLOCK-STUCK-FULL-LOOP-ABORT (src/clocks/payThePriceClocks.js:201) — When two plan clocks fill on one price and the first vignette's card post throws, the second clock is never narrated, never re-armed and stays full. → AD43

Traced and found sound:
- AC01: heldResult.payHeldPrice and movePipeline heldPrice both pass stated only for a miss, so the held-keep and burn/improve paths agree.
- AC04/AC15: movePipeline moveContext.planRequests, burn and improve skeletonRequests, and batch acceptRoundUpgrade via narrationInputFrom all go through withoutHiddenRolls. narrator movePlanRequests rolls them back with withHiddenRolls on a GM.
- AC10: retirePlanClock is called from retireSkeleton, planAsAnother, the deleted-pages path (secrets.js 1813 and 1846) and, via connection.js 699, retireSkeleton for a severed connection.
- AC20: tierHasDetail is the one check used by both persistGenerativeTier and the scene-end migration path.
- AC08 inside narrateClockAdvancement: the finally block covers the X-Card, no-key, empty-reply and rate-limit exits. rearmClock decides inside the clock write queue.
- AC05/AC06: burnMomentum and improveResult both build upgradedOracleSeeds. They carry the standing price and skeletonRequests alike.

Decision rows (the reader's):
- src/entities/nameMatch.js:89 misspelledWord still merges two names that are the same letters rearranged and share a skeleton, such as Valen and Velan, or Soren and Seron. AC17 says 'the same letters in another order' is deliberate, but two real names differing by a vowel swap are merged, and I found no decisions.md row for that trade-off.
- src/world/secrets.js:2007 revealSkeletonNow does not check truthRevealed or truthWithheldBy. A second press, or a press on an X-Card-withheld plan, posts the Revealed card again and files the lore again. This may be deliberate as the GM's override, but nothing records it, and I did not check whether the panel hides the button.

Not covered:
- AC02/AC03 stated-miss paths for Sojourn and the resist rolls
- AC09, AC11, AC12 and AC13 plan identity paths
- AC14 forced vow swear paths
- AC18/AC19 Batch Mode connection choice
- A01-A03 round receipts beyond reading acceptRoundUpgrade and keepUpgradeReceipt
- the rows from ID VOW-DEEPEN-BONDED-MARKS-TRACK and the harness rows (known-issues lines 382-388) were read but not traced in source
- about 29 tool calls used, so the slice was not read exhaustively

### FIX14 — fixed rows, `docs/known-issues.md` 527–562

The reader reported it did not finish everything its brief asked (see "Not covered").

Candidates:
- **FIX14.1** ENTITY-AND-ART-FOLDERS-FOUND-BY-NAME (src/entities/folder.js:72) — AC48 stamped and found the World Journal folder by flag, but the Starforged Entities folder and the Art Cache folder are still found only by their names. A GM who renames either one gets a second, empty folder. → AD23

Traced and found sound:
- AC55 persistResolution: STORE_OWNED_FIELDS now includes crewSupply, deletedChatMessages and sessionPerspective. No other campaignState field has a writer outside the pipeline and is missing from the list. sceneBegan is covered by SCENE_FIELDS in mergeSceneLedgers.
- AC31 match line: the burn, improve and sojourn-upgrade rewriters all call struckMatchLine (burnMomentum.js:1007, improveResult.js:515, sojournNeed.js:654).
- AC56 regenerationClaim: stale claims, a claim by this user with none in flight, another GM's claim, release by token and the keep-spent path all behave as the row says.
- AC21/AC43 threats: findThreatPageVariant follows mergedInto on both the exact and the variant rung. recordThreat writes mergedInto:null only on the detected or explicit path, as documented.
- AC38 plan pin: the clock vignette (narrator.js:5600) and the oracle follow-up (narrator.js:4861) both pass planIds.
- Settings-panel and entity-panel campaignState writes (private lines, safety sync, set current location, undismiss) read and write on serialiseCampaignStateWrite, so no stale whole-object write.
- AC24 siteId: listProgressTracks carries siteId (progressTracks.js:1354). The movePipeline arrival and index.js:2578 both use track.siteId.

Not covered:
- AC25/AC54 ship integrity and cursed: only skimmed ship.js, with no sibling-path check of the native sheet roll or the asset createItem hook.
- AC28 suffer picker, AC30 sojourn prices, AC33-AC37 plan and X-Card rewind, AC49-AC53 sites and course card, AC26 sector rollback: not traced.
- AC23 vow card, AC46 fight-vow link: only the fight payoff in index.js was checked. The start-of-fight card still prints the linkedVowName snapshot (index.js:8805), but the track was linked a moment earlier, so I did not report it.

### FIX15 — fixed rows, `docs/known-issues.md` 563–598

The reader reported it did not finish everything its brief asked (see "Not covered").

Traced and found sound:
- AC62 token-drag payload: both the Batch Mode path (src/batch/driver.js:2421 forcedFromFlags via checkedTokenDragCourse) and free-flow (src/index.js:1094) read the payload checked. driver.js:1321 passes reading.forced raw, but that object only comes from forcedFromFlags.
- AC70 sector stub perspective: generateNarratorStubs uses sessionPerspectiveOf(stored). The only caller (src/sectors/sectorPanel.js:407) passes a settings object with the `perspective` key it reads. Every resolveNarrationPerspective call site (narrator.js 5204 and 9062, narratorPrompt.js 2566, galleyVignette.js 646, sectorGenerator.js 760) passes sessionPerspective.
- AC65 entity detail removal: entityPanel.js:1518 reports `entity_detail_removed` after the write lands. The row exists in snapshotEvents.js:78 and registry.js:300 reports it too.
- AC76: every bond/item delete in actorBridge.js (lines 2097, 2150, 2215) passes suppressLog inside moduleWriteOn. No bare item.delete() or deleteEmbeddedDocuments of items remains in src/.
- AC77: sharedSupply.js writes crew supply only through writeSheetSupply (lines 243 and 284). The other system.supply.value write, actorBridge.js:838, is the module's own move path.
- AC68 / AC64: allowNoMove is `!pacingResult.forced && !pacingResult.pacingDisabled` in free-flow (index.js:1241) and `!readAs?.move && !pacing?.pacingDisabled` in Batch Mode (movePipeline.js:794), so they agree.
- AC73: no stripMarkup call remains in src/ outside audio/segments.js. Every narrator-prose card sink goes through proseToHtml; the private reflection card (publish.js:376) is player-authored text.
- AC78: the `!oracle` command's single consult site (index.js:5364) goes through consultedOdds. The clocks.js rollYesNo calls use the clock's own advanceOdds and are not oracle questions.

Not covered:
- Rows AC59, AC60, AC63, AC67, AC69, AC71, AC72, AC74, AC75, AC79, AC80, AC82, AC83 and the D-rows were not traced to their sibling paths. I ran out of budget, with about 36 tool calls used.
- AC75: only the callers of partyBlocksAtTable were checked. getActiveCharacter(campaignState) with no actor id remains at narrator.js:4089 (the campaign recap) and :5466 (the session-vignette fallback when actorIds is not an array). Both look deliberate but were not traced to a reachable wrong-PC case.
- AC83: only a grep for unescaped `${x.name}` interpolations was run. The hits I opened (clocks.js:1037-1056, sufferCard.js:394) are escaped or enumerated prompts. burnImprove and the reversal card builders were not read.
- AC79 and AC80 (Private Channel reopen and failed-send paths), AC59 and AC60 (Pay the Price route Retry, resist-card reopen), and AC67 (Private Lines ordering) were not opened.

### FIX16 — fixed rows, `docs/known-issues.md` 599–715

The reader reported it did not finish everything its brief asked (see "Not covered").

Candidates:
- **FIX16.1** PROGRESS-ROLL-BRIDGE-GATE-IGNORES-IDLE-OVER (src/ui/progressTracks.js:406) — The Progress Roll button on a track decides between the pipeline bridge and a display roll with the old session-active flag, so in a session that is over after four idle hours it posts a pipeline line that the chat gate drops. → AD58

Traced and found sound:
- D10(a)/DELETED-NPC-NAME-REFERENCES: the sidebar delete (connection.js:624 onConnectionActorDeleted -> tearDownDeletedConnection) and the X-Card delete share clearDeletedConnectionReferences. It is gated on isCanonicalGM and clears vows by id, or by name only when no namesake remains.
- VOW-CONNECTION-LINK-BY-NAME: a rename through updateConnection (connection.js:227) and through the sidebar sync (index.js:4095) both call renameVowLinks.
- D13/PRIVATE-REFLECTION: publishToMainChat (publish.js:185) releases its ask in a finally and times out after waitMs. The check refuses on an unreadable verdict, and a local canonical-GM publish runs with requesterId set.
- NATIVE-FULFIL-NO-ENDING-TRACK: sheetRollResolution (index.js:4321) sets endingTrackIds from the roller's own vow by exact name. The typed path (movePipeline.js:1639) and the expedition and scene finishers set them too.
- STARSHIP-ASSET-REMOVED-LOSES-HAND-MARK: createItem and deleteItem both go through onAssetChange (index.js:4532), gated on isCanonicalGM, and pass changedAsset into syncCommandVehicleFlag.

Not covered:
- Rows 599-715 were all read, but only a handful were traced in source, so readInFull is false.
- D11/D12 statedPrice and the refused price cards: typed line vs card button vs Batch Mode were not compared.
- PLAN-PAGE-DELETE-LEAVES-CLOCK: a plan page edited to blank rather than deleted was not checked.
- HELD-RESULT-IDLE-SESSION, ROUND-UPGRADE-STEP-AT-SESSION-END, WON-FIGHT-REWARD-UPGRADE-NO-RETRY and ANY-SUFFER-SUPPORT-VEHICLE sibling paths were not traced.
- SNAPSHOT-NOTES-TAB-DELETE, BEAT-SHAPE-AFTER-DELETED-CARD, PRIVATE-REFLECTION relay answer on the socket (any client could resolve another's ask id) and VOW-CARD-GENERIC-UNTIL-NAMED were not examined.

### FIX17 — fixed rows, `docs/known-issues.md` 797–942

The reader reported it did not finish everything its brief asked (see "Not covered").

Candidates:
- **FIX17.1** SECTOR-CONNECTION-ID-RETURN-DEAD (src/sectors/sectorGenerator.js:581) — createEntityJournals still returns connectionJournalId, but only the Quench batch reads it, so the field is a producer with no production consumer. → refuted by its checker — The field is kept on purpose and is read. The code comment at src/sectors/sectorGenerator.js:521-523 says the name is "kept for the callers that read it off the result". Those callers are quench.js:1209 and two unit tests that pin it as the return contract: tests/unit/sectorNpcRolls.test.js:36-37 and tests/unit/sectorRecordNamesNoConnection.test.js:62. The id is also used inside the function, at lines 524-549. SECTOR

Traced and found sound:
- XCARD-NPC-DELETE-SKIPS-TEARDOWN: retractNarrationConnections (connection.js:550) calls the shared clearDeletedConnectionReferences after the id is off connectionIds, inside its own try, and the GM-delete hook (668) calls the same function. Both delete paths are covered, and the kept-NPC branch (bonds.marked) skips deletion, so it skips this call correctly.
- RETIRED-PLAN-CLOCK-XCARD-REACTIVATES: the X-Card pause write (narrator.js:3888) calls hiddenPlansInPlayWithout(ids) without keepPlanAbout. That matches its undo, which also passes no keepPlanAbout. The supersede (resultUpgrade.js:1186) and the burn rewind (1255) pass keepPlanAbout to match their own undo. The paths are consistent.
- WON-FIGHT-CARD-DELETED-NPC and PAYOFF-CARD-DEEPEN-DELETED-NPC: retireFightVowDeepenFor, retirePayoffDeepenStepsFor and retireBondRecommitOffersFor share namesDeletedConnection. A card with a connectionId matches by id and ignores a namesake, and a name-only card goes by name only when no namesake remains. The press handler also checks f.deepenRetired (cardActions.js:2052).
- COURSE-NEW-LABEL-CONTAINS-SETTLEMENT: the expedition arrival (index.js:2576, 2735) and the finish-expedition site reveal (movePipeline.js:1488) call resolveCurrentLocationName without asDestination. They resolve a finished expedition's label, not a new destination, and the row keeps arrival by name unchanged, so this is deliberate.

Not covered:
- Rows 798-800 plan clock and vignette undo internals (worldJournal takenBackFrom, rerunRetiredPlanClock, clocksWithVignetteWritten): only the call sites were read.
- WON-FIGHT-MILESTONE-UPGRADE-NO-RETRY, FIGHT-MILESTONE-STAMP-REFUSED-UPGRADE and the payoff Retry paths.
- ROUND-UPGRADE-STEP-RECOVERED-AT-LOAD and recheckWhenInFlightLapses in driver.js: only the call site was seen.
- VOW-CARD-RENAME-NO-GM and reconcileUnswornVowCards.
- SOJOURN-VOW-OPTION-REMINDER-ONLY and the sojourn.need relay.
- BEAT-SHAPE-SIMULTANEOUS claim and release in a finally.
- STARSHIP-SHEET-CURSED-TOGGLE and withSheetNotes.
- STATED-TARGET-NOT-SHOWN and nameStatedSufferTarget.
- The rows between lines 895 and 927 in prose form.

### FIX18 — fixed rows, `docs/known-issues.md` 943–978

The reader reported it did not finish everything its brief asked (see "Not covered").

Candidates:
- **FIX18.1** PAYOFF-RETRY-DEEPEN-CONNECTION-GONE-LOOP (src/index.js:8421) — A payoff card's Retry of a deepen step whose connection card was deleted never settles: every press posts a fresh Retry card. → refuted by its checker — The deleted-card case is already handled upstream of retryPayoffSteps. When the NPC card is deleted, the canonical GM's deleteActor reference clearing calls retirePayoffDeepenStepsFor (src/moves/cardActions.js:2139-2155). That function stamps `retiredSteps` on every unresolved payoff card whose deepen step names that connection by id. applyPayoffRetry (cardActions.js:2296-2311) filters those steps out before calling 

Traced and found sound:
- PLAN-RELAY-CARRIES-PLAYED-MARK: plansInPlayFor strips playedBy/revealedBy and filters undecided and withheld truths, and the socket ask is answered only by the canonical GM
- BURN-OF-MAKE-A-CONNECTION-DROPS-AGENDA: undoSupersededPlans passes keepPlanAbout to undoNarrationEntries and hiddenPlansInPlayWithout; clocksWhosePlanIsGone uses the same predicate; the X-Card paths (secrets.js:442, retractions.js:315) deliberately omit it because the X-Card deletes the card
- PAYOFF-RETRY-ARRIVAL-PLACE-GONE / VEHICLE-GONE / SUFFER-TARGET-GONE: final is mapped in retryRiderStep and the arrival and suffer cases, and rider track-gone/track-done are final
- applyClockAdvances (clocks step Retry): a missing clock is skipped and returns ok:true, so it does not loop
- ONE-WORD-NAME-NO-CAPITAL-FORM: hasCapitalForm is shared by the resolver's name-part rung, namesOneWordName and shipPosition's two-pass scan
- Not fully traced: the SOJOURN-* rows (959-962, 975-976) and the late-round rows (955, 977-978), because of the call budget

Not covered:
- SOJOURN-HELD-SWEAR-ORDER, SOJOURN-NEED-CARD-VOW-ID-WRITE-REFUSED and SOJOURN-VOW-SWORN-WHILE-ROUND-RESOLVING (sojournSwearTold, heldResult.resolveNeedsOfToldSwear)
- ROUND-CARD-SESSION-ID-AFTER-MINT, XCARD-MISSES-LATE-ROUND-CARD and LATE-ROUND-NOT-IN-LAST-SESSION (narratedLateIntoEarlierSession, driver.roundNarrationState)
- TAKEN-BACK-PLAN-ROLLS-CARD-STAYS: worldJournal.withdrawRollsCards read only by signature, not in full
- SUPERSEDED-REVEAL-LORE-STANDS and PLAN-RESOLVED-NO-MARK: the resolvedBy undo was not traced
- SHEET-IMPACT-NO-GM-ASSET-STALE (ship.js reconcileStarshipAssetConditions)
- EXPEDITION-NEW-LABEL-CONTAINS-SETTLEMENT

### FIX19 — fixed rows, `docs/known-issues.md` 979–1093

The reader reported it did not finish everything its brief asked (see "Not covered").

Candidates:
- **FIX19.1** AID-ALLY-GONE-FIRST-RESOLUTION-MOMENTUM-TO-ROLLER (src/moves/persistResolution.js:109) — On the first resolution of Aid Your Ally, if the named ally was deleted after the move was interpreted, the ally's momentum goes to the roller. The fix covered the choice-card, Retry and upgrade paths but not this one. → AD95

Traced and found sound:
- XCARD withheld truth: formatSkeletonEntry (narratorPrompt.js:3212) leaves the truth out for the unrevealed block and the world snapshot. oracleConsult.js:57 filters withheld plans. secrets.js:189, :1156, :1566 and skeletons.js:517, :562 all test truthWithheldBy.
- The Aid Your Ally upgrade path gives a gone ally's momentum to nobody (payAllyMomentum, resultUpgrade.js:2047). The bonus path also guards it (index.js:3118-3132, allyGone).
- sufferCallBeneficiaryId (sufferDialog.js:367) and the payoff-failure description (index.js:8125-8131) are consistent: a gone beneficiary gives no roller fallback.

Not covered:
- Rows 979-1093 were read only through the table summary, cut to 900 characters per line.
- Not traced: SOJOURN-NO-SWEEP-ON-GM-TAKEOVER (hooks and the two-GM path), PAYOFF-RETRY-* (finality checks), HELD-CARD-WAIT-NOT-CLOSED (burn and improve siblings), LATE-ROUND-NO-LAST-SESSION-RECORD (mint and session-end paths), XCARD-USED-NPC-AGENDA-DELETED, SUPERSEDE-UNLINKS-EARLIER-PLAN.
- XCARD-REVEAL-REREVEAL-NO-LORE: checked the narrator prompt, oracle consult and secrets readers of truthWithheldBy. They filter correctly. Not traced: whether the Private Channel's story builder (story.canon) leaves out a withheld plan.
- EXPEDITION-JOURNEY-WORDS-*, SHIP-SEED-*: only grepped for the call sites of journeyWords. Not traced for siblings such as Batch Mode or relayed moves.

### FIX20 — fixed rows, `docs/known-issues.md` 1094–1121

The reader reported it did not finish everything its brief asked (see "Not covered").

Candidates:
- **FIX20.1** AID-ALLY-GONE-FIRST-HIT-MOMENTUM-TO-ROLLER (src/moves/persistResolution.js:109) — An Aid Your Ally hit whose ally is deleted between the roll and the write still gives the hit's momentum to the roller. The Burn, Improve and next-bonus paths were fixed to give it to nobody. → AD95

Traced and found sound:
- WON-FIGHT-REWARD-DELETED-VOW-SOLE-OPEN: applyWonFightPayoff and payWonFightDifference both go through wonFightRewardCopies. The Battle-lost-then-upgraded branch and the retry 'reward' step also refuse another vow's reward when the id-linked vow is gone.
- UPGRADE-ALLY-GONE next-move bonus and ALLY-COMBAT-POSITION: both applyOutcomeEffects branches use the same allyGone test and push a not-applied line, and momentum uses payAllyMomentum. These are consistent across Burn and Improve.
- The payoff Retry (retryPayoffSteps) returns VOW_GONE as final for a reward step with no copies, so it does not loop.

Not covered:
- ATTEMPT-FULFIL-NO-ID-CARD siblings (cardActions.js applyAttemptFulfilVow, and victory cards from non-Battle sources)
- SOJOURN-OATH and SOJOURN-NEED-CARD ordering (resultUpgradeSettled) and the relayed-pick queue budget
- The LATE-ROUND and CATCHUP-MEMOISED narrator-memory fixes
- RESOLVER-AMBIGUOUS-PREFIX and EXPEDITION-FINISH-JOURNEY-WORDS-SITE: the reveal and arrival siblings
- The rows at 1094-1096 (accepted) and 1121 (a maintainer decision), skipped on purpose

## Third pass — a narrower re-read of the narrator-context and session-record flow maps

### FLW21 — flow map `docs/flows/narrator-context-flow.md` 21–250

Candidates:
- **FLW21.1** ROUND-UPGRADE-ENTRY-CARDS-UNREAD (src/batch/driver.js:1705) — A Batch Mode round entry replaced by a Burn Momentum or Improve Result is narrated without its open cost choice. The narration is not told THE COST IS THE PLAYER'S CHOICE, so it can spend the cost before the card asks. → AD12

Traced and found sound:
- Perspective chain: beginSession writes sessionPerspective (lifecycle.js:86-87) -> mintSession clears it (:444) -> SESSION_MINT_FIELDS is persisted by the Begin paths (index.js:10995, sessionLifecycleDialogs.js:493, campaignStart.js:50) -> sessionPerspectiveOf is read by the narrator, galley, spotlight and sector stubs. resolveNarrationPerspective makes two or more acting PCs third person, as the map says.
- narrateRound: roundCharacters are built by entry actorId with the isPlayerCharacterActor filter, so a deleted PC gets no block. buildPartyContext filters by actor id and names acting PCs by their current sheet name.
- Batch round narration guard: narrationStillOurs and the finally in driver.js:1951-1959 release the lock correctly, and a superseded or dropped page does not write.
- partyBlocksFor, partyBlocksAtTable and collectGalleyParticipants filter by PC and by who is at the table. narrateSessionVignette, narrateClockAdvancement and narrateIncitingIncident all use that split, as the map claims.
- Oracle follow-up routing: requestOracleNarration goes to the keyed GM relay, else a local key, else a skip. narrateOracleFollowupOnGm checks the author, requires a raw oracle card and narrates once. The speaker must be a PC the author owns. forgetOracleResultUnderXCard avoids relay self-deadlock on the canonical GM.
- Free-flow narrateResolution calls movePlanRequests, which applies settlePriceChoice, withCardsAnswered and withHiddenRolls, so move, held keep and burn/improve narrations get the cards-answered state.

Decision rows (the reader's):
- src/moves/heldResult.js:255 narrates a kept held result with speakerActorId: held.speakerActorId ?? null, while its price is paid for flagsOf(message).actorId ?? held.speakerActorId (line 238). movePipeline.js:1953 stores speakerActorId ?? null, and rollerFor falls back to the first PC when it is null. The two differ only on the first-PC fallback path, which decisions.md 'Multiplayer attribution' appears to cover; nothing records that the narration shares that fallback.

Not covered:
- map stale: none found. Every named producer and consumer in lines 21-250 exists with the described shape.
- Not traced end to end: obligationsFor/formatObligationsBlock line contents (the TELL, NOT YET and NOT SO tags), stakesPromiseKnowledge, MISS_LANDS, resultUpgrade.priceChoiceStatus internals, and the post-narration capture and tier pass in runRoundNarrationPasses.
- Not traced: the exact entry shape decideUpgrade stores. I confirmed only that narrateRound reads e.rolled.narrationInput, and I assumed decideUpgrade replaces it with the narrationInput that acceptRoundUpgrade built.
- Not traced: Retry-of-failed-step paths and relayed player-client entry paths beyond the oracle relay. Only sheet-roll (index.js:4417), held keep and held upgrade were read for how narrateResolution is called.
- Not covered: how an entry that is not a move (a plain narrative action with no roll) is handled by withCardsAnswered. The map says it is skipped when kind !== 'move', and the code matches.

### FLW22 — flow map `docs/flows/narrator-context-flow.md` 251–480

Traced and found sound:
- Relay: relayNarratorSidecar (narrator.js:7862) sends sceneId, narrationId, planRequests, oracleCardId, bookend, cutaway, mode, ground and forced; applyRelayedNarratorSidecar (7964) re-normalises, drops reveals, keeps only plans answering its own requests, drops the sidecar when the scene ended or the narration was X-Carded, and calls ensureCurrentScene before applying. This matches the map.
- Private Lines: syncSafetyToCampaignState, relayPrivateLinesToGm and applyPrivateLinesSync key the entry on ctx.requesterId and store the trimmed form. onCampaignStateWritten and restoreOwnPrivateLines write through serialiseCampaignStateWrite, whose refuseIfStale blocks stale pages. onSafetyListsWritten is canonical-GM-only. Both compare against the stored form, so the heal cannot loop.
- Plans relay: requestPlansInPlay and registerPlansInPlaySocket (secrets.js:178-269) ask the canonical GM, which filters to decided plans without truthWithheldBy and strips rolls and provenance. The wait is 4 s, timer and waiting-map entry are cleared in finally, and a player client reads no plan (secretPages returns [] for non-GMs). The GM-client path in buildPrivateChannelStory (narrator.js:1498) is covered by formatUnrevealedBlock with sidecar:false, which keeps decided plans only and renders a withheld truth as 'not part of this story'.
- Closing cutaway: endedFrame is captured before endScene (sessionLifecycleDialogs.js:1075). composeClosingScene runs only when sessionVignetteWillRun is true. chooseClosingSubject excludes present people and the last closing's subject, which lastClosingShown reads from builtFrom by ref with a vignetteNpc fallback. The card sets vignetteKind 'npc_end' and builtFrom. The closing's scene is ended after its card is posted, even when the narration threw.
- Begin: the spotlightRoll d100 crosses the socket as a number and cleanD100 re-cleans it on the GM. startSpotlight runs on every branch (clock card, no clock card, clock-roll failure). Clock vignettes and the opening both wait on it, bounded. A narration that is due but not written posts postSpotlightUnwrittenCard and ends the cutaway's own scene only if none was open. Momentum is paid once, through applyMomentumToAllPlayers.
- Native sheet rolls: nativeRollNarratesHere gives the keyed canonical GM, else the roller's own client. toRound goes through isCanonicalGM and takeSheetRoll. keptFirst is awaited before narrateResolution. rolledByPlayerCharacter uses isPlayerCharacterActor, so NPC cards are excluded. The speaker is resolved from the chat message, not from game.user.character.
- getLastStoryNarration excludes sessionVignetteCard and clockVignetteCard and uses inNarratorMemory. ringEntryText heads spotlight_begin and npc_end entries as cutaways. recordedStop skips cause:'cutaway' scenes and filters PCs out of present and remote.
- Capture gates: runPostNarrationPasses, runRoundNarrationPasses and scheduleNarrationCapture check game.user.isGM, not isCanonicalGM, as AA34 says. registerPublishedReflectionHook is canonical-GM-gated and stamps the card's narrationId.

Decision rows (the reader's):
- src/private-channel/publish.js:359 / src/private-channel/context.js: the Private Channel narrator is shown decided hidden plans (truth, wants, knows, clues), and a player-published reflection is posted as a public canon card. The publish check (publish.js:346) tests the text only against Private Lines, never against plan truths. A player could publish a reflection that states an unrevealed plan truth. decisions.md:3400 records that the channel reads plans under a never-state-outright rule, but I found no row that accepts publishing as a reveal path.
- src/ui/settingsPanel.js:1090 onCampaignStateWritten has no pageIsStale check of its own, unlike onSafetyListsWritten (1148). Its whole-object write is stopped by serialiseCampaignStateWrite's refuseIfStale, so this is safe today but depends on that guard.

Not covered:
- map stale: line 264 says whereLastSessionStopped is 'made once, by composeOpeningScene'. galleyVignette.openingCarry (galleyVignette.js:626) also calls it, once per Begin for the clock vignettes' carry. Both reads are pure and give the same record, so this is no defect.
- map stale: line 412 says capture 'does not run off the canonical GM'. The code gates on game.user.isGM (narrator.js:2897, 2525, 6375), a deliberate AA34 choice that the map's own later sentence describes. Only the first sentence is loose.
- map stale: line 390 says the move narration's unshown spotlight seed for 'begin_a_session' is removed. I did not trace buildOracleSeeds begin_a_session.
- Not opened, for lack of budget: the sceneRecords.js weighting (bonded 3, dangerous 2, threat 2, else 1), stopPronouns, sessionCarry, cutawayPlaceOf, the recordSeed 'ref' for settlement subjects (whether shownLast matches places by ref or falls to name), and the Batch Mode driver's takeSheetRoll and held-sheet-roll reload path (sheetRollOf).
- Not covered: the remainder of applySidecarSideData after line 8600 (frame merge, bookend and cutaway handling, relayed:true branches). The relayed bookend and cutaway flags are forwarded, but I did not confirm every consumer of them.

### FLW23 — flow map `docs/flows/narrator-context-flow.md` 481–710

Candidates:
- **FLW23.1** SHIP-POSITION-WRITE-NOT-XCARD-GUARDED (src/narration/narrator.js:9518) — The ship-position write a narration's sidecar makes has no X-Card check, unlike every other capture write the map lists. A card played around the card's post can leave the removed destination as SHIP POSITION. → AD89

Traced and found sound:
- suppressScene -> removeXCardedNarration -> applyXCardToNarratorMemory in one chained write, then finishXCardRemoval. The pause write lands first and each finish step is try/caught, so 'if that part fails the pause is still written' holds (safety.js:193-452).
- applyXCardToNarratorMemory sets xCardedNarrationIds (cap 50, deduped), retractNarrations, dropOracleResultsFor, dropXCardedPremise, inline clock removal and re-arm, and xCardRedirect on every play, as the map says (narrator.js:3855-3895). clocks live only in campaignState (clocks.js readState), so there is no mirror store.
- retractNarrations (ledgers.js:421) does the map's strike/narrated -> blocked move, the `previous` chain for state values and frame, and the relabel of bare table strikes. rememberSessionRetractions / rememberNarratedTruths write the narrationId-bearing lists it reads (retractions.js:567-671).
- mergeSceneLedgers (sceneLifecycle.js:1284) re-applies retractNarrations from the store's xCardedNarrationIds onto a stale working copy and restores the store's frame. A move pipeline's persistResolution therefore cannot resurrect a removed narration's state or frame. xCardActive, xCardPlays, xCardedNarrationIds, xCardRedirect, recentOracles, sessionRetractions, clocks and deletedChatMessages are in STORE_OWNED_FIELDS.
- The relayed sidecar (applyRelayedNarratorSidecar, narrator.js:7964) re-reads the stored campaignState and drops the payload for an ended scene or an X-carded narrationId. A reply with no prose records no fact block (7801-7804), so no un-carded ids are stamped.
- Every narrator entry point checks isXCardActive on entry and calls watchXCard(...).interrupted right after the Claude call, before the sidecar is applied. This covers narrateResolution, narrateRound, interrogateScene, narrateOracleFollowup, the session and clock vignettes, vow swearing, the inciting incident, narratePacedInput and the Private Channel, including the rate-limit retry branches. narrateResolution's retry also files the paused notice.
- Every capture entry point hands narrationId to the routers: runPostNarrationPasses, runRoundNarrationPasses, schedulePacedDetection / schedulePacedTierUpdate, scheduleNarrationCapture and the inciting capture. runDiscoveryDetection and runPacedDetection check isNarrationXCarded on entry and again on reply.
- The bond stamp `bondedByNarrationId` is passed only for known NPCs (entityExtractor 3198, 3593). A created NPC's bond is unstamped, so retractNarrationBondItems cannot delete the bond of a kept, created connection. Created connections go through createdFromNarrationId in retractNarrationConnections.
- Deleted-card memory: rememberDeletedMessage writes the page ring and persistDeletedRecord writes campaignState.deletedChatMessages. chatAsItWas merges both, and flagXCardedCards marks the deleted record in both stores. The ghost record keeps every flag inNarratorMemory reads (narratorCard, sessionId, burnSuperseded, narrationFallback, xCarded, whisper).

Not covered:
- I did not trace the end-to-end hops of undoNarrationEntries and withdrawNarrationDrafts. This covers the restore of rewritten Lore / Threat / Faction / Location entries, the `previous` chains of three, the promoted-detail removal and recordStance. I read only retractNarrationCapture's tier-detail, rename and draft stages.
- I did not verify generatePortrait's gone-entity check, takeBackXCarded's path inside sceneLifecycle's migration writes, or updateThreatSeverity / resolveThreatName / mergeDuplicateThreats (the #354 / #362 / #364 threat clauses).
- I did not open the code behind the map's clause on the session record (`recordNarrationsRemoved`, the summary view, the Session Log page), or the Private Channel publish gates (publish.js:196-303) beyond the grep hits.
- I did not verify propagateRetraction's reach after finishXCardRemoval. It is passed a fresh copy of the stored campaignState, which I did not open.
- I did not grep known-issues.md or decisions.md for the one candidate (tool budget spent).
- Map stale: none found in this range. Every named function exists with the described signature and call site (xCardedNarrationCards, withStruckByUpgrade, applyXCardToNarratorMemory, flagXCardedCards, restoreShipPositionAfterXCard, retractNarrationConnections, retractNarrationBondItems, dropOracleResultsFor, persistDeletedRecord, isNarrationXCarded).

### FLW24 — flow map `docs/flows/narrator-context-flow.md` 711–940

The reader reported it did not finish everything its brief asked (see "Not covered").

Candidates:
- **FLW24.1** UPGRADE-RETRY-DROPS-VIGNETTE-NARRATION-ID (src/moves/resultUpgrade.js:552) — The GMs' Retry of a refused tension-clock rewind loses the id of the trigger vignette the price fired. A hidden plan's clock that was turned by a later price is then not put back or struck correctly. → not checked — a duplicate: the same defect as PIPE04.1 and FLW11.1 (AD66)
- **FLW24.2** VIGNETTE-STRUCK-BY-OWN-PLAN-PACING (src/clocks/payThePriceClocks.js:90) — A hidden plan clock's trigger vignette can be struck as 'rewound' straight after it posts. The cause is that its own sidecar paced the clock back to empty, and the post-window check reads that as a rewind. → AD08

Traced and found sound:
- X-Card redirect clear: registerXCardRedirectHook (narrator.js:4003) skips fallback, publishedReflection, sceneResponse and xCarded cards, and clears on the campaignState write chain. The scene-answer card sets sceneResponse (narrator.js:7144), so it is excluded.
- supersedeOriginalNarration (burnMomentum.js:932) flags the card, then retractSupersededNarrations (resultUpgrade.js:1081) writes the record, undoes plans and retracts ledger entries by narrationId. It is canonical-GM gated and its failures are caught inside.
- Trigger-vignette strike: supersedeTriggerVignettes finds the card by the clockId flag, session and burnSuperseded, defers an in-flight vignette via noteRewindDuringVignette, and the post site's strikeIfRewoundWhilePosting picks the note up (aside from candidate 2).
- stillTriggered is passed at all three post sites (clocks.js:1227, payThePriceClocks.js:202, sessionLifecycleDialogs.js:595) and checked before the sidecar applies (narrator.js:5662).
- SNAPSHOT_EVENTS rows match the map table. Every row reported in src has a reporter. reportSnapshotEvent is dropped on player clients and marks via a GM write. The 'no' rows are reported or left as rows, as the map says.
- entity_detail_removed: the entityPanel Remove path (entityPanel.js:1518) and the Notes-tab hook (registry.js:284-304, preUpdateActor stamps the options, updateActor reports on the canonical GM) are both wired, and the hook is registered at index.js:11285.
- Round cards never match supersedeOriginalNarration because their resolutionId is '', but burn and improve are closed once the round is narrated (decisions.md:4671 and known-issues A03), so this is deliberate.

Not covered:
- Only part of the range was verified, not every hop; the tool budget ran out.
- The snapshot internals were not checked: resolveWorldSnapshot, diffWorldUnits, the units collected by collectWorldUnits, the cache pre-warm, and the namedSnapshotCauses ordering.
- The narrator system prompt block ordering (splitNarratorSystemPrompt) and the sections [0b] through [2.6] (sceneVow, readSceneVow) were not checked.
- map stale: the table's `oracle_table_rolled` row names `!oracle` as its site, but no reportSnapshotEvent('oracle_table_rolled') call exists. It is a no-snapshot row, so it has no effect.
- map stale: `threat_recorded` is listed under `routeWorldJournalResults`, which is right, but the report is made only when the recorded threat reaches significant salience, and the code also calls planSignificantThreat. This agrees with the map's parenthetical.
- Not verified: whether recordThreat returns a truthy value when it re-records an existing threat. If it does, threat_recorded is re-reported and planSignificantThreat is re-run on every narration that repeats the threat.

### FLW25 — flow map `docs/flows/narrator-context-flow.md` 941–1170

The reader reported it did not finish everything its brief asked (see "Not covered").

Candidates:
- **FLW25.1** NAMEDBYROLE-UNESCAPED-REGEXP (src/world/storyPeople.js:67) — A pending draft whose name has a regex metacharacter makes the role test throw, and every later pending draft is dropped from who-vow DECIDE NOW's list of people met. → AD26
- **FLW25.2** QUIET-THREAD-READS-LIVE-CHAT-ONLY (src/narration/narrator.js:3368) — The thread-gone-quiet count reads only live chat, so a GM deleting or clearing narration cards makes plans look quieter than they are. → AD44

Traced and found sound:
- Beat shape: postNarrationCard, postRoundNarrationCard and postPacedNarrativeCard stamp `beatShape` through beatShapeFlag. DELETED_RECORD_FLAGS keeps it on a deleted card's stored record. lastBeatShapeId reads chatAsItWas, and the live claim set (narrateWithBeatClaim) covers all three narrators.
- Plan requests: buildNarratorExtras sets extras.planRequests (up to 24) and extras.decideNowRequests (the first PLANS_PER_SIDECAR). decideNowIds and formatUnrevealedBlock read decideNowRequests. applyPlanSideData files every request, with rolls alone for those past the first four.
- Unanswered requests: the empty-reply, error, X-Card-pause and fallback exits in narrateResolution and narrateRound each call fileUnansweredPlanRequests or filePausedPlanRequests, guarded by sideDataApplied. applyNarratorSidecar does not record a no-prose fact block, so no request is filed twice.
- Relay: a non-canonical client sends planRequests through relayNarratorSidecar. applyRelayedNarratorSidecar re-normalises them, keeps only plans whose id matches a request ref, clears reveals, and checks the scene and the X-Card list. With fact continuity off it files the requests with rolls alone.
- Name changes: every narrator call goes through callNarratorAPI, which runs withNameChangesNoted. A user message that already carries the heading is left alone.
- readPinnedChronicle uses getPlayerActors and the character, so the NPC exclusion holds. A player client's listSkeletons sees no plans, because the Secrets journal is GM-only.

Not covered:
- Not verified hop by hop: skeletons.js selectRelevantSkeletons, quietestPlan and planInPlay, strangersOfWhoPlans, the world-snapshot IN PLAY path, formatSnapshotPlan, the vow-flow and R3 sceneVow ladder, scene-ledger shedding ([6.5]), the [6.4] nameChanges producers (factContinuity/nameChanges.js), and the oracle-seed upgrade hops earlier in the map. I did not reach lines 941-960's burn and improve upgradedOracleSeeds path. readInFull is false because I used about 28 calls on targeted reads and not the full budget.
- map stale: none found in the range read. The map says the closing-offer-line handling is in `beatVariety`, and the code does it in the same function (splitOfferLine), which matches.
- Possible but unproven: applyNarratorSidecar's first attempt sets sideDataApplied = true before postNarrationCard and runPostNarrationPasses (narrator.js:1891). If a rate-limit error then escapes into the catch, the retry applies the sidecar a second time. I could not show runPostNarrationPasses throwing a rate-limit error, so I dropped it.

### FLW26 — flow map `docs/flows/narrator-context-flow.md` 1171–1400

Candidates:
- **FLW26.1** BATCH-ROUND-PICK-NEVER-TOLD (src/moves/sufferCard.js:231-237 and :847; src/narration/narrator.js:2764) — A cost the player picks after a Batch Mode round has been narrated is never stamped pickedAfterNarration, so no later narration tells it. This is the exact bug CHOSEN-COST-NEVER-TOLD was meant to fix, left in place on the round path. → AD13
- **FLW26.2** SUFFER-FOLLOWUP-CARD-DROPS-RESOLUTIONID (src/moves/sufferCard.js:859-862) — The follow-up picker card for a needs-any, needs-amount, which-companion or which-vehicle choice is posted without the resolutionId, so the cost the player finally chooses on it is never marked as chosen after narration. → AD36

Traced and found sound:
- Rolling summary relay (SUMMARY-KEYLESS-GM): registerRollingSummaryRefreshHook -> summaryFallsToThisClient (author, key, GM connected, no keyed GM) -> getRollingSessionSummary({relay}) -> relaySessionSummary -> gmRelay 'narrator.summary' -> applyRelayedSessionSummary. It re-hashes the span (summarySourceThrough), refuses stale and keyed-GM cases and bounds the payload, as the map says.
- Ring and scene ring: getRecentNarrationContext, ringSceneOf and sceneRingText read sessionNarratorCards, which uses inNarratorMemory and so excludes narrationFallback, xCarded, burnSuperseded and whispers, matching the map. registerSceneStampHook stamps sceneId on every narratorCard at preCreate on whichever client creates it.
- choicesChosenSince / markChosenCostsTold wiring in narrateResolution (1779, 1894, 1951), narrateRound (2378, 2466), narratePacedInput (6119, 6184, 6226) and the oracle follow-up (toldCardId, 4923, 4939). All stamp only after the card posts. The round `except` ids use input.resolutionId, which narrationInputFrom sets, and a round upgrade sets it to upgradeOf.
- addSceneFrameCast is called on the main path (narrator.js:848) and the Private Channel path (1489). It resolves present and remote names via resolveEntityName with the dismissed list, and extends ids, types, cards and names together, so matchedEntityIds on the card includes the frame cast.
- Move-gate hops: rollMove re-checks checkMove at stage 'roll' (movePipeline.js:1115-1130) with gateOverride honoured, and applies the reroute and gateNote. The Batch driver's refusalFor runs at resolution (driver.js:1283) and again on rolled.refused (1329). The Roll anyway button goes through gmRelay 'notRolled.rollAnyway' to applyNotRolledRollAnyway with gateOverride, which index.js:1219 trusts only from a GM-authored post.
- narrateKeepingObligations wraps every beat narration call named in the map: move, paced, round, oracle follow-up, each with its rate-limit retry. The map's list matches the code.

Decision rows (the reader's):
- src/moves/contracts/obligations.js:1145 markChosenCostsTold gates on `game.user.isGM !== true`, but the map (narrator-context-flow.md ~1362) and its own docstring say the canonical GM stamps. The stamp is made by the narrating client, so there is one emitter and a two-GM table does not double-stamp. A second GM's narration stamps the same narrationId-free value only if that GM narrated. Looks deliberate and is unrecorded.
- src/narration/narrator.js:5780 narrateAndPostVowSwearing calls getActiveCharacter(campaignState, speakerActorId), which falls back to the campaign's first resolved PC when speakerActorId is null. The map (~1257) says a player with no character of their own is narrated as no character, never as the first PC, and fixes this for paced, @scene and oracle. The vow-swearing path is not named, which may be the 'inciting vow is the shared exception' rule. Not recorded in the slice.
- src/record/cards.js:106 registerSceneStampHook reads campaignState.currentSceneId at preCreate time, not at the time the narration began. A narration whose call spans a scene change is stamped into the new scene. Plausibly intended ('the scene it is told in') but unrecorded.

Not covered:
- map stale: the 'Since the switch (issue #384)' paragraph says the pacing classifier and move interpreter are retired. Lines 1189-1300 still describe decidePacing, interpretMove and classifierReadingOf as live, but they were not checked against the reader path (reader.js, readAndRoute.js).
- map stale: narrator-context-flow.md says 'the canonical GM stamps toldBy', but markChosenCostsTold only checks game.user.isGM and runs on the narrating client. A GM's client stamps, a player's client cannot, and the card is told again by the next GM narration.
- Not verified hop by hop for lack of tool budget: the relevanceResolver Phase 1 name-index rules (article, noise-word and shared-name filters, the dismissed-list rename removal AA55); LASTING marking in record/read.js; the X-Card strike behaviour of xCardedNarrationCards; the move interpreter's rules 7 and 10; the predicates in contracts/predicates.js and the table.js rows; narrateLineWithoutMove; the oracleObligationsFor and personViolations details of lines 1384-1400; the Chronicle consumers; and the Retry-of-failed-step entry path to narrateResolution beyond the heldResult and sojournNeed callers.

### FLW27 — flow map `docs/flows/narrator-context-flow.md` 1401–1625

Candidates:
- **FLW27.1** ROUND-FOE-LINE-SKIPPED (src/narration/narrator.js:2378) — A Batch Mode round never tells the narrator that the open fight is not over, so a Strike or Gain Ground entry gets no [foe] line while the same move made alone does. → AD50

Traced and found sound:
- [answered] chain: toldFact filed by applySidecarSideData (narrator.js:8577), fileDiceFact keeps basis 'dice' and the full fact, toldAnswerOf reads it back, diceFactsOf gates it by answeredOwed and lineGoesTo, obligationsFor.decided makes the 'answered' line, answeredViolations checks the frame. The paced, move and round callers all pass it, and a button move correctly passes [].
- chosen-since chain: pickedAfterNarration is stamped in sufferCard.js:847, choicesChosenSince reads it, and markChosenCostsTold is called after the card posts on the move, rate-limit-retry, paced, paced-retry and round paths. The complication path stamps through sufferDialog.js:1042 → card flag oracleNarration.sufferCardId → oracleFollowup.js:137 (relay) or :233 (local) → toldCardId → narrator.js:4923 and :4939.
- [here] and [whereabouts] wiring: buildNarratorExtras sets extras.here and extras.elsewhere for the move, paced, round and (for here) oracle_followup modes. Journey moves are excluded in obligationsFor, and roundLinesOf nulls both for a round with a journey move. The oracle follow-up carries [here] only for a complication at the destination.
- [quote] chain: beatVariety → linesAlreadySaid → extras.saidLines. It is passed as `quotes` to the move, paced and round obligations (roundLinesOf).
- The judged-kinds table in checks.js (JUDGE_KINDS_ASKED, JUDGE_KINDS_THAT_ACT) matches the map's claims. Consistency telemetry rows go through isCanonicalGM and the 'telemetry.consistency' relay (telemetry.js:116-127).
- The still-broken Narrative Review note is held on the GM client that narrated and posted by the card's author (registerStillBrokenNoteHook). It is skipped for fallback and X-carded cards.

Decision rows (the reader's):
- src/narration/obligations.js:1145 (src/moves/contracts/obligations.js:1145): markChosenCostsTold gates on `game.user.isGM`, while its doc comment and the map say the canonical GM stamps `toldBy`. With two GMs, each GM's own narration stamps its own cost cards. The stamp is idempotent, so it looks harmless, but nothing records that this is deliberate.
- src/narration/narrator.js:7591: noteStillBroken holds a narration's breaches on any `isGM` client, not only the canonical GM. The card's author posts the note, so there is one note per narration. This probably follows the AA34 'client that narrated' rule, but it is not recorded as deliberate.

Not covered:
- map stale: narrator-context-flow.md:1513-1516 says fightStandingOf's { label, full } 'rides on the resolution' for [foe], without saying that only narrateResolution does this and rounds do not.
- The map's line 1594 (and the diceFactsOf JSDoc) implies [dice] cut / 'No other fact of the dice gets a line'. The code matches: diceFactsOf returns only answered facts.
- Not verified: the audit-side use of `obligations` in consistencyCheck.js (the ctx.obligations filtering by JUDGE_KINDS_ASKED.audit). Only the table in checks.js was read.
- Not verified: the full bodies of checks.js hereViolations, harmViolations and unsaidViolations, and the beatPersonOf/[person] check. Only their wiring in obligationsFor was read.
- Not verified: the Retry-of-a-failed-step and player-client relay entry paths for narrateResolution, beyond the oracle relay (oracleFollowup.js:127-137) and the in-function rate-limit retries.
- Not verified: burn and improve of a result for [chosen-since] beyond `except: [resolution._id, resolution.upgradeOf]` in narrateResolution. The round passes only entries' resolutionId, with no upgradeOf. I judged this unreachable, since a burn or improve re-narrates as a single move.

### FLW28 — flow map `docs/flows/narrator-context-flow.md` 1626–1848

Candidates:
- **FLW28.1** RELAYED-FRAME-NO-AWAY-GUARD (src/narration/narrator.js:8620) — A player-client narration, relayed to the GM, loses the beat's [here]/[arrival] people. The GM then lets the fact block put people the record has elsewhere into the scene frame's present list. → AD37

Traced and found sound:
- Session mint: world-load `ready` → `noteSessionBeingReplaced` → `serialiseSessionMint(initSessionId)` → `rollSessionIfDue` (keep held results, forced summary, endScene under the closing id, mintSession) → merge of SESSION_MINT_FIELDS only. Matches the map.
- Activity stamp: `registerSessionActivityHook` → `touchSessionActivity` writes its own `sessionActivity` setting, canonical-GM gated, with an in-flight flag released in `finally`. `activityMs` only counts a stamp for the matching session id.
- `keepEveryHeldResult` is canonical-GM gated and runs before the state clone in both `endSessionOnce` and `rollSessionIfDue`. `keepHeldResultsOfClosingSession` merges the store's changes back onto the mint's copy.
- Begin and End are serialised per client (`_beginChain`, `_endChain`). Begin writes only BEGIN_SESSION_FIELDS plus SESSION_MINT_FIELDS onto the latest store. End closes the gate first with `writeOwnedFields`. The once-per-session-id guards (`sessionStartedId`, `sessionEndedId`) are present.
- `getCampaignRecap`: cache keyed on `sourceHash`, re-hashed after the API call, written only by the canonical GM inside `serialiseCampaignStateWrite`, falls back to the stale cache only while it is still current. `sessionStartRecap` returns nothing once a real narrator card exists and for a campaign's first session.
- `liveSceneLedger` / `SCENE_LEDGER_FIELDS` → `extras.sceneLedger` → `withSceneLedger` and `sceneObligationsOf`. It keeps the snapshot's ledger when the store holds another session, as the map says.
- `persistEndedScene` leaves a scene started meanwhile open (END-SCENE-NEXT-SCENE), so the End closing-vignette `endScene` after a Begin does not clobber the new scene.
- `callNarratorAPI`: the max_tokens warning, `recordNarratorRequest` / `recordNarratorResponse`, and the `!narrator debug` card, which is GM-only, whispered, HTML-escaped and with Private Lines redacted.
- The chat gate (index.js:1005) runs only on the canonical GM, which is the only client where `sessionBeingReplaced` is set, so the in-memory flag matches its use.

Not covered:
- map stale: pendingPeople modes. The map lists move, paced, round, oracle-follow-up and @scene, but `PENDING_PEOPLE_MODES` (narrator.js:5218) also holds `clock_advance`.
- map stale: the `!narrator debug` line says the background summary regen is the only one listed, not detailed, which matches `BACKGROUND_LABELS`. The Private Channel not being captured is not re-verified.
- Not verified hop by hop for lack of calls: Batch Mode rollEntry carrying `gateOverride` / `[overridden]` for a Roll-anyway round entry; `roundView.cannotMake` and `roundWindow` rendering; `placeAtTime` and `lastSeenWith` internals; `applySceneFrame` first-pronoun-wins and `sceneForReading` Present/Remote lines; `citedRecap` and `recapText` name rewriting; `summariesOwed` / `lastSessionStory` staleness rules.
- Low-confidence note, not a candidate: `pendingPeopleTold(sceneState ?? campaignState)` reads `dismissedEntities` from the pre-dialog snapshot. `dismissedEntities` is not in SCENE_LEDGER_FIELDS, so a person dismissed during the move confirm dialog could still be listed as 'Not yet on record'.
- `keepHeldResultsOfClosingSession` compares `before` (the cached store object) with `after`. It would miss a keep's change if some writer mutates the cached object in place. I did not verify whether any does.

### FLW29 — flow map `docs/flows/session-record-flow.md` 1–155

Candidates:
- **FLW29.1** RETRIED-ARRIVAL-NOT-ON-THE-RECORD (src/index.js:8499-8520 (retryPayoffStep case "arrival"), compare src/moves/persistResolution.js:155 and src/index.js:2784) — A move's arrival whose first save the world refused is applied by the GM's Retry button, but that path never records place.arrived, so the session record and every view built from it (Session Log, recap, chronicle, summary) never show the crew arriving. → not checked — a duplicate: the same defect as FLW08.1 (AD69), which also covers the missing record
- **FLW29.2** HELD-FORCED-MOVE-LINE-RECORDED-TWICE (src/index.js:1051 (recordLine) before the lock claim at 1139-1156; replay at src/index.js:1398 and 2202) — A card button's forced move that is held because another move holds the lock is put on the record as a `line` when first seen and again when the drain replays it through onMessage, so one press yields two line events for one message id. → AD114
- **FLW29.3** CHOICE-RES-READ-AFTER-HANDLER (src/multiplayer/gmRelay.js:445-449 and 558-565) — The pressed button's label is read before the handler runs, but the card's resolutionId that ties the choice to its move is read after it, so a handler that deletes or rewrites its card leaves the choice with no res and it falls onto a table beat. → refuted by its checker — The code order is as described, but no real handler removes the card or drops its resolutionId flag. The handlers I grepped in src/moves, src/session and src/entities do not delete chat messages. The only delete in src/moves is combatTracker.js:143, which deletes a Combat, not a message. cardActions.js and sufferCard.js write to their cards with dotted-path `message.update({ [`flags.${MODULE_ID}.thresholdTaken`]: ...

Traced and found sound:
- recordEvent -> buildEvent -> queueEvents -> flush -> appendRecordEvents: events are dropped per row fields and refs, the page is get-or-create by session, seq is monotonic per client, and the write goes out as one dotted update with the recordWrite option. Matches the map.
- Co-GM relay: recordEvent relays 'record.append', and applyRecordAppendFromRelay requires requesterIsGM and rebuilds each event against its row. Matches the map.
- move.resolved on free flow and rounds: emitted once from rollAndApply after postMoveResult returns a message, carrying ref.res and ref.round. A refused card records nothing. Matches the map.
- Batch Mode round line: recorded in driver.js:1174 only when the entry's roll has not begun, so a resumed round does not re-record it. Matches the map.
- sheetWatch: pre-hook stamps on every client, only the canonical GM records, and cause is read from the options with a mirror/module/sheet fallback. Matches the map. NPC cards are excluded by isPlayerCharacterActor.
- The ledger and tracks hops hold: persistResolution records ledger changes and arrival only after the save lands. clocks.js writeState works on deep clones, so its before/after diff is real. writeTracks diffs the pre- and post-save lists by track id.

Decision rows (the reader's):
- src/record/record.js:147 recordEvent returns false for any non-GM client, so `who.user` on move.resolved / move.upgraded (movePipeline.js:1978, burnMomentum.js:769, improveResult.js:393) is always the GM running the relayed handler, not the player who pressed or rolled; only `who.actor` is the roller. Nothing records whether this is intended.
- src/record/record.js:286 recordNarrationsRemoved skips blankRemovedNarrations on a non-canonical GM, while `narration.removed` is relayed. The record's blanking then depends on the X-Card finish running on the canonical GM. I did not confirm that every entry (relay or local press) reaches it only on the canonical GM.
- src/record/record.js:230-231 resumedSessionEvents adds the session to _recordOpen before testing sessionStartedId and the record. A session first seen in a batch before it is begun is never given a `resumed` session.begun later on that client.
- src/ui/progressTracks.js:236-241 writeTracks records track events only if journal.setFlag settles within WORLD_WRITE_WAIT_MS. A save that times out and lands later is never recorded, although the map says 'once its save landed'.

Not covered:
- map stale: the `!at` row says recordPlaceArrival names the place, but `!at` (index.js:9994) calls recordEvent directly and records `how: "command"`. The tableSnapshot.js header says so too; the map text only implies it.
- Not verified: ledgerDiff.js internals (truth.set / truth.struck / frame / truth.confirmed), name.changed writers, connection.developed / bonded / lost call sites, entity.confirmed, fight.offered and the sessionLifecycleDialogs begin/end write order.
- Not verified: read.js beat-joining rules 1-7 (lines 119-155 of the map and beyond) and the views. Only the `line` and `question` cases were read.
- Not verified: heldResult.js keepHeldResult move.kept on every keep path (the roller's next line, idle rollover, Batch Mode).

### FLW30 — flow map `docs/flows/session-record-flow.md` 156–310

The reader reported it did not finish everything its brief asked (see "Not covered").

Candidates:
- **FLW30.1** RELAY-SUMMARY-PLAYER-CANNOT-READ-RECORD (src/narration/narrator.js:4225) — At a table whose GMs hold no Claude key, the keyed player's client may find the session record empty, so it never makes or relays the session summary (STORY SO FAR, LAST SESSION) the map says it does. → dropped by the lead — rests on whether Foundry sends an ownership-NONE journal's pages to a player's client; decisions.md:2509 and :2706 already record that as never checked live
- **FLW30.2** RECAP-BEAT-ID-COLLISION-SHARED-SESSION-NUMBER (src/record/recapView.js:164) — Two sessions that share a session number get the same recap citation ids (sN-k), so one cited sentence can resolve to either session's beat. → AD115

Traced and found sound:
- Summary view validity: summaryState/summarySourceThrough hash the source as read through `through`, so a correction made after `through` makes it stale. Both the GM writer (narrator.js:4275) and the relay handler (4427) re-check the hash before storing.
- applyRelayedSessionSummary is bounded and checked: it refuses keyed GMs, validates the hash format, sanitises cites to numeric ids, re-reads the span, rejects a stale or non-newer view, and calls renderSessionLog on success. The 'narrator.summary' entry exists in GM_ACTIONS (gmRelay.js:206).
- getRollingSessionSummary releases and re-arms correctly: refreshRollingSessionSummary and refreshStaleSummaries clear their memo in finally, and a refresh older than 5 minutes is passed over. Every End a Session path (lifecycle.js:551, dialogs:1095, !scene end) calls it with forceRefresh and self-gates on the key and on isCanonicalGM at store time.
- lastSessionStory/earlierSessionStories: a stale last-session summary yields text '', so an older session pushed with last:false is never returned as LAST SESSION (`.find(s => s.last)`). previousSessionSummaryFor and the world snapshot read it through the one accessor.
- Chronicle scribe chain: registerChronicleScribe (canonical GM) -> scribeArgsFor -> writeChronicleEntry stamps eventId, narrationId and sourceHash -> addChronicleEntry stores them (entrySourceOf) -> retractSuperseded and retractStruck use entryReadsItsBeat and narrationsOfTruths. entryTellsItsBeat is re-checked at the add's turn on the actor's chain, and pinned or player-edited entries are kept.
- !recap session N: handleRecapCommand parses N, sessionCardTarget resolves the current session or the newest session with that number, and sessionCardOf reads only the record. sessionCardMessage escapes names and card content.
- Session Log render: renderSessionLog is gated on canonical GM and runs on the record chain. Its hash covers the read, the story, the page name and the enabled setting. Both the summary writers and a record write trigger it; a name change or removal re-renders every page.
- Record write path: appendRecordEvents does one dotted-key update per page and writeRecordView updates only views.<view>, so a view write cannot clobber concurrent event appends.

Not covered:
- Did not open read.js hop by hop: firstTelling, the Corrections order (removals, strikes, names, cutaways), CORRECTION_KINDS and SPENT_BY.
- Did not open whereabouts.js (lastSeenWith, departedWith, placeAtTime) or nameChanges.js writeNewNames.
- Did not verify the producers of `repair.apply` / `choice` events on the Repair card's resolution, or the unspent / `spendOwedOf` / `tellsSpendDone` chain in phrasing.js.
- Did not trace the entry paths that skip a step (burn, improve, Retry, native sheet roll, Batch Mode round) down to the record writers. I only checked cards.js narrationMode and the createChatMessage hook.
- Did not check recordSettled and onRecordChain ordering.
- Did not read worldJournal.js keepPreRecordSummaries (line 1375) or the world-snapshot memoryUnits consumer in worldSnapshot.js:375.
- Did not read recapView.js collectRecapInputs, standingLines or placeClaims.js, so the 'a state entry never says where a PC is' claim is unverified.
- Did not check narrationsOfTruths in read.js.
- Did not check where Foundry's default ownership for a new JournalEntry is NONE; that is the premise of candidate RELAY-SUMMARY-PLAYER-CANNOT-READ-RECORD.

## The lead's own sweeps

Run over the whole of `src/` at `0fc58c2`, by script or grep, not by a reader:

- **Raw `fetch`** — the only `fetch(` calls in `src/` (outside the Quench file) are inside `src/net/fetchWithTimeout.js`, the wrapper the API, image and audio clients go through.
- **`insertAdjacentHTML`** — 7 sites; each inserts a constant, an escaped string or the module's own rendered markup. (`innerHTML` assignments were left to the readers of each file.)
- **Patterns built from a non-literal** (`new RegExp(` with an interpolated value, 67 sites) — every one whose input is a name or other free text escapes it, except `storyPeople.js:70` (AD26).
- **Relay kinds** — 70 kinds registered; each has a handler and a sender, and no sender names a kind that is not registered.
- **Settings** — 94 registered keys; no key is read that is not registered.
- **Hook names and deprecated calls** — the hook names the module registers and the Foundry calls `rules/foundry-api.md` marks as changed in v13 were grepped; nothing stood out.
- **Help commands against `CHAT_COMMAND_ROUTES`** — every command the help journal's Chat Commands page lists has a route.
- **The version pin** — `CONTENT_VERSION` and the newest help heading are not below the newest tag (v1.8.3).
- **Quench** — 625 names `src/integration/quench.js` takes from its module imports; each is exported by the module it names.
- **Oracle tables** — 143 tables; each covers 1–100 with no gap or overlap, and each is referenced outside its own file.
- **`node scripts/deadscan.mjs`** — clean.

## What this audit did not do

- Nothing was run in live Foundry, against the live Anthropic, OpenRouter or ElevenLabs APIs, or under Quench or Cypress.
- `vendor/foundry-ironsworn` was not checked out, so no claim about the system's own schema or behaviour was checked against its source. The two **(Foundry)** rows say what they assume.
- `src/help/helpJournal.js` was not read as prose (help text accuracy was not audited beyond the command list).
- `src/integration/quench.js` and `src/oracles/tables/*` were checked mechanically only.
- `tests/`, `scripts/`, `test/ci/` and the CI workflows were read only where a reader or checker needed them; they were not audited.
- The second pass's readers of the flow maps and of the fixed rows reported partial coverage of their lens in several sections (each says where under "Not covered"); the fixed-row readers put first the rows that touch stored state, identity, meters and hidden information.
- Candidates were checked by one checker each. A refuted candidate was not checked a second time; a confirmed one was reviewed by the lead.
