# The narrator's rules: what holds each one

Made by `node test/ci/playwright/rule-inventory.mjs --write` from the code, the kept long hauls and the reviews' labels; do not edit it.
What a reader decided for the kinds no code reads is `test/ci/playwright/rules/inventory.json` (issue #410, change 1).

38 kinds of line. A check in code reads 17. Of the other 21: 1 is read by another kind's check, 10 are the only place their request says a fact, 6 say again what the request says elsewhere, 1 is kept on a measure, and 3 were sent in no kept run.

- **check** — A check in code reads the reply and asks again, or logs (class certain or floor).
- **held-by** — No check of its own; what it tells is read by another kind's check (`by`).
- **carrier** — The line is the only place its request says the fact — a choice still open, a fight not decided, what the sheet holds. Cutting it removes what the narrator needs to know, so it stays; its instruction is not held by code.
- **restated** — The request says the fact elsewhere too, or the line states none (`elsewhere`); what the line adds is an instruction. Issue #410 D2 applies: it stays only if asking kept requests with and without it lowers the fault rate, and is cut otherwise.
- **measured** — No check in code reads it, and it is kept because a measure showed it lowers the fault rate: kept requests asked with and without it (`measure`, a folder of test/ci/playwright/measures). Issue #410 D2.
- **unreached** — Sent in no kept run: the long haul's charter never reaches it, so nothing is known of it.

Measured 2026-12-01, on the kept long hauls to 20261129-160011; `elsewhere` was read on one request a kind from that run.

## The kinds no check in code reads

| Kind | Class | Read by | Sent (runs) | Breaches labelled | What holds it | Seen | A check tried | Next |
|---|---|---|---|---|---|---|---|---|
| [scene] | logged | nothing | 70 (10) | 0 | restated — also in RECENT SCENE's "THE SCENE BEFORE — it ended when …" | No breach labelled; SCENE-OBLIGATIONS-UNCHECKED held live. Where a new scene's place could be told wrong, [here] reads it. |  | D2's measure: openings asked with and without the line, read for the last scene's description carried over. |
| [place] | logged | nothing | 22 (9) | 0 | restated — also in the scene block's "Ship:" line | No breach labelled. Both judges failed their measure on it (#399 D10): one read a ship firing from her clamps, where the dice had her pinned, as the breach. | No check in code: whose fight it is — the ship's or one on foot — is not on record when the reply is read. | D2's measure on a kept request that opens a fight; or record whose fight it is, and the fact block's ship position becomes checkable. |
| [journey] | logged | nothing | 0 (0) | 0 | unreached |  |  | A situation: a line that seeks someone at another place, read as Set a Course (round 8's a71). |
| [outcome] | logged | nothing | 190 (10) | 0 | restated — also in the MOVE OUTCOME block, which the line points at | No narration labelled as telling another outcome than the dice gave. |  | D2's measure: kept move requests with and without it, each reply read for the outcome told. Low priority — nothing has been seen broken. |
| [stakes] | logged | nothing | 133 (10) | 0 | carrier | EFFECT-TOLD-BEFORE-APPLIED: a hit's effect told before it was applied. The line's own text is mended before it is sent (blockCheck.js R1, R2); the reply is not read. |  | None while the block check holds; a weak hit's stakes written as repair points is the Repair pilot's open half. |
| [price] | logged | audit: logs only | 1 (1) | 0 | carrier | Sent once in the kept runs (round 7's a23); no breach labelled. Retired from the pre-post judge by #404's re-measure (14 of 16 flags right, under nine in ten); the audit is still asked. |  | A situation that reaches a miss with a match, before anything is said of it. |
| [spend] | logged | nothing | 2 (2) | 0 | carrier | REPAIR-NARRATED-AS-HOLDING: before the line 5 of 5 kept Repair narrations told the work done; since, round 11 told it begun and round 13 mildly. | A word check on the narration: 9 flags on the 17 kept replies made with the line, about 4 right — not built. The summary and the recap are held in code instead (recapView.js spendAsRecorded). | Kept on its measured effect (#410 D2). Live: the asking-again's rate, and a charter beat that spends the points. |
| [cost] | judge | judge and audit: logs only | 11 (6) | 1 | carrier | 1 breach labelled (run 20261124-0321's a59: "It costs you, though" before the cost was chosen); held since (COST-NARRATED-BEFORE-IT-IS-CHOSEN). A judge is asked and only logs. | No check in code: one breach in the kept runs is nothing to count flags on. | None. The judge's verdicts stay logged; a review reads them. |
| [fight] | judge | judge and audit: logs only | 10 (10) | 1 | carrier | 1 breach labelled (run 20261124-0321's a27: "Your first salvo takes her forward plating" before the fight was begun); held since. A judge is asked and only logs. | A word check for a blow landed: 1 flag on the 10 narrations sent the line, wrong ("The stowaway's shout hits you"). | None. The judge's verdicts stay logged. |
| [foe] | judge | judge: logs only | 12 (5) | 4 | carrier | 4 breaches labelled, all one fight (round 8's a38 to a43: the cutter told dead four times before Take Decisive Action); none since the line (FIGHT-PAST-ITS-END held at depths 2 and 3). | A word check for the foe told beaten: 3 flags on the 12 narrations sent the line, none right ("a panel by your knee sparks and dies"), and 2 of the 4 labelled breaches read. | None. The judge's verdicts stay logged. |
| [recommit] | logged | nothing | 0 (0) | 0 | unreached |  |  | A situation: a missed Fulfill Your Vow whose recommit is still the player's to choose. |
| [milestone] | logged | nothing | 10 (8) | 0 | carrier | No breach labelled. The bare line — "Tell the headway as the scene has shown it." — stated no fact, and was measured and cut (issue #410 D2; measures/milestone-line): asked with and without it on rounds 11 to 13's milestone requests, the narration told the headway in 45 of 45 both ways, and wrote the table's own words in 3 and 4 of 45. What is left is sent only where the move names its vow, and is then the one place its request says which vow the headway is on. |  | None. The kept long hauls sent the bare line; a line that names its vow has reached no kept run. |
| [named] | logged | nothing | 1 (1) | 0 | carrier | Sent once (round 13's a9); its reply wrote the go-between into the plan as asked. CLUE-NAMES-SOMEONE-THE-PLAN-DOES-NOT is the fault it answers. | Not built: "the reply's plans hold this plan's id" is exact, but one kept sample shows nothing, and issue #410 D3 moves when a who-vow's plan is decided. | Decided with D3 (the culprit at the first milestone): the line is rewritten or goes with that change. |
| [oracle] | logged | nothing | 10 (10) | 1 | restated — also in the follow-up's own "Mechanical result: d100 = … → YES" | 1 breach labelled (run 20261124-0321's a46: a NO not honoured). The answer told and then dropped by later beats is SURVIVOR-DROPPED (4 of the 5 runs with a yes). Retired from the judge on live verdicts (#407): it tripped on the question's own words. |  | The later beats were a change to what is stored, built in slice 6: the answer is kept as its follow-up told it, and the beat whose line names the place is told TELL [answered], held in code. The line itself: D2's measure on S8. |
| [premise] | judge | judge and audit: logs only | 6 (3) | 6 | carrier | 6 breaches labelled, all a wound told on a character the sheet holds unhurt — read in code since by [sheet]'s harm check (10 flags on the labelled set, 10 right). No breach labelled of a refusal's other claims. A judge is asked and only logs. |  | None: its one family of breaches is the harm check's. |
| [offer] | logged | audit: logs only | 107 (10) | 1 | restated — also in the SUGGESTED MOVE block | 1 breach labelled (run 20261124-0321's a4: the journey told, then offered). The closing sentence that offers the move is there in all 107 narrations sent the line. The pre-post judge failed its measure on it; the audit is asked and only logs. |  | D2's measure: a paced request with an offer, with and without the line, each reply read for the move performed. |
| [overridden] | logged | nothing | 0 (0) | 0 | unreached |  |  | A situation: a soft refusal the GM rolls anyway. |
| [state] | logged | audit: logs only | 193 (10) | 0 | carrier | TRACK-TOLD-AS-A-BOND held: none of the 163 narrations sent "… a connection, not a bond" tells a bond forged. | A word check for a bond told: 7 flags on those 163, none right — five are the closing offer of Forge a Bond, two are Tamsin's own "A bond,". | None. |
| [whereabouts] | logged | nothing | 67 (7) | 5 | held-by: [here] | 5 breaches labelled (rounds 6 to 9: the characters walked to another settlement; a connection present at the wrong station). [here]'s check reads all three ways it was broken: the fact block's location, its present, and the prose taking "you" there. |  | D2's measure for the line itself: it says again what [here] says, with who is elsewhere. Cut it, or fold the people into [here]'s line, if the fault rate does not move. |
| [dice] | logged | nothing | 148 (7) | 1 | restated — also in ESTABLISHED LORE, in the world snapshot | 1 breach labelled (round 6's a77: the cutter a wreck where the dice had her driven off). The pre-post judge failed its measure on it: 21 flags, 3 right. An oracle's yes filed as the dice's and then never shown again is SURVIVOR-DROPPED. |  | An oracle's answer no longer rides on this line where it put someone at a place (slice 6: TELL [answered]). The line itself: D2's measure on a kept request that carries one. |
| [made] | logged | nothing | 0 (0) | 0 | measured — `measures/players-shot-made` | PLAYERS-SHOTS-UNDONE, FIGHT-PREMISE-FORBIDS-THE-SHOT: the shot the player's own line fires before a fight is begun was held back, or denied. Without the line it was told as fired in 25 of 45 kept askings — 1 of 15 on an Enter the Fray whose fight is only offered; with it, in 45 of 45. | A word rule for "the guns fired": it read 23 of the 45 replies that told it, so it would ask again 22 that were right — not built. | None while the measure holds. The depth-2 checks S4.prose.fired and S4.prose.frayFired read it each run. |

## The kinds a check in code reads

| Kind | Class | Read by | Sent (runs) | Breaches labelled |
|---|---|---|---|---|
| [letgo] | floor | code: a floor | 120 (9) | 0 |
| [quote] | certain | code: asks again | 220 (5) | 0 |
| [chosen] | floor | code: a floor | 0 (0) | 0 |
| [chosen-since] | floor | code: a floor | 8 (4) | 0 |
| [vow] | floor | code: a floor | 8 (8) | 0 |
| [clue] | floor | code: a floor | 4 (3) | 0 |
| [culprit] | floor | code: a floor | 1 (1) | 0 |
| [escalation] | floor | code: a floor | 0 (0) | 0 |
| [match] | certain | code: asks again | 13 (7) | 0 |
| [sheet] | certain | code: asks again | 453 (10) | 0 |
| [apparatus] | certain | code: asks again | 460 (10) | 0 |
| [unsaid] | certain | code: asks again | 34 (9) | 1 |
| [arrival] | certain | code: asks again | 10 (5) | 0 |
| [here] | certain | code: asks again | 273 (6) | 0 |
| [answered] | certain | code: asks again | 0 (0) | 0 |
| [person] | certain | code: asks again | 297 (6) | 0 |
| [material] | certain | code: asks again | 8 (6) | 0 |

## Sent, run by run

| Kind | 20261123 | 20261123-1459 | 20261124-0321 | 20261124-213912 | 20261125-164201 | 20261125-225635 | 20261125-232143 | 20261126-030646 | 20261126-184225 | 20261127-041734 | 20261127-202557 | 20261128-052235 | 20261128-234159 | 20261129-160011 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| [scene] | 0 | 0 | 0 | 0 | 7 | 7 | 8 | 7 | 7 | 8 | 7 | 6 | 7 | 6 |
| [place] | 0 | 0 | 0 | 0 | 0 | 2 | 2 | 3 | 2 | 4 | 2 | 2 | 3 | 2 |
| [letgo] | 0 | 0 | 0 | 0 | 19 | 1 | 16 | 1 | 21 | 6 | 0 | 15 | 18 | 23 |
| [quote] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 54 | 42 | 42 | 42 | 40 |
| [journey] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| [outcome] | 0 | 0 | 0 | 0 | 18 | 12 | 21 | 17 | 31 | 19 | 18 | 18 | 17 | 19 |
| [stakes] | 0 | 0 | 0 | 0 | 12 | 10 | 16 | 11 | 25 | 14 | 11 | 12 | 11 | 11 |
| [price] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| [spend] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 1 |
| [cost] | 0 | 0 | 0 | 0 | 0 | 0 | 3 | 0 | 4 | 1 | 0 | 1 | 1 | 1 |
| [chosen] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| [chosen-since] | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 1 | 4 | 0 | 0 | 0 | 0 | 1 |
| [fight] | 0 | 0 | 0 | 0 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| [foe] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 4 | 2 | 2 | 2 | 2 |
| [vow] | 0 | 0 | 0 | 0 | 1 | 0 | 1 | 1 | 1 | 0 | 1 | 1 | 1 | 1 |
| [recommit] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| [milestone] | 0 | 0 | 0 | 0 | 2 | 0 | 2 | 1 | 1 | 0 | 1 | 1 | 1 | 1 |
| [clue] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 2 | 1 |
| [culprit] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| [named] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| [escalation] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| [oracle] | 0 | 0 | 0 | 0 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| [match] | 0 | 0 | 0 | 0 | 0 | 2 | 3 | 1 | 3 | 0 | 0 | 1 | 2 | 1 |
| [premise] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 3 | 0 | 1 | 2 | 0 |
| [offer] | 0 | 0 | 0 | 0 | 9 | 4 | 9 | 9 | 11 | 20 | 10 | 11 | 11 | 13 |
| [overridden] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| [state] | 0 | 0 | 0 | 0 | 19 | 7 | 14 | 22 | 21 | 26 | 19 | 24 | 20 | 21 |
| [sheet] | 0 | 0 | 0 | 0 | 47 | 24 | 46 | 44 | 56 | 56 | 44 | 45 | 44 | 47 |
| [apparatus] | 0 | 0 | 0 | 0 | 47 | 24 | 46 | 44 | 56 | 58 | 45 | 47 | 45 | 48 |
| [unsaid] | 0 | 0 | 0 | 0 | 0 | 2 | 4 | 4 | 4 | 2 | 5 | 4 | 4 | 5 |
| [whereabouts] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 14 | 16 | 5 | 15 | 15 |
| [arrival] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 2 | 2 | 2 | 2 |
| [here] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 51 | 53 | 41 | 43 | 41 | 44 |
| [dice] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 22 | 28 | 23 | 19 | 22 | 16 | 18 |
| [answered] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| [made] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| [person] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 57 | 58 | 45 | 45 | 44 | 48 |
| [material] | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 1 | 1 | 0 | 0 | 1 | 3 |

A run before 20261125-164201 sent its lines without a kind's tag, so its row of noughts says nothing. "Breaches labelled" counts the reviews' labels
(`judges/set.json`, rounds 1 to 9), a seeded breach not among them; a kind the reviews never labelled reads 0.
