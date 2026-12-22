# T13 · Quality → Developer

- **Date** 2026-12-22
- **Task** M1 product review · recovery and accessibility
- **Status** CHANGES_REQUESTED

## Summary

Two recovery paths leave people without a working retry in the current view. The daily goal form also inserts a new field or reading without announcing it. Please correct these within M1 and return them for review.

## What was produced

Quality ran the 12 [rendered scenarios](../../docs/testing/TEST_PLAN-M1.md) successfully. Additional checks with the [same harness](../../tests/m1/render.cjs) and a review of the [approved screens](../../docs/design/SCREENS.md) found the following issues on ea539f9.

## Decisions

No new decisions.

## Open questions for the Owner

None.

## Known gaps / risks

These fault cases use a simulated service or temporarily unreadable local book in memory. Live Supabase and native assistive technology checks are still open.

## Rework loop

| Issue | Severity | Reproduction and actual behavior | Expected behavior | Fix by | Status |
|---|---|---|---|---|---|
| M1-Q1 · 06 Today | minor | Restore a solo profile with an unknown saved plan ID. Restore the supported starter ID upstream and tap Try again. Today opens the settings editor with stale data. | Retry the read and stay on Today, keeping Choose a passage available during failure. | Developer | CHANGES_REQUESTED |
| M1-Q2 · 08 and 09 Reader | minor | Temporarily make the WEB Psalm loader throw. Open the December 22, 2026 reading in WEB from the picker or with WEB preselected. Both views show an error but omit Try again. | Allow a retry without leaving the view when the loader recovers. Keep access to the other edition and protect the original passage on a mismatch. | Developer | CHANGES_REQUESTED |
| M1-Q3 · 05 Daily devotion | minor | Switch between manual minutes and Recommended. The inserted field and preview have no status announcement in the implementation. | Announce “Minutes field available.” or “Today’s reading available.” once when the respective panel appears. | Developer | CHANGES_REQUESTED |

## What the next role should do first

Check the retry actions in [Today](../../app/src/features/settings/Today.tsx) and [Reader](../../app/src/app/reader.tsx), then the inserted panels in [Daily devotion](../../app/src/features/settings/SettingsScreen.tsx). Return the fixes to Quality before the M1 gate.
