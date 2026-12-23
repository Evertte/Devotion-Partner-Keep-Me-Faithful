# M3 verification · T42 and T43

[Worked cases](../architecture/TASKS-M3.md#worked-acceptance-cases), [access rules](../architecture/SECURITY.md), [calendar](../architecture/STREAKS.md), [delivery](../architecture/NOTIFICATIONS.md) and [screens](../design/SCREENS.md#m3--shared-behavior-and-changes-to-02-03-and-06) define expected behavior. D035 preserves intact pairs.

| ID | Exercise | Expected result |
|---|---|---|
| R1 | Concurrent direct and group joins, repeat from another connection and expire links | One direct winner, one interval per group member, no preview access |
| R2 | Confirm simultaneously, race final consent with exit, preserve other assignments | Only complete current rounds activate. Drafts and ended assignments have no room |
| R3 | Send and read as admin, assigned pair, unrelated account and anonymous user | No inspection of another pair, forged reaction or mismatched reply |
| R4 | Save privately before joining, race a card against exit, page tied timestamps, leave and rejoin | One confirmed card, no inherited notes, replies, reactions or earlier dates |
| R5 | Join two through six, advance a month, change audience and exit | Preserve every unchanged assignment and close former rooms |
| N1 | Close several days together across independent direct, group and trio contexts. Change a rule at noon and complete on Friday | One alert per eligible person and device at G + 1 full misses. Completion resets runs and suppresses stale jobs |
| N2 | Repeat nudges, deliver to a simulated provider, switch devices, retry and tap | One job per event and device. Only current recipients can open valid events |
| U1 | Walk from invitation to roster, proposal, grace and encouragement | Explicit consent, role-appropriate actions and current relationship only |
| U2 | Read, react, reply, disconnect and sign out. Lose a room while sharing | Only authorized history, draft preserved on rejection, no inherited data |
| B1 | Repeat earlier database, screen, app and worker checks | Earlier flows still work including offline scripture, timed credit, reminders and private journal |

## Results on December 22, 2026

Baseline `5381706` contains M3 development at `e0ac1f0`. All listed automated cases passed. No confirmed product defect or new rework loop. The combined database and delivery command returned 50 passing Node results including four parent tests. The screen command passed 39 checks and the app passed 20 tests. App and worker type-checks and app lint passed.

### Local PostgreSQL

The [independent database suite](../../tests/m3/database.test.cjs) adds six cases. It applies all migrations to a fresh PostgreSQL 19 cluster with TCP disabled and a controlled clock. Auth users and subject claims are synthetic. Separate clients verify effective roles and subjects. The administrative connection prepares fixtures, observes locks, runs the scheduled close function directly and checks stored results. Each app action uses its own authenticated connection. Delivery claims use the service role.

- **R1–R2** · Opposite invitations produced one direct pair. Concurrent redemptions by two accounts and a duplicate connection produced two new group intervals. At exactly 168 hours both unconsumed invitation types expired. Two simultaneous manual votes activated one room. The PostgreSQL wait graph showed a final vote waiting on an uncommitted exit. After commit it failed, and rejoining required two fresh approvals. The unrelated assignment held its room.
- **R3–R5** · Old pair and trio rooms closed after audience changes. A group admin, another member and an unrelated account could neither inspect nor post in a different pair’s room. Anonymous reads, cross-room replies, forged reactions and deleting another participant’s reaction failed or affected zero rows. A month passed with three intact pairs. A card waiting for an exit failed its audience check. Rejoining with the same people required a fresh choice. The prior private entry remained private. After a second rejoin the old card, its reaction and two later generations of replies stayed hidden. Pages of 30, 30, 1 and 0 exactly matched the 61 visible IDs sharing a timestamp.
- **N1** · Separate users completed at different times. Friday’s finish caught up Monday through Thursday in Accra. Monday yielded the zero-day direct alert despite a pending change. Tuesday yielded both one-day trio alerts, Wednesday the two-day group alert, and Thursday the group changed at Tuesday noon to one day. Repeating closure added no duplicates. The finish suppressed all five jobs. A member saw four dates before exiting and none on rejoin. Saturday’s miss qualified anew. Sunday’s completion invalidated a previously authorized tap.
- **N2** · Two simultaneous sends using one request produced one nudge and two jobs. Moving one installation to a third account left only the original recipient’s tablet eligible. Both participants saw reciprocal nudges without requiring a registered device for both. Exit and rejoin invalidated the old event and replay.

### Simulated services, app and screens

- **N2** · The existing [delivery checks](../../supabase/checks/delivery.cjs) and [worker checks](../../supabase/checks/worker.test.mjs) passed under Node with synthetic transport. These exercised generic text and opaque references, delayed receipts, rate rejection, token retirement, retries, leases and a worker calling the local queue functions. No real sends.
- **U1, U2 and N2** · The [six new rendered checks](../../tests/m3/screens.test.cjs) use the [M1 React harness](../../tests/m1/render.cjs) with simulated Auth, network, native controls, notification responses, database results and Realtime signals. The solo invitation appeared and was marked once. Issuance required a tap. A link first showed the signed-in review. The member confirmed a match, saw the group rule without editing controls and sent an encouragement while push was off. A superseded direct agreement required refresh and fresh acceptance. The initial direct-pair fixture omitted the active start timestamp. Supplying that required field corrected the fixture and the test passed.
- An acknowledged message with a lost reply appeared once after refresh. Adding and removing a reaction changed the visible state. Offline chat hid history, then restored the draft and refreshed data. Access loss removed the subscription and discarded the draft. Switching accounts cleared the next draft. An expired reflection audience preserved the words, required a new selection and reconciled a lost acknowledgement without another write. A valid alert opened the friend without sending. Expired and signed-out taps disclosed no prior content.
- **B1** · M1 and M2 regressions passed, including DST and midnight boundaries, interrupted timing, credit and missed dates, private notes, reminders and offline reading. The [previous rejoin regression](../../app/scripts/check-relationship.cjs) also passed with a delayed reply and an ended assignment.
- **Supplementary visual evidence** · The [Chrome report](../../work/reports/2026-12-22-M3-visual-testing.md) records 64 passing React Native Web combinations across 16 screens and four layouts with fictional data. Native accessibility remains unverified.

## Reproduction

Use Node 24, installed app dependencies and the temporary tools in the [M1 instructions](TEST_PLAN-M1.md#how-to-reproduce). From the repository root with PostgreSQL shared memory available, run the following. The renderer prints a deprecation warning.

```sh
export NODE_PATH="$tools_dir/node_modules"
export LC_ALL=C
app/node_modules/.bin/tsc --project supabase/checks/worker.tsconfig.json
node --test supabase/checks/run.cjs supabase/checks/worker.test.mjs tests/m1/database.test.cjs tests/m2/database.test.cjs tests/m3/database.test.cjs
(
  cd app
  TZ=Asia/Tokyo node --import tsx --test ../tests/m1/screens.test.cjs ../tests/m1/unconfigured.test.cjs ../tests/m2/screens.test.cjs ../tests/m3/screens.test.cjs scripts/check-relationship.cjs
  npm run typecheck && npm run lint && npm test
)
```

## Outstanding manual checks

Carry forward [D1–D4](TEST_PLAN-M1.md#outstanding-manual-checks) and [D5–D6 and L1](TEST_PLAN-M2.md#outstanding-manual-checks). This Mac uses Apple Command Line Tools and has no adb or Android emulator on PATH. The Owner deferred live Supabase setup. Record platform, device, build and result before rollout. Keep credentials, usable links and personal content out of evidence.

| ID | Environment | Steps and expected result | Result |
|---|---|---|---|
| D7 | Small and large iOS and Android phones | Exercise 02–03, 06, 12 and 14–24 in both themes, at normal, 200% and maximum type. Check VoiceOver, TalkBack, focus, keyboard, resizing and long names. No hidden controls or unintended announcements. | Skipped |
| D8 | Native builds and test devices | Cold-start a link, verify the account, cancel sharing, accept and repeat. Deny, enable and revoke notifications, switch accounts and tap prior deliveries. Only a current recipient opens a valid destination. | Skipped |
| L2 | Supabase Auth, Data API and Realtime | Repeat R1–R5 across real signed-in accounts. Drop connectivity, reconnect and revoke a room during use. Verify current history only, no old data or subscription after access ends. | Skipped |
| L3 | Scheduled close, deployed worker and Expo | Repeat N1–N2 through the actual scheduler, gateway, Deno runtime, provider and receipts. Verify generic copy, suppression, token refresh, sign-out and taps. Check duplicate risk after an interrupted acknowledgement. | Skipped |
