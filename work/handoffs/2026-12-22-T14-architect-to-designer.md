# T14 · Architect → Designer

- **Date** 2026-12-22
- **Task** M2 daily devotion, journal, streaks and grace planning
- **Status** AWAITING_APPROVAL

## Summary

M2 builds on Today and the existing reader. A person reads and prays for their chosen duration, receives credit after server confirmation and can then write a private reflection or skip it. Each person keeps an independent streak. The plan exercises grace with sample relationships before M3 introduces actual partners, groups and alerts.

## What was produced

- [M2 work plan](../../docs/architecture/TASKS-M2.md) gives dependencies and acceptance checks for T15–T27.
- [Architecture map](../../docs/architecture/OVERVIEW.md) links both milestones. The [access matrix](../../docs/architecture/SECURITY.md) distinguishes the saved silent suggestion preference from the later solo invitation.
- [Board](../BOARD.md) and [progress](../PROGRESS.md) track this gate and the next roles.

## Decisions

No new decisions. The plan applies D007, D018–D020, D025 and D028–D035. The [timing rules](../../docs/architecture/STREAKS.md) and [data model](../../docs/architecture/DATA_MODEL.md) remain in force. Automatic partner rotation stays deferred.

## Open questions for the Owner

None beyond approval of this plan.

## Known gaps / risks

- Live Supabase setup is deferred. Native layout, accessibility, real notification delivery and account checks remain open under [D1–D4](../../docs/testing/TEST_PLAN-M1.md#outstanding-manual-checks).
- The server bounds credited time but cannot establish whether someone is paying attention. The UI must explain interrupted credit without blame.
- This is a plan. The M2 screens, code and tests await their respective gates. Task estimates do not guarantee a one-day turnaround.

## Rework loop

None for T14.

## What the next role should do first

After approval and Release, Designer starts T15 with [Today and the Bible reader](../../docs/design/SCREENS.md). Walk through a five-minute session interrupted by ten minutes away and a Recommended session that crosses midnight. Then cover T16, including the private journal destination, the choice to skip and an encouraging return after a miss.
