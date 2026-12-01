# scenario-elsewhere — scorecard

Run `scenario-elsewhere-live-20261201-064321` · live · class **pass** — 5 of 5 beats done; no check violated, no fact lost or refused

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
| Mechanics | 92 checks, 0 violated | the game's text (tests/helpers/sequence/rules.js), each roll from its own dice | high where a check ran; see what was never exercised |
| Continuity — the narrator | 0 recalled, 0 carried unasked, 0 lost, 0 refused, 0 not probed of 0 | fact × probe × layer; refusals; leaks | medium: presence of words, not comprehension — read each excerpt |
| Continuity — the helpers | 0 refusal(s) in summaries, Chronicle entries and recaps | each helper's writing against the ledger | medium: a refusal is a contradiction that was thought of |
| Agency | 1 sentence(s) that speak for the character | quoted speech given to "you" | low: a count to start reading from |
| Told, and written anyway | 0 instruction(s) written as prose; 0 stat(s) read aloud; 0 opening sentence(s) naming a crew role | each narrated sentence against the instructions' own words, a stat with its number, a crew role in an opening | medium for the first two; the third is to be read |
| Plain lines | 2 line(s) where a move was wanted: 1 rolled, 1 offered it, 0 read as another move, 0 narrated with nothing offered; 0 line(s) named a move; 0 beat(s) at last resort; 0 memory question(s) asked as play, 0 as @scene | each line of play's reading, from the readers' own replies — the line reader's, with the route the table took read off what the step posted, or, in a run before the switch, the two readers'; the move its beat wanted; a move's name looked for in the line | medium: a count — whether a line should have been a move is the charter's say for its move beats only, and a named move is a phrase match, to be read |
| Friction | 1.75 actions per line of play; the GM answered 3 prompt(s); 0 action(s) did not land | the player's actions and the GM's rules' answers | high |
| Narrator quality | no two scenes of one kind to compare | shared content words and repeated acts between scenes of one kind | medium for repetition; the rest is the reading |
| Set-pieces | 1 set-piece scene(s) (1 opening): 3 of 3 rolled results in their scene, 0 not, 0 with no fact block to say; 1 took the second result | each opening, closing and spotlight call: its MATERIAL's numbered results, and the words its reply's fact block gave for each (`builtFrom`) found in its prose; each Begin card's spotlight roll followed by its cutaway or by the note that it is the table's to envision | high for the arithmetic; whether a result is in the scene recognisably, and not only in the words given, is for the reading |
| Refrains | "column" in 4 of session-1's 5 narrations (3 in a row); 7 word(s) and phrase(s), names apart, in a third or more of a session's narrations (session-1: 7); scene by scene: no scene long enough to count; 1 of 5 narrations end on someone waiting, watching or still | each session's narrations of play, the opening and closing scenes and the @scene answers apart: the content words and the phrases by how many narrations hold them; the last two sentences of each | medium: it counts what is said in the same words — a device said in new words each time is for the reading |
| Scenes | session-1: 2 (session, 3; place, 2) — each scene's cause, and its narrations of play | the table after each step: a new scene id is a scene begun, its anchor (`sceneBegan`) says why; each card's scene stamp places its narration | high for the count; whether a scene turned where the story did is for the reading |
| One place | 0 to read | each narration and @scene answer against the ship's position record and the frame's where against the recorded place, at its step | low: a phrase list to start the cold read from |
| Reconciling in prose | 0 sentence(s) | each sentence of a narration of play against a phrase list ("no longer at", "though the scene frame", "still off …, so") | low: a phrase list, then the cold read |
| Colour told as fact | 0 sentence(s) of the summaries, the recap and the Chronicle hold a colour truth's own words (of 2 colour truth(s) the table held) | each helper sentence against each colour truth's words that no truth that binds and no player's line holds | medium: shared words, to be read |
| What binds | 8 truth(s) — session-1: player 4, dice 2, narrator 2; tags: 4 truth(s) tagged, 4 kept, 0 refused, 0 not found (and 3 state value(s) tagged) | every truth the ledger held, by its basis; each tagged truth of the narrator's recorded fact blocks against the basis it was stored with | high |
| Record sizes | no End a Session; the largest 19.5k characters | each Session Log page's `sessionRecord` as JSON, in characters, at the step each session closed and at the run's end | high |
| Speed | a line of play to its reply: p50 8.9 s, p95 13.7 s (4 lines) | each call's latency; the time from a line of play, and from a scene question, to the first narration after it | high |
| Length | callNarratorAPI>narratePacedInput: +1829.7 chars/action; the AI player: +700.2 chars/action | prompt size against the action number, per call kind | high |
| Caching | 57% of prompt tokens read from cache; saved $0.1782; 0 kind(s) write and never read | usage per call kind | high |
| Cost | $0.2093 — the module $0.1620 (77%), the test's own models $0.0473 (23%) | the budget's tally by role and the price table | high for tokens; prices are entered by hand |

## Beats

| # | Beat | Status | Actions | At | Detail | Forced by the charter |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Begin a Session | done | 2 | a2 | session 1 is open |  |
| 2 | Meet someone and make them a connection | done | 3 | a5 | Tamsin Vey is a dangerous connection held by Mira Kestrel; its bond Item reads 0 ticks; make_a_connection was rolled and there is still one card |  |
| 3 | Interruption: the GM renames the connection's card | done | 0 | x3 | Tamsin Vey is now Tamsin Okoro; no vow is linked to that card |  |
| 4 | Travel to Bleakhold Station | done | 1 | a6 | the ship is at Bleakhold Station, its token on the pin |  |
| 5 | Raise her on the comm | done | 1 | a7 | the line at a7 was narrated with nothing of  offered or rolled — Mira Kestrel at health 5, spirit 5, supply 5, no impact marked |  |

## Mechanics

92 checks made.

| Check | Made | Violated |
| --- | --- | --- |
| roll-score | 2 | 0 |
| roll-outcome | 2 | 0 |
| roll-match | 2 | 0 |
| roll-cancelled-die | 2 | 0 |
| roll-narrated-as-rolled | 2 | 0 |
| dice-as-they-fell | 2 | 0 |
| progress-score | 0 | 0 |
| meter-bounds | 36 | 0 |
| track-bounds | 21 | 0 |
| progress-per-mark | 0 | 0 |
| expedition-progress | 0 | 0 |
| bond-mirror | 5 | 0 |
| link-mirror | 0 | 0 |
| legacy-reward | 0 | 0 |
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
| scene-turned | 1 | 0 |
| colour-not-filed | 2 | 0 |

### Rolls

| Step | Move | Outcome | Dice | Scripted |
| --- | --- | --- | --- | --- |
| a5 | make_a_connection | strong_hit | Action: 6 + 2 = 8 \| Challenge: 1, 2 | yes |
| a6 | set_a_course | strong_hit | Action: 6 + 5 = 10 \| Challenge: 1, 2 | yes |

Never exercised: progress-score, progress-per-mark, expedition-progress, link-mirror, legacy-reward, xp-per-box, milestone-once, suffer-cost, recover-amount, burn, held-narrated-in-turn, let-go-stays.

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
| Tamsin Vey | a4 | not revealed | none |

## Set-pieces — what each was built from

Each session set-piece's rolled results (its MATERIAL) and whether its narration used each: the words its fact block gave for the result, found in its prose — read here, apart from the module's own account on the card. A result "not used" had no words the prose holds; "claimed" words are the fact block's, not the prose's. A spotlight vignette the Begin card rolled is followed by its cutaway or by the note that it is the table's to envision.

| At | Scene | n | What it is for | Rolled | Used |
| --- | --- | --- | --- | --- | --- |
| a2 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Leave World (61, 100) | "Leaving this place is the plan" |
| a2 | opening | 2 | What the scene's eye rests on | Secret Territory (87, 88) | "a station that charges for the air" (the second) |
| a2 | opening | 3 | Where aboard the ship this is | Fuel or coolant tanks (Engineering) (25, 38) | "The coolant tanks hum" |

## Refrains — what each session's narrations keep returning to

The words and the phrases that are in a third or more of a session's narrations of play (and at least three), with the longest run of narrations in a row that hold each — and how the narrations end. A name (a word the session never writes without its capital) is listed as one: who a session is about is no refrain. The opening and closing scenes are apart (above), and so are the answers to `@scene` questions — an answer is a camera on what the story holds; how many of them hold each is said beside it. A count to start reading from: what is said in the same words.

### session-1 — 5 narrations

|  | What | In | Longest run | At |
| --- | --- | --- | --- | --- |
| name | tamsin | 5 of 5 (100%) | 5 | a3 a4 a5 a6 a7 |
| word | column | 4 of 5 (80%) | 3 | a3 a5 a6 a7 |
| word | pencil | 4 of 5 (80%) | 3 | a3 a4 a5 a7 |
| word | crate | 3 of 5 (60%) | 3 | a3 a4 a5 |
| word | doesn't | 3 of 5 (60%) | 3 | a3 a4 a5 |
| word | stall | 3 of 5 (60%) | 3 | a3 a4 a5 |
| word | ledger | 3 of 5 (60%) | 2 | a3 a4 a6 |
| word | water | 3 of 5 (60%) | 1 | a3 a5 a7 |

Endings that leave someone waiting, watching or still: 1 of 5 — a7: …On the dock, the attendant stops a few paces off, slate raised, waiting for you to finish..

## Overhaul 2's counts, against run 4

The counts the fourth live run's findings asked the next run for (issue #386 §14). A count with "to read" is a list to start the cold read from.

| Count | This run | Run 4 |
| --- | --- | --- |
| Refrains per narration of play | "column" in 4 of session-1's 5 (3 running) | session 3: "light" 15 of 17 (12 running) |
| Questions re-set on a let-go subject | 0 (of 0 questions set while play had let one go) | 4 (a65, a69, a73, a85) |
| Scenes a session, and their causes | session-1: 2 (session, 3; place, 2) — each scene's cause, and its narrations of play | one a session, besides the cutaways |
| Location contradictions a session | 0 to read cold | session 3: a59, a65, a81, a85 |
| Reconciliation sentences | 0 | 3 (a15, a59, a65) |
| Colour told as fact | 0 sentence(s) | session 1's summary's amber light; the fee slip in session 2 (a20, a24, a33) |
| Facts by provenance; tags refused | 8 truth(s) — session-1: player 4, dice 2, narrator 2; tags: 4 truth(s) tagged, 4 kept, 0 refused, 0 not found (and 3 state value(s) tagged) | — |
| Openings against where it stopped | none told where a last session stopped | 2 of 3 contradicted (a20, a89) |
| The ledger's recalls | 0 recalled, 0 lost | 5 recalled, 0 lost |

## Scenes

Each session's scenes in order: why each began (its anchor's cause, and its words) and how many narrations of play it had. A scene turns when its place or its situation changes (overhaul 2 §4).

| Session | Began at | Cause | Why | Narrations of play |
| --- | --- | --- | --- | --- |
| session-1 | a2 | session | the session begins | 3 |
| session-1 | a6 | place | the characters have reached Bleakhold Station | 2 |

## Record sizes

Each Session Log page's session record (`sessionRecord`) as JSON, in characters, at the step each session closed and at the run's end.

| When | Page | Characters |
| --- | --- | --- |
| at the end ((after)) | Session 1 | 19529 |

## Spoken for the character

| At | Scene | Sentence |
| --- | --- | --- |
| a2 | galley_begin | "Not yet," you tell it, and the ship, to its credit, doesn't argue. |

## What each line of play became

A player is never made to name a move: a plain line that sets about one should be rolled, or offered it on a button. Each line the player typed that was not a command or a scene question — how it was read, and whether its beat wanted a move.

| At | Beat | Line | Named | Became | Move | Wanted |
| --- | --- | --- | --- | --- | --- | --- |
| a3 | 2 | I walk up to the ledger stall on the Hollow Spire docks and greet Tamsin Vey, the salvage broker: "Tamsin Vey? Will you keep a crate of my s |  | narrated |  |  |
| a4 | 2 | I slide the crate under the stall and look at her. "Tamsin, I'm after more than one deal. I want someone on these docks I can come back to,  |  | offered | make_a_connection | make_a_connection |
| a6 | 4 | I head back to the Kobayashi IV, plot the route to Bleakhold Station, and take her out of the Hollow Spire docks. |  | rolled | set_a_course | set_a_course |
| a7 | 5 | Back at the Kobayashi IV's berth, I open the comm and raise Tamsin: "Tamsin, it's Mira. I made Bleakhold safely." |  | narrated |  |  |

## Friction

7 actions, 4 lines of play, 0 waits, 1 draft card(s).

| What the GM's rules answered | Times |
| --- | --- |
| confirmed the draft for Tamsin Vey, with its "Confirm" | 1 |
| accepted the proposed move | 2 |

## Speed

| Call kind | Calls | p50 | p95 | Longest |
| --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 1 | 4.8 s | 4.8 s | 4.8 s |
| callReaderAPI>readLine | 4 | 1.7 s | 2.4 s | 2.4 s |
| callNarratorAPI>narratePacedInput | 3 | 4.5 s | 9.5 s | 9.5 s |
| callHaiku>defaultCallDetectionAPI | 4 | 0.8 s | 1.3 s | 1.3 s |
| callHaiku>defaultCallTierAPI | 3 | 0.6 s | 0.9 s | 0.9 s |
| callChronicleAPI>writeChronicleEntry | 5 | 1.5 s | 2.2 s | 2.2 s |
| callNarratorAPI>narrateResolution | 2 | 3.6 s | 4.2 s | 4.2 s |
| callNarratorAPI>getRollingSessionSummary | 1 | 1.5 s | 1.5 s | 1.5 s |
| the AI player | 7 | 2.8 s | 3.1 s | 3.1 s |

A line of play to its reply: p50 8.9 s, p95 13.7 s, longest 13.7 s over 4 lines.

## Prompt length against the action number

| Call kind | Calls | First | Last | Largest | Chars per action |
| --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 1 | 23358 | 23358 | 23358 | 0 |
| callReaderAPI>readLine | 4 | 32241 | 33064 | 33687 | 238.8 |
| callNarratorAPI>narratePacedInput | 3 | 24157 | 32858 | 32858 | 1829.7 |
| callHaiku>defaultCallDetectionAPI | 4 | 10675 | 10711 | 10711 | 8.9 |
| callHaiku>defaultCallTierAPI | 3 | 1464 | 2217 | 2217 | 190.6 |
| callChronicleAPI>writeChronicleEntry | 5 | 4358 | 4045 | 4422 | -62.4 |
| callNarratorAPI>narrateResolution | 2 | 32409 | 31153 | 32409 | -1256 |
| callNarratorAPI>getRollingSessionSummary | 1 | 5167 | 5167 | 5167 | 0 |
| the AI player | 7 | 6313 | 10392 | 10392 | 700.2 |

## Caching, by call kind

| Call kind | Calls | Prompt tokens | Read from cache | Written | Sent uncached | Cost | Saved |
| --- | --- | --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narratePacedInput | 3 | 31323 | 16583 (53%) | 4584 | 10156 | $0.0602 | $0.0315 |
| callNarratorAPI>narrateResolution | 2 | 22863 | 8942 (39%) | 6720 | 7201 | $0.0511 | $0.0170 |
| the AI player | 7 | 29624 | 17772 (60%) | 2962 | 8890 | $0.0473 | $0.0338 |
| callReaderAPI>readLine | 4 | 46738 | 40120 (86%) | 0 | 6618 | $0.0229 | $0.0762 |
| callNarratorAPI>narrateSessionVignette | 1 | 8295 | 4471 (54%) | 2272 | 1552 | $0.0173 | $0.0085 |
| callChronicleAPI>writeChronicleEntry | 5 | 7676 | 5895 (77%) | 0 | 1781 | $0.0081 | $0.0112 |
| callHaiku>defaultCallDetectionAPI | 4 | 15167 | 0 (0%) | 0 | 15167 | $0.0017 | $0.0000 |
| callHaiku>defaultCallTierAPI | 3 | 1900 | 0 (0%) | 0 | 1900 | $0.0003 | $0.0000 |
| callNarratorAPI>getRollingSessionSummary | 1 | 1901 | 0 (0%) | 0 | 1901 | $0.0003 | $0.0000 |
| **All** | 30 | 165487 | 93783 (57%) | 16538 | 55166 | $0.2092 | $0.1782 |

Caches nothing: callHaiku>defaultCallDetectionAPI (15167 tokens over 4 call(s)); callHaiku>defaultCallTierAPI (1900 tokens over 3 call(s)); callNarratorAPI>getRollingSessionSummary (1901 tokens over 1 call(s)).

## Cost

|  | Dollars | Share | Calls |
| --- | --- | --- | --- |
| The module's own calls | $0.1620 | 77% | 23 |
| The AI player | $0.0473 | 23% | 7 |
| **Total** | $0.2093 |  | 30 |

Per action: $0.0299. Per line of play: $0.0523.

## The reading

_To write — the reader's notes: what went right, what went wrong, and why._

