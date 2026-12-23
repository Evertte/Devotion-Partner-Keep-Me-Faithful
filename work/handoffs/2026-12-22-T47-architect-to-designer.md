# T47 · Architect → Designer (T48)

- **Status** APPROVED by the Owner, after Authority round 1 CHANGES were addressed
- **Plan** [TASKS-M4.md](../../docs/architecture/TASKS-M4.md) · [Verdict round 1](../verdicts/2026-12-22-T47-verdict.md)

## Your task: T48
Turn the approved [landing page](../../docs/design/refresh/journey/index.html) into build specs. Add a "Guided journey" section to SCREENS.md (Welcome, Prayer zone, Word message and meditation, Celebration, Road streak, Widget small and medium), with every state: fresh start, resume (skips welcome), offline, solo / pair / group greeting, Reduce Motion, large text and dark mode. Add the final copy to VOICE.md, including the lock-screen note, the miss line "Start a new road today." and the widget's dated and Manual states. Export app assets: friends stills (portrait and square), the Joined hands logo at 1024 px plus the app icon, and the road artwork.

## Open items
1. **3D render** of the two friends is still in progress (`docs/design/refresh/friends/`). Review the faces and hands before exporting assets. Swap the friends in for the sheep on the landing page.
2. **Owner setup:** the App Group `group.com.evertte.devotionpartner` on the Apple developer account, and signing for a development build. The widget can't be installed on an iPhone until then.
3. **Device-only checks:** widget refresh at midnight, timeline behavior, Android update timing and deep links need real devices; a simulator can't prove them.
4. T44 (M3 Quality) is still TODO and runs separately.
