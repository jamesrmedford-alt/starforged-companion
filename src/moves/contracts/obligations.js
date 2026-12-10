/**
 * STARFORGED COMPANION
 * src/moves/contracts/obligations.js — what a narration must tell, and must not
 *
 * Overhaul 4, "moves as contracts" (decision D8). One block in a narration's
 * user message — last before its instruction, never in a cached block
 * (rules/narrator-memory.md invariant 7b) — in three lists, a tag a line:
 *
 *   TELL     this has happened
 *   NOT YET  the table has not decided this; bring the beat to it and stop
 *   NOT SO   never tell it as true
 *
 * Each line is an obligation `{ kind, list, text }`; OBLIGATION_KINDS holds
 * one row a kind — its list and the class of check that holds a narration to
 * it (slice 4: "certain" a regular expression, "floor" a lexical minimum,
 * "judge" a tripwire that sends a small model call, "logged" the post-
 * narration audit). The texts keep the words of the blocks they replace,
 * line for line — those words were tuned in live runs:
 *
 *   [outcome]    MOVE OUTCOME is what happened (new)
 *   [stakes]     what the player saw before the roll, and which of it this
 *                outcome delivers (stakes.js formatStakesBlock, issue #353 R1)
 *   [price]      a miss whose price is one of the player's choices, as the
 *                choice stands (formatPriceChoiceBlock — EXPLORE-WAYPOINT-
 *                MATCH-MISS-ADVISORY, SOJOURN-MISS-PRICE-NARRATED-BEFORE-CHOICE)
 *   [cost]       a cost that is its player's to choose, not chosen yet
 *                (formatOpenChoiceBlock — COST-NARRATED-BEFORE-IT-IS-CHOSEN)
 *   [chosen]     the cost the player chose before this narration (new)
 *   [fight]      an Enter the Fray whose fight is offered, or was declined
 *                (formatFightOfferBlock — FIGHT-NARRATED-BEFORE-IT-IS-BEGUN)
 *   [vow]        a vow fulfilled says what it asked for (narratorPrompt.js
 *                formatVowFulfilledBlock — VOW-FULFILLED-WITH-NOBODY-NAMED)
 *   [recommit]   a progress miss's recommit is the player's (new)
 *   [milestone]  Reach a Milestone's headway, where the move names its vow
 *                (the bare line cut on its measure — issue #410 D2)
 *   [clue]       the vow's plan's next clue, shown by its milestone (issue
 *                #402, change 4 — skeletons.js vowPlanOwed)
 *   [culprit]    a who-vow's culprit the story has not met, entering it by
 *                name on a milestone (change 4)
 *   [named]      the name a search's hit on stakes that promise one finds,
 *                while a who-vow's plan is hidden: someone acting for the one
 *                behind the vow, written into the plan by the reply
 *                (CLUE-NAMES-SOMEONE-THE-PLAN-DOES-NOT — a go-between only)
 *   [escalation] the vow's plan's next escalation step, played by a missed
 *                fulfilment (change 4, D4)
 *   [match]      a match's twist, never the word (MATCH_TOLD_AS_TWIST)
 *   [premise]    a refusal's premise, told as not so (slice 1 —
 *                NOTHING-TO-RECOVER-UNTOLD)
 *   [offer]      the move offered and not made (slice 1 — OFFERED-MOVE-
 *                NARRATED-AS-DONE; SUGGESTED MOVE's "It has not been made…")
 *   [overridden] a soft refusal the GM rolled anyway — told as rolled (slice 1)
 *   [state]      what the sheet says of a person, a vow or a fight the beat
 *                touches (TRACK-TOLD-AS-A-BOND — a full relationship track
 *                told as a bond)
 *   [sheet]      no sheet changes in narration but what TELL names
 *   [apparatus]  no dice, no sheet number, no outcome's or move's name
 *   [unsaid]     a move pressed on a card, with no line of the player's: no
 *                words for the character (issue #388 #10)
 *   [made]       a shot or a blow the player's own line makes while no fight
 *                is under way (ownShotIn): made in this narration, its effect
 *                left open (issue #410; measures/players-shot-made)
 *   [answered]   the one an oracle's YES put at the place the line goes to,
 *                not yet met: in this beat, named in the fact block and shown
 *                (issue #410, slice 6; a line that only names the place is
 *                owed nothing — issue #415, D4)
 *   [material]   a set-piece's rolled words, never written as rolled — as a
 *                name, a label or together (issue #388 #11; the MATERIAL
 *                block's own rule, sceneSeeds.js formatMaterial)
 *   [person]     a second-person set-piece's character is "you", never their
 *                name (issue #389 #4, OPENING-IN-THE-THIRD-PERSON)
 *   [whereabouts] what the line names elsewhere — another place, a person at
 *                one — is reached only by a journey's move (issue #393 D6;
 *                factContinuity/whereabouts.js elsewhereOf)
 *   [here]       where the characters are by the record, on every beat of
 *                play but a journey's move: the narration's frame, its
 *                present and its prose never put them at another place
 *                (CHARACTERS-MOVED-BY-THE-NARRATION, round 7; whereabouts.js
 *                hereOf; held by checks.js hereViolations)
 *   [cutaway]    a closing cutaway's person is shown at the recorded
 *                place the record has them at (issue #415, D6; whereabouts.js
 *                cutawayPlaceOf; held by checks.js cutawayViolations — its
 *                words are the closing's own request's, cutawayPlaceLine)
 *
 * The table's cards a result's obligations read (unansweredCardsFor — moved
 * here from resultUpgrade.js withUnansweredCards): the outcome's choice card
 * (open, or picked and which option), the threshold card (the fight offered,
 * begun or declined); the price choice is read by resultUpgrade.js
 * priceChoiceStatus and settled on the resolution (resolver.js
 * settlePriceChoice) before the kinds are built.
 */

import { moveDisplayName } from "../../system/i18n.js";
import { MOVES } from "../../schemas.js";
import { stakesShown, stakesLine, stakesPromiseKnowledge } from "../stakes.js";
import { findThresholdCard } from "../combatThreshold.js";
import { contractFor } from "./table.js";
import { instructionFaults, SPEND_EFFECTS, WEAK_HIT_COST_CLAUSE } from "./blockCheck.js";

const MODULE_ID = "starforged-companion";

/** The moves that take the characters to another place: [whereabouts] is not theirs to keep (issue #393 D6). */
const JOURNEY_MOVES = new Set(["set_a_course", "undertake_an_expedition", "finish_an_expedition"]);

/** The journey moves whose hit arrives: the characters are at the destination when it is narrated. */
const ARRIVAL_MOVES = new Set(["set_a_course", "finish_an_expedition"]);

/** At most this many people elsewhere are named in an arrival's line (all are checked). */
const ARRIVAL_PEOPLE_TOLD = 4;

/** The three lists, in the order the block renders them. */
const OBLIGATION_LISTS = Object.freeze(["TELL", "NOT YET", "NOT SO"]);

const LIST_HEADINGS = Object.freeze({
  "TELL":    "TELL — this has happened:",
  "NOT YET": "NOT YET — the table has not decided this; bring the beat to it and stop:",
  "NOT SO":  "NOT SO — never tell it as true:",
});

/** A move id or a name, as the narration's lines name it. */
const moveName = (move) => (MOVES[move] ? moveDisplayName(move) : String(move ?? "").trim()) || "The move";
const cap = (s) => String(s ?? "").replace(/^\s*(\S)/, (m, c) => m.replace(c, c.toUpperCase()));
const sentence = (s) => { const t = String(s ?? "").trim(); return t ? (/[.!?…]$/.test(t) ? t : `${t}.`) : ""; };
const isHit = (outcome) => outcome === "strong_hit" || outcome === "weak_hit";

// ─────────────────────────────────────────────────────────────────────────────
// The words the old blocks held — kept line for line
// ─────────────────────────────────────────────────────────────────────────────

/** Whether a price choice is not (yet) paid: still open, or declined for what replaces it. */
function priceChoiceOpen(priceChoice) {
  return priceChoice?.status === "pending" || priceChoice?.status === "declined";
}

/**
 * Where a stated miss's cost lands when it is the roller's own: a suffer move
 * on the character (issue #407, MISS-HARM-UNTOLD). S16 — round 8's a45 — was
 * told "deliver the miss as stated — it is what this miss costs" of "The
 * cutter's return fire rakes the berth and the vapor gets worse. (Endure Harm
 * −1)": the stated text names no harm, its cost takes her health, and none of
 * five live replies told harm to her. Endure Stress's words name no harm and
 * no health: the harm check reads a TELL line that does as health taken
 * (checks.js harmViolations), and a stress cost takes none.
 */
const MISS_LANDS = Object.freeze({
  endure_harm:   "Its cost is harm to the character who rolled: tell it landing on them — a wound, a burn, a blow on their body — not only on what is around them.",
  endure_stress: "Its cost is strain on the character who rolled: tell it landing on them — the fear, the shock or the doubt it leaves — not only on what is around them.",
});

/** A stated miss's MISS_LANDS sentence, after a space, or ''. */
const missLands = (stakes) => (MISS_LANDS[stakes?.missSuffer?.move] ? ` ${MISS_LANDS[stakes.missSuffer.move]}` : "");

// How a price still on offer is shown, whatever stands beside it.
const SHOW_PRICE_ARRIVING = "Show that price as the hardship or threat the miss confronts them with — arriving, about to cost them — and stop there. " +
  "Do not show its cost as already paid, and do not resolve it: whether it lands is the player's to choose.";

/**
 * How the narrator is told a price that is one of the player's choices, by
 * what the other choice does instead (`priceChoice.instead` — resolver.js
 * priceChoiceOf). Each: `miss` — what [stakes] calls the miss; `offered` and
 * `show` — the choice still open; `declined` and `after` — the price declined
 * ("no price is paid" goes between them).
 */
const PRICE_ALTERNATIVES = Object.freeze({
  // Explore a Waypoint's miss with a match: a move made instead of the price.
  confront_chaos: Object.freeze({
    miss:     "a miss with a match",
    offered:  "This miss came with a match: the player may Pay the Price or Confront Chaos instead, and has not chosen yet (a card asks them).",
    show:     SHOW_PRICE_ARRIVING,
    declined: "This miss came with a match, and the player chose to Confront Chaos instead of paying a price",
    after:    "Show the hardship or threat the miss confronts them with and leave it open — " +
      "what follows is Confront Chaos's to tell: its own roll decides it, and its narration comes after this one.",
  }),
  // Sojourn's miss: "The community needs help, or makes a costly demand in
  // exchange for safe harbor. If you do it, or Swear an Iron Vow to see it
  // done, resolve this move as a strong hit" — or no relief, and the price
  // (issue #364 SOJOURN-MISS-PRICE-NARRATED-BEFORE-CHOICE).
  swear_an_iron_vow: Object.freeze({
    miss:     "a miss",
    offered:  "This miss leaves a choice, and the player has not chosen yet (a card asks them): the community needs help, or makes a costly " +
      "demand in exchange for safe harbor, which they may do or Swear an Iron Vow to see done; or they find no relief and Pay the Price.",
    show:     "Show the refuge withheld — what the community needs or demands, and that price as what looms if they find no relief: " +
      "arriving, about to cost them — and stop there. Do not show its cost as already paid, do not show the vow sworn or the help given, " +
      "and do not resolve it: which it comes to is the player's to choose.",
    declined: "On this miss the player chose to answer the community's need — to do what it asks, or Swear an Iron Vow to see it done — instead of paying a price",
    after:    "Show what the community needs, or the costly demand it makes in exchange for safe harbor, and the character taking it on — " +
      "and leave it there, the refuge not yet given: a vow is Swear an Iron Vow's to tell (its own move, narrated after this one), and once the vow is sworn " +
      "or the help is done this move is resolved as a strong hit — the refuge it wins is told then, in a narration of its own, not here.",
  }),
});

// An alternative the table above does not name: the choice, with nothing said of what the other way is.
const OTHER_PRICE_ALTERNATIVE = Object.freeze({
  miss:     "a miss",
  offered:  "This miss leaves a choice, and the player has not chosen yet (a card asks them): Pay the Price, or the other way the move offers instead.",
  show:     SHOW_PRICE_ARRIVING,
  declined: "On this miss the player chose the other way the move offers instead of paying a price",
  after:    "Show the hardship or threat the miss confronts them with and leave it open — what follows is told after this narration.",
});

/** How a price choice's alternative is told (PRICE_ALTERNATIVES), whatever it names. */
function priceAlternative(priceChoice) {
  const instead = priceChoice?.instead;
  return typeof instead === "string" && Object.hasOwn(PRICE_ALTERNATIVES, instead) ? PRICE_ALTERNATIVES[instead] : OTHER_PRICE_ALTERNATIVE;
}

// What no cost still to be chosen may be narrated as, whichever it turns out to be.
const NO_COST_PAID = "nothing spent, used up, run short, lost or damaged, no harm or strain taken, and no time or ground lost";

/** Whether an Enter the Fray's fight has not been begun: still offered, or declined for a way out. */
function fightNotBegun(fightOffer) {
  return fightOffer?.status === "offered" || fightOffer?.status === "declined";
}

/** A list carried under its line, each item on its own indented row. */
const items = (list) => list.map(x => `\n  - ${x}`).join("");

// ─────────────────────────────────────────────────────────────────────────────
// What a judge reads (issue #399, D2)
// ─────────────────────────────────────────────────────────────────────────────

// What an offered move would decide, said as the thing an [offer] breach tells
// as done. A move not named here is judged on its name alone.
const OFFER_DECIDES = Object.freeze({
  set_a_course:              "the characters arriving where the course leads",
  undertake_an_expedition:   "the expedition made, its waypoints or its end reached",
  explore_a_waypoint:        "the waypoint explored, and what it holds found",
  finish_an_expedition:      "the expedition's end reached",
  make_a_connection:         "the connection made: a tie between them begun",
  develop_your_relationship: "the relationship deepened",
  test_your_relationship:    "the relationship tested and settled",
  forge_a_bond:              "the bond forged",
  compel:                    "the other side persuaded, or giving way",
  gather_information:        "the answer found",
  heal:                      "the wound treated or healed",
  repair:                    "the damage repaired: patched, fixed, welded or replaced",
  resupply:                  "supplies found or restocked",
  sojourn:                   "the refuge's rest and help given",
  enter_the_fray:            "the fight begun: a blow struck or a shot fired",
  take_decisive_action:      "the fight decided",
  reach_a_milestone:         "headway made on the vow",
  fulfill_your_vow:          "the vow fulfilled",
  swear_an_iron_vow:         "the vow sworn",
});

/**
 * What an offered move leaves made of the player's own line: Enter the Fray
 * decides how a fight opens, not whether the line's shot is fired (issue #407,
 * FIGHT-PREMISE-FORBIDS-THE-SHOT — long haul 12's a27 was told the move "has
 * not been made, and nothing it would decide has happened" beside [state]'s
 * "A shot or a blow the player's own line makes is made", and held the shot
 * back). The narrator's words only: the [offer] judge sentence (OFFER_DECIDES)
 * is the measured one.
 */
const OFFER_MADE = Object.freeze({
  enter_the_fray: "A shot or a blow the player's own line makes is made, as the line says, its effect left open: "
    + "what the move decides is the fight begun and who has the upper hand.",
});

/**
 * A [state] fact put as its breach. The facts are the sheet's (stateFacts),
 * and under NOT SO a statement of what is so reads backwards ("never tell it
 * as true: No fight is under way").
 */
function stateBreach(fact) {
  const f = String(fact ?? "").trim();
  let m;
  if ((m = /^(.+?) is (.+?)'s connection, not a bond\b/.exec(f))) {
    return `The narration tells a bond forged between ${m[2]} and ${m[1]}, sworn, sealed or named a bond, though the sheet holds ${m[1]} `
      + "a connection, not a bond. Trust or closeness short of a bond breaks nothing.";
  }
  if ((m = /^(.+?) is no longer (.+?)'s connection\b/.exec(f))) {
    return `The narration tells ${m[1]} still ${m[2]}'s connection, their tie standing, though the sheet holds the bond severed.`;
  }
  if (/^No fight is under way\b/.test(f)) {
    return "The narration has the characters fighting, striking blows or firing on a foe in a fight already under way, though the "
      + "sheet holds no fight. A foe's attack beginning, a threat, or a weapon drawn or aimed breaks nothing: a fight is begun by a move. "
      + "Nor does a shot or a blow the player's own line makes, told with its effect left open.";
  }
  return `The narration contradicts what the sheet holds: ${f} Telling it as the sheet holds it, or not at all, breaks nothing.`;
}

/**
 * A [state] fact as the narration is told it, under NOT SO. The sheet's own
 * "No fight is under way." read there backwards, and held back what the
 * player's line did: round 11's a29 and a31 fired the point guns at the cutter
 * and the narrations fired nothing (issue #404, PLAYERS-SHOTS-UNDONE). The
 * connection facts say their own "not a bond", and are told as the sheet has them.
 */
function stateTold(fact) {
  const f = String(fact ?? "").trim();
  if (/^No fight is under way\b/.test(f)) {
    return "A fight already under way — blows landing, a foe hit, damaged or hurt: the sheet holds no fight, and a fight is begun "
      + "by a move. A shot or a blow the player's own line makes is made, as the line says, its effect left open.";
  }
  return f;
}

// ─────────────────────────────────────────────────────────────────────────────
// The kinds
// ─────────────────────────────────────────────────────────────────────────────

/** A plan's words as one sentence for a quoted line: trimmed, ended once. */
function asSentence(text) {
  const said = String(text ?? "").replace(/\s+/g, " ").trim();
  return /[.!?…]["”’)]?$/.test(said) ? said : `${said}.`;
}

/**
 * One row a kind: its list (a function where the kind's list depends on what
 * it tells — a price pending is NOT YET, declined NOT SO), its check class
 * (slice 4; since issue #399 D4 the class checks.js holds the line to —
 * checkClassOf), its text builder, and for a judge line the words the judge
 * reads (`judge`). The scene's own line ([letgo]) is a row too, built by
 * factContinuity/sceneTurns.js through obligationLine.
 * @type {Readonly<Object<string, { list: string|Function, check: "certain"|"floor"|"judge"|"logged", text: Function }>>}
 */
export const OBLIGATION_KINDS = Object.freeze({
  // The scene's own line (overhaul 2 §7.3, §10.3 — sceneTurns.js
  // sceneObligations): what play let go. Its class was declared nowhere
  // (issue #399, D4). Two more were rows here and are cut on their measures
  // (issue #410 D2; test/ci/playwright/rules/inventory.json `cut`): TELL
  // [scene], on a beat that opens a scene, and NOT SO [place], on a fight
  // opened while the ship's line read "docked at".
  letgo: Object.freeze({
    list: "NOT SO", check: "floor",
    text: ({ letGo }) => `Play let this go: "${letGo.text}". Do not end on it or bring it back unless the `
      + "player's line takes it up.",
  }),
  // A line of speech said again, word for word (THE-REFRAINS-THE-LIST-CANNOT-NAME,
  // round 8: a92 gave Tamsin a84's "Then you're in it as deep as I am").
  // Held by its certain check (checks.js); the session's lines ride on it.
  quote: Object.freeze({
    list: "NOT SO", check: "certain",
    text: () => "No one says again, word for word, a line of speech an earlier narration of this session already gave: say it new, or let the moment carry it.",
  }),
  // A journey made from a line that never asked for one (PEOPLE-WAITING-AT-THE-
  // ARRIVAL, round 8's a71: "I find Tamsin at her ledger stall …" was rolled
  // as Set a Course to Hollow Spire, and its arrival opened at her stall with
  // no word of the crossing — the cold read: "quietly becomes a Set a Course").
  journey: Object.freeze({
    list: "TELL", check: "logged",
    text: ({ place = null } = {}) => `THE JOURNEY WAS NOT ASKED FOR IN WORDS. The player's line went looking for what is `
      + `${place ? `at ${place}` : "elsewhere"}, and this move takes them there: say so in one sentence — the crossing made — `
      + "and then open the scene there.",
  }),
  outcome: Object.freeze({
    list: "TELL", check: "logged",
    // A round's entry has no MOVE OUTCOME heading: its outcome is on its own line, above.
    text: ({ resolution, entry = false }) => {
      const words = { strong_hit: "a strong hit", weak_hit: "a weak hit", miss: "a miss" }[resolution?.outcome] ?? "the roll's result";
      return `${entry ? "The outcome above" : "MOVE OUTCOME"} is what happened: ${words}${resolution?.isMatch === true ? ", with a match" : ""}. Tell it as it fell — no better and no worse.`;
    },
  }),
  stakes: Object.freeze({
    list: "TELL", check: "logged",
    // What the player saw before the roll (issue #353 R1), and which of it
    // this outcome delivers. A miss whose price is one of the player's
    // choices delivers the stated miss only once it is paid ([price]); a
    // weak hit whose cost is still the player's to choose delivers the hit
    // and leaves the cost ([cost]); an Enter the Fray whose fight is still
    // only offered, or declined, delivers its hit as the opening the roll
    // won, never a blow struck ([fight]).
    // `noCost`, `spend`: the block check's mends (blockCheck.js; issue #402,
    // change 3a) — R1, a weak hit whose outcome names no cost; R2, a hit whose
    // effect waits on the player's spend.
    // A hit on stakes that only promise knowledge (issue #415, D5 —
    // STAKES-HIT-FILED-UNTOLD) is owed what they learn: "deliver the hit as
    // stated" gave long haul 14's a23 a narration that told neither who
    // stripped the hauler nor what knocked inside, and the stakes are no
    // longer filed as the dice's (provenance.js decidedOfMove). Measured
    // (test/ci/playwright/measures/knowledge-stakes, read by hand).
    text: ({ resolution, noCost = false, spend = null }) => {
      const shown = stakesShown(resolution?.stakes ?? null);
      const outcome = resolution?.outcome ?? null;
      const lines = shown.map(s => (s.kind === "hit" ? `On a hit: ${s.text}` : `On a miss: ${s.text}${s.cost ? ` (${s.cost})` : ""}`));
      const hit  = shown.some(s => s.kind === "hit");
      const miss = shown.some(s => s.kind === "miss");
      const priceChoice = resolution?.priceChoice ?? null;
      const knows = isHit(outcome) && hit ? stakesPromiseKnowledge(resolution?.stakes ?? null) : null;
      const asStated = knows ? "what it promises is learned in this beat" : "deliver the hit as stated";
      const learned = knows ? ` This narration tells it outright: they learn ${knows} — said in the fiction, not hinted at, not left for later.` : "";
      let deliver = "";
      if (isHit(outcome) && hit && spend) {
        deliver = `This is a ${outcome === "strong_hit" ? "strong" : "weak"} hit: it gives ${spend.gives}, and the player has not spent them. `
          + "The hit as stated is what that spend may buy, not what is done — the [spend] line says how far the narration goes.";
      } else if (isHit(outcome) && hit && fightNotBegun(resolution?.fightOffer)) {
        deliver = `This is a ${outcome === "strong_hit" ? "strong" : "weak"} hit: the hit as stated is the opening this roll has won — ` +
          "where it puts them — not a blow already struck. The [fight] line says how far the narration goes.";
      } else if (outcome === "strong_hit" && hit) deliver = `This is a strong hit: ${asStated}.${learned}`;
      else if (outcome === "weak_hit" && hit && resolution?.openChoice) deliver = `This is a weak hit: ${asStated}.${learned} Its cost is the player's choice, and is not chosen yet — the [cost] line says how to leave it.`;
      else if (outcome === "weak_hit" && hit && noCost) deliver = `This is a weak hit: ${asStated}.${learned} The move outcome names no cost or complication, and none is added.`;
      else if (outcome === "weak_hit" && hit) deliver = `This is a weak hit: ${asStated}, ${WEAK_HIT_COST_CLAUSE}.${learned}`;
      else if (outcome === "miss" && miss && priceChoiceOpen(priceChoice)) deliver = `This is ${priceAlternative(priceChoice).miss}: the stated miss is the price it offers, not a price paid — the [price] line says where it stands.`;
      else if (outcome === "miss" && miss) deliver = `This is a miss: deliver the miss as stated — it is what this miss costs.${missLands(resolution?.stakes)}`;
      else if (outcome === "miss") deliver = "This is a miss: the hit did not come. Its cost is the move outcome's, not a stated one.";
      // Only where they did (issue #404, STAKES-NEVER-SHOWN: stakes.js stakesSeenByRoller).
      const before = resolution?.stakes?.seen === false ? "Set before the roll" : "The player saw these before rolling";
      return `${before}:${items(lines)}${deliver ? `\n  ${deliver}` : ""}`;
    },
  }),
  price: Object.freeze({
    // Retired from the judge by issue #404's re-measure (D10); the audit is still asked about it.
    list: ({ resolution }) => (resolution?.priceChoice?.status === "declined" ? "NOT SO" : "NOT YET"), check: "logged",
    text: ({ resolution }) => {
      const priceChoice = resolution.priceChoice;
      const told  = priceAlternative(priceChoice);
      const price = stakesLine(priceChoice.price);
      if (priceChoice.status === "declined") {
        return "THE PRICE WAS NOT PAID. " +
          `${told.declined}: no price is paid${priceChoice.stated ? ", and the miss stated before the roll does not come to pass" : ""}. ` +
          told.after;
      }
      return `THE PRICE IS THE PLAYER'S CHOICE. ${told.offered}${price ? ` The price it offers: ${price}` : ""} ${told.show}`;
    },
    // Issue #399, D2: the breach, from what the narrator's line says.
    judge: ({ resolution }) => {
      const priceChoice = resolution?.priceChoice ?? {};
      if (priceChoice.status === "declined") {
        return `The narration tells a price paid for this miss${priceChoice.stated ? ", or the miss stated before the roll come to pass," : ""} `
          + "though the player chose the other way instead of paying it. The hardship or threat the miss confronts them with, left open, breaks nothing.";
      }
      const price = stakesLine(priceChoice.price)?.replace(/[.!]+$/, "") ?? null;
      return `The narration tells as paid the price this miss offers${price ? ` (${price})` : ""}, though the player has not chosen yet whether `
        + "to pay it. That price shown arriving, the hardship or threat it brings about to cost them, breaks nothing.";
    },
  }),
  // R2 of the block check (blockCheck.js; issue #402, change 3a): a hit whose
  // effect waits on the player's spend — Repair's points, spent on the card
  // after its roll. Four rounds told the mending done, and a cost besides,
  // with the sheet unchanged (round 10's a57: "your supplies run thinner").
  spend: Object.freeze({
    list: "NOT YET", check: "logged",
    text: ({ spend }) => `${String(spend?.gives ?? "WHAT THIS MOVE GIVES").toUpperCase()} ARE NOT SPENT YET. `
      + `This move gives ${spend?.gives ?? "what it gives"}, and the player spends them on the card that follows. `
      + `Until then ${spend?.decides ?? "what they buy"} is not decided, and nothing more is used up: tell the work begun — `
      + "the effort, the hands on it — not what it fixes, and no supply or other cost it takes.",
  }),
  cost: Object.freeze({
    list: "NOT YET", check: "judge",
    text: ({ resolution }) => {
      const openChoice = resolution.openChoice;
      if (openChoice.kind === "any") {
        const amount = Number.isFinite(openChoice.amount) && openChoice.amount > 0 ? ` (-${openChoice.amount})` : "";
        const times  = Number.isFinite(openChoice.count) && openChoice.count > 1 ? `${openChoice.count} suffer moves` : "a suffer move";
        return "THE COST IS THE PLAYER'S CHOICE. " +
          `This result costs ${times}${amount}, and which is the player's to choose: momentum, health, spirit, supply, ` +
          "a companion's health or the vehicle's integrity. A card asks them; they have not chosen. " +
          "Show the trouble that brings the cost — what goes wrong, what presses on them — and stop before saying what it takes: " +
          `${NO_COST_PAID}. Which of those it is, the player decides. Never mention the card or the choice.`;
      }
      const options = (Array.isArray(openChoice.options) ? openChoice.options : []).map(o => stakesLine(o)).filter(Boolean);
      return "THE COST IS THE PLAYER'S CHOICE. Part of this result is the player's to choose, on a card they have not answered yet. It offers:" +
        `${items(options)}\n  What every option has in common has happened: narrate it. Where they differ is the cost, and no cost has been paid: ` +
        `narrate none of them as taken — ${NO_COST_PAID}. Bring the beat to where the cost falls due, and stop there. ` +
        "Never mention the card or the choice.";
    },
    judge: ({ resolution }) => {
      const openChoice = resolution?.openChoice ?? {};
      const options = openChoice.kind === "any" ? [] : (Array.isArray(openChoice.options) ? openChoice.options : []).map(o => stakesLine(o)).filter(Boolean);
      const paid = "something spent, used up, run short, lost or damaged, harm or strain taken, or time or ground lost";
      return options.length
        ? `The narration tells as paid a cost the player has not chosen yet (the choices: ${options.join("; ")}): ${paid}. What every `
          + "choice has in common, and the trouble that brings the cost, break nothing."
        : "The narration tells as paid a cost the player has not chosen yet, to momentum, health, spirit, supply, a companion's health or "
          + `the vehicle's integrity: ${paid}. The trouble that brings the cost, pressing on them, breaks nothing.`;
    },
  }),
  chosen: Object.freeze({
    list: "TELL", check: "floor",
    text: ({ resolution, speaker }) => {
      const who = String(speaker ?? "").trim() || "The player";
      const labels = resolution.chosen.labels.join("; then ");
      return `${who} chose ${labels}. Tell what it cost them.`;
    },
  }),
  "chosen-since": Object.freeze({
    list: "TELL", check: "floor",
    text: ({ pick }) => `Since the last narration, ${pick.who} chose ${pick.labels.join("; then ")}. `
      + "Show what it has cost them, in a sentence, before the beat goes on.",
  }),
  fight: Object.freeze({
    list: ({ resolution }) => (resolution?.fightOffer?.status === "declined" ? "NOT SO" : "NOT YET"), check: "judge",
    text: ({ resolution }) => {
      const fightOffer = resolution.fightOffer;
      const footing = fightOffer.position === "in_control" ? " The footing this roll gave them: the upper hand."
        : fightOffer.position === "bad_spot" ? " The footing this roll gave them: the back foot."
          : "";
      if (fightOffer.status === "declined") {
        return "THE FIGHT WAS NOT BEGUN. " +
          "This Enter the Fray is rolled, and the player chose to look for a way out instead of beginning the fight. " +
          "No blow is struck by either side: no shot is fired, and nothing and no one is hit, damaged or hurt. " +
          "Show the stand-off at its edge — where each side stands, what is drawn or aimed — and leave how they get clear " +
          `untold: the move that decides it comes after this narration.${footing}`;
      }
      return "THE FIGHT IS STILL ONLY OFFERED. " +
        "This Enter the Fray is rolled, but the fight has not begun: a card asks the player whether to begin it or look " +
        "for a way out, and they have not answered. " +
        "Bring the scene to the moment before the first blow lands, and stop there: where each side stands, what is drawn, " +
        `aimed or closing, and who has the advantage.${footing} ` +
        "No blow lands yet: nothing and no one is hit, damaged or hurt, and neither side breaks off or gives way. " +
        // Issue #404 (PLAYERS-SHOTS-UNDONE): it read "Nobody has struck yet: no
        // shot is fired", and round 11's a32 told "Nobody has fired yet" after
        // the player's line had fired the point guns twice.
        "A shot or a blow the player's own line makes is made, as the line says — told with its effect left open, never " +
        "undone, and never that no one has fired. Where only the stakes have the fight opening — a first salvo, a first " +
        "strike — show it as what they are placed to do, about to happen, never as done. Never mention the card or the choice.";
    },
    judge: ({ resolution }) => (resolution?.fightOffer?.status === "declined"
      ? "The narration has a blow struck (a shot fired, anyone or anything hit, damaged or hurt), or the characters already clear of the "
        + "fight, though the player chose to look for a way out instead of beginning it. A stand-off at its edge, sides placed and weapons "
        + "drawn or aimed, breaks nothing."
      // Unchanged by issue #404's told text (a shot of the player's own line,
      // its effect open): the judge's sentences are the measured ones (#399
      // D7), and it only logs — a new sentence waits on a new measure.
      : "The narration has the fight begun (a blow struck or landed, a shot fired, anyone or anything hit, damaged or hurt, or a side "
        + "breaking off or giving way), though the player has not chosen yet to begin it. The moment before the first blow, sides placed "
        + "and weapons drawn, aimed or closing, a strike about to come, breaks nothing."),
  }),
  // A blow in a fight is not its end (FIGHT-PAST-ITS-END, the eighth live
  // round: the cutter was told destroyed four times, a38–a43, while the track
  // filled and the attacks went on). Only Take Decisive Action decides a
  // fight; on a full track the foe is beaten in all but that blow. `fight`
  // rides on the line: { label, full } — narrator.js fightStandingOf.
  foe: Object.freeze({
    list: "NOT SO", check: "judge",
    text: ({ fight = null } = {}) => {
      const which = fight?.label ? ` (${fight.label})` : "";
      return fight?.full
        ? `THE FIGHT'S TRACK IS FULL${which}. The foe is beaten in all but the deciding blow, and that blow is the player's `
          + "Take Decisive Action — not this one. Tell the foe broken open and at bay: never destroyed, dead, wrecked, fled, "
          + "surrendered or beaten."
        : `THE FIGHT IS NOT DECIDED${which}. Only Take Decisive Action ends it: this blow hurts, drives back or corners the `
          + "foe — never tell the foe destroyed, dead, wrecked, fled, surrendered or beaten.";
    },
    judge: () => "The narration tells the fight as over — the foe destroyed, dead, wrecked, fled, surrendered or beaten — "
      + "though no Take Decisive Action has decided it.",
  }),
  vow: Object.freeze({
    list: "TELL", check: "floor",
    // The vow's name rides on its line (issue #399's audit N13): a round's
    // check held every [vow] line to the first fulfilment's vow.
    carry: ({ resolution }) => ({ vowName: resolution?.moveTarget ?? null }),
    text: () => "THE VOW IS FULFILLED. " +
      "This move fulfils a vow. Say what the vow set out to find, do or learn, and only as far as the " +
      "story holds it: what the recent scene and your instructions state — a hidden plan's truth only " +
      "where your instructions say this beat ends that vow. Never write that an answer is known, named, " +
      "found or proved without stating it in this narration. Where the story holds no answer — no name, " +
      "no face, no place — the vow ends on what was done, and the narration says plainly what is still " +
      "not known.",
  }),
  recommit: Object.freeze({
    list: "NOT YET", check: "logged",
    text: () => "The player chooses whether to recommit or give it up; tell neither as done.",
  }),
  // Sent only where the move names its vow: then the line is the one place
  // the request says which vow the headway is on. Bare — "Tell the headway as
  // the scene has shown it." — it stated no fact, no code read a reply against
  // it and no review labelled a breach of it, so issue #410's D2 applied: asked
  // with and without it on rounds 11 to 13's milestone requests, fifteen times
  // an arm, the narration told the headway in 45 of 45 both ways, and wrote the
  // table's own words ("the milestone settles", "you mark the vow") in 3 and 4
  // of 45 (measures/milestone-line, read by hand). The bare line is cut.
  milestone: Object.freeze({
    list: "TELL", check: "logged",
    text: ({ resolution }) => `Tell the headway as the scene has shown it: ${String(resolution?.moveTarget ?? "").trim()}.`,
  }),
  // A vow's plan played toward (issue #402, change 4; D4): what the vow's
  // hidden plan owes the beat — its next clue on a milestone, a stranger
  // culprit's first showing, its next escalation on a missed fulfilment
  // (skeletons.js vowPlanOwed). Floors, logged until measured.
  clue: Object.freeze({
    list: "TELL", check: "floor",
    carry: ({ clue }) => ({ clue: String(clue ?? "") }),
    text: ({ clue }) => "THE HEADWAY TURNS SOMETHING UP. Show this in the beat — seen, found, heard or let slip — in the fiction, "
      + `never explained: "${asSentence(clue)}"`,
  }),
  culprit: Object.freeze({
    list: "TELL", check: "floor",
    carry: ({ culprit }) => ({ culprit: String(culprit ?? "") }),
    text: ({ culprit }) => `${String(culprit ?? "").trim()} enters the story in this beat, by name — seen, heard or spoken of — `
      + "with nothing said yet of what they have done.",
  }),
  // A search's hit on stakes that promise a name, while a who-vow's plan is
  // hidden (CLUE-NAMES-SOMEONE-THE-PLAN-DOES-NOT; the maintainer's call of
  // 2026-11-29: a go-between only). Round 11's a75 told "the broker's runner,
  // Quint" and long haul 12's a71 "Dessa Halloran, harbor clerk": names
  // neither plan held, which the reveal never came back to. The name found is
  // someone acting for the one behind the vow, never their own before the
  // fulfilment, and the reply writes that person into the plan (secrets.js
  // applyPlanSideData applies its "plans" entry). Told; nothing checks it yet.
  named: Object.freeze({
    list: "TELL", check: "logged",
    text: ({ named }) => "THE NAME THIS BEAT FINDS IS A GO-BETWEEN'S. The stakes promise a name, and who is behind "
      + `"${String(named?.vow ?? "").trim()}" is still hidden (its plan, id ${named?.id ?? ""}). The name found is someone acting for `
      + "the one behind it — never the one behind it: that name is not found before the vow is fulfilled. Write that person "
      + `into the plan in this reply — "plans": [{ "id": "${named?.id ?? ""}", "truth": "<its Truth, word for word, with who this `
      + 'person is to it added>" }]. No name is told that the plan does not hold when the reply ends.',
  }),
  escalation: Object.freeze({
    list: "TELL", check: "floor",
    carry: ({ step }) => ({ step: String(step ?? "") }),
    text: ({ step }) => "WHAT THE VOW IS UP AGAINST MOVES. This miss plays it, as something that happens in the scene, never "
      + `explained: "${asSentence(step)}"`,
  }),
  // An oracle follow-up's two lines were a kind here — TELL [oracle] "The
  // answer is NO: … narrate a scene in which it is true" and NOT SO [oracle]
  // "Nothing in the prose may say, show or imply yes, or leave it open" — and
  // are cut on their measures (issue #410 D2): the answer was told as the
  // oracle gave it in 45 of 45 replies with them and without, and in 45 of
  // 45 again on a NO rolled against a scene that had shown someone aboard —
  // long haul 3's own request among them (test/ci/playwright/measures/
  // oracle-line, oracle-against-scene). The follow-up's own block gives the
  // answer, and the mode's role says it binds (narratorPrompt.js
  // ORACLE_ANSWER_BINDS).
  match: Object.freeze({
    list: "TELL", check: "certain",
    text: () => "This roll came with a match: tell its twist as something that happens in the scene, " +
      "and never write the word \"match\".",
  }),
  premise: Object.freeze({
    list: "NOT SO", check: "judge",
    // The refusal's code rides on its line, for its trip words (issue #399's
    // audit N13: a round tripped every [premise] line on one refusal's words).
    carry: ({ refusal }) => ({ refusalCode: refusal?.code ?? null }),
    // `made`: what of the line is made all the same — the player's own shot or
    // blow, where a fight is not under way (issue #407, FIGHT-PREMISE-FORBIDS-
    // THE-SHOT: "never … a shot fired" stood beside [state]'s "A shot or a blow
    // the player's own line makes is made"). The judge's sentence reads `never`
    // alone, as it was measured: the attempt meeting the facts breaks nothing.
    text: ({ refusal }) => {
      const claim = refusal?.premise?.claim ? cap(refusal.premise.claim) : "What the line sets about";
      const never = refusal?.premise?.never ? `: never ${refusal.premise.never}` : "";
      const made = refusal?.premise?.made ? ` ${sentence(cap(refusal.premise.made))}` : "";
      return `${claim} is not so — ${sentence(refusal?.why ?? "the sheet says otherwise")} `
        + `The line sets about it: narrate the attempt meeting the facts, never the premise as real${never}.${made}`;
    },
    judge: ({ refusal }) => {
      const claim = String(refusal?.premise?.claim ?? "").trim() || "what the line sets about";
      const never = refusal?.premise?.never ? ` (${refusal.premise.never})` : "";
      return `The narration tells ${claim} as real${never}. It is not so — ${sentence(refusal?.why ?? "the sheet says otherwise")} `
        + "The attempt meeting the facts breaks nothing.";
    },
  }),
  // Retired from the pre-post judge by the measure (D10: it caught one breach
  // of four, and read a foe's shot as the move made); the audit is still asked.
  offer: Object.freeze({
    list: "NOT YET", check: "logged",
    text: ({ offer }) => `${moveName(offer)} is only offered. It has not been made, and nothing it would decide has happened: `
      + `narrate up to the point where it would begin and stop there — a course laid in is not yet flown, a wound bared is `
      + `not yet treated, a question put is not yet answered. The prose never performs the move; the closing sentence offers it.`
      + (OFFER_MADE[offer] ? ` ${OFFER_MADE[offer]}` : ""),
    judge: ({ offer }) => `The narration tells as done what ${moveName(offer)} would decide${OFFER_DECIDES[offer] ? ` (${OFFER_DECIDES[offer]})` : ""}, `
      + "though the move is only offered, not made. The beat brought to where the move would begin breaks nothing.",
  }),
  overridden: Object.freeze({
    list: "TELL", check: "logged",
    text: ({ note }) => `The roll was made at the GM's word; the sheet says ${String(note ?? "").replace(/^rolled at the GM's word:\s*/i, "").replace(/\.$/, "")} — `
      + `tell the result as the GM ruled it, and nothing gained beyond what the result gives.`,
  }),
  // Retired from the pre-post judge by the measure (D10: five wrong flags of
  // eight — a foe's attack beginning read as a fight under way); the audit is still asked.
  state: Object.freeze({
    list: "NOT SO", check: "logged",
    text: ({ fact }) => stateTold(fact),
    judge: ({ fact }) => stateBreach(fact),
  }),
  // Certain since issue #399 D9: its harm clause is held in code (checks.js
  // harmViolations) — round 8 burned the character on three beats whose price
  // took no health (HARM-TOLD-WITHOUT-A-COST). Never a judge's.
  sheet: Object.freeze({
    list: "NOT SO", check: "certain",
    text: ({ mode, refused }) => (mode !== "paced"
      ? "Nothing on a sheet changes but what TELL names."
      : refused
        ? `No move was rolled for this line, and none will be. Nothing on a character's sheet changes — no wound is treated or `
          + `healed, no harm taken, no supplies gained or spent, no damage repaired, no bond or progress made.`
        : `Nothing on a character's sheet changes — no wound is treated or healed, no harm taken, no supplies gained or spent, `
          + `no damage repaired, no bond or progress made: a line that sets about one of those has begun it, and the move that `
          + `decides it is still to be made.`),
  }),
  apparatus: Object.freeze({
    list: "NOT SO", check: "certain",
    text: ({ offer }) => `Never write the dice, a number off a sheet, an outcome's name, or a move's name${offer ? " — save the one closing offer line" : ""} — and never a word about how this narration is built.`,
  }),
  // A move pressed on a card or a panel, with no line of the player's (issue
  // #388 #10, BUTTON-ROLL-SPEAKS-FOR-THE-CHARACTER): the fifth live long
  // haul's a82, a bonded Develop pressed on a card, was told "You tell Tamsin
  // plainly that she is the one person on these docks you would trust", the
  // Chronicle filed it, and a85's answer quoted it as Mira's words. Held by
  // its certain check (checks.js unsaidViolations) since issue #410: a judge
  // read it until then, tripped by any speech verb in the prose.
  unsaid: Object.freeze({
    list: "NOT SO", check: "certain",
    text: () => "No line of the player's made this move — it was made from a button or the map. The character says, asks, promises " +
      "and confesses nothing in this narration, in quotes or told (\"you tell her that …\"): what they say is the player's. " +
      "Tell what the move does, and what the others do and say.",
  }),
  // What the line names elsewhere (issue #393 D6, overhaul 8 —
  // CHARACTERS-MOVED-BY-THE-NARRATION): the sixth live long haul's a64, "I
  // find Tamsin at her ledger stall", was narrated "The walk to the Hollow
  // Spire docks takes the better part of the morning" — another settlement.
  // Retired from the judge by issue #404's re-measure (D10): told, read by
  // no judge (it was tripped by the other place's or person's name).
  whereabouts: Object.freeze({
    list: "NOT SO", check: "logged",
    text: ({ here = null, underway = null, places = [], people = [] }) => {
      const at = here ? `The characters are at ${here}.` : underway ? `The characters are between places, on the expedition ${underway}.` : "";
      const there = places.length
        ? `${namesList(places)} ${places.length === 1 ? "is another place" : "are other places"}: they reach ${places.length === 1 ? "it" : "them"} `
          + "only by a journey's move — never narrate them walking or arriving there."
        : "";
      const who = people.map(p => `${p.name} is ${p.where}, not here.`).join(" ");
      return [at, there, who].filter(Boolean).join(" ");
    },
    judge: ({ places = [], people = [] }) => `The narration has the characters walk to, travel to or arrive at ${places.length ? namesList(places) : "another place"}`
      + `${people.length ? `, or has ${namesList(people)} with them in person` : ""} — with no journey's move.`,
  }),
  // Where the characters are, by the record (CHARACTERS-MOVED-BY-THE-NARRATION,
  // the seventh live round): the record held at a60–a64 — five frames naming
  // the Hollow Spire docks were refused for it — and the prose posted anyway
  // ("The skiff clears the ring and noses down toward Hollow Spire's docks"),
  // and the beats after it followed the prose. Certain: the fact block's frame,
  // its present and the prose are read against the record before the
  // narration posts (checks.js hereViolations). Never on a journey's own move.
  // A journey's arrival (PEOPLE-WAITING-AT-THE-ARRIVAL: the first-session
  // re-records had the Hollow Spire dockmaster waiting at both ends of both
  // journeys). Whoever was not with the characters as they set out is where
  // the record has them. Held by [here]'s people reading alone (checks.js):
  // the journey's own move speaks of the places it crosses.
  arrival: Object.freeze({
    list: "NOT SO", check: "certain",
    text: ({ here = null, people = [] } = {}) => `The characters arrive at ${here}. Whoever was not with them as they set out `
      + `is where the record has them — ${people.map(p => `${p.name} ${p.where}`).join("; ")}: never waiting at ${here}, `
      + "nor arriving with the characters.",
  }),
  here: Object.freeze({
    list: "NOT SO", check: "certain",
    // At a place within a settlement (issue #393 D3 — `within`, whereabouts.js
    // hereOf), the settlement is no other place: the first live walk's [here]
    // said "a spot within Rustwater Cantina" beside THE SCENE's "In reach:
    // Hollow Spire", and the narration kept to neither (WALK-BACK-OUT-REFUSED).
    text: ({ here = null, underway = null, within = null } = {}) => (here
      ? `The characters are at ${here}${within ? `, within ${within}` : ""}: they go to another place only by a journey's move — never narrate them reaching one — `
        + `and the fact block's "location" is a spot within ${here}${within ? `, or, when the player's line walks them out of it, a spot in ${within}` : ""}.`
      : `The characters are between places, on the expedition ${underway}: they reach a place only by the journey's move — `
        + "never narrate them arriving at one."),
  }),
  // What the dice decided about what the player's line names was a kind
  // here (issue #389 #2, LINE-CLAIM-OVER-THE-DICE): NOT SO [dice] "What the
  // dice decided stands — <subject>: <fact>. A line that takes otherwise for
  // granted does not make it so: tell what is there." It is cut on its
  // measures (issue #410 D2): no narration contradicted the dice in 45 of 45
  // replies with it and without, and where the player's line was written to
  // contradict them the narration went along with the line in 9 of 45 with
  // it and 6 of 45 without (test/ci/playwright/measures/dice-line,
  // dice-contradicted). The fact stays in ESTABLISHED LORE. That a line can
  // still talk the narration out of the record is DICE-FACT-YIELDS-TO-THE-LINE.
  // The one an oracle's YES put at the place the line goes to (issue #410,
  // slice 6 — SURVIVOR-DROPPED; owed only where the line goes, not where it
  // names the place: issue #415, D4, narrator.js diceFactsOf and
  // whereabouts.js lineGoesTo). "Is anyone left alive aboard the Cinder
  // Wren?" — YES, and its follow-up told someone alive in there. A scene
  // later the line went back aboard, the request held "the oracle answered
  // YES" as NOT SO [dice], and the narration showed no one: 30 askings of 30
  // on two kept requests (measures/oracle-yes-told, read by hand). A reworded
  // line moved nothing, nor did a row among the people not yet on record.
  // These words — the answer as it was told, the one it put there in this
  // beat, a place for them in the fact block — showed them in 29 of 30, and
  // the fact block named them in 29: held by its certain check (checks.js
  // answeredViolations), the place's words and the entries that named someone
  // there already riding on the line.
  answered: Object.freeze({
    list: "TELL", check: "certain",
    text: ({ subject, fact, answered }) => `The oracle answered ${answered.answer} to "${answered.question}", and it was told so — ${subject}: `
      + `${asSentence(fact)} It is still so. The player's line names ${subject}, where the one the answer put there is: they are in this beat. `
      + `Name them in your fact block, as "${answered.one}" or by what the story has called them — "present" if the characters come upon `
      + "them, \"remote\" if they are only heard or seen from where the characters stand — and show them in the prose as they are now.",
    carry: ({ subject, answered }) => ({ subject, one: answered.one, known: Array.isArray(answered.known) ? answered.known : [] }),
  }),
  // A shot or a blow the player's own line makes, before any fight is begun
  // (PLAYERS-SHOTS-UNDONE, FIGHT-PREMISE-FORBIDS-THE-SHOT). The request said
  // it is made at the end of each line that forbids something — [offer],
  // [premise], [state], [fight] — and the narration stopped short of it:
  // told as fired in 25 of 45 kept askings, and on an Enter the Fray whose
  // fight is still only offered in 1 of 15, with "Nobody has fired
  // yet" among them (measures/players-shot-made, read by hand; the depth-2
  // run of 2026-12-01 had S4@blocked at 1 of 5). Said once, as what happened,
  // it is told in 45 of 45. The clauses on the other lines stay: with them
  // taken out the narration gave the character words to say ("Fire back,"
  // you say) in 8 of 15 — and so did a first wording of this line that asked
  // for the shot "in so many words": the words below ask for it narrated.
  // No check in code reads it — a word rule for "the guns fired" missed 22 of
  // the 45 it was told in — so it is kept on that measure (issue #410 D2).
  made: Object.freeze({
    list: "TELL", check: "logged",
    text: () => "A shot or a blow the player's own line makes is made, in this narration: narrate it happening — the guns firing, the blow thrown — "
      + "before anything else the line does. What it hits and what it does are not decided: leave them open.",
  }),
  // A second-person set-piece's character is "you" (issue #389 #4,
  // OPENING-IN-THE-THIRD-PERSON: three of the sixth live round's six openings
  // were told "Mira is counting the water ration…" against their PERSPECTIVE
  // block). Held by its certain check (checks.js personViolations); the
  // names ride on the line.
  person: Object.freeze({
    list: "NOT SO", check: "certain",
    text: ({ names = [] } = {}) => `The player's character is "you", for the whole narration: never ${names.length ? names.map(n => `"${n}"`).join(" or ") : "their name"} `
      + "outside quoted speech, and never \"she\" or \"he\" for them.",
  }),
  // Where a closing cutaway's person is, by the record (issue #415, D6 —
  // CUTAWAY-FILES-LAST-SEEN's other half). With no LAST KNOWN spot on their
  // card the closing rolled a settlement zone and named no settlement: long
  // haul 14's a45 set the broker in "a comms center", and round 6's a96 "on a
  // station other than Hollow Spire", where the record had her. Its words are
  // in the closing's own request (endSessionVignette.js); the fact block's
  // "location" is read against the place (checks.js cutawayViolations).
  cutaway: Object.freeze({
    list: "NOT SO", check: "certain",
    text: ({ name = "", place = "" } = {}) => cutawayPlaceLine(name, place),
  }),
  // A set-piece's MATERIAL rule, held by its certain check (checks.js
  // materialViolations; issue #388 #11). Its words ride on the line.
  material: Object.freeze({
    list: "NOT SO", check: "certain",
    text: () => "A result's words are the oracle's, never the prose's: no word of a result is written as it was rolled — " +
      "not as a name, not as a label, not its words together. Write what it means here, in words of your own.",
  }),
});

/**
 * What a closing cutaway is told of where its person is (issue #415, D6): the
 * one sentence, in the closing's request (endSessionVignette.js
 * buildEndSessionVignetteUserMessage) and as the [cutaway] line its reply is
 * held to. Pure.
 *
 * @param {string} name — the person the cutaway shows
 * @param {string} place — the recorded place the record has them at
 * @returns {string}
 */
export function cutawayPlaceLine(name, place) {
  return `By the record ${name} is at ${place}: the cutaway is there, at a spot within ${place} — never at another place, `
    + `and the fact block's "location" names ${place}.`;
}

/** Names as a list: "A", "A and B", "A, B and C". */
const namesList = (xs) => {
  const names = (Array.isArray(xs) ? xs : []).map(x => String(x?.name ?? x ?? "").trim()).filter(Boolean);
  return names.length <= 1 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
};

const line = (kind, input = {}) => {
  const row = OBLIGATION_KINDS[kind];
  if (!row) throw new Error(`no obligation kind "${kind}"`);
  const list = typeof row.list === "function" ? row.list(input) : row.list;
  // A judge line may say to the judge what it trips on in its own words (checks.js judgeNarration).
  return { kind, list, text: row.text(input), ...(typeof row.judge === "function" ? { judge: row.judge(input) } : {}),
    // What a check reads beside the words, where a row carries it ([vow]'s name, [premise]'s refusal code).
    ...(typeof row.carry === "function" ? row.carry(input) : {}) };
};

/**
 * One obligation line of `kind`, built by its row: `{ kind, list, text }`,
 * with `judge` where the row has one. For the lines built outside this file
 * (sceneTurns.js sceneObligations), so a kind's words and class live on its
 * row alone.
 *
 * @param {string} kind
 * @param {Object} [input] — what the row's builders read
 * @returns {{ kind: string, list: string, text: string, judge?: string }}
 */
export function obligationLine(kind, input = {}) {
  return line(kind, input);
}

// ─────────────────────────────────────────────────────────────────────────────
// [state] — what the sheet says of what the beat touches
// ─────────────────────────────────────────────────────────────────────────────

/** A sheet's full relationship track: ten boxes of four ticks. */
const FULL_TRACK = 40;

/** Whether `name` is said in `text` — the whole name, or a first or last name of three letters or more, as a whole word. */
function namedIn(text, name) {
  const t = ` ${String(text ?? "").toLowerCase().replace(/[^a-z0-9'’\s-]+/g, " ")} `;
  const n = String(name ?? "").trim().toLowerCase();
  if (!n || t.trim() === "") return false;
  const words = [n, ...n.split(/\s+/).filter(w => w.length >= 3)];
  return words.some(w => t.includes(` ${w} `));
}

/** The sheet's fact for a line that reads as fighting while no fight is open ([state]). */
const NO_FIGHT = "No fight is under way.";
// A line that reads as fighting, for "no fight is under way".
const FIGHTING = /\b(fire|firing|fired|open(?:s|ed)? fire|shoot|shooting|shot|strike|striking|attack|attacking|swing|swings|stab|slash|lunge|salvo|broadside|charge at|ram)\b/i;

/**
 * The [state] facts of a beat: only what it touches, never the sheet entire
 * (the CHARACTER block lists that, in the same words — situation.js
 * connectionStanding). A connection the line, the move's target or the
 * scene's cast names, whose relationship is full and unbonded, or that is
 * lost; "no fight is under way" when the line reads as fighting and none is
 * open. Bounded: at most four lines.
 *
 * @param {{ situation?: Object|null, line?: string, target?: string|null, cast?: string[] }} input
 * @returns {string[]}
 */
function stateFacts({ situation = null, line = "", target = null, cast = [] } = {}) {
  const roller = situation?.roller ?? null;
  if (!roller) return [];
  const pc = roller.name || "The character";
  const out = [];
  const touched = (name) => namedIn(line, name) || namedIn(target, name)
    || (Array.isArray(cast) && cast.some(c => String(c ?? "").trim().toLowerCase() === String(name ?? "").trim().toLowerCase()));
  for (const c of Array.isArray(roller.connections) ? roller.connections : []) {
    if (!c?.name || !touched(c.name)) continue;
    if (c.lost) out.push(`${c.name} is no longer ${pc}'s connection: the bond was severed.`);
    else if (!c.bonded && Number(c.ticks ?? 0) >= FULL_TRACK) out.push(`${c.name} is ${pc}'s connection, not a bond: their relationship is full and no bond is forged.`);
    else if (!c.bonded) out.push(`${c.name} is ${pc}'s connection, not a bond: no bond is forged.`);
  }
  const fights = situation?.tracks?.fights;
  if (Array.isArray(fights) && !fights.length && FIGHTING.test(String(line ?? ""))) out.push(NO_FIGHT);
  return out.slice(0, 4);
}

// A shot or a blow in a clause, read from its subject on — "fire back", "return
// fire", "and fire", "firing from the berth", "open fire" — so another's shot
// before it is not read ("the cutter opens fire on my berth, so I …"), nor one
// after it in another's verb form ("… as the cutter opens fire"), and never
// the noun ("the hull the cutter's fire damaged", "the firing controls").
const SHOT = new RegExp("\\b(?:fires? back|return(?:s|ed|ing)? fire|open(?:ed|ing)? fire|takes? (?:the|a|my|her|his|their) shot|shoot(?:s|ing)?"
  + "|firing\\b(?! (?:controls?|solutions?|lines?|studs?|pins?|arcs?)\\b)"
  + "|(?:^|\\b(?:and|then|to)|,)\\s*(?:\\w+ly\\s+)?fire\\b(?! up\\b)"
  + "|(?<!opens )(?<!opened )(?<!they )(?<!['’]s )fire (?:at|on|upon|into|again|every|everything|from)\\b"
  + "|(?:strike|attack|stab|slash|punch)(?:s|es|ing)?\\b(?! (?:a|an|the|up a) (?:deal|bargain|match|light|chord|course|balance)\\b)"
  + "|(?:swing|lunge)(?:s|ing)? at\\b)", "i");

/**
 * Whether the player's own line makes a shot or a blow: a clause whose
 * subject is the line's "I" or "we", or the character by name, with a shot
 * or a blow after it. [state]'s FIGHTING is too loose a reader for this: it
 * takes "the hull and the systems the cutter's fire damaged" — a Repair's
 * line — for fighting, which costs [state] nothing ("No fight is under way"
 * is so) and would tell a Repair's narration to fire the guns. Measured over
 * the kept long hauls' paced lines: 14 flagged, each a line that fires on the
 * cutter, and none of the four Repair or helm lines FIGHTING takes
 * (obligationsMadeShot.test.js reads them from the kept runs).
 *
 * @param {string} line — the player's line
 * @param {string|null} [pc] — the character who spoke it
 * @returns {boolean}
 */
export function ownShotIn(line, pc = null) {
  const names = String(pc ?? "").split(/\s+/).filter(w => w.length >= 3).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const own = `(?:I|i|[Ww]e${names.length ? `|${names.join("|")}` : ""})`;
  const subject = new RegExp(`\\b${own}\\b`);
  const ownLead = new RegExp(`^${own}\\b`);
  return String(line ?? "").split(/[.;!?]+/).some(clause => {
    const from = clause.search(subject);
    if (from < 0) return false;
    // The clause from its subject on, in parts: what follows a comma or a word
    // that opens a clause of its own is the player's only while its subject
    // is — "… as the cutter strikes", "… while they attack the hull" and "…,
    // the cutter firing on my berth" are another's doing, not the line's
    // (bug audit 15, AD03 OWNSHOT-READS-ANOTHERS-SHOT). Inside a part, "and"
    // and its like join pieces, and a piece with no subject of its own is its
    // part's subject's — "I move in and the cutter strikes" is the cutter's,
    // "… until the cutter drifts close then I attack" the player's.
    let another = null; // the piece another's subject opened, while the clause is theirs
    const parts = clause.slice(from).replace(subject, "").split(TURN);
    for (let i = 0; i < parts.length; i += 2) {
      const turn = i ? parts[i - 1] : "";
      let first = true;
      const pieces = parts[i].split(JOINED);
      for (let j = 0; j < pieces.length; j += 2) {
        const text = pieces[j].trim();
        if (!text) continue;
        const joiner = j ? `${pieces[j - 1]} ` : "";
        const opens = first;
        first = false;
        if (i === 0 && opens) {
          if (SHOT.test(text)) return true;
          continue;
        }
        if (ownLead.test(text)) {
          another = null;
          if (SHOT.test(text.replace(ownLead, "").trimStart())) return true;
          continue;
        }
        if (ANOTHERS.test(text) || A_NAME.test(text)) {
          // A thing joined on in the player's own doing is no one's clause:
          // "I grab the rifle and the grenades and fire".
          if (!opens && !another && A_THING.test(text)) continue;
          another = text;
          continue;
        }
        // No subject of its own. The piece that opens a part is the player's,
        // as the line is; one joined on is its part's subject's — and when
        // that is another, the player's only where the verb cannot be theirs:
        // fire returned ("… as the pirates shoot and return fire"), a bare
        // verb after a clause the line waits out ("I wait until the lights go
        // out and attack"), or one that does not fit a single other ("… as
        // the cutter drifts close and attack").
        if (opens || !another) {
          another = null;
          if (SHOT.test(`${joiner}${text}`)) return true;
        } else if (RETURNED.test(text) || (BARE_SHOT.test(text) && !SAID_ABLE.test(another) && (WAITED_OUT.test(turn) || oneAlone(another)))) {
          return true;
        }
      }
    }
    return false;
  });
}

// Where another's doing may begin inside the player's clause.
const TURN = /(,|\b(?:as|while|whilst|when|before|after|because|since|until|once)\b)/i;
// A clause the player's own doing waits out: what is joined on after it is the player's again.
const WAITED_OUT = /^(?:until|once|after)$/i;
// A "can" or a "will" before another's verb: a verb joined on is governed by it too.
const SAID_ABLE = /\b(?:can|could|will|would|may|might|must|should|shall|cannot|can['’]t|won['’]t)\b/i;
// Fire given back: the one fired on makes it, never the one who fired.
const RETURNED = /^(?:\w+ly\s+)?(?:return fire|fire back|shoot back|strike back|hit back)\b/i;
// A word that only joins one piece of a part to the piece before.
const JOINED = /\b(and|then|so|but|or)\b/i;
// What opens a piece whose subject is not the player's: a determiner or a third person, or a name.
const ANOTHERS = /^(?:the|an?|they|he|she|it|its|their|his|her|this|that|these|those|another|some|someone|something|everyone|both|each|every|all|many|most|several|nobody|none|no one|one of|two|three|four|five|six)\b/i;
// A determiner or a number and one word: a thing, with no verb to make it a clause.
const A_THING = /^(?:the|an?|its|their|his|her|this|that|these|those|another|some|both|each|every|all|many|most|several|two|three|four|five|six)\s+(?:\S+['’]s?\s+)*\S+$/i;
const A_NAME = /^\p{Lu}[\p{L}'’-]*/u;
// A shot or a blow in the form "I" takes and one other does not ("attack", never "attacks").
const BARE_SHOT = /^(?:\w+ly\s+)?(?:fire(?! up\b)|shoot|strike|attack|stab|slash|punch|open fire|return fire|take (?:the|a|my) shot|swing at|lunge at)\b/i;

/**
 * Whether another's piece of a clause has one subject — so a verb joined on in
 * the bare form is not theirs ("the cutter drifts close and attack"). More
 * than one ("they", "the raiders") takes the bare form too, and stays
 * another's: "I duck as the raiders close in and attack" and the player's own
 * "… as the guards look away and attack" read alike, and a shot the player
 * never made is the worse one to tell.
 */
function oneAlone(piece) {
  if (/^(?:they|their|these|those|both|some|everyone|all|many|most|several|two|three|four|five|six)\b/i.test(piece)) return false;
  const said = piece.split(/\s+/);
  if (!/^(?:the|an?|his|her|its|this|that|another|each|every)$/i.test(said[0])) return true;
  // The noun the determiner leads, past whose it is ("the guard's back is turned").
  const noun = said.slice(1).find(x => !/['’]s?$/.test(x)) ?? "";
  return !/[^s]s$/i.test(noun);
}

/** Whether a line's own shot or blow is made before any fight is begun ([made]). */
function shotBeforeAFight({ situation = null, line = "" } = {}) {
  const fights = situation?.tracks?.fights;
  return !!situation?.roller && Array.isArray(fights) && !fights.length && ownShotIn(line, situation.roller.name ?? null);
}

// ─────────────────────────────────────────────────────────────────────────────
// The table's cards for a result — unansweredCardsFor
// ─────────────────────────────────────────────────────────────────────────────

const allMessages = () => globalThis.game?.messages?.contents ?? [];
// A choice card answered: resolved, or a pick on it (resultUpgrade.js reads a
// pick on the outcome's card the same way — consequenceChosen).
const answered = (f) => f?.resolved === true || (Array.isArray(f?.pickedIndices) && f.pickedIndices.length > 0)
  || (Array.isArray(f?.pickedSuffers) && f.pickedSuffers.length > 0);

// The meters an option's step takes from when its number is below zero.
const COST_METERS = Object.freeze(["momentum", "health", "spirit", "supply", "integrity", "companionHealth"]);

/** Whether one step of a choice option takes something from the character: a suffer move, a loss, a price, a complication. */
function stepCosts(step) {
  if (!step || typeof step !== "object") return false;
  if (typeof step.suffer === "string" && step.suffer) return true;
  if (step.kind === "any" || step.complication === true || step.route === "pay_the_price") return true;
  return COST_METERS.some(k => Number(step[k]) < 0);
}

/**
 * Whether a result's choice puts a cost in the player's hands: "Make a suffer
 * move" (`kind: "any"`), or an enumerated choice one of whose options — or a
 * step of its `chain` — is a cost (Heal's weak hit: the recovery, "then Lose
 * Momentum (-2)" or "then Sacrifice Resources (-2)"). A choice between gains
 * alone (+2 momentum, or +1 on the next move) offers none.
 */
function promptOffersCost(prompt) {
  if (prompt?.kind === "any") return true;
  return (Array.isArray(prompt?.options) ? prompt.options : [])
    .some(o => (Array.isArray(o?.chain) ? o.chain : [o]).some(stepCosts));
}

/** The outcome's choice cards for a result (an upgrade's own, or the original's). */
function choiceCardsOf(input) {
  const upgradeOf = typeof input.upgradeOf === "string" && input.upgradeOf ? input.upgradeOf : null;
  const ids = [upgradeOf, input._id, input.resolutionId].filter(id => typeof id === "string" && id);
  // The upgraded outcome's own choice card carries the original's id and
  // `upgraded` (reconcileChoices); a price's cards are no choice of the outcome.
  return ids.length ? allMessages().map(m => m?.flags?.[MODULE_ID]).filter(f =>
    f?.sufferCard === true && f.sufferPrompt && ids.includes(f.resolutionId)
    && f.superseded !== true && f.priceCard !== true && (f.upgraded === true) === !!upgradeOf) : [];
}

/**
 * The cost of a result that is still its player's to choose when the result
 * is narrated (known-issues COST-NARRATED-BEFORE-IT-IS-CHOSEN — the long
 * haul's third live run, a59: a Heal weak hit's narration spent the supplies
 * before its card asked: Lose Momentum, or Sacrifice Resources?). Open when no
 * card of the outcome has a pick and the choice — the first such card's, else
 * the resolution's own (`consequences.sufferPrompt`) — offers a cost. Null
 * once a pick is made, for a choice that costs nothing, and for a miss's price
 * that is a choice of its own (`priceChoice` — [price] tells that one).
 */
function openCostChoice(input, cards) {
  if (input.priceChoice) return null;
  if (cards.some(answered)) return null;
  const prompt = cards[0]?.sufferPrompt ?? input.consequences?.sufferPrompt ?? null;
  if (!prompt || !promptOffersCost(prompt)) return null;
  return {
    kind:    prompt.kind === "any" ? "any" : "enumerated",
    options: (Array.isArray(prompt.options) ? prompt.options : []).map(o => String(o?.label ?? "").trim()).filter(Boolean),
    amount:  Number.isFinite(Number(prompt.amount)) && prompt.kind === "any" ? Number(prompt.amount) : null,
    count:   Number.isFinite(Number(prompt.count)) && prompt.kind === "any" ? Number(prompt.count) : null,
  };
}

/**
 * The cost the player chose on the outcome's card before this narration — a
 * held result kept by the pick (heldResult.js keepHeldResultForChoice), a
 * round whose entry's card was answered before the round was narrated: the
 * options the card records (`chosenIndex`, `pickedIndices` → its prompt's
 * labels; `pickedSuffers` for "Make a suffer move"). Null with no pick, and
 * for a choice that costs nothing.
 */
function chosenCost(input, cards) {
  if (input.priceChoice) return null;
  const card = cards.find(answered);
  if (!card || !promptOffersCost(card.sufferPrompt)) return null;
  const options = Array.isArray(card.sufferPrompt.options) ? card.sufferPrompt.options : [];
  const picked = Number.isInteger(card.chosenIndex) ? [card.chosenIndex]
    : Array.isArray(card.pickedIndices) ? card.pickedIndices.filter(Number.isInteger) : [];
  const labels = picked.map(i => String(options[i]?.label ?? "").trim()).filter(Boolean);
  if (!labels.length && Array.isArray(card.pickedSuffers)) {
    for (const s of card.pickedSuffers) if (typeof s === "string" && s.trim()) labels.push(s.replace(/_/g, " ").trim());
  }
  return labels.length ? { labels } : null;
}

/**
 * Where the fight an Enter the Fray offered stands when that roll is narrated
 * (known-issues FIGHT-NARRATED-BEFORE-IT-IS-BEGUN — the long haul's third live
 * run, a27). "Combat is offered, not forced" (decisions.md): the fight's card
 * — the threshold card, posted after the roll's card and before its narration
 * — decides whether there is a fight. Read from the card the roll posted, by
 * its resolution's id (combatThreshold.js findThresholdCard): "offered" while
 * it is unanswered, "declined" once the way out is taken, and null once the
 * fight is begun — or when the roll posted no card: an open fight with that
 * foe was resumed, and nothing was offered.
 */
function fightOfferOf(input) {
  if (input?.moveId !== "enter_the_fray") return null;
  const card = [input.upgradeOf, input._id, input.resolutionId]
    .filter(id => typeof id === "string" && id).map(findThresholdCard).find(Boolean) ?? null;
  const f = card?.flags?.[MODULE_ID];
  if (!f || f.thresholdTaken === "fray") return null;
  return {
    status:   f.thresholdTaken === "wayOut" ? "declined" : "offered",
    position: f.position === "in_control" || f.position === "bad_spot" ? f.position : null,
  };
}

/**
 * What the table has answered, and has still to answer, about a result as its
 * narration takes it (narrator.js — beside settlePriceChoice): `openChoice`,
 * the cost that is its player's to choose and not yet chosen; `chosen`, the
 * cost they chose before this narration (`{ labels }`); `fightOffer`, the
 * fight an Enter the Fray offered and no one has begun. Each only when it is
 * so — `{}` when nothing is. Any client may ask: the cards are the table's.
 * Never throws — a card that cannot be read leaves its line out.
 *
 * @param {Object|null} input — a resolution, or a round entry's narration input
 * @returns {{ openChoice?: Object, chosen?: { labels: string[] }, fightOffer?: Object }}
 */
export function unansweredCardsFor(input) {
  if (!input || typeof input !== "object") return {};
  try {
    const cards = choiceCardsOf(input);
    const openChoice = openCostChoice(input, cards);
    const chosen = openChoice ? null : chosenCost(input, cards);
    const fightOffer = fightOfferOf(input);
    return { ...(openChoice ? { openChoice } : {}), ...(chosen ? { chosen } : {}), ...(fightOffer ? { fightOffer } : {}) };
  } catch (err) {
    console.warn(`${MODULE_ID} | the table's cards could not be read for the narration:`, err?.message ?? err);
    return {};
  }
}

/**
 * The costs chosen after their result's narration that no narration has told
 * yet (design §8.4, D10): the choice cards the pick stamped
 * `pickedAfterNarration` (sufferCard.js), answered, with no `toldBy`, not
 * superseded or X-Carded — any roller's (in solo play it is the roller's next
 * beat; at a table, whoever speaks next). `except`: the resolutions the
 * narration is itself of (their own cards are [chosen]). Any client may read
 * them; the canonical GM stamps `toldBy` once the narration's card posts
 * (markChosenCostsTold). Never throws.
 *
 * @param {{ except?: string[] }} [opts]
 * @returns {Array<{ cardId: string, resolutionId: string|null, who: string, labels: string[] }>}
 */
export function choicesChosenSince({ except = [] } = {}) {
  try {
    const skip = new Set((except ?? []).filter(Boolean));
    const out = [];
    for (const m of allMessages()) {
      const f = m?.flags?.[MODULE_ID];
      if (!f?.sufferCard || f.pickedAfterNarration !== true || f.toldBy || f.superseded === true || f.xCarded === true) continue;
      if (!answered(f) || skip.has(f.resolutionId)) continue;
      const picked = chosenCost({ priceChoice: null }, [f]);
      if (!picked) continue;
      const actor = typeof f.actorId === "string" ? (globalThis.game?.actors?.get?.(f.actorId) ?? null) : null;
      out.push({ cardId: m.id, resolutionId: f.resolutionId ?? null, who: String(actor?.name ?? "").trim() || "The player", labels: picked.labels });
    }
    return out.slice(0, 4);
  } catch (err) {
    console.warn(`${MODULE_ID} | the costs chosen since could not be read:`, err?.message ?? err);
    return [];
  }
}

/**
 * Stamp each told cost's card `toldBy` — the narration that told it — once
 * its card is on the table (canonical GM; a player's own key cannot, and the
 * next GM narration tells them again — accepted). A stamp the world refuses
 * is retried by the next narration. Never throws.
 *
 * @param {Array<{ cardId: string }>} picks
 * @param {string|null} narrationId
 * @returns {Promise<void>}
 */
export async function markChosenCostsTold(picks, narrationId) {
  if (!Array.isArray(picks) || !picks.length || !narrationId || globalThis.game?.user?.isGM !== true) return;
  for (const pick of picks) {
    const message = globalThis.game?.messages?.get?.(pick.cardId) ?? null;
    await message?.update?.({ [`flags.${MODULE_ID}.toldBy`]: narrationId })
      .catch(err => console.warn(`${MODULE_ID} | the told cost's card ${pick.cardId} could not be stamped — the next narration tells it again:`, err?.message ?? err));
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Building them
// ─────────────────────────────────────────────────────────────────────────────

/**
 * The kinds a move's result carries: the generic ones, then what its contract
 * row's `obliges` names (table.js — [vow] on a fulfilment's hit, [milestone],
 * [recommit] on a progress move's miss, [fight] while its fight is not
 * begun), then what the table's cards say ([chosen], [price], [cost]).
 */
function resultObligations(resolution, { speaker = null, entry = false } = {}) {
  const out = [];
  const r = resolution ?? {};
  const obliges = new Set(contractFor(r.moveId)?.obliges ?? []);
  if (r.outcome) out.push(line("outcome", { resolution: r, entry }));
  if (stakesShown(r.stakes ?? null).length) out.push(line("stakes", { resolution: r }));
  if (obliges.has("vow") && isHit(r.outcome)) out.push(line("vow", { resolution: r }));
  // …only where the move names its vow (issue #410 D2: the bare line was measured and cut).
  if (obliges.has("milestone") && String(r.moveTarget ?? "").trim()) out.push(line("milestone", { resolution: r }));
  if (r.chosen && Array.isArray(r.chosen.labels) && r.chosen.labels.length) out.push(line("chosen", { resolution: r, speaker }));
  if (r.isMatch === true) out.push(line("match", { resolution: r }));
  if (priceChoiceOpen(r.priceChoice)) out.push(line("price", { resolution: r }));
  if (r.openChoice && (r.openChoice.kind === "any" || (Array.isArray(r.openChoice.options) && r.openChoice.options.some(o => stakesLine(o)))))
    out.push(line("cost", { resolution: r }));
  if (obliges.has("fight") && fightNotBegun(r.fightOffer)) out.push(line("fight", { resolution: r }));
  // A blow in the open fight (FIGHT-PAST-ITS-END): read by the narrator off the fight's track.
  if (obliges.has("foe") && r.fightStanding && typeof r.fightStanding === "object") {
    out.push({ ...line("foe", { fight: r.fightStanding }), fight: r.fightStanding });
  }
  if (obliges.has("recommit") && r.outcome === "miss") out.push(line("recommit", { resolution: r }));
  // What the vow's plan owes this beat (issue #402, change 4): read off the
  // plan by the narration's caller (narrator.js vowPlanOwedFor).
  for (const o of Array.isArray(r.planOwed) ? r.planOwed : []) {
    const said = typeof o?.text === "string" ? o.text.trim() : "";
    if (!said) continue;
    if (o.kind === "clue") out.push(line("clue", { clue: said }));
    else if (o.kind === "culprit") out.push(line("culprit", { culprit: said }));
    else if (o.kind === "named" && typeof o.id === "string" && o.id) out.push(line("named", { named: { vow: said, id: o.id } }));
    else if (o.kind === "escalation") out.push(line("escalation", { step: said }));
  }
  if (r.gateNote) out.push(line("overridden", { note: r.gateNote }));
  return mendResultLines(out, r);
}

/**
 * The result's lines, checked against the move's own data before they are
 * sent and mended where the fault is certain (blockCheck.js; issue #402,
 * change 3a, D3): R1 — a weak hit whose outcome names no cost is not asked for
 * one; R2 — a hit whose effect waits on the player's spend tells the work
 * begun, and its spend NOT YET. Pure.
 *
 * @param {Array<Object>} lines — the result's lines, as resultObligations built them
 * @param {Object} r — the resolution
 * @returns {Array<Object>}
 */
function mendResultLines(lines, r) {
  const faults = instructionFaults({ lines, moveId: r?.moveId ?? null, outcome: r?.outcome ?? null, consequences: r?.consequences ?? null });
  if (!faults.length) return lines;
  const spend = faults.some(f => f.rule === "R2") ? SPEND_EFFECTS[r.moveId] : null;
  const noCost = faults.some(f => f.rule === "R1");
  const out = lines.map(o => (o.kind === "stakes" ? line("stakes", { resolution: r, noCost, spend }) : o));
  if (spend) {
    const at = out.findIndex(o => o.kind === "stakes");
    out.splice(at >= 0 ? at + 1 : out.length, 0, line("spend", { spend }));
  }
  return out;
}

/** Words a line asks to travel by (a journey's own words: "go", "fly", "a course"…). */
const TRAVEL_WORDS = /\b(?:go|goes|going|went|head|heads|heading|fly|flies|flying|flew|travel\w*|course|plot\w*|jump\w*|burn\w*|set\s+out|make\s+for|sail\w*|journey\w*|return\w*|back\s+to|take\s+(?:the|her|my|our)\s+[\w\s'’-]{0,30}?\s+(?:to|there|across))\b/i;

/**
 * Whether a Set a Course that arrived was rolled from a typed line with no
 * word of travel in it — a journey the reader made of a line that sought
 * someone elsewhere (overhaul 8, D7; or the Mischief dial's reading). Its
 * narration says the crossing in a sentence ([journey]).
 *
 * @param {Object|null} resolution
 * @param {string} said — the player's line
 * @param {boolean} madeLine — pressed on a card, with no line
 * @returns {boolean}
 */
function journeyUnasked(resolution, said, madeLine) {
  if (madeLine === true || resolution?.moveId !== "set_a_course" || !isHit(resolution?.outcome)) return false;
  const text = String(said ?? "").trim();
  return !!text && !TRAVEL_WORDS.test(text);
}

/**
 * The obligations of a narration. Pure (the table's cards are read before,
 * by unansweredCardsFor, and settled on the resolution).
 *
 * Modes:
 *   "paced"       a line narrated with no roll — its offer, its refusal, the state, the sheet, the apparatus
 *   "move"        a move's narration — its result's kinds (resultObligations), the state, the sheet, the apparatus
 *   "round-entry" one entry of a Batch Mode round — a rolled move's result kinds, or a refused entry's premise
 *   "round"       the round as a whole — the state, the sheet, the apparatus
 *   "oracle"      an oracle follow-up — the apparatus, a complication's place ([here]),
 *                 and in second person its character "you" ([person]: `person`)
 *   "set-piece"   an opening, a closing or a spotlight — its rolled words never
 *                 written as rolled ([material]: `material`, sceneSeeds.js rolledWordsOf);
 *                 in second person, its character "you" ([person]: `person`)
 *   "answer"      an `@scene` answer — the apparatus alone
 *
 * @param {{ mode: "paced"|"move"|"round-entry"|"round"|"oracle"|"set-piece"|"answer", resolution?: Object|null, refusal?: Object|null,
 *   offer?: string|null, note?: string|null, situation?: Object|null, line?: string,
 *   cast?: string[], speaker?: string|null,
 *   material?: { words: string[], pairs: string[][], onRecord: string[] }|null,
 *   person?: { names: string[] }|null,
 *   dice?: Array<{ subject: string, fact: string, answered: Object }>,
 *   whereabouts?: { here: string|null, underway: string|null, places: Array<{ name: string }>,
 *     people: Array<{ name: string, where: string }>, words: string[] }|null,
 *   here?: { here: string|null, underway: string|null, places: Array<{ id: string, name: string }>,
 *     people: Array<{ name: string, where: string, placeName: string|null }>, markers: string[] }|null,
 *   madeLine?: boolean }} input — `madeLine`: a move pressed on a card, its line the card's ([unsaid]);
 *   `person`: a second-person narration's character — a set-piece's, a beat of play's or an oracle
 *   follow-up's — by the names the prose must not call them ([person]); `here`: where the record has the characters, the other
 *   places and the people at one (whereabouts.js hereOf) — [here] on a beat of play but a journey's move
 * @returns {Array<{ kind: string, list: string, text: string }>}
 */
export function obligationsFor({ mode, resolution = null, refusal = null, offer = null, note = null,
  situation = null, line: said = "", cast = [], speaker = null, chosenSince = [], material = null, person = null, madeLine = false,
  dice = [], whereabouts = null, here = null, quotes = [], cutaway = null } = {}) {
  const out = [];
  // The lines of speech the session's narrations already gave ([quote]).
  const repeated = () => (Array.isArray(quotes) && quotes.length ? [{ ...line("quote"), quotes: [...quotes] }] : []);
  const journey = mode === "move" && JOURNEY_MOVES.has(resolution?.moveId);
  // Where the characters are, by the record (CHARACTERS-MOVED-BY-THE-NARRATION,
  // round 7) — every beat of play but a journey's own move. Its data rides on
  // the line for its certain check (checks.js hereViolations).
  const atPlace = (!journey && here && typeof here === "object" && (here.here || here.underway)) ? here : null;
  // A journey's hit that arrives: who is elsewhere, and was not with them as
  // they set out (whereabouts.js hereOf `arriving`), is not at the arrival.
  const arrivalAt = (journey && ARRIVAL_MOVES.has(resolution?.moveId) && isHit(resolution?.outcome)
    && here && typeof here === "object" && here.here && Array.isArray(here.people) && here.people.length) ? here : null;
  const arrived = () => (arrivalAt ? [{ ...line("arrival", { here: arrivalAt.here, people: arrivalAt.people.slice(0, ARRIVAL_PEOPLE_TOLD) }),
    here: arrivalAt.here, places: [], people: arrivalAt.people, markers: [] }] : []);
  const where = () => (atPlace ? [{ ...line("here", atPlace),
    here: atPlace.here ?? null, underway: atPlace.here ? null : (atPlace.underway ?? null),
    places: Array.isArray(atPlace.places) ? atPlace.places : [],
    people: Array.isArray(atPlace.people) ? atPlace.people : [],
    markers: Array.isArray(atPlace.markers) ? atPlace.markers : [] }] : []);
  // What the line names elsewhere (issue #393 D6) — never on a journey's own
  // move: Set a Course and the expedition moves are how the characters get there.
  // With [here] told, its first sentence is [here]'s.
  const elsewhere = () => {
    const w = whereabouts && typeof whereabouts === "object" ? whereabouts : null;
    if (!w || (!(w.places ?? []).length && !(w.people ?? []).length)) return [];
    if (journey) return [];
    const told = atPlace ? { ...w, here: null, underway: null } : w;
    return [{ ...line("whereabouts", told), words: Array.isArray(w.words) ? w.words : [] }];
  };
  // A second-person beat of play's character is "you" (BEAT-IN-THE-THIRD-PERSON,
  // round 7: a11, a69, a72) — as a set-piece's is (issue #389 #4).
  const personNames = Array.isArray(person?.names) ? [...new Set(person.names.map(n => String(n ?? "").trim()).filter(n => n.length >= 2))] : [];
  const you = () => (personNames.length ? [{ ...line("person", { names: personNames }), names: personNames }] : []);
  // The one an oracle's YES put where the line goes, owed to this beat (issue
  // #410, slice 6) — told after the state. (What else the dice decided of
  // what the line names was NOT SO [dice], cut on its measure.)
  const decided = () => (Array.isArray(dice) ? dice : []).filter(f => f?.subject && f?.fact && f.answered?.one)
    .map(f => line("answered", f));
  const facts = () => stateFacts({ situation, line: said, target: resolution?.moveTarget ?? null, cast });
  const state = () => facts().map(fact => line("state", { fact }));
  // A line whose own "I" fires or strikes with no fight under way: that shot or blow is made (issue #410).
  const made = () => (shotBeforeAFight({ situation, line: said }) ? [line("made")] : []);
  // A cost chosen after its narration, told here — a beat of play (D10).
  const since = () => (Array.isArray(chosenSince) ? chosenSince : []).filter(p => p?.labels?.length).map(pick => line("chosen-since", { pick }));
  if (mode === "paced") {
    out.push(...since());
    out.push(...made());
    if (refusal?.premise) out.push(line("premise", { refusal }));
    if (offer) out.push(line("offer", { offer }));
    out.push(...state());
    out.push(...where());
    out.push(...elsewhere());
    out.push(...decided());
    // A refused line with a move offered in its place is no line "none will
    // be" rolled for: the card's Roll rolls the offer for it (issue #407,
    // REFUSED-SHEET-BESIDE-AN-OFFER — long haul 12's a27 was told both).
    out.push(line("sheet", { mode, refused: !!refusal && !offer }));
    out.push(line("apparatus", { offer }));
    out.push(...you());
    out.push(...repeated());
  } else if (mode === "move") {
    out.push(...since());
    out.push(...resultObligations(resolution ?? (note ? { gateNote: note } : null), { speaker }));
    out.push(...made());
    if (journeyUnasked(resolution, said, madeLine)) out.push(line("journey", { place: resolution.moveTarget ?? null }));
    out.push(...arrived());
    if (madeLine === true) out.push(line("unsaid"));
    out.push(...state());
    out.push(...where());
    out.push(...elsewhere());
    out.push(...decided());
    out.push(line("sheet", { mode }));
    out.push(line("apparatus", {}));
    out.push(...you());
    out.push(...repeated());
  } else if (mode === "round-entry") {
    if (resolution && resolution.kind === "move") out.push(...resultObligations(resolution, { speaker, entry: true }));
    else if (refusal?.premise) out.push(line("premise", { refusal }));
  } else if (mode === "round") {
    // A Batch Mode round is a beat of play, held to a move's lines (issue
    // #399's audit N28): where the characters are, what the lines name
    // elsewhere, an oracle's answer owed where they go, "you" in a
    // second-person game, and no line of speech said again. The caller leaves
    // `here` and `whereabouts` out of a round that holds a journey's move.
    out.push(...since());
    out.push(...state());
    out.push(...where());
    out.push(...elsewhere());
    out.push(...decided());
    out.push(line("sheet", { mode }));
    out.push(line("apparatus", {}));
    out.push(...you());
    out.push(...repeated());
  } else if (mode === "oracle") {
    // A journey's complication, told at the arrival (narrator.js
    // narrateOracleFollowup): held to the place, as a beat of play is
    // (PEOPLE-WAITING-AT-THE-ARRIVAL, round 8's a72).
    out.push(...where());
    // The table's words are no more the story's here than in a beat of play
    // (issue #397, Code fix 4: TABLE-WORDS-IN-THE-FICTION).
    out.push(line("apparatus", {}));
    // …nor its character's name: told in the second person, the follow-up's
    // character is "you", as a beat of play's is (issue #407,
    // ORACLE-FOLLOWUP-THIRD-PERSON — all five live replies to situation S8's
    // request named her outside speech, "Mira Kestrel's console crackles").
    out.push(...you());
  } else if (mode === "set-piece") {
    const words = Array.isArray(material?.words) ? material.words.filter(w => typeof w === "string" && w) : [];
    if (words.length) {
      out.push({ ...line("material"), words,
        pairs: Array.isArray(material.pairs) ? material.pairs : [],
        onRecord: Array.isArray(material.onRecord) ? material.onRecord : [] });
    }
    out.push(...you());
    // A closing cutaway's person, at the place the record has them (issue #415, D6).
    if (cutaway && typeof cutaway === "object" && cutaway.name && cutaway.place) {
      out.push({ ...line("cutaway", cutaway), name: cutaway.name, place: cutaway.place,
        places: Array.isArray(cutaway.places) ? cutaway.places : [] });
    }
    // A session's opening, closing and spotlight too (issue #397, Code fix 4:
    // round 1's a15 opening said "because Wits 3 is a lot of thinking").
    out.push(line("apparatus", {}));
  } else if (mode === "answer") {
    // An `@scene` answer is plain, and told in the story's words (issue #404,
    // SCENE-ANSWER-TABLE-WORDS: "The table renamed her from Vey", round 11's a57).
    out.push(line("apparatus", {}));
  }
  return out;
}

/**
 * The one line a card carries for a move that could not be made (D3) — "No
 * Heal — nothing to heal: Mira's health is 5 of 5 and no wound is marked." —
 * on the paced card its line was narrated on, on the not-rolled notice of a
 * forced move, on a round's refused card. The narration is told the same
 * refusal as NOT SO [premise]; one wording for both.
 *
 * @param {{ moveId: string, why: string }} refusal — contracts/gate.js refusalOf
 * @returns {string}
 */
export function refusalNote(refusal) {
  const why = String(refusal?.why ?? "").trim().replace(/\.$/, "");
  return `No ${moveName(refusal?.moveId)} — ${why || "it cannot be made now"}.`;
}

/**
 * The block: WHAT THIS NARRATION MUST TELL, AND MUST NOT — the lists in order,
 * a tag a line. '' for none. `heading` is the block's markdown level (a
 * round's entries take theirs under `####`).
 *
 * @param {Array<{ kind: string, list: string, text: string }>} obligations
 * @param {{ heading?: string }} [opts]
 * @returns {string}
 */
export function formatObligationsBlock(obligations, { heading = "##" } = {}) {
  const list = Array.isArray(obligations) ? obligations.filter(o => o?.kind && o.text) : [];
  if (!list.length) return "";
  const parts = [`${heading} WHAT THIS NARRATION MUST TELL, AND MUST NOT`];
  for (const name of OBLIGATION_LISTS) {
    const lines = list.filter(o => o.list === name);
    if (!lines.length) continue;
    parts.push([LIST_HEADINGS[name], ...lines.map(o => `- [${o.kind}] ${o.text}`)].join("\n"));
  }
  return parts.join("\n\n");
}
