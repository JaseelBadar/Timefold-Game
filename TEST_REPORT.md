# Playable game verification

Verified on **26 October 2026** in the ChatGPT Work Linux workspace, branch `work/leave-the-light-on`, based on `34977a1`. This report covers the full game. The [Phase 1 report](https://github.com/JaseelBadar/Timefold-Game/blob/34977a14e55f443dc3a7269e33d03a1d5ccd59af/TEST_REPORT.md) remains in history.

## Results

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

- No public deployment or submission. Cloudflare identity/account listing succeeds, but Workers-script/subdomain reads repeatedly return an authentication handoff without resource results. Workers authorization and the actual deployment URL remain unverified.
- No human playtests or physical devices. Run two fresh pairs and two fresh trios against `docs/DECISION.md` criteria before claiming the emotional promise works.
- No real Safari/Firefox, screen-reader audit, separate-network phones, device sleep recovery, or real packet loss. Viewport emulation is not device testing.
- No cloud hibernation/wake, process restart, migration or deployment-rollover verification. Serialization tests do not replace these.
- No long-duration room expiry, sustained load, global abuse-control, or penetration-test evidence. Unit boundaries do not establish live edge behavior.
- Replay has three authored configurations and rotated roles. It is finite content, not demonstrated long-term replayability.

See `docs/STATUS.md` for design differences, operational state, and next release actions.
