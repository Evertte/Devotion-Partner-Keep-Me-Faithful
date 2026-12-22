# M1 · Foundation work plan

T01 · [Board](../../work/BOARD.md) · [Roadmap](../product/ROADMAP.md) · [Spec §§2, 3, 5b and 11](../product/PRODUCT_SPEC.md) · [Decision log](../decisions/DECISIONS.md)

Each row is planned for at most half a day of work. IDs are reserved for review. Start only after T01 approval and Release. Dependencies within one role give the build order. At each role handoff stop for the Reporter, Owner and Release before the next role begins. Record each row's real status on the board. A role hands off the listed work together.

| ID | Role | Task | Depends on | Done when |
|---|---|---|---|---|
| T02 | Designer | Map sign-up, partner-first onboarding and settings | T01 | FLOWS and SCREENS cover sign-up, sign-in, profile, all three D021 routes, unfinished setup, time, manual minutes and the 10-minute Recommended preview. Specify app-written reflection prompts and prayer points for the starter readings. Show what waits for M3. |
| T03 | Designer | Specify reminders, Bible reader and shared styles | T02 | Document permission denial, edits, KJV/WEB selection, chapter navigation, missing passages and offline states. Finish TOKENS and VOICE, check large text, 375 pt width, 44 pt targets and contrast. Hand off M1. |
| T04 | Developer | Prepare Expo builds and Supabase access | T03 | Create the TypeScript shell, signed-in navigation boundary and environment example with no secrets. Both development builds start. Empty or invalid configuration fails safely. |
| T05 | Developer | Implement accounts, profile and onboarding intent | T04 | Migrate profiles and policies. Sign up, sign in, restore, retry, edit name and sign out. Persist partner, group or solo intent without creating a relationship. Another user cannot read or edit the profile. |
| T06 | Developer | Bundle and check KJV and WEB assets | T04 | Record source, edition, notices and redistribution review for each edition. Verify chapter inventories, key uniqueness and sample text against each source. Both manifests load in airplane mode. |
| T07 | Developer | Build the offline Bible reader | T06 | Open book and chapter, navigate, switch translations at a reference, handle missing verses and resolve plan ranges offline on both platforms. |
| T08 | Developer | Add starter plans and Recommended preview | T05, T07 | Seed and bundle identical plan rows from the reviewed HelloAO references and app-written prompts and prayer points. Include the MIT notice, validate both translations and preview the 10-minute devotion offline. Show unavailability if empty. |
| T09 | Developer | Save daily time and devotion goal | T08 | Migrate settings and protected save command. Persist time, zone and exactly one valid goal across restart. Reject invalid minutes and unpublished plans. Keep previous values after a failed edit. |
| T10 | Developer | Schedule and reconcile daily reminders | T09 | Exercise grant, denial, time edit, duplicate prevention and account change on iOS and Android. Check cold start, type-check and lint. Hand off build instructions and test accounts without secrets. |
| T11 | Tester | Verify accounts, isolation and settings | T10 | Record reproducible checks for onboarding, session restore, cross-user denial, invalid writes, plan visibility, saved changes and retry. Report defects with severity. |
| T12 | Tester | Check offline reading and reminders on both platforms | T11 | Check offline Recommended across midnight, missed dates and sequence wrap, both edition inventories and sample passages offline, translation fallback, denied permission, reminder replacement, clock change and sign-out. Log device evidence, skipped cases and retests. Hand off results. |
| T13 | Quality | Review M1 against the spec and gate criteria | T12 | Walk the full M1 path, check tone, privacy, accessibility, free access and unresolved issues. Record verdict and any rework, then hand off to the Owner. |

## Inputs and acceptance

- **T02–T05** use [onboarding and layout](OVERVIEW.md) and D028. Use the approved email/password and display name flow.
- **T05–T09** use the [M1 model](DATA_MODEL.md) and [access matrix](SECURITY.md). T06 requires verified source editions. T08 uses the D029 daily schedule and starter content reviewed at the design gate. Fixture content may support tests only. An unavailable state alone cannot pass Recommended acceptance.
- **T09–T12** use [calendar rules](STREAKS.md) and [local reminders](NOTIFICATIONS.md). Apply D030 and D034 for time handling and scheduling. M1 does not award streaks or send social alerts.
- **T11–T13** return defects to the responsible role, verify fixes and include each loop in the next report. No feature expansion during fixes.

**End-to-end check.** A new user chooses solo, sets a morning time and minutes, receives one reminder and reads both translations offline. After signing in again they see the saved time, switch to Recommended, preview the approved passage and change the reminder. Another account on that phone cannot see the first user's settings or inherit the schedule.

**Schedule risk.** These are work estimates, not a guarantee of one-day elapsed time. Source verification, starter content, device access and Owner gates affect M1. Keep M1 and M2 ahead of M3. Plan later tasks at their milestones.
