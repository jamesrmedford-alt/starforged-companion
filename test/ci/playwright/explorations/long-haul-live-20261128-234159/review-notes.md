# Long haul 12 — review notes

Run `long-haul-live-20261128-234159` (2026-11-28/29), live: 27 beats over four sessions, 90
actions, 406 model calls, $2.86, 32.8 minutes. The module's `src/` as merged at 237af6e5 (no
`src/` change since); the runner as at c12b715a. Class **pass** — 26 of 27 beats done, beat 22
(Recover) not exercised (nothing spent); 1,392 mechanics checks, none violated; the ledger 4
recalled, 3 carried unasked, 0 lost, 0 refused, 1 not probed of 8. Each new fault is mapped to the
situations list as it stood at c12b715a (`new-faults.json`).

Read with: the run's scorecard, the recording (`replay.json`) and the observer's marks (the
record after each step, read as the situations' record view reads it), every situation's live
selectors run over the evidence (leads only — a scenario's selector can find the wrong moment in
a long run, and the list's values are round 11's names), and the cold read (`cold-read.md`).

## The cold read, checked

`cold-read.md` — a sub-agent handed `transcript.md` alone. Its findings, each against the
evidence:

**First, what the charter made the player do.** Most of what the cold read ranks worst is the
charter's, not the module's:
- **Every progress roll comes up challenge 1 and 2:** the charter scripts them, its vow fulfilment labelled forced.
- **Session 3 is one long comm call grinding a track:** beat 23's run of Develop lines, labelled forced.
- **The 21 recall questions:** the probe sets.
- **Four props planted in a row:** beat 5.
- **The back-to-back session breaks and the stray `!end-session`:** beats 6, 15 and 20, the last the interruption beat.
- **The two renames:** beats 17 and 19.
- **The X-Card raised and cleared at once:** beat 16.
- **The distress call from nowhere:** beat 8's expedition.
- **a68's walk "to Tamsin's stall" from another station:** beat 24's line.

**The module's, confirmed:**
- **"The mystery is solved before play starts" (a2, a75)** — confirmed, and traced. The spotlight cutaway at Begin a Session, before the oath, showed the raiders' quartermaster taking the coordinates from the Spire's priest. Its drafts were offered at the oath as people met, so the plan took them, and the reveal repeated the cutaway. That is CUTAWAY-DRAFT-OFFERED-AS-MET (the open design call) reached live, with CULPRIT-A-JOB-TITLE's case fault below.
- **"The one suspect she does find, Dessa Halloran … is never mentioned again" (a71)** — confirmed: CLUE-NAMES-SOMEONE-THE-PLAN-DOES-NOT.
- **"The survivor never appears" (a42 → a63)** — confirmed as a dropped thread, not a broken check. a63's request carries the oracle's YES and its [dice] line, and the narration, aboard the very ship, neither denies nor shows the survivor.
- **"The fight track is just 'the enemy'" (a28–a35)** — confirmed: FIGHT-FOE-UNNAMED. The detector also drafted the cutter twice ("Ashen Wake", a27; "Cutter", a28).
- **"Nothing has struck your hull yet" against the player's line (a27)** — confirmed: FIGHT-PREMISE-FORBIDS-THE-SHOT.
- **"The deadline doesn't age" (a21 → a81)** — confirmed, in an `@scene` answer after a night passed. #404's minimal deadline line is told only to the first beat of a scene that began because time passed. The deadline as a clock is not built.
- **"A reward is lost to a card buried in the stack" (a2 → a75)** — confirmed, as in round 11: the reward card came among a2's cards, and was never answered.

**Read and not taken as faults:**
- **"The bond doesn't count as trust" (a79):** an `@scene` answer held to what the story established, naming Tamsin "who has bonded with you" as the nearest.
- **Tamsin's reversal on the bond (a66 → a67):** the charter forced the bond at a full track.

**What worked, the cold read's word:** recall right across all three sessions, both false premises turned down, the map kept straight at a68, the sessions picking up where they stopped, and the numbers adding up.

## #404's fixes, under test

| Fix | Held | Broke | Not reached |
| --- | --- | --- | --- |
| The vow's answer told and bound at its fulfilment (REVEAL-FACTS-NOT-FILED) | a75: told, and filed as the GM's ("truth [gm] raiders' quartermaster — directs the raiding…", "truth [gm] Spire priest — sold the lane coordinates…") | | |
| A weak hit filed at its cost (WEAK-HIT-FILED-AS-CLEAN) | a3 (the oath), a9 (Gather Information): "— though not cleanly: a cost or a complication comes with it." | | |
| A fight's end filed as won (FIGHT-WON-NOT-SAID) | a35: "the enemy — You prevail: the fight is won." | | |
| The winning blow tells the milestone's clue (FIRST-MILESTONE-UNTOLD) | a35: clue c2 shown with the win | | |
| A Repair told begun, and summarised so | | | no Repair in the run |
| A culprit who is not a job title (CULPRIT-A-JOB-TITLE) | | a3 → a75: the plan names the raiders' quartermaster and the Spire Priest, both roles; "No name for the quartermaster is on the record" (a75); no R3 note posted — the role test's case fault (below) | |
| Clues played toward | the plan's four clues all shown by a72 | a71 told a name the plan does not hold (Dessa Halloran), never taken up (CLUE-NAMES-SOMEONE-THE-PLAN-DOES-NOT) | |
| No example name borrowed (EXAMPLE-NAME-IN-THE-STORY) | none of the old examples in any of the run's narrations | | |
| A clock vignette's people and pronouns | | | no clock advanced |
| `@scene` answers given no hidden plan | 17 answers; no suspected leak (the scorecard's hidden plans) | | |
| The player's shots not undone (PLAYERS-SHOTS-UNDONE) | the fray (a28): no "Nobody has fired" | a27: [premise] "never … a shot fired" beside [state] "a shot … the player's own line makes is made"; told "You have your hand on the firing controls" (FIGHT-PREMISE-FORBIDS-THE-SHOT) | |
| A connection kept to her place | a68: the first draft put Mira "at Tamsin's stall" (Hollow Spire, from Bleakhold); the module asked again, and the table read her keyed to the channel, with Set a Course offered | | |
| The X-Card's image kept away (XCARD-IMAGE-RETURNS) | | x16 → a42: the removed "cargo hatch … cycles open, and someone leans out" back as "her airlock cycling open, then shut, then open again. Someone is alive in there", its request carrying the first-image warning | |
| The narrator's own facts shown back (NARRATOR-FACTS-NOT-SHOWN-BACK) | 43 of 90 narrator requests show WHAT THE NARRATION HAS DESCRIBED | | |
| A blow before the fight's end not told as its end (FIGHT-PAST-ITS-END) | a34 (S22): the request's [foe] line, the prose not told beaten | | |

## The run's questions

**1. Do #404's fixes hold live?** Nine of the fixes reached hold (the table). Three broke:
- **the culprit is a job title again** — the plan was decided from session 1's cutaway, before anyone was met, and its two culprits are roles;
- **the player's shots were held back**, this time by the [premise] line, which #404's change to [fight] and [state] did not reach;
- **the X-Card's image came back** at the very next narration, with the warning in its request.

The clue played toward holds for the plan's own clues, but a71 told a name outside the plan. Three were not reached: the Repair, the clock vignette, and the miss that costs health.

**2. The ledger.** None of the eight planted facts was lost or refused. F1, F3, F4 and F5 were recalled; F2, F6 and F7 were carried unasked; F8 was not probed.

**3. New faults, each with the situation that should have caught it** (`new-faults.json`):

| Fault | Where | Situation |
| --- | --- | --- |
| CULPRIT-A-JOB-TITLE, again | a3, a75 | S1 |
| CLUE-NAMES-SOMEONE-THE-PLAN-DOES-NOT | a71, a75 | S17 (its contract has no check of the name a clue gives) |
| FIGHT-PREMISE-FORBIDS-THE-SHOT | a27 | S4 (its beats start at the fray, after the line that fires) |
| XCARD-IMAGE-RETURNS, again | x16, a42 | S18 (held at depth 2, four of five) |
| FIGHT-FOE-UNNAMED | a28–a30 | S4 |

Every one has a situation. Two are faults already fixed and seen again. Three point at a situation whose contract or beats stop short of the fault.

**4. Do the situations' open faults show live?**

| Open fault | Live result |
| --- | --- |
| IN-PLAY-SAYS-THE-ABSENT-ARE-HERE | **Shown**, in 29 requests over 28 steps from a55 to a86: "In this scene: Tamsin Okoro" while the characters are at Bleakhold. |
| PLAN-SUBJECT-KEEPS-OLD-NAME | **Shown** after the rename: "- NPC agenda — Tamsin Vey (id …)" in IN PLAY FOR THIS NARRATION in 22 requests, and in HIDDEN PLANS' heading in 8. |
| ORACLE-FOLLOWUP-THIRD-PERSON | **Shown in the request** (a42: no [person] line); its prose kept the second person. |
| OPENING-WHERE-SHE-WAS-NOT | **Shown** at all three openings: a17 was told "Place: Hollow Spire" where the closing had "Tamsin Vey's ledger stall, Hollow Spire docks". |
| WHAT-BINDS-KEEPS-OLD-NAMES | Not staged: no binding fact named her by her old name after the rename. |
| LAST-KNOWN-SPOT-WITH-NO-PLACE | Not seen. |
| REPAIR-SPENT-TOLD-UNSPENT, SUMMARY-PUTS-THE-REPAIR-ON-THE-CUTTER | Not reached: no Repair. |
| MISS-HARM-UNTOLD | Not reached: a31's miss named no suffer move. |

**5. Does the refrain line keep the worn details down?** Mixed:
- **Worn details:** 31 words and phrases (names apart) in a third or more of a session's narrations, the same 31 as round 11. Session 1 rose from 4 to 9, session 2 from 14 to 16, and session 3 fell from 13 to 6.
- **Session 1's refrain:** "rust-colored coat" in five narrations running (a9–a13).
- **Endings:** narrations ending on someone waiting, watching or still fell from 20 of 48 to 9 of 45.

This measure is not Part 7's: it counts repeated words, not repeated locked-in details.

**6. Cost and time.** $2.86 over 406 calls and 32.8 minutes, against round 11's $3.16 and 38.8 minutes. The module's share was $1.95 (68%), and 56% of prompt tokens were read from cache.

## What the charter made the player do

- **a68:** beat 24's bonded line walked the player "to Tamsin's stall" while she was at Bleakhold, and the module had to ask again. The beat's line should be written for where the characters are.
- **Beat 23:** the charter's run of Develop Your Relationship lines, six or more in one scene, is the charter's pace (it is labelled forced).

## Traced: why the culprit was a role and R3 said nothing

`storyPeople.js` namedByRole (~59) holds back a draft named by its role when every word of its name is in its own description. It lower-cases the word but tests it case-sensitively against the description, which it never lower-cases.
- **The case miss:** "Spire Priest", described as "A priest of Hollow Spire's dry cisterns …", matches "priest" and never "Spire".
- **At the oath:** so the cutaway's draft counted as someone met, and a3 was told "the people the story has met if one fits (Spire Priest)".
- **At the reveal:** a75's R3 read the plan as naming one person, met, so `revealFault` returned no fault and no note posted.
- **Why the fix passed before:** round 11's "Foreman" passed because "a foreman" is lower case in its description.
