# TIMEFOLD: a room that remembers

Prototype branch: `design/cinematic-room`. Release baseline: `229c86aaf17a33d0aef2f9307724b28a22adf418`. PR #1 and the public deployment are unchanged. Review: 28 October 2026.

## The visual direction

A miniature theatre, with the same objects ageing in place. A recessed side window, bevelled cabinet fronts, contact shadows and foreground silhouettes create depth. Warm plaster and brass in 1986 become repaired green enamel in 2026 and weathered blue-grey surfaces in 2066. The brass lamp remains the constant. Newsreader and IBM Plex Sans preserve the existing identity; paper station panels keep clues readable and controls accessible.

The functioning slice covers the actual multiplayer room, a successful past-to-future power change, the wall projection and the shared escape. A short conduit echo precedes reflected lamp light. It settles in 1.38 seconds. Advancing stages keeps the consequence on screen while focus announces the next station. Controls are immediately usable. The ending opens three door leaves with finite perspective transforms and removes the stopped countdown and completed puzzle navigation from the composition. Existing contributions and unanimous replay remain.

The phone scene fills its width instead of shrinking into a 160-pixel letterbox. Native controls retain focus and touch targets. Illustrations consume only the existing filtered GameView; no private solution symbols are added to the room. Worker, protocol, game rules, dependencies and deployment configuration are unchanged.

## Performance and quality design

SVG gradients, planes and static patterns provide depth. New scene animation uses opacity and transforms, with no animated filters, camera tracking, large textures, WebGL or perpetual render loop. React memoisation separates the room from countdown redraws. No animation state or frames are sent to Cloudflare.

Simpler lighting removes optional grain, halo and framing layers and skips motion. It is selected automatically for Save-Data, reported memory at or below 4 GB, or four or fewer CPU cores. These are conservative capability hints, not an FPS governor. A persistent local comfort setting overrides them. Reduced motion independently skips all transitions while preserving illuminated and open states. Missing capability APIs fall back to the full SVG scene.

## Evidence

Three runs per scenario and phase, three seconds each. Chromium headless with SwiftShader software rendering; 1440 × 1000 desktop and 390 × 844 phone-sized viewports at DPR 1. CPU4 is synthetic throttling. These are browser scheduling observations, not physical-device or presented GPU-frame tests.

| Scenario / phase      | Baseline worst p95, ms | Prototype worst p95, ms | Frames >25 ms, baseline → prototype | Worst interval, baseline → prototype, ms |
| --------------------- | ---------------------: | ----------------------: | ----------------------------------: | ---------------------------------------: |
| desktop / idle        |                   16.8 |                    16.8 |                               0 → 0 |                              16.8 → 16.8 |
| desktop / arrival     |                   16.7 |                    16.8 |                               0 → 0 |                              16.8 → 16.8 |
| desktop / ending      |                   16.8 |                    16.8 |                               0 → 0 |                              16.8 → 16.8 |
| mobile / idle         |                   16.8 |                    16.7 |                               0 → 0 |                              16.8 → 16.8 |
| mobile / arrival      |                   16.8 |                    16.8 |                               0 → 0 |                              16.8 → 16.8 |
| mobile / ending       |                   16.8 |                    16.8 |                               0 → 0 |                              16.8 → 16.8 |
| mobile-cpu4 / idle    |                   16.8 |                    16.8 |                               0 → 0 |                              16.8 → 16.8 |
| mobile-cpu4 / arrival |                   16.8 |                    16.8 |                               1 → 4 |                              33.4 → 33.4 |
| mobile-cpu4 / ending  |                   16.8 |                    16.8 |                               2 → 3 |                              33.4 → 33.4 |

Raw samples: [baseline](evidence/baseline/measurements.json), [prototype](evidence/prototype/measurements.json). Each sample records actual loaded entry assets, main-thread task/layout/style time, long tasks, animation count and outgoing socket frames. All samples finish with zero running animations. Idle and remote-light samples send zero frames from the observing player; the ending sends the one expected exit action. No visual-only message is introduced.

| Entry assets       | Baseline bytes | Prototype bytes |         Change |
| ------------------ | -------------: | --------------: | -------------: |
| JavaScript + CSS   |        280,271 |         289,494 | +9,223 (3.29%) |
| Same gzip settings |         85,667 |          88,289 | +2,622 (3.06%) |

Fonts and dependencies are unchanged. Only assets referenced by the built entry page are counted; retained older build files are excluded. No textures or image downloads were added to gameplay.

The 1× samples support the 60 Hz scheduling target in this environment. Sparse trials and software rendering do not establish a hardware FPS guarantee or a statistically reliable speed improvement. Under 4× CPU throttling, the light and ending samples had seven intervals over 25 ms versus three in the baseline, across 18 seconds per version. The worst interval stayed at 33.4 ms. This tail regression is a release risk even though p95 stayed flat; use simpler lighting on constrained devices and verify the real devices before integration.

### Rendered comparison

| View                 | Release baseline                                 | Prototype                                        |
| -------------------- | ------------------------------------------------ | ------------------------------------------------ |
| Desktop              | [Before](evidence/baseline/desktop-dark.png)     | [After](evidence/prototype/desktop-dark.png)     |
| Phone-sized viewport | [Before](evidence/baseline/mobile-dark.png)      | [After](evidence/prototype/mobile-dark.png)      |
| Restored lamp        | [Before](evidence/baseline/desktop-room-lit.png) | [After](evidence/prototype/desktop-room-lit.png) |
| Three-era escape     | [Before](evidence/baseline/desktop-ending.png)   | [After](evidence/prototype/desktop-ending.png)   |

The final desktop, mobile, restored lamp, three-era ending and reduced-motion/simple-lighting screenshots were inspected. Screenshots show independent automated browser sessions, not human or physical-device testing.

### Regression evidence

Both TypeScript checks, 67 unit tests and 25 local browser/integration tests passed with zero retries after reconstruction. Coverage includes two/three-player escape, replay, reconnection, private clues, keyboard focus, inline errors, relay access, 320px reduced motion, visual fallback parity, the light staying in frame, and both action-order protocol cases. The export helper was checked separately: 27 unique SVG definition IDs, all references resolved.

## Integration decisions

| Major change                                          | Recommendation          | Release condition                                                                                                                 |
| ----------------------------------------------------- | ----------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Perspective SVG room, era materials and lighting      | Integrate conditionally | Check dark surfaces on a physical phone in normal ambient light. This is the clearest visual improvement in my review.            |
| Finite light arrival and stage framing                | Integrate together      | The consequence must stay visible. Check whether the return to the room creates too much scrolling for a first-time phone player. |
| Width-filling mobile composition and tactile controls | Integrate               | Larger art without overlapping or replacing accessible controls; existing 320px regressions remain required.                      |
| Opening door leaves and quieter ending                | Integrate conditionally | Verify SVG transform origins in Safari and watch the three-scene transition on hardware.                                          |
| Capability-based simpler lighting                     | Integrate               | Keeps the same information and final states, with a local override.                                                               |
| Real 3D, parallax camera and particles                | Reject for this release | No demonstrated visual benefit justifies another renderer, maintenance burden or continuous GPU work in this fixed-view puzzle.   |

These are art-direction judgments, not feedback from human players. The prototype is more dimensional and coherent, but automated success alone is not enough to replace the proven candidate.

## Remaining gates and fallback

Physical iPhone/Safari, Android and desktop-GPU checks remain. Dark-room legibility, thermal behaviour, battery impact and first-time comprehension are not verified. If those checks cannot fit before submission, release `229c86a` and keep this branch separate.

No public tests or Cloudflare resource mutations were performed. Do not deploy this prototype automatically when the quota resets. A later integration decision should use the existing bounded public-verification handoff. If integrated, regenerate the competition cover from the chosen artwork. Existing release submission assets remain unchanged; the export helper namespaces independently rendered SVG definitions to prevent cross-era collisions.

The workspace reset discarded the earlier uncommitted prototype and evidence. The source was reconstructed against the exact release baseline, checkpointed on GitHub, and all evidence retained here was regenerated. This report supersedes preliminary performance figures in the conversation.

## Local reproduction

```sh
npm ci
npx playwright install chromium
npm run check
node scripts/measure-visuals.mjs prototype
```

The measurement script serves the current production build on loopback port 8790 using `wrangler dev --local`, creates three independent browser contexts per trial and closes them afterward. Use `TIMEFOLD_CHROMIUM_PATH` only when an installed Chromium executable is required. Baseline runs use a production build of `229c86a` and `TIMEFOLD_LOCAL_ASSETS` pointing to that build. Clear `TIMEFOLD_BASE_URL` before running the normal regression command so it uses local workerd.
