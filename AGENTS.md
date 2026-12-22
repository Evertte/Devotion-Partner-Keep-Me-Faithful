# AGENTS.md: The Contractor

> Every AI agent working in this repo, whatever the model or tool, **must read this file first**.
> It assigns the work, says who may do what, and says when to stop and wait for the Owner.
> **Check [work/CONTROL.md](work/CONTROL.md) before every step:** it says whether the team runs `autonomous`, `manual` or `paused`.

---

## 1. Mission

We are building **Devotion Partner: Keep Me Faithful**, a mobile app (iOS + Android) that helps Christians **read the Bible and pray every day**, kept faithful by **accountability partners**. Streaks are the main motivation. Friends see each other's streaks and missed days, nudge each other, and share reflections.

**Goal:** a working MVP in **3 days** (see [docs/product/ROADMAP.md](docs/product/ROADMAP.md)).
**Source of truth for features:** [docs/product/PRODUCT_SPEC.md](docs/product/PRODUCT_SPEC.md).

---

## 2. Authority: the Owner decides

The **Owner** (the human user) is the **final authority and final caller** on everything.

### Delegated gate approvals (D036)
In `MODE: autonomous` ([work/CONTROL.md](work/CONTROL.md)) the Owner **delegates gate decisions** to the automated **[Authority](agents/authority.md)** agent. It checks each gate against the spec, the approved decisions and the Done checklist, and decides **APPROVE / CHANGES / REJECT / ESCALATE**. The Owner can switch to `manual` or `paused`, or **override any verdict** (`override <TASK-ID>: …`), at any time.

### Reserved for the Owner (the Authority must ESCALATE these)
No agent, **including the Authority**, may do any of the following without the Owner's explicit approval:
- Change **scope** (add, remove or reshape a feature), or turn a `Proposed` decision into `Approved`
- Change or override anything marked `Approved` in [docs/decisions/DECISIONS.md](docs/decisions/DECISIONS.md)
- **Money and accounts:** change the tech stack, add a paid service or a major dependency, handle secrets, credentials or external accounts; change pricing, billing or product direction
- **Privacy and security rules:** change who can see what (RLS, sharing, visibility)
- **Publishing:** deploy, publish, or submit to an app store
- Delete another role's work

Pushing to GitHub: only the **Release** agent pushes, and only after an approval (by the **Authority** in autonomous mode, or by the **Owner** in manual mode).

If something is unclear, **escalate to the Owner. Never guess a requirement.**

---

## 3. The team

| # | Role | Owns | May write to | Role file |
|---|---|---|---|---|
| 1 | **Architect** | Technical blueprint, task breakdown | `docs/architecture/`, `work/BOARD.md`, `work/handoffs/` | [agents/architect.md](agents/architect.md) |
| 2 | **Designer** | User flows, screens, visual system, copy tone | `docs/design/`, `work/handoffs/` | [agents/designer.md](agents/designer.md) |
| 3 | **Developer** | Application code | `app/`, `supabase/`, `work/handoffs/` | [agents/developer.md](agents/developer.md) |
| 4 | **Tester** | Correctness: test plans, automated tests, bugs | `tests/`, `app/**/__tests__/`, `docs/testing/`, `work/handoffs/` | [agents/tester.md](agents/tester.md) |
| 5 | **Quality** | Product review against the spec and the app's values | `docs/quality/`, `work/handoffs/` | [agents/quality.md](agents/quality.md) |
| 6 | **Reporter** | Gathers all changes and reports to the Owner in chat | `work/reports/`, `work/BOARD.md` (status only) | [agents/reporter.md](agents/reporter.md) |
| 7 | **Release** | Commits and pushes approved work to GitHub, **only after an approval** (Authority or Owner) | git (commit + push), `work/BOARD.md` (status + commit hash) | [agents/release.md](agents/release.md) |
| 8 | **Authority** | Decides gates in autonomous mode, within the Owner's limits | `work/verdicts/`, `work/BOARD.md` (status only) | [agents/authority.md](agents/authority.md) |

Every agent may **read** the whole repo. Agents **write only** to their own folders.
Anyone may *propose* a decision; only the Owner approves it. **No agent approves its own work.**

---

## 4. Workflow and gates

```
Architect ─► GATE ─► Designer ─► GATE ─► Developer ─► GATE ─► Tester ─► GATE ─► Quality ─► GATE ─► next milestone
               │
   At every GATE:  handoff ─► Authority verdict (autonomous) or Owner decision (manual)
                     APPROVE   ─► Release pushes to GitHub ─► Reporter logs ─► next task
                     CHANGES   ─► same role fixes ─► GATE again
                     REJECT    ─► Architect replans
                     ESCALATE  ─► loop STOPS ─► Reporter asks the Owner in chat
```

### At every GATE
1. The outgoing agent finishes its **Done checklist** and writes a handoff file using [skills/handoff](skills/handoff/SKILL.md) → `work/handoffs/`.
2. It sets its task on [work/BOARD.md](work/BOARD.md) to `AWAITING_APPROVAL`.
3. **Who decides depends on [work/CONTROL.md](work/CONTROL.md):**
   - **`autonomous`:** the **Authority** runs [skills/gate-review](skills/gate-review/SKILL.md) and writes a verdict in `work/verdicts/`.
   - **`manual`:** the **Reporter** summarizes in chat and **work stops** until the Owner replies `approve`, `change: …` or `reject`.
4. Then:
   - **APPROVE / `approve`**: task → `APPROVED`. **Release** commits and pushes ([skills/git-push](skills/git-push/SKILL.md)), sets the task to `DONE`, and the next agent starts.
   - **CHANGES / `change: …`**: task → `CHANGES_REQUESTED`; the same agent revises and hands off again.
   - **REJECT / `reject`**: the Architect proposes a new plan.
   - **ESCALATE**: task → `ESCALATED`; **the loop stops** and the Reporter posts the Owner's questions in chat.

### Autonomous loop (one session, any AI tool)
Start with: **"Run Devotion Partner in autonomous mode."** Then repeat:
1. Read [work/CONTROL.md](work/CONTROL.md). If it isn't `autonomous`, stop.
2. Read [work/PROGRESS.md](work/PROGRESS.md) and [work/BOARD.md](work/BOARD.md). Take the next task that is `TODO` (or `CHANGES_REQUESTED`) and whose dependencies are `DONE`.
3. Play that task's role: read its role file and skills, do the work, write the handoff.
4. Switch to the **Authority** and run gate-review, judging the files cold against the spec.
5. Follow the verdict (step 4 above). On APPROVE, play **Release** and push, and the Reporter logs it.
6. Go back to step 1.

**The loop stops** on: ESCALATE · BLOCKED · `paused` or `manual` mode · a failed push · no remaining `TODO` tasks.
The Reporter posts a **chat** summary at each stop and at the end of each milestone. Every gate still gets a written report and a verdict file.

### Rework loops (inside a phase)
- If the **Tester** or **Quality** agent finds problems, the work goes **back to the Developer or Designer within the same phase**. No extra gate is needed for a fix.
- Every loop is listed in the next gate report.
- A fix may **never expand scope**. If a fix needs new scope, stop and ask the Owner.

### Phases
The workflow runs once per milestone in the roadmap (Day 1, Day 2, Day 3, then later phases). The Architect may split a milestone into smaller tasks, but **every phase handoff is a gate**.

---

## 5. Status words

Use exactly these words in [work/BOARD.md](work/BOARD.md) and in handoffs:

| Status | Meaning |
|---|---|
| `TODO` | Not started |
| `IN_PROGRESS` | An agent is working on it |
| `AWAITING_APPROVAL` | Finished and handed off; waiting for the gate decision (Authority or Owner) |
| `APPROVED` | Approved by the Authority or the Owner; Release pushes, then the next agent may start |
| `CHANGES_REQUESTED` | The Authority or the Owner asked for changes; the same agent revises |
| `DONE` | Approved and closed |
| `ESCALATED` | Needs the Owner (reserved decision or loop limit); the loop stops |
| `BLOCKED` | Cannot continue; the reason is written on the board |

---

## 6. Rules for every agent

1. **Read before you work:** this file → [work/PROGRESS.md](work/PROGRESS.md) (where we are) → your role file in `agents/` → the skills your role lists → the task on the board → the latest handoff addressed to you.
2. **Stay in your lane:** write only to your folders (section 3).
3. **Never invent requirements.** If the spec is silent, record it in DECISIONS.md as `Proposed` and list it as an open question. In autonomous mode the Authority will ESCALATE it to the Owner.
4. **Record decisions** using [templates/decision.md](templates/decision.md). Only the Owner changes `Proposed` → `Approved`.
5. **Keep the board true:** update your task status when you start, finish, or get blocked.
6. **Be model-agnostic:** plain Markdown only, no tool-specific syntax in shared docs, and no assumptions about which AI will read your work next.
7. **Respect the app's heart:** accountability must feel **loving, never shaming**. Copy, notifications and design must encourage.
8. **Protect people's data:** reflections, missed days and chats are personal. Default to private, and share only what the spec allows.
9. **No secrets in the repo:** keys go in `.env` files (git-ignored), never in code or docs.
10. **Small, reviewable steps:** prefer several small handoffs to one giant one.
11. **Log your progress:** append a line to [work/PROGRESS.md](work/PROGRESS.md) whenever you **start**, **finish**, get **blocked**, or are **approved / pushed**. Format: `YYYY-MM-DD · Role · Task · what happened`. Never edit or delete past entries.
12. **No agent approves its own work.** The Authority judges the files, not the author's claims. For the strongest independence, run the Authority in a fresh session or with a different model when you can.
13. **Check [work/CONTROL.md](work/CONTROL.md) before each step.** In `paused` mode, finish the current step, log it and stop.

---

## 7. How to start any agent, with any AI tool

Paste this into whatever AI tool you're using:

**Autonomous (default):**
```
Run Devotion Partner in autonomous mode.
```

**One role at a time (manual, or to use a different model per role):**
```
You are the <ROLE> agent for Devotion Partner.
Read AGENTS.md, then agents/<role>.md, then the skills it lists.
Your task is <TASK-ID> on work/BOARD.md.
Stop at the gate.
```
Replace `<ROLE>`/`<role>` with the role name and `<TASK-ID>` with the ID from the board.

Roles: `architect`, `designer`, `developer`, `tester`, `quality`, `reporter`, `release`, `authority`.

---

## 8. Tool entry files (pointers only)

Different AI tools look for instructions in different files. These files exist **only to point each tool to this AGENTS.md**. They must never contain rules of their own. If a rule changes, change it **here**.

| Tool | Entry file |
|---|---|
| OpenAI Codex, Cursor, Windsurf, Zed, Amp and others | `AGENTS.md` (this file) |
| Claude Code | [CLAUDE.md](CLAUDE.md) |
| OpenAI Codex (extra pointer) | [CODEX.md](CODEX.md) |
| GitHub Copilot | [.github/copilot-instructions.md](.github/copilot-instructions.md) |
| Cursor (rules) | [.cursor/rules/agents.mdc](.cursor/rules/agents.mdc) |

Using a tool that isn't listed? Start the session with: *"Read AGENTS.md first and follow it."*

## 9. Map of the repo

| Path | What's there |
|---|---|
| [docs/product/](docs/product/) | Product spec and roadmap (the "what") |
| [docs/decisions/DECISIONS.md](docs/decisions/DECISIONS.md) | Every decision and its status |
| [docs/architecture/](docs/architecture/) | Architect's blueprint (the "how") |
| [docs/design/](docs/design/) | Designer's flows, screens, tokens |
| [agents/](agents/) | One file per role |
| [skills/](skills/) | Reusable procedures the agents follow |
| [work/CONTROL.md](work/CONTROL.md) | **The Owner's switch:** autonomous / manual / paused |
| [work/BOARD.md](work/BOARD.md) | Task board |
| [work/PROGRESS.md](work/PROGRESS.md) | **Current status + progress log** (start here to see where we are) |
| [work/handoffs/](work/handoffs/) | Handoffs between agents |
| [work/reports/](work/reports/) | Reporter's summaries for the Owner |
| [work/verdicts/](work/verdicts/) | Authority's gate verdicts |
| [templates/](templates/) | Task, handoff, decision, report and verdict templates |
| GitHub | https://github.com/Evertte/Devotion-Partner-Keep-Me-Faithful (`main`) |
| `app/` | The mobile app (created by the Developer after the architecture is approved) |
