# Current public release — 1 November 2026

Published: https://timefold-game.jaseel-timefold.workers.dev/ — application commit `28fc8f0`, Cloudflare version `06d9bfc3-cc23-455d-9c5f-6907902d62e3`. Local 84 unit/51 browser tests passed. Live independent-context pair admission/reconnection and trio escape passed. Source is preserved on `codex/submission-release`; no PR merge was necessary for publication. Submission title, cover and description are in `submission/SUBMISSION.md`. The owner performs the Handshake portal entry and verifies deadline/eligibility. Physical Safari/human acceptance remains unverified.

## Historical status entries

# Independent final audit, 29 October 2026

Candidate: `codex/final-adversarial-audit`, based on clean submission evidence `6a0fe17` and game `b2c0c2d`. Gameplay/transport defects were found and fixed; the prior preview does not contain them. See the leading section of [TEST_REPORT.md](../TEST_REPORT.md) for current results and the release decision. This section supersedes historical deployment/readiness claims below. No production deployment, PR #1 merge, paid service or submission was performed.

# Spatial revision following cinematic approval, 29 October 2026

The user approved the cinematic revision and requested stronger depth throughout the game. Branch `revision/spatial-presentation` starts from `6748d3d` and adds room backdrops, layered parallax, physical materials and controls, plus Still scene. Original art, server authority, private clues and production remain unchanged. Review [SPATIAL_REVIEW.md](SPATIAL_REVIEW.md) and its before/after gallery before promotion. See TEST_REPORT.md for actual verification and remaining device checks. No deployment or merge.

# Cinematic revision handoff, 29 October 2026

Local branch `revision/cinematic-onboarding` starts from `b3dbe2f` on `integration/diorama-game`. It adds an optional, replayable three-chapter opening and a complete interface typography/material pass using the existing assets. Invitation links and restored sessions bypass automatic opening. Gameplay, Worker authority, private clue projection and production configuration are unchanged. The previous public preview was reported at `e6d9567`; this revision is not deployed or merged.

Review [CINEMATIC_REVIEW.md](CINEMATIC_REVIEW.md) and its before/after gallery. Visual approval is required before promotion. Automated outcomes are in TEST_REPORT.md; real-device/Safari, screen-reader and fresh-player release gates remain. Earlier entries below are historical handoffs.

# Creative candidate handoff, 27 October 2026

The current PR candidate adds finite light-arrival motion and a chronological three-era ending, preserving the existing audit fixes and resource-budget repair. Submission cover and copy are in submission/. Confirm successful final-head CI before publishing this candidate.

**Not deployed.** The existing preview still contains the earlier quota-repair application. No public testing was performed during this task. Tomorrow starts at the reported quota reset, 28 October 00:00 UTC / 05:30 India. Follow submission/VERIFICATION-HANDOFF.md: exact candidate deployment to the same isolated Preview, one bounded smoke, then at most one supervised three-seat escape if usage is healthy. No full public regression run.

Release blockers: public availability/verification after quota reset; fresh-player clarity and enjoyment; real-device/browser validation. Do not merge or submit until the candidate's public check succeeds. Target submission October 29.

Earlier handoff follows as historical evidence, not the deployment status of this creative candidate.

---

# Current handoff

Updated 27 October 2026 (India). Branch: `work/leave-the-light-on`. Baseline main: `34977a14e55f443dc3a7269e33d03a1d5ccd59af`.

**Request-budget incident repair:** application commit `3d80ec4360ca7a29cbea15795484483fa34a788d` is pushed to draft PR #1 and deployed to the SAME isolated preview (`4df51bc5-8177-49d8-ae61-9a2b05754fb4`). Both hosted push/PR CI runs passed. Both typechecks, build and all 23 real local browser/protocol cases passed; 63 unit cases pass, including virtual-day resource bounds and recovery. Preview/namespace/migration and production metadata are unchanged; all 16 served files match the tested build. The public target permits only one bounded smoke. Its single attempt was blocked before creation by the actual free-tier quota error, with zero retries. Cloud multiplayer remains unverified until the reported reset at **28 October 00:00 UTC / 05:30 India**. See the newest TEST_REPORT section and `REQUEST_BUDGET.md`. Historical application/deployment/CI details below describe earlier revisions.

Audit fixes are saved as `a4ca7b4a6a661985c2fb4d43ca2e5b0c468694a5` in [draft PR #1](https://github.com/JaseelBadar/Timefold-Game/pull/1), and that application commit is deployed to the same isolated preview. Main is unchanged. [Hosted CI](https://github.com/JaseelBadar/Timefold-Game/actions/runs/40451804058) is still running at this update; local and public full gates passed as recorded below.

## Independent audit fixes

Implemented and locally verified on 27 October: visible input-adjacent sequence errors with draft retention and announcements; compact sticky Relay/unread access with modal scroll/focus return; stable keyboard focus during acknowledgement and station changes; mobile spacing and two-player instructions; explicit ordering/rejection protocol coverage. Added named information handoffs, persisted cause-and-effect receipts and an ending grounded in actual server-recorded actions. No new puzzle mechanics, dependencies, bindings or migration.

Both typechecks, 36 unit tests, production build and all 21 real Worker/browser tests passed in one complete local run (58.5 s), with zero retries. Formatting and preview packaging passed. Two/three-player 320/390px regressions and actual screenshots were inspected. The same public preview now serves the audit fixes. All **21/21 public cases passed in one uninterrupted run (3.4 minutes), zero failures and zero retries**. Its 16 served files match the tested build byte for byte. Public desktop/phone screenshots were inspected. See TEST_REPORT.md for failed development attempts and remaining release gates.

## Implemented

Complete two/three-person escape: readiness, role assignment, Power, Wall, Door sequence, shared exit, three configurations, role-swapping unanimous replay. Server projects private clues per seat. Original room art visibly reflects persisted controls; later controls do not illuminate the past. Room relay, hints, pause, untimed play, deadline continuation, refresh/reconnection and late-join rejection are functional. Fonts and their licenses are local.

The existing Worker, Durable Object, token hashing, WebSocket authentication, ordered sequence acknowledgements and CI are retained. Legacy signal protocol is retained for transport regression tests; it is no longer presented as the game.

## Release state

**Public testing preview is deployed.** It is not a production release or a contest submission. PR #1 remains unmerged; no automatic deployment was enabled.

- Public test URL: https://leave-the-light-on-test-timefold-game.jaseel-timefold.workers.dev
- Immutable deployment URL: https://e20deaff-timefold-game.jaseel-timefold.workers.dev
- Deployed application commit: `a4ca7b4a6a661985c2fb4d43ca2e5b0c468694a5`. Subsequent documentation commits do not alter that application build.
- Worker: `timefold-game`; Preview: `leave-the-light-on-test`.
- Preview ID: `455ac0f1f38b4adf87416c7ad7e06e83`.
- Deployment ID: `e20deaff-e070-4d8f-932d-4b2169a163c3` (deployment 3; tag `a4ca7b4`).
- Isolated SQLite Room namespace: `0a3951b1c47f48a3827d7676aff9812e`; migration `v1`.
- Updated 27 October 2026, 10:20:47 IST, from local Windows using official Wrangler browser OAuth. The existing Preview ID and Room namespace were preserved; parent Worker metadata, including its null production deployment date, was unchanged.

All 21 current public scenarios passed in one complete run with zero retries: complete two/three-player escapes and replay, private clues, mobile completion, refresh/offline recovery, and raw protocol validation. Public desktop/phone renders were inspected. TEST_REPORT.md records the interrupted attempts, completed runs and remaining limitations. No physical-device or human playtest has been performed. Browser contexts do not establish real-phone behavior or whether fresh players enjoy and understand the game.

Official Wrangler device OAuth succeeded with `account:read`, `user:read`, and `workers_scripts:write` (Wrangler also includes its refresh scope). The earlier connector authorization loop is bypassed through this official login. The account had no Workers or workers.dev subdomain; `jaseel-timefold.workers.dev` was registered. No subscription purchase or upgrade was requested. Billing subscription reads return 403 with this narrowly scoped token, so independent billing-plan confirmation remains unavailable.

Deployment used an ignored configuration overlay at `.tools/wrangler.preview.json`: unchanged main/assets/compatibility/migrations, plus `previews.durable_objects.bindings` containing `ROOMS` and `Room`. Main and assets paths were absolute because the overlay is below the source root. Reconstruct this overlay from `wrangler.jsonc`; keep `assets` and `migrations` at the top level and copy the Durable Object bindings into `previews`. Command: `node node_modules/wrangler/bin/wrangler.js preview --config .tools/wrangler.preview.json --name leave-the-light-on-test --ignore-base-config --tag a4ca7b4`. Only a `deploy --dry-run` package check preceded the `preview` command. See the [official preview configuration](https://developers.cloudflare.com/workers/previews/configuration/) before changing the overlay; bindings must be present under `previews`.

For this Windows session, `XDG_CONFIG_HOME=E:\Timefold-Game\.wrangler\config` and `WRANGLER_SEND_METRICS=false` were used. Official `wrangler login --scopes account:read user:read workers_scripts:write` succeeded with the default-browser localhost callback. Credentials stay in ignored Wrangler configuration and must never be copied into committed files. The previous Work runtime restriction was avoided; no token exchange workaround or temporary account was used.

## Deliberate scope differences from design v1

- Preserve the foundation's eight-character codes and 24-character names instead of replacing them with six/20.
- First room configuration is A; replay cycles B, C, A. No random/infinite-content claim.
- Preserve 24-hour absolute room lifetime. Active seats are retained for the run rather than pruned after the lobby's two-minute grace. After 90 seconds absent, connected players may vote to return to the lobby and remove missing seats.
- Silent loss uses 15-second socket liveness plus up to a five-second active-room alarm sweep. Explicit offline/close detection is faster. Do not promise a five-second mobile-suspension response.
- Existing duplicated-tab behavior makes the newer authenticated connection take over and closes the old one. Explicit approval before takeover remains an improvement to implement before final release if time permits.
- Lobby offline seats expire after two minutes; there is not yet a host remove-seat button.
- No audio. No audio control is displayed. Browser motion preference is supported.
- Relay uses an accessible native dialog on all screen sizes. Previous clues remain in field notes; old hint tiers are not separately archived in notes.

## Next exact actions

The independent audit defects are fixed and publicly verified. The ordering-sensitive assertion is replaced by explicit valid processing orders and authoritative rejection checks. No observed application/test defect remains from this audit. Hosted CI is still pending its browser installation; do not describe that run as passed until it completes.

The existing local Wrangler OAuth authorization was reused. The initial asset-upload request returned Cloudflare HTTP 500/code 10013 before publication; the next official Preview attempt succeeded. Metadata confirms namespace continuity and unchanged production. Commits were published through the authenticated GitHub connector and imported locally only after exact tree/commit hash verification.

1. Open the preview on independent physical phones/computers, including separate networks. Complete two- and three-player games, refresh, sleep/reconnect, duplicate tabs, and replay. Test mobile Safari and Firefox and keyboard/screen-reader interaction.
2. Run two fresh pairs and two fresh trios using DECISION.md. Record first meaningful action, idle stretches, help requested, completion time, each person's contribution, and voluntary replay interest. Fix confusion before decorative work.
3. Verify cloud hibernation/wake, deployment rollover, and longer disconnects. Confirm actual account plan/usage in the dashboard; no billing-read scope was requested.
4. Review PR #1 and its evidence. Production release and merge are separate from this authorized test deployment. Prepare the final cover, accurate description and verified release URL after the quality gates pass.
5. Target submission October 29, then recheck public playability.

Do not start a second game. Do not present local development links as public links. Source was reconstructed through authenticated GitHub reads because shell Git had no credentials. The remote implementation parents the real baseline commit; every expected blob and mode was verified. If working from a reconstructed checkout, use the actual remote branch head as the parent of future commits. Keep main intact and do not force-push.
