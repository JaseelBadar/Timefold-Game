# Changelog

## 0.1.0 — 2026-10-26

### Added

- React/TypeScript/Vite application with responsive dark landing and lobby layouts.
- Eight-character cryptographically generated room codes and anonymous named player sessions.
- Two- and three-player rooms with server-assigned 1986, 2026 and 2066 timelines.
- Cloudflare Worker routing and a SQLite-backed Durable Object per room.
- Authenticated WebSocket snapshots, persistent room state and a shared signal relay.
- Reload/network reconnection, duplicate-action suppression, seat reservations and explicit leave.
- Invalid/full room errors, duplicate-name checks, same-session socket replacement, message validation and basic room-level limits.
- Vitest rules tests, Playwright browser/protocol tests, formatting and GitHub CI.
- Engineering instructions, architecture, test report, setup and deployment documentation.

### Scope

- Phase 1 multiplayer foundation only. Full puzzles and public Cloudflare deployment are not included.
