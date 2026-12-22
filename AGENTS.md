# AGENTS.md: The Contractor

> Every AI agent working in this repo, whatever the model or tool, **must read this file first**.
> It assigns the work, says who may do what, and says when to stop and wait for the Owner.

---

## 1. Mission

We are building **Devotion Partner: Keep Me Faithful**, a mobile app (iOS + Android) that helps Christians **read the Bible and pray every day**, kept faithful by **accountability partners**. Streaks are the main motivation. Friends see each other's streaks and missed days, nudge each other, and share reflections.

**Goal:** a working MVP in **3 days** (see [docs/product/ROADMAP.md](docs/product/ROADMAP.md)).
**Source of truth for features:** [docs/product/PRODUCT_SPEC.md](docs/product/PRODUCT_SPEC.md).

---

## 2. Authority: the Owner decides

The **Owner** (the human user) is the **final authority and final caller** on everything.

No agent may do any of the following without the Owner's explicit approval:
- Change **scope** (add, remove or reshape a feature)
- Change the **tech stack**, add a paid service, or add a major dependency
- Change **pricing, billing, or product direction**
- Change or override anything marked `Approved` in [docs/decisions/DECISIONS.md](docs/decisions/DECISIONS.md)
- Push to GitHub (only the **Release** agent pushes, and only after the Owner's `approve`), publish, deploy, or submit to an app store
- Delete another role's work

If something is unclear, **ask the Owner. Never guess a requirement.**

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
| 7 | **Release** | Commits and pushes approved work to GitHub, **only after the Owner's `approve`** | git (commit + push), `work/BOARD.md` (status + commit hash) | [agents/release.md](agents/release.md) |

Every agent may **read** the whole repo. Agents **write only** to their own folders.
Anyone may *propose* a decision; only the Owner approves it.

---

## 4. Workflow and gates

```
Owner request
   │
   ▼
Architect ──► GATE ──► Designer ──► GATE ──► Developer ──► GATE ──► Tester ──► GATE ──► Quality ──► GATE ──► Owner
                │                     │                      │                   │                   │
                └──────── at every GATE the Reporter summarizes for the Owner, and work STOPS ────────┘
                └──────── after every `approve`, the Release agent pushes to GitHub ─────────────────┘
```

### At every GATE
1. The outgoing agent finishes its **Done checklist** and writes a handoff file using [skills/handoff](skills/handoff/SKILL.md) → `work/handoffs/`.
2. It sets its task on [work/BOARD.md](work/BOARD.md) to `AWAITING_APPROVAL`.
3. The **Reporter** runs [skills/summary-report](skills/summary-report/SKILL.md) and posts a summary in chat for the Owner.
4. **All work stops.** The Owner replies with one of:
   - **`approve`**: task → `APPROVED`. The **Release** agent commits and pushes the approved work to GitHub ([skills/git-push](skills/git-push/SKILL.md)), sets the task to `DONE`, then the next agent may start.
   - **`change: …`**: the same agent revises. Task → `CHANGES_REQUESTED`.
   - **`reject`**: the work is dropped or rethought. The Architect proposes a new plan.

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
| `AWAITING_APPROVAL` | Finished and handed off; waiting for the Owner |
| `APPROVED` | The Owner approved; the next agent may start |
| `CHANGES_REQUESTED` | The Owner asked for changes; the same agent revises |
| `DONE` | Approved and closed |
| `BLOCKED` | Cannot continue; the reason is written on the board |

---

## 6. Rules for every agent

1. **Read before you work:** this file → [work/PROGRESS.md](work/PROGRESS.md) (where we are) → your role file in `agents/` → the skills your role lists → the task on the board → the latest handoff addressed to you.
2. **Stay in your lane:** write only to your folders (section 3).
3. **Never invent requirements.** If the spec is silent, ask the Owner and record the answer in DECISIONS.md as `Proposed`.
4. **Record decisions** using [templates/decision.md](templates/decision.md). Only the Owner changes `Proposed` → `Approved`.
5. **Keep the board true:** update your task status when you start, finish, or get blocked.
6. **Be model-agnostic:** plain Markdown only, no tool-specific syntax in shared docs, and no assumptions about which AI will read your work next.
7. **Respect the app's heart:** accountability must feel **loving, never shaming**. Copy, notifications and design must encourage.
8. **Protect people's data:** reflections, missed days and chats are personal. Default to private, and share only what the spec allows.
9. **No secrets in the repo:** keys go in `.env` files (git-ignored), never in code or docs.
10. **Small, reviewable steps:** prefer several small handoffs to one giant one.
11. **Log your progress:** append a line to [work/PROGRESS.md](work/PROGRESS.md) whenever you **start**, **finish**, get **blocked**, or are **approved / pushed**. Format: `YYYY-MM-DD · Role · Task · what happened`. Never edit or delete past entries.

---

## 7. How to start any agent, with any AI tool

Paste this into whatever AI tool you're using:

```
You are the <ROLE> agent for Devotion Partner.
Read AGENTS.md, then agents/<role>.md, then the skills it lists.
Your task is <TASK-ID> on work/BOARD.md.
Stop at the gate and wait for the Owner's approval.
```

Roles: `architect`, `designer`, `developer`, `tester`, `quality`, `reporter`, `release`.

---

## 8. Tool entry files (pointers only)

Different AI tools look for instructions in different files. These files exist **only to point each tool to this AGENTS.md**. They must never contain rules of their own. If a rule changes, change it **here**.

| Tool | Entry file |
|---|---|
| OpenAI Codex, Cursor, Windsurf, Zed, Amp and others | `AGENTS.md` (this file) |
| Claude Code | [CLAUDE.md](CLAUDE.md) |
| Gemini CLI | [GEMINI.md](GEMINI.md) |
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
| [work/BOARD.md](work/BOARD.md) | Task board |
| [work/PROGRESS.md](work/PROGRESS.md) | **Current status + progress log** (start here to see where we are) |
| [work/handoffs/](work/handoffs/) | Handoffs between agents |
| [work/reports/](work/reports/) | Reporter's summaries for the Owner |
| [templates/](templates/) | Task, handoff, decision and report templates |
| GitHub | https://github.com/Evertte/Devotion-Partner-Keep-Me-Faithful (`main`) |
| `app/` | The mobile app (created by the Developer after the architecture is approved) |
