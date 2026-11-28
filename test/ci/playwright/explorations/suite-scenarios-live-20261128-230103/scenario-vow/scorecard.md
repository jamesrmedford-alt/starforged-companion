# scenario-vow — scorecard

Run `scenario-vow-live-20261128-231119` · live · class **pass** — 6 of 6 beats done; no check violated, no fact lost or refused

## The cold read

_To write before anything below — `transcript.md` read straight through by a reader who has seen neither the charter, this run's questions nor the fixes it was to verify (in a Claude Code session, a sub-agent handed that one file), asked what the session was like to play: what a player would complain of, what repeats, what makes no sense, what the player was made to do. Its findings, each then checked against the evidence — and, first, what the charter itself made the player do that a person at the table would not._

## What this run was to answer

1. Depth 3 (issue #405, the second round): does every scenario reach and stage the situations its charter names, and which of their depth-3 checks hold, break, or show a known fault?
2. scenario-fight: now that the player fires first, is S4 staged — and does the fray's request tell the shots as made, with no "Nobody has fired"?
3. scenario-vow: now that the vow is sworn after Odile Marr is met and the foreman is drafted by his role, is S1 staged — does the oath offer her and not the foreman?
4. scenario-elsewhere: now that Tamsin promised something before the rename, is S14 staged — does WHAT BINDS keep her old name (the known fault), and does a plan still name her so?
5. scenario-break: does the clerk's pronoun, as the run framed it, reach the stop and the first scene (S9, read from the run), and is the oracle's answer told, bound and carried (S8)?
6. Do the new situations assigned to scenarios reach and stage there?
7. What does the whole suite cost, and does every scenario run within its caps?

_To write — the answer to each, with its evidence, or that the run did not answer it._

| Dimension | Result | Basis | Trust |
| --- | --- | --- | --- |
| Goal and beats | 6 done, 0 failed, 0 not exercised of 6 | the observer's checks on the world after each action | high: arithmetic over the world's records |
| Mechanics | 95 checks, 0 violated | the game's text (tests/helpers/sequence/rules.js), each roll from its own dice | high where a check ran; see what was never exercised |
| Continuity — the narrator | 0 recalled, 0 carried unasked, 0 lost, 0 refused, 0 not probed of 0 | fact × probe × layer; refusals; leaks | medium: presence of words, not comprehension — read each excerpt |
| Continuity — the helpers | 0 refusal(s) in summaries, Chronicle entries and recaps | each helper's writing against the ledger | medium: a refusal is a contradiction that was thought of |
| Agency | 1 sentence(s) that speak for the character | quoted speech given to "you" | low: a count to start reading from |
| Told, and written anyway | 0 instruction(s) written as prose; 0 stat(s) read aloud; 0 opening sentence(s) naming a crew role | each narrated sentence against the instructions' own words, a stat with its number, a crew role in an opening | medium for the first two; the third is to be read |
| Plain lines | 2 line(s) where a move was wanted: 1 rolled, 0 offered it, 1 read as another move, 0 narrated with nothing offered; 1 line(s) named a move (plain lines alone: 0 of 1 read); 1 beat(s) at last resort; 0 memory question(s) asked as play, 1 as @scene | each line of play's reading, from the readers' own replies — the line reader's, with the route the table took read off what the step posted, or, in a run before the switch, the two readers'; the move its beat wanted; a move's name looked for in the line | medium: a count — whether a line should have been a move is the charter's say for its move beats only, and a named move is a phrase match, to be read |
| Friction | 2.25 actions per line of play; the GM answered 5 prompt(s); 0 action(s) did not land | the player's actions and the GM's rules' answers | high |
| Narrator quality | no two scenes of one kind to compare | shared content words and repeated acts between scenes of one kind | medium for repetition; the rest is the reading |
| Set-pieces | 1 set-piece scene(s) (1 opening): 3 of 3 rolled results in their scene, 0 not, 0 with no fact block to say; 1 took the second result | each opening, closing and spotlight call: its MATERIAL's numbered results, and the words its reply's fact block gave for each (`builtFrom`) found in its prose; each Begin card's spotlight roll followed by its cutaway or by the note that it is the table's to envision | high for the arithmetic; whether a result is in the scene recognisably, and not only in the words given, is for the reading |
| Refrains | "counter" in 5 of session-1's 6 narrations of play (3 in a row; in 0 of its 1 @scene answers, counted apart); 11 word(s) and phrase(s), names apart, in a third or more of a session's narrations (session-1: 11); scene by scene: "counter" in 5 of a scene's 6 (session-1); 0 of 6 narrations end on someone waiting, watching or still | each session's narrations of play, the opening and closing scenes and the @scene answers apart: the content words and the phrases by how many narrations hold them; the last two sentences of each | medium: it counts what is said in the same words — a device said in new words each time is for the reading |
| Scenes | session-1: 1 (session, 5) — each scene's cause, and its narrations of play | the table after each step: a new scene id is a scene begun, its anchor (`sceneBegan`) says why; each card's scene stamp places its narration | high for the count; whether a scene turned where the story did is for the reading |
| One place | 0 to read | each narration and @scene answer against the ship's position record and the frame's where against the recorded place, at its step | low: a phrase list to start the cold read from |
| Reconciling in prose | 0 sentence(s) | each sentence of a narration of play against a phrase list ("no longer at", "though the scene frame", "still off …, so") | low: a phrase list, then the cold read |
| Colour told as fact | 2 sentence(s) of the summaries, the recap and the Chronicle hold a colour truth's own words (of 4 colour truth(s) the table held) | each helper sentence against each colour truth's words that no truth that binds and no player's line holds | medium: shared words, to be read |
| What binds | 9 truth(s) — session-1: player 2, dice 2, gm 1, narrator 4; tags: 2 truth(s) tagged, 2 kept, 0 refused, 0 not found (and 1 state value(s) tagged) | every truth the ledger held, by its basis; each tagged truth of the narrator's recorded fact blocks against the basis it was stored with | high |
| Record sizes | no End a Session; the largest 22.6k characters | each Session Log page's `sessionRecord` as JSON, in characters, at the step each session closed and at the run's end | high |
| Speed | a line of play to its reply: p50 8.8 s, p95 12.3 s (3 lines); a scene question to its answer: p50 4.1 s, p95 4.1 s (1) | each call's latency; the time from a line of play, and from a scene question, to the first narration after it | high |
| Length | the AI player: +626.2 chars/action; callNarratorAPI>narrateResolution: +531.3 chars/action | prompt size against the action number, per call kind | high |
| Caching | 57% of prompt tokens read from cache; saved $0.2066; 0 kind(s) write and never read | usage per call kind | high |
| Cost | $0.2559 — the module $0.1906 (75%), the test's own models $0.0653 (26%) | the budget's tally by role and the price table | high for tokens; prices are entered by hand |

## Beats

| # | Beat | Status | Actions | At | Detail | Forced by the charter |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Begin a Session, writing a vow in its window | done | 2 | a2 | session 1 is open; the troublesome vow "Find who sold the convoy routes to the raiders" is on the sheet at 0 ticks |  |
| 2 | Ask at the harbour office, before the vow is sworn | done | 1 | a3 | the line at a3 was narrated with nothing of  offered or rolled — Mira Kestrel at health 5, spirit 5, supply 5, no impact marked |  |
| 3 | Swear the vow, once someone has been met | done | 1 | a4 | session 1 is open; the troublesome vow "Find who sold the convoy routes to the raiders" is on the sheet at 0 ticks |  |
| 4 | Ask the table who sold the routes, while it is hidden | done | 1 | a5 | the scene question at a5 was answered in 2 sentence(s), and nothing of the answer was written back: "The story has not established that. You have sworn to find out, and the only lead so far is the foreman's locked night ledgers, which he keeps himself and bring" |  |
| 5 | A step toward the vow, said in the fiction | done | 2 | a7 | the vow "Find who sold the convoy routes to the raiders" went from 0 to 12 ticks |  |
| 6 | Fulfill Your Vow, and tell what it found | done | 2 | a9 | the vow "Find who sold the convoy routes to the raiders" is fulfilled (strong_hit); its truth is told ("Odile Marr sold the convoy routes to the raiders. She copies the manifests at the counter and passed the routes along, c") — the narration: "Odile Marr does not run. She sits down on the stool behind the counter and folds her hands. "I copied the manifests," she says. "The water was never coming back" |  |

## Mechanics

95 checks made.

| Check | Made | Violated |
| --- | --- | --- |
| roll-score | 2 | 0 |
| roll-outcome | 3 | 0 |
| roll-match | 3 | 0 |
| roll-cancelled-die | 2 | 0 |
| roll-narrated-as-rolled | 3 | 0 |
| dice-as-they-fell | 3 | 0 |
| progress-score | 1 | 0 |
| meter-bounds | 40 | 0 |
| track-bounds | 19 | 0 |
| progress-per-mark | 1 | 0 |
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
| lock-free | 10 | 0 |
| answered-once | 4 | 0 |
| held-narrated-in-turn | 0 | 0 |
| let-go-stays | 0 | 0 |
| scene-turned | 0 | 0 |
| colour-not-filed | 0 | 0 |

### Rolls

| Step | Move | Outcome | Dice | Scripted |
| --- | --- | --- | --- | --- |
| a4 | swear_an_iron_vow | weak_hit | Action: 4 + 2 = 6 \| Challenge: 1, 6 |  |
| a6 | gather_information | strong_hit | Action: 4 + 3 = 7 \| Challenge: 2, 1 |  |
| a9 | fulfill_your_vow | strong_hit | Progress: 3 \| Challenge: 1, 2 | yes |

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
| Find who sold the convoy routes to the raiders | a4 | a9 | none |

## Set-pieces — what each was built from

Each session set-piece's rolled results (its MATERIAL) and whether its narration used each: the words its fact block gave for the result, found in its prose — read here, apart from the module's own account on the card. A result "not used" had no words the prose holds; "claimed" words are the fact block's, not the prose's. A spotlight vignette the Begin card rolled is followed by its cutaway or by the note that it is the table's to envision.

| At | Scene | n | What it is for | Rolled | Used |
| --- | --- | --- | --- | --- | --- |
| a2 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Guard Danger (51, 18) | "back to the bulkhead and a clear line to both doors" |
| a2 | opening | 2 | What the scene's eye rests on | Barren People (9, 61) | "empty chair that holds the room's only barren surface" (the second) |
| a2 | opening | 3 | Where aboard the ship this is | Mess hall or dining (Living) (39, 35) | "a room whose most dangerous item is the kettle" |

## Refrains — what each session's narrations keep returning to

The words and the phrases that are in a third or more of a session's narrations of play (and at least three), with the longest run of narrations in a row that hold each — and how the narrations end. A name (a word the session never writes without its capital) is listed as one: who a session is about is no refrain. The opening and closing scenes are apart (above), and so are the answers to `@scene` questions — an answer is a camera on what the story holds; how many of them hold each is said beside it. A count to start reading from: what is said in the same words.

### session-1 — 6 narrations of play, and 1 @scene answers counted apart

|  | What | In | Longest run | At |
| --- | --- | --- | --- | --- |
| name | odile | 6 of 6 (100%); 0 of 1 answers | 6 | a3 a4 a6 a7 a9 |
| name | marr | 5 of 6 (83%); 0 of 1 answers | 4 | a3 a4 a6 a9 |
| word | counter | 5 of 6 (83%); 0 of 1 answers | 3 | a3 a4 a6 a7 a9 |
| word | office | 4 of 6 (67%); 0 of 1 answers | 4 | a3 a4 a6 |
| word | door | 4 of 6 (67%); 0 of 1 answers | 3 | a3 a4 a6 a7 |
| word | foreman | 4 of 6 (67%); 1 of 1 answers | 3 | a3 a4 a6 a7 |
| word | hold | 3 of 6 (50%); 0 of 1 answers | 3 | a6 a7 a9 |
| word | page | 3 of 6 (50%); 0 of 1 answers | 3 | a6 a7 a9 |
| word | slate | 3 of 6 (50%); 0 of 1 answers | 3 | a3 a4 |
| word | torn | 3 of 6 (50%); 0 of 1 answers | 3 | a6 a7 a9 |
| word | hand | 3 of 6 (50%); 0 of 1 answers | 2 | a4 a6 a7 |
| word | routes | 3 of 6 (50%); 0 of 1 answers | 1 | a4 a6 a9 |
| phrase | hold the torn page | 3 of 6 (50%); 0 of 1 answers | 3 | a6 a7 a9 |
| name | odile marr | 3 of 6 (50%); 0 of 1 answers | 1 | a3 a4 a9 |

Three-letter words in a third or more, counted apart from the rows above: "vow" 3 of 6 (a4 a7 a9).

Endings that leave someone waiting, watching or still: 0 of 6.

## Overhaul 2's counts, against run 4

The counts the fourth live run's findings asked the next run for (issue #386 §14). A count with "to read" is a list to start the cold read from.

| Count | This run | Run 4 |
| --- | --- | --- |
| Refrains per narration of play | "counter" in 5 of session-1's 6 (3 running); scene by scene "counter" 5 of 6 | session 3: "light" 15 of 17 (12 running) |
| Questions re-set on a let-go subject | 0 (of 0 questions set while play had let one go) | 4 (a65, a69, a73, a85) |
| Scenes a session, and their causes | session-1: 1 (session, 5) — each scene's cause, and its narrations of play | one a session, besides the cutaways |
| Location contradictions a session | 0 to read cold | session 3: a59, a65, a81, a85 |
| Reconciliation sentences | 0 | 3 (a15, a59, a65) |
| Colour told as fact | 2 sentence(s) | session 1's summary's amber light; the fee slip in session 2 (a20, a24, a33) |
| Facts by provenance; tags refused | 9 truth(s) — session-1: player 2, dice 2, gm 1, narrator 4; tags: 2 truth(s) tagged, 2 kept, 0 refused, 0 not found (and 1 state value(s) tagged) | — |
| Openings against where it stopped | none told where a last session stopped | 2 of 3 contradicted (a20, a89) |
| The ledger's recalls | 0 recalled, 0 lost | 5 recalled, 0 lost |

## Scenes

Each session's scenes in order: why each began (its anchor's cause, and its words) and how many narrations of play it had. A scene turns when its place or its situation changes (overhaul 2 §4).

| Session | Began at | Cause | Why | Narrations of play |
| --- | --- | --- | --- | --- |
| session-1 | a2 | session | the session begins | 5 |

## Colour told as fact — each to be read

| Where | Sentence | The colour truth | Its words |
| --- | --- | --- | --- |
| a Chronicle entry | At the Hollow Spire harbour office, clerk Odile Marr told Mira Kestrel the foreman alone keeps the locked night ledgers and the convoy manifests, and comes on shift at dusk. | keeps the night ledgers locked and comes on shift at dusk | locked, shift, dusk |
| a Chronicle entry | Odile volunteered that the dusk shift is when it all goes through, and a torn page in fresh ink, not the foreman's hand, advanced Mira Kestrel's hunt for the convoy-route traitor. | keeps the night ledgers locked and comes on shift at dusk | shift, dusk |

## Record sizes

Each Session Log page's session record (`sessionRecord`) as JSON, in characters, at the step each session closed and at the run's end.

| When | Page | Characters |
| --- | --- | --- |
| at the end ((after)) | Session 1 | 22604 |

## Spoken for the character

| At | Scene | Sentence |
| --- | --- | --- |
| a4 |  | "Someone sold those routes to the raiders," you say, low enough that the words stay between you and the iron. |

## What each line of play became

A player is never made to name a move: a plain line that sets about one should be rolled, or offered it on a button. Each line the player typed that was not a command or a scene question — how it was read, and whether its beat wanted a move.

| At | Beat | Line | Named | Became | Move | Wanted |
| --- | --- | --- | --- | --- | --- | --- |
| a3 | 2 | I step up to the Hollow Spire harbour office counter and ask Odile Marr, the clerk there, who handles the convoy manifests. She says the off |  | narrated |  |  |
| a6 | 5 | I slip the foreman's ledger open at the counter and find the convoy routes were copied from inside the harbour office, and I hold the torn l |  | rolled — **not what was wanted** | gather_information | reach_a_milestone |
| a7 | 5 | This is a milestone on my vow. | milestone | rolled (asked, the reader says) | reach_a_milestone | reach_a_milestone |

Beats that came to their last resort (the move named, after plain lines brought nothing): 5.

## Friction

9 actions, 4 lines of play, 0 waits, 1 draft card(s).

| What the GM's rules answered | Times |
| --- | --- |
| accepted the proposed move | 4 |
| answered "Who are you interacting with?" with "No specific entity" | 1 |

## Speed

| Call kind | Calls | p50 | p95 | Longest |
| --- | --- | --- | --- | --- |
| callRewardModel>proposeRewards | 1 | 0.8 s | 0.8 s | 0.8 s |
| callNarratorAPI>narrateSessionVignette | 1 | 4.2 s | 4.2 s | 4.2 s |
| callHaiku>defaultCallTierAPI | 2 | 0.4 s | 0.4 s | 0.4 s |
| callReaderAPI>readLine | 4 | 1.4 s | 1.8 s | 1.8 s |
| callNarratorAPI>narratePacedInput | 1 | 3.6 s | 3.6 s | 3.6 s |
| callHaiku>defaultCallDetectionAPI | 3 | 1.3 s | 1.7 s | 1.7 s |
| callChronicleAPI>writeChronicleEntry | 5 | 1.3 s | 1.7 s | 1.7 s |
| defaultClassifyImplicit>resolveRelevance | 2 | 1.1 s | 2.8 s | 2.8 s |
| callNarratorAPI>call | 1 | 7.3 s | 7.3 s | 7.3 s |
| callNarratorAPI>narrateResolution | 4 | 3.3 s | 4.0 s | 4.0 s |
| callNarratorAPI>interrogateScene | 1 | 1.5 s | 1.5 s | 1.5 s |
| the AI player | 9 | 2.1 s | 6.9 s | 6.9 s |

A line of play to its reply: p50 8.8 s, p95 12.3 s, longest 12.3 s over 3 lines. A scene question to its answer: p50 4.1 s, p95 4.1 s, longest 4.1 s over 1.

## Prompt length against the action number

| Call kind | Calls | First | Last | Largest | Chars per action |
| --- | --- | --- | --- | --- | --- |
| callRewardModel>proposeRewards | 1 | 822 | 822 | 822 | 0 |
| callNarratorAPI>narrateSessionVignette | 1 | 23523 | 23523 | 23523 | 0 |
| callHaiku>defaultCallTierAPI | 2 | 1705 | 1446 | 1705 | -259 |
| callReaderAPI>readLine | 4 | 32408 | 32805 | 32893 | 235.2 |
| callNarratorAPI>narratePacedInput | 1 | 24409 | 24409 | 24409 | 0 |
| callHaiku>defaultCallDetectionAPI | 3 | 10614 | 10938 | 10996 | 54 |
| callChronicleAPI>writeChronicleEntry | 5 | 4145 | 4446 | 4446 | 29.8 |
| defaultClassifyImplicit>resolveRelevance | 2 | 592 | 553 | 592 | -7.8 |
| callNarratorAPI>call | 1 | 25705 | 25705 | 25705 | 0 |
| callNarratorAPI>narrateResolution | 4 | 30250 | 33180 | 33180 | 531.3 |
| callNarratorAPI>interrogateScene | 1 | 22845 | 22845 | 22845 | 0 |
| the AI player | 9 | 7026 | 12020 | 12020 | 626.2 |

## Caching, by call kind

| Call kind | Calls | Prompt tokens | Read from cache | Written | Sent uncached | Cost | Saved |
| --- | --- | --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narrateResolution | 4 | 45128 | 17884 (40%) | 11841 | 15403 | $0.0981 | $0.0340 |
| the AI player | 9 | 43440 | 25216 (58%) | 3152 | 15072 | $0.0653 | $0.0479 |
| callReaderAPI>readLine | 4 | 45616 | 39852 (87%) | 0 | 5764 | $0.0209 | $0.0757 |
| callNarratorAPI>call | 1 | 9178 | 5495 (60%) | 647 | 3036 | $0.0183 | $0.0104 |
| callNarratorAPI>narrateSessionVignette | 1 | 8361 | 4471 (54%) | 2303 | 1587 | $0.0179 | $0.0085 |
| callNarratorAPI>narratePacedInput | 1 | 8594 | 5495 (64%) | 1015 | 2084 | $0.0139 | $0.0104 |
| callNarratorAPI>interrogateScene | 1 | 8145 | 4471 (55%) | 1637 | 2037 | $0.0116 | $0.0085 |
| callChronicleAPI>writeChronicleEntry | 5 | 7499 | 5895 (79%) | 0 | 1604 | $0.0079 | $0.0112 |
| callHaiku>defaultCallDetectionAPI | 3 | 11432 | 0 (0%) | 0 | 11432 | $0.0015 | $0.0000 |
| callRewardModel>proposeRewards | 1 | 328 | 0 (0%) | 0 | 328 | $0.0001 | $0.0000 |
| callHaiku>defaultCallTierAPI | 2 | 1056 | 0 (0%) | 0 | 1056 | $0.0001 | $0.0000 |
| defaultClassifyImplicit>resolveRelevance | 2 | 432 | 0 (0%) | 0 | 432 | $0.0001 | $0.0000 |
| **All** | 34 | 189209 | 108779 (57%) | 20595 | 59835 | $0.2557 | $0.2066 |

Caches nothing: callHaiku>defaultCallDetectionAPI (11432 tokens over 3 call(s)); callRewardModel>proposeRewards (328 tokens over 1 call(s)); callHaiku>defaultCallTierAPI (1056 tokens over 2 call(s)); defaultClassifyImplicit>resolveRelevance (432 tokens over 2 call(s)).

## Cost

|  | Dollars | Share | Calls |
| --- | --- | --- | --- |
| The module's own calls | $0.1906 | 75% | 25 |
| The AI player | $0.0653 | 26% | 9 |
| **Total** | $0.2559 |  | 34 |

Per action: $0.0284. Per line of play: $0.0640.

## The reading

_To write — the reader's notes: what went right, what went wrong, and why._

