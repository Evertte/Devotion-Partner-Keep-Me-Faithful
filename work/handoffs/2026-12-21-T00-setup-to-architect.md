# Handoff: T00 Setup → Architect (for T01)

- **Date:** 2026-12-21
- **Task:** T00: Set up the repo, agent system, spec, decisions and board
- **Status:** DONE (approved by the Owner in conversation)

## Summary
The repo and the AI agent team are ready. The product spec and every decision agreed with the Owner are recorded. The code is on GitHub. The Architect can start T01 once the Owner says "go".

## What was produced
- [AGENTS.md](../../AGENTS.md): the contractor (authority, team, workflow, gates, rules)
- [agents/](../../agents/): 7 roles: architect, designer, developer, tester, quality, reporter, release
- [skills/](../../skills/): 8 skills: handoff, write-architecture, design-screen, build-feature, write-tests, product-review, summary-report, git-push
- [docs/product/PRODUCT_SPEC.md](../../docs/product/PRODUCT_SPEC.md) and [ROADMAP.md](../../docs/product/ROADMAP.md)
- [docs/decisions/DECISIONS.md](../../docs/decisions/DECISIONS.md): D001–D026
- [work/BOARD.md](../BOARD.md), [work/PROGRESS.md](../PROGRESS.md), [templates/](../../templates/)

## Decisions
All decisions from the conversation are recorded as `Approved` by the Owner (D001–D026; D005 superseded by D018).

## Open questions for the Owner
None.

## Known gaps / risks
- 3 days is tight for M3 (groups, pairs, chat). The roadmap says M1 and M2 come first.
- Recommended devotion plans have no content yet. The Architect should model them; their content needs the Owner's input.

## What the next role should do first
**Architect (T01):** read the spec and decisions, then produce `docs/architecture/` (OVERVIEW, DATA_MODEL, SECURITY, STREAKS, NOTIFICATIONS) for **all of M1–M3**, plus `TASKS-M1.md`. Pay special attention to:
- the grace period being set per group (by the leader) or per pair (by agreement), D018 and D025;
- a group model that churches can own later (Phase 2);
- a data model that has room for the after-MVP own-Bible features (D022).
