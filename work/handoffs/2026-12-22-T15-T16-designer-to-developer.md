# T15 and T16 · Designer → Developer

- **Date** 2026-12-22
- **Task** M2 timed devotion, streaks, missed days and private journal
- **Status** AWAITING_APPROVAL

## Summary

Today keeps both reading routes. The reader makes timed devotion an explicit choice and explains when time pauses or awaits confirmation. The confirmed finish offers a private journal entry or Skip, with the same credit either way. Today invites a fresh start after a missed day.

## What was produced

- [Flows](../../docs/design/FLOWS.md) trace manual and Recommended sessions, time away and a midnight change.
- [Screens](../../docs/design/SCREENS.md) extend 06 and 09 and specify 10–13, including recovery, copy and focus order.
- [Tokens](../../docs/design/TOKENS.md) apply the existing palettes to timer, streak and journal. [Voice](../../docs/design/VOICE.md) covers interruptions, first use and privacy.
- [Board](../BOARD.md) and [progress log](../PROGRESS.md) record the joint design gate.

## Decisions

No new proposals. Applies [D007, D019–D020, D025 and D028–D035](../../docs/decisions/DECISIONS.md). Choosing a partner or group in setup grants no journal access. M3 supplies social destinations and alerts.

## Open questions for the Owner

None.

## Known gaps / risks

- Recalculated 32 contrast pairs in both themes combined. Minimum text contrast is 5.66:1 and the minimum non-text boundary is 3.73:1. At 375 points, the standard and large-text columns measure 335 and 343 points. Checked local link targets and whitespace.
- These are design checks. Verify actual wrapping, keyboard clearance, focus, screen-reader speech, lock and resume, service retries and account isolation in T25–T26. Live Supabase setup remains deferred and [D1–D4](../../docs/testing/TEST_PLAN-M1.md#outstanding-manual-checks) remain open.

## Rework loop

None.

## What the next role should do first

After approval and Release, begin [T17](../../docs/architecture/TASKS-M2.md) with the owner-only tables and silent preference. Check that another account cannot see the first person’s timer, dates or journal. Use the five-minute interruption and ten-minute midnight walkthroughs when connecting the reader.
