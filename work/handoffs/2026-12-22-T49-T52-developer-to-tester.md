# T49–T52 · Developer → Tester (T53)

- **Status** AWAITING_APPROVAL
- **Plan** [TASKS-M4.md](../../docs/architecture/TASKS-M4.md) · **Specs** [SCREENS M4](../../docs/design/SCREENS.md#m4--guided-journey) · [VOICE M4](../../docs/design/VOICE.md#m4--guided-journey) · **Decisions** D038, D039

## What was built
| Task | Result |
|---|---|
| T49 Welcome | `features/journey/Welcome.tsx`. Shows only before a new start, ahead of the silent suggestion and `begin()`. Resume and pending-finish recovery skip it. Back cancels with no `start_devotion` call. Pair, group, solo, loading, failed, offline, Reduce Motion and dark states. |
| T50 Prayer zone, Word, Meditate | `Prayer.tsx`, changes in `session/TimedReading.tsx`. One session and one `SessionClock`; the timer line is on every stage. The prayer sequence advances only while counting. Resume lands on the prayer card, or on the Word if it was opened in this app run. Lock note shown once per user. |
| T51 Celebration and road | `Celebration.tsx`, `Road.tsx`, changes in `session/Devotion.tsx` and `streaks/Progress.tsx`. The celebration shows once per session id. "Cheer {partner} on" sends the existing `encouragement` nudge, with sent, rate-limited, failed and pair-ended states. The road replaces the streak notice on Today. |
| T52 Widget | `src/widgets/` (props, sync, iOS and Android layouts), `expo-widgets` 58.0.35 plugin in `app.json` with App Group `group.com.evertte.devotionpartner`, small and medium widgets, dated entries, iOS midnight entry, Manual and signed-out states, cleared on sign-out. Joined hands app icon. `showFinishedDevotionOnWidget()` is called when a finish is confirmed (`session/Devotion.tsx`). |

No changes to `supabase/`, access rules or server functions. One new dependency: `expo-widgets` (D039); `@expo/ui` moved 58.2.0 → 58.2.1 in the lockfile.

## Checks run (2026-12-22, after integration)
- `npm run typecheck`: clean. `npm run lint`: clean. `npm test`: 38 of 38 pass (10 journey, 8 widget).
- `npx expo config --type introspect` passes with the widget plugin.
- 19 screen pictures plus two overview sheets in [work/reports/screens/m4-journey/](../reports/screens/m4-journey/), captured with React Native Web in headless Chrome at 375 px with substitute data. **Not run on a device.**

## Known gaps and judgment calls for the Tester
1. **Old screen suites not run.** `tests/m1/render.cjs` has no `Animated`, `Image` or `isReduceMotionEnabled` mock, and the flow now opens with the welcome and prayer zone. The M1–M3 screen suites need updating in T53.
2. The timed reader no longer shows the old Reflect and Pray blocks: prayer points moved to the prayer zone and the question to Meditate.
3. A zero count hides "0 mornings in a row". The widget hides a zero count too.
4. A group with no pair names the first other member.
5. The greeting uses the device hour, not the saved zone.
6. With Reduce Motion, "Before you read" waits for a tap.
7. Week circles are hidden from screen readers (the count line carries the meaning).
8. Added copy not in VOICE: "Reconnect to send encouragement." on an offline celebration.
9. The group partner line wraps to three lines at 375 px; the spec asks for two.
10. Today still shows the older line "Open a passage to start your timer." after completion.
11. Widget: the signed-out state draws two figures from shapes (no hands or road line); the verse uses WEB unless the session chose an edition; Manual after a finish still reads "Your quiet time is ready"; an offline launch with no streak row sends nothing.
12. `friends.jpg` is still the placeholder sunrise; the road marker is a thumbnail of it.

## Needs a development build and real devices
Native animation, circle crop, VoiceOver/TalkBack order, 200 % text, safe areas on the Night screen; widget rendering, light/dark, tap deep link, iOS midnight entry, Android refresh, App Group signing. Owner steps: `cd app && npx expo prebuild --clean`, then `npx expo run:ios --device` / `npx expo run:android`; register the App Group and enable it on `com.evertte.devotionpartner` and `com.evertte.devotionpartner.ExpoWidgetsTarget`.

## Round 2 · after the Authority's CHANGES ([verdict](../verdicts/2026-12-22-T49-T52-verdict.md))
1. **Widget finish date.** `showFinishedDevotionOnWidget(finishedAt)` now takes the server's finish time and marks today only when it falls on today's local date in the saved zone (`finishedToday` in `src/widgets/sync.ts`). A pending finish recovered on a later day changes nothing. New test: "a finish counts for the widget only on its own local day".
2. **Signed-out widget mark.** Added the road line under the two figures on iOS and Android. The PNG logo can't be used: `Image` in `@expo/ui/swift-ui` takes an SF Symbol, an asset-catalog symbol or a `uiImage` file URL that the widget process can read, which means writing the PNG into the App Group container, and the app has no file API without another dependency. The joined-hands arc isn't drawn (no overlapping shapes in this layout). Not checked on a device.
3. **Group line at 375 pt.** When the greeting names a group ("{partner} and {n} others…"), the lamp count now sits below the line, so the text has the full width. The `welcome-group.png` picture was **not** re-captured after this change.
4. Checks after the fixes: type-check clean, lint clean, 39 of 39 tests pass, `expo config --type introspect` passes.

Open for the Owner (not blocking): should a Manual reader's widget change after a finish, or keep "Your quiet time is ready"?
