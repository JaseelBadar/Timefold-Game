# Final cinematic pass — 28 October 2026

Continued the saved interface implementation `0c6b8eb`, preserving the cinematic room from `a7654fa`. Verified checkpoint: `b4a94bf`. This completes the bounded creative pass on `design/cinematic-room`.

The room is larger and higher in the composition. Compact navigation, unboxed instructions, era-colored paper clues, mechanical controls, chronological lobby illustrations and a brass Relay control now share the room's visual language. Phone layouts preserve full-width artwork and readable clues; the prototype's 320px lobby/Relay overflow is fixed. The last joined sentence in the phone entry heading is corrected. Existing typography, gameplay, private projections and accessible focus remain intact.

## Matched visual evidence

| View             | Before (`a7654fa`)                                 | Final                                            |
| ---------------- | -------------------------------------------------- | ------------------------------------------------ |
| Desktop gameplay | [Before](evidence/before-final/desktop-dark.png)   | [After](evidence/final-pass/desktop-dark.png)    |
| Phone gameplay   | [Before](evidence/before-final/mobile-lit.png)     | [After](evidence/final-pass/mobile-lit.png)      |
| Desktop lobby    | [Before](evidence/before-interface/1440-lobby.png) | [After](evidence/final-interface/1440-lobby.png) |
| 320px lobby      | [Before](evidence/before-interface/320-lobby.png)  | [After](evidence/final-interface/320-lobby.png)  |
| 320px Relay      | [Before](evidence/before-interface/320-relay.png)  | [After](evidence/final-interface/320-relay.png)  |
| Ending           | [Before](evidence/before-final/desktop-ending.png) | [After](evidence/final-pass/desktop-ending.png)  |

Inspected actual local browser renders, including 320px ending and phone puzzle controls. Automated transition checks exercise real remote light arrival, stage changes and shared escape, ensure the light stays in the viewport and animations settle, and verify reduced-motion/simple-lighting states.

## Performance

Both builds measured serially on the same Windows host with Node 24.22.1, Chromium 156.0.8078.4 headless and SwiftShader software rendering, DPR 1. Three independent-context multiplayer games per scenario; three-second samples of idle, remote light arrival and ending per game. Desktop 1440×1000, phone 390×844, phone with synthetic 4× CPU throttling. Source and raw results: `scripts/measure-visuals.mjs`, [before](evidence/before-final/measurements.json), [final](evidence/final-pass/measurements.json).

| Scenario / phase    | Worst p95 before → final (ms) | Intervals >25ms before → final | Worst interval before → final (ms) |
| ------------------- | ----------------------------- | ------------------------------ | ---------------------------------- |
| Desktop / idle      | 16.7 → 16.8                   | 0 → 0                          | 16.8 → 16.8                        |
| Desktop / light     | 16.8 → 16.7                   | 0 → 0                          | 16.8 → 16.8                        |
| Desktop / ending    | 16.8 → 16.8                   | 0 → 0                          | 16.8 → 16.8                        |
| Phone / idle        | 16.8 → 16.8                   | 0 → 0                          | 16.8 → 16.8                        |
| Phone / light       | 16.8 → 16.8                   | 0 → 0                          | 16.8 → 16.8                        |
| Phone / ending      | 16.8 → 16.8                   | 0 → 0                          | 16.8 → 16.8                        |
| CPU4 phone / idle   | 16.8 → 16.8                   | 0 → 0                          | 16.8 → 16.8                        |
| CPU4 phone / light  | 16.8 → 16.8                   | 2 → 2                          | 33.4 → 33.4                        |
| CPU4 phone / ending | 16.8 → 16.7                   | 4 → 3                          | 100.0 → 50.1                       |

No meaningful frame-pacing regression observed against the cinematic prototype. No >25ms intervals in either unthrottled build. Every sample ended with zero running animations; observers sent zero socket frames during idle/light arrival and one expected exit action during ending. CPU4 ending recorded one long task in each build (90ms before, 50ms final). Sparse samples do not establish a speed improvement. These are rAF scheduling observations, not measured physical GPU presentation or a hardware 60 FPS guarantee. The throttled tail remains a device-validation risk.

Entry JS+CSS: 289,494 → 298,208 bytes (+8,714 / 3.01%); same gzip settings: 88,289 → 90,022 bytes (+1,733 / 1.96%). Fonts and dependencies unchanged; no runtime image downloads, AI calls, animation messages or paid services added.

## Regression and acceptance

Fresh complete gate: both typechecks, 67 unit tests, build and all 25 real local Worker/browser tests pass, zero retries (2.1 minutes). Nine landing/lobby/Relay viewport checks pass with no overflow or browser errors. Actual failed/interrupted attempts are recorded in TEST_REPORT.md.

**Ready for final engineering acceptance review.** This is not production release approval. Physical iPhone/Safari and Android, actual GPU frame pacing, assistive technology and fresh-player comprehension remain unverified. Reduced motion and simpler lighting remain available and tested. Public multiplayer and deployment were deliberately not run. The protected release branch remains at `a748a73742b4b5c5123abd19f2101c09ef144b7b`; no merge or release modification.
