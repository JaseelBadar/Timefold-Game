# Changelog

## Cinematic interface completion, 2026-10-28

- Continue the saved `0c6b8eb` design checkpoint: larger room composition, compact navigation, tactile controls, era-colored field notes, three illustrated lobby seats and a cohesive Relay.
- Preserve Newsreader/IBM Plex typography, private clues, focus recovery, reduced motion and simpler lighting. Correct the remaining joined sentences in the phone entry heading.
- Verify 320/390px layouts against the original cinematic prototype; the former 320px lobby/Relay overflow is resolved. Changes remain on `design/cinematic-room`; no release-branch merge or deployment.

## Durable Object quota repair, 2026-10-27

- Replace five/30-second room sweeps with actual timer, expiry, authentication, socket liveness and lobby reservation deadlines. Empty, abandoned and won rooms stop polling; obsolete legacy alarms repair themselves on next delivery.
- Use hibernation runtime heartbeat replies every 15 seconds with a 45-second silence deadline. Keep recovery, same-seat reconnect, explicit resume, action deduplication and private clues authoritative. Avoid heartbeat, duplicate-action, upgrade and unchanged-alarm room writes.
- Add virtual-day request/storage regression tests and real-workerd liveness/authentication/reconnect coverage. Restrict public automation to one two-context smoke; keep the full suite local and in CI.
- Document metering, normal-game/idle budgets and outage limits in `docs/REQUEST_BUDGET.md`.

## Independent audit fixes, 2026-10-27

- Put server-confirmed sequence mismatch feedback beside its input, retain the draft, announce the result and keep the entire form visible.
- Keep Relay and unread notices reachable in a compact sticky row; preserve puzzle scroll position and composer/launcher focus. Reset unread tracking on replay.
- Retain focus during pending actions, cooldown, pause and errors; name the next station when a control is replaced.
- Correct mobile sentence spacing and the two-player routing instruction. Add named, role-specific information handoffs.
- Show persisted cause-and-effect receipts for real puzzle actions and ending acknowledgements based on server-recorded contributions.
- Replace the ordering-sensitive protocol expectation with explicit processing-order/rejection coverage. Add two/three-player keyboard and 320/390px regressions, using the same tests for public verification with zero retries.

## UI refinement, 2026-10-27

- Moved Relay into the room toolbar, removing puzzle overlap at every scroll position.
- Added chat-entry focus, screen-reader message announcements and draft composition during pending actions/reconnection.
- Wrapped long player names and protected narrow chat layouts. Added cell hit-target and dialog keyboard regressions at 320/390/844 px.

## Playable escape candidate, 2026-10-26

- Locked TIMEFOLD after comparing deadline-adjusted execution, creativity, value and polish with SIX SECONDS.
- Added the full three-puzzle escape, all A/B/C configurations, private role projections, two-player adaptation and group exit.
- Added readiness, invitations, room text relay, tiered hints, pause, untimed play, timeout continuation and unanimous replay with role swaps.
- Preserved the Worker/Durable Object foundation and ordered action acknowledgements; added run IDs, frozen active membership and pause on disconnect.
- Replaced the signal-demo interface with original architectural SVG, era surfaces, local licensed typography, phone layouts and accessible controls.
- Added gameplay invariants, full independent-browser completions, role forgery/privacy checks, recovery and rendered layout checks. See TEST_REPORT for evidence and remaining release gates.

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

## Creative refinement, 27 October

- Current travels along the room's wire and settles into lamplight, with reduced-motion support.
- Shared ending brings all three years and open doors into one composition, retaining named contributions and unanimous replay.
- Added an offline, reproducible 1800 × 1200 cover, submission copy and quota-aware October 28 verification handoff.

### Separate cinematic prototype

Layered room perspective, aged era materials, finite lamp and door transitions, width-filling mobile art, simpler lighting and a quieter ending. No deployment or change to PR #1. Local evidence is being recorded on the design branch.

## Diorama visual proof, 2026-10-28

- Add a separate playable room study in 1986 and 2066, with original raster environment art, finite tungsten relighting, four interactive stations, mobile layout and reduced motion.
- Preserve existing game and release refs; no deployment. Include source PNGs, exact prompts, optimized WebP assets, screenshots and measured local performance.
- Document the raster-only production limitation and missing physical object articulation in `docs/design/DIORAMA_PROOF.md`.

## Diorama game interface, 2026-10-28

- Replace the webpage framing with a full-screen environment, time selector, contextual notes and lower-edge object navigation.
- Introduce Alegreya/Barlow Condensed, split-baseline wordmark, paper/ink/copper colors, rotary terminals and revised type hierarchy.
- Add portrait room panning, object framing, complete overview, notes dismissal and keyboard focus restoration. Bundle all fonts locally under OFL licenses.
