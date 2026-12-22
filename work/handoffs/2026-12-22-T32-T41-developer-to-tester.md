# T32–T41 · Developer → Tester

- 2026-12-22 · M3 mutual accountability · AWAITING_APPROVAL

## Summary

Partners can each read and pray on their own schedule, see the agreed progress and encourage one another. Group changes preserve intact partnerships. A new shared reflection goes to one confirmed chat, while existing journal entries remain private. Live services are still unconfigured.

[Review 18 frontend screenshots](../reports/2026-12-22-M3-frontend.md) · [Earlier screens](../reports/2026-12-22-frontend-baseline.md)

![A group of three with two partners and separate chat links](../reports/screens/m3/group.png)
![Confirming one named destination for a new reflection](../reports/screens/m3/selected.png)

## What was produced

- [Groups and invitations](../../supabase/migrations/20261222000600_relationships.sql), [matching](../../supabase/migrations/20261222000700_matching.sql), [grace and progress](../../supabase/migrations/20261222000800_progress.sql), [chat and cards](../../supabase/migrations/20261222000900_conversations.sql), [notification queue](../../supabase/migrations/20261222001000_notifications.sql) and [generated types](../../app/src/data/database.types.ts).
- [App entry](../../app/src/app/index.tsx), [link handling](../../app/src/app/+native-intent.tsx), [Home](../../app/src/navigation/Home.tsx), [choice](../../app/src/features/onboarding/ChoiceScreen.tsx), [Today](../../app/src/features/settings/Today.tsx), [shared controls](../../app/src/ui/components.tsx), [groups](../../app/src/features/groups/), [matching and friends](../../app/src/features/pairs/Relationship.tsx), [chat and reflection](../../app/src/features/chat/), [journal](../../app/src/features/journal/Journal.tsx) and [nudges](../../app/src/features/nudges/Encouragement.tsx).
- [Device and tap handling](../../app/src/notifications/partners.ts), [delivery worker](../../supabase/functions/deliver-notifications/), [server instructions](../../supabase/functions/README.md) and [app instructions](../../app/README.md).
- [Group](../../app/scripts/groups.test.mjs) and [chat](../../app/scripts/chat.test.mjs) tests, [isolated checks](../../supabase/checks/), [regression request](2026-12-22-T36-developer-to-tester.md), [Tester updates](2026-12-22-T36-tester-to-developer.md), [board](../BOARD.md), [progress](../PROGRESS.md) and [screenshot files](../reports/screens/).

## Verification

- From app, type-check, lint and 20 app tests passed. Both iOS and Android exports passed using `npx expo export --platform all --max-workers 2 --output-dir dist`. Expo started in dev-client mode on localhost port 8092 and was stopped after verification.
- 32 simulated screen tests passed after notification integration. The Tester updated outdated build-notice expectations and journal fixtures without starting T42–T43. The visual walkthrough used a temporary React Native Web host, sample records and blocked external requests. It exercised the group roster, grace, friend, navigation, blank creation and explicit room selection at 375 pixels. Fixed repeated matching text and reaction wrapping.
- 43 passing Node results including suite wrappers from the [combined command](../../supabase/functions/README.md), covering isolated PostgreSQL and simulated Expo delivery. Worker type-check passed. The handler ran in Node 24. No real notifications, remote changes or deployment.

## Decisions and open questions

Implements the [approved M3 plan](../../docs/architecture/TASKS-M3.md) and [access matrix](../../docs/architecture/SECURITY.md). No new product proposals. Invitation checks allow 30 attempts per minute per account, nudges allow 10 new sends per minute per sender, and chat history pages contain 30 rows. Membership and reaction refreshes run every 15 seconds alongside authorized message inserts. These are engineering settings for review.

## Known gaps and risks

Supabase project settings, native builds, Expo push registration and the worker schedule are deferred. The Deno runtime is unavailable here. Verify live access loss and Realtime, the gateway, provider receipts, account switches, cold-start links, device permissions, VoiceOver and TalkBack. Keep D1–D6 and L1 open. A crash between provider acceptance and recording a ticket may duplicate a generic push. An already posted card whose room ends returns the author to Today after an access-loss notice.

## Next

After approval and Release, start [T42 and T43](../../docs/architecture/TASKS-M3.md#work-order). Verify the group admin, two unrelated users, an intact pair, a trio and someone leaving and rejoining. Race invitation redemption, consensus and exits. Verify an unconfirmed or changed audience cannot receive text. Recheck the device binding before and after a notification tap.

## Rework · Round 2

The [first review](../verdicts/2026-12-22-T32-T41-verdict.md) found that a nudge could remain on a friend’s screen across a leave and rejoin. The [new simulated screen regression](../../app/scripts/check-relationship.cjs) reproduced the stale result before the fix. Relationship results now reset on membership or assignment changes, even when account and chat IDs stay the same. Incoming nudges refresh with the room. Nudge forms also reset on an audience change.

The regression passed after the fix, including a delayed result, an ended assignment and a new permitted nudge. All 32 earlier simulated screen tests, 20 app tests, type-checking and lint still pass. Run the additional regression with the [app instructions](../../app/README.md#m3-development-checks). The 18 screenshots still show the same visible states.
