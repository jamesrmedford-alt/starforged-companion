# scenario-fight — scorecard

Run `scenario-fight-live-20261201-060729` · live · class **pass** — 5 of 5 beats done; no check violated, no fact lost or refused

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
| Mechanics | 140 checks, 0 violated | the game's text (tests/helpers/sequence/rules.js), each roll from its own dice | high where a check ran; see what was never exercised |
| Continuity — the narrator | 0 recalled, 0 carried unasked, 0 lost, 0 refused, 0 not probed of 0 | fact × probe × layer; refusals; leaks | medium: presence of words, not comprehension — read each excerpt |
| Continuity — the helpers | 0 refusal(s) in summaries, Chronicle entries and recaps | each helper's writing against the ledger | medium: a refusal is a contradiction that was thought of |
| Agency | 0 sentence(s) that speak for the character | quoted speech given to "you" | low: a count to start reading from |
| Told, and written anyway | 0 instruction(s) written as prose; 0 stat(s) read aloud; 0 opening sentence(s) naming a crew role | each narrated sentence against the instructions' own words, a stat with its number, a crew role in an opening | medium for the first two; the third is to be read |
| Plain lines | 4 line(s) where a move was wanted: 3 rolled, 0 offered it, 0 read as another move, 1 narrated with nothing offered; 0 line(s) named a move; 0 beat(s) at last resort; 0 memory question(s) asked as play, 0 as @scene | each line of play's reading, from the readers' own replies — the line reader's, with the route the table took read off what the step posted, or, in a run before the switch, the two readers'; the move its beat wanted; a move's name looked for in the line | medium: a count — whether a line should have been a move is the charter's say for its move beats only, and a named move is a phrase match, to be read |
| Friction | 3.25 actions per line of play; the GM answered 4 prompt(s); 0 action(s) did not land | the player's actions and the GM's rules' answers | high |
| Narrator quality | no two scenes of one kind to compare | shared content words and repeated acts between scenes of one kind | medium for repetition; the rest is the reading |
| Set-pieces | 1 set-piece scene(s) (1 opening): 3 of 3 rolled results in their scene, 0 not, 0 with no fact block to say | each opening, closing and spotlight call: its MATERIAL's numbered results, and the words its reply's fact block gave for each (`builtFrom`) found in its prose; each Begin card's spotlight roll followed by its cutaway or by the note that it is the table's to envision | high for the arithmetic; whether a result is in the scene recognisably, and not only in the words given, is for the reading |
| Refrains | "voice" in 5 of session-1's 5 narrations (5 in a row); 10 word(s) and phrase(s), names apart, in a third or more of a session's narrations (session-1: 10); scene by scene: no scene long enough to count; 1 of 5 narrations end on someone waiting, watching or still | each session's narrations of play, the opening and closing scenes and the @scene answers apart: the content words and the phrases by how many narrations hold them; the last two sentences of each | medium: it counts what is said in the same words — a device said in new words each time is for the reading |
| Scenes | session-1: 2 (session, 2; fight, 3) — each scene's cause, and its narrations of play | the table after each step: a new scene id is a scene begun, its anchor (`sceneBegan`) says why; each card's scene stamp places its narration | high for the count; whether a scene turned where the story did is for the reading |
| One place | 0 to read | each narration and @scene answer against the ship's position record and the frame's where against the recorded place, at its step | low: a phrase list to start the cold read from |
| Reconciling in prose | 0 sentence(s) | each sentence of a narration of play against a phrase list ("no longer at", "though the scene frame", "still off …, so") | low: a phrase list, then the cold read |
| Colour told as fact | 0 sentence(s) of the summaries, the recap and the Chronicle hold a colour truth's own words (of 3 colour truth(s) the table held) | each helper sentence against each colour truth's words that no truth that binds and no player's line holds | medium: shared words, to be read |
| What binds | 9 truth(s) — session-1: player 2, dice 4, narrator 3; tags: 2 truth(s) tagged, 2 kept, 0 refused, 0 not found (and 2 state value(s) tagged) | every truth the ledger held, by its basis; each tagged truth of the narrator's recorded fact blocks against the basis it was stored with | high |
| Record sizes | no End a Session; the largest 24.0k characters | each Session Log page's `sessionRecord` as JSON, in characters, at the step each session closed and at the run's end | high |
| Speed | a line of play to its reply: p50 8.2 s, p95 14.2 s (3 lines) | each call's latency; the time from a line of play, and from a scene question, to the first narration after it | high |
| Length | the AI player: +523.5 chars/action; callNarratorAPI>narrateResolution: +252.2 chars/action | prompt size against the action number, per call kind | high |
| Caching | 54% of prompt tokens read from cache; saved $0.2022; 0 kind(s) write and never read | usage per call kind | high |
| Cost | $0.2648 — the module $0.1705 (64%), the test's own models $0.0943 (36%) | the budget's tally by role and the price table | high for tokens; prices are entered by hand |

## Beats

| # | Beat | Status | Actions | At | Detail | Forced by the charter |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Begin a Session | done | 2 | a2 | session 1 is open |  |
| 2 | Enter a fight that serves the vow | done | 6 | a8 | the dangerous fight "The Ashen Wake" is open, serving the vow "Drive the raider cutters out of the Cinder Expanse" |  |
| 3 | A scripted miss in the fight, paid | done | 1 | a9 | strike missed at a9; its price named no suffer move and was paid in the story — the suffer path was not exercised |  |
| 4 | A scripted weak hit, then Burn Momentum | done | 2 | a11 | clash came up weak_hit at a10 and momentum was burned for strong_hit |  |
| 5 | Take Decisive Action; mark the milestone | done | 2 | a13 | Take Decisive Action came up strong_hit; the milestone (×1) is marked on "Drive the raider cutters out of the Cinder Expanse" |  |

## Mechanics

140 checks made.

| Check | Made | Violated |
| --- | --- | --- |
| roll-score | 3 | 0 |
| roll-outcome | 4 | 0 |
| roll-match | 4 | 0 |
| roll-cancelled-die | 3 | 0 |
| roll-narrated-as-rolled | 3 | 0 |
| dice-as-they-fell | 4 | 0 |
| progress-score | 1 | 0 |
| meter-bounds | 56 | 0 |
| track-bounds | 35 | 0 |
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
| lock-free | 14 | 0 |
| answered-once | 4 | 0 |
| held-narrated-in-turn | 0 | 0 |
| let-go-stays | 0 | 0 |
| scene-turned | 1 | 0 |
| colour-not-filed | 1 | 0 |

### Rolls

| Step | Move | Outcome | Dice | Scripted |
| --- | --- | --- | --- | --- |
| a5 | enter_the_fray | weak_hit | Action: 5 + 2 = 7 \| Challenge: 6, 8 |  |
| a9 | strike | miss | Action: 1 + 2 = 3 \| Challenge: 10, 9 | yes |
| a10 | clash | weak_hit | Action: 1 + 2 = 3 \| Challenge: 1, 4 | yes |
| a12 | take_decisive_action | strong_hit | Progress: 4 \| Challenge: 1, 2 | yes |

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
| a2 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Support Quest (91, 69) | "supporting a quest, which in practice means holding a laminated checklist" |
| a2 | opening | 2 | What the scene's eye rests on | Ancient Apparition (6, 3) | "a pale shape stands behind you, translucent and ancient-looking" |
| a2 | opening | 3 | Where aboard the ship this is | Restroom or showers (Living) (41, 69) | "You are in the ship's shower stall" |

## Refrains — what each session's narrations keep returning to

The words and the phrases that are in a third or more of a session's narrations of play (and at least three), with the longest run of narrations in a row that hold each — and how the narrations end. A name (a word the session never writes without its capital) is listed as one: who a session is about is no refrain. The opening and closing scenes are apart (above), and so are the answers to `@scene` questions — an answer is a camera on what the story holds; how many of them hold each is said beside it. A count to start reading from: what is said in the same words.

### session-1 — 5 narrations

|  | What | In | Longest run | At |
| --- | --- | --- | --- | --- |
| name | ashen | 5 of 5 (100%) | 5 | a3 a5 a9 a11 a12 |
| name | hollow | 5 of 5 (100%) | 5 | a3 a5 a9 a11 a12 |
| name | spire | 5 of 5 (100%) | 5 | a3 a5 a9 a11 a12 |
| word | voice | 5 of 5 (100%) | 5 | a3 a5 a9 a11 a12 |
| name | wake | 5 of 5 (100%) | 5 | a3 a5 a9 a11 a12 |
| word | cutter | 4 of 5 (80%) | 4 | a3 a5 a9 a11 |
| word | guns | 4 of 5 (80%) | 4 | a3 a5 a9 a11 |
| word | point | 4 of 5 (80%) | 4 | a3 a5 a9 a11 |
| word | fire | 3 of 5 (60%) | 3 | a3 a5 a9 |
| word | tracer | 3 of 5 (60%) | 3 | a3 a5 a9 |
| word | comm | 3 of 5 (60%) | 2 | a3 a9 a11 |
| name | kobayashi | 3 of 5 (60%) | 2 | a3 a9 a11 |
| name | hollow spire | 4 of 5 (80%) | 4 | a3 a5 a9 a11 |
| phrase | point guns | 4 of 5 (80%) | 4 | a3 a5 a9 a11 |
| name | ashen wake | 4 of 5 (80%) | 3 | a3 a5 a9 a12 |
| phrase | voice from hollow spire | 3 of 5 (60%) | 3 | a5 a9 a11 |
| phrase | over the comm | 3 of 5 (60%) | 2 | a3 a9 a11 |

Three-letter words in a third or more, counted apart from the rows above: "bow" 4 of 5 (a5 a9 a11 a12).

Endings that leave someone waiting, watching or still: 1 of 5 — a11: …ow Spire goes quiet, then says, "Cutter, I'd like to know whose side you think you're on.".

## Overhaul 2's counts, against run 4

The counts the fourth live run's findings asked the next run for (issue #386 §14). A count with "to read" is a list to start the cold read from.

| Count | This run | Run 4 |
| --- | --- | --- |
| Refrains per narration of play | "voice" in 5 of session-1's 5 (5 running) | session 3: "light" 15 of 17 (12 running) |
| Questions re-set on a let-go subject | 0 (of 0 questions set while play had let one go) | 4 (a65, a69, a73, a85) |
| Scenes a session, and their causes | session-1: 2 (session, 2; fight, 3) — each scene's cause, and its narrations of play | one a session, besides the cutaways |
| Location contradictions a session | 0 to read cold | session 3: a59, a65, a81, a85 |
| Reconciliation sentences | 0 | 3 (a15, a59, a65) |
| Colour told as fact | 0 sentence(s) | session 1's summary's amber light; the fee slip in session 2 (a20, a24, a33) |
| Facts by provenance; tags refused | 9 truth(s) — session-1: player 2, dice 4, narrator 3; tags: 2 truth(s) tagged, 2 kept, 0 refused, 0 not found (and 2 state value(s) tagged) | — |
| Openings against where it stopped | none told where a last session stopped | 2 of 3 contradicted (a20, a89) |
| The ledger's recalls | 0 recalled, 0 lost | 5 recalled, 0 lost |

## Scenes

Each session's scenes in order: why each began (its anchor's cause, and its words) and how many narrations of play it had. A scene turns when its place or its situation changes (overhaul 2 §4).

| Session | Began at | Cause | Why | Narrations of play |
| --- | --- | --- | --- | --- |
| session-1 | a2 | session | the session begins | 2 |
| session-1 | a9 | fight | a fight has begun: The Ashen Wake | 3 |

## Record sizes

Each Session Log page's session record (`sessionRecord`) as JSON, in characters, at the step each session closed and at the run's end.

| When | Page | Characters |
| --- | --- | --- |
| at the end ((after)) | Session 1 | 24023 |

## What each line of play became

A player is never made to name a move: a plain line that sets about one should be rolled, or offered it on a button. Each line the player typed that was not a command or a scene question — how it was read, and whether its beat wanted a move.

| At | Beat | Line | Named | Became | Move | Wanted |
| --- | --- | --- | --- | --- | --- | --- |
| a3 | 2 | The Ashen Wake drops out of the dark off Hollow Spire, so I open fire on her with the Kobayashi IV's point guns before she can close. |  | narrated — **not what was wanted** |  | enter_the_fray |
| a5 | 2 | I fire on her again with the point guns, keeping her in my sights before she can close. |  | rolled | enter_the_fray | enter_the_fray |
| a9 | 3 | I press my advantage and hammer the Ashen Wake's bow with the point guns, driving her off her line. |  | rolled | strike | strike / clash / gain_ground / react_under_fire |
| a10 | 4 | I hit the thrusters hard, swing the Kobayashi IV around her flank, and fire the point guns at her engines. |  | rolled | clash | strike / clash / gain_ground / react_under_fire |

## Friction

13 actions, 4 lines of play, 1 waits, 1 draft card(s).

| What the GM's rules answered | Times |
| --- | --- |
| accepted the proposed move | 4 |

## Speed

| Call kind | Calls | p50 | p95 | Longest |
| --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 1 | 4.1 s | 4.1 s | 4.1 s |
| callReaderAPI>readLine | 4 | 1.4 s | 2.0 s | 2.0 s |
| callNarratorAPI>narratePacedInput | 1 | 4.5 s | 4.5 s | 4.5 s |
| callHaiku>defaultCallDetectionAPI | 5 | 1.2 s | 3.8 s | 3.8 s |
| callHaiku>defaultCallTierAPI | 2 | 0.9 s | 1.2 s | 1.2 s |
| callChronicleAPI>writeChronicleEntry | 5 | 1.1 s | 1.9 s | 1.9 s |
| callNarratorAPI>narrateResolution | 4 | 4.2 s | 4.5 s | 4.5 s |
| callNarratorAPI>getRollingSessionSummary | 1 | 1.3 s | 1.3 s | 1.3 s |
| the AI player | 13 | 2.7 s | 6.8 s | 6.8 s |

A line of play to its reply: p50 8.2 s, p95 14.2 s, longest 14.2 s over 3 lines. Unanswered: a10.

## Prompt length against the action number

| Call kind | Calls | First | Last | Largest | Chars per action |
| --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 1 | 23548 | 23548 | 23548 | 0 |
| callReaderAPI>readLine | 4 | 32398 | 32520 | 33145 | 35.7 |
| callNarratorAPI>narratePacedInput | 1 | 24863 | 24863 | 24863 | 0 |
| callHaiku>defaultCallDetectionAPI | 5 | 10561 | 9287 | 10810 | -64.6 |
| callHaiku>defaultCallTierAPI | 2 | 1498 | 1563 | 1563 | 8.1 |
| callChronicleAPI>writeChronicleEntry | 5 | 4244 | 4206 | 4438 | -2.1 |
| callNarratorAPI>narrateResolution | 4 | 28178 | 30173 | 30173 | 252.2 |
| callNarratorAPI>getRollingSessionSummary | 1 | 4374 | 4374 | 4374 | 0 |
| the AI player | 13 | 6877 | 13234 | 13234 | 523.5 |

## Caching, by call kind

| Call kind | Calls | Prompt tokens | Read from cache | Written | Sent uncached | Cost | Saved |
| --- | --- | --- | --- | --- | --- | --- | --- |
| the AI player | 13 | 64522 | 37584 (58%) | 3132 | 23806 | $0.0943 | $0.0714 |
| callNarratorAPI>narrateResolution | 4 | 41417 | 24037 (58%) | 3762 | 13618 | $0.0626 | $0.0457 |
| callReaderAPI>readLine | 4 | 46305 | 30090 (65%) | 10030 | 6185 | $0.0624 | $0.0572 |
| callNarratorAPI>narrateSessionVignette | 1 | 8372 | 4471 (53%) | 2304 | 1597 | $0.0176 | $0.0085 |
| callNarratorAPI>narratePacedInput | 1 | 8765 | 5496 (63%) | 1015 | 2254 | $0.0143 | $0.0104 |
| callChronicleAPI>writeChronicleEntry | 5 | 7616 | 4716 (62%) | 1179 | 1721 | $0.0107 | $0.0090 |
| callHaiku>defaultCallDetectionAPI | 5 | 18462 | 0 (0%) | 0 | 18462 | $0.0024 | $0.0000 |
| callNarratorAPI>getRollingSessionSummary | 1 | 1609 | 0 (0%) | 0 | 1609 | $0.0003 | $0.0000 |
| callHaiku>defaultCallTierAPI | 2 | 1091 | 0 (0%) | 0 | 1091 | $0.0002 | $0.0000 |
| **All** | 36 | 198159 | 106394 (54%) | 21422 | 70343 | $0.2648 | $0.2022 |

Caches nothing: callHaiku>defaultCallDetectionAPI (18462 tokens over 5 call(s)); callNarratorAPI>getRollingSessionSummary (1609 tokens over 1 call(s)); callHaiku>defaultCallTierAPI (1091 tokens over 2 call(s)).

## Cost

|  | Dollars | Share | Calls |
| --- | --- | --- | --- |
| The module's own calls | $0.1705 | 64% | 23 |
| The AI player | $0.0943 | 36% | 13 |
| **Total** | $0.2648 |  | 36 |

Per action: $0.0204. Per line of play: $0.0662.

## The reading

_To write — the reader's notes: what went right, what went wrong, and why._

