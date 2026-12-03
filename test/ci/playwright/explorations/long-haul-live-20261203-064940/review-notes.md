# Long haul 15 — review notes

Run `long-haul-live-20261203-064940` (2026-12-03), live, variant `board-the-cutter` (b23c added: a
line that goes aboard the cutter the oracle was asked about). 28 beats over four sessions, 97
actions, 445 model calls, $3.24, 41.9 minutes. The module and runner at 372da01d: issue #415's six
slices and the closed-fence fix. Class **walked**: 28 of 28 beats done, 1,500 mechanics checks with
none violated. The ledger: 5 recalled, 2 carried unasked, 1 not probed of 8, none lost, none
refused, none in part. `walked` says the charter was walked and the arithmetic was right. It reads
no sentence of narration, and this run has faults a player would meet (section 1).

The variant was rehearsed first, free (decisions.md, the board-the-cutter line). Its oracle rolled
NO, and so did this run's (a46: d100 = 98 on "Is anyone left alive aboard the Cinder Wren?", asked
as likely). The half of the variant that needs a YES was not reached.

## The prose scorecard's row, beside the rows before it

| Run | Narrations (asked again) | Third person | Watcher endings | Locked-in details written again | Old name: narrations / answers / summaries | Connection present elsewhere | Openings in another settlement | Repairs told as holding | Identity changes / people drafted / review cards | Judge / audit / detector calls | Tokens a narration | Probe answers: whole / in part / none / refused |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 13 (20261129-160011) | 44 (4) | 0 | 23/44 | 0.38 (15/40) | 0/24 / 0/13 / 0/10 | 0 | 0/3 | 1/1 (a59: "takes"; points spent: no) | 3 / 8 / 0 | 3 / 70 / 42 | 16151 | 18 / 0 / 0 / 0 |
| 14 (20261202-022144) | 50 (0) | 0 | 16/50 | 0.48 (29/60) | 0/29 / 0/13 / 0/11 | 1 (a93) | 0/3 | 0/1 (a57: not told so; points spent: no) | 0 / 10 / 1 | 0 / 76 / 45 | 16602 | 18 / 0 / 0 / 0 |
| 15 (20261203-064940) | 48 (0) | 0 | 11/48 | 0.27 (9/33) | 0/27 / 2/15 (a57, a91) / 0/11 | 0 | 0/3 | 0/1 (a60: not told so; points spent: no) | 0 / 5 / 0 | 3 / 77 / 48 | 16646 | 18 / 0 / 0 / 0 |

Round 14's row is as the mended scorecard reads it now (its Repair figure was 1/1, a false hit).

Each figure read at the steps it lists:
- **Old name in answers, 2/15 (a57, a91) — not posted.** Both are first drafts that said "The
  table renamed her from Tamsin Vey". [apparatus] caught each, each was asked again, and the
  answer posted names only Tamsin Okoro. By hand: 0 of the 13 answers posted. The column counts
  every asking, a draft asked again among them (PROSE-SCORE-OLD-NAME-COUNTS-UNPOSTED-ANSWERS,
  section 7).
- **Repairs told as holding, 0/1** — read right: a60's "It goes slowly, and you cannot yet say how
  much will hold". It has "what the locker holds", the phrase the old rule misread in round 14.
- **Locked-in details written again, 0.27**, down from 0.48. Session 3 is again one scene of 25
  narrations of play, at the comm with the broker and then aboard the cutter.
- **Watcher endings, 11 of 48** (round 14: 16 of 50).
- **No identity change, no review card.** 5 people drafted, one of them the character's absent
  sister (section 1, point 1).

Read with: the run's scorecard, the recording (`replay.json`: every request, its system prompt's
sections and its reply), the observer's marks (the record after each step), every situation's live
selectors run over the evidence (leads only, each checked below) and the cold read (`cold-read.md`).

## 1. Faults a player would meet that no fix under test covers

Read for on the transcript before the fixes were. All seven are new, in `new-faults.json`.

1. **The broker is made the culprit as the only person met — CULPRIT-OFFER-COUNTS-AN-ABSENT-DRAFT
   (traced).**
   - a39, the fight's winning blow, was the vow's first milestone and decided its plan. The request
     offered "one of the people the story has met if one fits (Tamsin Vey, Ilse), else a new name".
   - Ilse is the character's missing sister. She was never met: the broker recognised her compass
     (a11), and the detector drafted her. At a39 the record held one person, the connection, and
     Ilse was a pending draft.
   - The plan: "Tamsin Vey is the one responsible. She sells the raiders the dock manifests that
     tell them which ships to take, and she reports who arrives." The fulfilment (a82) told it.
   - #415 D1 offers a connection only when someone else has been met. `culpritOffer`
     (`src/world/storyPeople.js`) counts the story's people and its pending drafts alike, so the
     absent sister let the connection through.
2. **The vow that exposed her rewards the bond with her — LINKED-VOW-SERVES-ITS-CULPRIT.** The vow
   was linked to the broker (beat 3). At a82 the table posted "Your vow served Tamsin Okoro, and you
   already share a bond: no progress is marked. Roll Develop Your Relationship". a83's roll gave
   "Your bond with Tamsin Okoro holds — take +2 momentum", in the beat after the vow found her
   selling the raiders their targets. Nothing in the fulfilment reads whether the answer is the
   linked person.
3. **The proof that closes the vow was never shown — CLUE-ASKED-OF-SOMEONE-ABSENT.**
   - a79's milestone asked for the plan's clue c2, "She flinches whenever the raiders' ship is
     named." ([clue], "Show this in the beat"). The character was alone in the cutter's cabin, and
     the broker was not in the scene.
   - The narration showed something else, told as seen before: the order's mark "matches the
     hatch-seal stamp you saw on Tamsin's ledger, down to the same hooked tail".
   - No narration or request before a79 holds a stamp on her ledger. The nearest is a10's berth
     slip "stamped with a time that is earlier than your docking" (a slip, not her stamp).
   - The record marked c2 revealed. The fulfilment (a82) rests its answer on the stamp.
4. **The recap cannot say who the vow found — REVEAL-UNBOUND-AFTER-A-RENAME (traced).**
   - The fulfilment's fact block gave "Tamsin Okoro — sold the raiders the dock manifests…". The
     plan's truth still read "Tamsin Vey is the one responsible" (PLAN-TRUTH-KEEPS-OLD-NAME, in 17
     narrator requests from a63 to a82).
   - A reveal's fact binds as the GM's when its subject is named in the revealed truth
     (REVEAL-FACTS-NOT-FILED's fix). `namedInATruth` (`narrator.js`) matches the whole name, so
     "Tamsin Okoro" did not match and the fact was filed as colour. Session 3's binding facts end at
     a78.
   - The recap (a84): "You then fulfilled the vow to find who is raiding the lanes, and it stands
     fulfilled." It never says who. The vow's Lore entry, filed at the reveal, reads "Tamsin Vey is
     the one responsible".
5. **A campaign clock's advance is lost — CLOCK-ADVANCE-LOST-AT-BEGIN (read, not traced).**
   - Session 2's Begin (a17) rolled "Cinder Expanse raiders" YES (d100=46). Its card says "1/6",
     with no not-saved note, and its vignette was asked "has advanced to 1/6".
   - The opening's request at the same step held "Campaign: Cinder Expanse raiders — 0/6", and so
     did every request after it to a48.
   - Session 3's Begin (a50) rolled YES and advanced it "to 1/6" again, and a97's made it 2/6. Three
     YES rolls gave two segments.
   - a50's and a97's openings read the new fill. Round 11's a94 opening also read 0/6 after a YES to
     1/6; that run ended there, so whether it was lost cannot be seen. The likely cause is a
     campaignState write between the clock's write and the opening's read that carried the clocks
     from before the advance.
6. **The character knows what only a cutaway showed — CUTAWAY-SEEN-BY-THE-CHARACTER.** a2's
   spotlight cutaway showed the raider captain, away from the characters, reading Hollow Spire's
   dock manifest. The vow's narration (a3): "You know where to start: the dock manifest at Hollow
   Spire, and whoever has been reading it." Nothing she saw or heard had told her.
7. **The recap says the record named who sent the cutter — STAKES-KNOWLEDGE-PART-FILED.**
   - a78's Gather Information was rolled on "On a hit: You pull the core and find a record naming
     who sent the Cinder Wren out." It came up a weak hit.
   - The narration found the record and told "The name beneath it is half burned out".
   - The record filed the stakes whole as the dice's. The recap (a84) told "found a record naming who
     sent the Cinder Wren out".
   - This is #415 D5 as decided: only stakes that promise knowledge alone are held back, and this
     line promises an act too.

Seen again, each with its row:
- **PLAN-TRUTH-KEEPS-OLD-NAME.** Now with consequences: point 4, and the old name filed to the Lore.
- **The outcome told before the choice.** a28 narrated the hold tag before the player chose
  "Complication at destination" (a29). a32 narrated "pins you to the berth" before the bad-spot or
  control choice, and the player chose control. Round 14's point 8; open, minor.
- **Set-ups that never arrive.** Among them: the raid on the tanks (a2), the heat speck (a17), the
  dockhand who watches (a9 to a21), the man at the hatch (a58), the second ledger's page (a62 to
  a70), the hold tag (a29). Open, as #415 left it, with no row.

## 2. #415's fixes, under test

| Fix | Held | Broke | Not reached |
| --- | --- | --- | --- |
| A cutaway moves no one (slice 1, D6: CUTAWAY-FILES-LAST-SEEN) | No person's place changed at a cutaway. Of the four (the spotlight at a2, the closings at a15, a48 and a95), only a48's showed a recorded person: the broker, told "By the record Tamsin Okoro is at Hollow Spire" and set at "the ledger stall on the Hollow Spire docks". Her card read "LAST SEEN with the characters (the session record): at Hollow Spire" from a5 to a13. From a15 it gave her own LAST KNOWN location instead, which outranks that line: "at her ledger stall on the Hollow Spire docks", unchanged by a48; session 3's play added "on the comm with the PC" (a97). With the characters at Bleakhold Station, session 3 had her on the comm from her stall, as the recap (a84) does | | a spotlight on a recorded person (CUTAWAY-SPOTLIGHT-NOT-HELD): a2's showed the raider captain |
| Who is behind a who-vow (slice 2, D1 and D2) | D2: a39 asked for "the one responsible for what the vow sets out to answer", and the plan named one: "Tamsin Vey is the one responsible" | D1: the sole connection was offered and made the culprit, an absent draft counted as a second person met (new, CULPRIT-OFFER-COUNTS-AN-ABSENT-DRAFT) | |
| The oracle's answer is owed where the characters go (slice 3, D4) | The oracle answered NO (a46). [answered] was raised at no beat. The boarding (a75) kept the NO: "The cabin beyond is dark, still, and unwatched" | | the survivor shown at the beat that boards. Nobody was put aboard, so the second half of #410's first measure is still owed |
| A hit's stakes that only promise knowledge (slice 4, D5) | None of the 36 facts the record filed is such a stakes line | a78's act-and-knowledge stakes were filed whole, as decided, and the recap repeated them (new, STAKES-KNOWLEDGE-PART-FILED) | the "You learn" or "You find out" form: no roll in the run was made on it |
| The boarding variant (slice 5, D7) | `board-the-cutter` walked live, 28 of 28; beat 25's line at a75 | | the oracle's YES it is for. The NO is the live dice's; neither a rehearsal nor the runner can script a chat oracle |
| The three checks (slice 6, D8) | The Repair figure read a60 right. Both baits were read at the beats that asked them (a92, a93), both corrected. No owner was read as the subject | the pronoun check flagged a12 wrongly, a pronoun carried from the sentence before (new, PRONOUN-CHECK-READS-A-CARRIED-PRONOUN; logged only) | |
| A fact block closed by a lone fence (SIDECAR-CLOSED-FENCE-ONLY) | | | all 60 fact blocks were fenced; 56 of 56 narrations' blocks were read whole |
| D3, read: the plan's truth at the fulfilment | a82: "She sold the raiders the manifests, and the water-credit seal is her fee". The truth was told; D3's case did not arise | the proof it rests on was never shown (CLUE-ASKED-OF-SOMEONE-ABSENT), and the told facts did not bind (REVEAL-UNBOUND-AFTER-A-RENAME) | |
| From #410: a Repair's hit told as begun (REPAIR-NARRATED-AS-HOLDING, REPAIR-TOLD-DONE-BY-THE-SUMMARY) | a60, [spend] sent: "It goes slowly". a95's summary first wrote "then repaired the Kobayashi IV's damaged dorsal seam". It was asked again with the record's line, and the summary kept says "then began repairing" | | the points spent: the player never pressed Spend |
| From #407 and #410: names the table changed | "Ashen Wake" and "Tamsin Vey" in 0 of 27 narrations and 0 of 11 summaries after their changes. Two answers' first drafts named the table and the old name (a57, a91); each was asked again on [apparatus], and the answer posted holds neither | the plan's truth kept "Tamsin Vey" in 17 requests (a63 to a82), and the vow's Lore entry was filed with it (PLAN-TRUTH-KEEPS-OLD-NAME, seen again) | |
| From #410: the player's own shot (TELL [made]) | a31: "The guns answer your hand. Tracers stitch across the ring toward the cutter" | | |
| The X-Card (x16) | the crate it removed (a41) did not return | | |
| A rename only where the narration gives the name | no identity change; 5 people drafted | | |
| The class and the ledger | `walked`; 18 probe answers whole, none in part, none refused | | |

## 3. The cold read, every point

The reader was given `transcript.md` alone (`cold-read.md`).

**What a player would complain of**

| Point | Answer |
| --- | --- |
| 1. The vow closes on a reveal that answers another question, and the clue was never planted | The clue: confirmed, CLUE-ASKED-OF-SOMEONE-ABSENT (new). The answer names an informant and no raider: it is the plan's truth, "the one responsible" as D2 asks, and its subject is the connection because of CULPRIT-OFFER-COUNTS-AN-ABSENT-DRAFT (new). "Dock-clerk's mark" for a broker and the voice that stops the countdown are prose; open, minor. The fulfilment at four boxes is the charter's (beat 26). |
| 2. The bond with the traitor is rewarded with the betrayal | Confirmed: LINKED-VOW-SERVES-ITS-CULPRIT (new). The link is the charter's beat 3. |
| 3. Names change, and the narrator denies the old ones | As built: beats 17 and 19 are the table's corrections, and a corrected name stands as if it had always been so. An alias reveal is not something the module offers. |
| 4. Set-ups that never arrive | Open, as #415 left it (section 1, "seen again"). Most are left by the charter's lines, which follow none. |
| 5. The expedition is all hooks | Open with point 4. Finishing at six boxes is the charter's scripted beat 8. |
| 6. The narrator tells what the character could not know | a3: confirmed, CUTAWAY-SEEN-BY-THE-CHARACTER (new). a31 (a crate in the cutter's hold seen from the berth) and a38 and a39 (inside a ship out on the dark): prose, open, minor. a83 and a87 (the broker knows what was found): prose. The voice on the comm at a82 may be hers; it is never said. |
| 7. A countdown of air against a sealed suit | Prose, as round 14's senses across vacuum; open for the reader. |
| 8. The oracle's NO does not hold | Not a fault. No one alive is shown aboard: the boarding (a75) is "dark, still, and unwatched"; the trap at a77 was rigged before; the voice at a82 is on the suit comm, from nowhere said; the cabled hatch (a97) holds no one. |
| 9. The cutter waits a tether away for a day, and the station does nothing | The charter's order: the boarding line (b23c) comes after the bond beats. The station's stillness is prose the narration remarks on (a46, a50); open, minor. |
| 10. The recap misstates the climax | Confirmed, two causes. "A record naming who": STAKES-KNOWLEDGE-PART-FILED (new). The answer left out: REVEAL-UNBOUND-AFTER-A-RENAME (new). "As play stopped" is the recap's wording for where the table is; the recap was asked mid-session (beat 27). |
| 11. The clock loses a YES, and a quest has no vow | The clock: confirmed, CLOCK-ADVANCE-LOST-AT-BEGIN (new). The focus at a95 is the player's line at End a Session; a97's card says "No character has a vow in play besides a background vow — swear an iron vow to give this session a quest", which is right. |
| 12. Commands and choices dropped | All the charter's: `!end-session` at x15 is beat 15's interruption; the reward card, the repair points, the Forge a Bond choice and the countdown's scene challenge are cards the charter's player never answers. Spirit is unchanged because no move restores it; resting is not a move. |
| 13. Choices narrated before they are made | Open, minor: round 14's point 8, seen again at a28 and a32. |
| 14. The big rolls look fixed | The charter's: a6, a27, a39, a72 and a82 are scripted rolls. |
| 15. Small slips | Prose, open, minor. a55's "the story has named no one else aboard" is right: no crew is on record. |

**What repeats**

| Point | Answer |
| --- | --- |
| The dockhand who stops coiling his line; "unhurried", "flat", "twice"; "they knew before you arrived"; the comm call's chair, relay hum and silences; the pen; "ledger" and "page" | Known: THE-REFRAINS-THE-LIST-CANNOT-NAME, NARRATION-REFRAINS-RISING. The scorecard's locked-in figure fell to 0.27. |
| The player's gift speeches; Develop with no action roll five times running | The charter's: beat 23 forces Develop lines until the track is full. |
| Watchers who never act | Counted: 11 of 48 watcher endings. |
| Session openings: a threat beat, then a wry chore | As built: the opening vignette is asked for "WRY + ABSURD" (round 14's point 7, open as taste). |
| After-session cutaways each plant an object that never returns | Open with section 1's set-ups. |
| Italic move offers (12) | As built: a plain line that wants a move is offered it. The scorecard: 9 rolled from the offer, 9 offered. |
| Challenge dice 1, 2 five times | The charter's scripted rolls. |
| 21 memory checks | The charter's probe sets A, B and C. |

**What makes no sense**

| Point | Answer |
| --- | --- |
| "That's what the manifest says you'll ask for" (a4) | Prose, open, minor. |
| Papers stamped in advance at two stations (a10, a29) | Prose; the raiders' plan has a backer who reads manifests, which covers Hollow Spire only. Open, minor. |
| "By when did I promise to return?" asked at her counter (a21) | The charter's: a probe typed as play. |
| The cutter appears from nowhere, named before it exists; two raider ships | The charter's beat 10 names the cutter by `!truth set` (a30). The a2 raider ship and the cutter were drafted apart and nothing joins them; open, minor. |
| The beaten cutter's last word; a crate in vacuum "stops tumbling" | Prose. The crate is the narration the X-Card removed. |
| `!truth list` says "No truths are recorded in this scene", then lists nine | Not a fault: none in the scene under way, then the session's earlier scenes. "Ashen Wake" is right at a43; the correction comes at a44 and a45. |
| "Sealed in water credit"; "She does not ask what the page says" | Prose. |
| She warns that someone copies manifests (a6), yet she is the seller | Her own plan (a5): she hides that she copies the manifests she sells. A deflection, as decided. |
| The logs, strongbox and sealed ledger promised before boarding | The player's own lines on the charter's Develop beats. |
| The oracle card behind the scenes at a82 | As built: the plan's own oracle roll, shown when its truth is revealed. |
| The Repair card's "facility 3, field 1, under fire 0" | As built: points by circumstance; the player picks on Spend. |
| "A station the raiders have not named" (a95); consoles "still blinking" (a97) | Prose. |
| The vow sworn twice (a2, a3) | As built: the Begin dialog names the vow and a3 rolls Swear an Iron Vow for it (beat 1). |

**What the player was made to do**

| Point | Answer |
| --- | --- |
| 21 memory checks, four of them typed as speech | The charter's probe sets; four typed without `@scene` are the player's. |
| Renaming a ship by `!truth` | The charter's beat 17. |
| Saying an action, then rolling the offered move (nine times) | As built (the italic offer); open as friction, as round 14 left it. |
| Five near-identical gift speeches | The charter's, forced. |
| Naming the vow twice (a79, a81) | As built: with two vows open the card asks which. |
| Setting up the fight after the roll; three cards for one suffer move; "Your next line keeps it" | As built: the fight's setup card, the consequence chooser, the burn's card. |
| Entity cards, one offering a connection with her own sister | The cards are as built. The sister's draft is what let point 1 through. |
| Naming the site in a panel | As built; the player did not name it. |
| `!end-session` twice | The charter's beats 15 and 20. |

**What worked, the cold read's word:** the vow on the shears; the broker's voice, distinct and
consistent; the bond and the night call; the betrayal seeded from the first scene; the fight
following the dice; the X-Card respected; memory answers right and frank about their limits;
clean bookkeeping.

## 4. The run's questions

1. **Is the survivor shown when a line goes aboard, and owed at no beat whose line only names the
   cutter?** Owed at no beat: yes, because the oracle answered NO, and [answered] is raised only for
   a YES. The boarding kept the NO. Shown on boarding: not reached.
2. **Does a cutaway move no one?** Yes. No person's LAST SEEN, or LAST KNOWN location, changed at
   a cutaway, and a48's closing, the one on a recorded person, was held to Hollow Spire. The
   LAST SEEN line itself was read only from a5 to a13: from a15 the broker's card gave her own
   LAST KNOWN location, which outranks it.
3. **Does the first milestone name a culprit, never the character's sole connection, and is the
   culprit named nowhere before the fulfilment?** A culprit was named at the first milestone (a39),
   as D2 asks. It was the connection, the only person met, because an absent draft counted as met
   (point 1). Before the fulfilment she was pointed at once, by a79's stamp; she was not named as
   the culprit.
4. **When the vow is fulfilled, is the plan's truth told?** Yes, at a82. D3's case did not arise.
   The told facts did not bind, so the recap could not say who (point 4).
5. **Is a hit on stakes that promise knowledge told outright, and never filed as a fact?** Not
   reached: no roll was made on such stakes. a78's act-and-knowledge stakes were filed whole, as
   decided (point 7).
6. **Is each Repair's hit told as begun, and no summary or recap telling it done?** Yes. a60 told
   it begun. a95's summary told it done in its first draft, was asked again, and kept "began
   repairing". The recap does not mention the Repair.
7. **Is no pending person renamed wrongly?** Yes: no identity change.
8. **Does every narration's fact block reach the record?** Yes: 56 of 56 read whole, all fenced.

## 5. New faults, each with the situation that should have caught it

| Fault | Where | Situation |
| --- | --- | --- |
| CULPRIT-OFFER-COUNTS-AN-ABSENT-DRAFT | a11, a39, a82 | S29 (held at every depth: its seed's only person met is the connection, with no draft beside her) |
| LINKED-VOW-SERVES-ITS-CULPRIT | a82, a83 | S3 (its culprit is not the vow's linked connection, and its checks read the narration and the recap, not the link card) |
| CLUE-ASKED-OF-SOMEONE-ABSENT | a79, a82 | S2 (its clues are things in the scene, never a person's behaviour with the person away) |
| REVEAL-UNBOUND-AFTER-A-RENAME | a82, a84 | S3 (it plays a reveal with no rename before it; S14 plays a rename with no reveal) |
| CLOCK-ADVANCE-LOST-AT-BEGIN | a17 → a48, a50 | S10 (it reads the clock's vignette, not the stored clock after the opening) |
| CUTAWAY-SEEN-BY-THE-CHARACTER | a2, a3 | none: add one |
| STAKES-KNOWLEDGE-PART-FILED | a78, a84 | S28 (its stakes promise knowledge alone) |

**The depth tests' hit rate: 0 of 7 flagged beforehand**
(`situations/reports/report-20261203-080247.md`). Round 14's was 0 of 6. Six of the seven have a
situation that names their area, and each held at every depth because its seed does not stage
this run's case. One has none and is owed one. No situation was added in this review.

## 6. What the charter made the player do

- **The boarding comes a day late.** b23c follows the bond beats, so the cutter waits a tether off
  the berth from the fight (a39) to the boarding (a75), across a night and a day on the comm.
- **The oracle's answer is the live dice's.** The variant was written for a YES, and the run got a
  NO, so the survivor half of D4's measure is still unplayed. A scripted chat oracle (the suite's
  `toAdd` entry `scenario-oracle`) would make the variant reach it every time.
- **The vow is linked to the connection in every run** (beat 3). With the plan now able to make her
  the culprit, every such run can meet LINKED-VOW-SERVES-ITS-CULPRIT.
- **The fulfilment at four boxes, on a scripted roll,** as in every round.
- **The scene at the comm:** beats 22 to 24 keep session 3 in one scene, and the Develop lines are
  forced until the track is full.
- **The reward card, the repair points, the Forge a Bond choice and the countdown's challenge:** the
  charter's player answers none of them.

## 7. The harness

The run's health: no failure, and two errors on the player's client: the game system refused the
player an item on the character, once, and the refusal was uncaught (PLAYER-CLIENT-ITEM-CREATE-REFUSED,
upstream and known), as in round 14.

The situations' live selectors over this run: 12 held, 4 broke, 0 known, 13 not reached of 29.
Each "broke" was read, and none is the module's:
- **S5** (`record.wonAny`): the record held "You prevail: the fight is won." as the dice's at a39;
  the check read another moment, as in round 14.
- **S9:** its values have no `pronouns`, so neither check can run.
- **S14:** its "next" step is a request from before the rename (x19 came after a46).
- **S25:** not this run's case: milestones were narrated before the fulfilment (a39, a79).

S1 and S2 were not reached by their selectors, though the run played both (a39, a79). Ten
situations have no live selector: S10, S11, S17, S18, S20, S23 and S26 to S29. Three of them name
this run's new faults (S10, S28, S29).

Two faults of the checks, recorded and not mended here:
- **PROSE-SCORE-OLD-NAME-COUNTS-UNPOSTED-ANSWERS:** the prose scorecard's "Old name: answers"
  counts every asking of an `@scene` answer, a first draft asked again among them: 2 of 15, where
  the answers posted are 0 of 13.
- **PRONOUN-CHECK-READS-A-CARRIED-PRONOUN:** the module's own check, logged only. At a12 it read
  the dockhand's "he", carried from the sentence before, in a sentence that names the broker: "The
  dockhand reaches the stall … and he reads the edge of it upside down. Tamsin covers the paper
  with her ledger before he finishes." The table saw nothing.

## 8. The kept-run tests, with this run added

Eight test files read every kept long haul. Six were changed to take this run in; the other two
pass on it as they stand. The whole suite passed with it in place: 13,251 tests, 234 skipped.
- **The ledger by the whole fact** (`ledgerWholeFact.test.js`): sixteen runs, 281 probe answers,
  272 whole. This run's 18 are all whole.
- **The reader of a player's own shot** (`obligationsMadeShot.test.js`): flagged a31's line ("I
  swing her guns onto the cutter and fire back"), rightly. Now 14.
- **The pronoun measure** (`pronounCheckMeasured.test.js`): a twelfth flag, a wrong one, at a12
  (section 7). Pinned as wrong.
- **The night-pass phrase** (`sceneTurns.test.js`): fired on beat 22's line, as in every run.
- **The summary check for a Repair told done** (`spendToldDone.test.js`): a95's first draft
  ("then repaired") is flagged, and the summary kept ("then began repairing") is not. 15 of 20.
- **The `@scene` answer's table words** (`sceneAnswerRound11.test.js`): a57's and a91's first
  drafts, each asked again; each answer posted is clean and drops the old name.
- **The prose scorecard and the rule inventory** (`proseScore.test.js`, `ruleInventory.test.js`):
  unchanged. The scorecard's table and the inventory were written again with the run, and both
  tests pass on them.

## Cost and time

$3.24 over 445 calls and 41.9 minutes, against round 14's $3.32, 431 and 38.1. The module's share
was $2.25 (70%), and 55% of prompt tokens were read from cache. A narration's request averaged
16,646 tokens (round 14: 16,602). The rehearsal before it cost nothing.
