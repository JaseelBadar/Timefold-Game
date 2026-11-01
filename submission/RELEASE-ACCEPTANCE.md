# Public release acceptance — 1 November 2026

The audited audiovisual game is now published at [https://timefold-game.jaseel-timefold.workers.dev/](https://timefold-game.jaseel-timefold.workers.dev/) from application commit `28fc8f0`. Both local suites (84 unit, 51 browser) passed, followed by successful bounded production pair admission/reconnection and full trio escape. See [TEST_REPORT.md](../TEST_REPORT.md) for deployment version and exact evidence.

The earlier unreleased-candidate status below is historical and superseded by this publication. Physical iPhone/Safari, assistive technology and fresh human groups remain unverified; the checklist is retained for honest manual acceptance. Contest submission and eligibility are separate from publication.

## Historical acceptance preparation

# TIMEFOLD final human acceptance — 29 October 2026

Engineering candidate: `b512750e7e512f1c099ca190e30bc165f029350e` on `codex/final-adversarial-audit`, based on `6a0fe17` / game `b2c0c2d`. This includes the 30 October hands-on playthrough fixes. Local verification passes all 76 unit and 39 browser tests, formatting, typechecks and build; [hosted CI](https://github.com/JaseelBadar/Timefold-Game/actions/runs/40963188431) is recorded in [TEST_REPORT.md](../TEST_REPORT.md). The audit fixes are not deployed. The [isolated preview](https://leave-the-light-on-test-timefold-game.jaseel-timefold.workers.dev/) was previously verified at `b2c0c2d`; testing that older build cannot sign off the corrected candidate. Deploy the identified audit commit to the isolated preview only with account authorization and include both rate-limit bindings.

**Final release recommendation: NO-GO until the corrected preview is verified and the two human gates below are signed off.** These checks are prepared, not executed. Chromium emulation and axe cannot certify real Safari or human comprehension.

Use one short supervised room: begin as a fresh pair, then invite a third player in the replay lobby to check all three seats. Include a real iPhone running Safari and separate devices/connections. Check account usage before/after; stop on quota errors, a request surge, repeated disconnects or blocked gameplay. Explicitly Leave room on every client and close the tabs afterward. Do not run another automated public suite.

## Gate 1: real iPhone / Safari

- [ ] Record iPhone model, iOS/Safari version, network, viewport/orientation and date. Confirm all six room plates/fonts load; check light arrival and open-door ending for blank frames or distracting hitches.
- [ ] Watch all three opening chapters, then reopen How to play and skip it. Verify focus and scroll stay usable. Toggle Still Scene, reload and confirm the preference persists; enable iOS Reduce Motion and check that controls and clues remain intact.
- [ ] Create/join by invitation, ready and start. Reach every control at narrow portrait width and in landscape, with Safari's toolbars visible. No horizontal clipping; sticky Relay must not cover clues or active controls.
- [ ] Complete Power → Wall → Sequence → Together. Numeric keyboard must leave the input, error and submit action reachable. Enter a wrong code, retain it, correct it and escape. Check text zoom, focus visibility and usable touch targets.
- [ ] Open/send/close Relay with the keyboard up; regain the previous control and scroll position. With VoiceOver, verify control names, private clues, stage/error announcements and dialog focus. Resolve applicable axe manual-review items; record any usability failure.
- [ ] Refresh during play and briefly background Safari. Rejoin the same seat, preserve accepted actions, observe pause and explicitly resume together. A conservative pause after prolonged backgrounding is expected; a duplicate seat, lost progress or silent stall is a blocker.
- [ ] Check all three ending panels/names/contributions, unanimous replay, changed roles and clean explicit leave.

Sign-off: **PENDING** — tester/device/build, failures and evidence: ____________________

## Gate 2: fresh-player comprehension

- [ ] Let an unfamiliar pair begin without puzzle coaching. Record time to first useful action, misunderstood instructions, requests for help and any inactive player.
- [ ] Observe that players exchange their different clues, find Relay, understand effects arriving in another year and recover from a wrong code. Record hints used and any facilitator intervention.
- [ ] After escape, ask each player what their action changed and whether they would choose to replay. Record their words without inferring enjoyment from completion.
- [ ] Replay in the same room with a third participant, ready all three seats and confirm everyone has a useful contribution and their own clues. Record any confusion in the unoccupied-era clue inheritance from the earlier pair round.

Sign-off: **PENDING** — participants, completion/interventions, replay interest: ____________________

## Exact release blockers and limits

1. **OPEN:** corrected candidate has not been deployed to the isolated preview or verified with both rate-limit bindings and account usage checks.
2. **OPEN:** no recorded real-iPhone Safari/VoiceOver completion of Gate 1.
3. **OPEN:** no recorded fresh-pair/trio acceptance of Gate 2.
4. **Conditional blocker:** any reproducible loss of private-clue isolation, authoritative progress, recoverability, reachable controls, core assets or stable quota usage found during these checks. Fix and rerun the affected local regressions before promotion.

Physical Android/Firefox, hardware GPU frame presentation, sustained load, long cloud soak and active-session rollout remain unverified risks. Exact billed Durable Object/SQLite totals can lag analytics. No production release, merge or contest submission is performed by this checklist; preserve `229c86a`, the existing fallback ref, prior preview deployments and the named pre-integration stash.
