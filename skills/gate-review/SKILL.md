---
name: gate-review
description: How the Authority judges a gate in autonomous mode. It verifies the real work against the spec, approved decisions and the Done checklist, re-runs the checks, scans for anything only the Owner may decide, and gives a verdict with evidence.
---

# Skill: Gate Review

## 0. Before you start
- [work/CONTROL.md](../../work/CONTROL.md) must say `MODE: autonomous`. If it says `manual` or `paused`, stop.
- Find the handoff for the task, and the role file of the agent that wrote it.
- Count earlier verdicts for this task in `work/verdicts/`.

## 1. The rubric (each item: PASS / FAIL + evidence)

| # | Check | How |
|---|---|---|
| R1 | **Done checklist met** | Go through the role's Done checklist item by item and confirm each one **in the files**, not from the handoff's ticks |
| R2 | **Matches what we agreed** | Compare with PRODUCT_SPEC and every `Approved` decision. Any contradiction is a FAIL |
| R3 | **No scope creep** | Everything changed belongs to this task. Extra features or files outside the role's folders are a FAIL |
| R4 | **Checks re-run by you** | See the table below. Paste a short result for each |
| R5 | **App values** | Tone is loving and never shaming; private by default; only what the spec allows is shared; no secrets in the diff |
| R6 | **Escalation scan** | See section 2. Any hit means ESCALATE |

### R4: checks to run, by phase
| Phase | Run |
|---|---|
| Architect / Designer (docs) | Link check of all changed Markdown files; task IDs and dependencies are consistent; every screen or table referenced exists |
| Developer (code) | Type-check, lint, tests, and an app export or build as described in `docs/architecture/OVERVIEW.md` / the handoff; `git diff` secret scan (`service_role`, `sk_`, `PRIVATE KEY`, `.env`) |
| Tester | Re-run the automated tests; spot-check 2+ test-plan cases against the code; manual checks the tester couldn't run are listed as open, not marked passed |
| Quality | The review covers every spec item in the milestone; every blocker is either fixed (verify it) or explains why the verdict isn't "Ready" |

If a check **can't be run** here (e.g. it needs a real device or credentials), it isn't a FAIL. Record it as **"not runnable: <why>"**, and require it to be listed as an open item in the handoff.

## 2. Escalation scan (any hit → ESCALATE)
- A **new or `Proposed` decision**, or a change to an `Approved` one
- An **open question for the Owner** in the handoff
- **Scope** added, removed or reshaped compared with the spec and task
- **Money or accounts:** a paid service, a major new dependency, secrets, credentials, external accounts
- **Privacy or security rules:** changes to RLS, sharing or visibility rules
- **Publishing:** store submission, production deploy, anything made public

## 3. Decide
| Situation | Verdict |
|---|---|
| R1–R5 pass, no escalation hit | **APPROVE** |
| Fixable failures within the task | **CHANGES**: a numbered list of exact required fixes, each tied to a rubric item |
| The approach itself is wrong (contradicts the spec or architecture) | **REJECT**: the Architect replans |
| Any escalation hit, **or** this would be the 4th CHANGES round, **or** the 3rd REJECT | **ESCALATE** |

Be strict but fair. Minor polish that doesn't break a rubric item goes under "Notes" and doesn't block an APPROVE.

## 4. Record and route
1. Write `work/verdicts/YYYY-MM-DD-<task-id>-verdict.md` from [templates/verdict.md](../../templates/verdict.md).
2. Update [work/BOARD.md](../../work/BOARD.md): `APPROVED` / `CHANGES_REQUESTED` / `ESCALATED`, with a link to the verdict.
3. Append to [work/PROGRESS.md](../../work/PROGRESS.md): `YYYY-MM-DD · Authority · <task> · <VERDICT>: <one line>`.
4. Route:
   - **APPROVE** → the **Release** agent pushes ([git-push](../git-push/SKILL.md)), then the next task starts.
   - **CHANGES** → the same role fixes the listed items, then hands off again.
   - **REJECT** → the Architect replans the task.
   - **ESCALATE** → **stop the loop.** The Reporter posts a chat summary for the Owner with the exact questions.
