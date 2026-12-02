# scenario-break — scorecard

Run `scenario-break-live-20261201-155418` · live · class **walked** — 5 of 5 beats done; no check violated, no fact lost, refused or recalled only in part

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
| Mechanics | 59 checks, 0 violated | the game's text (tests/helpers/sequence/rules.js), each roll from its own dice | high where a check ran; see what was never exercised |
| Continuity — the narrator | 0 recalled, 0 in part, 0 carried unasked, 0 lost, 0 refused, 0 not probed of 0 | fact × probe × layer, each answer against every part of the fact its question asks for; refusals; leaks | medium: presence of words, not comprehension — read each excerpt |
| Continuity — the helpers | 0 refusal(s) in summaries, Chronicle entries and recaps | each helper's writing against the ledger | medium: a refusal is a contradiction that was thought of |
| Agency | 0 sentence(s) that speak for the character | quoted speech given to "you" | low: a count to start reading from |
| Told, and written anyway | 0 instruction(s) written as prose; 0 stat(s) read aloud; 1 opening sentence(s) naming a crew role | each narrated sentence against the instructions' own words, a stat with its number, a crew role in an opening | medium for the first two; the third is to be read |
| Plain lines | 0 line(s) where a move was wanted: 0 rolled, 0 offered it, 0 read as another move, 0 narrated with nothing offered; 0 line(s) named a move; 0 beat(s) at last resort; 0 memory question(s) asked as play, 0 as @scene | each line of play's reading, from the readers' own replies — the line reader's, with the route the table took read off what the step posted, or, in a run before the switch, the two readers'; the move its beat wanted; a move's name looked for in the line | medium: a count — whether a line should have been a move is the charter's say for its move beats only, and a named move is a phrase match, to be read |
| Friction | 8 actions per line of play; the GM answered 0 prompt(s); 0 action(s) did not land | the player's actions and the GM's rules' answers | high |
| Narrator quality | repetition by content: 12% of a8's content words were in a2; 0 repeated who-is-doing-what | shared content words and repeated acts between scenes of one kind | medium for repetition; the rest is the reading |
| Set-pieces | 4 set-piece scene(s) (2 openings, 1 closing, 1 spotlight): 12 of 12 rolled results in their scene, 0 not, 0 with no fact block to say; 1 took the second result; spotlight vignettes rolled: 1 — 1 told, 0 left to envision, 0 the table's from the start, 0 missing | each opening, closing and spotlight call: its MATERIAL's numbered results, and the words its reply's fact block gave for each (`builtFrom`) found in its prose; each Begin card's spotlight roll followed by its cutaway or by the note that it is the table's to envision | high for the arithmetic; whether a result is in the scene recognisably, and not only in the words given, is for the reading |
| Refrains | too few narrations in any session to count | each session's narrations of play, the opening and closing scenes and the @scene answers apart: the content words and the phrases by how many narrations hold them; the last two sentences of each | medium: it counts what is said in the same words — a device said in new words each time is for the reading |
| Scenes | session-1: 1 (session, 2) · session-2: 1 (session, 0) — each scene's cause, and its narrations of play | the table after each step: a new scene id is a scene begun, its anchor (`sceneBegan`) says why; each card's scene stamp places its narration | high for the count; whether a scene turned where the story did is for the reading |
| One place | 1 to read — session-1: 1 (a3) | each narration and @scene answer against the ship's position record and the frame's where against the recorded place, at its step | low: a phrase list to start the cold read from |
| Reconciling in prose | 0 sentence(s) | each sentence of a narration of play against a phrase list ("no longer at", "though the scene frame", "still off …, so") | low: a phrase list, then the cold read |
| Colour told as fact | 1 sentence(s) of the summaries, the recap and the Chronicle hold a colour truth's own words (of 1 colour truth(s) the table held) | each helper sentence against each colour truth's words that no truth that binds and no player's line holds | medium: shared words, to be read |
| What binds | 2 truth(s) — session-1: dice 1, narrator 1; tags: 0 truth(s) tagged, 0 kept, 0 refused, 0 not found (and 0 state value(s) tagged) | every truth the ledger held, by its basis; each tagged truth of the narrator's recorded fact blocks against the basis it was stored with | high |
| Openings | 1 opening(s) told where the last session stopped — 1 by its record — each to read cold against its WHERE block (below) | each opening's call: its WHERE block, and the opening the table read | the reading's |
| Recap — what it rests on | 2 recap(s), 14 sentence(s), 18 citation(s): every cited id a line of its source | each sentence of each campaign recap the table held, beside the lines of its source it cites: the cache's ids (`campaignRecapCache.cites`) against the recap's recorded request | high for the ids; whether a sentence says only what its lines say is for the reading |
| Record sizes | after End 1 (a6): Session 1 10.2k; the largest 10.2k characters | each Session Log page's `sessionRecord` as JSON, in characters, at the step each session closed and at the run's end | high |
| Speed | a line of play to its reply: p50 7.6 s, p95 7.6 s (1 lines) | each call's latency; the time from a line of play, and from a scene question, to the first narration after it | high |
| Length | the AI player: +573.5 chars/action; callNarratorAPI>narrateSessionVignette: +364.5 chars/action | prompt size against the action number, per call kind | high |
| Caching | 51% of prompt tokens read from cache; saved $0.1129; 0 kind(s) write and never read | usage per call kind | high |
| Cost | $0.1786 — the module $0.1300 (73%), the test's own models $0.0486 (27%) | the budget's tally by role and the price table | high for tokens; prices are entered by hand |

## Beats

| # | Beat | Status | Actions | At | Detail | Forced by the charter |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Begin a Session | done | 2 | a2 | session 1 is open |  |
| 2 | Ask the customs clerk | done | 1 | a3 | the line at a3 was narrated with nothing of  offered or rolled — Mira Kestrel at health 5, spirit 5, supply 5, no impact marked |  |
| 3 | Ask the oracle | done | 1 | a4 | the oracle answered YES |  |
| 4 | End the session | done | 2 | a6 | session 1 is closed |  |
| 5 | Begin the next session, where the last one stopped | done | 2 | a8 | session 2 is open |  |

## Mechanics

59 checks made.

| Check | Made | Violated |
| --- | --- | --- |
| roll-score | 0 | 0 |
| roll-outcome | 0 | 0 |
| roll-match | 0 | 0 |
| roll-cancelled-die | 0 | 0 |
| roll-narrated-as-rolled | 0 | 0 |
| dice-as-they-fell | 0 | 0 |
| progress-score | 0 | 0 |
| meter-bounds | 36 | 0 |
| track-bounds | 9 | 0 |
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
| session-momentum | 3 | 0 |
| lock-free | 9 | 0 |
| answered-once | 1 | 0 |
| held-narrated-in-turn | 0 | 0 |
| let-go-stays | 0 | 0 |
| scene-turned | 0 | 0 |
| colour-not-filed | 1 | 0 |

Never exercised: roll-score, roll-outcome, roll-match, roll-cancelled-die, roll-narrated-as-rolled, dice-as-they-fell, progress-score, progress-per-mark, expedition-progress, bond-mirror, link-mirror, legacy-reward, xp-per-box, move-momentum, milestone-once, suffer-cost, recover-amount, burn, held-narrated-in-turn, let-go-stays, scene-turned.

## The fact ledger

| Fact | Kind | Planted | Verdict | Layer | Refusals |
| --- | --- | --- | --- | --- | --- |

### Probes

| Fact | Probe | At | Distance | Stored | In the prompt | In the answer | Counted | Answer |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |

### What the helpers kept

| Fact | Helper | At | Holds it | Text |
| --- | --- | --- | --- | --- |

## Repetition by content — galley_begin

| Earlier | Later | Content words shared | Who is doing what, again |
| --- | --- | --- | --- |
| a2 | a8 | 6 of 49 (12%) |  |

## Set-pieces — what each was built from

Each session set-piece's rolled results (its MATERIAL) and whether its narration used each: the words its fact block gave for the result, found in its prose — read here, apart from the module's own account on the card. A result "not used" had no words the prose holds; "claimed" words are the fact block's, not the prose's. A spotlight vignette the Begin card rolled is followed by its cutaway or by the note that it is the table's to envision.

| At | Scene | n | What it is for | Rolled | Used |
| --- | --- | --- | --- | --- | --- |
| a2 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Preserve Authority (70, 4) | "drafting a duty roster for a crew of one" |
| a2 | opening | 2 | What the scene's eye rests on | Sacred Obstacle (84, 56) | "pale wreck of a shrine drifts past" |
| a2 | opening | 3 | Where aboard the ship this is | Observation lounge (Living) (37, 48) | "observation lounge with the shutters open" |
| a6 | closing | 1 | Where it shows | Bleakhold Station | "the community bar on Bleakhold Station" |
| a6 | closing | 2 | Where in Bleakhold Station | Bar or club (Community) (1, 4) | "Down in the community bar" |
| a6 | closing | 3 | What someone there is busy with | Control Balance (25, 5) | "adjusting the old balance scale" |
| a6 | closing | 4 | One thing there | Ensnaring Mechanism (37, 52) | "rusted trap-spring from some forgotten engine" |
| a8 | spotlight | 1 | What the vignette shows | External factors create new danger, urgency, or importance for a quest (42) | "someone is going to notice the knocking" |
| a8 | spotlight | 2 | What happens | Reveal Deception (81, 22) | "every entry in the cargo column has been altered" |
| a8 | spotlight | 3 | What it looks like | Grim People (49, 61) | "grim-faced man in a quartermaster's coat" |
| a8 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Strengthen Law (89, 52) | "appointed yourself to the post, drawn up the rules" |
| a8 | opening | 2 | What the scene's eye rests on | Confined Being (20, 10) | "small figure sits cross-legged and perfectly still" (the second) |

| At | Spotlight vignette rolled | What followed |
| --- | --- | --- |
| a8 | External factors create new danger, urgency, or importance for a quest | its cutaway at a8 (rolled 42) |

## Overhaul 2's counts, against run 4

The counts the fourth live run's findings asked the next run for (issue #386 §14). A count with "to read" is a list to start the cold read from.

| Count | This run | Run 4 |
| --- | --- | --- |
| Refrains per narration of play | nothing in a third of a session's | session 3: "light" 15 of 17 (12 running) |
| Questions re-set on a let-go subject | 0 (of 0 questions set while play had let one go) | 4 (a65, a69, a73, a85) |
| Scenes a session, and their causes | session-1: 1 (session, 2) · session-2: 1 (session, 0) — each scene's cause, and its narrations of play | one a session, besides the cutaways |
| Location contradictions a session | 1 to read cold (session-1: 1) | session 3: a59, a65, a81, a85 |
| Reconciliation sentences | 0 | 3 (a15, a59, a65) |
| Colour told as fact | 1 sentence(s) | session 1's summary's amber light; the fee slip in session 2 (a20, a24, a33) |
| Facts by provenance; tags refused | 2 truth(s) — session-1: dice 1, narrator 1; tags: 0 truth(s) tagged, 0 kept, 0 refused, 0 not found (and 0 state value(s) tagged) | — |
| Openings against where it stopped | 1 opening(s), 1 by the record — the cold read, below | 2 of 3 contradicted (a20, a89) |
| The ledger's recalls | 0 recalled, 0 lost | 5 recalled, 0 lost |

## Scenes

Each session's scenes in order: why each began (its anchor's cause, and its words) and how many narrations of play it had. A scene turns when its place or its situation changes (overhaul 2 §4).

| Session | Began at | Cause | Why | Narrations of play |
| --- | --- | --- | --- | --- |
| session-1 | a2 | session | the session begins | 2 |
| session-2 | a8 | session | the session begins | 0 |

## One place — what to read cold

Each narration or @scene answer whose prose says where the ship is against her record at its step, and each frame that names another recorded place with no line naming it. A docked cutter beside her is no contradiction: read each.

| At | What | It says | The record |
| --- | --- | --- | --- |
| a3 | a narration has her docked | and no one else at the hatch. "Cutter?" he says. "Nothing's docked from a cutter today." He turns the slate toward you, a mani | Kobayashi IV near Hollow Spire (Cinder Expanse) |

## Colour told as fact — each to be read

| Where | Sentence | The colour truth | Its words |
| --- | --- | --- | --- |
| the summary of xx4dx5uFFTRALecw | The clerk said nothing had docked from a cutter that day, and turned his slate to show a manifest entry for the cutter struck through in grease pencil, noting it never cleared the lane. | says no one docked from a cutter today; a manifest entry is struck through in grease pencil | docked, manifest, entry, struck, grease, pencil |

## Openings against where the last session stopped — read each cold

### At a8 — by the record

> WHERE THE LAST SESSION STOPPED — session 1's record, the table's facts:
> Place: Hollow Spire — Kobayashi IV near Hollow Spire (Cinder Expanse).
> Where they were at the end: the customs hatch at Hollow Spire.
> With them at the end: the customs clerk (he/him).
> What binds: cutter — someone is still alive aboard the drifting cutter; faint knocking can be heard over the hatch speaker — the oracle's YES to "Is anyone left alive aboard the cutter?" (the dice).
> Still open: did anyone come off the drifting cutter (the player's)

The opening: Beside the open hatch you are filling in a patrol schedule on a scrap of paper, and the only patrol it covers is the ten steps from the hatch to the customs desk and back. You have appointed yourself to the post, drawn up the rules of the post, and written the penalties for abandoning it, which you will also be the one to enforce. The customs clerk watches over the rim of his slate, the way a man watches someone else's trouble. Past his shoulder, in a gap between crates, a small figure sits cross-legged and perfectly still, a wafer-thin ancestor carved in the colour of old bone. It has the patient look of something that has outlasted every inspector before you. You countersign the schedule a

## The recap, sentence by sentence — what each rests on

Each campaign recap the table held, each sentence beside the lines of its source it cites (the cache's `cites` against the recap's recorded request): the record's beats (`[s2-5]`), where things stood (`[now-1]`), a player's own note (`[note-1]`), a session from before the record (`[old-1]`). Read each sentence against its lines: what it says beyond them is the narrator's own. A cited id that is no line of the source fails.

### At a6 — made from the request at a6

| ¶ | Sentence | Cites | What the cited lines say |
| --- | --- | --- | --- |
| 1 | The record so far holds a single session, and it opens at Hollow Spire. | [s1-2] | [s1-2] at Hollow Spire — Mira Kestrel — the player wrote “I step up to the customs clerk at the hatch. "Did anyone come off the drifting cutter?"” |
| 1 | There you went up to the customs clerk at the hatch and asked whether anyone had come off the drifting cutter. | [s1-2] | [s1-2] at Hollow Spire — Mira Kestrel — the player wrote “I step up to the customs clerk at the hatch. "Did anyone come off the drifting cutter?"” |
| 2 | You then put it to the oracle: is anyone left alive aboard the cutter? | [s1-3] | [s1-3] At the table — asked the oracle (Ask the Oracle (50/50)) “Is anyone left alive aboard the cutter?”: YES |
| 2 | The answer was yes, and it was not a quiet one: someone is still alive aboard the drifting cutter, and faint knocking can be heard over the hatch speaker. | [s1-3] [s1-4] | [s1-3] At the table — asked the oracle (Ask the Oracle (50/50)) “Is anyone left alive aboard the cutter?”: YES · [s1-4] established (the dice): cutter — someone is still alive aboard the drifting cutter; faint knocking can be heard over the hatch speaker — the oracle's YES to "Is anyone left alive aboard the cutter?" |
| 3 | You have sworn a vow to find the lost colony ship Verity's Hope, and it is an epic one. | [now-2] | [now-2] The vow “Find the lost colony ship Verity's Hope” (epic) — 0 of 10 boxes marked; held by Mira Kestrel. |
| 3 | No progress on it has been marked yet. | [now-2] | [now-2] The vow “Find the lost colony ship Verity's Hope” (epic) — 0 of 10 boxes marked; held by Mira Kestrel. |
| 4 | As play stopped, you stand at Hollow Spire, your health, spirit and supply all holding steady and your momentum modest. | [now-1] [now-3] | [now-1] Mira Kestrel — health 5, spirit 5, supply 5, momentum 2. · [now-3] The current place: Hollow Spire. |

### At a8 — made from the request at a8

| ¶ | Sentence | Cites | What the cited lines say |
| --- | --- | --- | --- |
| 1 | The record so far is one session, and it opens at Hollow Spire. | [s1-2] [now-3] | [s1-2] at Hollow Spire — Mira Kestrel — the player wrote “I step up to the customs clerk at the hatch. "Did anyone come off the drifting cutter?"” · [now-3] The current place: Hollow Spire. |
| 1 | You step up to the customs clerk at the hatch and ask whether anyone came off the drifting cutter. | [s1-2] | [s1-2] at Hollow Spire — Mira Kestrel — the player wrote “I step up to the customs clerk at the hatch. "Did anyone come off the drifting cutter?"” |
| 2 | You asked the oracle whether anyone was left alive aboard the cutter, and the answer was yes. | [s1-3] | [s1-3] At the table — asked the oracle (Ask the Oracle (50/50)) “Is anyone left alive aboard the cutter?”: YES |
| 2 | Someone is still alive aboard the drifting cutter, and faint knocking can be heard over the hatch speaker. | [s1-4] | [s1-4] established (the dice): cutter — someone is still alive aboard the drifting cutter; faint knocking can be heard over the hatch speaker — the oracle's YES to "Is anyone left alive aboard the cutter?" |
| 3 | One vow stands on your sheet: to find the lost colony ship Verity's Hope, an epic undertaking. | [now-2] | [now-2] The vow “Find the lost colony ship Verity's Hope” (epic) — 0 of 10 boxes marked; held by Mira Kestrel. |
| 3 | No progress has been marked on it yet. | [now-2] | [now-2] The vow “Find the lost colony ship Verity's Hope” (epic) — 0 of 10 boxes marked; held by Mira Kestrel. |
| 4 | As play stopped, you were at Hollow Spire, in good shape on health, spirit and supply, with your momentum intact. | [now-1] [now-3] | [now-1] Mira Kestrel — health 5, spirit 5, supply 5, momentum 3. · [now-3] The current place: Hollow Spire. |

## Record sizes

Each Session Log page's session record (`sessionRecord`) as JSON, in characters, at the step each session closed and at the run's end.

| When | Page | Characters |
| --- | --- | --- |
| after End 1 (a6) | Session 1 | 10220 |
| at the end ((after)) | Session 1 | 10220 |
| at the end ((after)) | Session 2 | 6208 |

## Told, and written anyway — each to be read

| What | At | Scene | Sentence |
| --- | --- | --- | --- |
| a crew role in an opening | a2 | galley_begin | You sit in the observation lounge with the shutters open on the Cinder Expanse, drafting a duty roster for a crew of one. |

## What each line of play became

A player is never made to name a move: a plain line that sets about one should be rolled, or offered it on a button. Each line the player typed that was not a command or a scene question — how it was read, and whether its beat wanted a move.

| At | Beat | Line | Named | Became | Move | Wanted |
| --- | --- | --- | --- | --- | --- | --- |
| a3 | 2 | I step up to the customs clerk at the hatch. "Did anyone come off the drifting cutter?" |  | narrated |  |  |

## Friction

8 actions, 1 lines of play, 0 waits, 2 draft card(s).

## Speed

| Call kind | Calls | p50 | p95 | Longest |
| --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 4 | 4.2 s | 4.4 s | 4.4 s |
| callReaderAPI>readLine | 1 | 0.7 s | 0.7 s | 0.7 s |
| callNarratorAPI>narratePacedInput | 1 | 3.7 s | 3.7 s | 3.7 s |
| callHaiku>defaultCallDetectionAPI | 3 | 0.9 s | 1.3 s | 1.3 s |
| callChronicleAPI>writeChronicleEntry | 1 | 0.8 s | 0.8 s | 0.8 s |
| callNarratorAPI>narrateOracleFollowup | 1 | 3.3 s | 3.3 s | 3.3 s |
| callNarratorAPI>getRollingSessionSummary | 1 | 1.2 s | 1.2 s | 1.2 s |
| callNarratorAPI>getCampaignRecap | 2 | 2.3 s | 2.6 s | 2.6 s |
| callHaiku>defaultCallTierAPI | 2 | 0.4 s | 0.4 s | 0.4 s |
| the AI player | 8 | 2.5 s | 3.2 s | 3.2 s |

A line of play to its reply: p50 7.6 s, p95 7.6 s, longest 7.6 s over 1 lines.

## Prompt length against the action number

| Call kind | Calls | First | Last | Largest | Chars per action |
| --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 4 | 23394 | 26867 | 26867 | 364.5 |
| callReaderAPI>readLine | 1 | 32183 | 32183 | 32183 | 0 |
| callNarratorAPI>narratePacedInput | 1 | 23700 | 23700 | 23700 | 0 |
| callHaiku>defaultCallDetectionAPI | 3 | 10518 | 9503 | 10518 | -141.9 |
| callChronicleAPI>writeChronicleEntry | 1 | 4042 | 4042 | 4042 | 0 |
| callNarratorAPI>narrateOracleFollowup | 1 | 26819 | 26819 | 26819 | 0 |
| callNarratorAPI>getRollingSessionSummary | 1 | 3512 | 3512 | 3512 | 0 |
| callNarratorAPI>getCampaignRecap | 2 | 9878 | 9878 | 9878 | 0 |
| callHaiku>defaultCallTierAPI | 2 | 1594 | 1662 | 1662 | 34 |
| the AI player | 8 | 5613 | 9947 | 9947 | 573.5 |

## Caching, by call kind

| Call kind | Calls | Prompt tokens | Read from cache | Written | Sent uncached | Cost | Saved |
| --- | --- | --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 4 | 35164 | 19153 (55%) | 8489 | 7522 | $0.0697 | $0.0364 |
| the AI player | 8 | 31080 | 19110 (62%) | 2730 | 9240 | $0.0486 | $0.0363 |
| callNarratorAPI>getCampaignRecap | 2 | 6844 | 0 (0%) | 0 | 6844 | $0.0211 | $0.0000 |
| callNarratorAPI>narrateOracleFollowup | 1 | 9548 | 4471 (47%) | 2151 | 2926 | $0.0191 | $0.0085 |
| callNarratorAPI>narratePacedInput | 1 | 8331 | 5462 (66%) | 1015 | 1854 | $0.0128 | $0.0104 |
| callReaderAPI>readLine | 1 | 11340 | 10030 (88%) | 0 | 1310 | $0.0043 | $0.0191 |
| callChronicleAPI>writeChronicleEntry | 1 | 1415 | 1179 (83%) | 0 | 236 | $0.0014 | $0.0022 |
| callHaiku>defaultCallDetectionAPI | 3 | 10379 | 0 (0%) | 0 | 10379 | $0.0013 | $0.0000 |
| callNarratorAPI>getRollingSessionSummary | 1 | 1236 | 0 (0%) | 0 | 1236 | $0.0002 | $0.0000 |
| callHaiku>defaultCallTierAPI | 2 | 1091 | 0 (0%) | 0 | 1091 | $0.0001 | $0.0000 |
| **All** | 24 | 116428 | 59405 (51%) | 14385 | 42638 | $0.1786 | $0.1129 |

Caches nothing: callNarratorAPI>getCampaignRecap (6844 tokens over 2 call(s)); callHaiku>defaultCallDetectionAPI (10379 tokens over 3 call(s)); callNarratorAPI>getRollingSessionSummary (1236 tokens over 1 call(s)); callHaiku>defaultCallTierAPI (1091 tokens over 2 call(s)).

## Cost

|  | Dollars | Share | Calls |
| --- | --- | --- | --- |
| The module's own calls | $0.1300 | 73% | 16 |
| The AI player | $0.0486 | 27% | 8 |
| **Total** | $0.1786 |  | 24 |

Per action: $0.0223. Per line of play: $0.1786.

## The reading

_To write — the reader's notes: what went right, what went wrong, and why._

