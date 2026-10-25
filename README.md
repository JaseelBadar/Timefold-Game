# TIMEFOLD

**Different years. One way out.** A cooperative multiplayer experiment for the Handshake × OpenAI Multiplayer Game Challenge. Submission deadline: **October 30, 2026**.

Phase 1 provides real room-based multiplayer for two or three people. Players occupy 1986, 2026, and optionally 2066. A shared signal relay proves that actions cross timelines. The full escape-room puzzles are a later phase.

## Run locally

Use Node.js 24 LTS with npm (Node 22.12+ is supported by the project configuration).

```sh
npm ci
npm run dev
```

Open **http://127.0.0.1:5173**. Create a room, then open an independent browser window or incognito context, join with the code and a different name, and send a signal. Both screens update through the local Cloudflare Workers runtime and a real Durable Object. No Cloudflare login is needed for local development.

The dev script runs Vite on port 5173 and Wrangler on 8787. Stop with Ctrl+C. For the production bundle served entirely by the local Worker:

```sh
npm run build
npm run preview
```

Open **http://127.0.0.1:8787**. Local servers bind to loopback; they are not a public URL for friends on other devices. Internet play requires the authorized deployment described below.

### This Codex workstation

Node is already available, but `npm` is not on PATH. A repository-local npm CLI was downloaded from the official npm registry into ignored `.tools/package/`. On this workstation, replace `npm` with:

```powershell
node .tools/package/bin/npm-cli.js
```

For example, `node .tools/package/bin/npm-cli.js run dev`. This helper is not committed and is not required on machines with a standard Node/npm installation.

## Play the foundation

1. Enter a name and create a room. Share its eight-character code.
2. One or two friends join from separate browser sessions using different names.
3. The server assigns the earliest available timeline: 1986, 2026, then 2066.
4. With at least two connected players, press **Send signal**. Everyone sees the same count and sender.
5. Reload to reconnect. A disconnected seat is held for two minutes; **Leave room** releases it immediately while connected. Leaving while offline lets the reservation expire normally.

Sessions live in `sessionStorage`, survive reloads, and are separate per tab. Duplicating a tab can copy its session; in that case the newest connection takes over and the old tab explains what happened. Closing the tab loses its session unless the browser restores it. Room codes expire after 24 hours. Anyone holding a code can join an available seat; share codes with your intended teammates.

## Verify

```sh
npx playwright install chromium
npm run check
npm run format:check
```

`check` runs both TypeScript checks, Vitest, the production build, and Playwright. Browser tests start their own local Worker on port **8788**, with persistent data isolated under `.wrangler/e2e`. They use independent Chromium contexts and real WebSockets, including API/protocol tests against the same runtime. `npm run test:e2e` alone expects an existing production build.

Other scripts: `test`, `typecheck`, `build`, `preview`, `format`, `format:check`. Playwright reports and screenshots are under ignored `playwright-report/` and `test-results/`. See [TEST_REPORT.md](TEST_REPORT.md) for results and limits.

## Deployment — requires account authorization

No deployment is performed by installation, development, tests, or CI. When the owner authorizes Cloudflare access:

1. Run `npx wrangler login` and let the owner complete browser authorization.
2. Confirm the intended Cloudflare account with `npx wrangler whoami`.
3. Run `npm run check`, then `npm run deploy` after deployment authorization is confirmed.
4. Verify the returned HTTPS URL using two physical devices on different networks.

`wrangler.jsonc` defines the Worker, static assets, SQLite-backed `Room` Durable Object binding, and initial migration. No API keys belong in the source or frontend. If CI deployment is added later, keep credentials in GitHub secrets. No paid add-on is required by the application; check the authorized account's limits before public release. CI currently verifies only; it does not deploy.

## Project map

| Path                            | Responsibility                                                          |
| ------------------------------- | ----------------------------------------------------------------------- |
| `src/App.tsx`, `src/styles.css` | Responsive landing, lobby, timeline seats, relay                        |
| `src/useRoom.ts`                | Session storage, WebSocket connection, retry and acknowledgements       |
| `shared/protocol.ts`            | Public types, validation, secure identifiers and time limits            |
| `shared/room.ts`                | Pure authoritative membership and signal rules                          |
| `worker/index.ts`               | HTTP routing, Durable Object persistence, socket authentication, alarms |
| `tests/unit/`                   | Pure rule tests                                                         |
| `tests/e2e/`                    | Real browser and WebSocket integration tests                            |
| `scripts/`                      | Development runner and complete verification runner                     |

Read [ARCHITECTURE.md](ARCHITECTURE.md), [AGENTS.md](AGENTS.md), and [CHANGELOG.md](CHANGELOG.md) before extending the game.

## Current scope

There are no escape puzzles, lobby leader, spectator mode, matchmaking, chat, accounts, or fake game-start buttons. The next phase should add one small cross-timeline puzzle on the existing authoritative action protocol. Production cloud lifecycle tests, broader browser/device testing, and abuse/load testing remain separate work; see the test report.
