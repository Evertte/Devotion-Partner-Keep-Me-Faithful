# T11 and T12 · Tester → Developer

- **Date** 2026-12-22
- **Task** M1 defects found during independent checks of cc67b8a
- **Status** CHANGES_REQUESTED

## Summary

The next reminder label gives the wrong time on the day clocks jump forward. Two account changes also preserve state that should be cleared. The account restore error screen omits the sign-in action. Please return the fixes for independent retesting.

## What was produced

[Independent test plan](../../docs/testing/TEST_PLAN-M1.md) and the reproduction below.

## Decisions

No new decisions.

## Open questions for the Owner

None.

## Known gaps / risks

Local checks use simulated native services. Real notification delivery still requires a device.

## Rework loop

| Issue | Severity | Reproduce | Expected | Actual | Fix by | Status |
|---|---|---|---|---|---|---|
| M1-01 | minor | Save 02:30 in America/New_York and open Today at local midnight on March 14, 2027. | The regular time stays 02:30. The next reminder says 03:00. | The scheduler selects 07:00 UTC, or 03:00 EDT. The confirmation uses the saved 02:30. | Developer | CHANGES_REQUESTED |
| M1-02 | major | With 28 reminders scheduled for A, simulate a direct sign-in event for B and fail B’s profile load. | Cancel A’s schedule on the account change, including during recovery. | The recovery screen hides A’s profile but all 28 reminders remain. | Developer | CHANGES_REQUESTED |
| M1-03 | minor | Register A with verification, choose group, return to sign-in, sign in as B, then sign back in as A. | B has no choice. A is asked again because the account switch cleared the draft. | B has no choice but the app silently applies A’s old group choice, opening Daily devotion. | Developer | CHANGES_REQUESTED |
| M1-04 | major | Fail session restoration twice with no active account, including a Try again attempt. | Screen 01 provides a separate Sign in action with blank credentials as well as retry and offline access. | Recovery offers only retry and offline reading. A persistent failure prevents signing in. | Developer | CHANGES_REQUESTED |

## What the next role should do first

Check the next reminder text in [ReminderPanel](../../app/src/notifications/ReminderPanel.tsx) against the [clock change rule](../../docs/architecture/NOTIFICATIONS.md). Return the correction for the N2 regression check.

Check the [account changes](../../tests/m1/screens.test.cjs) against [FLOWS](../../docs/design/FLOWS.md) and [screen 03](../../docs/design/SCREENS.md). Keep the draft when the same account finishes verification.
