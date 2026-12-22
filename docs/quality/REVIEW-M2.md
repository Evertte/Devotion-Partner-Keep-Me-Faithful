# M2 habit loop · Product review

**T27 · 2026-12-22 · Ready with notes**

The personal devotion loop is ready for the M2 gate. Both minor findings passed retesting. Live account isolation, scheduled closure and native behavior remain unverified before rollout.

## First devotion and return after a miss

I used the [React screen harness](../../tests/m1/render.cjs) with [simulated sessions and journal replies](../../tests/m2/screens.test.cjs) on `8dba9fc`. I also combined registration and the timed session in memory, using the settings response from the M1 harness. The app rendered its own screens and bundled Bible text. Account access, network, navigation, device events, clock and server replies were simulated.

1. I registered, chose **A partner** and saw that invitations were unavailable. I set 07:00 UTC and Recommended. Today showed zero days, a gentle invitation to begin and **Read today’s passage** above the other reading option. The account choice created no relationship.
2. Psalm 25:4–5 opened in KJV with the timer off. I chose **Start devotion**, then **Done** on the silent suggestion. The timer showed ten minutes for Scripture and prayer. A question about seeking direction and two prayer points followed the text. After 600 simulated seconds and confirmation, I saw one day and the private destination before saving.
3. On a separate account fixture with a closed missed date, Today said “Welcome back. There’s time to begin again today.” The date appeared below the reading actions in ordinary text. I paused John 1 in WEB after 15 seconds, browsed John 2, then resumed John 1 with 45 seconds remaining. I recovered a lost confirmation reply, skipped writing and returned to a one-day streak. The earlier missed date remained visible.
4. A simulated seven-day summary invited thanks for Scripture and prayer. A second finish on the credited date showed “This day already counts toward your streak.” The celebration did not repeat. The reminder invites a quiet moment without revealing progress or journal content.

## Coverage

The [M2 acceptance criteria](../architecture/TASKS-M2.md), [approved decisions](../decisions/DECISIONS.md) and [screen designs](../design/SCREENS.md#m2-additions-to-06-08-and-09) define this review. C1–C5, G1 and J1 below refer to the [Tester’s PostgreSQL results](../testing/TEST_PLAN-M2.md), independently [rerun at the testing gate](../../work/verdicts/2026-12-22-T25-T26-verdict.md). Partly met indicates outstanding live or native evidence.

| [Product area](../product/PRODUCT_SPEC.md) | Result | What I checked |
|---|---|---|
| §§1–2 · Personal goal and plan, D003, D029, D035 | ✅ Met | Both goals lead from Today to a personal devotion. C1 preserved the original goal after an edit. I opened all seven timed Psalms in both translations. Each question and both prayer points matched the [approved text](../design/VOICE.md) and reflected the reading. |
| §§3–4 · In-app reading and prayer, D008, D019 | 🟡 Partly met | Local browsing works without credit in simulation. Manual reading ends with a prayer invitation. I reran the [source comparison](../../tests/m1/sources.py) against the saved archives and matched 31,102 KJV and 31,098 WEB verses. D3 and D6 remain open. |
| §4 · Quiet before reading, D020 | ✅ Met | Done continues once. Don’t remind me updates only the signed-in account. Failed preference saves offer retry. The suggestion never changes device sound or reminder settings. |
| §4 · Timing, interruptions and confirmation, D030 | 🟡 Partly met | Foreground resume, manual pause, connection loss and recovery worked in simulation. C1–C3 covered time away, stale requests, gaps and midnight. Pending credit withheld the reflection form. L1 and D6 remain open. |
| §4 · Optional reflection and journal, D007, D032 | 🟡 Partly met | Skip preserved credit. Blank, rejected and unconfirmed saves had distinct recovery paths. Retry found an already saved entry once. The destination was private even with partner intent. Sign-out cleared the view. J1 and the [access rules](../../supabase/migrations/20261222000100_habit.sql) support author-only access. D1, L1 and D6 remain open. |
| §5 · Streaks and missed dates, D003, D030 | 🟡 Partly met | The action to begin again stayed above past misses. A failed refresh showed retry instead of zero. C3–C5 covered exact midnight, one credit per date, catch-up and clock changes. Scheduled closure still needs L1. |
| §5 · Grace calculation, D018, D025, D031 | ✅ Met | G1 used an agreed pair and admin rules. With zero, one and two days of grace, the same run qualified on Monday, Tuesday and Wednesday respectively. A trio included both partners. Reassignment preserved the run, a rule change or completion reset it, and solo and unagreed pairs produced no recipients. No alerts were sent. |
| §10 · Free access, D013 | ✅ Met | Both editions, starter readings, timer, progress, reminder and private journal have no payment step. |
| §11 · Accessibility and platforms | 🟡 Partly met | At a simulated 375-point width, dark theme and 200% text, the timer used “0 min 59 sec left” with full units in its label. The column used 16-point insets. Controls specify at least 48 points. The timer announced Counting once during the guided run. Native layout and speech need D2 and D5. |

The [milestone boundary](../product/ROADMAP.md) leaves live invitations, administration, partner views, grace controls, shared reflections, nudges and alert delivery for M3. I could review rule fixtures and the future [encouraging copy](../design/VOICE.md), but could not invite a friend or walk a live admin or partner through an absence. The M2 journal has no chat destination. No M2 feature was wholly missing.

## Findings and retests

The [rework request](../../work/handoffs/2026-12-22-T27-quality-to-developer.md) records both reproduction paths. All 27 baseline rendered checks passed before these additional checks.

| [Screen](../design/SCREENS.md#m2-additions-to-06-08-and-09) and issue | Severity | Responsible role | Result after rework |
|---|---|---|---|
| M2-Q1 · §4 · 06 and 09 · Resume and Try again did not identify the saved session while browsing another chapter. | minor | Developer | Passed. On John 2 I saw John 1 · WEB with 0:45 left or the waiting notice. Resume opened the original reading. Try again recovered the single finished session. |
| M2-Q2 · §4 · 12 and 13 · Journal entries lacked heading navigation, explicit save feedback and a return focus request. | minor | Developer | Passed in simulation. Each entry exposed date and passage headings. Saving or reconciling announced the result once without the draft. Back from Today’s journal requested focus on My journal once. D5 covers the result on devices. |

I repeated both walkthroughs after the [corrections](../../work/handoffs/2026-12-22-T27-developer-to-quality.md). The [expanded checks](../../tests/m2/screens.test.cjs) and M1 screens passed, 30 of 30. The renderer issued its deprecation warning.

A lost finish reply can leave Today showing a confirmed day alongside a pending session. These are separate results in the [approved flow](../design/SCREENS.md#06--today-in-m2). Try again checks the original session before offering a reflection. In D6, check that people can distinguish the day’s credit from the pending attempt.

## Remaining evidence before rollout

- **D1 and L1 · Developer and Tester.** The Owner deferred Supabase setup. Verify real account isolation, expiry, journal reads and writes through the Data API, and the scheduled close against a concurrent midnight finish. Local checks called the worker directly.
- **D2–D4 · Tester and Quality.** Follow the [M1 device checklist](../testing/TEST_PLAN-M1.md#outstanding-manual-checks). Installation to first devotion within two minutes remains unmeasured. Confirm offline reading, actual reminder delivery and taps.
- **D5–D6 · Tester and Quality.** Follow the [M2 device checklist](../testing/TEST_PLAN-M2.md#outstanding-manual-checks) on small and large iOS and Android devices. Verify wrapping, focus, screen readers and keyboard clearance. Exercise lock, airplane mode, restart and account changes. No native app ran during this review.
