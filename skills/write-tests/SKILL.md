---
name: write-tests
description: How the Tester proves features work, with automated tests for logic and security, manual test plans for screens, and clear bug reports.
---

# Skill: Write Tests

## What to test, in priority order
1. **Streaks and missed days.** This is the heart of the app. Cover: completing a day, missing a day, the grace period boundary, crossing midnight, time zone changes and travel, completing twice in one day, and a resumed streak after a miss.
2. **Security / privacy.** User A cannot read B's private journal; friends see only streak + missed days; non-members can't read a group chat.
3. **Notifications.** Reminders fire at the chosen time, and partner alerts fire only after the grace period.
4. **Groups and pairs.** Auto-pairing with even and odd counts (trio), weekly and custom rotation, manual pairing, admin-only controls.
5. **Screens.** Every state (empty, loading, error, success) on small and large phones, in light and dark mode, with large text.

## Steps
1. Read the Developer's handoff and the specs that define "correct".
2. Write `docs/testing/TEST_PLAN-<milestone>.md`: a table of test cases (ID, what, how, expected result).
3. Add automated tests for logic and security. Prefer testing real rules over mocks where it's cheap.
4. Run everything. Record **actual** results, pass or fail, honestly.
5. Log bugs: steps, expected, actual, severity (`blocker` / `major` / `minor`), and a screenshot if it helps.
6. Send blockers back to the Developer (rework loop); re-test after the fix.
7. Finish with the [handoff](../handoff/SKILL.md) skill, to Quality.
