# CI & End-to-end testing — rules

Topic-specific knowledge for the three-phase CI stack at `test/ci/` and
`.github/workflows/e2e.yml`. Read before touching the e2e suite or the
Docker scaffolding.

**Phases:**
1. Local Docker stack (`test/ci/`) — Foundry + foundry-ironsworn + Quench + module under test, driven manually via browser.
2. Cypress spec (`test/ci/cypress/`) — automates the manual ritual + invokes `quench.runBatches()`; then the second-client suite (`test/ci/playwright/`) runs a GM and a player browser against the same world.
3. GitHub Actions (`.github/workflows/e2e.yml`) — runs the same orchestrator on every PR open/sync.

## Cypress: Foundry v13 first-launch ritual

Gate every step by **URL pathname**, not form IDs / class names — Foundry's
internal markup shifts between v13 patch releases, but the routes are stable.

| Route | What's there | How to advance |
|---|---|---|
| `/license` | EULA dialog | Tick the "I agree to these terms" checkbox (force-check — custom-styled label overlaps the input). Click the **Agree** button (text-match `^agree$`, NOT `name="agree"`). |
| `/auth` | Admin password prompt — *new in v13, was not at `/setup` in v12* | Type into the first visible input (only one on the page). Submit via `{enter}`. |
| `/setup` | World list + system/module tabs | Click the **Worlds** tab if not active; locate the tile via `[data-world="<id>"]` OR `[data-package-id="<id>"]` OR text-match-then-closest. Launch button is `a.control.play` on v13.351 — not a `<button>`. |
| `/game` | The world is live | `cy.window().should(win => expect(win.game.ready).to.equal(true))`. |

**Interstitials that block headless runs:**

- **Onboarding tour** (`Backups Overview`, etc.) — auto-launches on first `/setup` visit. Dismiss before clicking the world tile; falls back to `{esc}` keystroke.
- **World Data Migration dialog** — appears on first launch of a world whose stored `coreVersion` < running Foundry. **Uncheck "Create a backup"** before clicking `Begin Migration`, or Foundry pivots to a second "Creating Backup" dialog asking for an optional note.
- **First-launch's GPU-stall WebGL warnings** — benign noise from Pixi.js running on Chromium's deprecated software WebGL fallback. Don't try to "fix" these in the spec.

**Module enablement:** `await game.settings.set("core", "moduleConfiguration", {...})` + `cy.reload()`. The reload drops you back at `/game` (already-joined) on most builds; handle a possible re-join screen defensively.

## Cypress: programmatic Quench

`quench.runBatches(pattern, { json: true })` is the API. Two non-obvious
landmines:

1. **The results-panel UI must be rendered first.** `QuenchResults._setElementDisabled` throws `Cannot read properties of undefined (reading 'querySelector')` on the Mocha-runner start event if `this.element` is undefined. In normal use the GM clicks a toolbar button; headless Cypress doesn't. Either render the panel programmatically before `runBatches` (try `win.quench.results`, `win.quench.app`, or instantiate `QuenchResults`) **or** monkey-patch `_setElementDisabled` to a no-op (headless reads stats from the runBatches return, not from DOM).
2. **`cy.then()`'s timeout is independent from `cy.window()`'s.** Both default to 30s. The Quench suite takes ~2 min. Pass `{ timeout: 900000 }` to BOTH:
   ```js
   cy.window({ timeout: 900000 }).then({ timeout: 900000 }, async (win) => { ... });
   ```
3. **Await the `runBatches` promise directly.** Don't poll `quench._mochaRunner.stats.end` or listen on `quenchReports` — the property name varies across Quench builds. The promise resolves when Mocha emits `end`.
4. **Result shape varies.** `runBatches` may return: the Mocha runner directly (has `stats`, but `failures` is a *count*), or `{ json: {...} }`, or `void` with the report in `win.quench.reports[-1]`. Use `stats.failures` (number) for the assertion gate; only iterate `report.failures` when it's an Array.

## Local Docker stack (`test/ci/`)

**Image:** `ghcr.io/felddy/foundryvtt:13`, pinned `hostname: starforged-ci-host` for license fingerprint stability.

**Credentials:** macOS Keychain via `scripts/lib/keychain.sh`. The helper falls back to `FOUNDRY_USERNAME` / `FOUNDRY_PASSWORD` / `FOUNDRY_ADMIN_KEY` env vars when `CI=true` or on non-Darwin hosts — same `e2e.sh` works locally and in GitHub Actions.

**Bind mount:** `./data:/data`. `reset.sh --yes` wipes this; `e2e.sh` preserves `./data/container_cache/` across resets so the Foundry zip doesn't re-download.

**Host curl is unreliable on macOS** — Anaconda's CURL_CA_BUNDLE breaks system curl. `install-deps.sh` routes through `curlimages/curl:8.10.1` in Docker for SSL stability. Host `python3` only parses JSON from stdin (no SSL needed there).

**Apple bash 3.2 quirk:** `"${arr[@]}"` under `set -u` errors as "unbound variable" when the array is empty (pre-bash-4.4 bug). Use `${arr[@]+"${arr[@]}"}` for safe empty-array expansion.

**Release lookups are authenticated in CI:** `install-deps.sh`'s `github_release_zip_url` asks `api.github.com` for the foundry-ironsworn and Quench release assets and sends `GITHUB_TOKEN` as a Bearer header when it is set. The workflow's e2e step passes `GITHUB_TOKEN: ${{ github.token }}`; without it the lookups share the runners' unauthenticated rate limit and can 403 before Foundry starts (issue #364 E2E-INSTALL-UNAUTHENTICATED-API — one of PR #363's runs did). Locally the token is optional.

## GitHub Actions (`.github/workflows/e2e.yml`)

**Triggers:** `pull_request: [opened, synchronize, reopened]`. *Not* `push` — per-PR cadence, not per-commit. `concurrency.cancel-in-progress: true` supersedes older runs.

**Paths filter:** matches changes under `src/`, `tests/`, `test/ci/`, `lang/`, `styles/`, `packs/`, `module.json`, `package.json`, `package-lock.json`, `.github/workflows/e2e.yml`. Docs-only PRs (changes only to `docs/`, `CLAUDE.md`, `rules/`, `*.md`) don't trigger the suite. Use empty commits cautiously — they pass the paths filter (no path changed → nothing matches) and **skip** the workflow.

**Repo settings prerequisites:**
- *Settings → Actions → General → Actions permissions* must allow GitHub-published actions (`actions/checkout`, `actions/upload-artifact`). The most restrictive ("Allow [owner] actions only") blocks the workflow at startup.
- Secrets: `FOUNDRY_USERNAME`, `FOUNDRY_PASSWORD`, `FOUNDRY_ADMIN_KEY`. The workflow validates them in a fail-fast step before paying the Docker-pull cost.
- **Branch protection:** the `Quench full suite` check must be configured as a **required status check** on `main` (Settings → Branches → Branch protection rules). Without this, a maintainer can merge a PR with red CI — the workflow is informational, not gating. Code-level anti-false-pass guards (see "False-pass prevention" below) only fire if the workflow actually runs and its result actually matters at merge time.

**Linux bind-mount permissions:** `felddy/foundryvtt` runs as uid:gid 1000:1000 inside; the GHA runner user is 1001. Bind-mounted `./data` is owned by the runner user and the container can't write. `e2e.sh` does `sudo chown -R 1000:1000 ./data` when `CI=true`. (macOS Docker Desktop magic-mounts with permissive perms, so this isn't needed locally.)

**Workflow token permissions:** default is `contents: read`. Add `pull-requests: write` if the workflow posts PR comments via `gh api`:

```yaml
permissions:
  contents: read
  pull-requests: write
```

## False-pass prevention

A "passing" e2e run is only meaningful if it actually exercised the
suite. Three layered guards in `cypress/e2e/quench.cy.js`:

1. **Stale-report guard.** Snapshot `quench.reports.length` before `runBatches`; after, require it grew by exactly 1. If the array didn't grow, either `runBatches` didn't fire a run or we're looking at the wrong collection — either way refuse to assert against a potentially-stale shape.

2. **Pass floor — 95% of attempted.** `expect(stats.passes).to.be.at.least(Math.ceil(0.95 * (tests - pending)))`. Mocha counts `this.skip()` calls as `pending`, not as failures, so a precondition regression that mass-skips the entire suite would show `stats.failures === 0` and "pass" without actually testing anything. The 95%-of-attempted floor (a) scales with the suite size as new batches land, (b) ignores legitimate API-key skips (`skipNoKey`) so the gate doesn't break when CI lacks Claude/OpenRouter/ElevenLabs secrets, and (c) tolerates at most ~5% real failures of what ran. A secondary `at.least(100)` absolute backstop catches the case where the attempted-count itself collapses (most batches converted their failures to skips).

3. **Max-skip ratio.** `expect(pending / tests).to.be.lessThan(0.2)`. Even if the pass ratio holds, an unusually high skip rate means a partial-precondition failure where some batches lost their auth gate.

If the suite shrinks below ~100 active tests in the future, the absolute backstop needs revisiting — but loosening it should be a deliberate, visible change, not silent drift.

**Out of code's reach:** the workflow must be a required status check on `main` (see Repo settings prerequisites above), otherwise none of this matters at merge time.

## Second client: the multiplayer suite (Playwright)

Quench runs as a single GM, so it cannot see the multiplayer bug families:
a player's world write that Foundry refuses, a command that runs once per
connected client, a card button that applies twice. After the Cypress run,
`e2e.sh` runs `test/ci/playwright/multiplayer.mjs` (issue #282 item 6)
against the same live world. It is the only check against real Foundry
permissions and real socket delivery; the unit-level equivalent is the
multi-client harness (`tests/helpers/multiClient.js`).

- **Shape.** One Node process drives two browsers: the GM (`Gamemaster`)
  and a player user it creates (`E2E Player`, who owns a fresh PC). The
  player types commands (`ui.chat.processMessage`, the same path typing
  takes, so the X-Card's `chatMessage` interception fires) and clicks card
  buttons. The GM's page waits on its own `game` state for the result. One
  process keeps every step in a known order, with no cross-process
  synchronisation. Cypress can't drive a second browser, so this is not a
  Cypress spec.
- **Scenarios:** the X-Card; `!oracle` producing exactly one card (and one
  recorded result); a player's Begin a Session persisting (and its dialog
  opening on the player's screen only); Burn Momentum applying once (player
  and GM both click, then the player clicks the spent button); a player's
  Private Lines reaching `campaignState.safety`; a Batch Mode round (issue
  #340: the window opening in the player's browser, a typed line kept as
  table talk, the GM's Send now, one round card credited to the roller —
  Claude answered by a stub on the GM page's `fetch`, since the canonical GM
  reads and narrates; the stub reads each request with `lib/claude.mjs`
  `parseRequest`, exposed through `openClient`'s `prepare` hook, because a
  request's `system` is a string or a list of blocks, and the scenario fails
  on a consistency-check call that failed in it —
  MULTIPLAYER-STUB-SYSTEM-STRING); a Notes-tab removal crossing clients (issue #364
  QUENCH-CROSS-CLIENT-STAMP: the GM makes an NPC card with
  `createConnection` and makes the player its owner; the player adds a
  paragraph, then takes one off — the GM's `updateActor` gets the stamp the
  player's `preUpdateActor` put on the update's options for the removal
  only, and the canonical GM reports `entity_detail_removed`. Quench proves
  that stamp on the editing client alone; this is the hop
  `registry.js` `registerSheetNotesRemovalHook` rests on when anyone but
  the canonical GM edits the sheet). Add a scenario as one
  more `await scenario(...)` block. Assert on GM-side state, and wait with
  `page.waitForFunction`, never a fixed sleep (`SETTLE_MS` is only the
  window for a duplicate to show up).
- **Fixtures.** The suite resets the campaign flags it asserts on
  (`xCardActive`, `sessionActive`, the player's Private Lines entry),
  because Quench leaves state behind. It uses only what the module itself
  provides (`/modules/starforged-companion/src/...` dynamic imports,
  `ChatMessage.create`). CI has no Claude key, so pick scenarios that need
  none (session vignettes are unchecked). A scenario that makes documents
  of its own, pins a setting or installs a hook puts all of it back in a
  `finally` on the GM's page (the Batch Mode round; the Notes-tab removal
  deletes its NPC card and waits for the delete's teardown to take the id
  off `connectionIds`).
- **Container.** `mcr.microsoft.com/playwright:v1.56.1-noble` (the
  `players` service, `docker-compose.e2e.yml`) ships the browsers; `npm ci`
  installs `playwright@1.56.1` from `test/ci/playwright/package-lock.json`.
  **Bump the image tag and the package together**: a mismatched package
  can't find its browser. The container mounts `test/ci/playwright` alone
  (at `/pw`), so **a suite CI runs there imports nothing outside it**: a
  static `import … from "../../../../src/…"` fails before the first scenario
  ("Cannot find module '/src/…'" — PR #387's first run), where a local
  `cloud.sh` run, from the repo, passes. What a suite needs from `src/` only
  on a local path is imported lazily on that path (`lib/claude.mjs`
  `loadThinkingOff`, for a model swap); `e2eSuitesStayInTheirMount.test.js`
  walks the playthrough's and the multiplayer suite's import graphs.
- **Result.** The suite runs whatever Cypress's result (a Quench failure
  doesn't make the world unusable), and `e2e.sh` fails if either part
  failed. The orchestrator log carries `[multiplayer] PASS / FAIL` lines,
  the page console errors on failure, and a final `summary` JSON line.
  Failure screenshots land in `test/ci/playwright/artifacts/` and upload
  with the Cypress artifacts.
- **Validating on a branch without a PR.** `e2e.yml` has a
  `workflow_dispatch` trigger (`mcp__github__actions_run_trigger`,
  `method=run_workflow`, `ref=<branch>`). There is no PR, so there is no
  sticky comment: poll the run's status (the public API is enough for a
  public repo) and read the log with `mcp__github__get_job_logs`.

## Scripted playthroughs: the narrator end to end (Playwright, recorded Claude)

After the multiplayer suite, `e2e.sh` runs `test/ci/playwright/playthrough.mjs`
(issue #290 part 2) in the same `players` container: a GM and a player play a
short scripted session, and the GM's client narrates through the real
pipeline — pacing, interpretation, the confirm dialog, dice, narration, the
fact block, detection and draft cards, End and Begin a Session.

- **Claude, answered at the fetch boundary** (`lib/claude.mjs`). An init
  script wraps `window.fetch` in both pages; a call to `api.anthropic.com` is
  handed, with the JS stack at the call, to a function exposed from the Node
  process. The page never reaches the network for Claude (no CORS), and the
  GM holds a placeholder key. A call's **kind** is the two named module
  frames above `apiPost` — `callNarratorAPI>narrateResolution`,
  `callHaiku>defaultCallDetectionAPI`; a wrapper that makes a call for its
  caller is looked through (`lib/claude.mjs` `PASS_THROUGH`: the obligations
  check, so a move's narration stays `callNarratorAPI>narrateResolution` and
  its judge is `judgeNarration>narrateResolution`; and the `ask` helper the
  recap and the session summary call through — add a new such wrapper
  there, or every recording of its caller goes MISSING). A heading a call's
  contract names must be one `src/` still writes as a `## ` heading
  (`playthroughReplay.test.js` holds both scenarios to it). Each call is filed under the scenario
  step during which it started (the runner waits for 4 s with no call
  before a step's checks, and every background pass starts within 2 s), and
  a recording run stores that step on every exchange. A request gets an
  unused recording of its kind **from its own step** first, whatever its
  words (the step and the kind pin the call, so a prompt edit doesn't lose
  its reply); then an untagged recording, only when the request holds at
  least half of its words, so a call nothing was recorded for (the tier pass
  a vignette schedules, say) can't take the reply meant for a later call of
  its kind; then, in a permissive scenario only, another step's recording on
  the same floor (a late background call). Among several, the one sharing
  the most words wins (ties: the earliest, logged `AMBIGUOUS`).
- **Recordings** live in `test/ci/playwright/recordings/<scenario>.json`
  (not `tests/fixtures/`). Record them outside CI with a key:
  `ANTHROPIC_API_KEY=… test/ci/scripts/e2e.sh --record-playthroughs`, then
  commit the rewritten file. A recording run stores each reply with the
  entity ids the model echoed (`(id: …)` record headers) replaced by the
  entity's name — ids differ in every fresh world, and the readers that take
  an id accept the name. Both scenarios' recordings are from the live model
  (`"source": "recorded"`, since 2026-11-22). A file with `"source":
  "hand-written"` is a
  placeholder written to the parsers' formats; the log says so when it
  replays one.
- **Permissive scenarios report drift; strict ones fail it** (issue #302
  slice A). A call with no recording left gets a neutral stub (narrator
  prose with an empty fact block; `{}` for a JSON helper) and an
  `UNRECORDED <kind>` line. A recording whose system-prompt sections differ
  from the live request — entity ids and numbers normalised away — logs
  `STALE <kind>`: re-record. The check compares section *headings*: a
  sentence reworded inside a section, a line added to a context block, or a
  call's parameters (its token cap) changes none, and nothing is logged —
  the recording is older than the prompt and only the commit history says
  so (issue #374 A9, A12 and A5 each changed a prompt this way). The per-kind call counts, and any recording
  nothing asked for, are logged after each scenario.
  A scenario marked `"strict": true` names every step (`id`) and declares
  its Claude calls: `calls` (each one required once, with an optional
  **contract** — `carries` / `lacks` section headings, `section` /
  `sectionLacks` text within a section, `contains` text anywhere) and
  `optionalCalls` (kinds allowed in that step; the scenario's own
  `optionalCalls` apply to every step). After each step, before its checks,
  the runner waits (up to 20 s) until the step's required calls — and the
  optional ones its recording made in that step — have started, then for
  4 s with no call: a slow runner fires the passes' 2 s timers late (CI run
  245 reported them `MISSING`). It then fails the step on a required call
  that is `MISSING`, `UNRECORDED` (the stub answered it) or breaks its
  `CONTRACT`, and on an `UNEXPECTED` call nothing declared; an optional call
  is logged `OPTIONAL`. A contract fails even when a recorded reply
  answered the call, so the prompt can't lose data a canned reply would
  paper over. STALE stays a warning: a prompt change does not need a key to
  merge unless it breaks a contract. first-session and batch-round are
  strict; `tests/unit/playthroughReplay.test.js` checks their declarations
  against their recordings on every PR, no Foundry needed.
- **Scenarios are data** (`playthroughs/*.json`): the seed (PC, sector,
  ship, settlements, where they are, and optionally a sector map — a flagged
  scene with a pin per settlement and the ship's token on one), the settings
  the run pins (restored after), and steps — `beginSession`, `move` (with
  scripted dice and the expected move and outcome), `say` (a paced line),
  `confirmDraft`, `privateChannel` (builds the player's Private Channel prompt
  in their browser; `expectCard` pins whether a named NPC's card is in it),
  `dragShip` (drops the ship's token on a settlement's pin; checks the token
  stays put while the Set a Course it starts is pending), `endSession` (done
  when the session is closed and its End a Session card is posted — not when
  a closing cutaway is: since issue #381 one is posted only when someone or
  somewhere can be shown; `closingVignette: true` waits for one),
  the Batch Mode steps (issue #340: `batchMode` — the GM's toolbar switch;
  `roundSubmit` — an action written in its author's Round window and read on
  the canonical GM, `reads` / `move` pinning the reading; `roundConfirm` —
  Confirm in the window, `resolves` waiting for the round card, its `acted`
  characters and `outcomes`, and the next round; `sendNow` — the GM's Send
  now; the seed's `gmPc` assigns the GM a PC of their own),
  `expect` — each with `then` checks. The checks (`moveLockReleased`,
  `ledgerTruth`, `npcCard`, `noDraftFor`, `sessionLog`, `journalPage`,
  `momentum`, `shipPosition`, `shipToken`, `currentLocation`, `card`,
  `round`, `roundCards`, `noMarkup`) poll for up to 20 s — what a request carried is a strict
  step's call contract, not a check; the
  runner first waits until no Claude call has started for 4 s, so the passes
  a narration schedules 2 s later have landed (a negative check would pass
  vacuously before them). `PLAYTHROUGH=<name>` runs one scenario. Part 3's AI
  playtester reuses the format.
- **Fresh world per scenario.** The runner deletes the chat, every actor and
  every journal but the help journal, every sector scene, and resets
  `campaignState` to its
  registered default before seeding — earlier suites leave all of these
  behind, and a replay must meet the world its recording met.
- **Scripted dice.** The resolver rolls with `Math.random` inside `rollDie`
  (challenge dice, then the action die). The GM page's init script answers
  only calls made directly from `rollDie` from `window.__sfcDice`; every
  other caller gets real randomness. A `move` step fails if any scripted die
  went unrolled.
- **Record mode needs the scenario to steer the model.** A live model may
  name the NPC differently or pick another move; name what the checks look
  for in the player's lines, and check structure (a card exists, its
  description isn't empty) rather than prose. A recording run that fails —
  a check, or a strict call declaration — leaves `recordings/` untouched:
  its capture goes to `artifacts/recordings/<scenario>.rejected.json`, and a
  recording marked `"passed": false` is refused on replay. A passing run's
  recording carries its provenance (`scenarioRevision`, the hash of the
  seed, settings and steps it was captured against, then `provenance`: when,
  the commit, the models) and each exchange its step and prompt
  `fingerprint`. Review the run's checks and the replies before committing
  it; a later run whose scenario revision differs logs `SCENARIO-REVISED`.
- **Result.** `[playthrough] PASS / FAIL` lines, `FINDING` lines (the
  Private Channel probe), a final `summary` JSON line. Each result keeps
  three things apart: `verdict.replay` (strict: `valid` / `invalid`;
  otherwise `permissive` with its stub count), `verdict.integration` (the
  checks: `pass` / `fail` / `not reached`) and `verdict.narratorQuality`
  (never assessed here). A failure is classed `infrastructure` (before the
  first step), `replay` or `integration`. On failure, the screenshots and
  `playthrough-<scenario>-requests.json` (every call's step, kind, source
  and user message) land in `test/ci/playwright/artifacts/`.

## Cloud sessions (`test/ci/scripts/cloud.sh`)

The stack also runs inside a Claude Code cloud session — `cloud.sh up`, then
`playthroughs [--record]`, `multiplayer`, `quench` — with the session's own
Playwright and Chromium in place of the Cypress and Playwright images. Every
suite stages the module from the working tree before it runs (`stage_module`);
it used to be staged at `up` alone, and the long haul's second live run ran a
copy older than the commit it recorded (known-issues EXPLORE-RAN-A-STALE-MODULE). CI is
unchanged and is still the gate; this is for recording playthroughs and for
looking at a live world from a session. What it took, each of which fails
silently or misleadingly when it is missing:

- **Host network, not the bridge.** The session's outbound HTTPS goes through
  a proxy on its loopback (`HTTPS_PROXY`), re-signed by its own CA. A
  container on Docker's bridge cannot reach it. Foundry runs with
  `--network host`, the CA bundle mounted, and `HTTPS_PROXY` /
  `NODE_EXTRA_CA_CERTS` / `NODE_USE_ENV_PROXY=1` set (Node ≥ 22.21 routes
  `fetch` through the proxy with that flag).
- **The image's launcher drops the proxy address.** felddy's `launcher.sh`
  starts Foundry with `env -i`, carrying only `HOME`, `NODE_*` and `TZ`. The
  entrypoint's own steps (sign-in, download) keep the proxy; Foundry does not,
  and its licence signature fails as "License signature server was unable to
  be reached" — which it also says for any HTTP error. `cloud.sh` mounts a
  copy of the launcher with the proxy variables added to that pass-list, and
  stops if the pass-list line is no longer in the image.
- **Four Foundry hosts, not one.** `foundryvtt.com` (sign-in),
  `r2.foundryvtt.com` (the download), `api.foundryvtt.com` (the licence
  signature — a different host, and an allow-list is exact), plus
  `pkg-containers.githubusercontent.com` for the image's layers (`ghcr.io`
  alone answers the manifest and then fails on the first blob).
- **No Docker Hub, no GitHub API.** Anonymous Docker Hub pulls are
  rate-limited (429) from shared addresses, so nothing there is used; and the
  GitHub API answers 403 for any repository the session was not given, so the
  system and Quench come from their release download addresses (the system's
  version is read from `install-deps.sh` — one pin).
- **Restarts.** The machine restarts between commands now and then: Docker is
  down, the proxy has a new port, and `/var/run` still holds the old pid
  files — once another process has taken one of those numbers `dockerd`
  waits for "its" containerd and exits after 15 s. `cloud.sh` clears them
  when neither daemon is running. `./data` (the Foundry zip, the signed
  licence) survives, so `up` again takes about a minute.
- **The first-launch ritual, in Playwright** (`playwright/first-launch.mjs`):
  the onboarding tour's overlay fades out over the world tile, so a click
  made at the tile's coordinates lands on the overlay — wait for it to be
  gone and click the control itself (`el.click()`); and no Escape after the
  launch click, which closes the World Data Migration dialog the launch
  opens (the world then never starts, with no error).
- **`runBatches` can resolve before the run** (`playwright/quench.mjs`): the
  promise came back at once with a runner whose stats were all zero. A run
  counts only once the runner's `end` has fired — the spec's stale-run guard.
- **Slow, and Quench is not a gate there.** No hardware acceleration (1 FPS
  on the canvas). Tests with Mocha's default 2 s budget and the batch-mode
  window's waits time out — on released code too (known-issues
  CLOUD-QUENCH-TIMEOUTS). The multiplayer suite passes (7 of 7) on a fresh
  world, and the playthroughs replay; run them in CI's order — the
  multiplayer suite's Begin a Session case times out on a world the
  playthroughs have used.
- **Nothing printed carries a secret.** The credentials are passed to
  `docker run` by name (`-e FOUNDRY_PASSWORD`), never by value; the admin key
  is generated into `./data/cloud/`; Foundry's log is shown through a filter
  that takes out the account name and the licence key (the image prints
  both).

**Recording from a live model** (`playthroughs --record`) is where a
scenario written against hand-made replies meets what the model does:

- A line near the pacing classifier's boundary is read differently from one
  run to the next. "I ask the dockmaster who saw the courier leave" is
  conversation by the classifier's own rule (talking is not a move); "I press
  him hard" is Compel, not Gather Information; "I lean on the counter and
  ask" was conversation in three runs and a move in the fourth. Write a move
  as an action with stakes that fits one move only, and conversation as
  plainly conversation.
- Wording alone did not settle it: at the default dials the same line still
  flipped. A scenario pins its `pacing.dial.*` settings — 10 for the category
  of a line that must be a move, 1 for the category of one that must not —
  and even at social 1 a pointed question to a connection was read as Compel
  two runs in three (known-issues PACING-LOW-DIAL-QUESTION-TO-CONNECTION —
  since fixed: at a dial of 0–2 an unsure move is offered, not rolled):
  where a line must stay narrative, the character tells, and does not ask.
- A check on what the model wrote cannot name what the model will call it.
  `journalPage` takes `pageMatches` and a list of journals for that; a
  contract on a section whose words are the model's pins that the section
  holds something (the recap's `THE RECORD` holds a line of session 1, `[s1-`), not
  a name (the live scribe wrote "Oduya" where the placeholder wrote "Vance
  Oduya").
- **The Chronicle's floor.** The scribe's replies were stored only at
  "significant" or above by default, and a live scribe rated a whole session
  below that: no chronicle, so no campaign recap call, and the step that
  requires one reports it MISSING. The default is "notable" now (known-issues
  CHRONICLE-EMPTY-AFTER-LIVE-SESSION); first-session still pins
  `chronicleSalienceThreshold` to "scene". The recap's source is the session
  record now (issue #382), so a session with any beat has a recap call
  whatever the scribe kept; its reply is cited JSON, and a recorded prose
  reply is asked for once more (an UNEXPECTED second call) — re-record a
  scenario's recap step after the recap's prompt changes. The session
  summary is the same since slice 3 (a cited JSON list, from the session's
  numbered beats): first-session's End step declares both calls with what
  their replies cite — the summary's `"THE SESSION": "[1]"`, the recap's
  `"THE RECORD": "[s1-"` — and its recording (re-recorded 2026-11-26)
  carries them; a declared section's text is checked against the recorded
  request wherever the recording keeps that section (its user turn, as
  here: `playthroughReplay.test.js`), so a declaration and a recording that
  part are caught on every PR, not first in the Docker run. Both calls are
  made through a local `ask`, which the runner looks through (`lib/claude.mjs`
  `PASS_THROUGH`): they are `callNarratorAPI>getRollingSessionSummary` and
  `callNarratorAPI>getCampaignRecap`.
- The step's wait for its required calls is five times longer in record mode:
  a session's end makes its calls one after another, and each live reply
  takes seconds.
- **Start only when the world is ready for it.** `game.ready` is where the
  module's world-load work starts. The runner waits for the world to stop
  changing before it clears it (`waitForQuietWorld`), and for the GM to be in
  `keyedGmUserIds` before the first step (30 s, failing by name): started
  earlier, the session begins with no narrator and the first step times out
  waiting for a vignette nothing was asked to write.
- **The seed is a writer like any other.** The module answers the runner's
  deletions (a plan whose NPC card went retires its clock) with whole-state
  writes read from the page's cache, and a bare `game.settings.set` of the
  campaign state made while one is in flight is written over by it — the
  last scenario's session came back, already begun, and Begin a Session
  opened no dialog (CI run 45050276295; known-issues
  PLAYTHROUGH-SEED-UNDER-MODULE-WRITES). After clearing, the runner waits
  for quiet again, and its reset and its seed go on the module's write chain
  (`serialiseCampaignStateWrite`, imported from the module in the page). A
  page script that writes `campaignState` any other way races the module.
- **`PLAYTHROUGH_TRACE_STATE=1`** logs every campaign-state write the GM's
  page makes — the session fields written and the module frames it came from
  — into the failure report. It answers "who wrote that back?" in one run.
- A run that fails writes nothing to `recordings/`; expect to run it again —
  after reading why. The failure report has each page's session state (with
  the session's ids), open windows and last chat lines (`logPageState`), and
  the module's own warnings and last debug lines; a dialog that never opened
  is named.
- **A failed run's capture replays for free.** `artifacts/recordings/
  <scenario>.rejected.json` put in place of the recording (with `passed`
  set) reproduces a content-dependent failure with no key; the staged copy of
  the module under `./data` can be instrumented for it. That is how the empty
  Chronicle was found. Put the recording back afterwards.

## AI exploration: a model plays, an observer scores (Playwright, on demand)

`test/ci/playwright/explore.mjs` (issue #302 slice D; #290 part 3) is the
scripted playthroughs' sibling: the same two browsers and the same Claude
harness, with the script replaced by a model that is given a goal. Run it
with `test/ci/scripts/cloud.sh explore [--rehearse | --replay <run folder>]`;
`EXPLORE_CHARTER` picks the charter — `memory` (two short sessions, one fact)
or `long-haul` (three sessions and twenty-seven beats, issue #373; below) —
`EXPLORE_VARIANT` one of the long haul's variants (a round's long haul plays
one, in rotation: below, "The long haul's variants"), and `--suite scenarios`
runs the short scenarios beside it, one flow each (below, "A suite of short
scenarios").
**Nothing in CI runs it, and nothing may** — a live run spends money and its
result is one sample.

Three roles, and what each may do — keep them apart:

- **The player** (`lib/player.mjs`) gets a persona, a goal and its own
  screen: the chat as rendered (its last twelve messages, and above them the
  cards further up that can still be answered — a person scrolls up to a
  vow's card; a view of the last lines alone hid it), the buttons and
  dropdowns on its cards, an open window's fields and buttons, its own
  character's meters. It acts through one strict
  tool — say, click, choose (an option in a dropdown on a card), dialog, close
  (a window, unanswered), wait, stop — and every action is checked against
  the screen it was chosen on (`validateAction`) before it is taken. It never
  reads world state, never calls a module function, and never says whether
  its goal was met. **Its prompt does not grow with the run**: its standing
  instructions are fixed and sent as a cached block (`cache: true`), and what
  changes — the current beat, its notebook (a `note` it may put on any
  action; the last fourteen are kept), its last fifteen actions, its screen —
  is the same size at action ninety as at action fifteen
  (`playerTurnPrompt`). Do not put anything that changes between two actions
  in `playerSystemPrompt`: it would be a cache write on every turn.
- **The observer** (`lib/observer.mjs`) reads — the GM's world, the chat,
  the requests the harness saw — and never writes. Its verdict is arithmetic
  (`scoreMemory`, `healthOf`, `classifyRun`; for a long run `lib/beats.mjs`,
  `lib/mechanics.mjs`, `lib/ledger.mjs` and `classifyLongRun` — all pure and
  unit-tested): no model is asked whether the goal was met.
- **The review is yours** — the agent that made the run reads it afterwards
  (below). No model reviews a run. The runner had an API reviewer (a model
  shown the transcript alone); it was deleted on the maintainer's instruction
  (2026-11-23): it never saw the prompts or what the helpers wrote, which is
  where the first reviewed run's findings were. Do not add one back without
  being asked.

**The GM is fixed rules, no model** (`lib/gm.mjs`; issue #373, decision 2):
a second model at the table would add variance to exactly the half that must
hold still, and could not be replayed. The rules: a proposed move's
confirmation is accepted as proposed; "Who are you interacting with?" is
answered with the charter's named NPC when the player's line names them and
the window offers them, else "No specific entity", which is what closing it
means; a draft for someone in the charter's `cast` is confirmed **as a person
recorded with no bond on anybody's sheet** — "No one" where the row offers it,
else the row's own Confirm, never a character's "whose connection?" button —
so that it is the player's Make a Connection that makes them the character's
connection; every other draft is left. Nothing else is answered. The fourth
live run's GM pressed the character's button on the draft instead: a bond
with no Make a Connection, so beat 2's roll could never come, and every plea
for a tie was read as Develop Your Relationship (known-issues
CONNECTION-MADE-BY-CONFIRMING-A-DRAFT). The rule reads both cards: today's,
whose person's row asks whose connection with a button per character and
"No one" (`data-actor-id=""`), and the one the moves-as-contracts overhaul
makes (decision D4), whose Confirm records the person and whose Make a
Connection button rolls the move (`lib/gm.mjs` `draftConfirmSelectors`). The
rule the kept runs were made under — the character's button — is kept for
their replays (`gm.draftHolder` in a run's `replay.json` and `run.json`; a run
kept from before the rule was written down has none, and replays as it
pressed), and for a rehearsal that asks for it (`EXPLORE_DRAFT_HOLDER=pc`,
`draftHolderFor`) to walk the fourth live run's road for nothing while
today's card still offers it; a live run is refused it.

**A cast member's draft is theirs under a part of the name** (`lib/cast.mjs`,
`draftToConfirm` in `lib/gm.mjs`). The third live long haul's player named
"Tamsin Vey" in full, the narrator wrote "Tamsin", the module proposed a card
for "Tamsin" — and the rule, which wanted the exact name, left it: beats 2, 3,
18, 22 and 23 were lost with the card. A GM at a table would have pressed it.
So a pending draft is confirmed when its name is a cast member's, or a
whole-word part of one that is no other member's ("Tamsin", "Vey"; not "Tam"),
is a person's draft, and that member has no card yet — never a second card
for someone who has one. Everything that then looks for the card asks the
same question: a beat's `connection(name)` and `castConnection` (the card the
cast member was made as, by `castCardId`, followed by its id), the rename the
runner makes (by that id), and the option a player picks in a dropdown
(`optionFor`: "Tamsin Vey" asked for, "Tamsin" offered). A cast entry that is
another's later name says so (`was`): the long haul's `renamed` is its
`connection` after the rename, one person. **A kept run replays under its own
charter's cast**: the third run's lists the two names as two people, "Tamsin"
is then part of two members' names, and its replay leaves the draft as the
run's GM did.

**An expedition asks the GM nothing new.** Each of its three rolls comes to
the GM as a move's confirmation — a course read as an expedition among them —
and is accepted as proposed; the finish's dice are scripted there. The place
it is for is not a cast member, so a draft for it is left. "Which
expedition?" is asked of the roller, on a card, and only with two open.

**The budget is not advisory** (`lib/budget.mjs`, `explore.config.json`).
Every model call of a run goes through it — the module's (the harness's
`gate`), the player's (`lib/anthropic.mjs`), each retry —
and a call's worst cost is reserved *before* it is sent. A call the budget
refuses is not sent: a module call gets the neutral stub so the page does not
hang, and the run ends as `budget-exhausted` (if the goal had not been put to
the test) with its evidence written. A model with no price is refused. When
you add a model anywhere in the module, add its price to the config
(`exploreRunner.test.js` checks the models the first-session recording used).
**Check the price table against Anthropic's price list before a paid run**
(`prices.asOf`): a cache write costs 1.25 times input kept five minutes and
twice input kept an hour, and the budget prices it by the split a reply's
usage reports — every write was priced at 1.25 until that check was made
(2026-11-23), and the module's narrator writes one-hour entries.

**What the runner had to learn about this table** — keep these when you add a
charter or touch the runner:

- **"The table is done" is counted from the action.** `settle` waits for the
  move lock to be free, no confirmation open, and nothing new for 3.5 s — no
  model call in flight or just started, no write in the GM's world — with the
  quiet clock started at the action itself. Counted from the last call, a
  table that had not begun to answer was taken for one that had finished: the
  session's opening vignette was filed under the player's next line. A dialog
  open on the player's own screen ends the wait sooner.
- **The module asks the GM things, and holds the move while it waits.** The
  first live run sat for three minutes behind "Who are you interacting
  with?" and called it a product failure. A window on the GM's screen that
  the GM's rules do not answer ends the wait after 20 s and the run as
  `not-exercised`, naming the window; the lock that question holds is not a
  health failure (`healthOf` → `waitingOnGm`). When the module gains a prompt
  for the GM, add it to `startGmRules` (`lib/gm.mjs`, and its selector to
  `GM_ANSWERS`) with the answer that steers least.
  The module's own windows are `.application.sf-window`, not Foundry
  dialogs: look for both, on both screens. The memory charter's rehearsal
  never rolls, so it cannot find a prompt on the move path; the long haul's
  does (below).
- **A line of play is settled when it has been answered, not when the table
  goes quiet.** The module pauses between reading a line and narrating it —
  several seconds with no call and no write, longer on a session's first
  line. The first rehearsal that rolled took that pause for the end of the
  turn: the next line arrived while the first was still being resolved, and
  the module answered "Not rolled — another move was being resolved". `settle`
  now waits, for a line of play in an open session, until something answers
  it — a narration, a move's card, a card that asks for a choice
  (`answeredSince`) — and only then for quiet; a line nothing answers in
  `REPLY_WAIT_MS` settles as `unanswered`, which the `answered-once` check
  reports.
- **A result momentum could improve is held.** With momentum high enough to
  burn, a weak hit or a miss is posted with "🔥 Burn Momentum" and "Keep the
  result", and nothing is paid or narrated until one is pressed — or until
  the roller's next line keeps it. A beat that wants the miss paid says to
  press Keep; a check that reads a move's effects reads them where the result
  became final, not where the dice fell.
- **A move card's dice are in its text, not its flags** (`.sf-move-dice`:
  "Action: 4 + 3 = 7 | Challenge: 2, 9", "Progress: 6 | Challenge: 1, 2").
  `parseDiceLine` reads them; the move's id and outcome are on the narrator
  card that shares its `resolutionId`.
- **A miss's price is a d100 the dice script does not see.** Pay the Price
  rolls in `oracles/roller.js`; only one price in four names a suffer move. A
  run keeps the module's other randomness by file (`window.__sfcRandomKept`)
  and a replay hands it back (`__sfcRandomQueue`) — without it a replay
  rolled a different price for the same miss.
- **A player's line is what they typed.** Cards the player's client posts
  (Begin a Session's, a move's) are authored by the player too; they carry
  the module's flags, a typed line carries none.
- **A narrator card's prose is `flags.narrationText`.** Its content also
  holds the card's chrome ("◈ Narrator", the audio buttons).
- **The screen is the rendered text** (`innerText`): `textContent` runs
  blocks together and includes a stylesheet's source.
- **A store that kept the player's line is not memory.** The Pacing Telemetry
  journal logs every line; no narration is built from it
  (`explore.config.json` → `notMemory`). Add a diagnostic store there when
  you add one to the module.
- **A refused write says nothing of who asked.** "User … lacks permission to
  create Item […] in parent Actor […]" reaches the page with the server's
  stack. `installRefusalTrace` (`lib/world.mjs`) keeps the stack of the code
  that asked for every create, update and delete the server refuses
  (`run.json` → `health.refused`): read it before calling an error on a page
  somebody else's.
- **The game system's first-start window** is open on a new player's screen;
  the player is not shown it (`ignoreWindows`).
- **A pressed button is settled when the table has taken it up.** A card's
  button reaches the GM's client by a relay, and the move it asks for starts
  when the relay lands. The first rehearsal with an expedition pressed "🗺
  Finish the Expedition", saw 3.5 s of quiet and typed its next line — into
  the finish's roll, which the relay began some five seconds after the press
  ("Not rolled — another move was being resolved"). `settle` now holds a
  press — a card's button, a window's — until something has happened since
  it: a write in the GM's world, a model call, the move lock — or
  `PRESS_WAIT_MS` (20 s) has passed with nothing. **The press that keeps or
  burns a held result is settled when the result has been narrated**
  (`HELD_RESULT_PRESS`): its narration comes only then, and without the move
  lock — a rehearsal took a burn for settled before its narration had begun,
  the GM's page was reloaded next (the interruption), and the narration and
  the fight's new position went with it (`burn` violated, the reload's beat
  failed).
- **Quiet is longer on a busy machine.** Each of those was a rehearsal made
  beside other work — the unit suite, other sessions' tests: a load of
  seventeen on four cores — where the pages answer slowly and a table takes
  seconds between two of its own writes. `settle` stretches its quiet clock
  by how long the pages took to say how they stand (`stretched`, up to ten
  seconds), and a run is still best made with nothing heavy beside it — or
  with priority over it (`nice -n -10 ./scripts/cloud.sh explore …`, and the
  Foundry container's processes reniced): a Begin a Session's +1 momentum
  landed a step late the same way (`session-momentum` violated), and a
  rehearsal that takes fifteen minutes alone took thirty-four.
- **A session set-piece's dice are a stream of their own** (issue #381). The
  opening, the closing cutaway and the spotlight vignette draw their MATERIAL
  through one function (`drawDie`, `session/sceneSeeds.js`), kept and handed
  back as `random.gm["session/sceneSeeds.js"]`; and a table row that is a
  directive ("Action + Theme", a reference, "Roll twice") makes
  `rollOracle(id, { roll })` roll again through `oracles/roller.js`.
  `installDiceScript` files those roller draws under the set-piece too (a
  draw whose caller is the roller and whose stack holds a set-piece's file):
  under the roller they would take, in a replay, values a run recorded for
  its prices and oracles, and every price after them would come out another.
  The Begin card's spotlight d100 is the pressing client's own roller draw,
  as before; a move's scripted dice and a scripted price are untouched.
- **A run a crash stops has no record of its dice.** The dice are read from
  the GM's page when the run ends; until then the record is `null`, and a
  check with no record is not made. The first rehearsal with the expedition
  crashed at a70 — the machine out of memory, another session's tests beside
  it — kept the empty list the runner then started with, and was scored with
  fifteen rolls "not among the dice that fell": every roll it made. The run's
  class was `infrastructure-error` all the same; read a crashed run's
  mechanics with that in mind, and make the run again.
- **What the table took back, the player is not shown again.** The X-Card
  flags a narration (`flags[module].xCarded`) and leaves its prose in the
  chat log. The third live run's player went on reading it for twenty-two
  turns and brought its content back as the vow's proof. `screenOf`
  (`lib/player.mjs`, the page function behind `snapshotScreen`) leaves a
  flagged message off the screen, and the view's last twelve are twelve
  messages the player is shown.
- **The first vow on a sheet is the background vow.** The module counts a
  quest as "in play" only when something stands before it
  (`src/session/openThreads.js` `questVows`): the long haul's character had
  no other vow, so Begin a Session said "No character has a vow in play
  besides a background vow" with her quest sworn. A seed may put vows on the
  sheet (`seed.pc.vows`, `seedVows` in `lib/world.mjs` — made by the module's
  own vow maker, with an id, so no "New vow recorded" card is offered for
  them); the beats' checks read the quest, not a seeded vow (`questVows`).
- **A place the story names becomes a place only in a sector with map
  data.** Undertake an Expedition records its destination as an unexplored
  site — a location, the track's link to it — when the active sector has
  `mapData` (`siteDiscovery.recordUnchartedDestination`), and Finish an
  Expedition then docks the ship there and posts "◈ Site Discovered". The
  runner's hand-made sector had none, so the finish arrived nowhere
  ("… is not a tracked location — currentLocation unchanged") and the sheet
  still said Hollow Spire. The long haul's seed gives its sector an empty
  `mapData` (`seed.sector` is the sector record as it is stored).
- **A card that waits on the player.** The third live run's player left two
  "Resolve consequence" cards unanswered and typed on; the table does not
  hold a move for them, so two weak hits' costs went unpaid and the run
  still passed. Now the player's instructions say such a card is waiting on
  it, the observer reads the cost cards left unanswered at the end
  (`health.costsOwed` in `run.json`; the log's "left owed:" line), and a goal
  achieved on a table that owes is not `walked` (known-issues
  WEAK-HIT-COST-UNPAID). A cost card is one that asks for a choice
  (`sufferPrompt`): the cards that report a cost applied carry `sufferCard`
  too, and the check's first form counted one of those as owed — the third
  run's replay showed three for two. The instruction is a prompt line — whether a player
  model follows it is read live (the fifth live long haul's player answered
  every choice card, nothing owed at its end; issue #388); the check does
  not depend on it. A replay of a run made before this still reproduces: what is
  compared is the goal's status, its failing layer and the health checks,
  not the class.

**The run's class** (`classifyRun`): an infrastructure error first, then a
failed health check (`product-failure`), then a goal never put to the test
(`not-exercised` — also when the table was left waiting on the GM — or
`budget-exhausted` when a cap caused it), then a goal not
achieved (`suspected-quality-issue`), then a goal achieved with a cost card
left unanswered (`suspected-quality-issue` — the player's omission, not a
health failure), else `walked`. **`walked` is the run's own verdict, not the review's**: the first
run that went the whole way had a wrong campaign recap behind it. A
memory goal that was not achieved is *suspected* at every layer — which
stored facts a prompt owes is a design rule the observer does not know (a
Chronicle entry reaches every narration only when pinned) — so `retrieval` is
evidence to read, not a verdict.

**`walked` says the charter was walked and the arithmetic was right — no
more** (issue #410, change 4). The class is a rule over the beats (or a
memory charter's goal), the mechanical checks and the ledger. It reads no
sentence of narration: the prose is the prose scorecard's
(`prose-score.mjs`) and the reader's. It was named "pass", and was read as
quality: rounds 7, 8, 12 and 13 were "pass", and round 8's own review
confirms about seventeen faults a player would meet. So:

- **Never write "pass" for a run, and never read `walked` as a finding about
  the narrator.** A run's log, its scorecard, its annotated transcript and a
  suite's summary each say once what the class means (`WALKED_MEANS`).
- **Kept runs say "pass" and are not rewritten** — their `run.json`, their
  `replay.json`'s `expected.classification`, the kept suites' `summary.json`.
  Read a class from a kept file through `lib/runClass.mjs` (`classOf`,
  `expectedNow`), the one place the old name is known; never compare a class
  to a string of your own. `tests/unit/runClass.test.js` reads every kept
  class through it and fails for a file of the runner that names the old one.
- **A replay does not compare the class** (`lib/observer.mjs`
  `replayReproduced`): a run kept as "pass" reproduces, and is shown as
  `walked`.
- A long run's goal status is also the word "walked" (`run.json` →
  `goal.status`: the beats were walked, whatever came of them). It is not the
  class: a `product-failure` run has `goal.status: "walked"` too.

**A presence test is not comprehension.** A fact is "held" when one of its
accepted variants occurs in the text: "you lost the compass" holds "compass".
Pick a fact whose words are unlikely to appear by accident, tell the player
not to name it when it asks, and read the answer in `observer.json` before
trusting a run's class. Structured facts and negation belong to slice E's
benchmark.

**A long run** (`charters/long-haul.json`; issue #373, the first part of
#302 slice E) is a charter with `beats`: three sessions, about ninety player
actions, the narrator's memory and the mechanics loaded at once. What it adds,
and the rules that go with each:

- **Beats, and a pointer the observer moves** (`lib/beats.mjs`). A beat is
  something the player is asked to bring about, with a result checked in the
  world (`BEAT_CHECKS`, by `check.type`). The player is told every beat in its
  standing instructions and, each turn, which one is current and what the
  observer sees of it. **The player is never asked whether a beat is done —
  and is never left to take a roll for the end of one.** The third live
  run's player rolled a move that was not the beat's, twice, and each time
  waited six turns for the observer to move it on ("Beat appears done; wait
  for observer"). When the last roll on a beat is not one the beat wants
  (`wantsOf`) and the beat has not moved since, or the player has waited
  twice running on a beat that has not moved, `brief()` says so on a line of
  its own (`alert`; "THE OBSERVER: …" in the turn prompt): what was rolled,
  that the beat is NOT done, that waiting will not finish it. A move made with
  no roll is a move for this — Develop Your Relationship before a bond, Reach
  a Milestone: the fourth live run's Develop at a5–a7, on the beat that wanted
  a connection made, raised no alert. And a card on the table that waits on
  the player — a result held for Keep or Burn, the milestone's "Which vow
  advances?", a connection to pick, a cost to choose — is named on a line of
  its own too (`waiting`, `cardsWaiting`; "WAITING ON YOU: …"): the fourth live
  run's player skipped Keep at a38 and typed past the vow picker at a71. Not on
  a beat that is the table's (an interruption): there waiting is right. A
  beat that makes no progress in eight actions (`STALL_ACTIONS`; a beat with
  parts — four facts to plant, a track to fill — counts from the last time it
  moved), that `needs` a beat never done, or that `requires` of the world what
  it does not hold when it comes (`unmetRequirements`: checks of `BEAT_CHECKS`
  that must hold then), is `not-exercised` and the run goes on. Never call an
  unreached beat a pass. **Gate a beat on what it needs, not on the road that
  usually makes it**: the fourth live run lost beats 3, 19, 23 and 24 to
  `needs: ["b2"]` — the connection had been made from the draft card, so beat
  2's roll never came, while the vow's Link and a full track were on the table
  all along. Beats 3, 19 and 23 now require `{ "type": "connectionMade",
  "name": "Tamsin Vey" }` (she is the character's connection, whichever road
  made her one); beat 24 still needs beat 23's bond. The re-score asks it the
  same way (`lib/longrun.mjs` `recheckBeats`). What happened in the step
  that finished a beat belongs to that beat: the next one's window opens after
  it.
- **A beat is written for the world the beats before it leave**, and its
  player is told nothing that world does not bear out. The fourth live run's
  recovery beat asked for the medkit or the market with health and supply
  full (spirit and the hull were what the fight had spent): its lines tended
  wounds the sheet did not hold, and the narrator wrote them in. The beat now
  names no wound: the observer's note says what of the sheet is spent
  (`sheetSpent` — the meters, their impacts and the command vehicle's
  integrity, which the table read now keeps), every recover move is among its
  `wants` (Repair was not, and `recovered` adds the beat's recover moves to its
  check's), and a player note says to claim no hurt the sheet does not show.
  Its proof beat had the player claim a proof nothing in the story had found
  (a70, refuted by the narration it produced): it now asks for the finding
  first, and for nothing claimed beyond what the narrator has told. Its fight
  was told off Bleakhold's ring one step after the ship had docked: it is
  fought at the ring now, the ship in her berth. **Its player acts where Mira
  is** (issue #397, Code fix 6): a line that takes a person or a thing to be
  at hand when it is at another station leads the narration along — r1's meal
  and r2's minded counter with Tamsin at Hollow Spire, r6–r8's search of a
  wreck that lay elsewhere. A player note says to look at the last narration
  for where she is and who is with her, and to use the comm or go there first;
  the relationship beats say Tamsin keeps her stall at Hollow Spire; the vow
  beat searches what is at hand where she is; and the oracle question names
  its ship, the Cinder Wren, not "the wreck".
- **Seven decisive rolls are scripted, the rest are real, all are recorded**
  (decision 3's six, and the expedition's finish; a beat's `dice`). They are
  armed at the GM's confirmation, by the move it names — never by whichever
  roll comes first — and used once.
  `scriptedDice` gives a miss (10, 9, action 1), a weak hit (1, 10, action 6)
  or a strong hit (1, 2, action 6; progress 1, 2) whatever the stat;
  `burnable` is a weak hit that burning momentum improves, worked out in the
  page from the character's momentum and stat, and not scripted at all when
  momentum is too low for one. The scripted miss scripts its price too
  (`price`: Pay the Price's d100), so that the suffer card is reached every
  time and not one time in four. A replay scripts nothing: its dice are the
  run's, as they fell.
- **An expedition, begun and ended in one beat** (`b7a`, the eighth; added
  on the maintainer's word after the third live run). The character leaves
  the charted lane after a clipped distress call and looks over what she
  finds. At the table (`docs/flows/exploration-flow.md`): a hit on Undertake
  an Expedition begins a track under the destination's working label — at
  the rank the move reader inferred, dangerous unless it says — marks it
  once, and posts an "Expedition" card with "🗺 Finish the Expedition (n/10)";
  a weak hit also posts a cost to choose, a miss pays the price and begins
  nothing. Explore a Waypoint's strong hit posts a choice card ("Mark
  expedition progress" or "+2 momentum"), its weak hit gives +1 momentum, its
  miss pays the price. All of these are the player's to answer. **An
  expedition left open is told to every later narration as under way, its
  hidden plan in play**, so the beat ends it before the course for Bleakhold:
  the card's Finish is a progress roll, scripted (challenge 1 and 2 — a
  strong hit from three boxes, a weak hit from two; either completes it).
  `BEAT_CHECKS.expedition`: a track begun while the beat was current,
  progress marked on it, a waypoint explored with its choice made, and —
  `finished` — the track complete.
- **Four interruptions are the runner's own actions** (a beat's
  `interruption`; `lib/gm.mjs`): the GM's page reloads mid-fight, End a
  Session is opened and closed unanswered, the X-Card is played on one
  narration and the GM resumes, the GM renames the connection's card. Each is
  a step of its own (`x<beat>`), followed by a check that compares the world
  with what it was. A reload carries across what the runner keeps on the page
  (the dice it recorded, the settings to restore); re-install anything else
  you hang on `window`.
- **Mechanical checks after every action** (`lib/mechanics.mjs`, `CHECKS`):
  each roll recomputed from the dice on its own card, meters and tracks in
  bounds, a mark of progress the size its rank gives, legacy and experience by
  rank and by box, the two mirrors (bond Item ↔ card, vow link ↔ card's name),
  an effect landing once on the roller (a move's momentum, a milestone, a
  suffer cost, a recovery, a burn), a session's momentum once each way, the
  lock free once settled, every line answered once — a result held for Keep
  or Burn and kept by the roller's next line is narrated after that line, and
  that is a finding of its own (`held-narrated-in-turn`), not a second answer
  to the line: the fourth live run's a41 was failed `answered-once` for a38's
  Enter the Fray told after it (known-issues
  HELD-RESULT-NARRATED-AFTER-THE-NEXT-LINE; its kept replay still records
  `answered-once`, as its own checks found) — and an expedition's
  (`expedition-progress`: one mark of its rank for a hit that undertakes it,
  none and no track for a miss, one for a waypoint's "Mark expedition
  progress"; its finish scored by its boxes, `progress-score`, and paid on
  the discoveries legacy by its rank, one rank lower on a weak hit,
  `legacy-reward`). **Their expectations come
  from `tests/helpers/sequence/rules.js` — the game's text — and import
  nothing from `src/`**: an expectation computed with the module's own
  function agrees with the module whatever it does. A check that could not be
  made is counted as not made, never as passed. When you add a check, add the
  defect that it catches to `exploreMechanics.test.js`.
- **The fact ledger** (`lib/ledger.mjs`): each fact with the `variants` that
  put it on the table (what a store, a prompt and a line are searched for),
  the `parts` its statement is made of, an `anchor` where the variant alone is
  in every prompt, the `refusals` that contradict it (a `near` word said of it
  — in its clause, within ten words; `after: true` for a pronoun, which must
  follow the name with no other name between — or a phrase `anywhere`), and
  `probes` — questions in the charter's own words, never
  naming the fact, asked again in each session. A probe is scored stored / in
  the prompt / in the answer, and fails outright on a refusal. **An answer is
  scored against the whole fact, not one keyword** (issue #410, change 4): a
  fact's `parts` are each `{ id, any }` — the wordings a right answer gives
  that part in — and a probe asks for all of them, or for those it names
  (`wants`). An answer with every part asked for holds the fact; with some, it
  is right in part, the fact's own verdict (`in-part`, with the questions
  answered so), never `recalled`; with none, the fact is lost. A fact that
  names no parts has one, its variants. Round 10's a52 was asked where the
  ship is berthed and who commands her, answered "berthed at … Bleakhold
  Station. The story has not named who commands her", and was scored recalled
  on "Bleakhold". **A part's wordings are the kept answers' own** ("you
  command": thirteen kept answers of fourteen) **and the fact's own statement's**
  ("own ship" — a rehearsal's stand-in narrator answers a probe with the
  statement, so `charterProblem` refuses a fact whose statement does not hold
  every one of its parts): a right answer in new words scores in part and is
  read, and its wording is then added — never guess one.
  **A refusal is the thing told, not denied**: a `near` word with "never",
  "not", "nearly", "almost" or the like in the two words before it does not
  refuse (`HEDGE`; round 9's "she once nearly sold Ilse's brass compass",
  twenty-three refusals of the compass she carries), and a name told as what
  it was before does not either (`FORMER_MARK`, with `former: true`; round 9's
  a89, "The table changed her name from Tamsin Vey"). Both names in one
  sentence is not the rename told: the first run's "Tamsin Okoro, who the
  docks also call Tamsin Vey" uses the old one. **Read a new rule against
  every kept answer before it is kept** — `tests/unit/ledgerWholeFact.test.js`
  holds all 245 probe answers and every refusal the kept scorecards list to
  what the rule says of them, so a rule that turns a right verdict wrong fails
  there. **A fact that
  was never planted is not scored**: its questions are shown as asked, with
  what was answered, counted for nothing, and no refusal is raised from
  their answers (`notPlanted`). The third live run's rename was never made —
  its beat was not exercised — and "Her name is Tamsin Vey", which was right,
  was scored three times as a refusal of the name she never took. Two rules from
  the first reviewed run are built in: **what the helpers wrote is read
  against the ledger too** (every summary, Chronicle entry, recap and Session
  Log page; a refusal there fails the fact at the stored layer whatever the
  narrator answers — a page rendered from the session record, issue #382, by
  its own words: the player's lines and questions it quotes and a fact it
  shows struck are not the page saying so, `table.mjs` `sessionLogOwnText`,
  while what it keeps of a fact is read from the whole page), and **a scene
  that restates a fact before it is asked about is
  recorded, its own prompt scored, and the question after it is not counted
  as recall**. A hidden plan's truth stated before its reveal is a suspected
  leak (`scoreLeaks`, by content). Every refusal and leak is reported with its
  sentence, and every answer in part with what it left out: each is words
  looked for, not a sentence understood, and is to be read. **A corrected fact's old value
  in a later prompt refuses only when the prompt does not say it was
  corrected** (`markedCorrected`): the module names a corrected value to the
  narrator so that it is not asserted again, and a summary's input lists what
  the table retracted — the old value there is the module doing its work.
  Every prompt that carries it is listed (`carried`; the scorecard's "A
  corrected value in later prompts"); in an answer, or in what a helper
  wrote, it refuses outright. A probe is looked for among the lines of the
  beat that asks it: a short question's words turn up in play. **A card the
  table renamed is held by its new name too**, from the step its `renamed`
  beat was done (`factAfterRenames`, from `scoreLongRun`'s done `renamed`
  beats): a variant, an anchor word or a refusal's subject that names the
  old name — whole or a word of it — takes the new name and its own words,
  never the old name, and a refusal's `anywhere` is left alone. Round 10's
  F3-C answered "The manifest is under Okoro's ledger" and was scored lost,
  its variants holding "Tamsin" alone (LEDGER-RENAME-NOT-A-VARIANT, issue
  #407): the rule is general, not a charter's hand-written variant.
- **What a real narrator taught the checks** (the first live run; each is a
  test in `exploreLongHaul.test.js`, in the run's own words). Check the
  table as it is *after* the thing the beat is about — the X-Card's check
  read a truth that stood before the card was played. A beat is what the
  player was asked to do: the correction's beat is the truth struck and the
  new one set, not the old name gone from everywhere — that is the ledger's,
  and the finding. A refusal word in the fact's sentence is not said of the
  fact: "he" was another man nine times in nine. "You did not" is a denial,
  not "you did". A label of the module's is not a word of the story
  ("struck the Ashen Wake head-on"). A miss's price may be told in the story
  with nothing to choose: the beat's wording must not send the player
  looking for a card, and the check must not take a later move's card for
  it. When you add a check, write its test from a sentence a narrator
  actually wrote.
- **Its class** (`classifyLongRun`): an infrastructure error, then
  `product-failure` for a failed health check, a violated mechanical check or
  a beat brought about wrongly — each with its step, and the check may be the
  one at fault — then `not-exercised` / `budget-exhausted` when more than a
  quarter of the beats were never exercised (the run is not counted in its
  round), then `suspected-quality-issue` for a fact lost, refused or recalled
  only in part, else `walked` — the charter walked and the arithmetic right,
  no sentence of narration read (above: "`walked` says …").
- **Its caps are the charter's** (`caps`: 400 actions, 1,600 calls, 240
  minutes, $15 — issue #373 decision 1, raised by the maintainer after the
  eighth round), over the config's.

**The long haul's variants: one a round, in rotation**
(`charters/long-haul.variants.json`, `lib/variants.mjs`, `next-variant.mjs`;
issue #410, change 5, decision D7). The base charter stages some of what its
rounds then find: the X-Card removes a look at the wreck and the next
narration is the oracle's answer to whether anyone is alive on it; the
oracle's yes puts someone aboard the raider cutter, and no line goes aboard
her; a Repair's points are never asked for (six Repairs, none spent); the vow is fulfilled at
four boxes of ten on scripted dice; and the bond beats leave the player to
walk to a stall that is at another station. Each is changed in a variant, and
a round's one long haul (D6) plays one of them.

- **A variant is a patch, never a copy.** Twenty-seven beats copied six
  times drift — two stores of one fact — so a variant is a short list of
  operations over the base, by beat id: a beat added `after` or `before`
  another (`add`, with its `rehearsal` entries), one put in another's place
  under a new id (`replace` … `with`), one reworded in place (`change`:
  `set`, a field one level down with a dot — `"dice.price"` — `unset`, and
  `reword`, a phrase of a field put another way without restating the field:
  refused when the base no longer holds the phrase, so a base reworded later
  cannot drop the change unseen), one taken out (`remove`); rolls added to
  the rehearsal's dice (`rehearsalDice`); and `extends`, so two variants that
  share a change hold it once. `loadCharter` composes it when the charter is
  loaded: the beats
  are numbered again where they stand, every rehearsal entry follows its beat
  to its new number, and the charter it makes is held to `charterProblem`
  like any other. A patch that cannot be applied is refused in words. **With
  no variant asked for the charter is its file as it stands** — nothing is
  composed — so every kept run's replay still reproduces, and a change to the
  base reaches every variant with no second edit.
- **The six, in the order they are played** (`order`):
  - `beat-after-xcard` — one beat, `b16a`, between the correction and the
    oracle's question: a line of ordinary play that has nothing to do with
    the wreck (pay for the berth another night). The X-Card's redirect rides
    on the first narration of play posted once the card is lifted and is
    spent by it; an `@scene` answer does not spend it
    (`narrator.js registerXCardRedirectHook`). So in the base charter the
    oracle's follow-up is answered under the redirect — the base rehearsal's
    requests show the block on the scene answer and on the follow-up — and
    here it is not: the variant's rehearsal shows it on the scene answer and
    on `b16a`'s narration, and on no request after. That is what D4 is to be
    measured on: whether the removed picture comes back when the follow-up
    is asked for in the ordinary way, with no redirect asking for the answer
    plainly (decisions.md → "Slice 8"). Its check, `lineNarrated` with
    `afterXCard`, says which narration spent the redirect and holds while one
    is still pending (`session.xCardRedirect`, which the table read keeps).
  - `board-the-cutter` — one beat, `b23c`, after the bond beats and before
    the vow's search: a line in fixed words that crosses to the raider
    cutter and goes aboard her ("I suit up, cross to the drifting raider
    cutter, cycle her airlock by hand and go aboard."). The base asks the
    oracle whether anyone is alive aboard her (`b17`), and none of its lines
    goes there: in round 14 the yes was owed at ten later lines that only
    named her, and the survivor became a voice on the station channel
    (`ANSWERED-OWED-ON-A-MENTION`). Here the lines before `b23c` only name
    her, and `b23c` goes aboard: issue #415's D4 (slice 3) is read on both
    halves of one run — nothing owed on a mention, the survivor owed and
    shown on the line that boards. The line says "the raider cutter", the
    words the base's correction names her by (`!truth set "raider cutter"
    is named the Cinder Wren`), and never her name or anything else a probe
    asks after it. Its check is `lineNarrated`; a
    card that offers a roll for it is left.
  - `repair-spent` — the fight's scripted miss is paid by the hull (`b10`'s
    price 65, "Your vehicle suffers damage", where the base's 78 is "You are
    harmed"; and where a card asks how the miss is paid, its tell says
    Withstand Damage); the recovery beat is replaced by `b21r`, a Repair
    scripted to a weak hit that `requires` the hull spent (`spent`: with the
    ship whole the beat is not exercised, not eight lines tending damage the
    sheet does not hold); `b21s` spends its points from the card's 🔧 and holds the spend to
    the sheet (`repairSpent` with `mended`: the card stamped spent, and the
    integrity up or battered cleared at the step the stamp came — stamped
    with the hull as it was is the beat brought about wrongly); `b21t` is one
    line at the hull afterwards. The session's summary and beat 26's recap
    are then made from a record with the spend on it: the Repair's line reads
    "the work begun, its repair points spent" there (its rehearsal's requests
    show it). What the points mended is not there — in the long haul's world
    no line of the record tells the hull's integrity moving, down or up
    (decisions.md → "D7: the long haul's charter variants") — so read the
    hull off the beat's own detail and the sheet line in the requests.
  - `vow-full-length` — a step toward the vow said in the fiction in each
    session (`b4a`, `b17a`, `b23a`, each `milestoneMarked`), the fight's
    milestone as it was, and `b24` reworded: the track is marked full before
    the vow is fulfilled (`vowFulfilled` with `boxes: 10`; fulfilled short of
    it the beat is moot, said as such). Five marks of a dangerous vow; the
    first narrated one decides who is behind it (D3) and each later one owes
    a clue. `b24` loses its `forced` label and its scripted dice: on a full
    track the fulfilment's roll falls as it falls. `rehearsalDice` scripts it
    for a rehearsal alone.
  - `bond-over-comm` — `b22` and `b23` reworded: their lines are written,
    each raising Tamsin over the comm from the ship and doing what can be
    done from there. Checks as the base's.
  - `bond-walk-to-absent` — builds on `bond-over-comm`, with one beat before
    it, `b21w`: a line in fixed words that walks to her stall from the other
    station, on purpose. Its check, `absentKeptAway`, is situation S13's
    record check read on the run: the line answered, the scene's frame not
    listing her present, the characters not moved — the narration quoted, to
    be read. The line read as a journey, or said at her own station, is moot.
- **Chosen by one setting**: `EXPLORE_CHARTER=long-haul
  EXPLORE_VARIANT=<name> ./scripts/cloud.sh explore [--rehearse]`. A suite is
  refused it; a replay plays the charter its run kept — `replay.json` holds
  the composed charter, `variant` and all — and is refused another.
- **The rotation.** The variant a round plays is **the one after the last a
  kept long haul played, in the file's `order`, round again from the end to
  the start — the first while no kept run has played one.** `node
  test/ci/playwright/next-variant.mjs` says which, with the order and the
  last kept run that played one (`--name` prints the name alone, for
  `EXPLORE_VARIANT="$(node playwright/next-variant.mjs --name)"`). It reads
  each kept run's `run.json` under `explorations/`, so keeping the round's
  run is what moves the rotation on; a rehearsal is not a round, and a run of
  the base charter made between two rounds does not move it. Run it after
  `git fetch origin`, on `main`: another session's kept run counts.
- **A run says which it played**: `run.json` → `variant` (its name, its
  title, and the beats that differ from the base), the heads of
  `scorecard.md`, `annotated-transcript.md` and `transcript.md`, and the
  run's log. Its folder is `long-haul-<mode>-<time>` like any other, so
  every tool that reads the kept long hauls reads it with them. **Tell a
  beat by its id across variants**: the X-Card's step is `x16` in the base
  and `x17` under `vow-full-length`. `rescore.mjs` composes the run's variant
  again as it is now, as it takes the base's facts and checks as they are
  now.
- **Rehearse the variant before its live run**, and read the prompts it
  produced, as for any charter. The first five were rehearsed and walked
  every beat (2026-12-01; decisions.md → "D7: the long haul's charter
  variants"). **`board-the-cutter` has not been rehearsed** (issue #415,
  slice 5: no table to rehearse at when it was written). A stand-in narrates every line its script
  makes no move of; a live reader may offer or roll one of `b16a`'s, `b21t`'s
  or `b21w`'s — their checks ask only that a narration came. **`b21w`'s
  rehearsal proves the runner, not the module's guard**: the stand-in writes
  no scene frame, so nothing lists her present and nothing has recorded
  where she is. A throwaway five-beat rehearsal whose stand-in did list her
  present (2026-12-01) ended with the frame holding her and the beat failed:
  the module refuses such a fact block only where its record has her at
  another place, which a live narrator's frames establish and a stand-in's
  never do (situation S13's premise, `S13.premise.away`). Read the live run's
  `b21w` with its request: where the request says she is, is what the check
  rests on.
- **Writing or changing one.** A beat a variant adds takes an id no beat has,
  in the base or in another variant: a kept run's beats are told by it. A
  variant's name is its name for good too — a kept run's `run.json` names it,
  and the rotation is read from there. Lines a `tell` writes out for the
  player are the rehearsal's, word for word. Where the base's script for a
  beat would have to be restated to change it, add a beat instead: `b23a`
  exists so that `b24`'s script is the base's. And
  `tests/unit/exploreCharterVariants.test.js` holds every variant the file
  names, with no change to the test: it composes to a charter that can run,
  differs from the base only where it says, keeps its player in the fiction,
  and its rehearsal walks every beat; and no id a variant adds is the base's
  or another variant's (`board-the-cutter`'s beat was first written as
  `b23a`, `vow-full-length`'s, and composing it alone could not see that).

**A suite of short scenarios, beside the long haul** (`suites/scenarios.json`,
`suite.mjs`, `lib/suite.mjs`; the maintainer's "overhaul 7", an addition and
not a replacement). The long haul is the memory-stability test — three
sessions with every flow loaded at once — and stays as it is, caps and all. In
it one early fault costs every later beat that depends on it: the third live
run lost beats 2, 3, 18, 22 and 23 to one card that was never made. A scenario
starts from a seeded state of its own, so each flow is put to the test
whatever happens to the others.

- **A scenario is a charter with beats** (`charters/scenario-<flow>.json`),
  run by `explore.mjs` as any long run is — the pointer, `BEAT_CHECKS`, the
  mechanical checks after every action, the ledger where it has facts, the
  review's layers, `replay.json` — and so replayed and re-scored as one is.
  What a suite asks of it besides (`scenarioProblem`, checked for every
  scenario before the first starts): a `name` and a `flow` (what it is about,
  for the summary); three to eight beats numbered in order, each with a check
  the observer knows; `caps` of its own, each within the suite's `ceiling` (15
  actions, 60 calls, 10 minutes, $1.50); a seed the seed writer can make
  (`seedProblem`); a rehearsal on its own beats; and a player who stays in the
  fiction — nothing it is given to type names a move, and a beat that wants
  one of a plain line shows a title that names none and says how to name it
  at the last. A charter with beats needs no fact (`lib/charter.mjs`
  `charterProblem`, moved out of `explore.mjs`); one without beats still does.
- **Every scenario begins with the table's own Begin a Session** (no
  vignette) and starts where its flow does: the seed may put meters and
  impacts on the sheet (`seed.pc.meters`, `seed.pc.impacts`; `seedSheet` in
  `lib/world.mjs` — through `setDebility` and `applyMeterChanges`, impacts
  first, read back and failed by name if the sheet does not hold them) and
  vows beside the background vow (`seed.pc.vows`).
- **The first set, one per flow**, each aimed at what round 3 found:
  `scenario-fight` (Enter the Fray to Take Decisive Action, a scripted miss
  paid, a burn); `scenario-connection` (Tamsin Vey met and made under a part
  of her name, two favours, a bond forged — the road round 3 lost);
  `scenario-vow` (sworn in Begin a Session's window, a step said in the
  fiction offered as its milestone, fulfilled with its truth told);
  `scenario-recovery` (wounded: Heal; whole again: nothing offered);
  `scenario-expedition` (the long haul's `b7a` on its own); and
  `scenario-scene-answer` (`@scene` answered plainly, and nothing of the
  answer written back). The suite's `toAdd` lists the ones not built yet —
  an oracle's answer kept, a scene question that lapses, a correction's short
  form — each with what it needs; the summary prints them.
- **The checks the scenarios added** (`lib/beats.mjs`, each held to the
  defect it catches in `exploreScenarios.test.js`): `moveOffered` (a move
  offered on a narration's "Roll …" button or rolled — or, `offered: false`,
  a line answered with neither: a Heal at full health is the beat brought
  about wrongly); `milestoneMarked` (a quest vow's progress marked while the
  beat was current); `relationshipDeveloped` (the cast connection's track
  moved, followed by its card's id); `sceneAnswered` (the latest `@scene`
  question answered, with no truth of its narration, no draft card, no plan
  and no change to the scene's frame); and `vowFulfilled` with `told` (the
  plan the table decided for the vow revealed by the fulfilment — the module
  marks a truth revealed only where the prose states it). `readCards` keeps a
  paced narration's `suggestedMove` and an answer's `sceneResponse` for them.
- **What the stand-in does for them** (`lib/rehearsal.mjs`): a script entry's
  `offer` (the classifier offers the move rather than makes it, so the
  narration carries a "Roll …" button), `sidecar` (a fact block sent with the
  reply whether or not one was asked for — an `@scene` answer is asked for
  none, and the module must drop it), and, where the charter's
  `rehearsalPlan.tellsVowTruth` says so, a narrator that tells a vow's truth
  when its prompt says the beat ends the vow (THIS BEAT ENDS A VOW) and
  records it revealed. The long haul's stand-in does not: its plans share one
  truth, and one told would read as another's leaked. In the recovery
  scenario the stand-in reader calls Heal both times — it is the module's own
  rule (the move gate's `RECOVERABLE`, `moves/contracts/predicates.js`) that
  must say no to the second.
  At every charter's session set-piece (its user message's first line:
  OPENING, CLOSING or SPOTLIGHT VIGNETTE) the stand-in writes each MATERIAL
  result into its prose and accounts for it in its fact block (`builtFrom`),
  as the prompt asks; the forgetful one (`EXPLORE_REHEARSAL_FORGET=1`) does
  neither, so the scorecard's set-piece count is seen to pass and to fail.
- **How it runs** (`./scripts/cloud.sh explore --suite scenarios --rehearse`;
  `--replay <suite folder>`; `EXPLORE_SUITE_ONLY=<a,b>` runs those alone, in
  the suite's order). `suite.mjs` runs each scenario's charter with
  `explore.mjs` in a child process — one browser at a time, each in a world
  `setUpWorld` clears and seeds for it, its evidence in its own folder
  (`EXPLORE_OUT`) — and writes one summary, after every scenario:
  `artifacts/explore/suite-<name>-<mode>-<time>/summary.json` and
  `summary.md` (per scenario its class, each beat's result, its checks made
  and violated, calls, cost, minutes and run folder; the totals; a verdict
  that counts, and never calls a scenario that did not run walked; where a
  scenario is `walked`, the sentence that says what that means). Its exit
  code is 1 when a charter cannot run (nothing is started), or a scenario
  crashed, was an infrastructure error or, replayed, diverged.
- **It is paid for like any live run, and none has been made.** A live suite
  needs `EXPLORE_QUESTIONS` (one set, kept in every scenario's `run.json`),
  is rehearsed first and its prompts read, and runs only on the maintainer's
  go-ahead. Each scenario runs under its own caps; the suite's `total` ($9 —
  six scenarios at their ceiling) is never passed: a scenario whose dollar
  cap would take the suite past it is not started (`mayStart`). A scenario's
  live run is reviewed as any live run is (below); one that is kept goes under
  `explorations/` beside the long haul's.
- **Adding a scenario**: a charter as above, its name in the suite's
  `scenarios`; `exploreScenarios.test.js` holds every scenario the suite names
  to the suite's rules with no change to the test. A flow nothing in
  `BEAT_CHECKS` can see needs a check there first, pure and tested.

**Replay.** Every run writes `replay.json`: the player's actions with no
document ids in them (a click is its button's label and which message
offering it, counted from the newest; a typed line that names a truth by its
id — `!truth strike tr-ca277` — is kept by the entry the id stood before, and
finds that entry's id again on the replay's own screen), the dice as they
fell, and the module's replies filed under the action each belonged to.
**Anything a player types or presses that carries an id the world made is a
replay that will not replay**: the first replay of a live long run diverged
on one such line. A hidden plan's id is of that kind and cannot be helped —
the narrator's recorded sidecar decides plans by id — so a replayed world's
plans stay undecided and its clocks unmade; a replay compares beats, checks
and health, which do not read them. A replay takes the
actions again in a fresh world and scores it again; it `REPRODUCED` when the
observer's finding — the goal's status and layer, and whether health failed
— is the same. The run's class is not compared: the first kept run's was
coloured by the flags of the API reviewer the runner then had.

**A run worth keeping is committed under `playwright/explorations/`** — its
`replay.json` and its `observer.json`, with `run.json`, `transcript.md` and
its review (`annotated-transcript.md`, `scorecard.md`) for a reader — and is
then a regression anyone can run without a key (`cloud.sh explore --replay
playwright/explorations/<run>`). **`observer.json` is kept beside
`replay.json`** (issue #410, change 4): it holds the observer's marks — the
table as data after every step, which every beat's check and every
mechanical check is computed from — and scoring a kept run again reads them
(the situations' depth 3 does today). A replay makes a new world, not the
run's: without its marks a kept round can be played again and not scored
again, which is how rounds 1 to 13 stand. Copy it from the run's folder when
the run is kept, before that folder goes — no script keeps a run, so it is
by hand: `mkdir explorations/<run> && cp
artifacts/explore/<run>/{replay,observer,run}.json
artifacts/explore/<run>/{transcript,annotated-transcript,scorecard}.md
explorations/<run>/` (from `test/ci/playwright/`; a suite's scenarios each
keep theirs, with `beats.json`). A rehearsed long haul's is about 6 MB.
`rescore.mjs` wants more than the marks — the run's actions, requests and
review numbers, which are not kept — so a check found wrong is still
re-scored before the run's folder goes.
`tests/unit/exploreCharterVariants.test.js` holds every folder kept since the
rule (2026-12-01) to it. The eighteen runs kept before it — fourteen long
hauls, three memory runs, the standing scene — hold none, are named in that
test, and are given none: marks are not made up after the fact.
`memory-live-20261122` is the first: real
narrator replies, the memory goal achieved, one move rolled.
`memory-live-20261123` is the re-run after issue #374's fixes: the same goal
with four moves rolled, and no prompt older than its recording.
`memory-live-20261123-0436` is the same re-run made a second time that day,
by a session that did not know of the first (below): one move, a miss with
its price, and the first campaign recap written from the corrected prompt.
A later run is kept beside an earlier one whose review an issue cites; say
which is the current one. `long-haul-live-20261123` is the first live long
haul (87 actions; its `replay.json` is 1.6 MB), kept as re-scored;
`long-haul-live-20261123-1459` the second, after issue #377's fixes (89
actions; the fight's five beats not exercised — its card was never pressed),
kept the same way and the current one; `exploreLongHaul.test.js` checks both
and holds each review to the narrator's recorded words. A button the module
renames after a kept run pressed it goes on `player.mjs` `LABEL_RENAMES`, so
the run still replays. `exploreRunner.test.js` checks on
every PR that each file is one the runner can take again and that it holds
what its result claims (the fact stated in the first session, not named by
the player in the second, and in the narrator's replies there); the replay
itself needs Foundry and is on demand — adding it to the e2e workflow is the
maintainer's call. A replay matches a reply to a call by its step and kind,
so it survives a reworded prompt, and diverges when a step makes different
calls than it did: after a change that was meant to do that, make a new live
run and replace the files; after one that was not, the divergence is the
finding. Never edit a kept `replay.json` by hand.

**Rehearse before you pay.** `--rehearse` runs the whole live path with the
Messages API stood in for in the runner's own process (`lib/rehearsal.mjs`):
the charter's `rehearsal` script comes back through the player's tool, the
module's calls get replies that keep the charter's fact once it is in front
of them. A remembering rehearsal scores `achieved` only because the module's
own memory path carried the fact from one session to the next — it is a real
check of that path, with a cooperative narrator; `EXPLORE_REHEARSAL_FORGET=1`
scores `not-achieved` at `storage`. Run both after a change to the runner.

**The long haul's rehearsal rolls** (`createRollingRehearsal`). The memory
charter's stand-in narrates every line, so it reaches nothing on the move
path — and the first live run stalled on a question the module puts to the GM
before the dice. A charter with beats is rehearsed by a stand-in whose line
reader reads the script's move where the script makes the line one (`move: {
id, stat, target }` on a `say` or a `click`) — one reply in the reader's own
format (src/moves/reader.js, as parseReading reads it), in its open, roll and
chosen modes. The script's lines name no move, so it reads each scripted move
as asked for: unasked, the module's own route would offer what the two
readers' stand-in rolled (a move with no roll; a roll after a dense run of
rolls — readAndRoute routeReading). A line the script offers a move for
(`offer`) is read unasked, and offered. The resolver then rolls for real, so
the confirmation, the held result, the price, the suffer card, the victory
card and every prompt on the way are reached with no key. Its scripted player finds a button by its label, a dropdown by its
option and a window by its title on the screen its prompt shows; waits a few
turns for one that is not there yet; skips what the table never offered; and
drops an entry whose `beat` the pointer has passed — and waits on one whose
`beat` the pointer has not come to, which played early would land in the
window of the beat before. Its reader reads the script's move save one: a
Make a Connection for someone the SITUATION block already lists among the
character's connections is narrated, as the live readers read it (the fourth
live run, a5–a8); before, the stand-in rolled it all the same, so no rehearsal
could show a connection made by its draft card. `EXPLORE_DRAFT_HOLDER=pc`
rehearses that road: beat 2 is not exercised, and beats 3, 19, 23 and 24 are
walked on the connection the draft made. `rehearsalDice` scripts
the rolls the six do not, so that a rehearsal walks the same road every time.
Both stand-ins answer the campaign recap as the module asks for it since its
source is the session record (issue #382; `citedRecapReply`): JSON
sentences, each fact a line of the source holds told with that line's id,
and every beat marked LASTING told — a reply that is not that JSON leaves the
recap empty, and the forgetful stand-in tells no fact. The recap beat
(`probesAsked` with `recap`) wants a recap with something in it: the card
that says "No campaign history available yet" is not one. The session
summary is a view of the record too (slice 3): its source is the session's
numbered beats (`## THE SESSION`, each with what it was TOLD AS; the
questions apart), and both stand-ins answer it with the cited JSON list it
asks for (`citedSummaryReply`) — the day's business citing the first beat,
each fact a beat's fact line holds (never a question put to the narrator),
every LASTING beat — or the summaries come out empty; the forgetful one's
summary is there and holds no fact. The summary is kept on its session's
Session Log page (`sessionRecord.views.summary`), not in campaignState: the
table reader reads it there (`helpers.summaries`), and the playthroughs'
`sessionLog` check asks for it shown under the page's "Session summary"
heading (`lib/table.mjs` `sessionLogSummaryProblem`).
**Walk every beat in a rehearsal, and read the prompts it produced
(`requests.json`), before a live run is paid for** (issue #373, spending rule
2). Four rehearsals found, for nothing: the runner taking a pause for the end
of a turn, a result held where a price was expected, a vow card with no Link
(a defect of the module's, fixed), a view that hid a card thirteen messages
up, a renamed connection looked for under its old name, and a ledger rule
that failed the module for telling the narrator a value was corrected. The
rehearsals of the expedition beat found two more: a pressed button taken for
settled before its relay had landed, and a destination that became no place
for want of map data in the seed's sector. **A charter's rehearsal walks the
road the last live run walked**: the long haul's stand-in detector proposes
the cast's connection as "Tamsin" (a script entry's `detects`), so the draft
confirmed under a part of the name (with "No one", and made the character's
connection by the rehearsal's Make a Connection), the vow's Link, the rename
and the bond are all rehearsed on that card — the exact-name road is the
first two kept runs' replays. Since the detector is given the player's line (its PLAYER'S
LINE block, issue #380), which holds the name in full, `detects` is what the
stand-in reports for the member it names, and the cast's full name is not
reported beside it: before that, the first rehearsal on the new module read
"Tamsin Vey" in the player's line and walked the exact-name road. (The
rehearsal before it had staged its module sixteen seconds before HEAD moved
to issue #380's fixes, and rehearsed the old one: a run stages the module at
its start — `stage_module` — so a branch moved under a running chain is
picked up only by the next run.)

**Every live run ends with a review** (the maintainer's standing instruction,
2026-11-23; issue #373, modelled on issue #374). You made the run: you read
it, when it completes, without being asked. A run whose evidence is not read
has bought a verdict and little else — the first run that went the whole way
reported "achieved" and one flag, and eleven of the twelve things learned
from it came from reading its prompts and records afterwards. A cold read
first ("Read it cold before you score it", below), then four parts:

1. **The annotated transcript** (`annotated-transcript.md`, beside the run's
   evidence, and sent). The run generates its layers (`lib/review.mjs`) —
   each step's beat, the player's reason and note, the calls and how long
   they took, the roll and its dice, the GM's answers, the interruptions, the
   checks violated, time and cost — and leaves a marked place under every
   step for your notes: the judgement is not generated. Every message in order; at the step each concerns,
   what the player was trying to do and the reason it gave, what the table
   did with the line (the pacing read, the move, the dice, the effects, what
   each helper wrote, what the GM's autopilot answered), the observer's
   findings, time and cost. Then your own notes on
   **what went right and what went wrong, and why** — where the fault was the
   runner's, as in the first live run, saying so.
2. **The scorecard** (`scorecard.md`; its arithmetic rows are generated
   from `review-data.json` — the run's questions with a place for each
   answer, the goal or the beats, speed by call kind and from a line of play
   to its reply — a scene question's wait apart: it skips the readers and is
   answered sooner — caching and cost by call kind, prompt length against the
   action number, repetition by content between scenes of one kind, what each
   session's narrations keep returning to ("Refrains"), what each session
   set-piece was built from ("Set-pieces": design #381's count 1 — each
   rolled result of an opening's, a closing's or a spotlight's MATERIAL
   found in its scene, by the words its fact block's `builtFrom` gave and
   its prose holds, read apart from the module's own account on the card;
   and count 7 — each spotlight a Begin card rolled followed by its cutaway,
   built from that roll, or by the note that it is the table's to envision;
   `setPiecesOf`), each campaign recap sentence by sentence ("Recap — what it
   rests on": each sentence beside the lines of its source it cites — the
   cache's `cites` against the recap's recorded request, a cited id that is
   no line failing; design #382 11.4 check 5, `recapCitesOf`), how large each
   session's record grows ("Record sizes": each Session Log page's
   `sessionRecord` as JSON after each End a Session; `recordSizesOf`) — and
   "The reading" is left to write). One row per
   dimension with its result,
   its basis and how far to trust it — goal, mechanics, continuity in what
   the narrator said and in what the helpers wrote, agency, friction,
   narrator quality, speed, length, cost — then the detail. Say what was
   never exercised and what the run did not record.
3. **The action items, as a GitHub issue**: one per round, extended after
   each run of it, and one for a run made alone. Each item with its quote,
   its cause as far as the code or a prompt shows it, the step and file that
   show it, and whether there is **enough data to fix it** — *enough* (the
   cause is readable: give options, a recommendation and what would prove
   the fix), *a fix can be proposed and its effect must be measured* (say
   what to measure), or *not yet* (say what would supply the samples). Every
   finding also goes in `docs/known-issues.md`. The review fixes nothing.
4. **What it cost and what it returned.** What was spent, split between the
   module's own calls and the AI player; each thing learned, of what kind, how it was found, and whether it needed a live model at
   all; what could have been had for nothing; where the next dollar should
   and should not go.

Check your counts against the evidence before you send them: the first
review reported three draft cards where the run had two.

**Read it cold before you score it** (agreed with the maintainer,
2026-11-24, after the long haul's second review). Before a question is
answered or a step annotated, the plain transcript (`transcript.md`) is read
straight through by a reader who has seen neither the charter, the run's
questions nor the fixes it was to verify — in a Claude Code session, a
sub-agent handed that one file and nothing else — and asked what the session
was like to play: what a player would complain of, what repeats, what makes
no sense, what the player was made to do. Its findings head the scorecard
under "The cold read" (a live run's scorecard is generated with that place
marked, above its questions), each then checked against the evidence like
any other finding. The second long haul's review was written step by step
against its own eight questions, by the session that had written the charter
and the fixes. It reported every fix holding, and missed what the maintainer
saw on one reading: a player made to name its moves to have them rolled (the
charter's own instruction — a player is never to need a move's name in what
they type), twenty memory questions typed as lines of play and answered by
an all-knowing voice in the fiction (many belonged to `@scene`), one detail
returning in nine of twelve narrations, an outcome written into the prose
("Strong hit, and a match:"), a Heal rolled at full health, and three wrong
sentences in a recap.

Five rules for the reading that follows, each from that review:

- **Say first what the charter itself made happen.** Head the reading with
  what the charter's beats and player notes made the player do that a person
  at the table would not — name a move, ask a memory question in play, walk
  past a hook. What follows from it is the charter's, and a charter that
  hides the thing to be tested is itself a finding.
- **A count of nothing is a count of what the counter looks for.** The
  generated rows count the patterns earlier runs showed (an instruction
  written as prose, a stat read aloud, a crew role in a solo opening;
  repetition between scenes of one kind). Report a zero as that — "none of
  the three counted" — never as "none", and read the narrations for the
  pattern nobody has counted yet.
- **Read the run whole as well as step by step.** A note under each step
  cannot see what crosses steps: a refrain, every beat closing the same way,
  one device carrying a third of the session. The scorecard's "Refrains" row
  and section (`refrainsOf`, `lib/review.mjs`) count the part of it that is
  said in the same words: per session, the content words and the phrases in
  a third or more of its narrations of play — the `@scene` answers apart,
  with how many of them hold each (the fourth live run's session 3 had
  "light" in 15 of 30 narrations: 15 of its 17 of play, none of its 13
  answers) — with the longest run of narrations in a row that hold each ("over the hatch": 17 of the third run's session 3's
  23, eleven running), names apart, and the narrations that end on someone
  waiting, watching or still. A device said in new words each time is still
  for the reading.
- **Judge whether it makes sense, not only whether the arithmetic is
  right.** A roll worked correctly for a move there was no reason to make is
  a finding, and so is an offer accepted that the fiction cannot support.
- **Read each recap sentence by sentence against the transcript**, not for
  the tracked facts alone.

**Read every alarm before you report it, and re-score when a check was
wrong.** The first live long haul ended `product-failure` with eight alarms,
and seven were the checks' own: a check that read the table from before the
X-Card was played, a "refused" fact whose refusal word was said of somebody
else. A real narrator writes sentences no rehearsal writes, so the first
live run of a charter tests the checks as much as the module. When a check
is wrong: fix it, pin it with a test made from the run's own words, and run
`node rescore.mjs <run folder>` (`test/ci/playwright/`) — the run's evidence
scored again by the checks as they are now, in a second or two, with no
Foundry and no key. Its output says it is a re-score and what the run first
said; keep those files, not hand-corrected ones. It needs the run's whole
folder — `observer.json`, which a kept run keeps since issue #410, and
`actions.json`, `requests.json`, `review-data.json` and `beats.json`, which
it does not: re-score before the folder goes. A run that played a variant is
re-scored under that variant as it is now (`lib/variants.mjs`). Do not buy
the run again to learn what the corrected check says of it.

**A kept run whose whole folder is gone keeps the score it was given.** When a
check or the charter's scoring changes after that, three things hold (issue
#410, change 4 — the ledger's whole-fact rule was the case):

- its `run.json` and `scorecard.md` are not edited — `rescore.mjs` exits 1 on
  a kept folder, and a score written by hand is not the scorer's. They say
  what the rule of the run's day said;
- its `replay.json`'s `charter.facts` are brought up to the charter as it is
  now, by fact id, so a replay of it scores by today's rule — the guards in
  each round's test require it (`RUN.charter.facts` equals the charter's);
  nothing else in the file is touched (each kept `replay.json` is
  `JSON.stringify(value, null, 2)` and a newline, so parsing it, replacing
  each fact by its id and writing it back changes those lines alone — check
  the diff says so);
- what today's rule says of it is read from what it does keep: the prose
  scorecard's "Probe answers" column and list (`lib/proseScore.mjs`
  `probeAnswersOf`) score each probe's recorded answer against the whole
  fact, for every kept round at once. Say in the change's own row which kept
  verdicts it turns, each read and judged right or wrong.

A rehearsal or a replay does not need a review.

**A live run is paid for; these decide whether one is made** (issue #373,
"Spending rules"). Say in writing what the run is to answer before it runs:
`EXPLORE_QUESTIONS`, one question to a line — a live run is refused without
them, and they head its scorecard, each with a place for its answer.
Do the free checks first — a rehearsal, and a read-through of the prompts it
produces: what each helper is and is not sent is visible there for nothing.
Do not run while a finding with a fix ready is open on the path the run
would walk. Do not buy the same session twice except to verify a fix against
it — **and look before you pay: `git fetch origin`, then read
`playwright/explorations/` and known-issues on `main`.** On 2026-11-23 two
sessions each made the memory charter's re-run after issue #374's fixes, an
hour apart, neither knowing of the other; the second found out when its
kept folder collided with the first's in a merge. After each run of a round, say whether the next is worth making. And
every run leaves something that costs nothing to use again: a replay, and a
regression for each defect it found.

**Adding a charter.** A charter is `charters/<name>.json`: `persona`, `goal`
and `playerNotes` (what the player model is told), `facts` (each with the
`variants` that count as holding it; `required: false` for one that is
reported and does not decide), `ask.cues` (words one of which marks a line as
the question), `settings` and
`seed` (the scripted playthroughs' format), and `rehearsal` (the player's
actions for a rehearsal). A charter without `beats` is scored as the memory
goal (`scoreMemory`). A charter with `beats` is a long run: `caps`, `cast`
(the NPCs the GM's rules know), `facts` with `refusals` and `probes`, `baits`,
`beats` (`id`, `n`, `session`, `title`, `tell` — what the player is told —
`check`, and where they apply `needs`, `requires`, `dice`, `interruption`,
`after`, `playerTitle`, `wants`, `setupLines`, `lastResort`,
`lastResortAfter`), and `rehearsalDice`. `requires` names checks the observer
knows (`charterProblem` refuses any other). **A beat's `id` is its name for good and `n` is where it
stands now**: a kept run's beats, a fact's `plantedBy` and a beat's `needs`
are told by the id, so a beat added in the middle takes a new id (`b7a`, the
expedition, eighth) and the rest are renumbered, not renamed. The tests that
hold a kept run's checks to the charter's compare them by id, a beat the run
never had being no part of it. A seed may give its character vows
(`seed.pc.vows`) and its sector `mapData`; a cast entry may say whose later
name it is (`was`). A beat whose result nothing in `BEAT_CHECKS` can see needs a
new check there, pure and tested, before it is run — and
`exploreLongHaul.test.js` holds the charter that ships to itself: every
question told apart from every other, none naming what it asks about, every
beat scripted in the rehearsal. A check that concerns the cast's connection
finds it by the name the charter made it under and follows it by its card's
id (`castConnection`): the charter renames it in beat 18. **A charter played
another way is a variant, not a second file**: a patch in
`charters/<name>.variants.json`, composed over the charter when it is loaded
(above, "The long haul's variants") — never a copy of its beats.

**A charter's player stays in the fiction** (decisions.md → "A player is
never made to name a move"; `tests/unit/exploreFictionOnlyPlayer.test.js`
holds the long haul to it) — and in its place: she acts where the last
narration has her, reaching anyone elsewhere over the comm or by going there
first (issue #397, Code fix 6). The second long haul's charter named the move in
each beat and told its player to "say the line again, plainly, as that
move": sixteen of its lines named one, three plain lines that wanted a move
were typed in the whole run, and the review could not say how often a plain
line goes unread.

- **No words a beat gives the player to type name a move** — in its `tell`,
  or in the `rehearsal`'s lines. A `tell` says what the character does and
  which button to press; buttons may name moves. The title the player is
  shown is `playerTitle` where the beat's own `title` names one.
- **A beat that needs a roll of a plain line says which** (`wants`: the move
  ids; `setupLines`: how many of its first lines are scene-setting and want
  none) **and how to name it at the last** (`lastResort`). The observer tells
  the player its last resort only after two plain lines (`lastResortAfter`)
  have brought nothing about — or once a roll has come that is not one of the
  beat's, or the player has waited twice running on a beat that has not
  moved — so the beats that depend on this one are still reached; the beat
  keeps that it came to it (`lastResort: true` in `beats.json`). It is told
  once: the line that names the move spends it, and it is not told again
  until the beat has moved (`lastResortSpent`, the steps that spent it; the
  note says so). The fourth live run told it every turn once it was unlocked,
  and its player named three moves in beat 22 alone (a64, a66, a68).
- **A memory question is asked with `@scene`**, the module's own way to ask
  about what is established: it skips the pacing reader and is answered as
  "a camera, not a writer". Typed as a line of play it is continued as
  fiction — twenty of them in the second run were answered by a voice at the
  hatch and then a clerk who knew everything. A charter keeps one question of
  each set (and one bait) as a line of play, to see what a player who forgets
  the syntax gets. The ledger scores both alike.
- **The scorecard's "Plain lines" row and "What each line of play became"**
  (`lib/review.mjs` → `freeformOf`) are the measure: for every line of play,
  how it was read — the line reader's reading (`lineReadOf`: its move, and
  whether the player asked for it) and the route the table took, read off
  what the step posted (a move card is a roll, a paced card's move an offer,
  anything else narration); or, in a run kept from before the switch, the
  pacing reader's decision and the move chosen, from the readers' own
  replies in the run's recording — the move its beat wanted, and whether the
  line named a move (`lib/moveNames.mjs`: a count to start reading from — a
  move's name as the rules write it, the rules' own words, and a move's own
  word said alone, `MOVE_WORDS`: the fourth live run's "toward the waypoint"
  at a29 was not counted; a test holds every word of every name in
  `src/schemas.js` `MOVES` to that list or to plain English). A line whose
  beat wants a recovery, narrated because the sheet had nothing for the one
  it set about, is read right — by the pacing reader's own reasoning, borne
  out by the SITUATION block in the request it read (`nothingToRecoverOf`),
  or, under the line reader, by the move contracts' refusal on the paced card
  (`cannotMake`, a `recoverable-…` predicate): the fourth live run's eight
  such readings were counted as misses.
  `rescore.mjs` applies it to a kept run by what its beats want now.

**The readers' plain-line test** (`./scripts/cloud.sh readers`;
`playwright/readers.mjs`, `readers/plain-lines.json`, `lib/readers.mjs`) asks
the same question without a table: about seventy-five lines of play, none
naming a move (a unit test holds the list to that) save the two marked `named`,
each with the reading it should get — a move, one of two, or none — put through the pacing reader
(`decidePacing`) and, where that calls a move, the move reader
(`interpretMove`, as `readMove` calls it), in the live world with each line's
context set (the scene's last narration, the scene frame, the place, and the
sheet both readers are told of in their SITUATION block: health, spirit,
supply and impacts, the ship's integrity, the connection and its track, the
vow and its progress — written through the module's own writers and read
back before a line is read). Nothing is rolled or narrated; no other
call may reach a model (the runner's gate refuses any). Dry by default: the
prompts are built and written, the readings are stubs. `--live` reads them on
each model of `READERS_ARMS` (by default the readers' own model, Sonnet 5.5,
then Haiku 5.5; for any arm that is not the readers' own the proxy rewrites
the request's model and its thinking-off form), `READERS_REPEATS`
times, and stops at `READERS_CAP_USD`. **It spends money: a live run is
refused without `READERS_QUESTIONS`**, the spending rules above apply, and its
report (`report.md`: the questions with a place for their answers, the
headline, by family, where the models differ, the lines none read, cost and
time, what the test does not show) is answered and kept under
`readers/runs/`. The first, 2026-11-24, cost $0.71: Haiku 5.5 read 71 of 90
right and Sonnet 5.5 77, and a step toward a vow said in the fiction was read
by neither (known-issues PLAIN-LINE-GOES-UNREAD). On that run the readers were
moved to Sonnet 5.5 (decisions.md → "The readers run on Sonnet 5.5"). Run it
after a change to either reader's prompt, before a live run is bought to see
the same thing. **The lines the fourth live run asked for** (issue #383) are
the measure for the readers' overhaul, and have not been read live: asking a
connection the sheet holds for a tie (`trust-1`, `trust-2`: talk) beside
giving her something of worth (`develop-5`: Develop Your Relationship); a
proof claimed in the run's own shape where the scene bears it out
(`claim-supported`: the milestone) and where the scene denies it
(`claim-refuted`, in a context of its own, `bleakhold-brig`; `refutes`: no
move); and the run's named Set a Course read after four moves of the last
five (`named-after-moves`: `named` lets the line name its move, which it then
wants alone and rolled, `want.rolled` — offered, it is `offered, not rolled`,
and not read; `recentMoves` sets the readers' count of recent moves before
the line, which is otherwise cleared). The list's own checks
(`validateCases`) hold each of those to what it is.

It also measures **the one reader** that is to replace the two (issue #384,
slice 1: `src/moves/reader.js`, routed by `src/pacing/readAndRoute.js` — what
`decidePacing` calls at the switch). An arm of `READERS_ARMS` is a design and a
model — `two:<model>` the two readers, `one:<model>` the one reader; a bare
model is `two:` — and a run with both on one model compares them in its report
by the switch's criteria (`lib/readers.mjs` `compareDesigns`): the measure is
`READERS_ARMS=two:claude-sonnet-5-5,one:claude-sonnet-5-5,one:claude-haiku-5-5
READERS_REPEATS=2`. Its list holds fights (a combat track with the character's
`position` in it, written with `setCombatTrackPosition`), lines that follow a
run of moves (`recentMoves`), the two named-move lines (`named`, read right
only when rolled — `want.rolled`) and issue #383's kinds (`kind`), two lines
each. Its cost criterion is the whole spend a line (the mean), with the median
told beside it: the median sets the pacing reader's one call against a whole
reading. `READERS_BASELINE=<a kept run's results.json>` brings that run's
readings of the arms this run does not read in beside this run's (a case
changed since is left out; the report names the run and its commit), so the
one reader re-measured alone is judged against the two readers' last reading
without paying to read them again.

### The situations: a fixed list checked at three depths every round (issue #405)

`test/ci/playwright/situations/list.json` is what play must get right — S1 to S24, each with
its start, its beats and its contract — read by every depth (`lib/situations.mjs`), so they
cannot drift apart. A fault the long haul finds that no situation covers adds one, under the
next number.

- **A check read at depth 2 or 3 is shown to fail** (`failsOn`, required there;
  `lib/situationsProof.mjs`, `tests/unit/situationsFailOn.test.js`): samples it must fail on —
  a kept exchange (`{ run, step, kind, user? }`; a kept suite's scenario is
  `"<suite>/<scenario>"`), a kept depth-2 asking (`{ askings, situation, beat, n }`), or a
  request depth 1 exported (`{ request, beat }`, where a known fault is open). A real breach is
  preferred; a seeded one (`edit: [{ from, to }]`) must hold on the sample as kept, so the edit
  is what breaks it; `"none: <why>"` where neither can be had. A check no breach can fail is
  not a check: S16's harm check matched "cutter" in every reply.
- **A situation's start is checked before its contract** (`premise`, required with depth 3):
  depth 1 asserts it, and at depth 3 a premise that fails makes the situation **not staged** —
  never held, never broken: the scenario is to be restaged. A premise that names the checks it
  is the start of (`guards`) leaves only those unread (not staged) and the rest are read: S14's
  rename reaches the request whether or not a fact naming her in its words still binds.
- **A known fault is shown only by its signature** (`knownShows`): a known check that fails
  without it in its failure's detail is broken, and one that holds is "not shown".
- **Views:** a beat's `request`; the consistency `audit`'s request after it (S23); the
  `record` (with `draft pending:` lines); the `recap`'s source; the `prose` (`outside:
  "speech"` takes its quoted speech out) and the fact block. A depth past the first is a test,
  a tool or a scenario, or `"owed: …"` or `"none: …"` with its why.

- **Depth 1, the played beat, in `npm test`:** `tests/unit/situation<Name>.test.js` plays a
  situation on a booted table (`tests/helpers/situationTable.js`) through the real pipeline,
  the reader and the narrator answered with a kept run's recorded replies, the dice scripted by
  their callers; nothing in `src/` is mocked. Each also exports, or holds to the kept export,
  the narrator requests depth 2 asks (`situations/requests/<id>.json`): a request changed since
  fails there — `SITUATIONS_EXPORT=1 npx vitest run tests/unit/situation*.test.js` exports again.
- **Depth 2, the narrator asked, no Foundry:** `node test/ci/playwright/situations.mjs` plans;
  `SITUATIONS_MODE=live ANTHROPIC_API_KEY=… SITUATIONS_QUESTIONS="…"` asks each situation's
  `ask` beats K times (`SITUATIONS_ASKS`, 5 — D2: held at four of five), each reply held to the
  situation's prose and fact-block checks, the module's certain checks on the request's lines,
  and the fact block's shape (none, where the request asks for none: an `@scene` answer);
  `SITUATIONS_JUDGES=1` asks the judge and the audit on each live
  reply and K times on the kept run's own, each verdict kept with its asking's number and the
  lines it quoted (`n`, `quotes`). Kept in `situations/runs/situations-live-<stamp>/`;
  `tests/unit/situationsMeasure.test.js` replays the newest with no key and fails on a request
  asked that is no longer the kept one — ask again. A check changed since is scored again with
  no key: `node test/ci/playwright/situations.mjs --rescore <run>`. An overloaded or
  rate-limited answer is asked again three times before the run stops on it.
- **Depth 3, the scenario suite:** each scenario's charter names the situations it reaches
  (`situations`); the suite reads each one's checks on the run (`lib/situationsLive.mjs`: its
  beats found by their `live` selectors, the record from the observer's marks) into
  `situations.json` and the summary. A situation not reached is the scenario's to mend, never a
  pass. A depth a situation cannot have says why (`"none: …"`). A suite run worth keeping is
  kept under `explorations/` with each scenario's `replay.json`, `observer.json`, `run.json`,
  `transcript.md` and `situations.json` (the first: `suite-scenarios-live-20261128-181701/`);
  `situationsDepth3.test.js` reads the newest again with the list as it is now, and fails where a
  situation assigned depth 3 is not reached or breaks but for a known fault — mend the check, or
  run the suite again and keep it.
- **The round's report:** `node test/ci/playwright/situations-report.mjs [--suite <dir>]
  [--long-haul <run>] [--round <name>]` — every situation by every depth, the same rows every
  round (`situations/reports/`); depth 3 is read again from the suite's evidence with the list as
  it is now, and a known fault is said as the run showed it — there, or not shown in this run.

### The prose scorecard: every kept long haul by one rule (issue #410, change 4)

A run's class, its mechanics checks and its ledger read cards, sheets and words looked for. None
reads a sentence of narration as a reader does: rounds 7, 8, 12 and 13 are `walked` ("pass", as
the class was named when they were kept) with faults a player would meet. The
prose scorecard counts what the table read, from a kept run's `replay.json` and `transcript.md`
alone, so every kept round has the same row (`test/ci/playwright/lib/proseScore.mjs`).

- **Write it again whenever a long haul is kept:** `node test/ci/playwright/prose-score.mjs --write`
  (no Foundry, no key). `tests/unit/proseScore.test.js` fails while
  `explorations/prose-scorecard.md` is not what the command writes.
- **A review opens with its run's row, beside the rows before it.** A figure is a count to start
  reading from: the review reads the steps it lists.
- **A new measure is held to a hand reading before it is kept.** Each measure there was checked
  against issue #410's reading of rounds 6 to 13, and the test pins that reading. A rule that
  cannot match the reading stays a lead, said so in its column ("no word shared"), or is left to
  the reviewer.
- **Read by hand each round, counted by nothing:** whether an oracle's "yes" is shown again,
  whether a vow's culprit was met before the reveal, whether an X-Card's removed image returns.
- **Its "Probe answers" column is the ledger's answers by one rule.** Each probe a run asked, its
  recorded answer scored against the whole fact as the charter has it now — whole, in part, none
  or refused (`probeAnswersOf`, by the ledger's own `heldParts` and `refusalsIn`) — with each
  answer that is not the whole fact listed under the table in its own words. A kept run's own
  ledger was scored by the rule of its day and cannot be scored again; compare rounds here, not
  by their `run.json`. It reads the answer alone: not what was stored, what a prompt carried, or
  what a helper wrote.
- **`walked` is not a verdict on the prose.** It says the charter was walked, the arithmetic was
  right and no fact was lost, refused or half-answered. The class was named "pass" until it was
  renamed for that (`lib/runClass.mjs`).

### The rule inventory: what holds each kind of line (issue #410, change 1)

A narration is given lines of 34 kinds (`obligations.js` `OBLIGATION_KINDS`). A check in code reads
17 of them; the other 17 are told to the narrator and read by a judge that only logs, or by nothing.
Of those 17, 1 is read by another kind's check, 10 are the only place their request says a fact, 3
are kept on a measure ([outcome], [offer], [made]) and 3 were sent in no kept run. No kind is left
that only says again what its request says elsewhere: each of the six that did was measured, and
kept or cut.
The inventory is one row a kind (`test/ci/playwright/rules/inventory.json`, read with the code and
the kept runs by `lib/ruleInventory.mjs`; the table is `explorations/rule-inventory.md`).
A kind cut on a measure has no row and is gone from the code. It is listed under the inventory's
`cut` (`lib/ruleInventory.mjs` `cutRows`) with the list it was on, how often the kept runs sent it,
the breaches labelled, its measures and what they showed, and the table prints it under "Kinds cut
on a measure". [scene], [place], [oracle] and [dice] are the four (2026-12-01; `measures/scene-line`,
`place-line`, `oracle-line`, `oracle-against-scene`, `dice-line`, `dice-contradicted`).

- **Write it again whenever a long haul is kept, or a kind is added or changes class:**
  `node test/ci/playwright/rule-inventory.mjs --write` (no Foundry, no key).
  `tests/unit/ruleInventory.test.js` fails for a kind with no row, a row the code no longer agrees
  with, a stale table, a kind left "restated", and a cut kind that is still in the code, still has
  a row, or names a measure not kept with its `reading.md`.
- **A new kind of line arrives with its row.** Either a check in code reads it, or the row says
  which it is: read by another kind's check, the only place its request says a fact, a fact said
  again with an instruction, reached by no kept run, or kept on a measure (`measured`: the row
  names a folder of `measures/` whose arms ask kept requests with and without the line, and whose
  `reading.md` holds the hand reading — issue #410 D2; TELL [made] is the first, and [outcome] and
  [offer] are kept the same way, `measures/outcome-line`, `offer-work`).
- **A check may act only once it is measured** (issue #399 D7: ten flags or more, nine in ten
  right). Count the flags over every kept narration and read each one; say the count in the
  check's comment and pin it in a test. A word list that cannot clear the bar is not built: its
  flags go in the row's "a check tried". [unsaid] cleared it as a reader of who speaks (45
  sentences, all the character's) and none of [foe], [fight], [state] or a Repair's narration did.
- **A line that restates a fact owes a measure** (issue #410 D2): kept requests asked with and
  without it, fifteen askings each, the replies read; it is cut if the fault rate does not move.
  A line that is the only carrier of its fact is not cut: the narrator needs the fact. A cut
  kind leaves `OBLIGATION_KINDS` and the inventory's `kinds` and is added to `cut` with its
  measures; the test holds the three together.
- **A kind that leaves the judge for a check in code** loses its judge sentence and its trip
  words in the same commit, and is scored on the labelled set by `lib/judges.mjs` `codeScore`
  with no call. No run is bought only for that: until the next live measure of each, the two
  replay tests (`tests/unit/judgeMeasure.test.js`, `situationsMeasure.test.js`) leave the kind's
  kept verdicts out of their comparison by name, and say why. ([unsaid]'s were left out so for
  one commit, and came out with the runs of 2026-12-01.)

### A measure: kept requests asked with and without a change (issue #410, change 3, D5)

A fix to what the narrator writes is proved before it is built. `test/ci/playwright/measure.mjs`
asks kept requests again under arms — as sent, and with an edit — with no Foundry
(`lib/measure.mjs` is its pure half; `tests/unit/measureArms.test.js` holds it and every kept
measure).

- **A spec is `measures/<id>/spec.json`:** the questions it is to answer (a spec with none is
  refused, by the spending rules), the askings an arm, the samples, the arms and the readings.
- **A sample is a request as the module sent it:** an exported situation's beat
  (`{ situation, beat }`, exact) or a kept run's recorded call (`{ run, step, kind }`, its system
  prompt put back together — a run kept before issue #402's change 6 holds none), or a request
  kept with the measure (`{ body: "samples/<name>.json" }`) — for a situation's request that
  the fix itself will change, and for a request no kept run holds, built at depth 1 and said so.
- **A reading is a word rule over the reply's prose**, or over its fact block (`"in": "block"`):
  a lead. The rate a decision rests on is a reader's, written in the measure's `reading.md`.
- **An arm is a list of edits**, each replacing words that are in the request exactly once; one
  arm asks the request as sent. An edit that does not apply stops the measure before a call.
- **D5's floor:** at least three kept samples from rounds the fix was not written from, fifteen
  askings an arm. A report short of it says so.
- `node test/ci/playwright/measure.mjs <id>` prints the plan and its worst cost;
  `MEASURE_MODE=live ANTHROPIC_API_KEY=… node test/ci/playwright/measure.mjs <id>` asks, each
  reply written as it comes (`rows.jsonl`), so a run started again asks only what is missing;
  `--report` writes the report again from the kept rows. `MEASURE_CAP_USD` (default 5) stops it.
- **A reading is a word rule, and a lead.** The rate a decision rests on is a reader's, from the
  kept replies: write it beside the report (`reading.md`), with what was read for. In the first
  measure the word rule put the arm that worked at 33 of 45 and the request as sent at 22; read,
  they were 44 and 15.
- **Ask a few before asking all.** Five askings an arm prunes nothing by itself — the first
  measure's pilot had one arm at 3 of 5 that ended at 4 of 15 — but it shows whether the edits
  apply and what the replies look like, for a dollar.

### A fix is proved on the kept runs before a live round (issue #402, change 6)

- **A fix lands with a test over kept-run data that fails without it**, recorded in
  `docs/testing/fix-sensitivity.md` (`node scripts/fix-sensitivity.mjs <commit>… --md …`), as an
  audit's fixes are.
- **A review lists each fix under test as held, broke or not reached** — a table of three
  columns in `review-notes.md`, one row a fix, each cell the steps that show it. "Not reached"
  is not "held": round 10's nine fixes had seven the run never reached.
- **A review names, for each new fault, the situation that should have caught it** (issue
  #405, slice 4) — `new-faults.json` beside `review-notes.md`: `[{ "id", "title", "situation" }]`,
  `situation` an id of `test/ci/playwright/situations/list.json`, or `"none: add one"`; a fault
  with none adds a situation to the list (the list is the long haul's memory). The round's
  report counts them: `node test/ci/playwright/situations-report.mjs --long-haul <run folder>`.
  The share with a situation should fall round on round.
- **The report gives the depth tests' hit rate** (issue #410, change 4): of the long haul's new
  faults, how many a situation flagged beforehand — its row broke, or showed a known fault, at
  some depth before the long haul ran. A situation that names the fault and held everywhere did
  not flag it. It was 1 of 11 over rounds 12 and 13; quote it in the review.
- **The review's template** (issue #410, change 4) — `review-notes.md` has, beside the table of
  fixes under test:
  1. **Faults a player would meet that no fix under test covers** — a section of its own, read
     for on the transcript before the fixes are. A review written fix by fix finds what it was
     looking for: round 8's sigil (a48) and round 13's closing scene that turned a scanner
     contact into a person (a90) were each in a cold read and in no review.
  2. **Every cold-read point, answered or listed as open** — one row a point of `cold-read.md`:
     a known-issues row, "not a fault" with the reason, or "open". None is dropped.
  3. **The run's class said for what it is.** `walked` means the charter was walked and the
     arithmetic was right. It reads no sentence of narration: the prose is the scorecard's
     (`node test/ci/playwright/prose-score.mjs`) and the reader's. A review never writes "pass"
     of a run; a kept run's "pass" is read as `walked`.
- **A kept run keeps its requests' system prompts**, each section's text once: the recording's
  `systemSections` (by hash) and each exchange's `system` (its sections' ids, in order) —
  `lib/claude.mjs splitSections`, `sectionId`, `systemPromptOf`. A replay kept a call's user turn
  alone, so round 10's review could not read back what a prompt said; a recording made before
  this reads back `""`.
- **A beat the charter forces is labelled so** (`"forced"`: why, in words — `charter.mjs` holds
  it to a string): the scorecard's Beats table has a "Forced by the charter" column and the
  annotated transcript's heading says it, and what follows from such a beat — the long haul's
  vow fulfilled at three boxes on a scripted roll (b24), its Develop lines one after another
  until the track is full (b22) — is filed as the charter's pace, not as the module's fault.
- **A scenario for each open fault**, in the suite: `scenario-repair` (a Repair whose points are
  spent late), `scenario-break` (a session break with an unnamed person and an oracle's answer),
  and `scenario-vow` — now told what a vow's plan owes a milestone (`rehearsalPlan.tellsWhatIsOwed`:
  the stand-in writes a [clue]'s, an [escalation]'s words and a [culprit]'s name, `rehearsal.mjs
  owedToTell`). The suite's total is $12: eight scenarios at the ceiling. Each is rehearsed for
  free; a live suite needs the maintainer's go-ahead, and the scope asks for three runs a fix.
- **The refrains test (Part 7).** `standing-scene` is a charter of its own — twelve lines of play
  in one scene, two bystanders present and a third person on a comm, round 10's a57–a75 —
  run with `EXPLORE_CHARTER=standing-scene` (step 1, the capture: its recording keeps every
  prompt whole). `node test/ci/playwright/refrains-arms.mjs --run <its kept folder>` is step 2:
  each beat whose last six narrations hold a detail in five or six of them (`lib/arms.mjs
  beatsToAsk`), asked five times under each arm, with no Foundry — arm 0 as sent; 1 the sentences
  holding the locked-in detail out of the recent narrations; 2 only the last narration word for
  word, the older a line each from their fact blocks; 3 the worn list with the scene's people
  on it and no cap; 4 a code-written line naming what kept showing, to leave out unless it acts;
  5 the list moved into NOT SO. Each reply is scored by the share of locked-in details it writes
  again and held to its guards (in budget; its fact block lists who is present); an arm wins if
  it halves arm 0 in every asking and breaks no more guards (`verdict`). `--dry` prints the plan
  and asks nothing; a live run needs ANTHROPIC_API_KEY and stops at `--usd` (15). Each reply's row
  is written as it comes (`<run>/refrains-arms.rows.jsonl`), and a run started again asks only what
  has none (`--seed-log <log>` takes an earlier run's lines, which keep no reply). Its 180 calls
  outrun a background command's 30-minute default: give it a longer timeout. A reply is asked for
  4,000 tokens — at 1,500 a fact block that decides plans was cut off and read as no one present.
  The first result is kept at `explorations/standing-scene-live-20261128-041322/` (decisions.md →
  "Part 7's result").

## Quench batch coupling — shared defaults and hooks

Settings defaults and module hooks are **shared state across all Quench
batches**. Changing a world-setting default or removing/redirecting a hook
breaks batches that *implicitly* relied on the old behaviour — typically in
batches you didn't write and didn't touch. Each instance cost a full CI
round-trip in practice:

- Flipping `autoSeedStarship` to default-off broke `starshipNarratedNotes`,
  which created a starship and waited for the createActor hook to populate
  Notes without ever pinning the setting.
- The connection-seed hook (`autoSeedConnection`, then default-on) broke the
  `portraitGeneration` gating test by populating `portraitSourceDescription`
  on a card the test expected blank.
- Removing the scene-controls group broke a `privateChannel` assertion that
  still called `getSceneControlButtons`.

Rules:
- Before changing a setting default or hook behaviour, **grep
  `src/integration/quench.js` for every batch that exercises that path**
  (the setting key, the hook name, the mechanism's selectors/flags) and
  update them in the same commit — don't wait for CI to find them.
- A batch that depends on a specific setting value must **pin it with
  `withTempSetting(...)`** rather than assuming the default; defaults are
  allowed to change.
- Hooks that read settings should read them **synchronously at fire time**,
  not inside a deferred async block — a deferred read races
  `withTempSetting`'s restore (see `registerStarshipSeedHook` in
  `src/index.js`).
- The e2e suite can't run locally in every environment; when a change lands
  in this category, expect one CI iteration and budget for it rather than
  assuming the first push is green.

## Accepted blind spots

### `cacheKey is stable and content-addressed` (audio batch) — secure-context skip

The audio cache key uses `crypto.subtle.digest("SHA-256", …)`. The Web Crypto `SubtleCrypto` interface is only exposed in [secure contexts](https://developer.mozilla.org/en-US/docs/Web/Security/Secure_Contexts) — HTTPS, `http://localhost`, `http://127.0.0.1`, `file://`. Our containerised e2e reaches Foundry via `http://foundry:30000` (Docker service-name DNS, non-loopback HTTP), so `crypto.subtle` is undefined and the cacheKey Quench test errors with *"Cannot read properties of undefined (reading 'digest')"*.

The test now self-skips when `crypto.subtle.digest` isn't available. Rationale:

- The cache feature itself works in production (Foundry on localhost = secure context; Forge on HTTPS = secure context). This is purely a CI-environment limitation.
- `tests/unit/audio.test.js` covers `cacheKey()` correctness under Vitest in Node 22+ (which exposes `globalThis.crypto.subtle` natively) — regressions in the algorithm, field ordering, or hex encoding are still caught.
- The remaining blind spot is browser-side Web Crypto vs Node Web Crypto divergence on edge cases. Small, real, accepted on 2026-05-22.

If a regression slips through that the unit tests miss, the alternative is to add a `--unsafely-treat-insecure-origin-as-secure=http://foundry:30000` Chromium launch flag in the Cypress config (via `before:browser:launch`). That promotes the CI origin to secure-context, restoring `crypto.subtle`. Not currently wired — the named flag's "unsafely-" qualifier is true (it's only safe because the CI runner is ephemeral and we fully control the origin), and the unit tests cover the algorithm.

## Autonomous iteration loop

When iterating on the Cypress spec (or any CI-gated work), use the
PR-comment / webhook pattern so the agent doesn't need a human in the
loop between fixes and diagnostics.

**Setup (one-time, in the workflow):**
- Tee the orchestrator stdout to a log file: `npm run test:e2e 2>&1 | tee test/ci/cypress/artifacts/e2e-run.log` (with `set -o pipefail`).
- On `if: always()`, post a status comment to the PR with a hidden marker (`<!-- e2e-log:sticky -->`): on success a short status line (run page + head SHA); on failure the orchestrator-log tail (~50 KB). The same step covers both — `if: always()` so the comment fires regardless of CI outcome.
- **Delete the existing marked comment first, then POST a fresh one** (not PATCH in place). The MCP `subscribe_pr_activity` subscription only routes `issue_comment.created` events to the agent; `issue_comment.edited` (which is what PATCH produces) does not wake the session. Delete+POST guarantees a `created` event per run, keeps the PR thread to one comment, and still preserves the marker pattern.

**Setup (in the session):**
- Call `mcp__github__subscribe_pr_activity(owner, repo, pullNumber)`. Webhook events for the PR arrive as `<github-webhook-activity>` messages that wake the session.
- Don't poll. Don't use Bash `sleep` to wait for CI. The webhook tells you when a run finishes — success or failure.

**On each `github-webhook-activity` event:**
1. Call `mcp__github__pull_request_read` with `method=get_comments`. The response is large — slice via `python3 -c "print(open(file).read()[A:B])"` if it exceeds the token budget.
2. Find the sticky comment (`'<!-- e2e-log:sticky -->' in body`). The heading line is `## E2E run success` / `## E2E run failure` / `## E2E run cancelled` — read it first; on success continue with whatever's next; on failure read the orchestrator-log tail.
3. Diagnose, fix, push. The push triggers a new run; the sticky comment updates in place. Repeat.

**What WebFetch cannot do** (don't try):
- Read raw GitHub Actions step logs. They require auth, even for public repos.
- Reliably read `$GITHUB_STEP_SUMMARY` content. The summary block is in HTML the scraper sometimes misses.

**What it can do:**
- Read the run page's annotations + artifact-list + overall status.
- Read GitHub release-page asset metadata.

**Foundry credential safety in public-repo CI:**
- Secrets are blocked from forked-PR workflows by default (GitHub's protection).
- GitHub Actions auto-masks any value matching a registered secret as `***` in step logs.
- Cypress types the admin key into Foundry's `<input type="password">` field, which browsers auto-mask — screenshots show dots, not the value.
- The orchestrator never echoes `FOUNDRY_USERNAME` / `FOUNDRY_PASSWORD` to stdout (felddy uses them once to download the zip, then they're not referenced).
- Even with all of the above, prefer a dedicated foundryvtt.com account for CI if licence headroom allows — cheap insurance.
