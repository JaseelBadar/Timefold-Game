# TIMEFOLD: LEAVE THE LIGHT ON

## Build specification v1.0 | 26 October 2026

**Implementation note:** This is the original authored design. The current build decision and explicit deviations are in `DECISION.md` and `STATUS.md`; actual evidence is in `../TEST_REPORT.md`. The original design task below was planning-only. The subsequent execution brief authorizes implementation on the dedicated branch.

**Handoff:** complementary product design for the existing `timefold-game` multiplayer foundation. **Target submission:** 29 October 2026. This document authorizes no repository changes or deployment. The engineering agent should adapt its existing implementation to the observable behavior specified here, rather than rebuild the foundation.

**Product promise:** One room. Eighty years. You can only leave together.

**Scope:** one authored escape experience, two or three players, three curated puzzle configurations, first-time active play targeted at 5-8 minutes. No account, installation, payment, live AI, or microphone permission. Actual play duration and enjoyment remain unverified until playtesting.

## 1. Critical assessment and design decision

The time-separated co-op premise is already established. Rusty Lake's _The Past Within_ explicitly assigns one player to the past and another to the future. _Tick Tock: A Tale for Two_ distributes information across separate screens. _We Were Here_ builds its puzzles around asymmetric roles and communication. These are inspirations and comparators, not claims that TIMEFOLD invented their conventions. [S1-S3]

The design contribution proposed here is a compact, live reconstruction of the same physical room: connect an old circuit, open an aperture, preserve or orient its lens, and watch the consequences arrive in another year. Three-era play and a deliberately designed two-era adaptation support that contribution. This combination is not evidence of unprecedented originality.

| Criterion, weight          | Opportunity                                                            | Main risk                                                | Required evidence                                                                                     |
| -------------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Execution, 25%             | Immediate, consequential changes across independent devices            | A beautiful interface hiding stale or inconsistent state | Two-device and three-device completion, recovery and invalid-action checks                            |
| Creativity, 25%            | The room itself becomes the shared puzzle and changes through time     | Familiar premise reduced to ordinary passcodes           | Players notice and describe a change caused by another era; show the aperture and beam transformation |
| Usefulness/value, 25%      | A short social activity that rewards explaining, listening and helping | One dominant solver directing passive players            | Every participant supplies indispensable information; remote play works through text alone            |
| Polish/thoughtfulness, 25% | An authored room, clear controls and a quiet emotional ending          | Too much lore, inaccessible clues or an abrupt failure   | Unassisted onboarding, readable phone layout, graceful timeout and reconnection                       |

**Decision:** build this compact version. Its puzzles are deliberately approachable. Its competitive strength must come from coherent causality, mutual dependency, clarity and execution. Do not market it as the first time-travel co-op game or as a proven educational intervention.

**Feasibility:** one reusable 2D room illustration with three era treatments, discrete object states and fixed data tables. No physics simulation, 3D navigation, freehand drawing or procedural puzzle generation. Integration cost depends on the foundation currently being built and has not been inspected in this design task.

## 2. Session, room and communication contract

### Entry and onboarding

Landing copy:

> TIMEFOLD
> Leave the light on.
> Escape the same room from different years.
> 2-3 people. About 5-8 minutes. Phones or laptops.

Two primary actions: **Create room** and **Join room**. Join accepts an invitation URL or a six-character room code; normalize case and surrounding whitespace. Omit easily confused characters when generating codes. Invalid, expired, full and already-started rooms have different errors and a visible route back.

Lobby shows code, working **Copy invitation** action, player names, connection state and role assignments. Names are 1-20 characters, rendered as text; suggest a default rather than requiring personal information. Let players change or swap eras before starting. Role assignment changes clear readiness. Rooms have a maximum of three players and require at least two.

Everyone sees this instruction before tapping **Ready**:

> Same room. Different years. Your screen holds something the others need. Describe what you see and watch their changes arrive. Sit together, use a call, or type in the relay. Nothing requires fast tapping.

Second, persistent rule:

> Changes to objects travel forward. Clues can travel in any direction.

The experiment's exit lock is explicitly shared across the fold: decoding it in the future releases every occupied era's door. This is the fictional exception to ordinary one-way physical causality, not an unexplained backward change.

The creator starts only when all occupants are connected and ready. In the lobby, the creator may remove an offline occupant to free a slot; that person can rejoin if space remains. Do not silently ignore a reserved third role when starting with two players. Freeze membership and era assignment for the run. Begin the clock when the opening room becomes interactive, not during invitations or lobby reading. A disconnected creator must not prevent already-started players from interacting after reconnection.

### Communication is a launch feature

Include a simple room-only text **Relay**, usable in lobby and play. Each message has name, year and text. Maximum 240 characters per message; retain the latest 50. Send on Enter, support an explicit Send button, and prevent accidental repeated submissions. Messages must be rendered as text. No public feed, image uploads, voice infrastructure, accounts or external service dependency.

On phones, a persistent **Relay** button shows unread count and opens a dismissible sheet. Closing it returns to the same clue and scroll position. Text-only players must be able to finish before the normal timer using the available hints if needed. Settings are available before readiness and during play.

### Two-player adaptation

| Item                             | Three players           | Two players                                |
| -------------------------------- | ----------------------- | ------------------------------------------ |
| Occupied eras                    | 1986, 2026, 2066        | 1986 and 2066                              |
| 2026 routing chart, puzzle 1     | 2026                    | 1986, labeled “2026 maintenance copy”      |
| Conduit bridge control, puzzle 1 | 2026                    | 2066, as the inherited bridge              |
| Clear-passage map, puzzle 2      | 2026                    | 1986, in the same maintenance copy         |
| Lens direction control, puzzle 2 | 2026                    | 2066, as the inherited lens                |
| Movement recipe, puzzle 3        | 2026                    | 2066, engraved on the inherited lens frame |
| Exit readiness                   | All three occupied eras | Both occupied eras                         |

These are inline panels and controls in the occupied years. There is no timeline switching, automated teammate, unattended 2026 screen or third-person requirement. Future controls in two-player mode change only 2066. Do not animate those actions backward into 1986. Two-player copy refers to “both years”; three-player copy refers to “all three years.”

## 3. Room, pacing and progression

**Setting:** a small observation room abandoned and repaired across eighty years. A failed experiment has folded its occupants across time. A brass lamp, inspection wall and exit occupy exactly the same positions in every era.

Opening room copy: “The experiment folded this room across time. The exit beacon is dark. Restore its light, then bring everyone to the door.” Show the current role's Power clue immediately; do not add a blocking story slideshow.

**Only three stations:** Power on the left, Wall in the center, Door on the right. No inventory, free movement, searching tiny pixels or unmarked interactive decoration. A small room illustration establishes place; clearly labeled controls perform every interaction. The current station expands by default. Prior clues remain locally accessible in **Your notes**.

| Beat                     | Target for a first-time group | Required experience                                            |
| ------------------------ | ----------------------------- | -------------------------------------------------------------- |
| Read opening and inspect | 20-30 seconds                 | Understand different screens and how to communicate            |
| 1. Wake the room         | 60-90 seconds                 | An old connection visibly lights a later room                  |
| 2. Make a window         | 110-150 seconds               | Combine spatial clues, open the right shutter, orient the lens |
| 3. Read the light        | 100-150 seconds               | Translate a projected sequence using three perspectives        |
| Leave together           | 15-25 seconds                 | Each person commits to the exit, then sees the shared ending   |

These are pacing hypotheses, not measured results. Experienced groups may finish faster; never insert artificial waits to reach five minutes. First visible cross-era response should occur within 30 seconds of active play, even before puzzle 1 is solved.

Progression is strictly **Power -> Wall -> Door code -> Door readiness -> Won**. Time expiration can interrupt any active step. Physical changes accumulate forward within a step. Successful steps lock their relevant controls and cannot be undone, while their clues stay readable. Future stations may be inspected for context but show an explicit prerequisite rather than accepting premature actions.

## 4. Exact puzzle design

### Common vocabulary

Four icons have both drawings and permanent visible names: **SUN** (circle with eight rays), **WAVE** (three horizontal wave lines), **LEAF** (pointed oval with a stem), **STAR** (five-point star). Use original simple line drawings, never emoji, unfamiliar glyph names or color-only distinctions.

Coordinates are always relative to the displayed wall, without mirroring: rows **TOP, MIDDLE, BOTTOM**, columns **LEFT, CENTER, RIGHT**. Two-by-two projection positions are **TL** top left, **TR** top right, **BL** bottom left, **BR** bottom right. Spell these out in the UI and accessible names.

The complete configurations are in section 5. Configuration A below is the canonical walkthrough. All clue text must derive from the chosen configuration; never mix a static A clue into B or C.

### Puzzle 1: Wake the room

**Objective:** “Restore a continuous light to the future lamp.”

| Era  | Exact information in configuration A                                                                                 | Interaction                                               |
| ---- | -------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| 1986 | Four feed sockets A, B, C, D. “Connect one feed. Later repairs changed the routing.”                                 | Select one socket; the previous selection disconnects     |
| 2026 | Routing chart: SUN -> A; WAVE -> C; LEAF -> D; STAR -> B. “Ask the future which coil survived.”                      | Select bridge UPPER or LOWER                              |
| 2066 | Lamp label: “Surviving coil: WAVE. Intact conduit: UPPER.” Broken lower conduit is visibly and textually identified. | Inspect and communicate; no redundant confirmation button |

**Solution A:** 2066 reports WAVE and UPPER. 2026 translates WAVE to C, tells 1986, and selects UPPER. 1986 connects C. The order of those two control changes does not matter. Solve exactly when feed=C and bridge=UPPER.

**Two players:** 1986 reads the routing chart and translates the target supplied by 2066. 2066 operates the inherited bridge. Both still supply something the other cannot access.

**Live feedback:** any 1986 feed selection changes the wire route in later occupied years; any 2026 bridge selection changes the future branch. Show an amber trace for an incomplete circuit. Until both selections are right, the future lamp remains unlit. A correct continuous circuit lights it in warm white and reveals the detector map for puzzle 2. Update labels as well as visuals. Generic event text may say “1986 changed the feed”; it must not expose someone else's private clue.

**Wrong state:** “The light does not reach the receiver. Check the coil and the intact conduit.” No life lost, time subtraction, forced delay or reset. This is the introductory handoff, not a difficult deduction. There are eight possible control combinations; guessing is possible and is not a security violation.

**On success:** lock the feed and bridge, record Power solved, expose Wall. Local success text: “A light reaches eighty years ahead.” Two-player and three-player visuals use only genuinely occupied eras for player action attribution.

### Puzzle 2: Make a window

**Objective:** “Open one clear path through the inspection wall, then aim its lens.”

The Wall station is a 3x3 array of brass covers. Four have removable latches; five have fixed bolts and are labeled “Fixed cover.” Opening another removable cover closes the previous one. Nothing is permanently cut, consumed or damaged.

| Era  | Exact information in configuration A                                                                                                                             | Interaction                                                                         |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| 1986 | Removable covers: top-left, top-right, middle-right, bottom-center. Instruction: “Find a removable cover with a clear passage and a working detector behind it.” | Open one removable cover; read its back                                             |
| 2026 | Clear-passage map: top-center, top-right, middle-right, bottom-right. Other cells are hatched as blocked. Lens has directions WINDOW and DOOR.                   | Communicate clear cells, then select lens direction after a clear aperture is found |
| 2066 | Newly lit detector map: top-left, middle-center, middle-right, bottom-right work. Other cells are marked broken.                                                 | Communicate working cells and observe the arriving beam                             |

**First solution A:** middle-right, R2C3, is the only cell that is removable, clear and backed by a working detector. Any pair of the three maps leaves two candidates, so every era supplies a necessary constraint. Use the same top/middle/bottom and left/center/right labels on all three maps. Each map also has a plain-text list of its four permitted cells.

For a wrong removable cell, show a short unsuccessful beam in later years and “No complete light path. Compare all three maps.” Keep the source clues readable. In 1986 its back reads “Blank cover”; do not reveal a new random clue. The player can immediately choose another shutter. Fixed covers remain focusable for inspection, explain that they cannot open, and never consume an action or penalty.

For the correct cell, the beam reaches the lens frame, and ONLY 1986 can read the original inscription on the shutter's back: **“POINT THE LENS TOWARD THE WINDOW.”** In later years the inscription has worn away. Lens controls now unlock. They start unselected; selecting a direction fits and aims the lens in that direction.

**Second solution A:** 1986 reports WINDOW; 2026 sets WINDOW. Wrong orientation returns “The lens catches the light, but misses the projection wall.” Both directions are clearly named. No ambiguous visual rotation, reflected controls or degree calculations.

**Two players:** 1986 also holds the clear-passage map. Comparing it with the removable covers leaves two candidates. 2066 supplies the working-detector map and operates the inherited lens. 1986 supplies the newly revealed direction, so neither player has the complete solution alone.

**On success:** lock shutter and lens, record Wall solved, illuminate the four-symbol projection in 2066, expose Door clues. The open aperture, lens and beam remain visible. This is the main causal reveal: the same part of the room changes on the other screen, rather than a generic “correct” toast.

### Puzzle 3: Read the light

**Objective:** “Find the first symbol. Follow the frame's movements. Translate the four symbols with the original key.”

| Era  | Exact information in configuration A                                           | Interaction                                 |
| ---- | ------------------------------------------------------------------------------ | ------------------------------------------- |
| 1986 | Original factory card: “FIRST SYMBOL: SUN.” Key: SUN=4, WAVE=2, LEAF=7, STAR=9 | Supply the starting symbol and translations |
| 2026 | Lens-frame movements: SAME COLUMN, SAME ROW, SAME COLUMN                       | Supply and explain the three movements      |
| 2066 | Projection: TL SUN, TR WAVE, BL LEAF, BR STAR. Four-digit door input.          | Enter four digits and select Test sequence  |

The frame's full instruction is: “Read the FIRST symbol from the factory card. Move to the other pane in the SAME COLUMN, then the SAME ROW, then the SAME COLUMN. Read the starting pane and each pane you reach.” A move always goes to the other of the two panes on that axis, never diagonally. There is no wrapping or choice between two directions. Every configuration uses an alternating three-movement recipe, visiting all four panes exactly once.

**Solution A:** SUN starts at top-left. Same column reaches bottom-left LEAF; same row reaches bottom-right STAR; same column reaches top-right WAVE. The original key yields **4792**. Only this full four-digit sequence advances the game. Nobody receives the completed positional path during ordinary play; it is derived by combining the factory card, frame and projection.

**Two players:** the movement recipe is visible on 2066's inherited frame, beside the projection. That player asks 1986 for the first symbol and translations. The original factory card remains private to 1986. No third-era action is awaited.

**Interaction rules:** one labeled text field with numeric keyboard support, exactly four ASCII digits, plus Test sequence. Pasting is allowed. Invalid length has an immediate inline error. A wrong valid sequence retains the input for editing and says “The sequence did not match. Check the first symbol, the movements, then the original key.” Give no per-digit correctness hints. No lives, artificial cooldown or punitive time loss. Do not submit automatically while typing.

**On success:** lock the code input and enter Door readiness. The future lock sends the release across the fold. No further puzzle, hidden inventory item or surprise timer begins.

### Finale: Leave together

Every occupied era gets **Stand at the door**. This is a click or tap that latches readiness; it is not a hold gesture or a timing challenge. Show each occupied year as “At the door” or “Waiting.” A second tap can withdraw that player's readiness. Require all occupied players to be connected and ready. A disconnect clears only that player's readiness and pauses the run.

When the final readiness is accepted before the deadline, win immediately in the shared game state. Open the doors together visually, then show an ending using the same room art in two or three panels.

Ending copy:

> YOU FOUND EACH OTHER.
> You never shared a year. You still found a way out together.
> Leave the light on. Someone else may need it.

Show actual elapsed active time and “Finished with extra time” if applicable. Do not invent achievements, multiplayer scores or contribution percentages. Main action **Swap years and play again**, secondary **Leave room**. Replay is a unanimous vote among the remaining connected party, returns to the lobby, advances the configuration, swaps 1986/2066 for two players or cycles 1986 -> 2026 -> 2066 -> 1986 for three, and requires fresh readiness. Never start a timer immediately after the ending.

## 5. Complete content manifests

Ship these three reviewed configurations. Select A, B or C for a room's first run, then cycle A -> B -> C -> A on replay. Freeze the selected configuration for the entire run, including refresh, timeout continuation and reconnection. Do not promise infinite puzzles: the structure and story stay the same, and after three configurations answers repeat.

### Power and Wall

| Field                        | A                      | B                      | C                      |
| ---------------------------- | ---------------------- | ---------------------- | ---------------------- |
| Routing SUN                  | A                      | C                      | B                      |
| Routing WAVE                 | C                      | D                      | A                      |
| Routing LEAF                 | D                      | A                      | D                      |
| Routing STAR                 | B                      | B                      | C                      |
| Future surviving coil        | WAVE                   | STAR                   | LEAF                   |
| Intact conduit               | UPPER                  | LOWER                  | UPPER                  |
| Correct feed                 | C                      | B                      | D                      |
| Removable covers in 1986     | R1C1, R1C3, R2C3, R3C2 | R1C2, R2C1, R3C1, R3C3 | R1C2, R1C3, R2C2, R3C1 |
| Clear passages in 2026       | R1C2, R1C3, R2C3, R3C3 | R1C1, R2C1, R3C1, R3C2 | R1C1, R1C2, R1C3, R3C3 |
| Working detectors in 2066    | R1C1, R2C2, R2C3, R3C3 | R1C2, R1C3, R3C1, R3C2 | R1C2, R2C1, R3C1, R3C3 |
| Correct shutter              | R2C3                   | R3C1                   | R1C2                   |
| Inscription and correct lens | WINDOW                 | DOOR                   | WINDOW                 |

Inscription template: “POINT THE LENS TOWARD THE {WINDOW or DOOR}.” Routing chart shows all four mappings. Render each Wall map as both a marked 3x3 diagram and a plain-text list using full row/column names. No diagram may be rotated or mirrored between eras. Pairwise map intersections contain two cells; the intersection of all three contains only the correct shutter.

### Door

| Field                         | A                     | B                     | C                     |
| ----------------------------- | --------------------- | --------------------- | --------------------- |
| Projection TL                 | SUN                   | WAVE                  | LEAF                  |
| Projection TR                 | WAVE                  | STAR                  | SUN                   |
| Projection BL                 | LEAF                  | SUN                   | STAR                  |
| Projection BR                 | STAR                  | LEAF                  | WAVE                  |
| Factory FIRST symbol          | SUN                   | STAR                  | STAR                  |
| Frame movement recipe         | COLUMN, ROW, COLUMN   | ROW, COLUMN, ROW      | COLUMN, ROW, COLUMN   |
| Derived path, validation only | TL, BL, BR, TR        | TR, TL, BL, BR        | BL, TL, TR, BR        |
| Key SUN                       | 4                     | 8                     | 6                     |
| Key WAVE                      | 2                     | 5                     | 4                     |
| Key LEAF                      | 7                     | 3                     | 2                     |
| Key STAR                      | 9                     | 1                     | 8                     |
| Ordered symbols               | SUN, LEAF, STAR, WAVE | STAR, WAVE, SUN, LEAF | STAR, LEAF, SUN, WAVE |
| Correct code                  | 4792                  | 1583                  | 8264                  |

Render the frame recipe as three numbered instructions, spelling COLUMN as “same column, up or down” and ROW as “same row, left or right.” The current corner determines the one valid direction. The derived-path row above is an answer for validation, not an extra player clue. All codes are strings, not arithmetic problems. All source keys use distinct digits; all projected symbols occur exactly once.

### Logical dependency proof

| Step          | Three-player information/action chain                                             | Two-player information/action chain                                     |
| ------------- | --------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Power         | Future target -> Present routing and bridge -> Past feed                          | Future target and bridge <-> Past routing and feed                      |
| Wall aperture | Future detector map + Present passage map + Past removable covers -> Past shutter | Future detector map + Past passage/removable-cover maps -> Past shutter |
| Wall lens     | Correct Past shutter reveals direction -> Present lens                            | Correct Past shutter reveals direction -> Future lens                   |
| Door          | Present movements + Future projection + Past first symbol/key -> Future input     | Future movements/projection + Past first symbol/key -> Future input     |
| Exit          | Each occupied player supplies readiness                                           | Each occupied player supplies readiness                                 |

There is no circular unlock: Power clues exist at the start; Power reveals the detector map; the three maps identify the shutter; its back reveals the lens direction; the correct lens reveals the projection and Door clues; the correct code exposes readiness. Each configuration has one routing answer, one three-map intersection, one required lens direction and one four-digit code. This establishes logical solvability, not measured fun.

## 6. Hints, difficulty and failure

One default difficulty, no expert selector. Lobby has **Untimed** as an accessibility option; default is an **8:00** active-play window. Every player can open settings to hide their local countdown while the shared deadline still applies. An untimed run must say “Untimed” to everyone.

**Hints:** available immediately through Need a hint. Display one tier at a time; further hints require another deliberate tap. First two tiers help the team reason. The third is labeled **Reveal this step's solution** and provides explicit configuration-derived actions. Hints are shared across the party and remain accessible. They do not silently complete steps or deduct time.

| Step  | Hint 1                                                                                                                   | Hint 2                                                                                                                                        | Exact final hint template                                                       |
| ----- | ------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Power | “2066 can see which coil and conduit survived.”                                                                          | “Use the routing chart to turn that coil's name into a feed letter. Set the bridge to the intact conduit.”                                    | “Connect feed {feed}. Set the bridge to {conduit}.”                             |
| Wall  | “The cover must be removable in 1986, clear behind it in the maintenance plan, and backed by a working future detector.” | “Each pair of maps leaves two possibilities. Compare the third map. 1986 can then read the lens direction on the back.”                       | “Open {full row and column name}. Aim the lens toward the {direction}.”         |
| Door  | “1986 knows where to start. The frame tells you how to move.”                                                            | “Read the FIRST symbol, then move between panes using each of the three axis instructions. Translate all four symbols with the original key.” | “Read {full positional path}. The ordered symbols are {symbols}. Enter {code}.” |

In two-player mode, hint copy names the maintenance copy in 1986 and inherited frame in 2066 rather than addressing a nonexistent player.

**Win:** all puzzles solved and all occupied players' readiness accepted while the run is active. Timing uses one shared authority. An action received at or after the deadline loses the timed attempt; a win accepted before it remains won even if its animation arrives later.

**Timed loss:** at 0:00, freeze puzzle mutations and show “THE WINDOW CLOSED. Your progress is safe.” Actions: **Continue without timer** and **Restart with the group**. Any connected player may continue, preserving configuration, solved steps and current controls, clearing exit readiness, and marking the run as finished with extra time if it subsequently wins. Restart is a unanimous vote; it returns to the lobby and clears the run only after agreement. Do not delete progress or force everyone to repeat the introduction because they needed more thinking time.

**Manual pause:** any player may pause; show who paused. Freeze active time and puzzle actions for everyone. Notes, Relay and settings remain usable. Any connected player may resume once all occupied players are connected. There is no ranked score, so pause cannot yield a leaderboard exploit.

## 7. Recovery, authority and anti-frustration rules

These are observable product requirements for the engineering handoff, not a request to replace the existing transport or storage architecture.

| Risk                                   | Required behavior                                                                                                                                                                                                                                                    |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Refresh, sleep or brief network loss   | Restore the same player, role, configuration, phase, controls, hints and Relay history through the normal resume mechanism; do not create a new player automatically                                                                                                 |
| One player drops                       | Mark offline after the connection layer's liveness detection, targeted at 5 seconds. Pause remaining active time at detection, disable puzzle changes and show “Waiting for {year} to reconnect.” Do not claim instant detection on a phone with a suspended browser |
| Reconnection                           | Restore full current state before enabling controls. Resume only through an explicit Continue action once everyone is connected                                                                                                                                      |
| Player never returns                   | Keep Wait and Leave available. After 90 seconds offline, offer the remaining connected players a unanimous Return to lobby vote. A fresh run may use two players; never change a running three-player puzzle into a two-player puzzle mid-step                       |
| Host disconnect                        | No host-only action is needed during play. In lobby, transfer creator controls to the longest-connected remaining player when the creator is confirmed offline                                                                                                       |
| Duplicate tab                          | A second tab using the same player identity must explicitly take over; the old tab becomes read-only. Never create two independent controllers for one era                                                                                                           |
| Fourth player or late join             | Clearly say full or already started. Do not expose private clues or displace a participant. Existing players using their resume identity may reconnect                                                                                                               |
| Conflicting, repeated or stale actions | One authoritative ordered state; actions carry run identity. Duplicate messages cannot advance twice. Old-run actions cannot affect replay. Locked steps reject edits with the current state                                                                         |
| User guesses or reads a walkthrough    | Allowed. This is cooperative recreation, with no stakes attached to hidden answers. Avoid elaborate anti-cheat or punishment systems                                                                                                                                 |
| Privacy of asymmetric clues            | Send each role only its permitted clue content and controls. Do not merely hide everybody's answers with CSS, include answer keys in the public client payload, or leak private clues through global logs                                                            |
| Accidental destructive action          | Leaving affects only that player. Restart and return-to-lobby transitions require the group votes specified above; they must not be triggered by a single accidental click                                                                                           |
| Room expiration                        | A room with no connected players expires after two hours of inactivity. A returning expired link explains that and offers a new room. Do not promise indefinite recovery                                                                                             |

Known design weaknesses to watch: the first puzzle can feel like message passing; communicating nine-cell positions may be cumbersome through text; COLUMN/ROW may be confused; 2066 has more input work in two-player mode. Keep the common coordinate labels and full cell names visible, show the movement explanation beside its recipe, preserve role-specific discoveries, keep the first puzzle short, and test the balance. Do not add arithmetic, extra ciphers or a fourth stage merely to increase duration.

## 8. Visual direction and interface

**Art direction:** a museum conservation record brought to life. Restrained architectural line work, matte paper, aged enamel, brass fittings and narrow pools of light. The room is worn but cared for. The emotional motif is maintenance across generations, rather than destruction or horror.

Use one original vector room composition at a 1000x640 design coordinate space. Power occupies approximately the left fifth, the 3x3 wall occupies the center, and the tall exit occupies the right fifth. All eras retain those positions and silhouettes. The illustration supports clearly labeled HTML controls; do not make the artwork's tiny hotspots the only input method.

| Era  | Surface / ink / accent            | Treatment                                                                                       |
| ---- | --------------------------------- | ----------------------------------------------------------------------------------------------- |
| 1986 | `#EFE4D0` / `#202B2B` / `#9A4D20` | Warm plaster, crisp brass, typewritten installation labels, unworn shutters                     |
| 2026 | `#DBE4DE` / `#182E2A` / `#1E655C` | Repainted surfaces, one visible repair patch, maintenance annotations, practical lens clamp     |
| 2066 | `#D6E2EA` / `#1B2C3D` / `#315A88` | Faded paint, hairline cracks, worn fittings, precise newer detector plate, warm surviving light |

Shared outer shell: background `#101A1D`, panels `#19272B`, main text `#F3EBDD`, muted text `#B7C5C6`, structural borders/focus `#708488`. Success `#BEE6BF`, caution `#F0C987`, error `#F2A79F`, paired with dark shell backgrounds and explicit labels. Era accents are intended against their light surfaces, not as small text on the dark shell. Verify actual rendered combinations and every interactive state.

No generic gradient background, neon purple, glass cards, emoji icons, floating particles, giant feature badges or gratuitous glitch overlays. Grain, if included, must be extremely light, static, decorative and excluded from clue surfaces. Do not imitate the characters, symbols, illustrations or story of the comparator games.

**Typography:** two locally served families: Newsreader 500 for the title and short story lines; IBM Plex Sans 400/500/600 for controls, clues and data, with tabular numerals for the timer. Fallbacks Georgia and system sans-serif. Target title 72px desktop / 42px phone; section labels 22/20px; clue/body text 18/16px with at least 1.45 line height. Essential labels at least 14px; no puzzle depends on small decorative print. Clue text is real selectable text, not baked into illustrations. Bundle font license files; do not require a live font CDN.

**Layout:** header contains TIMEFOLD, explicit year, current shared step, timer or Untimed, connection status and Settings. On desktop at 1000px and above, use two columns: approximately 62% room scene and 38% station/clues, with Relay beneath the station. Between 600 and 999px, use one column with a compact room scene and expanded station. Below 600px, room banner is about 180px high, station fills the content width, and Relay opens from a persistent bottom control. Keep current clues easy to revisit while typing.

At 320px width, every grid cell remains at least 56x56 CSS pixels, and general controls have a minimum 44x44 target. Stack controls instead of shrinking type. Support portrait, landscape, safe-area insets, browser zoom and an open mobile keyboard. No essential content under fixed bars; no horizontal page scrolling. Decorative room art may simplify on a small screen, but clue text and controls must remain complete.

**Interaction and animation:** button press feedback within 100ms locally; authoritative pending state until accepted. Never animate a confirmed remote success before receiving it. Target remote updates within 500ms on ordinary stable connections, measured during testing, without promising that under every network condition. Wire illumination 350ms, shutter movement 180ms, lens swing 250ms, door opening 650ms. Animations never gate game state. For reduced motion, use immediate state changes or a fade of at most 100ms. No flicker or screen shake.

**Sound:** optional short plug click, gentle two-note success and soft door release. If included, sound starts only after a user enables it, has one persistent on/off control, and is never needed to solve a clue. Use original or appropriately licensed assets. Ambient loops, era soundscapes and voice acting are optional and should be cut first. If audio is omitted, omit its control as well.

## 9. Accessibility requirements

- Every puzzle is solvable without hearing, color discrimination, dragging, precise timing or hover. Pair icons with names and beam states with text.
- Full keyboard operation through standard focusable controls. Enter/Space activates buttons; Escape closes the Relay/settings sheet and returns focus. Do not intercept game shortcuts while a text field has focus.
- Every grid button has a full name such as “Middle row, right column, closed.” Lens state, feed state and current step are programmatically exposed. Projection has an accessible four-position list containing only the player's permitted information.
- Aim for WCAG contrast ratios of at least 4.5:1 for normal text and 3:1 for control boundaries and focus indicators. Verify after implementation; the palette alone is not certification.
- Announce phase changes, disconnects and win/loss in a restrained live region. Do not announce every timer second or automatically read every incoming chat message. Expose unread count.
- Untimed play, pause, local countdown hiding and reduced motion are real controls. Preserve these preferences between rounds. No hidden reading-speed test or one-chance information reveal.
- Use plain English, common object names and visible examples. Puzzle solutions need no knowledge of 1986 technology, culture, mathematics, English idioms or a cipher convention.

## 10. Acceptance checklist and launch gates

**P0 is a launch blocker. P1 improves competitive quality after P0. P2 is optional.** Record results as Pass, Fail or Not tested with device/group and reproduction evidence. A claimed pass requires observation; a green build alone does not establish gameplay quality.

### P0: correctness, solvability and execution

- [ ] E01: Create, invite and join using two independent browser sessions, then three. No account or installation. Wrong/full/started/expired-room cases are distinct and recoverable.
- [ ] E02: Complete A, B and C in BOTH player modes from their actual role views. Confirm feed/conduit, cell/lens and all four code digits against section 5. No inaccessible clue, missing controller or dependency on an absent 2026 player.
- [ ] E03: Change each feed, bridge, shutter and lens setting and observe its documented effect on the other appropriate device. Earlier years do not inherit later physical edits. Verify stable-network propagation against the 500ms target; investigate consistent overruns.
- [ ] E04: Wrong actions remain reversible; solved steps lock; wrong code retains editable input; code cannot be tested before the projection exists; readiness cannot win early. No timer or progress reset from ordinary errors.
- [ ] E05: Duplicate actions, two quick changes, old-run messages and near-simultaneous final actions cause at most one authoritative transition. Separate rooms never share state or messages.
- [ ] E06: Refresh each role at each puzzle and at readiness. Test brief offline, browser sleep and reconnection. State restores, shared time pauses at detection, and no ghost third player or host dependency prevents recovery.
- [ ] E07: Exercise duplicate-tab takeover, late join, a player abandoning a trio, return to lobby and a fresh two-player run. No running-mode conversion or irreversible missing role.
- [ ] E08: Test timed loss at all stages, continuation with saved state, untimed mode, pause/resume and deadline-adjacent win. Clients agree on result. Final animations cannot reverse it.
- [ ] E09: Replay after win, timeout and lobby return. Roles swap/cycle, configuration advances, old private clues and controls disappear, and all participants must ready again.

### P0: value, usability and accessibility

- [ ] V01: Run at least four first-time sessions: two pairs and two trios. Include one trio playing remotely using only Relay. Give only the landing page and invitation; do not explain puzzle solutions aloud.
- [ ] V02: At least three of four groups finish the timed run within eight active minutes without facilitator hints. All four can finish using the built-in hints or continuation. If this fails, fix the observed blocker and retest the affected mode before launch.
- [ ] V03: Every participant can identify information they supplied that another player lacked and a concrete cross-era change they observed. Investigate any participant with more than 45 seconds of unexplained inactivity or no useful communication.
- [ ] V04: Windows Chrome/Edge plus iPhone Safari or Android Chrome complete a real cross-device run. Also inspect 320px and 390px portrait, landscape and a laptop. No clipped clue, covered button or unreadable projection.
- [ ] V05: Complete using keyboard only; check focus return, 200% zoom, reduced motion, muted audio, icon names, timer announcements and color-independent states. Perform a screen-reader pass of each puzzle's controls and clues.
- [ ] V06: A new player can find the invitation action, identify their year, open Relay, read their next task and request a hint without verbal coaching. Wrong-room errors do not dead-end.

### P1: creativity and polish

- [ ] C01: Side-by-side devices visibly demonstrate the same room changing over eighty years. At least one tester describes the aperture/beam effect without being prompted with those words.
- [ ] C02: Role swapping exposes a genuinely different view and new responsibilities; it does not merely change the background. No private clue is auto-broadcast in normal play.
- [ ] P01: One visual language across landing, lobby, puzzles, failure and ending. All three era treatments preserve object placement and maintain clue legibility. No placeholders, inactive advertised controls or inconsistent puzzle terms.
- [ ] P02: First useful remote change occurs within 30 seconds of active play. Stage transitions give clear next objectives; hints lead to progress; the shared exit feels conclusive.
- [ ] P03: Capture each test group's active duration, hints used, longest idle point, first confusion, technical failures and whether they would invite someone to play. Use those observations to make the final cut; do not substitute a numeric satisfaction score invented by the team.
- [ ] P04: Optional audio can be enabled and muted on phone and desktop; it never blocks gameplay. Reduced-motion ending remains satisfying and legible.

**Stop rule:** any unsolved P0 failure takes priority over new content, illustration detail, marketing images or sound. Analytical content validation and player testing are separate evidence.

## 11. Scope and implementation order through 29 October

| Priority      | Deliverable                                                                                                                                      | Cut rule                                                                     |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| P0, essential | Both player modes, all three discrete puzzles, exact A/B/C data, stage-specific private clues, visible causal changes, shared finish             | No substitutions with a mock multiplayer demo or a single-player walkthrough |
| P0, essential | Lobby/invitations/readiness, Relay, role-aware hints, timer/untimed/pause, timeout continuation, reconnect and replay                            | These prevent the predictable ways a short co-op game fails                  |
| P0, essential | One coherent base room in three era treatments, readable phone UI, keyboard controls, selectable clue text, simple ending                        | Simplify decorative illustration instead of dropping clarity or the ending   |
| P1, after P0  | More refined line art, tactile sound, subtle aging texture, carefully tuned light and door motion                                                | Remove individually if they threaten stability or testing time               |
| P2, optional  | Richer ambient audio, extra noninteractive story details, a fourth reviewed configuration                                                        | Add only if all P0 checks are complete and no regressions appear             |
| Out of scope  | Four-player mode, live AI clues, 3D, procedural stories, inventory, matchmaking, built-in voice, accounts, public leaderboards, a second episode | Do not start before submission                                               |

Suggested implementation sequence, preserving the current foundation:

1. On 26 October, integrate configuration A, role projections and all phase transitions in plain functional controls. Prove both modes can finish before visual refinement.
2. By 27 October, add B/C, Relay, hints, recovery and responsive room art; exercise the full correctness checklist.
3. On 28 October, run the four first-time sessions, correct their material failures and freeze puzzle rules and content. Retest changed behavior.
4. On 29 October, perform the final independent-device smoke test and prepare the agreed submission. Deployment and submission are separate tasks, outside this design handoff.

**Codex handoff instruction:** implement the behavior and clue ownership in this specification using the existing foundation. Treat section 5 as canonical content. Preserve the server's authority over configuration, phases, timer, permitted actions and outcomes. Keep tests focused on observable multiplayer behavior and puzzle correctness. Report deviations and actual verification results; do not silently invent a fourth puzzle, a bot, a new backend or alternate solutions.

## Sources and evidence boundaries

- **[S1] [Rusty Lake, The Past Within, official game page](https://www.rustylake.com/adventure-games/the-past-within.html).** Establishes the past/future co-op comparator and its communication premise.
- **[S2] [Other Tales Interactive, Tick Tock: A Tale for Two, official press kit](https://www.othertalesinteractive.com/press-ticktock).** Establishes the separate-screen information/communication comparator.
- **[S3] [Total Mayhem Games, We Were Here, official game page](https://www.wewereheregames.com/games/we-were-here).** Establishes asymmetric roles and communication as existing design patterns.

**Design validation completed:** checked all three routing tables as bijections; confirmed one correct Power setting per configuration; confirmed every pair of Wall maps leaves two candidates and all three select one shutter; derived all three Door paths and codes from the first symbol, recipe and projection; checked ownership of all 15 required clues/controls in each player mode. Computed the specified main text, muted text, era ink and era accent pairs at 4.5:1 or higher, and dark-shell boundary/focus pairs at 3:1 or higher. Rendered states and device behavior still require implementation verification.

All TIMEFOLD story, clue wording, configurations, pacing targets, interface choices and acceptance gates above are design proposals created for this handoff. No repository was inspected or changed. No coding agent, live game, deployment or human playtest was run during the design task. Scratch-only data checks validate the content tables and ownership coverage; they do not establish production behavior or enjoyment.
