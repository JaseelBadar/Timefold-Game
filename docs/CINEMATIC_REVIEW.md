# TIMEFOLD visual approval review

29 October 2026 (India). Revision branch: `revision/cinematic-onboarding`, based on the verified `b3dbe2f` head of `integration/diorama-game`. Public preview remains at application commit `e6d9567`; this revision has not been deployed or merged. **Visual approval is pending.**

## Direction and scope

The original room is the hero. The opening presents it as a field guide in three eras, with a restrained entrance and manually advanced chapters. There is no autoplay, sound, wait gate or puzzle solution. It explains separate devices, different clues and controls, changes traveling forward, two/three-player roles, voice or Relay, optional hints and untimed play. Skip and Escape dismiss it; How to play reopens it in every phase.

The full-game pass retains Alegreya's narrative voice and Barlow Condensed's instrument lettering. Small labels become readable, parchment notes have stronger hierarchy, copper marks the current step, and dark green controls share consistent selected/hover states. Lobby cards use the approved era plates. Phone layouts place clues before the roster and recovery controls. Relay's message metadata and composer, puzzle maps, notes, timer, hints, exit and personalized ending use the same visual system.

No new art, fonts, dependencies or runtime services. The six plates and three font files are byte-identical to the base. No shared rules, Worker code, private clue projection or deployment configuration changes.

Static previews render a single lit plate, avoiding redundant dark/lit layers in the new lobby and opening. Live gameplay retains its original lighting transition.

## Local preview and screenshots

Open the [comparison gallery](design/evidence/cinematic/index.html) for desktop and phone views. The before landing captures were taken from the clean base before edits at 1440×1000 and 390×844. Original complete-game evidence is preserved in `design/evidence/integration/`; after views come from the real independent three-context game test, not mocked game state. Game screenshots contain puzzle clues and are reviewer evidence, not onboarding content.

| View              | Before                                                         | After                                                                                                                                                |
| ----------------- | -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Landing, desktop  | [Before](design/evidence/cinematic/before/landing-desktop.png) | [After](design/evidence/cinematic/after/landing-desktop.png)                                                                                         |
| Landing, phone    | [Before](design/evidence/cinematic/before/landing-mobile.png)  | [After](design/evidence/cinematic/after/landing-mobile.png)                                                                                          |
| Opening           | No guided sequence                                             | [Desktop](design/evidence/cinematic/after/opening-1-desktop.png), [phone](design/evidence/cinematic/after/opening-1-mobile.png)                      |
| How to play       | No guided sequence                                             | [Desktop](design/evidence/cinematic/after/opening-2-desktop.png), [phone reading view](design/evidence/cinematic/after/opening-2-mobile-reading.png) |
| Relay explanation | No guided sequence                                             | [Desktop](design/evidence/cinematic/after/opening-3-desktop.png), [phone reading view](design/evidence/cinematic/after/opening-3-mobile-reading.png) |
| Lobby, desktop    | [Before](design/evidence/integration/lobby-1986.png)           | [After](design/evidence/cinematic/after/lobby-1986.png)                                                                                              |
| Lobby, phone      | [Before](design/evidence/integration/lobby-2066.png)           | [After](design/evidence/cinematic/after/lobby-2066.png)                                                                                              |
| Power, desktop    | [Before](design/evidence/integration/power-1986.png)           | [After](design/evidence/cinematic/after/power-1986.png)                                                                                              |
| Wall, desktop     | [Before](design/evidence/integration/wall-2026.png)            | [After](design/evidence/cinematic/after/wall-2026.png)                                                                                               |
| Sequence, phone   | [Before](design/evidence/integration/sequence-2066.png)        | [After](design/evidence/cinematic/after/sequence-2066.png)                                                                                           |
| Escape, phone     | [Before](design/evidence/integration/escape-2066.png)          | [After](design/evidence/cinematic/after/escape-2066.png)                                                                                             |
| Ending, desktop   | [Before](design/evidence/integration/ending-1986.png)          | [After](design/evidence/cinematic/after/ending-1986.png)                                                                                             |
| Ending, phone     | [Before](design/evidence/integration/ending-2066.png)          | [After](design/evidence/cinematic/after/ending-2066.png)                                                                                             |

The after directory also contains every stage for all three years and accessibility/performance JSON. Automated checks and their actual outcome are recorded in TEST_REPORT.md.

## Approval boundary

Review the opening's tone and pacing, phone readability, lobby art, and the station/Relay/ending typography before any promotion. The optional guide leaves active room time running; it explicitly advises using Pause first. Native dialogs support scrolling on short screens and restore focus when dismissed. Preferences may be unavailable in private browser modes; help still closes and entry still works.

This bounded pass does not establish fresh-player comprehension, real iPhone/Safari behavior, Firefox behavior, screen-reader usability or production-edge readiness. Those existing human release gates remain. No deployment, merge, production change or public smoke is authorized by this review artifact.
