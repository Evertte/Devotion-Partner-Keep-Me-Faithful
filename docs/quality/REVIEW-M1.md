# M1 Foundation · product review

**T13 · 2026-12-22 · Ready with notes**

The M1 experience is ready for the Owner to review before M2 planning. All three findings from this review passed retesting. Live authentication, native usability and notification delivery still need evidence before a device rollout.

## What a new reader experiences

I ran the React screens with simulated authentication, storage, time and device services. I started with the [Tester’s handoff](../../work/handoffs/2026-12-22-T11-T12-tester-to-quality.md) on `ea539f9`, then rechecked the fixes in the working tree. The [test plan](../testing/TEST_PLAN-M1.md) explains the environment.

1. In the simulated app I created an account and saw partner, group and solo choices with no preselection. Both people in a pair read and pray. Selecting partner or group explains that invitations or groups are unavailable in this build. No contacts or sharing permissions are requested.
2. I chose solo, 07:00 in Tokyo and 25 minutes. Today led with **Choose a passage**. The first queued reminder was at 07:00 and the device double held 28 dated requests. I opened Genesis 1 offline and switched from KJV to WEB.
3. I signed out and back in. The previous 25-minute goal returned. Switching to Recommended at 08:15 replaced the schedule. Today offered **Read today’s passage** first. Psalm 25:4–5 in WEB led into a question about direction and two prayers. Opening the whole chapter removed those prompts.
4. Switching accounts cleared the queue and opened fresh setup without the old time or reading. Separate checks covered a failed profile load and a pending choice during email verification. With Supabase left blank the public reader remained usable and account creation was disabled.

## Coverage

The [roadmap](../product/ROADMAP.md), [M1 criteria](../architecture/TASKS-M1.md) and [approved decisions](../decisions/DECISIONS.md) define the milestone. Partly met means the remaining evidence is listed in the last section.

| [Product area](../product/PRODUCT_SPEC.md) | Result | Evidence |
|---|---|---|
| §1 · Daily habit and tone | ✅ Met | Today prioritizes Scripture. The reminder invites a quiet moment for Scripture and prayer. Denial leaves reading available. No guilt, ranking or pressure to share. |
| §5b · D021, D028, D035 | ✅ Met | All three choices lead to individual setup. The [wording](../../app/src/features/onboarding/ChoiceScreen.tsx) describes mutual encouragement. No relationship is created and no partner rotates. |
| §11 · D014 and D028 · accounts, profile and privacy | 🟡 Partly met | Simulated verification, retry, profile editing, restore, sign-out and shared-device isolation passed. The Tester exercised real database policies with simulated identities. D1 remains open. |
| §2 · Time, goal and edits | ✅ Met | One active goal, fixed setup zone, whole-minute validation, failed-save recovery and saved edits were exercised. Choosing 10 manually still gives free reading. |
| §2 · D029 · Recommended | ✅ Met | I opened all seven days in both editions and checked each reference, question and two prayer points against the [plan](../../app/assets/plan.json). The wording follows each Psalm and distinguishes app-written guidance from Scripture. The calendar advances across missed dates and wraps after day seven. |
| §2 · D030 and D034 · daily reminder | 🟡 Partly met | Denial, repair, replacement, clock changes and cancellation passed with simulated services. Generic lock-screen copy contains no personal details. D4 remains open. |
| §3 · D008 and D019 · in-app Bible | 🟡 Partly met | Bundled KJV and WEB work in offline simulations. The Tester matched 62,200 verses against the archives. Missing WEB Acts 8:37 leaves the KJV passage intact. Device check D3 remains open. |
| §10 · D013 · free access | ✅ Met | Both translations, the starter plan and local reminder have no payment prompt. The public Bible opens without registration. |
| §11 · iOS, Android and [accessibility](../design/TOKENS.md) | 🟡 Partly met | Both platform branches ran in the renderer. I verified the [theme](../../app/src/ui/theme.ts) gives minimum text contrast of 5.66:1 in light mode and 7.44:1 in dark mode. Controls specify at least 48 points. Native checks D2–D4 remain open. |

No M1 feature was wholly missing. M2 adds the timed session, reflection, journal and streaks. M3 adds inviting a friend, group administration, grace agreements, partner alerts and nudges. Those roles and missed-day journeys remain outside this walkthrough. D035 preserves existing pairs. The changing daily reading is independent of partnership.

## Findings and retests

The [rework request](../../work/handoffs/2026-12-22-T13-quality-to-developer.md) records reproduction steps. The Tester reproduced all five new failures on the original revision. I reran the expanded [screen suite](../../tests/m1/screens.test.cjs) and [unconfigured launch](../../tests/m1/unconfigured.test.cjs) with all 17 cases passing.

| [Screen](../design/SCREENS.md) and finding | Severity | Responsible role | Retest |
|---|---|---|---|
| M1-Q1 · 06 · Try again opened Settings when Today could not resolve the plan. | minor | Developer | Passed. Another failed load left free reading available. Retry restored Today without saving. |
| M1-Q2 · 08–09 · An unreadable book left no direct retry. | minor | Developer | Passed from both the translation picker and a preselected edition. A failed chapter change preserved the open chapter until recovery. |
| M1-Q3 · 05 · Switching goals inserted a field or preview silently. | minor | Developer | Passed. Each new selection emitted one announcement. Repeated taps did not repeat it. Actual screen-reader output is part of D2. |

## Evidence still needed

- **D1 · Developer and Tester.** The Owner deferred live Supabase setup. Use the [environment template](../../app/.env.example) and [setup guide](../../app/README.md) when available. Verify email confirmation, session recovery, sign-out and two-account access through the live service.
- **D2–D4 · Tester and Quality.** Run [the manual checklist](../testing/TEST_PLAN-M1.md#outstanding-manual-checks) on native iOS and Android builds. Include small screens, large type, dark mode, focus, screen readers, secure storage, airplane mode and actual delivery and taps. The schedule refills on app visits and can run out after 28 occurrences. A first reading within two minutes of installation was not timed.
- **Distribution · Owner.** The [source notice](../../app/assets/bible/NOTICE.md) records a KJV permissions check before any UK distribution.
