---
name: handoff
description: How any agent finishes its work, passes it to the next role, and hands the gate to the Authority (autonomous) or the Owner (manual). Used by every role.
---

# Skill: Handoff

Use this whenever you finish a task, or when you're blocked.

## Steps
1. **Run your role's Done checklist** (in your `agents/<role>.md`). If any item fails, fix it or list it under "Known gaps".
2. **Create the handoff file** from [templates/handoff.md](../../templates/handoff.md):
   `work/handoffs/YYYY-MM-DD-<task-id>-<from>-to-<to>.md`
   Example: `work/handoffs/2026-12-22-T01-architect-to-designer.md`
3. **Fill in every section:**
   - **Summary**: 2–4 sentences, plain language
   - **What was produced**: list of files created or changed (with links)
   - **Decisions**: any new `Proposed` decisions (also added to DECISIONS.md)
   - **Open questions for the Owner**: numbered, each one answerable in one line
   - **Known gaps / risks**: honest list
   - **What the next role should do first**
4. **Update [work/BOARD.md](../../work/BOARD.md):** set your task to `AWAITING_APPROVAL` and link the handoff.
   **Log it:** append a line to [work/PROGRESS.md](../../work/PROGRESS.md), e.g. `2026-12-22 · Designer · T05 · Screens for M1 done; handoff to Developer`. (Also log when you **start** a task.)
5. **Hand over the gate:** check [work/CONTROL.md](../../work/CONTROL.md).
   - **`autonomous`:** the **Authority** now runs [gate-review](../gate-review/SKILL.md). You do not judge your own work.
   - **`manual`:** say in chat "Handoff ready: `<file>`. Waiting for the Owner's approval.", then stop.
   - **`paused`:** log it and stop.

## Blocked instead of done?
Set the task to `BLOCKED`, write a handoff addressed to `owner` explaining what's blocking you and what you need, then stop. A BLOCKED task **stops the autonomous loop.**

## Rework loops (Tester / Quality → Developer / Designer)
Write the handoff addressed to the role that must fix it, list each issue with its severity, and set the task to `CHANGES_REQUESTED`. The fixing role starts without a gate, but must not expand scope.
