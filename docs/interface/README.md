# Interface and narrative revision

## Instrument finish — 31 October 2026

The latest twelve-image review is addressed by `instrument-finish.css` and shared original SVG marks. Newsreader 400/500 now provides the prose face; local IBM Plex Sans remains on controls and labels, and Cinzel on headings. Newsreader is an authored Production Type design distributed by the already installed Fontsource package. Its SIL OFL is included in `OFL-Newsreader.txt`. Paragraph justification applies to long briefing/reading passages; short operational clues retain natural spacing.

The footer shares the masthead's actual wordmark component and gains an engraved backplate, wired era instrument and recessed light emblem. Introduction chapters include an Observe/Compare/Change protocol diagram instead of a large empty gap. Matched preparation and launch cases frame the lobby controls, and live readiness reasons underneath Begin experiment derive only from existing snapshots. The channel rail, recovery equipment, puzzle cases and four stage-index plates use the same brass/enamel/paper vocabulary. `evidence/instruments/` contains actual desktop and phone renders. Custom brass pointer, action reticle and text cursors use small local SVGs, no pointer-tracking script; native fallbacks remain available.

Settings dismisses on navigation, outside interaction or actual page/guide scrolling, while scrolling inside its own equipment panel leaves it open. A small queued layout scroll when opening does not immediately dismiss it. Copy room code now writes only the visible eight-character code; invitation URLs remain accepted by joining. Clipboard rejection provides a manual-selection instruction.

Music attempts to unlock once after page load, respecting persisted mute, hidden tabs and suspended games. If browser policy permits it, playback begins without a click. If policy blocks it, the first pointer/key gesture resumes the same audio context. No timers retry autoplay and no media is fetched while a blocked context remains suspended. Explicit Chromium permitted/blocked-policy tests use CDP evaluations with `userGesture: false` so inspection itself cannot accidentally unlock playback. Safari's first-gesture requirement cannot be bypassed; physical-device acceptance is still outstanding. Score assets, independent 50% defaults, mute and original effects are unchanged.

All changes are client presentation. Worker/shared rules, reconnection, security and quota implementations remain untouched. No deployments or paid/external runtime resources are introduced.

## Previous interface pass

This pass responds to the twelve supplied screenshots without changing the multiplayer rules, room art, films or sound engine.

- The introduction has an opaque reading surface; the underlying home content is hidden while its modal is open. The live film remains around it, and the observation diorama retains its local physical motion. Mobile navigation follows the text instead of covering it.
- IBM Plex Sans replaces the previous body and control faces throughout the game. Cinzel remains on headings and era numerals. Both are locally served, not external font requests or operating-system defaults. IBM Plex Sans 400/500/600 comes from the already installed `@fontsource/ibm-plex-sans` package under the included SIL Open Font License; no dependency was added. Normal browser glyph fallback remains available for symbols and unsupported characters.
- Homepage, room-entry and chapter prose now explain the experiment, interdependent evidence and stakes in greater detail. The homepage removes duration estimates and uses accurate co-op, cross-device and sign-up information. Cross-device refers to browser play; it does not claim native console editions.
- Still Scene lives inside Settings in both the introduction and the game. Its persistence and reduced-motion behavior are unchanged.
- A metal selector distinguishes creating and joining; icon-led navigation, connected-era rails, a readable lobby briefing, live timeline presence and a fuller footer replace the sparse arrangements. Presence derives only from existing room snapshots and generates no transport traffic.
- The lobby explains countdown versus exploration without advertising a short game duration. The real countdown remains visible during timed play, preserving informed play and existing rules.

`evidence/` contains desktop, phone and 320px captures. Browser checks cover modal separation, loaded fonts, Settings comfort controls, responsive bounds and navigation icons, alongside the existing full multiplayer and accessibility suite. Existing reduced-motion/hidden-tab handling and local audio/video provenance continue to apply.

## Release typeface

Oxanium by The Oxanium Project Authors replaces Plex on controls and inscriptions in the submission release. Original variable TTF (43,536 bytes) and SIL OFL are served under `public/proof/fonts/`, downloaded from `https://github.com/google/fonts/tree/main/ofl/oxanium`. No remote font service is used during play. Newsreader prose and Cinzel headings remain local. The new release cover is an HTML composition of the existing three-era art, not a gameplay screenshot; source `submission/release-cover.html`.
