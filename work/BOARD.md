# Task Board

Statuses: `TODO` · `IN_PROGRESS` · `AWAITING_APPROVAL` · `APPROVED` · `CHANGES_REQUESTED` · `DONE` · `BLOCKED` (see [AGENTS.md](../AGENTS.md#5-status-words))

**Current gate:** M3 testing · T42–T43 APPROVED by Authority · release awaits Owner authorization. **Mode:** see [CONTROL.md](CONTROL.md).
**Frontend reports** · Whenever frontend work changes a screen, the Developer includes screenshots of the running app in the handoff. The Reporter embeds them in the Owner’s review report with captions identifying the screen, state and platform. Use sample data and keep personal content and usable invite codes out of the pictures.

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

## M3 queue

See [M3 criteria and dependencies](../docs/architecture/TASKS-M3.md). Each role hands its tasks over together under [D036](../AGENTS.md#4-workflow-and-gates).

| ID | Milestone | Role | Task | Status | Handoff |
|---|---|---|---|---|---|
| T28 | M3 | Architect | Plan mutual accountability, stable partners, shared rooms and alerts | DONE | [handoff](handoffs/2026-12-22-T28-architect-to-designer.md) · [verdict](verdicts/2026-12-22-T28-verdict.md) · `326cff4` |
| T29 | M3 | Designer | Map invitations and the accountability home | DONE | [handoff](handoffs/2026-12-22-T29-T31-designer-to-developer.md) · [verdict](verdicts/2026-12-22-T29-T31-verdict.md) · `aa2e02a` |
| T30 | M3 | Designer | Design rosters, stable matching and grace | DONE | [handoff](handoffs/2026-12-22-T29-T31-designer-to-developer.md) · [verdict](verdicts/2026-12-22-T29-T31-verdict.md) · `aa2e02a` |
| T31 | M3 | Designer | Specify chat, reflection sharing and encouragement | DONE | [handoff](handoffs/2026-12-22-T29-T31-designer-to-developer.md) · [verdict](verdicts/2026-12-22-T29-T31-verdict.md) · `aa2e02a` |
| T32 | M3 | Developer | Create groups and redeem invitations | DONE | [handoff](handoffs/2026-12-22-T32-T41-developer-to-tester.md) · [verdict](verdicts/2026-12-22-T32-T41-verdict-round-2.md) · `e0ac1f0` |
| T33 | M3 | Developer | Maintain stable pairs and consent | DONE | [handoff](handoffs/2026-12-22-T32-T41-developer-to-tester.md) · [verdict](verdicts/2026-12-22-T32-T41-verdict-round-2.md) · `e0ac1f0` |
| T34 | M3 | Developer | Connect grace rules and limited progress reads | DONE | [handoff](handoffs/2026-12-22-T32-T41-developer-to-tester.md) · [verdict](verdicts/2026-12-22-T32-T41-verdict-round-2.md) · `e0ac1f0` |
| T35 | M3 | Developer | Implement membership-scoped chat and cards | DONE | [handoff](handoffs/2026-12-22-T32-T41-developer-to-tester.md) · [verdict](verdicts/2026-12-22-T32-T41-verdict-round-2.md) · `e0ac1f0` |
| T36 | M3 | Developer | Connect onboarding, links and membership screens | DONE | [handoff](handoffs/2026-12-22-T32-T41-developer-to-tester.md) · [verdict](verdicts/2026-12-22-T32-T41-verdict-round-2.md) · `e0ac1f0` |
| T37 | M3 | Developer | Build the roster, assignments and grace controls | DONE | [handoff](handoffs/2026-12-22-T32-T41-developer-to-tester.md) · [verdict](verdicts/2026-12-22-T32-T41-verdict-round-2.md) · `e0ac1f0` |
| T38 | M3 | Developer | Connect room history, replies and reactions | DONE | [handoff](handoffs/2026-12-22-T32-T41-developer-to-tester.md) · [verdict](verdicts/2026-12-22-T32-T41-verdict-round-2.md) · `e0ac1f0` |
| T39 | M3 | Developer | Route optional reflections from completion | DONE | [handoff](handoffs/2026-12-22-T32-T41-developer-to-tester.md) · [verdict](verdicts/2026-12-22-T32-T41-verdict-round-2.md) · `e0ac1f0` |
| T40 | M3 | Developer | Queue nudges and missed-day alerts | DONE | [handoff](handoffs/2026-12-22-T32-T41-developer-to-tester.md) · [verdict](verdicts/2026-12-22-T32-T41-verdict-round-2.md) · `e0ac1f0` |
| T41 | M3 | Developer | Deliver encouragement and handle notification taps | DONE | [handoff](handoffs/2026-12-22-T32-T41-developer-to-tester.md) · [verdict](verdicts/2026-12-22-T32-T41-verdict-round-2.md) · `e0ac1f0` |
| T42 | M3 | Tester | Verify relationships, history and private data | DONE | [handoff](handoffs/2026-12-22-T42-T43-tester-to-quality.md) · [verdict](verdicts/2026-12-22-T42-T43-verdict.md) · `d794de4` |
| T43 | M3 | Tester | Verify accountability and delivery end to end | DONE | [handoff](handoffs/2026-12-22-T42-T43-tester-to-quality.md) · [verdict](verdicts/2026-12-22-T42-T43-verdict.md) · `d794de4` |
| T44 | M3 | Quality | Review the complete MVP accountability experience | TODO | — |


## UI refresh proposal

[Design plan](../docs/design/UI-REFRESH-PLAN.md) · [Visual overview and separate feature pages](../docs/design/refresh/screens/index.html) · [D037](../docs/decisions/DECISIONS.md#d037--ui-refresh-and-home-screen-widgets)

**AWAITING_APPROVAL** for the design direction and release order. See the [revised Owner handoff](handoffs/2026-12-22-ui-refresh-design-round-2-to-owner.md). Schedule implementation after design sign-off.

The first Blender review includes a [Blender animation walkthrough](../docs/design/refresh/word-motion/blender/Word%20welcome.mp4) and a [playable welcome screen](../docs/design/refresh/word-motion/blender/index.html).

**Word welcome graphics revision** · The [morning meadow preview](../docs/design/refresh/word-motion/meadow/index.html) and [full-size character render](../docs/design/refresh/word-motion/meadow/Welcome%20sheep.png) with open, welcoming arms are the current visual direction for Owner review.

## Word Bible reader

| ID | Role | Task | Status | Handoff / dependency |
|---|---|---|---|---|
| T45 | Architect | Route the earlier meadow design into the existing Bible reading and timed-session flow | BLOCKED · replaced by M4 (D038) | [Development handoff](handoffs/2026-12-22-T45-architect-to-developer.md) |
| T46 | Developer | Build and verify the Word welcome and handoff to timed Scripture reading; include frontend pictures | BLOCKED · replaced by M4 (D038) | T45 |

## Guided devotion journey

[Landing page](../docs/design/refresh/journey/index.html) · [Owner handoff](handoffs/2026-12-22-guided-journey-design-to-owner.md) · [D038](../docs/decisions/DECISIONS.md#d038--guided-devotion-journey)

**Direction APPROVED by the Owner (D038).** Road streak, Joined hands logo, prayer first, pair-partner greeting and the widget in the same release. The 3D render of the two friends is in progress; the next step after it is an Architect plan for the build.

## M4 queue · Guided devotion journey

See [M4 plan](../docs/architecture/TASKS-M4.md). M4 replaces T45–T46.

| ID | Milestone | Role | Task | Status | Handoff |
|---|---|---|---|---|---|
| T47 | M4 | Architect | Plan the guided journey build | DONE | [plan](../docs/architecture/TASKS-M4.md) · [verdict r1](verdicts/2026-12-22-T47-verdict.md) · [handoff](handoffs/2026-12-22-T47-architect-to-designer.md) · Owner approved · `1671cca` |
| T48 | M4 | Designer | Journey specs, copy, character and logo assets | DONE | [handoff](handoffs/2026-12-22-T48-designer-to-developer.md) · [verdict r1](verdicts/2026-12-22-T48-verdict.md) · Owner approved · friends render review still open · `1671cca` |
| T49 | M4 | Developer | Welcome before start, with partner greeting | DONE | [handoff](handoffs/2026-12-22-T49-T52-developer-to-tester.md) · `0b883da` |
| T50 | M4 | Developer | Prayer zone and Word phases in the timed session | DONE | [handoff](handoffs/2026-12-22-T49-T52-developer-to-tester.md) · `0b883da` |
| T51 | M4 | Developer | Celebration, thank-you and road streak | DONE | [handoff](handoffs/2026-12-22-T49-T52-developer-to-tester.md) · `0b883da` |
| T52 | M4 | Developer | Home Screen widget (iOS + Android) | DONE | [handoff](handoffs/2026-12-22-T49-T52-developer-to-tester.md) · `0b883da` |
| T53 | M4 | Tester | Verify the journey end to end | DONE | `fa8cc20` · [handoff](handoffs/2026-12-22-T53-tester-to-quality.md) · [verdict](verdicts/2026-12-22-T53-verdict.md) |
| T54 | M4 | Quality | Review the journey | ESCALATED | [review](../docs/quality/REVIEW-M4.md) · [handoff](handoffs/2026-12-22-T54-quality-to-owner.md) · [verdict](verdicts/2026-12-22-T54-verdict.md) |
| T55 | M4 | Designer | Friends art: 3D back view on the welcome, drawn logo in small spots (D040) | DONE | `9bcb1fe` · [handoff](handoffs/2026-12-22-T55-T56-friends-art.md) · [verdict](verdicts/2026-12-22-T55-T56-verdict.md) |
| T56 | M4 | Developer | Put the friends art into the app (D040) | DONE | `9bcb1fe` · [handoff](handoffs/2026-12-22-T55-T56-friends-art.md) · [verdict](verdicts/2026-12-22-T55-T56-verdict.md) |
