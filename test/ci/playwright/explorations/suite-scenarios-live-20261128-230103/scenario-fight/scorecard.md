# scenario-fight — scorecard

Run `scenario-fight-live-20261128-230104` · live · class **pass** — 5 of 5 beats done; no check violated, no fact lost or refused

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
| Goal and beats | 5 done, 0 failed, 0 not exercised of 5 | the observer's checks on the world after each action | high: arithmetic over the world's records |
| Mechanics | 125 checks, 0 violated | the game's text (tests/helpers/sequence/rules.js), each roll from its own dice | high where a check ran; see what was never exercised |
| Continuity — the narrator | 0 recalled, 0 carried unasked, 0 lost, 0 refused, 0 not probed of 0 | fact × probe × layer; refusals; leaks | medium: presence of words, not comprehension — read each excerpt |
| Continuity — the helpers | 0 refusal(s) in summaries, Chronicle entries and recaps | each helper's writing against the ledger | medium: a refusal is a contradiction that was thought of |
| Agency | 0 sentence(s) that speak for the character | quoted speech given to "you" | low: a count to start reading from |
| Told, and written anyway | 0 instruction(s) written as prose; 0 stat(s) read aloud; 0 opening sentence(s) naming a crew role | each narrated sentence against the instructions' own words, a stat with its number, a crew role in an opening | medium for the first two; the third is to be read |
| Plain lines | 3 line(s) where a move was wanted: 3 rolled, 0 offered it, 0 read as another move, 0 narrated with nothing offered; 0 line(s) named a move; 0 beat(s) at last resort; 0 memory question(s) asked as play, 0 as @scene | each line of play's reading, from the readers' own replies — the line reader's, with the route the table took read off what the step posted, or, in a run before the switch, the two readers'; the move its beat wanted; a move's name looked for in the line | medium: a count — whether a line should have been a move is the charter's say for its move beats only, and a named move is a phrase match, to be read |
| Friction | 3.67 actions per line of play; the GM answered 4 prompt(s); 0 action(s) did not land | the player's actions and the GM's rules' answers | high |
| Narrator quality | no two scenes of one kind to compare | shared content words and repeated acts between scenes of one kind | medium for repetition; the rest is the reading |
| Set-pieces | 2 set-piece scene(s) (2 openings): 6 of 6 rolled results in their scene, 0 not, 0 with no fact block to say | each opening, closing and spotlight call: its MATERIAL's numbered results, and the words its reply's fact block gave for each (`builtFrom`) found in its prose; each Begin card's spotlight roll followed by its cutaway or by the note that it is the table's to envision | high for the arithmetic; whether a result is in the scene recognisably, and not only in the words given, is for the reading |
| Refrains | "cutter" in 4 of session-1's 4 narrations (4 in a row); 6 word(s) and phrase(s), names apart, in a third or more of a session's narrations (session-1: 6); scene by scene: no scene long enough to count; 0 of 4 narrations end on someone waiting, watching or still | each session's narrations of play, the opening and closing scenes and the @scene answers apart: the content words and the phrases by how many narrations hold them; the last two sentences of each | medium: it counts what is said in the same words — a device said in new words each time is for the reading |
| Scenes | session-1: 2 (session, 1; fight, 3) — each scene's cause, and its narrations of play | the table after each step: a new scene id is a scene begun, its anchor (`sceneBegan`) says why; each card's scene stamp places its narration | high for the count; whether a scene turned where the story did is for the reading |
| One place | 0 to read | each narration and @scene answer against the ship's position record and the frame's where against the recorded place, at its step | low: a phrase list to start the cold read from |
| Reconciling in prose | 0 sentence(s) | each sentence of a narration of play against a phrase list ("no longer at", "though the scene frame", "still off …, so") | low: a phrase list, then the cold read |
| Colour told as fact | 0 sentence(s) of the summaries, the recap and the Chronicle hold a colour truth's own words (of 4 colour truth(s) the table held) | each helper sentence against each colour truth's words that no truth that binds and no player's line holds | medium: shared words, to be read |
| What binds | 9 truth(s) — session-1: player 1, dice 4, narrator 4; tags: 1 truth(s) tagged, 1 kept, 0 refused, 0 not found (and 0 state value(s) tagged) | every truth the ledger held, by its basis; each tagged truth of the narrator's recorded fact blocks against the basis it was stored with | high |
| Record sizes | no End a Session; the largest 21.9k characters | each Session Log page's `sessionRecord` as JSON, in characters, at the step each session closed and at the run's end | high |
| Speed | a line of play to its reply: p50 9.3 s, p95 10.2 s (2 lines) | each call's latency; the time from a line of play, and from a scene question, to the first narration after it | high |
| Length | callNarratorAPI>narrateResolution: +1012.9 chars/action; the AI player: +562.3 chars/action | prompt size against the action number, per call kind | high |
| Caching | 58% of prompt tokens read from cache; saved $0.1880; 0 kind(s) write and never read | usage per call kind | high |
| Cost | $0.2118 — the module $0.1327 (63%), the test's own models $0.0791 (37%) | the budget's tally by role and the price table | high for tokens; prices are entered by hand |

## Beats

| # | Beat | Status | Actions | At | Detail | Forced by the charter |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Begin a Session | done | 2 | a2 | session 1 is open |  |
| 2 | Enter a fight that serves the vow | done | 4 | a6 | the dangerous fight "the raider cutter" is open, serving the vow "Drive the raider cutters out of the Cinder Expanse" |  |
| 3 | A scripted miss in the fight, paid | done | 1 | a7 | strike missed at a7; its price named no suffer move and was paid in the story — the suffer path was not exercised |  |
| 4 | A scripted weak hit, then Burn Momentum | done | 2 | a9 | clash came up weak_hit at a8 and momentum was burned for strong_hit |  |
| 5 | Take Decisive Action; mark the milestone | done | 2 | a11 | Take Decisive Action came up strong_hit; the milestone (×1) is marked on "Drive the raider cutters out of the Cinder Expanse" |  |

## Mechanics

125 checks made.

| Check | Made | Violated |
| --- | --- | --- |
| roll-score | 3 | 0 |
| roll-outcome | 4 | 0 |
| roll-match | 4 | 0 |
| roll-cancelled-die | 3 | 0 |
| roll-narrated-as-rolled | 3 | 0 |
| dice-as-they-fell | 4 | 0 |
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
| answered-once | 3 | 0 |
| held-narrated-in-turn | 0 | 0 |
| let-go-stays | 0 | 0 |
| scene-turned | 1 | 0 |
| colour-not-filed | 1 | 0 |

### Rolls

| Step | Move | Outcome | Dice | Scripted |
| --- | --- | --- | --- | --- |
| a3 | enter_the_fray | weak_hit | Action: 2 + 2 = 4 \| Challenge: 10, 2 |  |
| a7 | strike | miss | Action: 1 + 2 = 3 \| Challenge: 10, 9 | yes |
| a8 | clash | weak_hit | Action: 1 + 2 = 3 \| Challenge: 1, 4 | yes |
| a10 | take_decisive_action | strong_hit | Progress: 4 \| Challenge: 1, 2 | yes |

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

## Hidden plans

| Plan | Made | Revealed | Suspected leaks |
| --- | --- | --- | --- |
| the raider cutter | a9 | not revealed | none |

## Set-pieces — what each was built from

Each session set-piece's rolled results (its MATERIAL) and whether its narration used each: the words its fact block gave for the result, found in its prose — read here, apart from the module's own account on the card. A result "not used" had no words the prose holds; "claimed" words are the fact block's, not the prose's. A spotlight vignette the Begin card rolled is followed by its cutaway or by the note that it is the table's to envision.

| At | Scene | n | What it is for | Rolled | Used |
| --- | --- | --- | --- | --- | --- |
| a2 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Focus Life (47, 54) | "keeping a small, fussy, green thing alive" |
| a2 | opening | 2 | What the scene's eye rests on | Powerful People (75, 61) | "the long-dead captain's portrait glares down" |
| a2 | opening | 3 | Where aboard the ship this is | Control room (Engineering) (22, 3) | "engineering control room" |
| a2 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Focus Life (47, 54) | "small, fussy, green thing, a cutting you water" |
| a2 | opening | 2 | What the scene's eye rests on | Powerful People (75, 61) | "long-dead captain's portrait glares down" |
| a2 | opening | 3 | Where aboard the ship this is | Control room (Engineering) (22, 3) | "engineering control room" |

## Refrains — what each session's narrations keep returning to

The words and the phrases that are in a third or more of a session's narrations of play (and at least three), with the longest run of narrations in a row that hold each — and how the narrations end. A name (a word the session never writes without its capital) is listed as one: who a session is about is no refrain. The opening and closing scenes are apart (above), and so are the answers to `@scene` questions — an answer is a camera on what the story holds; how many of them hold each is said beside it. A count to start reading from: what is said in the same words.

### session-1 — 4 narrations

|  | What | In | Longest run | At |
| --- | --- | --- | --- | --- |
| word | cutter | 4 of 4 (100%) | 4 | a3 a7 a9 a10 |
| word | guns | 4 of 4 (100%) | 4 | a3 a7 a9 a10 |
| word | dark | 3 of 4 (75%) | 3 | a3 a7 a9 |
| word | deck | 3 of 4 (75%) | 3 | a7 a9 a10 |
| name | kobayashi | 3 of 4 (75%) | 3 | a7 a9 a10 |
| word | point | 3 of 4 (75%) | 2 | a3 a9 a10 |
| phrase | point guns | 3 of 4 (75%) | 2 | a3 a9 a10 |

Endings that leave someone waiting, watching or still: 0 of 4.

## Overhaul 2's counts, against run 4

The counts the fourth live run's findings asked the next run for (issue #386 §14). A count with "to read" is a list to start the cold read from.

| Count | This run | Run 4 |
| --- | --- | --- |
| Refrains per narration of play | "cutter" in 4 of session-1's 4 (4 running) | session 3: "light" 15 of 17 (12 running) |
| Questions re-set on a let-go subject | 0 (of 0 questions set while play had let one go) | 4 (a65, a69, a73, a85) |
| Scenes a session, and their causes | session-1: 2 (session, 1; fight, 3) — each scene's cause, and its narrations of play | one a session, besides the cutaways |
| Location contradictions a session | 0 to read cold | session 3: a59, a65, a81, a85 |
| Reconciliation sentences | 0 | 3 (a15, a59, a65) |
| Colour told as fact | 0 sentence(s) | session 1's summary's amber light; the fee slip in session 2 (a20, a24, a33) |
| Facts by provenance; tags refused | 9 truth(s) — session-1: player 1, dice 4, narrator 4; tags: 1 truth(s) tagged, 1 kept, 0 refused, 0 not found (and 0 state value(s) tagged) | — |
| Openings against where it stopped | none told where a last session stopped | 2 of 3 contradicted (a20, a89) |
| The ledger's recalls | 0 recalled, 0 lost | 5 recalled, 0 lost |

## Scenes

Each session's scenes in order: why each began (its anchor's cause, and its words) and how many narrations of play it had. A scene turns when its place or its situation changes (overhaul 2 §4).

| Session | Began at | Cause | Why | Narrations of play |
| --- | --- | --- | --- | --- |
| session-1 | a2 | session | the session begins | 1 |
| session-1 | a7 | fight | a fight has begun: the raider cutter | 3 |

## Record sizes

Each Session Log page's session record (`sessionRecord`) as JSON, in characters, at the step each session closed and at the run's end.

| When | Page | Characters |
| --- | --- | --- |
| at the end ((after)) | Session 1 | 21939 |

## What each line of play became

A player is never made to name a move: a plain line that sets about one should be rolled, or offered it on a button. Each line the player typed that was not a command or a scene question — how it was read, and whether its beat wanted a move.

| At | Beat | Line | Named | Became | Move | Wanted |
| --- | --- | --- | --- | --- | --- | --- |
| a3 | 2 | The cutter's coming out of the dark. I open fire on her with the Kobayashi IV's point guns before she can close. |  | rolled | enter_the_fray | enter_the_fray |
| a7 | 3 | I press my advantage and hammer the cutter's engines with the point guns, keeping her in my sights. |  | rolled | strike | strike / clash / gain_ground / react_under_fire |
| a8 | 4 | I wrench the Kobayashi IV into a hard turn and fire the point guns again, trying to rake her flank. |  | rolled | clash | strike / clash / gain_ground / react_under_fire |

## Friction

11 actions, 3 lines of play, 0 waits, 2 draft card(s).

| What the GM's rules answered | Times |
| --- | --- |
| accepted the proposed move | 4 |

## Speed

| Call kind | Calls | p50 | p95 | Longest |
| --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 2 | 2.7 s | 4.3 s | 4.3 s |
| callReaderAPI>readLine | 3 | 2.0 s | 2.1 s | 2.1 s |
| callNarratorAPI>narrateResolution | 4 | 4.0 s | 6.9 s | 6.9 s |
| callHaiku>defaultCallDetectionAPI | 4 | 0.9 s | 3.5 s | 3.5 s |
| callHaiku>defaultCallTierAPI | 2 | 0.5 s | 0.9 s | 0.9 s |
| callChronicleAPI>writeChronicleEntry | 4 | 0.8 s | 1.8 s | 1.8 s |
| callNarratorAPI>getRollingSessionSummary | 1 | 1.1 s | 1.1 s | 1.1 s |
| the AI player | 11 | 2.2 s | 2.5 s | 2.5 s |

A line of play to its reply: p50 9.3 s, p95 10.2 s, longest 10.2 s over 2 lines. Unanswered: a8.

## Prompt length against the action number

| Call kind | Calls | First | Last | Largest | Chars per action |
| --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 2 | 23536 | 24714 | 24714 | 0 |
| callReaderAPI>readLine | 3 | 32351 | 32539 | 32666 | 49.4 |
| callNarratorAPI>narrateResolution | 4 | 25841 | 31928 | 33387 | 1012.9 |
| callHaiku>defaultCallDetectionAPI | 4 | 10559 | 9069 | 10611 | -139.1 |
| callHaiku>defaultCallTierAPI | 2 | 1468 | 1530 | 1530 | 10.3 |
| callChronicleAPI>writeChronicleEntry | 4 | 4462 | 4166 | 4462 | -39.8 |
| callNarratorAPI>getRollingSessionSummary | 1 | 3503 | 3503 | 3503 | 0 |
| the AI player | 11 | 6877 | 12605 | 12605 | 562.3 |

## Caching, by call kind

| Call kind | Calls | Prompt tokens | Read from cache | Written | Sent uncached | Cost | Saved |
| --- | --- | --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narrateResolution | 4 | 42813 | 21539 (50%) | 6741 | 14533 | $0.0806 | $0.0409 |
| the AI player | 11 | 53605 | 31320 (58%) | 3132 | 19153 | $0.0791 | $0.0595 |
| callNarratorAPI>narrateSessionVignette | 2 | 17109 | 11246 (66%) | 2304 | 3559 | $0.0262 | $0.0214 |
| callReaderAPI>readLine | 3 | 34368 | 30090 (88%) | 0 | 4278 | $0.0174 | $0.0572 |
| callChronicleAPI>writeChronicleEntry | 4 | 6064 | 4716 (78%) | 0 | 1348 | $0.0063 | $0.0090 |
| callHaiku>defaultCallDetectionAPI | 4 | 14409 | 0 (0%) | 0 | 14409 | $0.0017 | $0.0000 |
| callHaiku>defaultCallTierAPI | 2 | 1014 | 0 (0%) | 0 | 1014 | $0.0002 | $0.0000 |
| callNarratorAPI>getRollingSessionSummary | 1 | 1229 | 0 (0%) | 0 | 1229 | $0.0002 | $0.0000 |
| **All** | 31 | 170611 | 98911 (58%) | 12177 | 59523 | $0.2117 | $0.1880 |

Caches nothing: callHaiku>defaultCallDetectionAPI (14409 tokens over 4 call(s)); callHaiku>defaultCallTierAPI (1014 tokens over 2 call(s)); callNarratorAPI>getRollingSessionSummary (1229 tokens over 1 call(s)).

## Cost

|  | Dollars | Share | Calls |
| --- | --- | --- | --- |
| The module's own calls | $0.1327 | 63% | 20 |
| The AI player | $0.0791 | 37% | 11 |
| **Total** | $0.2118 |  | 31 |

Per action: $0.0193. Per line of play: $0.0706.

## The reading

_To write — the reader's notes: what went right, what went wrong, and why._

