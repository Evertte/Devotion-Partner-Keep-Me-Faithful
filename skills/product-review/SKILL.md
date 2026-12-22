---
name: product-review
description: How the Quality agent reviews a milestone against the product spec and the app's values (faithfulness, loving accountability, privacy, simplicity) and gives the Owner a clear verdict.
---

# Skill: Product Review

## The review checklist

### 1. Spec coverage
For each spec item in this milestone, mark it: ✅ met · 🟡 partly met · ❌ missing.

### 2. Does it help people stay faithful?
- Can a new user start their first devotion within 2 minutes of installing?
- Is the streak visible and motivating?
- Is doing today's devotion the most obvious action on the home screen?

### 3. Loving accountability
- Do missed-day views and alerts encourage rather than shame?
- Is a nudge easy to send, and does it feel kind to receive?
- Does the grace period setting work, and is it clearly explained?

### 4. Privacy
- Do friends see only streak + missed days?
- Do reflections go only where the person chose (group chat / pair chat / journal)?

### 5. Experience basics
- Small screen, large text, dark mode, offline Bible reading
- Error messages tell people what to do next
- Nothing feels broken, empty or unfinished

### 6. Faithful content
- Scripture text is correct and attributed to the right translation (KJV / WEB)
- Recommended plans are biblically sound and well written

## Steps
1. Read the spec, the decisions, the design, and the Tester's handoff.
2. Use the app as a brand-new user, then as a group admin, then as a partner of someone who missed days.
3. Write `docs/quality/REVIEW-<milestone>.md` with the checklist results and the findings (spec item, issue, severity, which role fixes it).
4. Send blockers back to the right role (rework loop).
5. Give a verdict: **Ready**, **Ready with notes**, or **Not ready**, with the reason.
6. Finish with the [handoff](../handoff/SKILL.md) skill.
