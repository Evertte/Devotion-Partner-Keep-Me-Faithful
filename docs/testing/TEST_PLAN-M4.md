# M4 verification · T53 · Guided journey and widget

[Plan](../architecture/TASKS-M4.md), [screens](../design/SCREENS.md#m4--guided-journey), [wording](../design/VOICE.md#m4--guided-journey), [session rules](../architecture/STREAKS.md), [access rules](../architecture/SECURITY.md), D038 and D039 define expected behavior. M4 changes no database object, access rule or server function, so the earlier database suites are the regression check for those.

## Cases

| ID | Exercise | Expected result |
|---|---|---|
| J1 | Open a new timed devotion. Wait, go Back, return, Begin, meet the silent suggestion, go Back again, then Done. Repeat with the suggestion suppressed. | The welcome shows first. No `start_devotion` and no session row until Begin and the suggestion are both passed. Back starts nothing. Exactly one start. |
| J2 | Welcome with a pair, a group of five, a group of three, a pair plus a separate group, a pair inside a group, alone, no display name, partner data loading, a failed partner read, offline, and through the hours of a day. | The pair partner is named first; others are counted with the right plural; the lamp shows the partner's streak; no missed day appears; loading and failure never block Begin; offline omits the card and shows "Connect to start your timer."; three greetings by hour. |
| J3 | Start, pause to Today and resume; open the Word and resume again; recover a pending finish. | Resume and recovery skip the welcome and call no second start. Resume lands on the prayer card, or on the Word once it was opened in this app run. Recovery lands paused. |
| J4 | Walk prayer card → "Before you read" → Word → Back to prayer → Word on the Recommended plan; let the whole time pass in the prayer zone; repeat on Manual. | One session id, one `start_devotion`, 600 seconds credited once. The timer line is on every stage and keeps counting. Amen, Open the Word and Back to prayer send no command. Credit does not need Amen. Manual uses the general prayer point and question. The lock note shows once. |
| J5 | With motion on, pause, go offline and background during the opening; pause during "Before you read". | Phrases last 2.8, 4, 4, 3 and 2.8 s while counting only. The sequence and the 3.6 s message hold while paused, offline or in the background, and no time is credited. Each phrase is announced whole, once. |
| J6 | The same journey with Reduce Motion on, with motion on, and switching Reduce Motion on mid-sequence. | Reduce Motion: whole greeting, prayer card, final count and filled circle at once; the message waits for a tap; no animation starts. Motion: the greeting types by word with one announcement; the count rolls from yesterday's value and is spoken once. |
| J7 | Drop the finish request; lose the finish reply; meet the same finished session again through recovery; fail the storage read; recover after missed days. | No celebration, count or credit until the server confirms. One celebration per session id, before the unchanged reflection offer. |
| J8 | Cheer with a pair and a group together; rate limit, network failure, server failure and retry; pair ended; solo; group without a pair; offline. | One `send_nudge` with kind `encouragement`, the pair partner as recipient and the pair chat, nothing else. One request id across retries. Sent, limited, failed and pair-ended copy as specified. No Cheer without a pair partner. |
| J9 | Today with an open day, a complete day, one morning, a miss, a new reader, counts of 5, 12 and 100, failed streak read, and after a finish. | Road header, count with singular and plural, the four lines, up to seven numbered steps, signposts 7 → 30 → 100 → each 100. A miss never mentions the miss. The old streak notice is gone. |
| J10 | Text scale 2.0 and dark mode. | Road 240 pt tall without numerals; timer in words with a full spoken label; dark road picture; prayer zone on Night with light text in both themes. |
| C1–C3 | Walk two days as one reader and collect everything drawn, labelled, announced or sent to the widget. Compare with the VOICE M4 table. | All 43 quoted lines appear exactly. Lines shown that VOICE does not list are reported. |
| W1–W3 | Launch on the Recommended plan and on Manual; finish with the request dropped, then confirmed. | Ready, Today's Word and Manual entries with the exact fields, each dated. Today's Word only after a confirmed finish. Every send carries the next-midnight entry, dated tomorrow, ready, never Today's Word. Zero count hidden. |
| W4 | Launch signed out, sign in, sign out, switch accounts directly, and do both with the streak read still in flight. | Signed-out state has the message only. Sign-out and switch clear first. A late reply never repaints the cleared widget and the first account's count never appears for the second. |
| W5 | New York at 22:30 while UTC is already tomorrow; keep the app open across local midnight; reopen two days later after a miss. | The saved zone decides the date. A new day opens ready with the new reference. No mention of the miss or of earlier dates. |
| W6 | Lose Tuesday's finish reply and recover it on Wednesday. | Tuesday is celebrated with Tuesday's count. Wednesday stays ready on the widget and open on the road, and the count is not raised twice. |
| W7 | Launch offline before the streak is known. | Nothing is sent until the row is read. |
| P1 | A full journey with a pair inside a group, missed days on the account and on the partner's progress, a typed reflection and an older private entry. | Every widget entry has exactly the eight worded fields and no name, group, reflection, missed day or id. The only scheduled notifications are the generic reminder. The cheer carries ids and a kind only. No command outside the existing set. |
| P2 | Read the widget source. | Only the user's own `streaks` row is read. No import from groups, pairs, chat, journal, nudges or the journey, and no command call. |
| B1 | Repeat every earlier suite. | M1–M3 behavior holds with the new flow. |

## Results on December 22, 2026

Working tree on `036cdbe` plus the uncommitted T45–T52 changes. Node 24.19.0, macOS.

| Suite | Result |
|---|---|
| `npm run typecheck` | Clean |
| `npm run lint` | Clean |
| `npm test` (app unit tests) | 39 of 39 pass |
| M1–M3 rendered checks and the rejoin regression | 39 of 39 pass (16 + 1 + 15 + 6 + 1) |
| M4 rendered checks, [tests/m4](../../tests/m4) | 53 tests: 51 pass, 0 fail, 2 marked `todo` that fail as expected and record bugs M4-B2 and M4-B3 |
| Database, delivery and worker suites (M1–M3) | 50 of 50 Node results pass; worker type-check clean |

The M4 suite also passed unchanged with the host zone set to Tokyo, New York, Kiritimati, Kolkata and UTC.

### What the old suites needed

- **Tooling.** `react-test-renderer` was never an app dependency. Since M1 it has been installed into a temporary folder and found through `NODE_PATH` ([M1 instructions](TEST_PLAN-M1.md#how-to-reproduce)). That folder is not kept between sessions, which is why the Authority could not run the suites. They run again with the reproduction steps below. Nothing was added to `app/package.json`.
- **Harness** ([tests/m1/render.cjs](../../tests/m1/render.cjs)). Added doubles for `Animated`, `Image`, `Easing`, `StyleSheet`, `AccessibilityInfo.isReduceMotionEnabled` and its change listener, the window height, color scheme and text scale; a loader for bundled pictures; and a recorder that stands where the native widget layouts would be. Reduce Motion is on by default in the harness, so M1–M3 see each journey screen in its final state. The moving states are covered in M4 with a controlled clock.
- **M1 and M3 checks** needed no change. All assertions are as they were.
- **M2 checks** ([tests/m2/screens.test.cjs](../../tests/m2/screens.test.cjs)). The start now passes the welcome (asserting no start before it), the prayer card and "Before you read". A confirmed finish passes the celebration before "Devotion complete". Three assertions follow the approved copy change: "0 days" → "Your road / Your road starts with today." (a zero count is hidden), "✓ Today’s devotion is complete." → "1 morning in a row / Today’s step is done. See you tomorrow.", and "Welcome back" → "Start a new road today." Plan prompts are asserted where they now live: prayer points in the prayer zone, the question under the passage. Each test uses its own session id, because the app remembers the stage reached per session for the app run. No timing, credit, recovery, journal or account-switch assertion was removed.

### M4 findings

- **Welcome and start.** No session command is sent on the welcome, during two minutes of waiting, on Back, or on the silent suggestion. The only calls are the partner reads the partner screens already make.
- **One session.** Prayer, message and Word used one session id and one start. 20 s in prayer, 10 s on the message, 30 s in the Word and 15 s back in prayer were all counted by the same timer; the server row ended at exactly 600 s.
- **Holding.** Pause, offline and background each held the opening phrase for 60 s and the message for 30 s; the held phrase then played its full time. At most 20 s were credited across the three interruptions.
- **Celebration.** Nothing was shown or stored while the finish was unconfirmed, including offline. The confirmed finish was celebrated once; meeting the same finished session through recovery went straight to "Devotion complete".
- **Cheer.** With a pair and a separate group, the nudge went to the pair partner in the pair chat. Four attempts across limit, network failure, server failure and success used one request id.
- **Widget.** Entries matched field for field. The recovered Tuesday finish left Wednesday's entry ready at "5 days". A sign-out or switch with the streak read in flight left the widget empty, then showed only the second account's count.
- **Privacy.** Across the journey no widget entry or scheduled notification contained a partner, group or own name, a reflection, a missed date or an id.
- **Copy.** All 43 quoted VOICE lines were shown exactly.

### Bugs

None is a blocker. Details, steps and lines are in the [handoff](../../work/handoffs/2026-12-22-T53-tester-to-quality.md).

| ID | Severity | Summary |
|---|---|---|
| M4-B1 | minor | Group partner line takes three lines at 375 pt with a long name |
| M4-B2 | minor | A second celebration is possible when two storage operations fail |
| M4-B3 | minor | "Reconnect to send encouragement." is shown but not listed in VOICE |
| M4-B4 | minor | Today shows "Open a passage to start your timer." under "Today’s step is done." |
| M4-B5 | minor | A finish recovered after missed days is celebrated as "0 days faithful" |

### Rework loop · same day

The Developer fixed the five bugs and the Designer added the offline line to VOICE. Every suite was run again; the counts below replace the table above.

| Suite | Result |
|---|---|
| `npm run typecheck` · `npm run lint` | Clean · clean |
| `npm test` | 39 of 39 pass |
| M1–M3 rendered checks and the rejoin regression | 39 of 39 pass |
| M4 rendered checks | 60 of 60 pass, no `todo` |
| Database, delivery and worker suites | 50 of 50 pass |

| ID | Re-test | Result |
|---|---|---|
| M4-B1 | Five names through the group welcome (J2 "a long partner name…"), and the preview at 375 pt with "Oluwaseun Adebayo-Williams", an 18-letter single word and a 14-character two-word name. | **Fixed.** A name over 14 characters shows its first word, in the line and in the spoken label. All three measured two lines. |
| M4-B2 | J7 "a failed storage read…", now an ordinary test. | **Fixed.** No second celebration. A failed read is treated as already seen. |
| M4-B3 | C3, now an ordinary test and wider: every sentence in the journey screens must be in VOICE or be existing M3 nudge copy. C1 now reads 44 quoted lines and shows the offline line in the walk. | **Fixed.** |
| M4-B4 | J9 "Today stops inviting a start…". | **Fixed.** The line is hidden once today is complete and returns on the next day. |
| M4-B5 | J7 "…shows no zero count" and J7 "a zero count is not announced…". | **Fixed in two steps.** No number, no label and no accessibility label on screen; week circles, partner card and Continue unchanged. The first fix still announced "0 days faithful" to screen readers; the follow-up removed the announcement and the second test now passes as an ordinary test. |

The stored `welcome-group.png` was captured again after the fixes and is pixel-identical.

### Picture

[welcome-group.png](../../work/reports/screens/m4-journey/welcome-group.png) was captured again after the round 2 change: React Native Web in headless Chrome, a 375 × 812 frame at 2×, substitute data, light theme, Reduce Motion final state, hour fixed at 8. "Kwame and 3 others are with you today." takes two lines with the lamp below it. The scripts are in [tests/m4/preview](../../tests/m4/preview). This is a web rendering with web fonts, not the native app. Fades do not complete under Chrome's virtual time, so the moving state was not captured.

## Reproduction

Use Node 24 and installed app dependencies. The test tools go into a temporary folder, never into `app/`. From the repository root:

```sh
tools_dir="$(mktemp -d)"
npm install --prefix "$tools_dir" embedded-postgres@19.0.0-beta.20 react@19.3.0 react-test-renderer@19.3.0
export NODE_PATH="$tools_dir/node_modules"
export LC_ALL=C
app/node_modules/.bin/tsc --project supabase/checks/worker.tsconfig.json
node --test supabase/checks/run.cjs supabase/checks/worker.test.mjs tests/m1/database.test.cjs tests/m2/database.test.cjs tests/m3/database.test.cjs
(
  cd app
  TZ=Asia/Tokyo node --import tsx --test ../tests/m1/screens.test.cjs ../tests/m1/unconfigured.test.cjs ../tests/m2/screens.test.cjs ../tests/m3/screens.test.cjs scripts/check-relationship.cjs
  TZ=Asia/Tokyo node --import tsx --test ../tests/m4/*.test.cjs
  npm run typecheck && npm run lint && npm test
)
```

The renderer prints a deprecation warning. No test is marked `todo` any more. For the picture, follow the comment at the top of [tests/m4/preview/build.cjs](../../tests/m4/preview/build.cjs).

## Limits of these checks

The harness runs the real components and logic in Node with substitutes for native views, animation, storage, network, Auth and the widget module. It does not draw anything, so it cannot judge layout, contrast, clipping, real animation, focus order or the widget's appearance. The scripted server follows the session contract; the real rules are covered by the database suites, which M4 did not change. `tests/m1/sources.py` (Bible text comparison) was not repeated: the Bible files are unchanged.

## Outstanding manual checks

Carry forward [D1–D4](TEST_PLAN-M1.md#outstanding-manual-checks), [D5–D6 and L1](TEST_PLAN-M2.md#outstanding-manual-checks) and [D7–D8, L2–L3](TEST_PLAN-M3.md#outstanding-manual-checks). All need a development build (`npx expo prebuild --clean`, then `npx expo run:ios --device` / `npx expo run:android`) and real devices. Record platform, device, build and result.

| ID | Environment | Steps and expected result | Result |
|---|---|---|---|
| D9 | Small and large iOS and Android phones, both themes | Walk the journey with motion on. The greeting types, the light breathes in and out for 4 s each, the friends hop twice, hearts burst, the count rolls and the circle fills. Nothing stutters, and the circle crop centers on the friends' heads. Repeat with Reduce Motion: final states at once. | Skipped |
| D10 | VoiceOver and TalkBack | Welcome focus order greeting → partner → breath → Begin. Each prayer phrase is spoken whole, once. Art, road and week circles are skipped. The count is read as "{n} days faithful". Cheer states are announced. | Skipped |
| D11 | 200 % and maximum text, 375 pt width | Art shrinks to at most 35 % of the height, text wraps, week circles wrap to two rows, the road is 240 pt without numerals, nothing is clipped, every action is at least 52 pt tall. Check the group line with a long name (M4-B1) and Night screen safe areas. | Skipped |
| D12 | Home Screen widget, iOS and Android, light and dark | Small and medium widgets draw each state (ready, Today's Word, Manual, signed out) with the date. Signed out shows the drawn mark and message. Sign out and switch accounts with the widget visible. | Skipped |
| D13 | Widget over time | Leave the app closed across local midnight: iOS turns to the dated ready entry; Android keeps the dated entry until opened. Change the device zone. Lose a finish reply in the evening and reopen next morning (W6). | Skipped |
| D14 | Widget tap and signing | Tap opens `devotionpartner://` on Today, signed in and signed out, cold and warm. App Group `group.com.evertte.devotionpartner` is registered and enabled on both targets. | Skipped |
| D15 | Screen lock | Lock the phone in the prayer zone: the timer pauses, the sequence holds, and the lock note showed once. | Skipped |
| L4 | Live Supabase | Welcome and celebration with a real pair and a real group: partner name and streak load within existing permissions, the cheer arrives once as the existing encouragement, and ending the pair mid-celebration shows the pair-ended line. | Skipped |
