# Durable Object request budget — 27 October 2026

## Incident and current metering

The old `persist()` scheduled `min(room expiry, now + 5 seconds, timer expiry)` in every non-lobby stage, including `won`, paused and timed-out games. `alarm()` always called `persist()` again. Every such room could therefore generate **17,280 alarm invocations per 24 hours**, even after all clients closed. Six rooms alone could exceed 100,000 requests/day. Lobby polling generated another 2,880 invocations per room/day. These are code-derived steady-state estimates; an exact account-level attribution was not available from the inspected deployment metadata.

Cloudflare's [current Durable Objects pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/) was checked on 27 October. The Free allowance is 100,000 compute requests/day, resetting at 00:00 UTC; requests include HTTP, RPC sessions, incoming WebSocket messages and alarm invocations. Incoming application WebSocket messages use a 20:1 ratio for compute billing; analytics show raw messages. Outgoing messages and protocol-level ping frames do not add request charges. Browser JavaScript's JSON `ping` is an application message, not a protocol ping. Runtime auto-response avoids application execution/duration; this budget conservatively still counts its incoming messages. It does not assume all application pings are free. Free limits, billing-equivalent usage and raw analytics must not be conflated.

SQLite storage is a separate quota: 5 million rows read/day, 100,000 rows written/day and 5 GB total stored data. KV-shaped methods operate on SQLite rows; `setAlarm()` counts as one row written, as do deletes. An old started room's alarm loop could make approximately 34,560 writes/day (room record plus alarm) before heartbeat writes. Three connected four-second clients could add 64,800 room writes/day, almost exhausting the row-write allowance in one room. This fix addresses both compute requests and storage amplification.

## Every request source

| Source                                              | Durable Object compute requests                                                            | Other cost/behavior                                                                         |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| Create room                                         | One forwarded DO HTTP request normally; up to five if random code collisions occur         | Allocated marker and initial room record; initial event alarm                               |
| Join/repeated join/rejected valid-code join         | One forwarded HTTP request each                                                            | Writes only for real membership/presence changes; repeating a token does not add a seat     |
| Socket upgrade/reconnect                            | One DO HTTP request per attempt                                                            | Admission deadline; no room-record write for upgrade                                        |
| Auth/action/signal/leave/invalid message            | Incoming WS message, 1/20 compute-billing equivalent                                       | Accepted mutations persist; duplicate action receipts do not rewrite room state             |
| Heartbeat                                           | One incoming application message per client per 15 seconds, conservatively counted at 1/20 | Exact wire string uses hibernation auto-response; zero room writes, no application handler  |
| Watchdog/game deadline/reservation/auth/room expiry | One request for each alarm invocation                                                      | Only next actual deadline is scheduled; unchanged room is not written                       |
| Socket close/error                                  | Platform lifecycle callback; no extra HTTP or application message sent by our code         | Presence may write once; no retry loop introduced                                           |
| Broadcasts/pongs                                    | No outgoing message request charge                                                         | Each member still receives only their authorized projection                                 |
| Static assets and `/api/health`                     | Zero DO requests                                                                           | Static assets use the asset service; health uses the outer Worker; Worker quota is separate |

There are no outbound polling requests, external integrations, DO-to-DO RPCs, Cron Triggers or scheduled CI/public deployment jobs. Creating a stub/ID does not itself call a DO. Valid-looking nonexistent codes can still reach a DO and use a request. Eight bounded failed reconnect attempts can add eight upgrade requests per disconnected client.

## Expected usage after repair

Counts exclude platform retries, unrelated visitors and explicit user actions unless stated. A retained room expires once after 24 hours; there are no recurring events after deletion. Code-allocation markers intentionally remain to prevent reuse.

| Room state                                                        | Future alarms over its remaining idle lifetime                                                                                                      |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Empty lobby, no reserved seats or sockets                         | **1**, absolute expiry                                                                                                                              |
| Abandoned lobby, no sockets, seats with the same disconnect time  | **2**, reservation cleanup then expiry                                                                                                              |
| Lobby with up to three distinct outstanding reservation deadlines | At most **4**, three cleanups then expiry                                                                                                           |
| Paused/timed-out/won run with no sockets                          | **1**, absolute expiry                                                                                                                              |
| Legacy started room carrying an old five-second alarm             | **2**, one repair/pause then expiry                                                                                                                 |
| All connected clients go silent without close callbacks           | One liveness alarm per distinct socket silence deadline (up to three), optional lobby reservation cleanups, then expiry; no endless empty-room work |

Actual connected clients still need liveness checks. For synchronized healthy clients, a watchdog is due 45 seconds after the last observed heartbeat. With 15-second heartbeats and runtime delivery phase, budget up to one room alarm per 30 seconds (**2,880/day**) plus expiry, and **5,760 heartbeat messages/client/day**. Thus a continuously connected three-player room costs at most about **3,745 compute-billing-equivalent requests/day**, or **20,161 raw HTTP/message/alarm events** before user actions/setup/reconnects. This is a conservative bound for healthy synchronized clients, not a zero-cost idle claim. Old clients retaining the four-second interval send more messages until refreshed, but use the same runtime auto-response and cannot restore the five-second alarm loop. Many connected rooms or abusive traffic can still exhaust a shared free allowance.

For a normal eight-minute session with `P` players, `A` accepted/rejected/duplicate action messages and no reconnects:

- Setup: `2P` DO HTTP requests (one create/join and one upgrade per player).
- Incoming messages: `P` auth, `32P` heartbeats, `A` actions and `P` explicit leaves: `34P + A`.
- Budget up to 16 healthy liveness alarms during play and one final room-expiry alarm. A game that reaches its timed deadline instead of winning adds one game-timeout alarm; interrupted lobby reservations may add up to three cleanups.
- Estimated compute-billing equivalent: `2P + (34P + A)/20 + 17`. With `A = 30`, this is about **26 requests for two players** or **30 for three** after rounding conservatively. Raw event budgets are about **119** and **155**, respectively. These include later cleanup, not extra hours of polling. Real interactions, lobby dwell and reconnects add linearly.
- Room-record writes scale with actual actions and presence: approximately `1 + 3P + A`, including the allocation marker, initial room, joins, auth and leaves, plus real pause/timeout changes. For 30 actions and three players this is about 40 row writes; alarm metadata writes are additional and only occur on changed deadlines. Heartbeats contribute zero room writes.

The eight-minute virtual-clock test bounds healthy watchdog delivery and observes only one room write at the actual timer timeout. Virtual-day tests count the real Room handler's storage calls; independent-context Playwright exercises the real local workerd transport. Simulated time is not evidence of a 24-hour cloud soak or an observed bill.

## Public testing and incident response

The historical report records repeated 13- and 21-case public suites plus diagnostic runs. One old 21-case run included ten started browser rooms and five started protocol rooms: **15 started rooms could generate roughly 259,200 alarm requests/day** if they remained in non-lobby stages for the retention window. Two replay cases return to the lobby, so the exact total depends on their final state; even the five protocol rooms alone account for 86,400/day. Browser/context closure did not stop the old polling. This is a credible amplification source, not proof of which specific rooms exhausted the account quota.

The standard public target now selects a **single two-player smoke**, including refresh and explicit leave/close cleanup. Full regressions, invalid-session tests, liveness waits and simulated long-duration tests stay local. CI has no cloud credentials or deploy step. Public test retries remain zero. Do not run old ignored `.tools/public-tests` copies or diagnostic scripts against the preview. Use the repository config; a CLI grep for other tests should select no tests publicly.

Redeploy only the existing named preview `leave-the-light-on-test` of `timefold-game`, preserving Preview ID `455ac0f1f38b4adf87416c7ad7e06e83`, Room namespace `0a3951b1c47f48a3827d7676aff9812e` and migration `v1`. An authorized deployment changes future code, not the already-consumed quota. The reported resumption is **28 October 2026, 00:00 UTC / 05:30 India time**. A blocked public smoke must be recorded as unverified and must not be retried repeatedly before reset.

Remaining risks: account-wide traffic attribution and enforcement counters were not independently audited; free-plan row writes are separate from compute requests; persistent allocation markers accrue small storage; ingress has no global/IP creation quota; active mobile backgrounding can trigger a conservative pause after 45 seconds; a total loss of socket metadata can conservatively grant timer time during recovery; live cloud hibernation, active-session deployment rollover and long-duration usage require post-reset observation. No purchase, quota increase, production deployment or merge is part of this repair.
