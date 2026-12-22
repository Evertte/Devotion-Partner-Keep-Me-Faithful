# Devotion Partner · M1–M3 development

This Expo Router app targets iOS and Android. Use Node 24 and npm. Install from the lockfile in this folder.

```sh
npm ci
npm run typecheck
npm run lint
npm test
```

## Configure a test environment

- For offline Bible browsing, launch the app and choose **Read the Bible offline**. This path works with empty configuration. Account actions are disabled if the project URL or publishable key is absent or invalid.
- For authenticated flows, use a dedicated Supabase development project. A fresh local Supabase CLI stack with Docker can be initialized at the repository root with `supabase init` if no config exists, then `supabase start`. The [migrations](../supabase/migrations/) run in filename order on first local initialization. Auth must provide email/password sign-in, the standard roles, auth.users and auth.uid().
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
- The [M1 handoff](../work/handoffs/2026-12-21-T04-T10-developer-to-tester.md) lists the integration checks. Invitations, shared reflections and partner alerts are M3.

## M2 development checks

Use the same empty local configuration for public Bible browsing. To try a timed devotion with a configured test project, sign in and save a goal. Open a chapter from Today for manual minutes or open today’s passage for Recommended. Choose Start devotion, then Done. The silent suggestion changes no device setting. The timer pauses when you leave the reader. Time away and disconnected reading receive no credit.

Only a confirmed finish can open the optional reflection form. Check Skip and Save to journal separately. Change accounts and confirm that the previous person’s timer, journal, missed dates and streak are unavailable.

Run `npm test` here for deterministic clock checks. From the repository root use the temporary tools described in the [M1 test plan](../docs/testing/TEST_PLAN-M1.md#how-to-reproduce) and run `LC_ALL=C node --test tests/m1/database.test.cjs supabase/checks/run.cjs` with NODE_PATH pointing to those tools. The database suite runs isolated PostgreSQL clusters with test identities and invokes the day worker directly. The [calendar migration](../supabase/migrations/20261222000200_calendar.sql) schedules the worker every minute where pg_cron is installed or available. Verify the job and actual execution separately in the configured environment. No live deployment is part of these checks.

## M3 development checks

Use two verified test accounts and a third unrelated account. The M3 migrations add relationships, invitations, matching, grace rules, private rooms, optional shared reflections and push jobs. They preserve existing private reflections. Only message inserts are subscribed to in Realtime. The app refreshes authorized reactions and rechecks access on resume, reconnect and during use.

1. Choose a partner after signing up. Share the seven-day link through the native sheet. On the other device, open the link, check the signed-in name and explicitly accept. Repeat with a group code. Never copy a live invitation into diagnostics or screenshots.
2. Verify both people can independently finish a devotion, agree on grace, reply and send encouragement. Compare the journal, the group chat and the partner chat. After a leave and rejoin, verify all earlier history is inaccessible.
3. For native push tests, use approved development builds with a configured Expo project ID, APNs or FCM setup and notifications enabled. No Expo account configuration is bundled. If permission or registration is missing, local reading and in-app encouragement still work. Complete the [server-side setup](../supabase/functions/README.md) only after rollout approval. Check that sign-out disables the binding before relying on device delivery.
4. To reproduce local tests, run the M1 and M2 screen suites from this directory with the temporary tools in the [M1 test plan](../docs/testing/TEST_PLAN-M1.md#how-to-reproduce) on NODE_PATH. Use `TZ=Asia/Tokyo node --import tsx --test ../tests/m1/screens.test.cjs ../tests/m1/unconfigured.test.cjs ../tests/m2/screens.test.cjs`. Run the combined database and worker checks in the server setup guide separately.

For the friend screen regression, run `node --import tsx --test scripts/check-relationship.cjs` from app with the same temporary NODE_PATH as the screen suite. The scenario changes membership while keeping the same account and chat IDs, resolves an earlier request late, ends a partner assignment and checks fresh permitted encouragement.
