# TIMEFOLD: Leave the Light On

**Same room. Eighty years apart.** A cooperative escape for two or three people on separate phones or laptops. Restore a circuit in 1986, open a path through the wall, and decode the light in 2066. Every player holds a piece the others need.

**[Play the published game](https://timefold-game.jaseel-timefold.workers.dev/)** — released 1 November 2026 from application commit `28fc8f0`, including the audited multiplayer fixes and the complete audiovisual/Archive revisions. Verified on the live Cloudflare service with a bounded two-session admission/reconnect check and a complete three-player escape. See [TEST_REPORT.md](TEST_REPORT.md) for exact results and limitations, and [submission/SUBMISSION.md](submission/SUBMISSION.md) for the cover and paste-ready project description. Publishing is complete; a Handshake contest entry is a separate action and deadline/eligibility checks still apply.

## Play locally

Node.js 24 LTS recommended; Node 22.12+ supported.

```sh
npm ci
npm run dev
```

Open `http://127.0.0.1:5173`. Create a room and share its eight-character code with independent browser sessions. For separate physical devices, use the public testing HTTPS preview; loopback addresses are local to one machine.

Each person selects **I am ready**, then the host begins. With two players, the occupied years are 1986 and 2066. With three, 2026 supplies an additional perspective. Describe clues aloud or use the room-only **Relay**. Hints have three deliberate tiers; the last reveals the current step. The default eight-minute window can be paused or disabled. If it expires, continue without a timer while retaining progress. Everyone must stand at the door to finish.

Replay requires everyone connected to vote. It returns to the lobby, swaps years and advances through three authored puzzle configurations. There is no claim of infinite puzzles or measured 5-8 minute playtime; that remains a target for fresh players.

Refresh restores the same seat and clues through per-tab session storage. Active-run disconnects pause progress, and someone must choose **Continue together** after everyone returns. Network restoration or returning to a visible tab retries an exhausted connection; fatal session rejection still requires returning home. A missing player can be dropped by unanimous return-to-lobby vote after 90 seconds. In the lobby, disconnected seats are held for two minutes. Closing the tab may discard its session; duplicated tabs take over the same identity. Explicitly leaving an active run discards its session permanently. Rooms expire 24 hours after creation.

## Verify

```sh
npx playwright install chromium
npm run check
npm run format:check
```

The gate runs frontend and Worker TypeScript checks, Vitest, production build, and Playwright against the real local Worker and Durable Object. Independent browser contexts have separate session storage. Tests do not replace multiplayer with mocks. See [TEST_REPORT.md](TEST_REPORT.md) for actual results and limitations.

Optional `TIMEFOLD_CHROMIUM_PATH` selects a locally installed Chromium binary when the default browser download is unavailable. Normal CI uses the Playwright-managed browser. A Work-host network-interface enumeration workaround is documented in the test report; it is not shipped in the application.

`TIMEFOLD_BASE_URL` selects only a bounded public smoke with one room and two contexts. Comprehensive tests and long liveness waits run locally; do not run historical `.tools/public-tests` copies. See [request budgeting](docs/REQUEST_BUDGET.md) for alarm lifecycle, verified metering and idle-room costs. On machines with an HTTP proxy, exclude `127.0.0.1,localhost` via `NO_PROXY` when running local tests.

## Architecture

React + TypeScript + Vite, served by a same-origin Cloudflare Worker. One SQLite-backed Durable Object owns each room. Secret bearer tokens authenticate seats; only hashes are persisted. Each player receives a role-filtered projection. Puzzle answer tables never enter the client bundle. No runtime AI API, account, microphone permission or third-party service is needed to play.

| Path                                                 | Responsibility                                                              |
| ---------------------------------------------------- | --------------------------------------------------------------------------- |
| `shared/protocol.ts`, `shared/room.ts`               | Membership, session protocol, room snapshots                                |
| `shared/game.ts`, `shared/puzzles.ts`                | Server-only authoritative game rules and authored content                   |
| `shared/game-types.ts`                               | Public action and private-view types; safe UI vocabulary                    |
| `worker/index.ts`                                    | HTTP, authenticated WebSockets, persistence, alarms, role projections       |
| `src/useRoom.ts`                                     | Reconnection, per-tab identity, acknowledgement and action retry            |
| `src/App.tsx`, `src/RoomScene.tsx`, `src/styles.css` | Playable interface and original era-specific room illustration              |
| `tests/`                                             | Pure invariants, real protocol tests, browser completions and layout checks |

Read [AGENTS.md](AGENTS.md), [docs/DECISION.md](docs/DECISION.md), [docs/STATUS.md](docs/STATUS.md), [ARCHITECTURE.md](ARCHITECTURE.md) and [docs/GAME_DESIGN.md](docs/GAME_DESIGN.md) before changing the product.

## Publication

Requires the owner's Cloudflare account/deployment authorization. Nothing deploys during install, development, tests or CI.

```sh
npx wrangler login
npx wrangler whoami
npm run check
npx wrangler deploy --dry-run
npm run deploy
```

Confirm the intended account first. The existing configuration packages static assets and a SQLite-backed `Room` Durable Object; no additional database is required. Never commit credentials. Verify the returned HTTPS address using independent physical devices before calling the game publicly playable. No custom domain or paid add-on is required by the implementation.

## Assets

Room plates are original AI-assisted artwork, with provenance in `art/room-diorama/README.md` and `docs/film/README.md`. Environmental films, room layers, mechanical effects and SVG controls are local assets. Oxanium, Newsreader and Cinzel are locally hosted under their included SIL OFL notices. Score excerpts by Kevin MacLeod are credited under CC BY 4.0 in Settings and `docs/audio/`. No remote font CDN, analytics or runtime AI calls.

## Data and privacy

Use a nickname. Room members see names, chosen years, gameplay and the latest 50 Relay messages (240 characters each). Clues are filtered by role; Relay is shared with everyone in the room, not end-to-end encrypted. The server keeps a session-token hash, never the bearer token. Your tab stores its bearer token and any unacknowledged action in session storage; introduction and comfort preferences use local storage. Gameplay, names, hashes and Relay records are deleted by the expiry alarm scheduled 24 hours after room creation; an allocation marker without player content remains to prevent invitation reuse. Replay clears the Relay history for the new run. Cloudflare processes network requests, including client IP addresses used for admission limits. Avoid sending sensitive information in Relay.
