# Hands-on end-to-end playthrough — 30 October 2026

**RELEASE NO-GO pending corrected-preview and real-device/human acceptance.** Continued on `codex/final-adversarial-audit` from `e051855`. No deployment, production change, PR merge, public game request or paid service.

Played the rendered local game directly through the in-app browser: all three introduction chapters, invitation/room creation, pair escape in configuration 1, trio replay/escape in configuration 2, and rotated trio escape in configuration 3. Answers came from the separate visible clue panels. Tested wrong feed/bridge, fixed cover, wrong code correction, real Relay delivery, optional hint, pause/resume, middle-player refresh, narrow layout and final contribution panels. A long interruption/backgrounded tabs paused the last run and cleared exit readiness; after return, the same three seats resumed, escaped and explicitly left. Manual tabs share a browser profile; automated integration uses independent contexts and real workerd transport.

| Confirmed finding                               | Severity / reproduction                                                                                                                       | Fix                                                                                                                      | Verification                                                                                                                                   |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Relay draft crosses room boundary               | **P2.** Type an unsent message, close Relay, leave, create another room and open Relay: the old draft appears ready to send to the new group. | Clear composer and invitation feedback on room/seat change. Keep drafts when closing/reopening dialogs in the same seat. | Reproduced by hand and a failing browser test; rebuilt UI manually repeated successfully; regression passes.                                   |
| Obsolete outage alert survives recovery         | **P2.** Exhaust eight offline retries, reconnect successfully: “Link established” appears alongside “Cannot reach this room.”                 | Clear obsolete errors on the first authenticated snapshot after connecting.                                              | Strengthened the existing real-offline test; failed before fix, passes after recovery and full escape.                                         |
| Ended duplicate tab falsely claims to reconnect | **P2.** Duplicate a session so the old tab is ended, then take the old context offline: it loses Return home and claims its place is held.    | Ignore offline events after terminal rejection/takeover; keep terminal errors global.                                    | Two independent contexts with the same local test session reproduce the failure; replacement remains online and old tab stays ended after fix. |

Verification: both TypeScript projects, **76/76 Vitest**, Vite build and **39/39 Playwright** pass (3.9 minutes, zero retries). The three targeted browser assertions all failed before the fixes. Build: `index-BJCO58Qv.js`; CSS/artwork unchanged. Fresh visual/axe/performance evidence is in `.tools/playthrough-evidence/`; historical submission captures are preserved. The expected deliberately aborted slow-upload diagnostic is not a product failure. **Hosted CI [40963188431](https://github.com/JaseelBadar/Timefold-Game/actions/runs/40963188431) PASS** for exact candidate `b512750e7e512f1c099ca190e30bc165f029350e`: formatting, both typechecks, all 76 unit tests, build and all 39 browser tests (4.3 minutes). The following evidence commit changes documentation only.

Separate real-time local acceptance: **1/1 PASS, 8.1 minutes**. Two independent browser contexts solved to the final door, with one player waiting there, and used ordinary runtime heartbeats without clock overrides. The authoritative expiry appeared after **480,370 ms**, disabled the final exit and preserved progress. Continue without timer cleared exit readiness; both players escaped with “Finished with extra time,” unanimously replayed, then explicitly left. Zero browser exceptions. Script/config and expiry/phone-ending captures: `.tools/timer-play.spec.ts`, `.tools/timer-play.config.ts`, `.tools/playthrough-evidence/timer-result.json`. This is local workerd evidence, not a deployed Cloudflare soak. The manual background-tab attempt exercised automatic pause/recovery instead of expiry; browser automation handles needed a reset after the interrupted turn, without changing game state.

This closes the three newly reproduced defects, not every possible defect. Real iPhone Safari/VoiceOver, unfamiliar pair/trio comprehension, distributed abuse and long cloud lifecycle behavior remain acceptance limits. The prior release gates below still apply.

---

# Independent adversarial final audit — 29 October 2026

**RELEASE NO-GO pending corrected-preview and human acceptance.** Branch: `codex/final-adversarial-audit`, isolated from clean evidence `6a0fe17` (game `b2c0c2d`). This section supersedes earlier release claims below. No production change, merge, public game request, paid service or submission occurred.

| Finding                                     | Severity / reproduction                                                                                                                                                                    | Fix                                                                                        | Verification                                                                                                                                                   |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Duplicate eras, potentially unwinnable trio | **P1 confirmed.** Remove 1986 from a trio, swap the surviving 2026/2066 pair or restart without 1986, then admit a third player. Both survivors became 1986; no 2066 could enter the code. | Normalize distinct occupied years before rotation/start.                                   | Two original failing cases; all three departure combinations for swap/restart pass. Real replacement trio completes.                                           |
| Slow join freezes a live room               | **P1 confirmed.** Send a partial JSON join body and stop uploading. DO concurrency gate waited on the stream, blocking gameplay and risking its 30-second reset.                           | Buffer/validate before DO routing; 2 KiB and five-second upload bounds.                    | Original unit regression failed; real slow HTTP stream no longer delays an authenticated action; deadline test passes.                                         |
| Oversized frames evade flood budget         | **P2 confirmed.** Send over 15 oversized/binary frames in a second; validation happened before counting.                                                                                   | Count frames before size/type rejection.                                                   | Original failing handler regression; both payload types close at 4003 on real sockets.                                                                         |
| Closing socket can evict its replacement    | **P2 confirmed in handler.** Queue auth on a replaced, closing socket; it reclaims the seat and closes the new socket.                                                                     | Ignore frames from non-open sockets, including after maintenance.                          | Original failing handler regression now passes. Real duplicate-session replacement also passes; hostile close-handshake timing is not reproduced at TCP level. |
| Long outage strands a returning player      | **P2 confirmed.** Exhaust eight retries, restore connectivity; no online/visibility recovery existed.                                                                                      | Retry retained session on network return/visibility; preserve terminal takeover rejection. | Real offline browser exhausts retries, reconnects the same ID and completes the game after explicit resume.                                                    |
| Unbounded HTTP room allocation/admission    | **P2 confirmed exposure; abuse not exercised in cloud.** Creation and valid-looking room probes had no ingress budget.                                                                     | Native edge limits: creation 30/minute; admission 120/minute per network/location.         | Denied decisions route zero DO requests; all local multiplayer tests and packaging pass. Approximate/distributed enforcement remains a limitation.             |
| Permanent leave described as waiting        | **P2 confirmed copy defect.** Active leave erased the token while the prompt implied return was possible.                                                                                  | Explain permanent leave, 90-second recovery and keeping the tab for return.                | Code review/typecheck; long-disconnect recovery separately exercised.                                                                                          |
| Stale release and provenance claims         | **P2 confirmed documentation defect.** README claimed an obsolete deployed build, past quota outage, SVG scenes and old typography.                                                        | Correct candidate/preview distinction, raster/font provenance, retention and handoff.      | Actual imports/assets/licenses inspected; official submission requirements independently rechecked.                                                            |

Local verification: **76/76 Vitest**, both TypeScript projects, Vite build, **36/36 real-workerd Playwright cases** (3.8 minutes, zero retries), plus the subsequently added native-limiter integration case (1/1), and Wrangler packaging dry-run pass. The new tests first reproduced five failures before fixes. Pair and trio each finish all three configurations with rotated roles; replacement trio, private projections, rejected/duplicate/concurrent actions, wrong codes, unanimous exit/replay, Relay, hints, refresh, long offline recovery, liveness/auth deadlines, reduced motion, Still Scene, 320px/touch/keyboard and automated accessibility are covered. Timer/24-hour expiry and hibernation reconstruction use virtual time with the real Room handlers, not a cloud soak. Existing multiplayer integration uses independent browser contexts and actual local transport.

Fresh desktop/mobile renders were visually inspected. Opening/lobby/puzzle/Relay/ending axe checks report no violations, with manual-review items still open. Spatial sample: 115 frames, p95 **16.7 ms**, maximum **16.8 ms**, no long tasks or idle animations; lighting/idle samples p95 at most **16.8 ms**. A separate 20-cycle guide lifecycle profile retained 215 DOM nodes and 193 listeners before/after forced GC; JS heap grew from 3,137,264 to 3,313,760 bytes. No physical GPU, thermal, Safari keyboard or sustained-session memory result is inferred. Fresh local evidence is retained in `.tools/final-audit-evidence/`; historical submission screenshots are preserved. `npm audit` reports **zero known vulnerabilities across 185 dependencies**, not proof of absence of vulnerabilities.

Hosted CI first run [40819911630](https://github.com/JaseelBadar/Timefold-Game/actions/runs/40819911630), SHA `1822267`: typechecks, 76 unit tests, build and formatting passed; 36/37 browser cases passed. The help test captured scroll 513 before an offscreen masthead interaction, then observed 0. Three targeted local repetitions passed. The test now explicitly brings the help trigger into view before capturing its starting viewport; its exact restoration, focus, room-state and Relay-draft assertions remain unchanged. This is a test precondition correction, not a claimed UI fix. **Follow-up hosted CI [40820688978](https://github.com/JaseelBadar/Timefold-Game/actions/runs/40820688978) PASS** for exact candidate `18ce67e07d15607d36699780178de2729670a841`: formatting, both TypeScript projects, **76/76 unit tests**, build and **37/37 browser tests** (4.0 minutes). The final evidence-only commit changes documentation; application code and tests remain identical to this verified candidate.

Harness limitations: the first local server attempt was denied by the sandbox; an empty optional base-URL environment variable then caused setup/navigation failures before game access. The corrected local command completed the full suite. Deliberately aborting the slow-upload test produced one expected local proxy network-loss diagnostic. npm advisory lookup initially failed sandbox DNS, then succeeded with network access. None is counted as a product pass or an unresolved product defect.

**Remaining gates:** (1) owner-authorized deployment of the audited SHA to the isolated preview with both new bindings, one bounded acceptance session and usage checks; (2) real iPhone Safari/VoiceOver including sleep and keyboard-open Relay; (3) unfamiliar pair/trio comprehension and contribution sign-off. See [handoff](submission/VERIFICATION-HANDOFF.md). No unresolved P1 from the reproduced cases remains in this branch, but the older public build still contains them. Distributed abuse, sustained authenticated write traffic, permanent allocation-marker growth, long cloud hibernation/rollout, real-device memory/GPU behavior and assistive-technology use remain unverified risks. Native limits are approximate [per location](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/); they are not a global account budget. Storage writes/alarms have [separate quotas](https://developers.cloudflare.com/durable-objects/platform/pricing/). Acceptance or contest success cannot be inferred from automation.

---

# FINAL approved spatial build — public acceptance, 29 October 2026

**GO for real-device/human acceptance; final launch remains NO-GO until the two human sign-offs in [RELEASE-ACCEPTANCE.md](submission/RELEASE-ACCEPTANCE.md).** No gameplay or visual implementation was modified during release engineering.

- Exact approved/deployed SHA: **`b2c0c2d776e4d7b9224124872451d01e65f1a183`**, `revision/spatial-presentation`. Verified [hosted CI 40789759459](https://github.com/JaseelBadar/Timefold-Game/actions/runs/40789759459) completed successfully for this exact SHA. Fresh local typechecks, **63/63 unit tests**, build and **30/30 real-workerd Playwright tests** pass, zero retries, one complete 3.0-minute browser run. Includes independent two/three-player contexts, opening/skip/focus, private clues, all stages, Relay, recovery/replay, reduced motion, persistent Still Scene, touch and 320px layouts.
- [Live preview](https://leave-the-light-on-test-timefold-game.jaseel-timefold.workers.dev/) / [immutable build](https://b58f3d4d-timefold-game.jaseel-timefold.workers.dev/). Deployment **`b58f3d4d-fb56-4b6e-8e4a-ba1696f4255d`**, number 7, **05:36:16 IST**. Same Preview `455ac0f1f38b4adf87416c7ad7e06e83`, Room namespace `0a3951b1c47f48a3827d7676aff9812e` and migration `v1`. Before/after parent Worker metadata matches exactly, including production `deployed_on: null`. Worker startup 4ms. Packaging dry-run passes.
- Trusted HTTPS health and immutable home pass; **all 17 public files match the tested local build byte for byte**. Includes all plates/fonts/licenses, `index-B3_SIFZ-.js` and `index-CPE8W0gx.css`. Existing approved artwork, opening, spatial effects, gameplay and Still Scene are preserved. Worker, shared rules, transport and configuration remain unchanged from the fallback; no per-frame socket protocol or runtime AI calls were added.
- **ONE public multiplayer smoke PASS**, zero retries, **05:39:10–05:39:32 IST**. One room, two completed games: pair escape, then replay with a third independent context and a complete trio escape in the next authored configuration. Verified opening chapters and remembered completion, fresh visitor skip, Still Scene persistence, reduced-motion phone, private projection isolation, all puzzle stages, light/aperture/door effects, Relay, wrong-code keyboard recovery, refresh/same-seat reconnect and explicit resume, swapped roles and shared endings. Every client explicitly left and returned to entry; contexts closed. No further public room or suite ran.
- Measured public consumption: **69 HTTP/resource requests** (3 membership + 66 document/static), **4 socket authentications/connections**, **35 outgoing frames** (4 auth, 27 actions, 1 heartbeat, 3 leaves). Zero failed responses, browser exceptions or external-origin requests. Separate 2.2-second idle observation: zero HTTP, actions or socket frames. Automatic bounds: 100 HTTP/resource requests, 80 frames, 150 seconds; none triggered. Delivery verification additionally used 19 HTTP requests and no room operations. Counts are transport observations, not billed equivalents.
- Quota check at 05:32:45 IST was after the **00:00 UTC / 05:30 IST daily reset**: no current-day usage rows; previous UTC day had 56 raw DO requests and 12 Worker requests, zero Worker errors. Initial post-smoke analytics at 05:39:43 IST were still ingesting (1 raw DO / 3 Worker / zero errors). Successful complete gameplay confirms quota availability. Reporting lag prevents treating early aggregates as the final bill; SQLite row/storage quotas and long-duration cloud behavior remain unverified. The event-deadline/runaway-alarm repair remains unchanged, with its local lifecycle/heartbeat regressions passing.
- Fresh spatial sampling: 115 measured frames, **p95 16.8ms**, worst 33.4ms, one interval over 25ms, no long tasks; animations settle at idle. These headless scheduling samples do not certify physical GPU presentation or real iPhone smoothness. Screenshots and automated accessibility checks remain evidence, not human-comprehension or assistive-technology sign-off.
- Submission materials corrected: `scripts/export-cover.mjs` now renders the approved diorama plates with local Alegreya/Barlow fonts, embedded offline in `submission/cover.html`; regenerated **1800×1200 PNG** visually inspected with decoded images and fonts. Description identifies the current diorama/spatial presentation and comfort options; obsolete SVG/Newsreader/Plex claims removed. The cover is explicitly described as a promotional composition, not an interface screenshot. Materials prepared only; no submission made.
- Custom rehearsal setup initially failed before room creation due local server lifetime/startup and a config working-directory issue. A later rehearsal exposed an ambiguous scene locator including opening/help artwork; the harness now scopes to the game panel. Final locally rehearsed pair/trio flow passed before the sole public attempt. No product bug was inferred and no failed public attempt was retried.

Local evidence: `.tools/spatial-smoke.mjs`, `.tools/spatial-acceptance-{local,public}/`, `.tools/spatial-preview-verification.json`, `.tools/preview-metadata-spatial-{before,after}.json`, `.tools/spatial-quota-observations.json`, and fresh `docs/design/evidence/spatial/`. Prior evidence and release candidates remain in Git history. Protected fallback refs, old deployments and named report stash are preserved. No production deployment, merge, paid service, new dependency or contest submission occurred.

Remaining steps: complete a real iPhone Safari/VoiceOver session (opening, keyboard, reduced motion, Still Scene, background/reconnect, pair/trio replay), observe unfamiliar players without coaching, record blockers and sign off. Physical Android/Firefox, sustained load, active-session rollout and a long cloud soak remain explicit residual risks. Do not infer final launch approval from automated passes alone.

---

# Complete diorama release preparation — 29 October 2026

**Engineering GO for the isolated preview; final-release NO-GO pending real-iPhone/Safari and fresh-player acceptance.** Exact checklist and sign-off fields: [submission/RELEASE-ACCEPTANCE.md](submission/RELEASE-ACCEPTANCE.md). Those human checks have not been run.

## Candidate, CI and delivery

- Integration base `dfc1b525f49395cfbbfb02efe3179aa1c2ebc81d`; verified/deployed candidate **`e6d956729cb66975a7937257f46462ed36a40627`**. Fixed the nine evidence JSON files identified by failed run `40662661013`, preserving every parsed evidence value. The integration test now formats generated JSON through the already installed Prettier dependency. No product code, dependencies, shared rules, Worker or infrastructure configuration changed in this release-preparation task.
- **Hosted CI PASS:** [run 40746012952](https://github.com/JaseelBadar/Timefold-Game/actions/runs/40746012952), push of that exact SHA. Both formatting and the complete gate passed. Local evidence regenerated afterward remains Prettier compliant.
- [Live isolated preview](https://leave-the-light-on-test-timefold-game.jaseel-timefold.workers.dev/), [immutable deployment](https://3b88723b-timefold-game.jaseel-timefold.workers.dev/). Deployment **`3b88723b-5200-4de2-82dd-847abd38a6ef`**, number 6, **29 October 2026, 00:06:15 IST**; full source SHA is the deployment tag. Existing Preview ID `455ac0f1f38b4adf87416c7ad7e06e83`, Room namespace `0a3951b1c47f48a3827d7676aff9812e` and migration `v1` are retained. Before/after parent Worker metadata is identical, including production `deployed_on: null`.
- Trusted HTTPS health/immutable homepage pass, health has `X-Robots-Tag: noindex`. **All 17 served files match the tested local build byte for byte**, including all six WebP plates, local fonts/licenses, JS and CSS. Entry assets: `index-C8d3sNZ-.js` / `index-F35l6dqG.css`. Worker packaging: 36.95 KiB / 10.18 KiB gzip; cloud startup 2ms.

## Independent local acceptance

- Both TypeScript checks, **63/63 unit tests**, production build and **24/24 Playwright tests pass**, zero retries, one complete **2.4-minute** browser run. Real local workerd/Durable Objects and independent contexts; no mocked multiplayer transport.
- Two/three-player completion and role-swapping replay; all three eras and puzzle stages; private clues and inherited two-player clues; Relay, wrong-code keyboard recovery, focus, hints, untimed mode, 320/390px controls, refresh/offline recovery and explicit resume. Real-socket tests cover unauthenticated/forged/replayed/concurrent actions and runtime heartbeat deadlines. Virtual-day lifecycle tests preserve bounded won/empty/abandoned-room alarms and unchanged-state storage behavior.
- Fresh integration captures cover onboarding, lobby and every stage/ending in 1986/2026/2066. Seven axe WCAG 2/2.1 A/AA scans report **zero violations**, with 1–3 items per scan requiring human review. Visually inspected desktop 1986 Wall, phone 2066 Sequence and 2026 ending, then actual public phone light/ending. Automated scans do not certify assistive-technology usability.
- Fresh idle desktop/phone p95 frame intervals **16.7ms**, three real power-arrival samples worst p95 **16.8ms**, **zero intervals over 25ms**, and zero HTTP requests during the idle samples. Headless Chromium/rAF scheduling is not physical-phone GPU presentation; these are short samples, not load/soak evidence. All transitions in the bounded smoke settle.

## ONE bounded public multiplayer smoke

**PASS, one attempt, zero retries**, **00:07:41–00:08:00 IST**. One room, two independent Chromium contexts (1440px desktop and 390px touch/mobile emulation). Verified creation/join, ready/start, private view, synchronized stages, refresh/same-seat reconnect and explicit resume, Relay, light arrival, all puzzles, wrong-code keyboard recovery, three-era open-door escape, unanimous replay/role swap and no overflow. Both clients explicitly left, returned to entry and closed. No additional public room or public regression suite ran. The richer smoke was rehearsed locally; the short startup-only repository smoke was not additionally run.

Measured transport: **36 HTTP/resource requests** (2 membership API + 34 document/static), **3 socket connections/authentications**, **21 outgoing frames** (3 auth, 15 actions, 1 heartbeat, 2 leaves), **zero failed HTTP responses, browser exceptions or external-origin requests**. A separate 2.2-second idle observation recorded **zero HTTP requests, actions or socket frames**. Automatic stop budgets were 100 HTTP/resource requests, 80 socket frames and 150 seconds; none triggered. Asset verification added 19 HTTP requests and no room operations. These counts are transport observations, not billing equivalents.

## Quota and preserved fallbacks

At **00:02:42 IST**, authenticated account-wide analytics for the current UTC day (28 October; midnight India does not reset the UTC quota) showed **28 raw Durable Object requests**, **6 Worker requests, 0 errors**. The earlier runaway-alarm fix remains byte-identical to `229c86a` in `worker/`, `shared/`, `src/useRoom.ts` and `wrangler.jsonc`; alarms select real deadlines and canonical heartbeats use runtime auto-response. The very low full-day request volume is consistent with the repair. No per-frame transport or runtime AI call exists in the integrated scene. See [request accounting](docs/REQUEST_BUDGET.md) and [Cloudflare analytics semantics](https://developers.cloudflare.com/durable-objects/observability/metrics-and-analytics/).

Immediate post-smoke analytics were delayed (28 raw DO / 7 Worker / 0 errors). At **00:09:40 IST**, roughly 100 seconds after smoke cleanup, the account reported **28 raw DO / 12 Worker / 0 errors**: six additional Worker invocations, consistent with health, membership and upgrades; DO ingestion had not yet advanced. Do not interpret that unchanged DO aggregate as zero smoke activity. Successful room writes and complete gameplay show no quota block; observed traffic is bounded with no immediate anomaly. Analytics are not exact enforcement/billing counters; exact post-smoke DO totals, SQLite rows/storage and prolonged cloud lifecycle remain unverified. No quota increase or paid plan was purchased. Machine-readable observations, public request counts and all served-file hashes: [release evidence](docs/design/evidence/release-acceptance.json).

The supplied fallback commit `229c86aaf17a33d0aef2f9307724b28a22adf418`, existing local `work/leave-the-light-on` ref at `a748a73742b4b5c5123abd19f2101c09ef144b7b`, all prior preview deployments and named pre-integration report stash are preserved. No production deployment, PR merge or contest submission occurred. Updated screenshots/measurements are a fresh run; prior evidence values remain in Git history. Local ignored metadata, asset hashes, bounded-smoke source/results and quota responses use `.tools/diorama-*` and `.tools/preview-metadata-diorama-*`; no session tokens are included. This task's local gate, rehearsal, deployment and public smoke had no failed attempts.

Remaining release blockers are the two unsigned human acceptance gates; any reproducible core-game, privacy, recovery, mobile-control or quota defect found there also blocks promotion. Physical Android/Firefox, hardware GPU timing, sustained load, long cloud soak and active-session rollout are explicit residual risks.

---

# Creative refinement verification, 27 October 2026

Based on remote PR head a748a73742b4b5c5123abd19f2101c09ef144b7b, including the quota repair. Added finite current/lamplight reveal and a three-era open-door ending. Existing handoffs, feedback, focus recovery, named receipts and contributions were already implemented and preserved. No Worker, protocol, puzzle or infrastructure change.

Local gate passed before workspace reset: both typechecks, 63 unit tests, production build, all 23 real local Worker/browser tests (2.2 minutes), zero retries. Ending assertions cover three lit, open-door illustrations in pair/trio mobile flows. Reviewed actual desktop gameplay and 320px ending screenshots, plus the 1800 × 1200 cover. The reset restored an old snapshot before commit; changes were reconstructed from recorded edits, and the reconstructed final candidate passed a fresh complete run: both typechecks, 63 unit tests, build and 23 browser/integration tests in 2.0 minutes, zero retries. Formatting also passed.

The initial local attempt was stopped after failures revealed that old generated index.html/assets were being served. Moving the stale dist directory aside and running the entire clean gate resolved this. Failed/interrupted attempt is not counted as passing. Workspace-only Chromium and network-interface preload were required, as documented in earlier reports; hosted CI uses the normal browser installation.

No Cloudflare requests, public multiplayer tests, deployment, purchase, merge or submission were performed. Public verification remains blocked by the reported daily quota until October 28 00:00 UTC / 05:30 India. Exact bounded steps: submission/VERIFICATION-HANDOFF.md. Human comprehension, enjoyment, voluntary replay, physical devices and assistive technology remain unverified. These refinements are design judgments, not evidence of a higher competition score.

---

# Playable game verification

## Release-blocking request-budget repair, 27 October 2026

The five-second non-lobby alarm loop and 30-second lobby polling are removed. See [request accounting and current Cloudflare sources](docs/REQUEST_BUDGET.md) for all request sources, separate SQLite limits, normal-game estimates and idle bounds. Both architecture and changelog describe the new deadlines and runtime heartbeat behavior. No dependency, Durable Object class/binding, migration, free-plan allowance or product rule was removed.

### Local evidence

- Frontend and Worker TypeScript checks: PASS.
- Vitest: **63/63 PASS** in three files. Includes 27 new cases/parameterized cases for actual event selection, all active stages, won/empty/abandoned virtual days, exact auth/lobby/game/room expiry, recovered socket auto-response timestamps, no-op storage counts, duplicate alarm/action delivery, missed liveness and delayed pause, expired-seat rejection, disconnect/reconnect/same seat/explicit resume, bounded eight-minute watchdogs and a real win removing its earlier timer alarm. Room unit tests run the actual handlers with a virtual clock and counted platform/storage fixtures. This is separate from real transport coverage.
- Full local `scripts/check.mjs`: PASS, **23/23 Playwright tests** in one complete **2.0-minute** run, zero failures and zero retries. That complete run included the first 62 unit cases; the final added win/last-close regression then passed with all 63 unit cases. Application code did not change between those checks.
- Real local Wrangler/workerd and independent browser contexts completed two/three-player games, replay, privacy, forged/replayed/concurrent actions, refresh/offline recovery, mobile and keyboard regressions. New real-socket tests passed: automatic pongs preserve a healthy peer while a silent peer closes at 45 seconds and pauses progress; same-seat reconnection requires explicit resume; automatic pongs cannot extend the ten-second unauthenticated deadline.
- Formatting: PASS repository-wide. Initial Windows checkout CRLF formatting warnings were normalized locally; these introduce no unrelated semantic changes.
- Preview packaging dry run: PASS, **36.95 KiB Worker / 10.18 KiB gzip**, existing Room/Assets bindings, 18 asset files read. Final packaging will be checked again before the authorized preview update.
- Public test discovery with `TIMEFOLD_BASE_URL`: **exactly one test**, `public-smoke.spec.ts`; full local discovery: **23 tests**. No comprehensive public suite was run for this repair.

### Failed development attempts and limits

Two early local runners stalled during server readiness because this Windows host's HTTP proxy intercepted localhost. They were stopped by their verified process IDs; direct localhost health returned 200. The completed gate used `NO_PROXY=127.0.0.1,localhost`. The first completed browser run passed 21 cases and failed two obsolete assumptions that an exact ping/pong was an application-processing barrier. Runtime auto-response may overtake application work. Those tests now deliberately send noncanonical ping JSON through the supported compatibility handler for barriers, retaining their authority/unchanged-state/duplicate assertions. The subsequent entire suite passed. New canonical-heartbeat tests still exercise the runtime fast path.

The current Workers type version installed is `5.20261025.1`; relevant hibernation APIs were checked against its declarations and current official docs. A latest-version npm check could not resolve the registry inside the sandbox, so no claim of a new package installation is made. Public browser testing may remain blocked by the account's already-exhausted allowance until **28 October 2026, 00:00 UTC / 05:30 India time**. Deploying fixed code does not reset usage. Simulated 24-hour tests are not a cloud soak. Account-wide attribution, actual cloud hibernation, active-session deployment rollover, physical devices/separate networks and sustained load remain unverified.

### Commit, CI and preview

Application fix committed and pushed as **`3d80ec4360ca7a29cbea15795484483fa34a788d`** to draft PR #1. Both hosted runs for that exact commit passed: [pull-request CI](https://github.com/JaseelBadar/Timefold-Game/actions/runs/40455246536) and [push CI](https://github.com/JaseelBadar/Timefold-Game/actions/runs/40455241415). The PR job confirms formatting and the complete local gate on GitHub's Linux runner.

The SAME isolated Preview was successfully updated using official `wrangler preview --name leave-the-light-on-test --ignore-base-config --tag 3d80ec4`, after a final passing dry run. Deployment **`4df51bc5-8177-49d8-ae61-9a2b05754fb4`**, immutable [deployment URL](https://4df51bc5-timefold-game.jaseel-timefold.workers.dev/), named [preview URL](https://leave-the-light-on-test-timefold-game.jaseel-timefold.workers.dev/). Live before/after metadata confirms unchanged Preview ID `455ac0f1f38b4adf87416c7ad7e06e83`, Room namespace `0a3951b1c47f48a3827d7676aff9812e` and migration `v1`. Parent Worker metadata is identical, including production `deployed_on: null`.

Public homepage, immutable homepage and `/api/health` returned 200 with normal trusted TLS validation; health includes `X-Robots-Tag: noindex`. All **16 publicly served build files match the tested local build byte for byte**. This verifies delivery, not restored Durable Object availability.

The bounded public smoke was attempted **once, zero retries**. It failed before a room was created: the actual UI alert was **“Exceeded allowed volume of requests in Durable Objects free tier.”** The test waited for connection for 30 seconds, then closed both independent contexts. No further public room attempts were made. Multiplayer verification on the new cloud deployment remains **BLOCKED by the existing quota until reset**, not passed. No comprehensive public suite was run. Local comprehensive multiplayer and exact-commit CI are passing.

Ignored evidence: `.tools/preview-metadata-quota-{before,after}.json`, `.tools/quota-preview-verification.json`, `.tools/quota-preview-dry-run/` and `.tools/quota-public-smoke-results/` (including the actual quota alert in `error-context.md`). No bearer credentials are committed or logged. No merge, purchase, quota increase, production deployment or automatic deployment was performed. Documentation follow-up commits contain these results; the preview intentionally serves the verified application commit above.

## Independent audit remediation, 27 October 2026

The five reported defects are fixed in this revision: sequence errors are local to the input and announced; Relay remains reachable while scrolling; focus survives waiting/error states and has a named destination after station replacement; mobile sentence spacing and the two-player self-directed instruction are corrected; protocol ordering is tested explicitly with no retries. Named handoffs, persisted puzzle-action consequences and server-recorded ending contributions strengthen cooperation without new mechanics.

### Fresh local gate

- Both frontend/shared/test and Worker TypeScript checks: PASS.
- Vitest: **36/36 passed**, two files, 196 ms.
- Production build: PASS; JS 258.26 kB / 80.88 kB gzip; CSS 20.03 kB / 5.15 kB gzip.
- Playwright against the real local Worker and Durable Object: **21/21 passed in one complete run, 58.5 s, zero retries**.
- Formatting: PASS with `prettier --check . --end-of-line auto` (existing Windows CRLF checkout).
- Preview deployment dry run: PASS; 34.37 KiB Worker / 9.62 KiB gzip; existing Room and Assets bindings, 18 asset files read.
- Independent Chromium contexts completed two- and three-player games and replay. Four added full gameplay cases cover both party sizes at 320/390px, keyboard submission, actual waiting-state focus, malformed and server-rejected sequences with retained input, visible inline alerts, Relay unread arrival while scrolled, modal keyboard navigation, Escape/focus/scroll return and unread counts after replay. Existing 320/390/844px grid hit-target and overflow checks remain.
- Four deterministic raw WebSocket cases force feed-first/bridge-first orders and forged rejection at Power/Wall. Each verifies unchanged authoritative state, unconsumed sequence and later successful reuse. The separate concurrent case validates only the two legitimate rejection reasons, correct final controls and sequence reuse. No retries or mocked transports are used.
- Unit coverage verifies real contribution credit, no credit for rejected/unsuccessful actions, private mismatch receipts without storing submitted input, replay reset and old stored records without the new optional fields.
- Actual local screenshots inspected: desktop Power, phone Power/Wall, 320px two-player mismatch, 390px three-player mismatch and 320px three-player ending. The sequence input and result are together in the viewport; the sticky communication row leaves puzzle cells reachable. Original room art, era surfaces and typography remain.

### Failures found and corrected during implementation

The first sandboxed browser run could not start Wrangler's loopback inspector (EACCES); the authorized local execution passed. The first expanded gate found keyboard test setup pressing Enter during the existing cooldown; tests now await enabled state. Further checks exposed sticky-button focus scrolling caused by a page-wide scroll offset and inline results falling just below the viewport. The offset now applies to puzzle controls and the complete sequence form scrolls into view with breathing room. Relay records/restores scroll, and tests preserve focus on surviving controls. A draft unit assertion also matched the digits in 480000 rather than a stored input string; it now checks the quoted input. The final clean gate above follows these corrections; earlier failed runs are not counted as passes.

### Public deployment and verification

- Application commit: `a4ca7b4a6a661985c2fb4d43ca2e5b0c468694a5`, published to the existing PR #1 branch. The GitHub tree matched the staged local tree exactly; the resulting commit was hash-verified before importing it locally. No force-push or history replacement occurred.
- Same public URL: https://leave-the-light-on-test-timefold-game.jaseel-timefold.workers.dev/
- Immutable deployment: https://e20deaff-timefold-game.jaseel-timefold.workers.dev/
- Deployment ID: `e20deaff-e070-4d8f-932d-4b2169a163c3`, number 3, tag `a4ca7b4`; deployed **27 October 2026, 10:20:47 IST**.
- Preview ID `455ac0f1f38b4adf87416c7ad7e06e83`, isolated Room namespace `0a3951b1c47f48a3827d7676aff9812e` and migration `v1` were retained. Before/after parent Worker metadata is identical, including `deployed_on: null`.
- Official Wrangler Preview updated the named preview. The first attempt failed with Cloudflare HTTP 500/code 10013 at the asset-upload session before publication; the second attempt succeeded. This deployment retry is separate from the browser suite, which used **zero test retries**.
- Trusted HTTPS health and immutable homepage returned 200. Health returned `{"ok":true}` and `X-Robots-Tag: noindex`. All **16 publicly served files matched the tested local build byte for byte**, including fonts, licenses, JS, CSS and favicon.
- Full public Playwright suite: **21/21 passed in one complete run, 3.4 minutes, zero failures and zero retries**. The exact repository tests ran with TIMEFOLD_BASE_URL against real public HTTPS/WSS; no copied/altered assertions, mocked transport, fabricated state or TLS bypass. Independent browser contexts completed both party sizes and role-swapping replay; all four new 320/390px gameplay checks and all four deterministic ordering/rejection cases passed publicly.
- Public screenshots visually inspected: desktop Power, phone landing/Wall, 320px two-player mismatch, 390px three-player mismatch and three-player ending. Inline errors are readable beside retained input, the communication row remains reachable and the ending names the actual feed/cover, bridge/lens and sequence contributions.
- Evidence retained under ignored `.tools/audit-local-results/`, `.tools/audit-public-results/`, `.tools/audit-public-run.log`, `.tools/audit-public-build-verification.json` and `.tools/preview-metadata-audit-{before,after}.json`. Authenticated traces are disabled. No session tokens were committed, exposed in snapshots or placed in URLs.
- GitHub-hosted CI for this code commit is still in progress at report time: [run 40451804058](https://github.com/JaseelBadar/Timefold-Game/actions/runs/40451804058). Its dependency install passed; Chromium installation was still running at the latest check. This is not claimed as a hosted CI pass.

Previous deployment records below are historical and are superseded by this verification. PR #1 stays a draft and unmerged. No production deployment, automatic deployment, paid integration or competition submission was performed.

**Remaining release gates:** physical phones and separate networks; Safari/Firefox; screen-reader interaction with actual assistive technology; fresh human pairs/trios for comprehension, pacing and enjoyment; cloud hibernation/wake and active-session rollout; long-duration expiry and sustained load. DOM live-region semantics and keyboard automation do not establish screen-reader or human-playtest quality. No competition submission or merge is authorized by this work.

## Historical Windows preview redeployment, 27 October 2026

At that earlier redeployment, the same public Preview served PR #1 head **`d2ee0bb36c190e1eb111481e5b13cabdcbdcc81c`**, including mobile Relay fix **`94d5d2a810adb7ba3be40390e4061e5b6e4eb572`**. The remote PR head was checked again after deployment and remained `d2ee0bb`. No application or test source was changed during this deployment task.

- Public URL: https://leave-the-light-on-test-timefold-game.jaseel-timefold.workers.dev/
- Immutable URL: https://06771e0f-timefold-game.jaseel-timefold.workers.dev/
- Deployment ID: `06771e0f-c63c-4091-a38c-10f5c844e433`, number 2, tag `d2ee0bb`.
- Deployment time: **27 October 2026, 05:19:48 IST**.
- Existing Preview ID `455ac0f1f38b4adf87416c7ad7e06e83` and Room namespace `0a3951b1c47f48a3827d7676aff9812e` were retained; migration remains `v1`.
- Parent Worker metadata was identical before and after deployment, including `deployed_on: null`. No production release, purchase, merge, push or automatic deployment was performed.

### Fresh automated and public results

| Check                                       | Actual result                                                                                                                                                                                                                                                                                                      |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Locked dependency install                   | PASS, repository-local npm `ci`; no dependency changes                                                                                                                                                                                                                                                             |
| Frontend/shared/tests and Worker TypeScript | PASS, both checks, no diagnostics                                                                                                                                                                                                                                                                                  |
| Vitest                                      | **33/33 passed**, 2 files, 266 ms                                                                                                                                                                                                                                                                                  |
| Vite production build                       | PASS; JS 253.99 kB / 79.58 kB gzip; CSS 18.35 kB / 4.78 kB gzip                                                                                                                                                                                                                                                    |
| Local Playwright against real Worker/DO     | **13/13 passed**, one complete run, 36.4 s                                                                                                                                                                                                                                                                         |
| Formatting                                  | Default check flagged Windows checkout CRLF endings in 23 files (`core.autocrlf=true`); `prettier --check . --end-of-line auto` passed. No formatting/source rewrite was made.                                                                                                                                     |
| Deployment package dry run                  | PASS; 32.15 KiB Worker / 9.04 KiB gzip, 18 files read, Room and Assets bindings                                                                                                                                                                                                                                    |
| Public HTTPS and build identity             | Homepage, immutable homepage and health returned 200 using normal trusted TLS verification; health was `{"ok":true}` with `X-Robots-Tag: noindex`. All **16 publicly served files matched the local build byte for byte**, including JS, CSS, fonts, licenses and favicon.                                         |
| Public multiplayer/protocol suite           | **12 passed, 1 failed on the first complete run** (1.9 min). The unchanged final case passed when rerun alone (2.7 s; runner 3.1 s). All 13 scenarios therefore passed across runs, with the assertion flake described below; this is not a claim of a clean 13/13 public run.                                     |
| Public phone/layout                         | PASS at **320/390/844 px**: every wall-cell center remained reachable, Relay stayed above the grid, no horizontal overflow, composer focus and Escape/focus return worked. Desktop Power and phone Wall screenshots were visually reviewed. A separate retained-screenshot run also passed (9.7 s; runner 10.2 s). |
| Git whitespace                              | PASS after documentation updates                                                                                                                                                                                                                                                                                   |

The public suite used copies of the checked-out integration tests in ignored `.tools/public-tests/`. Only the HTTPS/WSS target, removal of the local server, larger public-network timeouts and output configuration changed. Independent Chromium contexts completed two- and three-player games and unanimous role-swapping replay. Private clues, text-only relay, wrong inputs, late join, refresh/offline recovery, untimed play, keyboard/reduced motion, capacity, duplicate sequences, forged sessions and HTTP validation ran against the actual public Worker and Durable Object. No mocked transport, insecure TLS override or fabricated room state was used. Public traces were disabled to avoid persisting authenticated request payloads.

### Historical public test assertion flake — resolved by the audit revision above

`tests/e2e/protocol.spec.ts` sends valid feed/bridge actions and a forged feed action concurrently over three independent sockets, then requires the forged rejection message to contain `1986`. Across sockets the arrival order is unspecified. If valid actions first advance the room to Wall, the server correctly rejects the forged action with `This station is not available now.` instead of `Only 1986 can use this control.` The original first run timed out on that message assertion; valid state had already reached Wall with feed C. The unchanged test passed on retry.

Three additional diagnostic public runs accepted either legitimate rejection message while retaining privacy, duplicate-suppression and authoritative-state assertions and checking that the rejected player's acknowledged sequence stayed at 1. **All three passed** (9.7 s total); one observed the stage rejection and two observed the role rejection. This demonstrates the ordering-dependent test expectation and rejection without mutation or sequence consumption. The repository test was left unchanged so this remains a concrete test-maintenance follow-up, not a silently weakened passing gate. No application defect was demonstrated by these runs.

### Local access, evidence and limits

Official local Windows Wrangler 4.152.0 browser OAuth succeeded with `account:read`, `user:read`, `workers_scripts:write` and the automatic refresh scope. The browser needed its authorization page reopened once. The previous Work environment restriction was not repeated. Wrangler credentials remain under ignored `.wrangler/config`; no bearer credentials were printed or committed. Wrangler warns that unrelated default scopes are absent; the narrow scopes successfully read metadata and updated the authorized Preview.

The clean local repository initially pointed to main `34977a1`; shell fetch could not authenticate to GitHub. The authenticated GitHub connector supplied the six exact remote commits, trees and missing blobs. All 69 imported objects were hash-verified before writing Git metadata, and the real remote branch was checked out with complete ancestry. Main and existing history were preserved. The ignored overlay reconstructs the documented `previews.durable_objects.bindings`; before/after API reads confirm the same isolated namespace. Only `wrangler preview --name leave-the-light-on-test --ignore-base-config --tag d2ee0bb` published anything; `deploy` was used only with `--dry-run`.

Ignored reproducibility/evidence files include `.tools/wrangler.preview.json`, `.tools/preview-metadata-before.json`, `.tools/preview-metadata-after.json`, `.tools/public-build-verification.json`, `.tools/playwright.public.config.ts`, `.tools/public-render-results/` and `.tools/.tools/diagnostic-results.json`. Screenshot evidence is retained in `.tools/public-render-results/`. GitHub PR #1 remains a draft and unmerged. This report and `docs/STATUS.md` were updated locally after deploying the exact remote commit; documentation was not pushed.

**Still unverified:** physical devices, separate real networks, Safari/Firefox, screen readers, human comprehension/pacing/enjoyment, cloud hibernation/wake and active-session deployment rollover, long-duration expiry, sustained load and billing-plan reads. Namespace continuity does not establish active-session rollover behavior. The earlier mobile Relay overlap is now fixed and verified in the live Preview at the tested emulated widths.

## UI refinement, 27 October 2026

Moved Relay into the room toolbar so it cannot cover puzzle cells. The dialog focuses the composer, supports Escape/focus return, announces messages through a labelled log, and allows drafting during pending actions or reconnection. Long names wrap and the chat input can shrink on narrow screens. Puzzle rules and server behavior are unchanged.

Verification: both TypeScript checks, 33 unit tests, production build, all 13 browser tests (36.0 s), and deployment dry run passed. The rendered-screen case now checks every wall-cell hit target at 320/390/844 px, launcher/grid separation, dialog focus and Escape return. Desktop Power and phone Wall screenshots were visually inspected. A first regression run caught a disabled-composer focus failure; enabling local drafting resolved it, and the complete gate then passed. Public redeployment verification follows in the handoff.

The historical public verification below concerns the previous `470b9b8a9771aac5d652a1a91488c605480876bc` deployment. The latest Windows redeployment and its results are recorded above.

Verified on **26 October 2026** in the ChatGPT Work Linux workspace, branch `work/leave-the-light-on`, based on `34977a1`. This report covers the full game. The [Phase 1 report](https://github.com/JaseelBadar/Timefold-Game/blob/34977a14e55f443dc3a7269e33d03a1d5ccd59af/TEST_REPORT.md) remains in history.

## Public preview verification (26-27 October)

- Public URL: https://leave-the-light-on-test-timefold-game.jaseel-timefold.workers.dev/
- Immutable deployment URL: https://bf5b49d9-timefold-game.jaseel-timefold.workers.dev/
- Application commit: `470b9b8a9771aac5d652a1a91488c605480876bc`.
- Deployment: `bf5b49d9-41a6-4f5f-8dd4-db12fe7b0532`; isolated SQLite namespace: `0a3951b1c47f48a3827d7676aff9812e`.

**All 13 public scenarios passed across resumed runs, not one uninterrupted run.** The first completed batch passed cases 1-3 (two-player escape/replay 37.5 s, three-player escape/replay 48.5 s, private clues/relay/wrong inputs/late join/mobile completion 44.8 s). After workspace interruptions, the remaining 10 cases passed in 6.6 minutes with process exit 0 and no failed cases in that completed batch. A separate initial two-player public smoke also passed in 38.8 s including runner startup. These timings measure scripted automation and network overhead, not fresh-player completion time.

| Public check                | Evidence/result                                                                                                                                                                   |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| HTTPS availability          | Homepage and `/api/health` returned 200; health was `{"ok":true}` and included `X-Robots-Tag: noindex`                                                                            |
| Artifact identity           | Retrieved homepage, JS and CSS matched the tested local build byte for byte                                                                                                       |
| Independent players         | Separate browser contexts completed two- and three-player escapes and unanimous replay                                                                                            |
| Privacy and authority       | Per-role clues, forged sessions/actions, simultaneous valid/invalid actions, duplicate suppression, capacity races and HTTP validation passed against real public HTTP/WebSockets |
| Recovery                    | Refresh and explicit offline/reconnect preserved identity, role and controls; explicit continuation passed (59.5 s test)                                                          |
| Accessibility/mobile        | Untimed play, hints, keyboard and 320 px reduced-motion completion passed; viewport emulation is not physical-device testing                                                      |
| Rendering                   | Desktop/phone screenshot and overflow/browser-error checks passed; public desktop Power and phone Wall renders were visually reviewed                                             |
| Independent browser surface | The public landing also loaded and rendered in the separate cloud-browser tool                                                                                                    |

The test source was copied from the approved commit to a scratch runner. Only the target URL, local-server removal, public-network timeouts, and environment-specific proxy/browser configuration changed. The protocol test base URL was changed from loopback to the same public HTTPS origin. No transport mocks or fabricated state were used. Raw protocol connections used WSS to the actual preview. Public fixtures created isolated test rooms in the preview namespace.

Initial attempts failed before reaching gameplay due to missing proxy configuration and Chromium distrust of the workspace proxy certificate. Chromium was configured with the installed workspace CA public-key pins; the public HTTPS curl checks used normal certificate verification. A later run passed three scenarios, then encountered `ERR_TUNNEL_CONNECTION_FAILED`; the process reported that network approval was cancelled. An escalation request was rejected because this environment disables sandbox escalation. Resuming through the ordinary permitted execution environment succeeded for all ten remaining scenarios. These failures and interruptions are not counted as passing runs or attributed to a demonstrated application defect.

Before publication, the local check command exited 0, unit output showed 33 passes and Playwright's last-run file reported passed; the captured terminal log ended after case 12, so it is not used as standalone proof of a fresh complete 13-case log. The earlier complete local 13-case run and [CI for the exact approved commit](https://github.com/JaseelBadar/Timefold-Game/actions/runs/40261792162) provide that baseline evidence. The deployment overlay dry run passed: 32.23 KiB Worker / 9.05 KiB gzip, 18 asset files, Room and Assets bindings.

**Historical visual follow-up, now resolved:** the old floating Relay button overlapped the lower wall grid at some phone scroll positions. The latest Windows redeployment includes `94d5d2a` and verifies the toolbar layout publicly, as recorded above.

Official Wrangler device OAuth resolved the connector's authorization loop. The preview's namespace and migration were returned in Cloudflare deployment metadata. No purchase, subscription upgrade, PR merge, automatic deployment, or production deployment was performed. The token cannot read billing subscriptions (403), so no independent billing-plan confirmation is claimed. Physical devices, separate real networks, Safari/Firefox, assistive technology, human enjoyment/comprehension, cloud restart/rollover, and sustained load remain unverified.

## Local and CI baseline results (26 October)

| Check                                       | Result                                                                                               |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Frontend/shared/tests and Worker TypeScript | PASS, no diagnostics                                                                                 |
| Vitest                                      | **33/33 passed**, 2 files, 215 ms                                                                    |
| Production client build                     | PASS; JS 253.79 kB / 79.53 kB gzip; CSS 18.30 kB / 4.81 kB gzip                                      |
| Playwright using actual local Worker/DO     | **13/13 passed**, 39.3 seconds                                                                       |
| Desktop and phone renders                   | Reviewed landing, lobby and puzzle screens; phone clue order improved; no overflow in tested layouts |
| Wrangler deployment dry run                 | PASS; 32.13 KiB Worker / 9.03 KiB gzip, 20 asset files, Room and Assets bindings                     |

The successful full gate ran after the mobile ending heading fix. It includes both TypeScript checks, Vitest, build, and all browser tests. Prettier and Git whitespace checks also passed before commit.

**GitHub-hosted CI passed for implementation commit `81c053e95e6aa1e77dce3d4d95fa0234a190e488`.** The [successful Ubuntu verification run](https://github.com/JaseelBadar/Timefold-Game/actions/runs/40261542903) installed clean dependencies and the normal Playwright-managed Chromium, checked formatting, then ran both TypeScript checks, all 33 unit tests, the production build, and all 13 browser tests. The workspace-only browser/network overrides were not used. [Draft PR #1](https://github.com/JaseelBadar/Timefold-Game/pull/1) contains the reviewable implementation; its tree was checked against all 43 expected file blobs and modes, including preserved baseline files.

## Environment and reproducibility

- Node.js 24.22.1, npm 11.9.0, Wrangler 4.152.0, Vitest 5.0.5, Playwright 1.64.1. Versions are locked in `package-lock.json`.
- Integration uses real loopback HTTP and WebSockets, local workerd/Miniflare, SQLite Durable Objects and independent browser storage. No mocked multiplayer transport or substituted room state.
- The standard Playwright browser download failed here with an invalid/empty ZIP. Local verification used Chromium 153.0.8010.0 from an independently installed `@sparticuz/chromium` package through optional `TIMEFOLD_CHROMIUM_PATH`. That browser package is outside the repository and is not a project dependency. CI still installs ordinary Playwright-managed Chromium.
- This container throws `ERR_SYSTEM_ERROR` when Node enumerates network interfaces. A scratch-only preload returns an empty list for that specific error. Loopback sockets and the actual Worker remain in use. Normal CI does not include this workaround.

Normal reproduction:

```sh
npm ci
npx playwright install --with-deps chromium
npm run format:check
npm run check
npx wrangler deploy --dry-run
```

The local gate used `NODE_OPTIONS=--require /workspace/scratch/c3cb474354f4/qa/local-network.cjs` and `TIMEFOLD_CHROMIUM_PATH=/workspace/scratch/c3cb474354f4/qa/browser-runtime/chromium` as environment overrides for `npm run check`.

The final run logged cosmetic color/proxy warnings and a local SQLite overdue-alarm warning from persisted development state. Tests passed; this is not evidence of production alarm correctness. No account credential was needed for local tests or the dry run.

## Automated coverage

**33 unit cases:** the original 15 room/session cases plus 18 gameplay cases. Gameplay checks cover a unique wall intersection for every configuration, contribution from every map, all three solutions with both player counts, role-swapping replay, stale-run rejection, invalid/early/wrong-role actions, per-role privacy, duplicates, authoritative deadline boundaries, continuation without lost progress, win preservation, pause/reconnect, retained active seats, shared exit, late joins, unanimous restart, and serialized-state recovery.

**13 integration cases:**

1. Two independent browsers finish all puzzles, exit together, and unanimously replay.
2. Three independent browsers finish and replay.
3. Private clues, text-only relay, wrong inputs, late-join rejection, and mobile completion at 320/390/844 px widths.
4. Refresh and explicit network-offline recovery preserve identity, role and controls; resume is explicit.
5. Untimed play, deliberate hint reveal, keyboard controls, and 320 px reduced-motion completion.
6. Invalid code, duplicate name, and room isolation.
7. Desktop/phone screenshots, overflow checks, and browser error capture.
8. Real WebSocket duplicate suppression and concurrent independent signals.
9. Unauthenticated/forged sessions receive no snapshot.
10. Replacement socket closes the old connection without duplicating membership.
11. Concurrent joins preserve capacity; repeated joins remain idempotent.
12. HTTP origin/body/token/route validation.
13. Real gameplay protocol projects private clues, handles simultaneous permitted and forged actions, suppresses duplicates, and excludes solution/config/token fields.

Scripted correctness checks are not human evidence of enjoyment, comprehension, or replay demand.

## Failures found and resolved

- Phone styling hid the ending heading with the redundant puzzle heading. The final-state heading is now visible; both failing phone completion tests pass.
- Early assertions assumed immediate local checkbox state although readiness is server-authoritative. Tests now wait for acknowledged state and enabled keyboard controls.
- A wrong-input test accidentally solved Power before changing its old control. It now keeps an incorrect bridge active until the intended completion step.
- Visual review found that the phone team roster delayed the clue. The compact room scene and clue now precede roster/recovery controls; stage changes scroll to current feedback.
- Browser download and Node interface-enumeration failures were handled as above without replacing transport coverage.

## Not verified and release gates

- The isolated public preview is deployed; there is no production release or contest submission. Deployment details and current public verification are recorded below and in `docs/STATUS.md`.
- No human playtests or physical devices. Run two fresh pairs and two fresh trios against `docs/DECISION.md` criteria before claiming the emotional promise works.
- No real Safari/Firefox, screen-reader audit, separate-network phones, device sleep recovery, or real packet loss. Viewport emulation is not device testing.
- The first SQLite migration was deployed successfully. Cloud hibernation/wake, process restart and deployment rollover remain unverified; serialization tests do not replace these.
- No long-duration room expiry, sustained load, global abuse-control, or penetration-test evidence. Unit boundaries do not establish live edge behavior.
- Replay has three authored configurations and rotated roles. It is finite content, not demonstrated long-term replayability.

See `docs/STATUS.md` for design differences, operational state, and next release actions.

## Approved diorama complete-game integration — 28 October 2026

Base: protected remote release candidate 229c86a. Experimental 263b432 was pushed and verified before implementation; integration is isolated on integration/diorama-game. The actual multiplayer application uses six approved-direction room plates across 1986/2026/2066, local typography and material controls. No shared or worker code changed. Original uncommitted report edits remain preserved in a named stash.

Both typechecks, all 63 unit tests and the production build passed. The integration browser suite has 24 tests. It includes real independent contexts for two/three-player completion, private clues, Relay, hints, timer modes, recovery, anti-cheat, concurrent actions, replay, keyboard focus and compact layouts. The new audit traverses all three years through every stage and ending, with seven axe WCAG A/AA scans, no violations, real screenshot evidence and private-projection assertions. Final full-suite result is recorded in docs/design/evidence/integration/regression-summary.json.

Inspected actual onboarding, 2026 Wall, 2066 phone sequence and shared personalized ending screenshots. Fixed lobby/Relay text contrast, inherited phone image height limits, and sticky Relay clearance without disrupting scroll restoration. The SVG-specific ending assertion was updated to the accessible image contract.

Six runtime room plates total 1,693,190 bytes; three local fonts total 69,636 bytes. JS is about 254.94 kB raw / 79.60 kB gzip, CSS about 31.63 kB raw / 7.97 kB gzip. Three actual lighting-transition samples and two settled frame samples measured p95 16.8 ms with no interval over 25 ms; no HTTP requests occurred during settled animation observation. Frame observations are headless desktop Chrome evidence, not real-device GPU certification. No visual code creates transport messages, runtime AI requests or continuous animation loops. Reduced motion follows the device preference.

See docs/DIORAMA_INTEGRATION.md for source/asset details, exact scope and remaining release checks. Real phones, Safari/Firefox, screen readers, long soak and production edge operation remain unverified. No deployment, merge, force push or public load testing occurred.

## Cinematic opening and complete interface revision — 29 October 2026

Isolated branch `revision/cinematic-onboarding`, based on `b3dbe2f`. The original integration branch and its remote remain at that base. This pass adds a three-chapter, optional native dialog and refines typography, hierarchy, materials and control states throughout the game. It reuses the existing six diorama plates and three fonts. Static previews now use one lit image rather than redundant dark/lit layers; live gameplay lighting is unchanged. No shared/Worker code, transport logic, assets, dependency manifest or production configuration changed.

**Local CI-equivalent checks passed:** repository-wide Prettier; app and Worker typechecks; 63 unit tests; production build; all 28 browser tests, zero retries. The full browser pass took 2.9 minutes. The four added cases cover all opening chapters on desktop/phone, six new axe scans, first visit, completion/skip/Escape, remembered dismissal, manual help replay, chapter focus/modal navigation, reduced motion, narrow widths, unavailable preference storage, invitation prefill, reconnect identity, unchanged live clues and retained Relay draft. Existing cases still cover real two/three-player completion, private clues, wrong inputs, hints, timer modes, pause, offline recovery, replay, keyboard reachability, overflow and adversarial protocol behavior. Contexts use the real local Worker and WebSockets.

The bounded public-smoke test was also run **against loopback only** (`http://127.0.0.1:8795`), passing once with zero retries and both players explicitly leaving. Its entry step now skips the optional guide when present. No public endpoint was tested in this pass. A final narrative spacing correction was typechecked and rebuilt before this smoke. Hosted checks run separately on the isolated revision branch; local results do not imply a hosted result.

**13 axe WCAG A/AA scans: zero violations.** Seven traverse the full game and six inspect the three opening chapters on desktop and phone. This is automated evidence, not a screen-reader or complete accessibility sign-off. Inspected opening, landing, lobby, wall, phone sequence and ending screenshots. Screenshots for every era/stage and before/after links are in docs/CINEMATIC_REVIEW.md and docs/design/evidence/cinematic/index.html. Original integration evidence remains untouched.

Final local Chromium observations: opening chapter p95 16.7–16.8 ms across six samples; no guide animation remained running after the 1.2-second observation. The cold desktop opening had three intervals above 25 ms; the other five opening samples had none. Gameplay lighting p95 was 16.8 ms in all three contexts, with 3/3/4 intervals above 25 ms. Settled gameplay samples had p95 16.7 ms, no interval above 25 ms and zero HTTP requests. Earlier trials had variable timing, including a 50 ms cold-opening p95 during concurrent browser work; that raw observation is retained in performance-concurrent-observation.json. The static-preview layer optimization was followed by the full passing suite and the isolated final opening sample. These headless desktop observations do not certify physical-phone GPU performance or establish a causal benchmark comparison.

Final build: JS 259.74 kB raw / 80.88 kB gzip; CSS 42.16 kB raw / 10.05 kB gzip. Compared with the previous recorded build, compressed JS increases about 1.28 kB and CSS about 2.08 kB. The room/font payload is unchanged. Node 24.22.1 and Chromium 156.0.8078.4 were used locally. The bundled Node entry points ran the same checks as `npm run check`; the npm command shim was unavailable in the restricted shell. Local browser/server commands required access outside the restricted shell to reach loopback. The first new-test failures were harness issues (CSP-compatible axe injection, innerText comparison and a preference-reset race), corrected before the passing run. No security headers were relaxed.

**Visual approval pending. No deployment, merge, production change or submission.** Help leaves an active timer running and says to use Pause if needed. Real iPhone/Safari, Firefox, screen-reader usability, fresh-player comprehension/enjoyment and production-edge acceptance remain unverified release gates.

# Spatial presentation revision — 29 October 2026, 05:16 IST

Branch `revision/spatial-presentation` starts from the approved cinematic revision `6748d3d`. The landing and full game now share an era backdrop, layered observation windows, physical cases, recessed controls and engraved typography. A browser-only Still scene preference disables parallax. Original artwork/fonts, shared rules, Worker authority, private clue projection, dependencies and deployment configuration are unchanged. No deployment, merge or public room was used.

**Final local gate: PASS.** Repository-wide Prettier, both TypeScript checks, all **63 unit tests**, production build and **30 browser tests**, zero retries. The final browser suite took **2.8 minutes**. Real independent browser contexts exercised complete two/three-player games, all eras/puzzles/ending, private clues, Relay, mobile touch, keyboard, invitation entry, recovery/reconnect, replay and adversarial transport cases. The two new spatial cases verify actual rendered translation, bounded input-driven motion, no idle animation, persisted Still scene, device reduced motion and touch/narrow behavior. The opening checks wait for decoded artwork before screenshots and for modal focus restoration before keyboard activation; the scroll-restoration assertion remains intact.

**13 axe WCAG A/AA scans: zero violations.** Inspected the desktop opening and landing, phone landing/lobby/sequence and complete-game evidence. The gallery has 44 valid image links. [Spatial review and comparison gallery](docs/SPATIAL_REVIEW.md) retain the prior approved evidence as the before version.

Final local headless Chromium measurements:

| Sample                                              | Measured result                                                                       |
| --------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Pointer-driven landing parallax, decoded artwork    | 115 measured intervals; p95 16.7 ms; maximum 16.8 ms; zero above 25 ms; no long tasks |
| Finite lighting arrival, three independent contexts | 133 intervals per context; p95 16.7–16.8 ms; zero above 25 ms                         |
| Settled desktop/phone room                          | 133 intervals per context; p95 16.7–16.8 ms; zero above 25 ms                         |
| Idle behavior                                       | No running scene animations; zero sampled animation HTTP requests; no page errors     |

Evidence: `docs/design/evidence/spatial/depth-performance.json`, `lighting-performance.json`, `performance.json`. These bounded measurements meet the local 60 Hz target; they are not a guarantee of zero dropped frames on every device. Cold-start rendering, physical phones, Safari/Firefox, actual screen readers and fresh-player comprehension/enjoyment remain release checks. The original plates are 1536 × 1024; this is layered 2.5D presentation, not native 4K artwork or a rebuilt 3D world.

Final build: JavaScript **261.98 kB raw / 81.50 kB gzip**, CSS **52.12 kB raw / 12.30 kB gzip**. Combined gzip growth over the approved cinematic revision is approximately **2.87 kB**. No new asset files, fonts or dependencies.

Earlier development runs found costly whole-image perspective motion, native Relay positioning overridden by a material rule, and incomplete nested-scene sizing that enlarged phone lobby images. Those were corrected; the final implementation uses small planar translation behind a fixed frame and bounded opacity compositing. One intermediate run also encountered a screenshot file-open error, and another exposed a help-test race between Relay close/focus restoration and automatic click scrolling. The final clean run above follows these corrections; earlier failures are not counted as passes. Hosted CI is triggered by the isolated branch push and is reported separately in the handoff.

---

## 2026-10-30 — Living score audiovisual pass

Base: audited `b25d9de`, isolated branch `art/living-score`. No production or preview deployment, merge or submission. No changes to `worker/`, `shared/`, `src/useRoom.ts`, approved plates or infrastructure configuration.

Original playable assets: eighteen PCM WAVs (seven 48-second score variations, three era beds, eight effects), 23,485,752 bytes total. No audio requests before consent; the first score/era pair is 4,608,088 bytes. Source/provenance and signal analysis are in `docs/audio/`. All files decode, contain signal and have zero clipped PCM samples. Music loop boundary differences are at most 0.000549 full scale; ambience/effect endpoints are zero. The shared output compressor adds headroom for concurrent effects. Audio quality is procedurally authored and technically validated, not certified as a professional acoustic recording or a human-approved master.

Final production bundle: JS 270.43 kB raw / 83.98 kB gzip; CSS 56.50 kB raw / 13.40 kB gzip. Audited build measured here: JS 262.61 / 81.68 kB, CSS 52.12 / 12.30 kB. Combined gzip increase: approximately 3.40 kB, plus lazy audio. No new runtime dependencies.

Comparable local headless Chromium sample: 180 intervals through opening chapters 1 → 2 → 3 → homepage, decoded first plate, audio off, no video capture. Desktop p95: audited 33.3 ms, living 16.8 ms (10 versus 2 intervals over 25 ms). Phone viewport p95: audited 16.7 ms, living 16.8 ms (zero intervals over 25 ms in either). This short, sequential run is not proof of a speedup or a physical-device guarantee. Concurrent three-client gameplay samples can be slower; retain their raw results rather than hide them. Video capture materially slows desktop frame pacing and is recorded separately.

Evidence: `docs/audio/evidence/comparison.json`, desktop/phone PNGs and transition WebMs; `docs/design/evidence/spatial/` contains actual three-era gameplay, Relay, lighting, ending and accessibility evidence. `docs/audio/playthrough.json` records real score requests through all six multiplayer stages, with zero browser errors. The three-player test uses independent browser contexts and real local workerd transport; no game transport is mocked. Silent completion and replay remain covered by existing regressions.

Verification includes both TypeScript projects, 80 unit tests, production build, repository-wide Prettier, real browser audio gesture/decoding/mute/storage/unavailable API, hidden-document suspension, real offline recovery, complete multiplayer playthrough, private clues, quota/adversarial checks, reduced motion and Still Scene. Earlier runs exposed and corrected the 320px opening header overflow and the obsolete idle-animation assertion. One unchanged protocol test intermittently failed to start; another local heartbeat run missed a pong and another received abnormal close 1006 instead of 4000. The audited checkout's heartbeat test passed in isolation. These intermediate failures are recorded and are not counted as passes. Final consolidated results follow below; hosted CI is verified after push and linked in the handoff.

Acceptance recommendation: GO for local hardware/listening review. NO-GO for final release/contest submission until physical iOS Safari gesture/resume, weaker-device frame pacing, speaker/headphone mix and creative listening acceptance are complete. No claim of guaranteed 60 FPS or million-dollar production quality is made from automation.

Final consolidated local run: **80/80 unit tests and 41/41 browser tests passed** (5.3 minutes for Playwright), including the heartbeat and protocol cases that failed in intermediate runs. Both TypeScript projects and production build passed in the same `node scripts/check.mjs` run. All current audiovisual and audited multiplayer checks were enabled; no retries, skips or weakened protocol expectations were added. Repository formatting is checked again immediately before commit.

Final measured optimization: replaced per-frame SVG stroke-dash painting with a finite opacity pulse on the existing conduit path. The targeted three-client gameplay and spatial suites were rerun after this CSS change. Audited three-client lighting p95 was 33.2–33.3 ms (mean 17.7–18.0 ms); final living-score lighting p95 was 33.4 ms (mean 20.8–21.0 ms), with audio enabled on one client. The intermediate painted-path sample reached 66.7 ms p95. Baseline raw data is retained in `docs/audio/baseline-gameplay/`; the audited checkout was restored clean afterward. Final CSS is 56.45 kB raw / 13.38 kB gzip (combined JS+CSS gzip growth approximately 3.38 kB). These results support hardware acceptance, not unconditional release approval.

## 2026-10-30 — Revised score, clockwork, settings and narrative

This revision supersedes the sparse synthetic music above following the user's listening feedback. Three edited, locally hosted **Kevin MacLeod CC BY 4.0 compositions** now supply tension, exploration and ending music. These are licensed compositions, not TIMEFOLD originals. Original era beds and eighteen physical interaction effects remain locally authored. Settings contains visible attribution, license links and the editing notice; source hashes and reproduction instructions are in `docs/audio/README.md`.

Sound defaults to enabled, with music and effects **both exactly 50%**. Browser gesture requirements still apply: the first click/key starts playback. Versioned preferences retain subsequent mute and level changes. Settings now has a gear label, separate sliders, percentages, retry and credits. Still Scene remains outside it. Cinzel headings, rewritten opening/entry copy, animated clockwork, era-specific weather and physical case/control shapes extend the approved presentation. No changes to `worker/`, `shared/`, `src/useRoom.ts`, package dependencies, approved room plates or deployment configuration.

The **24 shipped audio files total 11,385,456 bytes**, versus 23,485,752 in the previous pass. The first score/ambience pair is 3,585,688 bytes, requested only after a gesture. Three 64-second stereo MP3 excerpts total 3,844,932 bytes. The delivered MP3s and WAVs decode, contain finite signal and have zero clipped samples. Decoded score peaks are -3.34 to -3.29 dBFS before the user's gain; score RMS is -19.60 to -18.50 dBFS. Signal validation includes stereo correlation, one-second dynamic ranges and loop-boundary samples. These checks substantiate decoding, headroom and signal continuity; they do not replace human speaker/headphone approval. Music is crossfaded over 2.4 seconds, with original era ambience underneath. Independent score/effect caches avoid repeated music decoding on clicks.

Production bundle: **JS 275.57 kB / 85.77 kB gzip; CSS 61.80 kB / 14.65 kB gzip**. Combined compressed growth over audited `b25d9de`: approximately **6.44 kB**. Cinzel adds a 47,816-byte locally hosted WOFF2 with its OFL notice. No new runtime dependencies or audiovisual server traffic.

Final opening-transition comparison: 180 frame intervals across chapters and return home, decoded first plate, default audio behavior, no recording. Audited versus revised p95: desktop **16.8 → 33.3 ms**, phone viewport **16.8 → 16.8 ms**. Desktop intervals over 25 ms: **7 → 11**; the revised maximum was **150 ms** during a cold transition. The audited version has no music, whereas this version starts audio on the chapter click. A separate warmed single-view diagnostic measured 16.7 ms p95, with no intervals over 25 ms. These are local headless samples, not proof of hardware 60 FPS. Concurrent three-client and recording measurements are retained separately. No performance threshold was loosened.

Intermediate checks found and corrected a Settings drawer occluded by the sticky communication bar, stale audio download failures after recovery, redundant score decoding after interface sounds, an outdated copy assertion, unnecessary image scaling and redundant weather layers. One full run passed 40/41 checks with the old text assertion; another passed 40/41 with desktop p95 at 50 ms. A subsequent targeted ten-test run passed. These failures are recorded rather than counted as passes. The final consolidated gate is recorded below.

Evidence: refreshed desktop/phone transition WebMs and PNGs in `docs/audio/evidence/`; real three-era puzzle/ending renders and thirteen accessibility scans in `docs/design/evidence/spatial/`; audio loading and complete six-stage playthrough records in `docs/audio/`. Tests use independent browsers and real local workerd connections. Security, quota, private-clue, reconnect and replay regressions remain enabled.

Recommendation: **GO for local creative/listening and physical-device acceptance; NO-GO for final release until that acceptance is complete**, particularly physical Safari unlock/resume, weaker-device pacing and the revised mix. Nothing was deployed, merged or submitted.

Final consolidated local verification: **83/83 unit tests and 41/41 browser tests passed**, with both TypeScript projects and production build (5.3 minutes for the browser suite). The final phone-drawer alignment correction was then covered by **4/4 targeted browser checks**, including a new 320/390px guide/home settings regression and an explicit complete muted game asserting zero audio requests. Both TypeScript checks, all 83 unit tests and build passed again after that correction. The hosted suite now contains 42 browser tests. Thirteen recorded axe scans have zero violations.

Final three-client lighting sample: p95 **50 ms** across all three clients, mean **28.1–28.4 ms**; the audited comparison was 33.2–33.3 ms p95 with no audio. Final desktop depth-test p95 was **33.3 ms**, with no long tasks and zero animations under Still Scene. Earlier samples varied; the raw evidence retains that variability. Physical-device acceptance remains necessary.

The final review also caught and fixed a minimum-width conflict on the round feed controls at 320px and a phone settings drawer extending beyond the left edge. Those corrections passed the real browser checks. Desktop and phone Settings screenshots are included in `docs/audio/evidence/`. Repository-wide formatting is checked before commit; hosted checks are linked from the draft PR and final handoff after push.

Hosted verification of `a414716`: the PR run passed the complete 83-unit/42-browser suite. The duplicate push run passed 41/42 browser tests but exposed a false positive in an unchanged privacy assertion: `remainingMs: 479249` matched a raw substring search for secret `4792`. The assertion now checks the serialized string value `"4792"`, consistent with the protocol's sequence type, while retaining exact private-clue projections and tokenHash/config exclusion checks. No production privacy code changed. The corrected real-WebSocket case is rerun locally and the follow-up commit triggers both hosted checks again.
