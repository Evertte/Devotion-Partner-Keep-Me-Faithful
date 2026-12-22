---
name: git-push
description: How the Release agent commits and pushes approved work to GitHub safely, after an Authority APPROVE verdict (autonomous) or the Owner's approve (manual).
---

# Skill: Git Push (after approval)

## Preconditions (stop if any fails)
1. The task on [work/BOARD.md](../../work/BOARD.md) is `APPROVED`, backed by **either** an Authority `APPROVE` verdict in `work/verdicts/` (autonomous mode) **or** the Owner's `approve` (manual mode).
2. `git remote -v` shows `origin` → `https://github.com/Evertte/Devotion-Partner-Keep-Me-Faithful.git`.
3. You are on `main`, and `git pull --ff-only` succeeds (no one else's changes are lost).

## Steps
1. **Review what will be committed:** `git status` and `git diff --stat`.
2. **Secret check:** make sure no `.env`, `*.key`, `*.p8`, `*.p12` or service keys are staged, and search the diff for obvious keys (`service_role`, `sk_`, `PRIVATE KEY`). If you find any, **stop and tell the Owner.**
3. **Stage only the approved work:** the files named in the approved handoff, plus the board, handoff, verdict, report and progress files.
4. **Commit** with this format:
   ```
   <TASK-ID> <role>: <short summary>

   Approved by <the Authority | the Owner> at the <phase> gate.
   Handoff: work/handoffs/<file>.md
   Verdict: work/verdicts/<file>.md   (autonomous mode)
   ```
   If the tool or project requires an attribution line (for example a `Co-Authored-By` line), add it at the end.
5. **Push:** `git push origin main`. Never use `--force`.
6. **Update the board:** set the task to `DONE` and add the commit hash. Commit that board change as `<TASK-ID> release: mark done` and push it.
7. **Log it:** append `YYYY-MM-DD · Release · <TASK-ID> · Pushed <hash>` to [work/PROGRESS.md](../../work/PROGRESS.md) and update "Last push" in its status box (included in the step-6 commit).
8. **Confirm in chat:** "Pushed `<hash>`: <message>".

## If the push fails
- **Authentication error:** ask the Owner to sign in (`gh auth login`). Don't try other credentials.
- **Rejected (remote has new commits):** `git pull --ff-only`, then push again. If that fails, **stop and ask the Owner**. Never force-push.
- A failed push **stops the autonomous loop.**

## Owner override
For `override <TASK-ID>: …`, undo the pushed work with `git revert <hash>` (a new commit), push, and log it. Never rewrite history.
- **Anything else:** stop, report the exact error and what you were doing.

## Milestones (optional)
When the final gate of a milestone (M1, M2, M3) is approved, suggest a tag such as `m1-foundation` in the milestone report. Create it only if the Owner says yes.
