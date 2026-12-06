# Bug-audit probes — the fifteenth audit (2026-12-05)

Probe tests from the fifteenth bug audit of `0fc58c2` (`main`, latest tag v1.8.3) — a whole-tree audit after the session record, the contracts gate, the who-vow plans, the long-haul fixes and the other work since the fourteenth audit. The report is `docs/testing/bug-audit-15-2026-12-05.md`: 109 findings AD01–AD109 and 14 decisions.

Each probe asserts the **correct** behaviour, so it fails while its finding is open and passes once the finding is fixed. Tests named `control: …` pass today by design. The files are named `*.probe.js` so `npm test` never collects them.

## Running

All probes:

```bash
npx vitest run --config tests/probes/vitest.probes.config.js
```

Add `tests/probes/<area>/`, or one file, to run part of them (121 files; 164 tests fail as designed, 154 controls pass; every file fails on its finding's own assertion). No probe needs the vendored system data.

The directory names are the audit's reading areas (`idx` is `src/index.js`, `nar` `narrator.js`, `narp` the narrator prompt, `cont` the contracts gate, `rly` the relay handlers, `flw` the flow maps, `fix` the recently fixed rows, `lead` the lead's own sweeps, and so on); the report's coverage appendix lists what each area read.

## When a finding is fixed

Turn its probe into a regression test: move it to `tests/unit/` as a `*.test.js` (fixing its relative imports), or fold its assertions into that module's existing test, then delete the probe here. The test should fail with the fix reverted (`docs/testing/fix-sensitivity.md`). A finding with several probes is fixed when all of them pass.

## Probe → finding

| Probe | Finding | Fails / controls |
|---|---|---|
| `fcb/whereaboutsSharedNameWord.probe.js` | AD01 NAME-WORD-TAKEN-FOR-THE-PERSON | 2 / 2 |
| `extr/personSaidInFiller.probe.js` | AD01 NAME-WORD-TAKEN-FOR-THE-PERSON | 3 / 1 |
| `flw/rosterPersonSeenBySharedWord.probe.js` | AD01 NAME-WORD-TAKEN-FOR-THE-PERSON | 2 / 1 |
| `skel/nameMentionedPossessive.probe.js` | AD02 NAMEMENTIONED-POSSESSIVE-NAME-NEVER-MATCHES | 2 / 2 |
| `cont/ownShotAnothersVerb.probe.js` | AD03 OWNSHOT-READS-ANOTHERS-SHOT | 4 / 2 |
| `narp/echoedQuoteDropsRealLine.probe.js` | AD04 ECHOED-QUOTE-DROPS-REAL-LINE | 2 / 2 |
| `skel/whoVowRelativePronoun.probe.js` | AD05 WHO-VOW-RELATIVE-PRONOUN-FALSE-POSITIVE | 2 / 2 |
| `flw/worldbuildPromptsNoSafety.probe.js` | AD06 WORLDBUILD-PROMPTS-NO-SAFETY | 2 / 1 |
| `flw/factionAttitudeUnknownOverwrites.probe.js` | AD07 FACTION-ATTITUDE-UNKNOWN-OVERWRITES | 3 / 1 |
| `flw/vignetteStruckByOwnPlanPacing.probe.js` | AD08 VIGNETTE-STRUCK-BY-OWN-PLAN-PACING | 1 / 1 |
| `batch/roundSubmitDropsCardMove.probe.js` | AD09 ROUND-SUBMIT-DROPS-CARD-MOVE | 1 / 2 |
| `flw/batchRoundDropsVowPlanOwed.probe.js` | AD10 BATCH-ROUND-DROPS-VOW-PLAN-OWED | 2 / 1 |
| `flw/batchFightWinLosesFightServes.probe.js` | AD11 BATCH-FIGHT-WIN-LOSES-FIGHTSERVES | 2 / 1 |
| `flw/roundUpgradeEntryCardsUnread.probe.js` | AD12 ROUND-UPGRADE-ENTRY-CARDS-UNREAD | 2 / 2 |
| `movx/combatDocOrphanedByPanelEnd.probe.js` | AD13 COMBAT-DOC-ORPHANED-BY-PANEL-END | 2 / 2 |
| `cont/repairZeroSpendBurnsPoints.probe.js` | AD14 REPAIR-ZERO-SPEND-BURNS-POINTS | 2 / 1 |
| `extr/personSaidInPunctuation.probe.js` | AD15 PERSON-SAID-IN-NAME-NOT-NORMALISED | 3 / 1 |
| `cont/stateNamedInGenericWord.probe.js` | AD16 STATE-NAMEDIN-GENERIC-WORD | 2 / 2 |
| `cont/notAtAPcNamesakeNpc.probe.js` | AD17 NOT-AT-A-PC-FIRSTNAME-NPC | 2 / 2 |
| `skel/sameQuestionSubstring.probe.js` | AD18 SAMEQUESTION-SUBSTRING-MERGES-DISTINCT-MYSTERIES | 2 / 1 |
| `sect/siteKindRungSubstring.probe.js` | AD19 SITE-KIND-RUNG-SUBSTRING | 3 / 2 |
| `ents/shipHistoryTrailingNumberName.probe.js` | AD20 SHIP-HISTORY-TRAILING-NUMBER-NAME | 1 / 2 |
| `wj/factionPageRenameFlagOverwrite.probe.js` | AD21 FACTION-PAGE-RENAME-FLAG-OVERWRITE | 1 / 1 |
| `fix/entitiesFolderFoundByStamp.probe.js` | AD22 ENTITY-AND-ART-FOLDERS-FOUND-BY-NAME | 1 / 2 |
| `fix/sheetMissRecommitOfferById.probe.js` | AD23 SHEET-MISS-RECOMMIT-OFFER-BY-NAME-NOT-GATED-ID | 1 / 1 |
| `fcb/xcardRenameChainRevert.probe.js` | AD24 XCARD-RENAME-CHAIN-REVERT | 1 / 1 |
| `lead/roleTestThrowsOnBracketedName.probe.js` | AD25 STORY-PEOPLE-ROLE-REGEX-UNESCAPED | 2 / 2 |
| `flw/namedByRoleUnescapedRegexp.probe.js` | AD25 STORY-PEOPLE-ROLE-REGEX-UNESCAPED | 2 / 2 |
| `flw/factionAttitudeFreeText.probe.js` | AD26 FACTION-ATTITUDE-FREE-TEXT | 2 / 1 |
| `cont/unsaidQuoteSplit.probe.js` | AD27 UNSAID-QUOTE-SPLIT-BEFORE-BLANK | 2 / 3 |
| `narp/decideNowIdsVsVowEnding.probe.js` | AD28 DECIDE-NOW-IDS-VS-BLOCK-VOW-ENDING-MISMATCH | 1 / 2 |
| `narp/vowEndingPlanTrimmed.probe.js` | AD29 VOW-ENDING-PLAN-TRIMMED-BY-BUDGET | 1 / 1 |
| `fcb/meterClaimYouWordDropsNpcFact.probe.js` | AD30 METER-CLAIM-YOU-WORD-DROPS-NPC-FACT | 2 / 1 |
| `fcb/auditTruncatedSalvage.probe.js` | AD31 AUDIT-TRUNC-NO-SALVAGE | 1 / 1 |
| `read/rollNullReplyFallbackLabel.probe.js` | AD32 ROLL-NULL-REPLY-FALLBACK-FACE-DANGER | 1 / 1 |
| `sess/privateCurrentLineTwice.probe.js` | AD33 PRIVATE-CURRENT-LINE-SENT-TWICE | 1 / 1 |
| `fix/answeredOwedCutaway.probe.js` | AD34 ANSWERED-OWED-MET-BY-A-CUTAWAY-FRAME | 1 / 1 |
| `nar/noKeyExitFilesNoPlanRequests.probe.js` | AD35 NO-KEY-EXIT-FILES-NO-PLAN-REQUESTS | 1 / 2 |
| `flw/oracleFollowupXCardPlanRequests.probe.js` | AD36 ORACLE-FOLLOWUP-XCARD-INTERRUPT-DROPS-PLAN-REQUESTS | 1 / 2 |
| `nar/relayedPlanRequestsDroppedOnSceneTurn.probe.js` | AD37 RELAYED-PLAN-REQUESTS-DROPPED-ON-SCENE-TURN | 1 / 1 |
| `flw/relayedSidecarSceneMismatchPlanRequests.probe.js` | AD37 RELAYED-PLAN-REQUESTS-DROPPED-ON-SCENE-TURN | 1 / 1 |
| `skel/tableViewStaleOnJournalDelete.probe.js` | AD38 TABLE-VIEW-STALE-ON-JOURNAL-DELETE | 1 / 1 |
| `skel/revealNowCardBeforeMark.probe.js` | AD39 REVEAL-NOW-CARD-BEFORE-MARK | 1 / 1 |
| `fix/planClockStuckFullLoopAbort.probe.js` | AD40 PLAN-CLOCK-STUCK-FULL-LOOP-ABORT | 1 / 1 |
| `flw/quietThreadDeletedCard.probe.js` | AD41 QUIET-THREAD-READS-LIVE-CHAT-ONLY | 1 / 1 |
| `flw/batchMilestoneLosesMoveTarget.probe.js` | AD42 BATCH-MILESTONE-LOSES-MOVETARGET | 1 / 1 |
| `batch/roundLineRecordedTwiceOnRetry.probe.js` | AD43 ROUND-LINE-RECORDED-TWICE-ON-RETRY | 1 / 1 |
| `batch/recoveryCloseSkipsModeOff.probe.js` | AD44 RECOVERY-CLOSE-SKIPS-MODE-OFF-AND-HELD-MOVES | 1 / 1 |
| `batch/roundParticipantsSamePcTwice.probe.js` | AD45 ROUND-PARTICIPANTS-SAME-PC-TWICE | 2 / 1 |
| `ui/roundEnterImeSubmit.probe.js` | AD46 ROUND-ENTER-IME-SUBMIT | 1 / 2 |
| `cont/repairDoubleApply.probe.js` | AD47 REPAIR-DOUBLE-APPLY-NO-SPENT-CHECK | 1 / 1 |
| `fix/repairCardSpendNotIdempotent.probe.js` | AD47 REPAIR-DOUBLE-APPLY-NO-SPENT-CHECK | 1 / 1 |
| `flw/actorCombatPositionMirrorNeverCleared.probe.js` | AD48 ACTOR-COMBAT-POSITION-MIRROR-NEVER-CLEARED | 2 / 2 |
| `flw/tdaPositionLeaksFromOtherFight.probe.js` | AD49 TDA-POSITION-LEAKS-FROM-OTHER-FIGHT | 1 / 2 |
| `movx/thresholdStashIgnoresTaken.probe.js` | AD50 THRESHOLD-STASH-IGNORES-TAKEN | 1 / 1 |
| `movx/clockRetryRetired.probe.js` | AD51 CLOCK-RETRY-ADVANCE-IGNORES-RETIRED | 1 / 1 |
| `suff/sufferMultiAnyReopenKeepsPick.probe.js` | AD52 SUFFER-MULTIANY-REOPEN-KEEPS-PICK | 2 / 1 |
| `suff/battleFightOverOnLookupError.probe.js` | AD53 BATTLE-FIGHT-OVER-ON-LOOKUP-ERROR | 1 / 2 |
| `fix/progressRollBridgeIdleOver.probe.js` | AD54 PROGRESS-ROLL-BRIDGE-GATE-IGNORES-IDLE-OVER | 1 / 2 |
| `fix/connectionPickerFullTrack.probe.js` | AD55 CONNECTION-PICKER-OFFERS-FULL-TRACK | 1 / 2 |
| `nar/sidecarAppliedCardPostFails.probe.js` | AD56 SIDECAR-APPLIED-CARD-POST-FAILS | 1 / 1 |
| `nar/oracleFollowupCardPostFailAfterSidecar.probe.js` | AD56 SIDECAR-APPLIED-CARD-POST-FAILS | 1 / 1 |
| `flw/roundCardPostFailFactsOrphaned.probe.js` | AD56 SIDECAR-APPLIED-CARD-POST-FAILS | 1 / 1 |
| `flw/sidecarAppliedThenCardFails.probe.js` | AD56 SIDECAR-APPLIED-CARD-POST-FAILS | 1 / 1 |
| `idx/nativeForgeFailureSilent.probe.js` | AD57 NATIVE-FORGE-FAILURE-SILENT | 1 / 1 |
| `flw/forgeBondFailureSwallowed.probe.js` | AD58 FORGE-PIPELINE-FORGEBOND-FAILURE-SWALLOWED | 1 / 1 |
| `flw/pipelineLegacyLedger.probe.js` | AD59 PIPELINE-LEGACY-IGNORES-LEDGER-WHEN-UNCLAIMED | 1 / 2 |
| `idx/retryLegacyNoCauseAttribution.probe.js` | AD60 RETRY-LEGACY-NO-CAUSE-ATTRIBUTION | 1 / 1 |
| `fix/legacyMarkCauseLostOnCreditedSheetSkip.probe.js` | AD61 LEGACY-MARK-CAUSE-LOST-ON-CREDITED-SHEET-SKIP-OR-REFUSAL | 2 / 1 |
| `pipe/upgradeStepRecordVignetteId.probe.js` | AD62 UPGRADE-STEP-RECORD-DROPS-VIGNETTE-ID | 1 / 1 |
| `flw/upgradeRetryDropsVignetteId.probe.js` | AD62 UPGRADE-STEP-RECORD-DROPS-VIGNETTE-ID | 1 / 1 |
| `rly/recommitClaimLeaksOnThrow.probe.js` | AD63 RECOMMIT-CLAIM-LEAKS-ON-THROW | 2 / 1 |
| `rly/vowRecommitTwinDrift.probe.js` | AD64 VOW-RECOMMIT-TWIN-DRIFT-REPORTED-OK | 1 / 1 |
| `flw/arrivalRetryStaleOverwrite.probe.js` | AD65 ARRIVAL-RETRY-STALE-OVERWRITE-NO-RECORD | 2 / 1 |
| `flw/expeditionSiteLinkSilent.probe.js` | AD66 EXPEDITION-SITE-LINK-SILENT | 1 / 1 |
| `char/vowLinkClearHalfWrite.probe.js` | AD67 VOW-LINK-CLEAR-HALF-WRITE | 1 / 1 |
| `char/firstPortraitStoreThrow.probe.js` | AD68 FIRST-PORTRAIT-STORE-THROW-LOSES-IMAGE | 1 / 1 |
| `rec/resumedOpenMarkedBeforeWrite.probe.js` | AD69 RESUMED-OPEN-MARKED-BEFORE-WRITE | 1 / 1 |
| `ents/factionRenameMirrorNeverRetried.probe.js` | AD70 FACTION-RENAME-MIRROR-NEVER-RETRIED | 1 / 1 |
| `idx/shipmapRebuildDeletesBeforeGenerate.probe.js` | AD71 SHIPMAP-REBUILD-DELETES-BEFORE-GENERATE | 1 / 1 |
| `movx/shipmapRebuildDeleteFirst.probe.js` | AD71 SHIPMAP-REBUILD-DELETES-BEFORE-GENERATE | 1 / 1 |
| `batch/staleGmUnknownToLateClient.probe.js` | AD72 STALE-GM-UNKNOWN-TO-LATE-CLIENT | 1 / 1 |
| `ents/connectionUpdateStaleRecord.probe.js` | AD73 CONNECTION-UPDATE-STALE-WHOLE-RECORD | 1 / 1 |
| `ents/updateShipStaleWholeRecordWrite.probe.js` | AD74 UPDATESHIP-STALE-WHOLE-RECORD-WRITE | 1 / 1 |
| `extr/tierWriteStaleArray.probe.js` | AD75 TIER-WRITE-STALE-ARRAY | 1 / 1 |
| `extr/renamePlaceholderStaleList.probe.js` | AD76 RENAME-PLACEHOLDER-STALE-LIST | 2 / 1 |
| `extr/dismissedStaleCopyInParse.probe.js` | AD77 DISMISSED-STALE-COPY-IN-PARSE | 1 / 1 |
| `extr/confirmDraftConcurrentPipeline.probe.js` | AD78 CONFIRM-DRAFT-UNGUARDED-CONCURRENT | 1 / 2 |
| `fca/endSceneLateFactsWindow.probe.js` | AD79 END-SCENE-LATE-FACTS-WINDOW | 1 / 1 |
| `fcb/strikePropagateBeforePersist.probe.js` | AD80 STRIKE-PROPAGATE-BEFORE-PERSIST | 1 / 1 |
| `flw/sheetWatchOverlappingWrites.probe.js` | AD81 SHEET-WATCH-OVERLAPPING-WRITES-DOUBLE-ATTRIBUTE | 1 / 1 |
| `wj/lazyJournalCreateRace.probe.js` | AD82 WJ-LAZY-JOURNAL-CREATE-RACE | 1 / 1 |
| `movx/shipmapDuplicateSceneRace.probe.js` | AD83 SHIPMAP-DUPLICATE-SCENE-RACE | 1 / 1 |
| `rly/beginVowDoubleSworn.probe.js` | AD84 BEGIN-VOW-DOUBLE-SWORN | 1 / 1 |
| `fix/beginReplayResworeVow.probe.js` | AD84 BEGIN-VOW-DOUBLE-SWORN | 1 / 1 |
| `flw/shipPositionWriteNotXcardGuarded.probe.js` | AD85 SHIP-POSITION-WRITE-NOT-XCARD-GUARDED | 1 / 1 |
| `flw/burnImproveConnectionTarget.probe.js` | AD86 BURN-IMPROVE-MAKE-CONNECTION-TARGET-LOST | 2 / 1 |
| `flw/courseReroutedLostOnUpgrade.probe.js` | AD87 COURSE-REROUTED-NOT-ON-UPGRADE | 1 / 1 |
| `flw/upgradeRecordedInCurrentSession.probe.js` | AD88 UPGRADE-RECORDED-IN-CURRENT-SESSION-NOT-ITS-MOVES | 1 / 1 |
| `fix/waypointUpgradeProgressPick.probe.js` | AD89 WAYPOINT-UPGRADE-REOFFERS-STRIPPED-PROGRESS-PICK | 1 / 1 |
| `fix/rollAnywayLosesOfferLine.probe.js` | AD90 ROLL-ANYWAY-LOSES-THE-OFFER-LINE | 1 / 1 |
| `fix/aidAllyGoneFirstHitMomentum.probe.js` | AD91 AID-ALLY-GONE-FIRST-HIT-MOMENTUM-TO-ROLLER | 1 / 2 |
| `fix/aidAllyGoneFirstResolution.probe.js` | AD91 AID-ALLY-GONE-FIRST-HIT-MOMENTUM-TO-ROLLER | 1 / 1 |
| `rec/didDedupeKeyTooCoarse.probe.js` | AD92 DID-DEDUPE-KEY-TOO-COARSE | 1 / 1 |
| `rec/progressBoxesHideTickMove.probe.js` | AD93 PROGRESS-BOXES-HIDE-TICK-MOVE | 2 / 1 |
| `fix/vowLinkIdBackfillRecordedAsTie.probe.js` | AD94 VOW-LINK-ID-BACKFILL-RECORDED-AS-A-TIE | 1 / 1 |
| `idx/sceneEndNoSceneReportsSaved.probe.js` | AD95 SCENE-END-NO-SCENE-REPORTS-SAVED | 1 / 1 |
| `flw/dialogStrikeNameCorrection.probe.js` | AD96 DIALOG-STRIKE-SKIPS-NAME-CORRECTION | 1 / 2 |
| `fix/readyRenameRepairNotTold.probe.js` | AD97 READY-RENAME-REPAIR-NOT-TOLD | 1 / 2 |
| `fix/vowLinkRefreshSkippedOnAdoptedConnection.probe.js` | AD98 VOW-LINK-REFRESH-SKIPPED-ON-ADOPTED-CONNECTION | 1 / 1 |
| `wj/journalCmdDoubleHyphenText.probe.js` | AD99 JOURNAL-CMD-DOUBLE-HYPHEN-TEXT | 1 / 2 |
| `wj/narrationHistoryCapDeletesOlderEntry.probe.js` | AD100 NARRATION-HISTORY-CAP-DELETES-OLDER-ENTRY | 1 / 1 |
| `ui/pacingFieldEmptySavesZero.probe.js` | AD101 PACING-FIELD-EMPTY-SAVES-ZERO | 2 / 1 |
| `ui/narratorInstructionsTextareaUnescaped.probe.js` | AD102 NARRATOR-INSTRUCTIONS-TEXTAREA-UNESCAPED | 2 / 1 |
| `rly/draftMakeConnStampNeverReleased.probe.js` | AD103 DRAFT-MAKECONN-STAMP-NEVER-RELEASED | 1 / 1 |
| `idx/renameBondItemOldNameLost.probe.js` | AD104 RENAME-BOND-ITEM-OLD-NAME-LOST | 1 / 1 |
| `char/bondRankNumericMirror.probe.js` | AD105 BOND-RANK-NUMERIC-MIRROR | 2 / 1 |
| `char/authErrorSubstringMatch.probe.js` | AD106 AUTH-ERROR-SUBSTRING-MATCH | 1 / 1 |
| `char/autoplayGestureOverlayOneShot.probe.js` | AD107 AUTOPLAY-GESTURE-OVERLAY-ONE-SHOT | 1 / 1 |
| `ents/flattenStep2FolderDocCompare.probe.js` | AD108 FLATTEN-STEP2-FOLDER-DOC-COMPARE | 1 / 1 |
| `sect/sectorArtDeadTroubleModifiers.probe.js` | AD109 SECTOR-ART-DEAD-TROUBLE-MODIFIERS | 2 / 2 |
