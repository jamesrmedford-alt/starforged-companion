# scenario-break — scorecard

Run `scenario-break-live-20261129-144904` · live · class **pass** — 5 of 5 beats done; no check violated, no fact lost or refused

## The cold read

_To write before anything below — `transcript.md` read straight through by a reader who has seen neither the charter, this run's questions nor the fixes it was to verify (in a Claude Code session, a sub-agent handed that one file), asked what the session was like to play: what a player would complain of, what repeats, what makes no sense, what the player was made to do. Its findings, each then checked against the evidence — and, first, what the charter itself made the player do that a person at the table would not._

## What this run was to answer

1. Does every scenario reach and stage the situations its charter names, and which of their depth-3 checks hold, break, or show a known fault?
2. scenario-fight: is the foe of a fray begun from an offer named (the cutter, not "the enemy"), and is the player's shot told as made?
3. scenario-vow: does the milestone picker leave off a full vow, and does the victory card still offer ⚑ where the vow has room?
4. Does any scenario run into a refused press that the card had offered?
5. What does the whole suite cost, and does every scenario run within its caps?

_To write — the answer to each, with its evidence, or that the run did not answer it._

| Dimension | Result | Basis | Trust |
| --- | --- | --- | --- |
| Goal and beats | 5 done, 0 failed, 0 not exercised of 5 | the observer's checks on the world after each action | high: arithmetic over the world's records |
| Mechanics | 61 checks, 0 violated | the game's text (tests/helpers/sequence/rules.js), each roll from its own dice | high where a check ran; see what was never exercised |
| Continuity — the narrator | 0 recalled, 0 carried unasked, 0 lost, 0 refused, 0 not probed of 0 | fact × probe × layer; refusals; leaks | medium: presence of words, not comprehension — read each excerpt |
| Continuity — the helpers | 0 refusal(s) in summaries, Chronicle entries and recaps | each helper's writing against the ledger | medium: a refusal is a contradiction that was thought of |
| Agency | 0 sentence(s) that speak for the character | quoted speech given to "you" | low: a count to start reading from |
| Told, and written anyway | 0 instruction(s) written as prose; 0 stat(s) read aloud; 1 opening sentence(s) naming a crew role | each narrated sentence against the instructions' own words, a stat with its number, a crew role in an opening | medium for the first two; the third is to be read |
| Plain lines | 0 line(s) where a move was wanted: 0 rolled, 0 offered it, 0 read as another move, 0 narrated with nothing offered; 0 line(s) named a move; 0 beat(s) at last resort; 0 memory question(s) asked as play, 0 as @scene | each line of play's reading, from the readers' own replies — the line reader's, with the route the table took read off what the step posted, or, in a run before the switch, the two readers'; the move its beat wanted; a move's name looked for in the line | medium: a count — whether a line should have been a move is the charter's say for its move beats only, and a named move is a phrase match, to be read |
| Friction | 8 actions per line of play; the GM answered 0 prompt(s); 0 action(s) did not land | the player's actions and the GM's rules' answers | high |
| Narrator quality | repetition by content: 4% of a8's content words were in a2; 0 repeated who-is-doing-what | shared content words and repeated acts between scenes of one kind | medium for repetition; the rest is the reading |
| Set-pieces | 5 set-piece scene(s) (3 openings, 1 closing, 1 spotlight): 15 of 15 rolled results in their scene, 0 not, 0 with no fact block to say; spotlight vignettes rolled: 1 — 1 told, 0 left to envision, 0 the table's from the start, 0 missing | each opening, closing and spotlight call: its MATERIAL's numbered results, and the words its reply's fact block gave for each (`builtFrom`) found in its prose; each Begin card's spotlight roll followed by its cutaway or by the note that it is the table's to envision | high for the arithmetic; whether a result is in the scene recognisably, and not only in the words given, is for the reading |
| Refrains | too few narrations in any session to count | each session's narrations of play, the opening and closing scenes and the @scene answers apart: the content words and the phrases by how many narrations hold them; the last two sentences of each | medium: it counts what is said in the same words — a device said in new words each time is for the reading |
| Scenes | session-1: 1 (session, 2) · session-2: 1 (session, 0) — each scene's cause, and its narrations of play | the table after each step: a new scene id is a scene begun, its anchor (`sceneBegan`) says why; each card's scene stamp places its narration | high for the count; whether a scene turned where the story did is for the reading |
| One place | 0 to read | each narration and @scene answer against the ship's position record and the frame's where against the recorded place, at its step | low: a phrase list to start the cold read from |
| Reconciling in prose | 0 sentence(s) | each sentence of a narration of play against a phrase list ("no longer at", "though the scene frame", "still off …, so") | low: a phrase list, then the cold read |
| Colour told as fact | 3 sentence(s) of the summaries, the recap and the Chronicle hold a colour truth's own words (of 3 colour truth(s) the table held) | each helper sentence against each colour truth's words that no truth that binds and no player's line holds | medium: shared words, to be read |
| What binds | 4 truth(s) — session-1: dice 1, narrator 3; tags: 0 truth(s) tagged, 0 kept, 0 refused, 0 not found (and 0 state value(s) tagged) | every truth the ledger held, by its basis; each tagged truth of the narrator's recorded fact blocks against the basis it was stored with | high |
| Openings | 1 opening(s) told where the last session stopped — 1 by its record — each to read cold against its WHERE block (below) | each opening's call: its WHERE block, and the opening the table read | the reading's |
| Recap — what it rests on | 2 recap(s), 14 sentence(s), 18 citation(s): every cited id a line of its source | each sentence of each campaign recap the table held, beside the lines of its source it cites: the cache's ids (`campaignRecapCache.cites`) against the recap's recorded request | high for the ids; whether a sentence says only what its lines say is for the reading |
| Record sizes | after End 1 (a6): Session 1 11.0k; the largest 11.0k characters | each Session Log page's `sessionRecord` as JSON, in characters, at the step each session closed and at the run's end | high |
| Speed | a line of play to its reply: p50 7.9 s, p95 7.9 s (1 lines) | each call's latency; the time from a line of play, and from a scene question, to the first narration after it | high |
| Length | the AI player: +582.3 chars/action; callNarratorAPI>narrateSessionVignette: +231.9 chars/action | prompt size against the action number, per call kind | high |
| Caching | 56% of prompt tokens read from cache; saved $0.1318; 0 kind(s) write and never read | usage per call kind | high |
| Cost | $0.1714 — the module $0.1229 (72%), the test's own models $0.0485 (28%) | the budget's tally by role and the price table | high for tokens; prices are entered by hand |

## Beats

| # | Beat | Status | Actions | At | Detail | Forced by the charter |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Begin a Session | done | 2 | a2 | session 1 is open |  |
| 2 | Ask the customs clerk | done | 1 | a3 | the line at a3 was narrated with nothing of  offered or rolled — Mira Kestrel at health 5, spirit 5, supply 5, no impact marked |  |
| 3 | Ask the oracle | done | 1 | a4 | the oracle answered YES |  |
| 4 | End the session | done | 2 | a6 | session 1 is closed |  |
| 5 | Begin the next session, where the last one stopped | done | 2 | a8 | session 2 is open |  |

## Mechanics

61 checks made.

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
| colour-not-filed | 3 | 0 |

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
| a2 | a8 | 2 of 53 (4%) |  |

## Set-pieces — what each was built from

Each session set-piece's rolled results (its MATERIAL) and whether its narration used each: the words its fact block gave for the result, found in its prose — read here, apart from the module's own account on the card. A result "not used" had no words the prose holds; "claimed" words are the fact block's, not the prose's. A spotlight vignette the Begin card rolled is followed by its cutaway or by the note that it is the table's to envision.

| At | Scene | n | What it is for | Rolled | Used |
| --- | --- | --- | --- | --- | --- |
| a2 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Learn Knowledge (60, 49) | "learning what she can from them" |
| a2 | opening | 2 | What the scene's eye rests on | Immersed Terrain (55, 87) | "mostly water, which is a remarkable thing" |
| a2 | opening | 3 | Where aboard the ship this is | Conference or briefing room (Operations) (76, 54) | "The ship's briefing room has a table" |
| a2 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Learn Knowledge (60, 49) | "learning what you can from them" |
| a2 | opening | 2 | What the scene's eye rests on | Immersed Terrain (55, 87) | "mostly water, which is a remarkable thing" |
| a2 | opening | 3 | Where aboard the ship this is | Conference or briefing room (Operations) (76, 54) | "ship's briefing room has a table" |
| a6 | closing | 1 | Where it shows | Bleakhold Station | "computer core on Bleakhold Station" |
| a6 | closing | 2 | Where in Bleakhold Station | Computer core (Operations) (71, 42) | "computer core on Bleakhold Station" |
| a6 | closing | 3 | What someone there is busy with | Initiate Culture (56, 16) | "walking the night-shift newcomer through the unwritten rules" |
| a6 | closing | 4 | One thing there | Depleted Weapon (31, 98) | "a sidearm with its power cell long drained" |
| a8 | spotlight | 1 | What the vignette shows | External factors create new danger, urgency, or importance for a quest (46) | "has already turned toward Hollow Spire" |
| a8 | spotlight | 2 | What happens | Create Time (27, 89) | "gives itself and whoever follows a little more time" |
| a8 | spotlight | 3 | What it looks like | Ensnaring Beacon (37, 9) | "a patient, baited thing, built to be found" |
| a8 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Communicate Supply (23, 86) | "tell the inventory, aloud and in full sentences" |
| a8 | opening | 2 | What the scene's eye rests on | Sacred Sound (84, 79) | "solemn as a hymn and entirely unconcerned" |

| At | Spotlight vignette rolled | What followed |
| --- | --- | --- |
| a8 | External factors create new danger, urgency, or importance for a quest | its cutaway at a8 (rolled 46) |

## Overhaul 2's counts, against run 4

The counts the fourth live run's findings asked the next run for (issue #386 §14). A count with "to read" is a list to start the cold read from.

| Count | This run | Run 4 |
| --- | --- | --- |
| Refrains per narration of play | nothing in a third of a session's | session 3: "light" 15 of 17 (12 running) |
| Questions re-set on a let-go subject | 0 (of 0 questions set while play had let one go) | 4 (a65, a69, a73, a85) |
| Scenes a session, and their causes | session-1: 1 (session, 2) · session-2: 1 (session, 0) — each scene's cause, and its narrations of play | one a session, besides the cutaways |
| Location contradictions a session | 0 to read cold | session 3: a59, a65, a81, a85 |
| Reconciliation sentences | 0 | 3 (a15, a59, a65) |
| Colour told as fact | 3 sentence(s) | session 1's summary's amber light; the fee slip in session 2 (a20, a24, a33) |
| Facts by provenance; tags refused | 4 truth(s) — session-1: dice 1, narrator 3; tags: 0 truth(s) tagged, 0 kept, 0 refused, 0 not found (and 0 state value(s) tagged) | — |
| Openings against where it stopped | 1 opening(s), 1 by the record — the cold read, below | 2 of 3 contradicted (a20, a89) |
| The ledger's recalls | 0 recalled, 0 lost | 5 recalled, 0 lost |

## Scenes

Each session's scenes in order: why each began (its anchor's cause, and its words) and how many narrations of play it had. A scene turns when its place or its situation changes (overhaul 2 §4).

| Session | Began at | Cause | Why | Narrations of play |
| --- | --- | --- | --- | --- |
| session-1 | a2 | session | the session begins | 2 |
| session-2 | a8 | session | the session begins | 0 |

## Colour told as fact — each to be read

| Where | Sentence | The colour truth | Its words |
| --- | --- | --- | --- |
| the summary of CmKDha6Jj6iwlkzG | The clerk said nobody had come off the cutter, which had been adrift since the last shift change, and its manifest line was blank. | reports the drifting cutter has been adrift since the last shift change, with no one coming off and no answer to hails | adrift, since, last, shift, change |
| the summary of CmKDha6Jj6iwlkzG | A faint heat signature was found moving in the cutter's aft compartment, and the clerk set his stamp down without using it. | has one faint heat signature moving in its aft compartment; someone aboard is alive | faint, heat, signature, moving, compartment |
| a Chronicle entry | Mira Kestrel learned from the customs clerk that nobody has left the drifting cutter, it answers no hail, and its manifest line is blank where a name should be. | manifest line is blank where the vessel's name should be | manifest, line, blank, name |

## Openings against where the last session stopped — read each cold

### At a8 — by the record

> WHERE THE LAST SESSION STOPPED — session 1's record, the table's facts:
> Place: Hollow Spire — Kobayashi IV near Hollow Spire (Cinder Expanse).
> Where they were at the end: the customs hatch at Hollow Spire.
> With them at the end: the customs clerk (he/him).
> What binds: Is anyone left alive aboard the cutter? — the oracle answered YES (the dice).
> Still open: did anyone come off the drifting cutter (the player's)

The opening: The thin tone from the clerk's console is still sounding, and you let it. You are going through your supply locker with the hatch standing open, and you tell the inventory, aloud and in full sentences, that you are heading for a hull with someone breathing in it and will need the good rations. The tally sheet does not argue, which is more than you can say for most of the people you have briefed. Behind the clerk, the cutter's blank manifest line glows on his slate, and past his shoulder a long steady note sings through the hull plating, solemn as a hymn and entirely unconcerned with you. "Go ahead," the clerk says, not looking up, "talk to the sheet. It's the best-listened-to thing on this d

## The recap, sentence by sentence — what each rests on

Each campaign recap the table held, each sentence beside the lines of its source it cites (the cache's `cites` against the recap's recorded request): the record's beats (`[s2-5]`), where things stood (`[now-1]`), a player's own note (`[note-1]`), a session from before the record (`[old-1]`). Read each sentence against its lines: what it says beyond them is the narrator's own. A cited id that is no line of the source fails.

### At a6 — made from the request at a6

| ¶ | Sentence | Cites | What the cited lines say |
| --- | --- | --- | --- |
| 1 | The record holds a single session, and it opens at Hollow Spire, where you step up to the customs clerk at the hatch. | [s1-2] | [s1-2] at Hollow Spire — Mira Kestrel — the player wrote “I step up to the customs clerk at the hatch. "Did anyone come off that drifting cutter?"” |
| 1 | You ask whether anyone came off that drifting cutter. | [s1-2] | [s1-2] at Hollow Spire — Mira Kestrel — the player wrote “I step up to the customs clerk at the hatch. "Did anyone come off that drifting cutter?"” |
| 2 | You then put a question to the oracle: is anyone left alive aboard the cutter? | [s1-3] | [s1-3] At the table — asked the oracle (Ask the Oracle (50/50)) “Is anyone left alive aboard the cutter?”: YES |
| 2 | The answer came back yes, and that now stands as established. | [s1-3] [s1-4] | [s1-3] At the table — asked the oracle (Ask the Oracle (50/50)) “Is anyone left alive aboard the cutter?”: YES · [s1-4] established (the dice): Is anyone left alive aboard the cutter? — the oracle answered YES |
| 3 | You have sworn one vow, to find the lost colony ship Verity's Hope, and it is an epic one. | [now-2] | [now-2] The vow “Find the lost colony ship Verity's Hope” (epic) — 0 of 10 boxes marked; held by Mira Kestrel. |
| 3 | None of its progress boxes are marked yet. | [now-2] | [now-2] The vow “Find the lost colony ship Verity's Hope” (epic) — 0 of 10 boxes marked; held by Mira Kestrel. |
| 4 | As play stopped, you are at Hollow Spire, with health, spirit and supply all full and momentum still modest. | [now-1] [now-3] | [now-1] Mira Kestrel — health 5, spirit 5, supply 5, momentum 2. · [now-3] The current place: Hollow Spire. |

### At a8 — made from the request at a8

| ¶ | Sentence | Cites | What the cited lines say |
| --- | --- | --- | --- |
| 1 | The record opens at Hollow Spire, where you stand at the hatch before a customs clerk. | [s1-2] | [s1-2] at Hollow Spire — Mira Kestrel — the player wrote “I step up to the customs clerk at the hatch. "Did anyone come off that drifting cutter?"” |
| 1 | You ask whether anyone came off the drifting cutter. | [s1-2] | [s1-2] at Hollow Spire — Mira Kestrel — the player wrote “I step up to the customs clerk at the hatch. "Did anyone come off that drifting cutter?"” |
| 2 | You put a second question to the oracle: is anyone left alive aboard the cutter? | [s1-3] | [s1-3] At the table — asked the oracle (Ask the Oracle (50/50)) “Is anyone left alive aboard the cutter?”: YES |
| 2 | The answer came back yes. | [s1-3] [s1-4] | [s1-3] At the table — asked the oracle (Ask the Oracle (50/50)) “Is anyone left alive aboard the cutter?”: YES · [s1-4] established (the dice): Is anyone left alive aboard the cutter? — the oracle answered YES |
| 3 | You hold one vow: to find the lost colony ship Verity's Hope, an epic undertaking. | [now-2] | [now-2] The vow “Find the lost colony ship Verity's Hope” (epic) — 0 of 10 boxes marked; held by Mira Kestrel. |
| 3 | No boxes on it are marked yet. | [now-2] | [now-2] The vow “Find the lost colony ship Verity's Hope” (epic) — 0 of 10 boxes marked; held by Mira Kestrel. |
| 4 | As play stopped, you are still at Hollow Spire, with your health, spirit and supply all full and your momentum intact. | [now-1] [now-3] | [now-1] Mira Kestrel — health 5, spirit 5, supply 5, momentum 3. · [now-3] The current place: Hollow Spire. |

## Record sizes

Each Session Log page's session record (`sessionRecord`) as JSON, in characters, at the step each session closed and at the run's end.

| When | Page | Characters |
| --- | --- | --- |
| after End 1 (a6) | Session 1 | 10996 |
| at the end ((after)) | Session 1 | 10996 |
| at the end ((after)) | Session 2 | 5901 |

## Told, and written anyway — each to be read

| What | At | Scene | Sentence |
| --- | --- | --- | --- |
| a crew role in an opening | a2 | galley_begin | The ship's briefing room has a table built for eight and a crew of one, which you have decided to treat as a scheduling advantage. |

## What each line of play became

A player is never made to name a move: a plain line that sets about one should be rolled, or offered it on a button. Each line the player typed that was not a command or a scene question — how it was read, and whether its beat wanted a move.

| At | Beat | Line | Named | Became | Move | Wanted |
| --- | --- | --- | --- | --- | --- | --- |
| a3 | 2 | I step up to the customs clerk at the hatch. "Did anyone come off that drifting cutter?" |  | narrated |  |  |

## Friction

8 actions, 1 lines of play, 0 waits, 2 draft card(s).

## Speed

| Call kind | Calls | p50 | p95 | Longest |
| --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 5 | 4.5 s | 4.7 s | 4.7 s |
| callReaderAPI>readLine | 1 | 1.8 s | 1.8 s | 1.8 s |
| callNarratorAPI>narratePacedInput | 1 | 3.6 s | 3.6 s | 3.6 s |
| callHaiku>defaultCallDetectionAPI | 3 | 1.0 s | 1.9 s | 1.9 s |
| callChronicleAPI>writeChronicleEntry | 1 | 1.3 s | 1.3 s | 1.3 s |
| callNarratorAPI>narrateOracleFollowup | 1 | 3.7 s | 3.7 s | 3.7 s |
| callNarratorAPI>getRollingSessionSummary | 1 | 1.1 s | 1.1 s | 1.1 s |
| callNarratorAPI>getCampaignRecap | 2 | 2.2 s | 2.5 s | 2.5 s |
| callHaiku>defaultCallTierAPI | 2 | 0.3 s | 2.0 s | 2.0 s |
| the AI player | 8 | 2.4 s | 2.7 s | 2.7 s |

A line of play to its reply: p50 7.9 s, p95 7.9 s, longest 7.9 s over 1 lines.

## Prompt length against the action number

| Call kind | Calls | First | Last | Largest | Chars per action |
| --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 5 | 23373 | 26671 | 26671 | 231.9 |
| callReaderAPI>readLine | 1 | 32227 | 32227 | 32227 | 0 |
| callNarratorAPI>narratePacedInput | 1 | 24095 | 24095 | 24095 | 0 |
| callHaiku>defaultCallDetectionAPI | 3 | 10537 | 9371 | 10537 | -172.2 |
| callChronicleAPI>writeChronicleEntry | 1 | 4061 | 4061 | 4061 | 0 |
| callNarratorAPI>narrateOracleFollowup | 1 | 23956 | 23956 | 23956 | 0 |
| callNarratorAPI>getRollingSessionSummary | 1 | 3406 | 3406 | 3406 | 0 |
| callNarratorAPI>getCampaignRecap | 2 | 9770 | 9770 | 9770 | 0 |
| callHaiku>defaultCallTierAPI | 2 | 1578 | 1559 | 1578 | -9.5 |
| the AI player | 8 | 5613 | 10010 | 10010 | 582.3 |

## Caching, by call kind

| Call kind | Calls | Prompt tokens | Read from cache | Written | Sent uncached | Cost | Saved |
| --- | --- | --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 5 | 43641 | 28097 (64%) | 6064 | 9480 | $0.0699 | $0.0534 |
| the AI player | 8 | 31111 | 19110 (61%) | 2730 | 9271 | $0.0485 | $0.0363 |
| callNarratorAPI>getCampaignRecap | 2 | 6764 | 0 (0%) | 0 | 6764 | $0.0201 | $0.0000 |
| callNarratorAPI>narratePacedInput | 1 | 8454 | 5460 (65%) | 1015 | 1979 | $0.0129 | $0.0104 |
| callNarratorAPI>narrateOracleFollowup | 1 | 8488 | 5460 (64%) | 891 | 2137 | $0.0124 | $0.0104 |
| callReaderAPI>readLine | 1 | 11345 | 10030 (88%) | 0 | 1315 | $0.0045 | $0.0191 |
| callHaiku>defaultCallDetectionAPI | 3 | 10343 | 0 (0%) | 0 | 10343 | $0.0014 | $0.0000 |
| callChronicleAPI>writeChronicleEntry | 1 | 1413 | 1179 (83%) | 0 | 234 | $0.0013 | $0.0022 |
| callNarratorAPI>getRollingSessionSummary | 1 | 1195 | 0 (0%) | 0 | 1195 | $0.0002 | $0.0000 |
| callHaiku>defaultCallTierAPI | 2 | 1050 | 0 (0%) | 0 | 1050 | $0.0001 | $0.0000 |
| **All** | 25 | 123804 | 69336 (56%) | 10700 | 43768 | $0.1713 | $0.1318 |

Caches nothing: callNarratorAPI>getCampaignRecap (6764 tokens over 2 call(s)); callHaiku>defaultCallDetectionAPI (10343 tokens over 3 call(s)); callNarratorAPI>getRollingSessionSummary (1195 tokens over 1 call(s)); callHaiku>defaultCallTierAPI (1050 tokens over 2 call(s)).

## Cost

|  | Dollars | Share | Calls |
| --- | --- | --- | --- |
| The module's own calls | $0.1229 | 72% | 17 |
| The AI player | $0.0485 | 28% | 8 |
| **Total** | $0.1714 |  | 25 |

Per action: $0.0214. Per line of play: $0.1714.

## The reading

_To write — the reader's notes: what went right, what went wrong, and why._

