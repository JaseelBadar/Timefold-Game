# October 29 audit handoff

The candidate is on `codex/final-adversarial-audit`, based on evidence `6a0fe17` and game `b2c0c2d`. See [TEST_REPORT.md](../TEST_REPORT.md) for defects, fixes and local/hosted verification. No public game request, deployment, PR #1 merge or submission was performed in the audit.

1. Review the audit diff and successful hosted CI for the application commit named in TEST_REPORT.md. Preserve the approved visuals and prior candidate/fallback.
2. With account authorization, deploy that exact commit only to the existing isolated testing preview. Preserve its Room namespace and migration `v1`. Include `ROOM_CREATION_LIMIT` (30/60s) and `ROOM_ADMISSION_LIMIT` (120/60s) in the preview overlay; old overlays without these bindings fail closed. Record the SHA, deployment ID and immutable URL. Do not use the production deploy script.
3. Verify assets and perform one bounded pair-to-trio acceptance session on the corrected preview. Check usage before and after, allowing for reporting lag. Stop on quota errors or unexpected activity. Do not run the full automated suite publicly.
4. Complete the real iPhone/Safari/VoiceOver and fresh-player gates in [RELEASE-ACCEPTANCE.md](RELEASE-ACCEPTANCE.md). Include sleep/reconnect, keyboard-open Relay and rotated-role replay. Explicitly leave and close the tabs afterward.
5. Once those gates pass, separately authorize the final release and submit the title, cover, description and verified public URL from [SUBMISSION.md](SUBMISSION.md).

October 29 remains the intended submission date. The [official rules](https://go.joinhandshake.com/rs/390-ZTF-353/images/%5BAI_Skills_Studio_Challenge%5D_Contest_Official_Rules.pdf?version=0), independently rechecked October 29, specify October 30, 2026 at 11:59 PM PT; the mission landing page's October 31 wording differs. Entrant eligibility, an active Handshake account and actual submission are owner checks, not inferred from repository access.
