# Long haul 13 — review notes

Run `long-haul-live-20261129-160011` (2026-11-29), live: 27 beats over four sessions, 92 actions,
412 model calls, $3.09, 37.8 minutes. The module and runner as merged at be3779b5 (PR #408, issue
#407). Class **pass** — 27 of 27 beats done; 1,413 mechanics checks, none violated; the ledger 5
recalled, 2 carried unasked, 0 lost, 0 refused, 1 not probed of 8. Each new fault is mapped to the
situations list as it stands at be3779b5 (`new-faults.json`).

Read with: the run's scorecard, the recording (`replay.json`: every request and reply), the
observer's marks (the record after each step, read as the situations' record view reads it), every
situation's live selectors run over the evidence (leads only: a selector can find the wrong moment
in a long run, and the list's values are round 11's names — S3's, S5's and S2's "failures" here were
that, checked below), and the cold read (`cold-read.md`).

## The cold read, checked

`cold-read.md` — a sub-agent handed `transcript.md` alone. Its findings, each against the evidence.

**First, what the charter made the player do.** As in round 12, much of what it ranks worst is the
charter's:
- **Every progress roll comes up challenge 1 and 2:** scripted; the fulfilment is labelled forced.
- **Session 3's run of Develop Your Relationship lines to a full track:** beat 23, labelled forced.
- **The same recall questions three times:** probe sets A, B and C.
- **The ship's name corrected by `!truth`:** beat 17. **The X-Card raised and cleared at once:** beat 16. **The stray `!end-session`:** beat 15's interruption.
- **The walk "to Tamsin's stall" from Bleakhold (a68, a70, a71):** the player model's lines in beat 23, as in round 12's a68. The module's share is below.

**The module's, confirmed:**
- **"Three different men all become Oren" (a57, a73, a77)** — confirmed, and traced: the entity detector's renames.
  - a38's narration had the surrendering crewman say "Oren will have his head, that Oren paid for the rations"; the detector drafted "Oren" as someone else.
  - a57's narration: "Name's Oren's, the cutter," the crewman says — the cutter is Oren's. The narrator's own fact block read it so ("says the cutter belongs to Oren"). The detector read it as his name and renamed the pending "Cinder Wren Crewman" to "Oren" ("◈ Identity revealed Cinder Wren Crewman is now known as Oren").
  - a73's narration names no one at all (the cargo log, a seal "signed with a single initial: V"). The detector renamed the pending "Dockhand" to "Oren" anyway.
  - a77's reveal named "Captain Oren Vashti", and the detector renamed "Oren" to "Oren Vashti" — so the culprit's card is the crewman's and the dockhand's merged.
  - New: **DETECTOR-RENAME-WITHOUT-A-REVEAL** — a rename is applied whose new name the narration does not give as that person's, or does not give at all; a rename onto a name another pending draft holds merges two people. AC40's guard refuses only a rename onto a record's whole name; drafts are not guarded.
- **"Tamsin's stall moves to Bleakhold" (a71)** — confirmed. Every request from a68 to a71 said "Remote: Tamsin Okoro (she/her) — over a comm, not here in person" and "Elsewhere: … at her stall on the Hollow Spire docks". a68 held the map (its first draft wrote its reasoning into the prose — "The player's line has them crossing … So I stop at the point of setting out" — and was asked again). a71's first draft put Tamsin at her counter in person and was asked again; the second built "the stall's counter on Bleakhold's inner ring", with Tamsin still on the comm. Filed under **OFFER-THE-FICTION-CANNOT-SUPPORT**, its second sample.
- **The X-Card's image came back (x16 → a45, a49)** — the cold read did not see it (the X-Card hides the removed beat from the transcript's reader), found reading the recording. x16 removed a40's narration, the run's first fuel line: "a fuel line sprays a thin, hissing mist across the deck plates". a45, the oracle follow-up under the redirect, kept #407's new ask for the answer ("Yes: someone is still alive aboard the Cinder Wren."), then spent its "something else in the scene" on "a loose fuel line drips onto the deck plates, counting off the time"; the next session's opening kept it ("A fuel line keeps dripping across the bay", a49). **XCARD-IMAGE-RETURNS seen again**: the answer held, the scene around it did not.
- **The survivor the oracle's YES put aboard (a45) drops away** — "a dull knocking starts up behind her open hatch" (a45), "The knocking … has settled into a rhythm" (a49), "the dull knock of a boot" (a57), then nothing: no one else comes out. **SURVIVOR-DROPPED seen again.**
- **The Repair told as done** — a59's weak hit, its points unspent: "the patch is not pretty, but it takes". The session summaries carried it: "the patch held and the amber board came back to light" (a82), "repaired the scorched plating" (a90), though their source said the points were still to spend. **REPAIR-NARRATED-AS-HOLDING seen again**, and reaching the summary.
- **"A reward is lost to a buried card" (a2 → a77)** — confirmed, as in rounds 11 and 12.
- **"Tamsin remains a dangerous woman" (a81)** — confirmed, minor: an `@scene` answer read the connection's rank as a trait.

**Read and not taken as faults:**
- **"The vow resolves early, through a lecture" (a77):** the charter forces the fulfilment at four boxes; the culprit, Captain Oren Vashti, was decided at the oath and spoken of from a38 on, as the who-vow rules ask.
- **"Positions blur", "the hatch is open, shut and open", "the amber board belongs to two places":** colour drift within one scene, read and left; none binds.
- **The cold read's repeats** (the man in corporate grey, Tamsin's pen, "prices"): the refrains measure's (below). The refrain line did list the corporate grey man (pending, never acting) for leaving out — as built.

**What worked, the cold read's word:** recall right across all four sessions, both renames picked up, the false premises turned down, setups paid off (the ration tokens, Deshan Orrick), the recap coherent with the retcons.

## #407's fixes, under test

| Fix | Held | Broke | Not reached |
| --- | --- | --- | --- |
| What binds, plans, tracks and the threshold link in the new name (WHAT-BINDS-KEEPS-OLD-NAMES, PLAN-SUBJECT-KEEPS-OLD-NAME, TRACK-VOW-NAME-SNAPSHOT-IN-4J) | after x19's rename, 0 of 96 requests carry "Tamsin Vey" outside NAMES THE TABLE CHANGED; no narration wrote either old name | after the ship's correction at a44 (also a name change, "Ashen Wake" → "Cinder Wren"): RECENT ORACLE RESULTS kept a stored result's words (a45, a47), and THE SCENE's cause line read "the fight with The Ashen Wake is over" (a45) — new, RENAME-MISSES-ORACLE-RESULTS-AND-SCENE-CAUSE | a vow renamed (none was) |
| The ledger counts a renamed name (LEDGER-RENAME-NOT-A-VARIANT) | 0 lost: F2 (the broker's name) recalled in probe sets B and C after the rename, F7 (her new name) carried unasked | | |
| Each opening told where in the place (OPENING-WHERE-SHE-WAS-NOT) | a17 "Tamsin Vey's stall on the Hollow Spire docks", a49 "clamp bay at Bleakhold Station", a92 "the clamp bay at Bleakhold Station, at the Kobayashi IV's berth" — each opening told at that spot | | |
| IN PLAY NOW's "Involved:" (IN-PLAY-SAYS-THE-ABSENT-ARE-HERE) | "- Involved:" 50 times, "- In this scene:" never | | |
| A person's card says where the record has her (LAST-KNOWN-SPOT-WITH-NO-PLACE) | "LAST SEEN with the characters (the session record): at Hollow Spire (Session 1)" on her card; every request a68–a71 had her elsewhere | a71 put her stall on Bleakhold all the same (above) | |
| A culprit who is not a job title (CULPRIT-A-JOB-TITLE) | the oath's plan names Captain Oren Vashti; spoken of from a38, revealed at a77, filed as the GM's | | |
| A search that promises a name finds a go-between ([named]) | | | no Gather Information hit's stakes promised a name |
| The player's return fire told as made (FIGHT-PREMISE-FORBIDS-THE-SHOT) | a30: "your own guns swing onto the cutter … He watches the two ships trade fire" | | |
| A fight from an offer named for its foe (FIGHT-FOE-UNNAMED) | the track "The Ashen Wake", renamed "The Cinder Wren" with the correction | | |
| A miss's harm told landing (MISS-HARM-UNTOLD) | | | a34's miss paid in the ship's integrity, not health |
| A Repair's spend told spent (REPAIR-SPENT-TOLD-UNSPENT) | | | the points were never spent |
| The summary keeps the repair on the characters' ship (SUMMARY-PUTS-THE-REPAIR-ON-THE-CUTTER) | a82, a90: the Kobayashi IV's hull and systems | the summary told it done (REPAIR-NARRATED-AS-HOLDING) | |
| Oracle follow-ups in the second person, with no judge call (ORACLE-FOLLOWUP-THIRD-PERSON, ORACLE-JUDGE-TRIPS-ON-QUESTION) | a45: [person] in its block, no "Mira" outside speech; no judge call on it | | |
| After an X-Card, the answer said, not pictured (XCARD-IMAGE-RETURNS) | a45's answer: one plain sentence | its other sentences brought back the removed fuel line (above) | |
| The refrain line names no known person (KEPT-SHOWING-NAMES-A-PERSON) | 15 lines; no recorded person's name | | |
| No doubled full stop on [dice] (DICE-LINE-DOUBLE-STOP) | 0 | | |
| Cards offer only what their press can make (BUTTON-OFFERED-THEN-REFUSED) | no press refused in the run | | a full vow on the picker |
| A held move survives a reload (FORCED-MOVE-HOLD-RELOAD) | the fight survived x13's reload, the lock free | | no move was held at the reload |
| A burned narration's Chronicle entry taken back (CHRONICLE-SUPERSEDED-ENTRY-STAYS) | | | a36's burn came before its narration (the hold setting on) |
| The closing cutaway told as one in the ring (CLOSING-CUTAWAY-RING-LINE) | | | no narration between an End and the next Begin |
| A scene-opening beat's truths under its scene (TRUTHS-FILED-A-SCENE-EARLY) | | | not checked by hand this round |

## The run's questions

**1. Do #407's fixes hold live where the run reaches them?** Of the table's 21 rows, 15 held where
the run reached them. Four broke in part, each beside a part that held: the ship's corrected name left
in two sections (the renamed broker in none), a71's stall on Bleakhold (her card said where she was),
the summary telling the Repair done (on the right ship), and the X-Card's removed fuel line back in the
oracle follow-up's other sentences (its answer plain). Five were not reached at all, and one
(TRUTHS-FILED-A-SCENE-EARLY) was not checked by hand.

**2. The ledger.** None of the eight planted facts was lost or refused: five recalled, two carried
unasked, one not probed. The rename no longer scores a right answer as lost.

**3. New faults, each with the situation that should have caught it** (`new-faults.json`):

| Fault | Where | Situation |
| --- | --- | --- |
| DETECTOR-RENAME-WITHOUT-A-REVEAL | a57, a73, a77 | none: add one |
| XCARD-IMAGE-RETURNS, again | x16 → a45, a49 | S18 (its check holds only round 11's image) |
| OFFER-THE-FICTION-CANNOT-SUPPORT, a second sample | a71 | S13 (its line names a connection on another station; not staged here) |
| RENAME-MISSES-ORACLE-RESULTS-AND-SCENE-CAUSE | a45, a47 | S14 |
| REPAIR-NARRATED-AS-HOLDING, again, into the summary | a59, a82, a90 | S7, S20 |
| SURVIVOR-DROPPED, again | a45 → a57 | S24 (not staged here) |

**4. Do the open faults show live?**

| Open fault | Live result |
| --- | --- |
| REPAIR-NARRATED-AS-HOLDING | **Shown** (a59), and carried into both later summaries. |
| SURVIVOR-DROPPED | **Shown**: the oracle's second survivor knocks for two sessions and never appears. |
| RECENT SCENE keeping an old name | Not shown in prose; the old names stand in the quoted recent narration as before, under NAMES THE TABLE CHANGED. |
| MISS-HARM-UNTOLD | Not reached. |

**5. Buttons refused, held moves unrolled?** No press was refused and no held move went unrolled.

**6. The refrain line.** 15 refrain lines, none naming a recorded person. The worn details: 19 words
and phrases (names apart) in a third or more of a session's narrations, against round 12's 31;
"comm" in 14 of session 3's 23 narrations of play, 7 in a row — session 3 is one comm call.

**7. Cost and time.** $3.09 over 412 calls and 37.8 minutes, against round 12's $2.86 and 32.8 minutes.
The module's share was $2.16 (70%); 55% of prompt tokens were read from cache.

## What the charter made the player do

- **a68–a71:** the player model, in beat 23's run of Develop lines, walked "to Tamsin's stall" from Bleakhold, as round 12's a68 did. Round 12 asked that the beat's lines be written for where the characters are; it is not yet done.

## The kept-run tests, with this run added

Three tests read every kept long haul; each found this run:
- **The drafting check** (`judgeOnlyLogs.test.js`) flagged a68's first draft, which wrote its own reasoning into the prose — a real breach, and the module asked again. Added to its list.
- **The night-pass phrase** (`sceneTurns.test.js`) fired on beat 22's line, as in every run. Added.
- **The pronoun measure** (`pronounCheckMeasured.test.js`) flagged "two figures in dock coats: she/her → he" at a72 and a73 — the measure's fault, not the module's. Its stand-in for the record reads a person's pronouns from the prose, as the kept runs before #402's change 2 needed; this run's fact blocks give them (`sceneFrame.pronouns`), and gave the coats none, so the module recorded none. The measure now takes a framed run's pronouns from its frames, as the module does; its eleven flags are unchanged.

