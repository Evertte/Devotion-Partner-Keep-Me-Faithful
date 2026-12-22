---
name: write-architecture
description: How the Architect turns the product spec into a data model, security rules, logic rules and a task breakdown that other agents can build from without guessing.
---

# Skill: Write Architecture

## Principles
- **Simple beats clever.** We have 3 days. Use Supabase built-ins (Auth, Postgres, RLS, Realtime, Storage, Edge Functions, scheduled jobs) before inventing anything.
- **Private by default.** Every table has RLS. Friends and groups see only what the spec allows.
- **Ready for churches.** Model "group" so a church can later own groups and devotion plans without a rewrite.
- **The server decides streaks.** Streaks are computed or validated on the server, not trusted from the phone.

## Steps
1. Read the spec and the milestone in ROADMAP.md. List every feature in scope.
2. **OVERVIEW.md:** a diagram (ASCII or Mermaid), the modules, and the `app/` folder layout.
3. **DATA_MODEL.md:** for each table: name, columns (type, nullable, default), keys, relationships, indexes, and which feature uses it.
4. **SECURITY.md:** for each table, who can select / insert / update / delete, written as plain sentences, then as the RLS policy intent.
5. **Logic rules** (STREAKS.md, NOTIFICATIONS.md…): exact rules with **worked examples** (e.g. "Ama's group leader set the grace period to 2 days. She misses Mon and Tue → no alert. She misses Wed → her partner is alerted Wed at 23:59 in her time zone.").
6. **TASKS-<milestone>.md:** break the work into tasks of half a day or less. Each task has an ID (`T01`, `T02`…), a role, a description, done-criteria and dependencies. Copy them to the board as `TODO`.
7. **Decisions:** anything the spec didn't settle goes into DECISIONS.md as `Proposed`, using the decision template, and into the handoff's open questions.
8. Finish with the [handoff](../handoff/SKILL.md) skill.

## Quality bar
A developer who has never seen our chat could build the milestone from these docs alone.
