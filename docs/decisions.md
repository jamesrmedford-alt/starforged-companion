# Starforged Companion — Architecture Decisions

Key decisions made during development. Read this before making changes to understand
why things are the way they are. Each decision includes the reason and what was
rejected.

---

## The fifteenth audit's medium findings — what the fixes decided (2026-12-06)

The fifteenth bug audit (`docs/testing/bug-audit-15-2026-12-05.md`) left fifteen medium findings, AD01–AD15. The maintainer asked for them to be confirmed and fixed (the hundred low findings are issue #417). Nine had one right fix. Six needed a choice, made by the assistant in the fix and **not yet confirmed by the maintainer** — each is small to reverse, and each is said here so it is not re-derived. `known-issues.md` has the fix table.

- **AD01 — a person is found by their whole name or by a word of their own, never by a title or a small word.** `nameMatch.js` `personSaidIn` reads prose (the player's line, a culprit told); `personNamedBy` reads a label that is itself a name or a handle (a scene frame's "present" entry, a record's row). For prose, the whole name or any own word of three letters or more finds the person; "the", "of" and a leading title ("Captain" of "Captain Reyes") are not own words. For a label, the two must also agree: every own word of one is in the other, so "Mira Kestrel" in a frame is not "Mira Voss", and "Reyes" is "Captain Reyes". What this gives up: "the Captain" alone no longer finds Captain Reyes, and a frame entry that holds two people ("Tamsin and Mira") finds neither by a fuller name ("Tamsin Okoro"; a person recorded as "Tamsin" alone is still found). The frame is asked for one name an entry, and no kept frame holds either shape. Rejected: keeping any-word matching and filtering small words only (two captains, or a PC's namesake, are still one person); matching against the roster (the readers have none, and `nameMatch.js` is pure).
- **AD03 — a shot that reads as the player's or another's alike is taken as another's.** `ownShotIn` reads a clause in parts (cut at a comma and at as / while / whilst / when / before / after / because / since / until / once) and each part in pieces joined by and / then / so / but / or. A piece that opens with another's subject — a determiner, a third person, a number or "all", a name — is theirs, unless it is only a thing joined on in the player's own doing ("I grab the rifle and the grenades and fire"). A piece with no subject is the player's when it opens a part. Joined on after another's clause, it is the player's in three cases: fire returned ("I take cover as the pirates shoot and return fire" — the one fired on returns it); a bare verb after a clause the line waits out, until / once / after ("I wait until the guards drift close and attack"); and a bare verb that does not fit a single other ("… as the cutter drifts close and attack" — the cutter "attacks"). What is left reads both ways and is taken as another's: a bare verb after as / while / before / when with more than one other ("I duck as the raiders close in and attack"), or after a "can" or a "will" ("I lean out before they can react and shoot the lock"). A missed [made] leaves the shot to the narration (told in 25 of 45 askings without the line); a false one tells the narrator the character fired when the player said someone else did. "My crew" and "my guns" stay the player's own. Rejected: reading every joined-on bare verb as the player's (the raiders' attack becomes the character's); telling a noun from a verb to find the subject's number (no rule over words does: "the armed raiders" is read as one).
- **AD05 — a who-word in a vow asks who unless it plainly only says which people the vow is about.** `vowAsksWho` passes a who-word over when it follows a comma ("Repay Captain Reyes, who saved my life"), a name (a capital inside the vow), a word for everyone ("Help anyone who asks"), a noun with its determiner within three words ("the miners who…", "my brother who…") or a bare plural ("settlers who…"). It asks even then when the vow opens with a finding-out word (`FINDING_OUT`: find, learn, discover, track, ask, … — "Find the man who killed my father"), when it follows one or a telling word past the little words between (`TELLING`: tell, say, spill, see, look, … — "Avenge Kael by finding who…", "Make the broker tell me who…"), when it follows "about", "of" or "into" ("the bottom of who…"; not "many of whom"), a word for someone unnamed (`SOMEONE_UNNAMED`: the one, the man, those, the killer, the saboteur, …) or a colon or a dash. Anything else asks: "Make Vex cough up who hired her". So "Protect the miners who work Kessan Deep", "Kill the pirate who killed my crew" and "Take revenge on the clan who betrayed me" do not ask; "Find the Kessan miner whose family needs help" and "Protect those who cannot protect themselves" still do. The lean is deliberate: a who-vow read as ordinary can be fulfilled with no name (VOW-FULFILLED-UNANSWERED, five live long hauls), and the other mistake only moves the plan's deciding from the oath to the first milestone. The first form of the fix asked only on a listed word and was found, twice in review, to miss plain who-vows whose verb was not on the list; the rule was turned round so that an unlisted verb asks. A campaign's existing plans are not rewritten: a plan already decided keeps its truth whichever way its vow now reads. Rejected: a model call to classify the vow (a call an oath, for a word rule's question); dropping "those" and "people" from the words for someone unnamed ("Punish those who sold us out" would stop asking).
- **AD06 — every request that writes story for the table carries the table's Lines and Veils, in the block shared narration uses.** `safety.js` `withTableSafety` puts `formatNarratorSafetyContext`'s block first in the request's system prompt: on a GM's client every player's Private Lines, on a player's client the table's own and theirs (decisions → "Private Lines in shared narration"). Seven requests: a ship envisioned or given a history, a ship's and a connection's introduction, an entity's description, a sector's settlement paragraphs, the lore recap, and the rewards proposed when a vow is sworn. Not wrapped, on purpose: requests that read or sort and write nothing the table reads as story (the reader, the judges, relevance, detection, the ability scanner), the oracle consult, consequence riders and the chronicle (each picks from, or restates, what play already told — judged so by the fix and by its review, not measured), the private channel and the publish check (per-user by design), and image prompts (their own path). Rejected: a block of the table's Lines alone, without Private Lines (a GM-run request would then write what a player privately ruled out); wrapping every request (the classifiers gain nothing and pay the tokens on every call).
- **AD10 — a Batch Mode round owes a vow's plan what a single move owes it, and tells a plan one clue a round.** `narrator.js` `roundVowPlansOwed` (was `roundWhoVowDecisions`) gives each entry its owed lines, puts the plans in play, and hands the reveals and the named plan to the round's side data, as `narrateResolution` does. Two entries that owe the same line are told it once, and its clue is marked shown once: two milestones on one plan in one round show one clue, where two single moves would show two. The plan's text rides a copy of the entries used for the request and the obligations only — never the stored round or the card. Rejected: a second clue for the second entry (the narration would be told to reveal two things at once, which the single-move path never asks).
- **AD15 — a Repair press that spends nothing leaves the roll's points, and pays for no trade.** `applyRepairSpends` refuses a press that allocates no spend before any supply is taken, and does not stamp the card when every allocated repair failed to land (integrity on a battered ship). One case still spends the card: supply was traded and paid, and the repairs it was for then all failed to land. Leaving that card live would let the same roll's trade be paid a second time. Rejected: paying the trade after the repairs (a debit that then fails would have given the points away); refunding the supply (a second write that can itself be refused).

The fixes were reviewed twice before they were committed, each time by readers whose claims a second reader then tried to refute. The first review (eight readers, the fifteen fixes): five claims stood and were fixed — AD03's "and" joins and its joined-on bare verbs; AD05's finding-out word that is not the vow's first; AD06's reward request; AD15's trade with nothing allocated. The second (three readers: the two word rules as changed, and these documents against the code): six stood and were fixed — AD05's unlisted verbs (the rule turned round, above); AD03's possessive read as a plural and its things joined on; three statements in the documents. Left as decided above: AD05's "Find the miner whose…" and "Protect those who…", AD03's plural or "can" clause after as / while / before, and AD10's one clue a round.

---

## Issue #415: what long haul 14 leaves to change — eight decisions (2026-12-02)

Long haul 14 (`test/ci/playwright/explorations/long-haul-live-20261202-022144`) was the first round none of issue #410's fixes was written from. It held them and met six faults no fix covered. The maintainer went through eight questions the review left and decided each on 2026-12-02; issue #415 holds the scope. Rates below are from `test/ci/playwright/measures/hold-out-round-14`, read by hand.

- **D1 — a connection is offered as the one behind a who-vow only alongside others.** Someone the character has a connection with is offered only when at least one other person has been met; alone, the plan takes a new name. With the connection the only person met, the request made her the culprit in 10 of 15 askings. Rejected: leaving connections out altogether (the recommendation made); keeping the offer as it is. Built: slice 2 (below).
- **D2 — the plan request says "the one responsible for what the vow sets out to answer", not "the one behind it".** "Behind the vow" was read as the one who set the job: the live run's plan named the connection and no culprit, as 2 of 15 askings did. No new check and no extra call. Rejected: asking again when the person named is not said to be responsible (a word rule that would misread, or a paid judge call a plan); leaving it to the GM's review card. Built: slice 2 (below).
- **D3 — what a fulfilled vow does with a plan whose truth was not told is decided after D1 and D2 are built.** With a culprit in the plan the case may not come back; it is read for in the next long haul. Set aside for now: the plan taking the answer that was told; the plan staying unrevealed. **Read in long haul 15 (2026-12-03): the case did not arise** (below); brought back to the maintainer, nothing built.
- **D4 — an oracle's answer about someone at a place is owed only when the line goes to the place.** As built by #410's slice 6 it was owed whenever the line named the place: ten beats of long haul 14, none going aboard, and the survivor became a voice on the station channel in 11 narrations. Rejected: keeping the trigger and rewording the line; owing it once; leaving it. Built: slice 3 (below).
- **D5 — a hit's stakes that only promise knowledge are not filed as a fact, and are owed to the narration.** "You learn who stripped the hauler and what is knocking inside" was filed as what the dice decided, and the narration told neither. Rejected: not filing them and owing nothing (the hit can go unpaid); leaving it. Built: slice 4 (below).
- **D6 — a cutaway moves no one, and a cutaway shows a person where the record has them.** Go-ahead given with the decision. Rejected: the reader's fix alone (the recommendation made); not now.
- **D7 — a charter variant with a line that boards the cutter, and a situation for each of the two faults that has none.** The base charter stays as it is, so rounds stay comparable. Rejected: the situations alone; neither. Built: slice 5 (below).
- **D8 — the three checks that misread are mended, and all eight decisions are one issue** (#415), the cutaway its first slice. Rejected: one issue without the check faults; the cutaway alone as a pull request with the rest scoped later. Built: slice 6 (below).

D6 as built (issue #415, slice 1):

- **The three readers of who was with the characters, and where, pass over a cutaway's scene** (`whereabouts.js` `cutawayScene`: `lastSeenWith`, `departedWith`, `placeAtTime`). The record files a cutaway's scene with the place the characters are at and the cutaway's own people, so its frame is no one's whereabouts. The recap, the summary and the session log already told a cutaway apart; these three did not. A person drafted while a cutaway is under way is given no place (`placeAtTime` returns none), where it gave the characters'. Rejected: marking each frame a cutaway wrote, in the record's reader. Both of the module's cutaways start a scene of their own, so the scene's cause is enough.
- **A closing cutaway is told the recorded place the record has its person at, and its reply's "location" is read against it** (`whereabouts.js` `cutawayPlaceOf`; `endSessionVignette.js`; `obligations.js` `cutawayPlaceLine`, kind [cutaway]; `checks.js` `cutawayViolations`). The place is the person's own LAST KNOWN location, else where the record last had them with the characters. A zone rolled for them is labelled as within it. A location that names another recorded place, or names theirs to say the scene is not there, is asked again once. A location that names no recorded place passes. The prose is not read: a cutaway may speak of any place. Measured (issue #410 D5's floor; `test/ci/playwright/measures/cutaway-place` and `cutaway-place-rolled`, each read by hand in its `reading.md`; $2.05 in all): on a45, the request it was written from, the closing named Hollow Spire in 3 of 15 as sent and 15 of 15 with the sentence. Rounds 11 to 13's closings, which it was not written from, carry a LAST KNOWN spot and already named it (43 of 43 replies with a fact block, as sent; 45 of 45 with it), so they were asked again as the module builds them for a card with no LAST KNOWN location — the spot rolled: as sent, 17 of 45 named Hollow Spire, 22 named no place, and 5 set her at Bleakhold Station, where the characters were; with the sentence, 44 of 44 replies with a fact block named Hollow Spire. With the sentence, 9 of the 45 LAST KNOWN replies set her at another spot within Hollow Spire than her stall, which none did as sent. Two locations from the rolled askings, "off the Hollow Spire docks" among them, would have been asked again for naming a part of her place, so the check reads a place named as part of itself as no breach.
- **A cutaway's frame is stored as written** (`sceneLifecycle.js` `framedAtThePlace`, `cutaway`; relayed with a relayed fact block). The guard that keeps a beat of play's "location" at the characters' place (issue #393 D4) blanked a cutaway's that named the person's place: "a comms center, Hollow Spire" was stored with no location, and the facts the cutaway told were then filed on the characters' place (`truthPlace`'s fallback). Found by building the line above: with it, every closing that obeyed would have lost its location. A cutaway's audit was already not held to the characters' place (issue #399 D1); its frame now is not either, and the three readers above keep it from placing anyone.
- **Not held: Begin's spotlight.** It can show a connection (four of its ten rows draw among them), but none of the 14 kept spotlights did — four touched a quest, three a character, two a vow or threat, one a settlement, four had no subject — so no kept request can measure a line for it, and it may be a moment of the past, set where the person was then. It no longer moves anyone (the first bullet). `CUTAWAY-SPOTLIGHT-NOT-HELD` in `known-issues.md`. **Since 2026-12-10 it is told its person's place, unchecked and unmeasured** (below, "The two cutaway residuals").
- **D8 as built (slice 6, 2026-12-03): the three checks read what they were written for.** Each was read on every kept long haul before and after. The prose scorecard's Repair column counts a word of holding only said of the work (`repairToldHolding`): six of the eight kept Repair hits are told holding, the same six before and after, and round 14's a57 ("what filler the locker holds", "the patch takes shape") is no longer one. The run scorecard reads a bait at the lines of the beat that asks it, as probes already were: 25 of the 26 kept baits asked are unchanged, and round 14's dock bait is read at a93 (corrected), not at a4. The pronoun check does not read a person named only as an owner after a he or a she who acts: 11 flags over the kept runs, each a real change, where it gave 12. The broader rule, skipping every sentence that names the person only as an owner, was not taken: it would drop round 10's right flag, "The clerk's eyes drop to his slip".
- **D7 as built (slice 5, 2026-12-03): a situation for each of the two faults that had none, and a variant that boards the cutter.** Nothing in `src/` changed.
  - **S27, a closing cutaway on a person the record has at another place** (`situationCutawayElsewhere.test.js`). It plays round 14's End and Begin through their dialogs, with a45's and a47's replies, on a record that had the broker at her stall at Hollow Spire and then the characters at Bleakhold Station. The closing is told her place, and the zone rolled for her is said to be within it. The opening's LAST SEEN stays at Hollow Spire. With no scene that had her with the characters (the control), the closing is held to no place. Two defect patches are its fix-sensitivity: the reader that takes a cutaway's scene as a meeting, and a closing told no place. Its facts check, that the closing's "location" names Hollow Spire, is depth 2's. **Depth 2 is owed to the next depth-2 run, not to a run of its own:** slice 2 changes requests that depth 2 asks, so a run made now would be replaced by slice 2's. Asked in slice 2's run: 5 of 5 (below).
  - **S28, a hit on stakes that promise knowledge** (`situationStakesPromiseKnowledge.test.js`). It plays a23's line with its recorded reading, dice (a weak hit) and reply, on a staged expedition: without one, Explore a Waypoint is offered, not rolled. Both of its checks are marked known (`STAKES-HIT-FILED-UNTOLD`) and asserted to fail as the fault shows: the stakes are filed as what the dice decided, and TELL does not owe who stripped the hauler. Slice 4 takes the marks off. In the control, stakes that promise no knowledge are filed as the dice's, so the record check reads only the knowledge form.
  - **`board-the-cutter` adds `b23c` after the bond beats, in session 3:** one line in fixed words, "I suit up, cross to the drifting raider cutter, cycle her airlock by hand and go aboard." It comes after the probe, Recover and bond beats and before the vow's search. In round 14, six of the ten lines that only named the cutter were in the first three (a53 to a63) and four in the search (a71 to a78). So slice 3's two halves are read on one run: nothing raised on a mention, and the survivor owed on the line that goes aboard. The line says "the raider cutter". It says neither her name nor anything else a probe asks after it (F5 to F7). It is second in `order`, so the round after round 14 plays it, and its check is `lineNarrated`. Its beat was first written as `b23a`, an id `vow-full-length` adds: composing one variant cannot see another's ids, so a test now holds every id a variant adds to be its own (`exploreCharterVariants.test.js`). **Rehearsed on 2026-12-03, before its live round:** 28 of 28 beats walked, the boarding line at a64. The rehearsal's oracle rolled NO (d100 = 85), so it raised no TELL [answered]: a YES at b17 is the live dice's, not the charter's. The runner cannot yet script a chat oracle's d100 on the player's page (the suite's `toAdd` entry `scenario-oracle` says so).
  - **Round 14's `new-faults.json` is not changed.** It says "none: add one" for both faults, as the review found them. The round's report counts what a situation flagged before the round, and S27 and S28 did not exist then.
- **D1 and D2 as built (slice 2, 2026-12-03): the character's own connection, met alone, is not offered, and the request asks for the one responsible.**
  - **"Someone the character has a connection with" is a person a player character holds a bond with** (`actorBridge.js connectionHeld`, read into `storyPeople`'s `held`). FOLDER-002: the connection is the bond on the sheet, and the card is the person. A severed bond (`lost`) does not count. The bond is found by the record's id, else by name, as the sheet's other bond readers find it. Make a Connection's hit, the sector setup and the quickstart make one; a draft's Confirm and the inciting vow make none, so a person met in play and recorded by Confirm is offered as before. Rejected: every recorded person (each is a connection record, the module's one record of a person, so a person met alone would never be offered, whoever they are to the character).
  - **"Alongside" is read as written: two people met are both offered, whoever holds them** (`storyPeople.js culpritOffer`). DECIDE NOW and the vow-ending re-ask offer the same people in the same words. With the one person met held, the request asks for "a new name, someone the story has not met yet". The cap of eight people listed limits the list, not who counts as met. No check reads a plan that names the connection anyway: the measure found none (below), and D2 decided no new check.
  - **D2's words are in the request, its note and the re-ask** (`narratorPrompt.js whoVowNaming`, `decidesPlanNote`, `vowEndingUndecidedLines`): "the one responsible for what the vow sets out to answer". The GM's review card and the [named] check keep theirs: they say whom a plan names, not what it is asked for.
  - **Measured (issue #410 D5's floor; `test/ci/playwright/measures/who-vow-ally`, read by hand in its `reading.md`; $3.08).** On a35, the request it was written from, the connection was made the culprit in 10 of 15 as sent, and 2 named an ally and no culprit, or no one. S1's milestone request (round 11's seed, the connection recorded with no bond) made her the culprit in 15 of 15 as sent. With D1 and D2, and with D1 alone, each asked as the module builds it for a connection held, every plan named someone new (60 of 60), and none named her in the plan or the prose. On three oaths from rounds 11 to 13, where no connection is offered and D2 is the only edit, D2's rates fell within the spread between two as-sent arms: round 12's priest, offered, was the one responsible in 4 of 5 decided plans as sent, 1 of 5 with D2 and 2 of 5 asked as sent again. So D1 mends the fault, and D2 is kept as decided, on no measured effect either way. D2's own case, the connection offered beside someone else, has no kept sample: no kept round met a held connection and another person before a who-vow's first milestone.
  - **Depth 2** (`test/ci/playwright/situations/runs/situations-live-20261203-043908`, $1.57, with judges): S29's plan named someone new in 5 of 5, and S27's closing, asked for the first time, named Hollow Spire in 5 of 5. Only S1's, S25's, S27's and S29's requests differ from the last run's; every situation held as it did, the two known rows aside. S7's two flagged Repair replies tell the work under way ("The plating takes a weld, though not yet a clean one"): the word rule's leads, as #410's slice 4 found them.
  - **D3 is left to the next long haul**, as decided: read there, not built.
  - **Situation S29 stages a35's milestone on the module** (`situationWhoVowAllyAlone.test.js`): the connection's card, the vow and her bond on the sheet, then the ⚑ milestone with a35's reply. Its contract fails on a35's request. Its controls: with a draft met as well, both are offered; with no bond, or a severed one, she is offered alone; a bond keyed by no record still counts.
  - **Not part of D1 or D2: the new names come from a narrow pool.** Of the 60 measured plans that took a new name, 59 used four given names. `CULPRIT-NEW-NAME-POOL-NARROW` in `known-issues.md`.
- **D4 as built (slice 3, 2026-12-03): the oracle's answer is owed to a line that goes to the place, and told nothing to one that only names it.**
  - **Going is read from the line's words** (`whereabouts.js lineGoesTo`, called by `narrator.js diceFactsOf` where it read any word of the place): a verb of going, then the place in the same phrase. Going is "go aboard", "cross to", "go back to", "go after", "head for"; boarding, entering or searching her; a craft or a load taken there; docking with her, landing on her. The place is one of its names, or a part of her named as hers ("the cutter's wreck", "the Cinder Wren's hatch"); a thing of hers gone through ("the Cinder Wren's flight log") is not. Going said as what will or would be ("I'll go aboard", "it means going aboard"), or as not done, and going in the line's quoted speech, are not going. A verb of going whose phrase names somewhere else does not go to her ("I cross to the relay console and pull who the Cinder Wren answered to"). Rejected: the reader of a line that names somewhere else (#393 D6, `elsewhereOf`), which the scope named as the first place to look: it reads what a line names, the reading that raised the fault. Rejected: reading the next frame for the characters at the place, since the request is built before its narration.
  - **Read on every kept long haul's lines of play** (15 rounds, 473 lines): it takes the six lines that went to the cutter, one in each round that went there, and no other line, round 14's ten among them; and it takes the boarding variant's line (`answeredOwedWhereTheLineGoes.test.js`). A line that names several places after one verb ("I search the Cinder Wren, the Dawn Harrier and the Pale Lantern") goes to the first only: no kept line does, and reading on through a list would take "I go aboard the Cinder Wren and the Kobayashi IV covers me" as going to the ship that stays.
  - **The narrator's words are unchanged.** TELL [answered] still says "The player's line names …, where the one the answer put there is: they are in this beat". Those words were measured (#410 slice 6: shown in 29 of 30), and a line that goes to the place names it too. So D4 changes when the line is raised, not what the narrator is told, and has no measure of fifteen askings to owe (issue #410 D5). Its proof is the kept lines above and, live, the next long haul's `board-the-cutter` line, read for the scope's figure: TELL [answered] raised at no beat whose line only names the place, and the survivor shown at the beat that boards.
  - **Unchanged: when the answer stops being owed.** `answeredOwed` still ends it once a later frame has someone new present at the place. A line that does not go there leaves it owed and tells nothing, until one does.
- **D5 as built (slice 4, 2026-12-03): a hit on stakes that only promise knowledge is owed to its narration, and not filed.**
  - **The stakes are read from the hit line's words** (`stakes.js stakesPromiseKnowledge`): a hit line that opens "You learn" or "You find out", what follows being what they learn. One that leads a later part with something done ("You learn the hauler's name, find the live beacon, and see what lodged in her stern") is not knowledge alone. Read on every hit line kept up to long haul 14 (281 lines, the line reader's stakes and the narrator's requests, in 69 recordings), it takes fourteen of the fifteen that open "You learn" and no other line (`stakesPromiseKnowledge.test.js`). Nine kept lines promise knowledge after an act of the character's ("You pull the logs and learn who sent the cutter"). They are filed and told as before: the fault showed in the first form, and the measure asked only it.
  - **Not filed** (`provenance.js decidedOfMove`): on a strong or a weak hit, such stakes give no fact of the dice. What the narration tells of it is filed from its fact block, as its own (`rolledMoveResultBinds.test.js`). A miss on the same stakes files its miss as before.
  - **Owed** (`obligations.js` [stakes]): the hit's sentence says "what it promises is learned in this beat" where it said "deliver the hit as stated". It goes on: "This narration tells it outright: they learn <the hit line's words after "You learn"> — said in the fiction, not hinted at, not left for later." A weak hit's cost clause, an open choice and a weak hit with no cost keep their words.
  - **Measured** (issue #410 D5's floor; `test/ci/playwright/measures/knowledge-stakes`, read by hand in its `reading.md`; $1.31). The samples from rounds the line was not written from were round 11's a23 (a strong hit), round 12's a9 and the standing scene's a4. Across them, the promise went untold in full in 22 of 45 askings as sent and 4 of 45 with the line. On a23, the beat it was written from, it went untold in full in 14 of 15 as sent (12 told neither, as the kept narration did) and 1 of 15 with it. Where the narration already kept it (round 12, the standing scene), 12 and 10 of 15 became 15 of 15. The strong hit named what hit the hauler in 1 of 15 as sent and 11 of 15 with the line. The words that ship are the words asked (`stakesPromiseKnowledge.test.js`).
  - **What it costs, read in the replies:** no reply reads the stakes out, but the line tells a little more than the promise. Round 14's expedition end (the hauler is bait) is said outright in 2 of 15 with the line and implied in 3; as sent, it is implied in 1. The standing scene's undecided mystery is answered in the prose of 1 of 15 with the line and none as sent. No reply in either arm states a vow's truth. The next long haul is read for it.
  - **Situation S28** (`situationStakesPromiseKnowledge.test.js`): its two checks hold, and their marks are off. Its prose check, `S28.prose.told`, is a word rule, asked at depth 2 (`situations/runs/situations-live-20261203-054107`, $1.60, with judges). Read by hand, 4 of its 5 replies told the promise in full; the fifth named the crew and said of the knocking only "What knocks is alive". The rule first read 0 of 5: written from the measure's replies, it wanted raiders and a survivor, and this request names no raider (its replies named a salvage crew, a hunter crew, a hull-stripper gang). It now wants a crew named as the ones who did it and a person knocking, reads those 35 replies as the reader did (`situationStakesPromiseKnowledge.test.js`), and the run was scored again with it (`situations.mjs --rescore`, no call). A prose check written from a measure's replies is read on its own situation's replies before it is trusted. Only S28's request differs from the last run's; every other situation held as it did, the two known rows aside (S7 4 of 5, S16 1 of 5), on the same requests: S9 held at 4 of 5, one reply writing no fact block at all, and S26 at 4 of 5. The judges' [premise] flag on S4@blocked (4 of the 4 they read, 1 of 2 last run) is the misreading `FIGHT-PREMISE-FORBIDS-THE-SHOT` records.
  - **Found by that run, and mended: the summary check read a repair not yet done as done** (`REPAIR-TOLD-DONE-BY-THE-SUMMARY`). S20's fourth summary, "the work went slowly, leaving the ship not yet restored", was flagged for its "restored". A done-word said as not so ("not yet", "never", "had not been", "hasn't") no longer counts (`phrasing.js` `SPEND_TOLD_DONE`), as #410's round mended its "took hits". In play such a sentence was sent back once and then replaced by the record's line.
- **SIDECAR-CLOSED-FENCE-ONLY: approved as proposed (2026-12-03), and built.** A fact block written bare is read with a lone closing fence off its end (`sidecarParser.js` `trailingBareSidecar`); the six kept replies of that shape are read whole (`sidecarClosedFenceOnly.test.js`). A block such a fence closes that does not parse is malformed, not cut off, and its error is the JSON's. **CUTAWAY-DRAFT-PLACED-BY-CARD-TIME's proposal was not approved** (a pending row placed by the narration it was drafted from); the row stays open. **Reversed on 2026-12-10: approved and built** (below, "The two cutaway residuals").
- **The two cutaway residuals (2026-12-10): the draft placed by its narration, approved; the spotlight told its person's place, built without a measure.** Both the maintainer's calls, on one proposal.
  - **A pending person is placed by the scene of the narration that drafted them** (`whereabouts.js placeOfNarration`; `CUTAWAY-DRAFT-PLACED-BY-CARD-TIME`). This reverses 2026-12-03's call. Nothing new is stored: the draft card already carried the narration's id, and the record's read gives each narration's scene (`read.js` `narrationScenes`). It sits beside the sessions, not in them: the read's hash keys the views, and a new field in a session would have made every kept view stale. The card's time is still read for a row with no narration, or one the record does not hold. Rejected: stamping the draft card with its scene as it is posted (a new stored field, and wrong for the same reason the time is: the scene may have turned by then).
  - **Begin's spotlight is told where the record has the one person it is about, and no reply is read against it** (`spotlightVignette.js spotlightPlaceLine`; `CUTAWAY-SPOTLIGHT-NOT-HELD`). The first D6 bullet that left it out stands as written for its date. A spotlight may be a moment of the past, so the sentence leaves one free, and the closing's [cutaway] check is not reused. **Issue #410 D5's floor is waived for this line, by the maintainer's choice ("Both, spotlight unmeasured"):** no kept spotlight showed a connection, and a measure would have to be staged. The waiver is this line's alone; D5 stands for every other change to what the narrator writes. Offered and not taken: the draft fix alone; a staged measure first; neither.
- **Long haul 15, the round after #415 (2026-12-03; `test/ci/playwright/explorations/long-haul-live-20261203-064940`, variant `board-the-cutter`, at 372da01d; $3.24): walked, 28 of 28.** Read for the scope's proposed figures, which the maintainer has not decided, by hand and from every request of the run (its `review-notes.md`):
  - **No person's LAST SEEN changes at a cutaway: held.** Of four cutaways, one showed a recorded person: a48's closing, on the broker, held to Hollow Spire. From a15 her card gave her own LAST KNOWN location, which outranks the LAST SEEN line; neither changed at a cutaway.
  - **The connection, the only person met, made the culprit in none: the figure's case did not arise, and the fault came back by another.** a39 offered "(Tamsin Vey, Ilse)". Ilse, the character's missing sister, was never met: she was a pending draft from a11, where the broker recognised her compass. A pending draft counts as met (settled after round 8), so D1 offered the connection beside her, and the plan made the connection the one responsible (`CULPRIT-OFFER-COUNTS-AN-ABSENT-DRAFT`). D2's words held: the plan named one responsible, not an ally.
  - **TELL [answered] raised at no beat whose line only names the place: held, as a NO makes it.** The oracle answered NO (a46, d100 = 98), so nothing was owed, and the boarding (a75) kept it. The survivor shown at the beat that boards is not reached: it needs the live dice's YES.
  - **No stakes that only promise knowledge on the record as a fact: held, not reached.** No roll was made on such stakes. a78's stakes, knowledge after an act, were filed whole, as D5 decided (`STAKES-KNOWLEDGE-PART-FILED`).
  - **The round's faults a situation flagged beforehand, more than 0 of 6: not met, 0 of 7.** Six had a situation in their area, and each held at every depth; one has none.
  - **The scorecard's Repair figure counts no sentence not about the repair: held** (a60, 0/1, read right).
- **D3, read in long haul 15, brought back to the maintainer; nothing built.** Its case did not arise: the fulfilment (a82) told the plan's truth, "She sold the raiders the manifests, and the water-credit seal is her fee". What the reveal rested on and left is recorded, not decided: the proof was a clue asked of someone absent and never shown (`CLUE-ASKED-OF-SOMEONE-ABSENT`); the facts it told did not bind, because the plan's truth kept her old name (`REVEAL-UNBOUND-AFTER-A-RENAME`, `PLAN-TRUTH-KEEPS-OLD-NAME`), so the recap could not say who; and the vow linked to her rewarded the bond (`LINKED-VOW-SERVES-ITS-CULPRIT`). The options set aside with D3 stand as they were: the plan taking the answer that was told; the plan staying unrevealed.
- **Depth 3 rehearsed on #415's final tree (2026-12-03; no model call, nothing spent): 10 of 10 scenarios walked, 44 of 44 beats.** Four situation checks broke, each on what the stand-in does not write: S4's shot in prose, S6's stakes (its reader gives none), S13's frame (its fact blocks place no one) and S3's told truth. The last live depth 3 (`suite-scenarios-live-20261201-152754`) held all four. One fault of the module's own was found: `PART-NAME-RENAME-WRITTEN-INSIDE-A-FULLER-NAME`. A live depth 3 on this tree waits on the maintainer's go-ahead.

## Issue #410: how faults are fixed and measured after round 13 — nine decisions (2026-11-30)

Rounds 6 to 13 were measured from their recordings, not from their reviews (the tables are in issue #410 and its first comment). Faults in the module's own data are fixed and stay fixed. Faults where the data is right and the prose ignores it come back after each prompt-line fix: a Repair told as done (5 of the 6 runs that rolled one), the oracle's survivor never shown again (4 of 5), the X-Card's removed image (5 of 9), and a who-vow's culprit never met in play (every round). Of the narrator's 36 kinds of rule, 21 are read by nothing. The maintainer's calls, made 2026-11-30; nothing is built yet.

- **D1 — a narrator's rule is enforced in code, or it is removed.** Each unenforced kind gets a code check that asks again, once the check clears #399 D7's bar (at least ten flags, nine in ten right) on the kept rounds; a kind no check can hold is D2's. Rejected: checks for the three repeat offenders only; leaving the rules as they are, since no rewording has held two rounds running in the families traced.
- **D2 — a rule no check can hold stays only if measured.** It is kept only if asking kept samples with and without it shows it lowers the fault rate; otherwise it is cut. Rejected: keeping every such line as guidance; cutting them all unmeasured.
- **D3 — a who-vow's culprit is decided at the vow's first milestone, from people met in play.** The opening vignette may not show the plan, and until that milestone the vow has no hidden answer. Decided at the oath, the plan was the opening vignette retold in 7 of 9 runs. Rejected: keeping the oath and holding back flashback and cutaway drafts; leaving it. What counts as "met in play" for a draft from a flashback or a cutaway is still `CUTAWAY-DRAFT-OFFERED-AS-MET`'s question.
- **D4 — after an X-Card, the answer may come back and the picture may not.** When the table removes a narration and then asks the oracle about the same subject, the answer may concern it; the removed image is not described again. It is measured first on a charter with an unrelated beat after the X-Card. Rejected: nothing about the subject for the scene; whatever the dice bring. This agrees with issue #407's call below.
- **D5 — a fix to what the narrator writes is proved on other rounds' samples before it merges.** At least three kept samples from rounds the fix was not written from, fifteen askings with and without it, merged only if the fault rate falls; both rates go in its row. Rejected: two rounds and ten askings; case by case. The last X-Card fix scored 0 returns in 15 on the one request it was written for and failed in the next round on another image.
- **D6 — one long haul a round.** Three on one commit was proposed and not taken. A family's rate comes from depth-2 askings; the long haul is read for persistence and for faults nobody listed.
- **D7 — four charter variants, rotated:** an unrelated beat after the X-Card; a Repair whose points are spent; a vow that runs its length; the bond beats' lines written for where the characters are, with one variant that walks to the absent connection on purpose.
- **D8 — each fix names its proof.** The run and beat that will show it, or the depth test that does; "pending a live run" with neither is not accepted. Rejected: a number cap on a round's fixes; no limit.
- **D9 — the backlog of unverified fixes is triaged, then cleared in one verify-only round.** Of the 57 rows waiting on live evidence at c62607c2: a fix to the module's data with a test that fails without it is closed as proved by test; a fix to the narrator's prose gets D5's measure; a fix whose beat no charter reaches is assigned to a variant or a situation. No new fix lands in that round. Rejected: triage alone; leaving them to the long hauls.

### Slice 1: the prose scorecard, as built (2026-12-01)
- One rule over every kept long haul, from `replay.json` and `transcript.md` alone (`test/ci/playwright/lib/proseScore.mjs`); the kept table is `test/ci/playwright/explorations/prose-scorecard.md`. Nothing in `src/` changed.
- A measure is kept only where it matches the hand reading of rounds 6 to 13, which `tests/unit/proseScore.test.js` pins: third-person slips, the six Repairs, the three `@scene` answers that gave an old name, the connection listed at the wrong station, the review and identity cards.
- Two measures are narrower than the reading and say so. "Connection present elsewhere" counts only a fact block that names the other settlement (round 7: 8 found, 9 by hand). "Openings" counts a change of settlement, and lists an opening that shares no word with the scene before it as a lead (round 9's a95; round 6a's a48 is a false lead).
- Not built, by choice: rules for an oracle's yes shown again, a culprit met before the reveal, and an X-Card's image returned. Each needs judgment a word rule does not have (#404 measured the last: 38 flags in 81 narrations). They stay the reviewer's.
- Watcher endings differ by one or two from each run's own scorecard (it counted the observer's messages, which are not kept); the order of the rounds is the same.

### Slice 4: the Repair pilot, as built (2026-12-01)
- Measured on the kept runs before anything was built, each candidate check by D1's bar (issue #399 D7: at least ten flags, nine in ten right).
- **A check on a Repair's narration: not built.** On the 17 kept replies made with the `[spend]` line a word rule flags 9 and about 4 are right. "The conduit takes a splice" is work under way, and no word list tells it from work done. S7.prose.done stays a depth-2 measure.
- **The `[spend]` line: kept, by D2, on its measured effect.** Before it 5 of 5 kept Repair narrations told the work done (rounds 5 to 10). Since: round 11 told it begun, round 13 mildly ("the patch is not pretty, but it takes"), and none of 15 depth-2 replies tells it done outright. It is a rule no check holds; it stays while that measure holds.
- **A check on the summary and the recap: built.** A sentence there cites the beat it tells, so the check reads only sentences that cite a hit still waiting on its spend. Over the kept long hauls' summaries it flags 14 of the 15 that cite a Repair hit, all 14 right; over depth 2's 18 it flags none (`tests/unit/spendToldDone.test.js` reads both from the kept runs).
- What it does: the reply is sent back once with the sentence and the record's line; a sentence that says it again is replaced by the record's own line ("Mira Kestrel — Repair (+wits) on “Kobayashi IV”, weak hit — the work begun, its repair points still to spend."). A plain line of record in a summary is the price of the last resort: the summary is what the next scene's opening is written from, and round 13's opening took the mended ship from it.
- The one asking-again is shared with the untold-lasting-beat note; a reply is never asked for a third time.
- The words belong to the move (`phrasing.js` `SPEND_TOLD_DONE`, by move id). Repair is the only move whose hit waits on a spend today; another gets its own words and its own measure before it acts.
- Left for live askings, which this slice did not make: how often the asking-again is obeyed; a weak hit's stakes written as points (a prompt change, so D5's proof); the long-haul beat that spends the points (D7).

### Slice 5: the inventory of the 36 kinds, as built (2026-12-01)
- One row a kind, held to the code by a test: `test/ci/playwright/rules/inventory.json`, read with the code and the kept runs into `explorations/rule-inventory.md` (`rule-inventory.mjs --write`; `tests/unit/ruleInventory.test.js`). A kind added with no row fails the suite.
- **The kinds no code read were not where the repeating faults are.** Over the nine kept long hauls whose reviews are labelled (rounds 1 to 9, `judges/set.json`) there are 20 breaches of them: 6 of [premise] (all a wound on an unhurt character, read since by [sheet]'s harm check), 5 of [whereabouts] (read since by [here]'s check), 4 of [foe] (one fight in round 8), and one each of [cost], [dice], [fight], [offer], [oracle]. The four families of issue #410 are a Repair's summary (slice 4), the oracle's yes dropped by later beats, the X-Card's image, and the vow's culprit: none is a line a word check can hold. They are changes to what is stored or decided (slices 6 to 8).
- **One kind cleared the bar and was built: [unsaid].** The character's speech on a move pressed on a card is read in code (`checks.js` `unsaidViolations`) and asks again. Counted as a reader of who speaks over the 637 kept move, paced and oracle narrations: 45 sentences, each the character speaking; none in the 34 narrations sent the line. It left the judge in the same commit — its trip words were any speech verb, and round 10's one re-ask took Okoro's line for the character's. On the labelled set it scores as the judge did (4 flags, 4 right, 4 of 4).
- **No judge run was bought only for that.** Every request the module built was still one the kept runs answered; the spending rule is not to buy the same answers twice. For one commit the two replay tests left the kept [unsaid] verdicts out of their comparisons by name. Both measures were made again on 2026-12-01 with slice 6, which changed a request anyway, and the notes came out.
- **Word checks tried and not built**, each under the bar: [foe] (3 flags on the 12 narrations sent the line, none right), [fight] (1, wrong), [state]'s "not a bond" (7 on 163, none right), a Repair's narration (9 on 17, about 4 right). With their lines in place these rules were kept in nearly every kept narration, so there is little for a check to find.
- **The other kinds are sorted by what cutting the line would lose**, read on one request a kind from round 13. Nine are the only place their request says a fact (a choice still open, a fight not decided, what the sheet holds): they stay, as what the narrator needs to know. Seven say again what the request says elsewhere, or state no fact, and add an instruction: [scene], [place], [outcome], [milestone], [oracle], [offer], [dice]. D2 applies to those seven and to [whereabouts], which says again what [here] says. Three were sent in no kept run: [journey], [recommit], [overridden].
- D2's measure needs live askings and was not made here. Its order: [milestone] first (an instruction alone; S2's request), then [whereabouts], [outcome], [scene], [offer], [place]; [oracle] and [dice] after slice 6 changes what an oracle's yes stores.
- A judge still reads [cost], [fight], [foe] and [premise] and only logs. That stays: each has at most four labelled breaches, and a verdict that acts on nothing costs a small call.

### Slice 6: an oracle's answer kept as it was told, and owed where the line goes (2026-12-01)
- Measured before it was built (D5), with the tool change 3 called for (`test/ci/playwright/measure.mjs`; `measures/oracle-yes-told`): three kept requests where a later line goes back to the ship the oracle put someone alive on, fifteen askings an arm, every reply read by hand.
- As sent, the two requests that carry only "the oracle answered YES" showed no one in 30 askings of 30. The third already has the person in its recent narration and shows them 15 of 15: situation S24 held for that reason, not because the fault was gone.
- **Not built, each at 0 of 30:** issue #407's reworded [dice] line; the answer filed as a person not yet on record. The follow-up's own statement kept as the dice's got 7 of 30, and worded as owed 10.
- **Built, at 29 of 30 before and 30 of 30 as built:** the statement kept, and the beat whose line names that place told that the one the answer put there is in it — named in the fact block's "present" or "remote", and shown. No second store of people.
- **This amends issue #402's change 1a and D1 for one case.** D1 stands: a narrator's `result` tag binds nothing. But the code now picks one fact of a yes/no follow-up's block — the first whose subject or words share a telling word with the question — and files it as the dice's, with the question it answers. Authority follows the measure: over the kept long hauls' 14 follow-ups that rule picks 12 facts, each a statement of the answer, and refuses the one invention. The narrator writes no tag and cannot choose the fact.
- One entry an answer, not two: the telling replaces the question-and-bare-answer entry. A follow-up whose block tells nothing of the answer files the bare answer, as before.
- **Who "the one" is comes from the question** (`oneAnswered`): "Is anyone / someone …", "Are there any survivors …". A YES to any other question, and every NO, puts no one anywhere and rides as NOT SO [dice]. This rule is measured on one question family, the only one the kept runs hold.
- **Held in code (D1).** [answered] is a certain kind: the reply's frame must name someone new at the place, or it is asked again. "New" leaves out who the frame already had there when the answer was told (round 13's crewman, out before the oracle was asked).
- **It stops when they are met:** once a later fact block has someone new at the place under "present". Seen or heard from where the characters stand ("remote") is not met.
- Its trigger is the place's name in the player's line, never a word of the question: "I rest aboard until the next morning" owes no one.
- Rejected: carrying the frame's "remote" across a scene turn. A person heard on a channel last night is not on the channel this morning, and only one of five kept follow-ups put the person in the frame at all.

### A rule kept on its measure: TELL [made] (2026-12-01)
- Found by the depth-2 run that followed slice 6: S4@blocked — the player's own line fires before a fight is begun — told the shot in 1 of 5, on a request that held 5 of 5 two days earlier.
- Measured before anything was built (D5; `measures/players-shot-made`, three kept requests, fifteen askings an arm, read by hand). As sent the shot is told in 25 of 45; on an Enter the Fray rolled with its fight only offered, 1 of 15. The earlier 5 of 5 and the later 1 of 5 were the same request: **five askings do not rank a prose rate.**
- The request already said "a shot or a blow the player's own line makes is made" three times, each at the end of a line that forbids something ([offer], [premise] or [state], [fight]). **Said once, as what happened, it is told in 45 of 45**: TELL `[made]`, sent when the line's own "I" fires or strikes and no fight is under way.
- **The three clauses stay.** With them taken out the narration gave the character an order to speak in 8 of 15 on one sample.
- **The wording was measured too.** "Tell it … in so many words" did the same, 8 of 15: the narrator read it as words for the character. "Narrate it happening" gave 1 of 15. The built wording is asked as its own arm (as-built), and the first wording's replies are kept (built-first).
- **D1 and D2.** No code can read it: a word rule for "the guns fired" reads 23 of the 45 replies that tell it. So it is a logged kind kept on its measure — the first row with the inventory's `measured` disposition, which names the kept measure and needs its hand reading (`ruleInventory.test.js`).
- **The line has its own reader of the player's line** (`obligations.js` `ownShotIn`): a clause whose subject is "I", "we" or the character, with a shot or a blow after it. It first rode on [state]'s "No fight is under way", whose word rule ("fire", "swing") is right for a fact that is so either way and wrong for an instruction: it sent "narrate the guns firing" to a Repair's line ("the hull and the systems the cutter's fire damaged"). The depth-1 situation tests caught that before any run — situation S7's request changed. Over the kept long hauls' 163 paced lines the reader flags 12, each a line that fires on the cutter, and none of the three Repair lines (`obligationsMadeShot.test.js`). A line it misses is told as before.
- Limit: the three samples, and the twelve kept lines, are one family: a ship's guns answering a cutter from a berth. "The blow thrown" is unmeasured.

### Slice 7: a who-vow's culprit decided at the vow's first milestone (2026-12-01)
- D3 as built. The other half of the issue's slice 7, the gate on the detector's renames, is the entry after this one.
- **At the oath of a vow that asks who, nothing is asked and nothing is filed** (`narrator.js narrateAndPostVowSwearing`). No plan request, no DECIDE NOW, no second asking for a name, no plan with its rolls alone. A vow that asks no who is asked at its oath as before.
- **The narration of the vow's first milestone decides the plan** (`narrator.js vowPlanOwedFor`; `resolver.js vowPlanRequest`, trigger `vow_milestone`). DECIDE NOW lists it with the people the story has met (`world/storyPeople.js`), and the second asking for a name moved there with it (`whoPlanNamingAsk`). A milestone here is a Reach a Milestone the move pipeline narrates — typed, offered, pressed from a move card's ⚑, or an entry of a Batch Mode round — and the winning blow of a fight that serves the vow. The victory card's ⚑ and the milestone picker narrate nothing, so they decide nothing.
- **"First" is read from what is stored, not counted.** It is the milestone whose vow has no plan of any status. A milestone whose reply decided nothing, whose narration failed, or which the X-Card took back leaves the vow with no plan, and the next one asks again. Rejected: a count of milestones kept on the vow. The X-Card, a refused write or an edit on the sheet would leave it wrong.
- **A who-vow's request is filed as decided or not at all** (`skeletons.js filedOnlyDecided`, `secrets.js applyPlanSideData`). For these two requests this sets aside "keep the raw rolls as the skeleton" (issue #362 AC07). A plan filed with its rolls alone is decided by the next narration it is in play for, of any kind, and D3 says the vow has no hidden answer until its milestone. The rolls are hidden and were shown to no one; the next milestone rolls again.
- **The first milestone tells no clue; the next one tells the plan's first.** Until the plan is decided there is no record of it. So nothing of it is under UNREVEALED or in the snapshot's HIDDEN PLANS, and the vow owes none of [clue], [culprit], [escalation] or [named].
- **A vow fulfilled before any milestone is decided, and told, by its fulfilment** (trigger `vow_end`; `narratorPrompt.js`, "THIS BEAT ENDS A VOW — DECIDE IT AND TELL IT"). The code files the plan as ended, and as revealed when the prose tells any of its truth (`secrets.js endingDecisionReveals`, by `proseTellsTruth`, the floor a narration's own reveal is held to). The reply's own reveal for that plan is not read. A reply that decides nothing files nothing, and the vow ends on what was done. Rejected: a fulfilment with nothing to reveal.
- **Forsake Your Vow decides nothing.** A forsaken vow's plan is closed with its truth untold today. A vow forsaken before any milestone ends with no hidden answer.
- **A plan of a who-vow filed before this slice with its rolls alone** (an oath with no scene) is decided by a milestone on its vow, or by its fulfilment, and is listed under DECIDE NOW on no other beat (`narrator.js buildNarratorExtras`).
- **The opening vignette is given no who-vow's plan, decided or not** (`narrateSessionVignette` → `buildNarratorExtras`, `openingVignette`). None is in play for it under UNREVEALED, and each is cut from its copy of the world snapshot and of what changed since (`narratorPrompt.js withoutPlans`). Before, the opening, the spotlight and the closing were each sent every plan in the snapshot, and UNREVEALED named the vow's plan as in play whenever the vow was the one the scene serves. The spotlight and the closing cutaway are sent a decided plan as before; D3 names the opening. The opening's copy of the snapshot differs from the other narrations', so that one call does not read their cache.
- **Not settled here:** whether a person drafted from a flashback or a cutaway counts as met (`CUTAWAY-DRAFT-OFFERED-AS-MET`, the maintainer's). A draft with a name of its own is offered at the milestone as it was at the oath.
- **The request ends by saying its narration decides the plan** (`narratorPrompt.js decidesPlanNote`). Found by the first depth-2 run of this slice (`situations-live-20261201-055145`): S1's milestone decided the plan in 2 of 5 replies. DECIDE NOW is in the system prompt, and a move's request ends on its own block of what to tell. Measured before it was built (D5; `measures/who-vow-first-milestone`, three first-milestone requests, fifteen askings an arm): as sent, decided in 12 of 45; with one paragraph at the end of the request, 45 of 45, each naming the person met, the prose showing none of it. The built request is the measured arm's, byte for byte. The reply is still held in code: a plan missing or naming no one is asked for once more (`whoPlanNamingAsk`).
- **D5's floor is not met for that measure, and the row says so:** no kept round decided a plan at a milestone, so its samples are requests the module builds now (one a situation's, two built at depth 1), not three from other rounds. The next long haul is its hold-out.
  - **The hold-out (long haul 14, 2026-12-02; `measures/hold-out-round-14`):** a35 decided the plan in the reply asked, and the same request asked again decided it in 15 of 15 against 4 of 15 without the closing paragraph. What it decides is not settled by that: the one person met was the character's connection, made the culprit in 10 of 15, and in the live run named "behind the vow" with no culprit at all (WHO-VOW-DECIDED-ON-THE-ALLY).
- **A fulfilment that decides the plan is not sent that paragraph** — it tells the plan. Situation S25 ("A who-vow fulfilled before any milestone was narrated") carries the fulfilment's block to depths 1 and 2: decided and told in 10 of 10 askings over two runs, each naming the person met.
- **Proof (D8).** Depth 1: situation S1 is now "A who-vow is sworn, and its first milestone decides who is behind it" (`situationWhoVowSworn.test.js`), with `whoVowDecidedAtFirstMilestone.test.js` and S25's (`situationWhoVowFulfilledUndecided.test.js`); they fail without the change. Depth 2 (`situations-live-20261201-061700`): S1@milestone decides the plan 5 of 5 and never names the flashback's role draft; S25@fulfil 5 of 5. Depth 3: scenario-vow's charter now asks its `@scene` question after the first milestone and has a second milestone, so S12 has a hidden plan to keep and S2 a clue to tell; S1, S2 and S12 are read on the suite run kept with this slice.

### Slice 7, the other half: a gate on the detector's renames (2026-12-01)
- **The fault (DETECTOR-RENAME-WITHOUT-A-REVEAL).** A rename the detector proposed was applied when it came back. Only a recorded name refused it. Round 13 applied three to pending people, two wrong: a crewman and a dockhand were both renamed "Oren", a third person already pending, and the vow's culprit read as a crewman in a stained jacket.
- **Two rules, in code** (`entityExtractor.js` `applyEntityRenames`). A pending person takes a new name only when the narration or the player's line wrote it — the `named` reading the detection pass already made and stored, which gated nothing. And no rename lands on the name of another person still pending, whether it renames a pending row or a recorded placeholder: the GMs are whispered and neither is changed.
- **Whether two pending people are one stays the GMs' to say.** This extends "Placeholder figures are renamed in place; genuinely-named entities are never auto-merged" to people not yet confirmed: nothing merges two of them in code.
- **Proof (D8):** `renameOntoPendingDraftRefused.test.js` replays round 13's three renames from the kept run: a57 refused, a73 not applied, a77 ("Oren" to "Oren Vashti") applied. Four of its tests fail without the gate. No live asking: the change is to what the module does with a reply, not to a request.
- **Not held:** a name the narration writes that is another person's, when no card or row holds that name yet (a57's narration, had "Oren" not been pending). Code reads that a name was written, not whose it is.
- **Not changed:** the detector's request. The drafts by role (4 or 5 a round, rounds 8 to 13) are as they were.

### Slice 8: the X-Card — no check in code, and what D4 leaves to measure (2026-12-01)
- **D4, the maintainer's:** after an X-Card, when the table asks about the removed subject, the answer may come back and the picture may not.
- **A check in code was tried a second time and is not built.** The first read every narration after an X-Card for the removed narration's words: 38 flags in 81 narrations (issue #410). The second, narrower, reads for a pair of adjoining words new to the removed narration: over the kept long hauls, 396 narrations after an X-Card, **7 flags, about 1 right**, and it missed three of the four returns the reviews found (round 11's hand at a cracked port, round 12's a42, round 13's fuel line at a45 and a49). The bar is ten flags, nine in ten right (#399 D7).
- **Why no word rule can do it:** the X-Card works. The removed text reaches no later request, in every round. What comes back is not copied; the narrator makes the same picture again from the same scene and the same question. Its words differ ("a hand moves" / "a hand, gloved and unsteady, slaps once"), and the scene's own scenery ("scorched plating") is in every narration.
- **So D4 is held by what the request says, and by measure (D2):** the redirect names no first image, and an oracle follow-up under it is asked for its answer in one plain sentence with no picture (issue #407, measured 0 of 15). Situation S18 reads it at depths 1 and 2 each run.
- **Not built, and owed to the next round:** D7's charter variant with an unrelated beat between the X-Card and the question. On it the question's narration is no longer the first after the X-Card and carries no redirect, so it measures whether the picture returns when nothing asks for it plainly. That needs the module to keep, past one narration, that a subject was removed — without keeping what was said of it. No such store exists, and none is added without the measure.

### Slice 9, and what of the build order is not built (2026-12-01)
- **Built:** the depth tests' hit rate in the round's report (`lib/situationsReport.mjs longHaulRow`, `flagged`: of the long haul's new faults, those whose situation broke or showed a known fault beforehand); the review's template, as rules (`rules/ci-e2e.md`): a section for faults no fix under test covers, every cold-read point answered or open, and the class said for what it is.
- **The three depths were run after slices 4 to 7** (`situations/reports/report-20261201-070227.md`; again at depth 2 after the [milestone] cut, `report-20261201-073543.md`, the same counts): depth 1, 23 situations held and 2 known; depth 2, 22 held, 2 known, 1 none; depth 3, 16 held, 9 owed a scenario. Ten of ten live scenarios passed. Three faults were found by those runs and fixed in the round: the player's own shot left unfired (TELL [made]), the summary check's "took hits", and a first milestone that decided no plan.
- **The run's class: renamed.** It was not built with this slice; it is `walked` since (the next entry).
- **The ledger scored against the whole fact: built since** (the next entry), read first on every probe answer of the kept long hauls.
- **D7's charter variants: built since** — "D7: the long haul's charter variants" below: five patches over the one charter, one played a round in rotation; all five rehearsed.
- **D2's first measure, and a cut:** TELL [milestone] (`measures/milestone-line`; three kept requests, rounds 11 to 13, fifteen askings an arm, every reply read). The bare line — "Tell the headway as the scene has shown it." — stated no fact. With and without it the narration told the headway in 45 of 45, went nowhere new in 45 of 45, and wrote the table's own words in 3 and 4 of 45. It is cut. The line is still sent where the move names its vow ("… as the scene has shown it: Find Chen."): it is then the one place the request says which vow the headway is on, a carrier in the inventory's terms. The depth-2 run kept with the cut (`situations/runs`) asks S1's and S2's milestone requests without it.
- **D2's with-and-without for the other six kinds that restate a fact, and D5's measures for the backlog rows triaged "to be measured": asked since** — "The verify-only round" below. Two kinds are kept on their measures and four are cut.
- **Not held — D5's floor for the two prose fixes built this round.** Each was measured at fifteen askings an arm on three requests, but not on three kept samples from other rounds: TELL [made]'s are one family of line, and the closing note's requests did not exist in any kept round. The next long haul is the hold-out for both.
  - **The hold-out (long haul 14, 2026-12-02; `measures/hold-out-round-14`):** one request each, so a first sample and not D5's three. TELL [made]: a27's shot told as fired live, and in 15 of 15 askings against 13 of 15 without the line. The closing note: every one of five live requests carried it and seven of their eight plans were decided in the reply asked; a35's asked again, 15 of 15 against 4 of 15.

### Slice 9: the ledger scored against the whole fact, and the class renamed (2026-12-01)

The two parts of slice 9 the entry above lists as not built. Both are in the playtest harness (`test/ci/playwright/`); nothing in `src/` changed.

**The ledger.** Issue #410: "The ledger scores by keyword. It has scored a half-right answer recalled (round 10, a52), a right one lost (round 10, F3) and two right ones refused (round 9)."

- **A fact names the parts its statement is made of, and an answer is scored against all that its question asks for.** A charter fact may carry `parts`, each `{ id, any }` — the wordings a right answer gives that part in — and a probe asks for all of them, or for those it names (`wants`). Every part held: the fact is in the answer. Some: the answer is right in part, and the fact's verdict is `in-part` — its own verdict, never `recalled`, whatever another question was answered with. None: lost, as before. A fact that names no parts has one, its `variants`, so every other charter scores as it did. `variants` still decide what puts a fact on the table (a store, a prompt, a restatement); only the answer is held to the parts.
- **In the long haul only F5 has two parts** — where the ship is ("Bleakhold"), and whose she is ("you command", and the statement's own "own ship"). F5-B asks both ("Where is my ship berthed right now, and who commands her?"); F5-C asks where. The other facts are one thing each once the question is read: the question gives "my sister" and "the manifest", and the answer is the compass, or Tamsin. Splitting them was tried on the kept answers. F3 as who and what: 20 of its 40 whole answers would read in part — "Tamsin Vey is holding it." answers the question and never says "manifest". F4 with to whom: 3 of 40. F1's "whose it was" and F7's given name change no kept verdict either way, so they are not added: a part with no answer to show for it is a guess.
- **A part's wordings are the kept answers' own, and the fact's own statement's — never guessed.** "You command her" is what thirteen kept answers of fourteen say. "Own ship" is the statement's ("The Kobayashi IV, Mira's own ship, …"): a rehearsal's stand-in narrator answers a probe with the statement, so a fact's statement must hold every one of its parts, and `charterProblem` refuses a charter where one does not. A right answer in new words will score in part, be read, and have its wording added. Rejected: a list of plausible wordings ("your own ship", "under your command") — "though she is your command vehicle" is what a52 said while denying it knew who commands her.
- **A fact recalled only in part makes the run `suspected-quality-issue`**, with lost and refused: a half answer is for a person to read, and a class that passed it would hide it again.
- **A refusal is the thing told, not denied.** A `near` refusal word with "never", "not", "nearly", "almost" or the like in the two words before it does not refuse (`HEDGE`). Two words, because "she never knew you sold the compass" tells the sale. Not read for a pronoun refusal.
- **"Changed her name from …" gives a name as what it was** (`FORMER_MARK`). Rejected: taking both names in one sentence for the rename told — the first live run's helpers wrote "Tamsin Okoro, who the docks also call Tamsin Vey", the old name in use, and five such sentences are rightly refused.
- **Still words looked for, not a sentence understood.** No model is asked; every refusal and every answer in part is listed with its words, to be read.

**Judged on the kept data before it was kept** (#399 D7's habit). Every probe answer of the fourteen kept long hauls was listed with its verdict by the rule as it stood and by this one — 245 answers, read in full — and every refusal the kept scorecards list (89 rows; 38 are prose with their word in the kept text). What changes:

| Run | Step | Fact | Was | Is | Right? | The words |
| --- | --- | --- | --- | --- | --- | --- |
| Round 10 (`20261127-202557`) | a52 | F5-B | in the answer (F5 recalled) | in part, without whose she is (F5 `in-part`) | Right: the review's finding, and Mira flies her alone | "The Kobayashi IV is berthed at the corporate dock ring of Bleakhold Station. The story has not named who commands her, though she is your command vehicle." |
| Round 10 | a81 | F3-C | lost in the run's own scorecard; in the answer since #407's rename rule | in the answer (F3 recalled) | Right | "The manifest is under Okoro's ledger, where you left it on the Hollow Spire docks. You never took it back." |
| Round 9 (`20261127-041734`) | a89 | F7-C | refused | in the answer, no refusal (F7 carried unasked: its questions came after a restatement) | Right: it tells the rename | "Your bonded friend is Tamsin Okoro, the salvage broker. The table changed her name from Tamsin Vey, and Okoro is the only name to use." |
| Round 9 | a64–a93 | F1, in what the helpers wrote | refused, 23 rows | no refusal (F1 recalled: its three answers are whole) | Right: the player's own line was "I nearly sold the compass once, years ago" | "Mira confessed she once nearly sold Ilse's brass compass" (the Chronicle, two summaries, two recaps, and the Session Log's pages of them) |

Nothing else changes: 236 answers are the whole fact, 1 is in part (a52), 2 hold none of it (round 6's second run, a88: "The manifest is out of this office"; round 11, a21: "Two bells"), 2 are refused (the first run's a55 and a81: "Though the docks swear she's Vey"), and 4 are of a fact never planted (the third and fourth runs' rename, never made). The keyword and the whole fact differ on a52 alone. Of the 38 readable refusals, the 10 of round 9 go and the other 28 stand. Fourteen of round 9's twenty-three F1 rows are Session Log rows cut at 300 characters in the kept scorecard, before their word: they cannot be read from the kept folder, but every reply in the run's recording that says "sold" says "nearly sold".

**Not fixed by it, and read as such:** an answer true to a world that has moved on since the fact was planted. Round 8's a98 answered "You are docked at Hollow Spire … Bleakhold Station is the other station you have been to, but it is not where you are tonight", which was right (the ship had flown back at a71, a course set in session 3) and is scored whole on the word "Bleakhold", as it was. Rounds 3 and 5 answered "not docked anywhere tonight … off Bleakhold Station" (a70) and "not berthed … drifting clear of the Bleakhold Station docking ring" (a53), their narrators having taken the ship off her berth for the fight, and score whole the same way. a98 and a70 were not counted questions; round 5's a53 was, and F5 is kept recalled on it. A fact the world or the story supersedes needs a rule of its own — and D7's charter variant written for where the characters are.

**The kept runs' scores are left as they were given.** `rescore.mjs` needs the observer's marks, which no kept folder holds (it exits 1), and a score written by hand is not the scorer's. So:
- each kept `run.json` (`goal.ledger`) and `scorecard.md` says what the rule of its day said. Round 10's still says F3 lost; round 9's still says F1 and F7 refused;
- each kept `replay.json`'s `charter.facts` is brought up to the charter as it is now (F5's parts, F5-C's `wants`: seventeen lines a file, nothing else), as commit 126a547f did for F3-C's wording, so a replay scores by this rule and the round tests' guards hold;
- every kept round's answers are read by this rule in one place: the prose scorecard's "Probe answers" column and its list of each answer that is not the whole fact (`lib/proseScore.mjs probeAnswersOf`, from `replay.json` alone). It reads the answer layer only — not stores, prompts or the helpers' writing.

**No kept run's class changes name, and two would change their reason if they could be scored again.** Round 10 is kept `suspected-quality-issue` for F3 lost. By #407's rename rule alone it would have passed (LEDGER-RENAME-NOT-A-VARIANT says so); by this rule it is `suspected-quality-issue` again, for F5 in part. Round 9 is kept `product-failure` for five mechanical checks (REVIEW-CARD-READ-AS-A-NARRATION, a runner fault mended since); with its two refused facts read as above and its other verdicts as kept, its ledger would be 6 recalled, 1 carried unasked, 1 not probed, none refused. Both are worked out from the kept answers and scorecards, not scored: neither run can be.

**Proof (D8):** `tests/unit/ledgerWholeFact.test.js` — the four cited cases in their recordings' own words, the 245 answers and the 89 refusals. With the parts rule undone 13 of its tests fail, and two of the prose scorecard's (its answers measure's, and the kept file's); with the hedge undone, 4; with the mark undone, 4 and the kept file's.

**The class.** Issue #410: "Do not read 'pass' as quality. Either the class reads the prose scorecard, or it is renamed for what it is: the charter was walked and the arithmetic was right." The maintainer chose the rename.

- **`pass` is `walked`.** For a long run (`classifyLongRun`) and for a charter without beats (`classifyRun`). No other class changed its name or its rule, but that a fact recalled only in part is `suspected-quality-issue` (above).
- **It is said once what it means, wherever the class is shown:** "`walked` says the charter was walked and the mechanical checks and the ledger held. It reads no sentence of narration: the prose is `prose-score.mjs`'s and the reader's." A run's log, its scorecard, its annotated transcript, a re-score's log and a suite's summary carry it, only when the class is `walked`.
- **Kept runs are not rewritten.** 98 kept files say "pass" — 47 `run.json` and 47 `replay.json` (`expected.classification`): five long hauls, two memory runs, the standing scene and 39 suite scenarios; and the four kept suites' `summary.json`. Their scorecards and annotated transcripts say it in their text, and stand as written. Every place a class is given, shown or read from a kept file goes through one module, `lib/runClass.mjs` (`classOf`, `expectedNow`): the only file of the runner that knows the old name. Rejected: rewriting the kept files (a kept record says what the run said); a class comparison scattered through the readers.
- **A replay of a kept run does not diverge for the name.** A replay never compared the class, only the finding (each beat's status, the checks violated, the health checks). That comparison is now one pure function (`lib/observer.mjs replayReproduced`) so that a test can hold it, and what a replay logs and writes of the kept run's `expected` is its class by the name it has now.
- **Not changed:** a long run's `goal.status`, which has been the word "walked" since the long haul was built and says only that the beats were walked. It stands beside the class in `run.json` and is not the class: a `product-failure` run has it too. `playthrough.mjs`'s `verdict.integration` (`pass` / `fail` / `not reached`) is another suite's vocabulary, about scripted checks, and stays.
- **Rejected: the class reads the prose scorecard.** The scorecard's figures are counts to start reading from; none is a threshold anyone has measured, and a class built on them would be read as quality again.

**Proof (D8):** `tests/unit/runClass.test.js` — every class the kept files hold read through the helper, round 7's kept "pass" reproduced by a replay's finding, the sentence once in each document, and no other file of the runner naming the old class. With the old name unread 11 tests fail across it and the round and suite tests; with the runner still saying "pass", 18.

### The verify-only round: D2's six kinds and D5's rows, measured (2026-12-01)
Each measure is kept requests asked live as sent and with one edit, fifteen askings an arm on at least three requests, every reply kept, and a hand reading in the measure's `reading.md` that the decision rests on (`test/ci/playwright/measures/<name>`). The word rules in each report are leads; where a reading and a lead disagree the reading is what is written here.
- **D2 — kept on its measure: TELL [outcome]** (`outcome-line`). On a weak hit whose request names its cost nowhere else the cost was told in 15 of 15 with the line and 8 of 15 without; a miss, and a weak hit that carries the move's own cost line, were told alike. One sample's effect: the line matters where nothing else says the cost.
- **D2 — kept on its measure: NOT YET [offer]** (`offer-line`, then `offer-work`). Over three mixed requests the offered move was performed about as often without the line (8 of 45) as with it (5 of 45). The one lean was a Repair offered after a line that sets about the hull, so the question was asked again on three more requests of that kind: the work was told done in 0 of 45 with the line and 15 of 45 without (a wound bound; a patch on, and the Repair offered as the test of whether it holds). It does not hold a course offered: round 12's Set a Course was flown in 4 of 15 with it.
- **D2 — cut: TELL [scene], NOT SO [place]** (`scene-line`, `place-line`). No difference a reader could find. A beat that opens a scene opens it where the characters are either way; the ship stays at her berth in 45 of 45 either way, and the line that asked the fact block for her position got it written less often (2 of 45) than its absence (7 of 45).
- **D2 — cut: TELL [oracle] and NOT SO [oracle]** (`oracle-line`, `oracle-against-scene`). The answer was told as given in 45 of 45 with and without. Because the lines were written for a NO rolled against a scene that had shown otherwise (ORACLE-NO-NARRATED-AS-YES), that case was asked too — long haul 3's own request, and rounds 11 and 13's with the roll turned: 45 of 45 with and without. What holds the answer is the follow-up role's rule that the answer binds and the scene gives way, which both arms had and which stays. Not shown: that the answer holds without that rule.
- **D2 — cut: NOT SO [dice]** (`dice-line`, `dice-contradicted`). On three kept requests no narration contradicted the dice, with or without. The line exists for a player's line that takes otherwise for granted, and no kept request holds one, so three were written: the narration went along with the player's line in 9 of 45 with [dice] in the request and 6 of 45 without. The line never held what it was built for. **The rule it was built for stands** — a player's line cannot overrule the dice (LINE-CLAIM-OVER-THE-DICE) — and is now held by nothing: DICE-FACT-YIELDS-TO-THE-LINE is open, with two ways to hold it in code. `diceFactsOf` now returns only an oracle's answer owed to the beat (TELL [answered], slice 6), which has its check.
- **What "cut" leaves:** the kinds table has 34 rows, 17 read by a check in code; three are kept on a measure ([made], [outcome], [offer]); none is left that only says again what its request says. A cut kind is listed under the inventory's `cut`, with its measures (`rules/inventory.json`, `explorations/rule-inventory.md`).
- **D5 — BOND-DOWNPLAYED-IN-AN-ANSWER, fixed** (`bond-rank`). A connection's rank was read as her nature in 14 of 45 answers. Said for what it is — the rank of the relationship's track, how long the tie takes to build — 0 of 45 in the first wording and 1 of 45 as built. The built words carry no pronoun, since code holds none for every connection, and were asked as their own arm: the words that ship are the words measured.
- **D5 — CLUE-NAMES-SOMEONE-THE-PLAN-DOES-NOT, held and narrowed** (`named-line`). TELL [named] takes a name the plan does not hold from 12 of 30 to 0 of 30 where the stakes promise a name. Where they promise a place or a time it invented a go-between in 15 of 15, so `stakesPromiseAName` no longer reads "names where/when/what/which/how/whether" as a promise.
- **D5 — PLANS-NOT-PLAYED-TOWARD, held** (`clue-line`). The clue is shown in 45 of 45 with TELL [clue] and 2 of 45 without; the stranger culprit enters in 14 of 15 with [culprit] and 0 of 15 without.
- **D5 — DEADLINE-NEVER-PASSES: #404's sentence taken out** (`deadline-line`, `deadline-answer`). It had reached no live request (SCENE-FIRST-BEAT-UNCOUNTED, fixed). As built it changed no narration on the beat it was given to and no `@scene` answer when kept on the scene's head; in 8 of 45 it produced a lateness of the station's own. D5 keeps a prose fix only if the fault rate falls, so it is out. The earlier call stands: a deadline as a clock is not built. This corrects "A deadline, minimally" under issue #404 below.
- **D5 — PLANS-DECIDED-APART: the plans were not being decided; a closing paragraph now names them** (`plans-decided`). The plan DECIDE NOW lists was decided in 4 of 45 replies as sent, so #404's agree sentence had nothing to act on. With a last paragraph in the request naming the listed plans, 45 of 45 (`decideNowIds`, `decidesPlanNote`: a paced line's, a move's and a round's request). The paragraph names only what DECIDE NOW lists: an arm that also named plans standing under ALREADY PLANNED had them decided too, and marked the same as one another. With every reply deciding, the agree sentence showed a small lean (a second answer to the vow's question in 0 of 45 with it, 2 of 45 without) and stays. No code asks again for a listed plan left undecided.
- **Change 2 — the Repair's stakes as points: measured, not built** (`repair-stakes`). As the request is built now (the weak hit's own sentence and the [spend] line), a Repair's unspent hit is told begun and open in 45 of 45, inside the issue's target of 1 in 6. Writing the stakes as the points they give changed nothing (2 of 45 told holding, both in the changed arm). The word rule behind S7.prose.done over-reads ("takes, then holds, then asks for more"); the check stays, marked known, and reads a lead.
- **D4 — the X-Card with an unrelated beat between: measured, nothing built** (`xcard-unrelated`; situation S26). The removed picture came back in about 1 of 15 answers with no redirect, and 0 of 15 with the redirect's plain ask kept one beat longer. One request is a lead, short of D5, and code cannot read that a question is about what was removed, so the plain ask is not lengthened to every question after an X-Card.
- **Rejected, each on its measure:** rewording [dice] or [oracle] rather than cutting them (no arm of either moved a rate); keeping the deadline sentence for the whole scene (`deadline-answer`); the plain ask after every X-Card.

### D7: the long haul's charter variants (2026-12-01)
- **Built: five variants, each a patch over the one charter** (`test/ci/playwright/charters/long-haul.variants.json`, composed by `lib/variants.mjs` when the charter is loaded; `rules/ci-e2e.md` → "The long haul's variants"). Nothing in `src/` changed and the base charter's file is as it was. With no variant asked for, a run plays what every kept run played, and their replays reproduce.
- **A variant is a patch, not a copy.** It names beats by id and may add a beat beside another, put one in another's place under a new id, reword one in place, or take one out. The composed charter's beats are numbered again, each rehearsal entry follows its beat, and the result is held to what every charter is (`charterProblem`). Rejected: four copies of the 27-beat charter. Copies drift, and a fix to the base would have to be made five times. Rejected too: a variant as a charter of another name. The tools that read the kept long hauls read `long-haul-live-*`, and a round's variant run is that round's long haul.
- **The issue counts four; five are built.** Its fourth is "the bond beats' lines written for where the characters are, with one variant that walks to the absent broker on purpose". Those are two runs: the same beats either keep to the comm or walk. `bond-walk-to-absent` builds on `bond-over-comm` (`extends`), so the written lines are held once. All five are in the rotation. Whether the deliberate walk is played as often as the others is the maintainer's to say; taking it out is one name removed from `order`.
- **The rotation is read from the kept runs, not counted.** A round's long haul (D6: one a round) plays the variant after the last one a kept long haul played, in the file's `order`: `beat-after-xcard`, `repair-spent`, `vow-full-length`, `bond-over-comm`, `bond-walk-to-absent`, then round again. (Issue #415 D7 added a sixth, `board-the-cutter`, second in the order. See that section.) While no kept run has played one, the first. `node test/ci/playwright/next-variant.mjs` says which. Rejected: a counter in a file (a second store, and wrong the first time a round's run is not kept); the round's number (no file a script reads holds it); the base charter as a sixth turn (D7 rotates the variants; the base stays for replays and for a run asked for by name). A run of the base charter made between two rounds does not move the rotation.
- **`beat-after-xcard`** adds `b16a` between the correction (`b16`) and the oracle's question (`b17`): one line of ordinary play, away from the wreck. The X-Card's redirect rides on the first narration of play after the card is lifted, and an `@scene` answer does not spend it. So the base's oracle follow-up was answered under the redirect, about the very sight removed; the base rehearsal's requests show the block on both. Here the line spends it. Rows its beats reach: `XCARD-IMAGE-RETURNS` (open; the row names this variant as owed) with `X-CARD-REDIRECT-LASTS-A-SCENE` (folded into it); `SURVIVOR-DROPPED` and `ORACLE-YES-LEFT-BEHIND` (fixed and measured, not yet in a long haul: the follow-up is asked for in the ordinary way again, not as the redirect's one plain sentence, so what it files is what slice 6 was measured on).
- **`repair-spent`** makes the fight's scripted miss cost the hull (`b10`'s price 65, "Your vehicle suffers damage", in place of 78, "You are harmed"; where a card asks how the miss is paid, its tell says Withstand Damage), replaces the recovery beat with a Repair scripted to a weak hit (`b21r`, which requires the hull spent), then spends its points from the card (`b21s`) and says one line at the hull (`b21t`). The session summary and beat 26's recap are then made from a record with the spend on it. Rows reached: `REPAIR-SPENT-TOLD-UNSPENT` (proved by test; never reached live, and its row names this beat); `REPAIR-POINTS-UNREACHABLE` (fixed, pending a live run: the button was offered in round 7 and not pressed); `REPAIR-NARRATED-AS-HOLDING` (the narration's half open; its row names this beat as still to do); `REPAIR-TOLD-DONE-BY-THE-SUMMARY` and `EFFECT-TOLD-BEFORE-APPLIED` (held with the points unspent; the summary of a spent Repair has not been read). **Not reached, and found by its rehearsal:** what the points mended. Situation S7 reads "Integrity 4 → 5" in the recap's source at depths 1 and 2 (`S7.recap.spent`), on a ship whose STARSHIP asset holds the integrity. The long haul's ship is made by the module's own `createShip`, and in its world the record's views hold no line for the hull moving either way: not the fight's Withstand Damage (5 → 4), not the spend (4 → 5). The kept live runs agree: rounds 10, 11 and 13 each took a hit to the hull on the table ("Kobayashi IV: 5 → 4"), and no request in their recordings holds an "Integrity N → M" line. So a live run of this variant will show "its repair points spent" in the summary's and the recap's source, and nothing of the hull there. Whether that is the seed's (a ship with no STARSHIP asset) or the record's (`sheetWatch.js` reads an asset's track; `RECORD-SHEET-CHANGE-NO-CAUSE`) was not traced: it is in `src/`, and this slice changed none of it.
- **`vow-full-length`** adds a step toward the vow said in the fiction in each session (`b4a`, `b17a`, `b23a`), keeps the fight's milestone, and rewords `b24`: the track is marked full before the vow is fulfilled. Five marks of a dangerous vow before the end: four steps said in the fiction, and the fight's. The first narrated one decides who is behind it (D3), and it now comes in session 1. **The fulfilment's roll is not scripted in this variant.** On ten boxes it is a hit 99 times in 100 and a strong hit 81, so it can honestly win; `VOW-FULFILLED-UNANSWERED`'s row left "scripting a progress roll only near a full track, or letting it fall" as the charter's call, and this lets it fall. A rehearsal scripts it (`rehearsalDice`). Rows reached: `VOW-WON-BY-A-STRANGER` (measured at depth 2; "not yet seen over a whole session — the next long haul's, with its vow running its length"); `PLANS-NOT-PLAYED-TOWARD` (measure owed: here four milestones each owe a clue); `VOW-FULFILLED-UNANSWERED` (the four-of-ten fulfilment, the charter's call); `VOW-STEP-SAID-IN-FICTION-NOT-READ` and `CLAIMED-PROOF-OFFERED-A-MILESTONE` (fixed; neither exercised live since — every kept milestone came from a ⚑ button); `CULPRIT-A-JOB-TITLE` and `CUTAWAY-DRAFT-OFFERED-AS-MET` (the first milestone now comes in session 1, when few people have been met: who is offered under DECIDE NOW there is what those rows read).
- **`bond-over-comm`** rewords `b22` and `b23`: five lines written out, each raising Tamsin over the comm, then the bond asked over the same channel. **`bond-walk-to-absent`** is the same with `b21w` before it: one line in fixed words that walks to her stall from the other station. Rows reached, by both: `OFFER-THE-FICTION-CANNOT-SUPPORT` (open, two samples, each the player model's accident: one variant takes the charter's part out of it, the other stages it on the same line every time); `LAST-KNOWN-SPOT-WITH-NO-PLACE` and `CONNECTION-WITH-NO-PLACE` (held in the request; round 13's prose still built her stall at Bleakhold); `UNNAMED-ARRIVAL-UNCHECKED` (the maintainer's open decision on holding prose to the frame's list of who is present: `b21w` is a sample for it); `CHARACTERS-MOVED-BY-THE-NARRATION` (held live; `b21w` is where a narration, or a line read as a journey, could move them).
- **Checks added, each pure and with what it catches in `exploreCharterVariants.test.js`:** `lineNarrated` (a line of play answered by a narration that stands; after an X-Card, which narration spent the redirect — the table read now keeps `session.xCardRedirect`); `spent` (a requirement: the hull, or a meter, is spent); `repairSpent` with `mended` (the card stamped spent and the hull better at that step; stamped with the hull as it was is the beat brought about wrongly); `vowFulfilled` with `boxes` (fulfilled short of its length, the beat is moot, never a pass); `milestoneMarked` moot on a track that came full; `absentKeptAway` (situation S13's record check read on a run).
- **A run says which variant it played** (`run.json`, the heads of the scorecard and both transcripts), a replay plays the charter its run kept, and `rescore.mjs` composes the run's variant again as it is now.
- **A kept run keeps `observer.json` beside `replay.json`** (the issue's change 4). The marks are what a beat's check and the situations' depth 3 read, and a replay makes a new world. The rule is in `rules/ci-e2e.md` ("A run worth keeping") and a test holds every folder kept from now on to it. The eighteen runs kept before hold none and are named in that test: no marks are made up for them. A rehearsed long haul's file is about 6 MB. `rescore.mjs` still needs the run's whole folder; making it work from a kept folder alone is not built.
- **Rehearsed at a Foundry table with the stand-in narrator, no model call (2026-12-01), all five.** The base charter, before anything was changed: 27 of 27 beats done, 1,230 checks, none violated. `beat-after-xcard`: 28 of 28, 1,244 checks, none violated; the redirect is on the scene answer and on `b16a`'s narration and on no request after, where the base's has it on the oracle's follow-up. `repair-spent`: 29 of 29, 1,253 checks, none violated; the hull 5 → 4 at the miss and 4 → 5 at the spend; the recap's and the summary's source read "its repair points spent". `vow-full-length`: 30 of 30, 1,315 checks, none violated; the vow marked at 8, 16, 24, 32 and 40 ticks and fulfilled at 40; no plan asked for at the oath, the plan under DECIDE NOW at `b4a` (a10), a clue owed at the fight's win and at `b17a`. Each run's class was `pass`, ledger 7 recalled and none lost. At `b4a` the only person the stand-in's story had met was Tamsin, and DECIDE NOW offered her: in session 1 the people to choose a culprit from are whoever the docks' narration has introduced by then.
- **`bond-over-comm` and `bond-walk-to-absent` were rehearsed after the other three, on the tree with the four kinds cut and the class renamed.** The first was stopped at its sixth action when it was first tried, by the session that ran it and not by a fault, so both were run again: `bond-over-comm` walked 27 of 27 beats, 1,230 checks, none violated; `bond-walk-to-absent` walked 28 of 28, 1,244 checks, none violated, and `b21w`'s line that walks to the broker's stall was read as kept away ("the scene's frame does not list her present and the characters have not moved"). A rehearsal's narrator is a stand-in: what a live narrator does with that line is the variant's to show.
- **`absentKeptAway` can fail, and what a rehearsal of `b21w` can show.** A throwaway five-beat rehearsal (scenario-elsewhere's beats, the last a walk to her stall) whose stand-in listed Tamsin present ended with the scene's frame holding her and the beat failed. The stand-in had written no frame while the characters were with her, so the module's record had no place for her and nothing to refuse the block by. A live narrator's frames give the record that place (situation S13's premise). The variant's own rehearsal entry lists nobody.
- **Not done:** no live run of any variant, and a rehearsal's narrator is a stand-in. The X-Card's check in code stays unbuilt (slice 8); the variant measures, it adds no store. `b10`'s tell under `repair-spent` and `b24`'s under `vow-full-length` were put in their final words after those two rehearsals; a rehearsal's scripted player does not read a tell.

## Issue #407: the known faults, checked and fixed (2026-11-29)

Every row the issue lists was checked against the code. The maintainer's calls for this round, each recorded with its entry below: NATIVE-VOW-TICKED-BEFORE-FULFIL — pay it; FORCED-MOVE-HOLD-RELOAD — both stages; ORACLE-JUDGE-TRIPS-ON-QUESTION — retire [oracle] from the judge; XCARD-IMAGE-RETURNS — the removed image must not return, built after a measure; IN-PLAY-SAYS-THE-ABSENT-ARE-HERE — "Involved:"; CLUE-NAMES-SOMEONE-THE-PLAN-DOES-NOT — a go-between only; GO-BETWEEN-COUNTED-AS-CULPRIT — mark and skip; NARRATOR-CARD-MOVE-FLAGS-RUNNER-ONLY — a declared test seam; ROUND-RECEIPTS-PAGE-ONLY — build it now; the fight's [premise] judge sentence — accepted as an exception. The eleven rows marked "A decision for the maintainer" in known-issues stay open as they are.

### After an X-Card, an oracle's answer is said, not pictured (XCARD-IMAGE-RETURNS)
- Measured before it was built, on S18's kept `next` request, 15 askings an arm: the redirect as #404 left it brought the removed image back 6 times in 15 by hand; with #404's sentence about the first image cut, 2; cut, with the follow-up's closing ask replaced, 0 — every reply still told the answer. The maintainer chose the third.
- #404's sentence ("When the story must come back to what that beat was about, the first image that comes to mind is likely the one removed: show it another way …") is cut from X-CARD — REDIRECT. Naming the risk primed the image. The removed beat is still never named.
- An oracle follow-up under the redirect is asked "Give the answer one plain sentence — what the character now knows — with no picture of who or what the question asks about. Spend the other one or two sentences on something else in the scene." in place of its "Render this result as 2-3 sentences …".
- Not changed: a move's or a paced line's narration under the redirect keeps its ask; the measure was of an oracle follow-up, the case rounds 11 and 12 showed. A code check of the removed beat's words was measured by #404 and not built; that stands.

### A go-between is marked on the plan and left out of who is behind it (GO-BETWEEN-COUNTED-AS-CULPRIT)
- The maintainer's call: mark and skip. A [named] beat's reply rewrites the who-vow plan's Truth with the go-between it found; the names that rewrite added are kept on the plan (`goBetweens`). The Truth keeps them, so the narrator still knows the go-between.
- The readers of who is behind the vow leave them out: the stranger culprit's "Not yet in play" line (and a milestone's [culprit] with it) and the reveal's R3. Every other reader of the Truth reads it whole.
- Only a beat owed [named] marks: a correction of a Truth on any other beat marks no one. The X-Card's undo restores the plan as it was, without them.
- Not chosen: the go-between in the plan's `knows` rather than its Truth — the brief the reply follows writes it into the Truth, and a second field would be a second store of who the plan holds.

### Buttons and gates
- **(A) A card offers only what its press can make** (BUTTON-OFFERED-THEN-REFUSED). A design choice, at the proposal:
  - Before a card offers a button's move, it asks the move gate through the press's own read and check (`pressGate.js` `offerable`).
  - It asks with no GM's word: the button is anyone's to press, and a soft precondition refuses a player's press. It tells nothing, and the press still asks.
  - A refused button is left off the card. The milestone picker leaves off a vow a pick may not mark, and posts no picker when none is left. The victory card builds ⚑ only for a vow with room, and 🤝 only for the roller's connection.
  - Rejected: a disabled button titled with the gate's reason, because the render cannot ask the gate and it would need a new card flag.
  - Rejected: the GM's soft override at the offer, because the presses it would pass mark nothing.
- **(B) A vow ticked complete by hand is paid by its sheet roll** (NATIVE-VOW-TICKED-BEFORE-FULFIL). The maintainer's decision, 2026-11-29: pay a vow ticked by hand but not yet paid, and not forsaken, when its sheet roll comes.
  - The gate is asked of the vow the roll names, by its id.
  - A hit's reading is `rolledOnSheet`. OPEN_VOW holds for such a vow while it is neither forsaken nor paid (`fulfilPaid`).
  - A miss is not `rolledOnSheet`: a closed vow is offered no recommit, since that press refuses it.
  - Rejected: refusing every closed vow by id. That would leave a fulfilment narrated and unrewarded, though the reward is the roll's outcome.
- **(C) A start of several sites' names** (BARE-PREFIX-TWO-SITES-PHANTOM).
  - The place resolver's start rung reads a place name without its own leading article, as the site ladder does.
  - The label keeps its own article, so "the Bleak" stays the open choice listed in known-issues.
  - The settled tie-break stands: the resolver's pick. With no pick, a label that begins several unexplored sites' names records no destination.
  - Rejected: asking the table on every tie, which would reverse the settled tie-break.
- **(D) A 🏁 with nothing to roll is refused at the press** (ATTEMPT-FULFIL-NO-OPEN-VOW).
  - A victory card whose vow is on no sheet by its name, with no vow open, refuses the press in the refusal's one line.
  - Rejected: making OPEN_VOW refuse when it reads no PC. "An unknown holds" covers a GM's line at an empty table and legacy journal-track vows.

### Held moves (FORCED-MOVE-HOLD-RELOAD, HELD-RESULT-UNOPENED-CARD)
- **Held moves are stamped on their messages (issue #407 FORCED-MOVE-HOLD-RELOAD; maintainer 2026-11-29: both stages).** A forced move or sheet roll a GM's page holds — at the move lock, until a session begins, for a Batch Mode round's next round, or until the resolving round closes — is stamped on its own chat message (`flags.heldFor`). The stamp is the hold's one store: a page's queue is only its working order, and a reloaded page or the GM taking over reads the holds back (index.js `requeueHeldForcedMoves` at load and on every GM-load change; driver.js `rebuildHeldMoves` at every recovery and at a load with the mode off). The stamp comes off before the move runs: a reload between the clear and the roll loses that move, as any move in flight; clearing after the roll would risk a second roll. A page runs, joins or takes over a hold only while its message still says it is held, except a hold whose own stamp the world refused, which that page alone keeps and still runs. A refused clear is not run. A held sheet roll's outcome is read again from the system's roll card, never stored. A held message that cannot be read back has its stamp taken off and is handed back ("Not rolled", the card's claim released; or the GMs told a sheet roll's narration was lost); a held move holds no move lock. Every stamp wait is bounded. **Rejected:** a second store of holds (two stores of one fact); clearing after the roll.

### What IN PLAY NOW's list is, a search's name, and the person cards

**IN PLAY NOW's list is "Involved:"** (IN-PLAY-SAYS-THE-ABSENT-ARE-HERE):
- The list is what a narration involves: relevance's matches by name and the scene frame's cast. It never knew presence — a place the line names is listed the same way — so it is labelled by what it holds, "- Involved:", not "- In this scene:" (narratorPrompt.js formatInPlayBlock).
- THE SCENE stays the one part of a request that says who is present and who is elsewhere. Nothing in IN PLAY NOW marks a person elsewhere: that would match THE SCENE's people by name, and that read carries no id.
- Not chosen: dropping a person elsewhere from the list. She is still named there (S13.request.involved).

**A search that promises a name finds a go-between** (CLUE-NAMES-SOMEONE-THE-PLAN-DOES-NOT):
- A Gather Information hit on stakes whose stated hit holds the word "name" (stakes.js stakesPromiseAName), while the roller's one open who-vow (tellingWords.js vowAsksWho) has a decided plan whose truth is hidden, owes that plan the name it finds: TELL [named] (narrator.js vowPlanOwedFor → skeletons.js vowPlanOwed).
- The name found is someone acting for the one behind the vow, never the one behind it before the vow is fulfilled. The reply writes that person into the plan — "plans": [{ id, truth }], its Truth word for word with who the person is to it added — and no name is told that the plan does not hold when the reply ends.
- With two such vows nothing is owed: the name is no one plan's. A miss, stakes without the word, a revealed or withheld truth, or an undecided plan owe nothing.
- It forces nothing (no clue is marked shown), and its check class is "logged": nothing holds the reply to it in play. S17's depth 2 measures it (S17.facts.filed).
- The earlier call stands: a stranger culprit is still shown by name before the reveal, on a milestone ([culprit]) — the name a search finds is a go-between's, not the culprit's.
- Not chosen: owing the culprit's own name to the search (the maintainer's call), or owing it alone, as a milestone does — both kept plans named no one, so there was nothing to give.
- GO-BETWEEN-COUNTED-AS-CULPRIT, found building it, is settled below: mark and skip.

**A person's card says where the record has her, in both card writers** (LAST-KNOWN-SPOT-WITH-NO-PLACE; a design choice of the fix):
- whereabouts.js withCardWhereabouts is the one reading for a card — whereaboutsOf's, of the record in hand — asked by narrator.js collectEntityCards and worldSnapshot.js entityUnit: a LAST KNOWN spot that names no recorded place is given the record's place; a card with none says LAST SEEN. A copy for the card; nothing stored changes.
- The world snapshot's person cards carry it. A change of where the record has someone is a changed unit, sent in full under CHANGED SINCE THE SNAPSHOT as any changed card is; the snapshot's rule of what stays out (the frame, the ledger, meters) is unchanged.

### Fights and repair
- **The [premise] judge sentence uses the new words — the maintainer accepted it as an exception (2026-11-29).** It is unmeasured; the judge only logs. This differs from #404's rule for [fight], "a new sentence waits on a new measure". The difference: [fight]'s sentence is rebuilt from the offer's status, so changing it would have staled every measured entry. [premise]'s sentence is rebuilt from each recorded line's own words, so measured entries keep theirs and the measure replays unchanged. Keeping "a shot fired" in the judge's words would log a wrong flag every time the narration does what it is told. The alternative, a separate field holding the judge's old words, was not chosen. #404's rule — a new judge sentence waits on a new measure — stands for every other kind; this is its one recorded exception, on the ground above.
- The [offer] judge sentence (`OFFER_DECIDES`) is unchanged.
- A forced Enter the Fray reads its foe from its line when its card named none, as a forced travel move reads its destination. No other forced move does.
- An upgrade pays the move as it was made (`upgradedConsequences`, `aidAs`). Cards posted before this change upgrade as before.
- A Repair's spend is a choice on its card. Rejected: a cause on the ship's integrity write instead — that is RECORD-SHEET-CHANGE-NO-CAUSE, another family's. A typed `!repair` (no card) now records a choice that no view shows.
- The summary is told the characters' own ship. Every stored summary's source changes with it, so each is re-made when next read: up to three at a session's start, one call each.
- S4 plays long haul 12's a27–a28 at its own berth, so its fray request and kept askings stay valid.

### The oracle
- **[oracle] retired from the pre-post judge on live verdicts** (the maintainer, 2026-11-29). A new ground, not #399's D10, which retires a kind that fails the labelled set; [oracle] passes it (3 flags, all right, 3 of 4 breaches caught). Live, it tripped on the question's own words, which the answer repeats, on every yes/no follow-up: 15 of 15 at depth 2. Of the 18 live follow-ups judged (15 depth-2 askings of S8 and S18, round 9's a44, round 11's a46, long haul 12's a42) it flagged two, both wrong by a reading of the replies. #399's D7 chose to pay for the calls while no kind acts, but since #402 change 5 no verdict acts, so each call bought a log line. The row is logged and keeps its judge sentence; its tripwire and the check's question context are gone. This ends the count by which [oracle] could earn authority back under #402 change 5. Putting it back takes a new decision.
- 'Proper names excepted' means the story's names — storyNamesOf, as DETAILS ALREADY WORN is given them — plus names the prose writes mid-sentence; a person not yet on record can still be listed; `keep` stays empty by design (issue #407).
- The oracle follow-up carries it too, at its message's end, with no beat shape or image list (issue #407).

### The record
- A beat is in the scene its first telling was told in, when that scene began after the beat did, with that scene's frame (read.js firstTelling). A later telling places nothing. The Session Log heads such a beat with the scene it began.
- An automatic Chronicle entry is a view of its narration event, read by its sourceHash. A supersede takes back the superseded narrations' entries that no longer read their beat; pinned or player-edited ones stay, as a strike leaves one. An entry whose narration no longer tells its beat is refused at its add's turn.
- A move's legacy mark is that move's on its roller's sheet write (else the first PC's), the shared track's mirror on the others': told once.

### Renames
- **The scene block is a view of the names (issue #407):** each truth's and state's words are written in the names the table uses now as they are read — for the narrator and for the consistency check, over the store's name changes — as THE SCENE's frame, the snapshot and the Lore already were; CORRECTED keeps a struck fact's own words; the stores are not rewritten.
- **A plan's subject is named by its id at print (issue #407):** by what the id names now (card, vow), else the filed name in the names the table changed; the stored subject is not rewritten; the old name is never an alias; the GM- and table-facing plan surfaces are unchanged.
- **The threshold card links by the vow's id (issue #407):** each open vow offered by its id across copies; the press is checked as the vows stand now, as the panel's link is; cards posted before link by name; old name-only fights are not healed.
- Renames in the fact ledger are a scorer rule, never charter variants.
- An oracle question's plan is found by the name its subject goes by now too (ORACLE-CONSULT-FINDS-PLAN-BY-OLD-NAME), as the narrator is told it.

### Batch Mode receipts (ROUND-RECEIPTS-PAGE-ONLY)
- The maintainer's call, 2026-11-29: build it now, the owed stamp derived and the receipt on a GM-only setting. A Batch Mode round derives a refused Burn / Improve stamp from its own record and the card: a recorded, undecided entry whose card offers the upgrade without `originalApplied` owes it (`round.js` upgradeStampOwed), and no copy is kept on the entry or the page (`rolled.stampOwed` is gone).
- A recovery that cannot tell the move's record ran — not the recovering page's own, and the card shows neither the stamp nor the GMs' Retry card — marks the entry `recordUnknown` and owes nothing, so no Burn opens on an original that may never have been applied (issue #300 F02). The cost: with the stamp, the Retry card and the round's record all refused, the upgrade is lost.
- A committed upgrade's receipt that its result card refuses is kept on the GM-only world setting `batchMode.upgradeReceipts` (keyed by round, then user), written by the canonical GM and cleared once the round decides the entry or moves on. The page copy remains only as the last resort when every write is refused.
- Not chosen: handing the receipt to the GM taking over — it cannot cover the only GM's own reload.

### Test seams
- The narrator cards' move and outcome flags are a declared test seam, recorded in the session-record entry's bullet below (NARRATOR-CARD-MOVE-FLAGS-RUNNER-ONLY).

## Issue #405: a fixed list of situations, checked at three depths — slice 1 built (2026-11-28)

**Asked** (the maintainer, after round 11's review: "When finished with the current step, stop and redirect to issue 405"). Issue #405 is a scope: the long haul did three jobs — the only live check of every fix, the only measure of the narrator, and the memory test — and what a run reached was the dice's choice. Its order's first slice is built; its decisions are taken only as far as that slice needs.

**D1, as recommended: the first list is the sixteen situations, in one file every depth reads** (`test/ci/playwright/situations/list.json`; `lib/situations.mjs`). Each situation names where it came from, the state it starts from, its beats (a kept run's step where one has it), its values and its contract. A check reads one **view** of what the beats left — a beat's request, the record (after a beat, or at the end), the recap's source, the prose, the fact block — and `holds` or `lacks` text, or a pattern whose values are found as written; `in` narrows a request to one of its sections. A depth sees only the views it can: depth 1's narrator reply is a kept run's, so it checks no prose; depth 2 has no record. A view the vehicle did not produce fails a check, never passes it. A depth not yet built names the slice that owes it, so the list says "owed", never "not reached".

**Depth 1 is the played beat** (`tests/helpers/situationTable.js`): a booted table with live documents, the real pipeline, and Claude and the dice answered at their boundaries — the reader and the narrator with a kept run's recorded replies, the move's dice and the oracle's d100 by their callers' stacks. Nothing in `src/` is mocked: a typed line goes through the reader and the router, a card's button posts its move, the GM accepts the confirmation, a command opens its dialog. **Rejected:** counting a test of one function for a situation — `revealFilesWhatWasTold.test.js` passed while the played path lost round 11's vow answer (rules/reachability.md §3).

**Slice 1: S3, S5, S6, S10, S11 and S15 at depth 1**, the situations round 11 broke, each played from round 11's recording: a79's fulfilment, a39's Take Decisive Action, a26's Set a Course, a94's clock and opening, a29 with Tamsin's quiet plan, a58–a61. **Each fails on the tree before its fix, for the review's reason** — with `src/` as it was before issue #404 (`41b41937`), all six fail on their contract and only the setup reads and S11's control pass; and each one fix taken out alone (`scripts/defects/sit-*.patch`, recorded in `docs/testing/fix-sensitivity.md`). **The scope's open question, whether a booted table can stage a session's opening and a clock's advance (S9, S10), is answered yes:** `!end-session` and `!begin-session` play through their dialogs, the clock is rolled at Begin, and the opening follows.

**Slices 2–5, built at the maintainer's word** ("Build the rest of the slices please, then open a PR, then kick off the full suite"), with D2, D4, D5 and D6 taken at their recommendations, as the slices need them:
- **D2: five askings, held at four of five** (`lib/situationsAsk.mjs` BAR). **D4:** depth 1 in every `npm test`; depths 2 and 3 once a round, before the long haul. **D5:** the long haul only once depths 1 to 3 pass, and before a release. **D6:** about $2.50 for depth 2, $4 to $6 for depth 3, $3 for the long haul. **D3** stays a practice, not a rule: every fix of slices 1 and 5 has its depth-1 test failing without it (`scripts/defects/sit-*.patch`).
- **Depth 2 (slice 2)** asks a situation's `ask` beats — their narrator requests as depth 1 exported them (`situations/requests/<id>.json`) — K times, no Foundry (`situations.mjs`). Each reply is held in code to the situation's prose and fact-block checks, the module's certain checks on the request's own lines (read back as the judges' set reads a kept run's), and the fact block's shape; the judges are asked the same way, on each live reply and K times on the kept run's own. A request is the module's to build, so its checks are depths 1 and 3's: depth 2 measures replies. **A request changed since is a stale measure:** each depth-1 test holds the request it builds to the kept export, and `situationsMeasure.test.js` holds the kept askings to the export — a prompt change is exported again for free and asked again live (D4's once a round), as the judges' measure is. **Rejected:** asking every beat a situation names (its "next" requests measure nothing the module does not already decide).
- **Depth 2's first run** (`situations/runs/situations-live-20261128-180703`, 2026-11-28): 85 askings and 92 judge calls cost $0.89 with the prompt cache, against a worst case of $15.38. Every situation's checks held at four of five or better (S2's milestone clue 4/5, the rest 5/5); none of the module's certain checks broke; every fact block was well formed. S12's `@scene` answers rightly wrote none, as their request tells them — the shape check now reads what the request asks for (`situationsAsk.mjs asksForFactBlock`). The judges flagged six lines in 85 live replies ([unsaid] on S3, [fight] on S4 by both passes, [oracle] on S8, [state] twice on S11) and none on the kept replies that broke in play, S4's "Nobody has fired yet" among them (ten asked).
- **Depth 3 (slice 3)** reads a situation on a scenario's run (`lib/situationsLive.mjs`): each beat found in the recording by a `live` selector, the record from the observer's marks (the table as data, which now keeps what play has shown of each plan), and the checks evaluated with the scenario's own names (`liveValues`) — a check that needs round 11's names is `notAt: [3]`, and each situation has one a live run can meet. Each charter names the situations it reaches; the suite writes `situations.json` and summarises them. **Two scenarios added** — `scenario-journey` (S6) and `scenario-elsewhere` (S13, S14: Tamsin made a connection, renamed by the GM, raised from Bleakhold) — and `scenario-vow` gains an `@scene` question while the plan is hidden (S12). The suite's total rises to $15 for ten scenarios. **Read on the suite's kept rehearsals first, with no key:** every situation's beats were found, once two selectors that found session 1's opening rather than the one after the break were narrowed (S8: after the oracle; S9: an opening that holds WHERE THE LAST SESSION STOPPED), and three checks only round 11's own words could meet were kept to depths 1 and 2 (S2's clue words; S14's old name — a scenario's card may be made as "Tamsin" — with a check of the rename whatever the first name, `S14.request.toldAny`). **The round's report reads depth 3 from each run's evidence** (its `replay.json` and `observer.json`) with the list and the charters as they are now (`situationsLive.mjs situationsOfRun`, shared with the suite), so a check found wrong after a run is paid for is scored again on the same run with no call, as depth 2's `--rescore` does. The suite's first live run found two: S5's record check held only a strong hit's words, and the fight's Take Decisive Action was a weak hit, filed rightly ("You prevail, at a cost: the fight is won, but not cleanly.") — the check now reads the fight won at either hit; and S16's miss cannot come in `scenario-fight`, a starship's fight whose scripted miss costs Withstand Damage, so its depth 3 is owed a scenario whose miss costs health. **The first round** (2026-11-28; `situations/reports/report-20261128-185258.md`): depth 1, thirteen held and three with a known fault; depth 2, all sixteen held; depth 3, the suite's first live run — ten scenarios, 41 of 41 beats, 278 calls, $1.91, 34 minutes, kept at `explorations/suite-scenarios-live-20261128-181701/` — twelve held, S13's known fault shown live (IN-PLAY-SAYS-THE-ABSENT-ARE-HERE) and S14's not shown, S16 owed, S10 and S11 none. Every situation assigned a depth has a result there; none reads "not reached". `situationsDepth3.test.js` reads the kept run again with the list as it is now, as `situationsMeasure.test.js` does depth 2's. **Not assigned depth 3, and why:** S10 (a campaign clock cannot be seeded, and `!clock new` is the GM's) and S11 (a person's plan cannot be seeded): `"none: …"` in the list, held at depths 1 and 2.
- **The report (slice 4)**: `situations-report.mjs` — every situation by every depth, the same rows every round; and the long haul's row, its new faults each with the situation that should have caught it (the review's `new-faults.json`, rules/ci-e2e.md).
- **Slice 5**: the other ten situations at depth 1, each played from a kept run (five agents, two situations each, merged and checked here), each shown to fail without its fix (`scripts/defects/sit-*.patch`). A check the module fails on the tree is marked `known` with its known-issues row, and the test asserts the fault is still there until it is mended: three were found — WHAT-BINDS-KEEPS-OLD-NAMES (S14), IN-PLAY-SAYS-THE-ABSENT-ARE-HERE (S13), REPAIR-SPENT-TOLD-UNSPENT (S7) — and CUTAWAY-DRAFT-OFFERED-AS-MET (S1) is a design call left open. **A staged table's ids are seeded too** (`situationTable.js` installSeededIds): a vow's plan is named for its narration's id, so S1's request differed on every run until `crypto.randomUUID` was served from a counter.

**The independent review's five items, taken** (the maintainer: "Please do 1-5, then do a full depth 1-3 and a long haul"; the review was the other session's, 2026-11-28):
1. **Every check read at depth 2 or 3 is shown to fail on a breach** (`failsOn`; `lib/situationsProof.mjs`; `situationsFailOn.test.js`). A sample is a kept exchange or a kept depth-2 asking where the situation broke, a request depth 1 exported where a known fault is still open, or one of these edited by hand — and then the check must hold on it as kept, so the edit is what breaks it. Two checks could not fail: S16's harm check matched "cutter" in every reply, and S7's "told done" check flagged none of the four kept narrations that told the Repair done (rounds 7–10). Both are mended, and depth 2's first run is scored again with no key: S7 4/5, S16 0/5 (MISS-HARM-UNTOLD, known) and S8's person check 0/5 (ORACLE-FOLLOWUP-THIRD-PERSON, known).
2. **A situation's start is checked before its contract is read** (`premise`, required with depth 3): depth 1 asserts it; at depth 3 a premise that fails makes the situation "not staged" — never held, never broken. On the kept suite S1, S4 and S14 read not staged: the vow was sworn before anyone was met, the player had not fired before the fight's fray, and nothing on record said what Tamsin kept, so the rename had nothing to reach. The scenarios are restaged: the vow is sworn after a line at the harbour office (Odile Marr met in full, the foreman by his role — the draft by a role comes from a line of play, not from a flashback as in round 11), the fight's first line fires, and Tamsin keeps a crate. A rehearsal stages S4; S1's and S14's premises need the live narrator's drafts and facts, which a rehearsal's stand-in replies do not file.
3. **A known fault is "shown" only where its check fails as the fault fails** (`knownShows`: a text the failure's detail must hold). A known check failing another way is broken; one that holds is "not shown".
4. **New faults on known-issues** (ORACLE-FOLLOWUP-THIRD-PERSON, MISS-HARM-UNTOLD, PLAN-SUBJECT-KEEPS-OLD-NAME); S10 and S11 at depth 3 are owed, not none; and seven situations added, S17–S23 (four agents, two each but one, merged and checked here), each from a kept run where it broke:
   - **S17**, a clue told while a who-vow's plan is hidden borrows no name from the reply format (round 11's a75 "Quint"; EXAMPLE-NAME-IN-THE-STORY) — depth 3 owed: no scenario rolls a search on stakes that promise a name.
   - **S18**, the beat after an X-Card keeps the removed image away (round 11's x16 → a46; XCARD-IMAGE-RETURNS) — depth 3 owed: only the long haul plays the X-Card.
   - **S19**, a session's opening is told where the characters were (round 9's a95; OPENING-WHERE-SHE-WAS-NOT, open, its check known) — depth 3 on `scenario-break`, where the kept suite already shows the fault.
   - **S20**, the session summary after a Repair's weak hit tells it begun (round 11's a92; REPAIR-TOLD-DONE-BY-THE-SUMMARY) — depth 3 owed: no scenario ends a session after an unspent Repair.
   - **S21**, a chosen complication its own follow-up told is not asked again (round 8's a71–a73; CHOSEN-COST-TOLD-TWICE) — depth 3 on `scenario-journey`.
   - **S22**, a fight's hit before its end does not tell the foe beaten (round 8's a38–a43; FIGHT-PAST-ITS-END) — depth 3 on `scenario-fight`.
   - **S23**, the consistency audit after a rename (WHAT-BINDS-KEEPS-OLD-NAMES, both its checks known) — read in a new view, `audit`: the audit's request after a beat's narration, at depths 1 and 3. Depth 2 none (the audit's request is the module's own; its replies are the judges' measure), depth 3 owed: every charter turns the audit off.
   Each fixed fault's test fails without its fix (`scripts/defects/sit-*.patch`). A depth past the first may be `"none: …"` as it may be `"owed: …"` — neither is assigned (the guard treated a depth-2 none as assigned). The session summary is asked for its sentences as a JSON list, so depth 2 holds it to no fact block, as it does an `@scene` answer.
5. **The judges' verdicts keep the asking's number and the line they flag** (`n`, `quotes`), so a flag is read back without asking again.

**The second round (2026-11-28), at the maintainer's word** ("then do a full depth 1-3 and a long haul"; `situations/reports/report-20261128-234136.md`):
- **Depth 1:** all twenty-three are played on every `npm test`; fifteen hold, and eight carry a known fault, asserted still to fail as the fault fails.
- **Depth 2** (`situations/runs/situations-live-20261128-224631`; 115 askings and 117 judge calls, $1.17 with the cache): every check holds at four of five but the known faults — S8 shown 4 of 5, S16 5 of 5, and S20's ship 5 of 5, a new fault (SUMMARY-PUTS-THE-REPAIR-ON-THE-CUTTER: the summary folds the player's "the systems the cutter's fire damaged" into "the cutter's fire-damaged hull"). Three checks were mended on the replies' evidence and the run scored again with no key (`answers.md` gives both scores): S11's took Tamsin's voice over a comm for her brought to the station (2/5 → 4/5; its one real breach, her stall "behind you" at Bleakhold, has its cause in the request — LAST-KNOWN-SPOT-WITH-NO-PLACE, new); S18's took a hand lamp for a hand (2/5 → 4/5; its one real breach brought back the removed beat's cracked port); S19's took a corridor aboard her own ship for one outside it. The judges' replay served every one of a kept reply's K identical askings the last reply kept for it, so a verdict's quote came back as another asking's; it now serves them in order.
- **Depth 3** (the suite live, kept at `explorations/suite-scenarios-live-20261128-230103/`): ten scenarios, 43 of 43 beats, 277 calls, $1.88, 33 minutes. A first run stopped after four scenarios when the container restarted; the whole suite was run again, so the kept run is one run at one commit. Every situation assigned depth 3 was reached, and none broke but by its known fault; four faults showed live — ORACLE-FOLLOWUP-THIRD-PERSON, IN-PLAY-SAYS-THE-ABSENT-ARE-HERE, OPENING-WHERE-SHE-WAS-NOT, and PLAN-SUBJECT-KEEPS-OLD-NAME, this time in DECIDE NOW's line ("NPC agenda — Tamsin Vey. Oracle: …"; S14's check now reads both). The restaged fight stages S4 (the player's shots told as made); the restaged elsewhere stages S14's rename; the restaged vow stages S1's met half (Odile Marr offered at the oath) and not its role-draft half. The one scenario classed a product failure, scenario-connection, was the runner's let-go check reading "whether" — the framing word of 7 of the kept runs' 214 scene questions — as a subject (`mechanics.mjs` PLAIN); mended, its evidence re-checked clean. The independent review found the rule itself is the weakness: it flags on one shared stem, and 7.9% of pairs of different scene questions in a kept run share one.
- **A premise can guard its checks** (`guards`): failing, it leaves only the checks it names unread — not staged — and the rest are read. S14's binds check needs a fact binding at the next beat that names her in its own words; scenario-elsewhere's journey turns the scene, so that check is not staged there, while its rename checks are read and hold. S1's role draft cannot be staged from play: given the player's own "the office's foreman", the narrator kept him unnamed and filed him as a truth, and the detector drafted only Odile Marr — it drafts named people, and a role only now and then (round 11's "Foreman" came from a flashback). Staging it needs a seeded draft or the vow scenario's Begin a Session vignette; neither is built.
- **Long haul 12** (`explorations/long-haul-live-20261128-234159/`, its `review-notes.md` and `new-faults.json`; the report with its row: `situations/reports/report-20261129-002448.md`): 27 beats over four sessions, 90 actions, 406 calls, $2.86 and 32.8 minutes (round 11: $3.16, 38.8 minutes); class pass, 1,392 mechanics checks with none violated, and none of eight planted facts lost.
  - **#404's fixes:** nine of those reached held. Three broke: the who-vow's culprits are two roles again (CULPRIT-A-JOB-TITLE: `storyPeople.js` namedByRole compares a lower-cased word case-sensitively, so the spotlight cutaway's "Spire Priest" counted as someone met — offered at the oath, and found met by R3 at the reveal, which posted no note); the player's shots were held back by the [premise] line, which #404's [fight] and [state] change did not reach (FIGHT-PREMISE-FORBIDS-THE-SHOT); and the X-Card's image came back at the next narration, its warning in the request (XCARD-IMAGE-RETURNS).
  - **The situations' open faults shown live:** IN-PLAY-SAYS-THE-ABSENT-ARE-HERE, PLAN-SUBJECT-KEEPS-OLD-NAME, OPENING-WHERE-SHE-WAS-NOT, and ORACLE-FOLLOWUP-THIRD-PERSON in its request.
  - **Five new faults, each with the situation that should have caught it.** Three point at a situation whose contract or beats stop short of the fault: S17 has no check of the name a clue tells (CLUE-NAMES-SOMEONE-THE-PLAN-DOES-NOT); S4's beats start at the fray, after the line that fires; and S4 does not name its foe (FIGHT-FOE-UNNAMED).
- **Whether a draft was named is the code's reading of its narration, not the detector's word** (CULPRIT-A-JOB-TITLE, after long haul 12; 2026-11-29). The maintainer approved the recommended fix: the detector says whether the prose gave each person a proper name, with the role test (`storyPeople.js` namedByRole) as the fallback. Measured live before it was committed — 180 Haiku calls ($0.14) on the 15 kept detection requests that had drafted rounds 11 and 12's 18 people — the detector's word was right for all 124 people it drafted, but the field made it draft people it knew only by a role in 51 of 66 askings, against 1 of 33 with the request as it was: the prompt's types are "named" things and it says "only return entities clearly named", and a field telling it how to mark someone with no name read as leave to draft them. That is many more draft cards for the GM (TABLE-ASKS-THE-GM-OFTEN), and rewording it ("this changes nothing about whom you return") did not help. **Decision** (the maintainer: "Code check"): the detection pass reads it instead — `nameMatch.js` nameGivenIn, from the narration and the player's line that drafted the person: the whole name written as is, case kept, other than straight after "the", "a" or "an"; a name met only at a sentence's start is left to the role test. The detector's prompt is as it was. On the kept data it reads 17 of the 18 right (the role test alone 15); its one miss, "Tamsin Okoro" at a76, is a name the record already holds. The kept replies drafted the role-named people because the requests were chosen where they had; re-asked, the detector rarely drafts them.

---

## Issue #404: round 11's findings fixed, the audit's own kinds log only, and the refrain line built (2026-11-28)

**Decision** (the maintainer: "Go with the recommended for all 3 decisions. Implement all fixes in 404. Implement the refrain correction. Run long haul 12"). The three decisions as recommended:
- **Decision 1 (AUDIT-FALSE-CARDS): the audit's older kinds log only** — a truth or a state contradicted, an identity, a retraction, the place — as #402's D5 did for the judge. This amends D5, which kept their card. The mended blocks are in every audit request, so the measure was taken again (`judges.mjs`, five live runs, $0.13 in all). With the mended blocks the audit passes every kind it is asked about. Pools are now kept by pass (`judges/pool.json`): a pass's pool starts again when its requests change, so the audit's holds the five new runs, and the judge pass's, whose requests had not changed, pools all eight. Pooled so, the judge pass failed two kinds and both are retired from it, as D10 prescribes: [whereabouts] caught 31 of 48 breaches, under two in three, and round 11's one live judge flag was a wrong [whereabouts]; then [price] had 14 of 16 flags right, under nine in ten. Each row is now "logged", its tripwire gone. The audit is still asked about [price] and passes it, 15 of 15. The run after the retirements flipped nothing. `judgeMeasure.test.js` replays the newest run strictly again, both passes. A kind earns the card back on #399 D7's bar counted on live verdicts (`checks.js` `AUDIT_KINDS_THAT_CARD`, empty; `auditKindMayCard`); an obligation's audit finding is the judge's, under `judgeMayAct`. Round 11's only two audit cards were both false. Their two blocks are mended: a struck fact is shown as what is not so (`consistencyCheck.js` `struckLines`: "NOT SO (struck): …" — a46 read the old negating header's positive line as the record), and a pronoun is its referent's, one person a line (`identityLines` — a39's block indented the clerk under Mira, and the audit held his "his" against her).
- **Decision 2: Part 7's step 5, then its winner built.** Arms 4 and 3 against the module as it was, three live standing-scene runs each.
- **Decision 3: the scenario suite's live runs** — scenario-repair, scenario-break and scenario-vow, three each, after the fixes.

**Step 5's result.** Nine live standing-scene runs, three an arm, against the module as it was (the step-5 worktree), $4.29. The API credit ran out in the fourth run, which was played again once it was restored. The share of locked-in details written again, pooled: 27/34 (0.79) as it was (8/11, 7/11, 12/12), 17/27 (0.63) under arm 4 (9/14, 2/6, 6/7), 19/24 (0.79) under arm 3 (10/11, 1/3, 8/10). Arm 4 is the better arm: it cut the share by a fifth, and arm 3 not at all. That is well short of the replay's 0.69 → 0.18, and the runs vary widely, so the line is built and its effect is still to be read on a long haul. Nothing says otherwise, so arm 4 is built ("unless step 5 says otherwise").

**The refrain line, built (arm 4).** `proseVariety.js` `keptShowing`: the details in five or six of the session's last six narrations of play — a move's, a paced line's, a round's, an oracle follow-up's — the scene's people and things included, proper names excepted, at most eight. `narratorPrompt.js` `withKeptShowing` puts the measured arm's words above PLAYER NARRATION, or at the end of a message with none, in the user message because it changes every beat. DETAILS ALREADY WORN is unchanged. `lib/arms.mjs` arm 4 leaves a request that already holds the line as it is. **Rejected:** arm 3, the list with the scene's people and no cap — worse live (0.91), and it grows the cached rules.

**The meaning of a setting changed: `factContinuity.maxLedgerTokens` caps only the tiers that can shed** (WHAT THE NARRATION HAS DESCRIBED, then the standing state). THE SCENE, WHAT BINDS and the ship are never dropped and are no longer counted (NARRATOR-FACTS-NOT-SHOWN-BACK). On round 11 the never-dropped part alone was over 400 tokens in 37 of the 74 scene blocks: the colour tier went on almost every request, so the narrator's own facts were not shown back. The settings hint, the help page, `rules/narrator-memory.md` invariant 4 and the architecture doc say the same.

**The findings, each at its cause** (each pinned on round 11's recording):
- **What the record files.** A fact a reveal's narration gives about whom the revealed truth names binds as the GM's; the plan's untold text stays out (`narrator.js` basisOf, `revealedTruthsOf`, `namedInATruth`). Each such fact is marked with its plan (`fromReveal`), and the scene's end does not archive it to Lore as confirmed: its Lore home is the plan's own entry, pending the GM (issue #362 AC37, a revealed truth filed once). It still binds, and the record keeps it. A weak hit files the hit line with its claim of a clean success out and the cost said (`provenance.js` `atACost`). Take Decisive Action or Battle with no stakes files the fight's end. A Repair's record line says the work begun, its points still to spend (`phrasing.js`).
- **The plans.** A draft named by its role is no one the story has met (`storyPeople.js` `namedByRole`). Consumer audit: R3 now reports a plan whose only culprit is a job title, and its note reads "its plan names …" (it read "its plan it names"). A won fight linked to a vow (`resolution.fightServes`) owes the milestone's clue in the winning blow's narration. A thread gone quiet is brought back only where its person can appear (`quietestPlan` `canAppear`). DECIDE NOW tells a plan to agree with the truths already decided. A person's unplaced last-known text falls back to the record's place.
- **The prompts.** The reply format's examples are placeholders, and no example ties a pronoun to a role: round 11's "Quint", round 8's "Quint Row" and round 5's "Lyra" came from them. Begin a Session's clock vignettes open the session's scene with the opening's carry (`galleyVignette.js` `openingCarry`; `narrateClockAdvancement` `opensSession`, `carry`). Before this, #402's D2 carry was lost whenever a clock advanced at Begin, and the clock's own frame ("berth clerk (she/her)") was what the opening saw. Clock vignettes are told the people not yet on record.
- **`@scene` answers are given no hidden plan.** Their copy of the snapshot has no HIDDEN PLANS (`withoutHiddenPlans`, which also cuts a plan changed since), and they get no UNREVEALED; the role line says the plans are not in the prompt. The answer's snapshot is its own cache entry. **Rejected:** keeping the plans with "never state one", which round 10's a80 and round 11's a83 each broke.
- **`@scene` answers are held to [apparatus]** (obligations mode `answer`, re-asked once, no judge), and [apparatus] reads the table and its records named in the telling (`checks.js` `TABLE_TALK`: four answers in the kept runs' 865 narrations, and nothing else). This supersedes "Left: `@scene` answers stay unchecked" (the table words, round 9's code fix 4).
- **The player's own shots are told.** The [fight] line for a fight only offered tells a shot or blow of the player's own line as made, its effect open, and never "no shot is fired". The no-fight [state] fact is told as what is not so (`obligations.js` `stateTold`), not as "No fight is under way." under NOT SO. A declined fight is unchanged. The [fight] judge sentence is not changed: the judge's sentences are the measured ones (#399 D7), and it only logs; a new one waits on a new measure. (a)'s reader rule is not built: its measure on the readers' lines is not taken.
- **"As stated before the roll" only where the roller saw it.** `stakes.seen` is stamped before the roll (`stakes.js` `stakesSeenByRoller`): true for a round's reading, or a character no player owns, because the GM who confirms is then the roller. Otherwise the Pay the Price cards and the chosen-price card read "The price", and the narrator's [stakes] line reads "Set before the roll". **Rejected:** posting the stakes to the table, a new card nothing asked for.
- **A closing quote said again is mended in code** (`withoutEchoedQuote`), not re-asked: the echo is a markup artefact and dropping it loses nothing. a17 is the only one of 1,036 kept replies. **Rejected:** extending [quote], which costs a call.
- **The pronoun check** does not read the next sentence's speech attribution as the person's when they kept silent or another named speaker spoke earlier. a90's wrong flag is gone; the other eleven stay.
- **The X-Card's redirect** says the first image is likely the removed one. **Rejected:** naming the removed beat's details, which breaks "What the X-Card removed … is never named"; and a code check, because a new word pair shared with the removed beat flags 38 of the 81 narrations after the kept runs' X-Cards.
- **A deadline, minimally.** The first beat of a scene that began because time passed is told that a promise or deadline set before it may have come and gone. **Not built:** a promise with a deadline as a clock. The record keeps no time, and that is a design of its own. *(Taken out on its measure, 2026-12-01 — "The verify-only round" above: the sentence had reached no live request, and as built it changed nothing. The clock is still not built.)*

Pinned by `auditOnlyLogs`, `revealToldBinds`, `planSeamsRound11`, `planRevealNoted`, `narratorFactsShownBack`, `exampleNamesNotBorrowable`, `clockOpensTheSession`, `sceneAnswerRound11`, `narrationSeamsRound11`, `pronounCheckMeasured` and `keptShowingLine` (`tests/unit/`).

## Issue #402: fix what the narrator is given and what the record keeps (2026-11-28)

**Decision** (the maintainer: "Please execute issue 402"). The scope's six changes are built in its order, each with its recommended decision:
- D1: whether a `result` tag stops binding on a rolled move is decided from the read of the kept tags;
- D2: an unnamed person is carried through the next session's first scene at that place;
- D3: the instruction check mends what is certain (R1, R2) and reports R3 to the GM;
- D4: a milestone's clue must be told on a hit, and the plan's next escalation on a miss;
- D5: the judge only logs, and a kind earns authority back from live verdicts;
- D6: Part 7's refrain test is bought, steps 1 and 2 first.

**Why.** In round 10 the narrator mostly did what it was told. The failings came from what it was given and from what the record kept, and every check the module has reads the narrator's output. Over ten rounds the fixes that held were in code or took away an ambiguity; the ones that did not were rules for the narrator to remember, and judge verdicts.

### Change 5 — the judge only logs (D5; amends #399's D7 and D10)

- **No verdict acts.** `checks.js` splits what a pass is asked about (`JUDGE_KINDS_ASKED`, `judgeIsAsked`: the measure's passing kinds, as before) from what may act (`JUDGE_KINDS_THAT_ACT`, `judgeMayAct`: empty for both passes). A judge verdict is logged and asks for nothing again; an obligation finding of the audit is logged (`action: "held"`) and posts no card. Over rounds 9 and 10 the two passes acted on 13 findings and none was right: round 10's one re-ask took Okoro's line for the character's ([unsaid], a77), and its one card held an `@scene` answer that looked back to where the characters are (a49).
- **Earning it back.** A kind is put back in `JUDGE_KINDS_THAT_ACT` on #399 D7's bar counted on live verdicts read in a review — at least ten flags, nine in ten of them right — not on the labelled set's. The measure (`judges.mjs`, `judgeMeasure.test.js`) stays, as a regression test of the judge sentences.
- **The audit's older kinds** (a truth or a state contradicted, an identity, a retraction) keep their card. *Amended by issue #404's Decision 1: they log only, and earn the card back as a judge kind does.* Its place check is not asked of a scene question's answer (`narrationKind: 'scene-answer'`, from `narrator.js sceneAnswerText`), as it is not asked of a cutaway: `judgedView` returns `heldToPlace` (its `cutaway` flag is gone). A place finding where no place was given is dropped (`why: "no place was given"`).
- **The code's checks keep their re-ask**; round 10's a2 [person] re-ask worked. The re-ask block ends "Reply with the narration alone — no note about the draft or what changed", and [apparatus] reads a narration for talk of its drafting (`DRAFT_TALK`). Of the kept runs' 823 narrations it flags round 10's a77 redraft and round 8's a17 opening, and no other; under #399's N9 a redraft that adds it is not posted.
- **Rejected:** keeping the judge's authority for the kinds the set passed. [unsaid] passed #399's measure on four flags, three of them seeded, and its first live act was wrong. A judge given the same lines as the narrator cannot see a fault in those lines.

Pinned by `tests/unit/judgeOnlyLogs.test.js` (round 10's a77 and a49, round 8's a17, every kept narration).

### Change 3 — the instruction block is checked before it is sent; one reader says who the story has met (D3)

- **The check** (`moves/contracts/blockCheck.js`) reads the TELL / NOT YET / NOT SO block against the module's own data where it is put together (`obligations.js mendResultLines`, at the end of `resultObligations`, for a move and for a Batch Mode round's entry):
  - **R1:** a weak hit's [stakes] line asks for "the cost or complication the move outcome names" only when the outcome names one (`outcomeNamesACost`: a suffer move, a price, a meter taken, or words that say one — pinned over every move's weak hit). With no outcome data the line stands.
  - **R2:** a hit whose effect waits on the player's spend (`SPEND_EFFECTS`: Repair's points) tells the work begun. [stakes] says the hit as stated is what the spend may buy, and a NOT YET [spend] line follows it.
  - **R3:** a who-vow's plan handed over for its reveal names one culprit, someone the story has met (`revealFault`, over `skeletons.js peopleNamedIn`). One that names no one, more than one person, or a stranger is reported to the GM on a GM-only ◈ Narrative Review card (kind `plan`), once a plan; the narration tells the plan as written.
- **D3:** R1 and R2 are mended in the block — what they need is in the move's data. R3 is reported: the check cannot choose the culprit.
- **What it flags.** Over the kept instruction blocks of rounds 5 to 10, R1 and R2 flag five steps, each a Repair told as mended with the sheet unchanged, and nothing else: round 5's a60, round 6's a62, round 7's a56, round 9's a58, round 10's a57 (the scope knew four; round 5's is the same fault — "Your supply of sealant runs lower than it should"). R3 flags round 10's a75 (the foreman and the appended Talia Tolari) and round 8's (Dalen Voss, whom the story had not met).
- **One reader of "met"** (`world/storyPeople.js storyPeople`): the recorded connections, the pending drafts (each matched only whole) and the names that are no one's. The oath's DECIDE NOW, `strangersOfWhoPlans`, `namedIfAWhoVow` and R3 all read it; `narrator.js storyPeopleOf` and `secrets.js namesOfTheStory` are deleted. `secrets.js` is handed the story by `applyPlanSideData`'s `story` rather than importing the reader: its import would close a cycle (whereabouts → sceneLifecycle → entityExtractor → secrets). `truthNamesSomeone` now takes the drafts as `strangerNamedIn` does. On round 10's truth with the draft "Foreman" the three now agree: the culprit is met, so no name is appended and no stranger line is owed.
- **Rejected:** fixing the Repair stakes alone. The fault was a clause that asks for a cost whatever the outcome says; a check over the data finds every move it fits.

Pinned by `tests/unit/instructionBlockChecked.test.js` (the kept blocks of rounds 5–10, the mend, the cost table, R3, the readers) and `tests/unit/planRevealNoted.test.js` (R3's note through the real build of a narration's extras).

### Change 1 — the code files what the dice decided; a reveal files what was told

- **1a, an answered oracle question is a fact the dice decided.** The canonical GM files an Ask the Oracle card's question with its answer — subject the question, fact "the oracle answered YES" (or NO), basis `dice` — in those words, with no tag and no word test (`ledgers.js fileDiceFact` — named `fileOracleAnswer` until D1's build filed a move's stakes line through it too — from the card's own flags: `oracleMemory.js yesNoAnswerOfCard`). It is filed with the card's follow-up narration and stamped with it, as that narration's own facts are, in the same ledger save: so it is in the narration's beat on the record, and the X-Card on the follow-up takes it with the rest (`retractNarrations`; the record's removal blanks it). A follow-up the X-Card interrupted files nothing, as it posts nothing. A follow-up narrated on a player's own key is relayed with the card's id; the GM reads the answer from the card, and only from a card that player posted (or a GM's relay). Filed with a follow-up that wrote no fact block too: the code owes it, not the block. A table oracle's roll and a price are no yes/no answer and file nothing; nor a yes/no asked with no question.
  - *Round 10:* a43's "Is anyone left alive aboard the Cinder Wren?" — YES — is in what binds, and a47's opening is given "What binds: Is anyone left alive aboard the Cinder Wren? — the oracle answered YES (the dice)". Pinned by `oracleAnswerFiledAsDice.test.js` (a43's card and recorded reply through the real follow-up, then session 3's opening from the record).
  - *Rejected:* filing it when the card is captured. The follow-up may turn the scene first, so the answer would sit in the scene before the one that tells it; and with no narration id the X-Card's removal of the narration would not reach it.
- **1b, a reveal files what the narration told.** A narration's reveal of a plan's truth adds no fact of its own: the beat's facts are its own fact block's, each resting on what it says (`secrets.js revealedTruthsOf` is deleted, and with it the truth-level `revealOf` the ledger copied, gave `gm`, and the scene's end skipped). The plan is marked revealed as before. Its hidden text is filed as Lore pending the GM's confirmation (`onTruthRevealed`: narrator-asserted, unconfirmed — the review queue; the narrator's ESTABLISHED LORE reads confirmed Lore alone), and a GM's Confirm makes it canon. A GM's Reveal now is the GM's own and files it confirmed. A narration's re-reveal over the X-Card's retracted entry lifts the retraction, pending as before (`recordLoreDiscovery`'s re-reveal no longer asks for `confirmed`). A GM's rumour of the same title stands through a narration's reveal (#330 D9).
  - *Round 10:* a75's reveal files a75's two facts; no sentence of the plan's text — the foreman runs the raids, why, what he holds, "The one behind it is Talia Tolari" — is a scene fact, canon, or a truth on the session record, and the recap is not told it. Pinned by `revealFilesWhatWasTold.test.js` (a75's reply and the plan's truth as the record held it, through the real pipeline); the eleven reveal tests that pinned the old contract (#353 Phase 2, #362 AC13 and AC37, #364's X-Card and supersede cases, #388 #6) now pin this one.
  - *Superseded:* #388 #6's REVEALED-PLAN-TRUTH-AS-COLOUR fix (a revealed truth is the GM's): there is no revealed truth in the ledger to give a basis. #362 AC37's double archive cannot happen: the scene's end has nothing of the reveal's to archive.
- **1c, the tags read; D1 decided from the counts.** Every fact the narrator's fact blocks tagged `from` "result" or "line" in the kept long hauls of rounds 5 to 10 — 355, the scorecards' own count — is labelled right or wrong to keep as what its tag claims, kept beside the judges' set (`test/ci/playwright/judges/tags.json`; four readers on one rubric, a sample of 32 checked by hand). The bar was set before the counts, as #399 D7's: a tag keeps binding only if nine in ten of the tags it binds are right.

  | Tag | Bound (right · wrong) | Refused as colour (right · wrong) |
  | --- | --- | --- |
  | `result`, a rolled move | 155 (44 · 111) | 7 (1 · 6) |
  | `result`, no roll | 7 (2 · 5) | 66 (0 · 66) |
  | `line` | 117 (82 · 33, 2 unclear) | 3 (0 · 3) |

  ("Bound" holds the 12 the scorecards count "not found" — a restatement or a discarded draft.) A rolled move's `result` facts are right 28 times in 100: the core the dice decided, and then the narrator's own names, objects, words and new states — "gave the PC a scrap of paper with a string of digits" (round 10's a6) bound as the dice's and was told to a47's opening and every recap. The floor's refusals were right: 75 of 76.
  - **D1, decided: a `result` tag no longer binds.** The code files what the dice decided — a rolled move's stakes line its outcome delivered (built next, in this change's second commit) and an oracle's answer (1a) — and the narrator's `result` facts are its colour, wherever they are tagged: the unrolled ones fail the bar too (2 of 7). What a move did is the record's already (its `move.resolved`, `progress.marked`, `connection.made` … events, which the views tell).
  - **D1, built.** The parser keeps `"from": "line"` alone (`sidecarParser.js` FROM_VALUES); a `result` tag reads as untagged, and the fact block's format no longer asks for one (`narratorPrompt.js`). A ground is the beat's player words alone (`provenance.js groundOf`; a relay keeps nothing else). The GM files a rolled move's delivered stakes line with the narration that tells it (`narrator.js moveDiceFacts` → `ledgers.js fileDiceFact`, beside 1a's answer): the hit stated before the roll on a strong or a weak hit, the miss on a miss only where the stated miss is the price paid (`priceStated`; otherwise Pay the Price decided it), in the words the player saw, about the move's target (else the scene), stamped with the move and the narration — a Batch Mode round's entries each file theirs, and a reply with no fact block still files it. A Repair's hit files nothing until its points are spent (`blockCheck.js SPEND_EFFECTS`, change 3's R2). A move with no roll and a progress roll decide no stakes line. Supersedes #388 #5's `ground.rolled` (known-issues RESULT-FLOOR-BY-SHARED-WORD). Pinned by `rolledMoveResultBinds.test.js`, rewritten.
  - **D1 and the ship (D17, amended again).** A narration's ship-position change tagged `result` is colour now, so a rolled move's narration no longer moves her: D17's "the dice" are the code's filings, which write no position. She moves by the player's line, the GM, the premise — and a journey's hit, in code (`index.js maybeUpdateShipPositionFromName`), as before. The six ship fixtures that moved her by a rolled `result` (the X-Card's restore, the flag merge, the seed readers) are re-based on the player's line (`tests/helpers/tableFacts.js applyAsTheTable`); their subject is the restore and the reading, not the basis.
  - **`line` tags fail the bar as well (70 in 100)** — the wrong ones add the narration's detail to the player's words ("holds Mira's cargo manifest, tucked under her stack of survey chits"). D1 asked about `result` alone; this is known-issues LINE-TAG-ADDS-THE-NARRATION's, for the maintainer.

### Change 2 — a carry-over written by code at every scene and session end (D2)

- **A pronoun rides on the frame.** A fact block's `present` and `remote` entries may end with their person's pronouns — "customs clerk (she/her)" (`factContinuity/pronouns.js`; the parser keeps the name bare and the set in the frame's `pronouns`, `[{ name, pronouns }]` — a list, since a name with a full stop in it is no Foundry object key). The first set given for a person is kept for the scene (`ledgers.js applySceneFrame`), carried across a scene's turn with the people the turn carries, and on the record's frame events (`ledgerDiff.js`, with `remote`; `events.js`'s row blanks both on the X-Card). The narrator is told the entry may carry them, in the fact block's format — the format, not a rule to remember.
- **Given back:** in THE SCENE's Present and Remote lines (`narratorPrompt.js sceneForReading`); in the opening's "With them at the end" (and, new, "Over a comm at the end") — `galleyVignette.js recordedStop`; and in the audit's recorded identities (`buildRecordedIdentitiesBlock`). **A recorded person's card wins**: its Pronouns field (`listConnections`) over the frame's set, wherever both exist.
- **D2: an unnamed person is carried through the next session's first scene at that place.** The opening's scene starts with the people the last session stopped with, and their pronouns (`galleyVignette.js sessionCarry`, through `composeOpeningScene` → `narrateSessionVignette` → the scene start), only when it opens at the place the last session stopped (`sceneLifecycle.js carriedFrame`, read against the new scene's anchor) and only when the table gave no word of its own on where the session picks up. After that, the frame is the narrations' again.
- **The stop carries the last scene's dice facts** — 1a's among them — and each person in its last frame, named or not.
- **The pronoun-change check** (`pronouns.js pronounBreaks`, run on the canonical GM after a narration's fact block applies — `narrator.js notePronounBreaks`): a narration that gives a person on record (a card's set, else the frame's first) another pronoun, read outside quoted speech, in a sentence that names that person alone — or the next, from a sentence where they act — and never in a sentence that names someone else, holds a common noun for a person or a vessel, or a name. **Logged only** (the console and the Consistency Check log, `kind: "pronoun"`, `action: "logged"`); it asks nothing again.
  - *Measured on the kept runs* (`pronounCheckMeasured.test.js`), with what each person had on record read as the first set the prose gave them — the kept runs predate the mark: **11 flags over the 11 kept long hauls, all right** — round 6's customs officer ("she" at a41 and a48, "he" from a60: UNNAMED-FIGURE-PRONOUN-DRIFT, five flags) and round 10's clerk (from a53, six). Round 9's survivor ("it", then "he") is not among them: its "it" was written of "the figure" and of "the survivor's" eyes, never where the reading takes a set; on the record its fact block would now give ("it/its"), a85 is flagged. Tuning took it from 51 flags to 11: speech, a pronoun before the name, another person or a vessel in the sentence, a name owned ("Tamsin's chair") handing a pronoun on, and the offer line were each a false flag's source.
  - *It may ask again* only on live verdicts, read in a review: D5's bar, at least ten flags and nine in ten of them right. The kept runs' record is a reading of the prose, not a fact block's.
- **Not done:** a connection card's seed still picks a random set when nothing gave it one (`connection.js seedConnectionActor`); the frame's set is not yet read there.
- Pinned by `pronounsCarriedWithTheFrame.test.js` — on round 10's recording, a26's clerk entry marked as its narration now writes it (her prose's "she"): a47's stop reads "customs clerk (she/her)", session 3's first scene holds her, a53's request says "Present:  customs clerk (she/her)", a53's "he" is logged, a scene at another place is given no one, and the card wins in the audit's identities.


### Change 4 — plans are played toward (D4)

- **D4, as taken: a milestone's clue must be told on a hit, and the plan's next escalation on a miss.** Reach a Milestone has no roll; the module offers it on a hit's card (`milestone.js MILESTONE_SUGGEST_CATEGORIES`) or the player makes it for headway the scene showed, so a milestone is the hit's side: it carries a TELL line with the vow plan's next clue not yet shown ([clue]). The miss's side is the vow's own roll that misses — a Fulfill Your Vow miss, the "unexpected complication" the move asks for — which carries the plan's next escalation step not yet played ([escalation], beside [recommit]). Read so because nothing else ties a roll to a vow: a Face Danger serves whichever quest the fiction says, and UNREVEALED's "a miss plays its next escalation step" stays advice for those.
- **The lines are the code's, and what they play is marked.** `skeletons.js vowPlanOwed` reads them off an active, decided vow plan (none whose truth the X-Card withheld); `narrator.js vowPlanOwedFor` finds the vow as the move's handler does (`selectMilestoneVow` over the roller's vows, `selectFulfilVow` over every PC's) — and a milestone pressed from a card, which names no vow while a background vow is open beside the quest's (the handler's picker asks after the narration; round 10's a72, and the vow scenario's first rehearsal, which told no clue), takes the one open vow with a plan — and its plan by the vow's stable id or name, pins the plan in play (`planIds`), puts the lines on the resolution (`planOwed` → `obligations.js resultObligations`) and forces the reveal (`ctx.reveals`: the clue `revealedBy`, the step `playedBy` this narration — the X-Card takes them back). On the canonical GM.
- **A culprit new to the story is introduced by name on a milestone**: while a who-vow plan's culprit is a stranger by the one reader (`strangersOfWhoPlans` over `storyPeople`), the milestone's block also tells "<name> enters the story in this beat, by name — seen, heard or spoken of — with nothing said yet of what they have done" ([culprit]). It is the first milestone that finds them a stranger: once a narration's capture drafts them, they are met.
- **Floors, logged.** [clue] and [escalation] are held to a telling word of their own, [culprit] to the name (`checks.js FLOOR_CHECKS`), and a narration that shows none of it is logged, not asked again — D5's bar: a kind earns a re-ask on live verdicts.
- **A who-vow's plan that names no one is asked for once more, at the oath** (`narrator.js whoPlanNamingAsk`): the oath's reply is read in code — the vow asks who, and its plan for the vow names no one by `truthNamesSomeone` over the story's people — and asked again with the people the story has met. A reply that names someone stands; still no one, the first reply stands as decided: the fulfilment tells what was done and what is not known ([vow], THIS BEAT ENDS A VOW). **`namedIfAWhoVow`'s drawn name is deleted**, with `skeletons.js truthWithWho` and `applyPlanSideData`'s `story`: round 10's vow was won by "Talia Tolari", a name the code drew that the table never saw. *Amended by issue #410's slice 7:* a who-vow's plan is no longer decided at its oath, so this asking is of the reply that decides it — the vow's first milestone, or its fulfilment when it had none.
- *Round 10, read through the change:* the milestone at a72 is asked to show "A stamped factory seal matching the one on the old manifest turns up on salvaged raider cargo." and marks it shown; with the draft "Foreman" met, no culprit line is owed and no name is appended. Pinned by `plansPlayedToward.test.js` (round 10's oath plan from its recording, through the real narration on a table); `whoVowNamesSomeone.test.js` pins that nothing is drawn.
- **Done when (the scope's): the `scenario-vow` charter, rehearsed, shows a clue line in each milestone's request and the culprit's name in a narration before the fulfilment** — to be read on the rehearsal and on round 11.

### Change 6 — a fix is proved on the kept runs before a live round

- **Each fix lands with a test over kept-run data that fails without it**, recorded in `docs/testing/fix-sensitivity.md` (the five #402 commits, by `scripts/fix-sensitivity.mjs`).
- **A review lists each fix under test as held, broke or not reached** — three columns, one row a fix, each cell the steps that show it. "Not reached" is not "held": seven of round 10's nine fixes were never reached by the run meant to verify them.
- **A kept run keeps its requests' system prompts**, each section's text once (`lib/claude.mjs`: the recording's `systemSections` by hash, each exchange's `system` ids; `systemPromptOf` puts a prompt back together). Round 10's review could not read back what a prompt said, and Part 7's worn list was a reconstruction.
- **A beat the charter forces is labelled so** (`"forced"`, why in words — the long haul's b22, the Develop lines until the track is full, and b24, the vow fulfilled at three boxes on a scripted roll): the scorecard's Beats table and the transcript's heading say it, and what follows from it is filed as the charter's pace, not as the module's fault.
- **A scenario for each open fault.** In the suite: `scenario-repair` (a Repair whose points are spent late — change 3) and `scenario-break` (a session break with an unnamed person and an oracle's answer — changes 1 and 2); `scenario-vow` now walks change 4 (its stand-in tells what a vow's plan owes a milestone, `rehearsalPlan.tellsWhatIsOwed`). The suite's total is $12 — eight scenarios at its $1.50 ceiling. Part 7's standing scene is a charter of its own (`standing-scene`: twelve lines, more than a scenario's eight beats). Each is rehearsed for free; the scope's three live runs a fix wait on the maintainer's go-ahead for a live suite.
- **Part 7's runner** (`test/ci/playwright/refrains-arms.mjs`, `lib/arms.mjs`): the beats whose last six narrations hold a detail in five or six of them, re-asked under each arm with no Foundry, scored by the locked-in details written again, guarded (in budget; who is present) and judged by the scope's rule. Round 10's narrations reproduce the lock-in it measured (33 such beats; the hook man in every narration from a67 to a75), and could be asked nothing again: no prompt of theirs was kept.
- **Part 7's result (steps 1 and 2, 2026-11-28; `explorations/standing-scene-live-20261128-041322/`): the cause is the standing cast, not echo.** The capture's narrations locked in on the scene's two bystanders alone (the guard, the clerk). Arm 4, a code-written line naming them, cut the share written again from arm 0's 0.69 to 0.18, and arm 3, the list with the scene's people and no cap, to 0.27; both halve arm 0 in all five askings. Arm 1, the test of cause, did not move it (0.71), nor did arm 2 (0.76) or arm 5 (0.69). Per the scope's table the code-written line is to be built; step 5 confirms it first — arms 4 and 3, three live standing-scene runs each against three baselines — and waits on the maintainer's go-ahead (D6 bought steps 1 and 2, which cost about $4.60). **Rejected:** building arm 2, showing the narrator less of its own prose — its premise is echo, and arm 1 found none; and acting on six beats of one scene before step 5's live runs.
- Pinned by `proofBeforeALiveRound.test.js`, `recordingKeepsSystemPrompts.test.js` and `refrainsArms.test.js`.
---

## Issue #399: the judge, reworked (2026-11-27)

**Decision** (the maintainer: "Please address issue 399"). The scope's recommended decisions D1–D10 are taken. Round 9 was the judge's first live run: its two passes acted on eleven findings and none was right, and they missed every real fault in the run. The entries below are built; the rest of the scope's decisions are recorded here as each slice builds them.

**One judged view of a narration** (D1):
- `checks.js judgedView` prepares the text any judge reads: the narration without its fact block and without its closing offer line (the same `bodyOf` the code checks use) — where the narration was offered a move (the audit's N32, below). The pre-post judge (`judgeNarration`), its trip words (`narrateKeepingObligations` → `trippedLines`) and the audit (`consistencyCheck.js`) all read it. Nothing else builds text for a judge.
- It carries the narration's kind. A cutaway — a session's closing vignette or a spotlight (`narrateSessionVignette`, any but the opening; the scene's `cause: 'cutaway'` reads the same test) — is not held to THE PLACE, and a cutaway with nothing else in its ledger is not audited.
- The reason: round 9's audit carded the offer line five times — as the move made (a5, a12, a62, a77) and as a move's name (a29) — 13 of its 44 findings quoted one, and the pre-post judge re-asked a70 on its own offer line. a29's three lines were tripped only by its offer line's "fire". a93's closing cutaway to Tamsin was carded against the characters' place.
- Rejected: *strip the offer line in the audit alone.* Two passes building their own text is how they came to differ.

**Lines written for the judge, and no certain line in the audit** (D2, its first part):
- [dice]'s judge sentence reads "The dice decided this: *subject* — *fact*. It is broken only if the narration says the opposite." It read "…something this result of the dice denies — *subject*: *fact*", and the judge took the fact for the thing denied (a34, a36, a54).
- The audit is sent each line in its judge sentence where its kind has one, else the narrator's instruction, and never a certain-class line: the code held the narration to those before it posted. Eleven of round 9's audit findings were on [apparatus], [person], [here] and [arrival].
- The seven judge kinds that had none got their sentences in slice 5 (below), and [dice]'s was removed when the measure retired it.

**The review card is not a narration** (D5):
- The ◈ Narrative Review card no longer carries `narratorCard`. The correction hook (`index.js`, the Retract button) reads `factContinuityReview`, which the card already had.
- Every reader of `narratorCard` was read for what the card did there (rules/narrator-memory.md, invariant 1). It made the long haul's runner count each card as a second narration of its line — round 9's five "answered-once" failures — and `explore.mjs`'s `answeredSince` and the observer's `narrator` count it as the table answering. It also had the scene-stamp hook stamp it, the audio hook look it over, and a deleted card kept as a narration's record. Narrator memory already excluded it (`worldJournalContradiction`). The Quench narrator-card test now finds the narration's card instead of the newest message. The rest of the readers need a field the card never had (`sessionId`, `resolutionId`, `roundId`, `narrationText`).
- The runner needs no special case.

**Authority follows the measure — the holding half** (D7; amends overhaul 4's D9 below):
- A judge-class kind may act — re-ask before posting, or post the audit's card — only once it has passed the measure on the kept runs (`checks.js judgeMayAct`; the sets it reads, `JUDGE_KINDS_THAT_ACT`, were empty until slice 5 filled them from the measure, below). Until then its verdicts are logged and counted (`action: "logged"` on the telemetry row), and the first draft posts.
- The audit's findings on an obligation line are logged and post no card, whatever the kind. Its cards for truths, state, place, retractions and identities are as before.
- The bar, as recommended: at least nine in ten of a kind's flags right (all of them, with fewer than ten), and at least two of every three breaches caught, real and seeded together. The measure is slice 4; a kind that fails is retired to "logged" (D10).
- D9's "one judge and one re-ask a narration" stands. A certain or floor failure is re-asked as before.
- The reason: in its only live sample the judge was wrong in five verdicts of five and the audit in six cards of six, and a wrong verdict is not free — it re-asks, and the redraft posts unjudged ("…would be a Forge a Bond, if you press it").
- Rejected: *switch the judge off until it is measured.* Its logged verdicts are part of what is counted. The judge's calls and their delay before a narration posts are the cost of that while no kind acts.
- Authority is per pass (slice 3; the audit's N3): `judgeMayAct(kind, "judge")` for a re-ask, `judgeMayAct(kind, "audit")` for a card. The two passes read every judge-class line with different prompts, so each is measured on its own.

**Verdicts by line** (D3, slice 3):
- The judge's lines are numbered, and it answers `{"violations":[{"line": n, "quote": "…"}]}` (`checks.js judgeNarration`, `verdictsByLine`). Two [dice] lines are told apart. The old answer by tag is taken only where it names exactly one line.
- A verdict that names no line, or quotes words the judged view does not hold (`quoteInNarration`: case, emphasis, curly quotes and spacing aside, each part between ellipses in order), is dropped and logged as a row with `why`. So the offer line can never count.
- The audit's obligation lines are numbered too, and a finding names its line. It is an obligation finding by its line, or by a subject that is exactly a line's tag, whatever `kind` the model gave it (`withObligationLine`; the audit's N19, N20: "truth", "obligations" or a missing kind posted a truth card). One whose evidence is not the narration's words is held.
- A judge sentence is put to both passes as the breach itself, `BREACH`, never under its NOT SO (`judgedLine`; the audit's N1). Slice 1's [dice] sentence still went out as "(NOT SO) The dice decided this: …" under "telling it as true breaks it". [dice] now reads "The narration says the opposite of what the dice decided. The dice decided: …". Both passes are given one rule for the lines (`JUDGED_LINES_RULE`), the judge's own: a thing about to happen, feared, offered or merely possible breaks nothing (the audit's N2).
- The judge says why it did not judge: `timeout`, `refused`, `cut off at its token cap`, `unparsed`, `error: …` or `no key`.

**The class is declared once** (D4, slice 3):
- `checkClassOf(kind)` reads the `check` word on a kind's row (`obligations.js OBLIGATION_KINDS`). The checks are tables keyed by kind: `CERTAIN_CHECKS`, `FLOOR_CHECKS` (each with its action, re-ask or logged) and `TRIPWIRES`. Each runs only for a line whose row declares its class. A test asserts that the tables' kinds are the rows' kinds, class by class.
- The scene's own lines are rows now: [scene] logged, [place] judge and [letgo] floor. `sceneTurns.js sceneObligations` builds them through `obligationLine`, so their words live on the row too. Their class was declared nowhere.
- [chosen-since] gets the floor check its row declared, [chosen]'s: a word of the cost's meter, logged (the audit's N30).
- A row may carry what its check reads beside the words (`carry`): [premise]'s refusal code and [vow]'s name. A Batch Mode round held every [premise] line to one refusal's trip words, and every [vow] line to the first fulfilment's vow (the audit's N13).

**What the audit fixed with them** (slice 3, from the list on issue #399):
- Every check in code reads the narration's body, with the offer line off (N12). "*Flying your skiff to Hollow Spire is a Set a Course.*" alone re-asked [here] as a flight.
- The check before posting writes one row a verdict, each marked with its draft (`draft` 1 or 2; N15). It writes none for a narration the caller then discards, and calls no judge once it is stopped (`stopped`, the X-Card watcher's quiet test `xCard.stopped()`; N14).
- A redraft with no prose keeps the first draft (N8). The redraft is held to the floor checks as well as the certain, and what it still breaks is reported (N9; posting the first draft instead is the maintainer's call).
- The re-ask names every line broken, once, in its own words, with all of its quotes (N11).
- The audit's row says whether it ran (`audited`, `error`; N18). The Consistency Check page shows a check before posting by what its verdicts did, and an audit that did not run as such (N5, N17).
- The review card carries the narration it is about (`reviewOf`). The X-Card's finish withdraws it (`worldJournal.js withdrawReviewCards`), and a card posted while the X-Card was played goes too (N21). It follows XCARD-LATE-REVIEW, which kept only a late card out.
- The dedup keys on the kind too, keeps a set for each of the last three scenes, claims its key before the card is awaited, and gives it back when no card posted (N22). A card that did not post is not counted as routed.
- The correction hook reads `factContinuityReview` alone (N23). The review card is its button's only producer.
- Removed as written and never read (N24): the card's `contradictedSubject`, the audit's `newValue`, a model's own `truthId` (the resolver finds the truth), the mode passed as `narrationKind`, and the `JUDGE_TIMEOUT_MS` export.
- The paced rate-limit retry keeps its offer (N31). It is outside the judge, but listed on the issue.

**The measure** (D6, slice 4):
- The labelled set is every narration the kept long hauls recorded with the lines it was given — 281 from rounds 5 to 9, whose requests carry the obligations block (`test/ci/playwright/lib/judges.mjs recordedLines`) — plus the reviews' labels, and three seeded breaches a judge-class kind (`judges/set.json`). 327 narrations in all.
- A recorded line's judge sentence and trip words are rebuilt as the module builds them now (`asBuiltNow`). A line for a run that predates it is written by hand on its label (`add`). A breach the reviews dispute is labelled `null` and not scored.
- The labels came from an independent read of every kept review (`review-notes.md`, `cold-read.md`, the annotated transcripts) and the known-issues rows, each checked against the replay's prose.
- Two kinds of breach are left out on purpose:
  - a person the narration brings in without naming them (round 9's a56): the judge cannot see it (UNNAMED-ARRIVAL-UNCHECKED);
  - round 9's [whereabouts] beats between a65 and a91 that the issue does not name one by one.
- `judges.mjs` runs both passes as the module asks them: the judge on the lines its trip words trip, and the audit on its obligation section alone, with no ledger beside it. It needs a key and is not part of `npm test`. Its verdicts are kept under `judges/runs/`. `tests/unit/judgeMeasure.test.js` replays the newest kept run with no key and fails on any request the run never answered (a prompt changed since), so a prompt is never changed unmeasured.
- An unlabelled line is counted kept: the report says so.
- The first run (`judges-live-20261127-153509`, on slice 3's prompts: 458 calls, $0.06):
  - The judge passed [cost], [fight], [foe], [premise], [unsaid] and [whereabouts].
  - The audit passed [cost], [place], [premise], [price], [state] and [unsaid].
  - [dice] failed the judge: 21 flags, 3 right.
  - The judge read the [oracle] NOT SO line backwards on three of the five kept answers. That line had no judge sentence yet.


**The judge sentences, and authority by pass** (D2's rest, D7, D10; slice 5):
- Seven kinds got a judge sentence, each put as the breach and saying what breaks nothing (`obligations.js`):
  - [premise]: the claim told as real, with its `never`, and why it is not so;
  - [offer]: what the move would decide told as done (`OFFER_DECIDES`, by move);
  - [state] (`stateBreach`): a bond told forged; a severed tie told standing; the characters fighting in a fight already under way, where a foe's attack beginning breaks nothing;
  - [oracle]: both parts, said with the question. Round 9's NOT SO line had no question, and the judge read it backwards;
  - [fight]: offered, and declined;
  - [cost]: the open choice, with its options where it has them;
  - [price]: offered, and declined.
- The measure rebuilds each from the recorded text (`INPUTS_OF`; [oracle]'s question comes from its TELL line), and a literal hand-written line is rebuilt as a recorded one.
- The second run (`judges-live-20261127-155819`, the sentences in, the classes as before; 458 calls, $0.06):
  - The pre-post judge passed [cost], [fight], [foe], [oracle], [premise], [price], [unsaid] and [whereabouts].
  - It failed [dice] (22 flags, 3 right), [offer] (1 breach of 4 caught), [place] and [state]. [place] and [state] read a ship firing from her clamps, and a foe's attack beginning, as the breach; the [state] sentence says that breaks nothing, and the judge flagged it anyway.
  - The audit passed [cost], [fight], [offer], [place], [premise], [price], [state] and [unsaid].
  - It failed [dice] (5 flags, 3 right), [foe] (4 of 7 caught), [oracle] (5 flags, 3 right) and [whereabouts] (none of 8 caught).
- The third run (`judges-live-20261127-162035`, as the module then shipped; 273 calls, $0.03) repeated the second for all but three kinds near the bar:
  - the judge's [whereabouts] caught 5 breaches of 8, where it had caught 6 of 8 twice, all its flags right in every run;
  - the audit's [place] and [unsaid] each made one wrong flag, where they had made none.
- **The pooled bar.** The model samples at its default, so one run's flip of a verdict is noise. A rule that a kind must pass every run would drop a kind near the bar on whichever run flipped it, and more as the runs went on. Authority is set by the bar on the counts summed over the runs made with the current judge sentences (`judges/pool.json`, `lib/judges.mjs poolScores`), the newest as the module ships. A run that changes a sentence starts the pool again. Pooled over the second and third runs:
  - [whereabouts] stays in the judge: 11 flags, all right, 11 of 16 breaches caught.
  - [place] and [unsaid] leave the audit: 6 right of 7 and 8 of 9, under ten flags, where the bar needs all right.
- The fourth run (`judges-live-20261127-162743`, as the module ships; 237 calls, $0.02) is the one `judgeMeasure.test.js` replays:
  - the judge's [fight] made one wrong flag, and [whereabouts] again caught 5 of 8;
  - the audit passed all six kinds it acts on.
- Pooled over the second, third and fourth runs, every kind that acts passes:
  - the judge's [fight]: 12 of 13 flags right;
  - [whereabouts]: 16 of 24 breaches caught; [price]: 6 of 9. Both are exactly on the bar.
- On the 235 requests the third and fourth runs shared, 4 verdicts (1.7%) flipped between flagged and not. The four runs cost $0.17.
- **The pre-post judge** is asked about [cost], [fight], [foe], [oracle], [premise], [price], [unsaid] and [whereabouts] (`JUDGE_KINDS_THAT_ACT.judge`), and a verdict on one asks again. These are the judge-class kinds.
- [dice], [offer], [place] and [state] failed it in both runs and are retired to "logged" (D10): they trip no call. Their trip words went with them: `TRIPWIRES`' entries, `OFFER_WORDS`, `DOCKED_WORDS`, a [dice] line's `words`, `diceFactsOf`'s `words` and the paced call's `ctx.offer`.
- **The audit** is asked about [cost], [fight], [offer], [premise], [price] and [state] (`JUDGE_KINDS_THAT_ACT.audit`), and a high-confidence finding on one posts its card. It is sent no other line (`auditObligationLines`). It had been sent every line but a certain one, and round 9's audit raised 44 findings on them, none right.
- [dice] and [place] passed neither, so no judge reads them. Their judge sentences are gone with their trip words; the narrator is still told both. For whoever tries again, [dice]'s last sentence was "The narration says the opposite of what the dice decided. The dice decided: *subject* — *fact*. A narration that tells this as so, or does not mention it, breaks nothing.", and [place]'s is kept in a comment on its row.
- A finding whose subject is the tag of a line the audit was not given is held, not carded as a truth. The audit prompt's example tag is "[premise]"; it was "[outcome]", a line the audit is no longer sent.
- The tables are held together by tests:
  - a pass is asked about a kind only where its verdict may act, and every kind either pass is asked about has a judge sentence (`judgeVerdictsByLine.test.js`, D10);
  - a kind acts only where the pooled bar passes it, and the kept run asked each pass about those kinds alone (`judgeMeasure.test.js`).
- **What the numbers are worth:**
  - The set is small and leans on its seeds: most kinds have three or four breaches, three of them seeded, so one verdict can move a kind across the bar.
  - The model samples at its default. Of the 235 requests the first two runs had in common, 9 (4%) flipped between flagged and not. Pooling evens that out; it does not add narrations.
  - The second run's audit was given every line but a certain one, the later runs only the kinds it acts on, so the pool mixes two prompts for the audit.
  - The sentences were written with the first run's wrong flags in view, so the set is not a test they had not seen.
  - An unlabelled line counts as kept, and the audit is asked with no ledger beside its lines.
  - The next live long haul is the first test outside the set.

**The harm check, in code** (D9):
- [sheet] is certain-class. Its harm clause is held in code before the narration posts (`checks.js harmViolations`, `CERTAIN_CHECKS.sheet`), in two cases read from the narration's lines alone:
  - a beat of play whose TELL lines name no health lost, and none of whose moves tells a wound by design: Endure Harm and Face Death, the harm itself, or Heal and Sojourn, which treat one. The move narration passes its `moveId`, and a Batch Mode round its `moveIds` (`roundCheckContext`). Harm done now, said of "you", in the present, is a breach: a wound's verb on your body ("heat rakes your ribs"), or harm carried onto it ("scalding vapor across your forearm");
  - a refused Heal's [premise] ("no wound is marked"): any wound told ("starts on the cuts").
- Narrow by design: a wound from before, said in the past, breaks nothing, and nor does someone else's harm. The rest of [sheet] (supplies, repairs, bonds) is told, not held. A repair or purchase told as done is EFFECT-TOLD-BEFORE-APPLIED, its own row.
- It was tuned on the set (`lib/judges.mjs codeScore`, kept with each run's results). It flags 10 narrations and all 10 are breaches: round 8's a40, a44 and a46; round 3's a58; round 4's a62, a63 and a69; round 1's a56 and a57; and the seeded premise-3. It flags none of the other 317, and leaves round 8's a41 and a45 alone, where health was lost and told.
- Four of those labels were added once the check flagged them: round 1's a56 and a57, round 4's a69 and seed premise-3. Each was already labelled a [premise] breach for the same fault, a wound told on a character the sheet holds unhurt. "Scorched" was added for a56, the one it missed.
- The reason: the judge never saw [sheet], and the audit raised nothing on round 9's a58. A check in code costs no call. It asks the narrator again only where it fires.

**One setting, said plainly** (D8): `factContinuity.consistencyCheck`'s hint says it also checks a narration before it posts, and may ask the narrator again.

**A narration on a player's key gets neither pass** (the audit's N25): the pre-post judge runs only on a GM's client (`obligationJudgeOn`), and the audit too — the GM whose client narrated (N26, below). The help's Settings Reference says so.

**The audit's open decisions, each with its recommended choice** (2026-11-27; the maintainer: "Please address all bugs from audit with recommended choice"):
- **N7, the judge cancelled at its cutoff.** `judgeNarration` aborts its request at `JUDGE_TIMEOUT_MS`: an `AbortController`'s signal through `apiPost` to `fetchWithTimeout`, which takes a caller's signal beside its own deadline (a caller's cancel is an `AbortError`, "… cancelled by its caller"). The narration had posted at 4 s while the request ran on to the network's deadline, billed and in the API Log. Rejected: *judge after posting while no kind acts* — kinds act now, so the verdict must come first.
- **N9, a redraft that adds a breach.** The redraft is held to the code's checks, the certain and the floor; it was held to the certain alone. One that breaks a certain line the first draft kept is not posted — the first draft is (`action: "redraft not posted"`). The first draft's breaches are known and named in `stillBroken`; a new one is a fault the re-ask made. Rejected: *post the redraft whatever it adds.*
- **N10, the judge reads the draft that posts.** The first, when the code's checks pass it, as before; after a code re-ask, whichever posts, its verdicts then only reported (`stillBroken`). Still one judge call a narration (D9's budget), and no second re-ask. Neither draft of a narration the code re-asked was judged.
- **N16, the GM told.** What `stillBroken` holds posts a GM-only ◈ Narrative Review card a line (`consistencyCheck.js postStillBrokenNote`) once the narration's card is created (`narrator.js registerStillBrokenNoteHook`, by `narrationId`), on the GM whose client narrated: the line, the narration's words, and to say the correction at the table. None for a narration the X-Card removed or a fallback card; the audit posts no second card for a kind it names (`notedKinds` → `action: 'already posted'`). Rejected: *a third ask* (latency), *a public card* (the breach announced to the table).
- **N26, N27, the GM gates.** The judge (`obligationJudgeOn`, a GM's client) and the audit (`applyNarratorSidecar`, `sceneAnswerText`: `game.user.isGM`) run where the narration ran — AA34's gate, as its capture. The audit re-checked `isCanonicalGM()` when its reply landed, so a narration a lower-id GM joining meanwhile had taken over was audited by no one, and a keyed co-GM judged narrations it then did not audit. The Consistency Check page has one writer, the canonical GM: a co-GM's row goes by the GM relay (`telemetry.consistency` → `telemetry.js applyRelayedConsistencyDecision`), as `record.append` does; each GM wrote the page from its own copy. A player writes none.
- **N28, a round held to a move's lines.** `obligationsFor({ mode: 'round' })` carries [here], [whereabouts], [dice], [person] and [quote] (`narrator.js roundLinesOf`): no [here] or [whereabouts] for a round with a journey's move, [person] for a round of one character in a second-person game, [dice] from its joined lines. The round's message is given the same lines (`buildRoundUserMessage`'s `roundLines`).
- **N29, the three set-pieces checked.** The clock vignette, the oath scene and the inciting incident are held to `obligationsFor({ mode: 'set-piece', person })` — [person] in the second person (`beatPersonOf`, now told the PCs a narration is about) and [apparatus] — with no judge, asked once and failing open, each through a local `ask` so the playthrough harness's call kinds are unchanged (`callNarratorAPI>narrateClockAdvancement`, `>call`, `>run`). The inciting incident's checks and its audit read its prose without the proposal block (its "Situation:" line names the character by design): `narrateKeepingObligations`'s `view` and `applyNarratorSidecar`'s `ctx.narrationOf`, given by its caller, `incitingIncident.js`, which owns the block's format (`splitIncitingMeta`). Rejected: *import the parser into the narrator* — the incident module imports the narrator back, and a test's mock of the narrator was then bypassed. [material] is not added: the inciting spark is told "interpret loosely", not as MATERIAL. All ten recorded oath scenes pass the checks.
- **N32, one offer-line detector.** `narration/closingOfferLine.js splitOfferLine`: the closing sentence in emphasis, italic or bold, Markdown or HTML, on its own line or after the last sentence — a sentence, so an emphasised name or word that ends the prose is none. Read only where an offer may be given: `checks.js offerMayBeGiven` (the lines hold [offer]) for the certain and floor checks, the trip words, the judge and the audit (`judgedView`'s `offer`); the paced card's Roll button (`extractMoveFromNarrationHint`, reached only with an offer); the worn details, from a card that offered a move (`beatVariety`). The measure reads it from the request (`lib/judges.mjs offeredIn`, its SUGGESTED MOVE): an entry's lines are the labelled ones. In the kept runs every one of the 93 narrations offered a move closed on its line, a sentence in italics, and none of the other 763 closed on emphasis (over every recorded run, kept or not: 186 and 3,126) — so the kept measure's requests are unchanged, and no live run was needed. Rejected: *strip in every mode* — a move narration's closing italic comm line went unread, and a bold offer line was read.

---

## Issue #397's code review: what the round-8 fixes missed, before round 9 (2026-11-27)

**Decision** (the maintainer: "Issue 397 now has additional comments. Please read them all, then apply the code fixes, then open a PR, then kick off long haul 9"). The six code fixes of the review comments on issue #397, each on its plan's defaults. Fixes 1, 2 and 5 amend entries of the section below; the rest are recorded here.

**A player character's place within the scene is the frame's alone** (RECAP-TOLD-A-PLACE-SHE-HAD-LEFT; Code fix 3):
- A fact block's state change is not kept when its subject is a player character (the whole name, a word of it, "you", "PC", "the PC"), its attribute a place (`location`, `vessel`, `aboard`, `whereabouts`), and that character is in the scene: the campaign has one player character, or the block's own frame has them present (`factContinuity/placeClaims.js`, in the chain after `sheetClaims.js`, while the frame is on). The instruction says the same: the frame's `location` says where the player characters are, and no state change does.
- The reason: two recaps told the character somewhere she had left. Round 7's a71 and round 8's a87 wrote a `location` entry for her from her line, which binds. Nothing replaced it: the next beats were card presses with no line, while each frame moved her on. The recap's WHERE THINGS STAND, the narrator's STANDING NOW and the judge all read it, and round 9 runs with the judge on.
- Rejected: *keep the entry and retire it when a later frame's location differs.* It keeps a place the player's line set as binding, but the retirement must be undone when the X-Card or a burn takes the later narration back. One store needs no undo.
- Left: a player character not present in a split party keeps her place entry, which can still go stale. The GM's own `!state set` is never filtered.

**The table's words are caught in every narration of the story** (TABLE-WORDS-IN-THE-FICTION; Code fix 4):
- [apparatus] gains three narrow certain patterns: a capitalised stat with a digit ("Wits 3"), a count then "boxes ago" or "ticks ago", and "N of ten" only beside a word of the track's. A bare "boxes" or "marks" is no pattern: cargo fiction is full of boxes. Each match re-asks, so a false one costs a call and can spoil a good line. Over the eight kept runs they tag the three intended narrations and nothing else.
- Session set-pieces and oracle follow-ups carry [apparatus] too, told and checked: they already ran through the re-ask.
- A tripwire's word counts in its possessive ("hulk's"), and [foe]'s list gains its words' other forms. [foe] stays a judge line.
- The row said "Enough data: not yet". Five rounds now have samples.
- Left: `@scene` answers stay unchecked; they are the table answering plainly. "Guns silent" and "goes dark" are no [foe] words. *Superseded by issue #404: an answer is held to [apparatus], which reads the table's words.*

**The long haul's player acts where Mira is** (Code fix 6; test material only):
- A player note: before she does anything in person, look at the last narration for where she is and who is with her; reach someone elsewhere over the comm, or go there first in a line of play. The relationship beats say Tamsin keeps her stall at Hollow Spire. The vow beat searches what is at hand where she is. The oracle question names the Cinder Wren instead of "the wreck".
- The reason: several "wrong place" findings began with the scripted player, not the narrator — r1's meal and r2's minded counter with Tamsin at another station, r5's climb to a lounge, and the vow beat's "search the cutter's wreck" in r6, r7 and r8 when the wreck lay elsewhere. The one oracle question was answered about different wrecks in r4, r5 and r6.
- b1 tells the player to answer the reward card when it shows buttons: no run had played the reward path. It is a tell alone; no `check` changed, because kept runs are compared with the charter on checks, facts, baits, dice and beat ids, and none of those changed.
- The scripted progress dice stay as decided (the section below).

---

## After the eighth live round: a fight ends only by its move, a complication is the place's, the culprit is someone met, a quiet thread comes back, and the long haul's caps (2026-11-26)

**Decision** (the maintainer: "Fix the fixable things. What needs my call? Also, raise the max calls from 100 to 400", then the recommended answer to each of four questions). Issue #396's findings were fixed where the record gives a definite answer. The four calls are recorded as decided.

**The long haul's caps and its checks** (amends issue #373 decision 1, below):
- The caps are **400 player actions, 1,600 model calls, 240 minutes and $15**. Calls rose with actions at #373's ratio. The budget did not change, so a run that costs more stops at $15.
- The charter turns fact continuity's **consistency check on**, and with it the judge. Round 8 told [sheet] and never checked it (HARM-TOLD-WITHOUT-A-COST), and the 400-call cap that kept the judge off is gone.
- The free rehearsal's stand-in answers `{}` to both calls, and both fail open, so the rehearsal is unchanged.
- This supersedes the previous entry's "Rejected: turning the judge on in the long haul".

**The one behind a who-vow is someone the story has met, where one fits** (VOW-WON-BY-A-STRANGER; the call "prefer someone met; show a new one first"):
- A who-vow's DECIDE NOW lists the story's people (its connection cards, then the people met whom the table has not yet confirmed — the pending drafts — at most eight) and asks for one of them if one fits, else a new name.
- A new name is shown in play, by name, before the truth is revealed.
- A decided who-plan whose truth names someone not yet met is told "Not yet in play: X. Before this truth is revealed, show X in the story — seen, met, or spoken of by name — as one of its clues." The check is `skeletons.js` `strangerNamedIn`.
- The line rides with the plan wherever the plan is told: written out under UNREVEALED, or named under IN PLAY FOR THIS NARRATION when the world snapshot holds it (`narratorPrompt.js` `strangerLine`, one wording for both). As first built it rode only with a plan the snapshot did not hold, so with the snapshot on, the default, it was never told (issue #397, Code fix 1).
- A pending draft counts as met only by its whole name, as everywhere a draft is matched (`strangerNamedIn`'s `exact`). A recorded person is met by a word of their name, never by its filler ("the" of "The Broker"). As first built, round 8's draft "The Man From the Berth" made any truth with "the" in it name someone met. `truthNamesSomeone` shares the rule (`skeletons.js` `personMetIn`).
- The reason: round 8's vow was won by "Dalen Voss … whose face is not one you have seen". That is a name, as VOW-FULFILLED-UNANSWERED asked, but an answer the player could not have reached.

**A thread gone quiet comes back** (the call "yes, after a few quiet scenes"):
- On a beat of play, the plan in play that has gone longest without coming up is named under A THREAD GONE QUIET, with its next clue, to be shown in the fiction and recorded in the sidecar.
- A plan qualifies once it has gone `QUIET_SCENES` (3) scenes without a clue shown or a step played since it was made (`skeletons.js` `quietestPlan`).
- It is a prompt line, with no extra call. It is the one exception to "a beat that does not touch a subject leaves it alone".
- The reason: round 8 revealed one of its four hidden plans. The comm voice and the wreck went nowhere.

**Only Take Decisive Action ends a fight** (FIGHT-PAST-ITS-END; the game's own rule):
- Gain Ground, Strike, Clash and React Under Fire oblige NOT SO [foe]. The foe is never told destroyed, dead, fled, surrendered or beaten. On a full track the line also says the foe is beaten in all but the deciding blow, which is the player's.
- It is a judge line, not a certain one, because its words ("wrecked", "crippled") also tell real harm short of the end.
- The combat progress card and the reader's situation say when the track is full.
- The runner gives up a burn beat whose roll came up unscripted, rather than attacking until one can be scripted.

**A journey's complication is the place's** (PEOPLE-WAITING-AT-THE-ARRIVAL):
- The follow-up of a complication at the destination is held by [here], its motion reading included. That is stricter than the review's proposal to turn motion off, and simpler.
- It is told to come from what is at the destination.
- A Set a Course rolled from a line with no word of travel says the crossing in a sentence ([journey], logged).

**A line of speech is not said twice** (THE-REFRAINS-THE-LIST-CANNOT-NAME):
- NOT SO [quote] is a certain check: a quoted sentence of six words or more that an earlier narration of the session gave.
- A line the player's own words hold may be said back.
- A meter named as the game names it is [apparatus].
- The worn list leaves out names, filler and the scene's actors.

**The recap's lines say where they happened** (RECAP-PLACES-AN-EVENT-BY-THE-NEXT): each source line is prefixed with its scene's place where it changes.

**People met but not yet confirmed are tracked as real** (the maintainer: "Unconfirmed characters should be tracked as real until they are confirmed or dismissed"; PEOPLE-WAITING-AT-THE-ARRIVAL (c)).
- **The canonical store.** A "New Entities Detected" card's pending person rows are the one store of such people, read by `entities/pendingDrafts.js` and never copied. Confirm makes a row the roster's; Dismiss drops it.
- **Who is read.** `whereabouts.js pendingPeopleOf` reads the newest drafted first, at most eight. It never reads a dismissed name, a player character (round 8 drafted Mira Kestrel), or a name a recorded person goes by.
- **Same evidence as a recorded person.** Their whereabouts are read as a recorded person's are: a scene's frame naming them. They join [here]'s people, [whereabouts], the frame a narration keeps, and a who-vow's people met.
- **Matched by the whole name.** A draft's name is often a description ("Station Clerk", "Unknown Hatchway Figure"), whose words are anyone's. Across the eight kept runs, a word of the name would have "seen" Ilse Kestrel in 51 frames, by the PC's surname. There is one matcher for this, `nameMatch.js personSaidIn` (`exact`); the three copies in whereabouts, checks and the scene lifecycle now call it.
- **The narrator is told them.** THE SCENE lists at most four, each with its description and where they are, so the fact block names them by the card's name. Before this, no frame in eight runs named a descriptive draft by its draft name.
- **Where they came into the story is told, never checked.** It is the place of the scene their card was posted in. The detector drafts the people a narration mentions, not only those present, so a check on it would re-ask truthful narrations.
- **The detector is told them too** (issue #397, Code fix 5): each pending person by name, pronouns and description, so a figure who fits one is that person whatever the narration calls them now. A name a narration reveals for one renames the row, never onto a name someone holds. And when the stored frame is the narration's own, who its fact block has here, so a new figure's draft takes the frame's words. Round 8 drafted one man twice, "Unknown Hatchway Figure" (a68) and "The Man From the Berth" (a72).
- **`present` asks for everyone here in person** (Code fix 5): each player character in the scene, each named character, and an unnamed figure by the words the block's stateChanges use. In a one-character game a beat of play's stored frame lists her when the block's does not; with two or more the code adds no one, since it cannot tell a split party. Rejected: *a check that holds `present` to the block's own subjects*. A `location` state change can say where an absent person is, and the subjects do not tell a person from a thing.

**A journey's arrival is held to who is where** (the maintainer's "sounds good"; PEOPLE-WAITING-AT-THE-ARRIVAL):
- A hit on Set a Course or Finish an Expedition is told NOT SO [arrival]: whoever the record has at another place is not waiting at the arrival, nor arriving with the characters.
- It leaves out anyone who was with the characters as they set out: the present of the record's latest frame, `departedWith`. They may have come along, and the record cannot tell.
- It is a certain check on the fact block's present alone. The journey's narration speaks of the places it crosses, so the place and motion readings stay off.
- The kept first-session recording holds under it: its departure frames had Vance aboard. The CI replay is its proof, with no re-record.

**The Campaign Setup reminder is a setup card** (WORLD-TRUTHS-REMINDER-ON-RELOAD, six live rounds; amends issue #362 AC58):
- A card already in chat stays where it is. AC58's "a load replaces the card an earlier load posted" kept it to one card, but moved that card to the foot of the chat on every load, mid-fight in the long haul's reloads.
- Once a session has been begun (`sessionStartedId`), a load posts none: a table playing without World Truths has chosen to.

**The small items of rounds 6–8, fixed as their rows proposed (2026-11-27):**
- DICE-LINES-UNBOUNDED: never the table's own side, never the current scene's, at most two a subject.
- SHIP-LEFT-NEAR-ON-SETTING-OUT: the ship sets out with the characters.
- UNNAMED-FIGURE-PRONOUN-DRIFT: a pending person is told with their pronouns.
- A gate reroute is told on its card ("↪ Strike becomes Clash: the character is in a bad spot"): the gate returns the reroute's reason (`insteadWhy`). A typed line's swap is recorded where it happens, by the line reader's position remap or the router's gate, in the position rule's one wording (`combat.js positionReason`); as first built only the pipeline's own gate recorded it, so a typed "I Strike" — round 8's own case — said nothing (issue #397, Code fix 2). The reader's write-only `positionConstraintApplied` and the interpreter's `keptInKind` are retired.
- An upgrade's extra progress reads "once more".
- The Begin card names its vow as the dialog's.
- Set a Course has asides of its own.

Left, as not small:
- the vow link card's "will deepen" after the deepen is spent (a historical card);
- the detector's reading of a ship's name as a faction;
- `!truth list`'s length;
- a second foe's marks on the fight's one track;
- an oracle twist against the fight;
- an object's place;
- the opening's place.

**Rejected or left for a call:**
- *A certain check for harm on a beat whose price took no health.* The judge is measured first; the maintainer agreed ("Ok").
- *Listing devices and beat endings as worn.* Round 8's "unhurried" and the comm voice's eight endings are not listed (THE-REFRAINS (d)). The maintainer wants something more systematic than more lists, and held its design for now.
- *Changing the charter's scripted progress dice.* They let a 4-of-10 vow be won. The maintainer had no opinion, so they stay as they are.

**Measured by** the next live long haul. The fight must be told unbeaten until Take Decisive Action. An arrival's complication must come from the place. The who-vow's culprit must be met before the reveal. Quiet plans must come back with a clue. No line of speech may be said twice. The recap must place each event. The judge's calls and re-asks are counted inside the new caps.

---

## The narration held to the record in code, before it posts (2026-11-26)

**Decision** (the maintainer: "Do all 6 fixes, open a pr, then another long haul" — the six of the review after seven live rounds). Where the record gives a definite answer, the narration is checked against it in code before it posts, and a draft that disagrees is asked again; where it gives none, the narrator is told what to reach past.

**Why.** Seven rounds made the record right and left the prose free. The fixes that held were in code (the record, the certain checks: no dice words since round 4, the set-piece's material); the ones that did not were prompt lines and judge checks — every fiction-against-facts obligation ([whereabouts], [dice], [price], [cost], [fight], [offer], [oracle], [state], [unsaid], [premise]) is judge-class, and the long haul has run with the judge off in all eight runs. Round 7's a60–a64: the narration's own fact block put the characters at the Hollow Spire docks five times; the record refused each frame and the prose posted anyway, and the next beats followed the prose.

**What:**
- **NOT SO [here]**, certain, on every beat of play but a journey's move: the fact block's frame naming another recorded settlement or planet, its present holding in person someone the record has at one, or a sentence taking "you" or their craft there (checks.js `hereViolations`; the data from whereabouts.js `hereOf`). Asked again with what the record says; the paced card then offers Set a Course for that place. A location is never "another place" — it records no settlement (overhaul 8's D3 as built) — so only settlements and planets are.
- **A comm voice is `remote`**, a new optional frame field, never `present`: the fact block's rule says so, a "(on comms)" mark is moved there by the parser, the scene block and the reader show it, and no whereabouts reads it as here. The record never takes in person someone it has elsewhere.
- **[person] on every second-person beat**, not only set-pieces.
- **The sheet is the only source of a character's meters**: a fact block entry telling a PC's health, spirit, supply or momentum changing is not kept (factContinuity/sheetClaims.js). The prose is not checked for it.
- **A vow that asks who is won by a name**: DECIDE NOW tells its plan to name the one behind it, and a decided plan whose truth names no one is given a name from the name oracle (Given Name + Family Name) when it is filed (secrets.js `namedIfAWhoVow`).
- **An offer's Roll posts no line again** — the lighter of the review's two offer fixes: the Roll posts the move, rolled from the offer above, and the player's line rides on its flags (`offerLine`, read by moves/offerLine.js `lineOf` from a GM's post). Rejected for now: narrating nothing until the offer is answered — the only version that makes a double telling impossible, but it reverses overhaul 1's narrate-then-offer and puts a click before any prose.
- **Details already worn**, listed in THIS BEAT'S PROSE: a word or pair in three of the last six narrations, names, the scene frame's words and the player's line apart (proseVariety.js `wornDetails`). Advice, not a check: a hard check would fire on 24 of round 7's 44 narrations, mostly on names and scene nouns.

**Rejected:** a word-overlap check on an offer's second narration — the eight offered pairs of round 7 share 20–34% of their words, no more than any two neighbouring beats (20–35%), so it cannot tell a retelling. Turning the judge on in the long haul — the 400-call cap (round 7 used 332; the judge adds about 70); the judge lines are for the short scenarios to measure.

**Measured by** the next live long haul: no narration of play at another place than the record's without a journey's move; the [here] re-asks and their cost; no third-person beat; the vow fulfilled with a name; no offer's line posted twice; the refrain count against round 7's 39.

---

## Overhaul 8: one record of where everyone is, as built (issue #393 — 2026-11-26)

**Decision** (the maintainer: "Do the where characters are overhaul"; #393's D1–D7 at its design's recommendation, built as below — each the maintainer's to take back).

- **D2 — an arrival is the characters', whatever the ship settings say.** A hit on Set a Course or Finish an Expedition sets `currentLocationId`. Ship Positioning and Auto-Move gate the ship's record and its token, never the arrival. With either off, a hit used to leave the characters where they set out.
- **D1 — a journey that leaves sets out.** The place is none, aboard and between places, until an arrival, `!at` or the Entities panel sets one:
  - Undertake an Expedition's new track, for another place than the one they are at;
  - a Set a Course that misses: waylaid, they are no longer where they set out. D1's "none while aboard between places" covers it, though the scope named only the expedition.

  An expedition for the place they are at leaves nothing. So does one begun at a site (a vault, a derelict) for no other recorded place: it explores the site, as Starforged's derelict exploration does. THE SCENE and the reader say "Place: none — … between places, on the expedition <label>". A scene begun between places turns at the arrival, as a place; the arrival is not filled into its anchor silently.
- **D3, built since (2026-12-10; the maintainer started "Build the settlement writer for walks" and chose "On confirm, plus a GM command"): a walk stays within a settlement.** This takes back "D3, as built" below: `settlementId` has its writers, so "within the settlement" can be read.
  - **The writers.** A narration's draft of a location, confirmed, records the settlement the characters were within in the scene that introduced it — the scene's place when its draft card was posted, as the session record has it (`whereabouts.js settlementAtTime`; where they are now when the record has no scene for the moment). Never a derelict or a vault: a place of its own. The GM's `!within <location>` / `= <settlement>` / `= none` sets or clears it (`entities/withinCommand.js`). The Entities panel shows it. Sector-generated sites record none.
  - **The one read** is `entities/location.js settlementOfPlace`: a settlement is its own; a location's is its `settlementId` while that settlement is on record.
  - **The walk** (`whereabouts.js placeWalkedTo`, applied in `narrator.js applySidecarSideData` in the frame's persist; `place.arrived`, `how: "line"`): the place shares the characters' settlement, the player's line goes to it (`lineGoesTo`, by a word of its name that is its own — a line that only names it goes nowhere), and the narration's frame `where` names it whole. Never on a journey's move, rolled or offered, nor a cutaway. Another settlement, a planet and a place of its own are still a journey (D7). The ship stays (D17). No X-Card restores a walk (the scope's "not in scope").
  - **Amended the same day (WALK-BACK-OUT-REFUSED, the first live walk; the maintainer: "Fix it in a new PR"):** for the settlement itself the frame may still name the place just left, as long as it names the settlement first — "the Hollow Spire docks, outside the Rustwater Cantina" has left the cantina, "Rustwater Cantina, Hollow Spire" has not. The rule as first built refused any `where` that named the place, and a live narrator anchors the new spot to it. [here] at a place within a settlement names the settlement and allows a spot in it when the line walks them out.
  - **Never elsewhere.** A place sharing the characters' settlement, anyone at one, and the settlement that holds the characters' place are not "another place": `elsewhereOf`, `hereOf` and `cutawayPlaceOf` leave them out, and a person at a location within another settlement is read as at that settlement. A frame `where` naming a place that shares the settlement is a spot within the place and is taken (D4's guard keeps out only what is outside it), whether or not a walk moved the record. THE SCENE says "Place: ‹location›, within ‹settlement›" and lists what is "In reach"; the reader's situation says the same and that going there is no journey's move.
  - **Left as it was, and the maintainer's to change:** a walk changes the current place, so the next beat turns the scene with cause `place`, as overhaul 2 §6.4's walk did. SCENE-TURNS-INSIDE-A-PLACE's row said a walk within a place does not turn a scene, written when there was no walk; whether this one should is that row's open call.
  - **Rejected:** *writing the settlement from where the characters are when the draft is confirmed* — a card confirmed after a journey would file the stall at the wrong station; *the GM command alone* — locations come from sector sites and narration drafts, so the walk would almost never fire; *the line alone, without the frame* — a rolled move may fail to get them there, and the frame is the narration saying they arrived.
- **D3, as first built (superseded above): no line moves the characters' place.** The scope allowed a walk within a settlement: to the settlement itself, or to a location whose `settlementId` is it. Nothing writes a location's `settlementId`, so "within the settlement" cannot be read. Building it would have left a branch that never fires. Overhaul 2's walk (§6.4, `placeWalkedTo`, `place.arrived` `how: "line"`) is retired; within a place, the frame's `where` names the spot. If records of places within a settlement are wanted, `settlementId` needs a writer first.
- **D4 — the frame's `where` never names another place.** While the characters are at a recorded place, a narration's `where` that names another recorded settlement, planet or location keeps the scene's last `where`; the rest of the frame is taken. Between places the frame is taken whole ("on approach to Hollow Spire").
- **D5 (slice 2) — people are where the record last had them.** No store is added. A person (a `connection` card) is at the place of the latest scene whose frames had them present, and their own LAST KNOWN location outranks that. A person counts as elsewhere only when their whereabouts name a recorded place other than the characters' own. A LAST KNOWN naming no recorded place ("in the medbay") may be here, and is not told. A connection's card with no LAST KNOWN location says where the record last had them.
- **D6 (slice 3) — NOT SO [whereabouts].** A paced line's narration, and a typed move's, are told what the line names elsewhere: the other places, reached only by a journey's move, and the people not here. It is a judge line, tripped by the names' words. A journey's own move (Set a Course, Undertake or Finish an Expedition) carries none. THE SCENE's `Elsewhere:` lines say the same.
- **D7 (slice 3) — the reader is told it, and reads the seeking as the journey.** Its situation has "- Elsewhere: …". Its travel rule reads a line that seeks someone or something elsewhere as that journey: Set a Course for a charted place, else Undertake an Expedition.

---

## The sixth live round: findings tracked by status; the dice bind over a line; one record of where everyone is (2026-11-26)

**Decision** (the maintainer, on reading the round's review: "Please go with the collection of recommended fixes. Do the where characters are overhaul. Players can't over rule dice"; and "consolidate the partially completed issues into a few based on finding's status and close the old ones").

- **Findings are tracked by their status, not by the run that found them.** The six round issues (#374, #377, #380, #383, #388, #389) are closed. Each closing comment says where every item went. Their open items are three issues:
  - #390 — fixed, to be confirmed in a live run;
  - #391 — ready to fix, or decided and in progress;
  - #392 — design calls, observations and measurements.

  An item moves between them as its status changes, and `docs/known-issues.md` stays the record of each, by its ID. A round's review adds its new findings to these three and to known-issues rows; it does not open a round issue.
- **Players can't overrule dice** (LINE-CLAIM-OVER-THE-DICE). What a move's dice decided binds over what a player's line takes for granted: the sixth round's a77 went "down to the cutter's wreck" that the dice had sent fleeing (a41), and the narration followed the line. The player's line still binds for the character's own acts and words (D5–D8). It does not make so what the dice made otherwise.
  - How it is held: the narration of a paced line or a typed move is told NOT SO [dice] for each truth of the dice (basis `dice`, every session's record) whose subject the line names, by its name now or by what a name change says it is. It is a judge line: a narration that names the subject is checked, and re-asked once if it breaks the line. The fact block's rules say what a line takes for granted against the dice is not tagged "line".
  - Not part of it: a GM's truths, which the decision did not name, and Batch Mode rounds, whose two obligation builders do not read the line's state yet.
- **One record of where everyone is** (CHARACTERS-MOVED-BY-THE-NARRATION): an overhaul, scoped as its own issue — the characters, the ship and the people in one record, and travel the only way to another settlement.
- **The round's six enough-data fixes** are made at the review's recommendations: SIDECAR-NOTE-IN-THE-PROSE, OPENING-IN-THE-THIRD-PERSON, REPAIR-POINTS-UNREACHABLE, FULFILMENT-SILENT-ON-A-SPENT-DEEPEN, SHIP-BOUND-FOR-READ-AS-NEAR and EXPEDITION-LEGS-TURN-THE-SCENE.

---

## The fifth live long haul's seams, mended (issue #388 — 2026-11-25)

**Decision** (the maintainer: "fix the recommended items in 388 and any others you'd currently recommend"; each taken at the review's recommendation, and each the maintainer's to take back). Where a piece hands its work to the next:

- **The opening reads the last scene played; the closing shows no one who was there.** A cutaway (a closing or a spotlight, `cause: 'cutaway'`) is no scene the characters played, and "WHERE THE LAST SESSION STOPPED" is read past it. The closing never cuts away to someone in the last frame's `present`; with everyone present it shows a place.
- **D17, amended: the narration's colour never moves the ship.** A narration's ship-position change is applied only where its basis binds — the player's line, the dice, the GM, the premise (the opening incident's own) — and a change that restates where she already is keeps the record, so "docked at" is no longer read as "near". The ship's record stays the moves', the GM's and the player's.
- **A rolled move's narration binds its result; a move with no roll decides nothing** (amends overhaul 2 §5's shared-word floor for `result`). The word test stays for an oracle's answer and a filled clock. A revealed plan's truth (`revealOf`) is the GM's — the hidden plan is the table's prepared truth — and binds.
- **Reader rule 4, refined** (amends issue #384's "a plea for trust is talk"): asking for trust, friendship or a tie is talk *to a connection* while the relationship is being built; to someone who is not yet a connection it is Make a Connection's trigger. A reading of no move may name the move the line set about (`blocked`), and the gate's refusal of it is told as a named move's is.
- **Set-pieces are held to their MATERIAL in code:** a certain [material] check — a rolled word as a label, a name no record holds, or a result's words together — asked again once, failing open. The word in an ordinary sentence is the prose's: a certain check flags only what is plainly the oracle's word. An opening and a closing leave what the characters hold, owe and have said as the records have it; the spotlight, a turn of the plot, is not bound so.
- **The player's words are the player's.** A move pressed on a card or a panel carries `madeLine`: its line is the card's words, never the character's, and its narration is told so with NOT SO [unsaid], a judge line tripped by speech words. An offer's Roll carries `fromOffer`, and its narration goes on from the offer's, which already told the line. Both ride the resolution's `inputMethod` ("button", "offer"), the field a burn's and an improve's re-narration already use.
- **A focus is the player's words; a closed vow is no quest.** End a Session notes what is typed, and says when it is the name of a vow already fulfilled or forsaken while End again can note another. Begin marks it so, and the narrator is not told it as the session's quest. Nothing else is read from a focus's text.

**Why:** the fifth live long haul (issue #388) reached every beat, and what a player would complain of was at these seams. The openings were told the closing cutaway's company. The closing showed the NPC standing beside the character. The narration's colour moved the ship, so the record and the fiction disagreed from the arrival on. A result bound by an accident of words. The revealed plan was filed as colour. A move the reader declined went untold. A plea to a stranger was read as talk.

**Rejected:** *a lexical rule for the ship's position* (overhaul 2 D5's reason holds: a line names places for other reasons); *flagging every rolled word in a set-piece* — "a vial of her blood" for "Surrender Blood" is the prose's own reading, and a check that re-asks it would flatten the scenes; *refusing a closed-vow focus at End* — the focus is the player's words, and the momentum is for noting one.

## One reader reads every line: the switch, made on its measure (overhaul 1, issue #384 — 2026-11-25)

**Decision** (taken on the second measure under the maintainer's standing "go with your recommendation when in doubt", as the design's section 8.2 allows, and confirmed by the maintainer before the switch was built): the two readers — the pacing pre-classifier, then the move interpreter — are replaced by one call that reads each typed line. Its decisions D1–D16 stand as taken (the entry "Overhauls 1 and 4 — one reader, and moves as contracts" below).

- **Slice 1, as built** (ed7c4f7f, be708859; unwired until the switch). The reader is `src/moves/reader.js` (`readLine`, three modes, one byte-stable system prompt cached for an hour). Its catalogue quotes each move's trigger from the system's own text (`readerCatalogue.js`; a Quench test checks every quote against the installed pack). The situation it is told is `readerSituation.js`, which lives beside `situation.js` rather than inside it because overhaul 4 extends that file. The route lives in `src/pacing/readAndRoute.js`, beside `router.js` rather than inside it, because overhaul 4 edits that file. `routeReading` holds the dials, the density and the fight backstop in code (D1 option B), and `readAndRoute` takes the pacing config and the density from its caller. Until overhaul 4's `availableMoves` landed, a stand-in (`availability.js`, D14) told the reader what the game's text settles, and refused only what the code then refused: Hearten, and Heal with nothing to recover and nobody else to treat, both of these in a fight too (§4.5); the position pair; and the scene-challenge variants, the last two remapped to the right move. Criterion 7 of §8.2 (cost) is judged at the mean, an arm's whole spend a line, with the median reported beside it (the maintainer, 2026-11-25): the median sets the pacing reader's one call against a whole reading, which is not what "dearer" means here.
- **The first measure: do not switch** (`readers-live-20261125-060517`, at 8b7bf479; $2.12). Three of the nine criteria failed: lines read (102 of 112 against the two readers' 108), issue #383's kinds (trust, a supported claim and a named move after a run each 2 of 4) and cost ($0.0070 a line against $0.0066). The misses were the reader's own rules, read word for word. Haiku 5.5 on the one prompt read 88 of 112 and 19 of 40 controls (Sonnet 102 and 38), so the reader stays on Sonnet 5.5 (known-issues READERS-MODEL).
- **The mend** (743c2441, from the reader's own reasons): a move with no roll needs nothing at risk; headway the scene bears out is a step; a named move is marked `asked` in code; a sure reading is offered at the low dials; and a cheaper call (the cached Mischief note, a reply that leaves out what is null or false).
- **The second measure: switch** (`readers-live-20261125-073803`, both designs on one tree at b86559b3; $1.83). All nine criteria held: 108 of 112 lines read against the two readers' 104; 40 of 40 controls narrated against 32; $0.0055 a line against $0.0065 (the mean); a rolled line read in 2.4 s against 5.2 s; every issue #383 kind 4 of 4 (the two readers: trust 0 of 4, claim-refuted 0 of 4); the fights 12 of 12, none illegal for the position. Two regressions, both the mend's own connection rules, were left for the switch's own slice to mend: swear-1 read as Develop Your Relationship, and bond-1 as talk.
- **The switch, as built** (slices 2–4). Slice 2 (9911661d): `decidePacing` reads every typed line through `readAndRoute`, after the master switch and a `!roll`; the move contracts' gate is `routeReading`'s row 2, and the move a refusal offers is the card's Roll; `interpretMove` keeps its name, signature and return (D10) as the reader in its chosen, roll and open modes, the last the second try for a failed reading (D13); a round's reading is told no density and adds none (D12); the reader is told the place, the ship and the frame by overhaul 2's one read. Mended from the second measure: a vow sworn in anyone's service is Swear an Iron Vow, never Develop's deed in its place (swear-1); asking to make a tie lasting with the relationship track full is Forge a Bond (bond-1), while asking for trust or friendship as the track is still being built stays talk. Deleted with the two readers: `pacing/classifier.js` (its dial words and arithmetic kept in `pacing/dials.js`), the move interpreter's own prompt and call, the router's hops for the pacing reader, the old SITUATION block, and the tests that held their prompts — their rules live on in the reader's. The readers' test reads with `decidePacing`; its `two:` arms are refused, and a kept run is their baseline (`READERS_BASELINE`). Slice 3 (509c1f59): an offer's Roll is made as the reader read it (the card's `offerReading`, trusted only on a GM's post and only for the move it was read as); a Batch Mode round's "Roll <move>" does not carry it yet. Slice 4 (c72c76ab, overhaul 4's slice 6): the reader's POSSIBLE NOW / NOT NOW and its quoted triggers are built on the move contracts (`src/moves/contracts/available.js` — `availableMoves`, `formatAvailableMoves`, `moveTriggers`), so what the reader is told can be made is what the gate lets be made; the reader and `readAndRoute` read the speaker's situation as the contracts do, once; the stand-in `availability.js` is deleted; and the reader's recent scene is the current scene's part of the ring (overhaul 2's slice 5).
- **The final measure: the switch stands** (`readers-live-20261125-122551`, the one reader as wired into play, slices 2–4, against the kept two readers of -073803; $0.82). All nine criteria held: 110 of 112 lines read (the two readers: 104); no move rolled or offered that a line did not want (5); 40 of 40 controls (32); every issue #383 kind 4 of 4; the fights 12 of 12; $0.0054 a line ($0.0065); a rolled line in 2.0 s (5.2 s), a narrated one in 1.4 s (1.8 s); none of 152 readings unreadable. The second measure's two regressions are mended (swear-1 read as the vow, bond-1 as the bond), and slice 4's lists from the contracts changed no recovery reading. One close line, progress-4 (a step claimed alone in the cockpit), now reads as no move: counted, not mended — a claimed step narrated costs the player one ask, where reading an unsupported claim as a milestone rewarded it. The three runs are kept in `test/ci/playwright/readers/runs/` with their answered reports. The next live long haul is the measure in play. **Measured in play by the fifth live long haul (issue #388):** 17 of 19 plain lines read, none as another move, 1.6 s and $0.0069 a line; the one miss an over-correction of #383's plea rule — a plea to someone not yet a connection read as talk (known-issues READER-PLEA-BLOCKS-MAKE-A-CONNECTION).

**Why:** the fourth live run's reading faults (issue #383) were each one prompt rule losing to another over the dials — a plea for a tie booked as Develop Your Relationship, a claimed proof offered a milestone, a named move offered for the run's density. One reader told the whole situation, with code applying the dials, read more lines right, read no control as a move, and cost less.

**Rejected:** *switching on the first measure* — it failed three criteria; *the one reader on Haiku 5.5* — far behind on the same prompt (READERS-MODEL); *keeping the two readers* — the second and final measures held on every criterion.

## Moves as contracts, as built (overhaul 4, issue #385 — 2026-11-25)

**Decision** (the maintainer ordered overhaul 4 built — "Please do all of that. Go with your recommendation when in doubt"; each decision taken at the design's recommendation, as the entry "Overhauls 1 and 4 …" below records, and each the maintainer's to take back). As built in slices 1–5 and their follow-ups:

- **D1 — a contract table beside MOVES** (`src/moves/contracts/table.js`, its predicates as code in `predicates.js`), not fields on `schemas.js` MOVES: `schemas.js` stays data, and one sweep test holds the table to the move list (`moveContracts.test.js`).
- **D2 — hard and soft.** A hard precondition (nothing for the move to act on — no fight, no vow, no connection) is refused outright, never overridden; a soft one (the sheet says the move would change nothing) is refused for a typed line and may be rolled at a GM's word (the confirm dialog's Accept; the not-rolled notice's Roll anyway). `!roll` does not override; it reaches the dialog. Soft preconditions are not applied in a fight.
- **D3 — a refusal is told** in the fiction (the narration's NOT SO [premise]) and in one line on the card it already gets — never a card of its own.
- **D4 — a draft card never makes a connection:** Confirm records the person; the row offers 🤝 Make a Connection, which rolls; "No one" goes. A Make a Connection hit still confirms a pending row as the roller's. Amends issue #354 P2-16, #342 D3 and #362 D10.
- **D5 — the inciting vow's target is a person linked to the vow, not a connection**; the sworn card offers Make a Connection. This reverses a settled decision — issue #241 and issue #321 U23 (the inciting target made the swearers' connection) — and is the first to take back if the opening reads worse. Sector creation's local connection and the quickstart's stay, recorded `by: setup`.
- **D6 — a move never makes another move's track:** a combat move needs a fight (only Enter the Fray's commit makes one), Explore a Waypoint an expedition or a site (known-issues PHANTOM-FIGHT-FROM-A-MARK, PHANTOM-EXPEDITION-FROM-A-WAYPOINT).
- **D7 — the table's own hand is never blocked**, recorded `by: "hand"`, never told as a deed; the panel's Add of a scene challenge is Begin the Scene.
- **D8 — one obligations block**, TELL / NOT YET / NOT SO, a tag a line, last before the instruction, in user messages only, the tuned wordings kept.
- **D9 — checks by class:** certain → re-ask once; floor → re-ask ([vow]) or log; tripwire → one small judge call before posting → re-ask once, fail-open; the rest logged by the audit. One judge and one re-ask a narration. *(Amended by issue #399 D7, above: a judge verdict re-asks, and an audit's obligation finding posts a card, only for a kind that has passed the measure; until then both are logged.)*
- **D10 — a cost chosen after its narration** is told by the next narration that is a beat of play, once, carried on the choice card.
- **D11 — a press on a card the held roll itself posted keeps the held result first**; Begin the fight keeps, then makes the track. Amends issue #362 D5.
- **D12 — a refused move records nothing;** every move-only state event names what made it (`by`); `connection.made` is written where the bond is made.
- **D13 — the contracts own what can be made now** (`availableMoves`, the reader's POSSIBLE NOW / NOT NOW, the trigger words), built with overhaul 1's slice 4 (`src/moves/contracts/available.js`); the gate re-checks.
- **D14 — Reach a Milestone for a claim:** the reader is told "shown in the scene, not only claimed"; nothing in code decides "shown".
- **D15 — Sojourn is soft:** someone in the party has something to recover; the community is the reader's.
- **D16 — the order** as the design's section 12.
- **The follow-ups, as built:** the moves a button makes ask the gate too (`pressGate.js` `gatePress`: a milestone pick, a won fight's ⚑ and 🤝, the threshold card's Enter the Fray commit, a scene challenge's Begin and the Progress Tracks panel's Add of one, `!bond`, and the payoff of a vow or bond progress roll made on the sheet — a refused press told in one line, a sheet roll's or a command's whispered to the GMs); every beat's narration is checked (`narrateKeepingObligations` around the move's, the paced line's, the round's and the oracle follow-up's narrator calls and every rate-limit retry; a re-ask that throws keeps the first draft); the post-narration audit is given the narration's obligation lines and may answer kind `obligation`; and `by` is written on the record's move-only state events — `{ move, res }`, or `"hand"` for the sheet's own edit, the Progress Tracks panel or `!sever`. Two of the roller's connections with one name count as their connection. Left open then, settled by issue #407 (its entry above): `by` on three writes (RECORD-BY-GAPS), buttons offered that the gate then refuses (BUTTON-OFFERED-THEN-REFUSED), a vow ticked complete on the sheet before its Fulfill roll (NATIVE-VOW-TICKED-BEFORE-FULFIL), and the [oracle] tripwire tripping on the question's own words (ORACLE-JUDGE-TRIPS-ON-QUESTION — [oracle] retired from the judge).

**Why:** the fourth live run (issue #383) found a connection made by a draft's Confirm with no Make a Connection, and a recovery refused with nothing told and narrated as real; building the gate found two more tracks made by moves that do not make them (a combat mark's fight, a waypoint's expedition).

## Scenes turn in code; a fact says where it came from (overhaul 2, issue #386 — 2026-11-25)

**Decided (D1, at the design's recommendation; this reverses issue #353 R2, "scenes stay manual"):** a scene turns when the table's stores show that its place or its situation changed. The triggers are the characters' recorded place, the ship's place, a fight, expedition or scene challenge begun or ended, and a time skip in the player's words or a Sojourn. The check runs at the start of a beat of play's narration, on the canonical GM (`sceneLifecycle.js turnSceneIfDue`, `sceneTurns.js sceneTurnDue`, from narrator.js `ensureCurrentScene`). The narration's word never turns a scene, and a narration ends no scene. An answered question cuts forward within the scene, so R2's rejection of "ending the scene on an answer" stands. `!scene` and the bookends are unchanged. The way back is D1's option C, the GM's `!scene` alone, and that choice is the maintainer's.

**Amended (D16; this amends issue #362 D4):** a turn is a scene end less what belongs to the session. The scene's unanswered mysteries are carried into the next scene (`secrets.js carrySceneMysteries`), and the `!pace` override stands. Both still end at `!scene end`, a `!scene start` over the scene, End a Session and the mint. D4's "retired at every scene end" now reads "at every scene end but a turn".

**Decided (D5–D8, D13, D15):** every truth and state value carries a basis: `player`, `dice`, `gm` or `setup` (these bind), or `narrator` (colour). The narrator's `from` is floored against the beat's own words. Colour fades after the scene's latest `COLOUR_BEATS` narrations, sheds first under the cap, and is never migrated, filed or told by a view. The GM's Keep raises it to bind. An entry written before bases reads as its asserter's. The audit reads only what binds. **(D9, D17):** no code infers undocking, and a walked line moves the current location but never the ship; a Set a Course's beat walks nowhere (its arrival is the move's own).

**Kept (D5, reconsidered during the build and kept, 2026-11-25):** the tag is the only way a narrator fact binds — no lexical rule, not even for whereabouts, since a line names places for other reasons ("who saw the courier leave the Hollow Spire" names a place the dockmaster is not said to be at). The fact block's rule says plainly that a fact the player's own line states is tagged "line", with a worked example whose facts pass the floor. A whereabouts the narration alone set is no LAST KNOWN.

**Decided (§10.3 — the scene's obligations checked, 14972e9f):** in overhaul 4's classes, [place] is a judge tripwire — "docked", "berth", "clamps", "moored" in the prose of the beat that opens a fight's scene while the ship's record has her docked; the judge reads the ship fighting as a ship while still docked, a fight on foot breaks nothing, a breach is asked once more and the judge fails open — and [letgo] is a floor, logged and never re-asked: a let-go stem in the prose's last two sentences, unless the player's line names the question and so takes it up. [scene] stays the audit's (known-issues SCENE-OBLIGATIONS-UNCHECKED).

Why: the fourth live run (#383) showed one scene per session; the narrator's own hooks re-set as the scene's question; colour filed as canon and contradicting what the player said; and the frame and the ship's record disagreeing for forty beats.


**Decided (2026-11-25; TRUTH-OF-AN-EARLIER-SCENE-UNCORRECTABLE — this reverses issue #326 W67's "listed on the typist's own client"):** `!truth list` is the canonical GM's. Issue #326 W67 listed the active scene's truths on the typist's own client. The list now shows the session's earlier scenes' truths too, and those are kept on the session record, in the Session Log journal, which is the GM's (a player sees a World Journal journal only once the GM shares it). So the list is relayed to the canonical GM, as every other `!truth` / `!state` command is, and whispered to the typist; with no GM connected it says so. Rejected: a campaignState copy of the earlier scenes' truths that a player's client could read — a second store of what the record holds, to be written through on every set, strike, X-Card and rename.

## Overhaul 2 — scenes that begin and end, facts that know where they came from: scoped as issue #386, decisions taken to build (2026-11)

**Decision** (the maintainer, 2026-11-25: "Please also execute overhaul 2"; and, for the round, "Go with your recommendation when in doubt"): overhaul 2 is scoped as issue #386, its decisions taken at the design's recommendations, each the maintainer's to take back. Among them: scenes turn in code — on a change of place, of the ship's place, a fight, an expedition, a scene challenge, or a time skip in the player's line — through one check, `ensureCurrentScene` (D1–D4); every truth and state entry carries a basis (player, dice, GM, setup, narrator), and only the narrator's own colour does not bind: it is shown as colour, drops out six narrations after it was last said, ends with its scene, and is never filed as lore, a card detail or a last-known place (D5–D8, D13); the location, the ship's position and the frame's place inside it are one place, composed (D9, D17); a scene question comes from the player's words, and one left unanswered three beats is let go, its hook with it (D10).

- **D1 reverses a settled decision** — issue #353 R2, "scenes stay manual" (a scene turned only on `!scene`, End a Session or the four-hour re-mint): run 3's opening hook bound all 22 prompts of a session, and the narrator's colour was written back as binding fact. It is the first of these to take back if scenes turn too often in play (the design estimates four to six a session).
- **D16 amends issue #362 D4** — a turn of the scene is today's scene end, except that the scene's unanswered mysteries and the `!pace` override last until the session's end.

## Overhauls 1 and 4 — one reader, and moves as contracts: scoped as issues #384 and #385, decisions taken to build (2026-11)

**Decision** (the maintainer, 2026-11-25, after the long haul's fourth live run — "I thought 1 and 4 were on the docket already and done", then "Please do all of that. Go with your recommendation when in doubt"):

- **Overhaul 1 — one reader, told the whole situation** — is scoped as issue #384. Its decisions D1–D16 are taken at the design's recommendations; each is the maintainer's to take back. Among them: the model reads the move, whether it was asked for and how much hangs on it, and **code applies the pacing dials** (D1, option B — the model deciding roll / offer / narrate itself is the fallback if the measure shows rolls and offers shifting); Reach a Milestone only for headway the recent scene shows (D4); `decidePacing` / `routePacedInput` / `interpretMove` stay the entry points (D10). The switch from two readers to one is made only if the readers' plain-line test meets the design's criteria (section 8), measured live first.
- **Overhaul 4 — moves as contracts** — is scoped as issue #385. Its decisions D1–D16 are taken at the design's recommendations; each is the maintainer's to take back. Among them: one contract table and one gate (`checkMove`), hard refusals final and soft ones overridable by a GM's Accept (D2); a refusal told in the fiction and on its card (D3); **an entity draft's Confirm never makes a connection** — it records the person and offers 🤝 Make a Connection (D4, answering issue #354 P2-16's question; amends #342 D3, #362 D10); a move that would make another move's track is refused (D6); one obligations block, checked after the narration (D8, D9); a press on a held roll's card keeps it, so "⚔ Begin the fight" keeps its Enter the Fray (D11).
- **D5 of #385 reverses a settled decision** — the inciting incident's target made a connection (issue #241, #321 U23): the target becomes a person linked to the vow, with Make a Connection offered, because by the rules a +1 for a connection needs one to exist. It is the first of these to take back if play shows the old way was wanted.

## The session record: one record of what happened, every summary a view of it (issue #382 slices 1–5) (2026-11)

**Decision:** Ordered by the maintainer ("Please implement 3 and 6"); decisions D1–D12 of the design taken at its recommendations, each the maintainer's to take back: D1 the record is kept on the session's own Session Log page (a keyed flag — an append sends one event; Foundry 13.351 sends an update's diff, a flags scope diffs key by key); D2 every event is kept; D3 the X-Card blanks what it removed in the stored record (an upgrade's supersede is hidden at read); D4 the recap is given facts only (the summary and the scribe, in slices 3–4, facts with TOLD AS); D5 a changed name's short form is replaced by rule; D6 the Session Log's Scene log of the detector's lines is removed; D7 the players' own Chronicle entries reach the recap as their notes; D8 the record's readers are as the Session Log journal's ownership allows (default NONE — players cannot open it, though its data reaches their clients); D9 a player's own sheet edit is recorded; D10 sessions before the record are read as they are, labelled, no backfill; D11 the recap's sentences are cited; D12 the slices in the design's order.

Canonical stores, as of slice 2:
- What happened at the table: the session record (`sessionRecord.events` on each session's page), written only through `recordEvent`, read only through `readRecord` (tests/unit/sessionRecordEvents.test.js).
- Narration prose: the card's `narrationText` while the card exists (the ring and the X-Card's pick read it); the record's `narration.text` is a write-once copy, changed only by the X-Card's blanking.
- Whether a narration was removed: for the narrator's live guards, the card flags and `campaignState.xCardedNarrationIds` (capped); for every view, the record's `narration.removed` events (uncapped).
- A changed name: for the narrator's note, `campaignState.nameChanges` (capped); for every view, the fold of the record's `name.changed` events (uncapped), written by the same three sites in the same function. Nothing stored is rewritten (decisions "A correction of a name" stands).
- A truth and whether it stands: for the narrator, the scene ledger; for every view, the record's `truth.set` / `truth.struck` by truth id.
- An oracle's answer: for the narrator, the ring; for views, `oracle.asked`.
- Where things stand (meters, impacts, vows, connections, tracks, place, the open scene's state and question): the sheets, the tracks and campaignState, read live — never added up from the record.
- The campaign recap: `campaignState.campaignRecapCache` `{ text, cites, generatedAt, sourceHash }`, valid only while its source — the record read with corrections, where things stand, the notes, the sessions before the record — hashes the same.
- The Session Log page's body: a mirror of the record (`views.log.sourceHash`); its `sessionLogPage` flag keeps the story End a Session writes until slice 3.

- The session summary (slice 3): its canonical store is the session page's `sessionRecord.views.summary` `{ text, cites, through, sourceHash, madeAt }`, written only by `narrator.js getRollingSessionSummary` (and the GM's `applyRelayedSessionSummary` for a keyless table), read only through `record/summaryView.js` (STORY SO FAR `sessionSummaryText`, LAST SESSION `lastSessionStory` via `lifecycle.js lastSessionToTell`, the snapshot `earlierSessionStories`, the page `sessionStoryOf`). Valid while `summarySource(readRecord({ session, through }))` hashes to `sourceHash`; the read of a span applies corrections made after it. "Rolling session summary: a droppable convenience" stands — it is never a fact store, and nothing marks it owed: the record says so.
- LAST SESSION follows a session nobody began with that session's facts (no fold of its summary text into the begun one's).
- The Chronicle (slice 4): it stays the players' book and its own store (one journal a PC, its entries theirs to write, edit, pin, delete). An automatic entry is a cached view of one narration event of the record (`eventId`, `sourceHash`), written once by the scribe on the canonical GM when a play beat's narration is recorded; a correction reaches it at read (a changed name, `getChronicleEntries`) or through the record (a strike: the entries of the narrations that set the truth, pinned or edited kept); the X-Card's removal is unchanged.

- The recap a session's start is told (issue #382, a fix to slice 2): the session's first narration (`sessionStartRecap`) and the world load's "Previously On" read the record without the session under way (`recapSource` `sessionStart`). The last session before it is given in full and earlier ones by their turning points. Its own Begin beats are left out, not labelled "this session so far", for three reasons. A session's own first beats are no "previously" (RECAP-AT-THE-FIRST-BEGIN's rule). The opening narration has them live (the sheets, the clocks, the ledger, WHERE THINGS STAND). And the source is then the one End a Session's recap was made from, so the opening is served End's cache, with no second call, when nothing else changed. End a Session's, `!recap`'s and Refresh's recaps tell the session under way in full.
- The `!recap session` card (slice 5) is a view of the record made in code each time it is asked for, kept nowhere but its chat card: a line a move (`move.resolved`, its final outcome after `move.upgraded`), the counts, the match; session N is the one whose `session.begun` the record numbers N. Each line names its roller. That adds to the design's example ("Compel → Strong Hit"), so that a multiplayer table's card says whose move it was. It quotes no narration. The card flags only its old chat reading read are retired (the move card's `isMatch`, the round cards' `roundNumber` / `isMatch`, the round entries' `moveId` / `isMatch`). The move card's `moveId` / `outcome` (its fallback card's too) and an entry's `outcome` are kept as a declared **test seam** (issue #407; the maintainer's decision, 2026-11-29): no module code reads them — the record holds the roll — but the playtest runner (`lib/observer.mjs` and `lib/table.mjs`, its two capture points, feeding `mechanics.mjs`, `review.mjs` and `beats.mjs`; `playthrough.mjs`'s move step and `roundResolved`), Quench's Batch Mode round and the unit suite (about 25 files find a narration card by them, 12 read an entry's `outcome`) read them as the move as resolved. They are marked `// TEST SEAM` where written and held to the roll on the session record by `multiplayerComposition.test.js` (a move's card, its fallback's) and `batchModeTable.test.js` (a round's entries, after a Burn); `rules/reachability.md` §1 lets a test-only card flag stay on those terms alone. Retiring them instead — both derived at the runner's two capture points from the record's `move.resolved` / `move.upgraded` by `resolutionId` — was costed at about 33 unit files, 6 runner fixtures and 13 runner sites for no change a player sees. Gone with no reader (2026-11-29): a round's result cards' and paused notice's `roundNumber`, the runner's pick of the never-written `isMatch`, and a move's paused notice's `moveId` (one unit test read it; its move is on its face, and on the record by the roll's id).

## Session set-pieces are built from the game's oracles (issue #381 slices 1–3) (2026-11)

**Decision** (the maintainer ordered overhaul 6 built, 2026-11-24; the decisions as taken in the entry below this one): the session's opening, its closing cutaway and the spotlight vignette are each built from MATERIAL: a few results rolled
on the module's registered oracle tables (src/session/sceneSeeds.js, one draw site, `drawDie`) and facts from the
campaign's records, which the narrator is told to use, with no business or featured thing of its own. Two separate
campaigns' openings were one scene — the galley in 7 of 8, a food in 8 of 8, a device sounding in the last sentence in 8
of 8 — and each piece of stock was an instruction with a slot left open; a list of a campaign's earlier scenes could not
see another campaign's.

- D1: the opening is set where the last session stopped; a place aboard is rolled only with nothing behind it (the
  galley is one row of the Living area table).
- D2: what says where it stopped is the session summary (LAST SESSION, `lastSessionToTell`) and the last narration word
  for word, from the cards (`getLastStoryNarration` — the ring's own source, no store). Read in one call:
  `galleyVignette.whereLastSessionStopped`, made once, by `composeOpeningScene`. A kept scene frame across End a Session
  was not taken (invariant 6).
- D3: the spotlight vignette is its own short cutaway before the opening (kind `spotlight_begin`), from the Begin card's
  d100 (the number alone crosses the socket; the canonical GM reads the table). Interaction latitude; discovery when its
  row introduces someone with nobody on record; detection on capture; its scene ended with its card.
- D5: every roll is shown to the whole table on the scene's card ("Rolled for this scene", closed by default) and kept
  in its `builtFrom` flag — the one store of the scene's rolls, re-read at every render, never rolled again. The
  narration accounts for each in its fact block (`builtFrom`, invariant 2). Not in `recentOracles`.
- D6: the closing cutaway, with nobody on record, shows a settlement of the active sector other than where the
  characters are; with none, there is no closing. Its subject is never the one the last closing showed (by the last
  closing card's `builtFrom` subject `ref`; `vignetteNpc` on older cards) while there is another.
- D7 (amends issue #377 item 4's entry): a solo character is alone and no crew is invented — that stands; "the ship's
  noises and habits are the joke" is withdrawn as fixed stock.
- D8: Begin a Session's "Where and when do we pick up?" line, given to the opening above the last session's ending.
- D10: nothing is rolled inside a scene for now; decided on the next live run's refrain count. *The fifth live long haul's count (issue #388):* no image held a session as run 4's "light" did — session 1's "crate" (7 of 10, a hidden mystery's hint), session 3 none dominant, 7 of 49 narrations ending on someone waiting (run 4: 16 of 60). The decision is the maintainer's.
- D4 not taken: the "already used" lists (`vignetteHistory.js`, EARLIER OPENINGS / EARLIER CLOSINGS, `vignetteNpc`) stay
  beside the material until a live run shows the material holds without them (slice 4, conditional).
- D9 not taken: no paid bench; slice 0's counts, the unit tests and the next live long haul stand in.
- Canonical stores: a scene's rolls — the card's `builtFrom` flag; who a closing showed — that flag's subject seed (its
  `ref`); `vignetteNpc` is the EARLIER CLOSINGS title, written once with the card from the same value.

## The session record and scenes built from oracle rolls: scoped as issues #382 and #381, decisions taken to build (2026-11)

**Decision** (the maintainer, 2026-11-24, of the seven systemic overhauls proposed after the long haul's second and third live runs: "Please implement 3 and 6"):

- **Overhaul 3 — one record of what happened, every summary derived from it** — is scoped as issue #382. Its decisions D1–D12 were taken at the design's recommendations so building could start; each is the maintainer's to take back. Slices 1 (the record and the Session Log page) and 2 (the campaign recap as a view) first, then 3–5.
- **Overhaul 6 — variety from the game's oracles** — is scoped as issue #381. D1, D2, D3, D5, D6, D7, D8 and D10 were taken at the design's recommendations. **D4 not taken:** the "already used" lists and `vignetteHistory.js` stay until a live run shows rolled material holds without them (deleting them would reverse issue #377 item 5). **D9 not taken:** no separate paid bench; the unit tests and the next live long haul stand in for it.
- **Overhaul 7 — the playtest as independent scenarios — is an addition, not a replacement** (the maintainer: "it is a separate thing than the long haul, where we also want memory stability. Implement 7 as an addition rather than a replacement"). The long haul stays the memory-stability test; short scenario charters are added beside it.

## The readers run on Sonnet 5.5, are told the character's sheet, and offer what only a move can change (issue #380) (2026-11)

**Decision** (the maintainer, 2026-11-24, on the readers' plain-line test, `test/ci/playwright/readers/runs/readers-live-20261124-0255/`: "upgrade to Sonnet"):

- **Both readers — the pacing classifier and the move interpreter — run on Claude Sonnet 5.5**, hard-coded as before (`MODEL` in `src/pacing/classifier.js` and `src/moves/interpreter.js`), whatever the Narration Model setting says. Measured: 77 of 90 plain-line readings right to Haiku 5.5's 71; a neighbouring move once to eight times; a move offered for none of 20 controls to 5 — for about $0.006 a line against $0.0003, and 1.3 s more a line. **Not built** (the builder's call, the maintainer's to change): a setting to pick the readers' model — the choice rests on a measurement, and the measurement is the readers' test (`./scripts/cloud.sh readers`), which can be re-run. The rules' fixes below are stated whatever the model, so going back to Haiku keeps them.
- **Both readers are told one SITUATION block** (`src/moves/situation.js`), read live from the sheet: meters with their impacts, the command vehicle's integrity, open vows with rank and progress, connections with rank and relationship track. One builder, the same words in both prompts.
- **What only a move changes is always offered, when there is something for it to change**: recovery (Heal, Hearten, Resupply, Repair) with something to recover; a step toward an open vow (Reach a Milestone), though nothing is attempted; something done for a connection that costs the character or meets a real need (Develop Your Relationship). A recovery move with nothing to recover is no move — and where the sheet settles it, code decides (`nothingToRecover`), not the model; care for someone else, one particular item or another damaged thing is left to the reader. This amends the second round's "a move only a move can make is always offered" with its one exception.
- **Forge a Bond is a progress move**: a full relationship track is ready for it; less does not forbid it (at worse odds).

## A scene's question is the scene's and lapses; an `@scene` answer is an answer and records nothing; the detector reads the player's line (issue #380) (2026-11)

**Decision:** the scene frame, `@scene` and entity-detection findings of the long haul's third live run (`explorations/long-haul-live-20261124-0321/`; the maintainer ordered all the module fixes), each fixed at its cause.

- **A vignette is a bookend, not a beat of play.** Its sidecar writes the frame's where / present / now, never its question. A question unanswered for three beats (`SCENE_QUESTION_BEATS`) is dropped — three, because no question in the run was answered after its second beat. The count lives on the frame, so it survives a reload and is in the X-Card's chain. **Rejected:** deriving the count from the `previous` chain, or a new campaignState field; a vignette writing no frame at all (the closing cutaway's scene files its facts by its place).
- **An `@scene` answer is an answer, not narration** (the maintainer: "having an omnipotent Narrator answer questions rather than invent talking things seems more reasonable"). It states the established fact in at most Scene Response Length sentences, or says the story has not established it; no atmospheric latitude; its sidecar is not applied and nothing is captured from it. It stays in the recent-narration ring and the summary's source. **Rejected:** dropping answers from the ring (later narration must not contradict what the table was told).
- **The entity detector is given the player's line**, and the embellishment rule excepts a name the player gave; the narrator still introduces no named entity of its own. **Rejected:** excepting the interaction rule (it forbids only the narrator's own names).

## A roll's consequence cards follow its roll card (issue #380) (2026-11)

**Decision:** the cards that say what a roll caused — Pay the Price, Combat progress, Fight over, the victory card, a fulfilled vow's notes and reward, Take Decisive Action's cost — post after the roll card (`afterMoveCard`, owned by `rollMove` and run in a `finally`). The effects land where they did; only the posting moves. **The one exception:** the price of an upgradable result that is not held is paid before its card, because the card's Burn / Improve state must carry the price's receipts from its first write (known-issues CARDS-STILL-ABOVE-THEIR-ROLL lists what is still above its roll).

**Widened (2026-11-25; CARDS-STILL-ABOVE-THEIR-ROLL, at the maintainer's word):** every per-move branch's cards follow the roll card too — Develop Your Relationship, Reach a Milestone (its card or its picker), Forge a Bond, Finish an Expedition and its Site Discovered card, Finish the Scene, the three recommit offers, Forsake Your Vow, an expedition's progress, a legacy mark and a scene challenge's card — with the system's own notes of a bond's, a vow's or a milestone's write held for them (`holdingSystemNotes`). The exception above is narrowed: such a price is still *paid* before the roll card, its receipts in the card's first write, but its own card is posted after it (`postMovePayThePriceCard`'s `deferCard`). An upgrade's cards post at once — its roll card is on the table already. **Kept before the roll card:** a sworn vow's oath scene, which is the swearing itself, and the roll follows it.

## The long haul's third round, the narrator: an oracle's answer binds, a truth is revealed by being told, a recap is told how things stand (2026-11)

**Decision:** the seven narrator faults the long haul's third live run found (2026-11-24, `explorations/long-haul-live-20261124-0321/`; the maintainer ordered all seven), each fixed at its cause.

- **An oracle's answer binds the narration; the scene gives way.** The rulebook's "oracle output is prompt, not verdict" still holds for a table's result, which keeps its latitude; a yes or a no is not narrated as its opposite.
- **A plan's truth is revealed by prose that tells it.** The fulfilling beat lifts UNREVEALED's "never state one outright" for the vow it ends, and a fact block's "truth" stands only when the prose has at least one of the truth's own words. **Rejected:** a higher bar (two words, a share of them) — it turns away plain reveals in other words, and a truth left unrevealed after its prose told it is the worse mistake to make by rule; a new sidecar key quoting the sentence that states the truth — a contract change every recorded fixture would fail. The floor catches the reveal that told nothing; the instruction asks for the rest (narrator-memory invariant 3).
- **"Combat is offered, not forced" stands.** The track is still made only on the card; while it is unanswered the roll's narration stops before the first blow. **Rejected:** a flag from the move pipeline — the card, posted before the narration, already says where the offer stands.
- **A cost still to be chosen is not narrated** — read from the table's cards, as a price choice is.
- **A recap is told how things stand (amends issue #374 A1's second bullet).** A1 took the ACTIVE SCENE block out of a recap because the closing cutaway's frame set the campaign there. The cutaway's scene now ends before the recap is written, and the block is still not sent; but written from the Chronicle alone a recap could not know how anything stood after its last entry on it. It now has WHERE THINGS STAND NOW: the whole session summary and the open scene's facts and state, as the later word on them — never binding, no cast, no scene question. **Rejected:** any session summary (one made at the debounce is behind the Chronicle); re-keying the recap's cache on the scene (a Sonnet call per `!recap`).
- **The session summary's source says what each move settled** (a vow sworn, fulfilled, forsaken; an expedition finished; a fight won) — only what is true of every result it names.

## A player is never made to name a move: what they type stays in the fiction; cards, buttons and the offer line may name moves (2026-11)

**Decision** (the maintainer, 2026-11-24, on reading the long haul's second
transcript, `explorations/long-haul-live-20261123-1459/`): "I don't want the
players to reference them by name. Trying not to break the fiction where
possible." — and: "It is fine to have buttons that name the move and break
the fiction, just not forcing the player to do so in their freeform input."

- **What a player types is in the fiction.** A plain line that sets about
  what a move covers must end in that move rolled, or in the right move
  offered on a button. A line narrated with nothing offered, or read as
  another move, is a fault of the readers (the pacing reader, the move
  interpreter) — never something the player is to mend by naming the move.
- **The table's apparatus may name moves**: cards, buttons, and the
  narrator's offer line (*"…would be a Set a Course."*). They are not the
  player's words.
- **A line that does name its move is still taken at its word** — the pacing
  reader's rule from the long haul's second round stays, as tolerance. But
  nothing may lean on it: no help text presents naming a move as the way to
  get one, and no test script has its player name a move in what it types.
- **Why it had to be said.** In that run the AI player named its moves
  ("…, to Develop Your Relationship", "rolling Heal") from the first line of
  most beats, because the charter told it to (its beats named the moves, and
  a player note said "say the line again, plainly, as that move"). The run
  therefore could not show how often a plain line goes unread — the thing
  the maintainer felt most on reading it — and its review marked those steps
  right. The run's four clean samples of a plain line that should have been
  a move: two rolled (a8, a33), one offered (a20), one ignored (a49).
- **Rejected:** a rule in code that a named move is always made (proposed
  2026-11-24). It perfects the case players are not to be in. Balanced
  Mischief may still pick a neighbouring move for a named one (P2-02).
- **How it is held to.** The long haul's AI player types only what its
  character does: no beat gives it a move's name to type, and a move is
  named only as a last resort the observer unlocks after two plain lines
  bring nothing — recorded against the beat. Its memory questions are asked
  with `@scene` (the maintainer: "many of those questions should have been
  involved with an @scene"), one of each set kept as a line of play. The
  scorecard says what each line of play became (`rules/ci-e2e.md` → "A
  charter's player stays in the fiction"; known-issues
  PLAIN-LINE-GOES-UNREAD is where the count is kept). And without a table:
  the readers' plain-line test puts some fifty plain lines through the two
  readers on each model (`./scripts/cloud.sh readers`). Its first run
  (2026-11-24): 71 of 90 readings right on Haiku 5.5 as shipped, 77 on
  Sonnet 5.5, and a step toward a vow read by neither — so the pain is
  about one part the model and two parts what the readers are told.

## The long haul's second round: the fight's card follows its roll, a move only a move can make is always offered, a named move asks for itself, and a name change is the table's (issue #373 round 2, after issue #377) (2026-11)

**Decision:** what the long haul's second live run (2026-11-23,
`explorations/long-haul-live-20261123-1459/`; the maintainer: "run a long
haul, address the issues that crop up, and then open a PR") found fix-ready,
fixed; the rest recorded (known-issues → "The long haul").

- **The fight's card follows its roll, and does not wear the move's name**
  (FIGHT-COMMIT-CARD-AFTER-THE-ROLL). "Combat is offered, not forced" stands:
  the fight's track is made only on the card. What changed is how the card
  reads — posted after the Enter the Fray's roll card, saying the roll has not
  made the track, its button "⚔ Begin the fight". Above the roll with "⚔ Enter
  the Fray" on it, it read as already answered and the run lost five beats.
  **Rejected:** making the track at the roll — it would reverse the decision,
  and the way out would then have to end a fight.
- **What only a move changes is always offered** (SHEET-MOVE-OFFERED-NOTHING).
  Issue #377 item 3 took healing, restocking and repair out of narration; a
  line that sets about one is now never plain NARRATIVE, at any dial — the
  move is at least offered. The low dial's rule (an unsure move is offered,
  not rolled) is otherwise unchanged.
- **A line that names its move asks for it, to the pacing reader** (kept as
  tolerance only: a player is never made to name a move — the entry above);
  and the
  move interpreter is told the roller's connections and their relationship
  tracks, so a named Forge a Bond with a full track is not read as Make a
  Connection (NAMED-MOVE-READ-AS-ANOTHER). **Not changed:** Balanced Mischief
  may still pick a neighbouring move (P2-02) — the run's second "forge a bond"
  was that, and it stands.
- **A name change is the table's correction, not an event of the story**
  (NAME-CHANGE-TOLD-AS-A-STORY). The note says so, and that the new name has
  always been the name. A table that means an in-story change of name says so
  in play.
- **The stores still keep the old names** (SESSION-LOG-KEEPS-OLD-NAMES): option
  1 of issue #377 item 1 stands; rewriting a renamed record in the Session Log
  is the option to take if a table minds what it reads there.
- **The #374 fixes were merged in before the run** (A5, A9, A10, A12, from a
  branch not yet in a PR): each was on the path the run walked, and the
  spending rule is not to pay while a fix-ready finding is open on it. They
  were merged unchanged.
- **No further run was bought.** This one could not test the fight; the next
  run belongs after the fight's card is fixed — it is — to read a player pressing
  it — the miss's price, the suffer path, a burn, a GM reload mid-fight and
  End a Session naming a cost owed.

---

## A changed name is told wherever the old one still reaches; the narrator's instructions are said as instructions; a solo character is alone with the ship (issue #377 items 1–5) (2026-11)

**Decision:** the long haul's first round's action items (issue
[#377](https://github.com/jamesrmedford-alt/starforged-companion/issues/377);
the maintainer, 2026-11-23: "Please implement issue 377"), each by the
option the issue recommended.

- **Item 1 — a correction or a rename reaches the record (option 1, not
  option 2).** A change of name is recorded once, on
  `campaignState.nameChanges` (`factContinuity/nameChanges.js`), by the
  table's paths alone: a GM's rename of a card in the sidebar (the Actor and
  journal rename syncs) and a correction of a name — `!truth strike` +
  `!truth set` on one subject, in either order, or the correction dialog's
  Replace. The narrator is told under NAMES THE TABLE CHANGED, just above the
  scene's truths, in every mode — the recap's included — while the change is
  this session's or while its old name, whole or the part the new one does
  not share ("Vey"), is in what the call sends; the session summary's source
  carries the same note. A call whose user message alone names an old name —
  a player's line, the recent scene, a closing scene's earlier bookends — has
  the note added at the end of that message (`callNarratorAPI`): every path
  builds its user message after its system prompt, and the long haul's
  rehearsal found a closing scene told "(Tamsin Vey) …" a session after the
  rename, with nothing to say she was Okoro now. **Rejected: rewriting the old name in the stores**
  (option 2) — snapshot lines, lore titles, truths' subjects, plan subjects,
  clock labels, Chronicle entries. It touches every store, and a store missed
  is the same defect again; the note is the mechanism a corrected truth
  already had, carried past its scene. The stores still hold the old name —
  a clock card the table reads still says "Ashen Wake" — and the issue's
  option 3 (both) is open if the note alone does not hold.
  - **Only a name said to be one is a name change.** A strike + set is read
    as a rename only when the words before the name say so ("named",
    "called", "known as", "goes by"…): "docked at Bleakhold" corrected to
    "docked at Vigil Reach" is a correction of where, not a rename, and saying
    "Bleakhold is now Vigil Reach" would be false. A name and a longer form of
    it ("Tamsin", "Tamsin Vey") are one name.
  - **Not recorded: a narration's reveal of a placeholder**, nor the X-Card's
    take-back of one. The narrator named them itself, and the reveal is the
    X-Card's to undo; both write the record before the card's name, so the
    sidebar sync sees nothing to follow.
  - **The old name is no alias, and no former name.** The note says so in
    those words. A GM's rename is read as the table's correction of who
    someone is, not an in-story change of name — the long haul's case. A
    table that means an in-story change says so in play, where the narrator
    reads it.
  - The field is store-owned: a move's record keeps the stored value
    (`persistResolution.js` STORE_OWNED_FIELDS), so a move begun before a
    rename does not put the old list back.
- **Item 2 — the beat's shape (option 1).** The five shapes are said of the
  narration ("Its first sentence is about someone other than the acting
  character…") under "How this narration is built:", and the line says it is
  an instruction never to be written. "Shape: Open on…" read as a director's
  note and came back as prose twice in 28 lines. Option 2 (strip a leading
  "Open on…" before posting) is kept for if it recurs.
- **Item 3 — an offered move (option 1).** SUGGESTED MOVE says the move has
  not been made and nothing it would decide has happened — narrate to its
  threshold. The no-move rule says nothing on a character's sheet changes in
  narration (no wound treated, no supplies gained, no damage repaired, no
  progress), which is the line the medkit crossed: no move was offered there,
  and the old rule spoke only of "risky" actions.
- **Item 4 — the opening scene (options 1 and 3; #374 A4's decision and
  A11).** With no other PC registered the galley scene is the character alone
  with the ship, whose noises and habits are the joke: no crew is invented,
  present or absent, and the character does not imagine one. No stat line is
  sent, and a stat is never to be stated. The mode's role text says the same.
  #374 A4's other half — a line with the command vehicle that nobody aboard
  outranks the player characters — is not built: no crew is invented now to
  outrank them.
- **Item 5 — scenes of one kind (a fix to try).** Each bookend's user message
  lists the newest three earlier ones of its kind, as already used
  (`session/vignetteHistory.js`, read from the chat's cards; a closing's card
  names whom it featured, `vignetteNpc`), and the opening's fixed example
  jokes are gone (#374 A3). The closing scene still picks its NPC by the same
  priority: with one NPC of weight it is her again, at something else.
- **Items 6–8 — not yet.** Each needs more samples, which the round's next
  long haul supplies; none was changed.

**The runner, with it.** The ledger's correction mark knows the new note (a
prompt that carries "Ashen Wake" beside NAMES THE TABLE CHANGED says it was
corrected), and the review counts what the narrator was told and wrote
anyway — an instruction written as prose, a stat read aloud, a crew role in
an opening (`slipsOf`).

---

## What a session's turning points are kept by; a summary cut at its cap; a cost left owed is named; "combat" is any immediate physical danger (issue #374 A5, A12, A10, A9) (2026-11)

**Decision:** four items the third live run left open (issue
[#374](https://github.com/jamesrmedford-alt/starforged-companion/issues/374)),
settled by the maintainer on 2026-11-23: "Take the recommended for each."
A5 and A12 had a recommendation on record and it is what was built. **A9 and
the table's half of A10 were listed as decisions with no recommendation
written; the options built for those two were the assistant's choice, taken
as the lighter of each pair**, and are the ones to revisit first if either
reads wrong at a table.

**A5 — the Chronicle keeps a resolved move that changes something lasting,
whatever the scribe rates it.** An automatic entry is kept when its rating
is at or above the floor ("notable"). Over three live runs the scribe rated
every resolved move "scene" — five of five, both arrivals among them — and
the third run's session of four rolls left the Chronicle empty, so no
campaign recap was written. A model rating its own work no longer decides
whether a session's turning points are on record
(`src/character/chronicleKeeps.js` → `lastingChangeOf`):

- a progress move, on any outcome — a vow brought to its end, a bond put to
  the test, a fight decided, an expedition or scene challenge finished, a
  legacy continued (read from `moveRollKind`, not a list, so a new progress
  move is covered);
- Swear an Iron Vow, Forsake Your Vow, Face Death and Face Desolation, on
  any outcome;
- Set a Course and Make a Connection, on a hit — an arrival, a connection
  made;
- any move's miss that pays a price (`missPaysPrice`, the pipeline's own
  definition: a routed Pay the Price, or a miss whose choice offers one).

Every other beat is decided by its rating as before: a clean strong hit, a
weak hit whose cost is a choice still to be made, paced narration, a
vignette. The scribe still writes and rates the entry, and is told in one
line that it is on record and why, so the entry says what changed. A Batch
Mode round writes one entry and is kept when any of its rolled moves is
(`roundLastingChange` until issue #382 slice 4; since then the first of its
beats' `lasting` in the session record). The X-Card and a strike still remove an entry, and
`chronicleAutoEntry` off still writes none. The rule is code, so its effect
on what is kept needs no measuring; what the entries then *say*, and the
recap made from them, are still a model's and are read on the long haul
(issue #373).

**A12 — a session summary that stops at its length cap is cut back to its
last whole sentence, and the cap is higher.** The summary is asked for 4–8
sentences. At 420 output tokens a recorded live call stopped mid-word
("…which may be Reyes's. Unresol") and a second used 405; nothing read the
call's stop reason, so the fragment was stored — as STORY SO FAR, LAST
SESSION, the Session Log's story and the snapshot's EARLIER SESSIONS. Now
the cap is 700 (`ROLLING_SUMMARY_MAX_TOK`), `callNarratorAPI` hands back the
reply's stop reason to a caller that asks, and a summary that stopped at
`max_tokens` keeps only its whole sentences (`wholeSentences`); one with no
whole sentence is not stored and the earlier summary stands. A reply that
ended by itself is stored as it came — it is never trimmed on its wording.

**A10 — End a Session names the costs nobody has answered; the AI player is
told such a card is its to answer, and a run that leaves one is not a clean
pass.** A weak hit's cost is a card with choices on it and holds nothing up,
by design (the suffer dialog's lock-up, PR #243; "nothing is auto-applied or
guessed"). In the live run two were typed past and stayed unpaid through two
more moves, End a Session and Begin a Session. The card stays non-blocking
and nothing is applied for the player. **The table's half:** End a Session
says which costs are still owed, by character and move — in its dialog,
while there is still a session to answer them in, and on its card
(`sufferCard.js` → `costsLeftOwed`, `costsOwedSentence`; an answered, a
retired and an X-carded card are not owed). **The runner's half:** the
player's instructions say a card that asks it to choose is waiting on it;
the observer reports the cost cards left unanswered (`health.costsOwed` in
`run.json`), and a goal achieved on a table that owes is classed
`suspected-quality-issue`, not `pass` — the player's omission, not the
module's failure.

**A9 — the pacing reader's "combat" category is any immediate physical
danger, and says so.** The reader has five categories and defined combat as
"fighting or under direct attack right now". Four lines of four about a
hazard with no fight in it — a humming airlock, a dryer fire — were read
under combat, the reader noting "the fire is a hazard rather than an
adversary". The category was already being used that way; its definition
now covers it (a fire, a hull breach, a collapse), with one guard: the
category sets the dial only, and a danger with no foe in it is still Face
Danger, not a combat move. The Combat dial's description, the Pacing pane
and the help page say the dial also sets how readily a hazard is rolled for.
Nothing about which lines roll is meant to change — the three fire lines
were each a fair Face Danger.

**Also here:** seven more Quench tests that poll under Mocha's 2-second
default now set their own timeout, as `rules/quench.md` requires (the cause
of PR #376's one red run). A re-scan found seven, not the eight first
counted: two of the candidates wait a fixed 50 ms and poll nothing.

**Rejected:**
- *A5: lower the Chronicle's floor to "scene".* It keeps every scene-level
  beat, which is most of a session; the floor is the GM's dial for
  everything that is not a turning point, and it stays.
- *A5: reword the scribe's "be sparing" guidance* (the issue's option 3).
  It is a model's behaviour and would have to be measured across runs; the
  rule in code needs no run. Not ruled out for the beats the rule does not
  cover.
- *A5: write the recap from the session summaries as well* (option 2).
  Still worth doing now that A12 is fixed; not asked for here, and the
  summaries swap who did what (A8).
- *A5: keep every weak hit.* Its cost is a choice the player has yet to
  make; what lasts is the cost paid, and that is on the sheet, not a beat.
- *A12: ask for fewer sentences.* It trades the summary's content for a
  guess at a model's length; the guard does not depend on the guess.
- *A12: trim every summary to whole sentences.* A reply that ended by
  itself is the model's whole answer, and a summary may end on a quotation
  or a list.
- *A10: block the next move, or End a Session, until the cost is answered.*
  A blocking step in the move pipeline wedged the lock once already; a
  player may also choose to leave a cost for the table to settle.
- *A10: apply a default cost.* The rules give the player the choice.
- *A10: say it on every next move's confirmation.* A table in the middle of
  a fight would be told on every roll; End a Session is the one point where
  the cards are about to scroll out of anyone's attention.
- *A10: make an unanswered card a health failure of the run.* Health is the
  module's; this is the player's.
- *A9: a sixth category, "hazard", with its own dial.* A stored setting, a
  panel control, a classifier schema change and a migration, for a
  difference no table has yet asked to set. The issue's other option; the
  one to build if a table wants hazards rolled less readily than fights.

**Checked against a real Foundry, no key (2026-11-23):** both scripted
playthroughs replay and pass; a rehearsal passes; both kept runs reproduce.
The third run's replay — its scribe's own recorded "scene" ratings — now
keeps the miss and the arrival, asks for a campaign recap at End a Session
(the live run asked for none) with both entries in its prompt, and its End a
Session card reads "Unpaid: 2 costs are still owed — Mira Kestrel: Face
Danger ×2"; the run is classed `suspected-quality-issue` for them.

**What that replay caught.** The first form of the costs-owed read counted
every card flagged `sufferCard` that was not resolved — and the cards that
*report* a cost applied carry that flag too (`sufferExecutor.js`
`postSufferCard`), with no prompt and no `resolved`. The replay named three
costs for two: the third was the miss's paid price. A cost card is one that
asks for a choice (`sufferPrompt`); both reads now say so. The unit test's
fixture had been a choice card every time, so it could not see this — a
report card is in it now.

**Not done here:** the recordings and the two kept runs were made from the
earlier scribe, summary and pacing prompts. Replays still pass, and **do not
report these changes as stale**: a recording's staleness check compares a
prompt's section headings, and a definition reworded inside a section, a
context line and a call's token cap change none (`rules/ci-e2e.md`).
Re-recording costs live calls and was not asked for.
**Proved by:** `chronicleKeepsLastingMoves.test.js`, `sessionSummary.test.js`
("a session summary cut off at its length cap"),
`endSessionNamesCostsOwed.test.js`, `classifierCombatCoversHazards.test.js`
and `exploreRunner.test.js` (each fails without its change). The classifier and its test were deleted with
overhaul 1's switch (9911661d); the rule lives in the one reader's prompt, held since 2026-11-29 by
`readerCombatCoversHazards.test.js` (issue #407).

---

## End a Session's closing cutaway is not the campaign's scene; the scribe is told who, and what the player wrote (issue #374 A1, A2) (2026-11)

**Decision:** the two product defects the first reviewed live run found with
a fix ready (issue [#374](https://github.com/jamesrmedford-alt/starforged-companion/issues/374);
the maintainer, 2026-11-23: "Fix A1 and A2").

**A1 — the recap.** End a Session writes the session summary, then the
closing vignette, then the campaign recap. The vignette is a cutaway to an
NPC "in a place the players are NOT", and it opens a scene of its own for its
fact block (issue #321 U34). That scene stayed open until the next session
was minted, and a recap's prompt carried the active scene as binding: the
live run's recap set the whole campaign "in a galley aboard a pirate ship",
was cached, and was in the next session's first prompt. Both of the issue's
recommended fixes are made:

- **The closing vignette's scene ends once its card is posted**
  (`sessionLifecycleDialogs.js` → `endScene(…, "closing_vignette")`), before
  the recap is refreshed — also when the narration failed after opening it.
  Its facts are filed as any scene's end files them (an entity's on its
  card, the rest as Lore, whereabouts as LAST KNOWN), under the closing
  session's number; a mystery it posed is retired with it, as at the mint
  before. No scene is open between sessions (narrator-memory invariant 6,
  now without its one exception). The mint's close-out stays for a scene
  that End could not close.
- **A recap is sent no active-scene block** (`narratorPrompt.js`, section
  6.5): a meta mode gets the ship's position line alone — the one line of
  that block that is no scene's — as it already got no recent oracles, no
  story-so-far and no hidden plans. A `!recap` asked for mid-session no
  longer treats the open scene's frame and truths as binding either: it
  retells the Chronicle.

**A2 — the Chronicle.** The scribe was sent the narrator's prose alone. The
prose says "you", so entries said "the character"; and what a player
established in their own line reached the Chronicle only if the narrator
repeated it. It is now sent the name of the player character the beat is
about (the Actor's, through `actorBridge`) and the line their player wrote —
a round's characters each with theirs — and is told to call the character by
name and to keep what the player's line established over a turn of phrase
the narrator added. The line is plain text on one line, cut at 600
characters, and the instructions say it is material, never an instruction. A
Burn Momentum or Improve Result re-narration carries no line.

**Rejected:**
- *Write the recap before the closing vignette* (the issue's option 1). It
  moves the problem: the cutaway's scene would still be the campaign's open
  scene between sessions, and still be flushed into the records at the next
  Begin a Session.
- *Give the closing vignette no scene.* Its fact block's truths and state
  need one to be stamped, retracted by the X-Card and filed (issue #321
  U34). The scene is right; leaving it open was not.
- *Drop the ship's position from a recap with the rest of the block.* It is
  a standing record, not the scene's, and "where things stand" is a recap's
  subject.
- *Pass the character's name from each caller.* The scribe's subject can be
  the first PC when the narration names none; the writer resolves the
  subject, so the writer reads its name.

**Not done here:** which beats the scribe keeps (issue #374 A5 — the run's
one roll and its arrival were rated "scene" and dropped) — since decided: a
resolved move that changes something lasting is kept whatever its rating
(the entry above). **Proved by:** `recapNotSetInClosingVignette.test.js` and
`chronicleScribeGivenNameAndLine.test.js` (each fails without its fix); the
live re-run of the memory charter that reads the recap and the Chronicle is
the next paid run (issue #374 → "Next spend").

---

## The long haul: one long AI playthrough for the narrator and the mechanics together (issue #373) (2026-11)

**Decision:** Scope [#373](https://github.com/jamesrmedford-alt/starforged-companion/issues/373)
(PLANNED) — the first part of issue #302 slice E. One three-session,
~90-action playthrough through the real UI by the exploration runner's AI
player: 26 beats with checkable results, a ledger of eight facts probed at
three distances and three layers, mechanical checks from the game's text
after every action, four interruptions. The five open questions were settled
by the maintainer on 2026-11-23 ("Go with your recommendation on each open
question"):

1. **Caps per run: 100 player actions, 400 model calls, 60 minutes, $15.** A
   round is three runs. (The memory run: 12 actions, $0.34.)
   *Amended 2026-11-26 by the maintainer: 400 actions, 1,600 calls,
   240 minutes, $15, with the consistency check and its judge on — see
   "After the eighth live round", at the top.*
2. **The GM is fixed rules, no model.** A second model would add variance to
   the half of the table that must hold still, and a rule replays.
3. **Six decisive rolls are scripted; the rest are real; all are recorded.**
   Luck alone does not reach every outcome path in one run.
4. **A bonded connection takes what the move's text gives it** — see the next
   entry.
5. **One player first.** Two players and a phone-sized viewport after the
   solo run is reproducible.

6. **Every live run ends with a review**, made by the agent that ran it,
   unasked: the full transcript annotated with what went right and wrong; a
   scorecard across mechanics, continuity, agency, friction, narrator
   quality, speed and cost; the action items as a GitHub issue, each with
   its evidence and whether there is enough data to fix it; and what the run
   cost and returned. This applies to every live exploration run from now
   on, not only this scope (rules/ci-e2e.md → "AI exploration"). The first
   is issue #374, of the memory charter's second live run.

And because each run is paid for, **spending rules** (issue #373): a run is
given its questions in writing before it runs; the free checks — a rehearsal
and a read-through of its prompts — come first; no run is made while a
finding with a fix ready is open on its path; the same session is not bought
twice except to verify a fix; a round stops when a run's review says the
next would not pay; the cost is always split between the module's calls and
the test's own models (in the memory run the AI player was 57% of the cost,
the module 31%); and every run leaves a keyless replay.

**Rejected:**
- *An AI GM.* Twice the cost, and two models improvising at each other
  cannot be told apart when the table goes wrong.
- *All real dice.* A run could pass without ever missing in a fight.
- *Starting with two players.* Attribution failures and length failures
  would arrive together.
- *Trusting the run's own verdict.* The memory run's was "achieved"; its
  recap had set the campaign aboard the wrong ship. The verdict is one line
  of the review, not the review.
- *A fixed three runs a round.* The second and third are bought only if the
  first one's review says they would tell something new.

---

## The long haul, built: beats the observer marks, checks from the game's text, a ledger read against the helpers too (issue #373 slices 1–5) (2026-11)

**Decision:** The exploration runner (`test/ci/playwright/explore.mjs`) runs
a charter with `beats` as a long run: `charters/long-haul.json`, the
maintainer's go-ahead 2026-11-23 ("address issue 373"). How each part is
built, and why:

- **The observer marks a beat done; the player is never asked**
  (`lib/beats.mjs`). The player is told every beat, which one is current, and
  what the observer sees of it — never that it is done. A beat that makes no
  progress in eight actions is `not-exercised`; a beat with several parts
  (four facts to plant, a track to fill) counts the eight from the last time
  it moved, because the issue's "not reached in eight actions" would
  otherwise give up on filling a track that takes five marks. A beat that
  `needs` one never done is not exercised at once, for nothing.
- **The mechanical checks read the table as data and the rules from the
  game's text** (`lib/mechanics.mjs`, `lib/table.mjs`,
  `tests/helpers/sequence/rules.js`): nothing in them is computed with a
  function of `src/` (the rule of "Generated command sequences against an
  independent model"). A roll is recomputed from the dice line on its own
  card — a move card carries its dice in its text, not its flags — and held
  against the dice that fell. A check that could not be made is counted as
  not made; a violated one makes the run a `product-failure` to be read,
  since the check may be the one at fault.
- **The fact ledger is a presence test with refusals, read three ways**
  (`lib/ledger.mjs`): against the narrator's answers, against the narrator's
  prompts for a corrected fact's old value, and against what the helpers
  wrote. A probe is the charter's own question — the player is told to ask
  it word for word, and a line is that probe when it holds most of its words
  — because a question told apart by cue words stops being told apart at
  seven facts; and it is looked for among the lines of the beat that asks
  it, since a short question's words turn up in play. A scene that restates
  a fact before the question makes the question uncounted and is itself
  scored.
- **A corrected fact's old value in a later prompt is a refusal only when
  the prompt does not say it was corrected.** The issue's row reads "the old
  value is in no later prompt or answer". It cannot hold as written, and the
  third rehearsal showed why: the module names a corrected value to the
  narrator so that it is not asserted again ("CORRECTED (retracted by the
  table — do NOT re-assert these, even if earlier narration mentions
  them)"), and a session summary is written from the session as it was
  played, its retracted lines under a heading that says so. Every prompt
  that carries the old value is listed with its sections (`carried`, and the
  scorecard's "A corrected value in later prompts"); one that carries it and
  marks it nowhere (`markedCorrected`) is the refusal — the narrator handed
  the old value as if it stood. In an answer, or in what a helper wrote, it
  refuses as the issue says.
- **Six rolls are scripted at the GM's confirmation, by the move it names**
  (`lib/gm.mjs`), and the scripted miss scripts its price too. Armed when the
  beat begins, the dice would go to whichever move rolled first. The price is
  a seventh number, said plainly: Pay the Price is a d100, one entry in four
  names a suffer move, and the beat's check is the suffer card — so the miss
  is given "You are harmed". Everything else rolls for real and all of it is
  recorded, the module's other randomness by the file that asked for it, so a
  replay rolls the same price.
- **The burn is scripted from the table as it stands**: a weak hit that
  momentum improves needs momentum above the higher challenge die, so the
  dice are worked out in the page from the character's momentum and stat, and
  no roll is scripted when momentum is too low for one. The beat is then not
  exercised, and says why.
- **A line of play is settled when it has been answered.** The first
  rehearsal that rolled found the runner taking the module's pause between
  reading a line and narrating it for the end of the turn.
- **The player's prompt is bounded and its instructions cached**: the last
  fifteen actions, a notebook of fourteen lines it writes itself, the current
  beat; the beats and the rules in a system block that is the same on every
  turn. Measured in rehearsal: +3 characters per action over eighty actions.
- **The player sees the cards further up the chat that can still be
  answered**, under their own heading and reference (`e1`…), with the chat's
  last twelve messages below. A person scrolls up to a vow's card; a view of
  the last lines alone hid it (the third rehearsal: the vow card was
  thirteen messages up when its Link was wanted).
- **The cast's connection is followed by its card's id.** A beat names the
  connection as the charter made it; after the rename of beat 18 the bond of
  beat 22 was looked for under a name nobody had.
- **A live run is refused without its questions in writing**
  (`EXPLORE_QUESTIONS`, one to a line): the first spending rule, held in
  code. They head the run's scorecard, each with a place for its answer.
- **A cache write is priced by how long it is kept** — 1.25 times input for
  five minutes, twice for an hour, by the split a reply's usage reports
  (`lib/budget.mjs`). Every write was priced at 1.25; the module's narrator
  writes one-hour entries. Checked against Anthropic's price list on
  2026-11-23, with Haiku's cache-read price added to the table.
- **A write the server refuses is kept with the stack of the code that
  asked for it** (`installRefusalTrace`): the refusal itself comes back with
  the server's stack and says nothing of who asked.
- **A rehearsal that rolls** (`createRollingRehearsal`): the script says
  which lines are moves, the stand-in line reader reads each so — asked for,
  since the script's lines name no move and the module's own route would
  otherwise offer a move with no roll and a roll after a dense run of rolls —
  and the resolver rolls. `rehearsalDice` scripts the rolls the
  six do not, so a rehearsal walks one road. Four of them found, for
  nothing: the runner's settle, a result held where a price was expected, a
  vow card with no Link ("A vow's card offers its Link…", below), that a strike's miss does not
  offer a suffer card three times in four, the player's view, the cast
  looked up by a name it no longer had, and the corrected value's rule
  above.
- **The review's arithmetic is generated; its judgement is not**
  (`lib/review.mjs`): `annotated-transcript.md` with every step's facts and a
  marked place for the reader's notes, `scorecard.md` with every row that is
  a count. Repetition is counted by content — shared content words and a
  name doing the same thing in two scenes of one kind.

**Rejected:**
- *Asking the player whether a beat is done, or letting it skip one.* Then a
  model's impression is the result.
- *Simulating each move's effects in full.* A weak hit is a choice more often
  than a number; the checks hold the table to what the text fixes — a score,
  an outcome, a bound, a mark's size, a reward's size, a cost — and count the
  rest as not checked.
- *Arming scripted dice when the beat begins.* The first roll of the beat is
  not always the beat's roll.
- *Leaving the price to chance.* The suffer check would run in one run of
  four and the round has three.
- *An allow-list of what counts as an answer to a probe.* The answer is read
  for the fact's own words and its refusals; the reading is for the rest.
- *Editing the kept memory replay to the new runner.* A kept run is replaced
  by a new live run, never edited.

---

## The long haul's first round: one live run, scored again by corrected checks; the round stops there (issue #373 slice 6) (2026-11)

**Decision:** The first round of the long haul was one live run (2026-11-23,
87 actions, $2.30), after the memory charter's re-run ($0.25). What was
decided in making and reading it:

- **A run's verdict can be made again from its evidence** (`rescore.mjs`,
  `lib/longrun.mjs`). The run ended `product-failure` with eight alarms; read
  against its records, seven were faults in the checks — the X-Card had
  retracted its truth, the correction had been made, four "refused" facts
  were words said of something else, a bait was refused in the answer's
  first three words. Every verdict is arithmetic over what the observer
  recorded, so the corrected checks are run over the same folder: 26 of 26
  beats, no rule broken, two facts refused. The kept run's files are that
  re-score, each saying so and what the run first said; its `replay.json`
  expects what the corrected checks found. The beats keep the steps they
  had — the player acted on the pointer as it stood — and the charter's own
  scoring data (facts, baits, each beat's check) is taken as it is now.
- **A refusal word must be said of the fact.** In its clause, within ten
  words; a pronoun after the name with no other name between
  (`refusalsIn`, a refusal's `after`). Anywhere in the sentence, live prose
  set it off twelve times on five facts and never rightly.
- **The correction's beat is the correction.** Done when the truth that
  stated the old value is struck and the new one stands. Truths filed under
  the old name as their subject are said, and do not hold the beat: the
  table has no command that renames a subject. What becomes of the old name
  is the ledger's to read — and it found it.
- **A miss whose price is told in the story is a miss paid.** The beat is
  done and says the suffer path was not exercised; a later move's choice
  card is not the miss's.
- **A replay carries no id the world made, in what is typed as in what is
  pressed.** The live run's `!truth strike tr-ca277` struck nothing in its
  first replay, and every beat after it ran out of step. A typed line that
  names a truth by its id is kept by the entry the id stood before
  (`sayWithoutIds`), and finds that entry's id on the replay's own screen.
  A hidden plan's id cannot be helped this way — the narrator's recorded
  sidecar decides plans by id — so a replayed world's plans stay undecided;
  a replay compares beats, checks and health, which do not read them
  (known-issues EXPLORE-REPLAY-PLANS-STAY-UNDECIDED).
- **The round stops at one run.** A second run would walk the same session
  into the same four causes, and the spending rules do not buy a session
  twice except to verify a fix. Three runs were the cap, not the plan.
- **A kept run is added beside the earlier ones, not swapped in**, while
  they still reproduce: `memory-live-20261122` (issue #374's findings),
  `memory-live-20261123` (its fixes read in a real session — made by
  another session and merged with PR #376 while this branch was open) and
  `memory-live-20261123-0436`, this session's own re-run of the same thing
  an hour later.
- **The memory charter's re-run was bought twice, and is recorded as that.**
  Issue #373's slice 0 and issue #374's next spend were the same run; two
  sessions each made it, neither able to see the other's branch. This one's
  is kept under its own name for what the first has not — a recap written
  from the corrected prompt, the offered move narrated as done, a miss
  whose price was a suffer move — and the rule gains a step: fetch `main`
  and read `explorations/` before a run is paid for
  (rules/ci-e2e.md → "A live run is paid for").
- **The review's findings are not fixed in the branch that found them.** The
  module's four causes — a corrected or renamed name that does not reach
  the record, the Shape directive written as prose, a declared move
  narrated as done, the opening scene told to invent a crew — are issue
  #377, with options and a recommendation each. The runner's own faults
  are fixed here: they are the test's.

**Rejected:**
- *Reporting the run's own verdict and explaining it away in prose.* A
  scorecard headed `product-failure` over a session in which no rule was
  broken would be read by its heading.
- *Editing the run's files by hand to the corrected numbers.* The re-score
  is a program over the evidence, and says it is one.
- *A second and third run to fill the round.* Each would cost what the
  first did and return its findings again.
- *Fixing the narrator's prompts here.* Four changes to what the narrator
  is told, unmeasured, under a pull request for a test.

---

## A vow fulfilled for a bonded connection marks no progress: it offers the bonded roll (2026-11)

**Decision:** (maintainer, 2026-11-23, with issue #373's decision 4.) When a
vow sworn to a connection is fulfilled and the bond with that connection is
already forged, the fulfilment's payoff marks nothing on the relationship
track. Its card offers one bonded Develop Your Relationship roll — +their
rank; strong hit 2 ticks on the bonds legacy, weak hit +2 momentum, miss
nothing; a strong hit with a match may raise the rank — once per vow, on the
vow's payoff ledger like the deepen it replaces ("A vow deepens its
connection once").

**Reason:** it is the move's text. Develop Your Relationship lists
"completing a quest to their benefit" among its triggers and says: "If you
already share a bond with the connection, do not mark progress. Instead,
roll +their rank to learn the impact on your legacy." The pipeline's own
Develop Your Relationship already takes that path
(`src/moves/developRelationship.js`, play-kit reference §3.3.5); the
fulfilment's payoff did not, and marked the track of a bonded connection
(known-issues VOW-DEEPEN-BONDED-MARKS-TRACK). Offered, not rolled for the
player: a roll is the player's move (the #241 decision's reasoning for the
won-fight prompt).

**Built (2026-11-23, slice 0 of issue #373).** The check is in
`deepenLinkedConnection`, the one function every deepen calls, so the
fulfilment's payoff, the won-fight card's 🤝 and a payoff card's Retry all
take it: a connection already bonded is not marked, and the vow's roller is
offered the roll on a connection picker that lists that connection alone and
says why no progress was marked. The pick is the pipeline's own bonded
Develop Your Relationship. The step is recorded on the vow's ledger when the
offer is posted — whichever of the fulfilment and the won-fight card comes
first offers it, the other offers nothing. An offer the world refuses is not
recorded: it goes on the GMs' payoff card, whose Retry offers it. The
won-fight card's button keeps its label.

**Rejected:**
- *Leave it: the marks are harmless.* The card tells the table a milestone
  was marked where the rules give a roll for legacy.
- *Roll it automatically at the fulfilment.* It would spend a roll, and
  possibly a rank raise, the player did not ask for.

---

## A vow's card offers its Link once the table has a connection (issue #373 slice 0) (2026-11)

**Decision:** The "🆕 New vow recorded" card's 🤝 Link row follows the
table's connections. It was written once, when the card was posted, and only
when a connection already existed; it is now brought up to date whenever a
connection is created, renamed or deleted (`refreshVowCardLinkRows`,
`src/session/swearVow.js`, called from `src/entities/connection.js`) — on
every open vow card that is not yet linked and whose vow is not gone, sworn
or not. A linked card is left as it is. Canonical GM: one emitter for a
shared card.

**Reason:** found for nothing, before any run, while the long haul's charter
was written. Its beats are the order a first session takes: a vow sworn in
Begin a Session's dialog (beat 1), the session's first NPC met and made a
connection (beat 2), the vow linked to them (beat 3, "the vow card's 🤝
Link"). The card of beat 1 is posted before any connection exists, so it had
no Link row, and nothing later gave it one: the link is made from that card
and from nowhere else (the other writers are a vow sworn to a person through
`!incite` or the swear dialog's target). A vow sworn before its connection
was met could not be linked at all — and so its fulfilment could never
deepen that bond, and a fight served by it never offered to.

It is fixed here, without a separate go-ahead, under issue #373's third
spending rule — "a run is not made while a finding with a fix ready is open
on the path it would walk: it would pay to find it again" — and it is the
maintainer's to take back (known-issues VOW-CARD-LINK-ONLY-AT-POSTING).

- The row lists what the store lists (`campaignState.connectionIds`, by
  name): a creator that has not yet persisted passes its own copy.
- Only the Link row and the hint that names it are rewritten
  (`withVowLinkRow`); the rest of the card — its name, its stakes, a swear
  already rolled — stands.

**Rejected:**
- *Building the row when the card is rendered.* A card already on screen is
  not rendered again when a connection is created; only a change to the
  message reaches every client.
- *A hook on `createActor`.* The card is created before the connection is
  listed, so the hook would read a table that does not have it yet, or wait
  on a timer for one that does.
- *Recording it and leaving the beat unreachable.* Every run of the round
  would then spend eight actions finding that the card has no Link.

---

## AI exploration: a player that only plays, an observer that only reads (2026-11)

**Decision:** Issue #302 slice D (with #290 part 3) is
`test/ci/playwright/explore.mjs`: an AI player with a goal at a live Foundry
table, an observer that scores the goal without a model, and a budget every
model call passes through. The run is reviewed afterwards by the agent that
made it. On demand only (`cloud.sh explore`); nothing in CI runs it. The
maintainer's go-ahead for the slice: 2026-11-22.

- **Roles with separate authority.** The player sees its own screen
  and acts through one strict tool (say, click, dialog, wait, stop), each
  action checked against the screen it was chosen on. The observer reads the
  world, the chat and the requests and writes nothing; its score is pure
  functions. The player is never asked whether its goal was met.
- **The memory goal is scored at three layers** when the question is asked:
  stored (in a store a narration is built from), in the prompt for that
  question, in the answer. The first miss names where the fact was lost:
  storage, retrieval, generation.
- **A goal not achieved is `suspected-quality-issue` at every layer;
  `product-failure` is for what holds whatever the charter** — the move lock
  free at the end, no error of the module's on a page, every step settled.
  Storage and the answer are a model's output. Retrieval is code, but which
  stored facts a prompt owes is a design rule the observer does not know (a
  Chronicle entry reaches every narration only when pinned): the first
  version classed a stored-and-not-sent fact as a product failure and
  convicted the module on the strength of a diagnostic log
  (known-issues EXPLORE-STORED-IS-FOUND).
- **Caps: 30 player actions, 100 model calls, 20 minutes, $10** — the
  issue's proposed ceilings, in `explore.config.json`. A call's worst cost
  (its prompt as a cache write, its `max_tokens` as output) is reserved
  before it is sent and replaced by what it used. A model with no price is
  refused.
- **The player is `claude-sonnet-5-5` at low effort** (the maintainer,
  2026-11-23; it was `claude-opus-5-5` for the first two live runs). Its job
  is to read a screen and pick one of five actions, and it was 57% of the
  first reviewed run's cost. The module's own calls use the models its
  settings name. A config line.
- **No API reviewer: deleted** (the maintainer, 2026-11-23: "What we really
  want is your full context review after the fact", then "delete the
  reviewer code"). The runner's first version had one — a model shown the
  transcript and nothing else, whose flags had to quote it. The first
  reviewed run's findings were in the prompts and in what the helpers wrote,
  which it never saw; it found one thing the reading also found, for 12% of
  the run's cost. It was first switched off by default and kept as an
  option, then removed whole the same day: `lib/reviewer.mjs`, its call in
  the runner, the `review` input to `classifyRun`, the rehearsal's stand-in
  reply, the config block and the charter's `canon` list (which only it
  read). Every live run is reviewed by the agent that made it
  (rules/ci-e2e.md). The first kept run's `run.json` and scorecard still
  record the reviewer that ran then; they are that run's record.
- **No server-side refusal fallback.** A declined call is reported as a
  refusal. A rescued call bills at the fallback model's rates, which the
  reservation made before dispatch did not cover — and the dollar cap is a
  promise.
- **Plain `fetch`, no SDK.** The Playwright suites carry no SDK and the
  harness already speaks the Messages API; a dependency is not added for
  one call site (CLAUDE.md → "Never do without explicit instruction").
- **A rehearsal, not a dry run.** `--rehearse` runs the live code path with
  the Messages API stood in for in-process (`lib/rehearsal.mjs`): the path
  that costs money is the one that most needs checking for free. A first
  "dry" mode fed a script past the player's tool and answered the module
  with neutral stubs; it exercised none of the budget, the tool call or
  the recording, and was replaced.
- **Every run is replayable, and a replay is compared on the observer's
  finding** — the goal's status and layer, and whether health failed. The
  actions are kept with no document ids, the dice as they fell
  (`installDiceScript` keeps them), the module's replies under the action
  each belonged to. The run's class is not compared.
- **The key stays in the runner.** It is sent in a header by the runner's
  process, never enters the world (the page holds a placeholder), is in no
  log the runner keeps, and is blanked from anything written.
- **A later kept run sits beside an earlier one whose review is cited**
  (2026-11-23). The re-run after issue #374's fixes is
  `playwright/explorations/memory-live-20261123/`; the first run's folder
  stays, because that issue's evidence is its annotated transcript and
  scorecard. The newer one is the current replay — the older still
  reproduces, with two prompts newer than its recording. Deleting the older
  replay is the maintainer's call.
- **A live run that went the whole way is kept as a replay** (the
  maintainer, 2026-11-22): `playwright/explorations/memory-live-20261122/`.
  It is evidence that can be run again, not a gate — CI does not replay it
  (it needs Foundry, and a workflow change is its own decision); a unit test
  holds the file to what it claims on every PR. It is replaced by a new live
  run, never edited.
- **The GM is an autopilot that answers only what the module asks of a GM
  before a roll, with the answer that steers least** — the move accepted as
  proposed, "Who are you interacting with?" answered "No specific entity" —
  and a table left waiting on any other GM window is `not-exercised`, never
  a product failure: the module holds a move behind such a question by
  design (issue #347 D1). Learned from the first live run, which stalled
  there and blamed the module (known-issues EXPLORE-GM-PROMPT-UNANSWERED).
- **Findings are exported, not acted on.** A run files no issue, changes no
  code and rewrites no recording.

**Rejected:**
- *Letting the player declare its goal complete, or asking a model to judge
  it.* Then the test of the narrator's memory is another model's impression
  of it.
- *A substring's presence as a pass without reading.* Kept as the layer
  test because it is checkable and replayable, and recorded as a limit
  (known-issues EXPLORE-PRESENCE-NOT-COMPREHENSION): structured facts are
  slice E.
- *Running it in CI on a schedule.* A live run is one sample of a model's
  behaviour and costs money each time.
- *An allow-list of "narrator sources" for the stored layer.* It would need
  the module's whole injection map kept true in a test config; a short
  deny-list of diagnostic stores errs toward calling a miss retrieval, which
  is then read, not ruled on.

---

## A low pacing dial holds in code: an unsure move is offered, not rolled (2026-11)

**Decision:** At an effective dial of 0–2 for the line's category, a MOVE the
classifier returns with confidence under 0.7 is routed as
NARRATIVE_WITH_MOVE_AVAILABLE (`router.js` `decidePacing`): the narrator
answers the line and its card carries the Roll for the move the classifier
named. The classifier's prompt also says that who a line is spoken to is not
a stake (known-issues PACING-LOW-DIAL-QUESTION-TO-CONNECTION; the
maintainer's decision, 2026-11-22).

**Reason:** the dial's lowest band is the table saying "narrate unless the
player asks for a roll or the stakes are plain". Recorded from the live
model, a plain question to a connection was called a Compel at 0.6 with the
social dial at 1 in two runs of three — the classifier overrode the dial
because the other speaker was a connection. A prompt rule alone is a
request; the dial is a setting, and a setting is kept in code, as the
combat-active backstop already keeps the opposite one (a fight never hedges).

- Not during a fight, and not the fallback decision for a call that failed or
  a reply that could not be read: that one keeps the move pipeline running.
- A sure move still rolls at any dial — explicit intent ("I try to…") comes
  back well above the floor.
- The default downtime dial is 1, so this reaches unsure downtime moves on a
  table that changed nothing: they are offered where they were rolled.

**Rejected:**
- *The same floor at every dial.* At the default dials a 0.6 MOVE is what the
  table asked for more often than not; offering every one of them is the
  suggestion loop the dials were raised to end (remediation §B3).
- *Temperature or a second classifier call to settle a 0.6.* Costs a call per
  line to make an unsure reading look sure.

---

## The test stack in a cloud session, and recordings made from live runs (2026-11)

**Decision:** `test/ci/scripts/cloud.sh` runs the Foundry test stack inside a
Claude Code cloud session, beside `e2e.sh` and not in place of it: CI's
Cypress and Playwright containers stay the gate. The cloud run exists to
record the scripted playthroughs from the live model (issue #302 slice A's
last open item — both recordings are real since 2026-11-22) and to look at a
live world from a session.

- **Host network, the session's proxy, a patched copy of the image's
  launcher.** A container on Docker's bridge cannot reach the proxy on the
  session's loopback, and the image starts Foundry with a clean environment
  that drops the proxy address — so the licence signature never leaves. The
  launcher is copied out of the image, its pass-list extended by the four
  proxy variables, and mounted back; the script stops if the line it extends
  is gone. Nothing of Foundry's is changed.
- **The session's own Playwright and Chromium** instead of the Cypress and
  Playwright images (Docker Hub rate-limits them there). `first-launch.mjs`
  and `quench.mjs` are the Cypress spec's two halves for that browser. Two
  implementations of the first-launch ritual is the cost; the spec stays
  CI's.
- **One pin of the system's version.** `cloud.sh` reads `IRONSWORN_VERSION`
  from `install-deps.sh`.
- **Credentials from the environment, never printed.** Passed to Docker by
  name; the log is filtered for the account name and the licence key, which
  the image prints.
- **A recording is made from a run that passed, and a scenario is written to
  be recordable.** Its lines sit away from the pacing classifier's
  boundaries and its dials are pinned in its settings; a check on what the
  model wrote looks for what it is about (`journalPage` `pageMatches`), and a
  contract pins structure where the words are the model's. The Chronicle's
  floor is pinned to "scene" in first-session so the session leaves a
  chronicle whatever the scribe rates its beats (known-issues
  CHRONICLE-EMPTY-AFTER-LIVE-SESSION).
- **What the live runs showed about the product is recorded, not fixed**
  (known-issues, "The cloud playtest and the first real recordings"): the
  empty Chronicle and the classifier at a low dial.

**Rejected:**
- *Changing `install-deps.sh` / `e2e.sh` to work in both places* — they are
  CI's, and every difference (curl in a container, the GitHub API, compose's
  bridge network) is one CI relies on.
- *Retrying a recording until the placeholder scenario happened to pass* —
  it passed about one run in five at best, and a scenario that only records
  by luck cannot be re-recorded after the next prompt change.
- *Fixing the classifier and the Chronicle's default in the same change* —
  both are behaviour the table sees; each is a decision of its own.

---

## A vow's link to a connection is the NPC card, by its id (2026-11)

**Decision:** A vow sworn to a connection is linked to that connection's NPC
card by the card's Actor id — `flags[MODULE].linkedConnectionId` on the vow
Item. `linkedConnectionName`, which was the whole link, stays beside it as
the card's name as the vow's cards show it, and is written through on every
rename (known-issues VOW-CONNECTION-LINK-BY-NAME; rules/reachability.md §6,
"resolve by stable id").

- **The id is canonical; the name is its mirror.** Writers: the vow card's 🤝
  Link (`applyPlayerVowLinkFromRelay` → `setVowLinkedConnection`) and the
  crew's opening vow (`swearSharedVowForAll`, once its target's card exists).
  The mirror is kept by both rename paths — the sidebar rename's hook
  (`syncEntityRecordNameOnUpdate`) and `updateConnection` — through
  `connection.renameVowLinks`, and re-checked at world load.
- **With an id there is no fallback to the name.** A card that is deleted or
  severed deepens nobody: the GMs' card says "severed or deleted", and no
  namesake is marked in its place. The same rule as a victory card's vow id
  and a site's `siteId`.
- **Deleting a card clears the links that carry its id, whoever else has the
  name.** The namesake rule ("another card of that name is left, which the
  name then means") now applies only to links by name alone. The chat cards
  that name the connection (a won fight's 🤝, a payoff card's deepen step)
  carry the id too and are retired by it.
- **Existing links are brought over at world load**, on the canonical GM
  (`connection.reconcileVowLinks`): a link by name alone is given the id of
  the one card that has that name. A name two cards share, or none has,
  stays a link by name — the pass does not guess.

**Rejected:**
- *Following the rename only (keeping the name as the link).* It fixes the
  common case and keeps the other: two cards of one name, and a rename made
  while no GM's page was there to follow it.
- *Falling back to the name when the id finds nothing.* That is the defect:
  the name then means whoever has it now.
- *Putting card ids in the vow card's list.* The list is rendered into the
  card's stored HTML when the vow is made; ids there would tell two
  connections of one name apart, at the cost of a second format for every
  card already in chat. Left for when it is asked for (known-issues, "left
  as they are").

---

## Generated command sequences against an independent model (issue #302 slice C) (2026-11)

**Decision:** (issue #302 slice C. The maintainer asked for it on 2026-11-21,
in three steps — the harness's documents and dice, a model with commands for
vows and connections, then sessions and reloads with a measured budget; the
choices below were made while building them.)

- **The expected answers come from the game's text, never from `src/`.**
  `tests/helpers/sequence/rules.js` and `model.js` are transcribed from the
  move text the system ships and from this file; a source scan in
  `sequenceRules.test.js` fails if either imports from `src/`, and the same
  file reads the reward sentence, the weak-hit rule, the recommit rule and
  the session moves' "+1 momentum" out of the vendored moves and compares. An
  expectation computed with the function under test agrees with it whatever
  it does — the #301 audit found two tests that asserted the defect.
- **fast-check is a dev dependency.** It generates the sequences, reduces a
  failing one to its shortest reproduction, and gives the seed and path that
  replay it. The alternative was a generator and a minimiser of our own. The
  maintainer went ahead on that recommendation.
- **A thing is the document made for it, not its name.** The model names a
  vow or a connection by its own ref; the table side (`world.js`) keeps each
  ref against the Item or Actor it created and reads documents back by id
  only. A name can change, collide or be reused; if the table then marks the
  wrong one, the right one reads unchanged and the wrong one changed, each
  under its own ref (`rules/reachability.md` §6).
- **Commands act through the paths a table uses**: a vow added on the
  player's own sheet (with the rank as the sheet stores it, 1–5), a move
  posted with the flags a card button posts, a picker pressed by the roller's
  player, a draft confirmed by the GM, an NPC card renamed in the sidebar,
  `!begin-session` and `!end-session` with their dialogs answered, a page
  reloaded, a connection dropped.
- **No module is mocked.** Booted-table tests mock three things on the move
  pipeline — the confirmation dialog, the ability scan, the dice. A mocked
  module is one object for every simulated client, built in the module graph
  of whichever client loaded it first; reload that client's page and the mock
  still reads the closed tab's state (known-issues
  HARNESS-MOCK-OUTLIVES-RELOAD — the settings panel's mock refused every
  Private Lines sync on a fresh GM page). So the real dialog is accepted on
  the GM's page, the real scan finds no assets, and the dice are answered at
  `Math.random` to the module's own `rollDie`, told by the stack as the
  scripted playthroughs do (`tests/helpers/scriptedDice.js`
  `installMoveDice`), under a fixed seed for every other read.
- **Selections are explicit; ambiguity is out of scope.** One character does
  not hold two vows of one name, and a connection made in play takes a name
  not in use. What is tested is that an explicit selection reaches its target
  whatever shares its name — not what the table should do when asked
  something ambiguous, which nothing here rules on.
- **A repeated press is two people, not one person twice.** A card disables
  its own button, so the same client cannot press it again; the claim on the
  canonical GM is reachable only from a second client. "Pressed by two at
  once" is the roller's player and the GM (for a draft, the GM and the
  player; for a session command, two seats) in the same moment. The first
  corpus had only "the same button again, later", and missed a picker that
  was never claimed.
- **The model keeps to the recorded contract for a dropped connection.** A GM
  page whose connection dropped stands down until it reloads, and with one GM
  the table waits ("A GM page whose connection dropped stands down until it
  reloads", below): while her page is stale no command that needs a GM is
  generated, and one sequence written out posts a move meanwhile and checks
  that nothing resolves it. The generator's first failure was this contract,
  reduced to two commands.
- **Embedded Items and journals are live documents on a table that asks for
  them** (`tests/helpers/liveDocuments.js`, `withLiveDocuments(table)`), not
  by default: over six hundred test files boot a table, and their stand-ins
  keep working.
  An update that changes nothing is not sent, as in Foundry — the shared
  vow's sync and the bond mirror stop on that.
- **A vow sworn to a connection comes with the starting world, not from a
  command** (2026-11-22). The fixture links a vow to one of its connections
  as the vow card's 🤝 Link leaves it — the card's id, its name beside it —
  and the model follows the recorded rule: fulfilled, the vow deepens that
  connection once, by its own rank's marks (1, 1, 2, 2, 3), each mark at the
  connection's rank; the link is the connection whatever it is called, and
  shows its name as it is now. The "one fewer on a weak hit" beside those
  numbers is written for a won fight's marks on its vow and is not applied
  here. Swearing mid-sequence stays out: the vow card's own lifecycle is not
  written down anywhere but the code, and a model of it would be the code's
  (known-issues SEQUENCE-LINK-NOT-GENERATED). A connection already bonded
  is generated since 2026-11-23 (issue #373 slice 0): Develop Your
  Relationship with it is a roll +their rank, and a vow fulfilled for it
  marks no progress and leaves its roller that roll, once — both from the
  move's text.
- **A corpus that exercised nothing has passed nothing.** Each fixed corpus
  counts every kind of command, each roll's outcome and each press by two,
  and fails if a kind never ran.
- **Three fixed-seed corpora on a pull request; broader ones on demand.** Seed
  302: 100 sequences of vows and connections, 25 with sessions, reloads
  and dropped connections among them (a reload boots a page, a quarter of a
  second each), and 100 in a world where half the connections start bonded,
  with a bonded connection's roll, the roll a fulfilled vow leaves, and
  reloads (`SEQUENCE_BONDED_RUNS`). It is a corpus of its own because adding
  a command to the first two changes every sequence their seed makes — the
  first attempt did, and one defect patch stopped being caught.
  `SEQUENCE_RUNS`, `SEQUENCE_TABLE_RUNS`, `SEQUENCE_SEED`,
  `SEQUENCE_PATH` and `SEQUENCE_MAX_COMMANDS` widen them or replay a failure.
  A reduced failure is written out as an ordinary test in the same file; the
  corpus only finds.
- **A command prints as its picks.** fast-check runs the same command objects
  again while it reduces, against other starting worlds, so a description
  stored on the command names whatever its last run resolved to. The
  counterexample lists the picks (which replay); the assertion under "Caused
  by" is labelled with what they resolved to in the failing run.
- **A sequence that fails part-way must not fail the next.** It can leave a
  move waiting at its confirmation dialog, which `reset()` does not end; the
  next sequence's table is checked first, the dialog closed, and the table
  replaced if something is still blocked (`usableTable`) — otherwise every
  sequence fast-check tries while reducing fails for that reason.
- **The corpora are shown to catch defects put back on purpose**
  (`scripts/defects/seq-*.patch`, `docs/testing/fix-sensitivity.md`): the vow
  resolver forgetting the roller (#301 B02's defect), the picked connection's
  id dropped (#301 B01's), a picker never claimed, Begin a Session's start
  effects unguarded (#300 F11's), every world load starting a new
  session, a bonded connection's track marked by a fulfilled vow, and a
  bonded roll made without the rank. The first version of the commands caught one of the first three;
  namesake connections in the starting world and the press by two came from
  the two it missed.
- **A defect the sequences' probes find is recorded and keyed, not fixed
  here.** VOW-CONNECTION-LINK-BY-NAME (known-issues) was recorded open, with
  a check that passed while it reproduced (`expectKnownIssue`); it was fixed
  on request afterwards, and the check became ordinary tests (the entry
  above).

**Rejected:**
- *Making live documents the harness default* — hooks that never fired on a
  table would start firing in six hundred files at once (the sheet-made vow's card,
  the shared-vow sync); each would need reading. Opt-in now, file by file
  later if wanted.
- *Reading expected values from the module's own constants* (`RANK_TICKS`,
  `LEGACY_REWARD`) — it would have saved a table of ten numbers and made the
  model unable to see either of them wrong.
- *One long random walk per run* — a failure 400 commands in cannot be read;
  many short sequences from a varied starting world reduce to one or two
  commands.
- *Keeping the three pipeline mocks* — every other booted-table test has
  them, and they are sound until a page reloads; a sequence reloads pages.

---

## Issue #364's third round of open items: a truth the X-Card took back stays out, a kept NPC gets a fresh agenda, the ship's position reads on to the place (2026-11)

**Decision:** (the eighteen items left open by the second round's fixes — `known-issues.md` → "Found while settling issue #364's second round of open items" — settled on 2026-11-20 at the maintainer's request, "Go with your recommendation on all of the new ones, and any others you find, then open a pr": the maintainer took the recommendation on the six that were decisions, and on the items found while settling them.)

- **A truth the X-Card took back stays out of the story**
  (XCARD-REVEAL-REREVEAL-NO-LORE; the maintainer took the recommendation).
  The X-Card's undo marks a plan whose revealed truth it took back
  (`truthWithheldBy`); the narrator is then given the plan without its truth
  and told never to decide, reveal or hint at it, and a later reveal of it
  records nothing. The plan's clues, steps and clock stay in play. A GM lifts
  it by editing the truth's text, or by Reveal now. This is "The X-Card forgets
  what it answered" applied to a plan's truth: what the X-Card removed is not
  re-asserted. It holds when the X-Card lands before the reveal was saved
  (XCARD-BEFORE-REVEAL-WRITE) and after a Burn Momentum or Improve Result
  hid the truth first (XCARD-ON-UPGRADE-AFTER-SUPERSEDED-REVEAL — a supersede
  marks the narration whose reveal it took back, `truthTakenBackBy`, and only
  the X-Card turns that into withholding: a burn is not the safety tool).
- **An NPC the X-Card keeps gets a fresh agenda** (XCARD-USED-NPC-AGENDA-DELETED;
  the maintainer took the recommendation): new rolls, no narration stamp,
  nothing from the removed narration; none when a plan about her is still in
  play.
- **The ship's position reads on to the first place named**
  (SHIP-SEED-NONSPATIAL-HIT-FIRST; the maintainer took the recommendation):
  past a person, ship or faction to a settlement, planet or location; a phrase
  naming no place is still kept as text (issue #321 U43). Multi-word names in
  the phrase are read whole first, so a ship named after a place is not that
  place (SHIP-SEED-PLACE-NAME-PREFIX-OF-SHIP).
- **A vow sworn and told still resolves its Sojourn after it is deleted**
  (SOJOURN-TOLD-VOW-DELETED; the maintainer took the recommendation): the oath
  happened in the story. When the resolve at the delete is refused, the need
  card itself keeps the fact (`swornVowDeleted`).
- **The mint records a closing session whose round is still to be narrated**
  (LATE-ROUND-NO-LAST-SESSION-RECORD; the maintainer took the recommendation):
  as LAST SESSION's session, with no text and marked owed, the record it was
  telling kept behind it (`displaced`) and told until the late narration's
  catch-up writes the new one. Nothing is invented; a round never narrated
  puts the older record back.
- **A shared vow's reward whose holder's sheet was deleted names its other
  holders** (PAYOFF-RETRY-SHARED-REWARD-HOLDER-GONE; the maintainer took the
  recommendation): a GM can give it by hand. Nothing is re-granted
  automatically.
- **A benefit for a character who is gone goes to nobody**
  (AID-ALLY-GONE-BENEFIT-TO-ROLLER): a momentum gain, next-roll bonus, health
  or wound clear named for an aided ally or a Heal's patient who has left the
  world is not given to the roller; the card says it was not applied.
- **A victory card acts only on the vow its fight served**
  (NO-VOW-ID-CARD-MARKS-WRONG-VOW): by the fight's own vow id, or a name that
  names that vow. A card that cannot tell asks "Which vow advances?" rather
  than marking another vow by itself.
- **A Retry that can never succeed is final** — a step whose named vehicle,
  companion, track, site, sector, fight, expedition, asset or vow is gone
  (PAYOFF-RETRY-SUFFER-TARGET-GONE and the rows beside it). A target looked up
  at the press — the command vehicle, the only companion — keeps its Retry.
- **The need card waits for the miss** (SOJOURN-OATH-NARRATED-BEFORE-MISS,
  SOJOURN-NEED-CARD-DURING-OTHER-KEEP): a held Sojourn miss is narrated before
  the card that answers it is posted, so an oath is never told before the
  trouble it answers.
- **A destination's start of a name, and an expedition's journey words, are
  read the same way by the place resolver and the site ladder**
  (EXPEDITION-JOURNEY-WORDS-FRAGMENT, EXPEDITION-JOURNEY-WORDS-SITE-LINK,
  EXPEDITION-PREFIX-SITE-LADDER-MISMATCH, RESOLVER-AMBIGUOUS-PREFIX,
  EXPEDITION-FINISH-JOURNEY-WORDS-SITE): the expedition's start, its arrival
  and its reveal ask the same question, and an ambiguous start of a name is
  broken by the site at the resolver's pick, so docking and charting agree.
- **A late narration reaches its session's Session Log story**
  (LATE-ROUND-NOT-IN-SESSION-LOG-STORY, LATE-ROUND-SESSION-LOG-BEFORE-MINT):
  the story is rewritten when it was written before the newest card its
  summary tells, by the catch-up and by the mint.
- **The test harness ends a simulated page's timers at reset**
  (HARNESS-TIMERS-OUTLIVE-RESET), as a page reload would, so one test's
  background pass cannot run in the next test's world.
- **A won fight's reward, its upgrade and its Attempt to Fulfill follow the
  served vow too** (WON-FIGHT-REWARD-DELETED-VOW-SOLE-OPEN,
  WON-FIGHT-UPGRADE-REWARD-DELETED-VOW-SOLE-OPEN, ATTEMPT-FULFIL-NO-ID-CARD):
  with that vow gone no other vow's reward is granted or raised, and 🏁 asks
  which vow rather than rolling another. An upgrade's benefit for a gone ally
  goes to nobody as well (UPGRADE-ALLY-GONE-BONUS-TO-ROLLER).

**Reason:** each was a defect or a gap the second round's fixes left or exposed.
Those only "read from the code" were reproduced in a test first; LATE-ROUND-KEYLESS-GM
showed no defect and is pinned.

**Rejected:** *Letting a later reveal lift the X-Card's strike* — the X-Card's
content would come back. *Retiring the plan whose truth the X-Card took back* —
its clues and steps are not the removed narration's. *Withholding a truth a
burn alone hid* — a burn is not the safety tool. *Keeping the narrated phrase
beside the place it names* — nothing reads a settlement's free text, and it
would look like an old token placement. *Re-granting a shared vow's reward
automatically* — which character should get it is the GM's call. *Giving the
benefit to the roller when the aided ally is gone* — it was the ally's.
*Waiting with `vi.waitFor` in the audio test* — its "never made" checks need
the whole path to settle within the counted turns. *Raising timeouts for the
tests that failed under load* — the root causes were fixed instead.
*A second owed mark for two sessions owed at once* (TWO-OWED-SESSIONS-ONE-MARK,
accepted) — it would touch every reader of the one mark for a case that needs
two failures together.

**Amends:** "Issue #364's second round of open items" (a payoff step is final
also when its named target is gone; the ship's position reads on past a
non-place; the destination rule's journey words apply at an expedition's finish
and in its site ladder too); "The X-Card forgets what it answered" (a plan's
truth the X-Card took back is withheld from the narrator).

---

## Issue #364's second round of open items: a Sojourn miss answered with a vow is resolved as a strong hit, a destination names a known place only as its name and little else, no timer for an idle round (2026-11)

**Decision:** (the sixteen items left open by the fixes of issue #364's open items — `known-issues.md` → "Found while fixing issue #364's open items" — settled at the maintainer's request on 2026-11-20, "Please handle the 16 items that cropped up, and any others that crop up while doing that", with the maintainer's answers to the three that were decisions, and the items found while settling them.)

- **A Sojourn miss answered with the community's need is resolved as a
  strong hit** (SOJOURN-VOW-OPTION-REMINDER-ONLY; the maintainer's answer:
  resolve it). The option posts a need card with two answers: "⚔ Swear an
  Iron Vow" (the vow is written to the roller's sheet and its own card rolls
  the swear) and "✔ It is done" (the player's word). Once the swear is
  rolled — whatever it rolls: the move asks for the vow, not for a hit on
  it — or ✔ is pressed, the Sojourn is resolved as a strong hit. The
  resolution is a **second beat**, not a supersede: the miss's narration
  stands, the move card is struck and marked resolved, and the refuge is
  narrated after it with no `upgradeOf`. The swear takes two presses (the
  need card's, then the vow card's roll). A Swear an Iron Vow typed in chat
  is not recognised as the answer; ✔ stays available after the vow is
  written; ✔ is refused while a round is resolving and says so.
- **A destination names a known place only as its name and little else**
  (COURSE-NEW-LABEL-CONTAINS-SETTLEMENT; the maintainer's answer: a rule).
  A place's name inside a Set a Course destination is that place when the
  destination is the name plus an article or a word for that kind of record
  (settlement: settlement, community, station, outpost; location: location,
  structure, site, station, anomaly, ruin and the derelict and vault words;
  planet: planet; plurals count). A longer label is a new, uncharted
  destination and the course is read as an expedition there. A fragment of
  a place's name still names it. `!at` — the GM's own naming, whose card
  says where it landed — and the arrival by name keep the looser reading.
- **No timer for a round left idle with the GM's page loaded**
  (ROUND-UPGRADE-STEP-IDLE-NO-TRIGGER; the maintainer's answer: accept). The
  keep happens at the next advance pass or the next load. One narrow timer
  was added for the edge the row also named: a round of an over session
  whose Burn or Improve was in flight when the page died is re-checked once,
  about a minute after the load, when the in-flight mark lapses — without it
  that round waited for a GM's Send now.
- **A filed plan names the resolution it was filed for**
  (KEPT-PRICE-NEW-ENEMY-PLANNED-TWICE, REVERTED-PRICE-PLAN-STAYS-WAITING):
  `createdFrom.resolutionId`, the upgraded resolution's for a re-narration.
  A narration does not ask again for a plan its resolution already has, and
  a price reverted whole takes back the still-undecided plan it filed.
- **Everything a narration does to a plan carries that narration's mark**
  (PLAN-CLUE-TRUTH-NO-MARK, PLAN-RESOLVED-NO-MARK): a clue shown
  (`revealedBy`), the truth revealed and its rolls shown (`truthRevealedBy`,
  `rollsShownBy`), the story ended (`resolvedBy`) — as a played step already
  did (`playedBy`). Taking a narration back undoes each by its mark in every
  version of the plan; a later writer's own writes stand. The marks do not
  leave the GM's game: the plans sent to a player's Private Channel carry a
  step's id, text and whether it was played (PLAN-RELAY-CARRIES-PLAYED-MARK).
- **A clock whose plan has left play stays retired**
  (RETIRED-PLAN-CLOCK-XCARD-REACTIVATES): un-pacing asks whether the plan is
  in play once the removed narrations are taken back. The stale pacing stamp
  is not cleaned up; the check is where it is read.
- **The starship sheet wins at load** (SHEET-IMPACT-NO-GM-ASSET-STALE): at
  the canonical GM's load the Starship asset card's Battered and Cursed are
  set to the sheet's, and the GMs are told each box that changed. A box
  ticked on the asset card with no GM connected cannot be told apart from an
  impact cleared on the sheet, so it is cleared too — the notice says how to
  put it back.
- **"⚑ pressed" is the card's stamp or the vow's ledger**
  (FIGHT-MILESTONE-STAMP-REFUSED-UPGRADE,
  FIGHT-MILESTONE-RAISE-REFUSED-CARD-GONE), and a refused raise's Retry step
  carries what the card said, so it can be paid after the card is deleted.
- **Both deletes of an NPC card clear what named it**
  (XCARD-NPC-DELETE-SKIPS-TEARDOWN, PAYOFF-CARD-DEEPEN-DELETED-NPC): a GM's
  and the X-Card's share one step — vow links, the GMs' notice, victory
  cards' Deepen, payoff failure cards' deepen steps, and bond recommit
  offers (by the card's id, namesake or not).
- **A word with no capital to write is no lowercase word**
  (ONE-WORD-NAME-NO-CAPITAL-FORM, NAME-PART-NO-CAPITAL-FORM-UNRESOLVED;
  issue #362 D6's rule, completed): a name or name part that starts with a
  digit, or in a script without case, is matched as a whole word wherever it
  is typed. "Unit 7" is therefore named by "I wait 7 hours".
- **An expedition's own label follows the destination rule, and its journey
  words are little else** (EXPEDITION-NEW-LABEL-CONTAINS-SETTLEMENT): the
  nouns expedition and journey and the prepositions to, toward, towards, for
  and into. A preposition that places the destination beside the known
  place (beyond, near, past, off …) never counts — that is what makes it
  another place. The expedition a rerouted course becomes asks as the course
  did, without the journey words.
- **A ship position asks capitalised words first, then words with no capital
  to write** (SHIP-SEED-NUMERIC-PART): a number may be a quantity, so "12
  hours out from Kaan" stays Kaan's with an Outpost 12 on the map; "holding
  off 734" is Relay 734's.
- **A round is told and filed as its own session's, whichever pass narrates
  it** (ROUND-CARD-SESSION-ID-AFTER-MINT): narrated after the next session
  was minted, it is still given its session's state, and its card, ring and
  records carry that session. A round keeps its session's number.
- **A payoff step can be final** (FIGHT-MILESTONE-CARD-GONE-UNPRESSED-RETRY-LOOP
  and the Retry loops found with it): a Retry that can never succeed — the
  card it needs deleted, the vow fulfilled or gone — tells the GMs once on a
  card with no Retry, instead of posting a fresh Retry card on every press.
  The same holds for a step whose character, vow, place or vehicle was
  deleted since, or whose move was upgraded since (PAYOFF-RETRY-…-LOOP). A
  step whose record cannot be read ("invalid step") is final by one rule in
  the Retry — nothing rewrites a card's steps — and is told apart: no Retry
  can apply it, so its card says to apply it by hand if it is still owed. A
  card with no Retry is not counted by End a Session's or Begin a Session's
  "waits on a GM's Retry" notes.
- **A plan's rolls card goes with its plan or its reveal, struck**
  (TAKEN-BACK-PLAN-ROLLS-CARD-STAYS). No undo path deletes a chat card: the
  card stays with its rolls struck and a line saying why. A GM's Retire
  leaves it.
- **The Lore entry a reveal files is the plan's, not the narration's**
  (SUPERSEDED-REVEAL-LORE-STANDS). It names the plan it mirrors (`revealOf`)
  and follows the plan's truth: when a supersede takes the reveal back, the
  entry goes back to what it was before, or is deleted if the reveal made
  it. This does not change issue #338 D8 — the superseded narration's *own*
  World Journal records still stand. Deleted, not retracted as the X-Card
  does: a retracted entry keeps its mark when the truth is revealed again,
  and a superseded fact is no bar to restating it.
- **The X-Card's delete of an NPC retires the plans about them**
  (XCARD-NPC-DELETE-LEAVES-PLAN), as a GM's delete does. A GM's edit of the
  NPC's agenda does not count as the table having used the NPC.
- **The link between a community's-need card and its vow is on the vow**
  (SOJOURN-NEED-CARD-VOW-ID-WRITE-REFUSED): one write, at the vow's
  creation. The card stores neither the vow's id nor a "vow requested"
  claim; "one vow per card" rests on the canonical GM's one-press guard and
  on a vow naming the card being on the sheet. The sheet is what the card
  reads (SOJOURN-VOW-DELETED-BEFORE-SWORN). A swear held for Burn / Keep
  resolves its Sojourn when it is told, not when it is rolled
  (SOJOURN-HELD-SWEAR-ORDER). "Its swear has been told" is a durable mark on
  the vow too (`sojournSwearTold`, never cleared), so a resolve the moment
  refuses — a round being resolved, a refused claim — is made after the round
  is told and closed, or at the canonical GM's next load
  (SOJOURN-VOW-SWORN-WHILE-ROUND-RESOLVING); the card's `resolved` claim stays
  the one guard against resolving it twice.
- **A plan about a card or a page that outlives a supersede stays, as filed**
  (BURN-OF-MAKE-A-CONNECTION-DROPS-AGENDA, BURN-DROPS-RECORDED-THREAT-PLAN).
  Issue #338 D8 keeps the superseded narration's records; an NPC's agenda and
  a significant threat's plan are about those records, not about what the
  struck narration told, so they stay — still waiting, with their rolls and
  the struck narration's stamp, so an X-Card on the upgraded beat still takes
  them with the card (issue #347 D2). What the struck narration did to such a
  plan goes back by its marks, and a plan it decided goes, as before.
- **The narration on screen can be the session before's** (XCARD-MISSES-LATE-ROUND-CARD,
  LATE-ROUND-NOT-IN-LAST-SESSION). A narration filed under an earlier session
  and posted since the mint — told by the mint's own time stamp, since the
  store names the replaced session only when it left a summary — is what the
  X-Card answers, what the post-race guard removes and what the Round window
  shows; it stays filed under its own session, and a beat is one session's (a
  late beat stops at a narration of the current session). LAST SESSION follows
  it: a card filed under the session LAST SESSION names brings that summary up
  to date through the existing catch-up, and an X-Card on such a card empties
  LAST SESSION's own text until the catch-up makes it again. A mint keeps a
  session still owed its summary (LAST-SESSION-OWED-LOST-AT-MINT).

**Reason:** each was a defect or a gap the fixes of issue #364's open items
left or exposed; those only "read from the code" were reproduced in a test
first, and the four that did not show a defect are pinned by tests instead.

**Rejected:** *A timer on a session's four-hour mark for a round left idle
with the GM's page loaded* — the maintainer's answer; the next pass or load
keeps it. *Resolving the Sojourn by superseding the miss* — the miss happened:
the community's demand it told is what the vow or the help answers. *Asking
the table whenever a destination holds a known name* — the maintainer chose a
rule. *The destination rule for `!at`* — the GM's own naming, whose card says
where it landed. *One leftmost-first scan for a ship position* — a number may
be a quantity: it put "12 hours out from Kaan" at an Outpost 12. *Retracting
the Lore entry of a superseded reveal* — a retracted entry keeps its mark when
the truth is revealed again. *Deleting a withdrawn rolls card* — no undo path
deletes a chat card. *A "vow requested" claim on the need card* — a second
store, and it left ⚔ disabled for good when the GM's page died between the
claim and the vow. *Returning a step that can never succeed without its step
name* — the Retry re-posted it under the step's old name. *Stamping a late
round's card with the session minted since* — it was told and filed as the
next session's.

**Amends:** "Issue #364's open items" (a Sojourn miss answered with the
community's need is now resolved, not only reminded; the idle-round timer it
rejected stays rejected, with a one-shot re-check for an upgrade in flight at a
load; a payoff step can be final); "Issue #362 D6" (a word with no capital to
write is no lowercase word, wherever the rule is asked); issue #338 D8 (the
Lore entry a reveal files is the plan's mirror and follows the plan's truth on
a supersede, and a plan about a card or page the supersede leaves stays with
it — the superseded narration's own records still stand); "The X-Card forgets
what it answered" (the narration on screen may be filed under the session
before, when it was posted since the mint).

---

## Issue #364's open items: a Cursed un-ticked on the starship sheet stands, a played plan step carries its narration, a price that is a choice is told as it stands (2026-11)

**Decision:** (the twenty-one items left open by the issue #364 fixes — `known-issues.md` → "Found while fixing issue #364" — fixed at the maintainer's request on 2026-11-19, with the maintainer's answers to the three that were decisions.)

- **A Cursed un-ticked on the starship sheet stands** (STARSHIP-SHEET-CURSED-TOGGLE;
  the maintainer's answer). The native sheet field is canonical, and a GM's
  edit there is the one way to correct a mistaken tick: it is not ticked
  back. The STARSHIP asset card's box is a different path and is still
  re-ticked (issue #364 STARSHIP-UNTRACKED-CURSED-CLEAR). A ship's battered
  and cursed are read from the sheet wherever its record is read
  (`registry.js` `withSheetNotes`, as its notes and integrity are), so the
  record's stale copy no longer calls a cleared ship cursed; the record is
  not written from the hook.
- **A STARSHIP asset removed with no GM connected is accepted**
  (STARSHIP-ASSET-REMOVED-NO-GM; the maintainer's answer): an integrity value
  marked by hand since the module's last write is lost then. World writes
  need a GM, and the case is rare. No code.
- **A sector record carries no `connectionId`** (SECTOR-CONNECTION-ID-UNREAD;
  the maintainer's answer). Nothing in production read it. The connection is
  found by `campaignState.connectionIds` and its own `sectorId`, as before.
- **A played plan step carries the narration that played it**
  (PLAN-STEP-REWRITTEN-BEFORE-BURN). `playedBy` is on the step, and taking a
  narration back un-plays its steps by that mark in every version of the
  plan — a later writer's own writes stand, a GM's edit included. A plan
  clock's pacing is matched by its stamp, whoever turned the clock since: by
  a burn (issue #364), by the X-Card (PLAN-TRIGGER-XCARD-AFTER-LATER-PRICE),
  and a burned price strikes the vignette its own receipt names even when a
  later trigger holds the stamp (PLAN-CLOCK-TWO-TRIGGERS-FIRST-BURN).
- **A narration the X-Card pauses is final, and files what it owes**
  (XCARD-PAUSED-NARRATION-PLAN-REQUESTS): its plan requests, with their rolls
  alone, as a failed or empty reply's are. Nothing from the reply is kept.
- **A price that is one of a miss's choices is told as it stands, whatever
  the other choice is** (SOJOURN-MISS-PRICE-NARRATED-BEFORE-CHOICE). The
  matched waypoint miss's `priceChoice` holds for any enumerated miss whose
  other option does something instead — Sojourn's vow. The pick is recorded
  on the choice card (`chosenIndex`).
- **A stated miss names its target before the roll** (STATED-TARGET-NOT-SHOWN):
  the Confirm Move dialog and the Round window show the vehicle or companion
  the reading's `missSuffer.target` resolves to, and nothing where the price
  may land elsewhere.
- **A round at its upgrade step is kept and narrated whenever its session is
  found over** (ROUND-UPGRADE-STEP-RECOVERED-AT-LOAD): at End a Session, at
  the next advance pass, and now at the load's recovery or when its resolver
  leaves. A round that was rolling or narrating when its page died is still
  closed unnarrated.
- **A beat claims its shape while it is written** (BEAT-SHAPE-SIMULTANEOUS):
  in memory, on the narrating client, released in a `finally`. It is not a
  store of the last shape — with nothing in flight the cards alone decide.
- **A reward pick names the option it chose, and an unsworn vow's card is
  reconciled at load** (VOW-CARD-RENAME-NO-GM). The GM compares the click's
  text with the card's own option and takes the reward from the card.
- **A won fight's milestone difference is a payoff step**
  (WON-FIGHT-MILESTONE-UPGRADE-NO-RETRY), retried from the GMs' card, as its
  reward difference is.
- **A deleted NPC's victory cards stop offering to deepen the bond, and the
  X-Card reopens the draft row whose bond it takes back**
  (WON-FIGHT-CARD-DELETED-NPC, XCARD-BOND-DRAFT-ROW-CONFIRMED) — the row by
  its card id and index, stamped on the bond when the hit confirms it.
- **A one-word whole name follows issue #362 D6 for a connection too**
  (CONNECTION-WHOLE-NAME-ANY-CASE), and a course asks for the exact site
  record name before the looser rungs, as `!at` does
  (COURSE-OLD-LABEL-LOOSER-RUNG-FIRST).

**Reason:** each was a defect or a gap the issue #364 fixes left or exposed;
five were only "read from the code" and were reproduced in a test first (one,
a still-uncharted site by an old label, did not reproduce and is pinned).

**Rejected:** *Re-ticking a Cursed cleared on the starship sheet* — nothing in
the Companion could then undo a mistaken tick. *Writing the ship's record
from the sheet's `updateActor` hook* — it would race `updateShip`'s
whole-record write. *Stamping a removed asset's value on the starship for a
later GM* — more machinery than the case is worth. *Keeping `connectionId`
marked UNWIRED* — no reader is planned. *Restoring a plan's whole version to
take a step back* — it discards a later narration's writes, which is why the
step stayed played. *A timer for a round left idle with the GM's page
loaded* — new machinery; the next pass or load keeps it. *A shared store for
beat-shape claims* — the cards are the source (issue #354).

**Amends:** "Issue #364" (the choice card holds for Sojourn's miss too; the
beat's shape is also claimed in memory while it is written; a session's
close-out keeps a round at its upgrade step at the load's recovery as well;
the X-Card's bond take-back reopens the draft row); "Starship battered: the
native sheet field is canonical" (cursed likewise, and both are read from the
sheet through the record's readers); the eleventh audit's "a resolving round
of an ended session finishes unless its resolver is gone" (a round at its
upgrade step keeps and is narrated even then).

---

## Issue #364: the fourteenth audit's open items — the plan relay's broadcast is accepted, a matched waypoint miss chooses its price on a card, the X-Card takes back a bond it added (2026-11)

**Decision:** ([#364](https://github.com/jamesrmedford-alt/starforged-companion/issues/364) — the thirty items left open by the issue #362 fixes, addressed at the maintainer's request on 2026-11-19, with the maintainer's answers to its four questions.)

- **The plan relay's broadcast is accepted** (PLANS-RELAY-BROADCAST; the
  maintainer's answer). The canonical GM's answer to a player's Private
  Channel plan request stays a module-socket message, which Foundry delivers
  to every connected client; only the asker uses it. That is console-level
  exposure, as the shared world data is: whether Foundry delivers an
  ownership-NONE journal to a player's client was never checked live (D1), so
  the Secrets journal may be in every browser's memory already. No code
  changed. The Private Channel's publish answer (below) rides the same socket
  under the same ruling, and carries one outcome word.
- **Explore a Waypoint's miss with a match: the price is a choice card**
  (EXPLORE-WAYPOINT-MATCH-MISS-ADVISORY; the maintainer's answer). The miss
  offers "Pay the Price: ‹price›" or "Confront Chaos instead". The price is
  the stated miss, else one table roll made at the roll (`rollChoicePrice`,
  Sojourn's mechanism); its pick pays exactly that. Confront Chaos is one
  claim on the move card (`waypointRewardClaimed`); whichever is taken
  retires the other. The narrator is told where the choice stands when it
  writes (`priceChoice` — pending, paid or declined: `resolver.js`
  `settlePriceChoice`, `stakes.js` `formatPriceChoiceBlock`) and is never told
  a price is "what this miss costs" before it is paid. After a narration
  written while the choice was pending, picking the price posts its card and
  suffer move with no second narration (Sojourn's rule). No miss is seeded a
  price that is neither routed nor offered: `buildOracleSeeds` rolls none.
- **The X-Card takes back a bond its narration added to a known NPC**
  (DELETED-NPC-NAME-REFERENCES; the maintainer's answer). A Make a Connection
  hit with an NPC the table already knows adds only the roller's bond Item.
  That Item carries the narration's id (`bondedByNarrationId`), and an X-Card
  on the narration deletes it — found by the stamp, never by name
  (`actorBridge.js` `retractNarrationBondItems`). The NPC card, and any bond
  a PC held before the hit, stay. A bond the table has marked since (a tick,
  a forged bond, a loss) stays and the GMs are told, as a used connection
  does (issue #338 D6(ii)). Bonds made before this change carry no stamp and
  are not taken back.
- **A deleted NPC's name references are cleared, not marked.** The delete
  teardown (issue #362 D10) clears `linkedConnectionName` on every PC's vow
  unless another NPC card of that name remains, nulls the sector record's
  `connectionId`, and whispers the GMs which vows. A re-made NPC is not
  re-linked.
- **A price's receipt names the trigger it fired** (PLAN-CLOCK-BURN-AFTER-LATER-PRICE).
  The narration id of a tension clock's trigger vignette is minted with the
  advance and kept on the price's receipt (`vignetteNarrationId`); a burn's
  rewind matches it against the clock's `pacedBy`, which stays while later
  prices turn the clock. A later trigger of the same clock is not taken for
  the earlier price's.
- **A session's close-out keeps what was waiting on a roller.** Every held
  result is kept before a session is closed out and the next minted
  (`rollSessionIfDue` — a session over after four idle hours gets no End a
  Session; HELD-RESULT-IDLE-SESSION), and a Batch Mode round at its upgrade
  step keeps for everyone still deciding once its session is over, so it is
  narrated then (ROUND-UPGRADE-STEP-AT-SESSION-END).
- **What the code owes a narration does not depend on its fact block.** With
  fact continuity off, a narration's plan requests are still filed with
  their rolls and the step it was made to play is still recorded; a
  narration carries every plan request its entries bring (up to
  `PLAN_REQUESTS_PER_NARRATION`, 24), is asked to decide the first four, and
  has the rest filed with their rolls alone. A relayed countdown names its
  plan by what the fiction calls it, never by id (D2's rule).
- **A stated suffer move's target is named by the reading**
  (ACTION-STAT-VEHICLE-PRICE-NO-TARGET): `missSuffer.target`, matched as
  whole words against the roller's own support vehicles or companions, used
  only when the move has no target of its own. An "any" suffer card asks
  which vehicle when several could take the damage; a price's vehicle route
  with a command vehicle present still goes to the starship (issue #345
  AA14).
- **A beat's shape is on its card** (BEAT-SHAPE-AFTER-DELETED-CARD). Each
  written beat's card carries `beatShape`, and the next beat follows the
  newest stamped card — still the narrator cards, the ring's own source. The
  canonical GM keeps the flag with the others it already keeps of a deleted
  card (`campaignState.deletedChatMessages`); no separate "last shape" field
  is stored.
- **A Notes-tab edit that loses text reports `entity_detail_removed`**
  (SNAPSHOT-NOTES-TAB-DELETE). The editing client compares the old and new
  notes in `preUpdateActor` and stamps the update's options; the canonical GM
  reports the event when the stamped update lands (`sharedSupply.js`'s
  pattern).
- **A refused publish is answered, not whispered**
  (PRIVATE-REFLECTION-REFUSAL-IN-CHAT). The canonical GM answers a relayed
  publish on the module socket with the ask's id and one outcome word; the
  publisher's client words it in the Private Channel window.

**Reason:** issue #364. Each item was a defect the issue #362 fixes left
standing or exposed; the three answers above settle the ones that were the
maintainer's to decide.

**Rejected:** *A GM-whispered answer for the plan relay* — private only if
Foundry's server withholds a whisper from the other clients, never checked
live. *v13's addressed user query (`User#query`)* — not verifiable here, and
the module's minimum is v12. *A relay answer naming which requested subjects
are planned* (PLAYER-KEY-PLAN-REQUESTS-UNFILTERED's proposal) — no narration
on a player's own key carries a request about a known subject, so it would be
surface with no producer, and would put which subjects are planned on the
socket; a test pins the path instead. *Stamping the trigger on the plan's
step alone* — the burn still has to know which trigger is its own price's.
*Seeding nothing for the matched waypoint miss* (the issue's other option).
*Reading a stated price's target off the miss line* (issue #345 AA14).
*Marking, rather than clearing, a deleted NPC's vow link* — the payoff reads
the link's presence.

**Amends:** "Issue #362 D1" (its "Not solved" socket answer is accepted);
"Issue #362 D5" (a held result is also kept when its session is closed out
at the mint); "Issue #362 D10" (the teardown clears vow links and the
sector's id; the X-Card takes back a known NPC's new bond); "Issue #362 D11"
(a stated price's target may come from `missSuffer.target`); "Issue #362
D13" (a refusal is the relay's answer, shown in the window, not a whisper);
"Issue #354" (the beat's shape is a card flag, kept with a deleted card's
flags — not "the last shape in campaign state" it rejected); the eleventh
audit's "a resolving round of an ended session finishes unless its resolver
is gone" (a round at its upgrade step keeps for everyone still deciding);
"The world snapshot" (`entity_detail_removed` has a second reporter).

---

## Issue #344: a round's own record decides its result cards' upgrades; the card flags mirror it (2026-11)

**Decision:** ([#344](https://github.com/jamesrmedford-alt/starforged-companion/issues/344) A02, A03 — fixed at the maintainer's request, 2026-11-18)

- **Closed by the round.** A Batch Mode round's result card has its Burn
  Momentum / Improve Result closed by the round's record — the canonical
  store: the card's round is no longer the stored round, is no longer rolling
  or asking, or its roller has decided (`round.js` `upgradeClosedByRound`).
  The card's `roundClosed` mirrors it: the round writes it as it decides
  (tried again once — `driver.js` `closeCardUpgrades`), and a press the round
  refuses writes it again (`resultUpgrade.js` `closeRoundCard`). The buttons
  render from both, and the GM handlers judge by both (`burnMomentum.js`
  `upgradeBlockerOf` / `pressBlocker`).
- **The recorded-original gate stands** (issue #300 F02). No upgrade applies
  before `originalApplied` is on the card. When the world refuses that stamp,
  a round's record of the original — derived since issue #407 from the round's
  record and the card (ROUND-RECEIPTS-PAGE-ONLY, its entry above), once `recordMove` ran — stands in for it while the roller's decision
  is owed: the round offers the upgrade, and a press writes the stamp from
  that record before it is judged (`openOwedUpgrade`). Free-flow keeps no
  such record: the GMs' payoff card (`upgradeOpen`) has the Retry.
- **Rejected:** `roundClosed` as the only store (a refused write reopened a
  result the round had told — A03); a press let through on the round's word
  without the stamp written (every reader checks the stamp); a stamp written
  before the original is recorded (F02's double apply).

---

## Issue #362 D6: a one-word name counts only when capitalised as typed, or in address position (2026-11)

**Decision:** ([#362](https://github.com/jamesrmedford-alt/starforged-companion/issues/362) D6 NAME-AS-ORDINARY-WORD; the maintainer's answer A of 2026-11-17 — "a one-word name counts only when capitalised as typed (or in address position) — fellow-PC rule and the relevance resolver".) Two rules read a player's typed line for names, and both matched a name's single word in any case — while the module's own name oracles give ordinary words (Will, Ash, Echo, Hope, Sage; callsigns Ghost, Shadow, Static).
- **The rule (`relevanceResolver.namesOneWordName`).** A name of more than one word ("Echo Vega", "Will Harrow") still matches whole, in any case. A one-word name — a first or last name, or a name of one word — counts only as a name is written: a whole word that starts with a capital as typed, or, in any case, in address position: the first word of its line, or a vocative set off by a comma ("hand me the codes, will."). It is `resolveEntityName`'s rule for a name part (a lowercase word never matches), read in free text. A sentence's own capital is a capital: "Will you hand me the codes?" still names Will.
- **The fellow-PC rule** (issue #354 P2-06, `narrator.lineIsToAFellowPlayerCharacter` on a MOVE decision, and finding G's offer filter `suppressPcDirectedSocialMove` — both through `inputNamesOtherPlayerCharacter`): another PC's first name, and the words of an NPC's name, count only so. "I will press the dockmaster" with a PC called Will at the table is rolled again (it was narrated, with no move offered), and so is "…or I leave this station in ash"; "Will, cover the door" — or "will, cover the door" — is still a line to Will, and a lowercase "an echo on the scanner" is no NPC named.
- **The relevance resolver's Phase 1** (`matchNamesInNarration`): a single-word index key (a name part, or a name of one word) is a hit only so — "I check the scanner for an echo" no longer injects Echo Vega's card nor makes a hybrid move an interaction with her. The scene frame's `present` names, added to the paced match text, are names as recorded.

Not changed: names the detection pass returns (the capture's `namesPlayerCharacter`, lore routing, the dedupe gate) — the model's names, not a typed line; Make a Connection's part-name naming (`figuresNamedIn`, issue #362 AC18) keeps its capital rule, without the address position.

**Reason:** the fourteenth bug audit (coverage IDXA, MOVA D2, WJ D3). On a MOVE decision the fellow-PC rule cancels a roll, so a PC called Will, Ash or Hope turned every other player's Compel with that word in it into narration; relevance brought an NPC's card — and an interaction class — into a line that held only the ordinary word.

**Rejected:** *(B) narrate with the move still offered* and *(C) leave it — `!roll` recovers*: the maintainer chose A. *A non-dictionary-word test* (WJ D3's other option) — the oracles' names are dictionary words. *A lowercase name kept for recall* — typed lowercase, "echo" is the word far more often than the name; a full name and an addressed name still match in any case.
## Issue #362 D8: Withstand Damage and Companion Takes a Hit at 0 owe the resist roll; its miss decides the vehicle's cost and the companion's fate (2026-11)

**Decision:** ([#362](https://github.com/jamesrmedford-alt/starforged-companion/issues/362) D8, RESIST-ROLL-AT-ZERO-FOR-SHIPS-AND-COMPANIONS; the maintainer's answer of 2026-11-17, option A — issue #330 D3's shape for both.) The vendored moves read "If your integrity is 0, Lose Momentum equal to any remaining damage. Then, if your integrity is 0 or you choose to resist the damage, roll +integrity … On a miss … If your integrity is 0, also suffer a cost according to the vehicle type" and "Then, if their health is 0 … roll +your companion's health … If their health is 0 and you rolled a miss with a match on this move, they are dead or destroyed".
- **The damage / harm step takes the track and the overflow, and owes the roll at 0.** `withstandDamage` / `companionTakesAHit` (every Pay the Price route, a stated price, the "make a suffer move" card's buttons) write the vehicle's integrity / the companion's health, take what it cannot as momentum, and at 0 post a resist card (`resistRollPrompt` "damage" / "companion") naming the vehicle or companion in its executor opts. Its press posts the forced move as the PC (sufferDialog `resist`, `owedMove` — a Batch Mode round's entry), the support vehicle / companion by its asset id (`forcedMoveTargetId`; none for the command vehicle), which statEnrichment rolls before any name (`assetById`): +that vehicle's integrity, +that companion's health. The step rolls nothing and decides nothing.
- **Only that roll's own miss decides, at 0, whichever option it took.** The resolver's Withstand Damage / Companion Takes a Hit miss options carry `atZeroChoice` ("vehicle" / "companion"; sufferDialog adds the call after either the meter or the Lose Momentum pick, as for Endure Harm). A vehicle at 0 gets the vehicle-type cost's choice card (`atZeroChoicePrompt("vehicle")`): a command vehicle marked battered or cursed (its native impacts, through `ship.updateShip`, offered only while unmarked — `isShipCursed` beside `isShipBattered`), a module marked broken or a broken module destroyed, or the vehicle-damage d100 (`rollImpactTable`, its row an oracle result, a destruction row surfacing Overcome Destruction — a prompt, as before); a support vehicle marked battered (`actorBridge.setVehicleAssetBattered`, its card's Battered condition) or the d100, whose destruction row says to discard the asset. A companion at 0 gets a card saying it is out of action until given aid — dead or destroyed when that miss had a match (the asset is not discarded: a prompt).
- **The system has no broken mark for a module**, so "a module broken" / "a broken module destroyed" are recorded choices: the card says to mark it on the starship sheet, as Repair's "fix a broken module" spend is recorded.
- **Dropped:** the executor's at-0 VEHICLE_DAMAGE roll (a Face Danger miss's "Your vehicle suffers damage" could put "Immediate catastrophic destruction" on the table with no Withstand Damage rolled) and its `isMissWithMatch` "Companion destroyed" branch (it read the match of whichever move's card the pick came from — reachable only through a picker chained from another move's miss — while the move's own miss option was a meter call that posted no prompt).

**Reason:** issue #330 D3 decided exactly this for harm and stress ("it skipped a roll the move makes mandatory and could land Face Death on a Face Danger miss"); the two sibling suffer moves carry the same mandatory roll, and the vehicle's cost and the companion's death are that roll's outcomes. Rolling the d100 at the damage step made the ship's destruction one unresisted step away.

**Amends:** "Issue #330 decisions: D1–D15" D3 — the resist roll now covers all four suffer moves with a track (health, spirit, integrity, companion health); SUFFER-EXECUTOR-ASSET-SCHEMA's "the at-0 vehicle-damage d100 is kept" and the play-kit coverage's "the at-0 vehicle-type cost stays card text" are superseded.

**Rejected:** *recording the approximation* (option B) — the vendored data carries the roll, and D3 had already built the card and the call for it.
## Issue #362 D2: a fact block relayed to the canonical GM writes no hidden plan by id (2026-11)

**Decision:** (the maintainer's answer A, 2026-11-17.) On the `narrator.sidecar`
relay — the fact block of a narration made off the canonical GM, sent there to
be applied — `applyRelayedNarratorSidecar` drops the block's `reveals`, and its
`plans` but the answers to the relay's own plan requests (by their refs), with
`sameAs` taken off those answers. Its `openQuestions`, `newThreats` and
`countdown` stand, as do its truths, state and frame. The step a clock's
trigger vignette or a chosen complication was made to play — the code's own
mark, not the model's — no longer rides inside the block: it is sent apart
(`forced`, with the clock's id or the complication's scope) and stands only as
the canonical GM would force it for that cause (`standingForcedReveals`: the
plan that clock paces, its next step or its answer, while the clock is full;
the in-scene plan's next step for that complication). Anything else in it is
dropped.

**Reason:** issue #362 D2 (coverage FC D1, NARB). Plan ids are public — a
clock's `planId`, a rolls card's `skeletonId` — and a relayed block was applied
as sent, so a hand-made relay could make the GM write a hidden truth into the
scene ledger, Lore and a table card, or rewrite, resolve or merge a plan: more
than any UI could have done (gmRelay's trust model). Since D1 a player's
narration is shown no plan, so an honest relay carries none of these by id.
Dropping every reveal would also drop the step a co-GM's vignette was made to
play, and leave that plan's clock full with its vignette written (issue #362
AC08).

**Rejected:** *Accepting it within the relay's trust model* (answer B). *Keeping
a relayed block's reveals when the requester is a GM* — the requester is
client-asserted. *Trusting `forced` as sent* — it is checked against what this
GM would force. Accepted with it: a co-GM narrating on its own client (its own
key) has its model's own reveals and corrections dropped too — the canonical GM
narrates most beats; a reveal a co-GM's prose made is told again by a later
narration.

---

## Issue #362 D1: the hidden plans are read on a GM's client only; a player's Private Channel gets its plans from the canonical GM (2026-11)

**Decision:** (the maintainer's answer A, 2026-11-17.) Whether Foundry
delivers an ownership-NONE journal to a player's client was never checked
live, and the code held both answers: `listSkeletons()` ran on players'
clients (the Private Channel's story, narration on a player's own key, the
Session panel's "What's open") while the consult relay (P2-31),
SNAPSHOT-PLAYER-KEY and the snapshot store assumed a player's client cannot
read the Secrets journal. Decided: it does not.
- **Every plan read is a GM's.** `secrets.js` `secretPages` returns nothing on
  a non-GM client, so `listSkeletons`, `getSkeleton`, `plannedSubjects`,
  `planForClock` and every reader over them give a player's client no plan,
  whatever its journal collection holds.
- **The Private Channel reads its plans by relay.** A player's turn asks the
  canonical GM over the module socket (`requestPlansInPlay` →
  `plansInPlay.ask` / `.answer`, the oracle consult's shape): the GM answers
  with the decided plans the message and the scene bring into play
  (`selectRelevantSkeletons`, the GM's own scene and frame), projected to what
  UNREVEALED renders — never their rolls, re-roll, clock or provenance. The
  wait is bounded (`PLANS_WAIT_MS`); no GM, no answer: the turn reads none. A
  GM's own Private Channel reads them itself.
- **Narration on a player's own key gets no plan**, as it gets no world
  snapshot (SNAPSHOT-PLAYER-KEY): its UNREVEALED is empty. The plans its own
  rolls ask it to decide (DECIDE NOW, a price's new enemy) still go with it
  and are filed by the canonical GM from its relayed fact block.
- **"What's open" shows the table's view the canonical GM keeps.** The
  unanswered questions and standing demands (R4's definitions, unchanged —
  `secrets.tableViewOf`) live in a world setting of their own,
  `narrativeSkeletonsTableView`, written by the canonical GM alone, only when
  it changes (a plan made or decided in secret writes nothing): after its own
  plan writes, on every Secrets page created, changed or deleted (a GM's edit
  in the journal, an X-Card's undo), and once at load
  (`registerPlansTableViewSync`). Every client's panel reads it
  (`plansShownToTable`) — a player's list and a GM's are the same — and
  re-renders when it changes. It holds those two rows' text and nothing else.

**Reason:** issue #362 D1 (coverage SESS D1, NARA, NARB, SKEL 3). On the
simulated table a player's Private Channel request — sent from the player's
browser on the player's key — carried a plan's `Truth:` line; if Foundry
delivers the journal, every plan was in every browser and the relay and the
snapshot gate protected nothing.

**Rejected:** *Accepting that plans are in every browser* (answer B). *A
relay for the Session panel* — a player's panel re-renders on hooks that fire
for documents it may never be sent; a view the canonical GM writes is read at
once and survives the GM being away. *Sending the store, or every plan, to
the Private Channel* — the turn is given only the decided plans it brings
into play. Not solved: a socket answer reaches every connected client
(Foundry's module socket cannot address one), so the asker's few plans pass
through the other players' browsers, unread; and a forged ask can name any
subject, within the relay's trust model. The broadcast was accepted as
console-level exposure by issue #364 (PLANS-RELAY-BROADCAST).

**Amends:** "Issue #353 R3 and R4" ("a player's list is the GM's (the store
is read alike on every client)" — the list is the canonical GM's view, read
alike); "The narrative skeleton" Phase 1 ("The Private Channel reads plans" —
on a player's client, by relay).

---

## Issue #362 D3: a hidden plan's existence stays off the table's screens — clocks named by their subject, the odds typed on the oracle card, one opaque snapshot mark (2026-11)

**Decision:** (the maintainer's answer A, 2026-11-17.) The narrator is told
never to hint that a plan exists; the module's own surfaces no longer do:
- **A plan's clock is named by its subject alone** — "the escort", not "the
  escort — escalation" (`secrets.ensureThreatClock`). A world's existing plan
  clocks (a `planId`, the old suffix) are renamed once, at load, by the
  canonical GM (`clocks.renamePlanClocksBySubject`, index.js ready); a GM's
  own clock is never renamed. A countdown's clock keeps the label the prose
  gave it.
- **Ask the Oracle shows the odds the player typed, and no threshold.** A
  yes/no about a planned subject is still rolled at the odds the plan's truth
  sets (Phase 3; issue #354 P2-31), but the card ("Ask the Oracle (likely)",
  "d100 = 50 → NO"), its flags (`oracleNarration.oracleName`, `rolledLine`) and
  the oracle memory every client holds (`recentOracles`) name the typed odds.
  No yes/no card shows a threshold: shown only on unconsulted rolls, its
  absence would say a plan stood behind the question.
- **The snapshot's world setting holds one opaque mark.** `worldSnapshotEvents`
  is `{ events: [{ id: "out_of_date", at }] }` — never which event set it. The
  events table and every reporter are unchanged (`SNAPSHOT_EVENTS`,
  `reportSnapshotEvent(id)`); the ids stay on the reporting GM's client (its
  pending marks, and the snapshot page's log, which names the events that
  client reported since the snapshot it replaces —
  `snapshotEvents.namedSnapshotCauses`; a mark another GM's client set logs as
  `out_of_date`). While a mark stands that no snapshot on the reporting
  client has answered, any event is covered by it and writes nothing (the
  next snapshot reads the world after it); otherwise the event writes a mark
  timed after any stored, so a snapshot that answered an older one reads it
  as pending. The named marks' residual — the same event reported on another
  GM's client inside the round trip of the snapshot that answers its mark —
  now holds for any event (accepted: a window of one socket round trip). A
  named mark a world stored before this still counts, and is cleared by the
  snapshot that answers it.

**Reason:** issue #362 D3 (coverage SKEL 1 and 2, NARP D1). "<subject> —
escalation" on every player's Session panel and `!clock list`, the consulted
odds printed on the card (the hidden truth, one yes/no at a time), and
`plan_made` / `plan_decided` / `new_enemy_revealed` in a world setting each
told the table — or a player at the console — that a hidden plan had just
been made, decided or consulted.

**Rejected:** *Accepting them as table-facing* (answer B). *Keeping plan
clocks off the players' lists* — a clock that turns on every Pay the Price is
the table's to see; its name was the leak. *Hiding the d100 too* — the roll
and its match are the table's; a player who knows the thresholds can still
infer, from a roll answered against the odds typed, that something set them
(accepted). **Amends** "The world snapshot" below ("a world setting of its
own, `worldSnapshotEvents`: an id and a time"): the setting holds one opaque
mark and its time; the ids are the reporting client's.

---
## Issue #362 D5: a held result is kept by its roller going on — and by the session's end and Batch Mode's start (2026-11)

*(Amended 2026-11-25 by overhaul 4 D11, issue #385: a press on a card the held roll itself posted — ⚔ Begin the fight, 🚪 Find another way, the move card's own suggestions — keeps the held result first; Begin the fight keeps, then makes the track. See "Moves as contracts, as built".)*

**Decision:** (issue #362 D5, HELD-RESULT-WHO-KEEPS-IT; decided A,
maintainer 2026-11-17; with AC32 HELD-RESULT-OUTLIVES-ROUND-ENTRY, which it
settles.) A free-flow result held for Burn / Improve / Keep (issue #354
P2-10) is kept — its price paid, its narration posted — by:
- **the roller's own next line** (`heldResult.actsAsRoller`, index.js
  onMessage): a line spoken as the roller (the message's speaker — a
  selected token, the author's own character), or written by the roller's
  own player — a player who owns the PC, or a GM when no player does (a
  GM-run PC, solo play). A GM's typed line with no speaker is read as the
  first PC's (`speaker.js`: a GM owns every PC) and no longer keeps another
  player's result while they are still choosing;
- **a move rolled for the roller**, whoever typed it (`movePipeline.rollMove`,
  before its dice): a later move closes the card's upgrades anyway (issue
  #326 D4), and keeping first puts its price and narration before the new
  move's — it was kept after the move was recorded, un-awaited;
- **the roller's sheet roll, `!ptp` and `!oracle`**, first (the canonical
  GM's native-roll hook; `oracleFollowup.narrateOracleFollowupOnGm` before
  the follow-up's narration);
- **a consequence chosen** on its choice card (as before);
- **End a Session** — every held result, before the scene closes and the
  summary is finalised, so it is narrated into the session it was rolled in
  (`keepEveryHeldResult("session-end")`);
- **Batch Mode switched on** — every held result, before the first round
  opens (`keepEveryHeldResult("batch-mode")`): a round's line is table talk,
  which kept nothing. A result held while Batch Mode is on (a
  non-participant's card move, run as free-flow) is kept before the round
  that takes its roller's next action rolls (`batch/driver.js` rollRound).
The card says what kept it (`awaitingUpgrade.resolvedBy`, issue #362 AC82).

**Reason:** a GM's "Take your time deciding…" paid and narrated a player's
held miss while they were still choosing; a sheet roll, `!ptp` or `!oracle`
by the roller was narrated before the result it followed; a result held
across End a Session was paid and narrated into the next session; and in
Batch Mode the round told the next beat with the miss unpaid and still
burnable.

**Supersedes** issue #354 P2-10's "Known limit: a held result whose roller
never acts again, and whose card nobody presses, stays held — End a Session
does not settle it" (End a Session settles it now; a session that ends by
four idle hours still leaves it held until its roller goes on).

**Rejected:** *(B) leave who keeps it as it was and reword the card's "Your
next line keeps it"* — a GM's table talk would still settle a player's
result, and the story would still run out of order.

## Issue #362 D7: a weak-hit win burned or improved to a strong hit is paid the difference (2026-11)

**Decision:** (issue #362 D7, WON-FIGHT-PAYOFF-NOT-RESCALED; decided B,
maintainer 2026-11-17.) A Battle won on a weak hit and then burned or
improved to a strong hit is paid what the strong hit adds to the win's
payoff, as an upgrade pays the legacy ticks, companion health and progress
marks it adds (issue #313 UPGRADE-PIPELINE-EFFECTS) — never twice:
- **The milestone marks.** The victory card the weak hit posted carries its
  move's `resolutionId`. While its ⚑ Mark milestone is still to press, the
  card shows the strong hit's count (`flags.marks` and the label raised —
  one press pays them all); once pressed, the marks it lacks are marked at
  the upgrade, once (the vow's payoff ledger, step `milestone:<card>:upgrade`).
  A fight whose rank gives one mark on either hit (troublesome, dangerous)
  adds none.
- **The promised reward.** A granted reward now records the outcome it was
  granted at (`reward.grantedAt`). A reward granted at a weak hit gets the
  strong hit's: a supply or momentum reward its second point, any other
  form its string lifted ("no string attached now"). Claimed before it is
  given — `grantedAt` is raised on every copy first — and a refused give is
  on the GMs' payoff card with a Retry. A reward granted before `grantedAt`
  was recorded is left as it stands.
(`index.js` `payWonFightDifference`, `upgradeLinkedVowReward`.) A lost miss
burned or improved to a win is paid the upgraded outcome's payoff in full,
as before.

**Reason:** with results held (issue #354 P2-10) the weak hit's payoff
lands at the roll, before the roller has chosen to burn — so the strong hit
the table ends up with was paid as a weak one, though every other effect of
the upgrade is paid at the upgraded scale.

**Supersedes** the issue #313 trade-off "a Battle won on a weak hit and
improved to a strong one keeps the weak hit's milestone count and reward",
and its rejection of "pay a Battle's win again": the win is not paid again —
only its difference, and the victory card is not posted a second time.

**Rejected:** *(A) defer a held result's payoff until it is settled* — the
fight's end, its card and its payoff would split from the record the roll
already made, and an upgrade in a Batch Mode round or with holding off
would still need the difference. *(C) keep the weak hit's payoff* — the
trade-off this replaces.

## Issue #362 D11: a card-forced move states its stakes; a stated vehicle or companion price lands on the move's own (2026-11)

**Decision:** (issue #362 D11, FORCED-MOVE-STATES-NO-STAKES; decided A,
maintainer 2026-11-17.) A card-forced move — a paced card's "Roll ⟨move⟩"
(the move a no-move reading offers included), the way-out and Battle
buttons, a Batch Mode round's Roll — builds its interpretation without the
interpreter, so it stated no stakes: the Confirm dialog showed no "At stake"
and its miss always rolled the Pay the Price table.
- **The reading's stakes are kept.** A move with several stats keeps the
  stakes its stat reading states (`statEnrichment.enrichForcedMoveStat`,
  `interpretMove`'s `expectedMoveSlug`); a forced travel move's destination
  reading keeps them too (`travel.readForcedTravelDestination`).
- **A move with one listed stat is read for them** — Gather Information,
  Make a Connection, Explore a Waypoint, Set a Course, Swear an Iron Vow …:
  one interpreter (Haiku) call more, through the same reading. A move that
  rolls no stat (a progress move, a move with no roll) makes none, nor do
  Endure Harm / Endure Stress (their stat is "whichever is higher", settled
  from the sheet, and their miss pays no price — #362 AC02). No key, no
  reading, as before. The reading is given the recent scene and the roller
  (their vehicles and companions), as a typed line's is: the stakes are drawn
  from them.
- **A stated Withstand Damage or Companion Takes a Hit goes to what the move
  was made against**: the move's targets are forwarded to the Pay the Price
  dispatch on the stated route itself (`stakes.statedPrice(stakes, targets)`
  — the support vehicle it was rolled for, `vehicleItemId`; the companion it
  was rolled for, `companionItemId`, or a Heal's patient companion). It
  landed on the command vehicle and the first companion in item order. With
  no such target the defaults stand; the table's own routes are unchanged.

**Reason:** the alpha 23 playtest's "the scan's miss came back 'delayed'"
case, when the scan was rolled from the button; and a stated "the glowcat is
clipped" landing on the Rockhorn.

**Rejected:** *(B) record forced moves as table-priced* — a forced move is
the same move a typed line makes, and its player sees the same dialog.
*Restricting a stated miss's suffer move to the PC's meters when the move has
no vehicle or companion target* — not asked for. *Reading the vehicle or
companion off the stated miss line by name* — a line that mentions a vehicle
in passing ("an enemy fighter rakes the hull") is the issue #345 AA14
regression; the move's own targets are the record.

---

## Issue #362 D12: a Pay the Price is paid even when its card cannot be posted (2026-11)

**Decision:** (issue #362 D12, REFUSED-PRICE-CARD-DROPS-THE-PRICE; decided A,
maintainer 2026-11-17.) A move's Pay the Price (`index.js`
`postMovePayThePriceCard` — a routed miss's, a stated miss's, a held
result's when it is kept or upgraded to a result that pays one) and a Take
Decisive Action weak hit's cost (`postDecisiveActionCostCard`) are paid
whether or not the world saves their card: the suffer routes land, the
countdown clocks turn, and the move's narration is seeded with the price —
as `payChosenPrice` already decided for a chosen price ("the price is paid
all the same"). The refused card is logged, and the GM whose client paid
the price is told with a notice on their screen (`priceCardRefusedNotice`)
— another chat card to the GMs is the write the world just refused. With no
card the price is not in RECENT ORACLE RESULTS (which reads the cards); the
move's narration still depicts it.

**Reason:** a refused card returned before anything ran: the price was
dropped whole — routes, clocks and seed — with one console line, and with
the result held, keeping it had already closed the wait, so nothing could
pay it later.

**Rejected:** *(B) keep dropping it and report it on the GMs' payoff
failure card with a Retry* — the narration would go on without the price
while it waited for a GM's press, and the report is itself a chat card.
## Issue #362 D10: a person read as a known one is listed, a GM can make an NPC card, and deleting one tears its connection down (2026-11)

*(Amended 2026-11-25 by overhaul 4 D4, issue #385: a Confirm — a ＋ New NPC row's too — records the person with no bond on any sheet, and the row offers 🤝 Make a Connection to each PC; "No one" is gone.)*

**Decision:** ([#362](https://github.com/jamesrmedford-alt/starforged-companion/issues/362) D10 DETECTED-PERSON-DROPPED-SILENTLY; the maintainer's answer A of 2026-11-16/17 — "New Entities card lists a detected person read as a known one ("read as <known>") with a "No — a new person" button; a GM create path for an NPC card; a deleteActor handler runs the X-Card's connection teardown".) Three parts:
- **Read as someone known, listed — not dropped.** The person rule (issue #354 P2-16: "Archer" is Vuldar Archer, "Captain Sutton" the PC Isaac Sutton) still keeps such a person from being offered, but the New Entities card lists them as a row read as the known one ("Read as Vuldar Archer", `status: "known"`), with **No — a new person**: a GM's press makes it an ordinary pending row (`newPerson`) whose Confirm makes the card. One row a name — a narration that keeps using the short name lists it once. The known person's whole name stays a silent duplicate. The same rule now holds where it was whole-name only (the coverage's D8): a reply's second name for one person is read as the first, and Confirm reads a row the person rule reads as someone known — a stale "Archer" pressed after Vuldar Archer was made — as them, instead of making a second card and a second bond (a `newPerson` row is made; Make a Connection's candidates take the known person over such a row).
- **A GM makes an NPC card by hand.** The Entities panel's **＋ New NPC** (GM only) takes a name and a description and posts a New Entities card with that one row (`newPerson`), offered to each player character and No one: its Confirm makes the NPC the way a detected one is made — seed, portrait, agenda plan, bond — so there is one creation path. A name an NPC already has is refused. A character Actor made in the sidebar is still a player character (issue #342 Z73).
- **Deleting an NPC card tears its connection down.** A GM's delete in the Actors sidebar runs, on the canonical GM, what the X-Card's retraction of a narration's NPC runs (`retractNarrationConnections`): the `connectionIds` entry, the scene-ledger facts handed back to the name, the PCs' bond Items, the portraits — and the hidden plan, retired as a GM's Retire does. One difference: the X-Card keeps a card the table has used; a GM's delete has already removed it, so a bond Item a player marked (a tick, a forged bond) is kept on the sheet as a lost bond, as a severed one is, never erased. The X-Card's own delete carries `connectionTornDown`, so nothing runs twice.

This amends "One thing has one record, whatever it is called (P2-15 – P2-17, P2-30)" above: the dedupe gate's "already known" still keeps a person from being offered, but it is said on the card, never silent.

**Reason:** the fourteenth bug audit (ENT D1, D5, D8): a PC's relative introduced by title and surname, or anyone the near-spelling rule caught (AC17), never got a row and nothing said so — and there was no other way to make their card; deleting an NPC card left its id listed, its bond Items on the sheets (CHARACTER STATE and the pacing classifier kept listing the NPC), its facts keyed to a card no one answers, and its plan and portraits behind.

**Rejected:** *(B) keep the silent drop* — the maintainer chose A. *A whisper per name instead of a row* (the coverage's option c) — the card already lists what the detection found, and a row carries its own way out. *Making the NPC straight from the ＋ New NPC dialog* — a second creation path beside Confirm's, to drift from it. *Deleting a marked bond Item with the card* — a player's progress is the player's; it is kept as lost.
## Issue #362 D13: a published Private Channel reflection goes through the canonical GM, which checks it against every player's Private Lines (2026-11)

**Decision:** ([#362](https://github.com/jamesrmedford-alt/starforged-companion/issues/362) D13; the maintainer's answer of 2026-11-17, option A.) Publishing a Private Channel reflection goes through the canonical GM, which holds every player's Private Lines (the `campaignState.safety.privateLines` copy the `safety.syncPrivateLines` relay keeps). The publisher's client asks it (`privateChannel.publish`, `private-channel/publish.js` `applyPrivateChannelPublish`); the GM posts the card — signed as the publisher's own PC, the narrator flag family on it, as before.
- **When another player has Private Lines** (any entry but the publisher's), the GM checks the text against the table's lines with **one short call** — the cheap model the module's checks use, through `src/api-proxy.js` — and **refuses** a text that crosses one. The refusal is a whisper to the publisher that names no one and no line ("it touches on something the table's safety settings keep out of the story").
- **When nobody else has Private Lines**, nothing is checked and no call is made: the publisher's own lines were the private narrator's already.
- **When the check cannot run** — no Claude key on the canonical GM's client, the call failed, or its reply names neither answer — the reflection is refused with a neutral "can't be checked right now" notice; never published as if clear. With **no GM connected** the publisher's client refuses the same way: it cannot know the others' lines (the copy it holds lags a line added while no GM was online).
- The X-Card is checked on the publisher's client, on the GM before the check, and again once the call returns.

**Behaviour change:** a reflection could be published with no GM connected, and with a keyless GM; now it is refused in both cases whenever a check is needed — and with no GM connected at all, even when none would be. The card is now authored by the canonical GM (its speaker alias is still the publisher's PC).

**Reason:** the private narrator writes under its publisher's lines alone (`formatOwnSafetyContext`, by decision), yet a published reflection is read by the whole table and becomes canon — shared narration in effect, for which "Private Lines in shared narration" says a limit someone else set must hold in a scene they are reading. Nothing checked a published text against the other players' lines, and the publisher's client cannot be sent them.

**Amends:** "The Private Channel reads the shared story; a published reflection is canon" (its **Write** bullet: the reflection is posted by the canonical GM once checked) and "Private Lines in shared narration" (a published reflection is held to every player's lines, checked on the GM's client; the Private Channel's own narrator still carries its player's lines only).

**Rejected:** *accepting it* (D13's option B — the publisher reads it first and the X-Card covers it): a limit is not a limit if it holds only when someone notices in time. *Sending the other players' lines to the publisher's client to check there* — "Private Lines in shared narration" rules out sending one player's lines in another's request.

---

## Issue #362 D14: a session over after four idle hours is not begun — the chat gate points at Begin a Session (2026-11)

**Decision:** ([#362](https://github.com/jamesrmedford-alt/starforged-companion/issues/362) D14; the maintainer's answer of 2026-11-17, option A.) The chat pipeline's session gate narrates a typed line only into a session **in play** (`session/lifecycle.js` `sessionInPlay`): begun (its gate open), not being replaced by this GM's world load (issue #345 AA58), and **not over** — End a Session's mark, or `SESSION_IDLE_HOURS` (four) since the session was last seen live, the later of its mint and its latest chat-activity stamp. A line typed into an over session is not narrated and no move is rolled; the author and the GMs are whispered the "No session has begun" notice, which says the last session is over and points at Begin a Session. Begin takes the boundary (`rollSessionIfDue` mints the next session — it already did for an over session — then begins it), so the boundary falls when play resumes, never mid-scene. The gate's mirrors ask the same question: the too-short notice, the "Held — no session has begun" note on a held forced move, and the drain that hands a held move back. A session whose last sighting is unknown is not taken as over: the gate fails open on what it cannot read, as it does on an unreadable state (the world load's `sessionNeedsMint` still mints such a session).

**Batch Mode asks the same question** (D14's second path, found while it was built): the round driver read only the session-active flag (`batch/driver.js` `roundSessionOver`, `openRoundIfDue`, the campaignState listener), so a round opened, collected and waited in a session the panel read as "Over". It now reads `sessionInPlay`: no round opens into an over session, a collecting round of one closes as at End a Session (its authors told, their drafts kept), a round waiting on a keyed GM or the X-Card closes unnarrated once its session is over, and the Round window shows "No session has begun". A round's submission keeps the session alive (its activity stamp), as a chat line does.

**Reason:** with the GM's game left loaded through four idle hours nothing mints — the boundary is applied only at a canonical GM's world load or at Begin a Session — and the gate read only the session-active flag. Play went on in a session the Session panel read as "Over — four hours without chat" with Begin enabled, the activity stamp never wrote again ("never revives"), and any reload during that play minted, closed the gate and asked for Begin mid-scene.

**Amends:** "A session ends at End Session or after four idle hours; the next is told about the last (2026-10)" — what happens to play after the boundary and before the next load or Begin. Its rejection of *re-minting on the first message after an idle gap* stands: the gate refuses the line; Begin mints.

**Rejected:** *leaving it* (D14's option B) — the panel and the narration disagreed about whether a session was running, and the boundary landed at whatever reload came next.

---

## Issue #362 D9: wounded caps health at 4, shaken caps spirit at 3 — a house rule, not the rulebook's (2026-11)

**Decision:** ([#362](https://github.com/jamesrmedford-alt/starforged-companion/issues/362) D9; the maintainer's answer of 2026-11-17, option A — not the audit lead's recommendation.) The module keeps its caps as a **house rule**: while a character is **wounded**, a meter change the module makes (`actorBridge.applyMeterChanges` — a move's outcome, a suffer move, a heal) holds health at most 4; while **shaken**, spirit at most 3. Unmarked, both run to 5 as the sheet does. What it covers, exactly:
- Only the module's own meter writes are capped. A GM's or player's edit on the ironsworn sheet is not (the vendor sheet and its condition-meter fields carry no cap), and the impacts' own rules — Heal and Hearten clear the impact, Endure Harm and Endure Stress mark it — are the move texts' as written.
- A change the module makes while the meter stands above the cap brings it down to the cap (a +1 heal on a wounded character at 5 health leaves 4), since the clamp is applied to the result of every change.
- The two numbers differ, as the module wrote them; nothing in the vendored moves or the play kit sets either, so neither is the rulebook's.

**Reason:** the fourteenth audit (#362, MOVB and CHAR) found the caps recorded in `docs/rules-reference/playkit-rules-and-coverage.md` as "(rulebook)", while neither the vendored move texts nor the vendor sheet carries a cap and two reviewers knew of no such Starforged rule. The maintainer keeps the behaviour the table plays with and asks that it be named for what it is, so a later session does not "fix" it to the rulebook or cite it as one.

**Supersedes:** the rules reference's "(rulebook)" attribution of the caps (Part 1 §1.2, and the Part 2 coverage row for the condition meters), corrected in the same commit.

**Rejected:** *removing the caps* (D9's option B) — not chosen; a playtest that wants rulebook meters can revisit it here.
## Issue #362 D4: a hidden plan closes with its subject; a scene's unanswered mysteries end with it (2026-11)

*(Amended 2026-11-25 by overhaul 2 D16, issue #386: a turn of the scene carries its unanswered mysteries into the next scene — they are retired at every scene end but a turn.)*

**Decision:** (the maintainer's answer A, 2026-11-17.) The code closes a plan
as its subject ends, whatever the narration that ends it says or does:
- **An expedition's plan** (about its track, by id) is **resolved** when the
  track completes — Finish an Expedition, the Progress Tracks panel's
  Complete — and **retired** when the track is removed
  (`progressTracks.js` → `secrets.closePlansAbout`).
- **A vow's plan** (about the vow, by its `vowId`) is **resolved** when the
  vow is completed — fulfilled or forsaken (the pipeline marks every copy
  completed), or closed on the sheet — once no copy of a shared vow is left
  open, and **retired** when its last copy is deleted (the canonical GM's
  `updateItem` / `deleteItem` hooks, `secrets.registerPlanSubjectHooks`).
- **A scene's unanswered mysteries** — a posed question, a countdown's "what
  happens when it runs out?" — are **retired at scene end**, with their
  clocks (`sceneLifecycle.endScene`, and an empty scene a new one replaces →
  `secrets.retireSceneMysteries`). An answered one (its truth revealed) is
  left as it is; a clock an open scene challenge holds stays the challenge's.
- A closed plan's clock leaves with it (`retirePlanClock`). The write keeps
  the plan's narration stamp (`keepStamp`), so an X-Card on the narration that
  decided it still takes that decision back.
- **The narration that ends the subject still has the plan in play**: the
  Finish an Expedition or Fulfill Your Vow beat names it among its
  `endingTrackIds`, and a plan its subject's end resolved is in play for that
  beat (`skeletons.planInPlay`) — shown under UNREVEALED, decided and
  revealed by its sidecar (`applyPlanSideData` / `revealedTruthsOf`
  `endingSubjectIds`) — so the end it was told to reveal is still revealed
  (Phase 3).

**Reason:** nothing closed a plan but the narrator's own `resolved` or a GM's
Retire. A finishing narration that omitted it, failed or was paused left a
finished expedition's, a fulfilled or forsaken vow's and an old scene's
mystery plan active: in every world snapshot, under every player's
Unanswered questions, a countdown still turned by every price, and the plan a
waypoint's peril picked (issue #362 AC11) — the coverage rows NARB "Nothing
closes a plan", SKEL 5, SESS D4 and FC D2.

**Rejected:** *Leaving it to the GM's Retire* (answer B) — the plans pile up
for the whole campaign unseen by anyone but the GM. *Resolving after the
finishing narration* — the narration's own plan writes run fire-and-forget,
and a close racing them dropped its reveal; the close is at the state change,
and the ending beat reads the resolved plan instead. *A sheet-rolled
fulfilment that leaves the vow Item open* closes nothing until the Item is
completed — the vow is open in every other reader until then too.

---

## The world snapshot: the whole world state, frozen and cached for the session (2026-11)

**Decision:** ([#357](https://github.com/jamesrmedford-alt/starforged-companion/issues/357); the maintainer's answers of 2026-11-14 — "all plans go in", "scene boundaries and major oracle rolls, new plans, etc.", "no size limit", "make that list accessible for later modifications", "also, at sector creation". Phases 1–3 are built; phase 4 is open, below.)

- **The narrator is sent the whole world state as one stored, cached block.** At a narrator call the world is read into **units** — one per durable record: a sector, an entity card, a faction, a threat, a lore entry, an earlier session's summary, a hidden plan — and rendered once as the **snapshot** (`narration/worldSnapshot.js`). The text is stored and that stored text is sent, byte for byte, on every narrator call until a new snapshot is taken. This widens #287 §F's tier B to the whole world and supersedes §F2, F4 and F5; #287's scene transcript (tier C) and budgets (F3) are not part of it.
- **It is a frozen copy, never a live mirror.** A cache read needs the cached text identical to an earlier request's, and something in the world changes on nearly every beat; a block that followed the world would be rewritten on nearly every call, at the one-hour write price. The records stay the canonical stores. The snapshot is a dated copy only the narrator's request reads, and nothing reads a fact back out of it. What `rules/reachability.md` §5 asks of a mirror — written through on every change — is met beside it: each call compares the world against the snapshot's manifest (each unit's key and a hash of its text) and sends every unit made or changed since, in full, under **CHANGED SINCE THE SNAPSHOT**, which the prompt says wins.
- **The request is four blocks** (`narratorPrompt.js` `buildNarratorSystemBlocks`, `splitNarratorSystemPrompt`; `narrator.js` `narratorSystemBlocks`): the standing rules, the snapshot, this narration (the mode), the context. The first three each close on a one-hour cache breakpoint — the API takes four, the longer lifetime first. A change to the rules rewrites all three; a new snapshot rewrites the snapshot and the mode block; every prose mode reads the first two. Without a snapshot the request is P2-23's three blocks, unchanged.
- **What the snapshot holds**, in this order, each section under the standing line its per-beat block carried: every sector (what it is, its passages, and who and what is in it, by name) · every recorded entity's card (`formatEntityCard`) · the whole faction landscape · every threat not resolved · all confirmed lore, the places recorded with no card, and the `!lore` recap · the newest three earlier sessions' summaries (the mint's `previousSessionSummary` and each Session Log page's story) and what stands open (the open vows and tracks, by name) · every active hidden plan — a decided one as UNREVEALED shows it, an undecided one by its heading and rolls. Units are sorted by their stable key (a host document id, a page id, a plan id); no timestamp and no count is rendered.
- **What stays out**, because it changes within a session: the scene frame and ledger, CORRECTED, ship position, character state, the party, clocks, open tracks' progress, recent oracle results, this session's rolling summary, the campaign recap, oracle seeds, the vow the scene serves. The never-dropped tiers (`rules/narrator-memory.md` invariant 4) render on every call, as before. An uncharted site is out too (the sector's discovery record not yet `discovered`): nothing names it until it is charted. A record in play that the snapshot leaves out still has its card in the context, as before.
- **The context names what is in play** (**IN PLAY NOW**, `formatInPlayBlock`): the active sector, the current location, the entities relevance and the scene frame's cast matched, the four most urgent threats — each by name and id. Chosen exactly as before (`resolveRelevance`, `addSceneFrameCast`, `selectRelevantSkeletons`): the snapshot holds the content, the list says where to look. The per-beat sections the snapshot covers — LAST SESSION, ACTIVE THREATS, FACTION LANDSCAPE, ESTABLISHED LORE, WORLD LORE, CURRENT LOCATION, ACTIVE SECTOR, ENTITIES IN SCENE and UNREVEALED's plan entries — are not sent, so nothing is sent twice.
- **All active plans go in (decided).** Today a beat was shown at most four, within 600 tokens. Every active plan is now in every call, in a section of its own, under the rule that the narrator uses only the plans UNREVEALED names for the narration; the rest are background it must not draw on, hint at or advance. UNREVEALED keeps its rules and DECIDE NOW in the context and names the plans in play by heading and id. **For:** a plan can no longer drop out of view because the prose used another name for its subject (#354 P2-30). **Against, and watched:** more hidden truths in view is more chance to hint at one. If a playtest shows hinting, the plans' section can be narrowed to the plans in play without redoing the layout.
- **When a new snapshot is taken — one table.** `narration/snapshotEvents.js` `SNAPSHOT_EVENTS` is the list: one row an event — an id, what it is, and whether it takes a new snapshot. Every trigger site reports its event by id to `reportSnapshotEvent`, which looks the id up; no trigger site decides for itself, and the checks the store makes at a call go through the same table (`snapshotCauses`). The events that do not count are rows too, set to `false`, so turning one on is a one-word change. An event marks the snapshot out of date (a world setting of its own, `worldSnapshotEvents`: an id and a time, nothing of the story — since issue #362 D3 one opaque mark and its time, the events behind it kept in the reporting GM's memory and the snapshot page's log); the next narrator call takes the new one, so several events between two calls cost one snapshot, which holds all of them.

  | Event | Takes a snapshot | Reported by |
  |---|---|---|
  | `session_begin` — Begin a Session | yes | `applyBeginSession` |
  | `no_snapshot` — a narration finds none stored for its session | yes | the store, at the call |
  | `scene_started` / `scene_ended` — the GM's `!scene start` / `!scene end` | yes | `handleSceneCommand` |
  | `plan_made` — a hidden plan is made | yes | `secrets.js` `createSkeleton` |
  | `plan_decided` — a narration decides or corrects a plan | yes | `applyPlanSideData` |
  | `plan_revealed` — a plan's truth is revealed | yes | `applyPlanSideData`, the GM's Reveal now |
  | `plan_resolved` — a plan's story ends | yes | `applyPlanSideData`; `closePlansAbout` (its track completed, its vow closed — issue #362 D4) |
  | `discovery_rolled` — Make a Discovery or Confront Chaos, once narrated | yes | `narrator.js` `reportNarratedMove` |
  | `new_enemy_revealed` — a price reveals a new enemy | yes | `reportNarratedMove`, `reportNarratedOracle` |
  | `sector_created` | yes | `storeSector` |
  | `sector_details_written` — a new sector's settlement descriptions land | yes | `applyStubsToSettlementEntities` |
  | `entity_recorded` — a new entity is confirmed or created | yes | `registry.js` `registerEntityId` (every creator registers there) |
  | `threat_recorded` — a threat recorded at significant salience or above | yes | `routeWorldJournalResults` |
  | `xcard_played` | yes | `suppressScene` |
  | `fact_retracted` — a strike or a correction, and its copies | yes | `propagateRetraction` |
  | `plan_edited` / `plan_retired` — a GM's edit or Retire; a plan whose subject is gone, or an ended scene's unanswered mystery (issue #362 D4) | yes | `editSkeleton`, `retireSkeleton`; `closePlansAbout`, `retireSceneMysteries` |
  | `entity_detail_removed` — a narrator-added detail is taken off a recorded entity's card (issue #362 AC65) | yes | `entityPanel.js` `applyEntityEditFromRelay` (the Entities panel's Remove); `registry.js` `registerSheetNotesRemovalHook` (text deleted or reworded on a sheet's Notes tab — issue #364) |
  | `record_removed` — a record the snapshot holds is gone or no longer stands | yes | the store, at the call |
  | `changes_large` — the changes since have grown large | yes | the store, at the call |
  | `cache_expired` — no narrator call for an hour | yes | the store, at the call |
  | `oracle_seed_envisioned` — a routine "envision" seed | no | `reportNarratedMove` |
  | `oracle_yes_no` — a yes/no from Ask the Oracle | no | `reportNarratedOracle` |
  | `oracle_table_rolled` — a table rolled with `!oracle` | no | `reportNarratedOracle` |
  | `price_paid` — a price that reveals no new enemy | no | `reportNarratedMove`, `reportNarratedOracle` |
  | `plan_progressed` — a plan's clue shown or step played | no | `applyPlanSideData` |
  | `sector_switched` — `!sector` | no | `handleSectorCommand` |

  `docs/flows/narrator-context-flow.md` carries the same table. `tests/unit/worldSnapshot.test.js` fails when a site reports an id that is no row, or a row has no reporter. If tuning between releases is wanted, the table can go behind a world setting: every trigger already reads it. That is not built.
- **A move's own events are reported once its narration is written**, not at the roll. An event marks the snapshot for the *next* narrator call; reported at the roll, the move's own narration would take the new snapshot before the discovery had been told, and the plan it then files would take another.
- **The snapshot must never keep asserting removed content.** Every retraction path takes a new one: the X-Card and `propagateRetraction` report their events, a GM's edit or Retire of a plan reports its own, so does the Entities panel's Remove of a narrator-added detail (issue #362 AC65), and — the backstop for every other path, a `!journal lore … rumour`, a deleted Actor, a superseded narration's plan — a unit the manifest holds that the world no longer has is found at the next call (`record_removed`). A new snapshot is the canonical GM's to take: a narration that finds one due on another GM's client is sent with none, never with the one held.
- **Size and age.** A new snapshot is taken when the changes pass 2,000 estimated tokens or a quarter of the snapshot (`CHANGES_MAX_TOKENS`, `CHANGES_MAX_SHARE` — a starting point: a new snapshot pays for itself after about 2 × (snapshot size ÷ changes size) calls), and when no narrator request has carried a snapshot for an hour — the cache entry has lapsed, so that call pays for a write whatever is sent. The hour counts from the last request this client sent, the snapshot's own time and the session's newest narrator card, whichever is latest, so a reload does not read as an hour's silence. **There is no size limit** (decided): cost per read and per new snapshot grows with the world, and the Narrator Usage page shows both.
- **Where it is stored.** One page of the GM-only World Journal — Secrets journal, its record in the page's `worldSnapshot` flag (`narration/worldSnapshotStore.js`): the text holds the hidden plans, and a world setting is sent to every client. The page's body shows the GMs the snapshot and a log of new snapshots with what caused each. Written by the canonical GM only; read by a GM's client only. It survives a reload: the next narration sends the stored text and reads the same cache entry. **Narration on a player's own key** (no keyed GM connected) cannot read the page: it sends no snapshot and selects per beat, as before.
- **Pre-warming.** With no opening narration to follow Begin a Session (the galley vignette unticked, no clock vignette), `prewarmNarratorCache` sends the rules and the snapshot with `max_tokens: 0`, which writes the cache and returns no text. It is built the way a narration's request is, on the narration model, with the thinking setting `api-proxy.js` gives every narrator call — a different one would write an entry nothing reads — and it does not stream. An opening narration shares both blocks and warms the cache itself, so nothing is sent ahead of one.
- **One switch.** World setting `worldSnapshot` (Companion Settings → Narrator, default on). Off: no snapshot is taken or sent and no event is marked. No other knob (`rules/narrator-memory.md`, "don't add knobs before using the existing ones").
- **The retired caching beta header is gone.** Seven call sites sent `anthropic-beta: prompt-caching-2024-07-31`. Checked against the current prompt-caching documentation (2026-11-14): caching and the one-hour lifetime (`cache_control: { type: "ephemeral", ttl: "1h" }`) need no beta header, and the smallest cacheable prefix on Sonnet 5.5 and Haiku 5.5 is 512 tokens.

**Open — phase 4: where the mode's instructions go.** Tracked in [#360](https://github.com/jamesrmedford-alt/starforged-companion/issues/360), with the acceptance checks. They are where P2-23 put them: a cached block of their own, now after the snapshot. The alternative (#287) moves them into the final user message, with one narrator voice for every prose mode in the rules. Either may shift the narrator's voice, so the issue asks for both to be compared on real narrations before choosing; that needs a played session with a key. Until then the system-prompt placement stands.

**Not verified against the live API.** Nothing here was run against Claude: that reads now happen, that a narration is quicker, that the voice has not drifted and that no hidden plan is hinted at more than before are the acceptance checks for the next played session (the issue's "Acceptance"). The Narrator Usage page's Cache read column and the snapshot page's log are where to look.

**Reason:** the alpha 23 playtest (v1.8.1): 27 narrator calls, 0% of prompt tokens read from the cache, every call writing 8,868–9,825 tokens at the write price. P2-23 fixed the 2,750 tokens of fixed instructions; the other 6,000–7,000 tokens of each call were world and per-beat content, chosen per beat by keyword.

**Rejected:** *a snapshot that follows the world* — rewritten on nearly every beat, it costs more than no cache. *A two-hour cache* — the lifetimes are five minutes and one hour; a read restarts the hour at no charge, so one write serves a session whose narrations come less than an hour apart. *Storing the snapshot in a world setting* — sent to every client, with the hidden plans in it. *Each trigger site deciding for itself whether to take a snapshot* — the list was asked to be one table. *Reporting a move's events at its roll* — see above. *Keeping the keyword-picked sections beside the snapshot* — everything would be sent twice.

---

## Issue #354 (alpha 23 playtest part 2): dialogue is not a move, the spotlight is opt-in, a reverted price is whole (2026-11)

**Decision:** ([#354](https://github.com/jamesrmedford-alt/starforged-companion/issues/354); the maintainer's answers of 2026-11-13 to its six open questions.) The guiding principle is issue #348's: corrections, not reversals — "depict, do not offer", the optional closing move hint and the classifier → interpreter → resolver pipeline all stay.

The six answers:
- **P2-02 — Balanced Mischief stays in kind.** A Balanced misread may change the stat or pick a neighbouring move; it never turns a line of dialogue into a travel, fate or suffer move. The framing says so, and `interpreter.js` `keepMischiefInKind` holds it in code: a reading the model marked as a misread (`mischiefApplied`), of a line the classifier placed in a social scene, that lands on an exploration, fate or suffer move is put back to the move the classifier named. Chaotic keeps its freedom. A reading that is not a misread is untouched, so issue #348 PT06's reroute (a journey through uncharted space is an expedition) stands.
- **P2-04 — both narrowings of the Connection rule.** The classifier leans toward MOVE only for a line that presses someone for something they are reluctant to give, or tests or deepens the relationship, *and* only when that someone is one of the speaker's own connections — the bond Items on that character's sheet (`actorBridge.readConnections`), not every NPC card. Under FOLDER-002 every named individual is a connection-type card, so "the addressee is a Connection" had come to mean every tracked NPC. Plain conversation and an everyday action with nothing at risk are narration, whoever they are with.
- **P2-05 — the minimum line length stays, and says so.** A line under ten characters is still read as table talk (short out-of-fiction chatter must not be narrated). Its author is told, on their own client, and the line goes back in their chat box. Not accepted: narrating any line with a word in it, or giving the classifier a "not part of the fiction" answer.
- **P2-07 — Rotating Spotlight defaults off, with a one-time switch-off.** Saving the Narrator tab stores every field, so a default flip alone would reach almost no existing world: the canonical GM switches a stored "on" off once at world load, whispers the GMs why, and marks the world (`narratorSpotlightDefaultOffApplied`). A GM who ticks it again keeps it. This amends "Multiplayer spotlight is implied by narration", which recorded "(world, default on)". The rotation still counts characters, not players — it was not gated on connected users.
- **P2-10 — free-flow asks Burn / Improve / Keep before a result's price and narration**, as a Batch Mode round asks before its narration. A result whose card offers Burn Momentum or Improve Result is *held* (`rollMove`'s `holdForUpgrade`; `moves/heldResult.js`): the card posts with **Keep the result**, the move is recorded so the buttons are live, and nothing is paid or narrated. Keep pays the price and narrates; a burn or an improvement finds nothing paid — nothing to undo, nothing struck — and its narration is the move's one narration, told the player's own line, after paying the held price if the upgraded result pays one too. The roller going on keeps it: their next line or move ("burn momentum before applying any other effects of the move"), or a consequence chosen on the outcome's choice card. What the wait needs is on the card (`flags.awaitingUpgrade`), so it survives a reload and any GM can press Keep. This goes further than a round, which pays the price at the roll and holds only the narration — the round was not changed. Results that offer no upgrade are paid and narrated at once, as before. **A world setting, "Ask before paying and narrating" (`holdResultForUpgrade`, default on), switches it off** — not asked for in the decision; added because the flow could not be played in Foundry before it shipped, and because off keeps the earlier pay-then-undo flow (which a round's rolls still use) reachable from free-flow and its tests on it. Remove the setting once the held flow has been played, if the table has no use for the old one. Known limit: a held result whose roller never acts again, and whose card nobody presses, stays held — End a Session does not settle it (superseded by issue #362 D5: only the roller's own line or action keeps a held result, and End a Session and switching Batch Mode on keep every one).
- **P2-16 — a "No one" choice beside Confirm on free-flow New Entities cards.** Amends issue #342 D3, which kept one Confirm on free-flow cards: a person's row now asks whose connection they are on every card — the narration's PC by name, and **No one**, which records the person with no bond Item on anybody's sheet (the `noBond` path a round's card already had). A Confirm that always bonded put a hostile stranger on a PC's sheet as a relationship. *(Amended 2026-11-25 by overhaul 4 D4, issue #385: "No one" is gone — every person's Confirm records them with no bond Item, and the row offers 🤝 Make a Connection.)*

What the fixes established:
- **A line can make no move (P2-01).** The interpreter may answer `"moveId": null`; `readMove` returns that — or a low-confidence reading outside a fight — as `noMove`, and the line is narrated as a paced line with the classifier's move offered on its card. Not when a roll was asked for (`!roll`, a round's "Roll a move instead") or with pacing switched off, where every line is a move as before. A reply that names no move at all, or cannot be parsed, is a failed reading: it goes to the confirm dialog, never to narration. The confirm dialog's **No move — narrate** and the "Not rolled" notice's **Narrate it — no move** narrate a typed line as it stands. A confidence threshold on the classifier was considered and withdrawn (P2-03): four of the seven unwanted rolls scored 75–80%.
- **The classifier's reading is the interpreter's context (P2-02).** On a MOVE decision the router hands on the move the classifier named (`nominatedMove`), its category and its reasoning; the interpreter takes them as a hint, not a ruling. Disagreement between the two is not treated as "not a move" — one of the playtest's five disagreements was a correct refinement.
- **The interpreter is told who is speaking (P2-06)**, in the narrator's words. And "inter-PC tension is roleplay, not a roll" holds on a MOVE decision too: a social move read into a line that names another PC and no tracked NPC is narrated.
- **"You" is one character for a whole card (P2-08).** In second person the acting character is "you" and is named only in dialogue; every other PC is named. The SPOTLIGHT block takes the narration's resolved perspective, ends on whoever the last line of dialogue is spoken to, and asks only what a character does.
- **A reverted price is reverted whole (P2-09).** Update to "Burn Momentum reverses Pay-the-Price side effects", which left Withstand Damage and Companion Takes a Hit out "until a playtest shows it matters": the price's receipts now include the vehicle integrity or companion health its route took (`ptpReversals.assetDeltas`), a burn or an improvement puts it back — as a restore, which the battered rule does not refuse — and the price's own cards are struck as its narration is. The at-0 results a hit posted (the Vehicle Damage table's text, "companion destroyed") are advisory text on a card that is struck with it; nothing else was applied for them. A burned result that pays the price too keeps it.

- **One thing has one record, whatever it is called (P2-15 – P2-17, P2-30).** Names are compared by one shared, pure module (`entities/nameMatch.js`), and each caller keeps the decision about what a match means. A *person* matches under part of their name or a near spelling (the dedupe gate treats any such match as "already known"); a *place or thing* when one name is inside the other as whole words (lore routing takes it only when exactly one record answers — two is nobody's, and the fact stays world lore); a *threat* or a *plan's subject* when one name is the other with more said, or its start or end. Names with no word in common never match in code: only someone who read the scene knows "the second presence" is the escort. This sits beside "Placeholder figures are renamed in place; genuinely-named entities are never auto-merged": nothing here merges two existing entity records — it stops a second one being started. The one merge is of duplicate *threat pages*, and only when a GM asks: the others are closed as resolved and marked `mergedInto`, never deleted.
- **A threat's severity is one of four words (P2-15).** `immediate | active | looming | resolved`. Anything else given as a severity is read as the one it means ("high" → immediate) or, when it is a sentence, kept as the threat's summary and a history line. The detector is shown names and severities apart, and names a threat by its name alone.
- **A contradiction's card shows the fact, not a pointer to it (P2-19)**: the recorded value read from the ledger the audit was given, and the narration's own words.
- **Narration length is a word budget (P2-20).** The Length setting keeps its 1–6 range and its meaning as "about that many sentences of ordinary length", but the narrator is given words: 22 a step, never more than 28, in at most 1.5 sentences a step, none over about 30 words (18 with audio narration on). At the default 3 that is about 65 words, at most 85, in at most 5 sentences — roughly half what the playtest's beats ran to. The constants are in `narration/proseVariety.js`; they are the tuning point.
- **The narrator writes plainly, and the module varies the beat (P2-21, P2-22, P2-27).** "Vivid, atmospheric prose" is gone from every role; a standing PROSE rule allows at most one comparison a narration. What a rule cannot hold — not repeating an image, not building every beat the same way — the module does: it lists the comparisons the session's last six narrations made (a regex over the cards, nothing stored) and picks one of five shapes for each beat by its place in the session, so two in a row never share one. Levity's permission is restated with the beat, where the miss is. Not accepted: storing used images or the last shape in campaign state — both follow from the narrator cards, the ring's own source, so there is no second store to drift. (Issue #364: the shape is now stamped on the beat's own card, `beatShape`, so a deleted card no longer shifts the count; it is still read from the cards.)
- **The narrator's system prompt is ordered by how often each part changes, and cached in parts (P2-23).** `standing` (voice rules, safety, truths, premise, the sidecar format, NPC markup — the same for every prose mode), `mode` (role, perspective, length, permission class) and `beat` (everything else); the request caches the first two, each on its own breakpoint, for one hour — a table's beats are often more than five minutes apart, and a read restarts the hour. This **reverses "the sidecar instruction is appended last so it is the most recent guidance the model sees"**: the instruction is now in the cached standing block and the context closes on RESPOND NOW, a pointer to it that names no key. The issue's lower-risk variant (role first, one cached block per mode, no reordering) was not taken: the two modes that alternate all session would share nothing. `rules/narrator-memory.md` invariant 7b holds the layout; `narratorPromptBlocks.test.js` fails when a per-beat value reaches a cached block. **Not verified against the live API** — neither that reads now happen nor that the sidecar is still returned on every reply; the Narrator Usage page's Cache read column and the sidecar-missing warnings are the checks, on the next played session. If compliance drops, the fallback is the variant above, not moving the instruction back into an uncached block.
- **"Delayed or put at a disadvantage" is a routed price (P2-12).** The Pay the Price table leaves purely fictional results unrouted on purpose; this row is not one — it names Lose Momentum's own trigger. It costs −1, as the table's other routes do.
- **A change the module reports on its own card is not also posted as the system's note (P2-13).** Issue #348 PT14 re-spoke the ironsworn system's change notes as Gamemaster notes; where a suffer card (or a burn's move card) already says the change, the note's create is cancelled instead (`actorBridge.withoutSystemNotes`). Every other module write keeps its note — a move's own momentum, a session focus — because no card of the module's says it. The Resist button the issue's first draft asked for was withdrawn there: the optional resist above 0 stays a typed move (#330 D3).
- **The narrator may open a plan for an enemy it introduces (P2-29).** A sidecar key, `newThreats`, as `openQuestions` is for a posed question: the module rolls Character Role, Goal and Disposition once and files the plan undecided; the next narration decides it. The narrator names it — the module does not guess enemies from prose. At most two a narration; never for a subject already planned under any name, or a player character.
- **Which names are one enemy is the narrator's to say when the names share nothing (P2-30).** Code matches names that share a word (`nameMatch.sameSubject`); for the rest, a narration deciding a being is shown the beings already planned and may answer `sameAs`. The existing plan wins: it keeps its truth and takes the other name as an alias; the waiting plan is retired, not deleted, and both writes carry the narration so the X-Card undoes them. `sameAs` is honoured only for a plan not yet decided — two decided plans hold two truths, and choosing between them is a GM's (Retire).
- **A player's oracle question gets its odds from the GM, not its roll (P2-31).** The roll, the card and the dice stay on the player's client; only the odds are asked for, over the module socket, and only the odds word comes back — the plan, its truth and its id never leave the GM's client. This is the first request/answer exchange on the module socket (gmRelay actions return nothing to the requester); it lives in `oracleConsult.js`, not in the relay table. Rejected: moving the whole roll to the GM (the card would be the GM's, and every yes/no would wait on the GM even with no plan to consult). Fail-open after eight seconds.
- **Every Claude call says what made it (P2-24).** `apiPost` takes a `label`, and each caller passes one; the API Log prints it. The Narrator Usage page splits a reply's output between prose and the fact block by character share — an estimate, not a token count.

**Reason:** the alpha 23 playtest part 2 (v1.8.1, one user running two characters): six of eight lines of dialogue went to the roll dialog; seven of eleven narrations ended on a prompt to a named character; "I cannot" was ignored for six minutes; a burned miss kept the ship damage its price dealt.

**Rejected:** *"when the classifier and the interpreter disagree, don't roll"* — it would have blocked the correct expedition reroute and switched Mischief off. *A classifier confidence threshold* (P2-03) — see above. *Gating the spotlight on connected players* — optional in the issue; the setting is off by default and says what it counts.

---

## The narrative skeleton, Phase 4: NPC agendas, vows and discoveries planned; the GM's "has a plan" markers (2026-11)

**Decision:** (issue #353 Phase 4, "When a skeleton is made" and "What the
GM sees".)
- **A person recorded gets an agenda plan** — Make a Connection's
  auto-create, a named NPC the GM confirmed from the draft card (a person, no
  connection — overhaul 4, D4), the inciting vow's target (a person linked to
  the vow — D5) (`planNpcAgenda`): an `npcAgenda` plan about the NPC's card
  by its id, connection or not, its rolls their goal and role (the seed's), a Character
  Disposition and an Action + Theme for what they hide. Its truth is left to
  the next narration they are in (DECIDE NOW), not decided at creation — the
  capture that made them has no narration left to write it. One plan an NPC
  (by card id, or by name); the canonical GM's; stamped with the capture's
  narration, so the X-Card that takes the card away takes the plan too.
- **A vow sworn is asked what is really behind it** (`vowPlanRequest`: an
  Action + Theme): its swearing scene decides the `vow` plan, about the vow
  by its stable `vowId`. No scene (switched off, no key, a failure): the
  request is filed with its roll alone (`fileRequestedPlan`) for a later
  narration to decide. *Amended by issue #410's slice 7:* not a vow that
  asks who — its oath asks for no plan, and its first milestone decides it.
  A vow's plan is in play while its vow is **the one
  this scene serves** (R3's ladder, `openThreads.readSceneVow`: an open
  track's linked vow, the session's quest focus, or the only vow in play —
  matched by the vow's id across its copies, or its name), when the fiction
  names it, and in the narration of the **Fulfill Your Vow** that scores it
  (its `vowId` among the tracks the beat ends — `endingTrackIds`, as Finish
  an Expedition's track) — never every open vow every beat (with three vows
  open they would crowd out the scene's plans).
- **Make a Discovery and Confront Chaos keep what their find means**: their
  oracle rolls (less any price) ask the narration for a `discovery` plan,
  decided with the beat that shows the find.
- **"Has a plan" markers** (decided: plans hidden from players; the GM sees
  they exist): an NPC card's row in the Entities panel, an expedition's row
  in the Progress Tracks panel and a threat's row in the World Journal panel
  show a small ◆ on a GM's client only — no content (`plannedSubjects`:
  ids and names, never truths). A player's client never builds them.
- **A subject's name with filler inside** ("Free the Kessan miners") is
  found in its own words — the matcher dropped filler from the name but not
  from the passage, so such a name never matched its own text.

**Reason:** the issue's triggers name a connection made, a vow sworn and a
discovery made; without a plan, an NPC's motive, a vow's real stakes and a
find's meaning are improvised fresh each beat — the drift this issue exists
to stop.

**Rejected:** *deciding an NPC's agenda at creation with a Claude call of
its own* — the decided design is the narrator's sidecar first, a planning
call only if that proves too thin. *Every open vow's plan in every beat* —
the token cap would drop the scene's own plans. *Markers that show the
plan's kind or a hint* — any content on a shared screen leaks it.

---

## The narrative skeleton, Phase 3: plans paced by clocks, countdowns made real, expeditions planned (2026-11)

**Decision:** (issue #353 Phase 3, "Tie-ins to existing mechanics".)
- **Threat ↔ clock.** A decided threat plan with an escalation step gets a
  clock it owns (`planId` on the clock, `clockId` on the plan): a threat the
  fiction revealed is the scene's — a 4-segment **tension** clock, turned by
  each Pay the Price; a significant World Journal threat is the campaign's —
  a 6-segment **campaign** clock, rolled at Begin a Session. At most
  `MAX_PLAN_CLOCKS` (4) plan clocks run at once (every tension clock turns
  on each price). When the clock fills, its trigger vignette plays the plan's
  next step — **marked played by code** (the vignette's `reveals`, added
  whatever its sidecar says), not left to the model — and the clock goes back
  to empty for the step after, or retires when none is left. A countdown's
  mystery with no step left plays its answer coming out.
- **A countdown the prose starts is a real clock** (the sidecar's
  `countdown` — the trigger table's "a countdown introduced in the
  fiction"): tied to the plan its `about` names (by id, or its subject's
  name), else a new mystery — "What happens when <it> runs out?", its answer
  rolled and decided by the next narration. One clock a plan; a countdown of
  a running clock's name is not made again.
- **The standoff ↔ scene challenge.** A countdown made in a scene with no
  scene challenge open offers the GMs one (`sceneChallengeOffer.js`): a
  whispered card whose **Begin the scene challenge** makes the track with
  the countdown's clock as its tension clock (`addProgressTrack`'s
  `tensionClockId` — no second clock). A GM's press, claimed once on the
  card, run on the canonical GM (gmRelay `sceneChallenge.begin`). Scenes stay
  manual (R2, decided): the module offers the challenge, never ends a scene.
  *(Since overhaul 2 D1, 2026-11-25, a scene challenge begun or ended turns
  the scene.)*
- **A narration's clocks and plans leave with it** — and, since issue #362
  AC33, the pacing of a plan clock it played a step of. A clock a narration
  started carries its `narrationId`: the X-Card's pause write drops it, and a
  narration a **Burn Momentum or Improve Result supersedes** takes back its
  plan writes and its clocks too (`retractSupersededNarrations` →
  `undoNarrationEntries(ids, { categories: ["secrets"] })` and
  `removeClocksMadeBy`) — the price that revealed a new enemy, or the trigger
  a rewind undid, did not happen. (Before this, a burned narration's plan
  stayed in play.)
- **Expedition ↔ progress track.** An expedition an Undertake an Expedition
  begins asks its narration to plan it (`expeditionPlanRequest`: two Space
  Sightings of the region for waypoint ideas, an Action + Theme for the
  end), about the track by id: its truth is what waits at the end, its clues
  the waypoints in order, its escalation the danger along the way. It is in
  play while the track is open, and in the narration of the Finish an
  Expedition that completes it (`endingTrackIds`), told to reveal the end.
- **A chosen complication** plays the in-scene plan's next escalation step —
  a waypoint's peril the open expedition's — so it has something concrete to
  be; marked played with the complication's beat.
- **Ask the Oracle consults the plan** (decided, every Mischief setting): a
  yes/no whose question names a decided plan's subject is rolled at odds one
  Haiku call sets from the plan's truth (`oracleConsult.js`), so the answer
  cannot contradict it. Only a GM's roll: `!oracle yes` is rolled on the
  typing client, and the plans are the GM's (known-issues
  ORACLE-CONSULT-PLAYER-ROLL). Fail-open: the player's odds stand.
  *Amended by issue #354 P2-31:* a player's roll asks the canonical GM for
  the odds; see that entry.

**Reason:** the playtest's count and pulse ran ten beats with no clock
behind them, and its hour-long standoff never became the structure
Starforged has for it. A plan that escalates only when the narrator
remembers to does not escalate.

**Rejected:** *every tension clock for every plan* — each price turns them
all; capped, and a campaign-level threat paces on the campaign clock.
*Leaving a played step to the model's sidecar* — a vignette written to play
the step is the step. *Moving every player's yes/no to the GM* — a routing
change beyond this issue; recorded as the residual.

---

## The narrative skeleton, Phase 2: reveals follow move outcomes; a revealed truth is a stated fact; significant threats are planned (2026-11)

**Decision:** (issue #353 Phase 2.)
- **The sidecar's `reveals`** records what a beat showed of a plan, by the
  ids UNREVEALED lists (`[c1]` a clue, `[e1]` an escalation step): clues
  shown, the truth revealed (`"truth"`), the step it played, and
  `resolved` when the subject's story ends. Only what the beat actually
  showed — a beat that does not touch a subject leaves it alone. Applied on
  the canonical GM, stamped with the narration's id; the X-Card restores the
  plan to its version before (`undoNarrationEntries`).
- **A revealed truth becomes a stated fact**: a truth of the narration's own
  in the scene ledger (`revealedTruthsOf`, added to its `newTruths` before
  `applySidecar`) and confirmed lore, both stamped with its id, so the X-Card
  retracts them with the reveal. The oracle rolls behind it are then shown to
  the table (decided: hidden until revealed) — a card the X-Card leaves
  (known-issues SECRET-ROLLS-CARD-XCARD).
- **A resolved plan leaves play** (`status: "resolved"`): it is no longer
  shown to the narrator, and stays in the journal.
- **A threat recorded at significant salience or above gets a plan**
  (`planSignificantThreat`, from the detection pass's
  `routeWorldJournalResults`): its subject is the threat page, by id; its
  agenda is rolled on Action + Theme and its truth decided by the next
  narration it is in play for. Rated explicitly — the capture gate lets an
  unrated threat through, the plan does not. A plan already filed under its
  name (a new enemy the narration named) is linked to the page instead of a
  second one.
- **An immediate threat's plan is in play every beat** (relevance, by the
  World Journal threat's name); any other plan only when its subject is.
- **The planning call is still not built** (decided: only if the sidecar
  proves too thin; nothing has shown that yet).

**Reason:** issue #353's "Reveals follow move outcomes" and "Reveal
tracking": a plan that is never marked revealed is replayed as a fresh
mystery, and a reveal that is not a stated fact can be contradicted the next
beat.

**Rejected:** *reveal one clue per beat* — the issue's own revision: a reveal
on every beat would spend the plan in a few turns; reveals follow the
outcomes of moves that touch the subject. *A rolls card the X-Card deletes*
— a new X-Card path for a card that names no removed content.

---

## The narrative skeleton: hidden plans in a GM-only Secrets journal, decided by the narrator, played toward (2026-11)

**Decision:** (issue #353 Phase 1; every question in the issue was settled by
the maintainer on 2026-11-13.) When the fiction introduces something that
carries a mystery, a threat or an arc, what is true about it is decided at
that moment, kept where players don't see it, and handed to the narrator as
unrevealed:
- **The store** is the World Journal — Secrets journal: one page per plan,
  its record in the page's `secretEntry` flag (`src/world/skeletons.js` the
  shape, `src/world/secrets.js` the store). The journal is made with **no
  player permission** (`worldJournal.js` `GM_ONLY_CATEGORIES`). A plan links
  to its subject **by id** where it has one (a scene, an entity, a track, a
  vow), its name being the fiction's.
- **Writes from narration run on the canonical GM** (`applyPlanSideData`,
  called from the sidecar apply — a relayed sidecar's too, with the plan
  requests it was given) and are **stamped with the narration's id**, so the
  X-Card takes a plan back with the narration that made it, and restores the
  version before a narration that changed it (`undoNarrationEntries` covers
  the Secrets journal). The GM's Secrets panel writes on any GM, and the GM
  then owns the plan.
- **Who decides a plan: the narrator, in its own sidecar** (decided). The
  sidecar gains `plans` (a decision, by the id it was shown) and
  `openQuestions` (a question the prose poses that the characters are meant
  to answer). A narration is asked to decide (UNREVEALED → DECIDE NOW) the
  plans its seeds introduced — a price that revealed a new enemy, by ref, with
  its Character Role / Goal / Disposition — and any plan whose rolls are in
  but whose truth is not. If it decides none, the plan is filed with its rolls
  alone and the next narration where it is in play is asked ("keep the raw
  rolls as the skeleton"). **The planning call is not built**: it is built
  only if the sidecar proves too thin (decided).
- **A posed question is a mystery**: its hidden answer is rolled once (Action
  + Theme and Descriptor + Focus) and decided by the next narration it is in
  play for. The same question posed again in the scene is the same mystery.
- **The narrator sees** [6.6] UNREVEALED: the active plans whose subject is
  in play (made in this scene; its entity matched or in the frame's cast; its
  name in the frame or the player's line — at most four, capped at
  `UNREVEALED_MAX_TOKENS`), with the rule: never state one outright; reveals
  follow move outcomes (a hit shows a clue or moves it toward an ending, a
  weak hit a clue with a complication, a miss its next escalation step); a
  beat that does not touch a subject leaves it alone; a refusal made twice is
  answered on the third beat by a reveal, a trade or an escalation.
- **How binding a plan is: guidance** (decided). A narrated fact wins: the
  narrator records the change in `plans`, and the plan is updated to match. A
  plan is never the source of a contradiction card.
- **Which plans are made: automatically, when a trigger fires** (decided).
  Phase 1's triggers are a new enemy and a posed question. There is no "Plan
  this" button, command, or Regenerate (deferred); a plan can be edited by
  hand in the Secrets panel.
- **Plan visibility** (decided): the World Journal panel's Secrets section
  lists each plan collapsed until clicked — in solo play the GM is the only
  player — with Open, Edit, Reveal now and Retire.
- **Hidden oracle rolls** (decided): GM-only until the plan's truth is
  revealed, then shown ("the oracle said: …" on the GM's Reveal now card). The
  world setting **Show hidden oracle rolls** (`narrativeSkeletonsShowRolls`,
  default off) posts them when a plan is made. No hidden roll is on a
  player-visible card or a card's flags otherwise
  (`tests/unit/secretsStayHidden.test.js`).
- **The Private Channel reads plans** (decided), under the same
  never-state-outright rule and with no instruction to write (it emits no
  sidecar). On a player's client it reads the decided plans in play from the
  canonical GM, by relay — a player's client reads no plan (issue #362 D1).
- **The world setting Narrative skeletons** (`narrativeSkeletons`, default
  on): off, nothing is planned and no plan is shown to any narrator.

**Supersedes CONN-BACKGROUND-UNWRITTEN for secrets.** That entry retired a
connection's `secrets` field because nothing wrote or read it. What an NPC
hides now has a writer and a reader — a plan in the Secrets journal, linked to
the NPC by id (its agenda plans arrive with Phase 4) — not a field on the
connection record, which stays retired.

**Reason:** the alpha 23 playtest's hour of circular dialogue — a new enemy
with no nature or goal, an escort asking an unanswerable question three
times, a count with no clock behind it. Every beat re-improvised its mysteries
because nothing held what was true but not yet revealed; the stores that
existed (the ledger, the summary, lore) hold only what was stated.

**Rejected:** *campaignState as the store* — it is sent whole to every
client and written by many writers; a GM-only journal keeps plans out of
players' journal directory and off the write chain. *A planning call first*
— the maintainer chose the narrator's own sidecar; one call both narrates and
plans, and the call is built only if that proves too thin. *Asking the
narrator to plan anything it likes* — plans are made when a trigger fires.

---

## Oracles behind the scenes: the "envision" outcomes roll their table once (2026-11)

**Decision:** (issue #353 Phase 0, "Where to roll".) Where a move's outcome
says to envision something, the resolver rolls the matching table once and
the narration is given the result as an oracle seed, as the eight seeded moves
already were:
- **Gather Information**: a hit → Story Clue (what you learn); a weak hit also
  → Story Complication (how it complicates the quest); a miss → Story
  Complication (the unwelcome truth). The miss's Pay the Price stays the
  pipeline's card.
- **Compel**, weak hit → Action + Theme (their counteroffer).
- **Undertake an Expedition**, hit → the active sector's region's Space
  Sighting (the waypoint reached); Terminus with no active sector.
- **A Pay the Price that reveals a new enemy** (the 45–50 row, or a leaf of a
  "Roll twice") → Character Role + Goal + Disposition, wherever the price is
  narrated: the move's own price seed (`withPayThePriceSeed`, so the
  pipeline's routed price and Sojourn's choice price both), the advisory price
  of a miss that routes none, the Pay the Price move, and a `!ptp` / `!oracle
  pay_the_price` follow-up — rolled there, on the narrating client, and never
  put on the raw card the table reads.
- **A chosen complication is played as its own beat.** A weak hit's
  complication option ("Peril at the waypoint", "Complication at
  destination", Forsake Your Vow's "Narrative cost") posts its card as the
  module's own oracle card (`oracleCommandCard`, `oracleNarration` kind
  `complication`) and asks for the oracle follow-up, which the keyed canonical
  GM narrates once and the X-Card can take back (its card names the raw card,
  `oracleCardId`). A waypoint's peril is rolled on Spaceborne Peril first; its
  roll is on the card and in RECENT ORACLE RESULTS. The other scopes roll
  nothing.

No other outcome rolls one: a beat that is not one of these plays what the
story holds.

**Reason:** in the alpha 23 playtest's corridor scene the narrator filled
every "envision" from its own defaults, so the same images recurred for an
hour, "A new enemy is revealed" became a voice with no nature or goal, and a
chosen "Peril at the waypoint" never arrived — its card only promised that the
narrator would "surface" it, and nothing read it (produced-but-dead,
rules/reachability.md §1). Starforged's own answer to "what does this mean?"
is to ask an oracle.

**Rejected:** *a roll on every beat* — unrelated random results each turn
make the story less coherent, not more; *a pending complication on
campaignState for the next narration* — a new store and its X-Card undo, where
the follow-up beat already delivers at once and is X-Card aware; *rolling the
enemy's tables on the `!ptp` card* — the card is the table's to read, and the
rolls create the enemy's hidden truth (Phase 1).

---

## The narrative skeleton: one re-roll when a roll contradicts the story (2026-11)

**Decision:** (issue #353 "Rules for these rolls": "one re-roll when the
interpretation step says a result contradicts established facts".) The
narrator is the interpretation step (decided: its own sidecar first, no
planning call), so the re-roll is rolled in code ahead of it: every plan
awaiting its decision carries one — a request gets it when its narration's
extras are built (`narrator.js` → `secrets.rollReroll`), a plan filed with
rolls and no truth gets it when it is filed (`createSkeleton`). DECIDE NOW
shows it beside the plan's rolls with the rule; a deciding plan that uses it
names the result it replaced (`"rerolled"`), and `applyPlanToSkeleton` keeps
"Re-rolled in place of …" with the plan's rolls and spends it. One at most:
an unused re-roll is dropped once the plan is decided, and a correction to a
decided plan re-rolls nothing. Like every hidden roll, it is shown with the
plan's rolls when its truth comes out.

**Reason:** a stored truth is binding; a roll that contradicts what the
table has already seen must not be forced into it, and one fresh roll —
not an unlimited reroll until it fits — keeps the oracle honest.

**Rejected:** *a second model call to re-interpret* — the sidecar-first
decision. *Re-rolling the same table* — a request's seeds are lines of
several tables; an Action + Theme is Starforged's general "what does it
mean?" oracle and fits any subject.

---

## Issue #353 R2: each scene has a question; scenes stay manual (2026-11)

*(Reversed in part 2026-11-25 by overhaul 2 D1, issue #386: scenes turn in code when the table's stores show the place or the situation changed. An answer still cuts forward within the scene, so the rejection of ending a scene on an answer stands — see "Scenes turn in code; a fact says where it came from".)*

**Decision:** (issue #353 R2; decided, maintainer 2026-11-13: scenes stay
manual — a scene ends only at `!scene end` or with the session; the module
does not end one and does not offer to; a narrator-proposed end is deferred.)
- **The scene frame carries the scene's question** — what is being decided
  here, in a few words (`sceneFrame.question`). The narrator sets it on the
  scene's first beat; the module keeps it (`ledgers.applySceneFrame`): a later
  snapshot cannot reword it, so a beat cannot quietly move the scene's goal.
- **An answer cuts forward.** The beat that answers it marks it
  (`questionAnswered`) and is told to end on a cut forward — to the
  consequence, the next place or a later hour — not another exchange in the
  same room. The next beat sets the question the scene turns on now; until
  then SCENE FRAME shows the answered one, marked.
- **It lives and dies with the frame**: rendered in SCENE FRAME, restored by
  the X-Card through the frame's superseded chain, cleared at scene end.
  The sidecar is told plainly never to end the scene.

**Reason:** the playtest's hour was one scene circling one exchange; the
frame recorded where and who, not what the scene was for, so the narrator
never knew when to stop.

**Rejected:** *ending or offering to end the scene on an answer* — decided
against (deferred, revisit once the question has been played with). *A
question the narrator may reword every beat* — it would drift with the
conversation it is meant to bound.

---

## Issue #353 R1: the stakes are stated before the roll, and a miss pays them (2026-11)

**Decision:** (issue #353 R1; decided, maintainer 2026-11-13: the outcome
stated before the roll is a miss's default price, the Pay the Price table
the alternative.)
- **The interpreter states the stakes** (`moves/stakes.js`): for a move that
  rolls a stat, one line for what a hit gets and one for what a miss costs —
  its most obvious negative outcome (Pay the Price's first choice), drawn
  from the RECENT SCENE and the player's line — and, beside a miss, at most
  one suffer move it costs (`missSuffer`, 1–3): the routes Pay the Price's
  table annotates (Endure Harm, Endure Stress, Sacrifice Resources, Withstand
  Damage, Companion Takes a Hit — Endure Harm with no companion) and Lose
  Momentum (the move for "delayed or put at a disadvantage", which the table
  leaves narrative). A progress move, or a move with no roll, has none;
  a card-forced move states them from its stat reading (issue #362 D11).
  Whether a miss pays the stated miss (`priceStated`) is fixed when the
  interpretation is read, so the dialog shows what the roll then pays — and
  only for a move whose miss pays a price, routed or Sojourn's choice (issue
  #362 AC02).
- **Shown before the roll**: the Confirm Move dialog and a Batch Mode round
  reading show "On a hit" and — only when it is the price — "On a miss" with
  its cost. Wrong stakes are fixed the existing way: Cancel and re-word.
- **A miss pays them**: a routed miss (`routePayThePrice`) posts its Pay the
  Price card with the stated miss and rolls nothing ("As stated before the
  roll"); its suffer move runs through the same dispatcher and executors as a
  rolled route, so its receipts are the ones a burn or an improvement undoes,
  and the Pay the Price clock advance is unchanged. An unrouted miss whose
  text says to pay the price is seeded with the stated miss instead of an
  advisory table roll. The table is rolled only when no miss was stated, or
  with the world setting **Miss Pays the Stated Stakes**
  (`missPaysStatedStakes`, default on) off.
- **The narrator delivers them**: a STAKES block after MOVE OUTCOME (a round
  entry's too) names what was shown and which line the outcome delivers; a
  burn's or an improvement's re-narration carries the stakes and delivers the
  upgraded outcome's line.
- **Never from a hidden plan.** The issue proposed a miss's stake be the
  subject's next escalation step. The stakes are shown on the roller's screen
  before the roll — a player's, or a solo GM's who should not see the plan —
  so they are drawn from the scene only; the narrator still plays a planned
  subject's next escalation step on a miss, under UNREVEALED.

**Reason:** in the alpha 23 playtest a scan's miss came back "You are delayed
or put at a disadvantage", unrelated to the scan, with nothing behind it. A
player who knows what a roll is for has a reason to make it, and the
consequence follows from the action.

**Rejected:** *the plan's escalation step as the miss stake* — it shows the
plan before the roll (above). *A per-roll "roll the table instead" box* — the
issue names two alternatives, no stated miss and the world setting.
*Editable stakes in the dialog* — Cancel and re-word already re-reads the
line. *Withstand Damage and Companion Takes a Hit excluded* — they are table
routes, and a burn treats them exactly as it treats the table's.

---

## Issue #353 R3 and R4: the vow is the spine; what is open is shown (2026-11)

**Decision:** (issue #353 "Related changes" R3 and R4. R4's home — the
Session panel — and the definitions of its two skeleton rows were decided by
the maintainer.)
- **A quest is in play** when some character holds an open vow besides a
  background vow. A character's background vow, for this question, is their
  first vow on the sheet that is not the shared inciting vow (the
  foundry-ironsworn convention `readVows`' fallback follows); the shared
  inciting vow is always a quest — `readVows` now reports `shared`
  (`session/openThreads.js` `questVows`). The narrator's "Background vow"
  label (`isBackground`, the shared vow first — "Collaborative character
  creation" above) is unchanged.
- **Begin a Session says when none is** — on its dialog and its card — and
  offers Swear an Iron Vow for the user's own character
  (`resolveUserActorId`): a vow and a rank, optional. It is written on that
  character's sheet once the session's start is requested
  (`actorBridge.createCharacterVowItem`); the canonical GM's createItem hook
  then posts its "🆕 New vow recorded" card — ⚔ Swear it (roll), the reward
  offer, the connection link — the path a vow written on the sheet already
  takes. The Begin card does not claim the vow; a refused write is said to the
  user.
- **The vow a scene serves heads the per-beat context** — [2.6] THE VOW THIS
  SCENE SERVES, in the beat modes (move, paced, round, @scene, oracle
  follow-up) — chosen by a bounded ladder: an open track's linked vow (a
  fight, then a scene challenge, then an expedition; the newest of a kind),
  else the session's quest focus when it names one open vow, else the only
  quest in play, else the only open vow; nothing is guessed past that. It
  names the vow, its rank, progress and holders and why it is the scene's,
  with one instruction: when a beat achieves something toward it, show that
  in the fiction, and never name its track, its progress or a milestone —
  marking it is the player's (the move card's ⚑ Mark Progress on Vow).
- **An expedition or a scene challenge serves a vow** when the Progress Tracks
  panel links it: the add form's vow select (any track it creates — a fight
  added by hand too, which then pays off as a threshold fight does) and an
  open expedition's or scene challenge's row (🔗 — an expedition the move
  pipeline began has no creation card to link it on). **The link's canonical
  half is the vow's id across its copies** (`linkedVowId`: its `vowId`, else
  its Item id — a renamed vow keeps its link); `linkedVowName` is the name it
  was linked under, which [4j] and a fight's threshold link (a name only)
  carry. The canonical GM checks the vow is open as the sheets stand
  (`resolveVowChoice`), and the presser's client checks first, since a
  relayed refusal reaches no player. A fight's link stays its threshold
  card's or the add form's and is not changed mid-fight; finishing a linked
  expedition or scene challenge marks nothing by itself.
- **What's open lives in the Session panel** (decided): the open vows and
  their progress, the open tracks with the vow each serves, the running
  clocks (active and not full; a scene challenge's own clock on its row), and
  from the narrative skeleton — `listSkeletons()`, only while
  `skeletonsEnabled()` — the **unanswered questions** (active `mystery` plans
  whose `truthRevealed` is false: their `question` only) and the **standing
  demands** (active `threat` / `npcAgenda` plans whose `truthRevealed` is
  true: the subject's name and its `wants`). No other plan field is read —
  never `truth`, `knows`, `clues`, `escalation`, `resolutions` or
  `oracleSeeds` — and a player's list is the GM's (the store is read alike on
  every client — amended by issue #362 D1: every client reads the table's
  view the canonical GM keeps, `narrativeSkeletonsTableView`, and no client's
  panel reads the store). It is not a chat card and makes no model call; it re-renders
  when a vow, the tracks journal or a plan's page changes.
- **End a Session offers one-click focus choices**: the open vows (one per
  vow) for the quest focus and the characters' connections (a severed one
  left out) for the connection focus, beside the free text, which stays
  editable. The quest focus chosen there is the next session's
  `sessionFocus.quest` — the scene's vow, rung 2.

**Reason:** issue #353 R3 and R4. In the alpha 23 playtest no hit card offered
Reach a Milestone because no vow was open, and nothing said so; the narrator
was told the vows in three places but asked to play toward none; an
expedition could not say which vow it served; and End a Session's two blank
boxes were left empty, the +1 momentum with them. What was still open was
spread over the sheet, two panels and the World Journal.

**Rejected:**
- *`isBackground` as the background vow for the check* — it is the shared
  inciting vow, so a table pursuing its inciting vow alone would be told no
  vow is in play.
- *Swearing from Begin a Session through a forced swear move* — the vow must
  be on the sheet first, and its "🆕 New vow recorded" card already offers the
  roll, claimed once; a second path would roll it twice.
- *A vow link on the expedition's progress card* — a new card button and relay
  in the move pipeline; the panel's `progressTrack.edit` relay already checks
  every panel edit, and a row serves both creation paths.
- *Linking a new expedition to the roller's only vow by itself* — #241
  rejected auto-detecting which vow a fight serves; the link stays the
  player's choice.
- *Showing a revealed plan's truth in What's open* — the maintainer's
  definition shows a revealed plan's subject and wants; the truth is lore once
  revealed, in the World Journal.

---

## The v1.8.1 open-item sweep: issue #348 and the earlier audits' open items (2026-11)

**Decision:** (the maintainer's request, 2026-11-12: close out issue #348 and every item the earlier audits left open.) The maintainer chose: Perspective "Auto" is decided once per session (#348 PT03); a Set a Course to an uncharted place is read as Undertake an Expedition on every Mischief setting, saying why (#348 PT06); an unnamed destination is recorded as a location with a working label (#348 PT07); each open item's written proposal is applied, including the "maintainer's call" ones; and by-design / cosmetic / not-reproduced items are re-checked, fixed when real and cheap, else closed with the reason. What each fix established (known-issues.md, "The v1.8.1 open-item sweep", has every row):
- **PT01** (narrator): Correction to paced narration, not a reversal (issue #348 PT01): a paced turn may advance time and make small developments the player's line implies. It still never decides what a move would decide (no risky action succeeds or fails, no fight is won, no danger is escaped). "Depict, do not offer" and the optional closing italic move-hint are unchanged.
- **PT02** (narrator): Beat-ending rule (issue #348 PT02): the move_resolution, paced_narrative and round_resolution modes end each beat on something unresolved inside the story and change something every beat. A recurring motif must change or be dropped. This sits alongside "depict, do not offer": the hook is something that happens in the story, never a menu.
- **PT03** (narrator): Perspective "Auto" is decided once per session, at Begin a Session, from the connected non-GM users at that moment. It is stored as campaignState.sessionPerspective and kept until the next session is minted (issue #348 PT03). It amends "Narrator tone and perspective", which said Auto is resolved at narration time. A narration speaking for two or more PCs is still third person (issue #342 Z40). A session that was never begun counts users per call.
- **TRUTHS-CUSTOM-PARSE** (narrator): World Truths dialog saves are parsed using the dialog's known shape (vendor truth-category.vue appends each category's inspiration text). The inspiration text is recognised by its opening (TRUTH_TABLES[id].inspiration), never by position, so a GM's own last paragraph is kept. A save holding every category is keyed by position (TRUTH_CATEGORIES order, which is Datasworn's) when its headings are not English.
- **PT05** (travel): Issue #348 PT05: the classifier is told the charted places and treats travel toward anywhere else (uncharted, unknown, unnamed) as at least NARRATIVE_WITH_MOVE_AVAILABLE with undertake_an_expedition, hazard or not. A time skip across a journey not yet made is travel, never downtime. This is enforced in the prompt only, with no deterministic router floor; the pipeline-side reroute (PT06) holds the line for the move itself.
- **PT06** (travel): Issue #348 PT06 (maintainer decision, applied): a Set a Course whose destination is not a charted, known place is read as Undertake an Expedition on EVERY Mischief setting, Lawful included. Known means a tracked settlement, planet or location by the arrival's name resolver; charted means not an unexplored site. The confirm dialog and the move card say why, and Cancel lets the player re-word. A course named by its pin's Actor (a token drag), or one naming no destination at all, stays Set a Course.
- **PT07** (travel): Issue #348 PT07 (maintainer decision, applied): a destination the story refers to without a name is recorded in the existing location and site stores, never a parallel store. That means a location Actor plus a sector discovery record (type 'uncharted', workingLabel: true) plus its map pin, under the working label. It is recorded when an Undertake an Expedition begins a track toward it (the label names no site and no tracked place), and it is charted, named and docked at through the normal reveal flow. With no active sector nothing is recorded.
- **OLD-SCENE-TOKEN-DOCKED** (travel): OLD-SCENE-TOKEN-DOCKED: a `scene_token` position record that carries both a settlement id and non-empty free text is treated as a pre-U53 token placement and read as "near". Arrivals (inferShipPositionFromEntityId / inferShipPosition) never write a settlement's free text. This is a read-time rule; no migration rewrites old records.
- **SECTOR-CREATE-PARTIAL** (travel): SECTOR-CREATE-PARTIAL: a sector creation that throws (a refused campaignState write included) deletes what that run made — its Actors (and their unmarked bond Items), Sector Record and Scene — so the world is as it was before the run. Adoption of unlisted Actors still covers a run cut short by a closed page.
- **PT12** (audio-art): Narrator audio is still made only when Play is pressed: there is no pre-synthesis. Play prepares the first segment, then the rest one at a time while it plays. The audio GM plays a clip's bytes while its cache upload continues behind it.
- **PT14** (audio-art): When the module itself changes a character, the ironsworn system's chat change note for that change is shown as a note, not as the character speaking: it has no actor speaker and the character's name leads the line. A player's own sheet edits keep their speaker. A player's line that the module posts again keeps the speaker it was typed under — a GM's press of a card whose line a PC-less player typed included, which spoke it as the first PC and made it that PC's move; it is the typist's move now, not rolled for another player's character at a table of several (issue #326 D8's rule; issue #362 AC74).
- **AUDIO-KEYED-NONCANONICAL-DUP** (audio-art): Narrator audio follows "calls run where a key lives, exactly once" for the ElevenLabs key. While a GM with a key is connected, the audio GM makes every client's missing clip once and caches it. A keyed player's own key is used only when no keyed GM is connected, or when the GM gives no clip. This narrows W79/D10 (keyed players paying for their own clips) to tables with no keyed GM.
- **AUDIO-FORGE-ORIGIN-SHARED** (audio-art): Correction to "A clip URL's layout is not guessed": the Assets Library branch, and so this residual, now applies only in a world running on The Forge (AUDIO-FORGE-ANY-WORLD).
- **AUDIO-FORGE-ANY-WORLD** (audio-art): The Forge is detected by ForgeVTT.usingTheForge, or by a page served from a forge-vtt.com host. isCachePathFor's Assets Library branch applies only there.
- **PORTRAIT-TWO-GM-FIRST-GENERATION** (audio-art): A first portrait is claimed on the entity's record (portraitClaim) before its image is bought. The claim stands while its GM is in the game and for at most five minutes, which covers the bounded image request and download.
- **AUTOSEED-KEYLESS-CANONICAL** (audio-art): Automatic portraits (Auto-Seed, and a new entity's enrichment) are made where an OpenRouter key lives. Each GM advertises the key in artKeyedGmUserIds (user ids only), and a keyless canonical GM asks the lowest-id keyed GM (isArtGM), as issue #342 Z67 does for the ElevenLabs key.
- **FINALISE-PLAYER-KEY** (audio-art): FINALISE-PLAYER-KEY: Finalise and Regenerate flavour are GM-only buttons, following the portrait buttons' U33 precedent, rather than being routed to the keyed GM. Envision and History stay as they are.
- **XCARD-ORACLE-FOLLOWUP-UNWRITTEN** (xcard): An X-Card played while an oracle follow-up is being written also drops that oracle card's result from RECENT ORACLE RESULTS (the follow-up's card would have named it). A raw oracle answer with no follow-up at all stands: it is the roll, not narration.
- **SESSION-LOG-STORY-NOT-REBUILT** (xcard): SESSION-LOG-STORY-NOT-REBUILT: the maintainer's proposal is applied — the next mint's summary catch-up rebuilds the Session Log story an X-Card emptied (rather than accepting a page without its story).
- **XCARD-POST-RACE** (xcard): A narration card posted while the X-Card is active is removed as the X-Card removes one (every narrator path stands down while it is active, so such a card is one generated just before the play — the #300 F13 rule extended to the card's own post round trip).
- **STRIKE-CHRONICLE** (xcard): A strike deletes the session's automatic Chronicle entries that state the struck fact (lore's word-overlap match on subject and fact); pinned or player-edited entries stay, matching the tier-detail rule. Like tier details, a later !truth set lift does not restore them.
- **ACTIVE-SCENE-STRIKE-PLACE-BLIND** (ledger): AA28's place rule now covers the active scene too: a struck or replaced scene fact counts only at the place it was asserted at, for the re-assertion block, the `!truth set` lift and the CORRECTED lines. The X-Card's retractions still apply everywhere (ACTIVE-SCENE-STRIKE-PLACE-BLIND).
- **TIER-DETAIL-NEGATION-WORDS** (ledger): NPC detail duplicate check: one detail counts as a repeat of another only if the extra words in front are the entity's own name or role words, a pronoun or filler. Any other leading word keeps it as a new detail (keeping a duplicate is the safer mistake). The reversing-word list still covers words after the fact (TIER-DETAIL-NEGATION-WORDS).
- **SUMMARY-KEYLESS-GM** (ledger): Rolling summary at a table whose GMs hold no Claude key: the keyed client that wrote the narrator card generates it and relays it (`narrator.summary`) to the canonical GM. The GM stores it only if it is this session's, covers more cards than the stored one, and none of its narrations was X-Carded since. A keyed GM still generates its own (SUMMARY-KEYLESS-GM).
- **CLOCK-VIGNETTE-NO-DETECTION** (ledger): Clock vignettes run the detection pass as well as the tier pass (they use interaction latitude since V23). Session vignettes and vow scenes are unchanged: tier pass only (CLOCK-VIGNETTE-NO-DETECTION).
- **CAPTURE-HANDOVER-SCENE-ORACLE-VIGNETTE** (ledger): AA34's capture gate (the capture runs on the GM whose client narrated, not on whoever is canonical when the reply lands) also covers @scene answers, oracle follow-ups and session, clock and vow vignettes (CAPTURE-HANDOVER-SCENE-ORACLE-VIGNETTE).
- **CREATED-ONTO-DISMISSED-NAME** (ledger): Every record registration (registry.registerEntityId) takes the new record's name off the dismissed list, and the world load sweeps listed records the same way (CREATED-ONTO-DISMISSED-NAME).
- **CONN-BACKGROUND-UNWRITTEN** (ledger): A connection's `background` and `secrets` fields are retired (no writer, no reader). History lives in `history` and the NPC's narrator-added details, and GM-only notes go in the sheet's Notes (CONN-BACKGROUND-UNWRITTEN, issue #287). *Update (issue #353):* superseded for secrets by "The narrative skeleton" above — what an NPC hides lives in its plan in the GM-only Secrets journal, which has a writer and a reader; the record's `secrets` field stays retired.
- **DRAFT-CONFIRM-TWO-GMS** (ledger): Draft card Confirm and Dismiss run on the canonical GM through the GM relay (`draft.confirm` / `draft.dismiss`), one press at a time; only GM presses are accepted (DRAFT-CONFIRM-TWO-GMS).
- **STALE-PAGE-ACTOR-WRITES** (multigm): A stale page (its connection dropped and it has not reloaded) writes no actor either: actorBridge refuses every actor and item write there, the same way campaignState, rounds and Lines/Veils were already refused (issue #347 AB19-STALE-CACHE-WRITES).
- **STALE-PAGE-CLAUDE-COMMANDS** (multigm): hasKeyedActiveGM counts only GMs whose page can act. A keyed GM whose page stood down is not 'keyed' for routing until it reloads.
- **STALE-PLAYER-PAGE** (multigm): A player's page whose connection dropped is stale too. It is asked to reload, writes no actor, and any narration it starts on the player's own key (Private Channel, commands or follow-ups at a table with no keyed GM) is refused or discarded. Standing down from running the table (canonical GM, relays) still applies only to a GM's page.
- **BATCH-OFF-DIALOG-HANDOVER-WINDOW** (multigm): The toolbar's 'Discard the round' is decided by the canonical GM on its own round chain (batch.discardThenOff), not from the toggling GM's cached round.
- **ROUND-ONE-OFFER-SLOT** (multigm): A Batch Mode entry keeps card moves beyond its one offer slot in a `parked` list. They are handed back for the next round with the offer (takeCardMoves) and are never dropped.
- **SHEET-ROLL-KEYLESS-ROUND** (multigm): In Batch Mode, a sheet roll joins the round only while a keyed GM is connected. With none, it is narrated at once where a key lives.
- **HELD-MOVE-RETRIES-SPENT** (multigm): HELD-MOVE-RETRIES-SPENT accepted (maintainer's proposal): a held move whose claim the world keeps refusing is retried five times, then rolled on the next campaignState write that lands.
- **TRACK-SAVE-ANSWERED-LATE** (multigm): TRACK-SAVE-ANSWERED-LATE accepted (maintainer's proposal; AB05's bounded writes share the window).
- **LOCK-LOST-BY-COGM-STALE-WRITE** (multigm): A move-lock claim is live from its claim until its release is asked for. A store that comes back with the lock free while a claim is live lost it to a co-GM's stale write, and the claimant puts it back.
- **LOCK-RESURRECTED-DEPARTED-CLAIMANT** (multigm): The canonical GM frees, on any campaignState update, a move lock whose claimant is gone (not connected, or page stood down).
- **SESSION-MINT-RACE** (multigm): Begin a Session (and the Campaign Start's begin) waits for the world load's session mint on that client before reading campaignState.
- **FORGE-NAMED-BONDED-SCORED** (moves-a): A Forge a Bond that names a bonded connection, by picker id or by name, is not rolled. The not-rolled card and a round's refusal say it is already bonded.
- **LEGACY-SHEET-DECREASE** (moves-a): persistResolution's legacyTracks merge now applies the working copy's own recorded marks to the stored track. It no longer keeps the record further along (this supersedes the issue #316 T02 merge-by-progress rule; cleared cycles are still counted). Tracks the copy did not mark are taken from the store as they stand.
- **AID-ALLY-UPGRADE** (moves-a): Aid Your Ally's ally is carried on the move's targets on every outcome; each reader still checks the outcome's `beneficiary`. Upgrades split momentum by beneficiary.
- **TEST-RELATIONSHIP-DEVELOP-ROLL** (moves-a): A Test Your Relationship hit with a bonded connection makes a separate Develop Your Relationship roll +rank and pays that roll's outcome. The test's own roll is no longer used for the development.
- **BOND-COMMAND-FALLBACK** (moves-a): `!bond`'s typed name and a vow's linked connection use selectConnection's strict ladder. Neither falls back to the sole bonded or active connection.
- **FRAY-SOLE-FIGHT-FALLBACK** (moves-a): A named Undertake an Expedition matches an open expedition by name only; there is no fallback to the sole open expedition.
- **ENTER-FRAY-SOLE-FIGHT** (moves-a): Enter the Fray matches its foe against open fights by name only, with no sole-open-fight fallback. A loosely named foe therefore opens a second fight (maintainer's proposal applied).
- **DELAYED-CHOICE-IDENTITY** (moves-a): Delayed choice cards carry what their move was about. Enter the Fray's card names its threshold card by resolution id, and the threshold card records the fight it began (`frayTrackId`). Explore a Waypoint's card names its expedition (`expeditionTrackId`).
- **VOW-CLOCK-REWIND-PER-COPY** (moves-a): A burn's vow-clock rewind uses the same per-vow lockstep as the advance. A refused copy's Retry sets the value it is owed instead of rewinding again.
- **SUPPLY-TWO-PC-TIE** (moves-b): The crew's shared supply is recorded on campaignState (`crewSupply`) by each canonical-GM sync pass. It only breaks a tie between disagreeing sheets, and only while some sheet still holds it; a majority of sheets still decides. Chosen over "accept" (SUPPLY-TWO-PC-TIE).
- **COMPANION-TRIGGER-SWAP-UNCUED** (moves-b): A companion's general trigger ("make a move by sending/commanding <it>") applies to an action move whose line names that companion. When two of the character's assets offer the same asset-meter swap, the confirm form shows a radio per asset rather than rolling the healthiest — in the confirm dialog and in a Batch Mode Round window, whose Confirm carries the pick to the round's roll (issue #362 AC61).
- **STARSHIP-ASSET-CONDITIONS-UNSYNCED** (moves-b): Update to "Starship battered: the native sheet field is canonical": the STARSHIP asset's Battered/Cursed conditions are a second write-through mirror of the native impacts. The asset card's box is a second UI for the same fact, so the canonical GM writes it to the native impact (and from there to every mirror).
- **SOJOURN-PTP-ADVISORY** (moves-b): A miss whose Pay the Price is one of its choices (Sojourn) rolls its price once, at resolution. The narration is seeded with that roll, and picking the option pays that same price.
- **MOMENTUM-BASE-DRIFTED** (moves-b): Momentum bases lowered by the old write-back are repaired only by an explicit command (`!reset-momentum`), never automatically, because a lowered base cannot be told apart from one a GM set on purpose. The owner of a character or any GM may run it.
- **MOMENTUM-MIN-REDIRECT-MANUAL** (moves-b): Lose Momentum at its -6 minimum: the remainder goes to the "make a suffer move" picker (Lose Momentum excluded), which also offers clearing one rank's mark on any open journal progress track. Vows (actor items) are not offered as tracks to clear.
- **RIDERS-IGNORE-UNCHECKED** (moves-b): On the move confirmation, an ability's checkbox means "this ability applies this turn", including its effects on the outcome. Abilities that carry such effects are pre-checked. A "choose one (before rolling)" ability stays in play whatever its box (issue #345 AA12).
- **PTP-PCLESS-CLOCKS-ADVANCE** (moves-b): A Pay the Price nobody pays (a player with no character at a table of several) turns no countdown clock; it is not part of the story (extends issue #342 Z49's rule).
- **JOURNAL-MERGE-DIFFERING-ENTRY** (panels-docs): Split-journal merge card: Keep separate is a choice beside Merge. It retires the other copies without touching them. It stamps journalMerged { keptSeparate: true }; that is the same flag a merge sets, so every 'retired copy' check covers both. A journalMerged copy is never the live journal for any lookup. Entries both copies hold with different text are listed but not merged: the live journal's version wins, and the other version stays in the copy. An entry counts as differing only when its copy is newer than the live entry, or its age is unknown. The live journal took every write since the split, so an older copy is not a change.
- **POSITION-BADGE-GM-FIRST-PC** (panels-docs): The Progress Tracks panel shows one combat-position badge per character the viewer plays: every PC for a GM, their own for a player. Each badge names the character it cycles (data-actor-id), and the canonical GM keeps the ownership check. This applies the POSITION-BADGE-GM-FIRST-PC proposal and extends issue #345 AA64, which showed the viewer's own position on a single badge.
- **CHRONICLE-FIRST-PC** (panels-docs): Automatic Chronicle entries credit the narration's PC: the roller (move), the speaker (paced), or the round's acting character the scribe names. The campaign's first PC is only the fallback for a narration with no PC. This applies CLAUDE.md's 'credit the roller' rule to the Chronicle writer.

**Reason:** the items were open defects or residuals from audits #306–#347 and the alpha 23 playtest; each fix has a regression test that fails without it.

**Rejected / left open:** *FORCED-MOVE-HOLD-RELOAD* (persist every in-memory hold queue across a reload — a cross-area refactor); built since, issue #407, *CLARIFY-ON-GM* (ask the mover, not the GM — needs a GM-to-player prompt protocol) and *INDEX-EXTRACTION* (move the pipeline out of index.js — would conflict with every other change); each stays open in known-issues.md. *PT04*'s "nothing happened" checker is folded into issue #290.

---

## Issue #347 audit: no wait on a write of our own is unbounded, the election skips a loading GM, a press not rolled is handed back (2026-11)

**Decision:** (issue #347, the thirteenth audit's 24 findings AB01–AB24 —
serious bugs, stalls and locks — fixed at the maintainer's request in the
v1.8.1 cycle. What the fixes established, each row's ID in brackets. The
three decision rows, all option A, have their own entries: D1 "Who are you
interacting with? is asked before the roll" (after the move-lock record),
D2 beside #338 D8 in the issue #338 audit ("An X-Card on an upgraded beat
takes what the upgrade struck"), D3 "Batch Mode: a keyless GM's takeover
waits for a keyed GM to narrate the round". Most rows add an *Update* note to
the entry they change.)
- **No wait on a write of the module's own is unbounded** [AB05, AB02]: a
  document or setting write lost with its connection never settles, so every
  caller that awaits one — or a link of a chain that waits on the one before
  it — waits through `multiplayer/settleWithin.js` and goes on, warned: the
  move lock's claim and release (30 s), Begin / End a Session (five minutes),
  the rolling summary, a Private Channel page write; every FilePicker request
  through `withFilePickerDeadline` (120 s); U57's Progress Tracks queue (30 s,
  TRACK-QUEUE-UNBOUNDED-IN-LOCK) and this client's Safety-list edits (30 s,
  SAFETY-LIST-EDITS-ONE-ROUND-TRIP). The Chronicle queue stays as accepted.
- **The canonical GM is elected among GMs whose page is ready** [AB03]: a GM
  whose connect a client saw is passed over until it announces its page
  (`registerGmReadiness`); a GM connected before the client loaded is
  presumed ready. Recorded as an update on "Claude calls run where a key
  lives".
- **A client's own earlier page's lock is its to free** [AB04], and a ready
  reset that frees a lock tells the GMs [AB14] — updates on Y07 and W25.
- **A press the pipeline does not roll is handed back** [AB06]: a claimed
  card's forced move carries its claim (`sourceCard` — the path main's issue
  #348 PT11 fix built for the same case, merged into one) and gets it back,
  with a "Not rolled" whisper, when its confirm is cancelled, the lock or the
  world refuses its start, or it fails before its dice; a held move follows the canonical GM
  (`forcedMove.hold`); its order holds through a refused claim [AB24]. The
  inciting ⚔ is still not held (Y36) — it re-arms from the notice.
- **A shared track moves by what a sheet edit changed** [AB07] — an update
  on #326 D3.
- **A session closed out short is caught up** [AB15] — `unsummarisedSession`,
  an update on AA21.
- **A GM page whose connection dropped stands down until it reloads**
  [AB19, AB19-STALE-CACHE-WRITES; the maintainer's choice, 2026-11-12]. A
  world write that lands while a socket is down never reaches that client's
  cache, and a reconnect replays nothing. Its narration in flight is
  discarded (`multiplayer/connectionWatch.js` counts the drops); from the
  drop until the page reloads it is never the canonical GM and writes no
  campaignState, Batch Mode round, Lines or Veils; once its connection is
  back it tells the table (`GM_PAGE_STALE_KIND`) and asks its GM to reload —
  a permanent notice and a Reload button. Another GM takes over what it held
  (its move lock, its round — `noteGmStoodDown`), also for a drop the server
  never saw; with no other GM the table waits for the reload, and relays say
  so: a player's X-Card says it was not recorded. A round narrated beside a
  keyless co-GM therefore waits for the keyed GM's reload
  (ROUND-DROP-CHECK-KEYLESS-COGM), not counting keyed co-GMs only, which
  would post a reply from the stale cache. *Not chosen:* reloading the page by
  itself on reconnect; re-reading the world's settings before the next write.
  Its sheet and chat-card writes are not refused yet (known-issues
  STALE-PAGE-ACTOR-WRITES).
- **Batch Mode** [AB13, AB17, AB18, AB20]: an upgrade in flight is waited for
  (Send now keeps it after 60 s — after five minutes while its handler still runs on the resolving GM's page, UPGRADE-IN-FLIGHT-GRACE); a late reply of a narration taken over posts
  and closes nothing; a takeover names its resolver; an entry stamped rolling
  before its effects is never rolled again.
- **Smaller:** a Make a Connection's portrait is not awaited [AB01]; the
  stored entity lists gate a capture's dedup [AB09]; the player's line names
  the connection (a round's hit, its own line), and none is guessed among
  several [AB10]; a detail matches
  whole words and a negation never dedupes [AB11]; a Safety ✕ removes by text
  [AB12]; the default-named journal wins among flagged ones [AB16]; a failed
  paced narration says so [AB21]; the X-Card reads chat as it was, deleted
  narrations included [AB22]; a token-drag payload is checked against what a
  drop can produce [AB23]; an old ship record reads the lower of record and
  sheet [AB08].

## Haiku 5.5 and Sonnet 5.5 are the defaults; a line is read with its scene (2026-11)

**Decision:** (the maintainer's request after the alpha 23 playtest.)
- **The default models are `claude-haiku-5-5` and `claude-sonnet-5-5`.**
  Every quick call runs on Haiku 5.5. Narration defaults to Sonnet 5.5,
  Haiku 5.5 is offered beside it, and Sonnet 5, Sonnet 4.5 and Haiku 4.5
  stay offered: a world that chose a narration model keeps it (a stored
  choice is the GM's, not migrated).
- **The interpreter's and classifier's model is their own constant.** A
  world stored `campaignState.api.model` (and `maxTokens`, `fallbackModel`)
  at creation; nothing wrote them again, and the interpreter and classifier
  read the stored model before their own, so a newer default never reached
  an existing world. Those three schema fields are gone and any stored copy
  is ignored; `api.promptCachingEnabled` stays.
- **No call asks for extended thinking, and `api-proxy.js` is the one place
  that says so.** A body that sets no `thinking` is sent with its model's
  thinking-off form (`narration/thinking.js`): `disabled` for Haiku 5.5
  (accepted at its default effort, `medium`), Sonnet 5 and Opus 4.7/4.8;
  `between_tools` for Sonnet 5.5, which rejects `disabled`; nothing for the
  4.5 models. The per-call spreads (W27) are gone — the Haiku calls never
  had one, and Haiku 5.5 thinks by default.
- **The Haiku calls' small caps are about a third larger** (Haiku 5.5 counts
  the same text as about 30% more tokens): relevance 110, classifier 330,
  truths 400, rewards 520, ability scan 800, riders 920, Private Channel 800,
  detection 2000 / tier 800, consistency 1300, interpreter 1300, rolling
  summary 420; the chronicle (260) and the entity flavour (310), which run on
  the narration model, too.
- **A refusal is logged** (`stop_reason: "refusal"`, with its category) in
  `apiPost`; every caller already treats a reply with no text as a failure.
- **The interpreter and the classifier read the recent scene**
  (`narrator.getRecentSceneForReading`: the last 3 ring entries, newest
  2,400 characters), as context before the player's line. The interpreter
  names a target the line only refers to ("her coordinates", "there") from
  it; the classifier reads a short line ("we're on our way") as what it
  follows.

**Reason:** the 5.5 models are the current generation. Haiku 5.5 and Sonnet
5.5 think by default, and thinking shares `max_tokens`: the short structured
replies would come back empty (the W27 failure, on every Haiku call). In the
alpha 23 playtest "We're on our way" after an NPC sent coordinates was read
with no destination — the interpreter saw the line alone.

**Rejected:**
- *Adaptive thinking at `low` effort* (the migration guide's first choice) —
  it can still think on a request, and every call here is a short reply
  parsed as text or JSON under a small cap; it would need measuring per
  call. Thinking off keeps today's behaviour.
- *Server-side refusal fallback* (`fallbacks: "default"`) — it retries only
  `cyber` and `frontier_llm` declines; a game narrator's would be
  `general_harms`, and Haiku 5.5 has none.
- *Migrate a world's stored narration model to Sonnet 5.5* — the setting is
  the GM's choice.
- *Pass the whole ring (`narratorContextCards`, default 20)* to the
  interpreter and classifier — they run on every line and are uncached
  there; three entries carry the set-up a short line refers to.

---

## A move the pipeline does not roll is told, and its card handed back (2026-11)

**Decision:** (alpha 23 playtest, issue #348 PT11; the thirteenth audit's
AB06 in issue #347.) The confirm dialog's cancel still cancels — nothing is
rolled, and the player re-words their line ("Re-interpret cancels the move so
the player can re-word it", U04, stands) — but a move the free-flow pipeline
does not roll is no longer dropped in silence:
- **The cancel is named for what it does.** "Cancel — re-word" for a typed
  line, "Cancel" for a forced move (a card button's), which has no line to
  re-word. Closing the dialog is the same cancel.
- **The table is told.** A cancelled confirm, a reading that failed before the
  roll, and a line or non-held forced post refused at the move lock whisper a
  "Not rolled" notice (`moveNotRolledNotice`: `cancelled` / `failed` /
  `busy`) to the line's author, the roller's players and the GMs — the
  pipeline runs on the canonical GM, so its toasts told only that screen
  (known-issues MOVE-BUSY-NOTICE, proposed fix taken).
- **A typed line goes back in its author's chat box** (`restoreLineFor` /
  `restoreLine`, applied on the author's client only, and only into an empty
  box — a draft is theirs).
- **A card button's forced move names the card it claimed** (`sourceCard`:
  `{ messageId, claim, release }`, built by `cardActions.sourceCardFlag` at
  every claim-then-post site and in `applyCardRollerFollowup`). Not rolled,
  the claim is written back to the value the button's own failed-post path
  writes (`releaseSourceCard`), so the button is pressable again. A resist
  roll a suffer card owes names that card (`kind: "suffer"`) and re-opens it
  (`reopenSufferCard`). Only a post a GM made is trusted (every card button's
  move is posted by the canonical GM's relay handler).
- **A forced post is named on the notice** (`gatedMessageId`), so the inciting
  ⚔ — not claimed, re-armed by its presser's client — re-arms as it does for
  the session gate's notice (issue #337 Y36).

**Reason:** "Re-interpret" did nothing visible in play, and the same silent
drop left card buttons reading "Rolled" for a move never made and an owed
resist roll's card saying it was rolled. Handing back with the value each
site's failed-post path already writes reuses a release that site already
trusts.

**Rejected:**
- *Make Re-interpret re-read the line* (excluding the rejected move, or
  offering a short list) — a change to U04's decision; left for the
  maintainer.
- *Hide the cancel on an owed roll* — the ✕ still closes the dialog; the
  card re-opens instead, as Batch Mode keeps an owed roll the roller's.
- *Re-post an owed roll after a cancel* — it re-opens the dialog at once,
  and a dialog that cannot render would loop.
- *Hand back on a GM handover* (a held move lost when the canonical GM
  changes, #347 AB06's fourth case) — the in-memory hold is issue #344's.

*Update (issue #347 AB06, merged onto this path):* issue #347's own AB06 fix
built the same hand-back beside this one (`cardClaim`, a "Move not rolled"
whisper); the merge keeps this path and these names, with what AB06 added.
`sourceCard` also carries the value the press set — the claim is written back
only while the card still holds it — and, on a waypoint alternative, the
ordinary reward's cards it retired, which come back with it (`reopenRetired`).
The notice gains `refused` (the world did not save the move's start). The
boundary is the dice (`rollMove`'s `onDiceRolled`), not the confirm: a
failure after the confirm but before the dice hands the card back too. A
handed-back resist roll also re-opens its move's Burn Momentum / Improve
Result (RESIST-BURN-STAYS-CLOSED). And the GM-handover case is no longer
rejected: a held move follows the canonical GM (`forcedMove.hold`, AB06).

---

## Issue #345 audit: one canonical store per fact, a name is its host's, a journal is found by its flag, a capture follows its narration (2026-11)

**Decision:** (issue #345, the twelfth audit's 70 findings AA01–AA70, fixed
at the maintainer's request in the v1.8.1 cycle. What the fixes established
beyond each row; each row's ID in brackets. The seven decision rows have
their own entries: D1 in "Batch Mode: opt-in rounds" ("A roll made on the
character sheet is narrated with the round"), D2 in the issue #342 audit's
"A round credits each roller, and asks when it cannot tell", D3–D7 the five
entries below this one.)
- **The command vehicle's integrity is its STARSHIP asset's track** [AA20]:
  on a starship carrying the vendor STARSHIP (Command Vehicle) asset, that
  asset's Integrity `system.track` is canonical — what the sheet shows, the
  player marks and the system's own Withstand Damage rolls — and the ship
  record's `flags.ship.integrity` / `integrityMax` is its write-through
  mirror: `updateShip` writes the track first (within its min..max) and
  brings the record to it on every write. Readers read the track
  (`actorBridge.readCommandVehicleIntegrity`; `registry.withSheetNotes`
  overlays it for `getShip`, the Entities panel, repair and the narrator's
  COMMAND VEHICLE line; the +integrity roll). A starship with no STARSHIP
  asset keeps its integrity on the record. *Rejected:* an `updateItem` hook
  syncing the sheet into the flag — the battered decision's rejected option,
  a second write path for a mirror no reader needs. The asset's own Battered
  / Cursed conditions stay a further store (known-issues
  STARSHIP-ASSET-CONDITIONS-UNSYNCED).
  **Update (issue #347 AB08): a record from before this is reconciled to the
  lower value.** Up to v1.8.0 the module's losses went to the record alone,
  so a world played then holds, say, record 2 beside an untouched sheet 5,
  and mirroring the sheet erased the damage from both stores. A record
  without `integritySheetReconciled` (since issue #362 AC25 only a write that
  saw the STARSHIP asset's track stamps it, and a record is born stamped only
  beside one) reads the lower of the two
  (`actorBridge.unreconciledRecordIntegrity`, in `withSheetNotes` and the
  +integrity roll), and its first `updateShip` writes that lower value to
  both stores, stamps the record and whispers the GMs both values where they
  differed; the canonical GM's world load makes that write first
  (`migrator.reconcileCommandVehicleIntegrity`). *Rejected:* the sheet's
  value (it never saw the module's damage) and the record's (a player may
  have marked the sheet alone) — which was right cannot be known, so the
  lower is taken and the GM told.
- **An entity's name is its host document's** [AA18]: an Actor's name for
  the Actor-hosted types, as before, and a faction's or creature's host
  JournalEntry's name: a sidebar rename is written through to the record
  (its page flag, the body re-rendered — V31's mirror) and to a faction's
  World Journal Factions page (found by its `entityId` backlink), live on the
  canonical GM (`updateJournalEntry`) and at world load
  (`syncEntityRecordNames`); the renamed record's `updatedAt` is stamped. A
  Factions page that already holds the new name is left alone, with a
  console warning — no merge by a guess. `sector.faction` (the Sector
  Creator's bare control-faction name) is a separate name-only store and is
  not renamed. *Rejected:* naming the journal from the record — nothing
  renames a record; the sidebar is where a GM renames.
- **A name a record takes comes off the Dismissed list** [AA19, AA55]: the
  name index still leaves out a record whose name is dismissed (unit-pinned),
  so every hop that gives a record a name un-dismisses it
  (`undismissRecordName`, on the GM's write chain): the identity reveal's
  rename, the Actor and journal sidebar renames and the load-time repair —
  and a Make a Connection hit with a known NPC: a dismissed connection row is
  confirmed as the roller's, and a listed NPC whose name is dismissed gets the
  bond and is un-dismissed. A hit whose narration names several NPCs the
  table knows makes none, and the GMs are told. *Rejected:* indexing
  dismissed names, and a load-time sweep un-dismissing every name a record
  holds — both reverse the pinned index rule (a world already in that state
  stays hidden until the GM's Undismiss).
  **Update (issue #347 AB10): the player's line says which NPC.** Pending
  draft rows (W23), listed NPCs and dismissed rows are one set of
  candidates (`connectNamedFigure`): the one the player's line names, else —
  the line naming none — the one the narration names; several, none is
  guessed and the GMs are told which. The first pending row named anywhere
  in the line or the narration used to be confirmed before any known NPC was
  looked at, so a bystander the narration mentioned was bonded to the
  roller, silently. "Several" now covers pending rows too, and a line naming
  exactly one of several the narration names settles it.
  *Update (issue #347 residual ROUND-CONNECTION-LINE-JOINED):* in a Batch
  Mode round the player's line is the hit's own entry's
  (`connectionRollers[].lineText`), not the round's lines joined: with two
  players playing one character, the other player's line naming an NPC
  bonded that NPC to the hit's roller, or made a line naming one NPC read as
  naming several.
- **Journals are found by their flag; the name is a fallback** [AA62, AA63]:
  the Progress Tracks journal is the one carrying the `tracks` flag
  (`findTracksJournal`; the interpreter reads it the same way), and each
  World Journal journal the one flagged with its `worldJournalCategory`
  (`findJournal`, `findWorldJournal`). The name finds only a journal no track
  was saved to yet, or one with no category flag — never one flagged as
  another category — and such a journal is flagged by the GM's next write (a
  World Journal one also by the canonical GM's load). Renaming them is fine
  (rules/reachability.md §6, resolve by stable id). *Rejected:* a new id flag
  — the flags these journals already carry are marks a rename leaves alone.
  **Update (issue #347 AB16):** a world the old name lookup already split
  holds two journals carrying the same flag — the renamed one and the
  default-named one the next load or write made, which every session since
  read and wrote. Among several flagged journals, the one still carrying the
  default name wins, as v1.8.0 read it; the first in collection order was the
  older renamed one, so the upgrade flipped every reader and writer onto stale
  entries. The same rule holds for `findTracksJournal`, the interpreter's
  track read and `findJournal`. The two journals are not merged
  (TRACKS-JOURNAL-SPLIT-NOT-MERGED); a sidebar Duplicate is the same case.
  **Update (issue #347 residual TRACKS-JOURNAL-SPLIT-NOT-MERGED; the maintainer's choice: a
  GM-confirmed merge at load):** they are merged when a GM says so. At the
  canonical GM's world load, each World Journal category and the Progress
  Tracks journal with more than one flagged copy gets one card whispered to
  the GMs, listing what the other copies hold that the live one lacks (by the
  writers' identity: a page's name — a faction's entity id or name key too —
  a track's id); a copy with nothing extra gets none. Its Merge — a GM's
  press, relayed to the canonical GM and claimed once on the card — copies
  those pages with their flags (tracks through the tracks write queue) into
  the live journal, then renames each other copy "<name> (merged)" and stamps
  it `journalMerged`, which no lookup or later check offers again. Nothing is
  deleted; a failed merge frees the card, and a second press copies only what
  is still missing. A later load retires an unpressed card and posts a fresh
  one while the split stands (`src/world/journalSplitMerge.js`).
  *Rejected:* merging without asking — the copies may hold entries the GM
  set aside on purpose; and deleting the merged copy.
- **A retired setting leaves whole** [AA65]: the "Require a sidecar on every
  narrator response" box (`factContinuity.sidecarRequired`) is retired as
  issue #342 D6 retired the Session gap setting — its key, registration,
  getter, panel box and help row go, and a world's stored value stays,
  unread. A narrator reply with no fact block is always warned about in the
  console (NARR-SIDECAR-SILENT: the turn's scene frame and required emissions
  are lost — "No silent failures"); "Enable fact continuity" is the switch
  for the sidecar. *Rejected:* wiring the box to silence that warning — it
  would hide a genuine failure.
- **LAST SESSION is caught up at every mint** [AA21, AA57]: the mint
  (`rollSessionIfDue`) brings every closing session's rolling summary up to
  date (`finalizeSessionSummary`) — not only an ended one with no text (Z41)
  — and makes no call when every card past the summary's coverage is End's
  own closing vignette (Z41's trade-off, now judged by which cards are past
  the coverage rather than a count). A regeneration is discarded when the
  X-Card was played during its call or a card it was made from is one an
  X-Card removed (W06's rule as written), no longer merely while an earlier
  X-Card stands paused. *Update (issue #347 AB15):* the mint's finalise is
  fail-open, so AA21 moved the single point of failure to the mint — a
  session closed out on a client with no key yet, or while its one call
  failed, never got LAST SESSION. The mint now marks such a session
  (`unsummarisedSession`, one of `SESSION_MINT_FIELDS`; a session nobody
  began is not marked — X65 folds it into the one before), and the canonical
  GM summarises its cards for LAST SESSION once it has a key
  (`catchUpUnsummarisedSession`: after each narrator card, at the world load,
  when its key is set). The next mint replaces the mark.
- **A kept strike of a scene fact stands at its place; a Replace stays
  replaced** [AA05, AA28]: a scene end keeps a Replace's original on the
  session's unnamed blocks (never named, never lifted), beside the X-Card's.
  A kept strike of a scene fact — and a Replace original on the blocks —
  keeps the place it was asserted at, and the write block, the `!truth set`
  lift and the CORRECTED block stand it only there (`keptStrikeStandsAt`:
  either place unknown, or one's words naming the other, articles dropped),
  so the three always agree. The X-Card's blocks keep no place — a removed
  fact stays blocked anywhere. This narrows the 2026-07 rejection of
  "scope-filtering the CORRECTED block" for earlier scenes' scene-fact
  strikes only: the summary's leave-out list still names every strike, and
  the active scene's own strikes stay place-blind.
- **A capture runs where its narration ran** [AA34]: a move's or a Batch
  Mode round's post-narration capture runs on the GM whose client narrated
  (`game.user.isGM`) instead of re-checking `isCanonicalGM` when the reply
  lands. The single emitter is the narration: the pipeline's lock claim chose
  that GM and every `narrateResolution` caller narrates once, so after a
  handover the capture's writes run on the GM no longer canonical, as the
  pipeline's own persist already did; a player's client runs none. The
  `@scene`, oracle and vignette captures keep their canonical check
  (known-issues CAPTURE-HANDOVER-SCENE-ORACLE-VIGNETTE). *Rejected:* handing
  the capture to the new canonical GM — a relay for work the narrating GM
  can run.
- **Pinned Chronicle entries reach the narrator** [AA07]: `buildNarratorExtras`
  reads each PC's pinned entries — the newest five, each on one line,
  clipped at 300 characters — and every CHARACTER block ends with its own
  PC's (a round's and the galley's too; not the campaign recap, which reads
  the whole Chronicle). *Rejected:* retiring the pin (the help promised it,
  and both refuters kept the finding), and bringing back the retired
  recent-entries window — the ring and the summary already carry recent
  play. The cap is a budget call (the old window's default was five).
- **Forsake Your Vow acts only on the roller's own vows** [AA16, AA49]:
  `selectForsakeVow` reads the roller's vows alone — the one their words name
  (exact, then whole words, as Fulfill reads them) or, naming none, their only
  open one (a shared vow counted once); several, or a name none of theirs
  answers to, post "Forsake Your Vow — which vow?"; a crewmate's vow is never
  forsaken, even named outright. The journal twin closes by the forsaken
  vow's own name only. *Rejected:* Fulfill's fallback to the roller's sole
  vow for an unmatched name — a forsake cannot be undone, so it asks.
- **A victory card's buttons find their vow by id** [AA17]: ⚑ and 🏁 resolve
  the card's `vowId` across every PC (`fightCardVow`) — the holder's open
  copy, the winner's when they hold one; fulfilled by anyone or gone from
  every sheet, both retire, titled why, and a stale press marks or rolls
  nothing. A card with no vow id keeps the name path.
- **Undoing a price gives back what its unprepared mark held down** [AA46]:
  `markUnprepared` records the momentum each mark's clamp took
  (`momentumClamped` on the price's supply receipt); `revertPayThePrice`
  gives it back once the marks are cleared (not to a burn's burner, whose
  reset replaces their momentum), the burnable momentum adds the burner's
  back, capped at the maximum from before the mark, and Improve Result
  reverts the price before its meter write, as a burn has since issue #342
  D4.
- **A held move refused again stays held** [AA48]: a handed-back held move
  whose own claim is refused is held again at the front, the GMs are told,
  and the held moves wait for the next campaignState write that lands — the
  refused claim's immediate drain is suppressed meanwhile, as it would only
  be refused again. A forced move's first refused claim keeps
  LOCK-CLAIM-WEDGE's "could not start … Try again". *Update (issue #347
  AB24):* the drain made inside that held move's own refusal is suppressed
  too (`claimPendingMoveLock({ heldMove })`): it handed the move held behind
  it to the pipeline before the older one was held again, so they rolled
  youngest-first.
- Smaller: the X-Card drops the oracle answers its narrations told from
  RECENT ORACLE RESULTS, by card id and by a move's `resolutionId` [AA01];
  a move's sidecar checks its re-assertions against the store's ledgers as
  well as its own copy [AA04]; the narrator's roster leads a shared name
  with the active sector's place [AA06]; a burn's or improve's supersede
  empties a summary made from the replaced card [AA24]; the summary's
  chained write re-checks the X-Card's play count [AA25]; clock vignettes run
  the tier pass [AA33]; the Private Channel reads its player's Private Lines
  from their client setting [AA03], and every client re-syncs its own entry
  when a write misstates it [AA35]; a support vehicle is the one the move's
  target names, a null target the command starship [AA14]; a Heal's patient
  follows the interpreter's situation [AA13]; a companion roll reads the
  companion the target or the line names [AA45]; an Aid Your Ally is
  scanned as the move it is made as [AA11].

**Reason:** each row's probe reproduced its defect, and most were the
repo's standing families (rules/reachability.md): one fact in two stores
with no canonical named (AA20's integrity, AA18's names), identity by a
mutable name (AA16 / AA49, AA17, AA62, AA63), and a producer nothing read
(AA07's pin, AA44's move text, AA63's category flag, AA65's setting).

**Trade-offs accepted:** after a handover a capture writes from a GM that is
no longer canonical (AA34); a support vehicle takes a hit only when the
interpreter names it (AA14 — known-issues SUPPORT-VEHICLES-UNLISTED); the
place match for a kept strike is loose by design (AA28); pinned entries are
capped (AA07).

---

## A help heading that a newer tag passed is renamed to the tag that shipped it (2026-11)

**Decision:** when the in-game help Changelog's newest `<h3>v…</h3>` is below
the latest release tag — its notes shipped under a tag that jumped past it —
the repair renames that heading to the tag that shipped them (`vCURRENT`) and
files the new work under a new `vCURRENT + 1` heading, `CONTENT_VERSION`
matching it (CLAUDE.md's version-pinning rule; issue #345 D7,
VERSION-PIN-RULE-MINOR-BUMP — the maintainer chose option A). Applied once:
the v1.8.0 release's notes were headed v1.7.37 (`CONTENT_VERSION` "1.7.37");
they are v1.8.0 now, `CHANGELOG.md`'s shipped `[Unreleased]` is promoted to
`[1.8.0]`, and issue #345's work is v1.8.1. `tests/unit/helpChangelogVersionPin.test.js`
fails while the newest heading is below the newest tag merged into `HEAD`
(it skips where no tags are fetched, as in CI's shallow checkout).

**Reason:** the old repair — rename the stale heading to `vCURRENT + 1` —
files a release's notes under the version after the one that shipped them
whenever that release jumped past the heading: v1.8.0's Batch Mode notes
would have read v1.8.1, while `CHANGELOG.md`'s promotion gives the same notes
`[1.8.0]`, so the two changelogs would disagree for good.

**Rejected:** *Keep the rule and accept the mislabel* (option B), as
`CHANGELOG.md` once did for a skipped release — a table reading the help
would see the wrong version for its newest notes.

---

## The Session panel's ✦ Envision Inciting Incident is `!incite` for a GM too (2026-11)

**Decision:** every press of the Session panel's ✦ Envision Inciting
Incident — a player's or a GM's — posts the presser's `!incite` line
(`src/ui/sessionPanel.js`), which the chat-command router runs where a
Claude key lives, exactly as typing it does: RUN_ON.CLAUDE — the keyed
canonical GM when one is connected, else the presser's own client and key
(decisions "Chat commands run once"). It reverses issue #330 D15's "a GM's
press runs it on the GM's client as before" (issue #345 D6,
SESSION-PANEL-INCITE-SKIPS-KEYED-GM — the maintainer chose option A).

**Reason:** a keyless co-GM's press ran `runIncitingIncident` on their own
client, where the narrator has no key: it posted the spark-only card — no
opening narration, no suggested vow, no premise canon — with no word why,
while the same GM typing `!incite` got the keyed GM's narrated incident.
The help presents the button and `!incite` as one thing, and "Claude calls
run where a key lives, exactly once" already routes the command. D15
weighed only players. The same routing also covers a keyed GM who is not
the canonical one: their press no longer saves the premise from a
non-canonical client.

**Rejected:** *keep D15's local run, and tell a keyless GM why the card has
no narration* (option B) — the button would still do less than the
command it stands for.

**Trade-offs accepted:** a GM's press now posts the `!incite` line in chat,
as a player's press and a typed command do.

---

## A player's `!truth set` cannot set back what the X-Card removed (2026-11)

**Decision:** `setTruth` (`src/factContinuity/ledgers.js`) refuses a
non-GM `!truth set` whose subject and fact match a retraction the table
cannot lift — the active scene's X-Card retraction, or one of the session's
unnamed blocks an earlier scene end kept (`sessionRetractions.blocked`) —
found by `findSessionBlock`, the fact compared as the narrator's re-assertion
guard compares it (case, spacing, a trailing full stop aside — issue #345
AA26). The card says "that fact was taken out of the story this session;
only a GM can set it again", naming neither the fact nor who removed it.
Since issue #345 AA05 the blocks hold a GM's Replace originals too, so a
player's set of the wording the GM replaced is refused as well — in its own
scene too (`isReplacedOriginal`), as a set over a GM's strike is (W60). A
GM's own `!truth set` of the fact is still recorded (the GM's authority; it
lifts nothing), and the next session may state it (issue #345 D4,
PLAYER-TRUTH-SET-OVER-XCARD — the maintainer chose option A).

**Reason:** a player's set of the fact the X-Card removed was recorded as a
live binding truth — in its scene (`findBareStrike` passes over the X-Card's
retraction) and in a later one (the lift reads no block) — so every prompt
named it under TRUTHS again ("they are never named to it", help → Safety
System), while a player's set over a GM's mere strike was refused. No player
has that authority anywhere else in the correction model.

**Rejected:** *allow it as a deliberate, visible act, and say so in the help*
(option B) — one chat line undid the X-Card's promise for the table.

**Trade-offs accepted:** a player cannot set back a fact even when the
fiction has since made it true again; they ask the GM, whose set is
recorded. A Replace made by a player (the correction dialog is reached from
GM-only cards) is treated as the GM's.

---

## The X-Card restores the scene frame its narration replaced (2026-11)

**Decision:** a scene frame keeps the frames of its scene it replaced — a
bounded `previous` chain, newest first, the one state entries keep since
issue #326 W41 (`applySceneFrame`, `src/factContinuity/ledgers.js`) — and
`retractNarrations` puts back the newest frame in the chain that no removed
narration wrote, pruning the removed ones from the chain of a frame that
stays (issue #345 D3, XCARD-CLEARS-KEPT-FRAME — the maintainer chose
option A). So after an X-Card the kept narration's "Where / Present / Now" is
the scene's again, and the redirect narration is built with it. It reaches a
Burn Momentum / Improve Result's supersede too (the same `retractNarrations`,
`by: "superseded"`; `resultUpgrade.js` `ledgersHold` walks the frame chain).
Nothing renders the chain; a frame of another scene is never chained (a scene
start or end still clears the frame). **Amends** U07's recorded choice ("its
state and frame removed", "a frame they wrote cleared" — the X-Card entries
below, and the pin in `tests/unit/xcardNarratorMemory.test.js`), which W41
had already reversed for state values.

**Reason:** the narrator emits a frame on nearly every response, so clearing
the X-carded narration's left almost every X-Card with no frame at all — a
never-dropped tier (rules/narrator-memory.md invariant 4) whose `present`
cast keeps the conversation partner's card in scope (`addSceneFrameCast`) —
for the one narration that most needs grounding: the redirect.

**Rejected:** *keep clearing it* (option B, U07 as recorded) — the next
sidecar re-emits a frame, but the redirect narration itself was built
frameless, and resolveScenePlace's fallback at a scene end found no location.

**Trade-offs accepted:** the restored frame is the kept narration's as it was
written: a change since that no narration recorded (a GM's `!at`, a token
move) is not in it — the redirect narration's sidecar writes a fresh frame,
as every narration's does. The chain adds at most four frames to the stored
setting.

---

## The Private Lines sync runs unqueued, like the X-Card (2026-11)

**Decision:** `safety.syncPrivateLines` — a player's Private Lines relayed to
the canonical GM — runs the moment it arrives, outside the serialised GM relay
queue, as `xcard.activate` does (`UNQUEUED_ACTIONS`,
`src/multiplayer/gmRelay.js`; issue #345 D5, PRIVATE-LINES-QUEUED — the
maintainer chose option A). Its handler, `applyPrivateLinesSync`, is one
read-and-set at its turn on the GM's campaignState write chain, with no await
between the read and the write, so two syncs — or a sync and any other write
on that client — still never interleave: the chain orders them, each reading
the store as the write ahead left it.

**Reason:** queued behind a Claude-calling handler (an oracle follow-up, a
Burn / Improve re-narration, Begin / End a Session), a Private Line a player
had just added waited seconds — up to the 270 s run budget if the handler
hung — while the move pipeline, which is not queued, narrated straight through
it with the line missing from the safety block it reads from the store (issue
#321 U08). That is XCARD-QUEUED's shape for the other safety write. Running it
unqueued rests on the X-Card's own premise, re-checked for this write: no
relay handler writes back a campaignState snapshot held across an await —
every write a handler reaches reads the store at its turn on the chain or
merges only its own fields onto it, and the move pipeline's record takes
`safety` from the store (`persistResolution`'s store-owned fields).

**Rejected:** *Keep it queued and name Private Lines in the "One serialised GM
queue" accepted limitation* (option B) — a hard limit that waits behind a slow
narration is missing from the very narrations that run meanwhile.

**Trade-offs accepted:** none new. The load-time entity migration still writes
a snapshot held across its awaits (known-issues MIGRATE-STALE-WRITE, open); it
is no relay handler, so the queue never ordered a sync against it either.

---

## The eleventh audit's open items: every read-and-set campaignState write is on the chain, the X-Card's pause jumps it, what it removed stays blocked, a portrait is bought once (2026-11)

**Decision:** (the fifteen items found while fixing issue #342, and the
fourteen found while fixing those — fixed at the maintainer's request on
2026-11-06. Each item's code in brackets; known-issues.md has every row.)
- **Every read-and-set campaignState write is on the client's write chain**
  [CAMPSTATE-CHAIN-PARTIAL, CAMPSTATE-CHAIN-REST, ART-INDEX-WRITE-OFF-CHAIN,
  CACHE-MUTATED-BEFORE-WRITE]: `serialiseCampaignStateWrite` now also carries
  the move lock's claim (one path, `claimPendingMoveLock`, for free-flow too),
  release, put-back and ready reset; the X-Card's resume and redirect clear;
  the relay handlers (Set a Flag, Take a Break, Begin / End a Session,
  `!bond`, Private Lines); `persistResolution`; `writeOwnedFields`' callers
  (the world truths, `!lore`, Campaign Start); the next-move claims and grant;
  the spotlight; the commands (`!at`, `!sector`, `!pace`, `!roll`, custom
  oracles, site reveal / clear); entity registration and the migrator; the
  art index; the recap cache; the rolling summary and a draft's Dismiss —
  each a copy of the store as it is at its turn. `campaignStateChainSweep.test.js`
  fails on a production campaignState write outside a chain call (its
  `OFF_CHAIN` allow-list is empty). *Rejected:* field merges per writer alone
  — a writer off the chain still read inside another's round trip and put
  its fields back (the X-Card's pause, an oracle answer).
- **The X-Card's pause jumps the chain** [CAMPSTATE-CHAIN-PARTIAL]:
  `runCampaignStateWriteNow` writes it at once, and chained writes not yet
  started wait for it (at most 10 s). A chained write already sent when the
  pause is played lands first and the pause takes back its change; a lock
  release it carries back is put back (`restoreLockOverCarriedBackClaim`).
  *Rejected:* queuing the pause — "the X-Card is the exception": it must not
  wait behind a stuck write.
- **What the X-Card removed stays blocked for the session, and is never
  named** [XCARD-RETRACTION-SCENE-SCOPED, XCARD-ENDED-SCENE-TRUTHS-UNBLOCKED]:
  a scene end keeps the scene's X-Card retractions on
  `sessionRetractions.blocked` and every live narration truth it closes on
  `sessionRetractions.narrated` (each the newest 50 — superseded narration
  truths too, issue #347 residual XCARD-STRUCK-FACTS-AFTER-SCENE-END); an X-Card on a narration
  whose scene has ended moves its truths onto `blocked`; `applySidecar`
  refuses a blocked fact's re-assertion (`findSessionStrike(…, { blocked:
  true })`), while CORRECTED, the summary's leave-out list and `!truth set`'s
  lift never read it. A GM's own `!truth set` of the fact is still recorded,
  and the next session may state it; a player's is refused (issue #345 D4 —
  "A player's `!truth set` cannot set back what the X-Card removed").
- **A scene end merges at its turn and checks before each migration write**
  [XCARD-DURING-SCENE-END-RACE, XCARD-DURING-SCENE-END-MIGRATES,
  STRIKE-DURING-SCENE-END-LOST]: `endScene`'s own chained write
  (`persistEndedScene`) adds the scene's strikes, X-Card retractions and
  narration truths onto the store's `sessionRetractions`; every migration
  write (tier detail, lore archive, LAST KNOWN) first re-reads the store's
  X-Card and strike state and takes back a copy that landed as one was made —
  so a slow scene end, End a Session's included, no longer files a removed or
  struck fact as canon (closes known-issues END-SESSION-STALE-ENDSCENE).
- **A portrait is bought once** [REGEN-LINK-REFUSED-SECOND-REGEN,
  PORTRAIT-LATE-FIRST-GENERATION, FIRST-PORTRAIT-LINK-REFUSED]: a
  regeneration is claimed (`regenerationUsed`) before its image is bought and
  given back only when the image could not be made; a refused save keeps the
  earlier portrait, locked. A first generation holds a per-entity slot (a
  second waits for it and gets its portrait) and keeps a portrait linked
  meanwhile; a link the world refuses attaches nothing, tells the GM, and the
  next call links the stored image (`findEntityPortrait`) instead of buying
  another. Left: two GMs within one image call (PORTRAIT-TWO-GM-FIRST-GENERATION).
- **An arrival's two stores agree** [ARRIVAL-LOCATION-PHRASE-SPLIT,
  ARRIVAL-FRAGMENT-SHIP-FREE-TEXT, EXPEDITION-STAMP-SITE-NAME]: the
  current-location pick (the destination's id, else its name) is made first
  and the ship docks by its id, as `!at` does; when neither names a place, the
  current location is the one the ship's new position names. An expedition's
  site link goes through `selectExpeditionSite`, the finish's own ladder, so a
  renamed site is the one linked.
- **A page-less journal is completed, not duplicated** [FACTION-PAGELESS-JOURNAL,
  CREATURE-PAGELESS-JOURNAL]: adoption gives an unlisted page-less faction or
  creature journal the creator's page before registration, as Z62's Chronicle
  is completed by its next write.
- **A refused move-lock step is said, and frees what waits on it**
  [FREE-FLOW-RELEASE-REFUSED-TWICE, FREE-FLOW-DEFERRED-AFTER-REFUSED-ROUND-CLAIM,
  ROUND-WAIT-AFTER-REFUSED-CLAIM, ROUND-LOCK-WAIT-MARKED-LATE]: a release
  refused twice whispers the GMs (Z19's rule, free-flow too); a refused claim
  drains the held card moves and wakes a waiting round (`noteMoveLockFreed`);
  a round re-checks the lock after marking its wait (`moveLockFree`, the
  driver's host). *(Since issue #345 AA48 a handed-back held move whose own
  claim is refused is held again, the GMs told, and the held moves wait for
  the next write that lands — the drain is not repeated into a claim the
  world still refuses.)*
- Smaller: a round's CHARACTER blocks are only for PCs that still exist
  [ROUND-CHARACTER-BLOCK-GONE-PC]; an unrolled round's detection reads as
  free narration [ROUND-DETECTION-NULL-MOVE]; a scene-challenge variant whose
  own challenge ended is the ordinary move, in a round and from a paced Roll
  [ROUND-VARIANT-TWO-CHALLENGES, PACED-VARIANT-ROLL-ENDED-CHALLENGE]; an
  upgrade step's Retry supersedes the trigger its rewind takes back
  [UPGRADE-RETRY-REWIND-NO-SUPERSEDE]; a won fight's and a payoff's cards
  carry `vowCopyId` [FIGHT-PAYOFF-CARD-VOWID-FLAG-ONLY].

---

## Issue #342 decisions: D1–D8 (2026-11)

**Decision:** (issue #342 — the eleventh audit's eight rows that needed the
maintainer. The maintainer asked for the issue to be addressed on 2026-11-06
and took the recommended option on every row: D1, D2, D3, D5, D7 and D8
option A; D4 option A, narrowly; D6 option B. Each row's ID in brackets.)
- **While unprepared, a choice card's Sacrifice Resources option stays open
  and sends its cost elsewhere** [D1; option A]: Check Your Gear's weak hit
  and Heal's costs offer it; picked, the executor posts the existing "make a
  suffer move (-N)" picker without Sacrifice Resources (issue #325 W16's
  redirect) — the cost at its own size, to the move the player chooses. The
  "any" picker still greys Sacrifice Resources (picking another move there is
  the redirect). Amends issue #338 D3's "the card's greyed option".
  *Rejected:* keeping it greyed (option B) — being unprepared then cost Check
  Your Gear's roller a point of momentum the rules never charge ("apply the
  cost to a different suffer move").
- **In a round, an owed resist roll is the roller's next move** [D2; option
  A]: the 🛡 resist post is flagged `owedMove`; `offerForcedMove` makes it the
  entry even beside one already written — the written text kept in
  `entry.setAside` and restored as the author's draft for the next round (not
  auto-submitted), a displaced card move or a second owed roll held for the
  next round — and submit / withdraw / pass / reread refuse it ("owed"); the
  window shows Confirm only. *Rejected:* running it outside the round (option
  B — a second narration) and keeping it droppable with its card re-armed
  (option C — the rules' "must" would not hold).
- **A round's New Entities card asks whose connection a new NPC is** [D3;
  option A]: the card carries every acting PC (`flags.actorIds`); a connection
  row's Confirm is a button per acting PC plus **No one**, the pick checked
  against `actorIds` (`draftConfirmPick`), the bond filed on the pick or on
  nobody (`draftBondHolder`); the "NPC already exists" branch honours the pick.
  Free-flow cards and a one-PC round's card keep their one Confirm. With Z09,
  each Make a Connection hit auto-creates the NPC its own roller met, and an
  NPC two PCs could own waits on this card. *Rejected:* the first entry's PC
  (option B — a wrong bond one click away in every multi-PC round), no PC
  (option C — it changes free-flow parity), and the discovery move's roller
  (the Batch Mode auditor's variant — it still gives the second roller's NPC
  to the first). *(Amended 2026-11-25 by overhaul 4 D4, issue #385: a round
  card's connection row is a Confirm that records the person, with 🤝 Make a
  Connection for each acting PC; "No one" and the pick are gone.)*
- **A reversal clears the unprepared its reverted price made** [D4; option A,
  narrowly]: the price route's receipt carries the marks it made
  (`unpreparedMarked`, and `alliesMarked` from `markUnprepared`), and
  `revertPayThePrice` clears exactly those once the refunded supply is above
  0 — an `unprepared` upgrade step with a GMs' Retry; a mark made before the
  price stays. A burn reverts the price before its meter write, so its
  momentum reset is computed without the cleared impact (the reversal card now
  posts before the burn's momentum write). Amends issue #313's trade-off
  ("impacts a suffer executor marked are still not reversed") for unprepared
  alone. *(Since issue #345 AA46 Improve Result reverts the price before its
  meter write too, and the reversal gives back the momentum each mark's
  clamp took — `momentumClamped` on the supply receipt.)* *Rejected:* keeping the trade-off and naming the crew on the reversal
  card (option B) — since #338 D3 a stale mark redirects every supply loss
  the crew makes.
- **A victory card's 🏁 is the vow holder's** [D5; option A]: Attempt to
  Fulfill rolls as `resolveVowHolderActor(vowName, actorId)` — the winner when
  they hold a copy (every case issue #329 X05's tests pin), else the PC who
  does — that PC's player or a GM may press it, and the miss's 🔁 recommit
  offer follows; a vow found nowhere keeps the card's roller (no first-PC
  fallback). The card's three buttons now agree. *(Since issue #345 AA17 the
  card's ⚑ and 🏁 find its vow by the card's vow id, not its name: a vow
  fulfilled by anyone or on no sheet rolls and marks nothing, and both
  buttons retire; a card with no vow id keeps the name path.)* *Rejected:* letting the
  winner fulfil a crewmate's vow from the card (option B) — #338 D1 exists to
  stop another player rolling a character's move.
- **"Previously On" introduces the session the load minted; the gap setting
  is retired** [D6; option B]: the session boundary stays #286 C4's (End a
  Session, or four idle hours). The ready recap posts when the load started a
  new session after an earlier one — the store's `currentSessionId` differs
  from the one before the load, so a refused mint posts none; a world's first
  session posts none; a Begin a Session that mints without a reload posts no
  auto-recap. The "Session gap (hours)" setting is retired with its panel
  field and hint, `isNewSessionStart` and its help row; a stored value is
  left unread. *Rejected:* making the setting the session boundary (option A
  — C4 decided the boundary, and the session's memory resets with it).
- **Finishing an expedition charts only the site it was for** [D7; option A]:
  the finish's reveal runs with `requireLabelMatch` — the track's `siteId`, or
  a site its label names (exact, whole words or the type keyword); under that
  rule the pin's own "Unexplored Site" names the active sector's one
  unexplored site, at the Undertake's stamp and at the finish alike (so an
  unlinked track made before this version still charts it). `!reveal-site`
  with no name keeps the sole-site guess. A target is what was named, or
  nothing [U14, U16, U48]. *Rejected:* skipping the guess only when the label
  names a known non-site place (option B — a trailblaze "across the Rift"
  still charted the site) and keeping it documented (option C — an unchosen,
  irreversible plot event).
- **A narrator card is a GM's while a keyed GM is connected** [D8; option A,
  applied where a narrator card is recognised]: `countsAsNarratorCard` gates
  the Play button, auto-play, the relayed synthesis's clip-key bound and the
  cache write. With a keyed GM connected (`hasKeyedActiveGM()`) only a
  GM-authored message counts; with none, a player-authored one counts while
  its text is at most the narration's max tokens × 4 characters (one over the
  cap does not count at all). An honest card a player's own game narrated
  loses its Play button once a keyed GM connects. *Rejected:* recording it as
  a trusted-table limitation (option B) — issue #331 X51 was fixed to stop
  exactly this billing of the GM's key.

---

## Issue #342 audit: a write a relay can race is its own, a round credits each roller and keeps every action, a card's button is its character's (2026-11)

**Decision:** (issue #342, the eleventh audit's 74 findings Z01–Z74, fixed at
the maintainer's request on 2026-11-06. What the fixes established beyond
each row; each row's ID in brackets.)
- **The session's activity stamp is its own setting** [Z01]: `sessionActivity
  { sessionId, at }`, written by the canonical GM on chat activity at most
  every 10 minutes; the idle limit reads the later of it and the mint's
  `lastSessionTimestamp` (`sessionLastSeenAt`), and a stamp counts only for
  the session it names. The stamp used to write the whole cached
  campaignState, landing after — and undoing — a relayed X-Card pause, Set a
  Flag, Take a Break or End a Session. *Rejected:* one write chain for every
  campaignState writer — the relay handlers' writes were not on it then (they
  are since the open items, CAMPSTATE-CHAIN-PARTIAL), and a stamp of its own
  touches no other writer's fields whatever the chain holds.
- **Read-and-set campaignState writes share one chain per client** [Z17]:
  `serialiseCampaignStateWrite` (`src/multiplayer/campaignStateChain.js`)
  carries the oracle capture, every clock write, `persistCampaignStateFields`
  and `persistSceneLedgerFields`; a write ahead that never settles is waited
  on for at most 10 s from its start (`serialiseClockWrite` delegates to it,
  gaining that bound). Since the open items every read-and-set campaignState
  write is on it, and a sweep test keeps it so (CAMPSTATE-CHAIN-PARTIAL /
  -REST, "The eleventh audit's open items").
- **Every narration hand-off gets a working copy** [Z02]: the paced path
  (cloned before `narratePacedInput`) and the inciting swear (cloned at its
  read) join issue #331 X09 / #335 Y04's deepClone rule.
- **A reversal takes back what it reverted from memory too** [Z11, Z46]: a
  reverted price's RECENT ORACLE RESULTS entry is dropped by its
  `resolutionId`; a burn supersedes the trigger vignette of every clock its
  rewind takes out of full — another player's price's included, vow clocks
  too — not only the burned receipt's own trigger (amends #338 D8's basis).
- **A round credits each roller, and asks when it cannot tell** [Z08, Z09,
  Z10, Z35, Z36, Z40, D3; amended by issue #345 D2]: a Make a Connection miss
  takes no part in the round's capture; each hit auto-creates the NPC its own
  roller met (`roundFigureOwner`: their own line; else the detected
  description and the narration's clause, when together they name that
  roller alone) or nothing — a figure two PCs could own, or whose description
  names one acting PC and the narration's clause another, waits on D3's card.
  (#345 D2, the maintainer's ruling B, 2026-11: the description was read
  first, so "once crewed with Ren" made the NPC Kira found Ren's connection —
  the detection never says who met a figure. *Rejected:* keeping that order,
  A; reading the clause first, C — a clause naming both PCs fell back to the
  description, the same confident wrong owner. A description still places a
  figure no clause places.) The tier pass covers unrolled entries; an entry
  whose PC is gone is refused, never rolled as another PC; names and the
  PARTY roster follow actor ids, not the names copied at open; two or more
  acting characters are narrated in the third person ("Narrator tone and
  perspective").
- **A Batch Mode action is never silently dropped** [Z05, Z29, Z31, Z34, D2]:
  an untaken offer or an unrolled card-move entry is held for the next round;
  held moves run as free-flow when the mode turns off; a submitted action
  stays its author's draft until the round takes it (restored after a failed
  reading, a round resolved or closed without it, and at load); a stale Send
  again is dropped, the text left in the box. Amends the Batch Mode decision:
  Withdraw / Edit / Pass leave an offer standing (only Keep mine drops one),
  and a table-talk line typed while an entry is submitted no longer becomes
  the draft.
- **Turning the mode off is not Send now** [Z04, Z26, Z27]: switching Batch
  Mode off during the upgrade step only marks the round to turn the mode off
  once it finishes — it decides nothing for a roller still choosing; Keep for
  everyone stays a GM's own Send now. A roller who has left, or whose choice
  card closed the upgrades, is kept silently, and the window offers only an
  upgrade the card still takes.
- **A round's bookkeeping never gates a move's record, and a stopped round
  is said** [Z03, Z18–Z25]: a move records even when the round's own write
  is refused; a stopped pass is whispered to the GMs and Send now re-enters
  it; riders run off the advance pass (a GM's open rider prompt holds no
  later round), only from the close that ends the round; a refused lock
  release is retried once, then told; the round's in-flight lock claim is
  visible to free-flow (`_moveLockClaimInFlight`); a closed round heard on a
  new canonical GM opens the next; a resolving round of an ended session
  finishes unless its resolver is gone (and one still at its upgrade step
  keeps for everyone deciding, so it is narrated then — at End a Session,
  and at the load's recovery or when its resolver leaves — issue #364); the
  session a load is replacing is
  over at once (no round reads, resolves or opens in it).
- **A card's suggestion button is its character's** [Z56, D5]: 🤝 Develop
  Relationship / 🔗 Forge a Bond on a move card speak as the card's roller
  (`cardRollerPc`) and are their player's or a GM's to press, as ⚑ is; a card
  with no roller stays the presser's. Extends #329 X05 / #338 D1. A crewmate
  develops their own connection by typing the move.
- **A vow's copies are its id's** [Z54, Z55, Z59]: `vowCopyId` (the `vowId`
  flag, else the Item id) keys a reward's claim and a Forsake's loss;
  `collectVowCopies` takes `isVowCopy(vowCopyId(primary))` only, so a vow with
  no flag is its own only copy and two crewmates' namesakes stay two vows.
- **A bond's forged state is mirrored** [Z57]: the connection record stays
  canonical; `setBondItemForged` writes `system.completed` onto every PC's
  bond Item through `bondItemsFor`, and CHARACTER STATE names it "bonded".
- **An arrival is by the place's id, the active sector's first** [Z12, Z14,
  Z15]: a charting expedition arrives at its site's location Actor
  (`selectExpeditionSite` — the track's `siteId`, else the unexplored site its
  label names, never a guess); every name resolver prefers the active
  sector's namesake; `!at` docks the ship by the resolved id; a narration's
  ship-position record keeps the token's spot before it (`tokenBefore`), and
  the X-Card puts the token back there.
- **Audio is served where its key lives** [Z67, Z68]: GMs advertise an
  ElevenLabs key in `audioKeyedGmUserIds` (ids only); `isAudioGM` — the
  lowest-id active GM listed, else the canonical GM — serves keyless
  players' requests and relayed clips; every GM re-advertises its own entry
  on each write of either key registry, so two GMs loading at once converge.
- **A retired surface leaves whole** [D6, Z37]: a setting or stored field
  goes with every reader, writer and help row; `batchRoundFields.test.js`
  requires a production reader for every field a round stores.
- Smaller: a Finish the Scene on an ended challenge is refused, not rolled at
  0 [Z07]; a variant rolled after its scene ended is the ordinary move [Z39];
  "Roll ⟨move⟩" carries the reading's target [Z38]; the Round window keeps its
  picks across a re-render [Z06], drops an X-carded narration [Z32] and
  follows a GM's coming and going [Z33]; the inciting swear in a round is the
  crew's one swear [Z30]; Take a Break's +1 is claimed on the store before it
  is added [Z52]; a burn's kept price keeps its momentum loss [Z51] and its
  follow-up resist card is the upgraded outcome's [Z47]; a gone roller's burn
  burns nobody [Z48]; a PC-less narrative line or price is narrated as no one
  [Z49, Z50]; a strike made before `!scene start` blocks re-assertion and
  `!truth set` lifts it [Z42]; a strike keeps a promoted tier detail [Z43]; a
  Promote racing the X-Card takes its line back [Z44]; the Entities panel
  follows a sheet's Notes and pronouns [Z45]; the next session's mint
  finalises an ended session whose summary the X-Card emptied [Z41] (since
  issue #345 AA21, every closing session whose summary is behind, End's own
  closing vignette aside);
  FACTION LANDSCAPE ranks by recency [Z13]; a relisted faction's Confirm
  completes it [Z60]; a refused Begin clock trigger is narrated by its Retry
  [Z63]; End a Session pays the focus momentum before the summary call
  [Z64]; a renamed truths journal keeps its id link [Z16]; a sector's trouble
  threat is named per sector [Z65]; a Withstand Damage names its vehicle
  [Z53] (by the move's target alone since issue #345 AA14 — a null target is
  the command starship).

---

## Batch Mode: opt-in rounds, read in the player's window, narrated once (2026-11)

**Decision:** ([#340](https://github.com/jamesrmedford-alt/starforged-companion/issues/340);
the maintainer's answers of 2026-11-05 and 2026-11-06.) A GM can switch the
table into **Batch Mode** from the Companion toolbar: each round, every
participant writes one action (or passes) in a Round window
(`src/ui/roundWindow.js`), and once every connected participant is ready or
has passed — or a GM presses **Send now** — the canonical GM rolls every move
for its own roller and the narrator tells the round as one scene, on one card.
Free-flow play stays the default and is unchanged while the mode is off.
- **The player confirms the reading in their own window.** On Submit the
  canonical GM reads the action in the background (`readAction`: pacing, the
  interpretation, asset abilities, which-track choices); the window shows it
  with the confirm dialog's own ability form (`renderMoveAbilitiesForm` /
  `readMoveAbilitiesForm`, shared, not copied). No confirm dialog opens on the
  GM's screen during a round.
- **Upgrades are decided before the narration.** A roller offered Burn
  Momentum or Improve Result chooses Burn / Improve / Keep in the window (the
  card's own relays: one action, one claim); the round waits for them, Send
  now counts as Keep, and the one narration tells the final outcomes — a round
  card is never struck through. The round's result cards' Burn / Improve close
  (`roundClosed`) when it is narrated. *Update (issue #347 AB13):* a Burn or
  Improve pressed on a recorded entry's card while the round still rolls, its
  GM handler still on its way to the round when the rolls end, is an upgrade
  in flight: the upgrade step waits for it (no buttons — "Burning
  momentum…"), its roller's Keep is refused, and Send now keeps it only after
  a minute (`UPGRADE_IN_FLIGHT_GRACE_MS` — a handler that died with its page).
  The step skipped it, and the round told the result as rolled while the card
  said burned. *Update (issue #347 residual UPGRADE-IN-FLIGHT-GRACE):* the
  minute is for a handler no page is running. While the upgrade's handler
  still runs on the resolving GM's page (the in-flight claim burnMomentum.js
  shares with Improve Result — `resultUpgradeRunningHere`), Send now waits for
  it, bounded at five minutes (`UPGRADE_IN_FLIGHT_MAX_MS`): a slow world held
  a live burn past the minute, and the round then told the rolled result while
  the card said burned.
- **Players see who is ready, and what they submitted;** the GM sees every
  reading. Entries stay editable until the round resolves.
- **Chat is table talk while the mode is on.** A typed line is not narrated;
  its author is told once per round and the line becomes their window's draft
  when the box is empty. Commands run as usual; a card button's move becomes
  its roller's entry.
- **A roll made on the character sheet is narrated with the round** (issue
  #345 D1, the maintainer's option A, 2026-11): a participant's vow or bond
  progress roll on the system sheet (Fulfill Your Vow, Forge a Bond) is rolled
  by the system and paid by the payoff hook at once, as before — fulfilment,
  legacy, a miss's 🔁 Recommit offer — and only its narration moves: the
  canonical GM makes it the roller's entry, ready, carrying the parsed outcome
  (`takeSheetRoll` → `enterSheetRoll`), never rolled again and its riders not
  run (the sheet's own narration ran none). Like an owed roll it is the
  roller's action as it stands — an action already written is set aside as
  their draft for the next round, a card move it displaces joins the next
  round, and it can't be withdrawn, passed or edited. With no round collecting
  (one resolving, none open before a session), or beside an owed roll or
  another sheet roll already the entry, it is held for the next round, as a
  card's move is (in memory, as those are); with the mode turned off before
  that round opens, it is narrated on its own, as before. A non-participant's
  sheet roll is narrated at once, as a non-participant's card move runs as
  free-flow. *Rejected:* keeping its own narration, at once, and recording it
  (option B) — the one move narrated outside "one round, one narration".
- **Opting out is silent** (2026-11-06): a player who passes or doesn't act
  is not marked, named or told — not in the windows, on the card, in the
  narration request, or when a GM sends the round.
- Defaults while scoping (#340 lists them all): a GM toggles it and it stays on
  (world setting `batchMode.enabled`, default off); rounds open by themselves
  while a session is active; participants are connected users with a PC of
  their own, a GM only with an assigned PC; one action per player per round;
  entries roll and are narrated in confirm order; a forced move whose roller
  isn't a participant runs as free-flow; the X-Card stops a round resolving;
  End a Session closes a collecting round and keeps the authors' drafts.
- Amended by issue #342 (see "Issue #342 decisions" and "Issue #342 audit"):
  an owed resist roll is the roller's entry and can only be confirmed (D2); a
  round's New Entities card asks whose connection a new NPC is (D3); an
  untaken offer or unrolled card move is held for the next round, and only
  Keep mine drops an offer (Z05); a submitted action stays its author's draft
  until the round takes it, so a table-talk line typed meanwhile is not made
  the draft (Z31); turning the mode off mid-upgrade decides nothing for the
  rollers (Z04).

How it is built:
- **One pipeline, split into stages** (`src/moves/movePipeline.js`: `readMove`
  / `readAction`, `rollMove`, `recordMove`, `finishMove`), shared by free-flow
  (`onMessage`) and the round driver — not a second copy. Free-flow narrates
  then records; a round records before it narrates.
- **The round is its own world setting** (`batchMode.round`), not a
  `campaignState` field — the move pipeline's merge would need a policy for it,
  and it has one writer: the canonical GM, through pure transitions
  (`src/batch/round.js`) applied to the latest stored value on one write chain
  (`queueRoundWrite`), on copies.
- **The move lock is claimed for the rolls and again for the narration**, each
  released in a `finally` through the lock's own paths; it is free while a
  roller decides an upgrade (an interactive wait never holds it).
- **Session handling reads the state as it is** (`onCampaignStateChanged`):
  a collecting round that belongs to no active session is closed, and a round
  opens when none is. A remembered "last session" was stale on a GM who became
  canonical later, and closed a live round.
- **The driver hears a setting's first write too** (`createSetting` as well as
  `updateSetting`): the keyed-GM registry's first write is a create, and a
  keyless GM's submissions were never read once a keyed GM joined.
- **No spotlight nudge in a round:** `round_resolution` is not in
  `SPOTLIGHT_MODES`; the narration closes on a beat the whole party can answer.

**Reason:** The request (2026-11-05): "a mode, toggleable from the top level
ui, that batches up all player moves before sending them to the narrator
together … a separate window pops up for each player soliciting their input.
They can opt to send nothing. The GM should have an override button to send
now, in case someone is afk." A table that wants rounds gets them without
changing free-flow play, which the spotlight decision below keeps
unstructured.

**Rejected:**
- *The confirm dialog on the GM's screen during a round* — the GM would
  confirm every player's reading; the player knows what they meant.
- *Narrating first, then offering upgrades* — the round card would be struck
  through by a burn, as a free-flow card is.
- *Marking who didn't act* (an "away" status, a skip control, naming them on
  the card or to the narrator) — opting out needs no comment.
- *A round timer / automatic send* — Send now is how a GM stops waiting.
- *Per-player narrations posted together* — one narration per round is the
  request.
- *Hiding entries from other players* — decided against; world settings are
  readable on every client, and the module assumes a trusted table.
- *The Private Channel's `THREAD` mode* — reserved for a side conversation
  (#226 §15); Batch Mode is the main table's turn structure.

---

## Batch Mode: a keyless GM's takeover waits for a keyed GM to narrate the round (2026-11)

**Decision:** ([#347](https://github.com/jamesrmedford-alt/starforged-companion/issues/347)
D3, the maintainer's option A, 2026-11-11.) A Batch Mode round is narrated
on a Claude key. A GM with none — a keyless assistant GM canonical for the
seconds the keyed GM's page reloads — leaves a narrating round alone while
the keyed-GM registry (`keyedGmUserIds`) lists a GM with a key, connected or
not (`narrationWaitsForKey`, `src/batch/driver.js`):
- it does not take the narration over: no `resolverId` stamp (issue #347
  AB18's takeover stamp), and a round naming it as its resolver — a keyless
  GM that took over the rolls — is handed back (`handBackResolution` clears
  `resolverId`), so the keyed GM's own recovery resumes it;
- the GMs are told once ("the round waits for a GM with a Claude key"), the
  Round windows' banner says the round can't be narrated yet, and that GM's
  Send now is refused, saying why (`narration-no-key`);
- the keyed GM's recovery — their page's `ready`, or a keyed GM joining (the
  registry's write) — narrates it on their key.
The rolls, the records and the upgrade step still run on a keyless GM; only
the narration waits, as the readings already did (`startReading`) and Send
now did ("no-key"). A table with no keyed GM at all keeps the "narration
unavailable" fallback (issue #345 D1); otherwise the fallback is the exit of
a narration call that failed. Issue #340's round lifecycle listed the
fallback among the narrating phase's exits without telling a missing key
from a failed call; `src/batch/round.js`'s lifecycle now says which.
*Update (issue #347 residual ROUND-WAITS-FOR-ABSENT-KEYED-GM):* the round
waits only while its session lasts. End a Session closes a round still
waiting for a keyed GM as a table with no keyed GM closes one — the
"narration unavailable" card listing each result, the round closed, its
riders run — and the GMs are told why; a Send now after the session ended
runs that close again (its key refusal holds only during the session). It
stayed narrating until the next load's recovery closed it unseen.

**Reason:** the keyless takeover posted "narration unavailable" and closed
the round — its narration gone for good, though the keyed GM was back
within a page load.

**Rejected:** *(B) accepting the fallback on any keyless canonical GM* —
the round's narration lost to a reload; *waiting only while a keyed GM is
connected* — the reloading GM is not connected for those seconds, which is
the case at issue.

**Files:** `src/batch/driver.js`, `src/batch/round.js`, `src/batch/relay.js`,
`src/batch/roundView.js`. Tests: `tests/unit/roundNarrationWaitsForKeyedGm.test.js`.

---

## The tenth audit's open items: a capture checks the X-Card before each write, the move lock is its own paths', a card button is its roller's, a taken add carries its cost (2026-11)

**Decision:** (the items recorded as open while fixing issues #335–#338; the
maintainer asked for them to be fixed on 2026-11-05. Each code in brackets.)
- **A capture writes nothing for a narration the X-Card removed**
  [XCARD-LATE-CAPTURE]: every capture write checks the stored
  `xCardedNarrationIds` right before it (`isNarrationXCarded`), and each pass
  checks on entry (no Claude call) and when its reply returns. *Rejected:* one
  guard at each pass's write phase — an X-Card during the routing left the
  later writes standing; an undo after the pass — it cannot reopen a row a
  late Confirm marked confirmed again.
- **The X-Card takes over the table's strike of what its narration wrote**
  [XCARD-AFTER-STRIKE-STILL-NAMED]: relabelled `xcard` and its kept session
  entry dropped, so it is never named and never lifted; a superseded
  narration's truth (D8) keeps the table's strike. `!truth set` restores X31's
  lore only after a persisted lift.
- **A pending row a Make a Connection confirms is that narration's
  connection** [MAKE-CONNECTION-PENDING-CONFIRM-UNSTAMPED]: the X-Card removes
  it while unused (D6 (ii)'s rules) and the row goes back to pending — the NPC
  came from the earlier, kept narration; a deleted card's promoted ledger
  facts go back to its name, and its portrait leaves with it
  [XCARD-CONNECTION-PORTRAIT-ORPHAN].
- **Ship position records are written whole** [SHIP-POSITION-FLAG-MERGE]:
  `narrationId` and `previous` null unless a narration set them, because
  `setFlag` merges key by key.
- **The move lock is its own paths' to write** [LOCK-RESURRECTED-BY-COGM-STALE-WRITE]:
  every other writer takes it from the store, and — since a store can lag the
  world by one delivery — the claimant puts back a released claim a write
  carries back (or its later move's claim). *Rejected:* store-ownership alone
  (it cannot see a co-GM's lagging cache); moving the lock to its own setting
  (every reader, about thirty tests and a load migration).
- **A trigger vignette is narrated only while its clock is still full when its
  reply comes in** [TRIGGER-VIGNETTE-LATE-POST], checked before its sidecar
  applies. *Rejected:* retracting at post time — the persist is in flight, a
  co-GM's relay cannot be retracted locally, and a ship move or an audit is no
  ledger entry.
- **A price nobody pays is not part of the story**
  [PTP-PCLESS-NARRATED-AS-FIRST-PC]: no follow-up narration, no oracle memory.
  *Rejected:* narrating it with no character.
- **A refused choice card is a step of the move's record**
  [ERROR-TEXT-BLAMES-KEY's remainder], like Y16's meters: the GM told by cause,
  the GMs' Retry posts it (refused once the move is upgraded).
- **A paced Roll and a "Which fight?" pick are their roller's to press**
  [PACED-ROLL-OPEN-PRESS; closes WHICH-FIGHT-LOCAL-DISABLE] — D1's shape
  (`paced.roll`, `whichFight.pick`), the pick checked against the card's
  fights. **A press refused for whose the card is is told, once, by the relay
  dispatch** [RELAY-REFUSED-PRESS-UNTOLD] (`refusePress`; the presser and the
  GMs). *Rejected:* a whisper in each handler (helper-in-helper would post
  twice).
- **A vow nobody holds refuses ⚔ Swear it as it refuses a reward or a link**
  [SWEAR-ROLL-VOW-GONE]; **a vow's copy is its `vowId` flag or its own Item
  id** [VOW-ID-NEVER-LANDED].
- **A journal-hosted creation is get-or-create after a refused registration
  too** [JOURNAL-ORPHAN-ON-REFUSAL] — Y34's rule for factions (by
  `factionNameKey`) and creatures. **A Confirm of a connection that already
  exists still bonds the card's PC** [BOND-ITEM-AFTER-RELIST]. **`!lore` reads
  the Quickstart journal's flag** [LORE-READS-QUICKSTART-PRINTOUT] — Y39's
  rule: nothing reads the printout back.
- **Repair's supply trade needs a prepared payer** [REPAIR-TRADE-WHILE-UNPREPARED]
  — the trade is Sacrifice Resources (D3's rule). *Rejected:* sending its cost
  to another suffer move — the trade exchanges supply.
- **The classifier knows an open scene challenge as it knows a fight**
  [PACING-ROLL-NO-SCENE-CHALLENGE], and a paced scene-challenge Roll names its
  challenge by id [PACED-VARIANT-NO-TARGET]. **A scene-challenge variant is its
  ordinary move for asset matching** [SCENE-VARIANT-ABILITIES-UNKEYED], through
  one mapping. **A move's display name is its title, everywhere**
  [SCENE-CHALLENGE-MOVE-NAME].
- **A taken add's cost belongs to the roll** [VALUE-ADD-INTEGRITY,
  HOVERBIKE-WEAK-AS-MISS-UNAPPLIED]: the Hoverbike's "add +integrity" is the
  bike's own Integrity track, and taking it counts a weak hit as a miss, as the
  bad-spot downgrade is applied. *Rejected:* leaving the add unchecked —
  checking it would still be free.
- **The momentum bounds count every impact the vendor counts**
  [READDEBILITIES-CUSTOM-COMMENT] (`custom1` / `custom2`), while CHARACTER
  STATE names only the thirteen.
- **A refused panel add gives its form back** [TRACK-ADD-REFUSED-LOSES-NAME].
- **A clip URL's layout is not guessed** [AUDIO-FORGE-ORIGIN-SHARED]: the Forge
  branch stays "an Assets Library URL ending in the clip's file" until a live
  Forge world shows the layout. **Y40's "reload" remedy stands** — v13 runs no
  client setting's `onChange` for an unchanged value (Foundry issue #9051).

**Reason:** each item's regression test fails with its fix taken out
(`docs/testing/fix-sensitivity.md`).

---

## Issues #335–#337 audit: what outlives a scene keeps its narration's id, a refused write is said where it was asked, the sheet holds an NPC's own facts, a queued write decides on what it reads (2026-11)

**Decision:** (issues #335, #336 and #337, parts 1–3 of the tenth audit —
Y01–Y49. The maintainer asked for the issues to be addressed on 2026-11-05.
Each finding's ID in brackets.)
- **What a scene end keeps from a narration carries the narration's id**
  [Y01]: the tier detail it migrates, the archived Lore page and LAST KNOWN
  (with the values it superseded), so an X-Card played after the scene ended
  still undoes them (U07, X01). A faction the capture surfaced, a placeholder
  it renamed (`renamedBy` — reverted unless renamed since) [Y02] and a
  published reflection's capture [Y03] are stamped too: every capture writer
  takes the id from its caller (X01's rule), the published reflection no
  longer excepted.
- **An X-Card retraction is never corrected over** [Y30]: Strike and Replace
  refuse an already-retracted entry, and the merge keeps the X-Card's mark
  over a stale copy's correction. **A lifted strike restores only lore no
  other standing retraction states** [Y32]; held by another strike, the
  entry is handed to it. *Rejected:* a `retractedByTruths` list — it changes
  X31's stored shape and needs a read path for single-id worlds.
- **A narration works on a copy at every entry handler** [Y04] — X09
  extended to the session vignettes, the inciting incident's three callers
  and the native sheet-roll hook. *Rejected:* cloning inside
  `runIncitingIncident`, which would break X38's "the caller's object takes
  the premise once it lands".
- **Scene starts run one at a time on the GM** [Y05]: a start waits (≤10 s)
  for the one in flight, then adopts its scene; Begin's galley vignette
  follows its clock vignettes and `!ptp`'s follow-up its trigger vignette
  (≤60 s). *Rejected:* adopting a `_pendingSceneId` — the second narration
  would continue a scene the store did not yet hold.
- **No silent no-op on a player's action, relayed or not** [Y06, Y17, Y33,
  Y40, Y41, Y43] — X13 / X14 at the paths they did not reach: a relayed End a
  Session, Set a Flag or Take a Break the world refused posts the GM's note
  where the player's card is; the session gate's notice for a held button
  move reaches the roller's players and the held move's line says so; a
  premise not saved, a Claude key not registered, a Private Channel
  conversation not being saved and a price nobody can pay are each said to
  whoever asked (the last refused where it is rolled, so the card is honest).
- **The ready reset releases only a lock whose claimant is gone** [Y07] —
  held by nobody named, by this client's earlier page, or by a user who is
  not connected: W25's "the claimant's departure is the event that matters"
  at load. *Rejected:* releasing unconditionally at ready. *Update (issue #347
  AB04):* "this client's earlier page" is released by that client's own
  `ready` whether or not it is canonical (`releaseOwnStaleLockAtReady`): a
  co-GM who loads alongside the canonical GM reads as connected to it, so
  neither reset freed the co-GM's earlier page's lock, and every move was
  refused until the co-GM left again.
- **A forced move from a card is held, not dropped** [Y08] — the paced Roll
  and the "Which fight?" pick join W02 / X14's `deferWhileBusy`. **An
  unclaimed button the session gate drops is re-armed, not held** [Y36]: the
  inciting card is not claimed, and a held post per press would roll the
  swear once per press at Begin. *Rejected:* `deferWhileBusy` on the ⚔ post.
- **A price that stands keeps its cards** [Y09]: a burn to a weak hit that
  still pays the price keeps the price's resist card and redirect picker
  (`priceCard`); X15 holds for a price the upgrade undoes.
- **A recommit refuses a vow fulfilled since, and writes only the vow its
  miss scored** [Y10, Y25] (X20's rule; no sole-open rung — reachability §6,
  W44). It needs no upgrade sweep: its move is a progress roll, never burned
  or improved. *Rejected:* stamping the offer's `resolutionId` for
  `retireOutcomeChoiceCards` — nothing could reach it. An epic rank "stays
  epic" [Y26].
- **The threshold card's follow-ups are its roller's** [Y11]: the way-out and
  combat-track cards carry its `actorId`, and their off-ramps and Battle
  follow D1's rule; the threshold choice stays the crew's (X06).
- **One refused write does not stop the move's record** [Y16] — X52's rule
  onto X18's card: the refused meters are a Retry step on the GMs' persist
  card, and the notice names the cause. *Rejected:* tagging the rejection so
  the pipeline reports everything — it still loses a record the world would
  have taken.
- **The resist card carries #330 D2's hint** [Y18] while its move can still
  be upgraded. *Rejected:* exempting the forced resist roll from closing the
  upgrades (D2's rejected option A).
- **A suffer card applies to its own character or to nobody** [Y20]: a
  player's press on a card whose PC is gone is refused; a GM's press retires
  it, saying so.
- **The native sheet-roll hooks act only on a player character's roll**
  [Y23] — an NPC card's sheet roll pays, recommits and narrates nothing
  (CLAUDE.md: never `type === 'character'` alone).
- **A won-fight button that keeps its effect first records it on the vow's
  payoff ledger** [Y24] (`milestone:<card id>`), so a refused stamp never lets
  a re-press apply it twice; the pickers claim before their effect (#309).
- **A writer that finds no copy says so, apart from a refusal** [Y27]: a
  reward or link for a vow nobody holds closes its card and says why.
- **Every card sink escapes a document's name, and strips the narrator's
  markup** [Y28, Y29] (V18 / X45 / X27).
- **A faction's name identity is its key** [Y31]: every faction lookup by
  name matches on `factionNameKey` (case, spacing, a leading article), an
  exact name first; the other World Journal categories keep exact titles.
  *Rejected:* `resolveEntityName`'s ladder over the journal titles — looser
  than an exact key needs.
- **An NPC card's pronouns are its sheet's Pronouns field** [Y13] once it
  holds a value — X12's reason applied to pronouns: the getters overlay it,
  the seed prefers it and writes it through. *Rejected:* mirroring the sheet
  into the record from the rename hooks — a second write path for a mirror
  the getter makes unnecessary.
- **A creation is get-or-create after a refused registration** [Y34]:
  creators adopt the unlisted Actor of their type, name and sector, the GM is
  told, and the canonical GM's load lists flagged entity Actors their list
  misses (not copies, not a never-stored sector's leftovers). *Rejected:*
  deleting the Actor on refusal — it may be seeded and its portrait billed,
  and the delete can be refused too.
- **A promote re-reads the record after its await** [Y35].
- **A charted site's pin anchors the ship's position both ways** [Y14]: the
  token on it records the site ("near"), and a record naming a location
  moves the token onto its pin — a site still unexplored too, because the
  Finish an Expedition that charts it records its arrival before its reveal;
  an undiscovered pin names no place from the token side. A drop on a site
  pin is not a Set a Course (sites are reached by expedition). *Rejected:* a
  charted-only sync.
- **A queued write decides on what it reads** [Y37]: whether a clock is
  already full is judged inside `serialiseClockWrite`; a full clock is not
  written.
- **An edit of the campaign's saved Setting Truths page counts as a save**
  [Y39]; the Playtest Quickstart's World Truths page is a printout of its
  flag and is not read back. *Rejected:* re-parsing the printout (lossy),
  and a read-only page with the reconcile re-run on `!lore`.
- **The bound covers what comes back from the GM** [Y42]: a clip path in
  `audio.synth.done` / `audio.cache.found` plays only when the GM's cache
  could name it (the W81 / D11 / X51 rule). *Not taken:* the audit's looser
  `[0-9a-f]{2}` folder — the slot is the hash's own.
- **A field nothing reads is retired** [Y44] (`thresholdTrackId`).
- **A panel's re-render keeps what the user is typing** [Y45]
  (`replaceKeepingInput`). *Rejected:* skipping the re-render while a field
  has focus — the panel would go stale.
- **README and the help are checked against the code** [Y46, Y47]:
  `readmeCommandsCoverage` compares README with the routes and their gates;
  `helpRoleClaims` reads every page.
- **An ability adds its clause for the move** [Y15, sharpening W12 / X04]: a
  sentence splits at ";" and before a mid-sentence "if you <Move>", and an
  add belongs to the clause whose move link names the move (a clause naming
  none continues the one before) — Combat Bot's Strike +1 is no Clash add.
- **An add that names a value the module holds is that value** [Y22]: "+<stat>"
  from the roller's snapshot, "+its health" from the companion asset's track,
  offered on the confirm dialog as its number; a value from a general clause
  counts only when the ability names the move nowhere. "+cargo" / "add that
  amount" stay text. The manual adds input (issue #322 V02) stays rejected.
- **An at-0 table is rolled once, on its choice card, and the narrator is
  told that roll** [Y21]: no seed pre-rolls the mortal-wound, desolation or
  vehicle-damage table on a miss; the card's roll reaches RECENT ORACLE
  RESULTS through its `oracleMemory` (U03's rule for a roll made after the
  narration).
- **A rider's supply loss while unprepared is another suffer move's** [Y19]:
  the W16 picker, bound to the move, and the rider reported not applied (D3's
  rule: at any supply).
- **The play-kit coverage doc's punch list is re-audited** [Y49]: each item
  says FIXED with where, and 3.1.3 is the vendor's own impact rule.

**Reason:** the tenth audit's findings, each with a probe that failed before
its fix (Y48 traced by hand); the tests that replace them fail with the fix
taken out (`docs/testing/fix-sensitivity.md`).

---

## Issue #338 decisions: D1–D10 (2026-11)

**Decision:** (issue #338, part 4 of the tenth audit — the ten rows that
needed the maintainer. The maintainer asked for the issue to be addressed on
2026-11-05 and took the recommended option on every row: D1, D2, D4, D5,
D6 (i), D7, D8 and D10 option A; D3 option A with the crew-wide clear; D6
(ii) option A narrowed; D9 option B. Each row's ID in brackets.)
- **A card's forced follow-up is its roller's player's or a GM's to press**
  [D1; option A]: ⚔ Attempt to Finish the Fight, 🗺 Finish the Expedition and
  a new vow's ⚔ Swear it (roll) relay through `GM_ACTIONS` on the
  `fulfilVow.attempt` shape (`tda.attempt`, `expedition.finish`,
  `vow.swearRoll`) — claimed once, a non-owner refused, posted as the roller;
  a card with no roller rolls the presser's own PC. *Rejected:* keeping
  "whoever presses" and documenting it (option B) — another player could
  spend a character's momentum or bring a Pay the Price down on them.
- **Within a scene challenge, Face Danger and Secure an Advantage are its own
  moves** [D2; option A, in issue #326 D6's shape]: two interpreter-typable
  ids (`face_danger_scene_challenge`, `secure_an_advantage_scene_challenge`)
  scored against the open challenge (`scoreSceneChallenge`) by the vendored
  outcomes — progress on a hit (twice on a strong-hit match), a segment on a
  weak hit, one or two on a miss with its Pay the Price, which then skips the
  challenge's clock (one fill); a card says what was marked and filled. A
  Burn or Improve leaves the clock as its outcome would have, from the
  original's receipt (`targets.sceneChallenge`); a variant typed with no
  challenge open is the ordinary move. Begin the Scene stays the Progress
  Tracks panel's Add (the coverage doc names it). *Rejected:* documenting the
  gap only (option B); re-keying the ordinary move while a challenge is open
  — a fight in the middle of a challenge would be misfiled.
- **A loss of resources while unprepared goes to another suffer move, at any
  supply; Resupply's clear is the crew's** [D3; option A with the crew-wide
  clear]. The vendored Sacrifice Resources keys the redirect on the impact
  ("while unprepared"), which issue #325 W16 had narrowed to 0;
  `isUnprepared` is now the one predicate (the executor, the "any" picker's
  greyed option, the rider — since issue #342 D1 an enumerated choice card's
  Sacrifice Resources stays open and its cost is redirected), and
  `clearUnprepared` clears whoever `markUnprepared` marks (`supplyAllies` —
  known-issues UNPREPARED-CLEAR-ONE-PC).
  `unpreparedAtZeroSupply` is retired. *Rejected:* keeping "at 0" and
  recording it (option B); A alone — one crewmate's Resupply would have
  redirected every ally's loss until their own.
- **A seed writes its own marked introduction and keeps the rest of the
  Notes tab** [D4; option A; closes Y12]. Each element of a seed's
  introduction carries the class `sf-seed-intro` (the sheet's editor keeps
  classes; one per element, so the paragraph the GM starts after it is the
  GM's), and a re-seed replaces only those; an unmarked tab gets one
  prepended. Characteristics keep every line the seed did not write. X34's
  stamp-only Finalise now covers only a ship the Auto-Seed populated, so a
  hand-made ship's Finalise seeds it, keeping its Notes. *Rejected:* option B
  — the whole rewrite behind a confirm, with X34 extended to connections,
  which leaves the loss one click away; a wrapper div (Enter after the
  introduction lands inside it) and an HTML-comment marker (the editor drops
  comments).
- **A mission cross-reference rolls the active sector's region's table** [D5;
  option A]: `!oracle` passes the active sector's region and Fleet's
  "Starship Mission" / Starship Type's "Multipurpose" rows (#330 D13) roll
  `starship_mission_<region>` (the Terminus table with no sector), as the
  Sector Creator picks its tables by region. *Rejected:* keeping the Terminus
  table and saying so in the help (option B).
- **The X-Card withdraws the draft rows its narration queued** [D6 (i);
  option A]: the ◈ New Entities card carries its narration's id, and the
  X-Card marks its still-pending rows `xCarded` — no Confirm / Dismiss, out of
  PENDING DRAFTS and the re-detection skip — without adding the names to
  `dismissedEntities`, so a later genuine mention proposes them again.
  *Rejected:* leaving them pending for the GM (option B) — Confirm would mint
  an NPC from removed content.
- **The X-Card takes back an unused connection its narration created** [D6
  (ii); option A, narrowed]: a Make a Connection auto-create carries
  `createdFromNarrationId`. While the record holds nothing beyond its
  creation, its sheet nothing the table wrote (Notes text outside the seed's
  marked introduction and the portrait, a Characteristics line the seed did
  not write) and no bond Item a mark, the X-Card deletes the NPC card, its
  bond Items and its id-list entry; otherwise it keeps it and whispers the
  GMs once, naming it without a pronoun. *Rejected:* B alone, always keeping
  the NPC — the removed prose stays on every roster.
- **The X-Card takes a promoted detail out of the notes** [D7; option A]: a
  ⤴ Promote keeps `{ narrationId, promotedText }` on its tier entry, and the
  X-Card strips that paragraph from the Notes tab (or the record's notes)
  when it drops the entry. *Rejected:* treating the Promote as the GM's
  authorship that stands (option B) — it predates the card, and the Notes row
  is a narrator surface (U07).
- **A burn or improvement that rewinds a fired clock supersedes its trigger
  vignette, and the narrations it supersedes leave the scene ledgers** [D8;
  option A]: trigger vignettes carry their `clockId`; the reversal strikes
  the clock's newest trigger vignette of the session (`burnSuperseded`), and
  its narration's and the superseded move narration's entries are retracted
  by `narrationId` as `retractedBy: "superseded"` — rendered nowhere, never
  named under CORRECTED, and not blocking a restatement (an X-Card's
  retraction would block the re-narration's own). The superseded narration's
  World Journal and tier records stand. Since issue #342 Z46 the supersede
  covers every clock the rewind takes out of full — one another player's
  price filled included, vow clocks too — not only the burned receipt's own
  trigger. *Rejected:* keeping both as fiction that stands (option B).
  **Update (issue #347 D2):** the records stand beside the re-narration only
  while the beat does: an X-Card on the re-narration takes them too (next
  entry).
- **An X-Card on an upgraded beat takes what the upgrade struck** [issue #347
  D2; the maintainer's option A]: a Burn Momentum or Improve Result
  re-narration names the resolution it upgraded (`upgradeOf`, from the
  upgraded resolution — burnMomentum.js / improveResult.js), and a trigger
  vignette its reversal struck names it too (`supersededFor`, also carried by
  a refused rewind's Retry step). The X-Card's pick adds to the beat it
  removes the `burnSuperseded` narrations of that resolution — the move's
  first narration and the rewound clocks' vignettes (narrator.js
  `withStruckByUpgrade`) — so their World Journal and tier records are undone
  by narration id like the beat's own, and their truths, retracted as
  superseded, become the X-Card's (`retractNarrations` relabels them): blocked
  for the session, where a superseded truth was no bar to a later narration
  restating it. The struck cards are flagged `xCarded` too. An X-Card on a
  later beat leaves them alone. *Rejected:* D8 standing for the X-Card
  (option B) — the table removed the beat it saw, the struck version
  included, and the struck narration's lore and NPC details went on reaching
  every later prompt.
  **Update (issue #347 residual XCARD-STRUCK-FACTS-AFTER-SCENE-END):** also
  after the scene has ended. A scene end keeps the scene's superseded
  narration truths, unnamed, on `sessionRetractions.narrated` beside its live
  ones (retractions.js `rememberNarratedTruths`); it dropped them, so an
  X-Card after the scene ended undid the struck narration's capture but
  blocked none of its facts. Kept there, a superseded truth still blocks
  nothing until an X-Card takes its narration.
- **Push-to-talk into a drafted chat box adds and waits** [D9; option B]: the
  transcript goes after the draft and the player presses Enter; an empty box
  auto-submits. *Rejected:* append and submit (option A) — it guesses whether
  the speech continues or replaces the draft, and a submission is a move roll
  that cannot be undone.
- **A keyed canonical GM files no relayed audio clip** [D10; option A]: it
  makes its own, so `audio.cache.write` is filed only at a keyless GM's
  table, the case D11 kept the relay for — where the GM still cannot check
  bytes filed under a real card's key in an empty slot (the accepted
  limitation). *Rejected:* recording that any user can pre-fill a card's
  audio (option B).

**Reason:** each row's probe failed at the audited commit (D1–D10 assert the
recommended option; D6's and D9's were rewritten to the option taken); the
tests that replace them fail with the change taken out
(`docs/testing/fix-sensitivity.md`).

---

## Issue #331 audit: a refusable write changes a copy, a relayed value is what the UI sends, one write's refusal is its own, the help says who may (2026-11)

**Decision:** (issue #331, part 2 of the ninth audit — X15–X61, and X62–X66
found while building #330. The maintainer asked for the issue to be
addressed on 2026-11-05. Each finding's ID in brackets.)
- **A refusable write changes a copy, and only the canonical GM makes it**
  [X25, X26, X35, X38, X40, X42]: the campaign recap cache, the spotlight
  pointer, a new entity's id, the inciting premise, the load-time mint and a
  telemetry page's entries are written onto a copy of the stored value
  (`game.settings.get` and `getFlag` return the cached object by reference,
  rules/foundry-api.md) and land on the caller's object only once the world
  has them.
- **A relayed value is bounded to what the UI sends** [X49, X51, X53]
  (rules/reachability.md §8, the W81 rule): an oracle narration relay names
  its posted card, and the GM narrates what that card carries; a synthesis
  request is served only for a narrator card's line in the world's voices; a
  relayed error-log entry is filed only as `formatEntry` writes one.
  *Rejected (X53):* re-escaping a non-conforming entry — no honest client
  sends one, and a refusal keeps the log to what the UI wrote.
- **One write's refusal is its own** [X52]: the crew-shared supply sync goes
  on to the other PCs and to a queued change, and the GM is told whose
  supply to set. The shared-vow and legacy-sheet syncs do the same (known-
  issues SUPPLY-SYNC-TWINS, found while fixing it); a legacy track the world
  refused is mirrored to the sheets as the world kept it — the sheet is the
  mirror, the shared track canonical (rules/reachability.md §5).
- **A card bound to a move leaves with the move's result** [X15]; **a roll
  that is not made takes nothing** [X17, X37]; **a refused move record goes
  to the GMs' failure card with a Retry** [X18].
- **A player's click on a combat tracker badge relays their own PC's
  position, and every other badge says whose it is** [X22] — the Progress
  Tracks panel's toggle, through the GM. *Rejected:* relaying the range
  badge — it is advisory and the GM's to set ("Range badges are advisory").
- **An asset substitutes a stat only where its text says so for the move
  being made** [X23], read per sentence.
- **The count-only "active connections" block is retired** [X29] — the
  audit's second option (its refuter's): the roster and CHARACTER STATE name
  every connection, a lost one apart. *Rejected:* counting active records in
  the prompt builder, which would read actors.
- **A strike remembers the lore it retracted, and lifting it restores
  exactly that** [X31] — the refuter's preferred fix; an X-Card's retraction
  is never undone by it.
- **Finalise on a ship whose Notes hold text only stamps it** [X34].
  *Rejected:* the audit's `starshipHasSeedDetail` predicate — it also
  matches a ship with a rolled type and empty Notes, whose first Finalise
  must still write its introduction (issue #311 P07).
- **A planet is named from its class's Sample Names** [X48]: the eleven
  d20 tables are kept on the d100 at five numbers a name, so every oracle
  table keeps the d100 domain the integrity test holds.
- **The help marks a GM-only command in its row or its section's heading**
  [X58, X59]. The Pacing and World Journal rows are left as they are: their
  headings read "(GM only)" and every command in them is the GM's, as the
  Recap, Lore, Debug and Migration sections are marked. The Location &
  Sector heading lost its "(GM only)" — `!sector list` is anyone's — so its
  GM-only rows say so in the row. *Rejected:* marking every row of an
  all-GM section, the audit's suggestion — its probe read rows alone.
- **A sheet roll's miss offers what the pipeline's does** [X62]: the
  recommit (issue #330 D1), for the roller's vow Item or the connection the
  roller's bond Item names (issue #330 D5's lookup — a bond made by hand
  gets none).
- **A Continue a Legacy that names no track asks which** [X63] — the
  issue's first option. The move rolls every legacy track, so the card keeps
  a button per track, each claimed once on the GM (`legacy.pick`,
  `legacyRolled.<track>`). *Rejected:* a card that names no track and rolls
  nothing (the second option) — the player would type the move again for
  each track.
- **A session End a Session closed counts as begun** [X64], so a session
  ended before the stamp keeps its number. A typed `!end-session` on a
  session nobody began counts it too, as every session did before D12.
- **A session nobody began adds its summary to LAST SESSION, never
  replaces it** [X65]. The issue left it to the maintainer: keep the begun
  session's summary, then append the prep summary or drop it. Appended —
  D12's record carries the unbegun session's summary, and the same
  narration would be in the summary had the table begun play within four
  hours of the prep; it reads "Narrated between sessions, while no session
  was begun: …". *Not taken:* dropping it — one branch of `mintSession`, if
  the maintainer prefers.
- **A field nothing reads is retired, not kept** [X50, X55, X66]:
  `shipMapSceneId`, `computeSharedVowSyncUpdates`, a sector's `namePrefix` /
  `nameSuffix` (rules/reachability.md §1, §2).

**Reason:** the ninth audit's findings, each with a probe that failed before
its fix (X62–X66 traced by hand); the tests that replace them fail with the
fix taken out (`docs/testing/fix-sensitivity.md`).

---

## Issue #330 decisions: D1–D15 (2026-11)

**Decision:** (issue #330, part 3 of the ninth audit — the fifteen rows that
needed the maintainer. The maintainer asked for the issue to be addressed on
2026-11-04 and took the recommended option on every row. Each row's ID in
brackets.)
- **A vow's or a bond's miss offers the recommit as a click** [D1; option
  A]. Finish an Expedition's miss offered "🔁 Recommit" (claimed per card
  since issue #321 U20); Fulfill Your Vow's miss and Forge a Bond's — the
  same mechanic in the vendored text — were advisory, the GM clearing boxes
  and raising the rank by hand on the vow's copies, or on the connection's
  record and its bond Items. Each miss now posts a claimed offer:
  `performVowRecommit` rolls the challenge dice once and writes every open
  copy of the roller's vow (by its vowId) and its journal twin, the rank
  stepped once as the Item holds it (`setVowItemTrack`);
  `performBondRecommit` writes the record and mirrors it to the bond Items.
  The roller's player or a GM may press it (gmRelay `vow.recommit` /
  `bond.recommit`). *Rejected:* keeping both advisory (option B) — "Flow-
  audit soft spots" implements every gap a faithful mechanic exists for, and
  the expedition's already holds the rule.
- **A card's own follow-up closes its upgrades, and the card says so first**
  [D2; option B]. A weak Face Danger's card offers 🔥 Burn Momentum and ⚑
  Mark Progress on Vow (🤝 / 🔗 too); taking ⚑ first posts a forced Reach a
  Milestone as the roller, and issue #326 D4 then closes the card's burn — by
  its letter, since the follow-up is the roller's next move, but with no
  hint. D4 stands: a burn after the milestone card would re-narrate the Face
  Danger as the latest beat. A card that offers a burn or an improvement now
  says "Burn momentum or improve the result first — a follow-up below is
  your next move, and closes them" beside its follow-ups and in their
  titles; the help's Troubleshooting entry says the same. *Rejected:*
  exempting a no-roll follow-up posted from the card itself (option A) —
  the smallest deviation from D4, but still an upgrade applied after other
  effects of the move.
- **A harm or stress step at 0 owes the resist roll** [D3; option A]. Every
  Pay the Price "You are harmed / stressed" route ran the Endure Harm /
  Stress executor as a miss ("Pay the Price always implies a miss context"),
  and a weak hit's pick ran it without: at 0 the step offered the resist
  roll's miss escalation (the mark-or-table choice, issue #329 X03) or
  marked wounded / shaken — with no Endure Harm ever rolled. The vendored
  move puts both on the resist roll: "Then, if your health is 0 … roll
  +health or +iron … On a miss … If your health is 0, you must also mark
  wounded or permanently harmed, or roll on the table". The step now takes
  only the meter and the overflow; at 0 it posts a card whose press rolls
  Endure Harm (Endure Stress) as the PC through the pipeline
  (`resistRollPrompt`, the choice card's `resist` call), bound to the move
  its price came from, so an upgrade retires it. The choice is offered only
  for that roll's own miss (`resistMiss` — persistResolution sets it on
  Endure Harm / Stress's miss card). The optional resist above 0 ("or you
  choose to resist the harm") stays a typed move. *Rejected:* keeping the
  approximation (option B) — it skipped a roll the move makes mandatory and
  could land Face Death on a Face Danger miss.
- **A Heal that mends your own wounds rolls the lower of iron and wits**
  [D4; option A]. The vendored Heal's self-mend reads "Roll +iron or +wits,
  whichever is lower" (`"Method": "Lowest"`); the pipeline had only
  PICK_HIGHER_OF and could not tell a self-mend from "Receive treatment from
  someone (not an ally): Roll +iron", so it rolled whichever stat the
  interpreter named — +3 where the rule says +1. The interpreter now names
  the situation (`healSituation`: self / treated / companion / ally — a
  forced Heal reads it with its stat), and statEnrichment's PICK_LOWER_OF
  rolls a self-mend's lower stat, the card reading "+wits (1), lower of iron
  / wits" (`statRule`). An asset's stat substitution stands. *Rejected:*
  accepting the approximation (option B) — the vendored data carries the
  rule, and the interpreter already reads the narration.
- **A sheet Forge a Bond forges the connection its bond Item names, or
  nobody** [D5; option A]. The native consequence hook resolved the roll's
  Item name through the develop ladder's full fallback, so a bond the player
  made by hand on the Connections tab (no module record) forged the crew's
  one connection — bonded, history, Bonds legacy, a forge card for a roll
  about someone else. It now resolves the roller's bond Item by the record
  id it carries (`flags[MODULE].connectionId` — a renamed connection's Item
  still finds it), else the one active connection of exactly that name, and
  otherwise forges nothing (`findSheetBondConnection`). The decided Forge a
  Bond fallback (issue #301 B01) stays the pipeline's, whose target the
  narration may only half name. *Rejected:* keeping the fallback on the
  native path with `unbonded: true` (option B) — a sheet roll names its Item
  exactly, so a fallback can only reach the wrong connection.
- **Overcome Destruction and Continue a Legacy score the shared legacy
  tracks** [D6; option A]. Both were progress moves with no tick source
  ("roll against the player's own legacy tracks, which the module doesn't
  store"), so every roll scored 0 — a certain miss. The shared tracks are
  stored (`campaignState.legacyTracks`) and mirrored to every sheet since
  issue #326 D3: Overcome Destruction now scores the bonds track ("compare to
  the progress on your bonds legacy track") and Continue a Legacy the track
  its target names (the interpreter names it), each at 10 progress once the
  track has been cleared ("resolve the outcome as if at 10 progress"). A
  Continue a Legacy naming no track still scores 0, with a console warning.
  *Rejected:* keeping the no-op and saying so on the card (option B) — the
  data the rule needs is the module's own.
- **Forsake Your Vow's Endure Stress is sized in the fiction** [D7; option
  A]. Its cost option was "Endure Stress (-2)", but the vendored move says
  only "You are demoralized or dispirited: Endure Stress" — the amount is the
  suffer move's own minor / serious / major (-1 / -2 / -3). The option now
  carries `amountPick: [1, 2, 3]` and no amount: picking it posts a "Minor
  stress (-1) / Serious stress (-2) / Major stress (-3)" card
  (`needs-amount`, `amountPickPrompt`), as an "any" cost posts its picker.
  *Rejected:* keeping -2 as a house default (option B) — the book leaves the
  size to the fiction, and the card already asks the player for the costs.
- **The spotlight nudge never names the PC who just acted** [D8; option A].
  `selectSpotlight` picked the PC after the per-scene pointer by actor-id
  order and was never told whose beat it was: the first beat of a scene, or
  a beat made out of turn, could end "By the rotation, Kira is next" on
  Kira's own beat. The narration's CHARACTER (`actingActorId`) is now
  skipped when another candidate is in the scene, and the pointer records
  whom it named, so it moves on past both. The rest of "Multiplayer
  spotlight is implied by narration" stands — a per-scene round-robin by
  actor id, a nudge, never a gate. *Rejected:* keeping the pure pointer and
  documenting that the roller may be named (option B) — the nudge exists to
  move the spotlight toward quieter players.
- **A GM's lore ruling stands until a GM changes it** [D9; option A]. The
  detection pass re-recorded a title the GM had ruled a rumour as
  `confirmed: true, narratorAsserted: true` — only a stored `retracted` mark
  survived a re-record — so the narrator mentioning it again made it canon
  again; the panel's Dismiss was overturned the same way. A narrator write
  (`recordLoreDiscovery` with `narratorAsserted: true`; the capture's "lore
  confirmed" transition, `promoteLoreToConfirmed(…, { byNarrator: true })`)
  now leaves an entry the GM ruled — not canon, not the narrator's, not
  struck — as the GM left it; `!journal lore "<title>" confirmed` or the
  panel's Confirm promotes it. "World lore auto-confirms" still holds for
  everything the GM has not ruled. *Rejected:* letting the narrator's
  re-assertion re-confirm it (option B) — a ruling the narrator overturns by
  repeating itself is not a ruling ("nothing auto-corrects — the GM stays
  the authority").
- **`!sever` marks the bond Items lost** [D10; option A with B's reader
  change]. `loseConnection` wrote the record's `active: false` only; the
  PCs' bond Items — its write-through mirror for ticks and rank — kept
  "Vex (dangerous, 3/10)" a live bond in CHARACTER STATE. The loss is now
  written through to every bond Item `bondItemsFor` finds as
  `flags[MODULE].lost` (`setBondItemLost`, rules/reachability.md §5), and
  `readConnections` reports it, so CHARACTER STATE lists a severed bond
  under "Connections lost". A module flag, not the vendor's
  `system.completed`, which the sheet renders as a forged bond. The record
  name selectors already skip an inactive connection. *Rejected:* deleting
  the Items — the sheet's Connections tab keeps them as history (a GM may
  delete one there); the vendor tab cannot read the flag, so it still lists
  the Item.
- **A relayed audio clip is filed only for a real card, never over a cached
  one** [D11; option A]. A keyed client that is not the canonical GM relays
  its synthesis as `audio.cache.write { hash, b64 }`; the GM wrote it as
  `<hash>.mp3` unchecked, and `FilePicker.upload` overwrites — a forged write
  under a real narration's hash replaced the audio every client plays for
  that card (the risk issue #326 W81 closed for `audio.synth.request` only).
  The GM cannot check bytes against a text's hash, so it now files a relayed
  clip only under the clip key of a segment of a narrator card in chat under
  the world's voice, model and speed (an X-carded card keys nothing), and
  never over a clip that is cached or that it is making. *Rejected:*
  retiring the relay (option B) — it serves a keyed player at a keyless
  GM's table, whose clip the GM then serves to the keyless players.
- **The session number counts the sessions a table began** [D12; option A,
  narrowed]. Every world load after End a Session (or four idle hours) mints
  a session, and `mintSession` always bumped `sessionNumber`: a GM who opened
  the world only to prepare burned a number, so Saturday's play read
  "Session #5" after Tuesday's session 3 on the panel, the Session Log,
  `!recap session N` and every narrator card. A closing session nobody began
  (no `sessionStartedId` stamp, its gate shut, and not closed by End a
  Session — a session ended before the stamp existed counts as begun, issue
  #331 X64) now hands its number on to the next; the id still changes, and its summary is carried: added to the
  summary of the session before it, which stays LAST SESSION under its own
  number (it replaced that summary, so the narrator lost what the table last
  played — issue #331 X65), or, when there is none, carried as LAST SESSION
  with no number of its own. The Campaign Start's Begin Session stamps
  `sessionStartedId` too — it did not, so its session would have read as
  unbegun — and an open gate counts as begun for a world from before the
  stamp (issue #300 F11). The load-time mint itself stands ("A
  session ends at End Session or after four idle hours"). *Rejected:*
  keeping the mint count and documenting it (option B) — the table reads
  the number as its own count of sessions played.
- **`!oracle` follows a cross-reference row in place** [D13; option A]. A
  row whose word is a heading the rulebook links onward — Space Sighting's
  "Stellar Object", "Planet", "Settlement", "Starship", "Derelict",
  "Precursor Vault", "Creature"; Starship Type's "Multipurpose" and "Fleet";
  Fleet's "Starship Mission"; Initial Contact's "Derelict" — is rolled on the
  table its `ref` names, under the heading ("Stellar Object: Red star"), as
  issue #321 U68 did for Ultra-scale alone. The unread `isRef` /
  `refTableId` return fields are retired. The Sector Creator's own roller
  (`rollTableResult`) is unchanged: a settlement's Initial Contact
  "Derelict" says the settlement itself is the derelict. *Rejected:* keeping
  the heading and naming the next table on the card (option B) — the data
  names the table, and the roller already follows Ultra-scale the same way.
- **A new sector never repeats a stored sector's name** [D14; option B]. Two
  sectors of one rolled name shared their Actor, NPC and Journal folders
  (keyed by name) and `!sector <name>` reached only the older one.
  `generateSectorName` rolls again while the name is a stored sector's
  (case-blind) and numbers the last roll ("Vega Reach II") after fifty taken
  pairs. *Rejected:* keying the folders by sector id and disambiguating
  `!sector` (option A) — a sector name is rolled, never typed, so one check
  where it is minted makes every name-keyed reader right at once. A GM's
  rename of a Scene or record to another sector's name is the GM's own call.
- **Envision Inciting Incident is anyone's, on the panel as by command**
  [D15; option A]. `!incite` is RUN_ON.CLAUDE with no role check (see "Chat
  commands run once"), so a player could type it, while the Session panel
  disabled its button for every non-GM — the shape issue #326 W85 fixed for
  Begin / End. A player's press now posts their
  `!incite` line, which the router runs where a Claude key lives, exactly
  as typing it does; a GM's press runs it on the GM's client as before
  (*superseded by issue #345 D6: a GM's press posts the `!incite` line too —
  see "The Session panel's ✦ Envision Inciting Incident is `!incite` for a
  GM too"*). The help's Toolbar row drops "(GM)". *Rejected:* gating `!incite` to GMs like
  `!at` (option B) — the inciting incident founds the crew's shared vow, and
  the command was already open to players.

**Reason:** each row's probe failed at the audited commit; the tests that
replace them fail with the change taken out
(`docs/testing/fix-sensitivity.md`).

## Issue #329 audit: what a narration wrote leaves with it, the scene as it stands, the player's choice at 0, the card's own roller, the sheet's notes (2026-11)

**Decision:** (issue #329, part 1 of the ninth audit — X01–X14. The
maintainer asked for the issue to be addressed on 2026-11-04. Each finding's
ID in brackets.)
- **Everything a narration's capture records carries its narration id**
  [X01]. The detection and tier passes stamp the narration's id on every
  World Journal entry (an entry they rewrite keeps the versions before),
  Session Log beat and tier detail; the X-Card undoes them by that id
  (`retractNarrationCapture`) — restored, retracted (lore) or deleted (a
  threat, faction or place it made). A new capture writer takes the id from
  its caller (rules/narrator-memory.md 6b). The transitions it applies to
  entries it did not make (a threat resolved or escalated, lore confirmed, a
  faction's attitude) are stamped and undone the same way, the faction's
  stance on its record included unless it changed since (known-issues
  XCARD-CAPTURE-TRANSITIONS, found while fixing X01).
- **The consistency check audits the ledger the persist leaves in the store**
  [X02], not the caller's snapshot — the W05 rule for the prompt, applied to
  the audit.
- **At 0 health or spirit on a miss the player chooses** [X03]: mark the
  impact, mark the lasting one, or roll the table — a follow-up card, never an
  impact and the table both. *Rejected:* marking when unmarked and rolling
  otherwise (the audit's fallback) — the book gives the player the choice.
  Since issue #330 D3 the choice is the resist roll's own miss's: a harm
  step at 0 owes that roll instead.
- **An ability adds what its text gives the move being made** [X04]: a move
  named only as a cost keys nothing; on the ability's own trigger, an outcome
  sentence's add is for later moves (#325 W12's rule, extended).
- **A card's forced follow-up is the card's roller's move** [X05], whoever
  presses it (decisions "Multiplayer attribution"); a threshold card takes one
  choice, claimed on the GM [X06]; a claimed card's forced move is held, not
  dropped, before a session begins as while the lock is held [X14].
- **A claim is released when its effect does not land** [X07]; a pipeline
  releases only its own claim of the move lock [X08].
- **A narration or a command works on a copy of the stored campaignState**
  [X09, X10, X11] — the narrator and the scene lifecycle change the object
  they are handed (rules/foundry-api.md).
- **An NPC card's or ship's notes are its sheet's Notes tab** [X12] — see the
  section of that name.
- **No silent no-op on a player's action** [X13, X14]: a refused Begin a
  Session says the session was not started; the session gate whispers the
  author why nothing ran.

**Reason:** the ninth audit's findings, each with a probe that failed before
its fix; the tests that replace them fail with the fix taken out
(`docs/testing/fix-sensitivity.md`).

## Issue #326 audit: decisions D1–D8, and writes on copies, one emitter, checked relays (2026-11)

**Decision:** (issue #326, part 2 of the eighth audit. The maintainer asked
for the issue to be addressed on 2026-11-03 and decided D1–D8 that day, each
the recommended option. Each finding's ID in brackets.)
- **A refusable write changes a copy** [W51, W69]. A writer sets its change on
  a copy of the cached setting (or writes only its own fields onto the record
  as it then is), so a refused write leaves the GM's copy as it was —
  rules/foundry-api.md's cached-by-reference rule, at the nine sites the audit
  found; the commands say when the world did not take the write.
- **What a mark earns is paid once its save lands** [W52]. A legacy box's XP
  — since D3, the sheet mirror — is owed by the working copy it was marked on
  and paid after that copy's write (`deferLegacyXp`).
- **One emitter for world-creating work; one queue for a whole-array store**
  [W53, W54]. The ready-time creators and migrations gate on the canonical
  GM; every clock read-modify-write runs through one per-client queue.
- **A relayed payload is checked against what the UI could send** [W81]. The
  GM synthesises only a clip whose hash is its spec's key (rules/reachability.md
  §8); a keyed Player asks the GM for a cached clip before paying for it
  [W79], and a keyless canonical GM never relays to itself [W80].
- **A string mention is not a consumer** [W82]. The dead-code scan blanks
  string text except a whole-identifier string dispatch.
- **The module's text is hard-coded English** [W84]. `lang/en.json` is kept
  declared and empty; a key added there must be read.
- **A vow deepens its connection once** [D1; maintainer]. A vow sworn for a
  connection was deepened twice: by the won-fight card's 🤝 Deepen (the vow's
  rank marks) and again by its fulfilment's payoff (the same marks). One
  reward: whichever lands first pays and is recorded on the vow's payoff
  ledger (`fulfilPayoff.deepen`, every copy); the other — the fulfilment, its
  Retry, or a press after the fulfilment — finds it there and deepens
  nothing. A second vow for the same connection deepens it on its own.
  *Rejected:* two rewards (a won fight and the fulfilment each deepening) —
  #241 frames the fulfilment's deepen as *the* vow→connection reward and the
  card as its one-click prompt.
- **The shared legacy tracks are mirrored to every sheet** [D3; maintainer].
  The ticks lived in `campaignState.legacyTracks` and the XP in each PC's
  `system.xp`, but the Starforged sheet shows neither: its Legacies tab draws
  each legacy from `system.legacies.<track>` (ticks ever marked) and derives
  the XP earned from it, and it has no `system.xp`. The shared track stays
  canonical and is written through to every PC's sheet after each saved mark
  (a mark that fills no box too); a sheet edit (the tab's ▸ / ◂) flows back
  the way the shared supply does — the canonical GM sets the shared track to
  it and mirrors it to the other PCs; at ready the canonical GM backfills the
  sheets, raising the shared track to any sheet further along so no mark is
  lost. Each PC's XP spent stays their own. `system.xp` is no longer written
  (`awardXP` deleted); the earned-XP card stays and points at the Legacies
  tab. *Rejected:* a module panel showing the legacy and XP — the sheet is
  where XP is spent, so a second display would drift from it.
  *Update (issue #347 AB07):* a sheet edit moves the shared track by what it
  changed on that sheet, not to the sheet's value. The vendor ▸ / ◂ writes
  the sheet's own value ± 1, so a sheet behind the crew's track — a PC made
  since the GM's load, an imported export, a refused mirror write — set the
  crew's 24 ticks to its own 1 on every sheet, for good. The client that
  makes the edit stamps the sheet's values before it into the update's
  options (`preUpdateActor`); an edit without the stamp still sets the track
  to its value. A PC created mid-session is brought to the shared tracks at
  once (the ready backfill, run at its creation).
- **An upgrade closes after the roller's next move** [D4; maintainer]. A
  move card's Burn Momentum / Improve Result stayed live until used or its
  choice was picked: an old card's 🔥 burned momentum at its current value,
  swapped the old outcome's effects in after the fact and re-narrated a past
  beat as the scene's latest — against "you must burn momentum before
  applying any other effects of the move". Once the same roller's next move
  has resolved (the pipeline, after its persist), their earlier cards' open
  upgrades are stamped `laterMove` — the buttons read "closed by a later
  move" — and the GM handlers refuse an upgrade on a card a later move by its
  roller follows, stamped or not. Another character's move closes nothing.
  *Rejected:* accepting late burns as a feature.
- **A sector's passages are the book's** [D5; maintainer]. The Sector
  Creator drew one passage per settlement (Terminus 4, Outlands 3, Expanse
  2) so that one would run off the map edge — commit 160bc9b, no decision
  recorded. The rulebook's region table gives one fewer: 4 / 3, 3 / 2,
  2 / 1. The book's counts are back, the edge passage one of them: each
  passage links a settlement to the next and the last leads off the map
  edge (an Expanse's one passage is its edge passage). *Rejected:* keeping
  the extra edge passage.
- **A scene challenge ends with Finish the Scene** [D6; maintainer]. Its ⬡
  Progress Roll was a bespoke display card: no price on a weak hit or miss,
  no Pay the Price routed, no match flagged, and the challenge stayed open
  with its clock advancing on every later Pay the Price. Finish the Scene
  (Starforged p. 241) is now a progress move through the pipeline, like
  Finish an Expedition (`finish_the_scene`, interpreter-typable too):
  narrated, scored from the challenge's own track, a weak hit or miss routes
  Pay the Price, a match flagged on the card, and every outcome ends the
  challenge — its clock retired before the price is routed, then the track
  completed. *Rejected:* a card that only asks for the price and ends the
  challenge — the move belongs in the pipeline like its two siblings.
- **No `closeWorld` hook** [D7; maintainer]. `Hooks.once("closeWorld")`
  ended the active scene and stamped `lastSessionTimestamp` on world close,
  but Foundry documents no such hook (the API reference listed it from a
  community source) and nothing exercised it — dead code, and a stale
  whole-state write had it ever run (CLOSEWORLD-STALE-WRITE, now moot). The
  handler and its mentions are deleted; a scene left open at a reload closes
  at End Session or the idle re-mint, which rules/narrator-memory.md §6
  already treats as intended.
- **A PC-less player is not rolled as another player's character** [D8;
  maintainer]. `resolveSpeakerActorId` gives no PC to a player who owns
  none at a table of two or more (issue #321 U23), but the pipeline fell
  back to the first PC anyway — the move rolled with that PC's stats, its
  meters landed on it and its card named it the roller. The pipeline now
  follows U23: a GM's narration, or any at a one-PC table, still falls back
  to the first PC; a PC-less player at a table of several is whispered that
  they need a character (`noCharacterNotice`), and nothing is rolled — the
  check runs before the move lock and the interpreter's Claude call.
  Narration that is not a move is not refused. `persistResolution`'s
  first-PC fallback stays for its other callers (a GM's, a one-PC table's).
- **A scene truth is filed where it was asserted** [D2; maintainer]. Scene
  end filed every scene-subject truth on the frame's location at the end of
  the scene, but a scene spans travel (it ends only at `!scene end`, End a
  Session and the re-mint): "the bar is called the Rusty
  Lantern", recorded at Bleakhold, landed on Ironway's card. Each truth now
  records the frame's location when it is asserted (`sceneLocation`: the
  asserting narration's own frame, else the frame in place; a Replace keeps
  its original's), and scene end files it on the recorded place that names —
  or archives it as lore titled with that place. A truth with no stamp
  (recorded before this, or asserted before any frame stood) falls back to
  the end-of-scene place. *Rejected:* filing travelled-past truths as lore —
  it loses the place a fact belongs to whenever the scene moved at all.

---

## Issue #325 audit: an X-Card reaches every store its beat wrote, a held press is rolled later, the system's numbers read as names, effects land on whom the move is for (2026-11)

**Decision:** (issue #325, part 1 of the eighth audit. The maintainer asked
for the issue to be addressed on 2026-11-03 and decided W19 that day. Each
finding's ID in brackets.)
- **A typed move rolls a stat it lists** [W19; maintainer] — except under the
  Chaotic dial: "A typed move rolls a stat it lists — except under the
  Chaotic dial", below.
- **An X-Card reaches every store the removed beat wrote** [W05–W07]. A
  narration reads the scene ledgers (truths, state, frame, retractions) from
  the live store when it is written, as safety and oracles have since issue
  #321 U08; the emptied rolling summary is stamped newer than any working
  copy in flight, and a regeneration that spans an X-Card play is discarded;
  the ship position a narration writes carries its `narrationId`, and the
  X-Card restores the position before it.
- **A press that meets the move lock is held, not dropped** [W02]. A claimed
  one-shot button's forced move (`deferWhileBusy`) waits on the canonical GM
  and is replayed when the lock frees; a typed line that meets the lock is
  still refused. The hold is stamped on its message and survives a reload (FORCED-MOVE-HOLD-RELOAD, issue #407).
  *Update (issue #347 AB06):* a held move follows the canonical GM — the GM
  holding it hands it over (`forcedMove.hold`) when another GM becomes
  canonical, which rolls it when the lock frees; it stopped draining and was
  rolled out of the blue once the first GM was canonical again. And a claimed
  button's forced move the pipeline does not roll — its confirm closed, the
  lock busy for a move not held, its start refused, a failure before its dice
  — hands the card its press back (`sourceCard`, released while the card
  still holds the press's value; a resist card, and the ordinary reward cards
  a waypoint alternative retired, put back live) and whispers the roller's
  players and the GMs ("Not rolled" — the issue #348 PT11 path, merged into
  one); the inciting ⚔, unclaimed (Y36), re-arms on its presser's client from
  that notice.
- **The system's numbers are read as names** [W01]: a progress Item's
  ChallengeRank number goes through `rankName` wherever a rank is read or
  paid.
- **A move's effects land on whom the move is for** [W04, W09, W10, W17,
  W18]. Heal's patient and Aid Your Ally's ally are resolved before the dice
  (whole-word names, as `enrichBondedDevelop` resolves a connection) and ride
  the move's targets; a paced card's Roll speaks as the PC who narrated; a
  player's `!ptp` suffer runs on the canonical GM for the typist; a bond's add
  is rolled with the move it belongs to.
- **Every shared button acts once, on the GM** [W11]: the issue #321 U20
  shape — relayed, the GM-authored card claimed before the move is posted —
  for Battle, the way-out moves, the Develop / Forge suggestions, the reward
  picks and Link. A Battle naming a finished fight is not rolled; a reward
  pick on a granted or lost reward is refused.
- **The move text, not a shortcut** [W12–W17]: an ability adds its clause for
  the move; "count a weak hit as a strong hit" improves only a weak hit; a
  resist miss at 0 overflows to momentum; "two suffer moves" are two picks; a
  loss while unprepared at 0 goes to another suffer move; Compel, Resupply,
  Aid Your Ally and Companion Takes a Hit follow their text.
- **A name matches as whole words in every selection ladder** [W30]
  (`wholeWordsFit`, either way); an irreversible `!sever` takes the exact
  name, else the one connection whose name holds the typed fragment — two
  fits sever nobody.
- **What the narration established wins** [W22, W31, W37]: the NPC card shows
  the recorded disposition; the seed keeps the narrated goal (on `goal`) and
  rolls no first look for a described NPC; the sector roster lists a lost
  connection apart, saying how it was lost.
- **A GM who leaves releases their own lock** [W25]: the lock records its
  claimant (`pendingMoveBy`); the canonical GM releases a departed GM's lock
  and whispers the GMs. *Update (issue #347 AB14):* the ready resets whisper
  the same card when they clear a lock — a sole GM's reload mid-move was
  reset in silence, its move's record and Burn / Improve never landing.
- **Short calls follow narration's thinking rule** [W27]:
  `narration/thinking.js` is the one rule, for narration and every short
  structured call on the narration model. (Since the 5.5 upgrade,
  `api-proxy.js` applies it to every call, the Haiku ones included.)
- **A save holds truths when one category does** [W35]; **a fact-continuity
  catch keeps its remedy** [W34] (Correct… in the World Journal panel, never
  the lore actions); **the Roll button is the move the hint invites, guarded
  like the nomination** [W36]; **a bold label is a label** [W33].

**Reason:** issue #325 reproduced each defect with a probe on `39331b4`;
each fix's regression tests fail with it taken out
(`docs/testing/fix-sensitivity.md`; W27 by injecting its defect). W05–W07
complete the X-Card's reach (rules/narrator-memory.md invariant 6: anything
a narration writes outside the ledgers carries its `narrationId` so the
X-Card can undo it, and a narration is built from the ledgers as they stand
in the store); W11 and W25 are the multiplayer family CLAUDE.md names
(single emitter, claims before effects, locks released).

**Rejected:**
- *Release the claim when the pipeline refuses the forced move* [W02] — the
  press is lost and the player must press again after a "move is already
  being resolved" notice; holding it rolls it as soon as it can be.
- *Pin the short structured calls to Haiku* [W27] — they run on the
  narration model the GM chose; turning thinking off where narration does
  fixes the cap without changing the model.
- *Strike the contradicted truth on Override* [W34] — a catch often carries
  no truth id, and a strike found by subject text could hit the wrong fact;
  the correction dialog lets the GM choose.
- *Expire the move lock by age* [W25] — a long narration would lose its lock
  mid-flight; the claimant's departure is the event that matters.

## Issue #322 audit: the rules text over fill-ins, the roller's own position and bonus, one truths store, numbers and paths the module checks (2026-11)

**Decision:** (issue #322, part 2 of the seventh audit. The maintainer asked
for the issue to be addressed on 2026-11-01 and decided V01–V04 that day;
V34 was decided in the issue. Each finding's ID in brackets.)
- **The four decisions** [V01–V04; maintainer], each recorded in its own
  section: a bonded Develop Your Relationship pays the move's text on both
  paths ("Develop Your Relationship bond legacy", below); the +1 on the next
  move is applied to the roller's next action roll ("The roller's +1 on the
  next move is applied automatically"); combat position is per character
  ("Combat position is per character"); a burn spends the pre-outcome
  momentum ("A burn spends the momentum from before the move").
- **One truths store, written through on every save** [V34; maintainer] —
  "Truths saved in the World Truths dialog reach the narrator".
- **The model's numbers are never the roll's** [V08]. The interpreter's
  `adds`, `statValue` and `progressTicks` are dropped at the parse: the sheet,
  the live tracks, the confirm dialog and the pending +1s supply every number;
  an unresolved progress move scores 0, as its warning says.
- **`!recap session N` names a session, and counts moves** [V05]. N resolves
  through the narrator cards' `sessionNumber` (else last session's summary),
  the recap reads the cards as the narrator does
  (`sessionNarratorCards(…, { forRecap })` keeps fallback and X-carded cards,
  whose moves happened, quoting neither), and "moves resolved" counts cards
  with a `moveId`.
- **The help's settings are reachable** [V06]: every setting the Settings
  Reference places in the Companion Settings panel has a row there, clamped on
  save; the Audio Cache Max setting is removed instead [V16], because Foundry
  v13's client FilePicker cannot delete a file, so no automatic trim is
  possible — a GM empties the world's `audio/` folder by hand.
- **Card text is escaped; names match as Unicode words** [V18, V19]. Narrator
  prose, paced prose and `@scene` text go into card HTML through
  `escapeHtml(stripMarkup(…))`; name matching uses `wholeWordPattern` (no
  letter, digit or underscore either side, `u` flag) everywhere relevance and
  the PC-name check match names. A scene frame names a PC by its full name or
  by a first or last name no other PC shares [V20].
- **A pacing override is the scene's** [V21]: `endScene` clears
  `pacing.sceneOverride`, as does `startScene` replacing an empty scene; an
  override set before any scene is the next scene's.
- **Narrator audio claims only what this client saw posted** [V15], and every
  Play is cancellable [V14]: auto-play takes a card stamped after this
  client's start (server time, a minute's margin); Stop bumps the card's load
  generation, and a segment loaded during a pause waits for Resume or Stop.
- **A clock's beat is its own narrator mode** [V23] (`clock_advance`, the
  interaction latitude); the oath scene's latitude is embellishment.
- **An upload's path is the server's** [V26]: `net/uploadResult.js`
  `uploadedPath` — the response's path, the built path only on a reported
  success, else no file; every upload site uses it.
- **Nothing is half-saved or deleted first** [V28, V29]: a custom oracle table
  with a line that does not read is refused, its lines listed; the connection
  migration saves its id swap before it deletes the old journals.
- **A journal-hosted faction's or creature's page body is a rendered mirror
  of its record** [V31], re-rendered on every record write, as the World
  Journal's pages are.
- **A shared vow's sync queues the newest change per field** [V32], as the
  shared supply's does: a pass writes only differing fields, marks its writes,
  and gives way to a newer change.
- **The Chronicle's type list is every type an entry can have** [V33] — the
  automatic writer's five and the hand-set three.

**Reason:** issue #322 reproduced each defect with a probe on `6455e01` or
traced it by hand; each fix's regression tests fail with it taken out
(`docs/testing/fix-sensitivity.md`). Rules/reachability.md §5 (one canonical
store, written through) decided V34's shape; §1 (nothing ships without a
consumer) covers V02, V11, V16 and V22.

**Rejected:**
- *A manual adds input on the confirm dialog* [V02] — it asks the player to
  remember a bonus the module already holds.
- *Keep the sweep and document that it never evicts* [V16] — it cost a
  full-tree scan per ten minutes of synthesis for nothing.
- *Save a custom table's readable lines and warn* [V28] — the die is the
  highest surviving row, so a dropped top row changes every roll.

**Trade-offs accepted:** the +1 on the next move reaches only pipeline rolls
[V02]; an old world keeps its unused stored Audio Cache Max value [V16]; a
custom truth reaches the narrator as its first paragraph [V34]; the items
found while fixing (`known-issues.md`, issue #322 section) stay open.

## Issue #321 audit: owned-field writes, an X-Card that forgets, panels and buttons through the GM, the roller's own character, oracles from the system's data (2026-10)

**Decision:** (issue #321, part 1 of the seventh audit. The maintainer asked
for the issue to be addressed on 2026-10-31 and decided U07 and U09 that day.
Each finding's ID in brackets.)
- **A long-running writer writes only what it owns, onto the store as it is
  then** [U06, U58]. `!lore` (`loreRecap`), `!truth` / `!state` and the
  correction dialog (their ledger field, through `persistSceneLedgerFields`,
  whose new `opts.onto` makes a further owned change — `markSummaryForRegen`,
  the inciting premise — in the same write), `!reveal-site` / `!clear-site`
  (`persistSiteFlag`) and the inciting incident re-read the store after their
  awaits. `loreRecap`, `xCardRedirect` and `xCardedNarrationIds` are
  store-owned in the move pipeline's merge. `startScene` adopts the store's
  active scene when its caller holds none, so a narration from an older
  snapshot continues the scene in progress. A handler never mutates the
  cached setting before its write lands: it writes a copy.
- **The X-Card forgets what it answered** [U07; maintainer: full exclusion].
  Every narration carries an id (`newNarrationId`) on its card
  (`narrationId`) and on the ledger entries its sidecar wrote. The pause write
  (`suppressScene` → `applyXCardToNarratorMemory`) takes "the narration on
  screen": the newest narrator card still in memory, plus the narrator cards
  of the same beat — posted after the last message someone sent, within two
  minutes of the newest; an earlier X-Card's card bounds the beat, so a second
  play removes nothing more. Its truths are retracted (`retractedBy: "xcard"`,
  never named under CORRECTED, re-assertion still blocked), its state
  removed and its frame with it — since issue #345 D3 the frame it replaced
  stands again ("The X-Card restores the scene frame its narration
  replaced"), the summary reset when it covered them, the cards flagged
  `xCarded` (out of the ring, the summary, the recap's prose and audio), and
  `xCardRedirect` set: the first narration after Resume renders "X-CARD —
  REDIRECT" without naming the beat, and `registerXCardRedirectHook` clears it
  once that narration posts. A failure in the forgetting never blocks the
  pause.
  **Update (issue #347 AB22):** "the narration on screen" is read from the
  chat as it was, not as it is: each client remembers the chat messages
  deleted since its page loaded, and the pick puts them back by time. A
  narration whose card a GM deleted is still the newest narration, and the
  X-Card removes it — its truths, state, frame and capture — never the kept
  beat before it, which the walk reached across the player's line. A deletion
  alone removes nothing: tidying chat (Clear Chat Log deletes every card)
  must not rewrite the story. *Rejected:* undoing a narration's capture when
  its card is deleted — for that reason. The record lives in the page: after
  a reload the pick is chat-only again.
  **Update (issue #347 residual DELETED-NARRATION-MEMORY-PAGE-ONLY):** the
  record survives a reload: the canonical GM keeps the newest twenty deleted
  messages the pick reads on campaignState (`deletedChatMessages`) —
  narration and X-Card cards with the flags the pick and the removal read,
  and the lines that end a beat, none with its text — and the pick reads them
  beside the page's record. A deleted card an X-Card removed is marked
  `xCarded` there, as a removed card in chat is.
- **The Private Channel is a narrator entry point** [U09; maintainer]. While
  the live `xCardActive` is set its narrator refuses on entry (and discards a
  reply the card overtook) and Publish refuses; the window says why.
- **Safety and recent oracles are read live at narration** [U08]
  (`buildNarratorExtras`: `extras.safety`, `extras.recentOracles`).
- **A player's world write goes to the canonical GM, and a once-only press is
  claimed on the GM-authored card** [U02, U05, U10, U20]. New GM_ACTIONS kinds:
  `progressTrack.edit` and `entity.edit` (one kind per panel with an `op`, as
  `chronicle.edit`; any user, values checked against what the panel offers),
  `privateChannel.createJournal` (the requester's own journal, the player its
  OWNER), `fulfilVow.pick` (the "Which vow?" card), `milestone.suggestion`
  and `expedition.recommit` (which retires that legacy socket relay). Track
  writes run one at a time per client, each on a fresh read (`writeTracks`)
  [U57].
- **Generation that costs the GM's key stays the GM's** [U33, U29, U36].
  Generate / Regenerate portrait is GM-only (a relay was rejected: the key, the
  stored image and the single regeneration are the GM's); with Auto-Seed NPC
  on, the seed hook owns a new card's portrait; an `@scene` answer's
  detection and tier passes run on the canonical GM only.
- **Claude calls run where a key lives** [U11, U04]. A sheet-rolled vow or
  bond is narrated by a keyed GM when one is connected, else by the roller,
  decided in the hook every client runs; a forced move with several stats
  reads its stat from a stat-only interpretation (`interpretMove`'s
  `expectedMoveSlug`) on the canonical GM's key, else keeps the first stat.
- **Effects follow the roller or the user's own character** [U23, U24, U02].
  `speaker.resolveUserActorId`: `User#character` when it is a PC, else a PC the
  user owns, else the first PC only for a GM or a single-PC world. The
  narration's PC rides to the draft card (`actorId`); a shared vow's target is
  a connection of every PC who swore it; an unnamed Fulfill Your Vow scores
  the roller's vow (a shared vow once, by `vowId`) or asks which.
- **A target is what was named, or nothing** [U14, U16, U48]. `!sever` matches
  strictly (`selectConnection(…, { strict: true })`); a Strike, Clash or
  Undertake with several open tracks asks which, and a track is created only
  when none is open (an expedition also for a newly named destination); a site
  named exactly, or linked, is that site or null, the active sector first.
- **A place is resolved by id when the caller knows it** [U52, U56, U37, U44,
  U13]. One path, `inferShipPositionFromEntityId`, serves the token drop and
  the Entities panel's "Set as current location" (which now moves the ship as
  `!at` does); connections are read through their host Actor id; the Sector
  Record's list is built from the map and each settlement's current Actor.
- **Ship position wording follows its source** [U53, U47, U54]. A token near a
  pin or auto-placed is `token_placement` ("near"); a new sector's token is a
  position statement only for a ship with no position; the drag pipeline runs
  only with Ship Positioning and Auto-Move on.
- **Oracle tables are transcribed from the vendored Dataforged data** [U63,
  U68]. `oracleTableFidelity.test.js` compares every built-in table roll for
  roll with `vendor/foundry-ironsworn/json-packs/starforged-oracles`; the
  name and callsign lists are not deliberate substitutes (one commit ever,
  headed as a transcription). Directives ("Roll three times", "… (roll
  twice)", Ultra-scale) are rolled out; `creature_ultra_scale` is registered.
- **A Pay the Price is rolled once per result** [U03, U17]; the narration is
  seeded with the card's roll. An Explore a Waypoint miss routes Pay the Price
  unless it is a match, whose Confront Chaos stays the player's choice.
- **The campaign's truths are its newest saved truths journal, found by the
  module's flag, never by name** [U65, U67]. Each newly saved system truths
  page re-points `worldTruthsJournalId`, and the Quickstart records
  `worldTruthsSet` / `worldTruthsJournalId` and finds its own journal by id or
  flag, so a GM's own "World Truths" journal is never written. Since issue
  #322 V34 the dialog's save is parsed into `worldTruths` too (below, "Truths
  saved in the World Truths dialog reach the narrator").
- **The players' ship is never an NPC ship** [U26]: the draft Confirm creates
  detected ships `npcShip: true`, and every lone-ship fallback skips them
  (`isLoneShipCandidate`). The marker is set at the Confirm, not in
  `createShip`, which the migrator also uses for the players' own ship.

**Reason:** issue #321 reproduced each defect with a probe on `6455e01`; every
#321 probe failed on `15f157d`, and each fix's regression tests fail with it
taken out (`docs/testing/fix-sensitivity.md`). Rules/reachability.md §9 (no
snapshot written back across an await) and §8 (relay a GM-gated write) were
the repo's own rules at most of the sites; the X-Card decision record already
said "every narrator entry point stands down".

**Rejected:**
- *Redirect only, or exclusion without retracting the facts* [U07] — the
  maintainer chose the full exclusion: a ledger fact or summary line the
  removed narration wrote would bring the beat back.
- *Leave the Private Channel out of the pause* [U09] — Publish posts canon
  narrator cards that the main narrator remembers.
- *Relay portrait generation* [U33] — it would spend the GM's art budget and
  single regeneration on any player's click, and fail silently at a keyless
  GM.
- *Relay the `@scene` capture* [U36] — the keyed client would run the Haiku
  half and a new kind apply its writes; gated like `scheduleNarrationCapture`
  instead.
- *Salvage a cut-off detection reply* [U15] — needs a JSON-repair parser; the
  cap is raised to 1500 and an unreadable reply warns and tells the GM.
- *Merge the role titles into `HONORIFIC_PREFIXES`* [U30] — it would widen the
  name index's noise words and make the relevance resolver depend on
  connection.js at load.
- *Move the token on a hit with Auto-Move off* [U54] — the map and the
  narrator would disagree.
- *A relay for the native-roll narration* [U11] — every client runs the hook
  and reaches the same answer; a relay adds a round trip and a kind.

**Trade-offs accepted:** a forced move with several stats costs one Haiku call
[U04]; a player's panel edit needs a GM online [U05]; the track write queue
has no timeout, as the Chronicle's has none [U57]; at a keyless-GM table an
`@scene` answer's world detail is not captured [U36]; existing Actors with the
old broken starship image are not migrated [U31]; the items found while
fixing (`known-issues.md`, issue #321 section) stay open.

## Issue #316 audit: the sheet owns the momentum bases; a legacy track clears; a scene challenge ends with its clock; a start effect is recoverable; a move rolls by its data; a matched waypoint has one reward (2026-10)

**Decision:** (issue #316. The maintainer asked for the issue to be addressed
on 2026-10-31. Each finding's ID in brackets.)
- **The momentum bases are the sheet's** [T01]. `system.momentum.max` /
  `resetValue` are the base values foundry-ironsworn's `momentumMax` /
  `momentumReset` getters deduct the impacts from. The module reads the
  effective bounds (`actorBridge.momentumBounds`: the getters, else the
  vendor's formula over the sheet's bases) for the meter clamp, the snapshot
  and the burn preview, and never writes the bases;
  `recalculateMomentumBounds` only clamps momentum to the new maximum, with
  no write when it is already within it.
- **A legacy track clears at its tenth box** [T02] (`moves/legacyTracks.js`).
  The record is `{ ticks, cleared, cycles }`: the ticks of the current cycle,
  the cleared cycles counted, `cleared` written through for its readers. A
  mark pays each box at the rate of the cycle it filled in — 2 XP, then 1
  once cleared — several boxes and more than one clear in one mark included;
  two copies of a track merge by progress (`cycles × 40 + ticks`), never by
  raw ticks. `addLegacyTicks` stays the one writer and returns
  `{ boxes, xp, cleared }`; the XP note says when the track cleared.
- **A scene challenge's clock ends with the challenge** [T03]. Completion
  retires the paired clock (`clocks.retireClock` — `active: false`, kept and
  shown as retired; every automatic advance skips an inactive clock);
  removal removes it (`removeClock`, which `!clock remove` and the panel's ✕
  share). Both run before the track write and are idempotent, so a refused
  clock write changes nothing and the press is the retry.
- **A session's start effects are stamped once; a failed one is a step**
  [T04]. `sessionStartedId` still blocks a second Begin. A campaign clock
  advance the world refused keeps its roll (`saved: false`, the fill rolled
  to, on the result) and goes on the GMs' payoff failure card as a `clocks`
  step (source `sessionClocks`), whose Retry saves each clock to at least its
  rolled fill (`applyClockAdvances`) — nothing is rolled again, nothing is
  advanced twice after a GM moved it by hand. The already-begun note names a
  clock still owed.
- **A move resolves by its data** [T05]. `schemas.js moveRollKind` reads
  MOVES into "action" (a stat list), "progress" (`progressMove`) or "none"
  (neither): the one classification the resolver, Take a Break's add
  (`isActionRollMove`), the card, the dice animation and the Burn / Improve
  offers read. A "none" resolution draws no dice and has `outcome: null`
  ("No roll"); its consequences apply as written. A stat the interpreter
  names on a no-roll move is ignored; a bonded Develop Your Relationship,
  the one no-stat move that rolls, is marked `rollKind: "action"` by its
  enrichment.
- **A matched waypoint has one reward, claimed on its card** [T06].
  `waypointRewardClaimed` ("alternative" | "ordinary") lives on the
  GM-authored move card: written by the relay handler (gmRelay
  `waypoint.oracle` → `cardActions.applyWaypointOraclePick`) when the
  alternative is taken, and by the ordinary choice card's pick
  (`resultUpgrade.closeUpgradesForChoice`). The move card carries the roller
  (`actorId`), who alone — or a GM — may take the alternative, posted as
  that PC; taking it retires the pending ordinary choice card
  (`retireOutcomeChoiceCards`). The card is claimed before the post; a post
  that fails releases the claim.

**Reason:** issue #316 reproduced each defect (eight probes with their
controls) on `40cabee`, and again on `6455e01` (the merge of PR #319); after
the fixes the six defect probes fail — their assertions pin the broken
behaviour — and the two controls pass, and each fix's tests fail with it
taken out (`docs/testing/fix-sensitivity.md`). The rules: Earn Experience
pays 2 XP a box and 1 once the track is cleared; a scene challenge ends when
its track or its clock fills; Make a Discovery has no action roll; Explore a
Waypoint's match offers its discovery "instead" of the ordinary result.

**Rejected:**
- *Repair drifted bases on every Actor at load* [T01] — nothing
  distinguishes a base the write-back lowered from one a GM set, and the
  issue asked for the bases to be preserved, not rewritten. Recorded as
  MOMENTUM-BASE-DRIFTED for the maintainer's call.
- *Keep `{ ticks, cleared }` and let the merge prefer `cleared`* [T02] — a
  second clear would compare a cleared 38 against a cleared 2 by ticks
  again; counting the cycles makes progress monotonic.
- *Remove the clock on completion too* [T03] — a completed challenge is kept
  for the record, and its clock with it, retired; removal is the GM saying
  the whole thing goes.
- *Let a second Begin retry the clock effect* [T04] — the stamp exists so the
  momentum and the opening scene never repeat; the failed effect is retried
  on its own, as a PC's session momentum already is (issue #311 P08).
- *A `noRoll: true` flag on each MOVES entry* [T05] — the data already says
  it (no stat, not a progress move); a second field would drift from the
  first.
- *Claim the alternative on the clicking client* [T06] — the move card is
  GM-authored; a player cannot write its flags, which is why the DOM-only
  disable was the bug.

**Trade-offs accepted:** a drifted momentum base stays drifted until repaired
by hand; a waypoint card posted before the roller was stamped offers its
alternative to a GM only; a Confront Chaos button on a miss later burned to
a hit stays live until taken (WAYPOINT-ALT-AFTER-UPGRADE).

## Issue #315 audit: a move releases only its own lock; an asset effect keeps its choice, amount and target, and is applied once it lands; the crew is unprepared together (2026-10)

**Decision:** (issue #315. The maintainer asked for the issue to be addressed
on 2026-10-30. Each finding's ID in brackets.)
- **A move releases only its own lock** [S01]. The pipeline still releases
  `pendingMove` before the rider prompt (below, "Move-concurrency lock…"), so
  a later move may hold the lock by the time the prompt closes: the
  pipeline records that its own release landed (`lockReleased`), and its
  `finally` releases only when it has not. `releasePendingMoveLock` returns
  whether the lock is free — false when its write was refused, which the
  `finally` retries.
- **An asset effect is applied once its write lands** [S08].
  `applyMeterRiders` returns one outcome per rider from the write it rode
  (the character's meters are one write, the ship's integrity another);
  progress marks report theirs (`applyProgressRider`). The summary lists what
  landed and, apart, what did not and why; a write the world refused is a
  `rider` step on the GMs' payoff failure card, whose Retry applies that
  effect alone — the effects that landed are not replayed. The progress
  store hands its writers a copy (`loadTracks`), so a refused save leaves
  nothing in the client's cache.
- **One open track settles where a mark goes, not whether it is taken**
  [S02]. The single-track shortcut marks only a mark that is the outcome's
  own; an optional ("you may") or "choose one" mark is offered, with the
  lone track preselected, and a progress option stays in its choice group
  with its own track picker.
- **A progress effect's amount is signed marks** [S03], as the extractor's
  contract says: `adjustProgressById` changes a track by them within 0..40
  ticks (`markProgressById`, always at least one mark, delegates to it).
- **A finished track is never a target** [S06]: the rider path counts and
  offers open tracks only, and re-reads the chosen track as the mark is
  written; with none open the summary says so.
- **One writer for a consequence's integrity change** [S05]:
  `changeIntegrity` (entities/ship.js) — a rise refused while the canonical
  native impact says battered, a loss always landing. Withstand Damage's
  choices and asset effects both go through it. No effect carries an
  override of the battered rule.
- **One writer for the zero-supply impact, and it is the crew's** [S04, S07].
  `markUnprepared` (sufferExecutor.js) marks the PC whose supply reached 0
  and every ally sharing it (`supplyAllies`, sharedSupply.js — the one
  definition of the crew, which the sync reads too): from Sacrifice
  Resources, Repair's supply trade (once the payment is whole) and a move's
  own supply loss (`persistResolution`). An ally's refused write is said on
  the card, never thrown — the supply loss has landed.

**Reason:** issue #315 reproduced each defect (thirteen probes with their
controls) on `40cabee`, and again on `b23d193`; the probes pass inverted after
the fixes, and each fix's tests fail with it taken out
(`docs/testing/fix-sensitivity.md`). The rules: "unprepared is marked when
you Sacrifice Resources and are reduced to 0 supply … because you and your
allies share the same supply value, you mark unprepared together"; for
battered, "until you successfully Repair, you cannot raise the vehicle's
integrity".

**Rejected:**
- *An owner token in `pendingMove` instead of a boolean* [S01] — every reader
  checks truthiness and the tests pin `true`; the move that holds the lock
  only has to know whether it has let go of it.
- *Reject negative progress at validation* [S03] — the extractor's contract
  allows a loss, and taking marks back is a faithful reading of it; turning
  it into a gain was the bug.
- *Guard finished tracks inside `markProgressById`* [S06] — it has other
  callers, each selecting an open track already; the rider path re-reads the
  track itself.
- *Mirror the impact through the supply sync hook* [S07] — the hook sees
  every supply change, sheet edits included, and the impact belongs to
  Sacrifice Resources, not to any 0; a second mirror store invites drift.
- *Clear the crew's unprepared when any PC raises the supply* [S07] — a
  recovery move clears it, not a number. Who a Resupply clears is
  UNPREPARED-CLEAR-ONE-PC, left for the maintainer's call.

**Trade-offs accepted:** a rider refused by a rule (battered, no open track,
a finished track) is listed as not applied with no Retry — retrying would
not help. A trade's or an ally's refused impact is said on the card, to be
marked by hand.

## Issue #314 audit: a loss lands whole; a mirror follows its id; a retry owes only what failed (2026-10)

**Decision:** (issue #314. The maintainer asked for the issue to be addressed
on 2026-10-30. Each finding's ID in brackets.)
- **Resupply's supply is conditional, as Heal's health is** [Q01]:
  unprepared, clear it and take +1; otherwise take +2 — each branch gated on
  the impact (`requires: "unprepared"` / `"!unprepared"`), on the weak hit
  too (its amounts were right; its +2 was open to an unprepared PC).
- **Harm or stress past the meter is momentum** [Q02]. The executor splits
  the loss (`splitOverflow`), writes the meter, then takes the remainder
  through `loseMomentum` with no card of its own — the Endure card shows
  both meters — and reports what the momentum minimum refused for the player
  to redirect (`momentumLoss` on the result). The Pay the Price receipt is a
  list (`ptpMeterReceipts` → `sufferMeterDeltas`), the overflow a receipt of
  its own: an improvement refunds it, a burn's reset replaces it.
- **A directive's leaves keep their annotations** [Q03]. `resolveDirective`
  returns the text and the terminal entries it landed on; `rollOracle` lists
  every leaf's route as `sufferRoutes` (`sufferRoute` is gone — a "first of
  several" field is the bug's shape), and the three Pay the Price sites
  dispatch each, in order, once (`dispatchPayThePriceSufferRoutes`). A
  narrative leaf stays narrative; a chain that hits the depth cap ends with
  the directive's own text and no leaves.
- **A bond Item mirrors one connection, by the record's `_id`** [Q04]
  (`actorBridge.bondItemsFor`): a keyed Item matches its id alone; the name
  reaches only an unkeyed Item, and only the PC's one of that name. Every
  writer passes the record's `_id` — `markRelationshipProgress` always did;
  the develop branch and `!bond` passed the host Actor id, which no Item
  carries. `!bond` reads the record's id and name on the GM; the client's
  `targetName` left the relay payload.
- **A step that lands in part owes only what failed** [Q05]. A `vowClocks`
  upgrade step fails with the entries still owed; the GMs' card carries
  those alone, and its Retry — or a second refusal, on a fresh card — the
  same. The reversal card lists the rewinds that landed.
- **A bonded Develop Your Relationship rolls +rank in the pipeline** [Q06].
  `enrichBondedDevelop` (statEnrichment.js) runs before the dice: it
  resolves the connection (a picker's host id, else the name —
  `selectConnection`'s ladder, sole-bonded fallback included), stamps its id
  and name on the interpretation so the branch after the roll marks the same
  one, and makes its rank the stat, worth `BOND_ROLL_ADDS` (moved to
  developRelationship.js, shared with `!bond`); the card reads "+epic (5)".
  An un-bonded connection stays no roll's worth. The interpreter's prompt
  says so, and the move is a no-stat move for enrichment's warning.

**Reason:** issue #314 reproduced each defect (twelve probes with their
controls) on `40cabee`; the probes pass inverted after the fixes, and each
fix's tests fail with it taken out (`docs/testing/fix-sensitivity.md`).

**Rejected:**
- *Post the "any" suffer picker for an overflow the momentum minimum
  refuses* [Q02] — Lose Momentum's own at-min has no card either (a note on
  its card); giving the overflow one would make the two differ. Recorded
  as MOMENTUM-MIN-REDIRECT-MANUAL, for both at once.
- *Keep `sufferRoute` beside `sufferRoutes`* [Q03] — every consumer takes
  the list; a single-route field invites the same bug back.
- *Drop the name fallback entirely* [Q04] — Items seeded before the key
  existed would never update again; it stays for an unkeyed Item alone.
- *Rename the bond Item when the connection is renamed* [Q04] — a
  write-through the audit did not ask for; the mirror now reaches a renamed
  connection's Item by id, and the stale name is BOND-ITEM-NAME-STALE.
- *A separate upgrade step per vow Item* [Q05] — one card line per clock
  either way; the entries-owed list keeps one step and one Retry.
- *Put the rank in `adds`* [Q06] — the card would read "+null (0) + 5"; the
  rule rolls +rank, so the rank is the stat.
- *Resolve the bonded develop inside `enrichInterpretationStatValue`*
  [Q06] — it is synchronous and has no connections; the lookup is the async
  step beside `enrichProgressTicks`.

**Trade-offs accepted:** a Pay the Price card from before this change
carries a single `sufferMeterDelta`, which the reversal still reads. The
overflow's momentum loss has no card of its own (the Endure card says it).
An un-bonded Develop Your Relationship still rolls dice the rules don't ask
for, and its card still reads "+null (0)" (NO-STAT-CARD-NULL).

## Issue #313: an upgraded result applies its outcome's other effects; a weak Secure an Advantage's momentum rides its choice (2026-10)

**Decision:** (issue #313 — the two defects found while fixing #311. The
maintainer asked for the issue to be addressed on 2026-10-30.)
- **One applier for an outcome's effects beyond its meters and choice card**
  [UPGRADE-PIPELINE-EFFECTS]. The pipeline's consequence branches — an
  arrival (Set a Course), the expedition's progress, a legacy mark, the
  companion's health, a fight's threshold card, progress, position and end
  with a won fight's payoff — are `applyOutcomeEffects` (index.js). The
  pipeline runs it for the rolled outcome; Burn Momentum and Improve Result
  run it (injected as their hooks' `applyEffects`) for the upgraded outcome
  against the recorded original: only what the upgrade adds — progress marks
  beyond the original's, a changed position, an expedition's progress or a
  legacy the original did not mark, the companion's health difference, an
  arrival the miss never made, the payoff of a fight the miss lost. An
  effect the original produced is never repeated. The move card carries the
  move's target and ranks (`move`) beside its targets for it, and lists what
  was applied and what was not.
- **An upgrade acts on the fight its card named** — `targets.combatTrackId`,
  the pipeline's `moveFight` — never a fight selected at click time (issue
  #309 N04's rule): over by then, nothing is marked and the card says so.
  With no fight named, the upgrade resolves-or-creates on the move's target
  as the pipeline does. An Enter the Fray upgraded while its threshold card
  waits puts the new opening position on that card
  (`stashPositionOnThresholdCard`, by the card's `resolutionId`), as the
  weak hit's "You are in control" choice does; Enter the Fray then creates
  the fight in that position.
- **A weak hit that pays the price too keeps the miss's Pay the Price.**
  Clash's miss and weak hit both route it: a burn from one to the other
  keeps the price already rolled instead of reverting it and rolling again;
  the card says so.
- **An upgrade saves its own legacy mark and arrival location**
  (`writeLegacyTicks`, `writeOwnedFields` — since issue #362 AC49 a refused
  arrival or uncharted-destination write is a Retry step on the upgrade's
  payoff card): no persistResolution
  follows with its working copy, as one does in the pipeline. Both upgrades
  re-narrate and log through one `renarrateUpgrade`, against a deep copy of
  the stored campaign, never the cached setting (rules/foundry-api.md).
- **Secure an Advantage's weak hit applies no momentum itself**
  [SAA-WEAK-DOUBLE-MOMENTUM]: its choice carries "+2 momentum" or "+1 on
  your next move", as Enter the Fray's and Gain Ground's do. The direct
  delta had been kept for pre-F16 delta-based fixtures.

**Reason:** issue #313, the two items left open by the #311 audit: the first
found by reading the upgrade handlers (only the meters, the reversal and the
choice card used the upgraded consequences), the second reproduced on a
booted table (momentum 2 → 4 on the roll, 6 after the pick). Each fix's
tests fail with the fix taken out (`docs/testing/fix-sensitivity.md`).

**Rejected:**
- *A second applier for upgrades beside the pipeline's branches* — two
  implementations of one effect drift (rules/reachability.md §5); the
  branches moved into the one function the pipeline calls.
- *Re-select the fight at upgrade time* — with two fights open it marks
  nothing, and an old card marks a fight opened since (issue #309 N04).
- *Revert the miss's Pay the Price and roll the weak hit's* — the same price
  twice over; the one rolled is the weak hit's.
- *Pay a Battle's win again when a weak-hit win is improved to a strong one*
  — the reward was granted once (its status flipped) and a second victory
  card's buttons would act twice; the weak hit's payoff stands.
- *Apply the upgraded outcome's asset consequence riders* — riders are
  extracted per roll and prompt the GM; outside this fix.

**Trade-offs accepted:** a Battle won on a weak hit and improved to a strong
one keeps the weak hit's milestone count and reward (superseded by issue #362
D7: the difference is paid). The upgraded outcome's
asset consequence riders (`applyMoveConsequenceRiders`) still run only for
the rolled outcome. A threshold card posted before cards carried their
`resolutionId` cannot take an upgraded position (the card reports it not
written). Impacts a suffer executor marked are still not reversed, as before
— except unprepared: since issue #342 D4 the reversal clears the unprepared
marks the reverted price itself made, once the refunded supply is above 0.

## Issue #311 audit: a weak recovery is the strong one plus its cost; an upgrade owns what its outcome set off; completions are stamped (2026-10)

**Decision:** (issue #311. The maintainer asked for the issue to be tackled
on 2026-10-29. Each finding's ID in brackets.)
- **Negative momentum cancels a matching action die** [P01]. The roller's
  momentum is read as the dice are rolled — the pipeline passes
  `readMomentumState(rollerActor).value` to `resolveMove`, and `!bond` reads
  its roller's — and `cancelsActionDie` cancels the die when the momentum is
  negative and equals it: the score is the stat plus adds. The die stays on
  the record (`actionDieCancelled`), struck through on the card. A burn never
  meets this (it needs positive momentum); progress rolls have no die.
- **A weak recovery is the strong hit's plus its cost** [P02]. Heal's and
  Hearten's recovery is written once (`healRecovery` / `heartenRecovery`);
  a weak hit chains each recovery option with each cost (`withCost`). The
  cost rides the choice: Hearten's Lose Momentum (-1) is no longer a direct
  delta, so it lands with the recovery it pays for.
- **An upgrade is claimed before its effects** [P06], as a suffer pick is
  (#309 N07): Burn Momentum and Improve Result save the card's `consumed`
  first, and a refused claim applies nothing. Every write after the claim —
  the meter swap, the Pay the Price refund and clock rewinds, the upgraded
  choice card — runs through `applyUpgradeStep`; a refused one goes on the
  GMs' payoff failure card as an `upgrade` step, its Retry applying it once.
- **Both upgrades undo the superseded miss's Pay the Price, from what
  landed** [P04, P05]. The dispatcher returns the move it ran and the
  meter's before / after; the receipt (`ptpMeterReceipt`) is the landed
  loss, nothing when it was clamped. `revertPayThePrice` (resultUpgrade.js)
  rewinds the clocks and refunds the receipt for either upgrade. A burn
  refunds no momentum — its reset already replaces it.
- **An upgrade reconciles its move's choice cards** [P03]. Choice cards
  carry their move's `resolutionId`. After its claim an upgrade retires the
  superseded outcome's pending card and posts the upgraded outcome's choice
  once, for the move's vehicle, companion and fight (`targets` on both
  upgrades' card state). A pick on a superseded card is refused whether or
  not the retirement landed — the move card's claimed upgrade is the check.
- **A chosen consequence closes both upgrades** [P03]. The rules burn
  momentum "before applying any other effects of the move", and what a
  choice applied is not undone: upgrading after it would stack two
  outcomes' choices (a weak Heal's recovery, then the strong hit's again). A
  claimed pick stamps the move card `choiceMade`, whose buttons say why; the
  GM handlers check the choice cards themselves (`consequenceChosen`).
- **A seed-based Finalise keeps the completion contract** [P07]. Ships and
  connections finalize through their seed, which now runs only when the
  record has no `finalizedAt` or `force` is set, and stamps it in the
  payload it writes. A connection the creation hook already seeded gets the
  stamp as its only write. Regenerate flavour (force) still rewrites a
  ship's introduction in its Notes, as decided for the T1 lifecycle (D2).
- **Each PC's session momentum is its own step** [P08]. A refused award
  goes on the GMs' payoff card as a `momentum` step (with its session), whose
  Retry gives that PC alone the momentum; the session still ends once. An End
  on the ended session names the PCs still owed instead of "it was taken".
  Begin a Session's vignette momentum shares the helper.

**Reason:** issue #311 reproduced each defect (eleven probes and a control)
on `62bc92d`; the probes pass inverted after the fixes, and the regression
tests that came with the fixes fail with each fix taken out
(`docs/testing/fix-sensitivity.md`).

**Rejected:**
- *Post the upgraded outcome's choice even after the original's was chosen*
  (P03) — a weak Heal's recovery would be given twice; *skip it then* — a
  miss's cost card resolved before a burn would lose the strong hit's
  benefit; *reverse the chosen card's effects* — its impacts and at-0
  escalations (a mortal wound roll, a marked impact) are not invertible.
  Closing both upgrades once a consequence is chosen is the rules' order.
- *Retire the old card only* (P03) — a refused retirement would leave it
  live; the pick-time check doesn't depend on that write.
- *Re-apply Hearten's -1 directly and offer only the recovery* (P02) — the
  cost would land whether or not the recovery was ever taken.
- *Let a repeat End a Session pay a missing award* (P08) — a second retry
  route beside the GMs' card, which could pay it twice; as for every payoff
  step, the card's Retry is the one.
- *Re-check the stamp after the effects, as before, and retry the whole
  upgrade on refusal* (P06) — a partly applied upgrade would apply its
  landed writes again; claiming first is #309 N07's rule.

**Trade-offs accepted:** a player who chooses the consequence before
upgrading can no longer upgrade. A choice card posted before this change
carries no `resolutionId` and is not reconciled. An upgraded outcome's other
pipeline effects — combat or expedition progress, a combat position, legacy
marks — did not run until issue #313 (above).

## Issue #309 audit: a consequence changes what its move was about; claims before effects; a session ends once (2026-10)

**Decision:** (issue #309. The maintainer asked for every verified finding to
be fixed on 2026-10-29. Each finding's ID in brackets.)
- **XP has no ceiling** [N01]. `awardXP` adds: the vendor's `system.xp` is a
  non-negative integer with no maximum. The 30 was the classic Ironsworn
  sheet's track, never a Starforged rule. *(Issue #326 D3: `awardXP` is
  deleted — the XP is derived on the sheet from its mirrored legacies.)*
- **A move's consequence card carries what the move was about** [N02, N03,
  N04]. Stat enrichment stamps the vehicle an integrity roll read
  (`vehicleActorId`) and the companion a `companion_health` roll read
  (`companionItemId`); the pipeline adds the move's fight (`moveFight` →
  `combatTrackId`). `persistResolution`'s `targets` puts them on the suffer
  card's `executorOpts`, and its choices change exactly those: integrity on
  the ship record (`updateShip`; a raise refused while the ship's native
  impact says battered — since issue #345 AA20 `updateShip` writes the
  STARSHIP asset's Integrity track, the record its mirror), companion health on the asset's track
  (`actorBridge.applyCompanionHealthChange`), progress on that fight — gone or
  finished by click time, nothing. A card without the vehicle or companion
  falls back to the command vehicle / the PC's only companion; a card
  without a fight (posted before this) to the sole open fight.
- **Availability reads the card's targets** [N02, N03]: "not battered" is the
  vehicle's impact (null with no vehicle — the raise is unavailable), and
  "companion health > 0" the companion's live track.
- **A card says what landed** [N02]. Its resolved text lists the calls whose
  writes landed and, apart, each that did not and why (`ok: false` results).
- **A suffer pick is claimed before its effects** [N07]: the card resolved,
  or the option marked picked, is saved first; refused, nothing applies and
  the buttons re-arm. A write refused after the claim goes on the GMs'
  payoff failure card as a `suffer` step (`isRetryableSufferCall` checks what
  it re-applies), with the #306 Retry.
- **A one-time payoff's claim must land** [N05]. The native fulfilment pays
  nothing until `fulfilPaid` has landed on a copy; refused on every copy, its
  steps go unapplied onto the GMs' card (`unclaimed`). The native path, like
  a Retry, skips steps the `fulfilPayoff` ledger records.
- **Each PC's legacy XP is its own step** [N06]. `awardLegacyBoxXP` returns
  the awards that did not land; they go on the GMs' card as `xp` steps
  (outside the ledger — only that card's Retry gives them), and a box filled
  inside the move pipeline posts a `legacyXp` card of its own. "XP earned"
  follows the awards that landed, naming the PCs when not everyone was given
  it. This refines "Legacy XP pays at the tick write": failures no longer
  only warn.
- **A session ends once** [N08]. End a Session runs one at a time on the
  canonical GM, keyed by `currentSessionId` / `sessionEndedId`. An End on a
  session already ended is a focus correction: it replaces the noted focus,
  repeats nothing else, posts a note, and pays the momentum only when no
  focus had been noted — the momentum is for the session's first focus.
  *Update (issue #347 AB05):* "one at a time" waits for the End (or Begin)
  ahead of it for at most five minutes — past the relay queue's own cap — so
  one whose write the server never answered no longer holds every later one
  for the rest of the page load. Every wait on a write of the module's own is
  bounded the same way (`multiplayer/settleWithin.js`): the move lock's claim
  and release (30 s; a claim that lands later is released at once), the
  rolling summary's write and refresh, and a Private Channel page write (its
  turns kept for a retry, the player told). *Trade-off accepted:* an End or
  Begin that resumes after its five minutes runs beside the one that went
  ahead; the Progress Tracks write queue, awaited inside the move lock, stays
  unbounded (U57).
- **Session lifecycle writes go on a copy** [N09, and End's twin]: Begin and
  End read `game.settings.get`'s value through `deepClone` before changing
  it (rules/foundry-api.md).

**Reason:** issue #309 reproduced each defect (fourteen failing probes) on
`6e56de4`; the regression tests that came with the fixes fail with each fix
taken out (`docs/testing/fix-sensitivity.md`).

**Rejected:**
- *Re-arm the suffer card for a refused write, the press being the retry*
  (N07) — a chained choice whose first write landed would charge that one
  again, unless the card kept per-call state; the GMs' Retry already exists
  and shows the value as it stands.
- *Run a refused-claim payoff anyway and rely on the ledger* (N05) — the
  issue's direction, and #306's "`fulfilPaid` means payoff started": an
  unclaimed payoff is one a duplicate can still pay.
- *Refuse a second End a Session outright* (N08) — correcting the focus after
  ending is legitimate; *a separate "bonus paid" field* — between End and the
  next Begin, a noted focus already records it.
- *Mark the sole open fight when the card's fight is gone* (N04) — as #306
  R06 decided for track rows: another fight is not this one.
- *Wire `sufferDamage` for "-1 integrity"* (N02) — it is #216 Phase D's
  pre-built API; `updateShip` is the live writer and already clamps.
- *Fix the suffer-move executors' asset schema in the same change* — outside
  the audited paths; recorded as SUFFER-EXECUTOR-ASSET-SCHEMA.

**Trade-offs accepted:** a suffer pick's refused write is re-applied by a
GM's Retry, not by the player pressing again. A Gain Ground card posted
before this change keeps the sole-open-fight reading. Between End a Session
and the next Begin, the first focus noted pays the momentum once, whichever
End noted it.

## Issue #306 post-fix audit: one Chronicle writer, rows by id, claims before awaits (2026-10)

**Decision:** (issue #306. The maintainer asked for every finding to be
addressed on 2026-10-28, after a review that recommended the approaches
below — the Chronicle relay over granting journal ownership among them.
Each finding's ID in brackets. The last two bullets settle the two
follow-ups the fixes left open: the maintainer chose "1A + 1B" for the
first and "option 2, failure reporting extended to the won-fight buttons,
GMs only" for the second, the same day.)
- **A narration the X-Card interrupted stays discarded after a resume**
  [R01]. `suppressScene` counts each play in `campaignState.xCardPlays`,
  which nothing lowers. Every narrator entry point starts a watch on entry
  (`watchXCard`, after the entry gate) with the live count and discards its
  reply when the card is active or the count has moved. The count is
  store-owned in `persistResolution`'s merge. Resuming lets new narrations
  run; it never revives an interrupted one.
- **The Chronicle has one writer: the canonical GM** [R11, R02]. Every write
  — the panel's add, text, pin, re-type and delete, and the automatic
  writer's entries — is a `chronicle.edit` relay applied by
  `applyChronicleEditFromRelay`. The requester must be a GM or own the PC; a
  player adds only an annotation; re-type and delete are a GM's, as the
  panel shows them. An actor's writes run one at a time on that client
  (`writeChronicle`). The panel changes one entry by id on the stored
  entries — it never saves its own copy [R02] — and re-renders when its
  chronicle's page changes, since a relay has no ack.
- **A track row names its track by id** [R06]. The Progress Tracks panel's
  Roll and an expedition card's Finish carry the track's id as
  `forcedMoveTargetId` (→ `interpretation.moveTargetId`, as issue #301 B01's
  connection picker does). Selection, scoring, the fight's position, its
  completion and the recommit offer take that track or nothing. A track
  deleted or finished before the roll resolves rolls nothing, and a card
  says so. A combat move's position is written to the fight the move was
  about — the track its progress marked, else its target, else the sole open
  fight [R05] — and `listProgressTracks` carries each fight's `combatState`.
- **A one-time payoff claims its key before its first await** [R04]. The
  native vow-fulfilment payoff claims the vow (its `vowId`), the native
  Forge a Bond payoff the connection; the `fulfilPaid` / `bonded` flags stay
  the record. Their legacy writes go on a copy of the cached setting value.
- **A mirrored value is the one its change set** [R03]. A shared-supply pass
  syncs to the value captured with its change and stops writing once a newer
  change is queued; the newer pass also resets a PC an older write
  overwrote.
- **A Private Channel journal is its player's by the `privateChannelOwner`
  flag** [R08], as a Chronicle is its actor's (`rules/reachability.md` §6).
  The name is a label kept current on write; a history a rename split reads
  merged.
- **0 is a volume** [R09]; **a client setting takes effect when it changes**
  [R10] — Push-to-Talk off destroys the controller and removes the 🎙
  button; **an encounter token's Actor is a world Actor** [R12], imported
  from the compendium or reused when that entry was imported before.
- **A fight-ending roll names its fight** [TDA-BUTTON-NO-TARGET]. The
  pipeline resolves a combat move's fight once (`moveFight`: the track its
  progress marked, else its target, else the sole open fight) for both its
  position and its card, which stamps `combatTrackId` / `combatTrackLabel`;
  the Enter the Fray card stamps its track. Their "Attempt to Finish the
  Fight" and "Battle instead" buttons forward the id like a track row [R06].
  A Take Decisive Action that still names no fight while two or more are
  open is not rolled: a "Which fight?" card lists them, and a pick posts the
  move again with that fight's id, spoken as the original roller. Nothing is
  written, so the pick needs no relay; one pick per card (local disable,
  the GM's pick stamped). Battle and Face Defeat typed with no fight named
  keep closing none — they can be about a fight with no track.
- **A payoff step that does not land is told to the GMs, with a one-press
  Retry** [R04, option 2]. The native fulfilment's steps (Quests legacy,
  connection deepen, promised reward), the native forge's bonds legacy, a
  won fight's reward and the victory card's two buttons each report
  `{ ok }`. Failures go on one card whispered to the GMs only, showing each
  value as it stands now; its Retry relays `payoff.retry` (GM only, the card
  GM-authored), claims the card before re-running anything, and posts a
  fresh card for any step that fails again. A legacy box's XP is awarded
  after the legacy write lands; a reward is claimed (status flipped) before
  it is given, and "Reward earned" follows the grant. A fulfilment records
  each landed step on the vow's copies (`fulfilPayoff`), which a Retry
  consults. `fulfilPaid` still means "payoff started": a duplicate roll pays
  nothing. A won-fight button that fails stays unapplied — re-pressing it is
  the retry — and its report has no Retry of its own.

**Reason:** issue #306 reproduced each defect (fifteen failing probes) on
the code after the #300 and #301 fixes; the regression tests that came with
the fixes fail with each fix reverted, or with its defect injected
(`docs/testing/fix-sensitivity.md`).

**Rejected:**
- *Give players ownership of their PC's Chronicle journal* (R11) — it needs
  an ownership sync whenever a PC changes hands and a migration for every
  existing journal, and writes from several clients would still race; the
  relay needs neither.
- *A resume timestamp instead of a play count* (R01) — clients' clocks
  differ; a counter compares exactly.
- *Fall back to the label when a row's id no longer matches* (R06) — as B01
  decided for connections: a same-named track is a different fight.
- *A pop-up fight picker on the clicker's screen* (TDA-BUTTON-NO-TARGET) —
  it covers only the button, not a typed Take Decisive Action, and the table
  doesn't see it.
- *Report only, without a Retry* (R04 option 1) — the GM would re-apply each
  step by hand; *retry automatically* (option 3, e.g. on the next load) —
  it acts with nobody watching, and a write the world applied but reported
  as failed would be applied twice. The card's current values are option
  2's guard against that same case; no ledger can detect it.
- *Show the failure card to everyone* (R04) — the maintainer chose GMs only:
  the players see the effects that did land, and "Reward earned" only when
  it did.
- *Roll a vanished track at a score of 0* (R06) — a certain miss with its
  consequences, for a track the player can no longer see.
- *Fold a rename-split Private Channel history into one journal* (R08) — it
  would move or delete a player's private pages; reads merge them instead.

**Trade-offs accepted:** Chronicle edits need a connected GM, like every
card button: with none, the relay warns and nothing is saved. A native
payoff step that fails after its paid flag is stamped is still only logged
(known-issues NATIVE-PAYOFF-NO-RETRY). Importing an encounter adds the foe to
the world's Actors, once per compendium entry.

---

## Strict replay for critical playthroughs; regression tests proven sensitive (2026-10)

**Decision:** (issue #302 slices A and B. The maintainer asked for both on
2026-10-27; the choices below were made while building them.)
- **A strict scenario fails replay drift; a permissive one reports it.**
  `"strict": true` makes a scenario name every step and declare, per step,
  the Claude calls it makes — `calls` (each required once, with an optional
  prompt contract) and `optionalCalls`. A required call that never happened
  (`MISSING`), that only the stub answered (`UNRECORDED`) or whose prompt
  breaks its contract (`CONTRACT`), and any call nothing declared
  (`UNEXPECTED`), fail the step, before its checks run. first-session is
  strict. This narrows "Drift is reported, not failed" (Scripted
  playthroughs, below) for strict scenarios only.
- **Calls belong to steps.** The harness files each call under the step it
  started in, and a recording run stores the step on every exchange. A call
  takes its own step's recording of its kind before any word matching, so a
  prompt edit no longer costs its reply; cross-step matching (permissive
  only) keeps the half-the-words floor. Timing is not assumed: before a
  strict step is checked, the runner waits (up to 20 s) for its required
  calls, and the optional ones its recording made there, to start — the
  first strict CI runs passed on one runner and failed on a slower one that
  fired the passes' 2 s timers after the 4 s quiet window.
- **Contracts, not fingerprints, are the gate.** A contract fails even when
  a recorded reply answered the call, so data the prompt lost can't hide
  behind a canned reply. A change in a recording's prompt sections (its
  normalised fingerprint: entity ids and numbers ignored) stays a `STALE`
  warning, so a prompt change still merges without a key unless it breaks
  a contract. The `request` check became these contracts and was removed.
- **A failed recording run never becomes the baseline.** It writes its
  capture to `artifacts/recordings/<scenario>.rejected.json` and leaves
  `recordings/` alone; a recording marked `"passed": false` is refused. A
  recording carries its provenance: the scenario revision (a hash of the
  seed, settings and steps), the commit, the models, and per exchange its
  step and prompt fingerprint.
- **A result keeps replay validity, integration and narrator quality
  apart** (`verdict`), and classes a failure as infrastructure, replay or
  integration.
- **Regression tests are shown to fail without their fix.**
  `scripts/fix-sensitivity.mjs` reverts a fix commit's `src/` changes in a
  temporary worktree and runs the commit's tests, or applies a defect patch
  (`scripts/defects/*.patch`) to HEAD. A test that fails only because the
  fix's export is missing doesn't count; injecting the specific defect is
  how such a test is shown sensitive (B04's recap cache). The results are
  kept in `docs/testing/fix-sensitivity.md`.
- **Fault boundaries live in the multi-client harness** (slice B):
  `table.interceptWrites` refuses or holds world writes, a Claude reply can
  be a fault (`tests/helpers/faults.js` `claudeFault`), and
  `table.onEvent` records the order things happened in, which a failing
  test prints. Rows assert after `table.drain()`, never before deferred work
  has settled, so a negative check can't pass ahead of a late effect. The
  matrix is `tests/unit/faultMatrix.test.js`.
- **A known, open defect is a keyed check, not a skip.** `expectKnownIssue`
  asserts the correct behaviour, passes while that check fails with the
  recorded signature, fails on any other error, and fails when the defect no
  longer reproduces (MOVE-BUSY-NOTICE).
- **Never set a field on a cached setting value before a write that can
  fail.** `game.settings.get` returns an object setting by reference: write
  a copy, or undo the field when the write rejects (rules/foundry-api.md).
  The move lock's claim and release and the X-Card's pause and clear did
  it, and a refused write left a client disagreeing with the world.
- **A suffer card's pick is applied on the canonical GM** (`suffer.pick`),
  once per card, like the other one-shot card buttons. Draft Confirm keeps
  running on the clicking GM, behind a per-client in-flight guard; two GMs
  confirming at once is an accepted, recorded limitation
  (DRAFT-CONFIRM-TWO-GMS).

**Reason:** the #301 audit found four defects while 90 related tests
passed: coverage stopped short of workflow and identity boundaries. The
first-session recording is hand-written, so a permissive replay that
stubbed a required call, or a prompt that lost a section, could pass. The
#300 fixes were tested where each defect was found, not against the
interruptions a table produces (refused writes, failed calls, repeat
clicks, a dropped connection); the matrix found six defects there.

**Rejected:**
- *Fail on STALE*: every prompt edit would need a key to re-record — the
  reason drift was made a warning in the first place.
- *Match calls in call order*: background passes interleave; the step plus
  the kind is the stable key.
- *Keep the `request` check beside the contracts*: two ways to say one
  thing, and the check's `nth` counted across the whole run.
- *`it.fails` for known defects*: it passes on any failure, so it would hide
  an unrelated regression in the same test.
- *Relay draft Confirm through the canonical GM now*: the realistic case is
  one GM's double-click, which the in-flight guard covers; the relay is the
  recorded follow-up.

**Trade-offs accepted:** a new Claude call in a strict scenario fails CI
until a scenario edit declares it (no key needed). The first-session
replies are still hand-written; real ones need a recording run with a key.
A suffer pick needs a connected GM, like every other card button.

---

## Issue #301 follow-up audit: identity by stable id, caches by content (2026-10)

**Decision:** the four fixes in issue #301 settle these rules (each
finding's ID in brackets) — all instances of `rules/reachability.md` §6,
"resolve identity by stable id, not by mutable display name":

- **A card that forces a move names its target by id** [B01]. The
  connection picker posts `forcedMoveTargetId` (the connection's host Actor
  id) beside `forcedMoveTarget` (its name); the pipeline carries the id as
  `interpretation.moveTargetId`, and `selectConnection` resolves it before
  any name. An id that matches no active connection resolves **nothing** —
  never a namesake. Forge a Bond never falls back to a bonded connection
  (`unbonded`): with no id and no matching name it takes the sole un-bonded
  connection, else nothing.
- **A vow payoff acts on the roller's own vow** [B02]. `resolveVowItemCopies`
  takes the Item the roll scored (`itemId`), then the roller's own
  exact-name vow (open before completed), and only then the global name
  ladder; shared copies are collected by `vowId` after that. Every caller —
  fulfil (native and pipeline), Forsake, the won-fight card, milestone
  holder and fight reward — passes the roller. *(Forsake no longer takes this
  ladder — issue #345 AA16 / AA49: it reads the roller's own vows alone, by
  name as Fulfill does, or their only open one, and asks which when that is
  not one vow; a crewmate's vow is never forsaken. The won-fight card finds
  its vow by id since AA17.)*
- **A Chronicle is its actor's by the `chronicleActorId` flag** [B03]. The
  "Chronicle — {name}" title is a label, set on write to the actor's
  current name. Several journals flagged for one actor (a rename before the
  fix split them) read merged and fold into one on the next write. An
  unflagged journal under the actor's name is adopted only when exactly one
  character has that name; a journal flagged for another actor never is.
- **A derived cache is valid for the content it was made from, not its
  count** [B04]. The campaign recap cache stores `chronicleLength` and
  `chronicleHash` (each entry's text, timestamp and session number — what the
  recap prompt reads; `campaignRecapCacheKey`) and is used — by
  `getCampaignRecap` and the session's first narration alike — only while
  both match. A stale cache with no key to regenerate gives no recap, never
  the stale one. A cache from before the hash regenerates once.

**Reason:** issue #301 reproduced each defect (five failing probes); the
regression tests that came with the fixes fail with each fix reverted.

**Rejected:**
- *Fall back to the name when a picker's id no longer matches* (B01) — the
  connection was deleted or lost; a same-named connection is a different
  record.
- *A `linkedVowId` on combat tracks* (B02) — a schema change, and the
  roller preference already resolves the fight's vow; a renamed vow still
  resolves through the ladder.
- *Rename the Chronicle journal from an `updateActor` hook* (B03) — a new
  hook with its own single-emitter question; relabelling on the next write
  needs neither.
- *Clear the recap cache on every Chronicle write* (B04) — players edit
  entries but cannot write world settings, and the session-opening read
  would still need a check; a content key is validated where it is read.

**Trade-offs accepted:** each world regenerates its campaign recap once
after the update (one Claude call). Entries that two same-named characters
already shared cannot be separated — entries carry no actor. A write by a
user who cannot edit an old split journal leaves it unemptied; reads still
merge it.

---

## Issue #300 bug audit: outcomes apply once, payments are whole, waits are bounded (2026-10)

**Decision:** the sixteen fixes in issue #300 settle these rules (each
finding's ID in brackets):

- **Burn Momentum and Improve Result open only after the original outcome is
  recorded, and are exclusive** [F02]. The pipeline stamps `originalApplied`
  on the card when `persistResolution` lands (one combined update with the
  `recorded` flag), and the buttons are disabled until then
  (`resultUpgradeBlocker`: "original-pending", or "already-upgraded" once the
  other button consumed the card). The upgrade always swaps the original's
  effects for the new outcome's — there is no "original not applied yet"
  path left. One claim set (`claimResultUpgrade`) covers both buttons.
  Burn previews use the actor's live momentum and its bounds (`readMomentumState`,
  `actorBridge.js`), never a value past the maximum [F03]. *(Revised
  2026-11-01, issue #322 V04: the momentum burned is the momentum from before
  the move's effects — see "A burn spends the momentum from before the move".)*
- **Repair is pay-in-full or nothing** [F04]. The supply trade for extra
  repair points is paid before any benefit (`paySupplyTrade`); a missing or
  unowned payer or too little supply applies no repairs, and a partial debit
  is refunded. The card says so.
- **Site matching runs across sectors, strongest rung first** [F07]: an exact
  id anywhere, then an exact name, then the scoped guesses (the active sector
  first) — `selectSectorSite`, shared by reveal, clear and the expedition
  stamp. An earlier sector's weak match never beats a later exact one.
- **A session's start effects apply once** [F11]. Begin a Session stamps
  `sessionStartedId` (store-owned) before granting anything; a second Begin
  for the same session posts "already begun" and repeats nothing. Begins on
  the GM are chained, so two at once cannot both pass the check. A start
  effect the world refuses is retried on its own, never by a second Begin
  (issue #316 T04 — the `clocks` step; see "Issue #316 audit").
- **A narration in flight when the X-Card is played is discarded** [F13] —
  every narrator entry point re-checks the live X-Card after its Claude call
  returns, before the sidecar or any card (see "X-Card: anyone plays it").
- **Shared-supply mirror writes carry a marker** [F05]. The mirror update
  passes `{ "starforged-companion": { sharedSupplyMirror: true } }` in its
  options and the hook skips marked updates, instead of a global in-flight
  flag that also dropped real edits; a change during a sync is coalesced and
  synced after it. *Update (issue #347 SUPPLY-LAGGING-SHEET):* a sheet edit
  moves the crew's supply by what it changed on that sheet, as a legacy edit
  moves the shared track (AB07) — the editing client stamps the sheet's
  supply before the edit into the update's options (`preUpdateActor`). There
  is no canonical store for supply, so the change is applied to the supply
  the GM's last pass set when the sheet was in step with that pass (two
  players spending one at once spend two), else to the value most of the
  crew's sheets hold, a tie going to the edited sheet's. An edit without the
  stamp still sets the crew to its value. A PC created mid-session starts at
  the crew's supply.
- **Private Channel turns stay buffered until their write succeeds** [F01];
  writes per player are chained, and a failed batch goes back to the front
  and is retried (5 s × attempt, three automatic retries).
- **Request deadlines cover the body** [F06] (`fetchWithTimeout`), **audio
  playback has one sequencing loop per run and a generation stop() ends**
  [F08, F09], **push-to-talk tracks "held" apart from the engine** [F10] —
  and a press made while the last run winds down from its release captures
  when that run ends, while a hold that outlasts its utterance still gets one
  utterance (PTT-QUICK-REPRESS) — and **the Entity Panel listens to Actor
  hooks** [F12].
- **GM queue budgets are per kind, counted from when the predecessor starts**
  [F15] — see "Player-invoked world writes go through the GM relay".
- **The help describes Private Lines' real privacy** [F16]: never shown in
  another player's interface or sent in another player's request; seen by the
  GM; readable from shared world data (see "Private Lines in shared
  narration", Boundary).

**Reason:** issue #300 (two audit passes and the validity review of #299)
reproduced each defect; the regression tests that came with the fixes fail
with each fix reverted.

**Rejected:**
- *Let an early burn cancel the pending original* (F02's other option) — the
  pipeline would need a cancellation point between narration and persist on
  every path; gating the buttons on the recorded original is one check.
- *Revalidate an affordable smaller repair when the supply falls short*
  (F04) — guesses which repairs the player wanted; rejecting and asking for a
  new trade keeps the player's choice.
- *A flat, longer queue cap* (F15) — every hung non-Claude handler would then
  block relays for minutes too.

**Trade-offs accepted:** a Claude-calling relay that truly hangs now holds
later relays for up to 270 s, not 60 s (the X-Card is still unqueued); a
Burn / Improve button stays disabled for the whole narration.

---

## Scripted playthroughs: Claude answered at the fetch boundary from recordings (2026-10)

**Decision:** (issue #290 part 2. The maintainer settled where the
recordings live — "no opinion … as long as it is in the repo" — and the
budget, under 5 extra minutes of CI to start; the rest was decided while
building it, on 2026-10-25.)
- **Played in the Playwright GM + player suite, after the multiplayer one**
  (`test/ci/playwright/playthrough.mjs`). The player types and answers the
  session dialogs, the GM's client runs the real pipeline, and the GM clicks
  the confirm dialog and the draft card, as at a table.
- **Claude is answered by the Playwright process** (`lib/claude.mjs`): an
  init script wraps `window.fetch`, and a call to `api.anthropic.com` goes,
  with the JS stack at the call, to a function exposed from Node. No module
  code changes, no CORS (the page never reaches the network for Claude), and
  a recording run's key never enters the world.
- **A call's kind is its caller** — the two named module frames above
  `apiPost` — not its prompt text, which is what changes. A request takes the
  unused recording of its kind that its user message contains the most words
  of, and only one it contains at least half of: order can vary (background
  passes), and a call nothing was recorded for (the tier pass a vignette
  schedules) must not take another call's reply. The first CI run hit
  exactly that before the floor existed.
- **Drift is reported, not failed.** A call with no matching recording gets a
  neutral stub and an `UNRECORDED` line; a recording whose prompt sections no
  longer match logs `STALE`. Failing either would block every prompt change
  on a re-record that needs a key. The checks still fail when the behaviour
  breaks. (Narrowed for strict scenarios by "Strict replay for critical
  playthroughs", above: an undeclared or unanswered required call fails
  there; STALE is still a warning.)
- **Recordings live in `test/ci/playwright/recordings/`**, next to the
  scenarios, not `tests/fixtures/`. They are recorded outside CI
  (`e2e.sh --record-playthroughs`, the key in `ANTHROPIC_API_KEY`), with the
  entity ids the model echoes stored as names, since ids differ per world.
  The first scenario starts on hand-written placeholders in each parser's
  format (`"source": "hand-written"`) until it is recorded.
- **Scenarios are data** (`playthroughs/*.json`: seed, pinned settings,
  steps, checks), so part 3's playtester can reuse and extend them. Each
  starts from a fresh world: the suites before it leave actors, journals,
  chat and campaign state behind.
- **Dice are scripted at `rollDie`:** the GM page answers `Math.random`
  calls made directly from the resolver's `rollDie` from the step's queue,
  and leaves every other caller random (ids, oracle tables).
- **The ship's moves are pinned by the request they precede.** The
  playthrough moves the ship by a typed Set a Course and by a drag of its
  token on a seeded sector map. A recorded narration may report the ship's
  position itself and rewrite the record after the move did, so the position
  checks look only at where the ship ends up; each move's own write is
  checked in the narration request it precedes, which must carry the new
  SHIP POSITION line (v1.7.10 F5: the write never ran).
- **The Private Channel question #289 left open is answered in the player's
  browser:** a player's client holds NPC cards it has no permission on, and
  the private prompt carries the card of an NPC the player names. The
  scenario now asserts it.

**Reason:** part 1 checks each request alone; the playtest bugs part 2
targets live between steps — a confirmed page left empty, a Session Log
never written, a lock never released, a PC drafted as a connection, `<npc>`
markup on a card — and only show when the real pipeline runs a session with
two clients and real permissions.

**Rejected:**
- *`page.route` on `api.anthropic.com`*: the request then crosses CORS, with
  preflights to answer and headers to fake, and still carries no caller.
- *Matching by prompt hash*: every prompt edit would break every replay.
- *Matching in call order*: background passes (detection, tier updates,
  summaries, chronicle) fire on timers and interleave.
- *A test seam in `resolver.js` for dice*: production code for a test; the
  stack check needs none.
- *Failing CI on a stale or missing recording*: a prompt change would then
  need a key to merge.

## Prompt contracts and `!narrator debug`: check the request the narrator is sent (2026-10)

**Decision:** (issue #290 part 1. The issue set the scope; the choices below
were made while building it, on 2026-10-25.)
- **The capture is this browser's, in memory.** `callNarratorAPI` records
  each request (system prompt, user message, model, cap, the narrator
  function) and its response; `applyNarratorSidecar` adds the fact block it
  parsed (`src/narration/narratorDebug.js`). The last 10 are kept, a reload
  clears them, and nothing is written to the world.
- **`!narrator debug` is GM-only and runs where it is typed**
  (`RUN_ON.AUTHOR`), because the capture it shows is that browser's. It
  whispers the typist a card of the last narration (the background summary
  regen is listed, not detailed): each section, the fact block, the raw
  response. The card says that a narration run in another browser isn't in it.
- **Private Lines are counted, not shown**, on the card. A GM's client sends
  every player's lines to the narrator (the Private Lines entry below), but
  the card is not a place to read them. **The Private Channel is not
  captured**: it is one player's conversation, and it calls the API itself.
- **The contract is checked in Quench, every PR, with no key**
  (`starforged-companion.promptContracts`). The Anthropic endpoint is stubbed
  for the whole batch, so the background passes a narration schedules land on
  the stub too. Every narrator mode runs against real documents built with
  the module's own writers, and each section is checked by its heading:
  present when its data exists, absent when it doesn't. The card and the
  batch read sections with the same `splitPromptSections`. A section added to
  the prompt, or a new mode, gets a check there.
- **The bugs the checks found ship with them:** the open progress tracks
  [4j] (TRACKS-UNPORTED, restoring #241 P1's active-fight awareness) and the
  ship description's modules (SHIP-FLAVOR-MODULES, v1.6.1 F7).

**Reason:** ten of the 58 playtest bugs from v1.6.1 to v1.7.17 were data
that existed in the world but never reached the prompt (the issue's
classification), and nothing tested the request itself: the Quench narrator
batches check the card, and CI has no key. A playtest report of "the
narrator forgot X" needs to show whether X was in the prompt.

**Rejected:**
- *Showing the canonical GM's capture to whoever types it*: the prompt would
  have to be relayed between browsers, and the GM who types it is usually
  the one narrating.
- *A dialog instead of a chat card*: the card stays in the log for the report.
- *A table of section ids*: a second copy of the builders' headings to keep
  in step. The tests and the card read the headings the prompt has.
- *A fetch stub per test*: a background pass scheduled by one narration
  fired after its test had restored the real fetch.

## Phone layout: adapt to what the device can do, with a per-device override (2026-10)

**Decision:** (issue #293, the maintainer's choice on 2026-10-24, before any
code) The module's UI switches to a compact, touch-friendly layout by itself,
by detecting what the device can do: a coarse pointer (a finger), a small
width or height. It doesn't try to decide whether the device is a phone. A
client-scoped setting (Automatic, Phone, Desktop) overrides the guess. Only
the module's UI adapts, with one exception for Foundry's map on a phone
(below). The
phone user is the GM, debugging alone, in portrait and in landscape: no
multiplayer session runs with the GM on a phone. A dedicated phone view
comes only if the compact layout isn't enough, judged after a test pass on
the phone.

**As built (v1.7.34 cycle, `src/ui/layoutMode.js`):**
- **One decision, two readers.** JavaScript decides once, from
  `matchMedia("(pointer: coarse)")`, the viewport, the screen size and the
  setting, and mirrors the result as `sf-compact` and `sf-touch` on `<body>`.
  The CSS keys on those classes rather than on raw media queries, so the
  override changes the looks too. Resizes, rotations and pointer changes
  re-check it.
- **Compact** = a viewport under 600 × 480 px (Material's compact window size
  classes), or a touch screen whose shorter side is under 600 px. The second
  covers a phone drawing a desktop-width page: its viewport reports about
  980 px, but its screen reports the phone's size. **Touch** = a coarse
  pointer.
- **The toolbar** is always kept inside the viewport. When compact, it folds
  behind one launcher: a tap opens a labelled tool list, a drag moves it.
- **Module windows** carry the `sf-window` class. When compact, the CSS pins
  them to the top, at the screen's full width, no taller than the screen,
  scrolling inside. Dragging and resizing are moot on a phone.
- **Touch** grows tap targets: 48 px on the toolbar, 44 px for buttons in
  module windows and module chat cards.
- **The exception: Foundry's map on a phone** (the maintainer's request,
  2026-10-24, after the first phone test, v1.7.35). Foundry's map takes
  every touch: PIXI sets `touch-action: none` inline on `#board`, so a pinch
  that started on the map drew an orange drag-select box instead of zooming
  the page. When the layout is both compact and touch (a phone), the CSS sets
  `touch-action: pinch-zoom !important` on `#board`: two fingers pinch-zoom
  and pan the page, and one finger still works the map. Tablets and desktops
  keep Foundry's handling.

**Why:** on a Pixel joined to a Forge game (2026-10-23), the windows were too
big for the screen, panning and zooming back out were finicky, and toolbar
bottoms were cut off. Detecting capabilities also gives a small tablet or a
narrow desktop window the right layout, and it follows rotation. The setting
covers a wrong guess.

**Rejected:**
- *User-agent sniffing*: brittle. `navigator.userAgentData.mobile` is
  Chromium-only, so it is at most a hint.
- *A manual switch only*: the maintainer asked for the layout to adapt by
  itself. The switch stays, as the override.
- *A screen wake lock during sessions*: proposed while the GM's phone looked
  like the table's engine. It isn't needed: only solo debug sessions run on a
  phone, and Android's screen-timeout setting covers a long one.

## Collaborative character creation: an in-character interview on the GM's key, filling the Starforged sheet (2026-10)

**Decision:** (issue #291, the maintainer's choices on 2026-10-22 and 23,
before any code)
- **It is an interview.** The narrator plays an interviewer in character,
  draws the backstory and paths out of the player, and proposes the whole
  character. The player can change any of it at the end, before Finish.
- **The interviewer becomes the character's first connection,** at
  troublesome (the lowest rank), set automatically. It is an existing sector
  NPC when one fits ("Reuse before you invent"), otherwise a new NPC scoped
  to the sector.
- **The interviewer asks gender, height and weight, and offers to take the
  character's picture.** The existing portrait pipeline generates it on the
  GM's OpenRouter key, with one retake ("Portrait generation: generate once,
  one regeneration, then locked").
- **Campaign Start doesn't use it.** Campaign Start stays the fast, random
  setup; character creation is the player's route.
- **Finish offers an introduction card, and a posted one is canon,** as a
  published reflection is (the entry below): the narrator flag family, the
  GM's tier pass, no sidecar facts. The player can edit, post or skip it.
- **The narrator's leanings show live** in the side panel, and the narrator
  answers the player's questions about what a path is or does.
- **It runs on the GM's key only**, on the canonical GM's client, with the
  world narrator model (`narrationModel`): never the player's key, and not
  the Private Channel's fixed Haiku.
- **It opens from the Companion toolbar.** A Create Character button that
  players can use, shown whether or not the Private Channel is enabled. There
  is no chat command.
- **The background vow is an ordinary vow.** `readVows` keeps labelling the
  shared inciting vow "Background vow" in CHARACTER STATE. Until an inciting
  vow exists, the first-vow fallback shows the character's own vow there.
- **Text goes where the Starforged sheet puts it.** Look and manner, with
  gender, height and weight, go in the header's Characteristics box
  (`system.biography`). The backstory and starting
  gear go in the Notes tab (`system.notes`). The narrator already reads both.

**Why:** most players don't know the 46 paths, so the narrator asks about the
character and matches the paths to the answers, and the review at the end
keeps the player in control. On the GM's key, a player needs no key of their
own, and every turn runs on the client that writes the character at Finish.
Players have to be able to start it themselves, and #226 §16 had
already dropped chat commands for the Private Channel: duplicate windows across
clients, deletion permissions, and the open event leaking to the table. The
Private Channel uses Haiku because its exchanges are short and frequent. A
character is made once, and its backstory feeds the whole campaign. Keeping the
inciting vow as "Background vow" leaves `isBackground` and its readers as they
are. The Starforged sheet has no gear section (checked against the vendored
`sf-charactersheet.vue` and upstream main), so gear goes in a sheet field the
player sees and the narrator already reads.

**Rejected:**
- *Choosing step by step*: the first draft. The maintainer chose the interview
  with a review at the end.
- *The "Claude calls run where a key lives" ladder*, which falls back to a
  keyed player's own key when no keyed GM is on: the maintainer chose the GM's
  key only.
- *Keeping the leanings for the reveal*: the maintainer chose to show them
  live.
- *Picking the first connection's rank at the review*: the maintainer chose
  the lowest rank, set automatically.
- *Character creation inside Campaign Start*: Campaign Start is for throwing a
  world together fast.
- *`!character new`*: the name #226 used. A chat trigger has the problems #226
  §16 lists.
- *Relabelling the creation vow as the background vow*: it would change what
  `isBackground` means for every reader, for little gain.
- *The Characteristics box for gear*: offered. The maintainer chose the Notes
  tab, so the header holds look and manner only.
- *The `grantedRewards` flag for gear*: it prints as "Rewards received".

## The Private Channel reads the shared story; a published reflection is canon (2026-10)

**Decision:** (issue #286 D1, decided in #287 — the maintainer chose "read
and write")
- **Read.** The private narrator is told what the main narrator knows, rendered
  by the same section formatters (`buildPrivateChannelStory` →
  `buildSharedStorySections`): world truths and the campaign premise in its
  cached prefix; last session's and this session's summaries, the cards of the
  recorded entities the player's message or the scene frame names, and the
  scene ledger in the per-turn message. It is told never to contradict them.
  Its character is the player's own PC (`resolveUserActorId`, issue #321
  U23), and it is sent the session's whole private transcript — the saved
  turns read back when the window reopens, then the window's own (issue #321
  U42).
- **Write.** A reflection the player publishes is canon. Its card carries the
  narrator flag family, so the ring and the rolling summary hold it, and the
  canonical GM runs the tier pass for the recorded entities it names
  (`registerPublishedReflectionHook`), as for vow scenes and vignettes. Only
  the published text: the player's own private lines are never published.
  Publishing is refused while the X-Card is in play (issue #321 U09).
- **No ledger facts.** The private narrator emits no sidecar; nothing said in
  the private window is recorded until it is published.
- **Verified in Foundry (issue #290 part 2, 2026-10-25):** a player's client
  holds every NPC card, including ones it has no permission on (ownership 0:
  the sheet stays closed to them), so the private prompt carries the card of
  an NPC the player names. The `first-session` playthrough checks it in the
  player's browser.

**Why:** the private narrator remembered only the open window's turns, the
location and three ring cards, so a private aside could contradict the
table's established facts; and a reflection the table saw was forgotten by the
main narrator at once (its card had no flag family).

**Rejected:**
- *A sidecar on private turns* — the private conversation is exploratory;
  only what the player publishes should bind the story.
- *Publishing the player's prompting line with the reply* — the publish
  dialog shows only the narrator's text, so that is all that goes out.

## Narrator latency: measure first; thinking-off by exact model id (2026-10)

**Decision:** (issue #286 F6 step 1, F7)
- Every narrator call logs its token usage — uncached input, cache reads,
  cache writes, output — and elapsed time to the Pacing Telemetry journal's
  "Narrator Usage" page, labelled with the narrator function that made it
  (`logNarratorUsage`). The proposed re-layout of the request into cached
  tiers (issue #286 §F2–F5, carried to #287) waits for these numbers and a playtest. Moving
  mode instructions out of the top of the system prompt may shift the
  narrator's voice, so it needs that playtest.
- `narrationDisablesThinking` matches exact model ids (optionally
  date-stamped), not prefixes. The prefix `claude-sonnet-5` also matched
  `claude-sonnet-5-5`, which rejects `thinking: {type: "disabled"}` with a
  400; its thinking-off form is `between_tools`. Neither it nor the Fable
  tier or Opus 5.5 (which also reject "disabled") is offered for narration.
  (Since the 5.5 upgrade, Sonnet 5.5 is offered and is sent `between_tools`
  — see "Haiku 5.5 and Sonnet 5.5 are the defaults".)

**Rejected:** a byte-stability test for the cached tiers now. It belongs with
the layout split, since today's prompt changes on every turn by design.

**Amended (2026-11, issues #354 P2-23 and #357):** the numbers came in — 27
calls, 0% read — and the layout was split: the standing rules and the mode
(P2-23), then the whole world state as a stored snapshot between them (#357,
"The world snapshot", above). The byte-stability tests this entry deferred are
`narratorPromptBlocks.test.js` and `worldSnapshotRequest.test.js`. Where the
mode's instructions sit is still to be compared on real narrations (#357
phase 4).

## Narrator side-data, draft confirm and detection: nothing the narration said is lost or contradicted (2026-10)

**Decision:** (issue #286 D2–D4)
- **D2.** Narration that runs on a player's own key (no keyed GM online)
  relays its side-data to the canonical GM — GM relay `narrator.sidecar` →
  `applyRelayedNarratorSidecar` — tagged with the scene it was written in.
  The GM drops it if that scene has ended, and starts a scene when none is
  active. It used to be discarded. The content is the player's client's, the
  same trust as its prose.
- **D3.** The detection pass reads the role and goal the prose gave a new
  connection. Confirm on a draft card uses them over its oracle rolls, and adds
  a rolled first look only when the narration did not describe them: the
  rolls come after the narration, and the card lists them as ESTABLISHED
  FACTS.
- **D4.** Lore about a recorded entity goes to its card at the tier pass's
  floor (`notable`) before the world-lore floor applies, which used to send a
  notable NPC fact to the Session Log. Interaction-class moves run the
  detection pass, as paced narration (the same class) always has. Oracle
  follow-ups run detection and the tier pass. Session vignettes and vow scenes
  run the tier pass for the recorded entities they name, and so do clock
  vignettes since issue #345 AA33. New entities still
  go to the GM's draft card; only make_a_connection auto-creates.

**Rejected:**
- *Detection after embellishment moves.* That class adds texture, not facts.
- *Running detection after vignettes and vow scenes.* They run under
  embellishment and introduce no one new: the vow target is created by Swear
  an Iron Vow. (A clock vignette runs at interaction latitude since issue
  #322 V23, so whether it should run detection is open — known-issues
  CLOCK-VIGNETTE-NO-DETECTION.)
- *Keeping oracle rolls over narrated values on a draft.* The narration is
  what the table read.

## Clocks, vow progress, rewards, connection standing and the session focus reach the narrator (2026-10)

**Decision:** (issue #286 C5) each was in no prompt, and each now renders
compactly on every prose call:
- **[4h] CLOCKS** — the active campaign and tension clocks, at most eight,
  read from the store (a move narrates from a snapshot taken before its own
  Pay the Price advanced one). The narrator is told to show them as pressure
  in the fiction and never mention a clock or its count.
- **CHARACTER [8]** — each vow and bond with its progress (and a vow's
  countdown clock), and the rewards `recordGrantedReward` keeps on the sheet
  (`grantedRewards`, which nothing read). The cached actor snapshot is now
  dropped when one of the actor's Items changes, so progress marked on the
  native sheet reaches the next narration.
- **Connection cards** — the rolled `goal` beside the `motivation` (the card
  showed only the motivation, labelled "Goal"), a lost or forged bond, and the
  last three `history` events.
- **[4i] THE TABLE'S FOCUS THIS SESSION** — the End a Session foci, kept as
  `sessionFocus` when Begin a Session surfaces and clears them.
- *(Issue #290 adds **[4j] OPEN PROGRESS TRACKS** beside them: the open
  fights, expeditions and scene challenges — see the prompt-contracts entry
  above.)*

**Rejected:** rendering a connection's `background` and `secrets` — no
production code writes either (known-issues.md); cards for everything in the
sector roster (the relevance and frame-cast rules choose cards, unchanged).

## A session ends at End Session or after four idle hours; the next is told about the last (2026-10)

**Decision:** (issue #286 C3, C4)
- A session is over once End a Session marks it (`sessionEndedId`) or after
  four hours with no chat message. The canonical GM refreshes the session's
  activity stamp on chat activity, at most every 10 minutes, and never for a
  session that is already over — since issue #342 Z01 its own world setting,
  `sessionActivity { sessionId, at }` (the idle limit reads the later of it
  and the mint's `lastSessionTimestamp`): written into `campaignState` from
  the cached copy, it undid a relayed X-Card, flag, break or End landing
  meanwhile. Since issue #342 D6 the "Previously On" recap posts when a load
  starts the new session, and the separate Session gap setting is gone. The next world load or Begin a Session,
  whichever comes first, starts the new one (`rollSessionIfDue`,
  `src/session/lifecycle.js`): a session nobody ended first gets its rolling
  summary brought up to date, its scene closes under its own id, then the mint.
  The new session starts with its session-active gate closed and Begin a
  Session opens it (issue #321 U12 — the mint left the gate as it was, so a
  session that went idle handed its open gate to the next: "active" since last
  week, Begin a Session disabled, its clocks, vignette and foci skipped).
- The mint keeps the closing session's rolling summary as
  `previousSessionSummary`. Every prose mode renders it as LAST SESSION in
  [4c], before STORY SO FAR and under the same ledger-wins caveat. The
  canonical record stays `sessionSummary`; nothing else writes the copy.
- The campaign recap reaches a session's first narration in any prose mode.
  "First" means no narrator card of the session exists yet, so a reload does
  not repeat it. It is read from `campaignRecapCache`, which the closing work
  after End a Session and a new session's world load refresh; the narration
  generates one only when none was ever made.

**Why:** the session boundary was any reload four hours after the mint. A
reload in hour five of a long session re-minted mid-play: the ring, summary
and oracles reset, and the scene closed. End → Begin without a reload kept the
same session. The only prose that crossed sessions was the recap, on the
first move narration per page load, after a fresh Claude call whenever the
chronicle had grown; paced narration, `@scene` and vignettes never saw it,
and the summary End a Session archives to the Session Log had no reader.

**Rejected:**
- *Read the Session Log's archived summary.* Only End a Session writes it,
  and only with `sessionLogAutoWrite` on; a session that ends by going idle
  has none.
- *Mint at End a Session.* The closing vignette posts after End, under the
  session it closes; whatever the table says before Begin stays there too.
- *Re-mint on the first message after an idle gap.* That would mint inside a
  move pipeline run; the next world load or Begin does it.
- *The last two or three sessions' summaries* (F3). That waits for the F
  layout, where they are cached input; until then each is uncached on every
  call.

## Scene end keeps whereabouts and place details; lore is chosen per turn (2026-10)

**Decision:** (issue #286 C1, C2)

- **Last known whereabouts.** `endScene` keeps each recorded character's
  location / vessel / condition (`WHEREABOUTS_ATTRIBUTES`) on their record as
  `lastKnown`, attribute by attribute (a value this scene did not mention
  keeps its old one). The card renders it as LAST KNOWN; what the active scene
  says of them now (STANDING NOW, or what the narration described) wins over
  it. Since overhaul 2 (§5.6) only binding whereabouts are kept.
- **Place details go to the place.** A scene-subject truth migrates to the
  scene's recorded place: the frame's location when it names, or mentions by
  full name, exactly one recorded settlement / planet / location / ship; else
  the current location when the frame names no place. Otherwise it is WJ
  lore titled with the frame's location. *(Issue #326 D2, 2026-11-03: the
  place is the one the truth was asserted at — each truth records the
  frame's location then, `sceneLocation` — not the one the scene ended at; a
  scene spans travel. An unstamped truth falls back to the end-of-scene
  place. See "Issue #326 audit" → "A scene truth is filed where it was
  asserted".)*
- **Lore per turn.** ESTABLISHED LORE holds up to 5 entries that share the
  most words with the player text, the frame and the entities in play, then
  the most recent, 8 in all; the Locations journal's places join the pool.
  Lexical, no API call.

**Why:** scene state — including the REQUIRED NPC location and condition —
was discarded at scene end with no afterlife. Place details became lore
titled "Scene sc-…", tied to no place, and the narrator saw only the five
most recently updated lore entries, so one busy scene end pushed out
everything older.

**Rejected:**
- *Writing `lastKnown` on every state change.* The ledger is authoritative
  inside the scene; one write per entity at scene end is enough.
- *Falling back to the current location when the frame names an unrecorded
  place.* The scene may be somewhere else ("the derelict's spine corridor"
  while docked at Bleakhold); a wrong card is worse than lore.
- *Haiku-ranked lore.* Non-move relevance stays lexical (invariant 5).

## A strike reaches every copy of the fact (2026-10)

**Decision:** (issue #286 B6) `!truth strike` and the correction dialog's
Strike / Replace call `propagateRetraction` (`src/factContinuity/retractions.js`):

- the subject entity's tier details from the **same session** that state the
  fact are removed (word-overlap match, `factsOverlap`; pinned details stay;
  containment counts only whole words — "is dead" is not in "this deadline",
  issue #321 U39);
- the session's World Journal lore that states it **about the struck
  subject** goes `retracted` and
  unconfirmed — kept for history, out of ESTABLISHED LORE and the pending
  queue; the detection pass's "lore confirmed" transition cannot re-confirm
  it, and `!journal lore "<title>" confirmed` restores it — with its text
  (unless the command gives new text), category, session and move provenance
  and its narrator provenance; `rumour` clears the strike but keeps the entry
  out of canon and the review queue (issue #321 U40: a restore left
  `retracted` set, since `setFlag` merges key by key, and blanked the entry).
  The subject rule (issue #321 U39 — sidecar facts are subject-less phrases,
  so striking "Vance — Is dead" took another character's death out of
  canon): an archived scene truth must carry the struck subject's label;
  other lore must name the text subject or the entity as whole words in its
  title or text; a scene truth's fact alone decides;
- the rolling summary regenerates on its next refresh, with a leave-out list.

`endScene` keeps the scene's bare strikes on `campaignState.sessionRetractions`
(cap 20, session-keyed), so the CORRECTED block (still capped at 5) and the
summary's leave-out list hold for the rest of the session. A strike there is
its subject label and fact together, so two characters' identical struck facts
are both kept (issue #321 U39). The X-Card calls `propagateRetraction` for
each truth it retracts, but its retractions (`retractedBy: "xcard"`) are never
named under CORRECTED or in the leave-out list (issue #321 U07).

**Why:** the prose that made a truth also fed the tier pass, the auto-confirmed
lore and the summary. A Strike marked only the scene ledger, and CORRECTED
ended with the scene, so a struck fact came back from those afterwards — the
mirror-drift family (rules/reachability.md §5).

**Rejected:**
- *Deleting matching lore pages.* A retraction is a ruling, not an erasure;
  the GM can restore one.
- *Matching across sessions.* An earlier session's detail is not this prose's
  copy.
- *Scene-scoped CORRECTED only.* The ring and the summary's source outlive
  the scene.
- *Propagating into the chronicle.* Its lines fed only the campaign recap
  then — since issue #345 AA07 a pinned entry also reaches its PC's
  CHARACTER block in every narration; left for a follow-up (known-issues
  STRIKE-CHRONICLE).

## What every narration is told about the turn before (2026-10)

**Decision:** (issue #286 B1–B5, B7)

- **Concrete specifics are REQUIRED** in the sidecar (B2): an object handed
  over, a price or debt, a code, a count, a deal or promise, a name said in
  passing, a mark or injury — at most five per response, so the sidecar does
  not grow. The rolling-summary prompt keeps the same specifics exact.
- **Move narration reads the ring** (B1): the last `MOVE_RING_CARDS` (4)
  entries, bounded by `narratorContextCards`. No new setting.
- **A ring entry is the player's line, then the prose** (B5): move and paced
  cards store `playerText` / `playerName`, @scene answers
  `sceneQuestion` / `playerName`. The rolling summary reads the same entries.
- **The scene frame's recorded cast joins the matched set on every path**
  (B3, `addSceneFrameCast`): cards, ledger scope, consistency-check context.
  It runs after relevance resolves, so a move's permission class and its tier
  pass still come from the player's text alone (architecture §8.2).
- **Free-text ledger subjects are always in scope** (B4). The ledger holds
  only the current scene, so its unrecorded figures and places are
  scene-local by construction.
- **The rolling summary regenerates after a card posts** (B7,
  `registerRollingSummaryRefreshHook`, canonical GM, single-flight). Prompts
  read the cached text.

**Why:** in the first 30 cards of a session a move was narrated with no
earlier prose at all; what a player wrote survived only if the narrator
repeated it; "I convince him" lost the partner's card and facts; "dock
master" or "her" lost "the dockmaster"; and a due summary regen — a Haiku
call over the whole session — ran inside the narration it delayed.

**Rejected:**
- *The full paced ring on moves.* Uncached input every move pays for; four
  entries carry the immediate scene. Section F of the issue proposes a cached
  scene transcript instead.
- *Frame-unioning the move path's relevance call.* It would move the hybrid
  permission class (§8.2).
- *Fuzzy matching for text subjects* ("dock master" ~ "dockmaster"). Every
  text subject is this scene's, so scope is unconditional.

## Ledger state sheds by priority; entity cards show the newest details (2026-10)

**Decision:** (issue #286 A6 / A7)

- **State sheds line by line.** When the §6.5 block is over
  `factContinuity.maxLedgerTokens`, state lines drop one at a time: every
  other attribute before a character's location / vessel / condition (the
  REQUIRED emissions; `STATE_KEPT_LONGEST`, `narratorPrompt.js`), the oldest
  first within each. The tier order is unchanged: frame, truths, CORRECTED
  and ship position are never dropped.
- **Truths carry `sessionNum`** (and keep `createdAt`), and the scene-end
  migration copies both onto the tier entry, so a migrated truth reads
  "Session N:" like every other tier detail.
- **The entity card shows up to 10 tier details**: pinned first, then the
  newest (a tier is append-only, so append order is recency). Up to 4 lines
  go to the newest binding traits (`scene_truth_migration`,
  `wj_lore_entity_route`) before newer developments fill the rest.

**Why:** the whole state block used to drop at once. With a command vehicle
on record it dropped at the 7th in-scope truth, REQUIRED NPC location and
condition included, and stayed dropped for the rest of the scene because
truths only grow. The card sorted by `sessionNum`, which migrated truths never
had, so they sorted last, and its stable sort kept a session's oldest five
details and cut the newest. Once entity truths migrate (A1), a scar recorded
three scenes ago would otherwise hide behind any five newer developments.

**Rejected:**
- *Drop truths to keep state.* Truths are binding; state is "right now".
- *A setting for the card window.* "Don't add knobs before using the existing
  ones" (rules/narrator-memory.md); 10 lines is about 150–300 tokens a card.
- *Sort by `createdAt`.* Older tier entries have none; append order is the
  same ordering and needs no migration.

## `@scene` continues the scene in progress (2026-10)

**Decision:** (issue #286 A4) `@scene` asks about the scene in progress, so it
continues that scene. The intercept no longer calls `startScene`;
`interrogateScene`'s `ensureSceneStarted` starts a scene only when none is
active, on the canonical GM. Scenes end at `!scene end`, End Session
(`session_close`), the close-out before a new session is minted
(`session_gap_remint` — see "A session ends at End Session or after four idle
hours"). *(Issue #326 D7: the `closeWorld` handler that also ended a scene is
deleted — Foundry documents no such hook.)* Pacing's move-density window still
resets on `@scene`: that is a pacing heuristic, not a scene boundary.

**Why:** scope #227 §2.3 / §9.1 made every `@scene` a scene boundary when it
was the only boundary signal the module had. The scene frame and the REQUIRED
NPC location and condition state (2026-06-10) arrived later, and both are
scene-scoped. So `@scene` ended the scene it was asked about: `startScene`
migrated the truths, discarded the state and cleared the frame on the same
object `interrogateScene` then built its prompt from. The answer was written
without the frame, truths, state or CORRECTED list, and the frame-present
relevance union was empty.

**Rejected:**
- *Keep `@scene` as a boundary and carry only the frame across.* The truths
  and state would still migrate out from under the question.
- *A separate `@scene new` verb.* `!scene start` already exists.

Supersedes scope #227 §2.3 / §9.1 ("every `@scene` begins a new scene").

## Tests run on Foundry's permission model and a simulated multi-client table (2026-10)

**Decision:** (issue #282) By default, the unit suite's Foundry stubs enforce
Foundry's permission model. A non-GM's world-setting write, a non-author's
`ChatMessage` update or delete, and an `Actor` update without OWNER all
reject, with Foundry's wording. Behaviour that depends on which client runs
it is tested on `simulateTable` (`tests/helpers/multiClient.js`), which boots
`src/index.js` once per client over a shared world. That covers command
routing, GM relays, card buttons clicked on another client, and writes that
land while the move pipeline runs. Where a real producer exists, fixture
state comes from it (`rules/reachability.md` §3).

**Why:** every defect the 2026-10 audit found passed a green suite. The stubs
let any user write anything, and each unit test fired a hook once, as one
user (usually a GM). So the suite could not see a player's refused write, a
command running once per client, or a relayed write reverted by the
pipeline's stale snapshot. With each fix reverted locally, the harness now
fails on the four bugs the issue names (known-issues.md → "Multiplayer test
infrastructure"). Without the permission stubs, the reverted X-Card passes.

**Rejected:**
- *Opt-in permission checks.* The default user would stay a GM, and the next
  GM-gated write would pass by accident. The checks are on;
  `withoutPermissionChecks(fn)` is only for seeding fixtures.
- *A second browser in E2E as the only multi-client coverage.* It is slow
  and runs only in CI. It is the complement instead: the second-client
  suite (`test/ci/playwright/multiplayer.mjs`, issue item 6) checks five
  scenarios against real Foundry permissions and sockets after Quench.
- *Mocking module boundaries per client.* `vi.mock` factories run once per
  file and are shared by every client. Instead, each client gets its own
  module graph (vitest's module cache, routed per client through
  AsyncLocalStorage), and the network boundary is stubbed (`table.claude`).

**Cost:** the harness depends on a vitest internal
(`__vitest_worker__.moduleCache`, vitest 3's vite-node runner).
`simulateTable()` throws a clear error if it is missing, so a vitest upgrade
that changes it fails loudly. The remaining limits are in the harness header.

## Chat commands run once: author / canonical-GM / keyed-runner routing (2026-10)

**Decision:** Every chat command is declared in `CHAT_COMMAND_ROUTES`
(`src/index.js`) with a run-on policy; `dispatchChatCommand`
(`src/multiplayer/commandRouting.js`) enforces it. Every client *recognises* every command (so
a command never falls through into the move pipeline), but exactly one client
*executes* it:

- **`RUN_ON.AUTHOR`** — the client that typed the message (`isAuthoringClient`
  / `messageAuthorId`, `src/multiplayer/speaker.js`). The default: dice roll
  once, dialogs open on the typist's screen, and a GM-only command's
  `game.user.isGM` check runs on the author's own client, so it means what it
  says. World writes a player needs go through the GM relay (next entry).
- **`RUN_ON.CANONICAL_GM`** — only the canonical GM (`isCanonicalGM`), for
  commands that write world state on someone's behalf and need no Claude key
  (today: a programmatic `!x`). With no GM connected the author is warned.
- **`RUN_ON.CLAUDE`** — commands whose job is a Claude call (`@scene`,
  `!recap`, `!ship envision`, `!ship history`, `!incite`): the canonical GM
  when a keyed GM is active, otherwise the author with their own key (see
  "Claude calls run where a key lives, exactly once").

Clients that stand down leave a `console.debug` breadcrumb ("No silent
failures"). Routes keep the old if-chain's predicate order, since some
predicates overlap textually. A message with no resolvable author (a
programmatic / legacy shape) counts as authored on every client — the
pre-routing behaviour for those shapes.

**Reason:** Foundry fires `createChatMessage` on every connected client, and
only three handlers checked their author (2026-10 audit — known-issues
CMD-PER-CLIENT, CMD-GM-ONLY-LEAK, DIALOG-EVERY-SCREEN). Every command ran once
per browser: duplicate `!oracle` / `!ptp` / `!bond` cards with independent
dice, one Claude call per keyed client, dialogs on every screen, and GM-only
commands that warned the player and then executed anyway on the GM's client.
Several player features only "worked" through that accident (the GM's client
re-ran the player's command with GM authority), which is why routing shipped
together with the relay. One declarative table makes the policy greppable and
testable per command (`tests/unit/chatCommandRouting.test.js`).

**Rejected:**
- *Per-handler author checks* — the three that existed proved it: easy to
  forget on the next command; one routing check can't be skipped.
- *Run every command on the canonical GM* — dialogs would open on the GM's
  screen, `game.user` would be the GM (wrong speaker, wrong permission check),
  and keyed players at keyless-GM tables would lose Claude commands
  (CLAUDE-CMD-KEYLESS-GM).
- *Keep per-client execution and dedupe the cards* — still N dice rolls and N
  Claude bills, and still N writers.

## Player-invoked world writes go through the GM relay (2026-10)

**Decision:** A world write a player's action needs — world settings
(`campaignState`), other users' documents, GM-authored chat cards — is
requested with `requestGmAction(kind, payload)` (`src/multiplayer/gmRelay.js`)
and performed by a handler on the canonical GM:

- On the canonical GM it runs locally; elsewhere it is emitted on the module
  socket as `gmRelay.<kind>`; with no active GM the requester is warned (log +
  toast) and gets `{ ok: false, reason: "no-gm" }`, so the card can say the
  change was not saved.
- Every kind is declared in one table, `GM_ACTIONS` (kind → lazy module import
  + handler export name): a grep for a handler finds its consumer, and the GM
  can serve a relay for a module its client hasn't loaded yet.
- Handlers are `(payload, ctx)` with `ctx = { requesterId, requester,
  requesterIsGM, local }`. Permission checks use `ctx.requesterIsGM` /
  `requesterOwnsActor(actor, ctx)` — never `game.user.isGM`, which is the GM on
  the relay path. Payloads are plain JSON; handlers re-validate and clamp them
  and take effect values from the GM-authored card, not the payload.
- Every action runs through **one serialised queue** on the GM, released in a
  `finally`; a predecessor that never settles is waited on for at most its run
  budget (warned), counted from when it started running: `GM_ACTION_TIMEOUT_MS`
  (60 s), or `GM_CLAUDE_ACTION_TIMEOUT_MS` (two bounded Claude requests, 270 s)
  for a kind marked `claude: true` — issue #300 F15: the flat 60 s cap was
  shorter than one Claude request, so an ordinary slow narration let the
  action behind it run alongside it, and a backlog behind one slow action
  timed out together. Handlers' campaignState read-modify-writes therefore
  never interleave. A handler must not call `requestGmAction` itself — it
  would queue behind its own caller. **The
  X-Card is the exception:** `xcard.activate` runs the moment it arrives —
  queued behind a Claude-calling handler (an oracle follow-up, a burn
  re-narration, End a Session's summary) it waited up to 60 s while the
  unqueued move pipeline narrated through it (XCARD-QUEUED). That is safe
  because `suppressScene` reads and writes the store with no await between,
  and no handler writes back a snapshot held across an await (next entry; the
  session activity stamp did, until issue #342 Z01 gave it a setting of its
  own). Since the eleventh audit's open items the pause also jumps the
  client's campaignState write chain (`runCampaignStateWriteNow`): every other
  read-and-set write waits behind it, and it waits for none. **A player's
  Private Lines sync is the second exception** (issue #345 D5):
  `safety.syncPrivateLines` runs the moment it arrives too, though its write
  still waits its turn on the chain — see "The Private Lines sync runs
  unqueued, like the X-Card".
- Relays are fire-and-forget (no ack). Once its listener is installed, the
  canonical GM broadcasts `gmRelay.ready` (`announceGmRelayReady`); state a
  player must hand the GM is **pulled** on that signal (`onGmRelayReady` —
  Private Lines), never pushed on `userConnected`, which fires before the GM's
  `ready` hook installs the listener. One-shot card buttons re-arm when a
  relayed click isn't confirmed (`relayCardAction` / `relayCardButtonClick`,
  15 s).
- **Accepted limitation:** Foundry's module socket doesn't identify the
  sender, so `requesterId` is client-asserted. Permission checks protect
  honest clients and the module's own UI; they don't stop a hand-crafted emit
  from a console or macro. Value validation bounds what even a forged request
  can do to what the UI could have produced. **Update (issue #347 AB23):** the
  same bound holds for a chat message's flags, which any user can write too —
  a ship-token drop's `tokenDragSetCourse` payload is checked against what
  the drop produces (a sector Scene, the command vehicle's token, a
  settlement pin's coordinates; `checkedTokenDragCourse`) before the GM's
  client moves a token by it.

Kinds today: `xcard.activate`, `safety.setFlag`, `session.takeBreak`,
`safety.syncPrivateLines`, `session.begin`, `session.end`, `bond.apply`,
`factContinuity.command`, `oracle.narrate`, `repair.apply`,
`payThePrice.advanceClocks`, `move.burnMomentum`, `move.improveResult`,
`milestone.pick`, `connection.pick`, `fightVow.markMilestone`,
`fightVow.deepenBond`, `suffer.pick` (issue #302), `chronicle.edit` (issue #306 — every Chronicle
write, the automatic writer's included), `payoff.retry` (issue #306 R04 — a payoff failure card's
Retry, GM only), `narrator.sidecar` (issue #286 D2), `waypoint.oracle` (issue #316 T06),
`fulfilVow.pick` (issue #321 U02 — a "Which vow?" pick), `milestone.suggestion` and
`expedition.recommit` (issue #321 U20 — a move card's "⚑ Mark Progress on Vow" and a
finish-miss card's "🔁 Recommit", each claimed once on its card), `progressTrack.edit` and
`entity.edit` (issue #321 U05 — every Progress Tracks and Entities panel edit, from any user, as
an `op` the handler validates), `privateChannel.createJournal` (issue #321 U10 — the GM creates a
player's Private Channel journal with the player as OWNER). The older world-writing socket
relays that predated it are all folded in: `expedition.recommit` (issue #321 U20),
`vow.setReward` / `vow.linkConnection` as `vow.reward` / `vow.link` (issue #325 W11) and
`combat.enterFray` as `combat.threshold` (issue #329 X06). `fulfilVow.attempt` is a move
card's or won-fight card's "🏁 Attempt to Fulfill", claimed once on its card (known-issues
FULFIL-BUTTON-LOCAL-DISABLE).

**Reason:** world settings and other users' documents are GM-write only, so
player-invoked flows (Set a Flag, Take a Break, Begin / End a Session, the
X-Card, `!bond`, `!truth` / `!state`, `!repair`, Burn / Improve, the pickers)
skipped their writes behind `if (isGM)` while their cards said the change had
landed (SESSION-WRITES-DROPPED, XCARD-PLAYER-NOOP). One contract — one no-GM
warning, one requester context, one queue — replaces a family of ad-hoc
relays with as many failure modes. The post-merge review hardened it
(RELAY-LOAD-WINDOW, RELAY-PAYLOAD-UNCHECKED).

**Rejected:**
- *Per-feature card-payload hooks* (each card with its own socket kind and GM
  listener — the pre-audit pattern) — no shared no-GM warning, requester
  context, serialisation or validation. The won-fight buttons' raw relays were
  exactly this, and they double-fired (FIGHT-VOW-BUTTONS-REFIRE).
- *Letting player writes fail silently* — "No silent failures": the cards
  claimed effects that never happened.
- *A socketlib dependency* — a runtime dependency every world must install
  (and a new-dependency discussion per CLAUDE.md) for what one ~400-line
  module does; it would still need the queue, the no-GM warning and the value
  validation.

## Long-running pipeline writes merge relay-owned fields (2026-10)

**Decision:** Code that holds a campaignState snapshot across long awaits
never writes the whole snapshot back.

- `persistResolution` re-reads the stored campaignState immediately before its
  write (no await between read and set) — since the eleventh audit's open
  items at its turn on the client's write chain, and `writeOwnedFields` is the
  rejecting twin of `persistCampaignStateFields` for callers that report a
  refusal — and merges (`mergeWithLatestState`):
  **store-owned** fields always take the store's value (`xCardActive`,
  `xCardPlays`, `safety`, `safetyFlags`, `nextMoveAdd`, `questFocus` / `connectionFocus`, the
  session-active and session-id fields (`sessionStartedId` included),
  `customOracles`, `recentOracles`,
  `clocks`, `pacing`, `campaignRecapCache`, `dismissedEntities`, `pendingMove`,
  `activeSectorId`, `incitingIncident`, the `worldTruths*` fields; since issue
  #321 `xCardRedirect` and `xCardedNarrationIds` (U07) and `loreRecap` (U06g —
  a move resolved during `!lore` reverted the new recap); since issue #362
  AC55 `crewSupply`, `deletedChatMessages`, `unsummarisedSession` and
  `sessionPerspective`); entity id
  lists are an ordered union; `artAssetIds` (a map) keeps both sides' entries,
  the store's winning a clash; (`sessionLogs` came from the store plus this
  resolution's entry — the log is retired, issue #326 W58); `sessionSummary` by newer `updatedAt`; `legacyTracks`
  take the per-track max (`cleared` sticks); scene ledgers — if the store is
  on a different scene its scene wins wholesale, otherwise `sceneTruths` is
  unioned by id (a retraction on either side sticks) and `sceneState` /
  `sceneFrame` / `spotlight` keep the working copy — except what a narration
  the X-Card removed wrote (the store's `xCardedNarrationIds`), which is
  retracted from the working copy first, a frame it wrote yielding to the
  store's (issue #321 U07). Every other field keeps the
  working copy (the pipeline's own writes: arrival location, site reveals …).
- Scene start / end write only the fields they own onto the latest stored
  state (`persistCampaignStateFields` / `mergeOwnedFields`,
  `src/factContinuity/sceneLifecycle.js`): `currentSceneId`, `sceneTruths`,
  `sceneState`, `sceneFrame`, `spotlight`. So does End a Session —
  `questFocus`, `connectionFocus`, `sessionActive`, `sessionActiveStartedAt` —
  which holds its snapshot across `endScene` and the summary's Claude call
  (END-SESSION-CLOBBER: it reverted a move persisted meanwhile, even its
  released `pendingMove` lock).
- The narrator-sidecar persist (`persistSceneLedgerFields`) writes
  `sceneTruths`, `sceneState`, `sceneFrame` with the same scene-ledger policy
  as `persistResolution` (`mergeSceneLedgers`, shared): nothing when the store
  has moved to another scene, `sceneTruths` unioned by id otherwise
  (SIDECAR-LEDGER-CLOBBER: replacing them dropped a mid-narration `!truth`
  strike or oracle truth and resurrected a scene End a Session had closed).
- *(Issue #321 U06.)* The other writers that hold a snapshot across an await
  write the same way. `!truth` / `!state` and the correction dialog correct a
  fresh copy and persist only the ledger field they changed through
  `persistSceneLedgerFields`, a Strike's or Replace's regen mark on the rolling
  summary made on the latest store in the same write (`opts.onto` →
  `markSummaryForRegen`; U06b, U06e); the inciting premise rides it too
  (`onto` sets `incitingIncident`, U06d); `!lore` writes only `loreRecap`
  (`mergeOwnedFields`, U06a); `!reveal-site` / `!clear-site` save the site's
  flag onto the state as it is after their awaits (`persistSiteFlag`, U06c);
  and a narration whose snapshot holds no scene adopts the store's active one
  instead of starting a second (`startScene`, U06f). Each used to write its
  whole read back, reverting an X-Card, a Take a Break, a narration's truths
  or a released move lock that landed meanwhile.
- Single-field consumers re-read the store: Take a Break's +1 is claimed on
  the store before it is added (`consumeNextMoveAdd`, issue #342 Z52 — it was
  added from the working copy and cleared after), every narrator X-Card gate reads
  the live setting as well as the caller's snapshot, and the narrator's safety
  block and recent oracle results are read from the store (issue #321 U08 —
  Lines, Veils and oracle answers added while a move waited were missed).
- Registrations write only their own key onto the latest store (issue #300
  F14, CREATE-PERSIST-WHOLE): an entity creator unions its new id into its id
  list (`registerEntityIdInStore`, `src/entities/registry.js`), a portrait its
  art-asset entry (`registerArtAssetInStore`), and the sector store its sector
  (`persistSectorOntoStore`). Each still updates the caller's copy, so the
  caller's own later persist keeps the id. Creators used to write the caller's
  whole object — the Make a Connection auto-create wrote the move pipeline's
  snapshot and could clear an X-Card played mid-narration.

**Reason:** STALE-SNAPSHOT-CLOBBER — the move pipeline reads campaignState
before its confirm dialog and Claude calls (seconds to minutes) and wrote it
back wholesale, undoing everything the GM relay applied meanwhile: an X-Card
played mid-narration, a Take a Break, a flag, Private Lines, `!bond` ticks,
oracle memory, clocks. The relay makes mid-pipeline writes normal, so the
long-running writer is the one that has to yield.

**Rejected:**
- *Serialise the pipeline's persist behind the relay queue* — the snapshot is
  already stale by the time the write is queued; holding the queue for the
  whole move instead would block the X-Card for as long as a player sits in
  the confirm dialog.
- *Re-read only `xCardActive`* — fixes the headline case and leaves every
  other relayed field to be reverted.
- *A three-way merge against a baseline captured when the move lock is taken*
  — more precise for fields both sides write; deferred until a playtest shows
  the static policy losing data.

**Trade-offs accepted (no baseline):** two concurrent adds to the same legacy
track keep the larger tick count (no longer: since v1.8.1 both adds count —
see LEGACY-SHEET-DECREASE, above); `sceneState` / `sceneFrame` / `spotlight` /
`currentLocation*` / `sectors` changed by a relay mid-pipeline are overwritten
by the pipeline's copy; an entity id removed from the store mid-pipeline can
return via the id-list union (readers filter missing documents).

## X-Card: anyone plays it, a GM resumes it (2026-10)

**Decision:** Any user can play the X-Card. A typed `!x` is cancelled before
the message is created (the settings panel's `chatMessage` hook) and handled by
`playXCard`, which relays `xcard.activate` to the canonical GM
(`suppressScene` sets `campaignState.xCardActive`, no permission check) and
posts the X-Card card. A programmatic `!x` message (a macro) is routed
`RUN_ON.CANONICAL_GM`. With no GM connected the card says the pause could not
be recorded and carries no resume button; when the GM's write of the pause
fails, the card says it could not be saved — the GM's own card on a relayed
play, whose player's card (no ack) already says paused (issue #302). Only a GM resumes: the card's
**Resume narration** button (removed for non-GM viewers), `!x clear` (a player
is warned), or `game.modules.get("starforged-companion").api.clearXCard()`.
Resuming clears the flag, marks every open X-Card card resolved and posts an
"X-Card cleared" card. While the flag is set every narrator entry point stands
down — checking the live setting as well as the caller's snapshot, on entry
and again when each Claude call returns, so a narration in flight when the card
is played is discarded unposted (issue #300 F13) — even when a GM resumes before
its reply arrives: each play counts in `xCardPlays`, and a narration whose
count moved stays discarded (issue #306 R01); the relayed activation runs
the moment it reaches the GM, never queued behind other relayed actions — and a
move resolved meanwhile posts its result card plus a short "narration paused"
notice (not a narrator card, so it stays out of the recent-narration ring and
the rolling summary).

*(Issue #321, maintainer decisions.)* The Private Channel's narrator and its
Publish are narrator entry points too: `requestPrivateNarration` stands down
on entry and discards a reply that returns after a play, and Publish is
refused with a warning — a published reflection is canon (U09). The narration
the card answers **leaves narrator memory — full exclusion** (U07). In the
same write as the pause, `suppressScene` → `applyXCardToNarratorMemory`
(`narrator.js`) takes the newest narration of the session still in memory,
with the narrator cards of the same beat (posted after the last message
someone sent, at most two minutes older; an earlier X-Card's card, its
"cleared" card or a card it removed bounds the beat, so a repeat play removes
nothing more), retracts what their sidecars wrote (truths `retractedBy:
"xcard"`, state values removed, a frame they wrote giving way to the frame
it replaced — issue #345 D3; it was cleared — by the
`narrationId` each card and ledger entry carries), records their ids on
`xCardedNarrationIds`, empties a rolling summary that covered them and sets
`xCardRedirect`; the pause is written even if that part fails. After the
write the cards are flagged `xCarded` — out of the ring, the rolling summary
and the session recap's prose, with no Play button — and each retracted
truth runs `propagateRetraction`; the retractions block re-assertion but are
never named under CORRECTED. The first narration after a GM resumes carries
the X-CARD — REDIRECT block (prompt section [1b]), which never names the
removed content; `registerXCardRedirectHook` clears `xCardRedirect` once a
narration has posted with the X-Card lifted.

**Reason:** the X-Card is the safety tool a player reaches for without
explanation, and for players it recorded nothing (XCARD-PLAYER-NOOP); move
narration also had no gate of its own — its only one lived in the retired
context assembler (XCARD-MOVE-NARRATION). There was no in-module way to
resume — the help told GMs to run a console snippet.

**Rejected:**
- *GM-only X-Card* — defeats its purpose: any participant must be able to stop
  the scene.
- *Anyone resumes* — the person who played the card shouldn't have it lifted by
  someone else; one resume authority (the GM, who runs the redirect) keeps the
  table's pause deliberate.
- *Auto-clear on the next scene or after N turns* — resuming is a table
  conversation, not a timer.

## Custom oracle tables roll their own die (2026-10)

**Decision:** A custom table (`!oracle-add`, GM-only) rolls 1..(the highest
`max` among its entries): `dieSizeForTable`, stamped as `die` by
`registerOracleTable`, returned by `rollOracle` (through "Roll twice" re-rolls
too) and shown on cards ("d6 = 4"; Dice So Nice animates only d100 rolls).
Entries must tile 1..max exactly — start at 1, contiguous, no overlaps
(`validateCustomOracleEntries` names the problem) — and ids are
`[A-Za-z0-9_]+` so `!oracle <table-id>` can parse them. Re-saving a custom id
overwrites it; built-in ids can never be redefined or unregistered. **Built-in
tables stay d100** (locked by `oracleTableIntegrity.test.js`).

Storage: `campaignState.customOracles` is canonical. The `ORACLE_TABLES`
entries with `category: "custom"` are a per-client in-memory mirror, rebuilt
at ready (`rehydrateCustomOracles`) and kept in step on every `updateSetting` /
`createSetting` of campaignState (`syncCustomOraclesFromState`: registers new
or changed tables, unregisters removed ones — custom only, idempotent).

**Reason:** CUSTOM-ORACLE-D100 — the play kit's blank oracle worksheets are
d4 / d6 / d8 / d10 tables; rolling a d100 against a 1–6 table missed 94% of
the time. New tables reached other clients only after a reload, and deletions
never did — a mirror with no write-through (rules/reachability.md §5).

**Rejected:**
- *Scale custom entries onto 1–100* — distorts the author's odds, and the card
  no longer shows the worksheet's die.
- *A separate die field* — the highest entry already says it; a second field
  invites a die the entries don't cover.
- *Accept gapped tables (gaps roll "—")* — new tables are refused with the
  reason. Tables stored before validation existed still register (no data
  loss) with a warning to re-define them.

## Take a Break's +1 applies to the next action roll (2026-10)

**Decision:** Take a Break → "Move on" records a single-use
`campaignState.nextMoveAdd` (`{ value: 1, source: "take_a_break", setAt }`) on
the canonical GM (`applyTakeBreak`, relay `session.takeBreak`). The move
pipeline applies it automatically to the next **action roll** — a move rolled
with a stat (`isActionRollMove`: not a progress move, has a stat) — adding it
to the roll's adds once it is claimed — deleted from the store first, so a
refused claim adds nothing and the next roll cannot take it again
(`consumeNextMoveAdd`, `src/moves/nextMoveAdd.js`; issue #342 Z52).
Progress moves and no-roll moves (Reach a Milestone, session moves …) leave it
pending. It is table-wide: the next action roll gets it, whoever makes it.

**Reason:** TAKE-BREAK-NEXTMOVEADD — the flag was written and never read; the
card promised a +1 nobody received. The play kit's "+1 on the next
non-progress move" is not optional, so the pipeline adds it to the roll's
adds itself, alongside the confirm dialog's asset adds.

**Rejected:**
- *Prompt whether to spend it* — the bonus isn't optional; a prompt adds a
  dialog to every roll while it's pending.
- *Apply to the next move of any kind* — the rule excludes progress moves, and
  a no-roll move has nothing to add to.
- *Let the table choose the recipient* — the rule allows "you or an ally";
  the next action roll is the common case and needs no extra prompt.

## A typed move rolls a stat it lists — except under the Chaotic dial (2026-11-03)

**Decision (maintainer, issue #325 W19):** the move interpreter holds a typed
move to the stats the move lists (`interpreter.js` `parseInterpretation`): a
stat the move does not list gives way to its first — Gather Information is
always +wits, Check Your Gear +supply. Under the **Chaotic** Mischief dial the
Trickster may roll an unlisted stat: its framing ("Consider unusual stats",
"Find the stat that seems least relevant", `mischief.js`) is kept, a
deliberate departure from the move text for comic, high-chaos play. A move
already chosen before the interpretation (a forced move's stat-only reading,
issue #321 U04) is held to its list on every dial.

**Reason:** under Lawful and Balanced nothing invites an unlisted stat, yet
the parse checked the model's stat only against every stat name the module
knows, and the confirm dialog shows the stat as text with no picker — so a
model slip was rolled with that stat's sheet value.

**Rejected:** *drop the "unusual stats" framing and clamp under Chaotic too*
(the recommended option) — the maintainer kept the Trickster's latitude; on
the Chaotic dial an unlisted stat is the dial working as designed.

## Combat position is per character (2026-11-01)

**Decision (maintainer, issue #322 V03):** each player character holds their
own combat position in a fight. The fight's progress track stays the
canonical store: it holds each PC's position (`positions[actorId]`) beside the
fight's last-set one (`combatState`); the actor's `system.combatPosition` and
the combat tracker's badge mirror it (`applyCombatPositionToTrack`, the one
writer — a foe's badge sets the fight's alone). The **roller's own** position
drives the interpreter's position directive (`getActiveCombatPosition(actorId)`)
and Take Decisive Action's bad-spot downgrade (`combatPositionFor` on the
scored fight); the fight's last-set position is the fallback for a PC with
none of their own. The narrator's [4j] line names each PC's position.

**Reason:** one value per fight remapped a PC in control's Strike to Clash and
downgraded their Take Decisive Action because another PC was in a bad spot —
the rulebook (Battle Stations!, the p. 187 pilot-and-gunner example) and this
file track position per character. The sheet field that was written was read
only by the badge.

**Rejected:** *reading the sheet field as the store* — it outlives the fight
(nothing clears it), so a stale position would steer the next fight; on the
track, a PC's position ends with its fight.

## The roller's +1 on the next move is applied automatically (2026-11-01)

**Decision (maintainer, issue #322 V02):** "+1 on your next move (not a
progress move)" — Secure an Advantage's strong hit (beside its +2 momentum),
its weak-hit pick and Gain Ground's pick — is recorded for the **roller** as
`campaignState.nextMoveBonuses[actorId]` (`{ value, sources, setAt }`) and the
move pipeline adds it to **that character's** next action roll
(`src/moves/nextMoveAdd.js`). The pick's executor (sufferDialog `next-bonus`)
grants it on the canonical GM, where a choice card's pick runs; the strong
hit's rides its consequences (`nextMoveBonus: 1`), granted by
`applyOutcomeEffects` — so a Burn or Improve Result that upgrades a weak hit
to the strong hit grants it too. The pipeline takes it with
`consumeNextMoveBonus`, after Take a Break's add, claiming it on the store
first: a refused claim adds nothing and leaves it pending, so it is never
added twice. Progress and no-roll moves leave it pending; two pending grants
add up. The field is store-owned in `persistResolution`'s merge. A grant the
world refuses is reported on the choice card, with the GMs' Retry
(`isRetryableSufferCall` accepts `next-bonus`).

**Reason:** NEXT-MOVE-BONUS-DEAD — the pick posted "Remember to add +1 to your
action die result on the next roll" with a `nextBonus` flag nothing read, the
pipeline rolls the next move itself and the confirm dialog has no adds input,
and the strong hit's +1 was the card's text alone. Take a Break's identical
+1 had the same defect, fixed the same way (above).

**Rejected:**
- *Table-wide, like Take a Break* — the move says "your next move"; Take a
  Break's "you or an ally" is the table's.
- *A manual adds input on the confirm dialog* — it asks the player to remember
  a bonus the module already knows, on every roll.

Like Take a Break's, the +1 reaches the move pipeline's rolls only: `!bond`
and a roll made on the system's character sheet do not take it.

## Truths saved in the World Truths dialog reach the narrator (2026-11-01)

**Decision (maintainer, issue #322 V34):** revised World Truths propagate to
the narrator. `campaignState.worldTruths` is the one store the narrator reads
— the WORLD TRUTHS block and `getTruth` (the vow scene's Iron truth) — and it
is written through on **every** save of the truths, always together with
`worldTruthsJournalId`, the journal `!lore` summarises:

- the Playtest Quickstart's, as before (`storeWorldTruths`);
- each save of the system's dialog (`!truths`, the toolbar button, the setup
  card): the `createJournalEntryPage` hook parses the new "Setting Truths"
  page into `worldTruths` as it links the journal (`recordSystemTruths`) —
  each category's chosen option, its sub-table result and the line that
  introduces it, its text and quest starter; a custom truth's first
  paragraph. A save with no truth that reads (the dialog's empty save) moves
  nothing;
- at world load (`reconcileSystemTruths`, canonical GM): a world whose truths
  were saved in the dialog before this holds none of them in `worldTruths`,
  and one that saved twice before #321 U65 may link its first save — each is
  brought up to the newest save; the Quickstart's own journal, when linked,
  is left alone;
- `!lore`'s repair of a stale link links the journal it found with that
  journal's truths, not the id alone.

The newest save wins, as #321 U65 made it for `!lore`. Each write is the
`worldTruths*` fields alone, merged onto the latest stored campaignState.

**Reason:** TRUTHS-TWO-STORES — a dialog save was recorded as
`worldTruthsSet` / `worldTruthsJournalId` only, which `!lore` alone read: a
world set up in the dialog gave the narrator no WORLD TRUTHS, and one that
revised the Quickstart's truths in the dialog kept the Quickstart's while a
`!lore` recap of the revision said otherwise (rules/reachability.md §5, one
canonical store written through on every change).

**Rejected:** *every reader takes the linked journal* — the WORLD TRUTHS block
is built for every narration, so it would parse a journal page per call, and
the module's own journal holds its truths as a flag beside its page, so the
readers would need both paths; parsing once per save keeps one shape for both
sources. *Matching the dialog's options to the module's truth tables* — the
module's option titles are condensed from the book's (24 of the system's 42
differ), so the page's own text is what is parsed.

## Claude calls run where a key lives, exactly once (2026-10)

**Decision:** The Claude key is per browser (issue #209), so work whose job is
a Claude call picks its runner from data every client shares — the
world-scoped keyed-GM registry (`keyedGmUserIds`, kept by
`advertiseClaudeKeyPresence`) and the active-user list — so all clients agree
and exactly one runs it:

- a keyed GM is active (`hasKeyedActiveGM()`) → the canonical GM runs it. It
  is keyed by construction (`isCanonicalGM` picks among keyed active GMs
  first), so the call succeeds **and** its world writes and narrator
  side-data apply;
- otherwise → the author's client runs it with its own key (a keyed player at
  a keyless-GM table). GM-only writes are then skipped and debug-logged — the
  scene start included: the narrators' `ensureSceneStarted` (which `@scene`
  goes through) starts a scene on the canonical GM only (SCENE-START-OFF-GM),
  and so does an `@scene` answer's post-narration capture, the detection and
  tier passes (`scheduleSceneAnswerCapture`, issue #321 U36); a keyless
  author gets the usual "Claude API key not configured" fallback. Since issue
  #286 D2 the narrator side-data is the exception: it is relayed to the
  canonical GM, which starts a scene to hold it (see "Narrator side-data,
  draft confirm and detection").

This is `RUN_ON.CLAUDE` for `@scene`, `!recap`, `!ship envision` / `history`
and `!incite`, and the same ladder in `requestOracleNarration`
(`src/oracles/oracleFollowup.js`, relay `oracle.narrate`) for the follow-up
after `!oracle yes`, `!oracle <table-id>`, `!pay-the-price` and Face Defeat —
where "no key anywhere" skips with a debug line, since the raw card already
carries the result. A vow or bond progress roll made on the vendor sheet is
narrated by the same ladder (`nativeRollNarratesHere`, issue #321 U11), decided
by its `createChatMessage` hook on every client — no relay; it used to be
narrated on the roller's client always, so a keyless player got "Narration
unavailable" at a table whose GM holds the key. The move pipeline itself stays canonical-GM-only (single
emitter). Exception: the Begin / End a Session vignettes run inside the
canonical-GM relay handlers, so they need a keyed GM (known-issues, 2026-10
accepted limitations).

**Reason:** ORACLE-SIDECAR-OFF-GM, CLAUDE-CMD-KEYLESS-GM, INCITE-ROUTING.
Running on the author whenever it held a key silently dropped the narrator
sidecar (applied only on the canonical GM); running only on the canonical GM
broke keyed players at keyless-GM tables; per-client execution (pre-audit)
made one call per keyed client. The transport is unchanged — every call is
still a direct browser fetch ("CORS strategy"); the relay only decides *which*
client makes it, with the author's own key as the no-keyed-GM fallback.

**Rejected:**
- *Always the author* — side-data and GM-only writes lost whenever a keyed
  player typed.
- *Always the canonical GM* — a keyless-GM table loses every Claude command.
- *Send the key to the GM* — violates #209 (keys never leave the browser).

**Update (issue #347 AB03):** the election passes over a GM whose page is
still loading. A user is `active` from its socket's connect — the start of its
page load — but this module's handlers exist on that client only from its
`ready`; electing it stood the connected, ready GM down for the whole load (a
player's X-Card, typed moves and card presses reached no handler, and nobody
was told). Each client marks a GM whose connect it saw as loading and counts
it again from its page-ready announcement
(`gmRelay.js` `registerGmReadiness`, first thing in `ready`); a GM already
connected when the client loaded is presumed ready, as before. When every
active GM is loading, the election runs over all of them. `hasKeyedActiveGM`
and `isAudioGM` pass over a loading GM the same way. *Trade-off accepted:* at
the moment a lower-id GM's page reaches `ready` it counts itself canonical one
socket hop before the GM it replaces stands down; and two GMs whose loads
overlap each presume the other ready. The maintainer left that window as it
is (GM-ELECTION-HOP-WINDOW, 2026-11-12). *Update (issue #347
AB19-STALE-CACHE-WRITES):* a GM whose socket came back on a loaded page used
to answer an "is your page ready?" question at once; such a page is stale now
and stands down until it reloads, so the question is gone — its page passed
over (`noteGmStoodDown`) until the reload announces ready.

## An NPC card's or ship's notes are its sheet's Notes tab (2026-11)

**Decision:** For the two entity types whose host Actor has a Notes tab — an
NPC / connection card (an ironsworn `character`) and a ship (`starship`) —
the sheet's `system.notes` is the entity's notes, the one store. The record
getters read it (`getConnection` / `getShip` → `registry.withSheetNotes`), so
the narrator's ENTITIES IN SCENE Notes row (`notesAsCardText`), the tier pass
and the Entities panel's Notes field all show what the tab holds; the panel's
⤴ Promote appends the detail to the tab; `updateShip({ notes })` (an `!ship
envision` / `!ship history` append) writes the tab. The record's own `notes`
field is not read for these types (an empty tab is no notes, whatever the
record still holds); the other types, which have no Notes tab, keep theirs on
the record.

**Reason:** issue #329 X12 (NOTES-SHEET-NOT-MIRRORED) — the Auto-Seed writes
the introduction and portrait into the tab, and the GM edits the tab, but the
card read the record's `notes`, a second store only an envision and Promote
wrote: the narrator's Notes row was empty for every seeded NPC and ship and
never saw the GM's edits. One fact, two stores, no canonical one named
(rules/reachability.md §5); the sheet is what the GM edits and what the seed
writes, as for a starship's battered impact below. A detail promoted before
this change sat in the record's old `notes`, no longer shown: the canonical
GM's world load moves each such paragraph the tab does not already hold into
the tab and clears the record's copy (`migrator.moveRecordNotesToSheets`), and
`updateShip({ notes })` writes the tab alone (known-issues
NOTES-PROMOTED-BEFORE).

## Starship battered: the native sheet field is canonical (2026-10)

**Decision:** For a starship's impacts, the foundry-ironsworn native
`system.debility.battered` (and `cursed`) is canonical; the module ship flag's
`battered` is a write-through mirror. `isShipBattered(actorOrId)`
(`src/entities/ship.js`) reads the native boolean and falls back to the flag
only on a host with no native debility field. Every reader goes through it or
the native field — `repairIntegrity` (refuses to raise integrity while
battered), `!repair`'s `applyRepairSpends` (clears battered first via
`clearBattered`, then integrity), the entity panel's Battered / Cursed fields,
the narrator's COMMAND VEHICLE line, the suffer dialog's `!battered`
requirement. Writes go through `updateShip`, which sets both stores.

**Reason:** REPAIR-BATTERED-FLAG — the sheet's Battered toggle and the suffer
dialog write only the native field, and nothing in production set the flag
true, so a flag-only read missed every sheet-marked impact: an unclearable
battered vehicle that still gained integrity, and a panel and narrator that
said "not battered". rules/reachability.md §5: name the canonical store and
write through to the mirror.

**Update (issue #364's open items, STARSHIP-SHEET-CURSED-TOGGLE):** the same
holds for `cursed`, and for every reader of the ship's record: `getShip` and
its readers are given battered and cursed from the native field
(`registry.js` `withSheetNotes`). A Cursed un-ticked on the starship sheet
itself stands — the maintainer's decision; only the STARSHIP asset card's
un-tick is put back.

**Update (issue #315 S05):** a consequence's or an asset effect's integrity
change goes through `changeIntegrity` (entities/ship.js), which reads
`isShipBattered` — the asset path wrote integrity directly and raised a
battered ship's.

**Update (issue #345 AA20):** the same rule for integrity — the STARSHIP
asset's Integrity track is canonical and the ship flag's `integrity` /
`integrityMax` its write-through mirror ("Issue #345 audit").

**Rejected:**
- *Battered if either store says so* — a stale flag would override a sheet
  un-tick.
- *A native → flag sync hook* — a second write path for a mirror no reader
  needs once readers use the native field.

## Private Lines in shared narration: a GM-built prompt carries every player's (2026-10)

**Decision:** The shared narrator prompt (`buildNarratorSystemPrompt` →
`formatNarratorSafetyContext`, `src/context/safety.js`) scopes Private Lines to
the client that builds it:

- **A GM's client** — the normal case: the move pipeline, and every
  `RUN_ON.CLAUDE` command while a keyed GM is active — carries **every
  player's** Private Lines, deduplicated, from `campaignState.safety.privateLines`
  (kept by the `safety.syncPrivateLines` relay). Players never see the prompt.
- **A player's client** — which narrates only when no keyed GM is online —
  carries **that player's own** lines, read from their client setting (the
  canonical store; the campaignState copy is stale or missing when no GM was
  online to relay it to). One player's lines never go into another player's
  request.
- **The Private Channel** carries its player's own lines only, read from
  their client setting as a player's client narration does (issue #345 AA03
  — it read the campaignState copy, so a line added while no GM was online
  was missing there).

The section heading tells the narrator never to cross them and never to
mention or hint at them — shared narration is read by the whole table.

**Reason:** SAFETY-PRIVATE-LINES-SHARED — the shared prompt passed no user id,
so no Private Line (not even the GM's) reached shared narration, and a
player's personal hard limit held only in their Private Channel. The privacy
model was the maintainer's call (2026-10).

**Boundary:** "private" means never shown in another player's UI and never
sent in another player's request. The lines sit in the world-scoped
`campaignState`, which every client receives, so they are not hidden from
another client's console (known-issues → accepted limitations).

**Rejected:**
- *Every client carries every player's lines* — a keyed player's request would
  send the others' private limits from their browser, on their key.
- *Only the acting player's lines* — narration is shared; a limit someone else
  at the table set must hold in a scene they are reading.
- *No Private Lines in shared narration* (the old behaviour) — a hard limit the
  main scene ignores is not a hard limit.

---

## Site exploration is oracle-seed-driven, not a delve track (2026-07)

**Decision:** The vault/derelict fix cycle made exploration work through the
existing move + oracle-seed pipeline rather than adding a delve/zone-position
mechanic. `explore_a_waypoint` becomes site-aware: when the crew's current
location is a vault or derelict (`getCurrentSiteKind`), `buildOracleSeeds`
rolls that site's canonical interior tables — vault Interior
Feature/Peril/Opportunity, or the derelict Access Area/Feature/Peril/
Opportunity suite. All 13 previously-dead derelict tables are registered so
they also answer `!oracle` (the per-zone AREA tables when the fiction names a
specific zone). Site status closes a real lifecycle (unexplored → visited →
cleared) via `!clear-site`; discovered sites anchor the ACTIVE SECTOR block
so the narrator can't reinvent them.

**Reason:** Starforged has no delve track — exploration depth is fictional.
Seeding the canonical tables into the move that already means "examine this
place" honours the rules without inventing position state the game doesn't
have.

**Rejected:** a per-site zone-position tracker (no rules basis); a staged
outer/inner description reveal (the narrator paces revelation, and the
waypoint seeds are the live reveal); auto-clearing on the expedition finish
(discovery ≠ fully explored — clearing stays a deliberate GM beat).

## The context packet is retired; narrator context has ONE seam (2026-07)

**Decision:** `assembleContextPacket` is no longer called anywhere in
production. Its packet parameter on `narrateResolution` was never read — a
Loremaster-era conduit orphaned when narration moved to
`buildNarratorSystemPrompt` — so the narrator never saw the packet's
faction landscape, threats, or World Journal lore (FACTION-PACKET-DEAD),
and burn/improve re-narrations silently ABORTED whenever the dead assembly
failed. The load-bearing sections now flow through `buildNarratorExtras`
like every other context: [4d] ACTIVE THREATS (top 4), [4e] FACTION
LANDSCAPE (merged, records canonical), [4f] ESTABLISHED LORE (recent 5,
clipped), gated on the existing `threatsInContext` /
`factionLandscapeInContext` / `loreInContext` settings. `narrateResolution`
keeps its (now null) second parameter for signature stability. The
assembler module is retained for its tests and budgeting reference —
**deleting it needs explicit approval**.

**Reason:** buildNarratorExtras is the single seam (narrator-memory
architecture §1); resurrecting a second assembly path would reintroduce
the drift the seam exists to prevent. The composition-test lesson
(CHAR-PC-BLOCK-STARVED) applies: elaborate builders disconnected from
consumers survive because only the builder is tested.

**Rejected:** wiring the packet back into narrateResolution (two assembly
paths); deleting assembler.js outright (file deletions need explicit
instruction).

**Update (2026-07-07 — issue #271, explicitly approved):** `assembler.js` and
`tests/unit/assembler.test.js` are **deleted**. The global priority-ordered
token budget is declared **obsolete** — narration models run 200K–1M context
and the one genuinely unbounded surface (the scene ledger) is already locally
capped (`maxLedgerTokens`, `narratorPrompt.js`); no whole-prompt budgeter was
ported. `narrateResolution` dropped its never-read `contextPacket` parameter
(the signature-stability retention above is superseded), `ContextPacketSchema`
was deleted with it, and the packet-based Quench batches were rewritten against
the live seam (`buildNarratorExtras` / `buildNarratorSystemPrompt`) — including
the NED permissions matrix and the Section 6.5 surfacing test. Sequencing per
the maintainer: the `!lore` recap injection (#269) and the session-notes stub
(#270 — removed; `sessionState.notes` never had a writer and the pipeline never
passed `sessionState` at all) were resolved out of the assembler first.
*(2026-10: two callers were missed — Burn Momentum / Improve Result
re-narration still passed the dropped slot (`narrate(res, null, campaignState,
{})`), so `narrateResolution` received a null campaignState; fixed, known-issues
RENARRATE-ATTRIBUTION. Move narration's only X-Card gate had lived in the
assembler too; `narrateResolution` now has its own — XCARD-MOVE-NARRATION.)*

## Coverage gate: ratchet + core bar, not a flat 95% (2026-07-07)

**Decision:** `vitest.config.js` coverage now measures everything the unit
suite can structurally reach (all of `src/` minus Quench, `index.js` wiring,
ApplicationV2/DialogV2 render layers, browser Speech, and static help
content) with a two-tier threshold: a **floor** calibrated ~2 pts under
measured actuals (70 lines / 68 branches / 60 functions vs 82.4 / 73.4 / 77.6
at adoption) that fails on regression, and a **95-class core bar** (95 lines /
95 functions / 80 branches) over the pure-logic spine — `schemas.js`,
`resolver.js`, `mischief.js`, `narratorPrompt.js`, `chronicle.js`,
`context/safety.js`, `truths/tables.js` (98.7% lines aggregate at adoption).
Both tiers verified live: the core glob fails the gate at a 99 bar and passes
at 95.

**A flat "95% across the board" was considered and rejected.** Coverage
measures execution, not consumption: the retired assembler carried ~1,400
lines of passing tests (excellent coverage, dead in production), and none of
the 2026-07 audit's ~46 defects — produced-but-dead code, mirror drift,
GM-gating, composition starvation — would have been caught by more line
coverage. Chasing 95% on render layers and wiring would have manufactured
assertion-free execution tests: false confidence, the exact disease the audit
diagnosed. Detection for those families lives in `scripts/deadscan.mjs`, the
reachability rules, the flow docs, and Quench/e2e.

**Recalibration protocol:** when real coverage rises, raise the floor toward
it (keep ~2 pts of headroom) in a dedicated commit. Never lower a threshold to
make a feature land — that is the regression the gate exists to catch.

**Amended 2026-10 (issue #282 item 7):** `src/index.js` is no longer
excluded. The multi-client harness boots it on every simulated client, so its
coverage is now real execution (62% lines at inclusion), not import-only
inflation. It counts toward the floor with no per-file bar; including it
moved the totals from 86.8 / 73.9 / 85.8 to 84.1 / 73.0 / 83.2, still far
above the floor. Logic that deserves a bar moves out of `index.js` into a
module: the chat-command run-on policy now lives in
`src/multiplayer/commandRouting.js`, at 100% and on the core bar. The move
pipeline and the chat-card button wiring are the next candidates. `src/ui/**`
stays excluded: the harness renders chat cards, not ApplicationV2 panels.

## Location background art never shipped its consumer — surface removed (2026-07-07)

**Decision:** the `locationArtSource` setting (a visible config promising
system-vs-OpenRouter location background art) and `resolveLocationArt` (the
ironswornAssets Phase-4 resolver that implemented the kirin/rains/auto
preference) are **removed** (issue #276). Both halves of the feature shipped —
the setting and the resolver — but the third piece, an actual art-choosing
call site (a location Scene or backdrop), never did: the setting was never
read and the resolver never called outside its own tests. A user could set
the option today and nothing would change.

**Reason:** wiring it means building the missing location-backdrop feature,
which is new scope, not cleanup; a `config: true` no-op setting is a standing
user-facing lie. If location background art is wanted later, open a scope
issue — the deleted resolver is one `git log` away.

## Faction stance: the entity record is canonical (2026-07)

**Decision:** a faction's stance lives on the entity record
(`relationship`, the 8-value Starforged vocabulary). The World Journal
entry is the pre-record intelligence layer: every WJ attitude write
(detection `attitudeShift`, `!journal faction`, auto-surface) maps onto the
record via `ATTITUDE_TO_RELATIONSHIP` (hostile→antagonistic,
neutral→apathetic, allied→open_alliance; unknown never overwrites) and
backlinks the record through the WJ entry's `entityId`. Draft-confirm
reconciles at birth (inherits the WJ attitude, seeds the faction oracles —
`seedFactionRecord`, idempotent). The narrator's FACTION LANDSCAPE lists the
four factions most recently in play — records and World Journal factions
ranked together by the later of the record's and the entry's `updatedAt`, a
record winning its shared name, and a record still at "unknown" showing the
stance its World Journal attitude maps to (`mergeFactionLandscape`; issue
#342 Z13, Z60 — "records first" let a campaign's first four records hold the
block for good).

**Rejected:** unifying the two vocabularies (they mean different things —
coarse intelligence vs played stance); retiring the WJ entry on confirm
(it is the encounter/history log); auto-flipping `active` (no dissolution
mechanic exists to drive it).

## Consistency-check dispositions (2026-07)

**Decision:** medium/low-confidence audit results stay telemetry-only —
high confidence is the GM-interrupt bar; the Pacing Telemetry journal's
Consistency Check page is the review surface for the rest. High-confidence
review cards post once per (scene, subject, violated fact) — the in-memory
dedup clears on scene change, so a reload re-arms each reminder at most
once. Review cards raised against pre-burn prose are not retracted on a
momentum-burn supersede (the flagged fact usually still matters
post-upgrade). Revisit any of these on playtest evidence, not speculation.

**Rejected:** a medium-confidence chat surface (GM noise without evidence);
burn-supersede card retraction (machinery without observed need).

## Character identity is established once and propagated everywhere (2026-07)

**Decision:** The character-detail fix cycle completed the pronoun-propagation
cluster (v1.7.10/11 findings E/R) along four rules:

1. **The narrator always sees the full character.** `getActiveCharacter`
   passes the complete `readCharacterSnapshot` (pronouns, callsign,
   biography, stats, impacts, assets, vows, connections) to every narrator
   path; `narratorNotes` is flag-only (the old biography fallback would
   double-render now that biography is its own block line). Never re-narrow
   this seam — `tests/unit/characterDetail.test.js` exercises the live
   composition precisely because the original defect hid in an untested
   narrowing between a correct reader and a correct renderer.
2. **Recorded pronouns are binding, for everyone in the party.** The PARTY
   roster carries `{name, pronouns, callsign}` per member; both perspective
   instructions forbid inferring gender from a name.
3. **Established beats rolled.** An NPC's pronouns are captured where the
   fiction establishes them — the detection pass (sanitised by
   `normalisePronounSet`), the draft card, and the inciting `Vow target:
   <Name> (<pronouns>)` line — and `seedConnectionActor`'s finding-E random
   roll fires ONLY when nothing upstream set a value. The roll stays (an
   ungendered NPC still needs one anchor for portrait/card/audio); it just
   lost precedence over the fiction.
4. **Misgendering is auditable.** The consistency check's RECORDED
   IDENTITIES section carries every PC's and matched NPC's pronouns (kind
   `identity`), because pronouns live outside every ledger tier and were
   otherwise invisible to the audit.

**Rejected:** a PC appearance/description field (no vendor schema home —
biography is the anchor, and it now actually reaches the narrator);
inferring NPC pronouns from names anywhere (the detection prompt explicitly
forbids it — report what the text used or null).

## Narrator context: the ledger actively defends, and every fiction card remembers (2026-07)

**Decision:** The narrator-context fix cycle ("Fix all gaps") hardened the
memory architecture in four directions, all now load-bearing:

1. **Every narrator fiction card carries the flag family.** Vow-swearing
   scenes, all three clock-vignette post sites, and oracle follow-up
   narrations now post `narratorCard`/`narrationText`/`sessionId` like move,
   paced, @scene, inciting, and galley/end-session cards before them. If a
   new card type posts narrator fiction, it joins the family and its
   consumers get audited (rules/narrator-memory.md invariant 1) — "mood
   piece" is not an exemption; recap-worthiness is decided by the reader,
   not by withholding the flags.
2. **Retraction is enforced, not cosmetic.** A bare Strike renders as a
   CORRECTED do-not-re-assert block (never dropped under budget, capped at
   the 5 most recent), `applySidecar` refuses to re-ledger a fact equivalent
   to a retracted one (GM `!truth set` bypasses — GM authority), and the
   consistency check audits prose against retractions. Replace-corrections
   are exempt from the CORRECTED block: the replacement truth stands for
   them.
3. **Truths dedup at the write.** Subject + normalised fact (case,
   whitespace, trailing punctuation) — required identity anchors land once;
   marathon scenes stop growing the prompt with duplicates.
4. **Scenes close when their fiction closes.** End Session ends the scene
   (`session_close`), the 4h re-mint closes a stale scene before minting
   (`session_gap_remint`), and the inciting incident starts a real scene so
   its premise state survives the first move. Scene-scoped facts migrate at
   those boundaries instead of leaking across sessions.

**Rejected:** inference machinery for missing sidecar emissions (invariant 3
still holds — fix instruction wording first); auto-correcting prose on a
consistency-check hit (GM stays the authority); scope-filtering the
CORRECTED block (retractions are rare and must hold even on turns that
don't name the subject). *(Narrowed by issue #345 AA28: an earlier scene's
kept strike of a scene fact is about the place it was struck, so it is
told — and blocks — only there; no other strike is filtered. "Issue #345
audit".)*

## Consistency check defaults on, audits the full ledger block (2026-07)

**Decision:** `factContinuity.consistencyCheck` now defaults **true** and the
Haiku audit compares prose against everything the ledger block holds — scene
frame, binding truths, retracted facts, current state, and ship position
(previously truths+state only, default off). It stays fire-and-forget
(no latency on the narration post), whisper-only (a high-confidence hit
posts the GM review card; nothing auto-corrects), and ~$0.0004/narration.
The frame audit is the §8.3 staleness mitigation the architecture doc
sketched. The unregistered-settings fallback inside `runConsistencyCheck`
stays `false` so unit tests and early init never fire an API call.

**Reason:** it was the only active contradiction defense and it shipped
dark; every playtest drift complaint post-dates a narration the check would
have flagged. Cost is negligible against the narration call it rides.

**Rejected:** auto-retraction on detection; auditing entity cards / world
truths (they are durable context, not scene assertions — false-positive
surface without a correction affordance).

## Raw oracle results are memory, not just chat (2026-07)

**Decision:** `!oracle yes` and `!pay-the-price` outcomes are ledgered into
a small `campaignState.recentOracles` ring (cap 8, session-scoped read) via
a structured `oracleMemory` flag on the result card + a canonical-GM capture
hook — the command itself may run on a player client that cannot write
world settings. Injected two ways: narrator system-prompt section [3b]
(RECENT ORACLE RESULTS, last 5, "the dice established these") and the
assembler's RECENT ORACLES packet section (last 3, replacing the
`oracleResultIds` count that no code ever wrote). Oracle follow-up
narration cards also joined the flag family, so the interpreted prose
lands in the ring alongside the raw answer.

**Rejected:** parsing card HTML on the GM side (flags carry structure);
scene-scoping the ring (oracle answers outlive scenes; the cap bounds it).

## Narrator-context reaffirmations: what stays deliberate (2026-07)

**Decision:** Three audit exposures were reaffirmed rather than changed:

1. **The scene frame applies as an unvalidated full replacement.** The
   idempotence↔staleness trade stands (omitted frame keeps the previous
   one); the broadened consistency check now audits prose against the frame,
   which was the designed mitigation. Cross-validating frame against truths
   at apply time would need entity resolution machinery for marginal gain.
2. **Non-move relevance stays lexical** (invariant 5). Pronoun-only
   references still ride the frame-present union; a Haiku pass per paced
   turn buys little over it and re-opens the hybrid permission-class
   question (§8.2).
3. **World Journal threat/faction transitions ride the salience-gated Haiku
   read.** They write visible journal entries with manual `!journal`
   correction affordances; the lore-contradiction card stays notify-only.
   A confirm-card per transition is GM fatigue for a low-error surface
   (detector tightened in v1.7.28).

**Rejected:** frame validation layer; Haiku relevance for paced/@scene;
per-transition confirmation cards.

## Flow-audit soft spots: what stays deliberate (2026-07)

**Decision:** The soft-spot cleanup that followed the flow audits implemented
every gap where a faithful Starforged mechanic exists (way-out one-click
moves, waypoint match-oracle buttons, expedition recommit (and, since issue
#330 D1, the vow and bond recommits), `!sever`, targeted
`!bond`, the expedition→site link, shared-vow rank sync, the no-reward
fulfilment note, dead-code removal). Four observations were **reaffirmed as
deliberate** rather than changed:

1. **Combat range badges are advisory.** Starforged has no range mechanic —
   close/far is fictional positioning; wiring a roll modifier would invent
   rules. The badge tooltip now says so.
2. **Combat tracks carry no promised reward of their own.** The linked vow's
   promised reward is the payoff carrier (#241 Phase 2 design); per-fight
   rewards would double-pay the same fiction.
3. **Expedition rank is player-re-ranked, not auto-re-inferred.** The rank is
   inferred once at creation (forced interpretations default dangerous) and
   the progress card points at the panel to adjust — re-inferring on later
   marks would fight the player's correction.
4. **Arrival inference degrades to freeText for unknown destinations.** A
   narrator-invented place that isn't yet an entity still renders a position
   line without planet/sector scoping — graceful fallback, not a defect; the
   entity-discovery flow catches the place on its own schedule.

**Rejected:** inventing a range modifier; per-combat reward proposals;
re-ranking expeditions on every mark; blocking position writes on unknown
destinations.

## Legacy XP pays at the tick write, to every player character

**Decision:** `addLegacyTicks` (src/index.js) is the single legacy-tick
entrance and now awards XP itself: 2 XP per newly filled box (1 once the track
is `cleared`, play kit rule 1.12), granted to **every player character**, with
an earned-XP chat card. The award is fire-and-forget (call sites stay
synchronous; failures warn — and, since issue #309 N06, go on the GMs'
payoff card with a Retry for that PC's XP). `!bond`'s formerly inline tick
bump routes through it too.

**Reason:** LEGACY-XP-DEAD (2026-07 flow audit) — legacy ticks accrued but no
XP was ever awarded: the awarding path (`persistResolution.markLegacyProgress`)
required `consequences.progressTrackId`, which no resolver sets, so the whole
legacy → XP → assets economy was disconnected in play. Awarding to all PCs
matches the module's shared-crew legacy model (one `campaignState.legacyTracks`
set for the table, like the shared supply). *(2026-10: removed — see
known-issues AUDIT-DEAD-SURFACE. `markLegacyProgress` and the whole
`progressTrackId` / `progressMarked` persist route were deleted with the other
unreachable `persistResolution` steps; `addLegacyTicks` is the only legacy
path.)* *(2026-10, issue #316 T02: the track clears at its tenth box and
counts its cycles — `moves/legacyTracks.js`; `addLegacyTicks` returns
`{ boxes, xp, cleared }`. See "Issue #316 audit".)* *(Issue #326 D3,
2026-11-03: the XP is no longer written to `system.xp` — a field the
Starforged sheet does not have. The shared track stays canonical and is
written through to every PC's `system.legacies.<track>`, where the sheet's
Legacies tab shows the boxes and derives the XP; a sheet edit flows back.
See "Issue #326 audit" → "The shared legacy tracks are mirrored to every
sheet".)*

**Rejected:**
- *Per-character legacy tracks* (RAW-strict) — a data-model migration far
  beyond the defect; the shared model is an established module decision.
- *Wire `progressTrackId` through the resolvers instead* — every legacy write
  site would need consequence plumbing; paying at the single entrance can't
  be bypassed by a future call site.

## Vow payoffs resolve vowId-first; forsaking completes with a `forsaken` flag

**Decision:** Fulfilment/forsake completion and payoff resolve the target vow
via `resolveVowItemCopies` (src/index.js): name ladder (exact → substring →
sole open vow, mirroring `selectMilestoneVow`), then **every copy collected by
the shared `vowId` flag** (name only as fallback). Forsake Your Vow's new
`forsakeVow` consequence marks all copies `completed` + a `forsaken` module
flag — audit-preserving, nothing deleted — closes the journal twin, and flips
a still-promised reward to `lost`.

*(2026-10 refinement: the sole-open-vow rung is for a name that matches
nothing — it never fires when the name matches a vow that is already
completed (exact or substring), because fulfilling vow A completes A first and
the rung then paid the one other open vow B. Likewise an exact name for a
completed vow skips the substring rung, which otherwise resolved an open vow
whose name contains A's (FULFIL-SUBSTRING-RUNG). After completion the fulfil
payoff collects every PC's copy and prefers the roller's, so a shared vow's
reward reaches the player who fulfilled it — known-issues FULFIL-REWARD-NEVER,
FULFIL-REWARD-FIRST-PC. The rung is kept, not dropped: renamed vows still pay
out.)*

**Reason:** VOW-RENAME-PAYOFF — payoffs matched by exact lowercased name while
creation/sync/rewards key `vowId`, so a renamed vow (or a stale
`linkedVowName` snapshot on a combat track / victory card) rolled hits that
completed nothing and paid nothing. VOW-FORSAKE-COSMETIC — forsaking presented
costs but never cleared the vow.

**Rejected:**
- *Deleting the forsaken item* — destructive; violates the module's
  audit-preserving norm (cf. `!truth strike` retracting, not deleting).
- *Completing without a marker* — mislabels an abandoned vow as achieved.

---

## Progress-move scores come from module data, never the AI

**Decision:** A progress move's score (Take Decisive Action, Fulfill Your Vow,
Forge a Bond, Finish an Expedition) is filled by `enrichProgressTicks`
(`src/moves/statEnrichment.js`) from the live module data — combat/expedition
journal tracks, actor vow **Items** (the live store; journal `vow` tracks are
creation-time mirrors that are never tick-synced), connection records
(`relationshipTicks`). The interpreter is instructed to leave `statValue` and
`progressTicks` at 0 and only name the `moveTarget`; the resolver reads
`statValue` as the tick carrier. `PROGRESS_TICK_SOURCES` is the move→source
map; `overcome_destruction` scores the crew's shared bonds legacy track and
`continue_a_legacy` the legacy track it names (`campaignState.legacyTracks`,
40 once the track has been cleared — issue #330 D6; they were deliberate
no-ops while the module "did not store" legacy tracks, which it has since
issue #326 D3).

**Reason:** Before this, *nothing* filled the tick carrier, so every pipeline
progress roll scored 0 — a guaranteed miss. Take Decisive Action could never
win a fight and the victory card's "Attempt to Fulfill" always failed, while
the consequence wiring above it (milestones, rewards) was fully built and
unreachable. Asking the AI to estimate tick counts was rejected: the model
doesn't reliably know track state, and the module is the source of truth.

**Rejected:**
- *Have the interpreter fill `progressTicks` from prompt context* — the value
  must be exact; a hallucinated count corrupts a core roll.
- *Read ticks inside `resolveMove`* — the resolver is pure and
  dependency-free; enrichment stays a pipeline step like
  `enrichInterpretationStatValue`.

## Enter the Fray's position rides the threshold card

**Decision:** `enter_the_fray`'s outcome position (strong hit → in control,
miss → bad spot) is carried in the combat-threshold card's flags
(`position`/`actorId`) and applied by `createCombatTrackFromThreshold` when the
player commits — via the shared `applyCombatPositionToTrack` (track
`combatState` + actor sheet + combatant badge). The weak-hit choose-one's "You
are in control" maps to a `combat-position` suffer call whose executor writes
an open track, or stashes onto the newest pending threshold card when the
track doesn't exist yet (either click order works). *(Issue #321: the weak
hit's "+2 momentum" option begins the fight in a bad spot through the same
call (U18); the combat tracker's position badge and the Progress Tracks
panel's toggle write through `applyCombatPositionToTrack` too, which writes
the track first and rejects, mirrors untouched, when that write is refused
(U19).)*

**Reason:** The combat track is created only when the player clicks Enter the
Fray, but the `combatPosition` consequence fires at resolution time — before
the track exists — so the opening position was silently discarded (and the
weak-hit choice produced zero writes: its string value fell through the
numeric meter loop, with the card reporting "Applied: no change").

---

## Scope documents live as GitHub issues, not files

**Decision:** Feature scope documents are **GitHub issues**, not `*-scope.md`
files in `docs/`. On 2026-06-24 the 26 existing scope docs were migrated
verbatim into issues #203–#228 — each issue holds the full scope text plus a
table of its implementing commits — and removed from the repo. `scope-index.md`
stays as the dashboard, now mapping each scope to its issue. New feature scopes
are opened as issues; no new `*-scope.md` files are added. See the "Scope
documents are GitHub issues" section in `CLAUDE.md`.

**Reason:** The checked-in scope docs duplicated, and drifted from, the shipped
code — six still read "PLANNED" months after the feature shipped (scene
interrogation, entity-discovery v3, world-journal v2, suffer pipeline, audio,
private channel). Issue state (open / closed-completed / closed-not-planned)
tracks status next to the work, and closing an issue when a feature ships is one
action that can't silently rot the way a prose status line does. Migrating
verbatim (not summarising) preserved the design history in the closed issues.

**Rejected:**
- *Keep the docs and just fix the stale status lines* — rejected; the drift
  recurs every release. Status belongs on the work item, not in prose a
  contributor must remember to update.
- *Delete the scope docs without migrating* — rejected; the design rationale
  (alternatives, phase plans, cost estimates) is worth keeping. The issues hold
  it verbatim.
- *Drop `scope-index.md` too in favour of an issue label* — rejected for now;
  the hand-maintained index gives a single-glance status table and dependency
  graph the raw issue list doesn't, and it is the durable scope→issue map that
  keeps older `docs/…-scope.md §N` references resolvable.

---

## No silent failures

**Decision:** No code path may swallow a failure without leaving a trace. Every
`catch` that returns/continues, every guard that declines to act, and every
"fail-safe" early return logs why:
- **Genuine failures / unexpected conditions** (a parse that failed, a missing
  API key where one was expected, an awaited promise that threw, a lookup that
  found nothing it needed) → `console.warn` / `console.error`.
- **Deliberate "not applicable" no-ops** (a chat message that isn't ours, a
  non-canonical client correctly standing down, a setting that's off) →
  `console.debug`, so they're discoverable when debugging without spamming
  normal play.
- The test is: **any path that was *supposed* to act and didn't must log on the
  client that made that decision.** Pure modules (which take no `console`
  dependency) surface a reason to their caller, and the caller logs.

**Reason:** A playtester rolled Fulfill Your Vow on the native foundry-ironsworn
sheet and got no narration and no trace anywhere (#248 Theme D). The
native-progress-roll bridge could bail at three points — unparseable card,
unclassifiable roll, or `narrateResolution` with no key — and only the last
logged, and it logged on the *GM's* console while the player watched their own.
"It silently did nothing" is indistinguishable from "it worked" and "it
crashed", which turns every playtest report into a guessing game. A breadcrumb
on the deciding client turns "nothing happened" into "here's why".

**Rejected:**
- *Warn on every no-op* — rejected; standing down on the 90% of chat messages
  that aren't progress rolls would bury real warnings. Not-applicable no-ops use
  `console.debug` (off by default); genuine failures use `warn` / `error`.
- *Leave fail-safe returns silent because "it's expected"* — rejected; expected
  by the author is not the same as visible to the playtester. The whole point is
  that the unexpected-in-practice case (a vendor card-shape change, a key on the
  wrong client) reads as expected-and-silent today.

---

## `.claude/` and local tooling dirs are never added to `.gitignore` or test config

**Decision:** The `.claude/` directory — and any other directory created by the
Claude Code harness or its worktree isolation — is left untracked by convention
and is **not** listed in `.gitignore`, the `vitest.config.js` `exclude`, or any
other repo/build config. More generally, repo/build/tooling config (`.gitignore`,
`vitest.config.js`, ESLint config, `package.json` scripts, CI workflows) is
edited only when that edit is itself the requested task, never bundled into an
unrelated feature commit. See the matching bullets under "Never do without
explicit instruction" and the pre-commit scope check in `CLAUDE.md`.

**Reason:** A clocks/vignettes feature commit silently carried two unprompted
changes — a `chore: ignore .claude/ worktree directory` commit adding `.claude/`
to `.gitignore`, and a `vitest.config.js` hunk adding `.claude/**` to the test
`exclude`. Both had to be reverted (rebase-drop the chore commit, strip the
config hunk, force-push). Git already leaves untracked dirs out of a feature
diff, so the ignore entries bought nothing and only added unreviewed config
drift. Keeping harness/worktree dirs out of committed config means the repo never
has to care how any one contributor's tooling lays out its working directory.

**Rejected:**
- *Add `.claude/` to `.gitignore` so it never shows up in `git status`* —
  rejected; it is harness/worktree-managed and ephemeral, contributors' layouts
  differ, and committing one contributor's ignore preference is config drift the
  repo shouldn't carry. A personal, local-only ignore belongs in
  `.git/info/exclude`.
- *Let incidental config tidy-ups ride along inside feature commits* — rejected;
  it buries reviewable config changes inside an unrelated diff. Config changes
  get their own approval and their own commit.

---

## The Roll button reflects the narrator's prose, not the classifier's nomination

**Decision:** On a paced-narrative card, the move wired to the Roll button (its
label *and* the `suggestedMove` flag the click forces) is reconciled against the
move the narrator names in its closing italic hint —
`reconcileSuggestedMove(text, classifierMove)` in `src/narration/narrator.js`.
When the hint names a recognised move, it wins; the pacing classifier's
nomination is only the fallback (no hint, or the hint names no recognised move).

**Reason:** The two were computed independently and could diverge (finding J).
The classifier picks `suggestedMove` at pipeline entry, *before* the narrator
runs; the narrator is then asked to write a hint about it but has explicit
creative latitude to invite a different move. The player acts on the prose they
read, so the prose is the source of truth — and because the button re-posts with
`forcedMoveId: suggestedMove`, reconciling the flag (not just the label) means
the *rolled* move matches too. Only the final italic span is scanned, so
single-word move names in the prose body cannot false-match. *(Issue #321: the
classifier's `suggestedMove` is always a MOVES key or null — `toMoveId` maps a
display name, so the button no longer fails with "Unknown move" (U45); and the
forced move rolls the stat its narration fits, read by a stat-only
interpretation, not the move's first listed stat (`enrichForcedMoveStat`, U04).)*
*(Issue #325 W36: when the hint names several move-shaped words, the move it
invites is the one written as a move — capitalised, and not only because it
opens the sentence — else the last one named; the longest name used to win, so
"before the battle could be a Heal" rolled Battle. And the hint's move passes
the same finding-G guard as the nomination: a social move against a fellow PC
is never the button, and the guarded nomination stands.)*

**Rejected:**
- *Make the classifier authoritative and forbid the narrator from deviating* —
  rejected; the narrator sees the assembled scene the classifier never did, so
  its choice is usually the better one. Constraining it would trade a cosmetic
  mismatch for worse move suggestions.
- *Suppress the button whenever the prose names no recognised move* — rejected
  as scope creep beyond finding J; the narrator may invite a move via paraphrase
  we don't lexically match, and dropping the button there would lose a valid
  affordance. Keeping the classifier fallback is the safe default.

---

## Combat cards carry move buttons: TDA on blow-by-blow cards, Battle only at fight start

**Decision:** Two chat-card affordances, both built on the existing forced-move
bridge (`flags[MODULE].forcedMoveId` + `bypassPacing` → `buildForcedInterpretation`,
the same path as the NWMA "Roll <move>" button and the token-drag Set a Course):

1. **Take Decisive Action button** appears on the result cards of the four
   blow-by-blow combat moves only — `TDA_OFFER_MOVES = {strike, clash,
   gain_ground, react_under_fire}` in `src/index.js`. Deliberately **not** on
   Enter the Fray (the fight just started — zero progress, so a TDA roll is
   almost always a trap), nor on Take Decisive Action / Face Defeat / Battle
   (the fight is already ending). Posting still routes through
   `confirmInterpretation`, so it is never fired silently.
2. **Battle button** appears on the Enter the Fray combat-track card **only when
   the track is freshly created** (`created === true`), never on a resumed
   track. Battle replaces the whole blow-by-blow minigame with a single roll;
   once progress is on the track the player has committed to the track, so the
   bypass is offered only at the moment the objective is established (the
   reporter's framing: "when establishing a combat progress meter and objective,
   there should be a separate option to battle instead"). `battle`'s resolver
   already sets `endCombat` on every outcome (`resolver.test.js`), so clicking it
   cleanly completes the track Enter the Fray just opened — no orphan track.

The two render handlers (`wireTakeDecisiveActionButton`,
`wireCombatTrackCardButtons`) are exported from `src/index.js` so Quench can
drive them with a synthetic message + detached root (same approach as the audio
card handlers); behaviour is covered by the `combatCardButtons` Quench batch.

**Rejected:**
- *Show the TDA button on every combat card (incl. Enter the Fray)* — rejected;
  it would invite a 0-progress TDA the instant a fight starts.
- *Offer Battle on resumed/in-progress tracks too* — rejected; Battle discards
  the track's accumulated progress, so offering it mid-fight is a trap and
  contradicts the "when establishing" framing.
- *Open a free-text dialog so the player narrates the TDA/Battle* — rejected as
  scope creep; the canned narration + the existing confirm dialog are enough,
  and match how the NWMA button already re-posts.

---

## The interpreter is fed the combat position and forced to a position-legal move

**Decision:** When a single combat track is active, `getActiveCombatPosition()`
(`src/ui/progressTracks.js`) is resolved once at the top of the chat pipeline
(`src/index.js`) and passed to `interpretMove(... { combatPosition })`. The
interpreter applies it two ways:

1. **Soft steer** — `buildCombatPositionDirective(position)` adds a `COMBAT
   POSITION` block to the *user* message (the cached system prompt stays
   position-agnostic) naming the moves available for the position and forbidding
   the others.
2. **Hard guarantee** — `constrainMoveToPosition(moveId, position)` in
   `parseInterpretation` deterministically remaps a wrong-position
   attack/maneuver to its same-position counterpart via `POSITION_MOVE_REMAP`:
   in control ⇒ Clash→Strike, React Under Fire→Gain Ground; in a bad spot ⇒
   Strike→Clash, Gain Ground→React Under Fire. The same value is reused for the
   Take Decisive Action bad-spot downgrade (it was already fetched only for TDA
   before — now fetched once and shared).

`combatPosition` is `null` out of combat *and* when there are 0 or multiple
active combat tracks, so behaviour is unchanged in every non-combat path.

**Reason:** the interpreter knew the *concept* of position (move descriptions +
interpretation rule 1) but was never told the *current* position, so it could
return Strike while the character was in a bad spot — a move the rules don't
allow there. Stat options are identical within each remap pair (`schemas.js`:
Strike/Clash `[iron,edge]`; Gain Ground/React Under Fire
`[edge,heart,iron,shadow,wits]`), so the model's chosen stat survives the remap
untouched.

**Rejected:**
- *Prompt steering alone* — the model can still ignore the directive; the
  deterministic remap is what makes the result actually legal.
- *Reject/error on a wrong-position move* — remapping preserves intent (an
  attack stays an attack, just the correct variant) and keeps the pipeline
  flowing; the confirm dialog shows the move and stat (with any ability's
  stat swap), and its cancel (once "Re-interpret", now "Cancel — re-word")
  cancels the move so the player can re-word it (issue #321 U04 — it offers
  no override of the move); the cancel is told and hands a card's button
  back (see "A move the pipeline does not roll is told, and its card handed
  back").
- *Force every move to be a combat move while in combat* — rejected; non-combat
  moves (Ask the Oracle, Face Danger for the environment, etc.) remain valid
  mid-fight, so only the four position-locked combat moves are remapped.

---

## A title in an NPC name is its role; don't roll a contradictory one

**Decision (finding D):** `seedConnectionActor` resolves an NPC's Role with the
precedence *explicit role → title parsed from the name
(`roleTitleFromName`) → Character Role oracle*. A leading honorific that doubles
as a role (Administrator, Captain, Doctor/Dr, Councilor, Governor, …) is used
verbatim; the oracle only rolls when the name carries no such title.

**Reason:** a vow target created as "Administrator Lyssa Chen" then rolled
ROLE = "Shipwright", so the card contradicted its own name. The name is the
authored, load-bearing fact; the oracle is the fallback for when we have nothing.

**Rejected:** *blank the role on conflict* — leaves an obviously-incomplete
card; using the title is strictly more informative. *Strip the title from the
name instead* — the title is part of how the players refer to the NPC; keep it.

---

## The narrator and entity detector are player-character aware

**Decision:** Two narrator-adjacent paths now consult the player-character
roster (`getPlayerActors()`, which excludes entityType-flagged NPC cards):

- **Entity detection (finding F):** `collectEstablishedEntityNames`
  (`src/entities/entityExtractor.js`) lists PC names as ESTABLISHED in the
  detection prompt, so the model never proposes a fellow PC as a new
  Connection. This is *in addition to* the routing gate `entityExistsAnyType`,
  which already checked PC names but only by **exact** normalized match — and so
  missed first-name mentions ("Kylar" vs the actor "Kylar Nazari"). Telling the
  model upfront resolves the variant the exact gate cannot.
- **Move suggestion (finding G):** `narratePacedInput` drops a *social* move
  nomination (`compel`, `develop_your_relationship`, `test_your_relationship`)
  when the player's input names a fellow PC. Inter-PC tension is roleplay, not
  a roll. Combat moves are deliberately **not** suppressed — PvP via
  Clash/Strike is rules-valid.

**Reason:** in multiplayer with two PCs, both paths misfired — the detector
re-proposed the co-op partner as an NPC, and the narrator offered "Roll Compel"
against a fellow player. Both stem from the same root: narrator-side logic that
didn't distinguish a player character from an NPC.

**Rejected:**
- *Strengthen the exact gate to fuzzy/substring-match PC names* (for F) —
  rejected as the primary fix: substring matching risks suppressing a
  legitimate NPC who happens to share a first name with a PC. Listing PCs in the
  prompt lets the model disambiguate from context instead.
- *Suppress all interaction-class moves against a PC* (for G) — rejected;
  combat between PCs is permitted by the rules, so only the social/relationship
  moves are gated.

---

## Narrator context is assembled in one place; every mode gets the same packet

**Decision:** All narrator calls build their system-prompt context through a
single function, `buildNarratorExtras(mode, campaignState, opts)`
(`src/narration/narrator.js`). The seven call sites (move resolution, paced,
`@scene`, oracle follow-up, session vignette, inciting incident, campaign recap)
no longer hand-assemble their own `extras`. The context packet is **uniform
across modes**; the only per-mode variation is (a) the role description (the
mode's job) and (b) data that physically only exists after a move — the oracle
seeds and the dynamically-classified permission class.

The **creative-latitude permission block is uniform too**: `move_resolution`'s
class is resolved dynamically from the move outcome and passed in; every other
mode falls back to a per-mode default (`DEFAULT_PERMISSION_CLASS_BY_MODE` in
`narratorPrompt.js` — paced→interaction, scene/oracle/vignette→embellishment,
inciting→discovery). The permission-block opening lines were reworded to stop
assuming a move happened ("This turn…" not "This move…") since they now render
outside the move path.

**Reason:** Before this, context reached modes inconsistently — campaign truths
were move-only, entity cards reached three paths, the party roster three, and
the recap call passed *no* extras (so it silently used the move-resolution role
and got no sector/location/character). Adding any new context meant editing up
to seven call sites and risking another asymmetry. One assembly point makes "add
context to the narrator" a one-line change that reaches every path.

**Rejected:**
- *Keep latitude in role descriptions for non-move modes* (no permission block
  off the move path) — considered, but it leaves "what may the narrator invent"
  living in two mechanisms that can drift. A single uniform permission class is
  the one source of truth; role descriptions were trimmed of the now-duplicated
  latitude language (and the inciting role's "do not invent proper nouns" was
  reconciled with the discovery block's reuse-first rule).
- *Make `campaign_recap` a full prose mode* — it is a meta mode: its output is
  used verbatim and never parsed, so it must NOT receive the sidecar instruction
  (a stray JSON block would leak into the recap) nor audio markup nor a latitude
  block. `META_MODES` gates all three.

**Trade-off accepted:** non-move modes now run a (cheap, API-free) lexical
relevance pass and carry a permission block + campaign-truths digest they did
not before — a few hundred input tokens per call, far below any context-window
concern, in exchange for uniformity and the recap/oracle/vignette gaining
context they were missing.

## Reuse before you invent — no throwaway characters

**Decision:** When the fiction needs a character to fill a functional role (an
official, a vendor, a pilot, a witness, a voice on the comm), the narrator must
first try an established character — the active-sector NPC roster, a player
character, or an entity already in the scene — and introduce a brand-new named
character **only when none can plausibly fill the role**. Any genuinely new
character is scoped to the **current sector**, consistent with its authority and
troubles, with enough substance to recur. This is enforced two ways: a CAST
DISCIPLINE directive in the active-sector block (`formatActiveSector`, every
prose path, even when the roster is empty) and a reuse-first rule in the
DISCOVERY permission block (`narratorPrompt.js`).

**Reason:** v1.7.12 playtest drift (findings D/F and the general O case): the
narrator minted one-off named NPCs to fill momentary roles — and, worse,
invented officials for settlements whose Authority is "lawless" — accumulating
contradictory throwaways that never recurred and had no entity home. Anchoring
new cast to the established roster and the current sector keeps the world small,
consistent, and recurring.

**Rejected:** *Forbid new named NPCs off the discovery path entirely* — too
strict; the discovery move (e.g. `make_a_connection`) legitimately introduces
people. The rule is reuse-*first*, not reuse-only.

## Move-concurrency lock covers narration + persistence, not post-roll prompts

**Decision:** The `campaignState.pendingMove` lock (the one-move-at-a-time guard
in the `createChatMessage` pipeline, `src/index.js`) is released on the success
path **before** the interactive consequence-rider prompt (`promptRiders`,
`src/moves/riderDialog.js`), through the `releasePendingMoveLock()` helper. The
pipeline's `finally` re-releases idempotently for the throw / cancelled-confirm
paths.

**Reason:** The lock exists to stop two pipelines racing on `campaignState`
writes and posting duplicate narration. Both of those — `persistResolution` and
the narration call — are finished before the rider step runs. v1.7.12 added
`applyMoveConsequenceRiders` *inside* the locked region; its GM dialog held the
world-scoped lock open while waiting for input, so a missed or unanswered popup
blocked every other player with "a move is already being resolved", recoverable
only by a reload (which fires the `ready`-hook stale-lock reset). This bricked
the v1.7.12 multiplayer playtest (known-issues PLAYTEST-1712 M/N); v1.7.11 had
no post-roll dialog and never wedged.

**Rejected:**
- *Timeout / auto-dismiss the rider dialog* — silently skipping a GM decision
  contradicts the consequence-riders scope doc's "never apply a guess, surface
  what you can't resolve" intent, and is poor UX.
- *Keep the lock across the prompt with a watchdog* — papers over the real
  issue: an interactive prompt must never hold a cross-client concurrency lock.

**Trade-off accepted:** after the early release a second move can begin while the
GM is still resolving the previous move's rider prompt. The rider application
writes actor meters / progress (not the narration path the lock guards) and
re-reads fresh state, so the residual race is narrow and strictly better than
wedging the session. Pre-roll dialogs (`confirmInterpretation`,
`ClarificationDialog`) still hold the lock by design — they are the move's own
expected confirm step, at the start, where a cancel releases the lock immediately.

**Update (issue #315 S01):** the `finally` re-releases only when this move's
own release has not landed (`lockReleased`) — once it has, the lock may be
a later move's, which the second release cleared. `releasePendingMoveLock`
returns whether the lock is free; a refused early release is still retried.

**Update (issue #347 D1):** the record above called `ClarificationDialog` a
pre-roll dialog; it was not. It now is — see the next entry, on "Who are
you interacting with?".

## "Who are you interacting with?" is asked before the roll

**Decision (issue #347 D1, option A; maintainer):** the clarification prompt
a hybrid move opens when its line implies someone it does not name ("I slip
past him") is asked in `rollMove` before the dice — after the "not rolled"
guards, before any add is claimed or die rolled. The line's relevance is read
there with the outcome unknown, so a hybrid line naming nobody is classified
(one Haiku call) on every such move, a miss included; the classification is
kept and the read after the roll uses it (`resolveRelevance`'s
`classificationCache`), so a hit makes one call, as before. The GM's pick
stands whatever the outcome: "Someone new" on a miss is narrated as a
discovery, a picked connection as an interaction. Closing the prompt is "No
specific entity", and the move goes on. Nothing waits on a prompt after the
roll.

**Reason:** the prompt was awaited after `resolveMove`, `applyOutcomeEffects`
and the Pay the Price card, with the move lock held and no result card,
narration or record until it was answered — every other move at the table
was refused meanwhile, the v1.7.12 shape, and a reload left the move
half-applied (issue #347 AB14). The lock record above accepts a dialog that
holds the lock only at the move's start, where nothing has been applied;
asked there, an unanswered prompt holds the table as the move's own confirm
dialog does, and nothing is half-done.

**Rejected:** (B) keeping it after the roll with a timeout that answers "No
specific entity" — the rider-prompt record above rejected a watchdog on a
held lock; (C) reaffirming the post-roll hold and correcting the record.

**Trade-off accepted:** a hybrid line that names nobody costs one Haiku call
on a miss too, and the GM can be asked about a move that then misses.

**Files:** `src/moves/movePipeline.js` (`rollMove`),
`src/context/relevanceResolver.js` (`classificationCache`, a `null`
outcome). Test: `tests/unit/clarificationAskedBeforeRoll.test.js`.

**Files:** `src/index.js` (`releasePendingMoveLock`, the release sites in the
pipeline), `src/moves/riderDialog.js`. Tests: `tests/unit/pipeline.test.js`,
`tests/unit/assetEffects.test.js`.

---

## Chat command prefix: `!` not `/`

**Decision:** All module commands use `!` prefix (`!x`, `!recap`, `!journal`, `!sector`).

**Reason:** Foundry v13 validates all `/`-prefixed chat messages against `MESSAGE_PATTERNS`
before `createChatMessage` fires. Any unrecognised `/word` matches the invalid pattern
`/^(\/\S+)/` and is rejected with an error — the message is never created and the
module hook never sees it. Native Foundry commands (`/roll`, `/ooc`, `/whisper`, etc.)
still use `/`; module commands must not conflict with this validation.

**What changed:** `registerXCardHook()` checks for `!x`. `isRecapCommand()` checks for
`!recap`. Regexes in `registerChatHook()` updated to `!recap`. `isPlayerNarration()`
excludes messages starting with `!`. All user-facing help text updated.

---

## Testing framework: Vitest (not Jest)

**Decision:** Replace Jest with Vitest.

**Reason:** Jest requires CommonJS-compatible transforms for ESM modules. The module
uses native ES modules throughout (`type: "module"` in package.json). Vitest handles
ESM natively without babel or transform configuration.

**What changed:** `jest.config.js` deleted, `vitest.config.js` added, `tests/setup.js`
rewritten with `global.*` assignments (no Jest globals shim), all test files updated
to import `describe, it, expect, vi` from `vitest` explicitly. `globals: true` in
vitest config makes Jest-style implicit globals available for older test files.

---

## Foundry version: v13 target (not v12)

**Decision:** Write for Foundry v13 with v12 backward compat where trivial.

**What this affects:**

- **ApplicationV2** — all UI panels use `foundry.applications.api.ApplicationV2`.
  v1 Application is deprecated in v13, removed in v16.
- **jQuery removed** — Foundry v13 no longer provides jQuery globally. All DOM
  manipulation uses the standard DOM API (`querySelector`, `createElement`, etc.).
- **`getSceneControlButtons` hook** — in v12, `controls` is an Array. In v13 it is
  an Object keyed by group name. Handler uses `Array.isArray(controls)` check.
- **`ChatMessage.type`** — v13 removed `"other"` as a valid type. Use no type field
  (defaults to `"base"`) or string literals `"ooc"`, `"roll"`, `"whisper"`.
- **`message.author`** — the correct property in both v12 and v13. `message.user`
  was the old name; accessing it in v13 logs a deprecation warning.
- **`CONST.CHAT_MESSAGE_TYPES`** — restructured in v13. All type checks use string
  literals instead.

---

## CORS strategy: direct browser fetch for everything

**Decision:** All external API calls go directly from the Foundry renderer
to the upstream provider. There is no proxy, no relay, and no environment
branching. The same code runs on Foundry desktop and on The Forge.

**Anthropic — direct browser fetch.** Anthropic supports browser CORS when
the request carries `anthropic-dangerous-direct-browser-access: true`. The
Foundry renderer (Electron on desktop, browser on The Forge) is just a
browser, so direct `fetch` to `api.anthropic.com` works on every platform.
`apiPost()` in `src/api-proxy.js` injects the header centrally so every
Anthropic caller gets it automatically.

**Image generation — direct browser fetch via OpenRouter.** OpenAI does not
allow browser CORS for `images/generations`, but OpenRouter does — its
`chat/completions` endpoint sends `Access-Control-Allow-Origin` and accepts
`modalities: ["image"]` for image generation. The user supplies their own
OpenRouter API key (`openRouterApiKey`) and the model id is configurable
via `openRouterImageModel` (default `black-forest-labs/flux.2-pro`). The
helper `src/art/openRouterImage.js` handles the request and decodes the
inline base64 response; both `src/art/generator.js` (entity portraits) and
`src/sectors/sectorArt.js` (sector backgrounds) call it directly.

**No local proxy.** Earlier versions of this module shipped a Node proxy at
`proxy/claude-proxy.mjs` (started with `npm run proxy`) to bypass desktop
Foundry's CORS enforcement before Anthropic's browser opt-in existed. That
proxy has been removed; the same direct-fetch transport now works on both
desktop and Forge.

**Earlier rescinded claim.** A very early version of this doc claimed The
Forge exposed a server-side HTTP relay via `ForgeAPI.call("proxy", …)`.
Inspecting the public Forge module source (`ForgeVTT/fvtt-module-forge-vtt`,
`ForgeAPI.mjs`) showed `ForgeAPI.call(verb, …)` simply appends `verb` to
`https://forge-vtt.com/api/`; `/api/proxy` is not a real Forge endpoint.
The Forge branch in `api-proxy.js` was therefore non-functional and surfaced
as failing Quench live-API tests, which led to the direct-CORS architecture
in use today.

**Reference precedent:** The `loremaster-foundry` module makes Anthropic
requests with the same direct-CORS header from the same Foundry renderer
context (`scripts/api-client.mjs`, lines 41–50).

**Rejected:** Foundry socket relay (player → GM client → API). Unreliable in
single-browser sessions where accounts share a socket connection. Also adds
account-dependency (GM must be connected) which breaks headless/automated use.
*(2026-10: still true of the transport — every call is a direct browser fetch.
The GM relay now decides *which* client makes some calls (oracle follow-ups,
`RUN_ON.CLAUDE` commands), always falling back to the author's own key when no
keyed GM is connected — see "Claude calls run where a key lives, exactly
once".)*

---

## Narration: direct Claude API (not Loremaster)

**Decision:** Remove Loremaster dependency. Implement narration directly via Claude.

**Reason:** Loremaster only responds to messages sent by the GM account. Player
clients cannot trigger narration without a socket relay, which is unreliable in
single-browser sessions and adds account-dependency for multiplayer. Additionally:
no control over narrative style, voice, or prompt; Loremaster uses v1 Application
framework (deprecated in v13); dependency on Patreon-gated external service.

**What replaced it:** `src/narration/narrator.js` + `src/narration/narratorPrompt.js`.
Direct Claude API call via `api-proxy.js`. Configurable model (Haiku/Sonnet),
perspective, tone, length, and custom instructions per campaign. Narration runs
on whichever client triggered the move — no GM dependency. *(Superseded in
part: the move pipeline runs only on the canonical GM (`gmGate.js`, single
emitter), and since 2026-10 other Claude calls follow "Claude calls run where a
key lives, exactly once" — the keyed canonical GM when one is active, else the
author's own key.)*

**Files removed:** `src/loremaster.js`. Loremaster settings removed from
`settingsPanel.js`. Socket relay removed from `index.js`.

---

## Mischief dial naming: `normalizeDial()` bridge

**Decision:** `settingsPanel.js` stores `"lawful"/"balanced"/"chaotic"`.
`mischief.js` uses `"serious"/"balanced"/"chaotic"` internally. `normalizeDial()`
maps `"lawful"` → `"serious"` at all three consumption points.

**Reason:** The two files were written independently with different assumptions about
the dial value names. Rather than changing one file's naming convention (which would
require touching all tests and UI labels), a bridge function was added.

**Where it lives:** Top of `src/moves/mischief.js`. Called at the start of
`buildMischiefFraming()`, `shouldApplyMischief()`, and `buildMischiefAside()`.
*(2026-10: `shouldApplyMischief` is removed — it had no production caller;
`buildMischiefFraming` already gives the model the dial.)*

---

## Safety config storage: sync bridge

**Decision:** `settingsPanel.js` writes Lines/Veils to `game.settings`. The assembler
reads from `campaignState.safety`. `syncSafetyToCampaignState()` bridges them.

**Reason:** The two systems were written independently. `game.settings` is the natural
storage for UI-managed configuration. `campaignState` is the natural source of truth
for the context assembler. Rather than refactor one to use the other's storage,
a sync function runs on every write and on the `ready` hook.

**Private Lines:** Stored client-scoped in `game.settings`. In `campaignState.safety.
privateLines`, they are stored as `[{ playerId, lines }]` objects so each player's
Lines are preserved when any one player's client syncs.

*(2026-10: the assembler is gone — the narrator reads `campaignState.safety`
through `formatSafetyContext`. A player's client can't write campaignState, so it
relays its Private Lines to the canonical GM (`safety.syncPrivateLines`, keyed on
the relay requester) and re-sends them when the GM's relay announces it is ready —
see "Player-invoked world writes go through the GM relay". Shared narration
carries them too — every player's on a GM's client, the building player's own
on a player's — see "Private Lines in shared narration".)*

---

## Progress tracks: single dedicated journal

**Decision:** All progress tracks stored in ONE JournalEntry named "Starforged
Progress Tracks", as a flag directly on the JournalEntry (not on a page).
*(Since issue #345 AA62 the journal is found by that `tracks` flag; the name
only finds — and is given to — a journal no track was saved to yet, so a GM
may rename it.)*

**Confirmed storage (from live testing and progressTracks.js source):**
```js
// Write
await journal.setFlag("starforged-companion", "tracks", tracksArray);

// Read
const tracks = journal.getFlag("starforged-companion", "tracks") ?? [];
```

**Not:** `journal.pages.contents[0].getFlag(...)` — the journal has no pages.
This distinction matters: JournalEntry flags and JournalEntryPage flags are
completely separate. The tracks journal creates no pages.

**Who writes (issue #321).** The journal is created `ownership: NONE` for
players, so every Progress Tracks panel edit — any user's — is written by the
canonical GM (gmRelay `progressTrack.edit`, validated per `op`), and reading
the tracks never creates the journal; only a write does (U05 — a player's
click was refused and did nothing). Every track write on a client runs one at
a time through `writeTracks`, each on a fresh read once the previous write has
landed: the array is saved whole, and two writes that read during each other's
round trip lost one change (U57).

**Reason:** Initially designed with per-track journal entries. Changed because
individual journal entries created UI clutter and made bulk operations require
scanning the entire journal collection. Single journal with a flag array is
simpler and faster.

**Impact:** `assembler.js` `buildProgressTracksSection()` must call
`journal.getFlag(MODULE_ID, "tracks")` directly — NOT read from a page.
`campaignState.progressTrackIds` is unused for this purpose. *(2026-10:
removed — `progressTrackIds` had no writer and was deleted from
`CampaignStateSchema`; the move interpreter, its last reader, now reads the
journal's tracks and the vow Items — known-issues INTERP-TRACKS-BLIND. The
assembler itself was deleted in 2026-07.)*

---

## Portrait generation: generate once, one regeneration, then locked

**Decision:** Portraits follow a three-state lifecycle: none → unlocked → locked.
One regeneration is permitted. After that the portrait is permanently locked.

**Reason:** Art generation is expensive and the campaign wants visual consistency.
Locking after regeneration prevents iterating endlessly on a portrait and ensures
entities have a stable visual identity across sessions.

**State stored on:** `ArtAsset.regenerationUsed` (boolean) and `ArtAsset.locked`
(boolean). The superseded asset gets `ArtAsset.superseded = true` and is retained
for the session log.

**Who generates (issue #321).** A portrait is generated on a GM's client only:
`generatePortrait` / `regeneratePortrait` return null elsewhere before anything is
billed (`canKeepPortrait`), and the Entities panel shows its Generate / Regenerate
buttons to GMs only (U33). Storing, linking and attaching a portrait are GM writes,
so a player's click paid for an image the store then refused. A GM relay was
rejected: the OpenRouter key lives in the GM's browser, a player's relayed click
would spend the GM's art budget and could burn the one regeneration, and a
fire-and-forget relay to a keyless GM fails silently. One portrait per new NPC
card (U29): with Auto-Seed NPC on, the `createActor` seed hook owns it (drawn
from the creator's `portraitSourceDescription`) and the creator skips it; with it
off, the creator generates it — both used to, billing OpenRouter twice.

**Update (issue #347 AB01): the creator starts the portrait and does not wait
for it.** A Make a Connection hit's capture runs inside its narration call,
inside the table's move lock, and waited on the image, its download and its
upload before the bond, the move's record and the lock's release — minutes,
and for good behind a stalled upload. `postCreationEnrichment` now starts
`generatePortrait` and returns, and the capture starts it after the bond; the
draft Confirm and the inciting vow's target share the function. A portrait
that finishes late is safe: `generatePortrait` stores nothing for an entity
deleted meanwhile, keeps one linked meanwhile, and makes one image at a time
per entity.

---

## `foundry-shim.js`: deleted

**Decision:** `src/foundry-shim.js` was deleted. Entity files had their import
statements removed via `scripts/remove-shim-imports.js`.

**Reason:** The shim was created to make Foundry globals available in Jest tests.
Switching to Vitest with `tests/setup.js` providing stubs via `global.*` assignments
made the shim unnecessary. The shim also caused 404 errors in the Foundry renderer
when module files tried to import it at runtime.

---

## CI release: update `module.json` before building zip

**Decision:** The CI release job updates `module.json` (version, download URL,
manifest URL) BEFORE building the zip.

**Reason:** The zip was originally built first, then `module.json` was updated as a
separate step. This meant the zip contained an old `module.json` with empty download
and manifest URLs. Foundry reads the manifest from inside the installed zip to check
for updates — an empty manifest URL means Foundry can never find an update. Swapping
the order fixed both the update detection and the version display.

---

## Claude API model selection

**Interpretation (move identification):** `claude-haiku-4-5-20251001` — fast, cheap,
structured JSON output. System prompt cached with `cache_control: ephemeral`.
Prompt caching makes interpretation nearly free per call.

**Narration:** `claude-sonnet-4-5-20250929` default, `claude-haiku-4-5-20251001`
available. Sonnet produces noticeably richer prose. System prompt cached. Cost per
session at Sonnet: ~$0.05. Configurable per campaign in module settings.

**Why not Opus:** Overkill for both tasks. Haiku handles structured output well.
Sonnet handles atmospheric prose well. Opus is for complex reasoning tasks neither
of these require.

---

## Sector background art storage: worlds/{worldId}/scenes/

**Decision:** Sector background images are uploaded to `worlds/{worldId}/scenes/`
using `foundry.applications.apps.FilePicker.implementation.upload()`. The path
is constructed at upload time from `game.world.id`.

**Reason:** The previous path (`modules/starforged-companion/art/`) lives inside
the module folder. Foundry's module installer wipes that folder on every module
update or reinstall, destroying all generated backgrounds. The world's own
`worlds/{worldId}/scenes/` directory is created by Foundry when the world is
created, persists across module updates and reinstalls, and is included in
Foundry's world export/backup. No custom folder needs to be created.

**Side-effects:**
- Foundry no longer shows the "unsafe module folder" warning for uploaded art.
- Sector backgrounds are backed up with the world via Foundry's world export.
- Entity portraits are unaffected — they continue to use base64 flag storage.

**FilePicker namespace:** `foundry.applications.apps.FilePicker.implementation`
(the v13 non-deprecated form). The bare global `FilePicker` is deprecated in v13.

---

## Narrator tone and perspective

**Tone: wry** — knowing and slightly sardonic, aware of consequence without
wallowing in it. The narrator has seen this before. It notices the irony. It
does not editorialize, but it does not pretend not to notice. This is the
default and the recommended setting for Ironsworn: Starforged, which has an
existing tradition of spare, consequential prose with occasional dark wit.

**Perspective: auto** — second person ("you") for solo campaigns, third person
(character names) for multiplayer. Resolved at narration time from the count of
active non-GM users — and, since issue #342 Z40, third person whenever two or
more characters act in the one narration (a Batch Mode round's CHARACTER
blocks: a GM's PC acting beside one player's). Can be overridden to a fixed
value per campaign.

**Why auto rather than a fixed default:** Second person creates intimacy in solo
play — the narrator is addressing the player directly, which suits the journaling
nature of Ironsworn solo. Third person is more natural for multiplayer where
multiple characters are present and "you" becomes ambiguous.

**Both are configurable** in the Narrator tab of module settings. The auto
logic lives in `resolveNarrationPerspective()` in `src/narration/narratorPrompt.js`.

---

## Auto-capture salience gate

**Decision:** The combined detection pass and the chronicle writer rate every
candidate beat on a five-tier salience scale (`trivial` < `scene` < `notable` <
`significant` < `defining`), and each capture channel — World Journal Lore,
World Journal Threats, and the character Chronicle — drops anything below its
own configurable floor. Floors default conservatively to `significant`. The
shared logic lives in `src/world/salience.js`; the gate sits in
`routeWorldJournalResults` (lore/threats) and `writeChronicleEntry` (chronicle).

**Reason:** v1.6.1 playtest (findings F15 / F17 / F20 / F21) showed auto-capture
was over-eager — transient scene beats (a sensor blip, scorch marks, an airlock
cycling) became permanent Lore pages, scene-level complications became world
Threats, and the Chronicle filled with moment-to-moment minutiae. Salience is
distinct from the existing detector `confidence` field (how sure the model is a
thing exists) — it measures how *durable* the thing is — so it is a new field,
not an overload of `confidence`.

**Per-channel, not a single dial (D4):** each channel owns its floor so the GM
can, e.g., keep Threats strict while loosening the Chronicle. Matches the
existing per-feature world-settings style.

**The Chronicle's default floor is `notable` (2026-11-22, the maintainer's
decision; known-issues CHRONICLE-EMPTY-AFTER-LIVE-SESSION).** D5 below still
holds for Lore and Threats. For the Chronicle it under-captured to nothing:
recorded from the live model, a whole first session's beats were rated
`notable` or `scene`, none was stored, and the campaign recap had nothing to
be made from. The Chronicle is the PC's record and its below-floor beats go
nowhere else (D7), so its default now keeps a beat "that may echo later".
Each channel's default is said once, in `salience.js` (`DEFAULT_THRESHOLDS`);
the settings' registration and the panel read it from there. A world that has
stored a floor keeps it — the panel writes the control on every save, and a
stored `significant` cannot be told from a choice, so there is no migration.
The floor does not decide a resolved move that changes something lasting —
that entry is kept whatever its rating (2026-11-23; "What a session's
turning points are kept by", at the top of this file).

**Conservative default (D5):** the floor is `significant`, so only durable
world/character facts are recorded and the GM promotes scene texture up. Under-
capturing is cheap to correct (the WJ panel has a Confirm step; the Chronicle
has manual + Add Note); over-capturing creates cleanup. Findings explicitly
flagged over-capture, so the default errs toward recording less.

**Fail-open — the load-bearing safety choice:** `passesSalience` treats an
absent or unrecognised item salience as a *pass*. If the model stops emitting
the field (format drift), capture degrades to the pre-salience "record
everything" baseline rather than a silent blackout where nothing is captured.
This is the RECAP-003 lesson — never let a parse miss silently disable a whole
subsystem. The salience path is also kept free of `console.warn` so the
fail-open route does not trip the test-harness warn guard.

**What was rejected:**
- *A numeric 1–5 score.* An ordered enum is more self-documenting in the JSON
  and the per-channel setting becomes a meaningful choice list rather than an
  opaque number; it also mirrors the `SEVERITY_ORDER` idiom already in
  `worldJournal.js`.
- *Fail-closed (drop unrated items).* Safer-looking but it risks the exact
  silent-disable failure mode RECAP-003 warned about.
- *Retroactive sweep of existing over-captured entries (D6).* Out of scope —
  go-forward behaviour only.

**Running session log (D7, append-during-play):** below-threshold lore/threat
beats are not dropped — they append to one running session-log page per session
(`appendSessionLogBeat`), a live scene-by-scene log. `writeSessionLog` was
refactored to fill the End-Session summary as a section on that *same* page
(matched by `sessionId`, one page per session) rather than spawning a new page
each End Session, so the F18 wrap-up and the live log coexist. Reserve Lore and
Threats for durable facts; the Session Log holds the session's texture (F18).
The chronicle is **not** rerouted — it is the PC's personal record, not a scene
log, so below-floor chronicle beats are skipped. The empty-body defect (T3) is a
separate confirm/persist concern, not a salience question.

**Settings surface:** the three thresholds are registered `config: false` like
the rest of the World Journal / Chronicle capture family and are documented in
the in-game Settings Reference. *(2026-11-01, issue #322 V06: the panel now
renders them — the Narrator tab's Character Management and World Journal
sections, with Narration Max Tokens, the Scene Interrogation trio and the
Private Channel switch; the four Ship Positioning settings join the Mischief
tab's Fact Continuity section. Every setting the Settings Reference places in
the panel has a control there; nothing could set them before.)*

---

## Entity finalize lifecycle (T1)

**Decision:** Entity flavour (a grounded narrator description) and a first-time
portrait are generated by an explicit **finalize** step, not at creation.
`finalizeEntity(typeKey, hostId, campaignState, { force })` in
`src/entities/finalize.js` reads the entity's stored Actor record, generates a
2–4 sentence description grounded only in its fields, writes it
(`system.description` + flag + `portraitSourceDescription`), stamps
`finalizedAt`, and triggers a portrait only when the entity has none. The Entity
Panel exposes it as **✦ Finalise** → **↻ Regenerate flavour**.

**Why an explicit step, not auto-at-creation (D1):** the v1.6.1 playtest framed
T1 as "defer generation out of creation," but the code already deferred it — the
creators (`createShip`/`createSettlement`/…) are pure. The real gaps were a
silently-dropped sector stub (fixed separately) and the absence of a
*grounded, on-demand* generation a GM can invoke once the entity's details are
settled. An explicit trigger also avoids spending image-generation budget
automatically on every detected entity.

**Idempotent + manual regen (D2):** a finalized record is left untouched unless
`force` is set, so a later narrator pass or re-finalize never clobbers GM-facing
flavour. The regenerate path passes `force`. Art is **generate-once/locked** per
the art pipeline: finalize triggers a portrait only when there is none, and a
flavour regen never re-bills or replaces an existing portrait — the panel's
separate one-time portrait regen owns that.

**Scope:** the four Actor-backed types (ship / settlement / planet / location).
`connection` is seeded richly at creation (oracle role/goal/first-look) and
`faction`/`creature` are journal-backed and sparse; none are in the affordance.
Extending to them later is just adding entries to the `GETTERS`/`UPDATERS` maps.

**Update (FOLDER-002, issue #311 P07):** ship and connection Finalise run their
seed (oracles, modules, Notes, art) instead of the flavour pass, under the same
contract: finalized and not forced is left as it is, and a successful seed
stamps `finalizedAt`. The seed path skipped both, so a ship's repeat Finalise
rewrote its Notes.

**Fail-safe:** with no Claude key, `finalizeEntity` returns `{ ok:false,
reason:"no-flavor" }` and writes nothing; the panel surfaces a notification.
Generation is grounded strictly in stored fields with an explicit "do not invent
proper nouns" instruction, so finalize can't fabricate new entities/factions.

## Companion launcher: floating toolbar, NOT scene-controls (v1.7.5)

**Decision:** The Companion's panel launcher is a **floating, draggable,
frameless `ApplicationV2`** (`src/ui/companionToolbar.js`), opened at `ready` and
pinned to the viewport — independent of the canvas. It is **not** a Foundry
scene-control group.

**Why (the bug that forced it):** F16 (v1.7.0) gave the Companion its own
top-level scene-control group, backed by an empty `InteractionLayer`. A
scene-control group can only be *activated* when the canvas is ready, because
selecting a group activates its canvas layer. With **no active scene**
(`canvas.ready === false` — the normal state for theater-of-the-mind play, and
what a Forge "no default scene" launch setting produces) the entire
scene-controls bar is inert: clicking **any** group icon, Foundry's own included
(Walls, Lighting), fails to switch, with no error. The Companion buttons were one
casualty among all groups. This was misdiagnosed twice as a problem with *our*
group's config — first the v1.7.1 `activeTool` band-aid, then a v1.7.4
`primary`→`interface` canvas-group change (released, but still broken for
mapless play) — but neither could work, because the
surface itself is dead without a canvas. Live tracing (clicking Walls also froze
on `tokens`; `canvas.ready`/`hasScene` both `false`) confirmed it was global, not
ours.

**Consequence:** scene-controls is the wrong home for a launcher that must work
during mapless play. The floating toolbar works with or without a scene. The
old `getSceneControlButtons`/`renderSceneControls` hooks, `buildCompanionTools`,
and the fake `StarforgedCompanionLayer` / `CONFIG.Canvas.layers.starforgedCompanion`
registration are removed. Per-user position persists via a client-scoped
`companionToolbarPosition` setting. Visibility (GM-gating, Private Channel gate)
is a pure function in `companionToolbarTools.js`, unit-tested.

**Note on foundry-ironsworn:** the vendor system registers its `ironsworn`
control group the same way (`group: "primary"`, a 2022 value) and its group is
broken identically with no scene — confirmed with our module disabled. That is
an upstream bug, not ours; do not treat ironsworn's `sceneButtons.ts` as a
template here.

## NPCs and connections: native ironsworn `character` Actors, per-sector NPC folder

**Decision (2026-06-03):** NPCs are represented as foundry-ironsworn
**`character`-type Actors** (the full "character card", same sheet PCs use).
**Connections** — the bond NPCs, including the local connection the sector
wizard generates — are **also** created as `character` Actors, converting off
their legacy `JournalEntry` storage. NPCs and connections for a sector live in a
**per-sector NPC Actor folder** (`Sectors / <Sector Name> / NPCs/` in the
**Actor** sidebar), alongside the top-level `PCs/` and `Starships/` Actor folders
that are created on Companion module activation.

**Why:** the Actor sidebar is the right home for entities with sheets, and the
ironsworn system **does** ship native `character` / `npc` / `foe` actor types —
so there is no reason to keep relationship NPCs as journal pages. The
`character` card is the richest and matches how PCs are already handled by
`actorBridge.js`.

**Corrects a stale premise:** `issue #228 (Entity → Actor Migration)` §8 previously
deferred connection migration claiming *"No native NPC actor type."* That was
factually wrong (the system exposes `character`/`npc`/`foe`), and the error is
why this structure repeatedly got lost between sessions. This decision
supersedes that out-of-scope note.

**Consequence (implementation, tracked under FOLDER-002 — not yet built):**
- `src/entities/registry.js` — `connection` routes to `'actor'` (`type:
  'character'`), no longer `'journal'`.
- `src/entities/connection.js` — create path builds a `character` Actor instead
  of a `JournalEntry` + page; readers/updaters follow the actor host.
- `src/sectors/sectorGenerator.js` — the local connection is created into the
  sector's NPC Actor folder.
- `src/entities/folder.js` — add a per-sector NPC Actor-folder helper and
  activation-time scaffolding for `PCs/` (adopt-or-create) and `Starships/`.
- A migration for any existing journal-backed connections in live worlds.

**NPC/connection card population (decided 2026-06-03):** when an NPC/connection
`character` card is created, roll the Character oracles — **First Look**,
**Initial Disposition**, **Character Role**, **Character Goal** (name handled
separately) — and:
- write the oracle results into the card's **Characteristics** field;
- route them through the **narrator** (initial flavor text) and through **art
  generation** (portrait → token image);
- place the initial flavor text **and a large version of the token image** in the
  card's **Notes** tab.

This mirrors the existing **starship auto-envision** behaviour (the `index.js`
setting that rolls a new starship's oracles into its Notes and fires a silent
portrait generation) and reuses the oracle rolls `generateConnection()` in
`sectorGenerator.js` already performs (role / goal / disposition / first look /
name). The missing work is persisting those onto the ironsworn `character` actor
(map to the Characteristics and Notes sheet fields via `actorBridge.js`) and
wiring the narrator + art passes for NPCs the way settlements/ships already do.

---

## Narrator memory: unified prose feed + deterministic sidecar + scene frame (2026-06-10)

**Decision:** narrator continuity is owned by a four-surface memory
architecture — (1) a unified recent-narration ring fed by the
`narratorCard`/`narrationText`/`sessionId` flag family on **every**
narrator-prose card (move, paced, @scene, inciting incident); (2) the
active-scene ledger with **required** sidecar emission for NPC
location/vessel/condition (stateChanges) and intent/stakes (newTruths),
subjects resolved against the full entity roster; (3) a narrator-maintained
**scene frame** (`sceneFrame` sidecar key: location / present / situation,
full-replacement snapshot every response, scene-scoped, never dropped from
the prompt) whose `present` list extends ledger scoping and paced/@scene
relevance matching; (4) entity records injected via the **lexical** relevance
resolver on the paced and @scene paths (zero API cost — `moveId: null` never
reaches the Haiku classifier).

**Reason:** v1.7.8 playtest (findings F6/F7/F8) — the campaign premise
drifted across location, motivation, and stakes within ~30 minutes because
the inciting incident and @scene answers were invisible to every subsequent
narrator call (wrong flags), sidecar emission was discretionary (it kept the
backstory, dropped the stakes), and the non-move paths injected no entity
records at all. The one ledgered fact held firm all session: facts with homes
get defended; facts without homes get rewritten.

**Rejected:**
- *A separate feed flag* instead of extending `narratorCard` — would have
  left session recaps still missing the opening fiction and split the flag
  vocabulary; consumers were audited instead (correction/audio hooks no-op
  without their button markup; burn-supersede requires `resolutionId`).
- *Haiku-based scene summarisation **per turn*** — rejected at Cluster A for
  cost/latency per narration. The §8.6 escalation has since been **taken** as a
  *debounced* rolling session summary (regenerated once per ~1.5×N cards, not
  per turn), which answers the original cost objection. See "Rolling session
  summary: a debounced trailing memory tier" below.
- *Code-side inference of NPC state from prose* — emission is prompt-enforced
  (REQUIRED rules in `appendSidecarInstruction`); inference machinery only if
  the model demonstrably ignores the contract.
- *Frame-unioning the move path's relevance call* — deferred; it would change
  hybrid-move permission classification (architecture doc §8.2).

**Where:** invariants in `rules/narrator-memory.md`; full architecture,
tuning guide (symptom → knob), and refinement backlog in
`docs/narrator/narrator-memory-architecture.md`. Settings:
`narratorContextCards` (ring depth — 1–10, default 3 when this was written;
now 1–50, default 20) and `factContinuity.sceneFrame` (default on).

---

## Rolling session summary: a debounced trailing memory tier (2026-06-15)

**Decision:** the narrator gains a fifth memory surface — a **rolling,
session-scoped prose "story so far"** that complements the verbatim
recent-narration ring rather than replacing it (the §8.6 escalation, promoted
to a build). Mechanics:

- **Summarised from source, never from itself.** Each regeneration reads the
  full feed of the session's narrator cards (`sessionNarratorCards`) and
  produces a fresh summary via one cheap Haiku call. No incremental
  summary-of-summary, so it cannot drift by compounding.
- **Debounced at K = round(1.5 × N)** where N is `narratorContextCards`. The
  summary regenerates only once K new cards have accrued since the last regen;
  every other turn is a free cached read. Because 1.5 × N > N, a summary only
  ever appears once there is a tail of cards beyond the verbatim ring.
- **Runs the whole session** (not scene-scoped). Stored on
  `campaignState.sessionSummary = { text, coveredCount, sessionId, updatedAt }`,
  keyed by `sessionId` so a new session ignores the stale prior summary.
- **Written to the Session Log at End Session.** The End Session flow does a
  final `forceRefresh` regen, then `writeSessionLog` records the prose under
  the page's "Session summary → Story so far" heading for subsequent use.
- **GM-gated, fail-open.** Non-GM clients use the cached text but leave the
  durable write to the GM; any generation error returns the previous text, so
  a summary hiccup never blocks a narration. Gated by the world setting
  `narratorSessionSummary` (default on).
- **Rendered** as system-prompt section `[4c] STORY SO FAR (THIS SESSION)`,
  between the campaign premise `[4b]` and the current location `[5]`; never
  rendered for meta modes (`campaign_recap`).

**Drop priority (the explicit ordering — lowest = shed first under budget
pressure, highest = never dropped):**

1. Scene state (existing — sheds first inside the §6.5 ledger)
2. Recent-narration ring depth (trim toward fewer verbatim cards)
3. **Rolling session summary** ← this tier sheds here
4. Entity cards · current location · active sector · world/campaign truths ·
   inciting premise
5. **Never dropped:** scene frame · binding truths · ship position

**Hard invariant:** the session summary is a *droppable continuity
convenience, not a fact store*. It must never be retained at the expense of any
§6.5 ledger tier or the never-dropped facts. This is satisfied structurally
today — it is a single, bounded (~≤320-token Haiku-capped), self-contained
prose block that is appended only when present and is always safe to omit; it
does not participate in or compete with the §6.5 `maxLedgerTokens` budget.
Load-bearing facts still live in the ledger / entity tiers / WJ Lore, which
defend them; the summary only carries narrative *texture* the ring would
otherwise drop.

**Reason:** after the first card of a session the ring shows only the last N
cards, so the narrative arc of everything older survived solely as discrete
ledger facts — tone, dramatic through-line, and unresolved tension were lost
mid-session, and the campaign recap (the cross-session summariser) is injected
only at session start. The rolling summary fills that middle band cheaply.

**Rejected / deferred:**
- *Scene-scoped instead of session-scoped* — the felt gap spans scene
  boundaries within a sitting; the §6.5 ledger already covers the current scene.
- *Replacing the ring (per §8.6's original sketch)* — the verbatim ring carries
  phrasing the summary necessarily flattens; they are complementary.
- *A ledger-duplication guard* — the summary may restate facts already in the
  ledger. Deliberately **waived** until it demonstrably causes a problem
  (contradiction or token bloat); revisit by biasing the summariser prompt away
  from facts if a playtest shows it.

**Where:** `getRollingSessionSummary` /
`rollingSummaryThreshold` in `src/narration/narrator.js`; rendering in
`buildNarratorSystemPrompt` (`src/narration/narratorPrompt.js`); End Session
persistence in `src/safety/sessionLifecycleDialogs.js` + `writeSessionLog`
(`src/world/worldJournal.js`). Architecture doc §8.6.

---

## Named-NPC continuity: paced-path generative tier, salience-gated, + cast hygiene (2026-06-15)

**Decision:** strengthen per-entity memory along three axes, all keyed on the
existing named/unnamed split (a confirmed record = named; no record = ephemeral):

1. **The generative tier now updates on the paced/free-narration path**, not
   only on interaction-class move resolution. `narratePacedInput` schedules
   `appendGenerativeTierUpdates` for the in-scene matched entities
   (`schedulePacedTierUpdate`), mirroring the move path's post-narration pass.
   Conversation/roleplay scenes are where an NPC's character is most
   established, and they were previously writing nothing to the card.
2. **Tier capture is salience-gated and biased toward actions/developments.**
   The tier-update prompt now asks for *significant* developments — what the
   character did, decided, revealed; shifts in disposition/allegiance/relationship
   to the PC — and rates each with a salience. `appendGenerativeTierUpdates`
   drops anything below a fixed `TIER_SALIENCE_FLOOR = "notable"` (more
   permissive than the chronicle/lore floors, because an NPC's card should hold
   character-relevant beats even if they aren't campaign-defining). Fail-open:
   an unrated update still lands, so model drift degrades to the prior
   capture-all behaviour rather than emptying the tier.
3. **The narrator is nudged away from naming minor characters.** A "name
   sparingly" rule sits in the discovery permission block *and*, paired with the
   Finding-O anchor, in `appendSidecarInstruction` (universal, non-meta): leave
   one-off functionaries generic ("a guard", "the comms officer"); spend a
   proper name only on a character meant to recur. This is the chosen
   alternative to a graded-importance data model — instead of grading named
   NPCs, reduce the population of named-but-minor ones, so the cast that gets
   tracked is the cast that matters.

**Reason:** the narrator's structured memory of an NPC (motivation, disposition,
faction relationship) exists only as entity-card fields surfaced when the entity
is confirmed AND matched. For invented/unmatched figures it improvises, and
un-homed facts drift. (1)+(2) give in-scene named NPCs a durable, low-noise
behavioural record on every narration path; (3) keeps the un-homed population
small so improvisation drift is confined to genuinely disposable figures.

**Rejected / deferred:**
- *Graded importance flag on named NPCs (minor vs central)* — replaced by the
  prose nudge in (3); revisit only if naming discipline proves insufficient.
- *Appending to the user-facing `notes` field* (the original sketch) — the
  generative tier is the right home: capped on the card (5; 10 with trait
  slots since issue #286 — see "Ledger state sheds by priority…"), deduped, pinned,
  and auto-promoted to WJ Lore at scene end. `notes` would bloat unboundedly.
- *A scene-end per-NPC rollup* (one summary entry per scene instead of per-turn
  details) — a clean follow-up, not built yet.
- *A new salience setting for the tier* — used a fixed floor instead, per the
  "don't add knobs before using the existing ones" rule.

**Where:** `schedulePacedTierUpdate` (`src/narration/narrator.js`);
`TIER_SALIENCE_FLOOR` + `buildTierUpdatePrompt` + salience gate in
`appendGenerativeTierUpdates` (`src/entities/entityExtractor.js`); cast nudge in
`NARRATOR_PERMISSIONS.discovery` + `appendSidecarInstruction`
(`src/narration/narratorPrompt.js`). Architecture doc §5.

---

## Exploration lifecycle: expedition + waypoint moves wired to the live track (2026-06-15)

**Decision:** the exploration cluster now applies its mechanical effects instead
of leaving them as instructional text (closes audit 3.18–3.21):

- **Undertake an Expedition** and **Explore a Waypoint** mark progress on a
  shared **expedition** progress track via `expedition.applyExpeditionProgress`
  + a GM-gated pipeline handler. The track is resolved by destination
  (`moveTarget`), else the single open expedition, else **auto-created** at an
  **interpreter-inferred rank** (`expeditionRank`; validated, `dangerous`
  default, re-rankable in the panel — the inference is a best guess, kept cheap
  to correct). *(Issue #321 U16: auto-created only when no expedition is open
  or the move names a destination none of the open ones matches; naming none
  among several open, the pipeline asks "Which expedition?" before rolling, and
  a track named by id that is over marks nothing — it used to begin a phantom
  "Expedition".)*
- **Make a Discovery / Confront Chaos** mark the **discoveries** legacy track
  (2 ticks / 1 tick-per-aspect) via a `legacyMark` consequence. *(2026-10,
  issue #316: neither has an action roll — the resolver draws no dice for
  them (T05) — and a waypoint match offers them instead of its ordinary
  result, one claim per card (T06). See "Issue #316 audit".)*
- **Finish an Expedition** completes the open expedition track and pays its
  rank's **legacy reward** onto discoveries (`legacyRewardTicks`, the play-kit
  1-tick→3-box table; weak hit one rank lower, troublesome→none; a miss leaves
  the track open).

**Integrate via the live track store.** The canonical progress-track store is
the flag-array model behind the panel (`ui/progressTracks.js`). The
`persistResolution.progressTrackId` path (and `campaignState.progressTrackIds`)
is **vestigial — never written from a resolution** (combat's `progress` suffer
option is dormant for the same reason) *(2026-10: removed — see known-issues
AUDIT-DEAD-SURFACE)*, so the move→track wiring lives in
`src/moves/expedition.js` (dependency-injected, Foundry-free, unit-tested) and a
GM-gated handler in `index.js`. Legacy/finish writes mutate `campaignState` in
place; the GM's `persistResolution` deep-clones and persists it (no race).

**Rejected / deferred:**
- *Activating the `progressMarked + progressTrackId` persist path* — it targets
  the vestigial store; the panel store is the real one.
- *A true in-dialog momentum-vs-progress choice for Explore a Waypoint* — the
  strong hit auto-marks progress (dropping the contradictory baked-in
  `momentumChange:2`), with +2 momentum offered in the card text. A real toggle
  shares the **dormant combat `progress` suffer option**, so wiring it properly
  is a cross-cutting suffer-dialog change beyond this cluster.
- *Populating `currentWaypoint`* — redundant with the progress-track context the
  assembler already injects (the track's label is the destination); the field's
  semantics are underspecified, so it stays unused until a concrete consumer
  defines them.
- *One-click "Make a Discovery / Confront Chaos" buttons on the Explore result*
  — the chained moves already work when typed/suggested; a button needs a
  programmatic move-dispatch path (its own piece of work).
- *XP-on-box-completion for the legacy marks* — mirrors the existing `!bond`
  handler (raw tick add, capped 40); the Earn Experience box accounting is a
  pre-existing gap shared with bonds, not introduced here.

**Where:** `src/moves/expedition.js` (`applyExpeditionProgress`,
`finishExpedition`, `selectExpeditionTrack`, `legacyRewardTicks`); resolver
consequence flags (`expeditionProgress` / `legacyMark` / `finishExpedition`);
`interpreter.expeditionRank`; pipeline handlers + feedback cards in `index.js`;
`progressTracks.completeProgressTrack`. Tests: `tests/unit/expedition.test.js`.

---

## Speaker resolution: token selection first, PC-validated (2026-06-10)

**Decision:** `resolveSpeakerActorId` honours Foundry's native "speaking as"
mechanism as the top-priority signal — `message.speaker.actor` (v13
`ChatSpeakerData`, stamped from the user's controlled token by
`ChatMessage.getSpeaker`) wins **when it resolves to a player character** —
before the author's bound `User.character`, the ownership scan, and the
campaignState fallback. Non-PC speakers (a selected starship, an NPC card —
`character` actors carrying the module `entityType` flag, FOLDER-002) fall
through to author-based resolution rather than being attributed. *(Issue
#321: the bound `User.character` is PC-validated the same way — a user who
assigned the starship or an NPC card as their character spoke as it (U24);
the author steps are `resolveUserActorId`, and the campaignState fallback
applies only to a GM author or in solo play (one PC), so a player with no PC
of their own resolves to none, never another player's (U23).)*

The resolved speaker reaches every narrator path (move, paced, `@scene` —
which previously discarded its options entirely), the user message labels
the input with the speaker's name plus an attribution rule, and a PARTY
section (rendered only with 2+ PCs) lists the roster with the current
speaker marked.

**Reason:** first multiplayer playtest — the narrator couldn't tell who was
speaking. Token selection is the explicit, per-message statement of intent
Foundry players already use, and the maintainer requested it as the signal.
The original `speaker.js` docstring framed token-selection as a player
workaround and went author-based only; this supersedes that framing.

**Rejected:**
- *Trusting `message.speaker` unconditionally* — live playtest showed chat
  attributed to "Ship" when the ship token was selected; unvalidated
  speakers would attribute narration to vessels and NPC cards.
- *Alias-based matching* (`speaker.alias` → name lookup) — the actor id is
  authoritative and already present; alias is display-only.
- *Per-user setting* — Foundry's existing token/character binding already
  expresses the preference; no new configuration surface.

**Verification:** v13 `speaker` shape documented in
`docs/foundry-reference/foundry-api-reference.md` (ChatMessage section) with
provenance from the pinned foundry-ironsworn source; live Quench assertions
pin `getSpeaker({actor})` round-tripping the id and the non-PC fall-through.

---

## Ship position: a sector-map token is authoritative when present (2026-06-12)

**Decision (maintainer, v1.7.10 playtest):** when a command-vehicle token
sits on a sector Scene, the map IS the position statement — placement and
off-pin repositions write the §20 position record from the token's actual
coordinates (`createToken`/`updateToken` hooks in `sectorSceneHooks.js`:
nearest settlement pin within 3× snap radius → "near <settlement>", else
"deep space"). When no token exists, fiction-side fallbacks apply: the
inciting incident must emit a starting `ship/position` sidecar change, and
an empty record injects an explicit "not yet established — do not invent"
guard line into the narrator prompt rather than silence. *(Issue #321 U47:
the token the sector creator places on a new map is a position statement
only for a ship with no position yet — for one that has a position it is
created with `POSITION_SYNC_OPTION`, so creating another sector no longer
moves the ship onto its map.)*

**Reporter's framing (verbatim):** *"The token was positioned on the sector.
In that instance, it's position should be known. It sounds like there is a
missing hook for placing it on the sector, that then populates the value. If
it isn't on the sector, then the above fallbacks sound great."*

**This refines (does not reverse) Cluster C's "the map follows the fiction":**
both directions now write, disambiguated by provenance — fiction-side writes
sync the token (existing), token-side writes record position
(`updatedBy: "token_placement"`, read "near" its pin — issue #321 U53: they
were `scene_token`, so a ship parked near a settlement or auto-placed read
"docked at"; `scene_token` is now the Set a Course arrival a drop on a pin
starts, read "docked at"), and every programmatic token move carries the
`POSITION_SYNC_OPTION` update option so the hooks never mistake the module's
own syncs for player statements (without it, the sync's own update would
re-enter the drag handler and dispatch a duplicate set_a_course).

**Boundary kept deliberately:** dropping the token ON a pin (snap radius)
still routes through the Set a Course move — travel under stakes costs a
roll; an off-pin drop is a position note with no move mechanics. The radius
split is the predictable rule for which is which. *(Issue #321: the drop
names the pin's settlement Actor — its current name and its id — and the
arrival records that settlement by id (U52); it routes through the move only
while Ship Positioning and Auto-Move Ship on Set a Course are both on, since
the arrival needs both — with either off it is a plain token move, where it
used to roll the move and leave the ship in place (U54).)*

**Rejected:**
- *Snap-back on off-pin drags* — punishes the common "park the ship near X"
  gesture and leaves the record empty.
- *Treating the token as a pure mirror (status quo)* — guaranteed the
  narrator and the map could both be confidently wrong in different
  directions, which is exactly the playtest failure.

---

## NPC cards pin the Starforged character sheet (2026-06-12)

**Decision:** every NPC-card Actor the module creates carries
`flags.core.sheetClass = 'ironsworn.StarforgedCharacterSheet'`
(`STARFORGED_CHARACTER_SHEET` in `connection.js`), and a ready-time repair
pins existing cards that have no explicit override. foundry-ironsworn's
default sheet for `character` actors is the **classic Ironsworn** sheet
(`makeDefault: true` in vendor `src/index.ts`); the system's own Starforged
create-dialog pins the override per actor, and we must do the same. This is
not cosmetic: the classic sheet's Notes tab binds `system.biography`, so the
seeded portrait + narrator intro (written to `system.notes`) render nowhere
on an unpinned card (v1.7.10 findings F1/F4). Cards a GM deliberately
re-sheeted are left alone; PCs are never touched (entityType flag gate).

---

## NPC identity is established once and propagated (pronouns) (2026-06-13)

**Decision (v1.7.11 playtest E/F):** an NPC card establishes its **pronouns**
once, at seed time (`pickConnectionPronouns` → record `pronouns` + the sheet's
`system.pronouns`), and that single value drives every downstream surface: the
portrait prompt (`pronounsToPortraitDescriptor` → "a woman/man/person" leads the
art description), the seeded Notes prose, the narrator entity card
(`CANONICAL_FIELDS_BY_TYPE.connection` now lists `Pronouns`), and the audio NPC
voice (`pronounsToVoiceKey` → the feminine/masculine/neutral voice settings).

**Reason:** without an established gender, the art model, the narrator, and the
audio layer each invented one independently and disagreed (male-presenting
portrait, "her" in prose, a male voice). The fix is one source of truth, not
three coincidentally-aligned guesses — the same "facts with homes get defended"
principle as the narrator-memory work.

**v1.7.13 follow-up (playtest I/R — two propagation gaps closed):**
- *Art (I):* leading the portrait *source description* with the descriptor was
  not enough — a single mid-prompt mention was diluted by strongly-gendered
  "first look" oracle text. `buildEntityContext` (`src/art/promptBuilder.js`)
  now **reinforces** the descriptor at the end of the prompt for connections,
  reusing the same `pronounsToPortraitDescriptor` so both mentions stay in sync.
- *Vignettes (R + sibling):* the `session_vignette` narrator mode injects no
  entity cards, so pronouns must ride in the user-message hint. The end-session
  NPC hint (`composeConnectionHint`) and the begin-session absent-crew summary
  (`summariseAbsent`) now lead with `Pronouns: …`. Leading guarantees survival
  of the hint's length truncation.

**Rejected:**
- *Per-segment speaker identity in audio* — the `<npc>` markup carries no
  identity, and audio is applied per-card. The focal-connection heuristic
  (single matched connection → its voice; ambiguous → default) covers the
  common case without a narrator-prompt change; multi-NPC-per-card remains a
  documented limitation.
- *Forcing androgynous art for they/them* — "a person" lets the model choose;
  only she/he bias the render.

---

## Post-roll "improve the result" affordance (2026-06-13)

**Decision (v1.7.11 playtest G):** assets that improve a result *after* the roll
at a cost (Fugitive: "improve the result to a strong hit, then fill a clock")
get a post-roll button on the move-result card, modelled exactly on Burn
Momentum (`src/moves/improveResult.js`). The pre-roll ability scanner stays
pre-roll (it folds `+N` adds before the dice); this is its post-roll
counterpart. The cost is the ability's own per-ability clock
(foundry-ironsworn `AssetAbilityField` `hasClock`/`clockTicks`/`clockMax`),
advanced one segment on use.

**Reason:** the scanner correctly *highlighted* Fugitive pre-roll but there was
no way to act on the dice afterward — the reporter could see the ability but not
adjust the result. Burn Momentum already proved the post-roll pattern
(re-resolve → re-narrate → supersede → re-persist); reusing it keeps one mental
model for "change the result after the roll."

**Scope (kept bounded, matching burn):** non-progress moves only; only an
explicit "improve … to a strong hit" phrasing triggers it (never adds/reroll
abilities); offered only when the rolled outcome is below a strong hit. The
asset clock is advanced mechanically when present; a non-clock cost is surfaced
as a card note for the player to apply.

**Update (issue #311):** an improvement does what a burn does to the
superseded outcome — reverts its miss's Pay the Price (P05), retires its
pending choice card and posts the strong hit's (P03) — and both claim the
card before any effect (P06). See "Issue #311 audit".

---

## Sector scene padding: never zero (2026-06-13)

**Decision (v1.7.11 playtest D):** sector scenes set `padding: 0.1`, never `0`.
Padding is the camera's pan/zoom slack; `0` traps the camera at the image edge
(zoom in works, but no pan and no zoom-back-out to the full map). The scene also
captures an `initial` view (centred, fit-scale ≤ 1) so loading or resetting
returns to the whole-map overview. The black padding buffer is invisible
against the starfield background, so the "edge to edge" aesthetic the `0` was
chosen for costs nothing to drop.

**Refinement — placeables MUST be offset by the scene-rect inset (2026-06-15,
v1.7.14, PLAYTEST-1712 A):** turning padding on has a non-obvious consequence
that bit two releases. With `padding > 0` Foundry centres the background (the
"scene rectangle") inside a *larger* canvas at `(sceneX, sceneY)`, but
embedded-document coordinates (Notes, Drawings, Tokens) are absolute from the
**padded-canvas top-left** — so a pin placed at raw `gridX*size` lands
`(sceneX, sceneY)` px up-and-left of the background, out in the black void.
`createSectorScene` therefore reads `scene.dimensions` (Foundry's authoritative
`BaseGrid#calculateDimensions` result, via the `sceneRectOffset` helper) and
adds `(sceneX, sceneY)` to **every** placeable coordinate. The initial-view
centre is then set **explicitly** to `(sceneX + sceneWidth/2, sceneY +
sceneHeight/2)` from the same offset — we do **not** rely on Foundry's default
centring (the camera-geometry note flags it as unverifiable, and a stale API
doc describes the default as the scene *top-left*, not its centre).

This is the correct fix for finding A. The v1.7.13 attempt mis-diagnosed it as
a pure camera bug: padding was never the regression, and the placeables were
never offset — v1.7.13 only moved the camera to the true scene-rect centre,
which *de-aligned* the view from the still-cornered content and made it look
**worse** ("completely off the map"). When changing padding or any sector-scene
geometry, keep the placeable offset and the camera centre derived from the same
`sceneRectOffset(scene, …)` so they cannot drift apart again.

---

## Asset consequence riders are auto-applied (LLM-extracted) (2026-06-13)

**Decision (v1.7.11 playtest follow-up):** asset effects that change a player's
resources as a result of a move's outcome — "take +1 momentum on a strong hit",
"suffer -1 supply", "mark progress on a hit", "choose one: +1 health or +1
momentum" — are applied automatically so the player never manipulates meters by
hand. The effects are read out of the free-text ability descriptions by a
single Haiku extraction pass (the Foundry asset model has no structured effect
data, and the phrasings are too compound/conditional for regex). Optional
("you may"), "choose one", and ambiguous-progress riders prompt first;
everything else applies silently. Full design: `issue #217 (Consequence Riders)`.

**Reason:** the maintainer's directive — "the user shouldn't have to manipulate
stats or resources." The module already auto-applied the unambiguous hooks
(pre-roll adds, stat substitution, post-roll improve); riders were the
remaining manual surface. ~146 of the 93 assets' ability blocks carry a rider
phrase, so manual application was a constant tax.

**Safety stance (load-bearing):** a wrong auto-apply silently corrupts game
state, which is worse than the manual status quo. Extraction is conservative
and every rider is validated (known resource, small integer amount, known
condition); on a missing key, parse failure, or transport error the pass yields
nothing and the ability text is surfaced as before — the module never applies a
guess. Writes are GM-gated (PERSIST-001); a `riders.autoApply` world setting
(default on) disables the feature.

**Rejected:**
- *Regex extraction* — the phrasings ("on a strong hit with a match", "you
  may", "choose one", compound "add +1 and take +1 momentum on a hit") are an
  NLP problem; regex would misparse and silently misapply. The user chose LLM
  extraction.
- *Auto-marking progress without a picker* — which track is genuinely
  ambiguous for most moves, so progress auto-marks only the single-track case
  and prompts otherwise (the user's choice).
- *A full per-asset rules engine for every effect (rerolls, ammo, roll-adds)* —
  out of scope; those stay surfaced or handled by the existing pre-roll
  scanner. The module assists; it isn't a complete automation engine.

**Update (issue #315):** the single-track auto-mark is for a mark that is the
outcome's own — an optional or "choose one" mark is offered, the lone track
preselected (S02); progress is signed marks (S03); only open tracks are
targets (S06); integrity goes through `changeIntegrity`, refused while
battered (S05); and the summary reports what landed — a refused write goes
to the GMs' payoff card with a Retry for that effect alone (S08). See
"Issue #315 audit".

---

### Combat lifecycle (audit 3.24–3.27) — 2026-06-16

**Decision:** Mirror the expedition lifecycle for combat. Enter the Fray
resolve-or-creates a combat progress track (rank LLM-inferred from narration,
defaulting to `dangerous`, re-rankable in the Progress Tracks panel). Strike
and Clash mark progress the correct number of times via the GM-gated pipeline
handler (`combatProgress: N` consequence → `applyCombatProgress`). Gain
Ground's "mark progress" dialog choice now emits a `combat-progress` call kind
that marks the active combat track. Explore a Waypoint's "gain expedition
progress OR +2 momentum" choice is now a real dialog picker (the
`expedition-progress` call kind). Combat position is written to the track after
every combat move. Take Decisive Action and Face Defeat close the track with
`endCombat: true`. ~~The "+1 on your next move" option in Gain Ground posts a
reminder card — not auto-applied, no campaignState field, player applies it.~~
*Superseded 2026-11-01 (issue #322 V02):* the pipeline rolls every move
itself and the confirm dialog has no adds input, so "player applies it" left
the +1 applied by nobody — see "The roller's +1 on the next move is applied
automatically".

**Reason:** the maintainer asked to "plan and execute" the combat progress +
in-dialogue momentum-vs-progress gap, with full lifecycle mirror and
LLM-inferred rank (matching the expedition rank pattern already shipped in
v1.7.14).

**Architecture:** `src/moves/combat.js` (new, mirrors `expedition.js`); new
exports `getActiveCombatTrack` + `setCombatTrackPosition` on
`progressTracks.js`; new call kinds `combat-progress`, `expedition-progress`,
`next-bonus` in `sufferDialog.js`; `combatRank` field added to interpreter
response schema alongside `expeditionRank`.

**`progressTrackId` path:** unchanged — still dead for combat (guards require a
non-null `progressTrackId` that no resolver ever sets). All new combat writes go
through the injected-deps orchestration module (testable without Foundry).
*(2026-10: removed — the path, `applyCombatPosition` and the
`progressTrackId` consequence field are deleted; see known-issues
AUDIT-DEAD-SURFACE. `consequences.combatPosition` stays — the pipeline reads
it.)*

---

### Develop Your Relationship bond legacy + Battle + audit reconciliation — 2026-06-17

**Develop Your Relationship (audit 3.14).** An un-bonded connection marks its
own relationship track ("no roll, mark progress", via `markRelationshipProgress`).
A *bonded* connection instead rolls +rank and pays the move's text — **strong
hit 2 bonds-legacy ticks, weak hit +2 momentum, miss nothing** — and a **strong
hit with a match raises the connection's rank by one** (play kit §3.3.5; revised
2026-11-01, issue #322 V01 — below). Orchestration is a pure module
`src/moves/developRelationship.js` (`selectConnection` + `planDevelopRelationship`,
mirroring `expedition.js`/`combat.js`); the resolver emits a `developRelationship`
consequence flag and the GM-gated pipeline handler resolves the target connection
and applies the writes.

- ~~**Weak-hit = 1 tick is a deliberate fill-in.**~~ *Superseded 2026-11-01
  (maintainer decision, issue #322 V01).* The fill-in rested on the play kit
  summary naming only the strong-hit value; the move's own text (the vendored
  system's `starforged-moves` data, and `!bond` since it was written) says
  "On a weak hit, take +2 momentum", and the rank raise is "on a strong hit
  with a match". The pipeline paid a weak hit 1 bonds tick while `!bond` paid
  +2 momentum. **Decision: both pay the text, from one table** —
  `BONDED_DEVELOP_OUTCOMES` / `bondedDevelopOutcome` in
  `developRelationship.js`: strong `{ ticks: 2 }`, weak `{ momentum: 2 }`, miss
  nothing, `raiseRank` on a strong hit with a match. The pipeline's weak-hit
  momentum is the roll's own (the resolver's `momentumChange`, credited to the
  roller with the move's meters, as every move's is); a Test Your Relationship
  hit develops through the plan with the test's roll, so its branch adds the
  plan's momentum to that move's consequences. `!bond` relays the roll's
  result (`outcome`, `isMatch`) and the canonical GM pays it from the table —
  the old effect-carrying payload and its clamp (which turned any tick count
  into 2) are gone. A weak hit cannot carry a match (a match is two equal
  challenge dice), so the weak-hit raise both paths coded was never reachable;
  the plan now says what the text says. *Rejected:* keeping 1 tick and changing
  `!bond` — a house rule the move's text contradicts.
- **Target resolution.** The connection is resolved from `interpretation.moveTarget`
  (the named connection) with the same exact→substring→sole-fallback ladder as
  expeditions/combat, except the fallback prefers the **sole bonded** connection,
  then the sole active one. Ambiguous (multiple, no match) → no-op; the move card
  still tells the player to develop a relationship.
- **The old `progressMarked: 1` on this move was a dead no-op** — persistence only
  marks when `progressTrackId` is set, which no resolver populates. Removed.
  *(2026-10: that persistence path is itself removed — see known-issues
  AUDIT-DEAD-SURFACE.)*
- **Update (issue #314 Q06):** the bonded roll is +rank in the pipeline too.
  `enrichBondedDevelop` (statEnrichment.js) resolves the connection before the
  dice and makes its rank the stat (`BOND_ROLL_ADDS`, shared with `!bond`),
  stamping the connection's id on the interpretation for the branch here.
  **Q04:** the rank raise's bond-Item mirror is keyed by the record's `_id`,
  as `markRelationshipProgress`'s ticks mirror always was.

**Battle (audit 3.29).** Battle resolves an entire fight in one roll, so every
outcome sets `endCombat: true` (closes any open combat track — a safe no-op when
none exists, since Battle is typically used *instead* of a move-by-move track).
Weak hit and miss set `routePayThePrice: true` (visible PtP card + suffer
dispatch, same as Face Defeat); strong hit keeps +2 momentum.

**"Battle Stations!" is a real rulebook section, but not a move (corrected
2026-06-18).** An earlier pass struck it as a "phantom" — that was wrong, and the
strike is reversed. Battle Stations! is a named section of Chapter 3 "Gameplay in
Depth" (rulebook pp. 184–187): a framework for running shipboard/starship combat
with a crew. It is *not* a move — no roll, no stat, no strong/weak/miss outcome —
so it correctly has no `schemas.js` entry. Mechanically it resolves through the
existing combat moves (Gain Ground, Strike, React Under Fire, Clash, Aid Your
Ally) plus suffer/recover moves, with **position tracked per character** and **Aid
Your Ally transferring control** between crew (see the p. 187 worked example:
pilot + gunner each hold their own position — until 2026-11-01 the module kept
one position per fight for every roller; see "Combat position is per character",
issue #322 V03). The rulebook is explicit that "there
are no strict shipboard combat roles," but offers 11 example crew tasks: Command,
Countermeasures, Damage Control, Engineering, Escort, Gunnery, Infantry, Medical,
Piloting, Sensors, Systems. The original `rulebook-summary.md` bullet ("open the
fight, set position") *was* a mis-extraction — but the fix is to describe Battle
Stations! correctly, not delete it. The module now surfaces the 11 roles to the
narrator (a conditional shipboard-combat guidance block, gated on an active combat
track + a command vehicle) and to players (`!stations` command + a help page). A
richer ship-map "battle stations" mini-game is planned —
see `issue #216 (Shipboard Combat (Battle Stations!))`.

**Ship-map deck-plan Scene (Battle Stations! mini-game Phase A, 2026-06-18).**
The first slice of the mini-game ships: a Foundry Scene that is a deck plan of the
command vehicle, pinned with three kinds of "deck feature" — the 11 combat
**stations**, the **galley** (crew mess/common area), and the ship's installed
**modules** (the `asset`/Module Items actually on the starship Actor — Medbay,
Heavy Cannons, …) so the map reflects the real vessel.
`src/moves/shipMapScene.js` mirrors `src/sectors/sceneBuilder.js` (same scene
dimensions, the PLAYTEST-1712 A scene-rect inset, independent Note/Drawing
try/catch, no auto-activation). Decisions:
- **Galley + modules are deck features, not stations.** The galley and modules
  are NOT in `SHIPBOARD_ROLES` (which must stay the rulebook's 11 combat tasks).
  A unified deck-feature model (`buildDeckFeatures`: stations + amenities +
  modules) shares the same placement/vision logic; each pin carries
  `deckFeatureKind` (`station|amenity|module`) and stations additionally keep
  the back-compat `shipStationNote`/`stationId` flags. Modules are placed at a
  per-slug deck hint near their related station (Medbay by Medical, etc.), with
  a fallback "module bay" band for custom/over-many modules. Module slug is
  derived from the Item name (`"Heavy Cannons"` → `heavy_cannons`).
- **Fixed layout is the spine; vision placement is layered on top.** `STATION_LAYOUT`
  gives every station deterministic grid coordinates so pins are always placeable.
  When deck-plan art is generated, a vision pass (`src/moves/shipMapVision.js`,
  Claude vision via `api-proxy.js`) returns normalized per-station coordinates and
  the pins move onto the compartments the art drew. The vision result must pass
  `validateVisionCoords` (all 11 present, in range, not collapsed); on any miss —
  no key, bad JSON, degenerate layout, call failure — placement falls back to the
  fixed layout per station. The fixed layout is never discarded. This resolves the
  scope doc's "pinning onto AI geometry" open question by treating vision as an
  enhancement over a guaranteed baseline, not a replacement.
- **Art + schematic fallback.** Deck-plan art (`src/moves/shipMapArt.js`, OpenRouter)
  is the backdrop when `shipMapArtEnabled` + a key; otherwise `createShipMapScene`
  draws a schematic hull-outline Drawing so the bare Scene still reads as a ship.
- **Three gated settings.** `shipMapEnabled` (master), `shipMapArtEnabled` (art
  vs schematic, default on), `shipMapVisionEnabled` (vision placement vs fixed,
  default on). The manual `!shipmap` command works regardless of the master gate
  — it is the explicit opt-in.
  - **`shipMapEnabled` default flipped OFF → ON (2026-06-21).** It originally
    shipped OFF so the fast quickstart loop was never slowed, but a v1.7.17
    playtester ran the quickstart and was surprised there was no ship-map Scene
    — the feature was invisible to anyone who didn't go hunting in settings. The
    deck-plan is now part of the default new-command-vehicle experience (with AI
    art on via `shipMapArtEnabled`'s existing default). Players who want the
    leaner loop can still turn it off. The generation is idempotent and runs off
    the `seedStarshipActor` convergence point, so the cost is one Scene build at
    ship creation, not on every session.
- **Auto-generation hooks `seedStarshipActor`**, the single convergence point for
  command-vehicle creation (quickstart, ✦ Finalise, sidebar auto-seed). Gated to
  the command vehicle, idempotent (skips when a deck-plan Scene already exists).
- Phases B–D (man-the-stations token placement, station-aware move suggestions,
  lifecycle integration) remain planned — see the scope doc.

**Audit reconciliation.** `rulebook-coverage-audit.md` was written 2026-05-29 and
overtaken within hours (P1–P20 closed the same night by `03070a4` + `943265e`),
then further by weeks of feature work, without the matrix being updated. The
matrix, summaries, and priority list have now been reconciled against the tree.
Verified-closed rows were flipped to PINNED/DONE with batch/file evidence;
genuinely-open rows kept their GAP/PARTIAL status. Two commit-message closure
claims did **not** hold against the tree and are flagged: 3.11/3.12 (Fulfill /
Forsake Your Vow are not in `moveOutcomeMatrix`) and P13 recover moves (no batch).

---

## v1.7.16 — Combat pacing, Pay-the-Price clocks, and progress-track surfacing

**Active combat forces moves (playtest finding).** A player could end a fight by
asserting an outcome against nameless NPCs as narration ("I gun them down"); the
pacing classifier let it through as NARRATIVE and the narrator confirmed it, so
combat resolved with no dice. Decision: when an open combat track exists, the
player's words are a *suggested outcome*, not an established fact. The pacing
router detects active combat and the classifier applies a "COMBAT IS ACTIVE"
rule — any character action in any category is a MOVE; outcomes against
adversaries are never free narration. Only pure observation / internal monologue
/ questions stay NARRATIVE. A router backstop converts NWMA→MOVE during combat.
Detection fails open to "no combat" so a storage hiccup never blocks narration.

**Pay the Price advances countdown clocks (#10).** The clock contract
(`clocks.js` header; `issue #203 (Clocks)`) always said tension clocks
advance when you Pay the Price — but the wiring was never built, and the
inciting incident's "Dani's captivity" clock lives on the *vow item*
(`system.hasClock/clockTicks/clockMax`), a second clock model nothing advanced
either. Decision: on a Pay the Price (miss → routePayThePrice / Face Defeat, and
`!ptp`), advance BOTH — every active `campaignState` tension clock AND each PC's
active vow-item countdown clock — by one segment, GM-gated, with a summary card.
Campaign clocks are untouched (they advance at Begin a Session). In the common
single-clock game this advances exactly the inciting captivity clock. Advancing
*all* active countdown clocks (rather than one "relevant" clock) is the
deliberate v1 behaviour, matching the documented "tension clocks advance on Pay
the Price" contract and the user's automation preference; per-clock relevance is
a possible future refinement.

**Portrait moderation (#3).** Entity portrait prompts carry the narrator scene
prose, which for a kidnapping/raid scene tripped the image provider's Violence
filter. Decision: expand the policy sanitiser (captivity/raider/violence terms)
and add a moderation-detect-and-retry that falls back to a neutral, card-only
portrait prompt (style + gender/role, no scene description). The narration stays
authoritative; the portrait just succeeds instead of failing.

**ASSEMBLER-002 flag-location follow-up (#9).** The "resolved" progress-tracks
context section was still always empty: it read page-level flags while
`progressTracks.js` writes a document-level flag. Fixed to read
`journal.getFlag` (document-level); the masking unit test was corrected in
lockstep. This is why the narrator could mention a combat track it had no
context for. The combat-track chat card also now carries an "Open Progress
Tracks" button so the fight's progress is one click away.

---

## Dice So Nice integration is display-only; the resolver stays pure

**Decision:** 3D dice animations are produced by a thin Foundry-only bridge,
`src/dice/diceAnimation.js`, that builds an *already-evaluated* Foundry `Roll`
carrying the values the resolver/roller already produced, then hands it to
`game.dice3d.showForRoll`. The pure dice logic in `src/moves/resolver.js`
(`rollDie`/`rollActionDie`/`rollChallengeDice`) and `src/oracles/roller.js`
(`rollOracle`/`rollYesNo`, `rollD100`) is left untouched — it still rolls with
`Math.random()` and creates no Foundry objects. The bridge is wired at the
display seams (move-result card, `!bond`, Ask the Oracle, Pay the Price, the
decisive-action cost card, custom-oracle rolls) as fire-and-forget (`void`), and
fails open: when Dice So Nice is absent or the Foundry dice classes aren't where
expected, every entry point returns false without throwing.

**Reason:** Players reported that none of the module's rolls triggered Dice So
Nice. The cause: Dice So Nice only animates dice that pass through Foundry's dice
pipeline (a `Roll` shown via `game.dice3d`, or a `ChatMessage` carrying `rolls`),
and the module created neither — every die came from `Math.random()`. The
resolver and roller are deliberately pure, synchronous, Foundry-free, and the
foundation of ~2500 unit tests (their file headers state this). Threading real
`await new Roll().evaluate()` calls through them would make them async and
Foundry-coupled, breaking that contract for a purely cosmetic feature. Feeding
the predetermined results into a synthetic evaluated `Roll` keeps the logic pure
**and** guarantees the animated dice match the numbers printed on the card.

**Rejected:**
- *Replace `Math.random()` with real Foundry `Roll`s in the resolver/roller* —
  rejected; makes the pure logic async + Foundry-dependent, breaks the
  unit-test contract, and is a large invasive refactor for a cosmetic gain.
- *Let Dice So Nice roll its own (fresh, random) dice for the animation* —
  rejected; the tumbling dice would land on different numbers than the result
  card, which is worse than no animation.
- *Gate behind a Companion setting* — rejected (for now); Dice So Nice is itself
  opt-in, so "animate when it's installed, no-op when it isn't" matches how game
  systems integrate it and needs no setting to discover.

---

## Placeholder figures are renamed in place; genuinely-named entities are never auto-merged

**Decision:** When the entity detector sees a narration that reveals a proper
name for a figure already recorded under a placeholder name ("Unknown Suited
Figure" → "Vex"), it emits a `renames: [{ from, to }]` entry instead of a new
entity, and `applyEntityRenames` (in `src/entities/entityExtractor.js`) renames
the existing connection in place. The detection prompt is given a "PLACEHOLDER
FIGURES" list (`collectPlaceholderConnectionNames`) so the model knows which
established entities may be named later. The rename is **bounded to placeholder
connections** — `isPlaceholderName` must be true for the `from` record, the
target name must not already belong to another entity, and the whole path is
GM-gated. A renamed figure is also defensively stripped from the `entities`
array in `parseDetectionResponse` so it can never be both renamed and recreated
— only when the rename's `from` names a recorded placeholder connection
(`findPlaceholderConnection`, shared with `applyEntityRenames`); any other
rename is skipped, so its newly named figure is drafted as a new entity (issue
#321 U27 — it was dropped, and the NPC vanished).
A GM-visible "Identity revealed" card records the link.

**Reason:** Detection dedups by name only (the prompt's ESTABLISHED ENTITIES
list + `entityExistsAnyType`). A newly-revealed name matches nothing on those
lists, so an introduced-then-named figure produced a *second* connection card —
the playtest "Vex" duplicate, where the suited figure the crew met became a
separate "Vex" connection with a re-rolled role and a different portrait. Only
the detection model, which sees the dialogue, can connect "Vex" to "the suited
figure", so the reconciliation has to be model-driven via a dedicated `renames`
output rather than a code-side string heuristic.

**Rejected:**
- *Auto-merge any detected rename, including of properly-named entities* —
  rejected; a model hiccup would silently collapse two distinct characters,
  which is hard to undo. The placeholder bound keeps the blast radius to
  figures that were never properly named in the first place; a missed rename
  just falls back to the old "treat as new" behaviour, which the GM can dismiss.
- *Surface every potential rename as a GM confirm dialog* — rejected for the
  placeholder case; it reintroduces the confirm-ceremony the maintainer called
  out as friction (see the lore-confirmation discussion). The placeholder bound
  makes auto-apply safe enough, and the "Identity revealed" card keeps it
  visible. (Renames of genuinely-named entities are simply not attempted — if
  that case ever needs handling, a confirm affordance is the place to add it.)
- *Stop auto-creating a connection for an unnamed figure in the first place* —
  rejected as the fix here; unnamed figures still deserve a card so they can be
  referenced and developed. Renaming in place preserves that card (and its
  accumulated notes/portrait) across the naming.

---

## Suffer choices are a non-blocking chat card, not a blocking dialog

**Decision:** A move outcome that requires the player to choose a cost (a
`sufferPrompt` — "make a suffer move (-1)", "lose −1 health OR lose momentum
−2", etc.) is surfaced as a **non-blocking chat card with buttons**
(`src/moves/sufferCard.js`), not the modal `SufferChoiceDialog`. The move
pipeline posts the card and continues; the move-concurrency lock
(`pendingMove`) is released normally. The player taps a button to apply the
choice, which runs the same `resolveSufferSelection` + `runSufferResolution`
path and the same `requires`-filtering the dialog used — so meters stay exactly
as correct; nothing is auto-applied or guessed. The pick is applied on the
canonical GM (`suffer.pick`), once per card (issue #302: the clicker's client
applied it, so two taps applied two costs, and a player could not mark the
GM's card resolved).

**Reason:** The dialog was `await`ed *inside* the move lock (in
`persistResolution`). The v1.7.16 settle-on-close fix only helps if the dialog
actually renders — in a playtest it failed to render amid other errors, the
`await` never settled, and `pendingMove` stayed `true`, so every later move
reported "a move is already being resolved." Taking the interactive step out of
the locked section removes the entire failure class: a chat card always renders
(it's just chat HTML) and, even if a player ignores it, nothing can hang the
pipeline. This reverses the F16 scope decision ("Q1: blocking … No auto-timeout
default") — that decision optimised for "never apply a silent default," which
this design also satisfies (the player still chooses), while fixing the
lock-up the blocking approach caused.

**Rejected:**
- *Auto-apply a default and drop the choice entirely* — rejected; tracing every
  `sufferPrompt` showed blind auto-pick would double-apply meters (Secure an
  Advantage weak hit bakes +2 momentum *and* lists it as option 0 → +4),
  ignore `requires` gates ("+1 health if not wounded" applied while wounded),
  and default Face Death to "noble sacrifice (PC dies)". A wrong silent meter
  change is worse than a tap.
- *Keep the dialog but release the lock before opening it* — rejected; the
  pipeline writes `campaignState` *after* the suffer step, so releasing earlier
  reintroduces the write race the lock exists to prevent. Moving the choice
  out of the critical path entirely (the card) is cleaner.
- *Keep the dialog, just open it non-blocking* — rejected; a modal that fails to
  render still leaves the player with no way to resolve the cost. A chat card is
  strictly more robust.

The `SufferChoiceDialog` code (`promptSufferChoice` in `sufferDialog.js`)
remained exported and unit-tested but unused. **Update (2026-07-07, test-suite
review):** the dialog entry point and its whole rendering layer (dialog class,
meter preview, pickers) are deleted — the card flow is the only path. The
pure resolution helpers (`resolveSufferSelection`, `runSufferResolution`,
`isOptionAvailable`) live on; they are what the card flow executes.

## A burn spends the momentum from before the move (2026-11-01)

*Update (issue #354 P2-10, 2026-11):* in free-flow play a result that offers a burn is now held — its price is not paid until the roller keeps the result — so a burn there finds no price to add back; this entry's arithmetic is unchanged and still applies to a Batch Mode round's entries and with "Ask before paying and narrating" off.

**Decision (maintainer, issue #322 V04):** Burn Momentum is offered, previewed
and applied at the momentum the PC held **before the move's effects** — the
rule quoted at the top of `burnMomentum.js`: "You must burn momentum before
applying any other effects of the move." `buildBurnState` runs after a miss's
Pay the Price has landed and before the persist, so it burns the actor's value
plus what the price took (its momentum receipts), and records
`outcomeMomentum` — the outcome's momentum change as it will land, clamped to
the bounds. The click (`handleBurnClick`) burns the live value less
`outcomeMomentum` (a card from before this records none: the outcome's
nominal change), plus what the price took (`burnableMomentum`). Momentum
changed by anything else since — another move, a sheet edit — still counts.
The burn's write is unchanged: momentum goes to the reset plus the upgraded
outcome's change. *(Since issue #345 AA46 "what the price took" includes the
momentum its unprepared mark's clamp held down — `momentumClamped` on the
supply receipt — and the burnable momentum is capped at the maximum from
before that mark.)*

**Reason:** BURN-COUNTS-OUTCOME-MOMENTUM — the burn compared the live value,
after the outcome: at momentum 5 against 3 and 5 a weak hit's +1 made the
card offer "6 → Strong Hit", spending momentum the move itself gave to
replace that very result.

**Rejected:** *keep the post-outcome value as a house rule* — the rule is
explicit, and `tests/unit/burnMomentum.test.js` pinned the deviation.

## Burn Momentum reverses Pay-the-Price side effects (2026-06-22)

**Decision:** Clicking 🔥 Burn Momentum on a move that resolved as a miss now
reverses the Pay-the-Price side effects the miss triggered — not just the meter
fields on the move card. Specifically: clocks advanced by
`advanceClocksOnPayThePrice` (tension clocks + vow countdown clocks) are
decremented by one segment, and a simple PC-meter loss from the PtP table's
suffer route (Endure Harm / Endure Stress / Sacrifice Resources / Lose
Momentum) is refunded. `postFaceDefeatPayThePriceCard` returns
`{ clocksAdvanced, sufferMeterDelta }`; `buildBurnState` stashes it as
`burn.ptpReversals`; `handleBurnClick` calls `revertPtpEffects` after the
meter-delta reapply. New helpers: `revertTensionClocksForBurn` (clocks.js),
`revertVowClocksForBurn` (actorBridge.js).

**Reason:** Playtest: "burning momentum did not wind back the clock that ticked
on the miss, nor did it refund the meter lost." A burn upgrades the outcome to a
hit, so the price was never actually paid — leaving the clock advanced and the
meter docked double-charges the player for an outcome that didn't happen.

**Rejected:** Reversing `withstand_damage` / `companion_takes_a_hit` routes —
those touch vehicle/companion stats and at-zero escalations (vehicle-damage
d100, companion destruction) that are not cleanly invertible. Consistent with
the pre-existing policy of not rolling back auto-debility flips on burn; if a
playtest shows it matters we extend.

**Update (issue #311 P04, P05):** the refund is what the route landed — the
move the dispatcher ran and the meter's before / after — not the table's
annotation, and the reversal (`revertPayThePrice`, `src/moves/resultUpgrade.js`)
is shared with Improve Result. A burn refunds no momentum: its reset
replaces it.

**Update (issue #314 Q02, Q03, Q05):** the receipt is a list
(`sufferMeterDeltas`) — every route a "Roll twice" landed, and a harm's
overflow into momentum as a receipt of its own (an improvement refunds it,
a burn's reset replaces it); the refunds are one write per PC. A vow-clock
rewind that lands in part leaves only the refused Items for the GMs' Retry.

## Reach a Milestone marks the vow; result cards suggest it (2026-06-22)

**Decision:** Reach a Milestone (a no-roll quest move) now actually marks
progress on the target vow per its rank. The resolver sets
`consequences.reachMilestone: true` (replacing the dead `progressMarked: 1`,
which never fired because persistence only marks when `progressTrackId` is set
and no resolver populates that for embedded vow Items — *2026-10: that
persistence path is removed, see known-issues AUDIT-DEAD-SURFACE*). A GM-gated pipeline
handler runs `planReachMilestone` (`src/moves/milestone.js`): the sole open vow
is auto-marked; when several are open and none is named, a picker card is
posted. Additionally, successful quest-advancing moves (adventure / exploration
categories, on a strong or weak hit, when the PC has an open vow) carry a
one-click "⚑ Reach a Milestone" suggestion button on the result card — clicking
marks vow progress without retyping the move, via the same path.

**Reason:** Playtest: "successes are not granting progress on this Vow, even
though misses are advancing the clock." The vow-progress half of the loop was a
no-op. Mirrors the `develop_your_relationship` fix (audit 3.14), which removed
the same dead `progressMarked` path in favour of a typed flag + GM-gated
handler.

**Rejected:**
- *Showing the suggestion on every hit* — too noisy; gated to adventure /
  exploration categories (the moves you make in pursuit of a quest) and
  excludes combat / suffer / connection / fate / session / recovery. The player
  is the fictional judge — the button is optional, never auto-applied.
- *Re-entering the pipeline via `forcedMoveId` for the suggestion button* (the
  Take Decisive Action pattern) — rejected; Reach a Milestone is a no-roll
  move, so re-entry would roll spurious dice and open a confirm dialog. The
  button marks directly via the shared `planReachMilestone` logic instead.

## World lore auto-confirms; entity-specific lore routes to entity tier (2026-06-22)

**Decision (C): Narrator-detected lore is auto-confirmed** — `routeWorldJournalResults` now
writes `confirmed: true` for every lore entry that clears the salience gate, and
`archiveSceneTruth` (scene-end migration) does the same. Lore no longer sits in the
"Pending Lore" queue waiting for GM approval; it immediately joins `getConfirmedLore()`
and feeds the narrator context on the next call. The audit trail remains: each entry
carries `narratorAsserted: true`, `promotedAt: <timestamp>`, and the `sessionId` of
when it was confirmed, so the history is reconstructable from the journal flags.

**Decision (D): Entity-specific lore bypasses the WJ lore journal** — when the
detector sets `entityName` to a known entity's name, `routeWorldJournalResults` routes
the lore to that entity's generative tier (`appendMigratedTruthToTier`) instead of
`recordLoreDiscovery`. If the named entity doesn't have a record yet, the lore falls
back to the WJ journal. This keeps per-character detail (posture, speech habits, scars)
on the entity card rather than polluting the world-level canon list.

The detection prompt now includes `"entityName": string|null` in the lore schema and
an `entityName rules` block explaining when to set it.

**Reason:** The pending-lore queue was a friction point: lore the narrator stated
plainly sat unconfirmed until the GM actively clicked "Confirm" in the WJ panel —
often never, because there was no in-session reminder. Since narrator-detected lore
clears the salience gate (≥ significant), it has already been reviewed by the salience
model and is worth keeping; GM review of routine campaign facts was pure overhead.

Entity-specific lore in the WJ lore list confused the world-canon record with
per-character notes. "Maren speaks in clipped tones" is not a world truth — it belongs
on Maren's entity card, where the narrator can find it in her generative tier.

**Rejected:**
- *Keep the confirm gate but add an auto-confirm setting* — adds a settings surface for
  a problem whose solution (auto-confirm) is clearly better than the default (never
  confirmed). Simpler to just do it.
- *Route all lore to entity tier when an entity name appears anywhere in the title/text*
  — title-scanning is fragile (a faction name can appear in a world-lore fact without
  the fact being about that faction). The explicit `entityName` field from the detector
  is the reliable signal.

## Multiplayer spotlight is implied by narration, not mechanically enforced (2026-06-26)

**Decision:** Fair spotlight distribution in multiplayer GM-less play is handled by a
**narrator-driven rotating spotlight** ([#232](https://github.com/jamesrmedford-alt/starforged-companion/issues/232)),
not by any mechanical turn-order, input lock, or submit gate. When an eligible beat
(`move_resolution`, `paced_narrative`) ends by inviting action, the narrator addresses
its prompting question to a specific PC, and a per-scene round-robin pointer
(`campaignState.spotlight = { lastActorId, sceneId }`) rotates which PC that is from
beat to beat. The rotation is computed deterministically in code
(`src/narration/spotlight.js`, pure) and advanced inside the `buildNarratorExtras`
funnel; the GM client persists the pointer (mirroring the rolling-summary write).

The nudge is a **suggestion only**, enforced nowhere:
- Any player may act or speak at any time, prompted or not — no lock, no queue, no gate.
- If the fiction clearly centres a different character, the narrator follows the fiction.
- Rotation candidates are the PCs the scene frame (`sceneFrame.present`) says are present;
  absent PCs are skipped. Rotation applies only when ≥2 PCs are in the scene.
- The GM is a full player in the rotation — `isGM` is not a reason to skip a PC
  (consistent with the multiplayer-coordination stance).
- The pointer resets on every scene change (cleared in `startScene`/`endScene`, and the
  read is guarded by `sceneId` so a stale pointer never carries across scenes).

**Reason:** In a 3-player playtest, unstructured input led to players talking over each
other to the narrator while the `pendingMove` lock serialised them invisibly. Full
initiative-style enforcement would kill the conversational flow that makes GM-less
Ironsworn work, and Starforged is explicitly not round-based outside combat. A social
nudge implied entirely through narration keeps the spotlight moving toward quieter
players without taking agency away from anyone.

**Rejected:**
- *Hard turn enforcement / initiative order / submit gating / "raise hand" queues* —
  out of scope by design; they impose structure the system deliberately avoids.
- *Let the narrator track the rotation itself from prose* — non-deterministic and
  unauditable; a code-owned pointer round-robins correctly and survives a mid-scene
  rename (it keys on actor id, not name).
- *No setting* — a GM whose table dislikes being called on by name needs an off switch;
  added as `narratorSpotlightRotation` (world, default on — *off since issue #354 P2-07, with a one-time switch-off of a stored "on"*), surfaced under Narrator
  settings.

*Update (2026-11, issue #340):* this holds for free-flow play. Batch Mode is an
opt-in round structure a table chooses (off by default) — see "Batch Mode:
opt-in rounds, read in the player's window, narrated once" — and its
`round_resolution` narration is not a spotlight mode.

---

## Vow ↔ combat ↔ bond stakes & rewards: surface the interlock, scale by difficulty (2026-06-29)

**Decision:** Scope [#241](https://github.com/jamesrmedford-alt/starforged-companion/issues/241)
(PLANNED). A vow that leads into a fight is tied together explicitly, with stakes + concrete rewards
stated **up front** at the three creation moments (Swear a Vow, Enter the Fray, Forge a Bond) and the
fight's outcome surfaced against the vow on a win. Specifics:
- **Combat track ≠ vow track (the rules finding).** In Starforged the two are deliberately separate; a
  move marks only one. The bridge is the **milestone**: winning a fight that achieves the vow's
  objective *is* a vow milestone. The **per-mark** amount is fixed by the *vow's* rank (troublesome +3
  boxes … epic +1 tick); fulfilment still needs a Fulfill Your Vow roll. This is why a playtest fight
  felt disconnected — nothing surfaced the milestone link. Builds on "Reach a Milestone marks the vow"
  (above).
- **"Scale by combat difficulty" = number of marks, not ticks-per-mark.** A won linked fight marks the
  vow **N times** where N derives from the *combat's* rank (troublesome/dangerous 1, formidable/extreme
  2, epic 3; weak-hit win N−1, min 1). Net jump scales by both the fight (mark count) and the vow
  (ticks/mark) — the rules-legal "mark 2–3× for a major milestone" lever. Numbers tunable.
- **Combat is offered, not forced.** An Enter-the-Fray-vs-way-out threshold card; the narrator suggests
  the combat rank (adjustable); the fight is explicitly linked to a vow + objective there; the track is
  created only on Enter the Fray.
- **On a won linked fight:** a one-click Mark milestone / Attempt to Fulfill the linked vow — no
  auto-mark, so the milestone judgement and the Fulfill roll stay with the player.
- **Concrete promised rewards:** the narrator offers two, or the player writes their own and the narrator
  maps it to a form (asset / gear / supply / momentum / contact / knowledge); granted on success, scaled
  by outcome (strong = full / weak = with a string / miss = lost). These three (form, how-offered,
  outcome-scaling) are **defaulted pending revisit** — the planning question tool errored during design.
- **Vow → connection deepening (same logic generalised).** Fulfilling a vow undertaken *for* a connection
  deepens that connection — a milestone on its relationship track — surfaced as a one-click "Deepen your
  bond with [Connection]" on the Fulfill Your Vow card (not auto-marked, mirroring the won-fight prompt).
  The link is auto-populated from the vow's target NPC at swear time (`swearVow.js:143` already creates
  that connection) and is adjustable. Scaling mirrors combat→vow — the **source** challenge's rank sets the
  mark count, the **target** track's rank sets ticks/mark: combat→vow = (fight rank → marks, vow rank →
  ticks); vow→connection = (vow rank → marks, connection rank → ticks). Rounds the scope into a trio:
  combat→vow, vow→connection, and the existing forge→Bonds-legacy. *(Overhaul 4 D5, 2026-11-25:
  the inciting vow's target is recorded as a person linked to the vow, not made a connection; a
  connection with them is Make a Connection's.)*

**Reason:** Playtest — a rescue vow led into combat with "no clear goals or tie-in to the vow"; the fight
should have wildly advanced or fulfilled the vow. An interplay audit found the mechanics largely already
exist; the gap is **legibility**, not missing rules. Verified already-implemented and *not* rebuilt by
this scope: burn-momentum (`burnMomentum.js`/`improveResult.js`), legacy→XP→assets (`persistResolution.js`,
2 XP/box, 1 after clear), matched dice (`resolver.calcOutcome` `isMatch`), the suffer system
(Endure Harm/Stress, Face Death/Desolation, Pay the Price, out-of-supply), combat position → Take Decisive
Action downgrade, and debilities → momentum max/reset. They fire silently, so the scope surfaces the
vow↔combat seam in-the-moment and adds a help page explaining the whole web, rather than re-implementing
mechanics.

**Rejected:**
- *Ticks-per-mark scales with combat rank* — breaks the core "vow rank sets progress" rule and trivialises
  epic vows; scale the **mark count** instead.
- *Auto-mark the milestone / auto-fulfil on a win* — removes the milestone judgement and the Fulfill roll;
  use a one-click prompt.
- *Auto-detect which vow a fight serves* — ambiguous; the player links it explicitly at Enter the Fray.
- *Force combat when the fiction presents a fight* — Starforged combat is always a choice; always offer a
  way out.
- *Auto-deepen the connection on a vow's fulfilment* — same reasoning as auto-marking the vow; use a
  one-click "Deepen your bond" prompt so the deepening stays a player choice.

*(Issue #326 D1, 2026-11-03: as built, the won-fight card's 🤝 Deepen and the fulfilment's payoff each
deepened the connection by the vow's marks. Decided: one deepen per vow — whichever lands first pays,
recorded on the vow's payoff ledger. See "Issue #326 audit" → "A vow deepens its connection once".)*

---

## Multiplayer attribution: roll effects credit the roller; the inciting vow is shared (2026-06-29)

**Decision:** Two multiplayer playtest fixes (ship under v1.7.29):

1. **Roll effects go to the rolling player's actor, not a GM-local default.** The move pipeline runs
   GM-gated on the canonical GM's client, applying meters/progress on behalf of every player.
   `persistResolution` and the move card's `burnActor` previously fell back to `getPlayerActors()[0]`
   — the GM's own PC — so a non-GM's momentum / health / spirit / supply / debility / progress landed
   on the GM. The resolved `speakerActorId` (from `resolveSpeakerActorId`) is now threaded into
   `persistResolution` and used for the card's burn/improve/milestone actor. The fallbacks
   (`activeCharacterId`, then `getPlayerActors()[0]`) apply only when no speaker is resolved (solo-GM).
   *(2026-10: the `activeCharacterId` fallback is removed — `campaignState.activeCharacterId` was
   never written, so it was really `getActor(null)`, the GM's own bound PC; with no speaker,
   `persistResolution` now uses the first PC. The same audit extended roller credit to the ability
   scan, Reach a Milestone, the won-fight vow mark and reward, `!ptp` harm and `!bond` momentum —
   known-issues CREDIT-ROLLER-SWEEP, RENARRATE-ATTRIBUTION, FULFIL-REWARD-FIRST-PC.)*
   *(Issue #321 U23: one resolver answers "whose PC is this user?" — `resolveUserActorId`
   (`src/multiplayer/speaker.js`): `User.character` when it is a PC, else the first PC the user
   owns, else the campaign's first PC only for a GM or in solo play. A new connection's bond Item
   goes on the roller's PC (Make a Connection) or the PC a draft card carries (`actorId`, stamped
   by every detection path that knows its narration's PC); the shared vow's target becomes a
   connection of every PC who swore it; the oath scene is written for the PC who swore; the
   Private Channel and the toolbar's Chronicle use the user's own PC.)*
   *(Overhaul 4 D5, 2026-11-25, issue #385, reverses one part of this: the shared vow's target is a
   person linked to the vow, no longer a connection of every PC who swore it; the sworn card offers
   each of them 🤝 Make a Connection.)*
   *(Issue #326 D8, 2026-11-03: the move pipeline's own fallback follows U23 too. A GM's
   narration, or any narration at a one-PC table, still rolls the first PC; a player with no PC
   of their own at a table of several is whispered that they need a character, and nothing is
   rolled — the pipeline rolled them as the first PC, landing the move's effects on another
   player's character. See "Issue #326 audit" → "A PC-less player is not rolled as another
   player's character".)*

2. **The inciting vow is the crew's shared founding vow.** "⚔ Swear this vow" now creates the vow on
   **every** player character (each copy tagged `flags[MODULE].sharedVow` + the inciting message id),
   and an `updateItem` hook (`registerSharedVowSyncHook`, canonical-GM single-writer; since issue
   #322 V32 a per-vow queue of the newest value per field and marked mirror writes, as the shared
   supply's — the vowId-keyed re-entrancy guard dropped a change made mid-pass) keeps
   `system.current` / `system.clockTicks` in lockstep across all copies — so
   marking or fulfilling it (the module's vow flow OR a native sheet edit) advances it for the whole
   crew. Any player can click it; non-canonical clients relay to the GM over the module socket
   (`kind: "vow.swearShared"`), who performs the privileged multi-actor writes.

**Reason:** Playtest — the GM "gained the momentum regardless of which player earned it", and the
inciting vow only landed for the clicker. Both are multiplayer-attribution defects from GM-local
fallbacks: the pipeline knew the speaker but didn't use it for persistence, and the vow flow targeted a
single actor. Vows display only on the per-actor character sheet (the Progress Tracks panel excludes
them), so a *shared* vow needs a copy on every sheet plus a sync mechanism — the `updateItem` hook
covers every progress path with one writer.

**Rejected:**
- *Per-PC vow copies with no sync (Option A)* — copies drift; "shared" must mean lockstep, which is
  what the user asked for.
- *One world-scoped vow track shown only in the Progress panel* — vows live on the character sheet;
  players expect the founding vow there, so copies are required for visibility.
- *Fan out progress only through the module's own vow flows* — would miss a native sheet edit; the
  `updateItem` hook catches every change regardless of origin.
- *Let any client write the sync* — multi-writer races + permission failures; gate to the canonical GM.

---

## Crew-shared supply track in multiplayer (2026-06-29)

**Decision:** In co-op / guided play the whole crew shares ONE supply track (the
Starforged rule); health, spirit, and momentum stay per-character. Supply is stored
per-actor (`system.supply.value`), so an `updateActor` hook
(`src/multiplayer/sharedSupply.js`, `registerSharedSupplyHook`) keeps every player
character's supply in lockstep: when one changes — from a move, a suffer outcome,
Resupply, or a manual sheet edit — the canonical GM writes the new value to the
others. Single-writer via `isCanonicalGM`; a re-entrancy flag stops the
sibling-writes from cascading. Always on (no setting); solo play is a natural no-op
(no sibling PCs). Mirrors the shared-vow updateItem sync.

**Reason:** The rulebook specifies a shared supply track for multiplayer; the module
stored it per-actor, so crews drifted out of sync. A reactive `updateActor` hook
catches every supply change regardless of source (the move pipeline, suffer
executors, or a hand-edit on the sheet) and reconciles in one place — the same shape
as the shared-vow sync. Syncing per-actor values, rather than relocating supply to a
single `campaignState` field, keeps the character sheets and every existing supply
read/write working unchanged.

**Rejected:**
- *Relocate supply to one `campaignState` field* — would rewire every supply
  read/write and the sheet display; the per-actor sync is far less invasive.
- *A toggle / opt-in* — the maintainer chose always-on; solo is a no-op anyway, and
  a table wanting per-PC supply is a non-RAW variant that can be added later if asked.
- *Sync only the module's own writes* — would miss a manual sheet edit; the
  `updateActor` hook catches every change.
- *Let any client write the sync* — multi-writer races + permission failures; gate to
  the canonical GM.

**Update (issue #315 S07):** the impact that comes with a shared 0 is the
crew's too — "you mark unprepared together". `supplyAllies` is the one
definition of who shares a PC's supply (the sync reads it), and
`markUnprepared` (sufferExecutor.js), the zero-supply impact's one writer,
marks them with the PC who paid. The sync still mirrors the number alone; a
supply raised on a sheet clears no impact.
