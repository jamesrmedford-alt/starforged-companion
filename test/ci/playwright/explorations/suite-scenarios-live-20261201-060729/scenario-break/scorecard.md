# scenario-break — scorecard

Run `scenario-break-live-20261201-063739` · live · class **pass** — 5 of 5 beats done; no check violated, no fact lost or refused

## The cold read

_To write before anything below — `transcript.md` read straight through by a reader who has seen neither the charter, this run's questions nor the fixes it was to verify (in a Claude Code session, a sub-agent handed that one file), asked what the session was like to play: what a player would complain of, what repeats, what makes no sense, what the player was made to do. Its findings, each then checked against the evidence — and, first, what the charter itself made the player do that a person at the table would not._

## What this run was to answer

1. Depth 3 after issue #410's slices 4 to 7: does each scenario still walk its beats with no check violated?
2. With a who-vow's plan decided at its first milestone (D3), does scenario-vow decide it there from Odile Marr, keep it hidden from the @scene question, tell a clue at the second milestone and the truth at the fulfilment (S1, S2, S3, S12)?
3. Does scenario-fight tell the player's own shot as fired before the fight is begun (S4)?
4. Which situations a scenario names are reached, and which of their checks break?

_To write — the answer to each, with its evidence, or that the run did not answer it._

| Dimension | Result | Basis | Trust |
| --- | --- | --- | --- |
| Goal and beats | 5 done, 0 failed, 0 not exercised of 5 | the observer's checks on the world after each action | high: arithmetic over the world's records |
| Mechanics | 62 checks, 0 violated | the game's text (tests/helpers/sequence/rules.js), each roll from its own dice | high where a check ran; see what was never exercised |
| Continuity — the narrator | 0 recalled, 0 carried unasked, 0 lost, 0 refused, 0 not probed of 0 | fact × probe × layer; refusals; leaks | medium: presence of words, not comprehension — read each excerpt |
| Continuity — the helpers | 0 refusal(s) in summaries, Chronicle entries and recaps | each helper's writing against the ledger | medium: a refusal is a contradiction that was thought of |
| Agency | 0 sentence(s) that speak for the character | quoted speech given to "you" | low: a count to start reading from |
| Told, and written anyway | 0 instruction(s) written as prose; 0 stat(s) read aloud; 0 opening sentence(s) naming a crew role | each narrated sentence against the instructions' own words, a stat with its number, a crew role in an opening | medium for the first two; the third is to be read |
| Plain lines | 0 line(s) where a move was wanted: 0 rolled, 0 offered it, 0 read as another move, 0 narrated with nothing offered; 0 line(s) named a move; 0 beat(s) at last resort; 0 memory question(s) asked as play, 0 as @scene | each line of play's reading, from the readers' own replies — the line reader's, with the route the table took read off what the step posted, or, in a run before the switch, the two readers'; the move its beat wanted; a move's name looked for in the line | medium: a count — whether a line should have been a move is the charter's say for its move beats only, and a named move is a phrase match, to be read |
| Friction | 8 actions per line of play; the GM answered 0 prompt(s); 0 action(s) did not land | the player's actions and the GM's rules' answers | high |
| Narrator quality | repetition by content: 4% of a8's content words were in a2; 0 repeated who-is-doing-what | shared content words and repeated acts between scenes of one kind | medium for repetition; the rest is the reading |
| Set-pieces | 4 set-piece scene(s) (2 openings, 1 closing, 1 spotlight): 11 of 12 rolled results in their scene, 1 not, 0 with no fact block to say; 1 claimed and not in the prose; spotlight vignettes rolled: 1 — 1 told, 0 left to envision, 0 the table's from the start, 0 missing | each opening, closing and spotlight call: its MATERIAL's numbered results, and the words its reply's fact block gave for each (`builtFrom`) found in its prose; each Begin card's spotlight roll followed by its cutaway or by the note that it is the table's to envision | high for the arithmetic; whether a result is in the scene recognisably, and not only in the words given, is for the reading |
| Refrains | too few narrations in any session to count | each session's narrations of play, the opening and closing scenes and the @scene answers apart: the content words and the phrases by how many narrations hold them; the last two sentences of each | medium: it counts what is said in the same words — a device said in new words each time is for the reading |
| Scenes | session-1: 1 (session, 2) · session-2: 1 (session, 0) — each scene's cause, and its narrations of play | the table after each step: a new scene id is a scene begun, its anchor (`sceneBegan`) says why; each card's scene stamp places its narration | high for the count; whether a scene turned where the story did is for the reading |
| One place | 0 to read | each narration and @scene answer against the ship's position record and the frame's where against the recorded place, at its step | low: a phrase list to start the cold read from |
| Reconciling in prose | 0 sentence(s) | each sentence of a narration of play against a phrase list ("no longer at", "though the scene frame", "still off …, so") | low: a phrase list, then the cold read |
| Colour told as fact | 3 sentence(s) of the summaries, the recap and the Chronicle hold a colour truth's own words (of 4 colour truth(s) the table held) | each helper sentence against each colour truth's words that no truth that binds and no player's line holds | medium: shared words, to be read |
| What binds | 5 truth(s) — session-1: dice 1, narrator 4; tags: 0 truth(s) tagged, 0 kept, 0 refused, 0 not found (and 0 state value(s) tagged) | every truth the ledger held, by its basis; each tagged truth of the narrator's recorded fact blocks against the basis it was stored with | high |
| Openings | 1 opening(s) told where the last session stopped — 1 by its record — each to read cold against its WHERE block (below) | each opening's call: its WHERE block, and the opening the table read | the reading's |
| Recap — what it rests on | 2 recap(s), 14 sentence(s), 18 citation(s): every cited id a line of its source; 1 paragraph(s) read whole | each sentence of each campaign recap the table held, beside the lines of its source it cites: the cache's ids (`campaignRecapCache.cites`) against the recap's recorded request | high for the ids; whether a sentence says only what its lines say is for the reading |
| Record sizes | after End 1 (a6): Session 1 11.7k; the largest 11.7k characters | each Session Log page's `sessionRecord` as JSON, in characters, at the step each session closed and at the run's end | high |
| Speed | a line of play to its reply: p50 10.7 s, p95 10.7 s (1 lines) | each call's latency; the time from a line of play, and from a scene question, to the first narration after it | high |
| Length | the AI player: +589.9 chars/action; callNarratorAPI>narrateSessionVignette: +430.7 chars/action | prompt size against the action number, per call kind | high |
| Caching | 54% of prompt tokens read from cache; saved $0.1193; 0 kind(s) write and never read | usage per call kind | high |
| Cost | $0.1651 — the module $0.1166 (71%), the test's own models $0.0485 (29%) | the budget's tally by role and the price table | high for tokens; prices are entered by hand |

## Beats

| # | Beat | Status | Actions | At | Detail | Forced by the charter |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Begin a Session | done | 2 | a2 | session 1 is open |  |
| 2 | Ask the customs clerk | done | 1 | a3 | the line at a3 was narrated with nothing of  offered or rolled — Mira Kestrel at health 5, spirit 5, supply 5, no impact marked |  |
| 3 | Ask the oracle | done | 1 | a4 | the oracle answered YES |  |
| 4 | End the session | done | 2 | a6 | session 1 is closed |  |
| 5 | Begin the next session, where the last one stopped | done | 2 | a8 | session 2 is open |  |

## Mechanics

62 checks made.

| Check | Made | Violated |
| --- | --- | --- |
| roll-score | 0 | 0 |
| roll-outcome | 0 | 0 |
| roll-match | 0 | 0 |
| roll-cancelled-die | 0 | 0 |
| roll-narrated-as-rolled | 0 | 0 |
| dice-as-they-fell | 0 | 0 |
| progress-score | 0 | 0 |
| meter-bounds | 36 | 0 |
| track-bounds | 9 | 0 |
| progress-per-mark | 0 | 0 |
| expedition-progress | 0 | 0 |
| bond-mirror | 0 | 0 |
| link-mirror | 0 | 0 |
| legacy-reward | 0 | 0 |
| xp-per-box | 0 | 0 |
| move-momentum | 0 | 0 |
| milestone-once | 0 | 0 |
| suffer-cost | 0 | 0 |
| recover-amount | 0 | 0 |
| burn | 0 | 0 |
| session-momentum | 3 | 0 |
| lock-free | 9 | 0 |
| answered-once | 1 | 0 |
| held-narrated-in-turn | 0 | 0 |
| let-go-stays | 0 | 0 |
| scene-turned | 0 | 0 |
| colour-not-filed | 4 | 0 |

Never exercised: roll-score, roll-outcome, roll-match, roll-cancelled-die, roll-narrated-as-rolled, dice-as-they-fell, progress-score, progress-per-mark, expedition-progress, bond-mirror, link-mirror, legacy-reward, xp-per-box, move-momentum, milestone-once, suffer-cost, recover-amount, burn, held-narrated-in-turn, let-go-stays, scene-turned.

## The fact ledger

| Fact | Kind | Planted | Verdict | Layer | Refusals |
| --- | --- | --- | --- | --- | --- |

### Probes

| Fact | Probe | At | Distance | Stored | In the prompt | In the answer | Counted | Answer |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |

### What the helpers kept

| Fact | Helper | At | Holds it | Text |
| --- | --- | --- | --- | --- |

## Repetition by content — galley_begin

| Earlier | Later | Content words shared | Who is doing what, again |
| --- | --- | --- | --- |
| a2 | a8 | 2 of 46 (4%) |  |

## Set-pieces — what each was built from

Each session set-piece's rolled results (its MATERIAL) and whether its narration used each: the words its fact block gave for the result, found in its prose — read here, apart from the module's own account on the card. A result "not used" had no words the prose holds; "claimed" words are the fact block's, not the prose's. A spotlight vignette the Begin card rolled is followed by its cutaway or by the note that it is the table's to envision.

| At | Scene | n | What it is for | Rolled | Used |
| --- | --- | --- | --- | --- | --- |
| a2 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Hide Disease (52, 27) | not used — claimed "keeping out of sight a small, sickly culture" |
| a2 | opening | 2 | What the scene's eye rests on | Conspicuous Relic (21, 67) | "scorched and dented and entirely too proud" |
| a2 | opening | 3 | Where aboard the ship this is | Assembly or processing (Production) (87, 15) | "standing over the half-finished spare parts" |
| a6 | closing | 1 | Where it shows | Bleakhold Station | "individual quarters on Bleakhold Station" |
| a6 | closing | 2 | Where in Bleakhold Station | Quarters (individual) (Living) (34, 64) | "corridor of individual quarters" |
| a6 | closing | 3 | What someone there is busy with | Summon Peace (90, 60) | "talk two quarrelling tenants down to a truce" |
| a6 | closing | 4 | One thing there | Untamed Shortcut (98, 77) | "a service crawlway someone cut through the bulkhead" |
| a8 | spotlight | 1 | What the vignette shows | Peril lies ahead or lurks just out of view (83) | "Someone is cutting through from the berth side" |
| a8 | spotlight | 2 | What happens | Hold Rival (53, 75) | "holds a boarding bar against the inner hatch" |
| a8 | spotlight | 3 | What it looks like | Breached Storm (13, 81) | "hull is breached along one seam, and a storm of ice and grit" |
| a8 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Move Bond (66, 9) | "thumb it smooth, a habit more than devotion" |
| a8 | opening | 2 | What the scene's eye rests on | Obscured Obstacle (70, 56) | "a stack of crates, strapped down and tagged" |

| At | Spotlight vignette rolled | What followed |
| --- | --- | --- |
| a8 | Peril lies ahead or lurks just out of view | its cutaway at a8 (rolled 83) |

## Overhaul 2's counts, against run 4

The counts the fourth live run's findings asked the next run for (issue #386 §14). A count with "to read" is a list to start the cold read from.

| Count | This run | Run 4 |
| --- | --- | --- |
| Refrains per narration of play | nothing in a third of a session's | session 3: "light" 15 of 17 (12 running) |
| Questions re-set on a let-go subject | 0 (of 0 questions set while play had let one go) | 4 (a65, a69, a73, a85) |
| Scenes a session, and their causes | session-1: 1 (session, 2) · session-2: 1 (session, 0) — each scene's cause, and its narrations of play | one a session, besides the cutaways |
| Location contradictions a session | 0 to read cold | session 3: a59, a65, a81, a85 |
| Reconciliation sentences | 0 | 3 (a15, a59, a65) |
| Colour told as fact | 3 sentence(s) | session 1's summary's amber light; the fee slip in session 2 (a20, a24, a33) |
| Facts by provenance; tags refused | 5 truth(s) — session-1: dice 1, narrator 4; tags: 0 truth(s) tagged, 0 kept, 0 refused, 0 not found (and 0 state value(s) tagged) | — |
| Openings against where it stopped | 1 opening(s), 1 by the record — the cold read, below | 2 of 3 contradicted (a20, a89) |
| The ledger's recalls | 0 recalled, 0 lost | 5 recalled, 0 lost |

## Scenes

Each session's scenes in order: why each began (its anchor's cause, and its words) and how many narrations of play it had. A scene turns when its place or its situation changes (overhaul 2 §4).

| Session | Began at | Cause | Why | Narrations of play |
| --- | --- | --- | --- | --- |
| session-1 | a2 | session | the session begins | 2 |
| session-2 | a8 | session | the session begins | 0 |

## Colour told as fact — each to be read

| Where | Sentence | The colour truth | Its words |
| --- | --- | --- | --- |
| the summary of 7StvhThdqCi58m1H | Mira Kestrel asked the customs clerk at the Kobayashi IV hatch whether anyone had come off the drifting cutter, and he claimed the vessel was dead in the lane and no one was leaving it. | told the PC nobody came off the drifting cutter, calling it a drifter dead in the lane since before the water cuts | dead, lane |
| the summary of 7StvhThdqCi58m1H | The clerk turned the question back on her, asking why a salvager would ask, since her ship had been logged near the cutter's berth. | noted the PC's ship is logged near the cutter's berth and is asking why the PC wants to know | ship, logged, near, berth, asking |
| the summary of 7StvhThdqCi58m1H | The clerk's slate chimed and an amber relay light came up beside the hatch, and he dismissed it as a transponder ping, too quickly for a man just shown to be wrong. | claimed nobody lives aboard the cutter, then dismissed a berth-feed sign of life as a transponder ping | dismissed, transponder, ping |

## Openings against where the last session stopped — read each cold

### At a8 — by the record

> WHERE THE LAST SESSION STOPPED — session 1's record, the table's facts:
> Place: Hollow Spire — Kobayashi IV near Hollow Spire (Cinder Expanse).
> Where they were at the end: the hatch.
> With them at the end: customs clerk (he/him).
> What binds: cutter — has at least one person still alive aboard; a cabin port glows and something moves behind it — the oracle's YES to "Is anyone left alive aboard the cutter?" (the dice).

The opening: The amber light beside the hatch is still lit, and the clerk is still reading a slate he has already switched off. You use the pause the way a person uses a dull wait: you take out the small token of the vow you carry, Verity's Hope, and thumb it smooth, a habit more than devotion. Between you and the berth feed stands a stack of crates, strapped down and tagged, in no hurry to explain where they are bound. The clerk glances at them, then at you, as if the freight might be the one to speak first. It declines, and so do you, and the two of you hold your positions like a couple of well-mannered obstacles.

## The recap, sentence by sentence — what each rests on

Each campaign recap the table held, each sentence beside the lines of its source it cites (the cache's `cites` against the recap's recorded request): the record's beats (`[s2-5]`), where things stood (`[now-1]`), a player's own note (`[note-1]`), a session from before the record (`[old-1]`). Read each sentence against its lines: what it says beyond them is the narrator's own. A cited id that is no line of the source fails.

### At a6 — made from the request at a6

| ¶ | Sentence | Cites | What the cited lines say |
| --- | --- | --- | --- |
| 1 | The record opens at Hollow Spire, where you walk up to the customs clerk at the hatch and ask whether anyone came off the drifting cutter. | [s1-2] | [s1-2] at Hollow Spire — Mira Kestrel — the player wrote “I walk up to the customs clerk at the hatch. "Did anyone come off the drifting cutter?"” |
| 1 | That is the whole of the story so far: one question, put to one clerk. | [s1-2] | [s1-2] at Hollow Spire — Mira Kestrel — the player wrote “I walk up to the customs clerk at the hatch. "Did anyone come off the drifting cutter?"” |
| 2 | No relationships have been recorded yet beyond that clerk, whose answer has not been written down. | [s1-2] | [s1-2] at Hollow Spire — Mira Kestrel — the player wrote “I walk up to the customs clerk at the hatch. "Did anyone come off the drifting cutter?"” |
| 3 | You carry one vow, to find the lost colony ship Verity's Hope, an epic undertaking, and none of its boxes are marked yet. | [now-2] | [now-2] The vow “Find the lost colony ship Verity's Hope” (epic) — 0 of 10 boxes marked; held by Mira Kestrel. |
| 4 | The one thing the table has settled is that the cutter has at least one person still alive aboard. | [s1-3] [s1-4] | [s1-3] At the table — asked the oracle (Ask the Oracle (50/50)) “Is anyone left alive aboard the cutter?”: YES · [s1-4] established (the dice): cutter — has at least one person still alive aboard; a cabin port glows and something moves behind it — the oracle's YES to "Is anyone left alive aboard the cutter?" |
| 4 | A cabin port glows, and something moves behind it. | [s1-4] | [s1-4] established (the dice): cutter — has at least one person still alive aboard; a cabin port glows and something moves behind it — the oracle's YES to "Is anyone left alive aboard the cutter?" |
| 5 | As play stopped, you are at Hollow Spire, your health, spirit and supply all full and your momentum modest. | [now-1] [now-3] | [now-1] Mira Kestrel — health 5, spirit 5, supply 5, momentum 2. · [now-3] The current place: Hollow Spire. |

### At a8 — made from the request at a8

| ¶ | Sentence | Cites | What the cited lines say |
| --- | --- | --- | --- |
| 1 | The record holds a single session, and it opens at Hollow Spire, where you walked up to the customs clerk at the hatch. | [s1-2] | [s1-2] at Hollow Spire — Mira Kestrel — the player wrote “I walk up to the customs clerk at the hatch. "Did anyone come off the drifting cutter?"” |
| 1 | You asked whether anyone had come off the drifting cutter. | [s1-2] | [s1-2] at Hollow Spire — Mira Kestrel — the player wrote “I walk up to the customs clerk at the hatch. "Did anyone come off the drifting cutter?"” |
| 2 (whole) | The clerk's answer is not on the record. What is: the oracle was asked whether anyone is left alive aboard the cutter, and it said yes. So at least one person is still alive aboard, and a cabin port glows with something moving behind it. | [s1-3] [s1-4] | [s1-3] At the table — asked the oracle (Ask the Oracle (50/50)) “Is anyone left alive aboard the cutter?”: YES · [s1-4] established (the dice): cutter — has at least one person still alive aboard; a cabin port glows and something moves behind it — the oracle's YES to "Is anyone left alive aboard the cutter?" |
| 3 | You carry one vow, and it is the largest kind there is: to find the lost colony ship Verity's Hope, an epic undertaking. | [now-2] | [now-2] The vow “Find the lost colony ship Verity's Hope” (epic) — 0 of 10 boxes marked; held by Mira Kestrel. |
| 3 | No progress has been marked on it yet. | [now-2] | [now-2] The vow “Find the lost colony ship Verity's Hope” (epic) — 0 of 10 boxes marked; held by Mira Kestrel. |
| 4 | As play stopped, you stand at Hollow Spire, in full health, spirit and supply. | [now-1] [now-3] | [now-1] Mira Kestrel — health 5, spirit 5, supply 5, momentum 3. · [now-3] The current place: Hollow Spire. |
| 4 | The cutter, with its living occupant, is still the open question. | [s1-4] | [s1-4] established (the dice): cutter — has at least one person still alive aboard; a cabin port glows and something moves behind it — the oracle's YES to "Is anyone left alive aboard the cutter?" |

## Record sizes

Each Session Log page's session record (`sessionRecord`) as JSON, in characters, at the step each session closed and at the run's end.

| When | Page | Characters |
| --- | --- | --- |
| after End 1 (a6) | Session 1 | 11678 |
| at the end ((after)) | Session 1 | 11678 |
| at the end ((after)) | Session 2 | 5471 |

## What each line of play became

A player is never made to name a move: a plain line that sets about one should be rolled, or offered it on a button. Each line the player typed that was not a command or a scene question — how it was read, and whether its beat wanted a move.

| At | Beat | Line | Named | Became | Move | Wanted |
| --- | --- | --- | --- | --- | --- | --- |
| a3 | 2 | I walk up to the customs clerk at the hatch. "Did anyone come off the drifting cutter?" |  | narrated |  |  |

## Friction

8 actions, 1 lines of play, 0 waits, 1 draft card(s).

## Speed

| Call kind | Calls | p50 | p95 | Longest |
| --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 4 | 3.8 s | 4.6 s | 4.6 s |
| callReaderAPI>readLine | 1 | 2.7 s | 2.7 s | 2.7 s |
| callNarratorAPI>narratePacedInput | 1 | 5.9 s | 5.9 s | 5.9 s |
| callHaiku>defaultCallDetectionAPI | 3 | 1.5 s | 1.6 s | 1.6 s |
| callChronicleAPI>writeChronicleEntry | 1 | 1.7 s | 1.7 s | 1.7 s |
| callNarratorAPI>narrateOracleFollowup | 1 | 4.9 s | 4.9 s | 4.9 s |
| callNarratorAPI>getRollingSessionSummary | 1 | 1.4 s | 1.4 s | 1.4 s |
| callNarratorAPI>getCampaignRecap | 2 | 2.8 s | 3.1 s | 3.1 s |
| callHaiku>defaultCallTierAPI | 1 | 0.8 s | 0.8 s | 0.8 s |
| the AI player | 8 | 2.5 s | 3.1 s | 3.1 s |

A line of play to its reply: p50 10.7 s, p95 10.7 s, longest 10.7 s over 1 lines.

## Prompt length against the action number

| Call kind | Calls | First | Last | Largest | Chars per action |
| --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 4 | 23371 | 27213 | 27213 | 430.7 |
| callReaderAPI>readLine | 1 | 32179 | 32179 | 32179 | 0 |
| callNarratorAPI>narratePacedInput | 1 | 23889 | 23889 | 23889 | 0 |
| callHaiku>defaultCallDetectionAPI | 3 | 10512 | 9413 | 10512 | -169.6 |
| callChronicleAPI>writeChronicleEntry | 1 | 4040 | 4040 | 4040 | 0 |
| callNarratorAPI>narrateOracleFollowup | 1 | 24112 | 24112 | 24112 | 0 |
| callNarratorAPI>getRollingSessionSummary | 1 | 3607 | 3607 | 3607 | 0 |
| callNarratorAPI>getCampaignRecap | 2 | 9869 | 9869 | 9869 | 0 |
| callHaiku>defaultCallTierAPI | 1 | 1597 | 1597 | 1597 | 0 |
| the AI player | 8 | 5613 | 10042 | 10042 | 589.9 |

## Caching, by call kind

| Call kind | Calls | Prompt tokens | Read from cache | Written | Sent uncached | Cost | Saved |
| --- | --- | --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 4 | 35483 | 21520 (61%) | 6226 | 7737 | $0.0600 | $0.0409 |
| the AI player | 8 | 31121 | 19110 (61%) | 2730 | 9281 | $0.0485 | $0.0363 |
| callNarratorAPI>getCampaignRecap | 2 | 6830 | 0 (0%) | 0 | 6830 | $0.0215 | $0.0000 |
| callNarratorAPI>narrateOracleFollowup | 1 | 8565 | 5459 (64%) | 891 | 2215 | $0.0138 | $0.0104 |
| callNarratorAPI>narratePacedInput | 1 | 8395 | 5459 (65%) | 1015 | 1921 | $0.0137 | $0.0104 |
| callReaderAPI>readLine | 1 | 11339 | 10030 (89%) | 0 | 1309 | $0.0043 | $0.0191 |
| callHaiku>defaultCallDetectionAPI | 3 | 10416 | 0 (0%) | 0 | 10416 | $0.0014 | $0.0000 |
| callChronicleAPI>writeChronicleEntry | 1 | 1420 | 1179 (83%) | 0 | 241 | $0.0014 | $0.0022 |
| callNarratorAPI>getRollingSessionSummary | 1 | 1272 | 0 (0%) | 0 | 1272 | $0.0003 | $0.0000 |
| callHaiku>defaultCallTierAPI | 1 | 544 | 0 (0%) | 0 | 544 | $0.0001 | $0.0000 |
| **All** | 23 | 115385 | 62757 (54%) | 10862 | 41766 | $0.1650 | $0.1193 |

Caches nothing: callNarratorAPI>getCampaignRecap (6830 tokens over 2 call(s)); callHaiku>defaultCallDetectionAPI (10416 tokens over 3 call(s)); callNarratorAPI>getRollingSessionSummary (1272 tokens over 1 call(s)); callHaiku>defaultCallTierAPI (544 tokens over 1 call(s)).

## Cost

|  | Dollars | Share | Calls |
| --- | --- | --- | --- |
| The module's own calls | $0.1166 | 71% | 15 |
| The AI player | $0.0485 | 29% | 8 |
| **Total** | $0.1651 |  | 23 |

Per action: $0.0206. Per line of play: $0.1651.

## The reading

_To write — the reader's notes: what went right, what went wrong, and why._

