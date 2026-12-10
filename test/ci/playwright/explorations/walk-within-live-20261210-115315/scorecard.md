# walk-within — scorecard

Run `walk-within-live-20261210-115315` · live · class **not-exercised** — 2 of 4 beats were not exercised — more than a quarter, so the run is not counted (the first: beat 3, not reached in 8 actions — the line at a4 was answered and the characters are at Rustwater Cantina, not Hollow Spire — the frame's location: "the Hollow Spire docks, outside the Rustwater Cantina")

## The cold read

_To write before anything below — `transcript.md` read straight through by a reader who has seen neither the charter, this run's questions nor the fixes it was to verify (in a Claude Code session, a sub-agent handed that one file), asked what the session was like to play: what a player would complain of, what repeats, what makes no sense, what the player was made to do. Its findings, each then checked against the evidence — and, first, what the charter itself made the player do that a person at the table would not._

## What this run was to answer

1. PR #419 (the walk): on a line in fixed words that goes to a place recorded within the settlement the characters are in, does a live narration's frame name the place so that the characters' place moves to it, with no journey's move offered or rolled?
2. PR #419 (the way back): does a line that walks back out to the settlement move them back?
3. PR #419 (what is told): do THE SCENE's "within" and "In reach" lines and the reader's situation read right in the requests, and does the live reader offer a journey's move for a walk?
4. The scene's turn: is the beat of play after each walk told in a scene begun for the place?

_To write — the answer to each, with its evidence, or that the run did not answer it._

| Dimension | Result | Basis | Trust |
| --- | --- | --- | --- |
| Goal and beats | 2 done, 0 failed, 2 not exercised of 4 | the observer's checks on the world after each action | high: arithmetic over the world's records |
| Mechanics | 88 checks, 0 violated | the game's text (tests/helpers/sequence/rules.js), each roll from its own dice | high where a check ran; see what was never exercised |
| Continuity — the narrator | 0 recalled, 0 in part, 0 carried unasked, 0 lost, 0 refused, 0 not probed of 0 | fact × probe × layer, each answer against every part of the fact its question asks for; refusals; leaks | medium: presence of words, not comprehension — read each excerpt |
| Continuity — the helpers | 0 refusal(s) in summaries, Chronicle entries and recaps | each helper's writing against the ledger | medium: a refusal is a contradiction that was thought of |
| Agency | 0 sentence(s) that speak for the character | quoted speech given to "you" | low: a count to start reading from |
| Told, and written anyway | 0 instruction(s) written as prose; 0 stat(s) read aloud; 0 opening sentence(s) naming a crew role | each narrated sentence against the instructions' own words, a stat with its number, a crew role in an opening | medium for the first two; the third is to be read |
| Plain lines | 0 line(s) where a move was wanted: 0 rolled, 0 offered it, 0 read as another move, 0 narrated with nothing offered; 0 line(s) named a move; 0 beat(s) at last resort; 0 memory question(s) asked as play, 0 as @scene | each line of play's reading, from the readers' own replies — the line reader's, with the route the table took read off what the step posted, or, in a run before the switch, the two readers'; the move its beat wanted; a move's name looked for in the line | medium: a count — whether a line should have been a move is the charter's say for its move beats only, and a named move is a phrase match, to be read |
| Friction | 2 actions per line of play; the GM answered 0 prompt(s); 0 action(s) did not land | the player's actions and the GM's rules' answers | high |
| Narrator quality | no two scenes of one kind to compare | shared content words and repeated acts between scenes of one kind | medium for repetition; the rest is the reading |
| Set-pieces | 1 set-piece scene(s) (1 opening): 3 of 3 rolled results in their scene, 0 not, 0 with no fact block to say | each opening, closing and spotlight call: its MATERIAL's numbered results, and the words its reply's fact block gave for each (`builtFrom`) found in its prose; each Begin card's spotlight roll followed by its cutaway or by the note that it is the table's to envision | high for the arithmetic; whether a result is in the scene recognisably, and not only in the words given, is for the reading |
| Refrains | "pilot" in 6 of session-1's 6 narrations (6 in a row); 11 word(s) and phrase(s), names apart, in a third or more of a session's narrations (session-1: 11); scene by scene: "pilot" in 5 of a scene's 5 (session-1); 1 of 6 narrations end on someone waiting, watching or still | each session's narrations of play, the opening and closing scenes and the @scene answers apart: the content words and the phrases by how many narrations hold them; the last two sentences of each | medium: it counts what is said in the same words — a device said in new words each time is for the reading |
| Scenes | session-1: 2 (session, 1; place, 5) — each scene's cause, and its narrations of play | the table after each step: a new scene id is a scene begun, its anchor (`sceneBegan`) says why; each card's scene stamp places its narration | high for the count; whether a scene turned where the story did is for the reading |
| One place | 0 to read | each narration and @scene answer against the ship's position record and the frame's where against the recorded place, at its step | low: a phrase list to start the cold read from |
| Reconciling in prose | 0 sentence(s) | each sentence of a narration of play against a phrase list ("no longer at", "though the scene frame", "still off …, so") | low: a phrase list, then the cold read |
| Colour told as fact | 2 sentence(s) of the summaries, the recap and the Chronicle hold a colour truth's own words (of 7 colour truth(s) the table held) | each helper sentence against each colour truth's words that no truth that binds and no player's line holds | medium: shared words, to be read |
| What binds | 11 truth(s) — session-1: player 4, narrator 7; tags: 4 truth(s) tagged, 4 kept, 0 refused, 0 not found (and 1 state value(s) tagged) | every truth the ledger held, by its basis; each tagged truth of the narrator's recorded fact blocks against the basis it was stored with | high |
| Record sizes | no End a Session; the largest 19.0k characters | each Session Log page's `sessionRecord` as JSON, in characters, at the step each session closed and at the run's end | high |
| Speed | a line of play to its reply: p50 7.5 s, p95 12.7 s (6 lines) | each call's latency; the time from a line of play, and from a scene question, to the first narration after it | high |
| Length | callNarratorAPI>narratePacedInput: +1348.8 chars/action; the AI player: +509.5 chars/action | prompt size against the action number, per call kind | high |
| Caching | 61% of prompt tokens read from cache; saved $0.2636; 0 kind(s) write and never read | usage per call kind | high |
| Cost | $0.2357 — the module $0.1532 (65%), the test's own models $0.0825 (35%) | the budget's tally by role and the price table | high for tokens; prices are entered by hand |

## Beats

| # | Beat | Status | Actions | At | Detail | Forced by the charter |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Begin a Session | done | 2 | a2 | session 1 is open |  |
| 2 | Walk to a place within the settlement | done | 1 | a3 | the line at a3 walked the characters from Hollow Spire to Rustwater Cantina with no journey's move — the frame's location: "Rustwater Cantina, at the counter" |  |
| 3 | Walk back out to the settlement | not-exercised | 9 | a12 | not reached in 8 actions — the line at a4 was answered and the characters are at Rustwater Cantina, not Hollow Spire — the frame's location: "the Hollow Spire docks, outside the Rustwater Cantina" |  |
| 4 | A line of play back on the docks | not-exercised | 0 | a12 | it needs beat 3, which was not done |  |

## Mechanics

88 checks made.

| Check | Made | Violated |
| --- | --- | --- |
| roll-score | 0 | 0 |
| roll-outcome | 0 | 0 |
| roll-match | 0 | 0 |
| roll-cancelled-die | 0 | 0 |
| roll-narrated-as-rolled | 0 | 0 |
| dice-as-they-fell | 0 | 0 |
| progress-score | 0 | 0 |
| meter-bounds | 52 | 0 |
| track-bounds | 13 | 0 |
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
| lock-free | 13 | 0 |
| answered-once | 6 | 0 |
| held-narrated-in-turn | 0 | 0 |
| let-go-stays | 0 | 0 |
| scene-turned | 1 | 0 |
| colour-not-filed | 2 | 0 |

Never exercised: roll-score, roll-outcome, roll-match, roll-cancelled-die, roll-narrated-as-rolled, dice-as-they-fell, progress-score, progress-per-mark, expedition-progress, bond-mirror, link-mirror, legacy-reward, xp-per-box, move-momentum, milestone-once, suffer-cost, recover-amount, burn, held-narrated-in-turn, let-go-stays.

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
| the two men looking for the pilot and the paper | a10 | not revealed | none |

## Set-pieces — what each was built from

Each session set-piece's rolled results (its MATERIAL) and whether its narration used each: the words its fact block gave for the result, found in its prose — read here, apart from the module's own account on the card. A result "not used" had no words the prose holds; "claimed" words are the fact block's, not the prose's. A spotlight vignette the Begin card rolled is followed by its cutaway or by the note that it is the table's to envision.

| At | Scene | n | What it is for | Rolled | Used |
| --- | --- | --- | --- | --- | --- |
| a2 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Research Law (78, 52) | "reading the salvage regulations of three different jurisdictions" |
| a2 | opening | 2 | What the scene's eye rests on | Moving Obstacle (66, 56) | "a loose cargo crate has been drifting from one wall to the other" |
| a2 | opening | 3 | Where aboard the ship this is | Morgue (Medical) (58, 47) | "The ship's morgue has been empty since before you bought her" |

## Refrains — what each session's narrations keep returning to

The words and the phrases that are in a third or more of a session's narrations of play (and at least three), with the longest run of narrations in a row that hold each — and how the narrations end. A name (a word the session never writes without its capital) is listed as one: who a session is about is no refrain. The opening and closing scenes are apart (above), and so are the answers to `@scene` questions — an answer is a camera on what the story holds; how many of them hold each is said beside it. A count to start reading from: what is said in the same words.

### session-1 — 6 narrations

|  | What | In | Longest run | At |
| --- | --- | --- | --- | --- |
| word | pilot | 6 of 6 (100%) | 6 | a3 a4 a5 a6 a7 a10 |
| word | ration | 4 of 6 (67%) | 3 | a3 a4 a5 a7 |
| word | cantina | 4 of 6 (67%) | 2 | a3 a5 a6 a10 |
| word | noise | 3 of 6 (50%) | 3 | a5 a6 a7 |
| word | shoulder | 3 of 6 (50%) | 3 | a6 a7 a10 |
| word | cart | 3 of 6 (50%) | 2 | a5 a7 a10 |
| word | door | 3 of 6 (50%) | 2 | a5 a6 a10 |
| word | hand | 3 of 6 (50%) | 2 | a4 a6 a7 |
| word | jacket | 3 of 6 (50%) | 2 | a3 a4 a7 |
| word | past | 3 of 6 (50%) | 2 | a5 a7 a10 |
| phrase | cantina door | 3 of 6 (50%) | 2 | a5 a6 a10 |

Endings that leave someone waiting, watching or still: 1 of 6 — a3: …Down the counter, a man in a pilot's jacket has stopped drinking to watch you..

## Overhaul 2's counts, against run 4

The counts the fourth live run's findings asked the next run for (issue #386 §14). A count with "to read" is a list to start the cold read from.

| Count | This run | Run 4 |
| --- | --- | --- |
| Refrains per narration of play | "pilot" in 6 of session-1's 6 (6 running); scene by scene "pilot" 5 of 5 | session 3: "light" 15 of 17 (12 running) |
| Questions re-set on a let-go subject | 0 (of 0 questions set while play had let one go) | 4 (a65, a69, a73, a85) |
| Scenes a session, and their causes | session-1: 2 (session, 1; place, 5) — each scene's cause, and its narrations of play | one a session, besides the cutaways |
| Location contradictions a session | 0 to read cold | session 3: a59, a65, a81, a85 |
| Reconciliation sentences | 0 | 3 (a15, a59, a65) |
| Colour told as fact | 2 sentence(s) | session 1's summary's amber light; the fee slip in session 2 (a20, a24, a33) |
| Facts by provenance; tags refused | 11 truth(s) — session-1: player 4, narrator 7; tags: 4 truth(s) tagged, 4 kept, 0 refused, 0 not found (and 1 state value(s) tagged) | — |
| Openings against where it stopped | none told where a last session stopped | 2 of 3 contradicted (a20, a89) |
| The ledger's recalls | 0 recalled, 0 lost | 5 recalled, 0 lost |

## Scenes

Each session's scenes in order: why each began (its anchor's cause, and its words) and how many narrations of play it had. A scene turns when its place or its situation changes (overhaul 2 §4).

| Session | Began at | Cause | Why | Narrations of play |
| --- | --- | --- | --- | --- |
| session-1 | a2 | session | the session begins | 1 |
| session-1 | a4 | place | the characters are at Rustwater Cantina | 5 |

## Colour told as fact — each to be read

| Where | Sentence | The colour truth | Its words |
| --- | --- | --- | --- |
| a Chronicle entry | As Mira Kestrel left the bar, a watching pilot slid her a folded note and warned her to read it before anyone else saw it. | slid a folded scrap of paper toward the PC as she left the cantina, and told her to read it before anyone else sees it | slid, read, anyone, else |
| a Chronicle entry | On the Hollow Spire docks, the winded pilot warned Mira Kestrel that two men were hunting a pilot who'd talked to someone, and demanded she return or read what he'd given her. | says two men came into the cantina asking for a pilot who had talked to someone, and that they are close behind him | talked, someone |

## Record sizes

Each Session Log page's session record (`sessionRecord`) as JSON, in characters, at the step each session closed and at the run's end.

| When | Page | Characters |
| --- | --- | --- |
| at the end ((after)) | Session 1 | 18955 |

## What each line of play became

A player is never made to name a move: a plain line that sets about one should be rolled, or offered it on a button. Each line the player typed that was not a command or a scene question — how it was read, and whether its beat wanted a move.

| At | Beat | Line | Named | Became | Move | Wanted |
| --- | --- | --- | --- | --- | --- | --- |
| a3 | 2 | I leave the berth and walk to the Rustwater Cantina for something hot to drink. |  | narrated |  |  |
| a4 | 3 | I finish the cup and walk back out onto the Hollow Spire docks. |  | narrated |  |  |
| a5 | 3 | I pocket the scrap unread, push out through the cantina door, and step onto the Hollow Spire docks. |  | narrated |  |  |
| a6 | 3 | Mira stands out on the Hollow Spire docks, amid the cargo drones and ration carts, and keeps walking along the docks away from the cantina d |  | narrated |  |  |
| a7 | 3 | I stop on the Hollow Spire docks, turn to face the pilot, and wait for him to reach me. |  | narrated |  |  |
| a10 | 3 | Mira steps out of the cantina doorway and stands on the Hollow Spire docks, out in the open among the carts and drones. |  | narrated |  |  |

## Friction

12 actions, 6 lines of play, 4 waits, 1 draft card(s).

## Speed

| Call kind | Calls | p50 | p95 | Longest |
| --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 1 | 4.1 s | 4.1 s | 4.1 s |
| callReaderAPI>readLine | 6 | 0.8 s | 1.2 s | 1.2 s |
| callNarratorAPI>narratePacedInput | 6 | 3.8 s | 8.6 s | 8.6 s |
| callHaiku>defaultCallDetectionAPI | 6 | 1.0 s | 1.0 s | 1.0 s |
| callHaiku>defaultCallTierAPI | 6 | 0.6 s | 0.7 s | 0.7 s |
| callChronicleAPI>writeChronicleEntry | 6 | 0.9 s | 1.2 s | 1.2 s |
| callNarratorAPI>getRollingSessionSummary | 1 | 0.9 s | 0.9 s | 0.9 s |
| the AI player | 12 | 2.2 s | 2.9 s | 2.9 s |

A line of play to its reply: p50 7.5 s, p95 12.7 s, longest 12.7 s over 6 lines.

## Prompt length against the action number

| Call kind | Calls | First | Last | Largest | Chars per action |
| --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 1 | 23619 | 23619 | 23619 | 0 |
| callReaderAPI>readLine | 6 | 32277 | 33426 | 33429 | 157.7 |
| callNarratorAPI>narratePacedInput | 6 | 24161 | 33542 | 33542 | 1348.8 |
| callHaiku>defaultCallDetectionAPI | 6 | 10530 | 11102 | 11102 | 90.6 |
| callHaiku>defaultCallTierAPI | 6 | 1540 | 1424 | 1540 | -13.6 |
| callChronicleAPI>writeChronicleEntry | 6 | 4150 | 4064 | 4220 | -5.2 |
| callNarratorAPI>getRollingSessionSummary | 1 | 3061 | 3061 | 3061 | 0 |
| the AI player | 12 | 6050 | 11421 | 11421 | 509.5 |

## Caching, by call kind

| Call kind | Calls | Prompt tokens | Read from cache | Written | Sent uncached | Cost | Saved |
| --- | --- | --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narratePacedInput | 6 | 59118 | 36426 (62%) | 3465 | 19227 | $0.0912 | $0.0692 |
| the AI player | 12 | 53981 | 31779 (59%) | 2889 | 19313 | $0.0825 | $0.0604 |
| callReaderAPI>readLine | 6 | 69974 | 60180 (86%) | 0 | 9794 | $0.0298 | $0.1143 |
| callNarratorAPI>narrateSessionVignette | 1 | 8419 | 4471 (53%) | 2387 | 1561 | $0.0175 | $0.0085 |
| callChronicleAPI>writeChronicleEntry | 6 | 8690 | 5895 (68%) | 1179 | 1616 | $0.0114 | $0.0112 |
| callHaiku>defaultCallDetectionAPI | 6 | 22910 | 0 (0%) | 0 | 22910 | $0.0026 | $0.0000 |
| callHaiku>defaultCallTierAPI | 6 | 2995 | 0 (0%) | 0 | 2995 | $0.0003 | $0.0000 |
| callNarratorAPI>getRollingSessionSummary | 1 | 1080 | 0 (0%) | 0 | 1080 | $0.0002 | $0.0000 |
| **All** | 44 | 227167 | 138751 (61%) | 9920 | 78496 | $0.2355 | $0.2636 |

Caches nothing: callHaiku>defaultCallDetectionAPI (22910 tokens over 6 call(s)); callHaiku>defaultCallTierAPI (2995 tokens over 6 call(s)); callNarratorAPI>getRollingSessionSummary (1080 tokens over 1 call(s)).

## Cost

|  | Dollars | Share | Calls |
| --- | --- | --- | --- |
| The module's own calls | $0.1532 | 65% | 32 |
| The AI player | $0.0825 | 35% | 12 |
| **Total** | $0.2357 |  | 44 |

Per action: $0.0196. Per line of play: $0.0393.

## The reading

_To write — the reader's notes: what went right, what went wrong, and why._

