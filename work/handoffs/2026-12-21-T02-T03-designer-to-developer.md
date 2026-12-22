# M1 handoff · Designer → Developer

- **Date:** 2026-12-21
- **Task:** T02 and T03 · Account setup, daily devotion, reminders, reader and visual system
- **Status:** AWAITING_APPROVAL

## Summary

Both partners and every group member read Scripture and pray daily in their own time, encouraging one another. In M1 each person chooses how to begin, sets a time and reads KJV or WEB offline. Recommended includes a daily passage, one reflection question and two prayer points for a 10-minute devotion. M2 introduces timed credit and M3 connects invitations and initial pairing, with existing partners staying together.

## What was produced

- [FLOWS.md](../../docs/design/FLOWS.md) maps registration, return visits, settings, reminders and the reading routes.
- [SCREENS.md](../../docs/design/SCREENS.md) gives nine numbered views and states, including the inline reminder status, copy, recovery actions and focus order.
- [TOKENS.md](../../docs/design/TOKENS.md) sets light and dark colors, type, controls, 375-point layout and large-text behavior.
- [VOICE.md](../../docs/design/VOICE.md) includes the starter content and writing examples for each milestone.
- The [decision log](../../docs/decisions/DECISIONS.md) and [revised architecture](../../docs/architecture/) document the Owner's clarification in D035. Include those changes with this handoff at Release.
- The [board](../BOARD.md) and [log](../PROGRESS.md) record both design tasks.

## Decisions

Applies [D021 and D028–D035](../../docs/decisions/DECISIONS.md). Initial automatic and manual pairing stay in scope. D035 postpones scheduled partner rotation beyond the MVP. The palette, layouts and seven-reading sequence are design drafts for this gate. The reading count belongs to this starter content and is independent of partner assignments.

## Open questions for the Owner

1. Does the proposed seven-day Psalms reading plan, including the reflection questions and prayer points, fit the tone you want for the first plan?

## Known gaps / risks

- Calculated text contrast is at least 5.66:1. Control boundaries are at least 3.73:1. The layout review used dimensions and wrap rules. Device rendering, screen-reader behavior and notification delivery remain to be tested after implementation.
- T06 and T08 must validate the selected Bible editions and all reference ranges against both bundled texts and retain notices. Do not publish sample or placeholder text.
- The account confirmation route depends on the Supabase verification configuration. Both verified and pending paths are specified.

## Rework loop

| Issue | Severity | Fix by | Status |
|---|---|---|---|
| Owner asked for both participants’ daily reading, prayer and encouragement to be explicit. | Owner request | Designer updated onboarding, flows and voice | AWAITING_APPROVAL |
| Owner postponed scheduled partner rotation while keeping initial pairing. | Owner request | Architect and Designer aligned the blueprint and M3 boundary with D035 | AWAITING_APPROVAL |

## What the next role should do first

After Owner approval and Release, start [T04](../../docs/architecture/TASKS-M1.md) with the Expo shell and authentication boundary. Match the restore, signed-out and missing-setup routes in 01–05 before wiring local reading and reminders.
