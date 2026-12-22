# T27 · Quality → Developer

- **Date** 2026-12-22
- **Task** M2 habit loop review
- **Status** CHANGES_REQUESTED

## Summary

The browsing screen offers to resume or retry without showing which devotion is involved. The journal has no navigable date and passage heading for an entry. Saving a reflection also omits the spoken confirmation in the simulated announcement log.

## What was produced

All 27 baseline rendered checks passed on `8dba9fc`. I extended the [rendered walkthrough](../../tests/m2/screens.test.cjs) in memory and compared the results with [screens 06, 09 and 12–13](../../docs/design/SCREENS.md#m2-additions-to-06-08-and-09).

## Decisions

No new decisions.

## Open questions for the Owner

None.

## Known gaps / risks

These checks use simulated services. Native focus, speech and layout still require D5. Use the approved wording and keep drafts out of announcements.

## Rework loop

| Issue | Severity | Reproduction and actual behavior | Expected behavior | Fix by | Status |
|---|---|---|---|---|---|
| M2-Q1 · §4, screens 06 and 09 | minor | Start John 1 in WEB for a minute, leave at 15 seconds, then browse John 2. Under Timer off, Resume devotion has no indication that it opens John 1. Repeat after a lost finish reply and return via Today. The same block now says only Try again. | Show which saved devotion Resume opens, including its paused time and edition. For pending confirmation show the waiting message and saved reference with Try again. Keep ordinary browsing available. | Developer | CHANGES_REQUESTED |
| M2-Q2 · §4, screens 12–13 | minor | Save a reflection after Psalm 25:4–5 in KJV. The only header is My journal. The title is announced but the save result is absent from explicit announcements. Returning from the journal opened on Today remounts Today without targeting My journal. | Expose each date and passage as heading content. Announce the save outcome once without the draft, including reconciliation. Restore focus to My journal on return from the Today link. | Developer | CHANGES_REQUESTED |

## What the next role should do first

Check [StartBlock](../../app/src/features/session/Devotion.tsx) against the [Today status](../../app/src/features/streaks/Progress.tsx), then the [journal](../../app/src/features/journal/Journal.tsx) and [Today link](../../app/src/features/settings/Today.tsx). Return both corrections for retesting before the gate.
