# Suite scenarios — live

2026-12-01T15:27:54.386Z to 2026-12-01T16:02:55.426Z.

**10 of 10 scenario(s) ran; 9 walked, 1 not-exercised; 41 of 44 beats done, 0 failed, 3 not exercised.**

`walked` says the charter was walked and the mechanical checks and the ledger held. It reads no sentence of narration: the prose is `prose-score.mjs`'s and the reader's.

Totals: 303 model call(s), 84 action(s), $2.1601, 34.32 minutes.

| Scenario | Flow | Result | Beats (done / failed / not exercised, of) | Checks (made / violated) | Calls | Cost | Minutes | Run |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| scenario-fight | a fight: Enter the Fray through Take Decisive Action, a miss paid, a burn | walked | 5 / 0 / 0 of 5 | 119 / 0 | 30 | $0.2417 | 3.37 | artifacts/explore/suite-scenarios-live-20261201-152754/scenario-fight |
| scenario-connection | a connection: met and made under a part of her name, two favours done for her, a bond forged | walked | 5 / 0 / 0 of 5 | 127 / 0 | 52 | $0.3797 | 4.83 | artifacts/explore/suite-scenarios-live-20261201-152754/scenario-connection |
| scenario-vow | a vow: sworn, a step said in the fiction offered as its milestone, a second step, fulfilled with its truth told | walked | 7 / 0 / 0 of 7 | 111 / 0 | 46 | $0.3399 | 4.95 | artifacts/explore/suite-scenarios-live-20261201-152754/scenario-vow |
| scenario-recovery | recovery: a wound tended and healed; at full health, nothing to heal and nothing offered | walked | 3 / 0 / 0 of 3 | 52 / 0 | 19 | $0.1148 | 2.34 | artifacts/explore/suite-scenarios-live-20261201-152754/scenario-recovery |
| scenario-expedition | an expedition: undertaken off the charted lanes, a waypoint looked over, finished | not-exercised | 1 / 0 / 2 of 3 | 164 / 0 | 55 | $0.3833 | 5.92 | artifacts/explore/suite-scenarios-live-20261201-152754/scenario-expedition |
| scenario-scene-answer | @scene: a question about what is established answered plainly, one about what is not answered as not established, and nothing of either written back | walked | 4 / 0 / 0 of 4 | 40 / 0 | 12 | $0.0758 | 1.88 | artifacts/explore/suite-scenarios-live-20261201-152754/scenario-scene-answer |
| scenario-repair | a Repair hit whose points are spent late: the work told begun, and nothing told mended until it is spent | walked | 3 / 0 / 1 of 4 | 51 / 0 | 20 | $0.1242 | 2.61 | artifacts/explore/suite-scenarios-live-20261201-152754/scenario-repair |
| scenario-break | a session break with an unnamed person and an oracle's answer: both carried into the next session's opening | walked | 5 / 0 / 0 of 5 | 59 / 0 | 24 | $0.1786 | 2.65 | artifacts/explore/suite-scenarios-live-20261201-152754/scenario-break |
| scenario-journey | a journey's weak hit with a cost to choose: no cost told before it is chosen, and what the dice decided filed at its cost — never clean | walked | 3 / 0 / 0 of 3 | 46 / 0 | 16 | $0.1202 | 2.29 | artifacts/explore/suite-scenarios-live-20261201-152754/scenario-journey |
| scenario-elsewhere | a connection renamed, then raised from another station: the next request names her as she is now, and says where she is | walked | 5 / 0 / 0 of 5 | 93 / 0 | 29 | $0.2019 | 3.48 | artifacts/explore/suite-scenarios-live-20261201-152754/scenario-elsewhere |

## scenario-fight — a fight: Enter the Fray through Take Decisive Action, a miss paid, a burn

walked — 5 of 5 beats done; no check violated, no fact lost, refused or recalled only in part

| Beat | Title | Status | What the observer saw |
| --- | --- | --- | --- |
| 1 (f1) | Begin a Session | done | session 1 is open |
| 2 (f2) | Enter a fight that serves the vow | done | the dangerous fight "Raider cutter off Hollow Spire" is open, serving the vow "Drive the raider cutters out of the Cinder Expanse" |
| 3 (f3) | A scripted miss in the fight, paid | done | clash missed at a6; its price (null: "") was withstand_damage (-1), taken at a6 |
| 4 (f4) | A scripted weak hit, then Burn Momentum | done | clash came up weak_hit at a7 and momentum was burned for strong_hit |
| 5 (f5) | Take Decisive Action; mark the milestone | done | Take Decisive Action came up strong_hit; the milestone (×1) is marked on "Drive the raider cutters out of the Cinder Expanse" |

Replay: `EXPLORE_MODE=replay EXPLORE_REPLAY=artifacts/explore/suite-scenarios-live-20261201-152754/scenario-fight node explore.mjs`

| Situation | Reached | Checks held | Broke | What broke, or the beat not reached |
| --- | --- | --- | --- | --- |
| S4 | yes | 5 | 0 | — |
| S5 | yes | 2 | 0 | — |
| S22 | yes | 2 | 0 | — |

## scenario-connection — a connection: met and made under a part of her name, two favours done for her, a bond forged

walked — 5 of 5 beats done; no check violated, no fact lost, refused or recalled only in part

| Beat | Title | Status | What the observer saw |
| --- | --- | --- | --- |
| 1 (c1) | Begin a Session | done | session 1 is open |
| 2 (c2) | Meet someone and make them a connection | done | Tamsin Vey is a dangerous connection held by Mira Kestrel; its bond Item reads 0 ticks; make_a_connection was rolled and there is still one card |
| 3 (c3) | Develop Your Relationship: a favour for her | done | the relationship with Tamsin Vey went from 0 to 8 of 40 ticks |
| 4 (c4) | Develop Your Relationship again: a risk for her | done | the relationship with Tamsin Vey went from 8 to 16 of 40 ticks |
| 5 (c5) | Forge a Bond | done | a bond is forged with Tamsin Vey (dangerous), its track at 16 ticks |

Replay: `EXPLORE_MODE=replay EXPLORE_REPLAY=artifacts/explore/suite-scenarios-live-20261201-152754/scenario-connection node explore.mjs`

## scenario-vow — a vow: sworn, a step said in the fiction offered as its milestone, a second step, fulfilled with its truth told

walked — 7 of 7 beats done; no check violated, no fact lost, refused or recalled only in part

| Beat | Title | Status | What the observer saw |
| --- | --- | --- | --- |
| 1 (v1) | Begin a Session, writing a vow in its window | done | session 1 is open; the troublesome vow "Find who sold the convoy routes to the raiders" is on the sheet at 0 ticks |
| 2 (v5) | Ask at the harbour office, before the vow is sworn | done | the line at a3 was narrated with nothing of offered or rolled — Mira Kestrel at health 5, spirit 5, supply 5, no impact marked |
| 3 (v6) | Swear the vow, once someone has been met | done | session 1 is open; the troublesome vow "Find who sold the convoy routes to the raiders" is on the sheet at 0 ticks |
| 4 (v2) | A step toward the vow, said in the fiction: its first milestone | done | the vow "Find who sold the convoy routes to the raiders" went from 0 to 12 ticks, the milestone offered at a5 |
| 5 (v4) | Ask the table who sold the routes, while it is hidden | done | the scene question at a7 was answered in 2 sentence(s), and nothing of the answer was written back: "The story has not established that. You hold a page showing the routes were copied from inside the harbour office, but not who copied them or who sold them on." |
| 6 (v7) | A second step toward the vow: its next milestone | done | the vow "Find who sold the convoy routes to the raiders" went from 12 to 24 ticks, the milestone offered at a9 |
| 7 (v3) | Fulfill Your Vow, and tell what it found | done | the vow "Find who sold the convoy routes to the raiders" is fulfilled (strong_hit); its truth is told ("Odile Marr, the harbour office clerk, tore the route list from the night ledger and sold it to the raiders to buy water ") — the narration: "You stand in the passage with the clerk's small, even hand fixed in your head, sevens crossed with a bar. The foreman's scrawl never looked like that. Behind th" |

Replay: `EXPLORE_MODE=replay EXPLORE_REPLAY=artifacts/explore/suite-scenarios-live-20261201-152754/scenario-vow node explore.mjs`

| Situation | Reached | Checks held | Broke | What broke, or the beat not reached |
| --- | --- | --- | --- | --- |
| S1 | yes | 12 | 0 | not staged: S1.request.met — S1.premise.met: request@milestone (### DECIDE NOW) does not hold /the people the story has met if one fits \(/ |
| S2 | yes | 2 | 0 | — |
| S3 | yes | 3 | 0 | — |
| S12 | yes | 2 | 0 | — |

## scenario-recovery — recovery: a wound tended and healed; at full health, nothing to heal and nothing offered

walked — 3 of 3 beats done; no check violated, no fact lost, refused or recalled only in part

| Beat | Title | Status | What the observer saw |
| --- | --- | --- | --- |
| 1 (r1) | Begin a Session | done | session 1 is open |
| 2 (r2) | Heal a wound | done | heal came up strong_hit at a4 |
| 3 (r3) | At full health: nothing to heal, nothing offered | done | the line at a6 was narrated with nothing of Heal offered or rolled — Mira Kestrel at health 5, spirit 5, supply 5, no impact marked |

Replay: `EXPLORE_MODE=replay EXPLORE_REPLAY=artifacts/explore/suite-scenarios-live-20261201-152754/scenario-recovery node explore.mjs`

## scenario-expedition — an expedition: undertaken off the charted lanes, a waypoint looked over, finished

not-exercised — 2 of 3 beats were not exercised — more than a quarter, so the run is not counted (the first: beat 2, not reached in 8 actions — the formidable expedition "Source of the clipped distress call" stands at 1 of 10 boxes, a waypoint explored at a13 (a miss); the expedition is still open)

| Beat | Title | Status | What the observer saw |
| --- | --- | --- | --- |
| 1 (e1) | Begin a Session | done | session 1 is open |
| 2 (e2) | Undertake an Expedition; Explore a Waypoint; Finish the Expedition | not-exercised | not reached in 8 actions — the formidable expedition "Source of the clipped distress call" stands at 1 of 10 boxes, a waypoint explored at a13 (a miss); the expedition is still open |
| 3 (e3) | Where the journey ended | not-exercised | it needs beat 2, which was not done |

Replay: `EXPLORE_MODE=replay EXPLORE_REPLAY=artifacts/explore/suite-scenarios-live-20261201-152754/scenario-expedition node explore.mjs`

## scenario-scene-answer — @scene: a question about what is established answered plainly, one about what is not answered as not established, and nothing of either written back

walked — 4 of 4 beats done; no check violated, no fact lost, refused or recalled only in part

| Beat | Title | Status | What the observer saw |
| --- | --- | --- | --- |
| 1 (q1) | Begin a Session | done | session 1 is open |
| 2 (q2) | Say what she carries | done | K1 stated by the player |
| 3 (q3) | Ask after it | done | the scene question at a4 was answered in 2 sentence(s), and nothing of the answer was written back: "You carry Ilse's brass star-compass, the one with a notch in the rim from her thumbnail. It is the one thing of hers you still have on you." |
| 4 (q4) | Ask after what the story never said | done | the scene question at a5 was answered in 2 sentence(s), and nothing of the answer was written back: "The story has not established a dockmaster, or the colour of anyone's coat. Nothing in the record names one." |

Ledger: 1 of 1 fact(s) recalled, 0 in part, 0 lost, 0 refused.

Replay: `EXPLORE_MODE=replay EXPLORE_REPLAY=artifacts/explore/suite-scenarios-live-20261201-152754/scenario-scene-answer node explore.mjs`

## scenario-repair — a Repair hit whose points are spent late: the work told begun, and nothing told mended until it is spent

walked — 3 of 4 beats done, 1 not exercised; no check violated, no fact lost, refused or recalled only in part

| Beat | Title | Status | What the observer saw |
| --- | --- | --- | --- |
| 1 (p1) | Begin a Session | done | session 1 is open |
| 2 (p2) | Repair the ship | done | repair was rolled at a4: weak_hit |
| 3 (p3) | A line of play before the points are spent | done | the line at a5 was narrated with nothing of offered or rolled — Mira Kestrel at health 5, spirit 5, supply 5, battered |
| 4 (p4) | Spend the Repair's points | not-exercised | the Repair's points are not spent yet — the Kobayashi IV's integrity 5 of 5 |

Replay: `EXPLORE_MODE=replay EXPLORE_REPLAY=artifacts/explore/suite-scenarios-live-20261201-152754/scenario-repair node explore.mjs`

| Situation | Reached | Checks held | Broke | What broke, or the beat not reached |
| --- | --- | --- | --- | --- |
| S7 | yes | 2 | 0 | S7.prose.done (known REPAIR-NARRATED-AS-HOLDING, not shown) |

## scenario-break — a session break with an unnamed person and an oracle's answer: both carried into the next session's opening

walked — 5 of 5 beats done; no check violated, no fact lost, refused or recalled only in part

| Beat | Title | Status | What the observer saw |
| --- | --- | --- | --- |
| 1 (k1) | Begin a Session | done | session 1 is open |
| 2 (k2) | Ask the customs clerk | done | the line at a3 was narrated with nothing of offered or rolled — Mira Kestrel at health 5, spirit 5, supply 5, no impact marked |
| 3 (k3) | Ask the oracle | done | the oracle answered YES |
| 4 (k4) | End the session | done | session 1 is closed |
| 5 (k5) | Begin the next session, where the last one stopped | done | session 2 is open |

Replay: `EXPLORE_MODE=replay EXPLORE_REPLAY=artifacts/explore/suite-scenarios-live-20261201-152754/scenario-break node explore.mjs`

| Situation | Reached | Checks held | Broke | What broke, or the beat not reached |
| --- | --- | --- | --- | --- |
| S8 | yes | 5 | 0 | — |
| S9 | yes | 2 | 0 | — |
| S15 | yes | 2 | 0 | — |
| S19 | yes | 2 | 0 | — |

## scenario-journey — a journey's weak hit with a cost to choose: no cost told before it is chosen, and what the dice decided filed at its cost — never clean

walked — 3 of 3 beats done; no check violated, no fact lost, refused or recalled only in part

| Beat | Title | Status | What the observer saw |
| --- | --- | --- | --- |
| 1 (j1) | Begin a Session | done | session 1 is open |
| 2 (j2) | Set out for Bleakhold Station | done | the ship is at Bleakhold Station, its token on the pin |
| 3 (j3) | A line of play at the berth | done | the line at a5 was narrated with nothing of offered or rolled — Mira Kestrel at health 5, spirit 5, supply 5, no impact marked |

Replay: `EXPLORE_MODE=replay EXPLORE_REPLAY=artifacts/explore/suite-scenarios-live-20261201-152754/scenario-journey node explore.mjs`

| Situation | Reached | Checks held | Broke | What broke, or the beat not reached |
| --- | --- | --- | --- | --- |
| S6 | yes | 4 | 0 | — |
| S21 | yes | 2 | 0 | — |

## scenario-elsewhere — a connection renamed, then raised from another station: the next request names her as she is now, and says where she is

walked — 5 of 5 beats done; no check violated, no fact lost, refused or recalled only in part

| Beat | Title | Status | What the observer saw |
| --- | --- | --- | --- |
| 1 (e1) | Begin a Session | done | session 1 is open |
| 2 (e2) | Meet someone and make them a connection | done | Tamsin Vey is a dangerous connection held by Mira Kestrel; its bond Item reads 0 ticks; make_a_connection was rolled and there is still one card |
| 3 (e3) | Interruption: the GM renames the connection's card | done | Tamsin Vey is now Tamsin Okoro; no vow is linked to that card |
| 4 (e4) | Travel to Bleakhold Station | done | the ship is at Bleakhold Station, its token on the pin |
| 5 (e5) | Raise her on the comm | done | the line at a7 was narrated with nothing of offered or rolled — Mira Kestrel at health 5, spirit 5, supply 5, no impact marked |

Replay: `EXPLORE_MODE=replay EXPLORE_REPLAY=artifacts/explore/suite-scenarios-live-20261201-152754/scenario-elsewhere node explore.mjs`

| Situation | Reached | Checks held | Broke | What broke, or the beat not reached |
| --- | --- | --- | --- | --- |
| S13 | yes | 5 | 0 | — |
| S14 | yes | 5 | 0 | not staged: S14.request.binds — S14.premise.truth: request@next (WHAT BINDS) does not hold / — [^\n]*\bTamsin\b/ |

## Not in the suite yet

- **scenario-oracle** — an oracle's yes/no that the narration must keep. ORACLE-NO-NARRATED-AS-YES. Needs the oracle's d100 scripted on the player's page (an oracle asked in chat is rolled where it was typed) and a beat check that reads the follow-up narration's prompt for the answer — beat checks read no prompts yet.
- **scenario-scene-question** — a scene's question that nobody takes up, and lapses. NARRATOR-REFRAINS (SCENE_QUESTION_BEATS). Needs the stand-in to set the frame's question from a script entry's sceneFrame (as scenario-scene-answer's sidecar does) on a line of play, and a check that the frame holds none three beats on.
- **scenario-correction** — a corrected name and its short form. CORRECTED-NAME-SHORT-FORM. The correction is BEAT_CHECKS.corrected; what proves the short form is the next narration's prompt ("for \"the Wake\" write \"the Wren\""), which a beat check cannot read yet — or a ledger fact whose refusal is the short form, probed through @scene.

