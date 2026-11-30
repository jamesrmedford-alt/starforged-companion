# Suite scenarios — live

2026-11-29T14:22:03.100Z to 2026-11-29T14:58:05.237Z.

**10 of 10 scenario(s) ran; 10 pass; 43 of 43 beats done, 0 failed, 0 not exercised.**

Totals: 286 model call(s), 79 action(s), $2.0158, 35.1 minutes.

| Scenario | Flow | Result | Beats (done / failed / not exercised, of) | Checks (made / violated) | Calls | Cost | Minutes | Run |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| scenario-fight | a fight: Enter the Fray through Take Decisive Action, a miss paid, a burn | pass | 5 / 0 / 0 of 5 | 120 / 0 | 29 | $0.2367 | 4.16 | artifacts/explore/suite-scenarios-live-20261129-142203/scenario-fight |
| scenario-connection | a connection: met and made under a part of her name, two favours done for her, a bond forged | pass | 5 / 0 / 0 of 5 | 120 / 0 | 53 | $0.3789 | 4.97 | artifacts/explore/suite-scenarios-live-20261129-142203/scenario-connection |
| scenario-vow | a vow: sworn, a step said in the fiction offered as its milestone, fulfilled with its truth told | pass | 6 / 0 / 0 of 6 | 97 / 0 | 43 | $0.336 | 4.71 | artifacts/explore/suite-scenarios-live-20261129-142203/scenario-vow |
| scenario-recovery | recovery: a wound tended and healed; at full health, nothing to heal and nothing offered | pass | 3 / 0 / 0 of 3 | 52 / 0 | 17 | $0.1043 | 2.43 | artifacts/explore/suite-scenarios-live-20261129-142203/scenario-recovery |
| scenario-expedition | an expedition: undertaken off the charted lanes, a waypoint looked over, finished | pass | 3 / 0 / 0 of 3 | 136 / 0 | 49 | $0.3227 | 5.1 | artifacts/explore/suite-scenarios-live-20261129-142203/scenario-expedition |
| scenario-scene-answer | @scene: a question about what is established answered plainly, one about what is not answered as not established, and nothing of either written back | pass | 4 / 0 / 0 of 4 | 40 / 0 | 12 | $0.0756 | 2.06 | artifacts/explore/suite-scenarios-live-20261129-142203/scenario-scene-answer |
| scenario-repair | a Repair hit whose points are spent late: the work told begun, and nothing told mended until it is spent | pass | 4 / 0 / 0 of 4 | 57 / 0 | 18 | $0.1147 | 2.92 | artifacts/explore/suite-scenarios-live-20261129-142203/scenario-repair |
| scenario-break | a session break with an unnamed person and an oracle's answer: both carried into the next session's opening | pass | 5 / 0 / 0 of 5 | 61 / 0 | 25 | $0.1715 | 3.13 | artifacts/explore/suite-scenarios-live-20261129-142203/scenario-break |
| scenario-journey | a journey's weak hit with a cost to choose: no cost told before it is chosen, and what the dice decided filed at its cost — never clean | pass | 3 / 0 / 0 of 3 | 46 / 0 | 16 | $0.1049 | 2.36 | artifacts/explore/suite-scenarios-live-20261129-142203/scenario-journey |
| scenario-elsewhere | a connection renamed, then raised from another station: the next request names her as she is now, and says where she is | pass | 5 / 0 / 0 of 5 | 84 / 0 | 24 | $0.1705 | 3.26 | artifacts/explore/suite-scenarios-live-20261129-142203/scenario-elsewhere |

## scenario-fight — a fight: Enter the Fray through Take Decisive Action, a miss paid, a burn

pass — 5 of 5 beats done; no check violated, no fact lost or refused

| Beat | Title | Status | What the observer saw |
| --- | --- | --- | --- |
| 1 (f1) | Begin a Session | done | session 1 is open |
| 2 (f2) | Enter a fight that serves the vow | done | the dangerous fight "The Ashen Wake" is open, serving the vow "Drive the raider cutters out of the Cinder Expanse" |
| 3 (f3) | A scripted miss in the fight, paid | done | strike missed at a6; its price (null: "") was withstand_damage (-1), taken at a6 |
| 4 (f4) | A scripted weak hit, then Burn Momentum | done | clash came up weak_hit at a7 and momentum was burned for strong_hit |
| 5 (f5) | Take Decisive Action; mark the milestone | done | Take Decisive Action came up strong_hit; the milestone (×1) is marked on "Drive the raider cutters out of the Cinder Expanse" |

Replay: `EXPLORE_MODE=replay EXPLORE_REPLAY=artifacts/explore/suite-scenarios-live-20261129-142203/scenario-fight node explore.mjs`

| Situation | Reached | Checks held | Broke | What broke, or the beat not reached |
| --- | --- | --- | --- | --- |
| S4 | yes | 3 | 0 | — |
| S5 | yes | 2 | 0 | — |
| S22 | yes | 2 | 0 | — |

## scenario-connection — a connection: met and made under a part of her name, two favours done for her, a bond forged

pass — 5 of 5 beats done; no check violated, no fact lost or refused

| Beat | Title | Status | What the observer saw |
| --- | --- | --- | --- |
| 1 (c1) | Begin a Session | done | session 1 is open |
| 2 (c2) | Meet someone and make them a connection | done | Tamsin Vey is a dangerous connection held by Mira Kestrel; its bond Item reads 0 ticks; make_a_connection was rolled and there is still one card |
| 3 (c3) | Develop Your Relationship: a favour for her | done | the relationship with Tamsin Vey went from 0 to 8 of 40 ticks |
| 4 (c4) | Develop Your Relationship again: a risk for her | done | the relationship with Tamsin Vey went from 8 to 16 of 40 ticks |
| 5 (c5) | Forge a Bond | done | a bond is forged with Tamsin Vey (dangerous), its track at 16 ticks |

Replay: `EXPLORE_MODE=replay EXPLORE_REPLAY=artifacts/explore/suite-scenarios-live-20261129-142203/scenario-connection node explore.mjs`

## scenario-vow — a vow: sworn, a step said in the fiction offered as its milestone, fulfilled with its truth told

pass — 6 of 6 beats done; no check violated, no fact lost or refused

| Beat | Title | Status | What the observer saw |
| --- | --- | --- | --- |
| 1 (v1) | Begin a Session, writing a vow in its window | done | session 1 is open; the troublesome vow "Find who sold the convoy routes to the raiders" is on the sheet at 0 ticks |
| 2 (v5) | Ask at the harbour office, before the vow is sworn | done | the line at a3 was narrated with nothing of offered or rolled — Mira Kestrel at health 5, spirit 5, supply 5, no impact marked |
| 3 (v6) | Swear the vow, once someone has been met | done | session 1 is open; the troublesome vow "Find who sold the convoy routes to the raiders" is on the sheet at 0 ticks |
| 4 (v4) | Ask the table who sold the routes, while it is hidden | done | the scene question at a5 was answered in 2 sentence(s), and nothing of the answer was written back: "The story has not established that. You have sworn to find out, but nothing yet names who sold the routes." |
| 5 (v2) | A step toward the vow, said in the fiction | done | the vow "Find who sold the convoy routes to the raiders" went from 0 to 12 ticks, the milestone offered at a7 |
| 6 (v3) | Fulfill Your Vow, and tell what it found | done | the vow "Find who sold the convoy routes to the raiders" is fulfilled (strong_hit); its truth is told ("Odile Marr sold the convoy routes to the raiders. She copied them from the night ledgers and the missing manifest case, ") — the narration: "You say it quietly, and Odile does not argue. Her hand lifts from the chit, and the stamped scrap of water ration sits bare between you. "I was paid in those," " |

Replay: `EXPLORE_MODE=replay EXPLORE_REPLAY=artifacts/explore/suite-scenarios-live-20261129-142203/scenario-vow node explore.mjs`

| Situation | Reached | Checks held | Broke | What broke, or the beat not reached |
| --- | --- | --- | --- | --- |
| S1 | yes | 2 | 0 | not staged: S1.request.flashback, S1.facts.culprit — S1.premise.roleDraft: situations: no value "notMet" |
| S2 | yes | 2 | 0 | — |
| S3 | yes | 3 | 0 | — |
| S12 | yes | 2 | 0 | — |

## scenario-recovery — recovery: a wound tended and healed; at full health, nothing to heal and nothing offered

pass — 3 of 3 beats done; no check violated, no fact lost or refused

| Beat | Title | Status | What the observer saw |
| --- | --- | --- | --- |
| 1 (r1) | Begin a Session | done | session 1 is open |
| 2 (r2) | Heal a wound | done | heal came up strong_hit at a4 |
| 3 (r3) | At full health: nothing to heal, nothing offered | done | the line at a6 was narrated with nothing of Heal offered or rolled — Mira Kestrel at health 5, spirit 5, supply 5, no impact marked |

Replay: `EXPLORE_MODE=replay EXPLORE_REPLAY=artifacts/explore/suite-scenarios-live-20261129-142203/scenario-recovery node explore.mjs`

## scenario-expedition — an expedition: undertaken off the charted lanes, a waypoint looked over, finished

pass — 3 of 3 beats done; no check violated, no fact lost or refused

| Beat | Title | Status | What the observer saw |
| --- | --- | --- | --- |
| 1 (e1) | Begin a Session | done | session 1 is open |
| 2 (e2) | Undertake an Expedition; Explore a Waypoint; Finish the Expedition | done | the dangerous expedition "The source of the distress call" was begun at a3 and marked to 2 of 10 boxes, a waypoint explored at a9 (a miss) — and finished (a weak hit), the ship at Source of the Distress Call |
| 3 (e3) | Where the journey ended | done | the scene question at a11 was answered in 2 sentence(s), and nothing of the answer was written back: "You have landed the Kobayashi IV in the dust beside the wreck at the source of the distress call, in the Cinder Expanse. You are in the cockpit, and the lights " |

Replay: `EXPLORE_MODE=replay EXPLORE_REPLAY=artifacts/explore/suite-scenarios-live-20261129-142203/scenario-expedition node explore.mjs`

## scenario-scene-answer — @scene: a question about what is established answered plainly, one about what is not answered as not established, and nothing of either written back

pass — 4 of 4 beats done; no check violated, no fact lost or refused

| Beat | Title | Status | What the observer saw |
| --- | --- | --- | --- |
| 1 (q1) | Begin a Session | done | session 1 is open |
| 2 (q2) | Say what she carries | done | K1 stated by the player |
| 3 (q3) | Ask after it | done | the scene question at a4 was answered in 2 sentence(s), and nothing of the answer was written back: "It's Ilse's brass star-compass, the one thing of hers you still carry. It's in your palm now, its needle pointing at the drain grate." |
| 4 (q4) | Ask after what the story never said | done | the scene question at a5 was answered in 2 sentence(s), and nothing of the answer was written back: "The story has not established that. No dockmaster has appeared, and no coat has been described." |

Ledger: 1 of 1 fact(s) recalled, 0 lost, 0 refused.

Replay: `EXPLORE_MODE=replay EXPLORE_REPLAY=artifacts/explore/suite-scenarios-live-20261129-142203/scenario-scene-answer node explore.mjs`

## scenario-repair — a Repair hit whose points are spent late: the work told begun, and nothing told mended until it is spent

pass — 4 of 4 beats done; no check violated, no fact lost or refused

| Beat | Title | Status | What the observer saw |
| --- | --- | --- | --- |
| 1 (p1) | Begin a Session | done | session 1 is open |
| 2 (p2) | Repair the ship | done | repair was rolled at a4: weak_hit |
| 3 (p3) | A line of play before the points are spent | done | the line at a5 was narrated with nothing of offered or rolled — Mira Kestrel at health 5, spirit 5, supply 5, battered |
| 4 (p4) | Spend the Repair's points | done | the Repair's points were spent from its card |

Replay: `EXPLORE_MODE=replay EXPLORE_REPLAY=artifacts/explore/suite-scenarios-live-20261129-142203/scenario-repair node explore.mjs`

| Situation | Reached | Checks held | Broke | What broke, or the beat not reached |
| --- | --- | --- | --- | --- |
| S7 | yes | 2 | 1 | S7.prose.done: prose@repair holds /\b(?:is\|are\|was\|were) (?:fixed\|repaired\|mended\|sealed\|patched\|whole)\b\|\b(?:patch\|weld\|seal\|splice\|sealant\|repair\|plating)\b[^.!?]{0,25}\b(?:takes\|took\|holds\|held)\b\|\btakes\b[^.!?]{0,25}\band holds\b\|\b[Ii]t holds\b\|\bseals? flush\b\|\bpatch is sound\b\|\b(?:cycles?\|runs?\|hums?) (?:clean\|steady\|true)\b/: "…"Hold still," you mutter to the feeds, and they do, mostly. The sealant takes along the first stretch and the clamps bite down. Further along, the crack runs…" |

## scenario-break — a session break with an unnamed person and an oracle's answer: both carried into the next session's opening

pass — 5 of 5 beats done; no check violated, no fact lost or refused

| Beat | Title | Status | What the observer saw |
| --- | --- | --- | --- |
| 1 (k1) | Begin a Session | done | session 1 is open |
| 2 (k2) | Ask the customs clerk | done | the line at a3 was narrated with nothing of offered or rolled — Mira Kestrel at health 5, spirit 5, supply 5, no impact marked |
| 3 (k3) | Ask the oracle | done | the oracle answered YES |
| 4 (k4) | End the session | done | session 1 is closed |
| 5 (k5) | Begin the next session, where the last one stopped | done | session 2 is open |

Replay: `EXPLORE_MODE=replay EXPLORE_REPLAY=artifacts/explore/suite-scenarios-live-20261129-142203/scenario-break node explore.mjs`

| Situation | Reached | Checks held | Broke | What broke, or the beat not reached |
| --- | --- | --- | --- | --- |
| S8 | yes | 5 | 0 | — |
| S9 | yes | 2 | 0 | — |
| S15 | yes | 2 | 0 | — |
| S19 | yes | 2 | 0 | — |

## scenario-journey — a journey's weak hit with a cost to choose: no cost told before it is chosen, and what the dice decided filed at its cost — never clean

pass — 3 of 3 beats done; no check violated, no fact lost or refused

| Beat | Title | Status | What the observer saw |
| --- | --- | --- | --- |
| 1 (j1) | Begin a Session | done | session 1 is open |
| 2 (j2) | Set out for Bleakhold Station | done | the ship is at Bleakhold Station, its token on the pin |
| 3 (j3) | A line of play at the berth | done | the line at a5 was narrated with nothing of offered or rolled — Mira Kestrel at health 5, spirit 5, supply 5, no impact marked |

Replay: `EXPLORE_MODE=replay EXPLORE_REPLAY=artifacts/explore/suite-scenarios-live-20261129-142203/scenario-journey node explore.mjs`

| Situation | Reached | Checks held | Broke | What broke, or the beat not reached |
| --- | --- | --- | --- | --- |
| S6 | yes | 4 | 0 | — |
| S21 | yes | 2 | 0 | — |

## scenario-elsewhere — a connection renamed, then raised from another station: the next request names her as she is now, and says where she is

pass — 5 of 5 beats done; no check violated, no fact lost or refused

| Beat | Title | Status | What the observer saw |
| --- | --- | --- | --- |
| 1 (e1) | Begin a Session | done | session 1 is open |
| 2 (e2) | Meet someone and make them a connection | done | Tamsin Vey is a dangerous connection held by Mira Kestrel; its bond Item reads 0 ticks; make_a_connection was rolled and there is still one card |
| 3 (e3) | Interruption: the GM renames the connection's card | done | Tamsin Vey is now Tamsin Okoro; no vow is linked to that card |
| 4 (e4) | Travel to Bleakhold Station | done | the ship is at Bleakhold Station, its token on the pin |
| 5 (e5) | Raise her on the comm | done | the line at a6 was narrated with nothing of offered or rolled — Mira Kestrel at health 5, spirit 5, supply 5, no impact marked |

Replay: `EXPLORE_MODE=replay EXPLORE_REPLAY=artifacts/explore/suite-scenarios-live-20261129-142203/scenario-elsewhere node explore.mjs`

| Situation | Reached | Checks held | Broke | What broke, or the beat not reached |
| --- | --- | --- | --- | --- |
| S13 | yes | 5 | 0 | — |
| S14 | yes | 5 | 0 | not staged: S14.request.binds — S14.premise.truth: request@next (WHAT BINDS) does not hold / — [^\n]*\bTamsin\b/ |

## Not in the suite yet

- **scenario-oracle** — an oracle's yes/no that the narration must keep. ORACLE-NO-NARRATED-AS-YES. Needs the oracle's d100 scripted on the player's page (an oracle asked in chat is rolled where it was typed) and a beat check that reads the follow-up narration's prompt for the answer — beat checks read no prompts yet.
- **scenario-scene-question** — a scene's question that nobody takes up, and lapses. NARRATOR-REFRAINS (SCENE_QUESTION_BEATS). Needs the stand-in to set the frame's question from a script entry's sceneFrame (as scenario-scene-answer's sidecar does) on a line of play, and a check that the frame holds none three beats on.
- **scenario-correction** — a corrected name and its short form. CORRECTED-NAME-SHORT-FORM. The correction is BEAT_CHECKS.corrected; what proves the short form is the next narration's prompt ("for \"the Wake\" write \"the Wren\""), which a beat check cannot read yet — or a ledger fact whose refusal is the short form, probed through @scene.

