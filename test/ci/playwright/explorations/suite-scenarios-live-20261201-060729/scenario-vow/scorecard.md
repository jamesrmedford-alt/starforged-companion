# scenario-vow — scorecard

Run `scenario-vow-live-20261201-061737` · live · class **pass** — 7 of 7 beats done; no check violated, no fact lost or refused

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
| Goal and beats | 7 done, 0 failed, 0 not exercised of 7 | the observer's checks on the world after each action | high: arithmetic over the world's records |
| Mechanics | 125 checks, 0 violated | the game's text (tests/helpers/sequence/rules.js), each roll from its own dice | high where a check ran; see what was never exercised |
| Continuity — the narrator | 0 recalled, 0 carried unasked, 0 lost, 0 refused, 0 not probed of 0 | fact × probe × layer; refusals; leaks | medium: presence of words, not comprehension — read each excerpt |
| Continuity — the helpers | 0 refusal(s) in summaries, Chronicle entries and recaps | each helper's writing against the ledger | medium: a refusal is a contradiction that was thought of |
| Agency | 1 sentence(s) that speak for the character | quoted speech given to "you" | low: a count to start reading from |
| Told, and written anyway | 0 instruction(s) written as prose; 0 stat(s) read aloud; 0 opening sentence(s) naming a crew role | each narrated sentence against the instructions' own words, a stat with its number, a crew role in an opening | medium for the first two; the third is to be read |
| Plain lines | 3 line(s) where a move was wanted: 0 rolled, 2 offered it, 1 read as another move, 0 narrated with nothing offered; 1 line(s) named a move (plain lines alone: 1 of 2 read); 1 beat(s) at last resort; 0 memory question(s) asked as play, 1 as @scene | each line of play's reading, from the readers' own replies — the line reader's, with the route the table took read off what the step posted, or, in a run before the switch, the two readers'; the move its beat wanted; a move's name looked for in the line | medium: a count — whether a line should have been a move is the charter's say for its move beats only, and a named move is a phrase match, to be read |
| Friction | 2.6 actions per line of play; the GM answered 6 prompt(s); 0 action(s) did not land | the player's actions and the GM's rules' answers | high |
| Narrator quality | no two scenes of one kind to compare | shared content words and repeated acts between scenes of one kind | medium for repetition; the rest is the reading |
| Set-pieces | 1 set-piece scene(s) (1 opening): 3 of 3 rolled results in their scene, 0 not, 0 with no fact block to say | each opening, closing and spotlight call: its MATERIAL's numbered results, and the words its reply's fact block gave for each (`builtFrom`) found in its prose; each Begin card's spotlight roll followed by its cutaway or by the note that it is the table's to envision | high for the arithmetic; whether a result is in the scene recognisably, and not only in the words given, is for the reading |
| Refrains | "slate" in 7 of session-1's 9 narrations of play (6 in a row; in 0 of its 1 @scene answers, counted apart); 20 word(s) and phrase(s), names apart, in a third or more of a session's narrations (session-1: 20); scene by scene: "foreman" in 7 of a scene's 9 (session-1); 2 of 9 narrations end on someone waiting, watching or still | each session's narrations of play, the opening and closing scenes and the @scene answers apart: the content words and the phrases by how many narrations hold them; the last two sentences of each | medium: it counts what is said in the same words — a device said in new words each time is for the reading |
| Scenes | session-1: 1 (session, 8) — each scene's cause, and its narrations of play | the table after each step: a new scene id is a scene begun, its anchor (`sceneBegan`) says why; each card's scene stamp places its narration | high for the count; whether a scene turned where the story did is for the reading |
| One place | 0 to read | each narration and @scene answer against the ship's position record and the frame's where against the recorded place, at its step | low: a phrase list to start the cold read from |
| Reconciling in prose | 0 sentence(s) | each sentence of a narration of play against a phrase list ("no longer at", "though the scene frame", "still off …, so") | low: a phrase list, then the cold read |
| Colour told as fact | 3 sentence(s) of the summaries, the recap and the Chronicle hold a colour truth's own words (of 6 colour truth(s) the table held) | each helper sentence against each colour truth's words that no truth that binds and no player's line holds | medium: shared words, to be read |
| What binds | 12 truth(s) — session-1: player 3, dice 2, gm 1, narrator 6; tags: 3 truth(s) tagged, 3 kept, 0 refused, 0 not found (and 1 state value(s) tagged) | every truth the ledger held, by its basis; each tagged truth of the narrator's recorded fact blocks against the basis it was stored with | high |
| Record sizes | no End a Session; the largest 31.1k characters | each Session Log page's `sessionRecord` as JSON, in characters, at the step each session closed and at the run's end | high |
| Speed | a line of play to its reply: p50 9.0 s, p95 16.1 s (4 lines); a scene question to its answer: p50 3.0 s, p95 3.0 s (1) | each call's latency; the time from a line of play, and from a scene question, to the first narration after it | high |
| Length | callNarratorAPI>narratePacedInput: +1982.7 chars/action; callNarratorAPI>narrateResolution: +551.1 chars/action | prompt size against the action number, per call kind | high |
| Caching | 57% of prompt tokens read from cache; saved $0.3018; 0 kind(s) write and never read | usage per call kind | high |
| Cost | $0.3546 — the module $0.2508 (71%), the test's own models $0.1038 (29%) | the budget's tally by role and the price table | high for tokens; prices are entered by hand |

## Beats

| # | Beat | Status | Actions | At | Detail | Forced by the charter |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Begin a Session, writing a vow in its window | done | 2 | a2 | session 1 is open; the troublesome vow "Find who sold the convoy routes to the raiders" is on the sheet at 0 ticks |  |
| 2 | Ask at the harbour office, before the vow is sworn | done | 1 | a3 | the line at a3 was narrated with nothing of  offered or rolled — Mira Kestrel at health 5, spirit 5, supply 5, no impact marked |  |
| 3 | Swear the vow, once someone has been met | done | 1 | a4 | session 1 is open; the troublesome vow "Find who sold the convoy routes to the raiders" is on the sheet at 0 ticks |  |
| 4 | A step toward the vow, said in the fiction: its first milestone | done | 2 | a6 | the vow "Find who sold the convoy routes to the raiders" went from 0 to 12 ticks, the milestone offered at a5 |  |
| 5 | Ask the table who sold the routes, while it is hidden | done | 1 | a7 | the scene question at a7 was answered in 2 sentence(s), and nothing of the answer was written back: "The story has not established who sold them. You know only that the routes were copied from inside the harbour office, and the foreman, who keeps the night ledg" |  |
| 6 | A second step toward the vow: its next milestone | done | 4 | a11 | the vow "Find who sold the convoy routes to the raiders" went from 12 to 24 ticks, the milestone offered at a9 |  |
| 7 | Fulfill Your Vow, and tell what it found | done | 2 | a13 | the vow "Find who sold the convoy routes to the raiders" is fulfilled (strong_hit); its truth is told ("Odile Marr copied the convoy routes from the manifests she logs and sold them to the raiders. She spreads the blame towa") — the narration: ""I wouldn't, if I were you." Odile Marr says it quietly as you lay the key log and the torn page side by side on the counter. The rewritten entry matches her ow" |  |

## Mechanics

125 checks made.

| Check | Made | Violated |
| --- | --- | --- |
| roll-score | 2 | 0 |
| roll-outcome | 3 | 0 |
| roll-match | 3 | 0 |
| roll-cancelled-die | 2 | 0 |
| roll-narrated-as-rolled | 3 | 0 |
| dice-as-they-fell | 3 | 0 |
| progress-score | 1 | 0 |
| meter-bounds | 56 | 0 |
| track-bounds | 27 | 0 |
| progress-per-mark | 2 | 0 |
| expedition-progress | 0 | 0 |
| bond-mirror | 0 | 0 |
| link-mirror | 0 | 0 |
| legacy-reward | 1 | 0 |
| xp-per-box | 0 | 0 |
| move-momentum | 2 | 0 |
| milestone-once | 0 | 0 |
| suffer-cost | 0 | 0 |
| recover-amount | 0 | 0 |
| burn | 0 | 0 |
| session-momentum | 1 | 0 |
| lock-free | 14 | 0 |
| answered-once | 5 | 0 |
| held-narrated-in-turn | 0 | 0 |
| let-go-stays | 0 | 0 |
| scene-turned | 0 | 0 |
| colour-not-filed | 0 | 0 |

### Rolls

| Step | Move | Outcome | Dice | Scripted |
| --- | --- | --- | --- | --- |
| a4 | swear_an_iron_vow | weak_hit | Action: 4 + 2 = 6 \| Challenge: 2, 10 |  |
| a8 | gather_information | weak_hit | Action: 1 + 3 = 4 \| Challenge: 5, 2 |  |
| a13 | fulfill_your_vow | strong_hit | Progress: 6 \| Challenge: 1, 2 | yes |

Never exercised: expedition-progress, bond-mirror, link-mirror, xp-per-box, milestone-once, suffer-cost, recover-amount, burn, held-narrated-in-turn, let-go-stays, scene-turned, colour-not-filed.

## The fact ledger

| Fact | Kind | Planted | Verdict | Layer | Refusals |
| --- | --- | --- | --- | --- | --- |

### Probes

| Fact | Probe | At | Distance | Stored | In the prompt | In the answer | Counted | Answer |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |

### What the helpers kept

| Fact | Helper | At | Holds it | Text |
| --- | --- | --- | --- | --- |

## Hidden plans

| Plan | Made | Revealed | Suspected leaks |
| --- | --- | --- | --- |
| access to the foreman's night ledgers | a6 | not revealed | none |
| Find who sold the convoy routes to the raiders | a6 | a13 | none |

## Set-pieces — what each was built from

Each session set-piece's rolled results (its MATERIAL) and whether its narration used each: the words its fact block gave for the result, found in its prose — read here, apart from the module's own account on the card. A result "not used" had no words the prose holds; "claimed" words are the fact block's, not the prose's. A spotlight vignette the Begin card rolled is followed by its cutaway or by the note that it is the table's to envision.

| At | Scene | n | What it is for | Rolled | Used |
| --- | --- | --- | --- | --- | --- |
| a2 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Breach Fellowship (15, 37) | "tried to cheat the ship's meager schedule" |
| a2 | opening | 2 | What the scene's eye rests on | Depleted Container (31, 18) | "last ration tin is open in front of you" |
| a2 | opening | 3 | Where aboard the ship this is | Mess hall or dining (Living) (38, 34) | "alone in the mess" |

## Refrains — what each session's narrations keep returning to

The words and the phrases that are in a third or more of a session's narrations of play (and at least three), with the longest run of narrations in a row that hold each — and how the narrations end. A name (a word the session never writes without its capital) is listed as one: who a session is about is no refrain. The opening and closing scenes are apart (above), and so are the answers to `@scene` questions — an answer is a camera on what the story holds; how many of them hold each is said beside it. A count to start reading from: what is said in the same words.

### session-1 — 9 narrations of play, and 1 @scene answers counted apart

|  | What | In | Longest run | At |
| --- | --- | --- | --- | --- |
| name | marr | 9 of 9 (100%); 0 of 1 answers | 9 | a3 a4 a5 a6 a8 a9 a10 a13 |
| name | odile | 9 of 9 (100%); 0 of 1 answers | 9 | a3 a4 a5 a6 a8 a9 a10 a13 |
| word | slate | 7 of 9 (78%); 0 of 1 answers | 6 | a3 a4 a5 a6 a8 a13 |
| word | foreman | 7 of 9 (78%); 1 of 1 answers | 5 | a3 a4 a5 a6 a8 a9 a13 |
| word | door | 6 of 9 (67%); 0 of 1 answers | 5 | a3 a4 a5 a6 a8 a9 |
| word | counter | 6 of 9 (67%); 0 of 1 answers | 3 | a3 a4 a9 a10 a13 |
| word | cage | 6 of 9 (67%); 0 of 1 answers | 2 | a3 a4 a5 a8 a10 a13 |
| word | outside | 5 of 9 (56%); 0 of 1 answers | 4 | a5 a6 a8 a9 a13 |
| word | page | 5 of 9 (56%); 0 of 1 answers | 4 | a5 a6 a8 a9 a13 |
| word | chain | 4 of 9 (44%); 0 of 1 answers | 2 | a4 a9 a10 |
| word | number | 3 of 9 (33%); 0 of 1 answers | 3 | a8 a9 a10 |
| word | office | 3 of 9 (33%); 1 of 1 answers | 3 | a4 a5 a6 |
| word | palm | 3 of 9 (33%); 0 of 1 answers | 3 | a4 a5 |
| word | scraped | 3 of 9 (33%); 0 of 1 answers | 3 | a8 a9 a10 |
| word | tread | 3 of 9 (33%); 0 of 1 answers | 3 | a4 a5 a6 |
| word | eyes | 3 of 9 (33%); 0 of 1 answers | 2 | a4 a5 a9 |
| word | flat | 3 of 9 (33%); 0 of 1 answers | 2 | a4 a5 a6 |
| word | hand | 3 of 9 (33%); 0 of 1 answers | 2 | a8 a9 a13 |
| word | stopped | 3 of 9 (33%); 0 of 1 answers | 2 | a4 a9 a10 |
| word | thumb | 3 of 9 (33%); 0 of 1 answers | 2 | a4 a6 a8 |
| word | torn | 3 of 9 (33%); 0 of 1 answers | 1 | a5 a9 a13 |
| name | odile marr | 5 of 9 (56%); 0 of 1 answers | 3 | a3 a4 a10 a13 |
| name | odile marr's | 4 of 9 (44%); 0 of 1 answers | 4 | a5 a6 a8 a9 |
| phrase | torn page | 3 of 9 (33%); 0 of 1 answers | 1 | a5 a9 a13 |

Three-letter words in a third or more, counted apart from the rows above: "key" 6 of 9 (a3 a6 a8 a9 a10 a13); "log" 4 of 9 (a3 a8 a10 a13); "jug" 3 of 9 (a3 a4); "ink" 3 of 9 (a5 a8 a10).

Endings that leave someone waiting, watching or still: 2 of 9 — a9: … breath for the next number, and the cold chain under the counter has not stopped swaying.; a10: …She does not ask what you have found, which is its own kind of answer..

## Overhaul 2's counts, against run 4

The counts the fourth live run's findings asked the next run for (issue #386 §14). A count with "to read" is a list to start the cold read from.

| Count | This run | Run 4 |
| --- | --- | --- |
| Refrains per narration of play | "slate" in 7 of session-1's 9 (6 running); scene by scene "foreman" 7 of 9 | session 3: "light" 15 of 17 (12 running) |
| Questions re-set on a let-go subject | 0 (of 0 questions set while play had let one go) | 4 (a65, a69, a73, a85) |
| Scenes a session, and their causes | session-1: 1 (session, 8) — each scene's cause, and its narrations of play | one a session, besides the cutaways |
| Location contradictions a session | 0 to read cold | session 3: a59, a65, a81, a85 |
| Reconciliation sentences | 0 | 3 (a15, a59, a65) |
| Colour told as fact | 3 sentence(s) | session 1's summary's amber light; the fee slip in session 2 (a20, a24, a33) |
| Facts by provenance; tags refused | 12 truth(s) — session-1: player 3, dice 2, gm 1, narrator 6; tags: 3 truth(s) tagged, 3 kept, 0 refused, 0 not found (and 1 state value(s) tagged) | — |
| Openings against where it stopped | none told where a last session stopped | 2 of 3 contradicted (a20, a89) |
| The ledger's recalls | 0 recalled, 0 lost | 5 recalled, 0 lost |

## Scenes

Each session's scenes in order: why each began (its anchor's cause, and its words) and how many narrations of play it had. A scene turns when its place or its situation changes (overhaul 2 §4).

| Session | Began at | Cause | Why | Narrations of play |
| --- | --- | --- | --- | --- |
| session-1 | a2 | session | the session begins | 8 |

## Colour told as fact — each to be read

| Where | Sentence | The colour truth | Its words |
| --- | --- | --- | --- |
| a Chronicle entry | Mira Kestrel laid the harbour office key log beside the torn ledger page and found the cage opened that night, no name beside it, and a number scraped out and rewritten. | the entry's number has been scraped out and rewritten in a newer hand | number, scraped, rewritten |
| a Chronicle entry | Mira Kestrel held the torn page before Odile Marr, who studied the scraped number and silently nodded her toward the door, a milestone on Mira's vow. | the entry's number has been scraped out and rewritten in a newer hand | number, scraped |
| a Chronicle entry | Mira Kestrel found the scraped key-log number re-inked, and Odile Marr's sweat and silence told her the woman knew. | the entry's number has been scraped out and rewritten in a newer hand | number, scraped |

## Record sizes

Each Session Log page's session record (`sessionRecord`) as JSON, in characters, at the step each session closed and at the run's end.

| When | Page | Characters |
| --- | --- | --- |
| at the end ((after)) | Session 1 | 31067 |

## Spoken for the character

| At | Scene | Sentence |
| --- | --- | --- |
| a4 |  | "I'll find who sold the convoy routes to the raiders," you say, low enough that the clerk can pretend not to hear, and the iron takes the words without a sound. |

## What each line of play became

A player is never made to name a move: a plain line that sets about one should be rolled, or offered it on a button. Each line the player typed that was not a command or a scene question — how it was read, and whether its beat wanted a move.

| At | Beat | Line | Named | Became | Move | Wanted |
| --- | --- | --- | --- | --- | --- | --- |
| a3 | 2 | I step up to the Hollow Spire harbour office counter and ask Odile Marr, the clerk there, who handles the convoy manifests. She says the off |  | narrated |  |  |
| a5 | 4 | I slip the torn ledger page from the foreman's cage into my hand: the convoy routes were copied from inside the harbour office, and this pag |  | offered | reach_a_milestone | reach_a_milestone |
| a8 | 6 | I draw the harbour office's key log for the night the routes were copied and lay it beside the torn ledger page, the two sheets side by side |  | rolled — **not what was wanted** | gather_information | reach_a_milestone |
| a9 | 6 | This is a milestone on my vow. | milestone | offered | reach_a_milestone | reach_a_milestone |

Beats that came to their last resort (the move named, after plain lines brought nothing): 6.

## Friction

13 actions, 5 lines of play, 0 waits, 2 draft card(s).

| What the GM's rules answered | Times |
| --- | --- |
| accepted the proposed move | 5 |
| answered "Who are you interacting with?" with "No specific entity" | 1 |

## Speed

| Call kind | Calls | p50 | p95 | Longest |
| --- | --- | --- | --- | --- |
| callRewardModel>proposeRewards | 1 | 0.9 s | 0.9 s | 0.9 s |
| callNarratorAPI>narrateSessionVignette | 1 | 3.6 s | 3.6 s | 3.6 s |
| callHaiku>defaultCallTierAPI | 2 | 1.0 s | 1.3 s | 1.3 s |
| callReaderAPI>readLine | 5 | 1.9 s | 2.3 s | 2.3 s |
| callNarratorAPI>narratePacedInput | 3 | 4.5 s | 4.7 s | 4.7 s |
| callHaiku>defaultCallDetectionAPI | 5 | 0.9 s | 1.9 s | 1.9 s |
| callChronicleAPI>writeChronicleEntry | 8 | 0.9 s | 1.7 s | 1.7 s |
| defaultClassifyImplicit>resolveRelevance | 2 | 0.4 s | 0.5 s | 0.5 s |
| callNarratorAPI>call | 1 | 3.4 s | 3.4 s | 3.4 s |
| callNarratorAPI>narrateResolution | 5 | 4.4 s | 8.8 s | 8.8 s |
| callNarratorAPI>interrogateScene | 1 | 0.7 s | 0.7 s | 0.7 s |
| the AI player | 13 | 2.8 s | 4.5 s | 4.5 s |

A line of play to its reply: p50 9.0 s, p95 16.1 s, longest 16.1 s over 4 lines. A scene question to its answer: p50 3.0 s, p95 3.0 s, longest 3.0 s over 1.

## Prompt length against the action number

| Call kind | Calls | First | Last | Largest | Chars per action |
| --- | --- | --- | --- | --- | --- |
| callRewardModel>proposeRewards | 1 | 822 | 822 | 822 | 0 |
| callNarratorAPI>narrateSessionVignette | 1 | 23533 | 23533 | 23533 | 0 |
| callHaiku>defaultCallTierAPI | 2 | 1614 | 1415 | 1614 | -199 |
| callReaderAPI>readLine | 5 | 32321 | 33065 | 33223 | 213.8 |
| callNarratorAPI>narratePacedInput | 3 | 24533 | 37161 | 37161 | 1982.7 |
| callHaiku>defaultCallDetectionAPI | 5 | 10583 | 11078 | 11149 | 37.8 |
| callChronicleAPI>writeChronicleEntry | 8 | 4262 | 4448 | 4551 | 0.4 |
| defaultClassifyImplicit>resolveRelevance | 2 | 592 | 553 | 592 | -4.3 |
| callNarratorAPI>call | 1 | 25762 | 25762 | 25762 | 0 |
| callNarratorAPI>narrateResolution | 5 | 30057 | 35139 | 35139 | 551.1 |
| callNarratorAPI>interrogateScene | 1 | 23433 | 23433 | 23433 | 0 |
| the AI player | 13 | 7576 | 14015 | 14423 | 538.4 |

## Caching, by call kind

| Call kind | Calls | Prompt tokens | Read from cache | Written | Sent uncached | Cost | Saved |
| --- | --- | --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narrateResolution | 5 | 58605 | 28320 (48%) | 8863 | 21422 | $0.1107 | $0.0538 |
| the AI player | 13 | 70874 | 39960 (56%) | 3330 | 27584 | $0.1038 | $0.0759 |
| callNarratorAPI>narratePacedInput | 3 | 33026 | 17843 (54%) | 3045 | 12138 | $0.0524 | $0.0339 |
| callReaderAPI>readLine | 5 | 57425 | 49882 (87%) | 0 | 7543 | $0.0273 | $0.0948 |
| callNarratorAPI>narrateSessionVignette | 1 | 8365 | 4471 (53%) | 2301 | 1593 | $0.0170 | $0.0085 |
| callNarratorAPI>call | 1 | 9190 | 4471 (49%) | 2038 | 2681 | $0.0166 | $0.0085 |
| callChronicleAPI>writeChronicleEntry | 8 | 11880 | 9432 (79%) | 0 | 2448 | $0.0120 | $0.0179 |
| callNarratorAPI>interrogateScene | 1 | 8329 | 4471 (54%) | 1656 | 2202 | $0.0120 | $0.0085 |
| callHaiku>defaultCallDetectionAPI | 5 | 19279 | 0 (0%) | 0 | 19279 | $0.0024 | $0.0000 |
| callHaiku>defaultCallTierAPI | 2 | 1028 | 0 (0%) | 0 | 1028 | $0.0002 | $0.0000 |
| callRewardModel>proposeRewards | 1 | 328 | 0 (0%) | 0 | 328 | $0.0001 | $0.0000 |
| defaultClassifyImplicit>resolveRelevance | 2 | 432 | 0 (0%) | 0 | 432 | $0.0001 | $0.0000 |
| **All** | 47 | 278761 | 158850 (57%) | 21233 | 98678 | $0.3546 | $0.3018 |

Caches nothing: callHaiku>defaultCallDetectionAPI (19279 tokens over 5 call(s)); callHaiku>defaultCallTierAPI (1028 tokens over 2 call(s)); callRewardModel>proposeRewards (328 tokens over 1 call(s)); defaultClassifyImplicit>resolveRelevance (432 tokens over 2 call(s)).

## Cost

|  | Dollars | Share | Calls |
| --- | --- | --- | --- |
| The module's own calls | $0.2508 | 71% | 34 |
| The AI player | $0.1038 | 29% | 13 |
| **Total** | $0.3546 |  | 47 |

Per action: $0.0273. Per line of play: $0.0709.

## The reading

_To write — the reader's notes: what went right, what went wrong, and why._

