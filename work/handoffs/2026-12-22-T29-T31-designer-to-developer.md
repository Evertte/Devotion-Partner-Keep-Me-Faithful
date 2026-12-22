# T29–T31 · Designer → Developer

- **Date** 2026-12-22
- **Task** M3 invitations, accountability, stable matching, grace, conversations and encouragement
- **Status** AWAITING_APPROVAL

## Summary

Both people read and pray on their own schedules and can encourage each other. The design follows one direct invitation and two groups through independent grace periods, an equal trio and a returning member. A shared reflection requires one named chat. A change of audience keeps the unsent draft with the author for a fresh choice or cancellation.

## What was produced

- [Flows](../../docs/design/FLOWS.md) connect verified signup, returning accounts, Today, solo invitation, membership changes, grace timing and delivery.
- [Screens](../../docs/design/SCREENS.md) extend 02, 03, 06 and 12 and specify 14–24 with states, actions, recovery, access loss and focus.
- [Tokens](../../docs/design/TOKENS.md) reuse both app palettes and include layout calculations and a native walkthrough. [Voice](../../docs/design/VOICE.md) separates invitation, in-app encouragement and generic notification text.
- [Board](../BOARD.md) and [progress](../PROGRESS.md) record the joint design gate.

## Decisions

No new proposals. Applies [D004, D006–D010, D013, D018, D021, D025 and D028–D035](../../docs/decisions/DECISIONS.md) under the [M3 plan](../../docs/architecture/TASKS-M3.md) and [access matrix](../../docs/architecture/SECURITY.md). Keep existing pairs together. No scheduled rotation.

## Open questions for the Owner

None.

## Known gaps / risks

- Design checks covered 32 contrast pairs with minimum text 5.66:1 and boundary 3.73:1. At width 375, normal and 200% columns are 335 and 343. Selected Choice text has 267 and 307 points after borders, padding and indicator placement. Physical wrapping, focus and native sharing still need device checks.
- Retain [D1–D4](../../docs/testing/TEST_PLAN-M1.md#outstanding-manual-checks) and [D5–D6 and L1](../../docs/testing/TEST_PLAN-M2.md#outstanding-manual-checks). Live Supabase is deferred. Test links, room access, reconnect, multiple accounts, push receipt and taps before rollout. Use isolated identities and simulated delivery during development.

## Rework loop

None.

## What the next role should do first

After approval and Release, start [T32](../../docs/architecture/TASKS-M3.md) with atomic group creation and invitation redemption. Race two accounts for one direct link and retry the winning request. Verify an invalid invitation or saved choice reveals no membership data and that the existing private journal stays private.
