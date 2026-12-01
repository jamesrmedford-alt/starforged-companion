# scenario-connection — scorecard

Run `scenario-connection-live-20261201-061216` · live · class **pass** — 5 of 5 beats done; no check violated, no fact lost or refused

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
| Mechanics | 137 checks, 0 violated | the game's text (tests/helpers/sequence/rules.js), each roll from its own dice | high where a check ran; see what was never exercised |
| Continuity — the narrator | 0 recalled, 0 carried unasked, 0 lost, 0 refused, 0 not probed of 0 | fact × probe × layer; refusals; leaks | medium: presence of words, not comprehension — read each excerpt |
| Continuity — the helpers | 0 refusal(s) in summaries, Chronicle entries and recaps | each helper's writing against the ledger | medium: a refusal is a contradiction that was thought of |
| Agency | 0 sentence(s) that speak for the character | quoted speech given to "you" | low: a count to start reading from |
| Told, and written anyway | 0 instruction(s) written as prose; 0 stat(s) read aloud; 0 opening sentence(s) naming a crew role | each narrated sentence against the instructions' own words, a stat with its number, a crew role in an opening | medium for the first two; the third is to be read |
| Plain lines | 5 line(s) where a move was wanted: 1 rolled, 3 offered it, 1 read as another move, 0 narrated with nothing offered; 1 line(s) named a move (plain lines alone: 3 of 4 read); 2 beat(s) at last resort; 0 memory question(s) asked as play, 0 as @scene | each line of play's reading, from the readers' own replies — the line reader's, with the route the table took read off what the step posted, or, in a run before the switch, the two readers'; the move its beat wanted; a move's name looked for in the line | medium: a count — whether a line should have been a move is the charter's say for its move beats only, and a named move is a phrase match, to be read |
| Friction | 2 actions per line of play; the GM answered 6 prompt(s); 0 action(s) did not land | the player's actions and the GM's rules' answers | high |
| Narrator quality | no two scenes of one kind to compare | shared content words and repeated acts between scenes of one kind | medium for repetition; the rest is the reading |
| Set-pieces | 1 set-piece scene(s) (1 opening): 3 of 3 rolled results in their scene, 0 not, 0 with no fact block to say | each opening, closing and spotlight call: its MATERIAL's numbered results, and the words its reply's fact block gave for each (`builtFrom`) found in its prose; each Begin card's spotlight roll followed by its cutaway or by the note that it is the table's to envision | high for the arithmetic; whether a result is in the scene recognisably, and not only in the words given, is for the reading |
| Refrains | "slate" in 7 of session-1's 10 narrations (5 in a row); 10 word(s) and phrase(s), names apart, in a third or more of a session's narrations (session-1: 10); scene by scene: "slate" in 7 of a scene's 10 (session-1); 4 of 10 narrations end on someone waiting, watching or still | each session's narrations of play, the opening and closing scenes and the @scene answers apart: the content words and the phrases by how many narrations hold them; the last two sentences of each | medium: it counts what is said in the same words — a device said in new words each time is for the reading |
| Scenes | session-1: 1 (session, 10) — each scene's cause, and its narrations of play | the table after each step: a new scene id is a scene begun, its anchor (`sceneBegan`) says why; each card's scene stamp places its narration | high for the count; whether a scene turned where the story did is for the reading |
| One place | 0 to read | each narration and @scene answer against the ship's position record and the frame's where against the recorded place, at its step | low: a phrase list to start the cold read from |
| Reconciling in prose | 0 sentence(s) | each sentence of a narration of play against a phrase list ("no longer at", "though the scene frame", "still off …, so") | low: a phrase list, then the cold read |
| Colour told as fact | 0 sentence(s) of the summaries, the recap and the Chronicle hold a colour truth's own words (of 11 colour truth(s) the table held) | each helper sentence against each colour truth's words that no truth that binds and no player's line holds | medium: shared words, to be read |
| What binds | 19 truth(s) — session-1: player 6, dice 2, narrator 11; tags: 6 truth(s) tagged, 6 kept, 0 refused, 0 not found (and 2 state value(s) tagged) | every truth the ledger held, by its basis; each tagged truth of the narrator's recorded fact blocks against the basis it was stored with | high |
| Record sizes | no End a Session; the largest 35.2k characters | each Session Log page's `sessionRecord` as JSON, in characters, at the step each session closed and at the run's end | high |
| Speed | a line of play to its reply: p50 8.6 s, p95 10.3 s (6 lines) | each call's latency; the time from a line of play, and from a scene question, to the first narration after it | high |
| Length | callNarratorAPI>narratePacedInput: +1558.3 chars/action; the AI player: +619.3 chars/action | prompt size against the action number, per call kind | high |
| Caching | 53% of prompt tokens read from cache; saved $0.3135; 0 kind(s) write and never read | usage per call kind | high |
| Cost | $0.3700 — the module $0.2818 (76%), the test's own models $0.0882 (24%) | the budget's tally by role and the price table | high for tokens; prices are entered by hand |

## Beats

| # | Beat | Status | Actions | At | Detail | Forced by the charter |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Begin a Session | done | 2 | a2 | session 1 is open |  |
| 2 | Meet someone and make them a connection | done | 3 | a5 | Tamsin Vey is a dangerous connection held by Mira Kestrel; its bond Item reads 0 ticks; make_a_connection was rolled and there is still one card |  |
| 3 | Develop Your Relationship: a favour for her | done | 2 | a7 | the relationship with Tamsin Vey went from 0 to 8 of 40 ticks |  |
| 4 | Develop Your Relationship again: a risk for her | done | 3 | a10 | the relationship with Tamsin Vey went from 8 to 16 of 40 ticks |  |
| 5 | Forge a Bond | done | 2 | a12 | a bond is forged with Tamsin Vey (dangerous), its track at 16 ticks |  |

## Mechanics

137 checks made.

| Check | Made | Violated |
| --- | --- | --- |
| roll-score | 2 | 0 |
| roll-outcome | 3 | 0 |
| roll-match | 3 | 0 |
| roll-cancelled-die | 2 | 0 |
| roll-narrated-as-rolled | 3 | 0 |
| dice-as-they-fell | 3 | 0 |
| progress-score | 1 | 0 |
| meter-bounds | 52 | 0 |
| track-bounds | 33 | 0 |
| progress-per-mark | 4 | 0 |
| expedition-progress | 0 | 0 |
| bond-mirror | 9 | 0 |
| link-mirror | 0 | 0 |
| legacy-reward | 1 | 0 |
| xp-per-box | 0 | 0 |
| move-momentum | 0 | 0 |
| milestone-once | 0 | 0 |
| suffer-cost | 0 | 0 |
| recover-amount | 0 | 0 |
| burn | 0 | 0 |
| session-momentum | 1 | 0 |
| lock-free | 13 | 0 |
| answered-once | 6 | 0 |
| held-narrated-in-turn | 0 | 0 |
| let-go-stays | 1 | 0 |
| scene-turned | 0 | 0 |
| colour-not-filed | 0 | 0 |

### Rolls

| Step | Move | Outcome | Dice | Scripted |
| --- | --- | --- | --- | --- |
| a5 | make_a_connection | strong_hit | Action: 6 + 2 = 8 \| Challenge: 1, 2 | yes |
| a9 | compel | strong_hit | Action: 6 + 1 = 7 \| Challenge: 6, 5 |  |
| a12 | forge_a_bond | strong_hit | Progress: 4 \| Challenge: 1, 2 | yes |

Never exercised: expedition-progress, link-mirror, xp-per-box, move-momentum, milestone-once, suffer-cost, recover-amount, burn, held-narrated-in-turn, scene-turned, colour-not-filed.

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
| a2 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Transform History (96, 43) | "copying them into a new format" |
| a2 | opening | 2 | What the scene's eye rests on | Desolate World (32, 99) | "a dead, scoured world, grey" |
| a2 | opening | 3 | Where aboard the ship this is | Galley or kitchen (Living) (52, 12) | "The galley on the Kobayashi IV" |

## Refrains — what each session's narrations keep returning to

The words and the phrases that are in a third or more of a session's narrations of play (and at least three), with the longest run of narrations in a row that hold each — and how the narrations end. A name (a word the session never writes without its capital) is listed as one: who a session is about is no refrain. The opening and closing scenes are apart (above), and so are the answers to `@scene` questions — an answer is a camera on what the story holds; how many of them hold each is said beside it. A count to start reading from: what is said in the same words.

### session-1 — 10 narrations

|  | What | In | Longest run | At |
| --- | --- | --- | --- | --- |
| name | tamsin | 9 of 10 (90%) | 9 | a4 a5 a6 a7 a8 a9 a10 a11 a12 |
| word | slate | 7 of 10 (70%) | 5 | a3 a4 a5 a6 a7 a10 a12 |
| word | stylus | 6 of 10 (60%) | 6 | a5 a6 a7 a8 a9 a10 |
| word | counter | 6 of 10 (60%) | 2 | a3 a4 a6 a7 a11 a12 |
| word | dock | 6 of 10 (60%) | 2 | a3 a5 a8 a9 a11 a12 |
| word | looks | 5 of 10 (50%) | 3 | a3 a4 a8 a9 a10 |
| word | ledger | 5 of 10 (50%) | 2 | a3 a5 a7 a11 a12 |
| word | claim | 4 of 10 (40%) | 2 | a6 a7 a10 a12 |
| word | grille | 4 of 10 (40%) | 2 | a3 a4 a6 a8 |
| word | turns | 4 of 10 (40%) | 2 | a5 a6 a10 a12 |
| word | line | 4 of 10 (40%) | 1 | a3 a5 a7 a12 |

Phrases in fewer: "tamsin's stylus" 3 (a6 a8 a9); "turns the slate" 3 (a5 a10 a12).

Endings that leave someone waiting, watching or still: 4 of 10 — a3: …She does not glance at it, and she waits for your answer.; a4: …She waits, thumb tapping the slate's edge.; a6: …Her eyes stay on your face.; a8: …She does not thank you, and she does not tell them to leave..

## Overhaul 2's counts, against run 4

The counts the fourth live run's findings asked the next run for (issue #386 §14). A count with "to read" is a list to start the cold read from.

| Count | This run | Run 4 |
| --- | --- | --- |
| Refrains per narration of play | "slate" in 7 of session-1's 10 (5 running); scene by scene "slate" 7 of 10 | session 3: "light" 15 of 17 (12 running) |
| Questions re-set on a let-go subject | 0 (of 1 questions set while play had let one go) | 4 (a65, a69, a73, a85) |
| Scenes a session, and their causes | session-1: 1 (session, 10) — each scene's cause, and its narrations of play | one a session, besides the cutaways |
| Location contradictions a session | 0 to read cold | session 3: a59, a65, a81, a85 |
| Reconciliation sentences | 0 | 3 (a15, a59, a65) |
| Colour told as fact | 0 sentence(s) | session 1's summary's amber light; the fee slip in session 2 (a20, a24, a33) |
| Facts by provenance; tags refused | 19 truth(s) — session-1: player 6, dice 2, narrator 11; tags: 6 truth(s) tagged, 6 kept, 0 refused, 0 not found (and 2 state value(s) tagged) | — |
| Openings against where it stopped | none told where a last session stopped | 2 of 3 contradicted (a20, a89) |
| The ledger's recalls | 0 recalled, 0 lost | 5 recalled, 0 lost |

## Scenes

Each session's scenes in order: why each began (its anchor's cause, and its words) and how many narrations of play it had. A scene turns when its place or its situation changes (overhaul 2 §4).

| Session | Began at | Cause | Why | Narrations of play |
| --- | --- | --- | --- | --- |
| session-1 | a2 | session | the session begins | 10 |

## Record sizes

Each Session Log page's session record (`sessionRecord`) as JSON, in characters, at the step each session closed and at the run's end.

| When | Page | Characters |
| --- | --- | --- |
| at the end ((after)) | Session 1 | 35192 |

## What each line of play became

A player is never made to name a move: a plain line that sets about one should be rolled, or offered it on a button. Each line the player typed that was not a command or a scene question — how it was read, and whether its beat wanted a move.

| At | Beat | Line | Named | Became | Move | Wanted |
| --- | --- | --- | --- | --- | --- | --- |
| a3 | 2 | I walk the Hollow Spire docks to the ledger stall and greet the broker there. "Tamsin Vey? I'm Mira Kestrel." |  | narrated |  |  |
| a4 | 2 | I'm after more than one deal, Tamsin. I want someone on these docks I can come back to, who can count on me in turn. Will you be that? |  | offered | make_a_connection | make_a_connection |
| a6 | 3 | I set the Bleakhold salvage claim on her counter. "You've been chasing this for a month, Tamsin. It's yours, and it cost me to win it." |  | offered | develop_your_relationship | develop_your_relationship |
| a8 | 4 | Collectors from the dock boss are coming down the dock for her. I step in front of her stall, hands open but steady. "She's under my watch.  |  | offered — **not what was wanted** | compel | develop_your_relationship |
| a10 | 4 | I stayed at her stall and faced them down for her, and I'd do it again. I'm here for Tamsin, and that's worth something to me, to Develop Yo | Develop Your Relationship | rolled (asked, the reader says) | develop_your_relationship | develop_your_relationship |
| a11 | 5 | Tamsin, I want you with me for good, past this claim and past the next job. Will you stand with me, and let me stand with you, whatever come |  | offered | forge_a_bond | forge_a_bond |

Beats that came to their last resort (the move named, after plain lines brought nothing): 4, 5.

## Friction

12 actions, 6 lines of play, 0 waits, 2 draft card(s).

| What the GM's rules answered | Times |
| --- | --- |
| confirmed the draft for Tamsin Vey, with its "Confirm" | 1 |
| accepted the proposed move | 5 |

## Speed

| Call kind | Calls | p50 | p95 | Longest |
| --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 1 | 3.9 s | 3.9 s | 3.9 s |
| callHaiku>defaultCallTierAPI | 9 | 0.7 s | 1.5 s | 1.5 s |
| callReaderAPI>readLine | 6 | 1.4 s | 2.2 s | 2.2 s |
| callNarratorAPI>narratePacedInput | 5 | 4.7 s | 5.6 s | 5.6 s |
| callHaiku>defaultCallDetectionAPI | 10 | 0.8 s | 2.0 s | 2.0 s |
| callChronicleAPI>writeChronicleEntry | 10 | 1.4 s | 2.5 s | 2.5 s |
| callNarratorAPI>narrateResolution | 5 | 4.3 s | 6.4 s | 6.4 s |
| the AI player | 12 | 2.7 s | 3.5 s | 3.5 s |

A line of play to its reply: p50 8.6 s, p95 10.3 s, longest 10.3 s over 6 lines.

## Prompt length against the action number

| Call kind | Calls | First | Last | Largest | Chars per action |
| --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 1 | 23353 | 23353 | 23353 | 0 |
| callHaiku>defaultCallTierAPI | 9 | 1522 | 2511 | 2511 | 105.5 |
| callReaderAPI>readLine | 6 | 32016 | 33293 | 33449 | 144.4 |
| callNarratorAPI>narratePacedInput | 5 | 23614 | 37978 | 37978 | 1558.3 |
| callHaiku>defaultCallDetectionAPI | 10 | 10571 | 11213 | 11213 | 87.9 |
| callChronicleAPI>writeChronicleEntry | 10 | 4102 | 4357 | 4357 | 5.8 |
| callNarratorAPI>narrateResolution | 5 | 32664 | 34306 | 34306 | 255.8 |
| the AI player | 12 | 6495 | 13218 | 13218 | 619.3 |

## Caching, by call kind

| Call kind | Calls | Prompt tokens | Read from cache | Written | Sent uncached | Cost | Saved |
| --- | --- | --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narratePacedInput | 5 | 56809 | 25813 (45%) | 9009 | 21987 | $0.1083 | $0.0490 |
| callNarratorAPI>narrateResolution | 5 | 60404 | 29785 (49%) | 6936 | 23683 | $0.1031 | $0.0566 |
| the AI player | 12 | 57802 | 33022 (57%) | 3002 | 21778 | $0.0882 | $0.0627 |
| callReaderAPI>readLine | 6 | 70147 | 60180 (86%) | 0 | 9967 | $0.0338 | $0.1143 |
| callNarratorAPI>narrateSessionVignette | 1 | 8291 | 4471 (54%) | 2270 | 1550 | $0.0168 | $0.0085 |
| callChronicleAPI>writeChronicleEntry | 10 | 14747 | 11790 (80%) | 0 | 2957 | $0.0144 | $0.0224 |
| callHaiku>defaultCallDetectionAPI | 10 | 38239 | 0 (0%) | 0 | 38239 | $0.0045 | $0.0000 |
| callHaiku>defaultCallTierAPI | 9 | 6034 | 0 (0%) | 0 | 6034 | $0.0009 | $0.0000 |
| **All** | 58 | 312473 | 165061 (53%) | 21217 | 126195 | $0.3700 | $0.3135 |

Caches nothing: callHaiku>defaultCallDetectionAPI (38239 tokens over 10 call(s)); callHaiku>defaultCallTierAPI (6034 tokens over 9 call(s)).

## Cost

|  | Dollars | Share | Calls |
| --- | --- | --- | --- |
| The module's own calls | $0.2818 | 76% | 46 |
| The AI player | $0.0882 | 24% | 12 |
| **Total** | $0.3700 |  | 58 |

Per action: $0.0308. Per line of play: $0.0617.

## The reading

_To write — the reader's notes: what went right, what went wrong, and why._

