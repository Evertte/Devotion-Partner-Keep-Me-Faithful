# M4 · Guided devotion journey

[D038](../decisions/DECISIONS.md#d038--guided-devotion-journey) · [D039](../decisions/DECISIONS.md#d039--home-screen-widget-package) · [Landing page design](../design/refresh/journey/index.html) · [Streaks](STREAKS.md)

The Owner approved a guided daily journey: partner welcome → quiet prayer → Word and meditation → celebration → road streak, plus a Home Screen widget in the same release. The mascot is two young friends walking hand in hand (3D render). The logo is **Joined hands**. M4 **replaces the T45/T46 sheep Word welcome**.

## What does not change

- **No database, access-rule or server change.** The journey reuses `prepare`, `start_devotion`, `advance_devotion`, `streaks`, `devotion_days`, the room list and `friend_progress` (rooms.ts), and `send_nudge`.
- Session rules in [STREAKS.md](STREAKS.md) stay exactly as they are: foreground-only counting, online confirmation, idempotent start, resume, pending-finish recovery, the silent suggestion and optional reflection (D008, D019, D029–D032). The prayer zone and the reading are **both inside one timed session**, which already counts "reading and prayer time".
- The bundled KJV/WEB reader, browsing and offline reading are unchanged.

## Flow

```
Today ─ Read today's passage ─► Welcome (not timed)
   └─► silent suggestion (unless suppressed) ─► start_devotion
        └─► Prayer zone (timed): quiet → breathe in 4s → out 4s → "God is here with you." → "It's time to talk to Him." → prayer point → "Amen, open the Word"
             └─► Word (timed): "Before you read" card → passage + timer → meditation card
                  └─► finish confirmed ─► Celebration ─► reflection offer (existing) ─► Today with road streak
```

- **Welcome** shows for a new eligible timed devotion only. Resume and pending-finish recovery skip it and go straight into the timed screens. The greeting names the pair partner. In a group it says "{name} and {n} others are with you today.", and when there's no partner, "We’re glad you’re here." The partner's streak comes from `friend_progress`. Names never appear in notifications or the widget.
- **Prayer before the Word** (D038). The prayer point comes from the Recommended plan day; Manual uses "Take a moment to talk with God about what’s on your heart." Leaving the prayer zone with Amen is not required for credit. The timer runs throughout, and the "Amen" only changes the view.
- **Celebration** runs once, when the server confirms the finish: the friends' picture jumps, the count rolls from yesterday's value to `current_days`, and this week's circles fill. A "Cheer {partner} on" action sends the existing `encouragement` nudge to the pair partner (no new message kind), and only appears when one exists.
- **Road streak** replaces the streak notice on Today: the current count, a road with up to the last 7 numbered steps, the friends at today, and the next signpost (7, 30, 100, then each 100). A miss reads "Start a new road today." Friends see their usual permitted views, unchanged.
- **Widget** (D039, expo-widgets): small shows the prayer point and the user's own count; medium shows today's reference and its first verse. Before completion it reads "Your quiet time is ready." The app calls `updateSnapshot` on launch, on day change and on confirmed finish. A tap opens `devotionpartner://` to Today. No names, reflections or missed days.
- **Widget dates.** Every widget entry carries its local date and shows it ("Tue, Dec 22"), so old content is never presented as today's. Content never says "done". After a finish it reads "Today’s Word", with the date. On iOS the app also schedules a timeline entry at the next local midnight in the saved zone: the ready state with the next day's Recommended reference. Android keeps the dated entry until the app next opens or the system refreshes it. **Manual** readers (no plan) see "Your quiet time is ready · Choose a passage in the app" and the general prayer point, never a guessed verse.
- **Screen lock during prayer.** Locking the phone pauses the timer, as it does today (no keep-awake dependency). The prayer zone shows once: "Keep the app open while you pray. Locking your phone pauses your time."
- **Offline welcome.** The greeting and Begin still show; the partner card is omitted, and the existing "Connect to start your timer." applies at start.
- **Motion** uses React Native `Animated` and `Image` only (no new animation library). Under Reduce Motion, show each final state and enable actions immediately. Screen readers get whole phrases.

## Tasks

| ID | Role | Task | Depends on | Done when |
|---|---|---|---|---|
| T47 | Architect | This plan | D038, D039 | Approved at the gate |
| T48 | Designer | Journey screen specs, copy, character assets and logo files | T47, 3D render (in progress, tracked here) | SCREENS/VOICE sections and the exported PNG assets (friends stills, logo at 1024, road art) exist |
| T49 | Developer | Welcome before start, with partner greeting | T48 | Fresh start shows the welcome; resume skips it; group, solo and offline states; Reduce Motion |
| T50 | Developer | Prayer zone and Word phases in the timed session | T48 | Phases advance while one session counts; pause/offline/resume unchanged |
| T51 | Developer | Celebration, thank-you and road streak on Today | T48 | Runs once per confirmed finish; road from `streaks`; miss copy |
| T52 | Developer | Home Screen widget (iOS + Android) | T48, T51, D039 | expo-widgets plugin, two sizes, snapshots on launch/day/finish, dated entries, iOS midnight entry, Manual ready state, signed-out state cleared on sign-out, deep link |
| T53 | Tester | Verify the journey end to end | T49–T52 | Timing, resume, offline, credit, privacy of names, widget content including day change before the app opens and Manual readers |
| T54 | Quality | Review against the spec and the app's tone | T53 | Loving, never shaming; accessibility |

Build T51 before T52 so the widget can read the confirmed count. T49–T51 change `features/session`, `features/streaks` and a new `features/journey` folder. T52 adds `app.json` plugin config and a `widgets/` folder. Each Developer task keeps type-check, lint and existing tests green and includes frontend pictures.
