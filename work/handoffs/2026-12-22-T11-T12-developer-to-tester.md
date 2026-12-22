# T11 and T12 · Developer → Tester

- **Date** 2026-12-22
- **Task** M1 fixes within the testing phase
- **Status** IN_PROGRESS · returned for independent retest

## Summary

The app now clears reminders on account changes before loading the next profile. A pending choice resumes only for its owner and expires when another user signs in. Session recovery includes Sign in, and the next reminder displays the scheduled instant in the saved time zone.

## What was produced

- [Launch](../../app/src/app/index.tsx) handles session changes, cleanup and the recovery route.
- [Storage](../../app/src/data/storage.ts), [Account](../../app/src/features/account/Account.tsx) and [Home](../../app/src/navigation/Home.tsx) manage one pending choice and restore it for the same account.
- [Recovery](../../app/src/ui/components.tsx) offers a direct sign-in action on a failed restore.
- [ReminderPanel](../../app/src/notifications/ReminderPanel.tsx) displays the actual next time separately from the usual time.

## Decisions

No new decisions or dependencies.

## Open questions for the Owner

None.

## Known gaps / risks

Type-check, lint, 10 app tests, 12 simulated screen scenarios and both Expo exports passed locally. Device delivery, native layout and live Supabase authentication remain unverified. A draft saved by the previous development build under its old key is ignored.

## Rework loop

See the [reproductions](2026-12-22-T11-T12-tester-to-developer.md). Status here records the Developer fixes. The Tester records independent results at the testing gate.

| Issue | Severity | Fix by | Status |
|---|---|---|---|
| M1-01 · clock change confirmation | minor | Developer | DONE |
| M1-02 · old reminders after switching accounts | major | Developer | DONE |
| M1-03 · stale onboarding choice | minor | Developer | DONE |
| M1-04 · sign-in route after failed restore | major | Developer | DONE |

## What the next role should do first

Rerun the [screen tests](../../tests/m1/screens.test.cjs) and [unconfigured launch](../../tests/m1/unconfigured.test.cjs). Record independent outcomes and skipped device checks in the [M1 test plan](../../docs/testing/TEST_PLAN-M1.md).
