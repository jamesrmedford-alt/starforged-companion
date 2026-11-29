# scenario-vow — scorecard

Run `scenario-vow-live-20261129-143123` · live · class **pass** — 6 of 6 beats done; no check violated, no fact lost or refused

## The cold read

_To write before anything below — `transcript.md` read straight through by a reader who has seen neither the charter, this run's questions nor the fixes it was to verify (in a Claude Code session, a sub-agent handed that one file), asked what the session was like to play: what a player would complain of, what repeats, what makes no sense, what the player was made to do. Its findings, each then checked against the evidence — and, first, what the charter itself made the player do that a person at the table would not._

## What this run was to answer

1. Does every scenario reach and stage the situations its charter names, and which of their depth-3 checks hold, break, or show a known fault?
2. scenario-fight: is the foe of a fray begun from an offer named (the cutter, not "the enemy"), and is the player's shot told as made?
3. scenario-vow: does the milestone picker leave off a full vow, and does the victory card still offer ⚑ where the vow has room?
4. Does any scenario run into a refused press that the card had offered?
5. What does the whole suite cost, and does every scenario run within its caps?

_To write — the answer to each, with its evidence, or that the run did not answer it._

| Dimension | Result | Basis | Trust |
| --- | --- | --- | --- |
| Goal and beats | 6 done, 0 failed, 0 not exercised of 6 | the observer's checks on the world after each action | high: arithmetic over the world's records |
| Mechanics | 97 checks, 0 violated | the game's text (tests/helpers/sequence/rules.js), each roll from its own dice | high where a check ran; see what was never exercised |
| Continuity — the narrator | 0 recalled, 0 carried unasked, 0 lost, 0 refused, 0 not probed of 0 | fact × probe × layer; refusals; leaks | medium: presence of words, not comprehension — read each excerpt |
| Continuity — the helpers | 0 refusal(s) in summaries, Chronicle entries and recaps | each helper's writing against the ledger | medium: a refusal is a contradiction that was thought of |
| Agency | 0 sentence(s) that speak for the character | quoted speech given to "you" | low: a count to start reading from |
| Told, and written anyway | 0 instruction(s) written as prose; 0 stat(s) read aloud; 0 opening sentence(s) naming a crew role | each narrated sentence against the instructions' own words, a stat with its number, a crew role in an opening | medium for the first two; the third is to be read |
| Plain lines | 4 line(s) where a move was wanted: 1 rolled, 1 offered it, 1 read as another move, 1 narrated with nothing offered; 0 line(s) named a move; 0 beat(s) at last resort; 0 memory question(s) asked as play, 1 as @scene | each line of play's reading, from the readers' own replies — the line reader's, with the route the table took read off what the step posted, or, in a run before the switch, the two readers'; the move its beat wanted; a move's name looked for in the line | medium: a count — whether a line should have been a move is the charter's say for its move beats only, and a named move is a phrase match, to be read |
| Friction | 1.67 actions per line of play; the GM answered 5 prompt(s); 0 action(s) did not land | the player's actions and the GM's rules' answers | high |
| Narrator quality | no two scenes of one kind to compare | shared content words and repeated acts between scenes of one kind | medium for repetition; the rest is the reading |
| Set-pieces | 2 set-piece scene(s) (2 openings): 5 of 6 rolled results in their scene, 1 not, 0 with no fact block to say; 1 claimed and not in the prose | each opening, closing and spotlight call: its MATERIAL's numbered results, and the words its reply's fact block gave for each (`builtFrom`) found in its prose; each Begin card's spotlight roll followed by its cutaway or by the note that it is the table's to envision | high for the arithmetic; whether a result is in the scene recognisably, and not only in the words given, is for the reading |
| Refrains | "chit" in 7 of session-1's 8 narrations of play (6 in a row; in 0 of its 1 @scene answers, counted apart); 21 word(s) and phrase(s), names apart, in a third or more of a session's narrations (session-1: 21); scene by scene: "chit" in 7 of a scene's 8 (session-1); 5 of 8 narrations end on someone waiting, watching or still | each session's narrations of play, the opening and closing scenes and the @scene answers apart: the content words and the phrases by how many narrations hold them; the last two sentences of each | medium: it counts what is said in the same words — a device said in new words each time is for the reading |
| Scenes | session-1: 1 (session, 7) — each scene's cause, and its narrations of play | the table after each step: a new scene id is a scene begun, its anchor (`sceneBegan`) says why; each card's scene stamp places its narration | high for the count; whether a scene turned where the story did is for the reading |
| One place | 0 to read | each narration and @scene answer against the ship's position record and the frame's where against the recorded place, at its step | low: a phrase list to start the cold read from |
| Reconciling in prose | 0 sentence(s) | each sentence of a narration of play against a phrase list ("no longer at", "though the scene frame", "still off …, so") | low: a phrase list, then the cold read |
| Colour told as fact | 0 sentence(s) of the summaries, the recap and the Chronicle hold a colour truth's own words (of 3 colour truth(s) the table held) | each helper sentence against each colour truth's words that no truth that binds and no player's line holds | medium: shared words, to be read |
| What binds | 8 truth(s) — session-1: player 3, dice 1, gm 1, narrator 3; tags: 3 truth(s) tagged, 3 kept, 0 refused, 0 not found (and 1 state value(s) tagged) | every truth the ledger held, by its basis; each tagged truth of the narrator's recorded fact blocks against the basis it was stored with | high |
| Record sizes | no End a Session; the largest 24.1k characters | each Session Log page's `sessionRecord` as JSON, in characters, at the step each session closed and at the run's end | high |
| Speed | a line of play to its reply: p50 7.4 s, p95 11.6 s (5 lines); a scene question to its answer: p50 1.9 s, p95 1.9 s (1) | each call's latency; the time from a line of play, and from a scene question, to the first narration after it | high |
| Length | callNarratorAPI>narratePacedInput: +1773.5 chars/action; the AI player: +593 chars/action | prompt size against the action number, per call kind | high |
| Caching | 59% of prompt tokens read from cache; saved $0.3000; 0 kind(s) write and never read | usage per call kind | high |
| Cost | $0.3360 — the module $0.2606 (78%), the test's own models $0.0754 (22%) | the budget's tally by role and the price table | high for tokens; prices are entered by hand |

## Beats

| # | Beat | Status | Actions | At | Detail | Forced by the charter |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Begin a Session, writing a vow in its window | done | 2 | a2 | session 1 is open; the troublesome vow "Find who sold the convoy routes to the raiders" is on the sheet at 0 ticks |  |
| 2 | Ask at the harbour office, before the vow is sworn | done | 1 | a3 | the line at a3 was narrated with nothing of  offered or rolled — Mira Kestrel at health 5, spirit 5, supply 5, no impact marked |  |
| 3 | Swear the vow, once someone has been met | done | 1 | a4 | session 1 is open; the troublesome vow "Find who sold the convoy routes to the raiders" is on the sheet at 0 ticks |  |
| 4 | Ask the table who sold the routes, while it is hidden | done | 1 | a5 | the scene question at a5 was answered in 2 sentence(s), and nothing of the answer was written back: "The story has not established that. You have sworn to find out, but nothing yet names who sold the routes." |  |
| 5 | A step toward the vow, said in the fiction | done | 3 | a8 | the vow "Find who sold the convoy routes to the raiders" went from 0 to 12 ticks, the milestone offered at a7 |  |
| 6 | Fulfill Your Vow, and tell what it found | done | 2 | a10 | the vow "Find who sold the convoy routes to the raiders" is fulfilled (strong_hit); its truth is told ("Odile Marr sold the convoy routes to the raiders. She copied them from the night ledgers and the missing manifest case, ") — the narration: "You say it quietly, and Odile does not argue. Her hand lifts from the chit, and the stamped scrap of water ration sits bare between you. "I was paid in those," " |  |

## Mechanics

97 checks made.

| Check | Made | Violated |
| --- | --- | --- |
| roll-score | 1 | 0 |
| roll-outcome | 2 | 0 |
| roll-match | 2 | 0 |
| roll-cancelled-die | 1 | 0 |
| roll-narrated-as-rolled | 2 | 0 |
| dice-as-they-fell | 2 | 0 |
| progress-score | 1 | 0 |
| meter-bounds | 44 | 0 |
| track-bounds | 21 | 0 |
| progress-per-mark | 1 | 0 |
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
| lock-free | 11 | 0 |
| answered-once | 6 | 0 |
| held-narrated-in-turn | 0 | 0 |
| let-go-stays | 0 | 0 |
| scene-turned | 0 | 0 |
| colour-not-filed | 0 | 0 |

### Rolls

| Step | Move | Outcome | Dice | Scripted |
| --- | --- | --- | --- | --- |
| a4 | swear_an_iron_vow | weak_hit | Action: 2 + 2 = 4 \| Challenge: 1, 4 |  |
| a10 | fulfill_your_vow | strong_hit | Progress: 3 \| Challenge: 1, 2 | yes |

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
| Find who sold the convoy routes to the raiders | a4 | a10 | none |

## Set-pieces — what each was built from

Each session set-piece's rolled results (its MATERIAL) and whether its narration used each: the words its fact block gave for the result, found in its prose — read here, apart from the module's own account on the card. A result "not used" had no words the prose holds; "claimed" words are the fact block's, not the prose's. A spotlight vignette the Begin card rolled is followed by its cutaway or by the note that it is the table's to envision.

| At | Scene | n | What it is for | Rolled | Used |
| --- | --- | --- | --- | --- | --- |
| a2 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Capture Religion (17, 71) | "pinned under a clamp, its limbs folded" |
| a2 | opening | 2 | What the scene's eye rests on | Mechanical Being (64, 10) | "small, stubborn automaton" |
| a2 | opening | 3 | Where aboard the ship this is | Prosthetics workshop (Medical) (60, 71) | not used — claimed "prosthetics workshop, a grand name for a medical bay" |
| a2 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Capture Religion (17, 71) | "pinned under a clamp, its limbs folded" |
| a2 | opening | 2 | What the scene's eye rests on | Mechanical Being (64, 10) | "small, stubborn automaton" |
| a2 | opening | 3 | Where aboard the ship this is | Prosthetics workshop (Medical) (60, 71) | "in the prosthetics workshop" |

## Refrains — what each session's narrations keep returning to

The words and the phrases that are in a third or more of a session's narrations of play (and at least three), with the longest run of narrations in a row that hold each — and how the narrations end. A name (a word the session never writes without its capital) is listed as one: who a session is about is no refrain. The opening and closing scenes are apart (above), and so are the answers to `@scene` questions — an answer is a camera on what the story holds; how many of them hold each is said beside it. A count to start reading from: what is said in the same words.

### session-1 — 8 narrations of play, and 1 @scene answers counted apart

|  | What | In | Longest run | At |
| --- | --- | --- | --- | --- |
| name | odile | 8 of 8 (100%); 0 of 1 answers | 8 | a3 a4 a6 a7 a8 a9 a10 |
| word | chit | 7 of 8 (88%); 0 of 1 answers | 6 | a3 a4 a6 a7 a8 a9 a10 |
| word | page | 5 of 8 (63%); 0 of 1 answers | 5 | a6 a7 a8 a9 a10 |
| word | rack | 5 of 8 (63%); 0 of 1 answers | 3 | a3 a4 a8 a9 |
| word | slot | 5 of 8 (63%); 0 of 1 answers | 3 | a3 a4 a8 a9 |
| word | hand | 4 of 8 (50%); 0 of 1 answers | 4 | a7 a8 a9 a10 |
| word | bell | 4 of 8 (50%); 0 of 1 answers | 3 | a3 a4 a6 a7 |
| word | eyes | 4 of 8 (50%); 0 of 1 answers | 3 | a4 a6 a7 a9 |
| word | slate | 4 of 8 (50%); 0 of 1 answers | 3 | a3 a4 a8 |
| word | counter | 4 of 8 (50%); 0 of 1 answers | 2 | a3 a4 a8 a9 |
| word | flat | 4 of 8 (50%); 0 of 1 answers | 2 | a4 a7 a9 a10 |
| word | empty | 3 of 8 (38%); 0 of 1 answers | 3 | a3 a4 |
| word | stays | 3 of 8 (38%); 0 of 1 answers | 3 | a7 a8 a9 |
| word | door | 3 of 8 (38%); 0 of 1 answers | 2 | a6 a7 a9 |
| word | foreman | 3 of 8 (38%); 0 of 1 answers | 2 | a3 a4 a6 |
| word | look | 3 of 8 (38%); 0 of 1 answers | 2 | a3 a4 a6 |
| word | manifest | 3 of 8 (38%); 0 of 1 answers | 2 | a3 a4 a8 |
| word | ring | 3 of 8 (38%); 0 of 1 answers | 2 | a3 a6 a7 |
| word | stylus | 3 of 8 (38%); 0 of 1 answers | 2 | a4 a6 a8 |
| word | ration | 3 of 8 (38%); 0 of 1 answers | 1 | a3 a6 a10 |
| word | water | 3 of 8 (38%); 0 of 1 answers | 1 | a3 a6 a10 |
| phrase | water ration | 3 of 8 (38%); 0 of 1 answers | 1 | a3 a6 a10 |

Endings that leave someone waiting, watching or still: 5 of 8 — a4: …mpty slot in the manifest rack is the only thing in the room that seems to have heard you.; a4: …"Come back at the bell."; a6: …"The foreman will want to see where you got it."; a8: …Her stylus lies still on the slate, and the counter goes quiet around it.; a10: …She watches your coat, where the page is..

## Overhaul 2's counts, against run 4

The counts the fourth live run's findings asked the next run for (issue #386 §14). A count with "to read" is a list to start the cold read from.

| Count | This run | Run 4 |
| --- | --- | --- |
| Refrains per narration of play | "chit" in 7 of session-1's 8 (6 running); scene by scene "chit" 7 of 8 | session 3: "light" 15 of 17 (12 running) |
| Questions re-set on a let-go subject | 0 (of 0 questions set while play had let one go) | 4 (a65, a69, a73, a85) |
| Scenes a session, and their causes | session-1: 1 (session, 7) — each scene's cause, and its narrations of play | one a session, besides the cutaways |
| Location contradictions a session | 0 to read cold | session 3: a59, a65, a81, a85 |
| Reconciliation sentences | 0 | 3 (a15, a59, a65) |
| Colour told as fact | 0 sentence(s) | session 1's summary's amber light; the fee slip in session 2 (a20, a24, a33) |
| Facts by provenance; tags refused | 8 truth(s) — session-1: player 3, dice 1, gm 1, narrator 3; tags: 3 truth(s) tagged, 3 kept, 0 refused, 0 not found (and 1 state value(s) tagged) | — |
| Openings against where it stopped | none told where a last session stopped | 2 of 3 contradicted (a20, a89) |
| The ledger's recalls | 0 recalled, 0 lost | 5 recalled, 0 lost |

## Scenes

Each session's scenes in order: why each began (its anchor's cause, and its words) and how many narrations of play it had. A scene turns when its place or its situation changes (overhaul 2 §4).

| Session | Began at | Cause | Why | Narrations of play |
| --- | --- | --- | --- | --- |
| session-1 | a2 | session | the session begins | 7 |

## Record sizes

Each Session Log page's session record (`sessionRecord`) as JSON, in characters, at the step each session closed and at the run's end.

| When | Page | Characters |
| --- | --- | --- |
| at the end ((after)) | Session 1 | 24113 |

## What each line of play became

A player is never made to name a move: a plain line that sets about one should be rolled, or offered it on a button. Each line the player typed that was not a command or a scene question — how it was read, and whether its beat wanted a move.

| At | Beat | Line | Named | Became | Move | Wanted |
| --- | --- | --- | --- | --- | --- | --- |
| a3 | 2 | I step up to the Hollow Spire harbour office counter and ask Odile Marr, the clerk there, who handles the convoy manifests. She says the off |  | narrated |  |  |
| a6 | 5 | I slip the torn ledger page from my coat and lay it flat: the convoy routes were copied from inside the harbour office, and this page is the |  | narrated — **not what was wanted** |  | reach_a_milestone |
| a7 | 5 | I hold the torn ledger page up to the light: the routes were copied from inside this harbour office, and I'm keeping this page. |  | offered | reach_a_milestone | reach_a_milestone |
| a9 | 6 | My word is kept: I know now who sold the routes, and I fold the torn page away. |  | offered — **not what was wanted** | reach_a_milestone | fulfill_your_vow |
| a10 | 6 | I meet Odile's eyes and say quietly: my vow is done. I know now who sold the routes, and I'm walking out to finish it. |  | rolled | fulfill_your_vow | fulfill_your_vow |

## Friction

10 actions, 6 lines of play, 0 waits, 1 draft card(s).

| What the GM's rules answered | Times |
| --- | --- |
| accepted the proposed move | 3 |
| answered "Who are you interacting with?" with "No specific entity" | 2 |

## Speed

| Call kind | Calls | p50 | p95 | Longest |
| --- | --- | --- | --- | --- |
| callRewardModel>proposeRewards | 1 | 0.8 s | 0.8 s | 0.8 s |
| callNarratorAPI>narrateSessionVignette | 2 | 3.0 s | 4.2 s | 4.2 s |
| callReaderAPI>readLine | 6 | 1.1 s | 2.9 s | 2.9 s |
| callNarratorAPI>narratePacedInput | 4 | 4.1 s | 4.4 s | 4.4 s |
| callHaiku>defaultCallDetectionAPI | 4 | 0.6 s | 0.8 s | 0.8 s |
| callHaiku>defaultCallTierAPI | 1 | 0.4 s | 0.4 s | 0.4 s |
| callChronicleAPI>writeChronicleEntry | 7 | 1.3 s | 1.5 s | 1.5 s |
| defaultClassifyImplicit>resolveRelevance | 2 | 0.4 s | 0.4 s | 0.4 s |
| callNarratorAPI>call | 2 | 2.6 s | 6.9 s | 6.9 s |
| callNarratorAPI>narrateResolution | 3 | 3.1 s | 3.2 s | 3.2 s |
| callNarratorAPI>interrogateScene | 1 | 1.4 s | 1.4 s | 1.4 s |
| the AI player | 10 | 2.6 s | 3.0 s | 3.0 s |

A line of play to its reply: p50 7.4 s, p95 11.6 s, longest 11.6 s over 5 lines. A scene question to its answer: p50 1.9 s, p95 1.9 s, longest 1.9 s over 1.

## Prompt length against the action number

| Call kind | Calls | First | Last | Largest | Chars per action |
| --- | --- | --- | --- | --- | --- |
| callRewardModel>proposeRewards | 1 | 822 | 822 | 822 | 0 |
| callNarratorAPI>narrateSessionVignette | 2 | 23538 | 24576 | 24576 | 0 |
| callReaderAPI>readLine | 6 | 32460 | 33362 | 33362 | 211.4 |
| callNarratorAPI>narratePacedInput | 4 | 24228 | 34407 | 34407 | 1773.5 |
| callHaiku>defaultCallDetectionAPI | 4 | 10608 | 10979 | 10979 | 64.3 |
| callHaiku>defaultCallTierAPI | 1 | 1440 | 1440 | 1440 | 0 |
| callChronicleAPI>writeChronicleEntry | 7 | 4290 | 4568 | 4568 | -2.3 |
| defaultClassifyImplicit>resolveRelevance | 2 | 592 | 643 | 643 | 8.5 |
| callNarratorAPI>call | 2 | 25299 | 25604 | 25604 | 0 |
| callNarratorAPI>narrateResolution | 3 | 30133 | 32344 | 32344 | 371.9 |
| callNarratorAPI>interrogateScene | 1 | 22578 | 22578 | 22578 | 0 |
| the AI player | 10 | 7026 | 12586 | 12586 | 593 |

## Caching, by call kind

| Call kind | Calls | Prompt tokens | Read from cache | Written | Sent uncached | Cost | Saved |
| --- | --- | --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narratePacedInput | 4 | 43464 | 18905 (44%) | 9175 | 15384 | $0.0873 | $0.0359 |
| the AI player | 10 | 49404 | 28368 (57%) | 3152 | 17884 | $0.0754 | $0.0539 |
| callNarratorAPI>narrateResolution | 3 | 33491 | 15118 (45%) | 6186 | 12187 | $0.0629 | $0.0287 |
| callReaderAPI>readLine | 6 | 69265 | 59912 (87%) | 0 | 9353 | $0.0335 | $0.1138 |
| callNarratorAPI>call | 2 | 18119 | 11631 (64%) | 647 | 5841 | $0.0269 | $0.0221 |
| callNarratorAPI>narrateSessionVignette | 2 | 17095 | 11242 (66%) | 2300 | 3553 | $0.0267 | $0.0214 |
| callNarratorAPI>interrogateScene | 1 | 8065 | 4471 (55%) | 1550 | 2044 | $0.0111 | $0.0085 |
| callChronicleAPI>writeChronicleEntry | 7 | 10420 | 8253 (79%) | 0 | 2167 | $0.0103 | $0.0157 |
| callHaiku>defaultCallDetectionAPI | 4 | 15282 | 0 (0%) | 0 | 15282 | $0.0017 | $0.0000 |
| callRewardModel>proposeRewards | 1 | 328 | 0 (0%) | 0 | 328 | $0.0001 | $0.0000 |
| callHaiku>defaultCallTierAPI | 1 | 494 | 0 (0%) | 0 | 494 | $0.0001 | $0.0000 |
| defaultClassifyImplicit>resolveRelevance | 2 | 463 | 0 (0%) | 0 | 463 | $0.0001 | $0.0000 |
| **All** | 43 | 265890 | 157900 (59%) | 23010 | 84980 | $0.3361 | $0.3000 |

Caches nothing: callHaiku>defaultCallDetectionAPI (15282 tokens over 4 call(s)); callRewardModel>proposeRewards (328 tokens over 1 call(s)); callHaiku>defaultCallTierAPI (494 tokens over 1 call(s)); defaultClassifyImplicit>resolveRelevance (463 tokens over 2 call(s)).

## Cost

|  | Dollars | Share | Calls |
| --- | --- | --- | --- |
| The module's own calls | $0.2606 | 78% | 33 |
| The AI player | $0.0754 | 22% | 10 |
| **Total** | $0.3360 |  | 43 |

Per action: $0.0336. Per line of play: $0.0560.

## The reading

_To write — the reader's notes: what went right, what went wrong, and why._

