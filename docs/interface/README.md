# Interface and narrative revision

This pass responds to the twelve supplied screenshots without changing the multiplayer rules, room art, films or sound engine.

- The introduction has an opaque reading surface; the underlying home content is hidden while its modal is open. The live film remains around it, and the observation diorama retains its local physical motion. Mobile navigation follows the text instead of covering it.
- IBM Plex Sans replaces the previous body and control faces throughout the game. Cinzel remains on headings and era numerals. Both are locally served, not external font requests or operating-system defaults. IBM Plex Sans 400/500/600 comes from the already installed `@fontsource/ibm-plex-sans` package under the included SIL Open Font License; no dependency was added. Normal browser glyph fallback remains available for symbols and unsupported characters.
- Homepage, room-entry and chapter prose now explain the experiment, interdependent evidence and stakes in greater detail. The homepage removes duration estimates and uses accurate co-op, cross-device and sign-up information. Cross-device refers to browser play; it does not claim native console editions.
- Still Scene lives inside Settings in both the introduction and the game. Its persistence and reduced-motion behavior are unchanged.
- A metal selector distinguishes creating and joining; icon-led navigation, connected-era rails, a readable lobby briefing, live timeline presence and a fuller footer replace the sparse arrangements. Presence derives only from existing room snapshots and generates no transport traffic.
- The lobby explains countdown versus exploration without advertising a short game duration. The real countdown remains visible during timed play, preserving informed play and existing rules.

`evidence/` contains desktop, phone and 320px captures. Browser checks cover modal separation, loaded fonts, Settings comfort controls, responsive bounds and navigation icons, alongside the existing full multiplayer and accessibility suite. Existing reduced-motion/hidden-tab handling and local audio/video provenance continue to apply.
