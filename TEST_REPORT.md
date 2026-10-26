# Playable game verification

## UI refinement, 27 October 2026

Moved Relay into the room toolbar so it cannot cover puzzle cells. The dialog focuses the composer, supports Escape/focus return, announces messages through a labelled log, and allows drafting during pending actions or reconnection. Long names wrap and the chat input can shrink on narrow screens. Puzzle rules and server behavior are unchanged.

Verification: both TypeScript checks, 33 unit tests, production build, all 13 browser tests (36.0 s), and deployment dry run passed. The rendered-screen case now checks every wall-cell hit target at 320/390/844 px, launcher/grid separation, dialog focus and Escape return. Desktop Power and phone Wall screenshots were visually inspected. A first regression run caught a disabled-composer focus failure; enabling local drafting resolved it, and the complete gate then passed. Public redeployment verification follows in the handoff.

Public preview verification updated **27 October 2026 (India)**. Local/CI baseline evidence below remains dated 26 October. The deployed application is exactly `470b9b8a9771aac5d652a1a91488c605480876bc`; subsequent documentation does not redeploy it.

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

**Visual follow-up:** the floating Relay button can overlap the lower wall grid at some phone scroll positions. Scrolling and the equivalent written cell list retain access, and mobile completion passed. Reposition the control before final release. This is not a production-only regression; no application source change or replacement deployment was made during this verification.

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
