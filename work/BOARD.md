# Task Board

Statuses: `TODO` · `IN_PROGRESS` · `AWAITING_APPROVAL` · `APPROVED` · `CHANGES_REQUESTED` · `DONE` · `BLOCKED` (see [AGENTS.md](../AGENTS.md#5-status-words))

**Current gate:** M2 Quality · T27 DONE. M2 closed with notes. No TODO tasks remain. **Mode:** see [CONTROL.md](CONTROL.md).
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
| T04 | M1 | Developer | Prepare Expo builds and Supabase access | DONE | [handoff](handoffs/2026-12-21-T04-T10-developer-to-tester.md) · `a056e34` |
| T05 | M1 | Developer | Implement accounts, profile and onboarding intent | DONE | [handoff](handoffs/2026-12-21-T04-T10-developer-to-tester.md) · `a056e34` |
| T06 | M1 | Developer | Bundle and check KJV and WEB assets | DONE | [handoff](handoffs/2026-12-21-T04-T10-developer-to-tester.md) · `a056e34` |
| T07 | M1 | Developer | Build the offline Bible reader | DONE | [handoff](handoffs/2026-12-21-T04-T10-developer-to-tester.md) · `a056e34` |
| T08 | M1 | Developer | Add starter plans and Recommended preview | DONE | [handoff](handoffs/2026-12-21-T04-T10-developer-to-tester.md) · `a056e34` |
| T09 | M1 | Developer | Save daily time and devotion goal | DONE | [handoff](handoffs/2026-12-21-T04-T10-developer-to-tester.md) · `a056e34` |
| T10 | M1 | Developer | Schedule and reconcile daily reminders | DONE | [handoff](handoffs/2026-12-21-T04-T10-developer-to-tester.md) · `a056e34` |
| T11 | M1 | Tester | Verify accounts, isolation and settings | DONE | [handoff](handoffs/2026-12-22-T11-T12-tester-to-quality.md) · `2921208` |
| T12 | M1 | Tester | Check offline reading and reminders on both platforms | DONE | [handoff](handoffs/2026-12-22-T11-T12-tester-to-quality.md) · `2921208` |
| T13 | M1 | Quality | Review M1 against the spec and gate criteria | DONE | [handoff](handoffs/2026-12-22-T13-quality-to-owner.md) · `a71fac4` |

## M2 queue

See [M2 criteria and dependencies](../docs/architecture/TASKS-M2.md). Each role hands off its tasks together for Owner approval and Release.

| ID | Milestone | Role | Task | Status | Handoff |
|---|---|---|---|---|---|
| T14 | M2 | Architect | Plan the daily devotion, private journal, streaks and grace rules | DONE | [handoff](handoffs/2026-12-22-T14-architect-to-designer.md) · [verdict](verdicts/2026-12-22-T14-verdict.md) · `cc03ef7` |
| T15 | M2 | Designer | Map Today and the timed devotion | DONE | [handoff](handoffs/2026-12-22-T15-T16-designer-to-developer.md) · [verdict](verdicts/2026-12-22-T15-T16-verdict.md) · `5fb625b` |
| T16 | M2 | Designer | Design streaks, missed days and the private journal | DONE | [handoff](handoffs/2026-12-22-T15-T16-designer-to-developer.md) · [verdict](verdicts/2026-12-22-T15-T16-verdict.md) · `5fb625b` |
| T17 | M2 | Developer | Add the M2 tables and access rules | DONE | [handoff](handoffs/2026-12-22-T17-T24-developer-to-tester.md) · [verdict](verdicts/2026-12-22-T17-T24-verdict-round-2.md) · `5ddcdfd` |
| T18 | M2 | Developer | Open and close each person’s calendar | DONE | [handoff](handoffs/2026-12-22-T17-T24-developer-to-tester.md) · [verdict](verdicts/2026-12-22-T17-T24-verdict-round-2.md) · `5ddcdfd` |
| T19 | M2 | Developer | Validate active time and award completion | DONE | [handoff](handoffs/2026-12-22-T17-T24-developer-to-tester.md) · [verdict](verdicts/2026-12-22-T17-T24-verdict-round-2.md) · `5ddcdfd` |
| T20 | M2 | Developer | Connect the foreground timer to session commands | DONE | [handoff](handoffs/2026-12-22-T17-T24-developer-to-tester.md) · [verdict](verdicts/2026-12-22-T17-T24-verdict-round-2.md) · `5ddcdfd` |
| T21 | M2 | Developer | Connect Today, the silent suggestion and the reader | DONE | [handoff](handoffs/2026-12-22-T17-T24-developer-to-tester.md) · [verdict](verdicts/2026-12-22-T17-T24-verdict-round-2.md) · `5ddcdfd` |
| T22 | M2 | Developer | Show the personal streak and missed dates | DONE | [handoff](handoffs/2026-12-22-T17-T24-developer-to-tester.md) · [verdict](verdicts/2026-12-22-T17-T24-verdict-round-2.md) · `5ddcdfd` |
| T23 | M2 | Developer | Save optional reflections to the private journal | DONE | [handoff](handoffs/2026-12-22-T17-T24-developer-to-tester.md) · [verdict](verdicts/2026-12-22-T17-T24-verdict-round-2.md) · `5ddcdfd` |
| T24 | M2 | Developer | Calculate grace separately for each context | DONE | [handoff](handoffs/2026-12-22-T17-T24-developer-to-tester.md) · [verdict](verdicts/2026-12-22-T17-T24-verdict-round-2.md) · `5ddcdfd` |
| T25 | M2 | Tester | Verify timing, credit, date closure and grace | DONE | [handoff](handoffs/2026-12-22-T25-T26-tester-to-quality.md) · [verdict](verdicts/2026-12-22-T25-T26-verdict.md) · `866edfc` |
| T26 | M2 | Tester | Verify the full user flow and journal isolation | DONE | [handoff](handoffs/2026-12-22-T25-T26-tester-to-quality.md) · [verdict](verdicts/2026-12-22-T25-T26-verdict.md) · `866edfc` |
| T27 | M2 | Quality | Review the M2 habit loop | DONE | [handoff](handoffs/2026-12-22-T27-quality-to-owner.md) · [verdict](verdicts/2026-12-22-T27-verdict.md) · `5f3eb0d` |
