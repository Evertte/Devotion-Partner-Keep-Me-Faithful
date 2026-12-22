# T27 · Developer → Quality

- **Date** 2026-12-22
- **Task** M2 review corrections
- **Status** IN_PROGRESS · returned to Quality

## Summary

The reader and Today identify the same paused or pending devotion even when the reader is browsing another chapter. Each journal entry has navigable date and passage headings. A save or reconciliation announces its result once without private text. Returning to Today from the journal requests focus on the journal link.

## What was produced

- [Shared session summary](../../app/src/features/session/SessionSummary.tsx), [reader entry](../../app/src/features/session/Devotion.tsx) and [personal progress](../../app/src/features/streaks/Progress.tsx).
- [Journal](../../app/src/features/journal/Journal.tsx), [Today](../../app/src/features/settings/Today.tsx) and [shared controls](../../app/src/ui/components.tsx).
- Tester updated [rendered scenarios](../../tests/m2/screens.test.cjs) and [native control substitutes](../../tests/m1/render.cjs).

## Decisions

No new decisions.

## Open questions for the Owner

None.

## Known gaps / risks

Type-check, lint, 15 app tests, 30 simulated screen checks and iOS and Android exports passed. Native speech, focus and layouts still need [D5](../../docs/testing/TEST_PLAN-M2.md#outstanding-manual-checks). The other manual checks remain open.

## Rework loop

See the [reproductions](2026-12-22-T27-quality-to-developer.md).

| Issue | Severity | Fix by | Status |
|---|---|---|---|
| M2-Q1 · saved reading identity | minor | Developer | DONE |
| M2-Q2 · private journal accessibility | minor | Developer | DONE |

## What the next role should do first

Confirm that browsing John 2 correctly identifies a saved John 1 attempt and verify the journal checks. Keep native results separate from simulated events in the verdict.
