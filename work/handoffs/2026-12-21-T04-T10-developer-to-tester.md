# T04–T10 · Developer → Tester

- **Date:** 2026-12-21
- **Task:** M1 Foundation · Expo, accounts, offline Bible, Recommended, settings and reminders
- **Status:** AWAITING_APPROVAL

## Summary

The M1 app supports offline KJV and WEB reading, the approved seven-day Psalms plan, Supabase account and setup flows, and local reminders. The user chooses partner, group or solo during setup. Invitations wait for M3 and no streak credit is issued in M1. Both platform bundles passed local verification, with native execution and live Supabase integration still outstanding.

## What was produced

- [App and instructions](../../app/README.md), [Expo configuration](../../app/app.json), [dependencies](../../app/package.json), lockfile, TypeScript and lint configuration, and [empty environment template](../../app/.env.example).
- [Application source](../../app/src/) includes Expo Router routes, account and setup navigation, Supabase client and generated types, shared UI, the offline reader, calendar and reminder logic.
- [Bundled scripture](../../app/assets/bible/), [edition notices](../../app/assets/bible/NOTICE.md), [AO Lab license](../../app/assets/bible/HelloAO-LICENSE.txt) and [starter plan](../../app/assets/plan.json).
- [Four SQL migrations](../../supabase/migrations/) for profiles, published plans, the seven readings and protected settings saves. [Reproduction scripts and tests](../../app/scripts/) include the Bible importer, plan seed generator and ten automated checks.
- [Board](../BOARD.md) and [progress log](../PROGRESS.md). The release scope is the tracked additions under app and supabase, board, log, this handoff and the M1 development report. Exclude generated native projects, dependencies, exports and private environment files.

## Decisions

Uses [D028–D035](../../docs/decisions/DECISIONS.md) and [the approved design](2026-12-21-T02-T03-designer-to-developer.md). The technical defaults are a shared plan anchor of 2026-12-21, 28 scheduled local occurrences and provisional development identifier com.evertte.devotionpartner on both platforms. Book assets load by book with indexed chapters. No hosting, deployment, billing or app submission occurred.

## Checks performed

- TypeScript, ESLint and ten Node tests passed. Expo package compatibility, native prebuild for both platforms and both Hermes exports passed. Metro served both development bundle requests with HTTP 200.
- Loaded all 66 books and 1,189 chapters in each edition. Compared 31,102 KJV and 31,098 WEB nonempty verse texts to the source archives. Five blank WEB source rows are listed in the manifest. Checked all seven plan ranges against HelloAO, both editions, the approved copy and the SQL seed.
- Applied all migrations to a temporary PostgreSQL instance with local stand-ins for Supabase Auth roles, identities and auth.uid(). Verified anonymous denial, two-user isolation, profile writes, protected settings, invalid inputs, publication checks, fixed time zone and plan parity. Generated TypeScript types with Supabase postgres-meta.
- A temporary React renderer with simulated native controls and backend responses exercised account creation, partner choice, Recommended setup, reminders, sign-out, passage selection and chapter navigation. These smoke checks did not use real devices or a hosted service.

## Open questions for the Owner

None on M1 scope. The next gate is approval of this handoff for Release and testing.

## Known gaps / risks

- Xcode and Android SDK were absent. Neither native app was compiled or launched on a device. T04 runtime and T10 real notification acceptance checks remain open. Test 375-point layout, large text, screen readers, dark mode, keyboard, native time pickers and notification taps.
- No configured Supabase URL or publishable key was available. Check live sign-up, verification, session restoration, sign-out, PostgREST policies and errors in a dedicated test environment. No live accounts were created.
- The finite reminder queue needs periodic app visits. Check OS throttling, permission loss, time changes and denied notifications. Verify all seven passages on each device in airplane mode.
- Confirm KJV distribution permissions before a UK release as noted in the [source record](../../app/assets/bible/NOTICE.md). The development identifiers have not been registered with either store.

## Rework loop

None from Tester or Quality. During implementation the Developer matched React DOM to Expo's React version and corrected the chapter inventory check before import.

## What the next role should do first

After Owner approval and Release, follow the [run instructions](../../app/README.md) and begin [T11 and T12](../../docs/architecture/TASKS-M1.md). Use two fresh accounts to verify isolation, sign-in with and without email verification, changing the goal and account switching. Check that the signed-out reader works without credentials, that Acts 8:37 stays in KJV on a failed switch to WEB and that a denied or replaced reminder never blocks reading. Record device and OS versions, skipped checks and defects.
