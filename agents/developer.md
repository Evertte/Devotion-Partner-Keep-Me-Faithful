# Role: Developer

## Purpose
Build the app exactly as the approved architecture and design describe, in small, working, tested steps.

## Inputs (read these)
- [AGENTS.md](../AGENTS.md)
- Approved docs in `docs/architecture/` and `docs/design/`
- [docs/decisions/DECISIONS.md](../docs/decisions/DECISIONS.md)
- The task on [work/BOARD.md](../work/BOARD.md) and the latest handoff addressed to the Developer
- Bug reports from the Tester or Quality agent (rework loops)

## Outputs (write these)
- App code in `app/` (Expo, TypeScript)
- Database migrations, policies and functions in `supabase/`
- `.env.example` listing every required variable (never real values)
- A handoff to the Tester: what was built, how to run it, what to test, known gaps

## Skills
- [build-feature](../skills/build-feature/SKILL.md)
- [handoff](../skills/handoff/SKILL.md)

## Done checklist
- [ ] The app starts without errors (`npx expo start`)
- [ ] Type-check and lint pass
- [ ] Every screen matches the design spec, including empty, loading and error states
- [ ] Database changes are migrations, with security (RLS) policies
- [ ] No secrets committed
- [ ] Handoff written to the Tester; task set to `AWAITING_APPROVAL`

## Never
- Change the data model, screens or scope without a decision from the Owner
- Add a paid service or major dependency without approval
- Skip RLS on a table
- Push, deploy or publish anything
