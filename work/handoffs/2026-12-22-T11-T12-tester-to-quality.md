# T11 and T12 · Tester → Quality

- **Date** 2026-12-22
- **Task** M1 accounts, access rules, settings, offline Bible and daily reminders
- **Status** AWAITING_APPROVAL

## Summary

All four reported defects passed independent retesting after Developer fixes. The run covered six PostgreSQL scenarios, 12 simulated screen scenarios, 10 existing app tests, type-checking and lint. All 62,200 nonempty verses matched the saved source archives. Live Supabase flows and native device checks remain open.

## What was produced

- [M1 test plan and results](../../docs/testing/TEST_PLAN-M1.md) with commands, environment and manual checks.
- [Database tests](../../tests/m1/database.test.cjs), [screen tests](../../tests/m1/screens.test.cjs), [unconfigured launch test](../../tests/m1/unconfigured.test.cjs), [React harness](../../tests/m1/render.cjs) and [source comparison](../../tests/m1/sources.py).
- [Tester defect reports](2026-12-22-T11-T12-tester-to-developer.md) and [Developer return](2026-12-22-T11-T12-developer-to-tester.md). The Developer changed [Launch](../../app/src/app/index.tsx), [storage](../../app/src/data/storage.ts), [Account](../../app/src/features/account/Account.tsx), [Home](../../app/src/navigation/Home.tsx), [ReminderPanel](../../app/src/notifications/ReminderPanel.tsx) and [shared components](../../app/src/ui/components.tsx) for this gate.
- [Task board](../BOARD.md) and [progress log](../PROGRESS.md). Temporary tools, source archives and the test database stay outside the release.

## Decisions

No new decisions. The checks follow D028–D030 and D034–D035 for M1.

## Open questions for the Owner

None about scope. The combined testing gate awaits approval.

## Known gaps / risks

- No live Auth or PostgREST integration was run. PostgreSQL exercised the actual migrations with simulated identities. The screen checks used controlled backend responses.
- No native build ran on a device or simulator. Xcode and Android tooling were unavailable. Layout, accessibility, hardware storage, real airplane mode, permission prompts, delivery and notification taps remain unverified. See D1–D4 in the test plan.
- The rolling schedule can run out after 28 occurrences without an app visit. Streak credit, grace periods, partner alerts and social access are later milestones.

## Rework loop

| Issue | Severity | Reproduce and original result | Expected and observed on retest | Fix by |
|---|---|---|---|---|
| M1-01 | minor | Save 02:30 in New York and open Today at midnight on March 14, 2027. The next reminder showed 02:30 during the spring gap. | The next label and scheduled request agree on 03:00 EDT. Regular time stays 02:30. | Developer |
| M1-02 | major | Switch directly from A to B while B’s profile fails to load. All 28 of A’s reminders remained queued. | A’s queue clears before B recovers. Retry opens B’s own setup. | Developer |
| M1-03 | minor | Start verification as A, choose group, sign in as B and return as A. The app applied A’s stale choice. | B sees no draft and A chooses again. Same-account verification still resumes the choice. | Developer |
| M1-04 | major | Fail session restore twice. The app offered only retry and offline reading. | Sign in opens blank fields and allows successful login. Retry and offline reading remain available. | Developer |

## What the next role should do first

After Owner approval and Release, begin T13 with the [M1 acceptance path](../../docs/architecture/TASKS-M1.md). Review shared-phone privacy, recovery and the offline reading experience against the design. Carry the unverified device and service cases into the verdict.
