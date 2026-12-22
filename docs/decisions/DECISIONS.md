# Decision Log

Only the **Owner** can mark a decision `Approved`. Agents add new items as `Proposed` using [templates/decision.md](../../templates/decision.md).

Statuses: `Proposed` · `Approved` · `Rejected` · `Superseded`

| ID | Date | Decision | Status | Decided by |
|---|---|---|---|---|
| D001 | 2026-12-21 | The app is a **daily Bible + prayer habit app** built on mutual accountability, **not** a meeting scheduler | Approved | Owner |
| D002 | 2026-12-21 | Name: **Devotion Partner: Keep Me Faithful** | Approved | Owner |
| D003 | 2026-12-21 | The **streak** is the main motivator | Approved | Owner |
| D004 | 2026-12-21 | Friends see a user's **streak and missed days** | Approved | Owner |
| D005 | 2026-12-21 | ~~Each user sets their own grace period before friends are alerted~~ (replaced by D018) | Superseded | Owner |
| D006 | 2026-12-21 | Friends can **nudge** (encouragement / reminder) | Approved | Owner |
| D007 | 2026-12-21 | Reflections are **optional**; they go to the **group chat** (group), **pair chat** (pair), or **personal journal** (alone) | Approved | Owner |
| D008 | 2026-12-21 | Scripture lives **in the app** so time can be measured; launch with **KJV + WEB** (public domain) (the "own Bible" option moved to after the MVP: see D019, D022) | Approved | Owner |
| D009 | 2026-12-21 | Users can **create groups**; the **creator is the admin**; a user can be in **several groups** | Approved | Owner |
| D010 | 2026-12-21 | Accountability **pairs**: automatic or manual; rotation **weekly by default** or set by the group; trio for odd numbers | Approved | Owner |
| D011 | 2026-12-21 | **Churches** can create devotions and invite members (Phase 2); **church billing later** | Approved | Owner |
| D012 | 2026-12-21 | **App locking** during devotion is a future expansion | Approved | Owner |
| D013 | 2026-12-21 | Business model: **freemium**; accountability features never paywalled; **no billing in the MVP** | Approved | Owner |
| D014 | 2026-12-21 | Stack: **React Native (Expo, development builds) + Supabase** | Approved | Owner |
| D015 | 2026-12-21 | AI agent team run by **AGENTS.md**: Architect, Designer, Developer, Tester, Quality, Reporter; **model-agnostic** | Approved | Owner |
| D016 | 2026-12-21 | **Owner is the final authority**; work stops for approval at **every phase handoff** | Approved | Owner |
| D017 | 2026-12-21 | Version control: git + **private GitHub repo** | Approved | Owner |
| D018 | 2026-12-21 | **Grace period is set by the accountability unit, not the individual:** in a **group**, the **group leader (admin)** sets it for the group; in a **pair**, the **two partners agree** on it together | Approved | Owner |
| D019 | 2026-12-21 | **MVP reading = in-app Bible only** (KJV + WEB). The timer runs while the app is open and **pauses if the user leaves the app** | Approved | Owner |
| D020 | 2026-12-21 | Before each session, the app **suggests putting the phone on silent / Do Not Disturb** (a reminder only: apps can't switch it on themselves) | Approved | Owner |
| D021 | 2026-12-21 | **Onboarding recommends a partner or group first**, with "just me for now" as an option | Approved | Owner |
| D022 | 2026-12-21 | **After the MVP:** physical Bible (recommended) with a face-down focus timer, passage logging, a **typed verse check-in** (the user types the verse they studied; **no photo**); online Bible in an in-app browser; a "How will you read?" onboarding step | Approved | Owner |
| D023 | 2026-12-21 | GitHub repo: **https://github.com/Evertte/Devotion-Partner-Keep-Me-Faithful**, branch `main` (replaces the plan in D017 to create a new private repo) | Approved | Owner |
| D024 | 2026-12-21 | A **Release agent** commits and pushes to GitHub **only after the Owner approves** each gate; no force-pushes | Approved | Owner |
| D025 | 2026-12-21 | Grace-period edge cases: a user in **several groups/pairs** is judged by **each one's own grace period**; **solo users have no grace period** (no one to alert, they just see their own streak and missed days) | Approved | Owner |
| D026 | 2026-12-21 | **Progress and status are recorded** in `work/PROGRESS.md`: every agent logs start/finish/blocked/approved/pushed; the Reporter keeps the status box current; every gate gets a handoff and a report | Approved | Owner |
| D027 | 2026-12-21 | Several AI tools will be used: **all rules live only in AGENTS.md**; CLAUDE.md, GEMINI.md, `.github/copilot-instructions.md` and `.cursor/rules/agents.mdc` are **pointers only** | Approved | Owner |

## Details
Add longer write-ups below, one heading per decision ID, when a decision needs more than one line.
