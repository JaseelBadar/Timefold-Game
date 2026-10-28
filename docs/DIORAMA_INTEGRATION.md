# TIMEFOLD complete game integration

Integration base: protected remote release candidate `229c86a`. Branch: `integration/diorama-game`. Approved visual source: `experiment/room-diorama` at `263b432`, backed up to GitHub before integration.

## Functionality

The actual game entry point `/` uses the approved raster diorama and Alegreya/Barlow Condensed typography. There is no standalone demonstration route on this branch. Onboarding, invitation form, lobby, all three timeline seats, Power, Wall, Door, shared escape, personalized contributions, Relay, hints, timer controls, recovery and replay use the same presentation.

All puzzle controls call the existing `useRoom` action transport and server-authoritative room. No shared rules, game views, worker, authentication or protocol code changed from `229c86a`. Two-player clue inheritance and three-player private views remain intact. The scene consumes only the privacy-filtered `GameView`; it never imports the puzzle table or derives solutions. Projected symbols render only when the receiving player's view contains them.

The fixed camera and approved architecture remain. Matching 1986 unlit and intermediate 2026 unlit/lit raster states extend the existing plates without a new art direction. The 2026 room has maintained plaster, partial patina and a repair tag; 2066 retains abandoned materials. The selected shutter opens using a crop of the room plate, the optical path appears after the server advances the stage, and doors open in the shared ending. These are layered raster effects, not editable 3D geometry.

## Assets and runtime

Six WebP plates total **1,693,190 bytes**; each active timeline preloads its dark/lit pair. Lobby and ending reuse the same URLs and browser cache. Original PNGs and font sources are retained under `art/`. Webfonts total 69,636 bytes and are served locally with OFL notices. `scripts/pack-diorama.py` and `scripts/pack-proof-fonts.py` reproduce distribution assets.

Production bundle: approximately 254.94 kB JS / 79.60 kB gzip, 31.66 kB CSS / 7.98 kB gzip. The accessibility checker is development-only. Lighting uses a finite 1.2-second opacity transition. Reduced motion disables transitions and arrival effects. No scene clock, continuous animation loop, AI call or animation transport exists. Existing game heartbeat and timer behavior is preserved.

## Local verification

```sh
npm ci
npm run typecheck
npm test
npm run build
npm run test:e2e
```

Chrome can be selected through `TIMEFOLD_CHROMIUM_PATH` if Playwright's bundled browser is not installed. All browser execution uses local workerd; do not set `TIMEFOLD_BASE_URL` for the full local regression.

The release base has 63 unit tests. The full integrated browser suite has 24 tests, including a new three-context integration audit with screenshots of every stage, axe WCAG 2 A/AA and 2.1 AA scans, private projection checks and rendering measurements. Existing tests cover two/three-player completion, replay and roles, keyboard focus, 320/390px controls, Relay recovery, offline/refresh recovery, hints, untimed mode, invalid inputs, private clues, unauthenticated access, duplicate/concurrent actions and forged actions.

The old SVG-specific ending assertion now checks the same accessible image/open-door contract on the raster scene. Product defects found during integration were fixed: lobby and Relay contrast, phone plate compression from an inherited height cap, and sticky Relay clearance over clue grids.

Evidence lives in `docs/design/evidence/integration/`: onboarding, lobby and every gameplay/ending stage for 1986/2026/2066, seven accessibility JSON reports, steady rendering samples and actual power-arrival samples. All saved screenshots are real multiplayer states, not mocked views. The three lighting samples initially measured p95 16.8 ms with no frame interval over 25 ms. See the final JSON for the exact latest measurements. These are headless desktop Chrome RAF measurements, not hardware GPU or real-phone certification.

## Remaining release checks

No known gameplay blocker remains after the recorded local suite. Real iOS/Android hardware, Safari/Firefox, screen-reader usability, long-duration soak and production edge behavior are not certified here. Raster crops have approximate depth and material continuity, rather than mechanically modeled articulation. The existing public preview and all existing branch refs were preserved. No deployment, merge, force push or paid infrastructure change was performed.

The earlier uncommitted report edits are preserved in the named stash `Preserve pre-existing report edits before diorama integration`; they were not mixed into the release-base report.
