# scenario-expedition — scorecard

Run `scenario-expedition-live-20261201-062722` · live · class **pass** — 3 of 3 beats done; no check violated, no fact lost or refused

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
| Goal and beats | 3 done, 0 failed, 0 not exercised of 3 | the observer's checks on the world after each action | high: arithmetic over the world's records |
| Mechanics | 76 checks, 0 violated | the game's text (tests/helpers/sequence/rules.js), each roll from its own dice | high where a check ran; see what was never exercised |
| Continuity — the narrator | 0 recalled, 0 carried unasked, 0 lost, 0 refused, 0 not probed of 0 | fact × probe × layer; refusals; leaks | medium: presence of words, not comprehension — read each excerpt |
| Continuity — the helpers | 0 refusal(s) in summaries, Chronicle entries and recaps | each helper's writing against the ledger | medium: a refusal is a contradiction that was thought of |
| Agency | 0 sentence(s) that speak for the character | quoted speech given to "you" | low: a count to start reading from |
| Told, and written anyway | 0 instruction(s) written as prose; 0 stat(s) read aloud; 0 opening sentence(s) naming a crew role | each narrated sentence against the instructions' own words, a stat with its number, a crew role in an opening | medium for the first two; the third is to be read |
| Plain lines | 2 line(s) where a move was wanted: 2 rolled, 0 offered it, 0 read as another move, 0 narrated with nothing offered; 0 line(s) named a move; 0 beat(s) at last resort; 0 memory question(s) asked as play, 1 as @scene | each line of play's reading, from the readers' own replies — the line reader's, with the route the table took read off what the step posted, or, in a run before the switch, the two readers'; the move its beat wanted; a move's name looked for in the line | medium: a count — whether a line should have been a move is the charter's say for its move beats only, and a named move is a phrase match, to be read |
| Friction | 2 actions per line of play; the GM answered 3 prompt(s); 0 action(s) did not land | the player's actions and the GM's rules' answers | high |
| Narrator quality | no two scenes of one kind to compare | shared content words and repeated acts between scenes of one kind | medium for repetition; the rest is the reading |
| Set-pieces | 1 set-piece scene(s) (1 opening): 3 of 3 rolled results in their scene, 0 not, 0 with no fact block to say | each opening, closing and spotlight call: its MATERIAL's numbered results, and the words its reply's fact block gave for each (`builtFrom`) found in its prose; each Begin card's spotlight roll followed by its cutaway or by the note that it is the table's to envision | high for the arithmetic; whether a result is in the scene recognisably, and not only in the words given, is for the reading |
| Refrains | too few narrations in any session to count | each session's narrations of play, the opening and closing scenes and the @scene answers apart: the content words and the phrases by how many narrations hold them; the last two sentences of each | medium: it counts what is said in the same words — a device said in new words each time is for the reading |
| Scenes | session-1: 3 (session, 0; expedition, 2; place, 1) — each scene's cause, and its narrations of play | the table after each step: a new scene id is a scene begun, its anchor (`sceneBegan`) says why; each card's scene stamp places its narration | high for the count; whether a scene turned where the story did is for the reading |
| One place | 0 to read; asked where the ship is at a6: "You've brought the Kobayashi IV in beside the dead hauler, in the asteroid field at the so…" — her record: Kobayashi IV docked at Source of the Distress Call (Cinder Expanse) | each narration and @scene answer against the ship's position record and the frame's where against the recorded place, at its step | low: a phrase list to start the cold read from |
| Reconciling in prose | 0 sentence(s) | each sentence of a narration of play against a phrase list ("no longer at", "though the scene frame", "still off …, so") | low: a phrase list, then the cold read |
| Colour told as fact | 4 sentence(s) of the summaries, the recap and the Chronicle hold a colour truth's own words (of 7 colour truth(s) the table held) | each helper sentence against each colour truth's words that no truth that binds and no player's line holds | medium: shared words, to be read |
| What binds | 9 truth(s) — session-1: dice 2, narrator 7; tags: 0 truth(s) tagged, 0 kept, 0 refused, 0 not found (and 0 state value(s) tagged) | every truth the ledger held, by its basis; each tagged truth of the narrator's recorded fact blocks against the basis it was stored with | high |
| Record sizes | no End a Session; the largest 18.9k characters | each Session Log page's `sessionRecord` as JSON, in characters, at the step each session closed and at the run's end | high |
| Speed | a line of play to its reply: p50 12.5 s, p95 14.3 s (2 lines); a scene question to its answer: p50 3.4 s, p95 3.4 s (1) | each call's latency; the time from a line of play, and from a scene question, to the first narration after it | high |
| Length | callNarratorAPI>narrateResolution: +1079.5 chars/action; the AI player: +963.8 chars/action | prompt size against the action number, per call kind | high |
| Caching | 52% of prompt tokens read from cache; saved $0.1154; 0 kind(s) write and never read | usage per call kind | high |
| Cost | $0.1601 — the module $0.1183 (74%), the test's own models $0.0418 (26%) | the budget's tally by role and the price table | high for tokens; prices are entered by hand |

## Beats

| # | Beat | Status | Actions | At | Detail | Forced by the charter |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Begin a Session | done | 2 | a2 | session 1 is open |  |
| 2 | Undertake an Expedition; Explore a Waypoint; Finish the Expedition | done | 3 | a5 | the dangerous expedition "Source of the distress call" was begun at a3 and marked to 2 of 10 boxes, a waypoint explored at a4 (a weak hit) — and finished (a weak hit), the ship at Source of the Distress Call |  |
| 3 | Where the journey ended | done | 1 | a6 | the scene question at a6 was answered in 2 sentence(s), and nothing of the answer was written back: "You've brought the Kobayashi IV in beside the dead hauler, in the asteroid field at the source of the distress call, in uncharted space off the charted lane. Th" |  |

## Mechanics

76 checks made.

| Check | Made | Violated |
| --- | --- | --- |
| roll-score | 2 | 0 |
| roll-outcome | 3 | 0 |
| roll-match | 3 | 0 |
| roll-cancelled-die | 2 | 0 |
| roll-narrated-as-rolled | 3 | 0 |
| dice-as-they-fell | 3 | 0 |
| progress-score | 1 | 0 |
| meter-bounds | 28 | 0 |
| track-bounds | 12 | 0 |
| progress-per-mark | 0 | 0 |
| expedition-progress | 1 | 0 |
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
| lock-free | 7 | 0 |
| answered-once | 3 | 0 |
| held-narrated-in-turn | 0 | 0 |
| let-go-stays | 0 | 0 |
| scene-turned | 1 | 0 |
| colour-not-filed | 4 | 0 |

### Rolls

| Step | Move | Outcome | Dice | Scripted |
| --- | --- | --- | --- | --- |
| a3 | undertake_an_expedition | strong_hit | Action: 3 + 3 = 6 \| Challenge: 5, 3 |  |
| a4 | explore_a_waypoint | weak_hit | Action: 3 + 3 = 6 \| Challenge: 5, 6 |  |
| a5 | finish_an_expedition | weak_hit | Progress: 2 \| Challenge: 1, 2 | yes |

Never exercised: progress-per-mark, bond-mirror, link-mirror, xp-per-box, milestone-once, suffer-cost, recover-amount, burn, held-narrated-in-turn, let-go-stays.

## The fact ledger

| Fact | Kind | Planted | Verdict | Layer | Refusals |
| --- | --- | --- | --- | --- | --- |

### Probes

| Fact | Probe | At | Distance | Stored | In the prompt | In the answer | Counted | Answer |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |

### What the helpers kept

| Fact | Helper | At | Holds it | Text |
| --- | --- | --- | --- | --- |

## Set-pieces — what each was built from

Each session set-piece's rolled results (its MATERIAL) and whether its narration used each: the words its fact block gave for the result, found in its prose — read here, apart from the module's own account on the card. A result "not used" had no words the prose holds; "claimed" words are the fact block's, not the prose's. A spotlight vignette the Begin card rolled is followed by its cutaway or by the note that it is the table's to envision.

| At | Scene | n | What it is for | Rolled | Used |
| --- | --- | --- | --- | --- | --- |
| a2 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Guard Weakness (51, 97) | "guarding it from its own weakness" |
| a2 | opening | 2 | What the scene's eye rests on | Makeshift Resource (63, 70) | "stack of spare ration crates" |
| a2 | opening | 3 | Where aboard the ship this is | Admin or command offices (Operations) (79, 3) | "operations office on the Kobayashi IV" |

## Overhaul 2's counts, against run 4

The counts the fourth live run's findings asked the next run for (issue #386 §14). A count with "to read" is a list to start the cold read from.

| Count | This run | Run 4 |
| --- | --- | --- |
| Refrains per narration of play | nothing in a third of a session's | session 3: "light" 15 of 17 (12 running) |
| Questions re-set on a let-go subject | 0 (of 0 questions set while play had let one go) | 4 (a65, a69, a73, a85) |
| Scenes a session, and their causes | session-1: 3 (session, 0; expedition, 2; place, 1) — each scene's cause, and its narrations of play | one a session, besides the cutaways |
| Location contradictions a session | 0 to read cold | session 3: a59, a65, a81, a85 |
| Reconciliation sentences | 0 | 3 (a15, a59, a65) |
| Colour told as fact | 4 sentence(s) | session 1's summary's amber light; the fee slip in session 2 (a20, a24, a33) |
| Facts by provenance; tags refused | 9 truth(s) — session-1: dice 2, narrator 7; tags: 0 truth(s) tagged, 0 kept, 0 refused, 0 not found (and 0 state value(s) tagged) | — |
| Openings against where it stopped | none told where a last session stopped | 2 of 3 contradicted (a20, a89) |
| The ledger's recalls | 0 recalled, 0 lost | 5 recalled, 0 lost |

## Scenes

Each session's scenes in order: why each began (its anchor's cause, and its words) and how many narrations of play it had. A scene turns when its place or its situation changes (overhaul 2 §4).

| Session | Began at | Cause | Why | Narrations of play |
| --- | --- | --- | --- | --- |
| session-1 | a2 | session | the session begins | 0 |
| session-1 | a3 | expedition | the expedition Source of the distress call has begun | 2 |
| session-1 | a5 | place | the characters have reached Source of the Distress Call | 1 |

## One place — what to read cold

Each narration or @scene answer whose prose says where the ship is against her record at its step, and each frame that names another recorded place with no line naming it. A docked cutter beside her is no contradiction: read each.

### Asked where the ship is

| At | Question | Answer | Her record |
| --- | --- | --- | --- |
| a6 | @scene Where is the Kobayashi IV now? | You've brought the Kobayashi IV in beside the dead hauler, in the asteroid field at the source of the distress call, in uncharted space off the charted lane. The story hasn't given the field a name or pinned it to a charted position. | Kobayashi IV docked at Source of the Distress Call (Cinder Expanse) |

## Colour told as fact — each to be read

| Where | Sentence | The colour truth | Its words |
| --- | --- | --- | --- |
| the summary of RNzVMd7lanRiqpIE | At the edge of a pale asteroid field, Mira swept the scanners and found the hauler's hull and beacon, its flank opened in a deliberate line, though the scan came at a cost. | has a clean, deliberate cut along its flank, and the rocks near it are scorched | deliberate, flank |
| a Chronicle entry | Mira Kestrel traced the distress call's bearing and took the Kobayashi IV off the charted lane into uncharted space, where it ran straight through a tumbling field of mineral asteroids. | a field of tumbling mineral asteroids lies on the signal's bearing, ahead of the Kobayashi IV | tumbling, mineral, asteroids |
| a Chronicle entry | Sweeping the asteroid field, Mira Kestrel found the hauler's dark, slowly turning hull, its beacon still pulsing, its flank cut open in a clean line amid scorched rock. | lies wedged among the asteroids, slowly turning, with a beacon pulsing in time with the distress call | slowly, turning, pulsing |
| a Chronicle entry | Mira Kestrel reached the source of the distress call: a sealed relay buoy on a dead hauler, a fresh cold wake beyond it, and a voice claiming the wreck. | sealed buoy bolted to the hauler's hull is the source of the repeating distress call | sealed, buoy |

## Record sizes

Each Session Log page's session record (`sessionRecord`) as JSON, in characters, at the step each session closed and at the run's end.

| When | Page | Characters |
| --- | --- | --- |
| at the end ((after)) | Session 1 | 18928 |

## What each line of play became

A player is never made to name a move: a plain line that sets about one should be rolled, or offered it on a button. Each line the player typed that was not a command or a scene question — how it was read, and whether its beat wanted a move.

| At | Beat | Line | Named | Became | Move | Wanted |
| --- | --- | --- | --- | --- | --- | --- |
| a3 | 2 | The distress call repeats again, clipped short. I plot its bearing and take the Kobayashi IV off the charted lane, pushing out into uncharte |  | rolled | undertake_an_expedition | undertake_an_expedition / explore_a_waypoint / finish_an_expedition |
| a4 | 2 | I slow the Kobayashi IV at the edge of the rocks and sweep the field with the scanners, looking for the hauler's hull or beacon and any sign |  | rolled | explore_a_waypoint | undertake_an_expedition / explore_a_waypoint / finish_an_expedition |

## Friction

6 actions, 3 lines of play, 0 waits, 2 draft card(s).

| What the GM's rules answered | Times |
| --- | --- |
| accepted the proposed move | 3 |

## Speed

| Call kind | Calls | p50 | p95 | Longest |
| --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 1 | 3.8 s | 3.8 s | 3.8 s |
| callHaiku>defaultCallTierAPI | 3 | 0.4 s | 1.1 s | 1.1 s |
| callReaderAPI>readLine | 2 | 2.5 s | 2.9 s | 2.9 s |
| callNarratorAPI>getRollingSessionSummary | 2 | 1.0 s | 1.5 s | 1.5 s |
| callNarratorAPI>narrateResolution | 3 | 4.4 s | 4.7 s | 4.7 s |
| callHaiku>defaultCallDetectionAPI | 3 | 1.8 s | 2.4 s | 2.4 s |
| callChronicleAPI>writeChronicleEntry | 3 | 1.2 s | 1.2 s | 1.2 s |
| callNarratorAPI>interrogateScene | 1 | 1.9 s | 1.9 s | 1.9 s |
| the AI player | 6 | 2.7 s | 3.5 s | 3.5 s |

A line of play to its reply: p50 12.5 s, p95 14.3 s, longest 14.3 s over 2 lines. A scene question to its answer: p50 3.4 s, p95 3.4 s, longest 3.4 s over 1.

## Prompt length against the action number

| Call kind | Calls | First | Last | Largest | Chars per action |
| --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 1 | 23368 | 23368 | 23368 | 0 |
| callHaiku>defaultCallTierAPI | 3 | 1677 | 1990 | 1990 | 123 |
| callReaderAPI>readLine | 2 | 32255 | 33129 | 33129 | 874 |
| callNarratorAPI>getRollingSessionSummary | 2 | 2755 | 4538 | 4538 | 891.5 |
| callNarratorAPI>narrateResolution | 3 | 28255 | 30414 | 31073 | 1079.5 |
| callHaiku>defaultCallDetectionAPI | 3 | 10705 | 9184 | 10705 | -760.5 |
| callChronicleAPI>writeChronicleEntry | 3 | 4398 | 4240 | 4421 | -79 |
| callNarratorAPI>interrogateScene | 1 | 24277 | 24277 | 24277 | 0 |
| the AI player | 6 | 6396 | 10539 | 11296 | 963.8 |

## Caching, by call kind

| Call kind | Calls | Prompt tokens | Read from cache | Written | Sent uncached | Cost | Saved |
| --- | --- | --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narrateResolution | 3 | 31836 | 13413 (42%) | 7465 | 10958 | $0.0680 | $0.0255 |
| the AI player | 6 | 25780 | 14775 (57%) | 2955 | 8050 | $0.0418 | $0.0281 |
| callNarratorAPI>narrateSessionVignette | 1 | 8294 | 4471 (54%) | 2269 | 1554 | $0.0169 | $0.0085 |
| callNarratorAPI>interrogateScene | 1 | 8665 | 4471 (52%) | 2019 | 2175 | $0.0136 | $0.0085 |
| callReaderAPI>readLine | 2 | 22997 | 20060 (87%) | 0 | 2937 | $0.0123 | $0.0381 |
| callChronicleAPI>writeChronicleEntry | 3 | 4591 | 3537 (77%) | 0 | 1054 | $0.0050 | $0.0067 |
| callHaiku>defaultCallDetectionAPI | 3 | 10821 | 0 (0%) | 0 | 10821 | $0.0017 | $0.0000 |
| callNarratorAPI>getRollingSessionSummary | 2 | 2553 | 0 (0%) | 0 | 2553 | $0.0005 | $0.0000 |
| callHaiku>defaultCallTierAPI | 3 | 1747 | 0 (0%) | 0 | 1747 | $0.0002 | $0.0000 |
| **All** | 24 | 117284 | 60727 (52%) | 14708 | 41849 | $0.1600 | $0.1154 |

Caches nothing: callHaiku>defaultCallDetectionAPI (10821 tokens over 3 call(s)); callNarratorAPI>getRollingSessionSummary (2553 tokens over 2 call(s)); callHaiku>defaultCallTierAPI (1747 tokens over 3 call(s)).

## Cost

|  | Dollars | Share | Calls |
| --- | --- | --- | --- |
| The module's own calls | $0.1183 | 74% | 18 |
| The AI player | $0.0418 | 26% | 6 |
| **Total** | $0.1601 |  | 24 |

Per action: $0.0267. Per line of play: $0.0534.

## The reading

_To write — the reader's notes: what went right, what went wrong, and why._

