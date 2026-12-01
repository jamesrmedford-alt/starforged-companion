# scenario-vow — scorecard

Run `scenario-vow-live-20261201-153616` · live · class **walked** — 7 of 7 beats done; no check violated, no fact lost, refused or recalled only in part

`walked` says the charter was walked and the mechanical checks and the ledger held. It reads no sentence of narration: the prose is `prose-score.mjs`'s and the reader's.

## The cold read

_To write before anything below — `transcript.md` read straight through by a reader who has seen neither the charter, this run's questions nor the fixes it was to verify (in a Claude Code session, a sub-agent handed that one file), asked what the session was like to play: what a player would complain of, what repeats, what makes no sense, what the player was made to do. Its findings, each then checked against the evidence — and, first, what the charter itself made the player do that a person at the table would not._

## What this run was to answer

1. After [scene], [place], [oracle] and [dice] were cut from every narration's request: do all ten scenarios still pass, beat by beat?
2. Does a scene's first narration still open where the characters are, now told by the scene's head alone?
3. scenario-break: is the oracle's answer still told as given, with no line saying it twice?
4. scenario-vow: with the closing paragraph naming every plan to decide, is the vow's plan decided at its first milestone and nothing else decided by mistake?

_To write — the answer to each, with its evidence, or that the run did not answer it._

| Dimension | Result | Basis | Trust |
| --- | --- | --- | --- |
| Goal and beats | 7 done, 0 failed, 0 not exercised of 7 | the observer's checks on the world after each action | high: arithmetic over the world's records |
| Mechanics | 111 checks, 0 violated | the game's text (tests/helpers/sequence/rules.js), each roll from its own dice | high where a check ran; see what was never exercised |
| Continuity — the narrator | 0 recalled, 0 in part, 0 carried unasked, 0 lost, 0 refused, 0 not probed of 0 | fact × probe × layer, each answer against every part of the fact its question asks for; refusals; leaks | medium: presence of words, not comprehension — read each excerpt |
| Continuity — the helpers | 0 refusal(s) in summaries, Chronicle entries and recaps | each helper's writing against the ledger | medium: a refusal is a contradiction that was thought of |
| Agency | 1 sentence(s) that speak for the character | quoted speech given to "you" | low: a count to start reading from |
| Told, and written anyway | 0 instruction(s) written as prose; 0 stat(s) read aloud; 1 opening sentence(s) naming a crew role | each narrated sentence against the instructions' own words, a stat with its number, a crew role in an opening | medium for the first two; the third is to be read |
| Plain lines | 4 line(s) where a move was wanted: 1 rolled, 2 offered it, 1 read as another move, 0 narrated with nothing offered; 1 line(s) named a move (plain lines alone: 2 of 3 read); 1 beat(s) at last resort; 0 memory question(s) asked as play, 1 as @scene | each line of play's reading, from the readers' own replies — the line reader's, with the route the table took read off what the step posted, or, in a run before the switch, the two readers'; the move its beat wanted; a move's name looked for in the line | medium: a count — whether a line should have been a move is the charter's say for its move beats only, and a named move is a phrase match, to be read |
| Friction | 1.83 actions per line of play; the GM answered 7 prompt(s); 0 action(s) did not land | the player's actions and the GM's rules' answers | high |
| Narrator quality | no two scenes of one kind to compare | shared content words and repeated acts between scenes of one kind | medium for repetition; the rest is the reading |
| Set-pieces | 1 set-piece scene(s) (1 opening): 3 of 3 rolled results in their scene, 0 not, 0 with no fact block to say | each opening, closing and spotlight call: its MATERIAL's numbered results, and the words its reply's fact block gave for each (`builtFrom`) found in its prose; each Begin card's spotlight roll followed by its cutaway or by the note that it is the table's to envision | high for the arithmetic; whether a result is in the scene recognisably, and not only in the words given, is for the reading |
| Refrains | "foreman" in 8 of session-1's 9 narrations of play (7 in a row; in 0 of its 1 @scene answers, counted apart); 17 word(s) and phrase(s), names apart, in a third or more of a session's narrations (session-1: 17); scene by scene: "foreman" in 8 of a scene's 9 (session-1); 1 of 9 narrations end on someone waiting, watching or still | each session's narrations of play, the opening and closing scenes and the @scene answers apart: the content words and the phrases by how many narrations hold them; the last two sentences of each | medium: it counts what is said in the same words — a device said in new words each time is for the reading |
| Scenes | session-1: 1 (session, 8) — each scene's cause, and its narrations of play | the table after each step: a new scene id is a scene begun, its anchor (`sceneBegan`) says why; each card's scene stamp places its narration | high for the count; whether a scene turned where the story did is for the reading |
| One place | 0 to read | each narration and @scene answer against the ship's position record and the frame's where against the recorded place, at its step | low: a phrase list to start the cold read from |
| Reconciling in prose | 0 sentence(s) | each sentence of a narration of play against a phrase list ("no longer at", "though the scene frame", "still off …, so") | low: a phrase list, then the cold read |
| Colour told as fact | 1 sentence(s) of the summaries, the recap and the Chronicle hold a colour truth's own words (of 7 colour truth(s) the table held) | each helper sentence against each colour truth's words that no truth that binds and no player's line holds | medium: shared words, to be read |
| What binds | 12 truth(s) — session-1: player 2, dice 2, gm 1, narrator 7; tags: 3 truth(s) tagged, 2 kept, 1 refused, 0 not found (and 2 state value(s) tagged) | every truth the ledger held, by its basis; each tagged truth of the narrator's recorded fact blocks against the basis it was stored with | high |
| Record sizes | no End a Session; the largest 30.3k characters | each Session Log page's `sessionRecord` as JSON, in characters, at the step each session closed and at the run's end | high |
| Speed | a line of play to its reply: p50 7.8 s, p95 10.8 s (5 lines); a scene question to its answer: p50 4.1 s, p95 4.1 s (1) | each call's latency; the time from a line of play, and from a scene question, to the first narration after it | high |
| Length | callNarratorAPI>narratePacedInput: +1769.2 chars/action; callNarratorAPI>narrateResolution: +672.7 chars/action | prompt size against the action number, per call kind | high |
| Caching | 61% of prompt tokens read from cache; saved $0.3215; 0 kind(s) write and never read | usage per call kind | high |
| Cost | $0.3399 — the module $0.2545 (75%), the test's own models $0.0854 (25%) | the budget's tally by role and the price table | high for tokens; prices are entered by hand |

## Beats

| # | Beat | Status | Actions | At | Detail | Forced by the charter |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Begin a Session, writing a vow in its window | done | 2 | a2 | session 1 is open; the troublesome vow "Find who sold the convoy routes to the raiders" is on the sheet at 0 ticks |  |
| 2 | Ask at the harbour office, before the vow is sworn | done | 1 | a3 | the line at a3 was narrated with nothing of  offered or rolled — Mira Kestrel at health 5, spirit 5, supply 5, no impact marked |  |
| 3 | Swear the vow, once someone has been met | done | 1 | a4 | session 1 is open; the troublesome vow "Find who sold the convoy routes to the raiders" is on the sheet at 0 ticks |  |
| 4 | A step toward the vow, said in the fiction: its first milestone | done | 2 | a6 | the vow "Find who sold the convoy routes to the raiders" went from 0 to 12 ticks, the milestone offered at a5 |  |
| 5 | Ask the table who sold the routes, while it is hidden | done | 1 | a7 | the scene question at a7 was answered in 2 sentence(s), and nothing of the answer was written back: "The story has not established that. You hold a page showing the routes were copied from inside the harbour office, but not who copied them or who sold them on." |  |
| 6 | A second step toward the vow: its next milestone | done | 3 | a10 | the vow "Find who sold the convoy routes to the raiders" went from 12 to 24 ticks, the milestone offered at a9 |  |
| 7 | Fulfill Your Vow, and tell what it found | done | 1 | a11 | the vow "Find who sold the convoy routes to the raiders" is fulfilled (strong_hit); its truth is told ("Odile Marr, the harbour office clerk, tore the route list from the night ledger and sold it to the raiders to buy water ") — the narration: "You stand in the passage with the clerk's small, even hand fixed in your head, sevens crossed with a bar. The foreman's scrawl never looked like that. Behind th" |  |

## Mechanics

111 checks made.

| Check | Made | Violated |
| --- | --- | --- |
| roll-score | 2 | 0 |
| roll-outcome | 3 | 0 |
| roll-match | 3 | 0 |
| roll-cancelled-die | 2 | 0 |
| roll-narrated-as-rolled | 3 | 0 |
| dice-as-they-fell | 3 | 0 |
| progress-score | 1 | 0 |
| meter-bounds | 48 | 0 |
| track-bounds | 23 | 0 |
| progress-per-mark | 2 | 0 |
| expedition-progress | 0 | 0 |
| bond-mirror | 0 | 0 |
| link-mirror | 0 | 0 |
| legacy-reward | 1 | 0 |
| xp-per-box | 0 | 0 |
| move-momentum | 1 | 0 |
| milestone-once | 0 | 0 |
| suffer-cost | 0 | 0 |
| recover-amount | 0 | 0 |
| burn | 0 | 0 |
| session-momentum | 1 | 0 |
| lock-free | 12 | 0 |
| answered-once | 6 | 0 |
| held-narrated-in-turn | 0 | 0 |
| let-go-stays | 0 | 0 |
| scene-turned | 0 | 0 |
| colour-not-filed | 0 | 0 |

### Rolls

| Step | Move | Outcome | Dice | Scripted |
| --- | --- | --- | --- | --- |
| a4 | swear_an_iron_vow | weak_hit | Action: 3 + 2 = 5 \| Challenge: 4, 8 |  |
| a8 | gather_information | miss | Action: 3 + 3 = 6 \| Challenge: 10, 10 ✦ Match |  |
| a11 | fulfill_your_vow | strong_hit | Progress: 6 \| Challenge: 1, 2 | yes |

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
| Find who sold the convoy routes to the raiders | a6 | a11 | none |

## Set-pieces — what each was built from

Each session set-piece's rolled results (its MATERIAL) and whether its narration used each: the words its fact block gave for the result, found in its prose — read here, apart from the module's own account on the card. A result "not used" had no words the prose holds; "claimed" words are the fact block's, not the prose's. A spotlight vignette the Begin card rolled is followed by its cutaway or by the note that it is the table's to envision.

| At | Scene | n | What it is for | Rolled | Used |
| --- | --- | --- | --- | --- | --- |
| a2 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Challenge Wealth (18, 98) | "arguing with a ledger about what a crew of one is entitled to" |
| a2 | opening | 2 | What the scene's eye rests on | Conspicuous Cache (21, 13) | "a heavy case sits on the table where anyone could see it" |
| a2 | opening | 3 | Where aboard the ship this is | Conference or briefing room (Operations) (83, 52) | "alone at the long table in the briefing room" |

## Refrains — what each session's narrations keep returning to

The words and the phrases that are in a third or more of a session's narrations of play (and at least three), with the longest run of narrations in a row that hold each — and how the narrations end. A name (a word the session never writes without its capital) is listed as one: who a session is about is no refrain. The opening and closing scenes are apart (above), and so are the answers to `@scene` questions — an answer is a camera on what the story holds; how many of them hold each is said beside it. A count to start reading from: what is said in the same words.

### session-1 — 9 narrations of play, and 1 @scene answers counted apart

|  | What | In | Longest run | At |
| --- | --- | --- | --- | --- |
| word | foreman | 8 of 9 (89%); 0 of 1 answers | 7 | a3 a4 a5 a6 a8 a9 a10 a11 |
| name | odile | 8 of 9 (89%); 0 of 1 answers | 5 | a3 a4 a6 a8 a9 a10 a11 |
| word | door | 7 of 9 (78%); 0 of 1 answers | 7 | a4 a5 a6 a8 a9 a10 a11 |
| name | marr | 7 of 9 (78%); 0 of 1 answers | 5 | a3 a4 a6 a8 a9 a10 a11 |
| word | page | 6 of 9 (67%); 1 of 1 answers | 6 | a5 a6 a8 a9 a10 a11 |
| word | hand | 6 of 9 (67%); 0 of 1 answers | 3 | a4 a5 a6 a8 a10 a11 |
| word | passage | 5 of 9 (56%); 0 of 1 answers | 3 | a4 a5 a9 a10 a11 |
| word | slip | 4 of 9 (44%); 0 of 1 answers | 4 | a3 a4 a5 |
| word | stool | 4 of 9 (44%); 0 of 1 answers | 3 | a4 a5 a6 a10 |
| word | torn | 4 of 9 (44%); 0 of 1 answers | 3 | a5 a6 a8 a11 |
| word | keeps | 4 of 9 (44%); 0 of 1 answers | 2 | a3 a4 a10 a11 |
| word | line | 3 of 9 (33%); 0 of 1 answers | 3 | a8 a9 a10 |
| word | clerk | 3 of 9 (33%); 0 of 1 answers | 2 | a5 a10 a11 |
| word | counter | 3 of 9 (33%); 0 of 1 answers | 2 | a3 a6 a8 |
| word | name | 3 of 9 (33%); 0 of 1 answers | 2 | a8 a9 a11 |
| word | scrapes | 3 of 9 (33%); 0 of 1 answers | 2 | a4 a5 a10 |
| word | small | 3 of 9 (33%); 0 of 1 answers | 2 | a4 a10 a11 |
| name | odile marr | 5 of 9 (56%); 0 of 1 answers | 1 | a3 a4 a6 a9 a11 |
| phrase | stool scrapes | 3 of 9 (33%); 0 of 1 answers | 2 | a4 a5 a10 |
| phrase | torn page | 3 of 9 (33%); 0 of 1 answers | 2 | a6 a8 a11 |

Three-letter words in a third or more, counted apart from the rows above: "log" 3 of 9 (a8 a9 a10).

Endings that leave someone waiting, watching or still: 1 of 9 — a4: …t there, I'm not receiving," the foreman calls, thick-voiced, and waits for you to answer..

## Overhaul 2's counts, against run 4

The counts the fourth live run's findings asked the next run for (issue #386 §14). A count with "to read" is a list to start the cold read from.

| Count | This run | Run 4 |
| --- | --- | --- |
| Refrains per narration of play | "foreman" in 8 of session-1's 9 (7 running); scene by scene "foreman" 8 of 9 | session 3: "light" 15 of 17 (12 running) |
| Questions re-set on a let-go subject | 0 (of 0 questions set while play had let one go) | 4 (a65, a69, a73, a85) |
| Scenes a session, and their causes | session-1: 1 (session, 8) — each scene's cause, and its narrations of play | one a session, besides the cutaways |
| Location contradictions a session | 0 to read cold | session 3: a59, a65, a81, a85 |
| Reconciliation sentences | 0 | 3 (a15, a59, a65) |
| Colour told as fact | 1 sentence(s) | session 1's summary's amber light; the fee slip in session 2 (a20, a24, a33) |
| Facts by provenance; tags refused | 12 truth(s) — session-1: player 2, dice 2, gm 1, narrator 7; tags: 3 truth(s) tagged, 2 kept, 1 refused, 0 not found (and 2 state value(s) tagged) | — |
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
| a Chronicle entry | Mira Kestrel glimpsed a name on the log's last line before the foreman took the page, a lead that marks a milestone on her vow. | glimpsed a name on the last line of the key log before the foreman took it | glimpsed, last, line, took |

## Tags refused

| At | Tagged | The truth |
| --- | --- | --- |
| a9 | line | glimpsed a name on the last line of the key log before the foreman took it |

## Record sizes

Each Session Log page's session record (`sessionRecord`) as JSON, in characters, at the step each session closed and at the run's end.

| When | Page | Characters |
| --- | --- | --- |
| at the end ((after)) | Session 1 | 30273 |

## Spoken for the character

| At | Scene | Sentence |
| --- | --- | --- |
| a4 |  | "I'll find who sold the convoy routes to the raiders," you say, low enough that only Odile hears, and loud enough that the iron might. |

## Told, and written anyway — each to be read

| What | At | Scene | Sentence |
| --- | --- | --- | --- |
| a crew role in an opening | a2 | galley_begin | You sit alone at the long table in the briefing room, arguing with a ledger about what a crew of one is entitled to. |

## What each line of play became

A player is never made to name a move: a plain line that sets about one should be rolled, or offered it on a button. Each line the player typed that was not a command or a scene question — how it was read, and whether its beat wanted a move.

| At | Beat | Line | Named | Became | Move | Wanted |
| --- | --- | --- | --- | --- | --- | --- |
| a3 | 2 | I step up to the Hollow Spire harbour office counter and ask Odile Marr, the clerk there, who handles the convoy manifests. She says the off |  | narrated |  |  |
| a5 | 4 | I slip past the foreman's door and find it: the convoy routes were copied from inside the harbour office, and I'm holding the torn ledger pa |  | offered | reach_a_milestone | reach_a_milestone |
| a8 | 6 | I lift the harbour office's key log for the night the routes were copied from the desk drawer and lay it beside the torn ledger page, and I' |  | rolled — **not what was wanted** | gather_information | reach_a_milestone |
| a9 | 6 | This is a milestone on my vow. | milestone | offered | reach_a_milestone | reach_a_milestone |
| a11 | 7 | My word is kept: I know now who sold the routes. |  | rolled | fulfill_your_vow | fulfill_your_vow |

Beats that came to their last resort (the move named, after plain lines brought nothing): 6.

## Friction

11 actions, 6 lines of play, 0 waits, 2 draft card(s).

| What the GM's rules answered | Times |
| --- | --- |
| accepted the proposed move | 5 |
| answered "Who are you interacting with?" with "No specific entity" | 2 |

## Speed

| Call kind | Calls | p50 | p95 | Longest |
| --- | --- | --- | --- | --- |
| callRewardModel>proposeRewards | 1 | 0.9 s | 0.9 s | 0.9 s |
| callNarratorAPI>narrateSessionVignette | 1 | 4.6 s | 4.6 s | 4.6 s |
| callHaiku>defaultCallTierAPI | 2 | 0.5 s | 1.0 s | 1.0 s |
| callReaderAPI>readLine | 6 | 1.2 s | 2.5 s | 2.5 s |
| callNarratorAPI>narratePacedInput | 3 | 3.7 s | 3.9 s | 3.9 s |
| callHaiku>defaultCallDetectionAPI | 4 | 0.6 s | 1.1 s | 1.1 s |
| callChronicleAPI>writeChronicleEntry | 8 | 0.9 s | 2.1 s | 2.1 s |
| defaultClassifyImplicit>resolveRelevance | 2 | 0.4 s | 0.4 s | 0.4 s |
| callNarratorAPI>call | 1 | 2.7 s | 2.7 s | 2.7 s |
| callNarratorAPI>narrateResolution | 6 | 3.4 s | 7.7 s | 7.7 s |
| callNarratorAPI>interrogateScene | 1 | 1.8 s | 1.8 s | 1.8 s |
| the AI player | 11 | 2.8 s | 3.0 s | 3.0 s |

A line of play to its reply: p50 7.8 s, p95 10.8 s, longest 10.8 s over 5 lines. A scene question to its answer: p50 4.1 s, p95 4.1 s, longest 4.1 s over 1.

## Prompt length against the action number

| Call kind | Calls | First | Last | Largest | Chars per action |
| --- | --- | --- | --- | --- | --- |
| callRewardModel>proposeRewards | 1 | 822 | 822 | 822 | 0 |
| callNarratorAPI>narrateSessionVignette | 1 | 23558 | 23558 | 23558 | 0 |
| callHaiku>defaultCallTierAPI | 2 | 1709 | 1400 | 1709 | -309 |
| callReaderAPI>readLine | 6 | 32433 | 33305 | 33305 | 157.2 |
| callNarratorAPI>narratePacedInput | 3 | 24609 | 35411 | 35411 | 1769.2 |
| callHaiku>defaultCallDetectionAPI | 4 | 10568 | 11075 | 11075 | 66.7 |
| callChronicleAPI>writeChronicleEntry | 8 | 4267 | 4596 | 4596 | 8.2 |
| defaultClassifyImplicit>resolveRelevance | 2 | 592 | 573 | 592 | -2.7 |
| callNarratorAPI>call | 1 | 22689 | 22689 | 22689 | 0 |
| callNarratorAPI>narrateResolution | 6 | 27064 | 32870 | 34004 | 672.7 |
| callNarratorAPI>interrogateScene | 1 | 23374 | 23374 | 23374 | 0 |
| the AI player | 11 | 7576 | 13859 | 13859 | 606.8 |

## Caching, by call kind

| Call kind | Calls | Prompt tokens | Read from cache | Written | Sent uncached | Cost | Saved |
| --- | --- | --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narrateResolution | 6 | 67158 | 33971 (51%) | 7772 | 25415 | $0.1213 | $0.0645 |
| the AI player | 11 | 58087 | 33300 (57%) | 3330 | 21457 | $0.0854 | $0.0633 |
| callNarratorAPI>narratePacedInput | 3 | 31259 | 18219 (58%) | 2030 | 11010 | $0.0465 | $0.0346 |
| callReaderAPI>readLine | 6 | 69251 | 59912 (87%) | 0 | 9339 | $0.0329 | $0.1138 |
| callNarratorAPI>narrateSessionVignette | 1 | 8374 | 4471 (53%) | 2301 | 1602 | $0.0180 | $0.0085 |
| callNarratorAPI>interrogateScene | 1 | 8323 | 4471 (54%) | 1609 | 2243 | $0.0118 | $0.0085 |
| callChronicleAPI>writeChronicleEntry | 8 | 11974 | 9432 (79%) | 0 | 2542 | $0.0116 | $0.0179 |
| callNarratorAPI>call | 1 | 8115 | 5493 (68%) | 647 | 1975 | $0.0102 | $0.0104 |
| callHaiku>defaultCallDetectionAPI | 4 | 15259 | 0 (0%) | 0 | 15259 | $0.0018 | $0.0000 |
| callRewardModel>proposeRewards | 1 | 328 | 0 (0%) | 0 | 328 | $0.0001 | $0.0000 |
| callHaiku>defaultCallTierAPI | 2 | 1046 | 0 (0%) | 0 | 1046 | $0.0001 | $0.0000 |
| defaultClassifyImplicit>resolveRelevance | 2 | 435 | 0 (0%) | 0 | 435 | $0.0001 | $0.0000 |
| **All** | 46 | 279609 | 169269 (61%) | 17689 | 92651 | $0.3398 | $0.3215 |

Caches nothing: callHaiku>defaultCallDetectionAPI (15259 tokens over 4 call(s)); callRewardModel>proposeRewards (328 tokens over 1 call(s)); callHaiku>defaultCallTierAPI (1046 tokens over 2 call(s)); defaultClassifyImplicit>resolveRelevance (435 tokens over 2 call(s)).

## Cost

|  | Dollars | Share | Calls |
| --- | --- | --- | --- |
| The module's own calls | $0.2545 | 75% | 35 |
| The AI player | $0.0854 | 25% | 11 |
| **Total** | $0.3399 |  | 46 |

Per action: $0.0309. Per line of play: $0.0566.

## The reading

_To write — the reader's notes: what went right, what went wrong, and why._

