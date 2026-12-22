# Task Board

Statuses: `TODO` · `IN_PROGRESS` · `AWAITING_APPROVAL` · `APPROVED` · `CHANGES_REQUESTED` · `DONE` · `BLOCKED` (see [AGENTS.md](../AGENTS.md#5-status-words))

**Current gate:** [T04–T10 · Developer → Tester](handoffs/2026-12-21-T04-T10-developer-to-tester.md) · APPROVED.
**Full status and history:** [PROGRESS.md](PROGRESS.md)

| ID | Milestone | Role | Task | Status | Handoff |
|---|---|---|---|---|---|
| T00 | Setup | Architect | Set up the repo, agent system, spec, decisions and board | DONE | [handoff](handoffs/2026-12-21-T00-setup-to-architect.md) |
| T01 | M1–M3 | Architect | Produce the architecture for the whole 3-day MVP (overview, data model, security, streaks, notifications) and the task breakdown for M1 | DONE | [handoff](handoffs/2026-12-21-T01-architect-to-designer.md) · `22010eb` |

## M1 queue

See [M1 criteria and dependencies](../docs/architecture/TASKS-M1.md). Each change of role requires the Owner's approval and Release.

| ID | Milestone | Role | Task | Status | Handoff |
|---|---|---|---|---|---|
| T02 | M1 | Designer | Map sign-up, partner-first onboarding and settings | DONE | [handoff](handoffs/2026-12-21-T02-T03-designer-to-developer.md) · `0f96b52` |
| T03 | M1 | Designer | Specify reminders, Bible reader and shared styles | DONE | [handoff](handoffs/2026-12-21-T02-T03-designer-to-developer.md) · `0f96b52` |
| T04 | M1 | Developer | Prepare Expo builds and Supabase access | APPROVED | [handoff](handoffs/2026-12-21-T04-T10-developer-to-tester.md) |
| T05 | M1 | Developer | Implement accounts, profile and onboarding intent | APPROVED | [handoff](handoffs/2026-12-21-T04-T10-developer-to-tester.md) |
| T06 | M1 | Developer | Bundle and check KJV and WEB assets | APPROVED | [handoff](handoffs/2026-12-21-T04-T10-developer-to-tester.md) |
| T07 | M1 | Developer | Build the offline Bible reader | APPROVED | [handoff](handoffs/2026-12-21-T04-T10-developer-to-tester.md) |
| T08 | M1 | Developer | Add starter plans and Recommended preview | APPROVED | [handoff](handoffs/2026-12-21-T04-T10-developer-to-tester.md) |
| T09 | M1 | Developer | Save daily time and devotion goal | APPROVED | [handoff](handoffs/2026-12-21-T04-T10-developer-to-tester.md) |
| T10 | M1 | Developer | Schedule and reconcile daily reminders | APPROVED | [handoff](handoffs/2026-12-21-T04-T10-developer-to-tester.md) |
| T11 | M1 | Tester | Verify accounts, isolation and settings | TODO | — |
| T12 | M1 | Tester | Check offline reading and reminders on both platforms | TODO | — |
| T13 | M1 | Quality | Review M1 against the spec and gate criteria | TODO | — |
