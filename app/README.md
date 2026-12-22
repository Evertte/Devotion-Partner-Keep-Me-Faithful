# Devotion Partner · M1 development

This Expo Router app targets iOS and Android. Use Node 24 and npm. Install from the lockfile in this folder.

```sh
npm ci
npm run typecheck
npm run lint
npm test
```

## Configure a test environment

- For offline Bible browsing, launch the app and choose **Read the Bible offline**. This path works with empty configuration. Account actions are disabled if the project URL or publishable key is absent or invalid.
- For authenticated flows, use a dedicated Supabase development project. A fresh local Supabase CLI stack with Docker can be initialized at the repository root with `supabase init` if no config exists, then `supabase start`. The four [migrations](../supabase/migrations/) run in filename order on first local initialization. Auth must provide email/password sign-in, the standard roles, auth.users and auth.uid().
- Copy [.env.example](.env.example) to the ignored file `app/.env`. Set `EXPO_PUBLIC_SUPABASE_URL` to the project URL and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to its publishable key. Values prefixed EXPO_PUBLIC are visible in the app. Keep all privileged credentials outside the client. Use HTTPS. For local development only, loopback is accepted on iOS Simulator and 10.0.2.2 on the standard Android emulator. Check device network access separately.
- For confirmation-enabled sign-up, open the verification email, then return to the app and sign in. The pending choice is stored on that installation for the same user. Use a fresh test account. No account or credentials are included.

## Run locally

Install the native toolchains for the platform being tested. Use Xcode and CocoaPods on a Mac for iOS or Android Studio with its SDK and JDK for Android. From this folder run `npm run ios` or `npm run android` for the first development build. Native folders are generated and ignored. To resume Metro with an installed build, run `npm start`. Restart Metro after changing environment values.

Check the bundles independently with `npx expo export --platform all`. The output in dist is for local verification. A successful bundle does not verify native execution, OS notification permission, or delivery.

## Data and checks

- [Source and edition notices](assets/bible/NOTICE.md) document the two offline editions. [The plan](assets/plan.json) contains the seven ordered references, app-written guidance and AO Lab license. Calendar day 1 is anchored at 2026-12-21 in the saved zone. The same ordered sequence wraps after day 7.
- `node scripts/seed.mjs` reproduces the initial starter migration from that file. For later revisions add a new version and migration to preserve published references. After schema changes, regenerate `src/data/database.types.ts` from the local database with the Supabase TypeScript type generator for the public schema.
- `npm test` runs without a backend. Calendar tests use explicit zones and instants. Scheduling tests use an in-memory device. Verify native permissions, foreground reconciliation and clock changes separately.
- Local notifications are dated for the next 28 occurrences, refreshed on startup and foreground. Device settings and power management affect actual delivery. A device that has not reopened the app in 28 days can run out of scheduled reminders.
- The [M1 handoff](../work/handoffs/2026-12-21-T04-T10-developer-to-tester.md) lists the integration checks. Timed devotion and streaks are M2. Invitations and accountability are M3.
