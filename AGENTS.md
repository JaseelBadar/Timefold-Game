# TIMEFOLD engineering instructions

- Work only in this repository. Verify path, remote and Git status before edits.
- Phase 1 is a real multiplayer foundation. Keep room membership, roles and actions authoritative in the Durable Object.
- Shared types and pure room rules belong in `shared/`; transport and persistence in `worker/`; presentation in `src/`.
- Never expose session tokens in snapshots, logs, URLs or committed files.
- Keep dependencies minimal. No paid integrations or Cloudflare deployment without account authorization.
- Run typecheck, Vitest, build and Playwright after meaningful changes. Record actual results and unverified limits in TEST_REPORT.md.
- Use independent browser contexts for multiplayer tests; never substitute a mocked transport for integration coverage.
- Preserve Git history and user changes. Never force-push. Update architecture and changelog when behavior changes.
