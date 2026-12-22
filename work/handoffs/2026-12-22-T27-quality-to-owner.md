# T27 · Quality → Owner

- **Date** 2026-12-22
- **Task** M2 habit loop review
- **Status** AWAITING_APPROVAL

## Summary

**Ready with notes** for the M2 gate. I completed a guided devotion and returned after a missed date using simulated services. Both minor findings passed retesting and all 30 rendered checks passed. Live Supabase and device checks remain open before rollout.

## What was produced

- [Product review and evidence](../../docs/quality/REVIEW-M2.md), [Quality findings](2026-12-22-T27-quality-to-developer.md) and [Developer return](2026-12-22-T27-developer-to-quality.md).
- Developer added a [session summary](../../app/src/features/session/SessionSummary.tsx) shared by the [reader](../../app/src/features/session/Devotion.tsx) and [Today progress](../../app/src/features/streaks/Progress.tsx). The [journal](../../app/src/features/journal/Journal.tsx), [Today](../../app/src/features/settings/Today.tsx) and [shared controls](../../app/src/ui/components.tsx) gained accessible headings, save announcements and a return focus request.
- Tester added [regression checks](../../tests/m2/screens.test.cjs) and [focus event capture](../../tests/m1/render.cjs). The simulated journal query now respects date order before the ID tie-breaker.
- [Task board](../BOARD.md) and [progress log](../PROGRESS.md).

## Decisions

No new proposals or changes to approved decisions.

## Open questions for the Owner

None for this gate.

## Known gaps / risks

- [D1–D4](../../docs/testing/TEST_PLAN-M1.md#outstanding-manual-checks) and [D5–D6, L1](../../docs/testing/TEST_PLAN-M2.md#outstanding-manual-checks) remain open. Live Supabase setup is deferred. The rendered checks cannot verify device layout, focus, speech, lock behavior, real connectivity or scheduled delivery. Installation to first devotion was not timed.
- After a lost reply, Today can show a credited day and a separate pending attempt. Verify on devices that the distinction is clear. The retry in simulation recovered the original session.
- Grace eligibility uses sample relationships only. Live invitations, partner and admin views, nudges and chat are outside M2.

## Rework loop

| Issue | Severity | Fix by | Status |
|---|---|---|---|
| M2-Q1 · Missing saved passage and session status while browsing | minor | Developer | DONE |
| M2-Q2 · Journal entry headings, save outcome and return focus | minor | Developer | DONE |

## What the next role should do first

Authority should review the two corrections against screens 06, 09, 12 and 13 and repeat the rendered checks. Keep the outstanding device and service checks visible in the gate report.
