# M2 verification · T25 and T26

The [acceptance cases](../architecture/TASKS-M2.md), [calendar rules](../architecture/STREAKS.md), [privacy rules](../architecture/SECURITY.md) and [screen states](../design/SCREENS.md#m2-additions-to-06-08-and-09) define the expected results.

| ID | Exercise | Expected result | Result |
|---|---|---|---|
| C1 | Start with five minutes. Change time zone and goal. Confirm two minutes, pause for ten, finish after three more. | The original zone, passage and goal remain. A setup-day finish starts the streak at one. | Pass · PostgreSQL |
| C2 | Race starts and repeat an acknowledgement. Try a stale baseline, an excessive interval and 30- and 31-second gaps. | One session. Only allowed seconds count. Over 30 seconds requires resume. | Pass · PostgreSQL |
| C3 | Start Recommended Tuesday at 23:57. Finish Wednesday against another client and the worker. Finish again that day. | Tuesday closes missed. Wednesday counts once. The reading stays fixed through midnight and changes for the next start. | Pass · PostgreSQL |
| C4 | Run the worker twice across a missed stretch and both New York clock changes. Rebuild the summary. | Contiguous dates of 23, 24 or 25 hours. No open miss, duplicate or drift. | Pass · PostgreSQL |
| C5 | Complete seven consecutive dates. Start the next day at 23:59 UTC and finish at midnight. | Streak reaches seven. The eighth date closes missed and the ninth starts at one. | Pass · PostgreSQL |
| G1 | Use the same ledger for independent pair and group rules. Exercise reassignment, changed rules, reset, trio, solo and unagreed pair. | Each context qualifies once at its own G + 1 full, closed misses. | Pass · PostgreSQL |
| J1 | Race saves and switch database identities. Try direct writes, foreign commands and unfinished or blank submissions. | One private reflection per finished session, visible only to its author. | Pass · PostgreSQL |
| U1 | Walk manual and guided paths with KJV and WEB. Exercise suggestion, pause, interruption and offline browsing. | Only the active timed reader counts. A return restores the saved passage. | Pass · simulated |
| U2 | Interrupt confirmation. Recover both complete and incomplete results. Fail Today refresh and retry. | No premature credit, new session or inferred zero. Partial time awaits resume. | Pass · simulated |
| U3 | Skip, retry a rejected save and reconcile a lost reply. Sign out and change users. | Draft survives a failure. Reconciliation avoids duplicates. No inherited timer or journal. | Pass · simulated |

## December 22, 2026 results

Baseline `e1bee45` includes the M2 implementation at `5ddcdfd`. All 18 database cases, 27 rendered checks and 15 app tests passed. Type-check and lint passed. No product defect surfaced in these runs.

- [Database checks](../../tests/m2/database.test.cjs) contributed seven cases. All migrations ran on a fresh PostgreSQL 19 cluster with TCP disabled. The test inserted synthetic settings at known dates, substituted the private clock, and called the worker directly. The Auth schema, role identities and subject claims were local substitutes. Each user connection checked its effective role and subject. Only fixture setup, clock control, worker, grace and rebuild used administrative access. The previous eleven cases include the M1 activation transition and a race exactly at midnight. Node also counts three parent tests.
- C1 credited 300 seconds over 900 elapsed. C2 capped a 50-second request at nine seconds, accepted 21 seconds after a 30-second gap and paused at 31. C3 kept Tuesday’s KJV Psalm through Wednesday 00:07 New York time, marked Tuesday missed and credited Wednesday once. Thursday opened with a streak of one. C4 produced 239 closed misses and one open date. Repeated closure and rebuild kept the count. C5 verified an exact midnight finish without the worker.
- G1 returned six recipient rows. The pair qualified on Monday, the reassigned trio on Tuesday for both partners, the two-day group on Wednesday and the changed rule on Thursday. After Friday completion only the pair qualified on Saturday. The open Sunday did not trigger. No delivery or real membership was involved.
- J1 verified one winning write and an unchanged body after retries. Anonymous access, a missing subject, a different user and unauthorized direct writes yielded no private data or mutation. The second user retained zero days. This exercises SQL policies directly, with no PostgREST or real access tokens.
- [Rendered checks](../../tests/m2/screens.test.cjs) contributed ten cases. The [React harness](../../tests/m1/render.cjs) renders app components and substitutes native controls, routing, lifecycle, network, Auth, database replies, secure storage and notifications. U1 verified interrupted start, suppression retry, offline text, confirmed progress after reconnect, manual pause, foreground resume and Skip. U2 covered both Today and the reader after lost finish requests and replies. Partial recovery waited at 15 seconds until Resume. U3 verified multiline text, retry without a second successful write, saved feedback through a refresh error, sign-out and a switch during an active timer. No native rendering, OS lifecycle or delivery was measured.
- During test setup an overly broad screen command also launched the database suite without a valid locale. Running the database and screen commands separately as below resolved this. The account-switch simulation initially used the wrong Back label. It passed with the specified “Back to Today, pause devotion” label. Neither required app changes.

## Reproduction

Use Node 24 and installed app dependencies. Install the temporary tools from the [M1 instructions](TEST_PLAN-M1.md#how-to-reproduce). From the repository root, in that same shell, run the following. PostgreSQL needs local shared memory. No project credentials are required. The React renderer reports its deprecation.

```sh
export NODE_PATH="$tools_dir/node_modules"
LC_ALL=C node --test tests/m1/database.test.cjs supabase/checks/run.cjs tests/m2/database.test.cjs
(
  cd app
  TZ=Asia/Tokyo node --import tsx --test ../tests/m1/screens.test.cjs ../tests/m1/unconfigured.test.cjs ../tests/m2/screens.test.cjs
  npm run typecheck && npm run lint && npm test
)
```

## Outstanding manual checks

The Owner deferred live Supabase setup. This Mac has Apple command-line tools, with no Xcode, adb or Android emulator available. The [M1 D1–D4 checks](TEST_PLAN-M1.md#outstanding-manual-checks) also remain open. Record device, OS, build and actual result for each run without including credentials or personal text.

| ID | Environment | Steps and expected result | Result |
|---|---|---|---|
| L1 | Dedicated Supabase project | Repeat J1 with two real sign-ins through the Data API. Verify journal joins, secure restart, sign-out and session expiry. Check scheduled close, catch-up and concurrent midnight finish with pg_cron. | Skipped |
| D5 | Small and large iOS and Android devices | Walk screens 06 and 08–13 in both themes, normal and 200% type. Check reading order, focus restoration, labels, timer announcements, scrolling, wrapping, keyboard and touch sizes with VoiceOver and TalkBack. | Skipped |
| D6 | Both platforms online and in airplane mode | Repeat U1–U3 with real lock, background, network loss, cold restart, failed save and account switch. Verify that time away never earns credit and private drafts never transfer. Check offline KJV and WEB and resume the saved plan after midnight. | Skipped |
