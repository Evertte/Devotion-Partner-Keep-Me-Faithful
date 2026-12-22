# T17–T24 · Developer → Tester

- **Date** 2026-12-22
- **Task** M2 timed devotion, calendar, streak, private journal and grace
- **Status** AWAITING_APPROVAL

## Summary

Today shows personal progress and missed dates. Starting from the Bible reader offers a silent suggestion, counts confirmed foreground reading and prayer, then offers a private reflection or Skip. The server serializes completion and date closure. Grace calculations use sample relationships only.

## What was produced

- [Tables and policies](../../supabase/migrations/20261222000100_habit.sql), [calendar](../../supabase/migrations/20261222000200_calendar.sql), [session commands](../../supabase/migrations/20261222000300_session_commands.sql), [journal](../../supabase/migrations/20261222000400_journal.sql) and [grace](../../supabase/migrations/20261222000500_grace.sql), plus [generated types](../../app/src/data/database.types.ts). The four new tables enable row-level security. Only the signed-in owner can select their own rows. App writes use constrained commands. No group or partner reads are granted.
- [Account cleanup](../../app/src/app/index.tsx), [reader](../../app/src/app/reader.tsx), [plan mapping](../../app/src/features/plans/daily.ts), [Today](../../app/src/features/settings/Today.tsx), [personal progress](../../app/src/features/streaks/Progress.tsx) and [journal](../../app/src/features/journal/Journal.tsx).
- [Start and recovery](../../app/src/features/session/Devotion.tsx), [timed reader](../../app/src/features/session/TimedReading.tsx), [clock](../../app/src/features/session/clock.ts), [commands](../../app/src/features/session/api.ts) and [refresh behavior](../../app/src/features/session/useQuery.ts).
- [Clock checks](../../app/scripts/session.test.mjs), [database runner](../../supabase/checks/run.cjs), [habit checks](../../supabase/checks/habit.sql), [grace checks](../../supabase/checks/grace.sql), [run instructions](../../app/README.md), [board](../BOARD.md) and [log](../PROGRESS.md).

## Verification

- From app run `npm run typecheck`, `npm run lint`, `npm test` and `npx expo export --platform all --max-workers 2 --output-dir dist`. All passed, including 15 app tests and iOS and Android exports. Expo started on localhost in development client mode.
- Use the temporary tools from the [M1 test plan](../../docs/testing/TEST_PLAN-M1.md#how-to-reproduce). From the root run `LC_ALL=C node --test tests/m1/database.test.cjs supabase/checks/run.cjs` with NODE_PATH set. All 11 named database cases passed. The two suite wrappers are additional Node results. Concurrent starts, competing finishes, midnight catch-up, clock changes, private journal retries and eligibility were exercised.
- All 17 existing simulated screen tests passed. A temporary Developer simulation also exercised a WEB Recommended start, pause, resume, confirmation and private save. T25–T26 should provide independent repeatable coverage.

## Decisions

No new product decisions. Implements the [M2 plan](../../docs/architecture/TASKS-M2.md) and [access matrix](../../docs/architecture/SECURITY.md). Seconds and sequence use 64-bit integers to preserve the M1 minutes range. Live Supabase configuration remains deferred.

## Open questions for the Owner

None from development.

## Known gaps / risks

No migrations were deployed. The local database exercised the worker directly because pg_cron was unavailable. Confirm scheduled execution, live Auth and Data API behavior, device lifecycle, layout, assistive technology, airplane mode and delivery on actual builds. [D1–D4](../../docs/testing/TEST_PLAN-M1.md#outstanding-manual-checks) remain open.

## Rework loop

[Round 1 Authority review](../verdicts/2026-12-22-T17-T24-verdict.md) requested three changes. On retry from Today or the reader, an unfinished attempt now shows the remaining time paused until Resume. A failed lookup removes obsolete streak and session results and offers retry. Signed-in offline reading explains that counting time requires a connection.

Developer checks covered all four combinations of Today or reader and confirmed or partial finish in a temporary rendered harness. Each also failed and retried the Today refresh. The app suite now includes a regression for explicit resume. The 17 prior screen scenarios, app tests, type-check, lint and both exports passed again. The database files are unchanged.

## What the next role should do first

After approval and Release, run T25 with controlled server times, overlapping clients and independent identities. For T26 cover both reading routes, interrupted responses, account changes during a session, repeat finishes, private reflection retries and skip. Preserve the distinction between simulation and live results.
