# T28 · Architect → Designer

- **Date** 2026-12-22
- **Task** M3 accountability plan
- **Status** AWAITING_APPROVAL

## Summary

M3 connects the existing onboarding choice to real invitations, stable pairs and group membership. Everyone follows their own daily goal and can encourage a friend. A reflection goes to one named audience after confirmation, and earlier private notes stay private. The plan traces a missed day from local closure through grace eligibility to a generic alert.

## What was produced

- [M3 work plan](../../docs/architecture/TASKS-M3.md) assigns T29–T44, defines dependencies and gives worked scenarios for Designer, Developer, Tester and Quality.
- [Overview](../../docs/architecture/OVERVIEW.md) links all three milestones. [Board](../BOARD.md) and [progress](../PROGRESS.md) record T28 and the queue.

## Decisions

No new decisions. Follow the approved [accountability model](../../docs/architecture/DATA_MODEL.md), [visibility matrix](../../docs/architecture/SECURITY.md), [grace rules](../../docs/architecture/STREAKS.md) and [delivery rules](../../docs/architecture/NOTIFICATIONS.md). D035 keeps pairs stable and overrides older rotation wording. D036 governs review and Release.

## Open questions for the Owner

None for this plan.

## Known gaps / risks

- M3 will require multiple independent accounts and device checks before rollout. Supabase and push configuration are deferred. Do not send real notifications during development.
- The M2 worker has been invoked directly in local tests. Scheduled execution, production transport and native interactions remain unverified. Retain [D1–D4](../../docs/testing/TEST_PLAN-M1.md#outstanding-manual-checks) and [D5–D6 and L1](../../docs/testing/TEST_PLAN-M2.md#outstanding-manual-checks).
- Protect M1 and M2 if the three-day estimate slips. A changed membership must revoke access before a late reply, retry or tap can reveal content.

## Rework loop

None for T28.

## What the next role should do first

After gate approval and Release, Designer starts T29 with [onboarding, Today and completion](../../docs/design/SCREENS.md). Walk through two people accepting a direct invitation and reading at different times. Then show a second group, a third member joining an intact pair, manual confirmation and loss of access during a reflection.
