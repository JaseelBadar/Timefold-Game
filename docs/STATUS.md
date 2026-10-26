# Current handoff

Updated 26 October 2026 (India). Branch: `work/leave-the-light-on`. Baseline main: `34977a14e55f443dc3a7269e33d03a1d5ccd59af`.

## Implemented

Complete two/three-person escape: readiness, role assignment, Power, Wall, Door sequence, shared exit, three configurations, role-swapping unanimous replay. Server projects private clues per seat. Original room art visibly reflects persisted controls; later controls do not illuminate the past. Room relay, hints, pause, untimed play, deadline continuation, refresh/reconnection and late-join rejection are functional. Fonts and their licenses are local.

The existing Worker, Durable Object, token hashing, WebSocket authentication, ordered sequence acknowledgements and CI are retained. Legacy signal protocol is retained for transport regression tests; it is no longer presented as the game.

## Release state

NOT publicly deployed. NOT submitted. No physical-device test or human playtest has been performed. Automated Chromium contexts are not physical devices. No claim of contest readiness until the public and human gates pass.

Local verification passes both TypeScript checks, 33 unit tests, 13 real-transport browser tests, the production build and the Wrangler deployment dry run. See TEST_REPORT.md for environment constraints. Cloudflare identity/account listing succeeds, but Workers-script and subdomain reads repeatedly return an authentication handoff without resource results. Resource authorization, plan eligibility and the deployment URL remain unverified.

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

1. Review branch and TEST_REPORT. Merge only after its checks pass and the owner accepts the playable direction.
2. With owner authorization, deploy the existing `timefold-game` Worker through the connected Cloudflare account. No domain purchase or new backend is needed. Run `npm run check` and `npx wrangler deploy --dry-run` before publication. Account authorization/Workers subdomain must be confirmed.
3. Verify the actual HTTPS URL: independent desktop/phone on separate networks, full two- and three-player completion, refresh, sleep, reconnect, duplicate tabs, replay and private clues. Also verify Cloudflare hibernation/wake and deployment rollover.
4. Run the fresh-user gate in DECISION.md. Fix confusion and long inactive roles before decorative work.
5. Freeze code, prepare a cover from the real build, accurate title/description and the verified URL. Submit October 29, then recheck public playability.

Do not start a second game. Do not present local development links as public links. The local source snapshot was materialized through authenticated GitHub file reads because shell Git had no credentials; remote commits must parent the actual remote head, never the local snapshot commit. Keep main intact and do not force-push.
