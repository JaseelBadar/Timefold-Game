# TIMEFOLD spatial presentation review

29 October 2026 (India). Isolated branch `revision/spatial-presentation`, based on the approved cinematic revision `6748d3d`.

The room now fills the landing composition and continues behind the interface as an era-specific backdrop. Framed observation windows, recessed instruments, tactile keys, metal cases, parchment inserts and engraved lettering carry the same material language through the opening, lobby, puzzles, Relay, recovery and ending. The original environment artwork and fonts are unchanged.

On a mouse or trackpad, the picture plane moves at most six horizontal and four vertical pixels behind its fixed foreground frame. Small buttons use CSS perspective and short press travel. There is no idle camera loop, automatic orbit, particle field, video background, blur animation or new rendering dependency. Phones remain still. The optional Still scene preference persists locally; device reduced motion also suppresses scene movement. The game continues to work when preference storage is unavailable.

This is a layered **2.5D presentation**, not a new freely navigable 3D world. The original plates are **1536 × 1024**, not native 4K. Replacing them or rebuilding the game in a 3D engine would exceed this bounded revision and its approved asset scope. The full-screen perspective prototype was removed after measurements missed the frame budget; the final implementation uses cheaper layered parallax.

## Review locally

- [Playable local preview](http://127.0.0.1:8796/): move the pointer across the room artwork, then try Still scene.
- [Desktop and phone comparison gallery](design/evidence/spatial/index.html): before is the approved cinematic revision; after is this branch.
- Evidence includes the opening chapters, landing, lobby, every puzzle phase and ending. Game screenshots contain clues and are reviewer-only material.

All game evidence comes from real independent browser contexts connected to the local Worker. No fabricated room state or public room was used. The previous cinematic and integration evidence remains intact.

## Validation and approval boundary

See the newest section of `TEST_REPORT.md` for measured frame intervals, the full test gate, accessibility checks and bundle sizes. Local headless Chromium measurements are not a guarantee for every GPU, phone or browser. Physical phones, Safari/Firefox, assistive-technology usability and fresh-player acceptance remain release checks.

The cinematic direction was approved; this spatial revision is ready for a further visual decision before promotion. No deployment, merge, production configuration change, server-rule change, new art or dependency is included.
