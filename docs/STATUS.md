# Current handoff

Updated 27 October 2026 (India). Branch: `work/leave-the-light-on`. Baseline main: `34977a14e55f443dc3a7269e33d03a1d5ccd59af`.

Implementation saved as `81c053e95e6aa1e77dce3d4d95fa0234a190e488` in [draft PR #1](https://github.com/JaseelBadar/Timefold-Game/pull/1). [GitHub-hosted CI passed](https://github.com/JaseelBadar/Timefold-Game/actions/runs/40261542903) with clean dependencies and ordinary Playwright-managed Chromium. Main was not changed. This documentation follow-up records that evidence.

## Independent audit fixes

Implemented and locally verified on 27 October: visible input-adjacent sequence errors with draft retention and announcements; compact sticky Relay/unread access with modal scroll/focus return; stable keyboard focus during acknowledgement and station changes; mobile spacing and two-player instructions; explicit ordering/rejection protocol coverage. Added named information handoffs, persisted cause-and-effect receipts and an ending grounded in actual server-recorded actions. No new puzzle mechanics, dependencies, bindings or migration.

Both typechecks, 36 unit tests, production build and all 21 real Worker/browser tests passed in one complete local run (58.5 s), with zero retries. Formatting and preview packaging passed. Two/three-player 320/390px regressions and actual screenshots were inspected. The existing public preview below still serves the previous revision until the authorized redeployment; new public results will be recorded after verification. See TEST_REPORT.md for failed development attempts and remaining release gates.

## Implemented

Complete two/three-person escape: readiness, role assignment, Power, Wall, Door sequence, shared exit, three configurations, role-swapping unanimous replay. Server projects private clues per seat. Original room art visibly reflects persisted controls; later controls do not illuminate the past. Room relay, hints, pause, untimed play, deadline continuation, refresh/reconnection and late-join rejection are functional. Fonts and their licenses are local.

The existing Worker, Durable Object, token hashing, WebSocket authentication, ordered sequence acknowledgements and CI are retained. Legacy signal protocol is retained for transport regression tests; it is no longer presented as the game.

## Release state

**Public testing preview is deployed.** It is not a production release or a contest submission. PR #1 remains unmerged; no automatic deployment was enabled.

- Public test URL: https://leave-the-light-on-test-timefold-game.jaseel-timefold.workers.dev
- Immutable deployment URL: https://06771e0f-timefold-game.jaseel-timefold.workers.dev
- Deployed commit: `d2ee0bb36c190e1eb111481e5b13cabdcbdcc81c`, including mobile Relay fix `94d5d2a810adb7ba3be40390e4061e5b6e4eb572`.
- Worker: `timefold-game`; Preview: `leave-the-light-on-test`.
- Preview ID: `455ac0f1f38b4adf87416c7ad7e06e83`.
- Deployment ID: `06771e0f-c63c-4091-a38c-10f5c844e433` (deployment 2; tag `d2ee0bb`).
- Isolated SQLite Room namespace: `0a3951b1c47f48a3827d7676aff9812e`; migration `v1`.
- Updated 27 October 2026, 05:19:48 IST, from local Windows using official Wrangler browser OAuth. The existing Preview ID and Room namespace were preserved; parent Worker metadata, including its null production deployment date, was unchanged.

All 13 public scenarios passed across resumed runs: complete two/three-player escapes and replay, private clues, mobile completion, refresh/offline recovery, and raw protocol validation. Public desktop/phone renders were inspected. TEST_REPORT.md records the interrupted attempts, completed runs and remaining limitations. No physical-device or human playtest has been performed. Browser contexts do not establish real-phone behavior or whether fresh players enjoy and understand the game.

Official Wrangler device OAuth succeeded with `account:read`, `user:read`, and `workers_scripts:write` (Wrangler also includes its refresh scope). The earlier connector authorization loop is bypassed through this official login. The account had no Workers or workers.dev subdomain; `jaseel-timefold.workers.dev` was registered. No subscription purchase or upgrade was requested. Billing subscription reads return 403 with this narrowly scoped token, so independent billing-plan confirmation remains unavailable.

Deployment used an ignored configuration overlay at `.tools/wrangler.preview.json`: unchanged main/assets/compatibility/migrations, plus `previews.durable_objects.bindings` containing `ROOMS` and `Room`. Main and assets paths were absolute because the overlay is below the source root. Reconstruct this overlay from `wrangler.jsonc`; keep `assets` and `migrations` at the top level and copy the Durable Object bindings into `previews`. Command: `node node_modules/wrangler/bin/wrangler.js preview --config .tools/wrangler.preview.json --name leave-the-light-on-test --ignore-base-config --tag d2ee0bb`. Only a `deploy --dry-run` package check preceded the `preview` command. See the [official preview configuration](https://developers.cloudflare.com/workers/previews/configuration/) before changing the overlay; bindings must be present under `previews`.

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

UI refinement is implemented in `94d5d2a810adb7ba3be40390e4061e5b6e4eb572`: Relay occupies the room toolbar, chat drafting remains available during pending actions/reconnection, dialog focus and message announcements are improved, and long names wrap. Both typechecks, 33 unit tests, 13 browser regressions and deployment dry run passed. The browser test verifies every wall cell is unobscured at 320/390/844 px and checks dialog focus/keyboard return. Desktop and phone renders were reviewed.

The previous Work runtime OAuth blocker was resolved by moving deployment to the owner's local Windows environment. The live preview now includes `94d5d2a`; see the latest local/public verification results in `TEST_REPORT.md`.

Local shell Git had no GitHub credentials. The six exact remote commits, complete trees and missing blobs were retrieved through authenticated GitHub reads, reconstructed and SHA-1 verified before import. The real remote branch head `d2ee0bb` was checked out with its full ancestry; main and existing history were preserved. No credentials were added to Git, no push was performed, and no PR merge occurred.

1. Open the preview on independent physical phones/computers, including separate networks. Complete two- and three-player games, refresh, sleep/reconnect, duplicate tabs, and replay. Test mobile Safari and Firefox and keyboard/screen-reader interaction.
2. Run two fresh pairs and two fresh trios using DECISION.md. Record first meaningful action, idle stretches, help requested, completion time, each person's contribution, and voluntary replay interest. Fix confusion before decorative work.
3. Verify cloud hibernation/wake, deployment rollover, and longer disconnects. Confirm actual account plan/usage in the dashboard; no billing-read scope was requested.
4. Review PR #1 and its evidence. Production release and merge are separate from this authorized test deployment. Prepare the final cover, accurate description and verified release URL after the quality gates pass.
5. Target submission October 29, then recheck public playability.

Do not start a second game. Do not present local development links as public links. Source was reconstructed through authenticated GitHub reads because shell Git had no credentials. The remote implementation parents the real baseline commit; every expected blob and mode was verified. If working from a reconstructed checkout, use the actual remote branch head as the parent of future commits. Keep main intact and do not force-push.
