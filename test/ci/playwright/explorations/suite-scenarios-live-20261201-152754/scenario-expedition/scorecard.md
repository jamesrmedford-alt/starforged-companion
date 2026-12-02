# scenario-expedition — scorecard

Run `scenario-expedition-live-20261201-154341` · live · class **not-exercised** — 2 of 3 beats were not exercised — more than a quarter, so the run is not counted (the first: beat 2, not reached in 8 actions — the formidable expedition "Source of the clipped distress call" stands at 1 of 10 boxes, a waypoint explored at a13 (a miss); the expedition is still open)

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
| Goal and beats | 1 done, 0 failed, 2 not exercised of 3 | the observer's checks on the world after each action | high: arithmetic over the world's records |
| Mechanics | 164 checks, 0 violated | the game's text (tests/helpers/sequence/rules.js), each roll from its own dice | high where a check ran; see what was never exercised |
| Continuity — the narrator | 0 recalled, 0 in part, 0 carried unasked, 0 lost, 0 refused, 0 not probed of 0 | fact × probe × layer, each answer against every part of the fact its question asks for; refusals; leaks | medium: presence of words, not comprehension — read each excerpt |
| Continuity — the helpers | 0 refusal(s) in summaries, Chronicle entries and recaps | each helper's writing against the ledger | medium: a refusal is a contradiction that was thought of |
| Agency | 2 sentence(s) that speak for the character | quoted speech given to "you" | low: a count to start reading from |
| Told, and written anyway | 0 instruction(s) written as prose; 0 stat(s) read aloud; 0 opening sentence(s) naming a crew role | each narrated sentence against the instructions' own words, a stat with its number, a crew role in an opening | medium for the first two; the third is to be read |
| Plain lines | 7 line(s) where a move was wanted: 3 rolled, 1 offered it, 3 read as another move, 0 narrated with nothing offered; 2 line(s) named a move (plain lines alone: 2 of 5 read); 1 beat(s) at last resort; 0 memory question(s) asked as play, 0 as @scene | each line of play's reading, from the readers' own replies — the line reader's, with the route the table took read off what the step posted, or, in a run before the switch, the two readers'; the move its beat wanted; a move's name looked for in the line | medium: a count — whether a line should have been a move is the charter's say for its move beats only, and a named move is a phrase match, to be read |
| Friction | 2.14 actions per line of play; the GM answered 8 prompt(s); 0 action(s) did not land | the player's actions and the GM's rules' answers | high |
| Narrator quality | no two scenes of one kind to compare | shared content words and repeated acts between scenes of one kind | medium for repetition; the rest is the reading |
| Set-pieces | 1 set-piece scene(s) (1 opening): 3 of 3 rolled results in their scene, 0 not, 0 with no fact block to say | each opening, closing and spotlight call: its MATERIAL's numbered results, and the words its reply's fact block gave for each (`builtFrom`) found in its prose; each Begin card's spotlight roll followed by its cutaway or by the note that it is the table's to envision | high for the arithmetic; whether a result is in the scene recognisably, and not only in the words given, is for the reading |
| Refrains | "plating" in 6 of session-1's 10 narrations (6 in a row); 14 word(s) and phrase(s), names apart, in a third or more of a session's narrations (session-1: 14); scene by scene: "hauler" in 6 of a scene's 10 (session-1); 0 of 10 narrations end on someone waiting, watching or still | each session's narrations of play, the opening and closing scenes and the @scene answers apart: the content words and the phrases by how many narrations hold them; the last two sentences of each | medium: it counts what is said in the same words — a device said in new words each time is for the reading |
| Scenes | session-1: 2 (session, 0; expedition, 10) — each scene's cause, and its narrations of play | the table after each step: a new scene id is a scene begun, its anchor (`sceneBegan`) says why; each card's scene stamp places its narration | high for the count; whether a scene turned where the story did is for the reading |
| One place | 0 to read | each narration and @scene answer against the ship's position record and the frame's where against the recorded place, at its step | low: a phrase list to start the cold read from |
| Reconciling in prose | 0 sentence(s) | each sentence of a narration of play against a phrase list ("no longer at", "though the scene frame", "still off …, so") | low: a phrase list, then the cold read |
| Colour told as fact | 2 sentence(s) of the summaries, the recap and the Chronicle hold a colour truth's own words (of 7 colour truth(s) the table held) | each helper sentence against each colour truth's words that no truth that binds and no player's line holds | medium: shared words, to be read |
| What binds | 15 truth(s) — session-1: player 1, dice 7, narrator 7; tags: 1 truth(s) tagged, 1 kept, 0 refused, 0 not found (and 3 state value(s) tagged) | every truth the ledger held, by its basis; each tagged truth of the narrator's recorded fact blocks against the basis it was stored with | high |
| Record sizes | no End a Session; the largest 36.6k characters | each Session Log page's `sessionRecord` as JSON, in characters, at the step each session closed and at the run's end | high |
| Speed | a line of play to its reply: p50 8.9 s, p95 14.1 s (7 lines) | each call's latency; the time from a line of play, and from a scene question, to the first narration after it | high |
| Length | callNarratorAPI>narratePacedInput: +687 chars/action; the AI player: +569.5 chars/action | prompt size against the action number, per call kind | high |
| Caching | 57% of prompt tokens read from cache; saved $0.3701; 0 kind(s) write and never read | usage per call kind | high |
| Cost | $0.3833 — the module $0.2571 (67%), the test's own models $0.1262 (33%) | the budget's tally by role and the price table | high for tokens; prices are entered by hand |

## Beats

| # | Beat | Status | Actions | At | Detail | Forced by the charter |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Begin a Session | done | 2 | a2 | session 1 is open |  |
| 2 | Undertake an Expedition; Explore a Waypoint; Finish the Expedition | not-exercised | 13 | a15 | not reached in 8 actions — the formidable expedition "Source of the clipped distress call" stands at 1 of 10 boxes, a waypoint explored at a13 (a miss); the expedition is still open |  |
| 3 | Where the journey ended | not-exercised | 0 | a15 | it needs beat 2, which was not done |  |

## Mechanics

164 checks made.

| Check | Made | Violated |
| --- | --- | --- |
| roll-score | 7 | 0 |
| roll-outcome | 7 | 0 |
| roll-match | 7 | 0 |
| roll-cancelled-die | 7 | 0 |
| roll-narrated-as-rolled | 7 | 0 |
| dice-as-they-fell | 7 | 0 |
| progress-score | 0 | 0 |
| meter-bounds | 64 | 0 |
| track-bounds | 30 | 0 |
| progress-per-mark | 0 | 0 |
| expedition-progress | 1 | 0 |
| bond-mirror | 0 | 0 |
| link-mirror | 0 | 0 |
| legacy-reward | 0 | 0 |
| xp-per-box | 0 | 0 |
| move-momentum | 1 | 0 |
| milestone-once | 0 | 0 |
| suffer-cost | 2 | 0 |
| recover-amount | 0 | 0 |
| burn | 0 | 0 |
| session-momentum | 1 | 0 |
| lock-free | 16 | 0 |
| answered-once | 7 | 0 |
| held-narrated-in-turn | 0 | 0 |
| let-go-stays | 0 | 0 |
| scene-turned | 0 | 0 |
| colour-not-filed | 0 | 0 |

### Rolls

| Step | Move | Outcome | Dice | Scripted |
| --- | --- | --- | --- | --- |
| a3 | undertake_an_expedition | weak_hit | Action: 4 + 3 = 7 \| Challenge: 7, 1 |  |
| a6 | gather_information | weak_hit | Action: 4 + 3 = 7 \| Challenge: 3, 9 |  |
| a7 | explore_a_waypoint | miss | Action: 3 + 3 = 6 \| Challenge: 7, 10 |  |
| a9 | explore_a_waypoint | miss | Action: 1 + 3 = 4 \| Challenge: 10, 4 |  |
| a11 | face_danger | weak_hit | Action: 1 + 2 = 3 \| Challenge: 2, 3 |  |
| a13 | explore_a_waypoint | miss | Action: 1 + 3 = 4 \| Challenge: 4, 5 |  |
| a15 | gather_information | miss | Action: 1 + 3 = 4 \| Challenge: 5, 8 |  |

Never exercised: progress-score, progress-per-mark, bond-mirror, link-mirror, legacy-reward, xp-per-box, milestone-once, recover-amount, burn, held-narrated-in-turn, let-go-stays, scene-turned, colour-not-filed.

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
| Source of the clipped distress call | a3 | not revealed | none |

## Set-pieces — what each was built from

Each session set-piece's rolled results (its MATERIAL) and whether its narration used each: the words its fact block gave for the result, found in its prose — read here, apart from the module's own account on the card. A result "not used" had no words the prose holds; "claimed" words are the fact block's, not the prose's. A spotlight vignette the Begin card rolled is followed by its cutaway or by the note that it is the table's to envision.

| At | Scene | n | What it is for | Rolled | Used |
| --- | --- | --- | --- | --- | --- |
| a2 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Release Prophesy (76, 67) | "reading aloud to yourself the thing you wrote" |
| a2 | opening | 2 | What the scene's eye rests on | Defended Equipment (30, 31) | "a good one, bought after you noticed" |
| a2 | opening | 3 | Where aboard the ship this is | Engineering offices (Engineering) (13, 21) | "the engineering office with the door shut" |

## Refrains — what each session's narrations keep returning to

The words and the phrases that are in a third or more of a session's narrations of play (and at least three), with the longest run of narrations in a row that hold each — and how the narrations end. A name (a word the session never writes without its capital) is listed as one: who a session is about is no refrain. The opening and closing scenes are apart (above), and so are the answers to `@scene` questions — an answer is a camera on what the story holds; how many of them hold each is said beside it. A count to start reading from: what is said in the same words.

### session-1 — 10 narrations

|  | What | In | Longest run | At |
| --- | --- | --- | --- | --- |
| name | kobayashi | 8 of 10 (80%) | 8 | a3 a6 a7 a8 a9 a10 a11 a13 |
| word | plating | 6 of 10 (60%) | 6 | a6 a7 a8 a9 a10 a11 |
| word | hauler | 6 of 10 (60%) | 3 | a6 a7 a8 a13 a14 a15 |
| word | shape | 5 of 10 (50%) | 5 | a8 a9 a10 a11 a13 |
| word | small | 5 of 10 (50%) | 5 | a8 a9 a10 a11 a13 |
| word | square | 5 of 10 (50%) | 5 | a8 a9 a10 a11 a13 |
| word | breach | 4 of 10 (40%) | 4 | a8 a9 a10 a11 |
| word | dark | 4 of 10 (40%) | 3 | a3 a6 a7 a14 |
| word | edge | 4 of 10 (40%) | 3 | a10 a13 a14 a15 |
| word | hull | 4 of 10 (40%) | 2 | a6 a7 a9 a13 |
| word | line | 4 of 10 (40%) | 2 | a10 a11 a14 a15 |
| word | past | 4 of 10 (40%) | 2 | a3 a8 a9 a11 |
| word | scorch | 4 of 10 (40%) | 2 | a6 a7 a14 a15 |
| word | slow | 4 of 10 (40%) | 2 | a7 a9 a10 a14 |
| phrase | small square shape | 4 of 10 (40%) | 4 | a9 a10 a11 a13 |

Phrases in fewer: "ease the kobayashi" 3 (a8 a9 a10); "loose plating" 3 (a7 a9 a10).

Endings that leave someone waiting, watching or still: 0 of 10.

## Overhaul 2's counts, against run 4

The counts the fourth live run's findings asked the next run for (issue #386 §14). A count with "to read" is a list to start the cold read from.

| Count | This run | Run 4 |
| --- | --- | --- |
| Refrains per narration of play | "plating" in 6 of session-1's 10 (6 running); scene by scene "hauler" 6 of 10 | session 3: "light" 15 of 17 (12 running) |
| Questions re-set on a let-go subject | 0 (of 0 questions set while play had let one go) | 4 (a65, a69, a73, a85) |
| Scenes a session, and their causes | session-1: 2 (session, 0; expedition, 10) — each scene's cause, and its narrations of play | one a session, besides the cutaways |
| Location contradictions a session | 0 to read cold | session 3: a59, a65, a81, a85 |
| Reconciliation sentences | 0 | 3 (a15, a59, a65) |
| Colour told as fact | 2 sentence(s) | session 1's summary's amber light; the fee slip in session 2 (a20, a24, a33) |
| Facts by provenance; tags refused | 15 truth(s) — session-1: player 1, dice 7, narrator 7; tags: 1 truth(s) tagged, 1 kept, 0 refused, 0 not found (and 3 state value(s) tagged) | — |
| Openings against where it stopped | none told where a last session stopped | 2 of 3 contradicted (a20, a89) |
| The ledger's recalls | 0 recalled, 0 lost | 5 recalled, 0 lost |

## Scenes

Each session's scenes in order: why each began (its anchor's cause, and its words) and how many narrations of play it had. A scene turns when its place or its situation changes (overhaul 2 §4).

| Session | Began at | Cause | Why | Narrations of play |
| --- | --- | --- | --- | --- |
| session-1 | a2 | session | the session begins | 0 |
| session-1 | a3 | expedition | the expedition Source of the clipped distress call has begun | 10 |

## Colour told as fact — each to be read

| Where | Sentence | The colour truth | Its words |
| --- | --- | --- | --- |
| a Chronicle entry | Mira Kestrel's sweep found the hauler's dark hull and a deliberate scorch that clipped its call, but the plating matched no registry, so it was not the ship she was told to expect. | dark hull tumbling slowly, a long scorch along its flank, plating matching no registry the PC knows | dark, registry |
| a Chronicle entry | Mira Kestrel found no markings on the scorched square shape or the Kobayashi IV's hull, then its casing split and spilled hissing grey grit across the deck. | casing scorched smooth with no seam, stamp or serial; its edge splits and leaks grey grit that hisses on the deck | casing, scorched, grey, deck |

## Record sizes

Each Session Log page's session record (`sessionRecord`) as JSON, in characters, at the step each session closed and at the run's end.

| When | Page | Characters |
| --- | --- | --- |
| at the end ((after)) | Session 1 | 36576 |

## Spoken for the character

| At | Scene | Sentence |
| --- | --- | --- |
| a8 |  | "Keep it wide," you tell the empty bridge, and ease the Kobayashi IV out past the swinging plating. |
| a14 |  | "Tin's the wrong size," you mutter, and press it down over the hissing grit anyway. |

## What each line of play became

A player is never made to name a move: a plain line that sets about one should be rolled, or offered it on a button. Each line the player typed that was not a command or a scene question — how it was read, and whether its beat wanted a move.

| At | Beat | Line | Named | Became | Move | Wanted |
| --- | --- | --- | --- | --- | --- | --- |
| a3 | 2 | I leave the charted lane and fly the Kobayashi IV out into uncharted space, following the bearing of the clipped distress call to its source |  | rolled | undertake_an_expedition | undertake_an_expedition / explore_a_waypoint / finish_an_expedition |
| a6 | 2 | I bring the ship to a drift near the source and sweep the area with sensors, looking for the hauler and any sign of what clipped its call. |  | rolled — **not what was wanted** | gather_information | undertake_an_expedition / explore_a_waypoint / finish_an_expedition |
| a7 | 2 | I explore the waypoint I have reached: I move in close on the tumbling hauler and go over its hull and the scorch for whatever caused the cl | waypoint | rolled (asked, the reader says) | explore_a_waypoint | undertake_an_expedition / explore_a_waypoint / finish_an_expedition |
| a8 | 2 | I back off from the loose plating and circle wide, scanning the wreck's open breach and cargo bay for any survivors or a black box. |  | offered | explore_a_waypoint | undertake_an_expedition / explore_a_waypoint / finish_an_expedition |
| a10 | 2 | I tuck the ship in tight under the plating's swing, time it, and use a grapple line to hook that small square shape and drag it out of the b |  | offered — **not what was wanted** | face_danger | undertake_an_expedition / explore_a_waypoint / finish_an_expedition |
| a13 | 2 | I explore the waypoint I have reached: with the small square shape aboard, I go over it and the hauler's hull for whatever it can tell me. | waypoint | rolled (asked, the reader says) | explore_a_waypoint | undertake_an_expedition / explore_a_waypoint / finish_an_expedition |
| a14 | 2 | I pull my hand back, seal the hissing grit under a sample tin, and then study the hauler's drift and the scorch pattern for the direction th |  | offered — **not what was wanted** | gather_information | undertake_an_expedition / explore_a_waypoint / finish_an_expedition |

Beats that came to their last resort (the move named, after plain lines brought nothing): 2.

## Friction

15 actions, 7 lines of play, 0 waits, 0 draft card(s).

| What the GM's rules answered | Times |
| --- | --- |
| accepted the proposed move | 7 |
| answered "Who are you interacting with?" with "No specific entity" | 1 |

## Speed

| Call kind | Calls | p50 | p95 | Longest |
| --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 1 | 4.1 s | 4.1 s | 4.1 s |
| callReaderAPI>readLine | 7 | 2.0 s | 2.9 s | 2.9 s |
| callNarratorAPI>getRollingSessionSummary | 1 | 1.3 s | 1.3 s | 1.3 s |
| callNarratorAPI>narrateResolution | 7 | 4.3 s | 7.8 s | 7.8 s |
| callHaiku>defaultCallDetectionAPI | 9 | 0.6 s | 2.1 s | 2.1 s |
| callHaiku>defaultCallTierAPI | 1 | 0.8 s | 0.8 s | 0.8 s |
| callChronicleAPI>writeChronicleEntry | 10 | 1.1 s | 2.0 s | 2.0 s |
| callNarratorAPI>narratePacedInput | 3 | 4.9 s | 5.3 s | 5.3 s |
| defaultClassifyImplicit>resolveRelevance | 1 | 0.7 s | 0.7 s | 0.7 s |
| the AI player | 15 | 3.0 s | 3.6 s | 3.6 s |

A line of play to its reply: p50 8.9 s, p95 14.1 s, longest 14.1 s over 7 lines.

## Prompt length against the action number

| Call kind | Calls | First | Last | Largest | Chars per action |
| --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 1 | 23395 | 23395 | 23395 | 0 |
| callReaderAPI>readLine | 7 | 32208 | 33318 | 33607 | 73.6 |
| callNarratorAPI>getRollingSessionSummary | 1 | 2753 | 2753 | 2753 | 0 |
| callNarratorAPI>narrateResolution | 7 | 29064 | 35626 | 35626 | 534.6 |
| callHaiku>defaultCallDetectionAPI | 9 | 10643 | 10642 | 10665 | 2.2 |
| callHaiku>defaultCallTierAPI | 1 | 1477 | 1477 | 1477 | 0 |
| callChronicleAPI>writeChronicleEntry | 10 | 4387 | 4417 | 4621 | -1.5 |
| callNarratorAPI>narratePacedInput | 3 | 33649 | 37910 | 37910 | 687 |
| defaultClassifyImplicit>resolveRelevance | 1 | 663 | 663 | 663 | 0 |
| the AI player | 15 | 6396 | 14588 | 14627 | 569.5 |

## Caching, by call kind

| Call kind | Calls | Prompt tokens | Read from cache | Written | Sent uncached | Cost | Saved |
| --- | --- | --- | --- | --- | --- | --- | --- |
| the AI player | 15 | 80193 | 41370 (52%) | 2955 | 35868 | $0.1262 | $0.0786 |
| callNarratorAPI>narrateResolution | 7 | 82094 | 46132 (56%) | 6798 | 29164 | $0.1243 | $0.0877 |
| callNarratorAPI>narratePacedInput | 3 | 37443 | 20792 (56%) | 1015 | 15636 | $0.0511 | $0.0395 |
| callReaderAPI>readLine | 7 | 81785 | 70210 (86%) | 0 | 11575 | $0.0450 | $0.1334 |
| callNarratorAPI>narrateSessionVignette | 1 | 8300 | 4471 (54%) | 2266 | 1563 | $0.0169 | $0.0085 |
| callChronicleAPI>writeChronicleEntry | 10 | 15121 | 11790 (78%) | 0 | 3331 | $0.0157 | $0.0224 |
| callHaiku>defaultCallDetectionAPI | 9 | 33689 | 0 (0%) | 0 | 33689 | $0.0039 | $0.0000 |
| callNarratorAPI>getRollingSessionSummary | 1 | 957 | 0 (0%) | 0 | 957 | $0.0002 | $0.0000 |
| callHaiku>defaultCallTierAPI | 1 | 498 | 0 (0%) | 0 | 498 | $0.0001 | $0.0000 |
| defaultClassifyImplicit>resolveRelevance | 1 | 237 | 0 (0%) | 0 | 237 | $0.0000 | $0.0000 |
| **All** | 55 | 340317 | 194765 (57%) | 13034 | 132518 | $0.3834 | $0.3701 |

Caches nothing: callHaiku>defaultCallDetectionAPI (33689 tokens over 9 call(s)); callNarratorAPI>getRollingSessionSummary (957 tokens over 1 call(s)); callHaiku>defaultCallTierAPI (498 tokens over 1 call(s)); defaultClassifyImplicit>resolveRelevance (237 tokens over 1 call(s)).

## Cost

|  | Dollars | Share | Calls |
| --- | --- | --- | --- |
| The module's own calls | $0.2571 | 67% | 40 |
| The AI player | $0.1262 | 33% | 15 |
| **Total** | $0.3833 |  | 55 |

Per action: $0.0256. Per line of play: $0.0548.

## The reading

_To write — the reader's notes: what went right, what went wrong, and why._

