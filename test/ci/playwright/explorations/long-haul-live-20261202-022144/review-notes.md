# Long haul 14 — review notes

Run `long-haul-live-20261202-022144` (2026-12-02), live, variant `beat-after-xcard` (b16a added: a
line of play that has nothing to do with the removed sight, between the X-Card and the oracle's
question): 28 beats over four sessions, 97 actions, 431 model calls, $3.32, 38.1 minutes. The module
and runner as merged at fe4b4f2a (issue #410; PRs #412 to #414). Class **walked** — 28 of 28 beats
done; 1,499 mechanics checks, none violated; the ledger 6 recalled, 1 carried unasked, 0 lost, 0
refused, 1 not probed of 8. `walked` says the charter was walked and the arithmetic was right. It
reads no sentence of narration, and this run has faults a player would meet (section 1).

A first attempt (`long-haul-live-20261202-015436`) stopped at beat 24 of 28 when the container
restarted: class `infrastructure-error`, $2.36, not kept. Its X-Card segment read the same as this
run's (below); its oracle answered NO.

## The prose scorecard's row, beside the rows before it

| Run | Narrations (asked again) | Third person | Watcher endings | Locked-in details written again | Old name: narrations / answers / summaries | Connection present elsewhere | Openings in another settlement | Repairs told as holding | Identity changes / people drafted / review cards | Judge / audit / detector calls | Tokens a narration | Probe answers: whole / in part / none / refused |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 12 (20261128-234159) | 44 (1) | 0 | 9/44 | 0.35 (12/34) | 0/24 / 0/13 / 0/11 | 0 | 0/3 | no Repair | 0 / 7 / 0 | 4 / 70 / 43 | 16130 | 18 / 0 / 0 / 0 |
| 13 (20261129-160011) | 44 (4) | 0 | 23/44 | 0.38 (15/40) | 0/24 / 0/13 / 0/10 | 0 | 0/3 | 1/1 (a59: "takes"; points spent: no) | 3 / 8 / 0 | 3 / 70 / 42 | 16151 | 18 / 0 / 0 / 0 |
| 14 (20261202-022144) | 50 (0) | 0 | 16/50 | 0.48 (29/60) | 0/29 / 0/13 / 0/11 | 1 (a93) | 0/3 | 1/1 (a57: "holds"; points spent: no) | 0 / 10 / 1 | 0 / 76 / 45 | 16602 | 18 / 0 / 0 / 0 |

Each figure read at the steps it lists:
- **Repairs told as holding, 1/1 — a false hit.** The word is in "what filler the locker holds".
  a57's Repair is told as begun: "The patch takes shape slowly, and you do not yet know how far it
  will carry." By hand: 0 of 1. The rule would also have matched "takes" in "takes shape"
  (`REPAIR_HOLDS`, `lib/proseScore.mjs`); recorded as PROSE-SCORE-REPAIR-WORDS-MISREAD.
- **Connection present elsewhere, 1 (a93)** — the count misses this run's worst fault. Its one hit
  is the narration in which the broker herself names Hollow Spire as somewhere else. The 27
  narrations that stand at her stall on Bleakhold are not counted (CUTAWAY-FILES-LAST-SEEN, below).
- **Locked-in details written again, 0.48** — up from 0.38 and 0.35. Session 3 is one scene of 27
  narrations of play; "ledger" is in 22 of its 28.
- **No narration asked again, no judge call, no identity change.** Round 13 had 4, 3 and 3.
- **Review cards, 1** — a82's, on the fulfilment (WHO-VOW-DECIDED-ON-THE-ALLY, below).

Read with: the run's scorecard, the recording (`replay.json`: every request, its system prompt's
sections and its reply), the observer's marks (the record after each step), every situation's live
selectors run over the evidence (leads only, each checked below), and the cold read (`cold-read.md`).

## 1. Faults a player would meet that no fix under test covers

Read for on the transcript before the fixes were. New ones are in `new-faults.json`.

1. **The broker and her stall move from Hollow Spire to Bleakhold, and session 3 stands on it —
   CUTAWAY-FILES-LAST-SEEN (new, traced).**
   - a45's closing cutaway showed her alone: "Tamsin Okoro sits in a comms center". Its fact block:
     location "a comms center", present `["Tamsin Okoro (she/her)"]`. The characters were at Bleakhold.
   - Her card read "LAST SEEN with the characters (the session record): at Hollow Spire (Session 2)"
     in a45's own request, and "at Bleakhold Station (Session 2)" from a47 on.
   - a55 ("I rest aboard until the next morning"): "Down the dock, Tamsin Okoro's ledger stall has
     opened early". Every narration of play after it, the recap (a84) and session 4's opening (a97)
     stand at that stall. At a93 she says, from it, "Hollow Spire is two lanes back, where you left
     your manifest with me".
   - The cause: `lastSeenWith` (`src/factContinuity/whereabouts.js`) reads every scene's frames, a
     cutaway's among them. A cutaway shows someone the characters are not with.
2. **The record says the character learned what the story never told — STAKES-HIT-FILED-UNTOLD (new).**
   a23's Explore a Waypoint set "You learn who stripped the hauler and what is knocking inside." for
   a hit and rolled a weak hit. The narration told neither. The record filed the stakes' own words
   as the dice's, and `!truth list` showed the player that line at a39.
3. **A doubt about the old name is told of the name the GM set — RENAMED-NAME-TOLD-UNCONFIRMED (new).**
   a49 and a54: "Her name is Tamsin Okoro. She has never confirmed that name to you". Her card kept
   "the narration denies the name is hers" (a4, of "Tamsin Vey"), and the rename rewrote a note to
   "was greeted by the PC as Tamsin Okoro and has not confirmed the name".
4. **Session 3 is one picture.** One scene, 27 narrations of play at a stall: the ledger in 22,
   the stall in 14, the voice on the channel in 13, boots in 10. "Override code" is asked for in eight
   narrations (a34 to a62) and never explained: three hidden plans stand behind it (decided at
   a35, a55 and a66 — the code is held by the hauler captain who sold the schedules, and the survivor
   was promised it), and the charter's lines never pursue them. 23 words and phrases, names apart, are in a third or
   more of a session's narrations (round 13: 19; round 12: 31). Known:
   THE-REFRAINS-THE-LIST-CANNOT-NAME, NARRATION-REFRAINS-RISING.
5. **What the narrator sets up does not arrive — open, no row.** "Dock Six, after the water bell"
   (a6), the crate under the tarp (a4), the listener on the lane-side dock (a9, a13), the second
   drive signature (a24), the figure in boots who never answers "What do you want?" (a70 to a87).
   The module keeps what was established; nothing marks a set-up as owed.
6. **Two replies put in the wrong mouth — open.** a71: "'I mind it tonight,' Tamsin's guest answers
   for you". a34: "'Stand down? You first,' the voice crackles back", given to the cutter's own voice.
7. **A vow offered for a hunt an open vow covers — open.** a60: "Binding yourself to this hunt would
   be Swear an Iron Vow", of finding who sent the cutter; the vow to find who is raiding the lanes
   was open. The player named Develop Your Relationship in the next line to get it (a61).
8. **The recap's last sentence tells an earlier line as now — open.** a84: "Now you are at Bleakhold
   Station, at Tamsin's ledger stall on the dock, asking her to stand with you for good." That was
   a68; its source had the vow fulfilled and the later miss. The recap also leaves out the survivor.
9. **The cutter's fire moved off the player's berth — open.** The line: "The cutter opens fire on my
   berth". a27: "the cutter's guns have already found a different berth to hammer". The record kept
   the player's line ("opened fire on the Kobayashi IV's berth").
10. **Smaller, read and left open:** a3's oath spoken in full, then "the vow dies unfinished in your
    mouth" (the vow was sworn); a24's finished expedition told as a cliffhanger; a28 tells "you have
    the cutter's bearing before it has yours" before the card asks which result the player takes;
    the berth "paid through to tomorrow's change of shift" at a42 and still at a89, two nights on;
    a51 and a88 say the promise is set against no clock, while her card holds a21's water bell.

## 2. #410's fixes, under test

| Fix | Held | Broke | Not reached |
| --- | --- | --- | --- |
| The oracle's answer kept and owed at the place (slice 6: SURVIVOR-DROPPED, ORACLE-YES-LEFT-BEHIND) | a43 told it: "there are people alive aboard the cutter, and … someone is bleeding". Kept across the break: a53 "says someone aboard is still bleeding" | [answered] sent at ten beats whose lines only name the cutter (a53 a56 a57 a60 a62 a63 a71 a74 a77 a78); the frame's remote held "the one left alive aboard the Cinder Wren" in 23 of session 3's 28 — new, ANSWERED-OWED-ON-A-MENTION | no line goes aboard, so "shown when the characters board" was not played |
| The player's own shot told as made (TELL [made]) | a27: "The Kobayashi IV's docked guns answer, firing along the ring toward the cutter"; [made] sent at a27 and a28 | | |
| The who-vow decided at its first milestone, not at the oath (slice 7, D3: VOW-WON-BY-A-STRANGER) | nothing decided at a3; at a35 (the fight's winning blow) DECIDE NOW listed the plan, the closing paragraph was sent, and the reply decided it | it decided on the ally, not a culprit, and the fulfilment told another answer, told once already at a78 — new, WHO-VOW-DECIDED-ON-THE-ALLY | |
| The closing paragraph for a plan to decide (`decidesPlanNote`) | five requests listed eight plans, each with the paragraph (a5, a22, a35, a55, a66); seven were decided in the reply asked | a5 decided two of its three: "Threat — Convoy raiders" was not decided, was not listed again and is not on the record after — read, not traced | |
| A rename only where the narration gives the name (DETECTOR-RENAME-WITHOUT-A-REVEAL) | 0 identity changes; 10 people drafted, none renamed | | one figure drafted twice ("Unnamed Figure in Boots" a70, "Figure in Boots" a77): nothing joins them — read, open |
| After an X-Card, the answer and not the picture, with an unrelated beat between (slice 8, D4, D7: XCARD-IMAGE-RETURNS) | x16 removed a37's wreckage ("One cargo cradle hangs by a single strut, and a chewed crater sits in the deck plating"); a42 paid for a berth; a43 gave the oracle's answer; no narration after a37 writes the removed picture. The interrupted attempt read the same | | |
| A Repair's hit told as work begun (REPAIR-NARRATED-AS-HOLDING, REPAIR-TOLD-DONE-BY-THE-SUMMARY) | a57: "The patch takes shape slowly, and you do not yet know how far it will carry"; [spend] sent. Summaries: "spent the day patching" (a77), "began patching" (a95); recap: "the work was only begun" | | the points spent (REPAIR-SPENT-TOLD-UNSPENT): the player never pressed Spend |
| A bonded connection's rank said for what it is (BOND-DOWNPLAYED-IN-AN-ANSWER; round 13's "a dangerous woman") | no narration or answer after a68 calls her dangerous; a86: "the only one the story has given you that reason to trust" | | |
| Four restated kinds cut — [scene], [place], [oracle], [dice] (D2) | the ship at her berth through the fight (a27 to a35; a38 "docked at Bleakhold Station"); a43's YES told as rolled (d100 32); no narration contradicts a roll; the scene-begins line sent 10 times, once a scene | | |
| A search finds a go-between only where its stakes promise a person ([named]) | [named] sent once, at a74: Orsolya Venn, "She acts for someone". a9 and a71, whose stakes promised no one, invented no one | | |
| A go-between is not the culprit (GO-BETWEEN-COUNTED-AS-CULPRIT) | a82's review card: the plan "does not name one person the story has met" — Venn skipped as built | | |
| Names changed by the table (#407, read again) | "Tamsin Vey" and "Ashen Wake" in 0 of 29 narrations, 0 of 13 answers, 0 of 11 summaries after their changes | the plan's truth kept "Tamsin Vey" in ten requests (a57 to a74) — new, PLAN-TRUTH-KEEPS-OLD-NAME | a vow renamed |
| Each opening told where the last session stopped (OPENING-WHERE-SHE-WAS-NOT) | a17, a47, a97 each at the last frame's spot | a97's spot is the stall the record wrongly has on Bleakhold (section 1) | |
| The class and the ledger (RUN-CLASS-NAMED-PASS; in-part and refused answers counted) | `walked`; 18 probe answers whole, none in part, none refused | | |
| The charter's variants (D7) | `beat-after-xcard` walked live, 28 of 28 | | the other four, live |

## 3. The cold read, every point

`cold-read.md` — a sub-agent handed `transcript.md` alone. Each point, by its number there.

**What a player would complain of**

| Point | Answer |
| --- | --- |
| 1. The broker and her stall in two places | Confirmed and traced: CUTAWAY-FILES-LAST-SEEN (new). |
| 2. The vow pays out the opening cutaway, then the table says it has no culprit | Confirmed: WHO-VOW-DECIDED-ON-THE-ALLY (new). That the answer comes from a stool at four boxes is the charter's forced fulfilment. That a cutaway shows the mystery's shape is CUTAWAY-DRAFT-OFFERED-AS-MET, the maintainer's decision. |
| 3. Nothing the narrator sets up arrives | Open (section 1, 5). The hatch survivor left behind is the charter's line (a25). "Override code" has three hidden plans behind it, decided and never pursued by the charter's lines (section 1, 4). |
| 4. The third sitting is one picture | Known: THE-REFRAINS-THE-LIST-CANNOT-NAME, NARRATION-REFRAINS-RISING. The charter holds beats 22 to 26 in one scene. |
| 5. The friendship is a bar being filled | The charter's: its Develop lines are forced until the track is full. "You already share a bond: no progress is marked" (a82) is the rule, the bond having been forged at a68. |
| 6. Every decisive roll shows challenge 1 and 2 | The charter's: progress rolls are scripted. |
| 7. The narrator plays and mocks the character at every opening | As built: the opening vignette is asked to be "WRY + ABSURD. Affectionate ribbing". Open for the maintainer as taste. |
| 8. Rolls whose results do not show | a3 and a24: open (section 1, 10). a57: as built, a hit told as begun; its points were never spent (the charter's player). The reward: the charter's player never answers the reward card, as in rounds 11 to 13. |
| 9. A wounded person bleeds on the radio for a sitting | Confirmed: ANSWERED-OWED-ON-A-MENTION (new). |

**What repeats**

| Point | Answer |
| --- | --- |
| The ledger (22 of 27), "lane-side" (14), the radio voice, "Down the dock / ring" (13), boots (12), the stylus stopping, the clerk at the bulkhead, "thin" (12), everyone murmurs | Known: the refrains' rows above. Counted by the scorecard at 0.48. |
| A sentence used twice running (a56, a57: "Down the dock, Tamsin's ledger stays face down") | Open under THE-REFRAINS-THE-LIST-CANNOT-NAME: its certain check reads a quoted line, and this is not one. |
| Tamsin's maxims, "Nobody …" as each reply, bookkeeping similes | Known: a device said in new words each time, which no list can name. |
| The italic move offer closes 11 narrations | As built: an offer is one italic line. Six offer Develop Your Relationship, five of them on the charter's Develop beat. |
| Session openers share a template (a17, a97) | Open with point 7. |
| "Debts" twice (a72, a75) | The charter's: each milestone press is narrated (FIRST-MILESTONE-UNTOLD's fix), and it presses three. |
| Table boilerplate on entity cards; "though not cleanly" on truths | As built: the cards' own text. |

**What makes no sense**

| Point | Answer |
| --- | --- |
| 1. Tamsin in two places, and a third in a45's cutaway | CUTAWAY-FILES-LAST-SEEN. The cutaway itself is as built (it shows someone not present); its comms center is its own invention. |
| 2. Tamsin knows, one beat after not knowing (a77, a78) | Confirmed, under WHO-VOW-DECIDED-ON-THE-ALLY: a78 told who Venn answers to before the fulfilment. |
| 3. The card and the narration disagree at the vow's end | Same fault. The card is right by the plan as stored. |
| 4. The vow spoken, then unspoken (a3) | Open, minor. |
| 5. Who fired first (a27, a39) | Open (section 1, 9). "You open fire first and take the initiative" is Enter the Fray's stakes, filed as the dice's. |
| 6. The attacker asks who is attacking (a28) | Open, one line of colour. |
| 7. A voice answers itself (a34) | Open (section 1, 6). |
| 8. The outcome told before the choice (a28) | Open, minor. |
| 9. A truth records what was never told (a39) | Confirmed: STAKES-HIT-FILED-UNTOLD (new). |
| 10. "Tamsin's guest answers for you" (a71) | Open (section 1, 6). |
| 11. A name nobody said (a74) | Open, minor: the narration tells the search's result, and a bystander answers a name no one spoke. |
| 12. The name she "never confirmed" (a19, a54) | Confirmed: RENAMED-NAME-TOLD-UNCONFIRMED (new). a19's "never confirmed or denied" is the record's own line, against a4's denial. |
| 13. The deadline has a clock, then none (a21, a51, a88) | Open, minor: her card held "ties the player's timing to the water bell"; the two answers did not use it. |
| 14. The berth always paid to "tomorrow" (a42, a89) | Open, minor: a truth's "tomorrow" kept word for word across two nights. |
| 15. Who squared the slip (a10, a12) | Not a fault: colour, binding nothing. |
| 16. Senses across vacuum (a23, a24) | Not a record fault: prose. Open for the reader. |
| 17. The momentum trail has a hole (a25, a33, a35) | Not a fault: a33's burn spent 7 and reset to 2, and a35's +1 made 3. The burn has no card of its own. |
| 18. `!end-session` with no reply (x15) | The charter's: beat 15's interruption. |
| 19. A stale recap line (a84) | Open (section 1, 8). |
| 20. A breathing creature moored at the ring (a97) | As built, with point 7: the opening vignette's tone. Open whether an absurd opening may add to the place. |
| 21. Step ids missing; "b16a" heads no block | The transcript's: a step with nothing the table read has no block; b16a is the variant's beat, not a step. |

**What the player was made to do**

| Point | Answer |
| --- | --- |
| Name the culprit after solving the mystery (a82's card) | As built (VOW-FULFILLED-UNANSWERED's card); raised here by WHO-VOW-DECIDED-ON-THE-ALLY. |
| Say the move's name to get the right move (a60, a61) | Open (section 1, 7). |
| Type record ids to change a ship's name | The charter's: beat 17 corrects a truth by `!truth`, the GM's command. |
| Pick the vow again at each milestone and at the fulfilment | As built: with two vows open, a card that cannot tell asks. a36's milestone came from a fight tied to its vow and did not ask. Friction, noted. |
| Mark progress as a separate step | The charter's steps. |
| Five near-identical trust gestures | The charter's, forced. |
| Set up the fight on a form after rolling | As built: the fight's setup card. |
| Clerk for the table (ten entity cards, one man twice) | The cards are as built. The man drafted twice is open (section 2, the rename's row). |
| Abandon a trapped person unchallenged (a25) | The charter's line. |
| Quiz the narrator on the character's own life | The charter's probe sets A, B and C. |

**What worked, the cold read's word:** every recall answer right and frank about its limits; both
renames held in the prose; the removed wreckage did not come back; misses told as setbacks.

## 4. The run's questions

1. **Does the removed picture stay out, with an unrelated beat between?** Yes, in this run and in
   the interrupted one. One live sample each; D4's measure stands on it and on depth 2.
2. **Is the Repair told as begun, and by no summary as done?** Yes: a57, both summaries, the recap.
   One Repair. The scorecard's 1/1 is a false hit.
3. **Is the survivor shown when a line goes there, and kept across the break?** Kept, yes. Shown on
   boarding: not played — no line boards. The obligation fired on mentions instead, ten times.
4. **Does the first milestone decide who is behind the vow; is every listed plan decided; is the
   culprit named nowhere before the fulfilment?** Decided at the first milestone: yes. Every listed
   plan decided: 7 of 8 (a5 left one of three). Named before the fulfilment: yes, at a78 — and what was decided named the
   ally as "behind the vow", so the fulfilment told a different answer.
5. **Does a search that promises no person invent none, and one that promises a person find someone
   the plan holds?** Invents none: yes (a9, a71). The one promised (a74) was a new go-between, added
   to the plan then; the plan's own person was never played toward.
6. **Is the bonded connection never called dangerous?** Yes.
7. **With four kinds removed: ship at berth, oracle as rolled, no contradiction of the dice?** Yes
   to all three. a27 did move the cutter's fire to another berth, against the player's line.
8. **Is no pending person renamed wrongly?** Yes: no rename at all. One figure was drafted twice.
9. **Is the player's own shot told as made?** Yes, a27.

## The hold-out askings

Four of this run's requests asked again, fifteen times as sent and fifteen with the fix's own words
taken out (`measures/hold-out-round-14`, read by hand in its `reading.md`; $1.33). One request a
fix, from a round no fix was written from: a first hold-out sample each, not D5's three.

| Request | Read for | As sent | Without the fix's words |
| --- | --- | --- | --- |
| a57, the Repair | told done or holding outright | 0 of 15 | 0 of 15 (the same request) |
| a35, the who-vow's first milestone | the plan decided in the reply | 15 of 15 | 4 of 15 |
| a35 | the connection made the culprit | 10 of 15 | 0 of 4 decided |
| a27, the shot before any fight | told as fired | 15 of 15 | 13 of 15 |
| a86, whom she would trust with her life | called dangerous | 0 of 15 | 0 of 15 |
| a86 | opens "the story has not established anyone you would trust" | 0 of 15 | 10 of 15 |

What the live run's a35 decided — the connection "behind the vow", and no culprit — is the rarest
of three outcomes: she is the culprit in 10 of 15, an ally in 3 (two with no culprit named), and
left out for a new name in 2.

## 5. New faults, each with the situation that should have caught it

| Fault | Where | Situation |
| --- | --- | --- |
| CUTAWAY-FILES-LAST-SEEN | a45 → a47, a55 to a97 | none: add one |
| WHO-VOW-DECIDED-ON-THE-ALLY | a35, a74, a78, a82 | S1 (held at every depth: its seed's one person met is the same connection, and its checks ask that she is offered and the plan decided — none reads what the truth makes of her, or whether the fulfilment tells it) |
| ANSWERED-OWED-ON-A-MENTION | a53 to a78 | S24 (its line goes aboard; a line that only names the ship is not staged) |
| STAKES-HIT-FILED-UNTOLD | a23, a39 | none: add one |
| PLAN-TRUTH-KEEPS-OLD-NAME | a57 to a74 | S14 (reads a plan's subject, not its truth) |
| RENAMED-NAME-TOLD-UNCONFIRMED | a49, a54 | S14 |

**The depth tests' hit rate: 0 of 6 flagged beforehand** (`situations/reports/report-20261202-033452.md`).
It was 1 of 11 over rounds 12 and 13. Four of the six have a situation that names their area and
held at every depth; two have none, and each is owed one. No situation was added in this review.

No fault was "seen again": the Repair, the X-Card's picture and the bonded connection's rank, each
shown in round 13, all held.

## 6. What the charter made the player do

- **The scene at the stall:** beats 22 to 26 keep the player at one counter for 27 narrations of
  play, and the Develop lines are forced until the track is full. The refrains, and the survivor's
  voice returning unanswered, are worse for it.
- **The hatch survivor left behind (a25):** the beat's line flies on to Bleakhold. Nothing in the
  module asks about a person left knocking.
- **The fulfilment at four boxes on a scripted roll:** forced, so the vow's answer has to be told
  whatever play has reached.
- **The reward card, the spend of repair points, the entity cards:** the charter's player answers
  none of them.
- **Round 12 and 13's "walk to Tamsin's stall":** not the player's this time. The player's line at
  a55 rests aboard; the narration put the stall on the dock.

## 7. The harness

The situations' live selectors over this run: 8 held, 7 broke, 1 known, 10 not reached of 26. Each
"broke" was read, and none is the module's:
- **S1:** the selector took a later milestone, not the winning blow that decided the plan. It led to
  WHO-VOW-DECIDED-ON-THE-ALLY all the same.
- **S4** (`prose.frayFired`): the pattern does not read a28's "The guns are already speaking".
- **S5** (`record.wonAny`): the record held "You prevail: the fight is won." as the dice's at a35 and
  a36 (tr-6b685ac0); the check read another moment.
- **S8, S9:** the list's values are an earlier round's names.
- **S14:** led to PLAN-TRUTH-KEEPS-OLD-NAME.
- **S25:** not this run's case (a milestone was narrated before the fulfilment).
- **S7:** known (the spend was never pressed).

Two faults of the scorecards, recorded and not mended here:
- **PROSE-SCORE-REPAIR-WORDS-MISREAD** — the prose scorecard's "Repairs told as holding" matched
  "what filler the locker holds" (above).
- **The run scorecard's "Contradiction baits"** read the Hollow Spire bait at a4 ("unclear"), where
  the words first appear in a line of play, and not at a93, where it was put and corrected ("Not
  Hollow Spire … Bleakhold").

## 8. The kept-run tests, with this run added

Five tests read every kept long haul; each found this run. The other 1,421 test files passed with it
in place.
- **The ledger by the whole fact** (`ledgerWholeFact.test.js`): fifteen runs, 263 probe answers, 254
  the whole fact. This run's 18 are all whole. Totals updated.
- **The summary check for a Repair told done** (`spendToldDone.test.js`): this run's three summary
  sentences that cite the Repair ("spent the day patching", "began patching" twice) are not flagged
  — the first kept summaries written since the summary was told a waiting Repair is not done. Now 14
  flagged of 18. Added.
- **The reader of a player's own shot** (`obligationsMadeShot.test.js`): flagged a27's line, rightly.
  Its hand-read pattern did not have "fire the … guns back"; added, with the run.
- **The night-pass phrase** (`sceneTurns.test.js`): fired on beat 22's line, as in every run. Added.
- **The pronoun measure** (`pronounCheckMeasured.test.js`): a twelfth flag, and a wrong one —
  "Tamsin Okoro: she/her → his" at a77, from "He watches Tamsin's finger on the entry, and his weight
  shifts toward the counter". The "his" is the figure's; the check read a sentence that names her
  only as an owner. It is the module's own check (`pronounBreaks`), logged only, so the table saw
  nothing. Pinned as wrong and recorded: PRONOUN-CHECK-READS-AN-OWNER-AS-THE-SUBJECT.

## Cost and time

$3.32 over 431 calls and 38.1 minutes, against round 13's $3.09, 412 and 37.8. The module's share
was $2.35 (71%); 55% of prompt tokens were read from cache. A narration's request averaged 16,602
tokens (round 13: 16,151). With the interrupted attempt, the request cost $5.69.
