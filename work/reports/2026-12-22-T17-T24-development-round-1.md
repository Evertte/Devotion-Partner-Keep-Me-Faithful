# T17–T24 · M2 development · Round 1

**CHANGES_REQUESTED.** The [Authority](../verdicts/2026-12-22-T17-T24-verdict.md) returned the [Developer handoff](../handoffs/2026-12-22-T17-T24-developer-to-tester.md) for three corrections.

- Checking an uncertain finish must leave a partial session paused at its confirmed time until the reader chooses Resume.
- When Today cannot refresh, offer retry and avoid showing an outdated session or streak as current.
- Explain that timed credit requires internet access. Keep offline Bible browsing available.

## Checks and risks
Type-checking, lint, 14 app tests, 17 simulated M1 screen checks, 11 database cases and both Expo exports passed. Live Supabase, scheduled calendar closure and [device checks](../../docs/testing/TEST_PLAN-M1.md#outstanding-manual-checks) remain unverified.

Developer is revising the work locally. Release and T25 remain on hold for round 2. No Owner action is needed.
