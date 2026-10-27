# October 28 limited public verification

Start no earlier than 28 October 2026, 00:00 UTC / 05:30 India. The reset time is the reported account quota reset, not a guarantee that the app will be available.

1. Confirm the PR head and its successful CI. Review this creative refinement against application baseline 3d80ec4. There are no Worker, protocol, binding, migration, or puzzle-rule changes in this refinement.
2. Build the exact candidate locally. Deploy only the existing `leave-the-light-on-test` Workers Preview using the documented ignored preview overlay, retaining namespace `0a3951b1c47f48a3827d7676aff9812e`. Record commit, deployment ID and immutable URL. Do not use the production deploy script.
3. Inspect quota/usage once before testing. If quota exhaustion or an authorization error remains, stop. Do not retry a blocked flow or run the full suite against Cloudflare.
4. Run exactly the existing bounded smoke once: set TIMEFOLD_BASE_URL to the testing preview and run `npm run test:e2e`. The config restricts this to one two-seat room, startup, refresh, then explicit leave. Zero retries. This smoke does NOT verify the complete escape.
5. If the smoke succeeds and usage is healthy, use ONE additional three-seat room for a supervised complete escape. Include a real mobile browser if available. Verify private views; the current arriving at the lamp; visible code error and keyboard recovery; Relay access; all three open-door ending panels and correct names/contributions. Vote to replay once, verify the roles change, then explicitly Leave room on every client. Keep this to a short session; do not leave tabs connected overnight. Record actual browsers/devices and observed failures.
6. Read usage once after the session, allowing for reporting delay. Stop on unexpected growth. Do not treat estimates as measured billing or a passed smoke as cloud lifecycle verification.

Release gates still open: public verification of the quota repair and this candidate; fresh-player comprehension and enjoyment; physical mobile Safari/Firefox and assistive-technology review. Local Chromium contexts do not satisfy those gates. With limited quota, the supervised room should include fresh participants where possible. Observe first useful action, requests for help, idle stretches, each person’s contribution and unsolicited replay interest. Prioritize a successful, understandable session over adding content.

Target submission October 29. No merge, production deployment, purchase or submission has been performed by this task.
