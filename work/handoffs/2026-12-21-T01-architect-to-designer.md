# Handoff — T01 Architect → Designer

- **Date:** 2026-12-21
- **Task:** T01 · M1–M3 architecture and M1 work plan
- **Status:** AWAITING_APPROVAL

## Summary

The blueprint covers the full MVP, with a separate work plan for Day 1. Each person has one streak, while each group or direct pair applies its own grace period. The Owner accepted all seven recommendations for the MVP. The T01 release gate remains open.

## What was produced

- [Overview](../../docs/architecture/OVERVIEW.md) maps the user journeys to app modules and Supabase.
- [Data model](../../docs/architecture/DATA_MODEL.md) covers the MVP, local Bible assets and extension points for churches and own-Bible reading.
- [Security](../../docs/architecture/SECURITY.md) defines read and write access for all 22 relations, including managed identity.
- [Streaks](../../docs/architecture/STREAKS.md) gives completion, calendar and grace rules with worked examples.
- [Notifications](../../docs/architecture/NOTIFICATIONS.md) covers local reminders, nudges and partner alerts.
- [M1 tasks](../../docs/architecture/TASKS-M1.md) and [board](../BOARD.md) reserve T02–T13 for review. [Progress](../PROGRESS.md) records the work.
- [Decision log](../../docs/decisions/DECISIONS.md) records the Owner’s decisions for D028–D034.

## Decisions

D028–D034 are **Approved** for the MVP. Use email/password and display name, daily 10-minute Recommended readings sourced from HelloAO references, and app-written reflection prompts and prayer points. Offline reading is available in KJV and WEB. Online validation governs timed credit in the fixed setup zone.

Apply the agreed grace, sharing, pairing and notification rules in the linked docs. Revisit any decision with the Owner if the MVP falls short of the vision.

## Open questions for the Owner

None on the MVP decisions. T01 remains AWAITING_APPROVAL.

## Known gaps / risks

- The team still needs to prepare the starter prompts and prayer points and validate the bundled references. Verify KJV and WEB source editions and redistribution terms before bundling.
- Online validation may interrupt timed sessions. Local reminder schedules require device checks. Real access policies, delivery and clock behavior remain untested until implementation.
- The three-day goal is tight, especially M3. Preserve the roadmap priority of M1 then M2.

## Rework loop

None.

## What the next role should do first

After Owner approval and Release, start **T02** from [M1 tasks](../../docs/architecture/TASKS-M1.md). Map the immediate partner-first question and all three branches, then the daily time and goal screens. Show the difference between offline reading and online timed credit.
