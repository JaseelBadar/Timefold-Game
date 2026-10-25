# Phase 1 test report

Verified locally on **October 26, 2026 (Asia/Calcutta)** in `E:\Timefold-Game`.

## Environment

- Windows; Node.js 24.22.1; repository-local npm 11.6.2.
- React 19.3.1; TypeScript 7.0.2; Vite 8.3.5.
- Wrangler 4.152.0 with local workerd/Miniflare and SQLite-backed Durable Objects.
- Vitest 5.0.5; Playwright 1.64.1; Chromium 156.0.8078.4.
- Versions are locked in `package-lock.json`.

## Results

| Check                                     | Result                                                                       |
| ----------------------------------------- | ---------------------------------------------------------------------------- |
| Frontend/shared/tests TypeScript check    | PASS, no diagnostics                                                         |
| Worker/shared TypeScript check            | PASS, no diagnostics                                                         |
| Vitest                                    | **15/15 passed**                                                             |
| Vite production build                     | PASS; JS 233.09 kB / 73.03 kB gzip; CSS 10.69 kB / 2.98 kB gzip              |
| Playwright against actual local Worker/DO | **11/11 passed**, 14.2 seconds                                               |
| Two-browser Vite dev proxy smoke test     | PASS; separate contexts exchanged a real signal                              |
| Desktop/mobile screenshots                | Reviewed; intentional dark layout, no horizontal overflow at 390 px          |
| Prettier                                  | PASS                                                                         |
| Git whitespace check                      | PASS                                                                         |
| npm dependency audit                      | **0 known vulnerabilities** after patching transitive undici                 |
| Wrangler deployment dry run               | PASS; Worker, static assets and Room binding packaged locally; no deployment |

The complete automated gate was executed with `node scripts/check.mjs` (equivalent to `npm run check`). On this workstation, local server/browser network access required execution outside the restricted network sandbox. The tests themselves did not use Cloudflare account credentials or public deployment.

**GitHub-hosted CI also passed on Ubuntu** for implementation commit `7adc7e9`: clean dependency installation, Chromium installation, formatting, both TypeScript checks, all 15 Vitest tests, production build and all 11 Playwright tests. [Successful verification run](https://github.com/JaseelBadar/Timefold-Game/actions/runs/40223267459).

The implementation was published to `main` through the authenticated GitHub integration because the local Git client had no credentials. The published Git tree was verified to exactly match the tested local index. The identical commit object was imported locally and both local/remote branches were advanced with fast-forward checks; no history was rewritten.

## Automated coverage

### Vitest: 15 cases

Code/token format and randomness sanity; name normalization and validation; timeline allocation and capacity; idempotent join; duplicate names; disconnect reservation and role reuse; preservation of active seats; missing/expired room rejection; duplicate signal suppression; invalid/gapped action sequences; connected-player requirements; per-player cooldown; concurrent independent actors; duplicate suppression after serializing/rehydrating storage data; exclusion of private fields from public snapshots.

The random-code test is a format/uniqueness sanity check, not a cryptographic proof. Production identifiers use platform Web Crypto.

### Playwright: 11 cases

1. Three independent clients join one room, exchange signals in all directions, reject a fourth member, release a seat, and admit a replacement with the existing shared count.
2. Reload preserves player identity, assigned timeline and relay state; subsequent signals still synchronize.
3. Browser network-offline mode triggers reconnection; another player's action is recovered on reconnect and the recovered player can act.
4. Closing a client displays disconnected presence; an unrelated room remains isolated.
5. Invalid rooms and duplicate names produce actionable UI errors.
6. A 390 × 844 mobile context joins a desktop context and sends a synchronized signal without horizontal overflow.
7. Real raw WebSocket clients replay duplicate actions and send concurrent actions; the authoritative count changes exactly once per valid action.
8. Unauthenticated/forged sessions receive no room snapshot.
9. A replacement connection using the same private session closes the old socket and preserves membership.
10. Concurrent HTTP joins cannot exceed capacity; repeated joins with one token create only one member.
11. HTTP validation rejects foreign origins, malformed JSON, oversized bodies, invalid tokens, unsupported routes and missing WebSocket upgrades.

Browser contexts have independent storage. These tests use the actual Worker, Durable Object and WebSocket transport; no mock multiplayer service or substituted room state is used.

## Issues found and fixed during verification

- Normal browser closure can supply reserved close code 1005. The server now normalizes sentinel codes before replying, avoiding room-resetting exceptions.
- Reload could expose an active signal button during the server's 300 ms cooldown. The client now applies a short cooldown after authentication and acknowledgements.
- Chromium's offline emulation did not close an already-open socket automatically. The application now responds to the browser offline event, with heartbeat timeouts retained for silent failures.
- Returning an invalid-room response before consuming a forwarded join body caused a request-stream lifetime exception. The server now consumes the bounded body first.
- Heartbeat traffic initially postponed cleanup alarms. Scheduling now preserves the earliest existing alarm.
- The initial dependency tree included undici advisories. A compatible patched override resolves them; installation audit is clean.

The final complete gate passed after these fixes, with no Worker application exceptions in the successful run. A test-runner color-environment warning is cosmetic.

## Not yet verified

- Public Cloudflare deployment, account/plan eligibility, migration execution and real edge routing.
- Two physical devices on separate networks, real mobile Safari/Firefox, and assistive-technology testing.
- Cloud hibernation/wake, process restart durability and deployment-version rollover. Pure storage rehydration is covered, but it does not replace a runtime restart test.
- Wall-clock alarm expiry at 24 hours or a full two-minute live reservation eviction; boundary behavior is covered in unit tests.
- Silent half-open network timeout behavior under real packet loss. Explicit offline/reconnect behavior is covered.
- Large room counts, sustained load, global abuse controls or penetration testing.
- Full escape-room puzzles and final challenge submission requirements; those are outside Phase 1.

## Files delivered

Modified: `README.md`.

Created:

- Documentation: `AGENTS.md`, `ARCHITECTURE.md`, `TEST_REPORT.md`, `CHANGELOG.md`.
- App: `index.html`, `src/main.tsx`, `src/App.tsx`, `src/useRoom.ts`, `src/styles.css`, `public/favicon.svg`, `public/_headers`.
- Multiplayer: `shared/protocol.ts`, `shared/room.ts`, `worker/index.ts`, `wrangler.jsonc`.
- Tests: `tests/unit/room.test.ts`, `tests/e2e/multiplayer.spec.ts`, `tests/e2e/protocol.spec.ts`, `vitest.config.ts`, `playwright.config.ts`.
- Tooling: `package.json`, `package-lock.json`, `tsconfig.json`, `tsconfig.worker.json`, `vite.config.ts`, `scripts/dev.mjs`, `scripts/check.mjs`, `.gitignore`, `.prettierrc.json`, `.prettierignore`, `.github/workflows/ci.yml`.

Ignored local outputs: `node_modules/`, `.tools/`, `dist/`, `.wrangler/`, `test-results/`, `playwright-report/`. Tokens, local sessions and generated runtime data are not committed.
