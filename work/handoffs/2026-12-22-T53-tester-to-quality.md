# Handoff · T53 Tester → Quality (T54)

- **Date** · 2026-12-22
- **Task** · T53 · Verify the guided journey end to end
- **Status** · AWAITING_APPROVAL

## Summary

The guided journey and the widget content passed every simulated check: timing, resume, offline, credit, celebration, cheer, road, wording and privacy. The M1–M3 suites run again with the new flow and all pass. Five minor bugs were found and all five are fixed and re-tested (see Rework loop). Nothing was run on a device, so native motion, screen readers, large text and the drawn widget are still unverified.

## Counts (run on 2026-12-22)

| Suite | Result |
|---|---|
| `npm run typecheck` · `npm run lint` | Clean · clean |
| `npm test` | 39 of 39 pass |
| M1–M3 rendered checks and rejoin regression | 39 of 39 pass |
| M4 rendered checks | 53 tests: 51 pass, 0 fail, 2 `todo` (expected failures recording M4-B2 and M4-B3) |
| Database, delivery and worker suites | 50 of 50 pass |

## What was produced

- [Test plan](../../docs/testing/TEST_PLAN-M4.md): cases, results, reproduction and the manual checks still open.
- [tests/m4/harness.cjs](../../tests/m4/harness.cjs): scripted server, one virtual clock for the timer and all motion, a controlled date.
- [tests/m4/journey.test.cjs](../../tests/m4/journey.test.cjs): 46 tests after the rework loop, J1–J10.
- [tests/m4/widget.test.cjs](../../tests/m4/widget.test.cjs): 10 tests, W1–W7, P1–P2.
- [tests/m4/copy.test.cjs](../../tests/m4/copy.test.cjs): 4 tests, C1–C3.
- [tests/m4/preview](../../tests/m4/preview): scripts for the web picture.
- [tests/m1/render.cjs](../../tests/m1/render.cjs) and [tests/m2/screens.test.cjs](../../tests/m2/screens.test.cjs): updated for the new flow. M1 and M3 test files are unchanged.
- [welcome-group.png](../reports/screens/m4-journey/welcome-group.png): captured again at 375 pt after the round 2 change.

No application code was changed. Nothing was added to `app/package.json`. The board and the progress log were not edited by the Tester in this run.

## The state of the old suites

`react-test-renderer` has never been in `app/node_modules`. Since M1 the Tester installs it, with `react` and `embedded-postgres`, into a temporary folder and points `NODE_PATH` at it. That folder does not survive between sessions, so the Authority found nothing to load. I installed the same three packages into a temporary folder again. Before any change the M1 suite could not load at all (the harness tried to parse `friends.jpg` as code) and 14 of 15 M2 checks failed on the new flow. After the harness and M2 updates all 39 pass. The M2 changes follow the approved flow and copy and are listed in the test plan; no timing, credit, recovery or privacy assertion was removed.

## Verified

- **Welcome** only on a new start. Resume and pending-finish recovery skip it. Back starts no session. No `start_devotion` before Begin and the silent suggestion. Pair, group (plural and "1 other"), pair plus group, solo, no name, loading, failed read and offline.
- **Prayer and Word in one session**: one id, one start, 600 s credited once, timer line on every stage, stage changes send no command, credit without Amen.
- **Sequence** timing, and holding while paused, offline or in the background. Resume lands on the prayer card, or the Word once opened.
- **Celebration** only on a server-confirmed finish, once per session id.
- **Cheer**: `encouragement` to the pair partner in the pair chat only; sent, rate-limited, failed with retry (one request id) and pair-ended states; none when solo or in a group without a pair; no send offline.
- **Road**: open, complete, after a miss, new reader, singular and plural, steps and signposts.
- **Reduce Motion** final states, and no animation started.
- **Copy**: all 43 quoted VOICE lines shown exactly.
- **Privacy**: no partner name, group, reflection, missed day or id in any widget entry or scheduled notification. The widget code reads only the user's own streak row.
- **Widget**: ready, Today's Word, Manual and signed-out entries; every entry dated; the next-midnight entry; the day changing with the app open and after two days closed; clearing on sign-out and account switch, including with a read in flight; a finish recovered on a later day does not mark today.

## Bugs

| ID | Severity | Where | Steps | Expected | Actual |
|---|---|---|---|---|---|
| M4-B1 | minor | `app/src/features/journey/Welcome.tsx:46-47` | Group welcome at 375 pt with the partner name "Oluwaseun Adebayo-Williams" and 3 others (web preview, `#partner=Oluwaseun%20Adebayo-Williams`). | SCREENS: the partner line wraps to two lines before the lamp moves below. | The lamp is below, but the line takes three lines beside the initial. Nothing is clipped. "Kwame and 3 others…" takes two. Measured in Chrome with web fonts; confirm on a device (D11). |
| M4-B2 | minor | `app/src/features/session/Devotion.tsx:149` | Finish and see the celebration. Removal of the pending-finish marker fails, so Today offers "Try again". The read of the celebrated marker then fails too. | One celebration per session id. | The celebration shows a second time, because a failed read is treated as "not seen". Needs two storage faults. Test: J7 "a failed storage read…", marked `todo`. |
| M4-B3 | minor | `app/src/features/journey/Celebration.tsx:139` | Finish with a pair partner, then go offline on the celebration. | Every shown line is in VOICE. | "Reconnect to send encouragement." is shown and is not in VOICE.md. The Authority already assigned this to the Designer. Test: C3, marked `todo`. |
| M4-B4 | minor | `app/src/features/streaks/Progress.tsx:74` | Finish today's devotion and return to Today. | After "Today’s step is done. See you tomorrow." nothing invites a start. | The next line still reads "Open a passage to start your timer." Older line, now beside the new one. |
| M4-B5 | minor | `app/src/features/journey/Celebration.tsx:197, 320` | Lose the finish reply on Tuesday with a streak of 4. Miss two days. Open on Friday and tap "Try again". | The spec is silent. A celebration should not present a zero. | The celebration shows "0 days faithful" for Tuesday's finish, because it reads the current count. Seen in J7 "recovered after missed days". Tone question for Quality and the Designer. |

## Rework loop

The Developer fixed the bugs above without a gate and the Tester re-ran everything. The bug table above is the first-round record.

| Issue | Severity | Fix by | Status |
|---|---|---|---|
| M4-B1 long group line | minor | Developer | Fixed. Names over 14 characters show their first word; two lines at 375 pt in the preview for three long names. |
| M4-B2 second celebration | minor | Developer | Fixed. The former `todo` test now passes as an ordinary test. |
| M4-B3 line missing from VOICE | minor | Designer | Fixed. C3 now passes and checks every journey sentence. |
| M4-B4 start line after completion | minor | Developer | Fixed. New check J9 "Today stops inviting a start…". |
| M4-B5 "0 days faithful" | minor | Developer | Fixed in two steps. The screen shows no number or label, and after the follow-up change no zero is announced to screen readers. The former `todo` test now passes as an ordinary test. |

**Final counts:** type-check and lint clean · `npm test` 39 of 39 · M1–M3 rendered 39 of 39 · M4 60 of 60, no `todo` · database, delivery and worker 50 of 50.

Trade-off to know about M4-B2: if the celebrated marker cannot be read on a first recovery, that finish is not celebrated at all. Credit is unaffected.

## Decisions

None new.

## Open questions for the Owner

1. Carried from the Developer, not blocking: should a Manual reader's widget change after a finish, or keep "Your quiet time is ready"? Today it keeps the ready line and only the count moves (W3).

## Known gaps and risks

- **Not run on any device or development build.** Still open, as D9–D15 and L4 in the test plan: native animation and the circle crop; VoiceOver and TalkBack order and announcements; 200 % and maximum text; safe areas on the Night screen; widget drawing in each state and theme; the midnight refresh on iOS and the Android refresh; the `devotionpartner://` tap; App Group registration and signing; screen lock in the prayer zone; a real pair and group on live Supabase.
- The harness substitutes animation, storage, network and the widget module. It proves what the app hands to the widget, not what the system draws or when it refreshes.
- The picture is React Native Web in Chrome with web fonts, in the Reduce Motion final state. Fades do not complete under Chrome's virtual time, so moving states could not be captured this way. Only `welcome-group.png` was replaced; the other 20 pictures are the Developer's.
- Partner names can make the group line long (M4-B1). Display-name length is not limited by this milestone.
- The partner lamp shows a count of 0 for a partner with no streak; the reader's own zero is hidden. Quality should judge the tone.
- `friends.jpg` is still the placeholder picture.
- The Bible source comparison (`tests/m1/sources.py`) was not repeated; the Bible files are unchanged.

## What the next role should do first

Read the bug table and decide M4-B4 and M4-B5 against VOICE and the app's values, then review tone and accessibility on the screens with the [test plan](../../docs/testing/TEST_PLAN-M4.md) open. Ask the Designer to settle M4-B1 and M4-B3.
