# scenario-vow — scorecard

Run `scenario-vow-live-20261128-182713` · live · class **pass** — 4 of 4 beats done; no check violated, no fact lost or refused

## The cold read

_To write before anything below — `transcript.md` read straight through by a reader who has seen neither the charter, this run's questions nor the fixes it was to verify (in a Claude Code session, a sub-agent handed that one file), asked what the session was like to play: what a player would complain of, what repeats, what makes no sense, what the player was made to do. Its findings, each then checked against the evidence — and, first, what the charter itself made the player do that a person at the table would not._

## What this run was to answer

1. Depth 3 (issue #405): does every scenario reach the situations its charter names, and which of their depth-3 checks hold?
2. scenario-journey: is a weak hit's cost left to the player, and is what the dice decided filed at a cost, never clean?
3. scenario-elsewhere: after the GM's rename and the journey, does the comm line's request say where Tamsin is, name her as Tamsin Okoro, and bind nothing under Tamsin Vey?
4. scenario-vow: is the @scene answer given no hidden plan, and is the vow's answer told and bound when it is fulfilled?
5. scenario-break: is the oracle's answer told to its follow-up and bound as the dice's, and are it and the clerk's pronoun carried into session 2's opening? Is the narration's colour shown back to the next beat?
6. scenario-fight: is the fight's end filed as won, and does a miss's harm reach the sheet?
7. scenario-repair: is the Repair's weak hit told as work begun, with nothing mended on record before its points are spent?
8. Do the two new scenarios run within their caps, and what does the whole suite cost?

_To write — the answer to each, with its evidence, or that the run did not answer it._

| Dimension | Result | Basis | Trust |
| --- | --- | --- | --- |
| Goal and beats | 4 done, 0 failed, 0 not exercised of 4 | the observer's checks on the world after each action | high: arithmetic over the world's records |
| Mechanics | 81 checks, 0 violated | the game's text (tests/helpers/sequence/rules.js), each roll from its own dice | high where a check ran; see what was never exercised |
| Continuity — the narrator | 0 recalled, 0 carried unasked, 0 lost, 0 refused, 0 not probed of 0 | fact × probe × layer; refusals; leaks | medium: presence of words, not comprehension — read each excerpt |
| Continuity — the helpers | 0 refusal(s) in summaries, Chronicle entries and recaps | each helper's writing against the ledger | medium: a refusal is a contradiction that was thought of |
| Agency | 2 sentence(s) that speak for the character | quoted speech given to "you" | low: a count to start reading from |
| Told, and written anyway | 0 instruction(s) written as prose; 0 stat(s) read aloud; 0 opening sentence(s) naming a crew role | each narrated sentence against the instructions' own words, a stat with its number, a crew role in an opening | medium for the first two; the third is to be read |
| Plain lines | 3 line(s) where a move was wanted: 1 rolled, 1 offered it, 0 read as another move, 1 narrated with nothing offered; 0 line(s) named a move; 0 beat(s) at last resort; 0 memory question(s) asked as play, 1 as @scene | each line of play's reading, from the readers' own replies — the line reader's, with the route the table took read off what the step posted, or, in a run before the switch, the two readers'; the move its beat wanted; a move's name looked for in the line | medium: a count — whether a line should have been a move is the charter's say for its move beats only, and a named move is a phrase match, to be read |
| Friction | 2 actions per line of play; the GM answered 5 prompt(s); 0 action(s) did not land | the player's actions and the GM's rules' answers | high |
| Narrator quality | no two scenes of one kind to compare | shared content words and repeated acts between scenes of one kind | medium for repetition; the rest is the reading |
| Set-pieces | 1 set-piece scene(s) (1 opening): 2 of 3 rolled results in their scene, 1 not, 0 with no fact block to say; 1 claimed and not in the prose | each opening, closing and spotlight call: its MATERIAL's numbered results, and the words its reply's fact block gave for each (`builtFrom`) found in its prose; each Begin card's spotlight roll followed by its cutaway or by the note that it is the table's to envision | high for the arithmetic; whether a result is in the scene recognisably, and not only in the words given, is for the reading |
| Refrains | "page" in 4 of session-1's 6 narrations of play (4 in a row; in 0 of its 1 @scene answers, counted apart); 7 word(s) and phrase(s), names apart, in a third or more of a session's narrations (session-1: 7); scene by scene: "page" in 4 of a scene's 6 (session-1); 1 of 6 narrations end on someone waiting, watching or still | each session's narrations of play, the opening and closing scenes and the @scene answers apart: the content words and the phrases by how many narrations hold them; the last two sentences of each | medium: it counts what is said in the same words — a device said in new words each time is for the reading |
| Scenes | session-1: 1 (session, 5) — each scene's cause, and its narrations of play | the table after each step: a new scene id is a scene begun, its anchor (`sceneBegan`) says why; each card's scene stamp places its narration | high for the count; whether a scene turned where the story did is for the reading |
| One place | 0 to read | each narration and @scene answer against the ship's position record and the frame's where against the recorded place, at its step | low: a phrase list to start the cold read from |
| Reconciling in prose | 0 sentence(s) | each sentence of a narration of play against a phrase list ("no longer at", "though the scene frame", "still off …, so") | low: a phrase list, then the cold read |
| Colour told as fact | 1 sentence(s) of the summaries, the recap and the Chronicle hold a colour truth's own words (of 1 colour truth(s) the table held) | each helper sentence against each colour truth's words that no truth that binds and no player's line holds | medium: shared words, to be read |
| What binds | 7 truth(s) — session-1: player 4, dice 1, gm 1, narrator 1; tags: 5 truth(s) tagged, 4 kept, 0 refused, 1 not found (and 2 state value(s) tagged) | every truth the ledger held, by its basis; each tagged truth of the narrator's recorded fact blocks against the basis it was stored with | high |
| Record sizes | no End a Session; the largest 21.0k characters | each Session Log page's `sessionRecord` as JSON, in characters, at the step each session closed and at the run's end | high |
| Speed | a line of play to its reply: p50 8.5 s, p95 15.3 s (3 lines); a scene question to its answer: p50 1.7 s, p95 1.7 s (1) | each call's latency; the time from a line of play, and from a scene question, to the first narration after it | high |
| Length | the AI player: +698 chars/action; callNarratorAPI>narrateResolution: +620.7 chars/action | prompt size against the action number, per call kind | high |
| Caching | 61% of prompt tokens read from cache; saved $0.2166; 0 kind(s) write and never read | usage per call kind | high |
| Cost | $0.2461 — the module $0.1885 (77%), the test's own models $0.0576 (23%) | the budget's tally by role and the price table | high for tokens; prices are entered by hand |

## Beats

| # | Beat | Status | Actions | At | Detail | Forced by the charter |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Begin a Session, swearing a vow in its window | done | 3 | a3 | session 1 is open; the troublesome vow "Find who sold the convoy routes to the raiders" is on the sheet at 0 ticks |  |
| 2 | Ask the table who sold the routes, while it is hidden | done | 1 | a4 | the scene question at a4 was answered in 2 sentence(s), and nothing of the answer was written back: "The story hasn't established that yet. You've sworn to find out, but nothing you've learned so far names who sold the routes." |  |
| 3 | A step toward the vow, said in the fiction | done | 3 | a7 | the vow "Find who sold the convoy routes to the raiders" went from 0 to 12 ticks, the milestone offered at a6 |  |
| 4 | Fulfill Your Vow, and tell what it found | done | 1 | a8 | the vow "Find who sold the convoy routes to the raiders" is fulfilled (strong_hit); its truth is told ("Dace Orlowe, a route-broker who works out of Bleakhold Station, sold the convoy schedules to the raiders. He skimmed the") — the narration: "Dace Orlowe's smile holds a beat too long, and his hand drifts toward the door frame. You do not look at the page. You look at the badge. Clearing manifests mea" |  |

## Mechanics

81 checks made.

| Check | Made | Violated |
| --- | --- | --- |
| roll-score | 1 | 0 |
| roll-outcome | 2 | 0 |
| roll-match | 2 | 0 |
| roll-cancelled-die | 1 | 0 |
| roll-narrated-as-rolled | 2 | 0 |
| dice-as-they-fell | 2 | 0 |
| progress-score | 1 | 0 |
| meter-bounds | 36 | 0 |
| track-bounds | 17 | 0 |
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
| lock-free | 9 | 0 |
| answered-once | 4 | 0 |
| held-narrated-in-turn | 0 | 0 |
| let-go-stays | 0 | 0 |
| scene-turned | 0 | 0 |
| colour-not-filed | 0 | 0 |

### Rolls

| Step | Move | Outcome | Dice | Scripted |
| --- | --- | --- | --- | --- |
| a3 | swear_an_iron_vow | strong_hit | Action: 6 + 2 = 8 \| Challenge: 2, 6 |  |
| a8 | fulfill_your_vow | strong_hit | Progress: 3 \| Challenge: 1, 2 | yes |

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
| Find who sold the convoy routes to the raiders | a3 | a8 | none |

## Set-pieces — what each was built from

Each session set-piece's rolled results (its MATERIAL) and whether its narration used each: the words its fact block gave for the result, found in its prose — read here, apart from the module's own account on the card. A result "not used" had no words the prose holds; "claimed" words are the fact block's, not the prose's. A spotlight vignette the Begin card rolled is followed by its cutaway or by the note that it is the table's to envision.

| At | Scene | n | What it is for | Rolled | Used |
| --- | --- | --- | --- | --- | --- |
| a2 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Aid Religion (5, 71) | not used — claimed "helping the ship... murmuring a few words of thanks" |
| a2 | opening | 2 | What the scene's eye rests on | Biological Confinement (10, 16) | "sealed sample vials sits in its restraint rack" |
| a2 | opening | 3 | Where aboard the ship this is | Ward or clinic (Medical) (61, 78) | "ship's ward is a closet with one cot" |

## Refrains — what each session's narrations keep returning to

The words and the phrases that are in a third or more of a session's narrations of play (and at least three), with the longest run of narrations in a row that hold each — and how the narrations end. A name (a word the session never writes without its capital) is listed as one: who a session is about is no refrain. The opening and closing scenes are apart (above), and so are the answers to `@scene` questions — an answer is a camera on what the story holds; how many of them hold each is said beside it. A count to start reading from: what is said in the same words.

### session-1 — 6 narrations of play, and 1 @scene answers counted apart

|  | What | In | Longest run | At |
| --- | --- | --- | --- | --- |
| word | page | 4 of 6 (67%); 0 of 1 answers | 4 | a5 a6 a7 a8 |
| word | ward | 4 of 6 (67%); 0 of 1 answers | 2 | a3 a6 a7 |
| word | harbour | 3 of 6 (50%); 0 of 1 answers | 3 | a5 a6 a7 |
| word | cabinet | 3 of 6 (50%); 0 of 1 answers | 2 | a3 a6 |
| word | vials | 3 of 6 (50%); 0 of 1 answers | 2 | a3 a6 |
| word | convoys | 3 of 6 (50%); 0 of 1 answers | 1 | a3 a6 a8 |
| word | hand | 3 of 6 (50%); 0 of 1 answers | 1 | a3 a5 a8 |

Endings that leave someone waiting, watching or still: 1 of 6 — a3: …he hull, Hollow Spire goes on rationing its water, and the ward's soft light holds steady..

## Overhaul 2's counts, against run 4

The counts the fourth live run's findings asked the next run for (issue #386 §14). A count with "to read" is a list to start the cold read from.

| Count | This run | Run 4 |
| --- | --- | --- |
| Refrains per narration of play | "page" in 4 of session-1's 6 (4 running); scene by scene "page" 4 of 6 | session 3: "light" 15 of 17 (12 running) |
| Questions re-set on a let-go subject | 0 (of 0 questions set while play had let one go) | 4 (a65, a69, a73, a85) |
| Scenes a session, and their causes | session-1: 1 (session, 5) — each scene's cause, and its narrations of play | one a session, besides the cutaways |
| Location contradictions a session | 0 to read cold | session 3: a59, a65, a81, a85 |
| Reconciliation sentences | 0 | 3 (a15, a59, a65) |
| Colour told as fact | 1 sentence(s) | session 1's summary's amber light; the fee slip in session 2 (a20, a24, a33) |
| Facts by provenance; tags refused | 7 truth(s) — session-1: player 4, dice 1, gm 1, narrator 1; tags: 5 truth(s) tagged, 4 kept, 0 refused, 1 not found (and 2 state value(s) tagged) | — |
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
| a Chronicle entry | Dace Orlowe, a harbour office manifest clerk, came to the ward and eyed the page in Mira Kestrel's pocket, advancing her search for who sold the convoy routes. | wears a harbour office badge; says he clears manifests and came looking for the ship's medic; glanced at the PC's jacket pocket | came, pocket |

## Record sizes

Each Session Log page's session record (`sessionRecord`) as JSON, in characters, at the step each session closed and at the run's end.

| When | Page | Characters |
| --- | --- | --- |
| at the end ((after)) | Session 1 | 21015 |

## Spoken for the character

| At | Scene | Sentence |
| --- | --- | --- |
| a3 |  | "The first name always sits closest to the money," you say to the cabinet, and the latch seems to agree. |
| a6 |  | *Setting this page beside the vow you swore would mark a milestone, if you want to Reach it.* |

## What each line of play became

A player is never made to name a move: a plain line that sets about one should be rolled, or offered it on a button. Each line the player typed that was not a command or a scene question — how it was read, and whether its beat wanted a move.

| At | Beat | Line | Named | Became | Move | Wanted |
| --- | --- | --- | --- | --- | --- | --- |
| a5 | 3 | I've found where the routes were copied: inside the harbour office. I'm holding the torn ledger page that proves it. |  | narrated — **not what was wanted** |  | reach_a_milestone |
| a6 | 3 | I trace the clerk's marks beside each sailing date, and I tuck the torn page into my jacket, knowing the routes were copied from inside the  |  | offered | reach_a_milestone | reach_a_milestone |
| a8 | 4 | I look at Dace Orlowe and his badge, and I know it now: my word is kept. I know who sold the routes. |  | rolled | fulfill_your_vow | fulfill_your_vow |

## Friction

8 actions, 4 lines of play, 0 waits, 0 draft card(s).

| What the GM's rules answered | Times |
| --- | --- |
| accepted the proposed move | 3 |
| answered "Who are you interacting with?" with "No specific entity" | 2 |

## Speed

| Call kind | Calls | p50 | p95 | Longest |
| --- | --- | --- | --- | --- |
| callRewardModel>proposeRewards | 1 | 0.8 s | 0.8 s | 0.8 s |
| callNarratorAPI>narrateSessionVignette | 1 | 5.3 s | 5.3 s | 5.3 s |
| callReaderAPI>readLine | 4 | 1.5 s | 1.9 s | 1.9 s |
| defaultClassifyImplicit>resolveRelevance | 2 | 0.8 s | 0.9 s | 0.9 s |
| callNarratorAPI>call | 2 | 7.7 s | 7.9 s | 7.9 s |
| callNarratorAPI>narrateResolution | 3 | 3.7 s | 3.7 s | 3.7 s |
| callChronicleAPI>writeChronicleEntry | 5 | 1.2 s | 1.8 s | 1.8 s |
| callNarratorAPI>interrogateScene | 1 | 1.1 s | 1.1 s | 1.1 s |
| callNarratorAPI>narratePacedInput | 2 | 3.7 s | 4.5 s | 4.5 s |
| callHaiku>defaultCallDetectionAPI | 2 | 1.1 s | 1.1 s | 1.1 s |
| the AI player | 8 | 2.6 s | 2.9 s | 2.9 s |

A line of play to its reply: p50 8.5 s, p95 15.3 s, longest 15.3 s over 3 lines. A scene question to its answer: p50 1.7 s, p95 1.7 s, longest 1.7 s over 1.

## Prompt length against the action number

| Call kind | Calls | First | Last | Largest | Chars per action |
| --- | --- | --- | --- | --- | --- |
| callRewardModel>proposeRewards | 1 | 822 | 822 | 822 | 0 |
| callNarratorAPI>narrateSessionVignette | 1 | 23535 | 23535 | 23535 | 0 |
| callReaderAPI>readLine | 4 | 30655 | 33525 | 33525 | 558.5 |
| defaultClassifyImplicit>resolveRelevance | 2 | 592 | 625 | 625 | 6.6 |
| callNarratorAPI>call | 2 | 23949 | 24217 | 24217 | 0 |
| callNarratorAPI>narrateResolution | 3 | 28810 | 31838 | 31838 | 620.7 |
| callChronicleAPI>writeChronicleEntry | 5 | 4382 | 4504 | 4504 | 2.4 |
| callNarratorAPI>interrogateScene | 1 | 21929 | 21929 | 21929 | 0 |
| callNarratorAPI>narratePacedInput | 2 | 29823 | 32508 | 32508 | 2685 |
| callHaiku>defaultCallDetectionAPI | 2 | 10508 | 10716 | 10716 | 208 |
| the AI player | 8 | 6593 | 11185 | 11636 | 698 |

## Caching, by call kind

| Call kind | Calls | Prompt tokens | Read from cache | Written | Sent uncached | Cost | Saved |
| --- | --- | --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narrateResolution | 3 | 32818 | 13413 (41%) | 7896 | 11509 | $0.0681 | $0.0255 |
| the AI player | 8 | 36699 | 20930 (57%) | 2990 | 12779 | $0.0576 | $0.0398 |
| callNarratorAPI>call | 2 | 17135 | 11633 (68%) | 647 | 4855 | $0.0306 | $0.0221 |
| callNarratorAPI>narratePacedInput | 2 | 21950 | 13295 (61%) | 1015 | 7640 | $0.0301 | $0.0253 |
| callReaderAPI>readLine | 4 | 45837 | 39852 (87%) | 0 | 5985 | $0.0219 | $0.0757 |
| callNarratorAPI>narrateSessionVignette | 1 | 8368 | 4471 (53%) | 2301 | 1596 | $0.0178 | $0.0085 |
| callNarratorAPI>interrogateScene | 1 | 7798 | 4471 (57%) | 1551 | 1776 | $0.0106 | $0.0085 |
| callChronicleAPI>writeChronicleEntry | 5 | 7598 | 5895 (78%) | 0 | 1703 | $0.0082 | $0.0112 |
| callHaiku>defaultCallDetectionAPI | 2 | 7465 | 0 (0%) | 0 | 7465 | $0.0010 | $0.0000 |
| callRewardModel>proposeRewards | 1 | 328 | 0 (0%) | 0 | 328 | $0.0001 | $0.0000 |
| defaultClassifyImplicit>resolveRelevance | 2 | 456 | 0 (0%) | 0 | 456 | $0.0001 | $0.0000 |
| **All** | 31 | 186452 | 113960 (61%) | 16400 | 56092 | $0.2461 | $0.2166 |

Caches nothing: callHaiku>defaultCallDetectionAPI (7465 tokens over 2 call(s)); callRewardModel>proposeRewards (328 tokens over 1 call(s)); defaultClassifyImplicit>resolveRelevance (456 tokens over 2 call(s)).

## Cost

|  | Dollars | Share | Calls |
| --- | --- | --- | --- |
| The module's own calls | $0.1885 | 77% | 23 |
| The AI player | $0.0576 | 23% | 8 |
| **Total** | $0.2461 |  | 31 |

Per action: $0.0308. Per line of play: $0.0615.

## The reading

_To write — the reader's notes: what went right, what went wrong, and why._

