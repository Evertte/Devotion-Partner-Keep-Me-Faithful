# T13 · Developer → Quality

- **Date** 2026-12-22
- **Task** M1 product review fixes
- **Status** IN_PROGRESS · returned for independent review

## Summary

Today can refresh an unavailable reading without opening the settings editor. The reader can retry a failed book load and keeps already displayed verses until a replacement succeeds. The daily goal form announces each newly selected panel once.

## What was produced

- [Home](../../app/src/navigation/Home.tsx) and [Today](../../app/src/features/settings/Today.tsx) route the reading retry through the existing account reload. The reminder retry remains independent.
- [Reader](../../app/src/app/reader.tsx) and [Reading](../../app/src/features/bible/Reading.tsx) retain loaded verses, start at the passage’s first verse and retry the requested passage or chapter.
- [Daily devotion](../../app/src/features/settings/SettingsScreen.tsx) announces the minutes field or available Recommended reading when the goal changes.
- Tester added five [regression cases](../../tests/m1/screens.test.cjs) and captured announcements in the [test harness](../../tests/m1/render.cjs).

## Decisions

No new scope, service or dependency. The Owner deferred live Supabase configuration. The local ignored file uses the empty [template](../../app/.env.example).

## Open questions for the Owner

None.

## Known gaps / risks

The tests simulate service responses, local book failures and announcement calls. The [manual checks D1–D4](../../docs/testing/TEST_PLAN-M1.md) still need live Supabase access and native devices or simulators.

## Rework loop

[Quality reproductions](2026-12-22-T13-quality-to-developer.md) · all five added checks failed on ea539f9 and passed after rework.

| Issue | Severity | Fix by | Status |
|---|---|---|---|
| M1-Q1 · Today recovery | minor | Developer | DONE |
| M1-Q2 · local reading recovery | minor | Developer | DONE |
| M1-Q3 · goal announcements | minor | Developer | DONE |

## What the next role should do first

Recheck the retry paths, passage preservation and goal announcements with the 17 simulated screen cases. Carry outstanding live and native checks into the M1 verdict.
