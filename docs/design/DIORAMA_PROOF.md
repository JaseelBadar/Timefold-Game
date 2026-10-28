# The room that remembers — visual proof

28 October 2026 · `experiment/room-diorama`

## Interface revision

The follow-up removes the webpage header/sidebar arrangement. Desktop now uses a full-screen room, a compact time instrument, lower-edge object navigation and a dismissible maintenance slip. The ink/paper/copper palette and rotary terminal shapes come from the room's machinery. Alegreya regular/italic replaces Georgia; Barlow Condensed Medium replaces Arial. The custom split-baseline wordmark, type sizes and placement are new.

Portrait play uses a horizontally pannable room. Object selection brings its physical location into view, and restored power reframes the lamp. A scrollable notes drawer overlays the environment; it starts closed on phones. “See whole room” provides a complete overview. Escape puts notes away and returns keyboard focus to their toggle. Important action feedback is visible inside the drawer and announced through the live region. No animation loop or network request was added.

Final screenshots and measurements: `docs/design/evidence/diorama-interface/`. Three locally bundled OFL webfonts total 69,636 bytes. The runtime art remains 963,202 bytes. The revised proof adds approximately 10.95 kB JS / 3.65 kB gzip and 16.64 kB CSS / 4.59 kB gzip, plus the existing shared React runtime. The initial measurements below describe the original study; use the new JSON for current frame samples.

## Decision

**Yes: a major artistic improvement worth finishing before submission.** The artwork has readable architectural depth, convincing contact shadows, coherent timber/brass/glass, a clear window-to-lamp composition and a restrained interface. The future relight reveals material relief instead of applying decorative glow. This proves the visual direction; it is not a submission-ready environment.

These are original AI-generated raster plates made with the built-in image generation tool. Blender was not installed. There is no modeled mesh, editable 3D scene, physically calculated render or depth pass. Original PNGs and exact prompts are included. Do not describe them as Blender renders or hand-modeled artwork.

## Play locally

Open **http://127.0.0.1:5175/proof.html** while the local preview is running. To restart from the repository:

```sh
npm run build
node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 5175
```

The proof is a separate entry point; the existing game remains at `/`. No deployment, production merge, remote game session, runtime AI request or paid API integration was used.

1. Inspect Current in 2066: the coil is WAVE and the upper contact survives.
2. Return to 1986 and select feed C.
3. Return to 2066 and close the Upper bridge. Tungsten illumination returns across the aged room in a finite 1.2-second transition.
4. Inspect Nine covers. In 1986 remove cover 06, the shared passage across both records.
5. In 2066 inspect Optics and aim toward the Window.
6. Inspect The door and enter 4792. Reset study restores the initial state.

The local demonstration uses a fixed adaptation of the original first puzzle configuration. Terminal/bridge, aperture, lens and sequence interactions work, but this isolated art study has no multiplayer, privacy boundary, timer or server. It imports shared types only, not the server puzzle table. The release game retains its authoritative rules.

## Art direction and critical inspection

- Preserve the room's spatial anchors: left window, electrical console, central 3×3 covers, brass floor lamp, optical barrel and right exit door.
- Materials: walnut joinery, painted green timber, lime plaster, worn brass, ceramic fittings and glass. Pipe runs organize the wall and connect the machinery.
- Lighting: cool diffuse window light and localized tungsten with warm bounce and material reflections. No animated particles, bloom filter, moving camera or ambient loop.
- Time: recognizable architecture with future water damage, paint loss, dust, cracked glass and verdigris. No arbitrary science-fiction additions.
- Typography now uses locally bundled Alegreya and Barlow Condensed with a custom wordmark treatment; see the interface revision above.
- Reviewed actual desktop and mobile screenshots. Desktop retains the full room; phones can pan between objects or choose the complete overview. Primary puzzle controls are at least 44px tall.

Remaining limitations: aging is somewhat evenly distributed; small material/detail drift occurs between generated states. Electrical details are evocative rather than mechanically validated. Covers, lens and lock have functional inspector feedback but do not articulate in the image; the door remains closed after unlock. A production continuation needs controlled object layers or a modeled scene before adding screens. The proof does not claim exact pixel registration.

## Sources and evidence

- `art/room-diorama/`: three original 1536×1024 PNG plates and all three exact prompts. No external reference images used.
- `scripts/pack-diorama.py`: reproducible WebP encoding, quality 86; source PNGs retained.
- `public/proof/`: three optimized runtime assets.
- `src/proof/`: independent React/CSS prototype.
- `docs/design/evidence/diorama/`: desktop/mobile screenshots of both eras, unlit/lit future, completed puzzle and raw measurements.
- `scripts/check-diorama.mjs`: browser capture, puzzle checks and frame sampling against a running local server.

## Asset and performance measurements

| Runtime plate |                 Bytes |
| ------------- | --------------------: |
| 1986          |               320,190 |
| 2066 dark     |               326,486 |
| 2066 lit      |               316,526 |
| **Total**     | **963,202 (941 KiB)** |

Original PNGs total 8,629,136 bytes and are not shipped to the browser. Three decoded RGBA plates have an estimated 18 MiB pixel footprint, excluding browser/compositor overhead. Built proof-specific JS: about 9.4 kB raw / 3.2 kB gzip; CSS: 7.6 kB / 2.4 kB gzip; shared React runtime: 219.4 kB / 68.5 kB gzip. This entry point requests no fonts.

Chrome 156.0.8078.47 on this Windows machine, production build, 1440×1000 desktop and 390×844 mobile viewport, device scale 1. Three 2.2-second transition samples per viewport: all six have p95 frame interval 16.7 ms and zero intervals above 25 ms. Means span 10.8–11.1 ms. These are requestAnimationFrame observations, not GPU presentation timestamps or measured phone performance. The full local regression suite ran concurrently. No universal FPS guarantee is inferred.

No requests during interaction/frame samples. No browser errors, missing plates or horizontal overflow. Reduced motion resolves immediately (`0s`). Plates load before the room is exposed. Only finite CSS opacity transitions run after actions; no production animation loop, timer or runtime AI call.

## Validation

- TypeScript app and worker checks: passed.
- Vitest: 67 tests passed across four files.
- Production build: passed.
- Existing Playwright suite: 25 passed in 2.2 minutes against local workerd, including separate browser contexts for multiplayer.
- Proof-specific Playwright: desktop and phone puzzle completion, invalid choices, reset, asset load, reduced motion, overflow, browser errors and network checks passed.
- Real phones, Safari, Firefox, screen-reader interaction and physical GPU frame presentation remain unverified.

## Branch preservation

Created from `design/cinematic-room` at `7309af143bf874e4de60fd9df1bde64ea4f24d8c`; that ref was not moved. The local `work/leave-the-light-on` already points to `a748a73742b4b5c5123abd19f2101c09ef144b7b`; the user-specified protected commit `229c86a` remains present. Neither was changed. The pre-existing working change in `TEST_REPORT.md` was preserved.

Latest interface capture: desktop p95 frame intervals 16.7, 16.8 and 25.0 ms, with seven intervals over 25 ms across three samples. Phone viewport p95 is 16.7 ms in all three samples, with none over 25 ms. Earlier samples were steadier; the saved final measurements retain this variation rather than claiming constant 60 FPS. Compact 320×568 and landscape 844×390 control/overflow checks passed. Notes dismissal, keyboard focus return, complete puzzle flow and zero interaction-network checks passed.
