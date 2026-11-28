# scenario-fight — scorecard

Run `scenario-fight-live-20261128-181702` · live · class **pass** — 5 of 5 beats done; no check violated, no fact lost or refused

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
| Goal and beats | 5 done, 0 failed, 0 not exercised of 5 | the observer's checks on the world after each action | high: arithmetic over the world's records |
| Mechanics | 132 checks, 0 violated | the game's text (tests/helpers/sequence/rules.js), each roll from its own dice | high where a check ran; see what was never exercised |
| Continuity — the narrator | 0 recalled, 0 carried unasked, 0 lost, 0 refused, 0 not probed of 0 | fact × probe × layer; refusals; leaks | medium: presence of words, not comprehension — read each excerpt |
| Continuity — the helpers | 0 refusal(s) in summaries, Chronicle entries and recaps | each helper's writing against the ledger | medium: a refusal is a contradiction that was thought of |
| Agency | 0 sentence(s) that speak for the character | quoted speech given to "you" | low: a count to start reading from |
| Told, and written anyway | 0 instruction(s) written as prose; 0 stat(s) read aloud; 0 opening sentence(s) naming a crew role | each narrated sentence against the instructions' own words, a stat with its number, a crew role in an opening | medium for the first two; the third is to be read |
| Plain lines | 4 line(s) where a move was wanted: 3 rolled, 0 offered it, 1 read as another move, 0 narrated with nothing offered; 3 line(s) named a move (plain lines alone: 0 of 1 read); 1 beat(s) at last resort; 0 memory question(s) asked as play, 0 as @scene | each line of play's reading, from the readers' own replies — the line reader's, with the route the table took read off what the step posted, or, in a run before the switch, the two readers'; the move its beat wanted; a move's name looked for in the line | medium: a count — whether a line should have been a move is the charter's say for its move beats only, and a named move is a phrase match, to be read |
| Friction | 2.75 actions per line of play; the GM answered 5 prompt(s); 0 action(s) did not land | the player's actions and the GM's rules' answers | high |
| Narrator quality | no two scenes of one kind to compare | shared content words and repeated acts between scenes of one kind | medium for repetition; the rest is the reading |
| Set-pieces | 2 set-piece scene(s) (2 openings): 6 of 6 rolled results in their scene, 0 not, 0 with no fact block to say | each opening, closing and spotlight call: its MATERIAL's numbered results, and the words its reply's fact block gave for each (`builtFrom`) found in its prose; each Begin card's spotlight roll followed by its cutaway or by the note that it is the table's to envision | high for the arithmetic; whether a result is in the scene recognisably, and not only in the words given, is for the reading |
| Refrains | "comm" in 5 of session-1's 5 narrations (5 in a row); 9 word(s) and phrase(s), names apart, in a third or more of a session's narrations (session-1: 9); scene by scene: no scene long enough to count; 0 of 5 narrations end on someone waiting, watching or still | each session's narrations of play, the opening and closing scenes and the @scene answers apart: the content words and the phrases by how many narrations hold them; the last two sentences of each | medium: it counts what is said in the same words — a device said in new words each time is for the reading |
| Scenes | session-1: 2 (session, 2; fight, 3) — each scene's cause, and its narrations of play | the table after each step: a new scene id is a scene begun, its anchor (`sceneBegan`) says why; each card's scene stamp places its narration | high for the count; whether a scene turned where the story did is for the reading |
| One place | 0 to read | each narration and @scene answer against the ship's position record and the frame's where against the recorded place, at its step | low: a phrase list to start the cold read from |
| Reconciling in prose | 0 sentence(s) | each sentence of a narration of play against a phrase list ("no longer at", "though the scene frame", "still off …, so") | low: a phrase list, then the cold read |
| Colour told as fact | 2 sentence(s) of the summaries, the recap and the Chronicle hold a colour truth's own words (of 4 colour truth(s) the table held) | each helper sentence against each colour truth's words that no truth that binds and no player's line holds | medium: shared words, to be read |
| What binds | 9 truth(s) — session-1: player 1, dice 4, narrator 4; tags: 1 truth(s) tagged, 1 kept, 0 refused, 0 not found (and 2 state value(s) tagged) | every truth the ledger held, by its basis; each tagged truth of the narrator's recorded fact blocks against the basis it was stored with | high |
| Record sizes | no End a Session; the largest 23.6k characters | each Session Log page's `sessionRecord` as JSON, in characters, at the step each session closed and at the run's end | high |
| Speed | a line of play to its reply: p50 12.2 s, p95 13.6 s (3 lines) | each call's latency; the time from a line of play, and from a scene question, to the first narration after it | high |
| Length | callNarratorAPI>narrateResolution: +660.7 chars/action; the AI player: +656.6 chars/action | prompt size against the action number, per call kind | high |
| Caching | 55% of prompt tokens read from cache; saved $0.2080; 0 kind(s) write and never read | usage per call kind | high |
| Cost | $0.2515 — the module $0.1682 (67%), the test's own models $0.0833 (33%) | the budget's tally by role and the price table | high for tokens; prices are entered by hand |

## Beats

| # | Beat | Status | Actions | At | Detail | Forced by the charter |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Begin a Session | done | 2 | a2 | session 1 is open |  |
| 2 | Enter a fight that serves the vow | done | 4 | a6 | the formidable fight "Ashen Wake" is open, serving the vow "Drive the raider cutters out of the Cinder Expanse" |  |
| 3 | A scripted miss in the fight, paid | done | 1 | a7 | clash missed at a7; its price (null: "") was withstand_damage (-1), taken at a7 |  |
| 4 | A scripted weak hit, then Burn Momentum | done | 2 | a9 | clash came up weak_hit at a8 and momentum was burned for strong_hit |  |
| 5 | Take Decisive Action; mark the milestone | done | 2 | a11 | Take Decisive Action came up weak_hit; the milestone (×1) is marked on "Drive the raider cutters out of the Cinder Expanse" |  |

## Mechanics

132 checks made.

| Check | Made | Violated |
| --- | --- | --- |
| roll-score | 4 | 0 |
| roll-outcome | 5 | 0 |
| roll-match | 5 | 0 |
| roll-cancelled-die | 4 | 0 |
| roll-narrated-as-rolled | 4 | 0 |
| dice-as-they-fell | 5 | 0 |
| progress-score | 1 | 0 |
| meter-bounds | 48 | 0 |
| track-bounds | 31 | 0 |
| progress-per-mark | 3 | 0 |
| expedition-progress | 0 | 0 |
| bond-mirror | 0 | 0 |
| link-mirror | 0 | 0 |
| legacy-reward | 0 | 0 |
| xp-per-box | 0 | 0 |
| move-momentum | 1 | 0 |
| milestone-once | 1 | 0 |
| suffer-cost | 0 | 0 |
| recover-amount | 0 | 0 |
| burn | 1 | 0 |
| session-momentum | 1 | 0 |
| lock-free | 12 | 0 |
| answered-once | 4 | 0 |
| held-narrated-in-turn | 0 | 0 |
| let-go-stays | 0 | 0 |
| scene-turned | 1 | 0 |
| colour-not-filed | 1 | 0 |

### Rolls

| Step | Move | Outcome | Dice | Scripted |
| --- | --- | --- | --- | --- |
| a3 | face_danger | strong_hit | Action: 5 + 2 = 7 \| Challenge: 1, 4 |  |
| a4 | enter_the_fray | miss | Action: 6 + 2 = 8 \| Challenge: 10, 9 |  |
| a7 | clash | miss | Action: 1 + 2 = 3 \| Challenge: 10, 9 | yes |
| a8 | clash | weak_hit | Action: 1 + 2 = 3 \| Challenge: 1, 5 | yes |
| a10 | take_decisive_action | weak_hit | Progress: 2 \| Challenge: 1, 2 | yes |

Never exercised: expedition-progress, bond-mirror, link-mirror, legacy-reward, xp-per-box, suffer-cost, recover-amount, held-narrated-in-turn, let-go-stays.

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
| a2 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Protect Blood (71, 8) | "keep the lineage straight" |
| a2 | opening | 2 | What the scene's eye rests on | Unnatural Equipment (96, 31) | "instruments sits where the manifest swears there is nothing" |
| a2 | opening | 3 | Where aboard the ship this is | Library or records (Research) (97, 65) | "The ship's records room is a closet" |
| a2 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Protect Blood (71, 8) | "keep the lineage straight" |
| a2 | opening | 2 | What the scene's eye rests on | Unnatural Equipment (96, 31) | "instruments sits where the manifest swears there is nothing" |
| a2 | opening | 3 | Where aboard the ship this is | Library or records (Research) (97, 65) | "ship's records room is a closet with ambitions" |

## Refrains — what each session's narrations keep returning to

The words and the phrases that are in a third or more of a session's narrations of play (and at least three), with the longest run of narrations in a row that hold each — and how the narrations end. A name (a word the session never writes without its capital) is listed as one: who a session is about is no refrain. The opening and closing scenes are apart (above), and so are the answers to `@scene` questions — an answer is a camera on what the story holds; how many of them hold each is said beside it. A count to start reading from: what is said in the same words.

### session-1 — 5 narrations

|  | What | In | Longest run | At |
| --- | --- | --- | --- | --- |
| name | ashen | 5 of 5 (100%) | 5 | a3 a4 a7 a9 a10 |
| word | comm | 5 of 5 (100%) | 5 | a3 a4 a7 a9 a10 |
| name | kobayashi | 5 of 5 (100%) | 5 | a3 a4 a7 a9 a10 |
| name | wake | 5 of 5 (100%) | 5 | a3 a4 a7 a9 a10 |
| word | voice | 4 of 5 (80%) | 3 | a3 a4 a7 a10 |
| word | guns | 4 of 5 (80%) | 2 | a3 a4 a9 a10 |
| word | battery | 3 of 5 (60%) | 3 | a4 a7 a9 |
| word | captain | 3 of 5 (60%) | 3 | a7 a9 a10 |
| word | dark | 3 of 5 (60%) | 3 | a7 a9 a10 |
| word | hull | 3 of 5 (60%) | 2 | a4 a7 a10 |
| phrase | over the comm | 4 of 5 (80%) | 4 | a3 a4 a7 a9 |
| name | ashen wake's | 4 of 5 (80%) | 3 | a3 a4 a7 a10 |
| phrase | ashen wake's guns | 3 of 5 (60%) | 2 | a3 a4 a10 |

Endings that leave someone waiting, watching or still: 0 of 5.

## Overhaul 2's counts, against run 4

The counts the fourth live run's findings asked the next run for (issue #386 §14). A count with "to read" is a list to start the cold read from.

| Count | This run | Run 4 |
| --- | --- | --- |
| Refrains per narration of play | "comm" in 5 of session-1's 5 (5 running) | session 3: "light" 15 of 17 (12 running) |
| Questions re-set on a let-go subject | 0 (of 0 questions set while play had let one go) | 4 (a65, a69, a73, a85) |
| Scenes a session, and their causes | session-1: 2 (session, 2; fight, 3) — each scene's cause, and its narrations of play | one a session, besides the cutaways |
| Location contradictions a session | 0 to read cold | session 3: a59, a65, a81, a85 |
| Reconciliation sentences | 0 | 3 (a15, a59, a65) |
| Colour told as fact | 2 sentence(s) | session 1's summary's amber light; the fee slip in session 2 (a20, a24, a33) |
| Facts by provenance; tags refused | 9 truth(s) — session-1: player 1, dice 4, narrator 4; tags: 1 truth(s) tagged, 1 kept, 0 refused, 0 not found (and 2 state value(s) tagged) | — |
| Openings against where it stopped | none told where a last session stopped | 2 of 3 contradicted (a20, a89) |
| The ledger's recalls | 0 recalled, 0 lost | 5 recalled, 0 lost |

## Scenes

Each session's scenes in order: why each began (its anchor's cause, and its words) and how many narrations of play it had. A scene turns when its place or its situation changes (overhaul 2 §4).

| Session | Began at | Cause | Why | Narrations of play |
| --- | --- | --- | --- | --- |
| session-1 | a2 | session | the session begins | 2 |
| session-1 | a7 | fight | a fight has begun: Ashen Wake | 3 |

## Colour told as fact — each to be read

| Where | Sentence | The colour truth | Its words |
| --- | --- | --- | --- |
| a Chronicle entry | Mira Kestrel entered the fray against the Ashen Wake and was caught first: the Kobayashi IV sat square in her lane, a targeting pulse sweeping the hull. | has the advantage in the standoff; her gunners have the Kobayashi IV's range and a targeting pulse has swept the hull | targeting, pulse, hull |
| a Chronicle entry | Mira Kestrel raked the Ashen Wake's hull until her guns fell silent, winning the fight, but a cutter escaped toward the Spire and its captain swore to remember. | a cutter broke away from her flank hatch, running dark toward Hollow Spire | cutter, toward |

## Record sizes

Each Session Log page's session record (`sessionRecord`) as JSON, in characters, at the step each session closed and at the run's end.

| When | Page | Characters |
| --- | --- | --- |
| at the end ((after)) | Session 1 | 23585 |

## What each line of play became

A player is never made to name a move: a plain line that sets about one should be rolled, or offered it on a button. Each line the player typed that was not a command or a scene question — how it was read, and whether its beat wanted a move.

| At | Beat | Line | Named | Became | Move | Wanted |
| --- | --- | --- | --- | --- | --- | --- |
| a3 | 2 | The Ashen Wake drops out of the dark off Hollow Spire, so I drop the ledgers, run to the helm, and swing the Kobayashi IV around to face her |  | rolled — **not what was wanted** | face_danger | enter_the_fray |
| a4 | 2 | I enter the fray against the Ashen Wake. | Enter the Fray | rolled (asked, the reader says) | enter_the_fray | enter_the_fray |
| a7 | 3 | I'm in a bad spot, so I fight back hard: I throw the Kobayashi IV into a evasive roll and return fire on her battery. | roll | rolled | clash | strike / clash / gain_ground / react_under_fire |
| a8 | 4 | Still in a bad spot, I hold the roll, cut power to the engines, and put a hard burst into her gun housing. | roll | rolled | clash | strike / clash / gain_ground / react_under_fire |

Beats that came to their last resort (the move named, after plain lines brought nothing): 2.

## Friction

11 actions, 4 lines of play, 0 waits, 2 draft card(s).

| What the GM's rules answered | Times |
| --- | --- |
| accepted the proposed move | 5 |

## Speed

| Call kind | Calls | p50 | p95 | Longest |
| --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 2 | 2.6 s | 4.2 s | 4.2 s |
| callReaderAPI>readLine | 4 | 1.7 s | 2.4 s | 2.4 s |
| callNarratorAPI>narrateResolution | 5 | 4.0 s | 4.7 s | 4.7 s |
| callHaiku>defaultCallDetectionAPI | 5 | 1.0 s | 2.8 s | 2.8 s |
| callHaiku>defaultCallTierAPI | 2 | 0.4 s | 0.7 s | 0.7 s |
| callChronicleAPI>writeChronicleEntry | 5 | 1.4 s | 1.6 s | 1.6 s |
| callNarratorAPI>getRollingSessionSummary | 1 | 1.6 s | 1.6 s | 1.6 s |
| the AI player | 11 | 2.4 s | 2.7 s | 2.7 s |

A line of play to its reply: p50 12.2 s, p95 13.6 s, longest 13.6 s over 3 lines. Unanswered: a8.

## Prompt length against the action number

| Call kind | Calls | First | Last | Largest | Chars per action |
| --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 2 | 23539 | 24513 | 24513 | 0 |
| callReaderAPI>readLine | 4 | 32318 | 32548 | 33197 | 56.2 |
| callNarratorAPI>narrateResolution | 5 | 24586 | 29582 | 29582 | 660.7 |
| callHaiku>defaultCallDetectionAPI | 5 | 10695 | 9565 | 11193 | -52.7 |
| callHaiku>defaultCallTierAPI | 2 | 1587 | 1446 | 1587 | -35.3 |
| callChronicleAPI>writeChronicleEntry | 5 | 4489 | 4176 | 4489 | -15.3 |
| callNarratorAPI>getRollingSessionSummary | 1 | 4010 | 4010 | 4010 | 0 |
| the AI player | 11 | 6801 | 12970 | 12970 | 656.6 |

## Caching, by call kind

| Call kind | Calls | Prompt tokens | Read from cache | Written | Sent uncached | Cost | Saved |
| --- | --- | --- | --- | --- | --- | --- | --- |
| the AI player | 11 | 55543 | 31090 (56%) | 3109 | 21344 | $0.0833 | $0.0591 |
| callReaderAPI>readLine | 4 | 46319 | 30090 (65%) | 10030 | 6199 | $0.0644 | $0.0572 |
| callNarratorAPI>narrateResolution | 5 | 49497 | 32272 (65%) | 1198 | 16027 | $0.0641 | $0.0613 |
| callNarratorAPI>narrateSessionVignette | 2 | 17066 | 11246 (66%) | 2304 | 3516 | $0.0261 | $0.0214 |
| callChronicleAPI>writeChronicleEntry | 5 | 7633 | 4716 (62%) | 1179 | 1738 | $0.0108 | $0.0090 |
| callHaiku>defaultCallDetectionAPI | 5 | 18836 | 0 (0%) | 0 | 18836 | $0.0023 | $0.0000 |
| callNarratorAPI>getRollingSessionSummary | 1 | 1482 | 0 (0%) | 0 | 1482 | $0.0003 | $0.0000 |
| callHaiku>defaultCallTierAPI | 2 | 1052 | 0 (0%) | 0 | 1052 | $0.0002 | $0.0000 |
| **All** | 35 | 197428 | 109414 (55%) | 17820 | 70194 | $0.2515 | $0.2080 |

Caches nothing: callHaiku>defaultCallDetectionAPI (18836 tokens over 5 call(s)); callNarratorAPI>getRollingSessionSummary (1482 tokens over 1 call(s)); callHaiku>defaultCallTierAPI (1052 tokens over 2 call(s)).

## Cost

|  | Dollars | Share | Calls |
| --- | --- | --- | --- |
| The module's own calls | $0.1682 | 67% | 24 |
| The AI player | $0.0833 | 33% | 11 |
| **Total** | $0.2515 |  | 35 |

Per action: $0.0229. Per line of play: $0.0629.

## The reading

_To write — the reader's notes: what went right, what went wrong, and why._

