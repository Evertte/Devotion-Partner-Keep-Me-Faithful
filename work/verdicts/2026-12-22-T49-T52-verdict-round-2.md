# Verdict: T49–T52 Developer → Tester

- **Date:** 2026-12-22
- **Judged by:** Authority (autonomous mode)
- **Handoff:** [work/handoffs/2026-12-22-T49-T52-developer-to-tester.md](../handoffs/2026-12-22-T49-T52-developer-to-tester.md) (Round 2 section)
- **Round:** 2 (earlier verdicts for this task: [round 1, CHANGES](2026-12-22-T49-T52-verdict.md))

## Verdict: APPROVE

The widget date fault is fixed and tested, the group line change is in the code, and the logo limit is documented with evidence that matches the package. All checks are green. Three items stay open for T53/T54; none is a rubric failure.

## Rubric
| # | Check | Result | Evidence |
|---|---|---|---|
| R1 | Done checklist met | PASS | As round 1; the handoff has a Round 2 section listing each fix and what was not re-checked. |
| R2 | Matches spec and approved decisions | PASS | **Change 1:** `sync.ts` `showFinishedDevotionOnWidget(finishedAt)` returns without marking unless `finishedToday(zone, finishedAt, now)`; `Devotion.tsx:180` passes the server's `finished_at`. A finish recovered on a later day no longer turns the widget to "Today’s Word" or adds to the count. **Change 3:** `Welcome.tsx` puts the lamp under the line when the greeting names a group (`below`), so the text has the full card width. **Change 2:** see R2 note below. Round 1 findings on timing and credit still hold (`clock.ts`, `api.ts` untouched). |
| R3 | No scope creep | PASS | `package.json` still adds only `expo-widgets`; `supabase/` clean; round 2 touched only `widgets/sync.ts`, the two layouts, `Welcome.tsx`, one line in `Devotion.tsx` and the widget test. |
| R4 | Checks re-run | PASS | `npm run typecheck` → clean. `npm run lint` → clean. `npm test` → 39 pass, 0 fail (new: "a finish counts for the widget only on its own local day"). Secret scan → no hits. Old M1–M3 screen suites and a device run → not runnable, as in round 1; both listed open in the handoff. |
| R5 | App values (tone, privacy, no secrets) | PASS | No change to widget props, reads or copy since round 1. |
| R6 | Escalation scan | CLEAR | No new decision, access, money or publishing change. The handoff repeats the non-blocking Manual-widget question raised in round 1; it follows the plan as written and holds nothing up. |

**R2 note on change 2 (signed-out widget mark).** Round 1 allowed either the logo or a documented reason. The reason given checks out against the package: `node_modules/@expo/ui/build/swift-ui/Image/index.d.ts` accepts only `systemName`, `assetName` or `uiImage`, so the bundled PNG cannot be passed as it is elsewhere in the app, and no new dependency may be added to get around it. The layouts now draw two figures on a road line. That satisfies the item for this gate. SCREENS still says "logo", so the Designer must either accept the drawn mark in the spec or ask for another route.

## Required changes (CHANGES / REJECT only)
None.

## Notes (don't block)
- **`welcome-group.png` is stale.** It predates the fix (picture 22:16, `Welcome.tsx` 22:24). This does not block: the handoff says so plainly and the code change is small and readable. T53 must capture the group welcome at 375 pt and confirm two lines, including a long partner name.
- **Designer, at T54:** decide on the drawn signed-out mark and update SCREENS; add "Reconnect to send encouragement." to VOICE.
- The new test covers `finishedToday` only. T53 should cover the whole path (a recovered finish from yesterday leaves the widget on the ready state) on a development build.
- The new lines in `layouts.ios.tsx` are mis-indented; tidy when next touched.
- Carried from round 1 for T53/T54: sign-out during an in-flight streak read; a failed storage read in recovery; the older "Open a passage to start your timer." line after completion; the partner lamp at 0.
- For the Owner, when convenient: should a Manual reader's widget change after a finish, or keep "Your quiet time is ready"?

## Next step
Release commits and pushes T49–T52, then the Tester starts T53.
