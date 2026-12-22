# T36 · Developer → Tester · regression maintenance

- 2026-12-22 · IN_PROGRESS within the M3 Developer phase

## Summary

The M1 onboarding regressions currently expect an unavailable invitation notice and immediate settings after a group choice. [M3 design](../../docs/design/SCREENS.md) replaces both. The current M2 journal fixture also predates membership and the distinction between private and posted entries.

## What changed

[Choice](../../app/src/features/onboarding/ChoiceScreen.tsx), [Home](../../app/src/navigation/Home.tsx), [membership](../../app/src/features/groups/Social.tsx) and [invitations](../../app/src/features/groups/Invitations.tsx) implement 02–03 and 14–17. The new [reflection status command](../../supabase/migrations/20261222000900_conversations.sql) supports the upcoming completion change.

## Decisions and open questions

No new requirements or Owner decisions.

## Known gaps

The existing simulated screen suite returned 28 passes and two obsolete expectations. Recheck after journal integration. Device tests remain open.

## Next

Maintain the existing M1 and M2 regression fixtures and assertions against the approved flows. Preserve all account, profile recovery and journal checks. Report any app regression to the Developer. The independent M3 test gate follows approval of T32–T41.
