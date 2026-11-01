# TIMEFOLD architecture

## Submission release, 1 November 2026

The release uses locally served Oxanium variable lettering for controls and inscriptions, Newsreader for prose and Cinzel headings. The typeface is sourced from the Google Fonts Oxanium repository under the accompanying SIL OFL. `release-finish.css` provides machined native range/checkbox styling while retaining labels, keyboard activation, focus and disabled semantics. Sharing metadata uses a cover composed from the actual era plates. No game rules, transport, security or quota code changes are introduced.

## Archive observation gallery, 1 November 2026

`ArchiveGallery` mounts only while the local Archive screen is selected, reusing the three existing `RoomScene` plates, environmental layers and apparatus inspection sounds. Desktop shows all three eras side by side; narrow screens select one readable plate through the era index. No additional video elements, assets, audio sources, transport messages or dependencies are added. The bottom console gains engraved continuity tracks and a local screen inscription. CSS signal/indicator motion respects Still Scene, reduced motion and document visibility. Screen selection and all gallery interactions remain local; existing multiplayer actions are unchanged.

## Viewport console and era evolution, 31 October 2026

`ViewportConsole` divides the mounted presentation into Home/Entry/Archive, Crew/Preparation, and Evidence/Room/Recovery screens. The shell fills the dynamic viewport; only the selected panel is displayed. `ReadingControls` offers explicit Previous/Next reading turns when content exceeds its available height, including chapter copy and the archive. Native scrolling remains available for keyboard navigation, enlarged text and very small screens. Resize and content observers measure on changes; no frame-driven React animation is added.

Room membership, ready/start actions, puzzle logic and private clues continue to use the existing authoritative transport. Screen selection is local only. Relay restores the main panel position; Settings dismisses on screen changes and meaningful reading-panel scroll. Film selection now reads the selected Entry screen instead of viewport intersection.

The 1986 artwork is retained. Registered 2026/2066 lit/dark plates evolve the same room landmarks, with regenerated affected films. Scene inspection buttons use existing feed/cover/lens sounds and reveal nonessential era descriptions; gameplay inspections return to Evidence. No server writes, protocol fields, dependencies or paid services are added.

## Instrument finish and page-load audio, 31 October 2026

`instrument-finish.css` fits the chapter protocol, wired channel rail, lobby preparation/launch cases, recovery controls, station inserts, four stage plates and engraved footer into a consistent material system. `BrandMark` is shared by header/footer; `FoldCircuit` and extended `GameIcon` provide original SVG geometry. Prose uses local Newsreader, with Cinzel headings and Plex controls. Three small native CSS cursor assets need no pointer-tracking work. Mobile focus scroll margins clear the communication rail. Existing single-film lifecycle and reduced-motion behavior remain intact.

`Soundscape` makes one page-load unlock attempt; browser refusal retains the existing pointer/key fallback. Persisted mute, hidden-tab and game suspension guards also govern the automatic attempt. Settings closes on outside input, navigation or meaningful outside scroll; a position snapshot ignores queued zero-distance scroll events and scrolling inside the panel. Clipboard copies only the room code. Launch explanations read existing player/ready/connection state and do not modify admission, readiness or start rules. There are no Worker, shared protocol, transport or persistence changes.

## Final interface revision, 31 October 2026

The introduction hides underlying homepage content while its modal is open and uses an opaque reading plane. `final-interface.css` owns the final responsive material and typography overrides: locally hosted IBM Plex Sans for body/controls and existing Cinzel for headings. `GameMarks` supplies small original SVG navigation symbols and the three-era rail. `Soundscape` now hosts the sole Still Scene control inside Settings, retaining the existing provider and persistence. Timeline presence in the communication rail reads existing snapshots; no protocol, transport, rules, persistence, asset-film or sound-engine behavior changes. Narrative, provenance and visual evidence are in `docs/interface/README.md`.

## Full-frame room films, 31 October 2026

`FilmBackdrop` replaces the static page wallpaper with one silent inline H.264 video. Twenty-four shots cover home, entry modes, the three opening chapters, lobby, every stage in every era, Relay, Settings, paused/recovery states and ending. Each shot has a full-HD landscape and smaller portrait file. A screen/era change, observed dialog transition or entry intersection selects the file; no per-frame React work is scheduled. The previous homepage image scene is removed to avoid compositing an invisible duplicate behind the film. Gameplay observation windows and all authoritative puzzle state remain intact.

Only the current film loads. Hidden documents pause and defer source changes; Still Scene and reduced motion remove the source and prevent initial movie requests. Playback errors leave a readable approved-art fallback and retry on interaction/online. Source-generation guards discard stale playback rejections. Local files are served by the existing static asset path; transport, DO persistence, alarm scheduling and dependencies are unchanged. Native decoding is browser/hardware dependent, not a promised GPU capability.

`scripts/render-backgrounds.py` authors the cyclic camera, weather, light and mechanical animation offline from approved plates and original geometry. `public/motion/manifest.json` inventories dimensions, byte counts and hashes. `scripts/validate-backgrounds.py` fully decodes every asset and checks movement and loop joins. The asset contract is also covered by Vitest; Playwright exercises source selection and lifecycle against real workerd rooms. Reproduction, provenance and evidence are in `docs/film/README.md`.

## Playthrough corrections, 30 October 2026

The client clears a Relay draft when the room or seat changes, while preserving it across modal close/reopen and replay within the same seat. Invitation feedback is also scoped to the seat. The first authenticated snapshot clears obsolete connection errors; terminal rejection/takeover errors remain global and an offline event cannot turn an ended session back into a reconnecting one. The protocol, authoritative rules, storage and approved scenes are unchanged.

## Final audit corrections, 29 October 2026

Before a lobby swap, restart or start, shared rules normalize occupied years into a distinct set for the current party size. In particular, a surviving 2026/2066 pair becomes 1986/2066 before rotation; a new third member then receives the vacant year. Existing valid assignments remain stable until an intentional swap.

The outer Worker bounds JSON uploads to 2 KiB and five seconds, validates join payloads, and forwards a complete body into the room. Untrusted streaming uploads no longer hold the room's concurrency gate. The native `ROOM_CREATION_LIMIT` and `ROOM_ADMISSION_LIMIT` bindings limit creation to 30/minute and join/upgrade attempts to 120/minute per network IP, per Cloudflare location. They precede DO routing and use the platform-provided `CF-Connecting-IP`. These approximate limits deliberately allow shared Wi-Fi and do not cap global usage or traffic on existing sockets. Include both bindings in any authorized preview configuration; missing bindings fail closed.

Closing sockets cannot process further application frames or re-authenticate. Binary/oversized frames count toward the existing 15-message/second socket budget. Heartbeat auto-response, event-deadline alarms and persisted action sequencing are unchanged. The client listens for online/visibility events to recover after its eight automatic retries, retaining the same session and pending action; fatal rejection or duplicate-tab takeover remains terminal. Explicit leave warns that the active seat cannot be recovered with a new token.

## Request-budget repair, 27 October 2026

`worker/schedule.ts` selects one minimum real deadline: absolute room expiry, an actually running timed game's expiry, unauthenticated socket admission, authenticated socket liveness, or a disconnected lobby seat's reservation. There is no stage-based sweep. Scheduling replaces obsolete earlier alarms as well as earlier-required deadlines; a pause, win, authentication, leave or disconnect cannot retain a five-second alarm. A legacy alarm repairs itself on its next invocation. The constructor restores the existing alarm without rescheduling it, so it cannot postpone an alarm being delivered after hibernation.

The runtime answers the exact heartbeat wire strings using `setWebSocketAutoResponse`. Clients send every 15 seconds; authenticated sockets have a 45-second silence deadline. The room reads the latest runtime auto-response timestamp together with each socket's persisted attachment, including after hibernation. Heartbeats do not invoke application code or write the room record. Noncanonical old-client ping JSON is still supported without room writes. Automatic pongs authenticate nobody and cannot extend the ten-second authentication deadline.

Healthy sockets still require bounded liveness alarms, so connected rooms have a real resource cost. An alarm only moves to the next socket's current silence deadline, not a fixed sweep interval. When all sockets are gone, an active run pauses once and keeps its frozen seats/progress until absolute expiry. A lobby additionally releases each missing seat at its two-minute reservation deadline. A won room with no sockets has only its expiry alarm. Explicit disconnects record the reservation timestamp once; later close callbacks cannot renew a timed-out seat. A late alarm pauses the clock at the missed silence deadline rather than charging disconnected time through delivery delay. If a runtime restart loses all socket metadata, recovery conservatively uses the last durable member timestamp plus the silence window; this can grant time but cannot consume hours of disconnected progress.

Room records are written for actual membership/presence or accepted action changes. Duplicate actions, socket admission and healthy watchdog checks do not write them. Alarm metadata is read on construction and updated only when the computed deadline changes. Deadline delivery resets the cached alarm, matching the runtime's `getAlarm()` behavior and allowing at-least-once delivery. Expiry deletes gameplay data and leaves the permanent code-allocation marker.

The public Playwright target selects only `public-smoke.spec.ts`: one room, two independent contexts, refresh recovery and explicit cleanup, with zero retries. The complete game/protocol suite and virtual-day alarm tests run locally, including in GitHub CI. See [request accounting](docs/REQUEST_BUDGET.md) for current metering, expected consumption and remaining limits. This section supersedes all historical sweep and heartbeat values below.

## Playable game extension, 26 October 2026

The existing transport remains intact. `shared/game.ts` adds a pure authoritative game state machine; `shared/puzzles.ts` holds server-only configurations. `shared/game-types.ts` is the only gameplay module imported by the UI at runtime and contains no answer tables. `RoomData.game` is optional for old stored foundation rooms and is initialized on access. No Durable Object class or binding migration is needed.

`action` messages carry `{sequence, runId, action}`. They share the existing persisted per-seat sequence space. Duplicate sequences are acknowledged without reapplication, gaps fail, and a new sequence for an old run fails. Rejected game actions do not consume a sequence. The client stores the entire pending action before sending; reconnect resends only an unacknowledged action.

Each authenticated socket receives its own `gameView`; never create one shared game snapshot for all roles. Only current and previously unlocked clues permitted for that role are projected. Private solutions are exposed only by an explicit third-tier shared hint. Server-authorized role controls cannot be bypassed by forged messages. Two-player start assigns 1986/2066 and redistributes the maintenance clues, bridge, lens and frame. Membership is frozen during a run; existing tokens may resume, new members may not join.

The server stores remaining time, elapsed active time, and an anchor timestamp. Every incoming action reconciles the clock before validating a move. Alarms select the earliest actual event deadline. At or after the deadline, puzzle actions stop; a previously accepted win remains won. Disconnection pauses the clock and clears that player’s exit readiness. Reconnection does not auto-resume. Untimed continuation preserves puzzle state and marks extra time. Client countdowns are display-only estimates offset from the latest server timestamp.

Active-run seats are not pruned by the lobby reservation rule. A restart needs all connected votes; absent players have a 90-second return window before exclusion. Replay advances configuration and swaps years but does not start a clock until fresh readiness.

Heartbeat interval is 15 seconds and socket liveness 45 seconds, using runtime auto-response timestamps. Remote sleep/packet loss is not guaranteed to be detected immediately. Room lifetime remains an absolute 24 hours.

The original architectural SVG is presentational. All controls are semantic HTML. Local font packages are bundled with the app, including their licenses; CSP still permits only same-origin assets. No game state or clue answers are fabricated in the frontend.

## Foundation retained

## Boundary and data flow

React renders the interface. A same-origin Worker routes room requests to one Durable Object per code. The Durable Object owns membership, roles, relay count, per-player sequence numbers, and expiration. Clients never submit a trusted player identity, timeline assignment, or new signal total.

```text
Browser A (1986) ─┐                    ┌─ durable SQLite storage
Browser B (2026) ─┼─ Worker ─ Room DO ──┤
Browser C (2066) ─┘    HTTP + WebSocket └─ snapshots to every authenticated socket
```

In development, Vite proxies `/api` to Wrangler. Production and production-preview requests use the same origin for assets and the Worker API. Cross-origin API access is not enabled.

## Room lifecycle

- `POST /api/rooms` validates the name/session token, generates an eight-character code using Web Crypto, and creates the first member. A 32-symbol alphabet gives 40 bits of random entropy. Ambiguous I/O/0/1 characters are excluded.
- Creation checks a permanent allocation marker. A collision retries a different random code. Expired codes are never assigned to another room.
- `POST /api/rooms/:code/join` accepts a name and private token. Repeating the same token returns the existing member, preventing duplicate seats on a retried join.
- The server chooses the earliest free timeline and caps membership at three. Duplicate names are rejected case-insensitively. Two connected players are sufficient for the relay.
- `GET /api/rooms/:code/socket` upgrades an existing room to a hibernatable WebSocket. The first message authenticates with the private token. No room snapshot is sent before authentication.
- `leave` removes a seat and broadcasts the change. A disconnect reserves the seat for two minutes. Join/authentication and periodic alarms prune expired reservations.
- A room expires 24 hours after creation. Gameplay data is deleted; the allocation marker remains to prevent code reuse. Idle rooms do not poll during this retention period.

## Session security

The browser generates a 256-bit random bearer token, sends it in JSON over same-origin HTTP/WebSocket, and stores it in per-tab session storage. The server persists only its SHA-256 hash. Tokens never appear in URL query strings or public snapshots. HTTP membership responses include only the public room code, member ID and normalized name; the browser already knows its token. Use HTTPS/WSS in production.

The token grants control of one seat; a public player ID does not. Connecting with the same token replaces the prior socket, preserving the seat. Copied tabs display a session-replaced message instead of repeatedly reconnecting.

API mutation/upgrade requests with a foreign Origin are rejected. Names are length-checked, HTTP JSON bodies are capped at 2 KiB, and WebSocket messages at 1,024 characters. Each socket permits 15 messages per second, and new signals have a 300 ms per-player cooldown. At most 12 sockets, including unauthenticated attempts, can exist per room. Alarms sweep unauthenticated sockets after ten seconds and silent sockets after 45 seconds, plus up to one 30-second sweep interval.

Static responses include a restrictive content security policy, no-referrer policy, and disabled device permissions. The application uses no third-party fonts, scripts, analytics, or image requests. Session storage is accessible to application JavaScript; preventing script injection remains important.

This foundation has no global/per-IP room-creation quota, CAPTCHA, moderation, or load-tested denial-of-service protection. Add appropriate ingress limits before a large public promotion. A room code is an invitation, not a login credential.

## Synchronization and delivery

All room mutations execute inside `blockConcurrencyWhile`, including persistence, so concurrent joins or signals cannot overwrite one another using stale state. Successful mutations persist before snapshots are broadcast. Each public snapshot carries a room revision; clients ignore older snapshots.

Each member has a persisted `lastSequence`. A signal must contain exactly the next positive safe integer. An already-applied sequence is acknowledged without applying the action again. Gaps are rejected. This retains duplicate protection for the lifetime of a seat without an ever-growing event log. Sequence numbers are scoped to the authenticated member, allowing simultaneous actions by different members.

The client allows one pending signal and records its sequence in session storage before sending. After reconnect, the first authoritative snapshot includes that player's acknowledged sequence. Applied pending actions are cleared; unapplied ones are resent with the same sequence. The UI never increments the signal count optimistically. A short button cooldown prevents normal UI interaction from hitting the server's signal rate limit.

Clients send a heartbeat every 15 seconds, detect a missing response after the 45-second silence window at the next heartbeat tick, and retry with exponential backoff and jitter. An explicit browser offline event closes the socket immediately. Eight consecutive failed attempts produce an actionable stopped state; reloading retries the saved session. Buttons are disabled while offline, awaiting acknowledgement, or without two connected players. Lobby reconnection grace is two minutes; active-run seats are frozen until replay or expiry.

## Persistence and hibernation

Durable storage holds one small `RoomData` record and an allocation marker. Hibernatable sockets serialize only their public member ID, timestamps and a message counter; no bearer token is attached. On wake, the object loads room data, enumerates accepted sockets, and derives connection state from their attachments. Input/authentication errors are caught inside the concurrency gate so they do not reset the whole room.

Socket attachments and runtime auto-response timestamps supply liveness without writing the room on each heartbeat. Disconnect timestamps are persisted for reservation recovery. Alarms select only actual event deadlines and move in either direction when those events change. Browser close sentinel codes such as 1005/1006 are normalized before replying because those values cannot be sent on the wire. Forwarded join bodies are consumed even when a room is missing, avoiding request-stream lifetime errors.

Local Wrangler persists under `.wrangler/`. Browser tests use `.wrangler/e2e`, separate from developer preview data. Production configuration uses a SQLite-backed Durable Object migration. Cloud hibernation, migration execution and actual service restarts still need verification in an authorized Cloudflare account; local tests do not prove those cloud lifecycle behaviors.

## API and message reference

| Transport | Request                                       | Result                                        |
| --------- | --------------------------------------------- | --------------------------------------------- |
| HTTP      | `GET /api/health`                             | Readiness response                            |
| HTTP      | `POST /api/rooms {name, token}`               | Create room and seat                          |
| HTTP      | `POST /api/rooms/:code/join {name, token}`    | Join/resume membership                        |
| WS        | `{type: "auth", token}`                       | Authenticate, replace previous session socket |
| WS        | `{type: "ping"}`                              | `{type: "pong"}`                              |
| WS        | `{type: "signal", sequence}`                  | Persist once, broadcast shared count          |
| WS        | `{type: "leave"}`                             | Remove seat, close socket, notify others      |
| Server WS | `{type: "state", room, acknowledgedSequence}` | Complete authoritative snapshot               |
| Server WS | `{type: "error", message, fatal?}`            | Explain rejected action/session               |

Protocol types and room rules are in `shared/`. Worker plumbing stays in `worker/`. UI and transport lifecycle are separated in `src/`. Extend the reducer and protocol with one puzzle action before adding larger game systems.

## Upstream references

- [Cloudflare Durable Object WebSocket guidance](https://developers.cloudflare.com/durable-objects/best-practices/websockets/)
- [WebSocket hibernation example](https://developers.cloudflare.com/durable-objects/examples/websocket-hibernation-server/)
- [Worker static asset routing](https://developers.cloudflare.com/workers/static-assets/binding/)
- [Wrangler configuration](https://developers.cloudflare.com/workers/wrangler/configuration/)

## Audit fixes and cooperation feedback, 27 October 2026

Accepted puzzle actions persist a small timeline receipt with the actor's public ID, name, year and observed consequence. It contains no answer table, submitted sequence or session credential. Chat, hints, presence and rejected/duplicate actions do not replace it. The UI places this authoritative consequence beside the current station's guidance. The server records successful feed/bridge completion, a correct cover opening, projection alignment and lock release as bounded contribution kinds per player. Only the ending projects these credits. No claim about clue sharing, reasoning or communication is inferred. Optional fields default safely for existing stored rooms; replay clears them. The Durable Object namespace, storage record and migration stay the same.

A sequence attempt has a private server receipt containing its acknowledged sequence number and whether it matched. Incorrect input stays in the browser. The sequence form announces and displays the result beside the input, retains the draft and brings the complete form into view. Transport rejections retain their action context so puzzle and Relay errors can be displayed locally.

Action buttons use guarded aria-disabled states so focus survives waiting, disconnection and cooldown. Removed station controls move focus to the next station heading; surviving controls, including an open Relay, retain focus. The sequence input stays focusable during acknowledgement. A compact sticky communication row reserves layout space and remains reachable while scrolling. The native Relay dialog preserves the puzzle's scroll position, focuses the composer, traps modal navigation and restores launcher focus. Unread counts are announced and reset for each replay.

Playwright's complete integration source runs locally. `TIMEFOLD_BASE_URL` restricts public runs to one bounded smoke. Both use real HTTP/WebSockets and independent browser contexts. Retries are explicitly zero; traces are disabled to avoid saving authenticated payloads. Deterministic local protocol cases force both valid feed/bridge orders and both role/stage rejection paths, including unchanged state and reusable rejected sequence numbers. A separate simultaneous case accepts only the two valid rejection reasons and verifies authoritative state. Tests use noncanonical ping JSON when they need an application-handler processing barrier, since runtime auto-pongs can overtake application handlers.

Creative refinement (27 October): the room SVG adds a finite current-arrival and lamp-pool reveal, derived only from the existing projected GameView. Reduced motion suppresses the animation; no timers, messages or server writes are added. The won screen composes the three era illustrations with open doors, chronological player names (or an explicit missing-year label for pairs), then retains the existing server-recorded contribution recap. No clues from another player's view are requested or exposed.

## Approved diorama integration

The complete game renders privacy-filtered GameView state through the memoized raster RoomScene. Original 1986/2026/2066 dark and lit plates, local OFL typography and layered shutter/projection/door effects replace the old SVG room. Server-authoritative controls and all transport/rules remain unchanged. See docs/DIORAMA_INTEGRATION.md for validation, asset budgets and limits.

## Optional opening and field guide, 29 October 2026

OpeningGuide is a presentation-only native modal with three manually advanced chapters. It reuses RoomScene preview plates without a GameView, so it cannot request or render another player's private clues. First direct visits auto-open unless `timefold.opening.v1` is remembered. Any invitation query (`room`, even empty) and any restored session suppress automatic opening. Dismissal is optional; the masthead's How to play button replays the guide in every game phase. Storage failure is caught and never blocks room entry.

The browser provides modal focus containment and Escape. Chapter changes focus their heading; closing restores the previous launcher and scroll position. Reduced motion removes entrance and chapter animation. The guide never sends gameplay actions, pauses a room, changes the invitation URL or resets drafts. During active play it explains that help leaves the room running and tells players to use Pause when needed. The existing authoritative pause/reconnect behavior remains in useRoom and the Worker.

The interface refinement uses the same three local font files and six unchanged environment plates. Alegreya carries narrative and notes; Barlow Condensed carries instruments and controls. Larger text, material colors and shared control states extend through the lobby, all puzzles, Relay, recovery and ending. At narrow widths, room art precedes the station, with roster/recovery after the clues. Review evidence and limits are in docs/CINEMATIC_REVIEW.md.

Static RoomScene previews use one lit plate instead of keeping a dark plate behind a fully opaque lit plate. This avoids redundant image layers in the introduction, landing and lobby. Live gameplay retains its original dark/lit transition and authoritative state mapping.

## Spatial presentation, 29 October 2026

SceneDepthProvider owns a browser-only Still scene preference (`timefold.stillScene`). RoomScene keeps its existing privacy-filtered state mapping inside a picture plane, with a fixed decorative foreground rim. Fine-pointer movement updates bounded CSS translation variables through at most one requestAnimationFrame per input frame. Bounds are cached on entry; no layout is read per frame, no React state changes per frame and no self-scheduling animation loop exists. Pointer exit, resize, hidden documents, preference changes and unmount reset the effect. Coarse/touch pointers and reduced motion never activate it; narrow layouts also suppress the transform. No animation causes network traffic or server writes.

The large artwork uses planar parallax instead of animated perspective resampling; small controls retain CSS perspective and press travel. The lit plate has a bounded opacity compositor hint, and retains the existing finite transition. The scene backdrop selects only the player's era. All original artwork, rules, transport, dependencies and deployment configuration remain unchanged. See docs/SPATIAL_REVIEW.md and its before/after gallery.

## Living score presentation

The audiovisual layer is client-only. `Soundscape` observes the existing authoritative snapshot's stage, era, effect and Relay IDs, connection, pause and expiry state. It never sends game actions or changes room rules. `sound-engine` owns gesture-created Web Audio, bounded decoding/cache, stage crossfades and effect lifetimes. The opening modal hosts the same controls through a portal; it does not create a second audio context. Hidden tabs, mute and disconnected/paused games suspend playback. Missing APIs or assets preserve silent play.

`RoomScene` retains the approved plates and state-driven physical shutters, lighting, projection and door. Local window weather, cast shadow, lamp illumination and analog needle motion sit on bounded decorative layers; temporal propagation traces existing conduits. Still Scene and reduced-motion disable all added motion, and hidden documents pause animation. There is no animation timer, new React frame loop, transport message, Worker alarm, storage write, shader or animation dependency.

Offscreen room atmospheres pause through IntersectionObserver; document visibility pauses all decorative CSS motion. The full-screen photographic background stays cached while a small cast-shadow layer moves behind entry, recovery and Relay surfaces.

## Orchestral score and clockwork revision

Sound defaults to enabled with independent music/effects gains of 0.5. Versioned `timefold.*.v2` preferences establish the revised defaults while retaining subsequent user choices. A pointer or keyboard gesture creates/resumes the single AudioContext; no media downloads occur before that gesture. Settings is a native equipment drawer with visible percentages, mute/retry and licensed score credits. Still Scene remains separate. The drawer's header stacks above the sticky communication rail.

Three locally hosted, edited CC BY 4.0 Kevin MacLeod compositions replace the seven synthetic musical cues. Stage-to-track mapping shares tension/exploration motifs without resetting the same track on adjacent stages; era beds remain original. The ending has its own score. A four-entry bed cache and separate twenty-entry short-effect cache prevent ordinary clicks evicting decoded music. Generation checks discard obsolete downloads and failures after disconnection. Hover is throttled separately from clicks, with a bounded eight-effect voice budget. Delegated semantic interactions distinguish settings, tabs, selections, mechanisms, Relay and confirmations; control labels select a small pitch variation. No pointer-movement sounds or gameplay messages are introduced.

`Chronograph` uses static SVG artwork on two independently transformed HTML layers, allowing cached compositing instead of redrawing SVG groups every frame. `clockwork.css` adds stronger local weather, an instrument needle, visible clockwork, beveled surfaces and Cinzel headings. The original room plates, layout, private-clue projection, multiplayer authority and fallback branches remain intact. Reduced motion, Still Scene, hidden-tab pause and offscreen room pause continue to apply. Provenance and validation are in docs/audio/README.md and TEST_REPORT.md.
