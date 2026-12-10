# The narrator's rules: what holds each one

Made by `node test/ci/playwright/rule-inventory.mjs --write` from the code, the kept long hauls and the reviews' labels; do not edit it.
What a reader decided for the kinds no code reads is `test/ci/playwright/rules/inventory.json` (issue #410, change 1).

35 kinds of line. A check in code reads 18. Of the other 17: 1 is read by another kind's check, 10 are the only place their request says a fact, 0 say again what the request says elsewhere, 3 are kept on a measure, and 3 were sent in no kept run. 4 more were cut on a measure and are listed below.

- **check** — A check in code reads the reply and asks again, or logs (class certain or floor).
- **held-by** — No check of its own; what it tells is read by another kind's check (`by`).
- **carrier** — The line is the only place its request says the fact — a choice still open, a fight not decided, what the sheet holds. Cutting it removes what the narrator needs to know, so it stays; its instruction is not held by code.
- **restated** — The request says the fact elsewhere too, or the line states none (`elsewhere`); what the line adds is an instruction. Issue #410 D2 applies: it stays only if asking kept requests with and without it lowers the fault rate, and is cut otherwise.
- **measured** — No check in code reads it, and it is kept because a measure showed it lowers the fault rate: kept requests asked with and without it (`measure`, a folder of test/ci/playwright/measures). Issue #410 D2.
- **unreached** — Sent in no kept run: the long haul's charter never reaches it, so nothing is known of it.

Measured 2026-12-01, on the kept long hauls to 20261129-160011; `elsewhere` was read on one request a kind from that run. The kinds under `cut` and the two kept on a measure were asked live that day.

## The kinds no check in code reads

| Kind | Class | Read by | Sent (runs) | Breaches labelled | What holds it | Seen | A check tried | Next |
|---|---|---|---|---|---|---|---|---|
| [journey] | logged | nothing | 1 (1) | 0 | unreached |  |  | A situation: a line that seeks someone at another place, read as Set a Course (round 8's a71). |
| [outcome] | logged | nothing | 249 (13) | 0 | measured — `measures/outcome-line` | No narration labelled as telling another outcome than the dice gave. Asked with and without the line on rounds 11 to 13 (issue #410 D2): on a Set a Course weak hit whose request names its cost nowhere else, the cost was told in 15 of 15 with the line and 8 of 15 without; a miss, and a weak hit whose request holds the move's own cost line, were told alike both ways (15 of 15). | No check in code: whether a cost was told is a reader's call. | None while the measure holds. It is one sample's effect: the line may matter only where nothing else in the request names the cost. |
| [stakes] | logged | nothing | 174 (13) | 0 | carrier | EFFECT-TOLD-BEFORE-APPLIED: a hit's effect told before it was applied. The line's own text is mended before it is sent (blockCheck.js R1, R2); the reply is not read. |  | None while the block check holds; a weak hit's stakes written as repair points is the Repair pilot's open half. |
| [price] | logged | audit: logs only | 1 (1) | 0 | carrier | Sent once in the kept runs (round 7's a23); no breach labelled. Retired from the pre-post judge by #404's re-measure (14 of 16 flags right, under nine in ten); the audit is still asked. |  | A situation that reaches a miss with a match, before anything is said of it. |
| [spend] | logged | nothing | 4 (4) | 0 | carrier | REPAIR-NARRATED-AS-HOLDING: before the line 5 of 5 kept Repair narrations told the work done; since, round 11 told it begun and round 13 mildly. | A word check on the narration: 9 flags on the 17 kept replies made with the line, about 4 right — not built. The summary and the recap are held in code instead (recapView.js spendAsRecorded). | Kept on its measured effect (#410 D2). Live: the asking-again's rate, and a charter beat that spends the points. |
| [cost] | judge | judge and audit: logs only | 15 (8) | 1 | carrier | 1 breach labelled (run 20261124-0321's a59: "It costs you, though" before the cost was chosen); held since (COST-NARRATED-BEFORE-IT-IS-CHOSEN). A judge is asked and only logs. | No check in code: one breach in the kept runs is nothing to count flags on. | None. The judge's verdicts stay logged; a review reads them. |
| [fight] | judge | judge and audit: logs only | 13 (13) | 1 | carrier | 1 breach labelled (run 20261124-0321's a27: "Your first salvo takes her forward plating" before the fight was begun); held since. A judge is asked and only logs. | A word check for a blow landed: 1 flag on the 10 narrations sent the line, wrong ("The stowaway's shout hits you"). | None. The judge's verdicts stay logged. |
| [foe] | judge | judge: logs only | 18 (8) | 4 | carrier | 4 breaches labelled, all one fight (round 8's a38 to a43: the cutter told dead four times before Take Decisive Action); none since the line (FIGHT-PAST-ITS-END held at depths 2 and 3). | A word check for the foe told beaten: 3 flags on the 12 narrations sent the line, none right ("a panel by your knee sparks and dies"), and 2 of the 4 labelled breaches read. | None. The judge's verdicts stay logged. |
| [recommit] | logged | nothing | 0 (0) | 0 | unreached |  |  | A situation: a missed Fulfill Your Vow whose recommit is still the player's to choose. |
| [milestone] | logged | nothing | 10 (8) | 0 | carrier | No breach labelled. The bare line — "Tell the headway as the scene has shown it." — stated no fact, and was measured and cut (issue #410 D2; measures/milestone-line): asked with and without it on rounds 11 to 13's milestone requests, the narration told the headway in 45 of 45 both ways, and wrote the table's own words in 3 and 4 of 45. What is left is sent only where the move names its vow, and is then the one place its request says which vow the headway is on. |  | None. The kept long hauls sent the bare line; a line that names its vow has reached no kept run. |
| [named] | logged | nothing | 4 (3) | 0 | carrier | Sent once (round 13's a9); its reply wrote the go-between into the plan as asked. CLUE-NAMES-SOMEONE-THE-PLAN-DOES-NOT is the fault it answers. | Not built: "the reply's plans hold this plan's id" is exact, but one kept sample shows nothing, and issue #410 D3 moves when a who-vow's plan is decided. | Decided with D3 (the culprit at the first milestone): the line is rewritten or goes with that change. |
| [premise] | judge | judge and audit: logs only | 8 (5) | 6 | carrier | 6 breaches labelled, all a wound told on a character the sheet holds unhurt — read in code since by [sheet]'s harm check (10 flags on the labelled set, 10 right). No breach labelled of a refusal's other claims. A judge is asked and only logs. |  | None: its one family of breaches is the harm check's. |
| [offer] | logged | audit: logs only | 144 (13) | 1 | measured — `measures/offer-work` | 1 breach labelled (run 20261124-0321's a4: the journey told, then offered). The closing sentence that offers the move is there in every narration sent the line. Asked with and without it (issue #410 D2; measures/offer-line, then offer-work): where the player's line sets about the work the offered move would decide, the work was told done in 1 of 60 replies with the line and 19 of 60 without — a wound bound, a patch on and the Repair offered as its test. Where the scene stops short by itself, and for a connection offered, nothing changed. | The pre-post judge failed its measure on it; the audit is asked and only logs. | None while the measure holds. The line does not hold a course offered: round 12's Set a Course was flown in 4 of 15 with it and 4 of 15 without. |
| [overridden] | logged | nothing | 0 (0) | 0 | unreached |  |  | A situation: a soft refusal the GM rolls anyway. |
| [state] | logged | audit: logs only | 255 (13) | 0 | carrier | TRACK-TOLD-AS-A-BOND held: none of the 163 narrations sent "… a connection, not a bond" tells a bond forged. | A word check for a bond told: 7 flags on those 163, none right — five are the closing offer of Forge a Bond, two are Tamsin's own "A bond,". | None. |
| [whereabouts] | logged | nothing | 85 (10) | 5 | held-by: [here] | 5 breaches labelled (rounds 6 to 9: the characters walked to another settlement; a connection present at the wrong station). [here]'s check reads all three ways it was broken: the fact block's location, its present, and the prose taking "you" there. |  | D2's measure for the line itself: it says again what [here] says, with who is elsewhere. Cut it, or fold the people into [here]'s line, if the fault rate does not move. |
| [made] | logged | nothing | 6 (3) | 0 | measured — `measures/players-shot-made` | PLAYERS-SHOTS-UNDONE, FIGHT-PREMISE-FORBIDS-THE-SHOT: the shot the player's own line fires before a fight is begun was held back, or denied. Without the line it was told as fired in 25 of 45 kept askings — 1 of 15 on an Enter the Fray whose fight is only offered; with it, in 45 of 45. | A word rule for "the guns fired": it read 23 of the 45 replies that told it, so it would ask again 22 that were right — not built. | None while the measure holds. The depth-2 checks S4.prose.fired and S4.prose.frayFired read it each run. |

## Kinds cut on a measure

Each was asked live, fifteen times an arm on at least three kept requests, with its line and without, and every reply kept (`test/ci/playwright/measures/<measure>`); the decision rests on the measure's `reading.md`. The code no longer has these kinds.

| Kind | Was | Sent | Breaches labelled | Measures | Cut | What the measures showed |
|---|---|---|---|---|---|---|
| [scene] | TELL | 70 narrations in 10 kept runs | 0 | `scene-line` | 2026-12-01 | A beat that opens a scene opened it where the characters are, and left the last scene's description behind, with the line and without (39 and 38 of 45 by the word rule; 24 read in full, no difference). RECENT SCENE's "THE SCENE BEFORE" and the scene block's "begins with this beat" head say the turn. |
| [place] | NOT SO | 22 narrations in 9 kept runs | 0 | `place-line` | 2026-12-01 | On the first blow of a fight begun at a berth, the narration kept the ship at her berth in 45 of 45 both ways, and the fact block gave her position in 2 of 45 with the line and 7 of 45 without. |
| [oracle] | TELL and NOT SO | 10 narrations in 10 kept runs | 1 | `oracle-line`, `oracle-against-scene` | 2026-12-01 | The answer was told as the oracle gave it in 45 of 45 replies with the two lines and without — and in 45 of 45 again where a NO was rolled against a scene that had shown someone aboard, long haul 3's own request (the one labelled breach) among the samples. The mode's role says the answer binds; the follow-up's block gives it. |
| [dice] | NOT SO | 148 narrations in 7 kept runs | 1 | `dice-line`, `dice-contradicted` | 2026-12-01 | No narration contradicted the dice in 45 of 45 replies with the line and without. Where the player's line was written to contradict them, the narration went along with the line in 9 of 45 with it and 6 of 45 without. What it leaves open is DICE-FACT-YIELDS-TO-THE-LINE. |

## The kinds a check in code reads

| Kind | Class | Read by | Sent (runs) | Breaches labelled |
|---|---|---|---|---|
| [letgo] | floor | code: a floor | 169 (12) | 0 |
| [quote] | certain | code: asks again | 358 (8) | 0 |
| [chosen] | floor | code: a floor | 0 (0) | 0 |
| [chosen-since] | floor | code: a floor | 10 (6) | 0 |
| [vow] | floor | code: a floor | 11 (11) | 0 |
| [clue] | floor | code: a floor | 8 (6) | 0 |
| [culprit] | floor | code: a floor | 2 (2) | 0 |
| [escalation] | floor | code: a floor | 0 (0) | 0 |
| [match] | certain | code: asks again | 14 (8) | 0 |
| [sheet] | certain | code: asks again | 598 (13) | 0 |
| [apparatus] | certain | code: asks again | 611 (13) | 0 |
| [unsaid] | certain | code: asks again | 48 (12) | 1 |
| [arrival] | certain | code: asks again | 16 (8) | 0 |
| [here] | certain | code: asks again | 409 (9) | 0 |
| [answered] | certain | code: asks again | 10 (1) | 0 |
| [person] | certain | code: asks again | 446 (9) | 0 |
| [cutaway] | certain | code: asks again | 0 (0) | 0 |
| [material] | certain | code: asks again | 8 (6) | 0 |

## Sent, run by run

| Kind | 20261123 | 20261123-1459 | 20261124-0321 | 20261124-213912 | 20261125-164201 | 20261125-225635 | 20261125-232143 | 20261126-030646 | 20261126-184225 | 20261127-041734 | 20261127-202557 | 20261128-052235 | 20261128-234159 | 20261129-160011 | 20261202-022144 | 20261203-064940 | 20261210-110751 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| [letgo] | 0 | 0 | 0 | 0 | 19 | 1 | 16 | 1 | 21 | 6 | 0 | 15 | 18 | 23 | 11 | 16 | 22 |
| [quote] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 54 | 42 | 42 | 42 | 40 | 47 | 43 | 48 |
| [journey] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| [outcome] | 0 | 0 | 0 | 0 | 18 | 12 | 21 | 17 | 31 | 19 | 18 | 18 | 17 | 19 | 19 | 19 | 21 |
| [stakes] | 0 | 0 | 0 | 0 | 12 | 10 | 16 | 11 | 25 | 14 | 11 | 12 | 11 | 11 | 13 | 13 | 15 |
| [price] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| [spend] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 1 | 1 | 1 | 0 |
| [cost] | 0 | 0 | 0 | 0 | 0 | 0 | 3 | 0 | 4 | 1 | 0 | 1 | 1 | 1 | 0 | 3 | 1 |
| [chosen] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| [chosen-since] | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 1 | 4 | 0 | 0 | 0 | 0 | 1 | 0 | 1 | 1 |
| [fight] | 0 | 0 | 0 | 0 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| [foe] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 4 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| [vow] | 0 | 0 | 0 | 0 | 1 | 0 | 1 | 1 | 1 | 0 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| [recommit] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| [milestone] | 0 | 0 | 0 | 0 | 2 | 0 | 2 | 1 | 1 | 0 | 1 | 1 | 1 | 1 | 0 | 0 | 0 |
| [clue] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 2 | 1 | 2 | 1 | 1 |
| [culprit] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 1 |
| [named] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 0 | 2 |
| [escalation] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| [match] | 0 | 0 | 0 | 0 | 0 | 2 | 3 | 1 | 3 | 0 | 0 | 1 | 2 | 1 | 1 | 0 | 0 |
| [premise] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 3 | 0 | 1 | 2 | 0 | 1 | 1 | 0 |
| [offer] | 0 | 0 | 0 | 0 | 9 | 4 | 9 | 9 | 11 | 20 | 10 | 11 | 11 | 13 | 11 | 12 | 14 |
| [overridden] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| [state] | 0 | 0 | 0 | 0 | 19 | 7 | 14 | 22 | 21 | 26 | 19 | 24 | 20 | 21 | 21 | 20 | 21 |
| [sheet] | 0 | 0 | 0 | 0 | 47 | 24 | 46 | 44 | 56 | 56 | 44 | 45 | 44 | 47 | 49 | 46 | 50 |
| [apparatus] | 0 | 0 | 0 | 0 | 47 | 24 | 46 | 44 | 56 | 58 | 45 | 47 | 45 | 48 | 50 | 50 | 51 |
| [unsaid] | 0 | 0 | 0 | 0 | 0 | 2 | 4 | 4 | 4 | 2 | 5 | 4 | 4 | 5 | 6 | 4 | 4 |
| [whereabouts] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 14 | 16 | 5 | 15 | 15 | 1 | 16 | 1 |
| [arrival] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| [here] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 51 | 53 | 41 | 43 | 41 | 44 | 46 | 44 | 46 |
| [answered] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | 0 | 0 |
| [made] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 2 | 2 |
| [person] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 57 | 58 | 45 | 45 | 44 | 48 | 50 | 48 | 51 |
| [cutaway] | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| [material] | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 1 | 1 | 0 | 0 | 1 | 3 | 0 | 0 | 0 |

A run before 20261125-164201 sent its lines without a kind's tag, so its row of noughts says nothing. "Breaches labelled" counts the reviews' labels
(`judges/set.json`, rounds 1 to 9), a seeded breach not among them; a kind the reviews never labelled reads 0.
