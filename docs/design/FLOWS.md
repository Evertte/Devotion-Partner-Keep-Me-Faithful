# M1 journeys · Devotion Partner

[T02 and T03](../architecture/TASKS-M1.md) · [Decisions](../decisions/DECISIONS.md) · [Screen key](SCREENS.md) · [Voice and starter readings](VOICE.md)

M1 ends with a person able to open Scripture, consider a question and pray. The goal is a reminder and a place to read. There is no M1 timer, completion control, social activity or request to type a reflection.

## Starting and returning

```text
Open or tap reminder
  ├─ No session → 01 Create account / Sign in
  │    └─ New account → 02 Who will keep you faithful?
  │                       └─ 03 Verify email if required
  ├─ Signed in, setup unfinished → first missing step below
  ├─ Signed in, setup saved → 06 Today
  └─ Cannot verify session offline → public Bible assets only

Missing name → 04 Profile → missing choice → 02 → missing time or goal → 05
Saved setup → 07 Reminder status within 06 Today
  ├─ Recommended → 09 Today's passage → Back to Today
  ├─ Choose a passage → 08 Book and chapter → 09 Reader
  └─ Settings → 05 Daily devotion → 04 Profile → Sign out → 01
```

1. Collect a display name with email and password on registration. On successful registration ask 02 immediately, including when verification is required. Keep the draft separate from any signed-in profile until Supabase confirms that same account. Never retain the password. On a different device or if a draft was lost, ask only for missing fields after sign-in. Never overwrite an existing profile with an unverified draft.
2. Return from verification to the saved choice, or sign in using the verified account. If a profile write fails, retry the write without repeating registration. A network error loading a profile is distinct from a confirmed missing row. Let the reader open bundled Scripture during recovery.
3. A returning user skips saved steps. Back from a child screen restores its opener, unsaved form and focus. Cancel an edit to discard only that draft. Back during first setup must never imply completion. Preserve saved fields and resume at the first missing step next time.
4. On account change close the old navigation stack, clear its drafts and personal data, and cancel its schedule. A reminder tap rechecks identity through the same opening route. Never display another person's time, profile or previous selection.

## Three choices, one setup path

Both partners read the Bible and pray each day. Each chooses a time and a reading goal on 05, whether they sent or received the invitation. Every group member does the same. In M3, either person can offer encouragement and receive it. Each person keeps their own streak and can complete their devotion at a different time.

For example, Ama reads and prays before breakfast. Jo does the same after work. Ama can encourage Jo today, and Jo can encourage Ama tomorrow. Neither person needs to wait for the other. Their private notes and reminder times stay private.

In M3, group members can be paired automatically or manually at the outset. An odd group of at least three can include a trio. Existing partners stay together. Under [D035](../decisions/DECISIONS.md), scheduled partner rotation is deferred beyond the MVP. The daily reading can change without changing anyone’s partner. M1 has no pairing controls.

| Choice on 02 | What M1 saves after authentication | What waits for M3 |
|---|---|---|
| A partner · recommended | Partner intent, then explain that no invitation has gone out | Open direct invitation immediately |
| A group | Group intent, then explain that no group has been joined | Create a group or join with a code |
| Just me for now | Solo intent, then continue directly to 05 | One gentle invitation on the first eligible visit after seven days if still alone |

Show all three options together with no preselection. A choice grants no access to anyone. M1 never asks for contacts, a friend's details or a code.

## Setting a daily practice

- Select a time using the device's clock conventions. Show the setup zone beside it before saving. The first save fixes that zone, including for travel. Keep it visible on subsequent edits.
- **Choose my minutes** → enter a positive whole number → Save → Today offers free reading. Entering 10 here still means free reading.
- **Recommended** → see the 10-minute target, reference, text, reflection prompt and prayer points in 05 → Save → Today opens the same day's material. Switching options keeps the manual draft until leaving the form. Send only the active option. An unavailable plan leaves manual entry usable.
- Only after a successful save proceed to reminder permission. If the save fails, keep the old settings and schedule intact and the draft editable. If scheduling fails, the new settings remain saved. Give the user a repair action in 07.
- In edits, keep the previous saved values until Save succeeds. A failed profile edit cannot reset the goal. Returning from system settings refreshes notification status without submitting another save.

## Reminders and reading

| Situation | Expected path |
|---|---|
| First grant | Ask through the system prompt after explaining the purpose in 05. Schedule the next occurrence strictly in the future. Show confirmation in 07. |
| Denial or later revocation | Show 07 with a system settings action. Leave both reading routes usable. Recheck on foreground without repeatedly requesting permission. |
| Time changed | Replace the old schedule. Changing 07:00 to 08:15 at 06:50 schedules 08:15 today. At 09:00 changing to 08:00 schedules tomorrow. Use [clock-change rules](../architecture/NOTIFICATIONS.md). |
| Recommended offline | Use the bundled plan and the last known signed-in setup zone. At local midnight refresh Today, leaving an open passage undisturbed. On return show the new date's reading even after a missed day. |
| Free reading | Choose edition, book and chapter locally. Move one chapter at a time or reopen the picker. Switching editions preserves the verse in view. Missing text leaves the original reference and edition in place. |
| No verified account | Allow local Bible reading from 01, with no personal information shown. Back returns to the signed-out entry. Never treat local browsing as sign-in. |

### Boundaries for later milestones

[Session rules](../architecture/STREAKS.md) add an online timer, streak credit and optional reflections in M2. Preserve offline reading independently. M3 adds relationships, sharing and encouragement. Use the [privacy rules](../architecture/SECURITY.md) before showing another person's information. Neither milestone has live controls in this design.
