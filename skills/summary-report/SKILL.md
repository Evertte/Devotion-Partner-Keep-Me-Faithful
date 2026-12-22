---
name: summary-report
description: How the Reporter gathers every implementation, change, decision and problem across the team and reports it to the Owner in chat, ending with what the Owner needs to decide.
---

# Skill: Summary Report

## Gather
1. [work/BOARD.md](../../work/BOARD.md): status of every task
2. Every file in `work/handoffs/` newer than the last report in `work/reports/`
3. [docs/decisions/DECISIONS.md](../../docs/decisions/DECISIONS.md): every `Proposed` item
4. Repo changes since the last report (`git log --oneline`, `git diff --stat`, if git is available)
5. Test and quality results (`docs/testing/`, `docs/quality/`)
6. Authority verdicts in `work/verdicts/` since the last report

## Write
Use [templates/report.md](../../templates/report.md) and save it as `work/reports/YYYY-MM-DD-<phase>.md`.

**Post it in chat when:**
- **manual mode:** at every gate
- **autonomous mode:** only when the loop stops (ESCALATE, BLOCKED, paused, failed push) or a milestone ends. Otherwise the written report and the verdict are enough, so the Owner isn't flooded.

## Rules for the chat summary
- **Lead with the gate:** what's waiting for approval, in one line.
- **Plain language.** The Owner is the product lead; explain technical points briefly.
- **Honest:** failed tests, skipped steps, delays and risks are stated plainly.
- **Short:** fits on one screen. Link to files for detail.
- **End with the decision**, exactly like this:

  > **Your call:** reply `approve`, `change: <what>`, or `reject`.
  > Open questions: 1) … 2) …

  For an **escalation**, end with the Authority's questions instead, each answerable in one line. For a **milestone end**, list what was approved automatically, with links to the verdicts.

## Recording the Owner's answer
When the Owner replies, update the board status (`APPROVED` / `CHANGES_REQUESTED`), and add any decision they made to DECISIONS.md as `Approved`, dated, with "Owner" as the decider.

## Keep the progress file current
After every report and every Owner answer, update [work/PROGRESS.md](../../work/PROGRESS.md):
- the **Current status** box (phase, current gate, next task, waiting on, blockers, last push)
- the **Milestone tracker**
- a new **log line** for the report and for the Owner's answer
