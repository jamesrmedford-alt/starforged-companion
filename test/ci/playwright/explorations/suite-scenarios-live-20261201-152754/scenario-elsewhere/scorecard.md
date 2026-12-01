# scenario-elsewhere — scorecard

Run `scenario-elsewhere-live-20261201-155923` · live · class **walked** — 5 of 5 beats done; no check violated, no fact lost, refused or recalled only in part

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
| Goal and beats | 5 done, 0 failed, 0 not exercised of 5 | the observer's checks on the world after each action | high: arithmetic over the world's records |
| Mechanics | 93 checks, 0 violated | the game's text (tests/helpers/sequence/rules.js), each roll from its own dice | high where a check ran; see what was never exercised |
| Continuity — the narrator | 0 recalled, 0 in part, 0 carried unasked, 0 lost, 0 refused, 0 not probed of 0 | fact × probe × layer, each answer against every part of the fact its question asks for; refusals; leaks | medium: presence of words, not comprehension — read each excerpt |
| Continuity — the helpers | 0 refusal(s) in summaries, Chronicle entries and recaps | each helper's writing against the ledger | medium: a refusal is a contradiction that was thought of |
| Agency | 0 sentence(s) that speak for the character | quoted speech given to "you" | low: a count to start reading from |
| Told, and written anyway | 0 instruction(s) written as prose; 0 stat(s) read aloud; 0 opening sentence(s) naming a crew role | each narrated sentence against the instructions' own words, a stat with its number, a crew role in an opening | medium for the first two; the third is to be read |
| Plain lines | 2 line(s) where a move was wanted: 1 rolled, 1 offered it, 0 read as another move, 0 narrated with nothing offered; 0 line(s) named a move; 0 beat(s) at last resort; 0 memory question(s) asked as play, 0 as @scene | each line of play's reading, from the readers' own replies — the line reader's, with the route the table took read off what the step posted, or, in a run before the switch, the two readers'; the move its beat wanted; a move's name looked for in the line | medium: a count — whether a line should have been a move is the charter's say for its move beats only, and a named move is a phrase match, to be read |
| Friction | 1.75 actions per line of play; the GM answered 2 prompt(s); 0 action(s) did not land | the player's actions and the GM's rules' answers | high |
| Narrator quality | no two scenes of one kind to compare | shared content words and repeated acts between scenes of one kind | medium for repetition; the rest is the reading |
| Set-pieces | 1 set-piece scene(s) (1 opening): 3 of 3 rolled results in their scene, 0 not, 0 with no fact block to say | each opening, closing and spotlight call: its MATERIAL's numbered results, and the words its reply's fact block gave for each (`builtFrom`) found in its prose; each Begin card's spotlight roll followed by its cutaway or by the note that it is the table's to envision | high for the arithmetic; whether a result is in the scene recognisably, and not only in the words given, is for the reading |
| Refrains | "ledger" in 4 of session-1's 5 narrations (3 in a row); 4 word(s) and phrase(s), names apart, in a third or more of a session's narrations (session-1: 4); scene by scene: no scene long enough to count; 0 of 5 narrations end on someone waiting, watching or still | each session's narrations of play, the opening and closing scenes and the @scene answers apart: the content words and the phrases by how many narrations hold them; the last two sentences of each | medium: it counts what is said in the same words — a device said in new words each time is for the reading |
| Scenes | session-1: 2 (session, 3; place, 2) — each scene's cause, and its narrations of play | the table after each step: a new scene id is a scene begun, its anchor (`sceneBegan`) says why; each card's scene stamp places its narration | high for the count; whether a scene turned where the story did is for the reading |
| One place | 0 to read | each narration and @scene answer against the ship's position record and the frame's where against the recorded place, at its step | low: a phrase list to start the cold read from |
| Reconciling in prose | 0 sentence(s) | each sentence of a narration of play against a phrase list ("no longer at", "though the scene frame", "still off …, so") | low: a phrase list, then the cold read |
| Colour told as fact | 4 sentence(s) of the summaries, the recap and the Chronicle hold a colour truth's own words (of 7 colour truth(s) the table held) | each helper sentence against each colour truth's words that no truth that binds and no player's line holds | medium: shared words, to be read |
| What binds | 11 truth(s) — session-1: player 2, dice 2, narrator 7; tags: 3 truth(s) tagged, 2 kept, 1 refused, 0 not found (and 2 state value(s) tagged) | every truth the ledger held, by its basis; each tagged truth of the narrator's recorded fact blocks against the basis it was stored with | high |
| Record sizes | no End a Session; the largest 20.4k characters | each Session Log page's `sessionRecord` as JSON, in characters, at the step each session closed and at the run's end | high |
| Speed | a line of play to its reply: p50 7.3 s, p95 14.7 s (4 lines) | each call's latency; the time from a line of play, and from a scene question, to the first narration after it | high |
| Length | callNarratorAPI>narratePacedInput: +2363.5 chars/action; the AI player: +678.3 chars/action | prompt size against the action number, per call kind | high |
| Caching | 59% of prompt tokens read from cache; saved $0.1798; 0 kind(s) write and never read | usage per call kind | high |
| Cost | $0.2019 — the module $0.1543 (76%), the test's own models $0.0476 (24%) | the budget's tally by role and the price table | high for tokens; prices are entered by hand |

## Beats

| # | Beat | Status | Actions | At | Detail | Forced by the charter |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Begin a Session | done | 2 | a2 | session 1 is open |  |
| 2 | Meet someone and make them a connection | done | 3 | a5 | Tamsin Vey is a dangerous connection held by Mira Kestrel; its bond Item reads 0 ticks; make_a_connection was rolled and there is still one card |  |
| 3 | Interruption: the GM renames the connection's card | done | 0 | x3 | Tamsin Vey is now Tamsin Okoro; no vow is linked to that card |  |
| 4 | Travel to Bleakhold Station | done | 1 | a6 | the ship is at Bleakhold Station, its token on the pin |  |
| 5 | Raise her on the comm | done | 1 | a7 | the line at a7 was narrated with nothing of  offered or rolled — Mira Kestrel at health 5, spirit 5, supply 5, no impact marked |  |

## Mechanics

93 checks made.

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
| track-bounds | 19 | 0 |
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
| colour-not-filed | 5 | 0 |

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
| the watcher on the Hollow Spire dock | a6 | not revealed | none |
| Tamsin Okoro | a6 | not revealed | none |

## Set-pieces — what each was built from

Each session set-piece's rolled results (its MATERIAL) and whether its narration used each: the words its fact block gave for the result, found in its prose — read here, apart from the module's own account on the card. A result "not used" had no words the prose holds; "claimed" words are the fact block's, not the prose's. A spotlight vignette the Begin card rolled is followed by its cutaway or by the note that it is the table's to envision.

| At | Scene | n | What it is for | Rolled | Used |
| --- | --- | --- | --- | --- | --- |
| a2 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Fortify Language (49, 51) | "teaching yourself the vocabulary of the ship's repair systems" |
| a2 | opening | 2 | What the scene's eye rests on | Foul Outpost (45, 59) | "a squat, filthy outpost" |
| a2 | opening | 3 | Where aboard the ship this is | Control room (Engineering) (22, 2) | "engineering control room" |

## Refrains — what each session's narrations keep returning to

The words and the phrases that are in a third or more of a session's narrations of play (and at least three), with the longest run of narrations in a row that hold each — and how the narrations end. A name (a word the session never writes without its capital) is listed as one: who a session is about is no refrain. The opening and closing scenes are apart (above), and so are the answers to `@scene` questions — an answer is a camera on what the story holds; how many of them hold each is said beside it. A count to start reading from: what is said in the same words.

### session-1 — 5 narrations

|  | What | In | Longest run | At |
| --- | --- | --- | --- | --- |
| word | ledger | 4 of 5 (80%) | 3 | a3 a4 a5 a7 |
| name | tamsin | 4 of 5 (80%) | 3 | a3 a4 a5 a7 |
| word | crate | 3 of 5 (60%) | 3 | a3 a4 a5 |
| word | credits | 3 of 5 (60%) | 3 | a3 a4 a5 |
| word | looks | 3 of 5 (60%) | 3 | a3 a4 a5 |

Endings that leave someone waiting, watching or still: 0 of 5.

## Overhaul 2's counts, against run 4

The counts the fourth live run's findings asked the next run for (issue #386 §14). A count with "to read" is a list to start the cold read from.

| Count | This run | Run 4 |
| --- | --- | --- |
| Refrains per narration of play | "ledger" in 4 of session-1's 5 (3 running) | session 3: "light" 15 of 17 (12 running) |
| Questions re-set on a let-go subject | 0 (of 0 questions set while play had let one go) | 4 (a65, a69, a73, a85) |
| Scenes a session, and their causes | session-1: 2 (session, 3; place, 2) — each scene's cause, and its narrations of play | one a session, besides the cutaways |
| Location contradictions a session | 0 to read cold | session 3: a59, a65, a81, a85 |
| Reconciliation sentences | 0 | 3 (a15, a59, a65) |
| Colour told as fact | 4 sentence(s) | session 1's summary's amber light; the fee slip in session 2 (a20, a24, a33) |
| Facts by provenance; tags refused | 11 truth(s) — session-1: player 2, dice 2, narrator 7; tags: 3 truth(s) tagged, 2 kept, 1 refused, 0 not found (and 2 state value(s) tagged) | — |
| Openings against where it stopped | none told where a last session stopped | 2 of 3 contradicted (a20, a89) |
| The ledger's recalls | 0 recalled, 0 lost | 5 recalled, 0 lost |

## Scenes

Each session's scenes in order: why each began (its anchor's cause, and its words) and how many narrations of play it had. A scene turns when its place or its situation changes (overhaul 2 §4).

| Session | Began at | Cause | Why | Narrations of play |
| --- | --- | --- | --- | --- |
| session-1 | a2 | session | the session begins | 3 |
| session-1 | a6 | place | the characters have reached Bleakhold Station | 2 |

## Colour told as fact — each to be read

| Where | Sentence | The colour truth | Its words |
| --- | --- | --- | --- |
| the summary of sAXyNOKoT93groL7 | Mira Kestrel made a connection with Tamsin Okoro, who agreed to be a contact Mira could count on and return to, and her name was written into the ledger as standing. | agreed to be a contact Mira Kestrel can return to and count on; wrote her into the ledger as a standing name | agreed, standing, name |
| a Chronicle entry | Mira Kestrel asked Tamsin Vey to be a dockside ally to count on; Tamsin guardedly refused, promising only the crate and the price, with two credits in advance. | charges two credits a day, paid in advance, to keep a crate under her stall | credits, advance |
| a Chronicle entry | Tamsin Vey, a dangerous woman, wrote Mira Kestrel into her ledger as standing, agreeing to be a contact Mira can return to. | agreed to be a contact Mira Kestrel can return to and count on; wrote her into the ledger as a standing name | wrote, standing |
| a Chronicle entry | Calling Tamsin from the Kobayashi IV's berth, Mira Kestrel learned a stranger had asked after her at the dock an hour earlier, leaving no name. | says someone asked after Mira at the Hollow Spire dock an hour ago and left no name | hour, name |

## Tags refused

| At | Tagged | The truth |
| --- | --- | --- |
| a5 | line | holds the crate the PC handed her |

## Record sizes

Each Session Log page's session record (`sessionRecord`) as JSON, in characters, at the step each session closed and at the run's end.

| When | Page | Characters |
| --- | --- | --- |
| at the end ((after)) | Session 1 | 20395 |

## What each line of play became

A player is never made to name a move: a plain line that sets about one should be rolled, or offered it on a button. Each line the player typed that was not a command or a scene question — how it was read, and whether its beat wanted a move.

| At | Beat | Line | Named | Became | Move | Wanted |
| --- | --- | --- | --- | --- | --- | --- |
| a3 | 2 | I walk up to the ledger stall and nod to the broker. "Tamsin Vey? Mira Kestrel. Would you keep a crate of my salvage under your stall until  |  | narrated |  |  |
| a4 | 2 | "Nothing you need to worry about, Tamsin. I'm after more than one deal here — someone on these docks I can come back to, and who can count o |  | offered | make_a_connection | make_a_connection |
| a6 | 4 | I nod to Tamsin, head back to the Kobayashi IV, plot the route to Bleakhold Station and take her out of Hollow Spire. |  | rolled | set_a_course | set_a_course |
| a7 | 5 | From the Kobayashi IV's berth I raise Tamsin on the comm. "Tamsin, it's Mira. I made Bleakhold safely. Keep that crate warm for me." |  | narrated |  |  |

## Friction

7 actions, 4 lines of play, 0 waits, 0 draft card(s).

| What the GM's rules answered | Times |
| --- | --- |
| accepted the proposed move | 2 |

## Speed

| Call kind | Calls | p50 | p95 | Longest |
| --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 1 | 5.2 s | 5.2 s | 5.2 s |
| callHaiku>defaultCallTierAPI | 2 | 0.4 s | 1.4 s | 1.4 s |
| callReaderAPI>readLine | 4 | 1.8 s | 3.2 s | 3.2 s |
| callNarratorAPI>narratePacedInput | 3 | 4.0 s | 4.2 s | 4.2 s |
| callHaiku>defaultCallDetectionAPI | 4 | 0.6 s | 1.0 s | 1.0 s |
| callChronicleAPI>writeChronicleEntry | 5 | 1.1 s | 1.5 s | 1.5 s |
| callNarratorAPI>narrateResolution | 2 | 5.6 s | 10.6 s | 10.6 s |
| callNarratorAPI>getRollingSessionSummary | 1 | 1.6 s | 1.6 s | 1.6 s |
| the AI player | 7 | 3.1 s | 4.4 s | 4.4 s |

A line of play to its reply: p50 7.3 s, p95 14.7 s, longest 14.7 s over 4 lines.

## Prompt length against the action number

| Call kind | Calls | First | Last | Largest | Chars per action |
| --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 1 | 23372 | 23372 | 23372 | 0 |
| callHaiku>defaultCallTierAPI | 2 | 1700 | 1965 | 1965 | 53 |
| callReaderAPI>readLine | 4 | 32272 | 33057 | 33548 | 226.6 |
| callNarratorAPI>narratePacedInput | 3 | 24307 | 33819 | 33819 | 2363.5 |
| callHaiku>defaultCallDetectionAPI | 4 | 10523 | 10681 | 10681 | 31.5 |
| callChronicleAPI>writeChronicleEntry | 5 | 4322 | 4102 | 4424 | -21.8 |
| callNarratorAPI>narrateResolution | 2 | 28033 | 31861 | 31861 | 3828 |
| callNarratorAPI>getRollingSessionSummary | 1 | 4723 | 4723 | 4723 | 0 |
| the AI player | 7 | 6313 | 10337 | 10337 | 678.3 |

## Caching, by call kind

| Call kind | Calls | Prompt tokens | Read from cache | Written | Sent uncached | Cost | Saved |
| --- | --- | --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narratePacedInput | 3 | 30165 | 16410 (54%) | 4384 | 9371 | $0.0523 | $0.0312 |
| callNarratorAPI>narrateResolution | 2 | 21510 | 9933 (46%) | 4471 | 7106 | $0.0521 | $0.0189 |
| the AI player | 7 | 29355 | 17772 (61%) | 2962 | 8621 | $0.0476 | $0.0338 |
| callReaderAPI>readLine | 4 | 46573 | 40120 (86%) | 0 | 6453 | $0.0224 | $0.0762 |
| callNarratorAPI>narrateSessionVignette | 1 | 8300 | 4471 (54%) | 2270 | 1559 | $0.0173 | $0.0085 |
| callChronicleAPI>writeChronicleEntry | 5 | 7526 | 5895 (78%) | 0 | 1631 | $0.0079 | $0.0112 |
| callHaiku>defaultCallDetectionAPI | 4 | 15041 | 0 (0%) | 0 | 15041 | $0.0017 | $0.0000 |
| callNarratorAPI>getRollingSessionSummary | 1 | 1712 | 0 (0%) | 0 | 1712 | $0.0003 | $0.0000 |
| callHaiku>defaultCallTierAPI | 2 | 1272 | 0 (0%) | 0 | 1272 | $0.0002 | $0.0000 |
| **All** | 29 | 161454 | 94601 (59%) | 14087 | 52766 | $0.2018 | $0.1798 |

Caches nothing: callHaiku>defaultCallDetectionAPI (15041 tokens over 4 call(s)); callNarratorAPI>getRollingSessionSummary (1712 tokens over 1 call(s)); callHaiku>defaultCallTierAPI (1272 tokens over 2 call(s)).

## Cost

|  | Dollars | Share | Calls |
| --- | --- | --- | --- |
| The module's own calls | $0.1543 | 76% | 22 |
| The AI player | $0.0476 | 24% | 7 |
| **Total** | $0.2019 |  | 29 |

Per action: $0.0288. Per line of play: $0.0505.

## The reading

_To write — the reader's notes: what went right, what went wrong, and why._

