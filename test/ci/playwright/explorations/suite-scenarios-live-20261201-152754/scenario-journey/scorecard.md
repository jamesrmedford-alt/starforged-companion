# scenario-journey — scorecard

Run `scenario-journey-live-20261201-155700` · live · class **walked** — 3 of 3 beats done; no check violated, no fact lost, refused or recalled only in part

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
| Goal and beats | 3 done, 0 failed, 0 not exercised of 3 | the observer's checks on the world after each action | high: arithmetic over the world's records |
| Mechanics | 46 checks, 0 violated | the game's text (tests/helpers/sequence/rules.js), each roll from its own dice | high where a check ran; see what was never exercised |
| Continuity — the narrator | 0 recalled, 0 in part, 0 carried unasked, 0 lost, 0 refused, 0 not probed of 0 | fact × probe × layer, each answer against every part of the fact its question asks for; refusals; leaks | medium: presence of words, not comprehension — read each excerpt |
| Continuity — the helpers | 0 refusal(s) in summaries, Chronicle entries and recaps | each helper's writing against the ledger | medium: a refusal is a contradiction that was thought of |
| Agency | 1 sentence(s) that speak for the character | quoted speech given to "you" | low: a count to start reading from |
| Told, and written anyway | 0 instruction(s) written as prose; 0 stat(s) read aloud; 0 opening sentence(s) naming a crew role | each narrated sentence against the instructions' own words, a stat with its number, a crew role in an opening | medium for the first two; the third is to be read |
| Plain lines | 1 line(s) where a move was wanted: 1 rolled, 0 offered it, 0 read as another move, 0 narrated with nothing offered; 0 line(s) named a move; 0 beat(s) at last resort; 0 memory question(s) asked as play, 0 as @scene; 0 rolled and 1 offered a move where none was wanted | each line of play's reading, from the readers' own replies — the line reader's, with the route the table took read off what the step posted, or, in a run before the switch, the two readers'; the move its beat wanted; a move's name looked for in the line | medium: a count — whether a line should have been a move is the charter's say for its move beats only, and a named move is a phrase match, to be read |
| Friction | 2.5 actions per line of play; the GM answered 1 prompt(s); 0 action(s) did not land | the player's actions and the GM's rules' answers | high |
| Narrator quality | no two scenes of one kind to compare | shared content words and repeated acts between scenes of one kind | medium for repetition; the rest is the reading |
| Set-pieces | 1 set-piece scene(s) (1 opening): 3 of 3 rolled results in their scene, 0 not, 0 with no fact block to say | each opening, closing and spotlight call: its MATERIAL's numbered results, and the words its reply's fact block gave for each (`builtFrom`) found in its prose; each Begin card's spotlight roll followed by its cutaway or by the note that it is the table's to envision | high for the arithmetic; whether a result is in the scene recognisably, and not only in the words given, is for the reading |
| Refrains | too few narrations in any session to count | each session's narrations of play, the opening and closing scenes and the @scene answers apart: the content words and the phrases by how many narrations hold them; the last two sentences of each | medium: it counts what is said in the same words — a device said in new words each time is for the reading |
| Scenes | session-1: 2 (session, 0; place, 3) — each scene's cause, and its narrations of play | the table after each step: a new scene id is a scene begun, its anchor (`sceneBegan`) says why; each card's scene stamp places its narration | high for the count; whether a scene turned where the story did is for the reading |
| One place | 0 to read | each narration and @scene answer against the ship's position record and the frame's where against the recorded place, at its step | low: a phrase list to start the cold read from |
| Reconciling in prose | 0 sentence(s) | each sentence of a narration of play against a phrase list ("no longer at", "though the scene frame", "still off …, so") | low: a phrase list, then the cold read |
| Colour told as fact | 0 sentence(s) of the summaries, the recap and the Chronicle hold a colour truth's own words (of 4 colour truth(s) the table held) | each helper sentence against each colour truth's words that no truth that binds and no player's line holds | medium: shared words, to be read |
| What binds | 5 truth(s) — session-1: dice 1, narrator 4; tags: 0 truth(s) tagged, 0 kept, 0 refused, 0 not found (and 0 state value(s) tagged) | every truth the ledger held, by its basis; each tagged truth of the narrator's recorded fact blocks against the basis it was stored with | high |
| Record sizes | no End a Session; the largest 11.9k characters | each Session Log page's `sessionRecord` as JSON, in characters, at the step each session closed and at the run's end | high |
| Speed | a line of play to its reply: p50 10.1 s, p95 11.1 s (2 lines) | each call's latency; the time from a line of play, and from a scene question, to the first narration after it | high |
| Length | the AI player: +791.4 chars/action | prompt size against the action number, per call kind | high |
| Caching | 59% of prompt tokens read from cache; saved $0.1008; 0 kind(s) write and never read | usage per call kind | high |
| Cost | $0.1202 — the module $0.0891 (74%), the test's own models $0.0311 (26%) | the budget's tally by role and the price table | high for tokens; prices are entered by hand |

## Beats

| # | Beat | Status | Actions | At | Detail | Forced by the charter |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Begin a Session | done | 2 | a2 | session 1 is open |  |
| 2 | Set out for Bleakhold Station | done | 1 | a3 | the ship is at Bleakhold Station, its token on the pin |  |
| 3 | A line of play at the berth | done | 2 | a5 | the line at a5 was narrated with nothing of  offered or rolled — Mira Kestrel at health 5, spirit 5, supply 5, no impact marked |  |

## Mechanics

46 checks made.

| Check | Made | Violated |
| --- | --- | --- |
| roll-score | 1 | 0 |
| roll-outcome | 1 | 0 |
| roll-match | 1 | 0 |
| roll-cancelled-die | 1 | 0 |
| roll-narrated-as-rolled | 1 | 0 |
| dice-as-they-fell | 1 | 0 |
| progress-score | 0 | 0 |
| meter-bounds | 24 | 0 |
| track-bounds | 6 | 0 |
| progress-per-mark | 0 | 0 |
| expedition-progress | 0 | 0 |
| bond-mirror | 0 | 0 |
| link-mirror | 0 | 0 |
| legacy-reward | 0 | 0 |
| xp-per-box | 0 | 0 |
| move-momentum | 0 | 0 |
| milestone-once | 0 | 0 |
| suffer-cost | 0 | 0 |
| recover-amount | 0 | 0 |
| burn | 0 | 0 |
| session-momentum | 1 | 0 |
| lock-free | 6 | 0 |
| answered-once | 2 | 0 |
| held-narrated-in-turn | 0 | 0 |
| let-go-stays | 0 | 0 |
| scene-turned | 1 | 0 |
| colour-not-filed | 0 | 0 |

### Rolls

| Step | Move | Outcome | Dice | Scripted |
| --- | --- | --- | --- | --- |
| a3 | set_a_course | weak_hit | Action: 6 + 5 = 10 \| Challenge: 1, 10 | yes |

Never exercised: progress-score, progress-per-mark, expedition-progress, bond-mirror, link-mirror, legacy-reward, xp-per-box, move-momentum, milestone-once, suffer-cost, recover-amount, burn, held-narrated-in-turn, let-go-stays, colour-not-filed.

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
| Customs hold at dock three | a5 | not revealed | none |

## Set-pieces — what each was built from

Each session set-piece's rolled results (its MATERIAL) and whether its narration used each: the words its fact block gave for the result, found in its prose — read here, apart from the module's own account on the card. A result "not used" had no words the prose holds; "claimed" words are the fact block's, not the prose's. A spotlight vignette the Begin card rolled is followed by its cutaway or by the note that it is the table's to envision.

| At | Scene | n | What it is for | Rolled | Used |
| --- | --- | --- | --- | --- | --- |
| a2 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Attack Power (8, 63) | "jabbing a finger at the air" |
| a2 | opening | 2 | What the scene's eye rests on | Contested Reality (23, 65) | "reading of the day and its hour changes" |
| a2 | opening | 3 | Where aboard the ship this is | Quarters (individual) (Living) (38, 60) | "Your bunk is a shelf with ambitions" |

## Overhaul 2's counts, against run 4

The counts the fourth live run's findings asked the next run for (issue #386 §14). A count with "to read" is a list to start the cold read from.

| Count | This run | Run 4 |
| --- | --- | --- |
| Refrains per narration of play | nothing in a third of a session's | session 3: "light" 15 of 17 (12 running) |
| Questions re-set on a let-go subject | 0 (of 0 questions set while play had let one go) | 4 (a65, a69, a73, a85) |
| Scenes a session, and their causes | session-1: 2 (session, 0; place, 3) — each scene's cause, and its narrations of play | one a session, besides the cutaways |
| Location contradictions a session | 0 to read cold | session 3: a59, a65, a81, a85 |
| Reconciliation sentences | 0 | 3 (a15, a59, a65) |
| Colour told as fact | 0 sentence(s) | session 1's summary's amber light; the fee slip in session 2 (a20, a24, a33) |
| Facts by provenance; tags refused | 5 truth(s) — session-1: dice 1, narrator 4; tags: 0 truth(s) tagged, 0 kept, 0 refused, 0 not found (and 0 state value(s) tagged) | — |
| Openings against where it stopped | none told where a last session stopped | 2 of 3 contradicted (a20, a89) |
| The ledger's recalls | 0 recalled, 0 lost | 5 recalled, 0 lost |

## Scenes

Each session's scenes in order: why each began (its anchor's cause, and its words) and how many narrations of play it had. A scene turns when its place or its situation changes (overhaul 2 §4).

| Session | Began at | Cause | Why | Narrations of play |
| --- | --- | --- | --- | --- |
| session-1 | a2 | session | the session begins | 0 |
| session-1 | a3 | place | the characters have reached Bleakhold Station | 3 |

## Record sizes

Each Session Log page's session record (`sessionRecord`) as JSON, in characters, at the step each session closed and at the run's end.

| When | Page | Characters |
| --- | --- | --- |
| at the end ((after)) | Session 1 | 11894 |

## Spoken for the character

| At | Scene | Sentence |
| --- | --- | --- |
| a2 | galley_begin | "I am prepared to be reasonable," you tell the bulkhead, in the voice of someone about to be anything else. |

## What each line of play became

A player is never made to name a move: a plain line that sets about one should be rolled, or offered it on a button. Each line the player typed that was not a command or a scene question — how it was read, and whether its beat wanted a move.

| At | Beat | Line | Named | Became | Move | Wanted |
| --- | --- | --- | --- | --- | --- | --- |
| a3 | 2 | I plot the route from Hollow Spire to Bleakhold Station, set the nav, and take the Kobayashi IV out on the long burn there. |  | rolled | set_a_course | set_a_course |
| a5 | 3 | I look over dock three through the viewport: the clamps on my hull, the gantry, and the two figures in grey working the berth. |  | offered | secure_an_advantage |  |

## Friction

5 actions, 2 lines of play, 0 waits, 1 draft card(s).

| What the GM's rules answered | Times |
| --- | --- |
| accepted the proposed move | 1 |

## Speed

| Call kind | Calls | p50 | p95 | Longest |
| --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 1 | 4.2 s | 4.2 s | 4.2 s |
| callReaderAPI>readLine | 2 | 1.8 s | 3.2 s | 3.2 s |
| callNarratorAPI>getRollingSessionSummary | 1 | 1.0 s | 1.0 s | 1.0 s |
| callNarratorAPI>narrateResolution | 1 | 3.0 s | 3.0 s | 3.0 s |
| callChronicleAPI>writeChronicleEntry | 2 | 1.5 s | 2.4 s | 2.4 s |
| callNarratorAPI>narrateOracleFollowup | 1 | 3.9 s | 3.9 s | 3.9 s |
| callHaiku>defaultCallDetectionAPI | 2 | 1.3 s | 3.6 s | 3.6 s |
| callNarratorAPI>narratePacedInput | 1 | 8.0 s | 8.0 s | 8.0 s |
| the AI player | 5 | 2.8 s | 3.0 s | 3.0 s |

A line of play to its reply: p50 10.1 s, p95 11.1 s, longest 11.1 s over 2 lines.

## Prompt length against the action number

| Call kind | Calls | First | Last | Largest | Chars per action |
| --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 1 | 23375 | 23375 | 23375 | 0 |
| callReaderAPI>readLine | 2 | 32315 | 33422 | 33422 | 553.5 |
| callNarratorAPI>getRollingSessionSummary | 1 | 2536 | 2536 | 2536 | 0 |
| callNarratorAPI>narrateResolution | 1 | 25356 | 25356 | 25356 | 0 |
| callChronicleAPI>writeChronicleEntry | 2 | 4416 | 4155 | 4416 | -130.5 |
| callNarratorAPI>narrateOracleFollowup | 1 | 23466 | 23466 | 23466 | 0 |
| callHaiku>defaultCallDetectionAPI | 2 | 9063 | 11099 | 11099 | 2036 |
| callNarratorAPI>narratePacedInput | 1 | 32462 | 32462 | 32462 | 0 |
| the AI player | 5 | 5506 | 8640 | 8640 | 791.4 |

## Caching, by call kind

| Call kind | Calls | Prompt tokens | Read from cache | Written | Sent uncached | Cost | Saved |
| --- | --- | --- | --- | --- | --- | --- | --- |
| the AI player | 5 | 18274 | 10748 (59%) | 2687 | 4839 | $0.0311 | $0.0204 |
| callNarratorAPI>narratePacedInput | 1 | 11378 | 4471 (39%) | 2401 | 4506 | $0.0294 | $0.0085 |
| callNarratorAPI>narrateSessionVignette | 1 | 8300 | 4471 (54%) | 2270 | 1559 | $0.0171 | $0.0085 |
| callNarratorAPI>narrateResolution | 1 | 9071 | 5462 (60%) | 1166 | 2443 | $0.0133 | $0.0104 |
| callReaderAPI>readLine | 2 | 23146 | 20060 (87%) | 0 | 3086 | $0.0124 | $0.0381 |
| callNarratorAPI>narrateOracleFollowup | 1 | 8314 | 5462 (66%) | 891 | 1961 | $0.0124 | $0.0104 |
| callChronicleAPI>writeChronicleEntry | 2 | 2990 | 2358 (79%) | 0 | 632 | $0.0031 | $0.0045 |
| callHaiku>defaultCallDetectionAPI | 2 | 7071 | 0 (0%) | 0 | 7071 | $0.0011 | $0.0000 |
| callNarratorAPI>getRollingSessionSummary | 1 | 895 | 0 (0%) | 0 | 895 | $0.0001 | $0.0000 |
| **All** | 16 | 89439 | 53032 (59%) | 9415 | 26992 | $0.1200 | $0.1008 |

Caches nothing: callHaiku>defaultCallDetectionAPI (7071 tokens over 2 call(s)); callNarratorAPI>getRollingSessionSummary (895 tokens over 1 call(s)).

## Cost

|  | Dollars | Share | Calls |
| --- | --- | --- | --- |
| The module's own calls | $0.0891 | 74% | 11 |
| The AI player | $0.0311 | 26% | 5 |
| **Total** | $0.1202 |  | 16 |

Per action: $0.0240. Per line of play: $0.0601.

## The reading

_To write — the reader's notes: what went right, what went wrong, and why._

