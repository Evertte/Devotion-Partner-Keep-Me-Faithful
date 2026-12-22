---
name: build-feature
description: How the Developer builds a feature in the Expo + Supabase app, following the approved architecture and design, with conventions for structure, data, security and secrets.
---

# Skill: Build a Feature

## Stack (approved, don't change without the Owner)
- **Expo (React Native) + TypeScript**, using **development builds** (not Expo Go only), so native features like app locking can be added later
- **Expo Router** for navigation
- **Supabase**: Auth, Postgres, Row Level Security, Realtime (chat), Edge Functions / scheduled jobs (streaks, alerts)
- **expo-notifications** for push and local reminders
- Bible text (KJV + WEB, public domain) **bundled with the app** so it works offline

## Conventions
- Folder layout: as written in `docs/architecture/OVERVIEW.md`
- One feature per folder; screens stay thin and logic lives in hooks/services
- All database changes are **migrations** in `supabase/migrations/`, each with RLS policies
- All server data access goes through a typed client (generated Supabase types)
- Colors, spacing and type come **only** from the design tokens, never hard-coded
- All user-facing text matches `docs/design/SCREENS.md` and `VOICE.md`
- Dates and times: store in UTC, show in the user's time zone, and compute "today" in the user's time zone
- Secrets live in `.env` (git-ignored); update `.env.example` when you add one

## Steps
1. Read the task, the relevant architecture docs and the screen specs.
2. If anything is unclear or contradictory, **stop and ask** (handoff to `owner`). Don't guess.
3. Build in small steps; run the app after each.
4. Write or update unit tests for the logic you add (the Tester will add more).
5. Run: type-check, lint, tests, and start the app.
6. Write the handoff to the Tester: how to run it, what to test, test accounts or data, and known gaps.
7. Finish with the [handoff](../handoff/SKILL.md) skill.
