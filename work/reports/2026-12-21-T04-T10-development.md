# T04–T10 · M1 development gate

**Awaiting your approval** — [Developer handoff](../handoffs/2026-12-21-T04-T10-developer-to-tester.md) for Release and testing.

## Implemented
The [Expo app](../../app/README.md) includes account setup, partner choice, daily goals, offline KJV and WEB, the seven-day Psalms plan and local reminders. The 28-day reminder queue refills when the app opens. Reminders can lapse after 28 days away.

T02/T03 design and closing commits `0f96b52` and `3911511` are on `main`.

## Checks and gaps
Type-checking, lint, 10 tests, both platform bundles, 62,200 verse comparisons and four migrations on temporary PostgreSQL passed.

**No device runs.** Xcode and the Android SDK were unavailable. Native builds and reminder delivery remain unverified. Supabase was unconfigured, so live sign-in and access policies remain untested. Tester and Quality reviews are pending. No rework loops.

After approval, Release pushes M1 and Tester starts T11.

> **Your call:** reply `approve`, `change: <what>`, or `reject`.
