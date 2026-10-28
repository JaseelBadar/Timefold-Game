# Final cinematic interface verification, 28 October 2026

Recovered the saved `0c6b8eb` checkpoint on `design/cinematic-room`; compared against `a7654fa`. The protected release branch remains unchanged. Fixed the remaining mobile entry-heading sentence spacing after visual inspection.

- Fresh complete local gate: both TypeScript checks, **67/67 unit tests**, production build, **25/25 Playwright tests in 2.1 minutes**, zero retries. Actual local workerd/Durable Objects and independent browser contexts; no mocked multiplayer transport.
- Interface captures at 1440, 390 and 320px: **9/9 checks pass**, no horizontal overflow or browser errors, Relay composer/launcher focus verified. Original prototype has overflow at 320px in lobby and Relay. Evidence: `docs/design/evidence/{before-interface,final-interface}`.
- Visually inspected landing, lobby, Relay, desktop Power, phone Wall and 320px three-player ending. Gameplay regressions cover private clues, keyboard controls, errors, replay, recovery, reduced motion and simpler lighting; cinematic checks confirm finite animations and no visual socket messages.
- Initial restricted runner could not open the local inspector (EACCES). Authorized local execution succeeded. First browser run passed 24/25 but saw socket close 1006 during a concurrent production rebuild; the uninterrupted full rerun passed, including the 45-second heartbeat test. The interrupted run is not counted as a pass.
- Windows, Node 24.22.1, locally installed Playwright Chromium. No Cloudflare public tests, deployment, merge or paid services. Physical phones, Safari/Firefox, assistive technology, human comprehension and actual presented GPU frames remain unverified.

Performance comparison and final evidence are recorded in `docs/design/FINAL-PASS.md`.

Matched same-host performance: all scenarios have worst p95 at or below 16.8ms; unthrottled desktop/phone have zero intervals over 25ms in both builds. CPU4 light intervals over 25ms remain 2 → 2; ending 4 → 3, worst interval 100 → 50.1ms. No meaningful regression observed; this measures browser scheduling with SwiftShader, not physical 60 FPS. Entry assets increase 1,733 gzip bytes (1.96%). All measured animations settle, with no visual-only outgoing socket messages.

Final formatting and production rebuild preserve the tested entry fingerprints (`index-BfVBfth2.js`, `index-DUe_9mky.css`). Explicit JSX whitespace keeps the mobile heading separator stable through formatting.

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

## Cinematic prototype, 28 October 2026

Isolated branch `design/cinematic-room`, based on `229c86a`. After workspace recovery, both typechecks, 67 unit tests and 25 local browser/integration tests passed with zero retries. New checks cover reduced motion, capability fallbacks, preserved private clues, a remote light effect staying in frame, no visual socket traffic, unique SVG definitions and the group ending. All existing escape/replay/recovery and protocol-ordering coverage remains.

[Design review and raw evidence](docs/design/REVIEW.md) records before/after renders, three repeated frame-timing samples per scenario and phase, actual bundle sizes, recommendations and device limitations. All game execution used local workerd. No public tests, deployment, merge or Cloudflare resource mutation occurred. Prior uncommitted artifacts were lost on reset and regenerated; this evidence supersedes preliminary figures from that earlier workspace.


## Diorama visual proof, 28 October 2026

Branch `experiment/room-diorama`, separate `/proof.html`. App and worker typechecks passed; 67 Vitest tests passed; production build passed; existing local-workerd Playwright suite passed all 25 tests in 2.2 minutes. Separate proof checks passed desktop 1440×1000 and phone viewport 390×844: full fixed puzzle, invalid inputs, reset, asset load, reduced motion, overflow, browser errors and no interaction network requests.

Six transition samples (three per viewport) recorded p95 frame interval 16.7 ms and no intervals above 25 ms. This is headless Chrome requestAnimationFrame evidence on this computer, not a real phone/GPU presentation benchmark. Three runtime WebPs total 963,202 bytes; source PNGs are retained separately. Reduced motion resolves at 0s. No deployed resources or production branches were changed.

See `docs/design/DIORAMA_PROOF.md` and `docs/design/evidence/diorama/measurements.json`. The artwork is original generated raster imagery, not modeled 3D. Physical cover/lens/door articulation and real-device testing remain incomplete. Existing user changes earlier in this report were preserved.


## Diorama interface revision, 28 October 2026

Replaced editorial framing with a full-screen room, custom type treatment, local Alegreya/Barlow Condensed fonts, copper rotary terminals, a dismissible maintenance slip and object navigation. Portrait play pans to objects and reframes the lamp on power restoration. Notes preserve state, close with Escape and restore focus.

Both typechecks, 67 unit tests, production build and all 25 local-workerd Playwright regression tests passed. The proof-specific check completed both era/puzzle flows on desktop and phone, invalid-input feedback, reset, notes focus, reduced motion and no interaction requests. Compact 320×568 and 844×390 controls/overflow checks passed. Final desktop frame samples have p95 16.7, 16.8 and 25.0 ms with seven intervals over 25 ms in total; all three phone-viewport samples have p95 16.7 ms and no intervals over 25 ms. Earlier samples were steadier. This is headless desktop-browser evidence, not physical phone/GPU testing or a constant-60-FPS guarantee. Three local webfonts add 69,636 bytes. Evidence: `docs/design/evidence/diorama-interface/`. No deployment, remote API integration or release branch change.
