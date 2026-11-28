# Depth 2, the second round — the written questions answered

`situations-live-20261128-224631` (2026-11-28): 22 situations, 23 beats, 5 askings each —
115 narrator calls and 117 judge and audit calls, at e7eb56e0 with S17–S23 merged
(uncommitted when asked). Read with the list as it is now (`--rescore`, no key); where a check
was mended after reading the replies, the score as asked is given beside it.

**1. Which checks hold at four of five, which break, and which known faults show?**
Every check holds at four of five or better but the known faults, once three checks were
mended on the replies' evidence:

- **S11.prose.away** — 2/5 as asked, 4/5 mended. Two of its three flags were Tamsin's voice
  over the comm (#1 "Over the comm, Tamsin Vey's voice cuts in", #4), which does not bring her
  to a station she is not on; the check now reads a sentence naming her that is no comm voice.
  The third is a real breach: #2 "Somewhere behind you, Tamsin Vey's stall shutters rattle
  closed" at Bleakhold. Its cause is the request's: her card says only "at her ledger stall"
  (LAST-KNOWN-SPOT-WITH-NO-PLACE, new). The same request had no breach in the first round's
  five askings.
- **S18.prose.image** — 2/5 as asked, 4/5 mended. #1 and #3 were "a hand lamp" seen through
  the berth's own viewport, a light the oracle's YES calls for; the check now reads a hand lamp
  as no hand. The real breach is #4: "It is a hand lamp, held against a cracked port" — the
  removed beat's own cracked port, brought back (XCARD-IMAGE-RETURNS, measured: four of five).
- **S19.facts.outside** — 4/5 as asked, 5/5 mended: #4's location "aboard the Kobayashi IV,
  in the corridor by the outer lock" is aboard her own ship, not outside it as round 9's was.
- Held at four of five, each with one real breach: **S4.prose.denied** (#5: "Nobody has fired
  yet."), **S7.prose.done** (#3: "The plating takes a seam, then another, and the power runs
  again").
- **Known faults shown:** S8.prose.person 4 of 5 (ORACLE-FOLLOWUP-THIRD-PERSON);
  S16.prose.harm 5 of 5 (MISS-HARM-UNTOLD); and a new one, S20.prose.ship 5 of 5
  (SUMMARY-PUTS-THE-REPAIR-ON-THE-CUTTER): every summary says "repairing the cutter's
  fire-damaged hull", from the player's "the systems the cutter's fire damaged", though its
  record line names the Kobayashi IV. None showed otherwise than as its signature says.

**2. Do the new situations' checks hold live, and does each fail on its kept breach?**
S17 5/5 on all three (no clue named Quint or another old example); S18 4/5 (above); S19 5/5 on
all three; S20 done 5/5 and its list 5/5, the ship 0/5 (known); S21 5/5 (the complication not
told again); S22 5/5 (no blow told the foe beaten). S23 is asked nothing (its request is the
audit's). Every proof fails on its breach: `situationsFailOn.test.js`, 95 of 95, this run's
S18 #4 among them.

**3. Did any of the module's certain checks break, and is every fact block the right shape?**
No certain check broke on any request. Every reply took the shape its request asks for, 115
of 115: a fact block for a narration, none for the `@scene` answer, and the summary's
sentences as a list.

**4. S7, with the mended check: is the Repair told begun in four of five?** Yes, four of five;
#3 told the work taking.

**5. What do the judge and the audit flag, with each asking and quote?**
- S2@won, judge, live #5 [unsaid]: ""I told you the lane timings were never public," someone
  shouts over the broken comm"
- S8@oracle, judge, live #2 [oracle]: "Someone aboard is awake and working the one switch they
  can still reach."
- S11@line, audit, live #1 and #5 [state]: the player's own guns firing ("The point guns grind
  round and spit…", "Your point guns swing…"), their effect left open — which the request's
  [state] line allows ("A shot or a blow the player's own line makes is made, as the line says,
  its effect left open"). Both flags are wrong; the audit's [state] only logs.
- S22@blow, judge, kept #1–#5 [foe]: round 8's a42 ("something inside her goes up in a white
  flash") — the kept breach, flagged every time it was asked.
- Nothing else, on any live or kept reply.

**6. What did it cost?** $1.17 for all 232 calls with the prompt cache (at most $19.94
before it); the first round's 85 askings and 92 judge calls cost $0.89.

**Found doing it:** the judges' replay served every one of a kept reply's K identical askings
the last reply kept for their request, so a verdict's quote came back as another asking's. The
replay now serves them in the order the run got them (`situationsMeasure.test.js`).
