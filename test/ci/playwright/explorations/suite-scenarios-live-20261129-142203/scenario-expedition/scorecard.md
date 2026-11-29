# scenario-expedition — scorecard

Run `scenario-expedition-live-20261129-143843` · live · class **pass** — 3 of 3 beats done; no check violated, no fact lost or refused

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
| Goal and beats | 3 done, 0 failed, 0 not exercised of 3 | the observer's checks on the world after each action | high: arithmetic over the world's records |
| Mechanics | 136 checks, 0 violated | the game's text (tests/helpers/sequence/rules.js), each roll from its own dice | high where a check ran; see what was never exercised |
| Continuity — the narrator | 0 recalled, 0 carried unasked, 0 lost, 0 refused, 0 not probed of 0 | fact × probe × layer; refusals; leaks | medium: presence of words, not comprehension — read each excerpt |
| Continuity — the helpers | 0 refusal(s) in summaries, Chronicle entries and recaps | each helper's writing against the ledger | medium: a refusal is a contradiction that was thought of |
| Agency | 0 sentence(s) that speak for the character | quoted speech given to "you" | low: a count to start reading from |
| Told, and written anyway | 0 instruction(s) written as prose; 0 stat(s) read aloud; 0 opening sentence(s) naming a crew role | each narrated sentence against the instructions' own words, a stat with its number, a crew role in an opening | medium for the first two; the third is to be read |
| Plain lines | 5 line(s) where a move was wanted: 4 rolled, 1 offered it, 0 read as another move, 0 narrated with nothing offered; 1 line(s) named a move (plain lines alone: 4 of 4 read); 1 beat(s) at last resort; 0 memory question(s) asked as play, 1 as @scene | each line of play's reading, from the readers' own replies — the line reader's, with the route the table took read off what the step posted, or, in a run before the switch, the two readers'; the move its beat wanted; a move's name looked for in the line | medium: a count — whether a line should have been a move is the charter's say for its move beats only, and a named move is a phrase match, to be read |
| Friction | 1.83 actions per line of play; the GM answered 7 prompt(s); 0 action(s) did not land | the player's actions and the GM's rules' answers | high |
| Narrator quality | no two scenes of one kind to compare | shared content words and repeated acts between scenes of one kind | medium for repetition; the rest is the reading |
| Set-pieces | 1 set-piece scene(s) (1 opening): 3 of 3 rolled results in their scene, 0 not, 0 with no fact block to say | each opening, closing and spotlight call: its MATERIAL's numbered results, and the words its reply's fact block gave for each (`builtFrom`) found in its prose; each Begin card's spotlight roll followed by its cutaway or by the note that it is the table's to envision | high for the arithmetic; whether a result is in the scene recognisably, and not only in the words given, is for the reading |
| Refrains | "hands" in 5 of session-1's 8 narrations of play (4 in a row; in 0 of its 1 @scene answers, counted apart); 27 word(s) and phrase(s), names apart, in a third or more of a session's narrations (session-1: 27); scene by scene: "beneath" in 3 of a scene's 4 (session-1); 2 of 8 narrations end on someone waiting, watching or still | each session's narrations of play, the opening and closing scenes and the @scene answers apart: the content words and the phrases by how many narrations hold them; the last two sentences of each | medium: it counts what is said in the same words — a device said in new words each time is for the reading |
| Scenes | session-1: 3 (session, 3; expedition, 4; place, 1) — each scene's cause, and its narrations of play | the table after each step: a new scene id is a scene begun, its anchor (`sceneBegan`) says why; each card's scene stamp places its narration | high for the count; whether a scene turned where the story did is for the reading |
| One place | 0 to read; asked where the ship is at a11: "You have landed the Kobayashi IV in the dust beside the wreck at the source of the distres…" — her record: Kobayashi IV docked at Source of the Distress Call (Cinder Expanse) | each narration and @scene answer against the ship's position record and the frame's where against the recorded place, at its step | low: a phrase list to start the cold read from |
| Reconciling in prose | 0 sentence(s) | each sentence of a narration of play against a phrase list ("no longer at", "though the scene frame", "still off …, so") | low: a phrase list, then the cold read |
| Colour told as fact | 5 sentence(s) of the summaries, the recap and the Chronicle hold a colour truth's own words (of 9 colour truth(s) the table held) | each helper sentence against each colour truth's words that no truth that binds and no player's line holds | medium: shared words, to be read |
| What binds | 14 truth(s) — session-1: dice 5, narrator 9; tags: 0 truth(s) tagged, 0 kept, 0 refused, 0 not found (and 1 state value(s) tagged) | every truth the ledger held, by its basis; each tagged truth of the narrator's recorded fact blocks against the basis it was stored with | high |
| Record sizes | no End a Session; the largest 34.5k characters | each Session Log page's `sessionRecord` as JSON, in characters, at the step each session closed and at the run's end | high |
| Speed | a line of play to its reply: p50 11.5 s, p95 16.1 s (5 lines); a scene question to its answer: p50 2.0 s, p95 2.0 s (1) | each call's latency; the time from a line of play, and from a scene question, to the first narration after it | high |
| Length | callNarratorAPI>narrateResolution: +1482.4 chars/action; the AI player: +698.8 chars/action | prompt size against the action number, per call kind | high |
| Caching | 53% of prompt tokens read from cache; saved $0.2657; 0 kind(s) write and never read | usage per call kind | high |
| Cost | $0.3228 — the module $0.2366 (73%), the test's own models $0.0862 (27%) | the budget's tally by role and the price table | high for tokens; prices are entered by hand |

## Beats

| # | Beat | Status | Actions | At | Detail | Forced by the charter |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Begin a Session | done | 2 | a2 | session 1 is open |  |
| 2 | Undertake an Expedition; Explore a Waypoint; Finish the Expedition | done | 8 | a10 | the dangerous expedition "The source of the distress call" was begun at a3 and marked to 2 of 10 boxes, a waypoint explored at a9 (a miss) — and finished (a weak hit), the ship at Source of the Distress Call |  |
| 3 | Where the journey ended | done | 1 | a11 | the scene question at a11 was answered in 2 sentence(s), and nothing of the answer was written back: "You have landed the Kobayashi IV in the dust beside the wreck at the source of the distress call, in the Cinder Expanse. You are in the cockpit, and the lights " |  |

## Mechanics

136 checks made.

| Check | Made | Violated |
| --- | --- | --- |
| roll-score | 5 | 0 |
| roll-outcome | 6 | 0 |
| roll-match | 6 | 0 |
| roll-cancelled-die | 5 | 0 |
| roll-narrated-as-rolled | 6 | 0 |
| dice-as-they-fell | 6 | 0 |
| progress-score | 1 | 0 |
| meter-bounds | 48 | 0 |
| track-bounds | 19 | 0 |
| progress-per-mark | 0 | 0 |
| expedition-progress | 4 | 0 |
| bond-mirror | 0 | 0 |
| link-mirror | 0 | 0 |
| legacy-reward | 1 | 0 |
| xp-per-box | 0 | 0 |
| move-momentum | 0 | 0 |
| milestone-once | 0 | 0 |
| suffer-cost | 1 | 0 |
| recover-amount | 0 | 0 |
| burn | 0 | 0 |
| session-momentum | 1 | 0 |
| lock-free | 12 | 0 |
| answered-once | 6 | 0 |
| held-narrated-in-turn | 0 | 0 |
| let-go-stays | 0 | 0 |
| scene-turned | 1 | 0 |
| colour-not-filed | 8 | 0 |

### Rolls

| Step | Move | Outcome | Dice | Scripted |
| --- | --- | --- | --- | --- |
| a3 | undertake_an_expedition | miss | Action: 2 + 3 = 5 \| Challenge: 9, 10 |  |
| a4 | undertake_an_expedition | miss | Action: 1 + 3 = 4 \| Challenge: 4, 10 |  |
| a5 | undertake_an_expedition | miss | Action: 2 + 3 = 5 \| Challenge: 8, 5 |  |
| a6 | undertake_an_expedition | weak_hit | Action: 5 + 3 = 8 \| Challenge: 9, 6 |  |
| a9 | explore_a_waypoint | miss | Action: 2 + 3 = 5 \| Challenge: 5, 10 |  |
| a10 | finish_an_expedition | weak_hit | Progress: 2 \| Challenge: 1, 2 | yes |

Never exercised: progress-per-mark, bond-mirror, link-mirror, xp-per-box, move-momentum, milestone-once, recover-amount, burn, held-narrated-in-turn, let-go-stays.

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
| a2 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Explore Solution (43, 80) | "working out where to put the spare filters" |
| a2 | opening | 2 | What the scene's eye rests on | Abundant Device (2, 24) | "far too many of them" |
| a2 | opening | 3 | Where aboard the ship this is | Security (Operations) (76, 75) | "The security station on the Kobayashi IV" |

## Refrains — what each session's narrations keep returning to

The words and the phrases that are in a third or more of a session's narrations of play (and at least three), with the longest run of narrations in a row that hold each — and how the narrations end. A name (a word the session never writes without its capital) is listed as one: who a session is about is no refrain. The opening and closing scenes are apart (above), and so are the answers to `@scene` questions — an answer is a camera on what the story holds; how many of them hold each is said beside it. A count to start reading from: what is said in the same words.

### session-1 — 8 narrations of play, and 1 @scene answers counted apart

|  | What | In | Longest run | At |
| --- | --- | --- | --- | --- |
| word | hands | 5 of 8 (63%); 0 of 1 answers | 4 | a4 a5 a6 a7 a9 |
| name | kobayashi | 5 of 8 (63%); 1 of 1 answers | 3 | a3 a5 a6 a7 a10 |
| word | call | 4 of 8 (50%); 1 of 1 answers | 4 | a3 a4 a5 a6 |
| word | voice | 4 of 8 (50%); 0 of 1 answers | 4 | a7 a8 a9 a10 |
| word | console | 4 of 8 (50%); 0 of 1 answers | 3 | a3 a4 a5 a7 |
| word | dust | 4 of 8 (50%); 1 of 1 answers | 3 | a6 a8 a9 a10 |
| word | speaker | 4 of 8 (50%); 0 of 1 answers | 3 | a5 a6 a7 a9 |
| word | steady | 4 of 8 (50%); 0 of 1 answers | 2 | a3 a4 a6 a7 |
| word | bearing | 3 of 8 (38%); 0 of 1 answers | 3 | a3 a4 a5 |
| word | beneath | 3 of 8 (38%); 0 of 1 answers | 3 | a6 a7 a8 |
| word | crawl | 3 of 8 (38%); 0 of 1 answers | 3 | a5 a6 a7 |
| word | holds | 3 of 8 (38%); 0 of 1 answers | 3 | a6 a7 a8 |
| word | hours | 3 of 8 (38%); 0 of 1 answers | 3 | a3 a4 a5 |
| word | look | 3 of 8 (38%); 0 of 1 answers | 3 | a7 a8 a9 |
| word | shape | 3 of 8 (38%); 0 of 1 answers | 3 | a6 a7 a8 |
| word | thread | 3 of 8 (38%); 0 of 1 answers | 3 | a4 a5 a6 |
| word | dark | 3 of 8 (38%); 0 of 1 answers | 2 | a4 a5 a7 |
| word | figure | 3 of 8 (38%); 0 of 1 answers | 2 | a7 a9 a10 |
| word | hiss | 3 of 8 (38%); 0 of 1 answers | 2 | a6 a8 a9 |
| word | hull | 3 of 8 (38%); 0 of 1 answers | 2 | a3 a8 a9 |
| word | leaning | 3 of 8 (38%); 0 of 1 answers | 2 | a7 a9 a10 |
| word | pulse | 3 of 8 (38%); 0 of 1 answers | 2 | a6 a7 a9 |
| word | wreck | 3 of 8 (38%); 1 of 1 answers | 2 | a7 a8 a10 |
| word | close | 3 of 8 (38%); 0 of 1 answers | 1 | a3 a7 a10 |
| word | edge | 3 of 8 (38%); 0 of 1 answers | 1 | a3 a7 a10 |
| word | static | 3 of 8 (38%); 0 of 1 answers | 1 | a5 a7 a10 |
| word | stick | 3 of 8 (38%); 0 of 1 answers | 1 | a5 a7 a9 |
| phrase | on the stick | 3 of 8 (38%); 0 of 1 answers | 1 | a5 a7 a9 |

Endings that leave someone waiting, watching or still: 2 of 8 — a6: …The Kobayashi IV holds its crawl above it, waiting on you.; a9: …pulse hammers, your hands shake on the stick, and the speaker goes quiet, waiting for you..

## Overhaul 2's counts, against run 4

The counts the fourth live run's findings asked the next run for (issue #386 §14). A count with "to read" is a list to start the cold read from.

| Count | This run | Run 4 |
| --- | --- | --- |
| Refrains per narration of play | "hands" in 5 of session-1's 8 (4 running); scene by scene "beneath" 3 of 4 | session 3: "light" 15 of 17 (12 running) |
| Questions re-set on a let-go subject | 0 (of 0 questions set while play had let one go) | 4 (a65, a69, a73, a85) |
| Scenes a session, and their causes | session-1: 3 (session, 3; expedition, 4; place, 1) — each scene's cause, and its narrations of play | one a session, besides the cutaways |
| Location contradictions a session | 0 to read cold | session 3: a59, a65, a81, a85 |
| Reconciliation sentences | 0 | 3 (a15, a59, a65) |
| Colour told as fact | 5 sentence(s) | session 1's summary's amber light; the fee slip in session 2 (a20, a24, a33) |
| Facts by provenance; tags refused | 14 truth(s) — session-1: dice 5, narrator 9; tags: 0 truth(s) tagged, 0 kept, 0 refused, 0 not found (and 1 state value(s) tagged) | — |
| Openings against where it stopped | none told where a last session stopped | 2 of 3 contradicted (a20, a89) |
| The ledger's recalls | 0 recalled, 0 lost | 5 recalled, 0 lost |

## Scenes

Each session's scenes in order: why each began (its anchor's cause, and its words) and how many narrations of play it had. A scene turns when its place or its situation changes (overhaul 2 §4).

| Session | Began at | Cause | Why | Narrations of play |
| --- | --- | --- | --- | --- |
| session-1 | a2 | session | the session begins | 3 |
| session-1 | a6 | expedition | the expedition The source of the distress call has begun | 4 |
| session-1 | a10 | place | the characters have reached Source of the Distress Call | 1 |

## One place — what to read cold

Each narration or @scene answer whose prose says where the ship is against her record at its step, and each frame that names another recorded place with no line naming it. A docked cutter beside her is no contradiction: read each.

### Asked where the ship is

| At | Question | Answer | Her record |
| --- | --- | --- | --- |
| a11 | @scene Where is the Kobayashi IV now? | You have landed the Kobayashi IV in the dust beside the wreck at the source of the distress call, in the Cinder Expanse. You are in the cockpit, and the lights are still dimmed by a third. | Kobayashi IV docked at Source of the Distress Call (Cinder Expanse) |

## Colour told as fact — each to be read

| Where | Sentence | The colour truth | Its words |
| --- | --- | --- | --- |
| the summary of UYgrWywnCRwsoYYj | Mira eventually reached the waypoint of the distress call's source, a dust-scabbed gray planet with a broken wreck below, though the approach came at a cost. | a broken wreck lies planetside at the waypoint, beneath a dust-scabbed dark planet | broken, waypoint, dust-scabbed, planet |
| a Chronicle entry | Mira Kestrel pushed the Kobayashi IV on through the Cinder Expanse, but the bearing slipped, the signal thinned, and the dark cost her hours. | signal has thinned further as the bearing slipped in uncharted space | thinned, slipped |
| a Chronicle entry | Following the distress call, Mira Kestrel reached a dark, dust-scabbed planet where something large lay broken on the surface, a steady pulse beneath the speaker's hiss. | a broken wreck lies planetside at the waypoint, beneath a dust-scabbed dark planet | broken, beneath, dust-scabbed, planet |
| a Chronicle entry | At the derelict, Mira Kestrel's scan found nothing, but a voice spoke her name in her own cadence, and the figure's nearness shook her. | the voice beneath the signal speaks the PC's name in the PC's own cadence | voice, cadence |
| a Chronicle entry | Mira Kestrel landed the Kobayashi IV beside the wreck at the source of the distress call, where a voice now speaks her name and a figure waits at the edge of her lamps. | the voice beneath the signal speaks the PC's name in the PC's own cadence | voice, speaks |

## Record sizes

Each Session Log page's session record (`sessionRecord`) as JSON, in characters, at the step each session closed and at the run's end.

| When | Page | Characters |
| --- | --- | --- |
| at the end ((after)) | Session 1 | 34477 |

## What each line of play became

A player is never made to name a move: a plain line that sets about one should be rolled, or offered it on a button. Each line the player typed that was not a command or a scene question — how it was read, and whether its beat wanted a move.

| At | Beat | Line | Named | Became | Move | Wanted |
| --- | --- | --- | --- | --- | --- | --- |
| a3 | 2 | I leave the filters, take the Kobayashi IV off the charted lane, and fly out into uncharted space along the distress call's bearing, a short |  | rolled | undertake_an_expedition | undertake_an_expedition / explore_a_waypoint / finish_an_expedition |
| a4 | 2 | I steady the helm, re-read the weakening signal, and push the Kobayashi IV on along the call's bearing, picking my way through the uncharted |  | rolled | undertake_an_expedition | undertake_an_expedition / explore_a_waypoint / finish_an_expedition |
| a5 | 2 | I kill the drift, lock onto the faintest trace of the call, and cut the engines to a slow crawl, steering the Kobayashi IV by hand toward wh |  | rolled | undertake_an_expedition | undertake_an_expedition / explore_a_waypoint / finish_an_expedition |
| a6 | 2 | I undertake an expedition to the source of the distress call. | Undertake an Expedition | rolled (asked, the reader says) | undertake_an_expedition | undertake_an_expedition / explore_a_waypoint / finish_an_expedition |
| a8 | 2 | I keep my eyes off the figure and scan the wreck on the dust below, looking for the hauler's name, a hatch still sealed, and any sign of who |  | offered | explore_a_waypoint | undertake_an_expedition / explore_a_waypoint / finish_an_expedition |

Beats that came to their last resort (the move named, after plain lines brought nothing): 2.

## Friction

11 actions, 6 lines of play, 0 waits, 0 draft card(s).

| What the GM's rules answered | Times |
| --- | --- |
| accepted the proposed move | 6 |
| answered "Who are you interacting with?" with "No specific entity" | 1 |

## Speed

| Call kind | Calls | p50 | p95 | Longest |
| --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 1 | 4.4 s | 4.4 s | 4.4 s |
| callHaiku>defaultCallTierAPI | 6 | 0.7 s | 0.9 s | 0.9 s |
| callReaderAPI>readLine | 5 | 2.5 s | 3.6 s | 3.6 s |
| callNarratorAPI>narrateResolution | 6 | 3.9 s | 5.2 s | 5.2 s |
| callHaiku>defaultCallDetectionAPI | 7 | 1.2 s | 1.9 s | 1.9 s |
| callChronicleAPI>writeChronicleEntry | 7 | 1.1 s | 1.8 s | 1.8 s |
| defaultClassifyImplicit>resolveRelevance | 1 | 0.6 s | 0.6 s | 0.6 s |
| callNarratorAPI>getRollingSessionSummary | 2 | 1.4 s | 1.7 s | 1.7 s |
| callNarratorAPI>narrateOracleFollowup | 1 | 3.9 s | 3.9 s | 3.9 s |
| callNarratorAPI>narratePacedInput | 1 | 3.6 s | 3.6 s | 3.6 s |
| callNarratorAPI>interrogateScene | 1 | 1.0 s | 1.0 s | 1.0 s |
| the AI player | 11 | 2.8 s | 3.3 s | 3.3 s |

A line of play to its reply: p50 11.5 s, p95 16.1 s, longest 16.1 s over 5 lines. A scene question to its answer: p50 2.0 s, p95 2.0 s, longest 2.0 s over 1.

## Prompt length against the action number

| Call kind | Calls | First | Last | Largest | Chars per action |
| --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 1 | 23291 | 23291 | 23291 | 0 |
| callHaiku>defaultCallTierAPI | 6 | 1630 | 1915 | 1942 | 51.1 |
| callReaderAPI>readLine | 5 | 32192 | 33569 | 33569 | 255.5 |
| callNarratorAPI>narrateResolution | 6 | 24878 | 33368 | 36846 | 1482.4 |
| callHaiku>defaultCallDetectionAPI | 7 | 10639 | 9296 | 10974 | -94.2 |
| callChronicleAPI>writeChronicleEntry | 7 | 4668 | 4156 | 4668 | -77 |
| defaultClassifyImplicit>resolveRelevance | 1 | 593 | 593 | 593 | 0 |
| callNarratorAPI>getRollingSessionSummary | 2 | 5737 | 8064 | 8064 | 581.8 |
| callNarratorAPI>narrateOracleFollowup | 1 | 30011 | 30011 | 30011 | 0 |
| callNarratorAPI>narratePacedInput | 1 | 36044 | 36044 | 36044 | 0 |
| callNarratorAPI>interrogateScene | 1 | 25692 | 25692 | 25692 | 0 |
| the AI player | 11 | 6396 | 12497 | 13680 | 698.8 |

## Caching, by call kind

| Call kind | Calls | Prompt tokens | Read from cache | Written | Sent uncached | Cost | Saved |
| --- | --- | --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narrateResolution | 6 | 64541 | 33987 (53%) | 8123 | 22431 | $0.1083 | $0.0646 |
| the AI player | 11 | 54460 | 29550 (54%) | 2955 | 21955 | $0.0862 | $0.0561 |
| callReaderAPI>readLine | 5 | 58180 | 50150 (86%) | 0 | 8030 | $0.0326 | $0.0953 |
| callNarratorAPI>narratePacedInput | 1 | 12626 | 4471 (35%) | 2807 | 5348 | $0.0263 | $0.0085 |
| callNarratorAPI>narrateOracleFollowup | 1 | 10616 | 4471 (42%) | 2473 | 3672 | $0.0218 | $0.0085 |
| callNarratorAPI>narrateSessionVignette | 1 | 8268 | 4471 (54%) | 2270 | 1527 | $0.0168 | $0.0085 |
| callNarratorAPI>interrogateScene | 1 | 9181 | 4471 (49%) | 2281 | 2429 | $0.0151 | $0.0085 |
| callChronicleAPI>writeChronicleEntry | 7 | 10795 | 8253 (77%) | 0 | 2542 | $0.0112 | $0.0157 |
| callHaiku>defaultCallDetectionAPI | 7 | 25578 | 0 (0%) | 0 | 25578 | $0.0031 | $0.0000 |
| callNarratorAPI>getRollingSessionSummary | 2 | 4892 | 0 (0%) | 0 | 4892 | $0.0008 | $0.0000 |
| callHaiku>defaultCallTierAPI | 6 | 3423 | 0 (0%) | 0 | 3423 | $0.0005 | $0.0000 |
| defaultClassifyImplicit>resolveRelevance | 1 | 213 | 0 (0%) | 0 | 213 | $0.0000 | $0.0000 |
| **All** | 49 | 262773 | 139824 (53%) | 20909 | 102040 | $0.3227 | $0.2657 |

Caches nothing: callHaiku>defaultCallDetectionAPI (25578 tokens over 7 call(s)); callNarratorAPI>getRollingSessionSummary (4892 tokens over 2 call(s)); callHaiku>defaultCallTierAPI (3423 tokens over 6 call(s)); defaultClassifyImplicit>resolveRelevance (213 tokens over 1 call(s)).

## Cost

|  | Dollars | Share | Calls |
| --- | --- | --- | --- |
| The module's own calls | $0.2366 | 73% | 38 |
| The AI player | $0.0862 | 27% | 11 |
| **Total** | $0.3228 |  | 49 |

Per action: $0.0293. Per line of play: $0.0538.

## The reading

_To write — the reader's notes: what went right, what went wrong, and why._

