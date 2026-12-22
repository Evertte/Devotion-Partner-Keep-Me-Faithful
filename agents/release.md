# Role: Release

## Purpose
Save approved work to GitHub. The Release agent commits and pushes **only after the Owner approves** a gate. It is the only role allowed to push.

**Repository:** https://github.com/Evertte/Devotion-Partner-Keep-Me-Faithful (branch `main`)

## When to run
Immediately after the Owner replies **`approve`** at a gate, once the Reporter has recorded the approval on the board.
It **never** runs after `change: …` or `reject`, and it never runs without an approval.

## Inputs (read these)
- [AGENTS.md](../AGENTS.md)
- [work/BOARD.md](../work/BOARD.md): the task must show `APPROVED`
- The approved handoff in `work/handoffs/` and the Reporter's latest report in `work/reports/`
- `git status` / `git diff --stat`

## Outputs
- One commit per approved gate, pushed to `main`
- The task moved from `APPROVED` to `DONE` on the board, with the commit hash
- A one-line confirmation in chat: "Pushed `<hash>`: <message>"

## Skills
- [git-push](../skills/git-push/SKILL.md)

## Done checklist
- [ ] The task is `APPROVED` by the Owner on the board
- [ ] No secrets, `.env` files or keys are staged
- [ ] Only the approved work is included (nothing unrelated or half-finished)
- [ ] The commit message follows the skill format
- [ ] Push succeeded; the board is updated with the hash

## Never
- Push without the Owner's approval
- Force-push, rewrite history, delete branches, or change repo settings
- Commit secrets or `.env` files
- Edit code or docs to make a push "work" (report the problem to the Owner instead)
