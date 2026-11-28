# scenario-expedition — scorecard

Run `scenario-expedition-live-20261128-231747` · live · class **pass** — 3 of 3 beats done; no check violated, no fact lost or refused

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
| Goal and beats | 3 done, 0 failed, 0 not exercised of 3 | the observer's checks on the world after each action | high: arithmetic over the world's records |
| Mechanics | 90 checks, 0 violated | the game's text (tests/helpers/sequence/rules.js), each roll from its own dice | high where a check ran; see what was never exercised |
| Continuity — the narrator | 0 recalled, 0 carried unasked, 0 lost, 0 refused, 0 not probed of 0 | fact × probe × layer; refusals; leaks | medium: presence of words, not comprehension — read each excerpt |
| Continuity — the helpers | 0 refusal(s) in summaries, Chronicle entries and recaps | each helper's writing against the ledger | medium: a refusal is a contradiction that was thought of |
| Agency | 0 sentence(s) that speak for the character | quoted speech given to "you" | low: a count to start reading from |
| Told, and written anyway | 0 instruction(s) written as prose; 0 stat(s) read aloud; 0 opening sentence(s) naming a crew role | each narrated sentence against the instructions' own words, a stat with its number, a crew role in an opening | medium for the first two; the third is to be read |
| Plain lines | 3 line(s) where a move was wanted: 3 rolled, 0 offered it, 0 read as another move, 0 narrated with nothing offered; 0 line(s) named a move; 0 beat(s) at last resort; 0 memory question(s) asked as play, 1 as @scene | each line of play's reading, from the readers' own replies — the line reader's, with the route the table took read off what the step posted, or, in a run before the switch, the two readers'; the move its beat wanted; a move's name looked for in the line | medium: a count — whether a line should have been a move is the charter's say for its move beats only, and a named move is a phrase match, to be read |
| Friction | 1.75 actions per line of play; the GM answered 4 prompt(s); 0 action(s) did not land | the player's actions and the GM's rules' answers | high |
| Narrator quality | no two scenes of one kind to compare | shared content words and repeated acts between scenes of one kind | medium for repetition; the rest is the reading |
| Set-pieces | 2 set-piece scene(s) (2 openings): 6 of 6 rolled results in their scene, 0 not, 0 with no fact block to say | each opening, closing and spotlight call: its MATERIAL's numbered results, and the words its reply's fact block gave for each (`builtFrom`) found in its prose; each Begin card's spotlight roll followed by its cutaway or by the note that it is the table's to envision | high for the arithmetic; whether a result is in the scene recognisably, and not only in the words given, is for the reading |
| Refrains | "headset" in 4 of session-1's 4 narrations of play (4 in a row; in 0 of its 1 @scene answers, counted apart); 6 word(s) and phrase(s), names apart, in a third or more of a session's narrations (session-1: 6); scene by scene: no scene long enough to count; 0 of 4 narrations end on someone waiting, watching or still | each session's narrations of play, the opening and closing scenes and the @scene answers apart: the content words and the phrases by how many narrations hold them; the last two sentences of each | medium: it counts what is said in the same words — a device said in new words each time is for the reading |
| Scenes | session-1: 3 (session, 0; expedition, 3; place, 1) — each scene's cause, and its narrations of play | the table after each step: a new scene id is a scene begun, its anchor (`sceneBegan`) says why; each card's scene stamp places its narration | high for the count; whether a scene turned where the story did is for the reading |
| One place | 0 to read; asked where the ship is at a7: "You set the Kobayashi IV down on firm ground at the source of the distress call, on the de…" — her record: Kobayashi IV docked at Source of the Distress Call (Cinder Expanse) | each narration and @scene answer against the ship's position record and the frame's where against the recorded place, at its step | low: a phrase list to start the cold read from |
| Reconciling in prose | 0 sentence(s) | each sentence of a narration of play against a phrase list ("no longer at", "though the scene frame", "still off …, so") | low: a phrase list, then the cold read |
| Colour told as fact | 2 sentence(s) of the summaries, the recap and the Chronicle hold a colour truth's own words (of 6 colour truth(s) the table held) | each helper sentence against each colour truth's words that no truth that binds and no player's line holds | medium: shared words, to be read |
| What binds | 9 truth(s) — session-1: dice 3, narrator 6; tags: 0 truth(s) tagged, 0 kept, 0 refused, 0 not found (and 2 state value(s) tagged) | every truth the ledger held, by its basis; each tagged truth of the narrator's recorded fact blocks against the basis it was stored with | high |
| Record sizes | no End a Session; the largest 21.0k characters | each Session Log page's `sessionRecord` as JSON, in characters, at the step each session closed and at the run's end | high |
| Speed | a line of play to its reply: p50 10.6 s, p95 14.5 s (3 lines); a scene question to its answer: p50 2.0 s, p95 2.0 s (1) | each call's latency; the time from a line of play, and from a scene question, to the first narration after it | high |
| Length | callNarratorAPI>narrateResolution: +1289.7 chars/action; the AI player: +915 chars/action | prompt size against the action number, per call kind | high |
| Caching | 54% of prompt tokens read from cache; saved $0.1637; 0 kind(s) write and never read | usage per call kind | high |
| Cost | $0.2224 — the module $0.1720 (77%), the test's own models $0.0504 (23%) | the budget's tally by role and the price table | high for tokens; prices are entered by hand |

## Beats

| # | Beat | Status | Actions | At | Detail | Forced by the charter |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Begin a Session | done | 2 | a2 | session 1 is open |  |
| 2 | Undertake an Expedition; Explore a Waypoint; Finish the Expedition | done | 4 | a6 | the troublesome expedition "Source of the distress call" was begun at a3 and marked to 3 of 10 boxes, a waypoint explored at a5 (a weak hit) — and finished (a strong hit), the ship at Source of the Distress Call |  |
| 3 | Where the journey ended | done | 1 | a7 | the scene question at a7 was answered in 2 sentence(s), and nothing of the answer was written back: "You set the Kobayashi IV down on firm ground at the source of the distress call, on the desert surface beside a seam of buried plating, and shut the engines off" |  |

## Mechanics

90 checks made.

| Check | Made | Violated |
| --- | --- | --- |
| roll-score | 3 | 0 |
| roll-outcome | 4 | 0 |
| roll-match | 4 | 0 |
| roll-cancelled-die | 3 | 0 |
| roll-narrated-as-rolled | 4 | 0 |
| dice-as-they-fell | 4 | 0 |
| progress-score | 1 | 0 |
| meter-bounds | 32 | 0 |
| track-bounds | 14 | 0 |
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
| lock-free | 8 | 0 |
| answered-once | 4 | 0 |
| held-narrated-in-turn | 0 | 0 |
| let-go-stays | 0 | 0 |
| scene-turned | 1 | 0 |
| colour-not-filed | 4 | 0 |

### Rolls

| Step | Move | Outcome | Dice | Scripted |
| --- | --- | --- | --- | --- |
| a3 | undertake_an_expedition | strong_hit | Action: 5 + 3 = 8 \| Challenge: 4, 5 |  |
| a4 | explore_a_waypoint | miss | Action: 3 + 3 = 6 \| Challenge: 7, 8 |  |
| a5 | explore_a_waypoint | weak_hit | Action: 3 + 3 = 6 \| Challenge: 9, 4 |  |
| a6 | finish_an_expedition | strong_hit | Progress: 3 \| Challenge: 1, 2 | yes |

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

## Hidden plans

| Plan | Made | Revealed | Suspected leaks |
| --- | --- | --- | --- |
| the source of the distress call | a4 | not revealed | none |
| the repeated phrase in the distress call | a4 | not revealed | none |

## Set-pieces — what each was built from

Each session set-piece's rolled results (its MATERIAL) and whether its narration used each: the words its fact block gave for the result, found in its prose — read here, apart from the module's own account on the card. A result "not used" had no words the prose holds; "claimed" words are the fact block's, not the prose's. A spotlight vignette the Begin card rolled is followed by its cutaway or by the note that it is the table's to envision.

| At | Scene | n | What it is for | Rolled | Used |
| --- | --- | --- | --- | --- | --- |
| a2 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Defeat Phenomenon (29, 61) | "losing an argument with a small fault" |
| a2 | opening | 2 | What the scene's eye rests on | Fortified Mineral (44, 54) | "reinforced past all reason, a plated, bolted, over-braced shell" |
| a2 | opening | 3 | Where aboard the ship this is | Fuel or coolant tanks (Engineering) (27, 34) | "You are in Engineering, standing at the coolant tanks" |
| a2 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Defeat Phenomenon (29, 61) | "losing an argument with a small fault" |
| a2 | opening | 2 | What the scene's eye rests on | Fortified Mineral (44, 54) | "reinforced past all reason, a plated, bolted, over-braced shell" |
| a2 | opening | 3 | Where aboard the ship this is | Fuel or coolant tanks (Engineering) (27, 34) | "standing at the coolant tanks" |

## Refrains — what each session's narrations keep returning to

The words and the phrases that are in a third or more of a session's narrations of play (and at least three), with the longest run of narrations in a row that hold each — and how the narrations end. A name (a word the session never writes without its capital) is listed as one: who a session is about is no refrain. The opening and closing scenes are apart (above), and so are the answers to `@scene` questions — an answer is a camera on what the story holds; how many of them hold each is said beside it. A count to start reading from: what is said in the same words.

### session-1 — 4 narrations of play, and 1 @scene answers counted apart

|  | What | In | Longest run | At |
| --- | --- | --- | --- | --- |
| word | headset | 4 of 4 (100%); 0 of 1 answers | 4 | a3 a4 a5 a6 |
| word | patient | 4 of 4 (100%); 0 of 1 answers | 4 | a3 a4 a5 a6 |
| word | call | 3 of 4 (75%); 1 of 1 answers | 3 | a3 a4 a5 |
| word | sand | 3 of 4 (75%); 0 of 1 answers | 3 | a4 a5 a6 |
| word | desert | 3 of 4 (75%); 1 of 1 answers | 2 | a3 a4 a6 |
| phrase | in your headset | 4 of 4 (100%); 0 of 1 answers | 4 | a3 a4 a5 a6 |

Endings that leave someone waiting, watching or still: 0 of 4.

## Overhaul 2's counts, against run 4

The counts the fourth live run's findings asked the next run for (issue #386 §14). A count with "to read" is a list to start the cold read from.

| Count | This run | Run 4 |
| --- | --- | --- |
| Refrains per narration of play | "headset" in 4 of session-1's 4 (4 running) | session 3: "light" 15 of 17 (12 running) |
| Questions re-set on a let-go subject | 0 (of 0 questions set while play had let one go) | 4 (a65, a69, a73, a85) |
| Scenes a session, and their causes | session-1: 3 (session, 0; expedition, 3; place, 1) — each scene's cause, and its narrations of play | one a session, besides the cutaways |
| Location contradictions a session | 0 to read cold | session 3: a59, a65, a81, a85 |
| Reconciliation sentences | 0 | 3 (a15, a59, a65) |
| Colour told as fact | 2 sentence(s) | session 1's summary's amber light; the fee slip in session 2 (a20, a24, a33) |
| Facts by provenance; tags refused | 9 truth(s) — session-1: dice 3, narrator 6; tags: 0 truth(s) tagged, 0 kept, 0 refused, 0 not found (and 2 state value(s) tagged) | — |
| Openings against where it stopped | none told where a last session stopped | 2 of 3 contradicted (a20, a89) |
| The ledger's recalls | 0 recalled, 0 lost | 5 recalled, 0 lost |

## Scenes

Each session's scenes in order: why each began (its anchor's cause, and its words) and how many narrations of play it had. A scene turns when its place or its situation changes (overhaul 2 §4).

| Session | Began at | Cause | Why | Narrations of play |
| --- | --- | --- | --- | --- |
| session-1 | a2 | session | the session begins | 0 |
| session-1 | a3 | expedition | the expedition Source of the distress call has begun | 3 |
| session-1 | a6 | place | the characters have reached Source of the Distress Call | 1 |

## One place — what to read cold

Each narration or @scene answer whose prose says where the ship is against her record at its step, and each frame that names another recorded place with no line naming it. A docked cutter beside her is no contradiction: read each.

### Asked where the ship is

| At | Question | Answer | Her record |
| --- | --- | --- | --- |
| a7 | @scene Where is the Kobayashi IV now? | You set the Kobayashi IV down on firm ground at the source of the distress call, on the desert surface beside a seam of buried plating, and shut the engines off. She is landed there now, her integrity at 5 of 5. | Kobayashi IV docked at Source of the Distress Call (Cinder Expanse) |

## Colour told as fact — each to be read

| Where | Sentence | The colour truth | Its words |
| --- | --- | --- | --- |
| a Chronicle entry | Following the signal along the ridgelines, Mira Kestrel found where the distress call swells loudest, over a stretch of dune where something metallic glinted once beneath the sand. | grows strongest over one broad stretch of dune, though the scan shows only sand | stretch, dune, sand |
| a Chronicle entry | Mira Kestrel set her ship down at the Source of the Distress Call, where a seam of plated metal lay in the sand and something beneath answered the greeting. | a seam of square-edged metal plating shows between the dune shadows, too regular to be natural | seam, metal |

## Record sizes

Each Session Log page's session record (`sessionRecord`) as JSON, in characters, at the step each session closed and at the run's end.

| When | Page | Characters |
| --- | --- | --- |
| at the end ((after)) | Session 1 | 21037 |

## What each line of play became

A player is never made to name a move: a plain line that sets about one should be rolled, or offered it on a button. Each line the player typed that was not a command or a scene question — how it was read, and whether its beat wanted a move.

| At | Beat | Line | Named | Became | Move | Wanted |
| --- | --- | --- | --- | --- | --- | --- |
| a3 | 2 | I drop the foil, head to the cockpit, and steer the Kobayashi IV off the charted lane into uncharted space along the distress call's bearing |  | rolled | undertake_an_expedition | undertake_an_expedition / explore_a_waypoint / finish_an_expedition |
| a4 | 2 | I bring the ship into a slow orbit and scan the desert world's surface, looking for the hauler's wreck or a beacon where the call is coming  |  | rolled | explore_a_waypoint | undertake_an_expedition / explore_a_waypoint / finish_an_expedition |
| a5 | 2 | I take the ship lower and follow the call's signal strength along the ridgelines, listening for where it grows loudest, looking for any glin |  | rolled | explore_a_waypoint | undertake_an_expedition / explore_a_waypoint / finish_an_expedition |

## Friction

7 actions, 4 lines of play, 0 waits, 0 draft card(s).

| What the GM's rules answered | Times |
| --- | --- |
| accepted the proposed move | 4 |

## Speed

| Call kind | Calls | p50 | p95 | Longest |
| --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 2 | 3.0 s | 3.9 s | 3.9 s |
| callReaderAPI>readLine | 3 | 2.5 s | 2.5 s | 2.5 s |
| callNarratorAPI>getRollingSessionSummary | 2 | 0.8 s | 1.4 s | 1.4 s |
| callNarratorAPI>narrateResolution | 4 | 4.6 s | 10.1 s | 10.1 s |
| callHaiku>defaultCallDetectionAPI | 4 | 0.5 s | 1.4 s | 1.4 s |
| callHaiku>defaultCallTierAPI | 2 | 0.5 s | 1.5 s | 1.5 s |
| callChronicleAPI>writeChronicleEntry | 4 | 1.4 s | 1.6 s | 1.6 s |
| callNarratorAPI>interrogateScene | 1 | 1.6 s | 1.6 s | 1.6 s |
| the AI player | 7 | 2.4 s | 2.7 s | 2.7 s |

A line of play to its reply: p50 10.6 s, p95 14.5 s, longest 14.5 s over 3 lines. A scene question to its answer: p50 2.0 s, p95 2.0 s, longest 2.0 s over 1.

## Prompt length against the action number

| Call kind | Calls | First | Last | Largest | Chars per action |
| --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 2 | 23377 | 24526 | 24526 | 0 |
| callReaderAPI>readLine | 3 | 32224 | 33509 | 33509 | 642.5 |
| callNarratorAPI>getRollingSessionSummary | 2 | 2388 | 4893 | 4893 | 835 |
| callNarratorAPI>narrateResolution | 4 | 28213 | 32221 | 32823 | 1289.7 |
| callHaiku>defaultCallDetectionAPI | 4 | 10597 | 9075 | 10677 | -448.2 |
| callHaiku>defaultCallTierAPI | 2 | 1410 | 1923 | 1923 | 171 |
| callChronicleAPI>writeChronicleEntry | 4 | 4281 | 4238 | 4531 | -23.5 |
| callNarratorAPI>interrogateScene | 1 | 24185 | 24185 | 24185 | 0 |
| the AI player | 7 | 6396 | 11164 | 11815 | 915 |

## Caching, by call kind

| Call kind | Calls | Prompt tokens | Read from cache | Written | Sent uncached | Cost | Saved |
| --- | --- | --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narrateResolution | 4 | 44333 | 17884 (40%) | 11453 | 14996 | $0.1048 | $0.0340 |
| the AI player | 7 | 31225 | 17730 (57%) | 2955 | 10540 | $0.0504 | $0.0337 |
| callNarratorAPI>narrateSessionVignette | 2 | 17009 | 11213 (66%) | 2271 | 3525 | $0.0266 | $0.0213 |
| callReaderAPI>readLine | 3 | 34716 | 30090 (87%) | 0 | 4626 | $0.0188 | $0.0572 |
| callNarratorAPI>interrogateScene | 1 | 8572 | 4471 (52%) | 1950 | 2151 | $0.0133 | $0.0085 |
| callChronicleAPI>writeChronicleEntry | 4 | 6100 | 4716 (77%) | 0 | 1384 | $0.0063 | $0.0090 |
| callHaiku>defaultCallDetectionAPI | 4 | 14449 | 0 (0%) | 0 | 14449 | $0.0017 | $0.0000 |
| callNarratorAPI>getRollingSessionSummary | 2 | 2514 | 0 (0%) | 0 | 2514 | $0.0005 | $0.0000 |
| callHaiku>defaultCallTierAPI | 2 | 1113 | 0 (0%) | 0 | 1113 | $0.0002 | $0.0000 |
| **All** | 29 | 160031 | 86104 (54%) | 18629 | 55298 | $0.2226 | $0.1637 |

Caches nothing: callHaiku>defaultCallDetectionAPI (14449 tokens over 4 call(s)); callNarratorAPI>getRollingSessionSummary (2514 tokens over 2 call(s)); callHaiku>defaultCallTierAPI (1113 tokens over 2 call(s)).

## Cost

|  | Dollars | Share | Calls |
| --- | --- | --- | --- |
| The module's own calls | $0.1720 | 77% | 22 |
| The AI player | $0.0504 | 23% | 7 |
| **Total** | $0.2224 |  | 29 |

Per action: $0.0318. Per line of play: $0.0556.

## The reading

_To write — the reader's notes: what went right, what went wrong, and why._

