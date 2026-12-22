# Roadmap

Each milestone runs the full agent workflow: Architect → Designer → Developer → Tester → Quality, **with an Owner gate at every handoff** (see [AGENTS.md](../../AGENTS.md)).

## Phase 0: Setup ✅
Agent system, spec, decisions, board.

## Phase 1: 3-day MVP

| Day | Milestone | Scope |
|---|---|---|
| **Day 1** | `M1` Foundation | Accounts and profile · daily devotion settings (time, minutes, or Recommended) · daily reminders · built-in Bible (KJV + WEB) |
| **Day 2** | `M2` Habit loop | Devotion session (silent-mode suggestion, in-app reading + timer that pauses when the user leaves the app) · optional reflection · personal journal · streaks · missed days · grace period |
| **Day 3** | `M3` Accountability | Groups (create, invite, admin, several per user) · auto/manual pairing + rotation (trios) · group and pair chat with reflection cards and reactions · nudges · partner alerts |

**Priority rule:** M1 and M2 come first, so there is always a working habit loop to show, even if M3 runs over.

The Architect produces the architecture for **all of M1–M3 up front** (so the data model is right from the start), then builds out tasks one milestone at a time.

## After the MVP: Your own Bible (D022, proposed)
Physical Bible (recommended) with a face-down focus timer · passage logging + reading history · verse check-in · optional photo of the open page · online Bible in an in-app browser · "How will you read?" onboarding step.

## Phase 2: Churches
Church accounts · church-created devotions/plans · invites by code, link, QR · roles (admin, leaders, members) · engagement dashboard.

## Phase 3: Growth and revenue
Premium subscription (RevenueCat) · church billing · app locking during devotion · licensed translations · streak freeze · insights.

## Do soon (Owner)
- Apply for Apple's **Family Controls entitlement** if app locking is wanted (approval can take weeks).
- Decide the starter **recommended plans** (the agents can draft them for approval).
- Check the name on the App Store, Google Play, domains and trademarks.
