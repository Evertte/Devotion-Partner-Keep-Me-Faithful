# M1–M3 journeys · Devotion Partner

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

## M2 · Reading and prayer

Follow [T15–T16](../architecture/TASKS-M2.md) and the [timing rules](../architecture/STREAKS.md). Opening the Bible always starts in browsing mode. Only an explicit timed start or return to a timed devotion can count.

| Path | What happens |
|---|---|
| Manual | 06 Choose a passage → 08 choose KJV or WEB, book and chapter → 09 browse → Start devotion for the saved minutes. Ten manual minutes still means free reading. |
| Recommended | 06 Read today’s passage → 08 choose translation if needed → 09 browse the dated passage, question and prayer points → Start devotion for 10 minutes. Choosing a different chapter opens ordinary browsing. |
| Browse only | 01 offline Bible, 05 settings preview, an unrelated chapter on Recommended or an offline visit → 08/09 without a running timer. No time is added later. Reconnect and verify the account to enable a matching timed start from Today’s reader. |
| New start | 09 → 10 silent suggestion unless suppressed → 11 timed reader. Wait for the signed-in server start, matching text and active session before counting. A retry reuses the start request. If another device started first, restore that session. |
| Return | Back from 11 pauses and opens 06. Resume devotion restores 11 directly with the original goal, edition and reading, even after a settings change or restart. A foreground return to 11 resumes automatically after connection and server confirmation. Returning to 06 or browsing never runs the clock. |
| Finish | 11 waits for the server. Retry the same finish after a lost reply. Only confirmation opens 12. A partial result restores 11 at the confirmed time. |

### Two walkthroughs

- **Five minutes.** Start with a chapter in WEB. After two confirmed minutes, lock the phone for ten. On return, read “3:00 left” once the session resumes. Read and pray for the three remaining minutes. A connection loss rolls the display back to confirmed progress. A gap over 30 seconds requires a fresh server baseline, with no credit for the gap.
- **Recommended across midnight.** Start Tuesday at 23:57 in the setup zone with Tuesday’s KJV passage. At midnight keep Tuesday’s reading, question and prayer points in 11. Today and the next start use Wednesday’s plan. Ten confirmed minutes finish at 00:07 if uninterrupted. With no earlier Tuesday completion and Tuesday fully tracked, Tuesday closes missed and Wednesday starts at one. The same date rule applies to a finish exactly at 00:00.

## M2 · A confirmed day and a private journal

1. **06 Today** refreshes the signed-in person’s streak and closed missed dates on return and after confirmation. Use the fixed setup zone, including during travel. Begin with the later of first settings save and M2 activation. A finish that day counts. Otherwise the following full day is the first possible miss.
2. **11 → 12** shows the server finish date. The first finish that day extends yesterday’s streak or starts at one. Finishing again can lead to a new reflection but adds no day. Retry returns the original result. An open date preserves yesterday’s streak. A closed missed day resets it to zero and invites a fresh start.
3. **12 → Skip → 06** writes nothing. **12 → Save to journal → 13 → 06** saves only for the signed-in author. A failed save keeps the draft on screen. After a lost reply reconcile the same session before retrying. Saving, skipping or leaving never changes completion.
4. **06 → My journal → 13** shows the author’s saved entries. There is no shared destination in M2. A partner or group selection in 02 is intent only. Never repost private entries. On sign-out or account change clear all personal views, drafts and timer state and ignore earlier replies. No private content goes to notifications or logs.

Each person earns credit independently. Grace affects future alerts only. M2 has no relationship controls, nudges or partner alerts. See the [access rules](../architecture/SECURITY.md) for M3.

## M3 · Finding each other

[T29–T31](../architecture/TASKS-M3.md) replace the development notices and the post-verification shortcut to 05. Keep M1 recovery and M2 credit intact. Use the [access matrix](../architecture/SECURITY.md) on every return.

```text
01 → 02 → 03 if required → verified profile and saved choice
  ├─ A partner → 15 Invite a partner
  ├─ A group → 16 Create a group or 17 Join with a code
  └─ Just me for now → 05 Daily devotion
Invitation link → resolve account and any missing name/choice → 17 Review invitation
Setup continues → 05 if needed → 06 Today
06 → 14 Partners and groups → 15, 16, 17 or an active relationship
06 → My journal → 13, unchanged
```

- Keep a pending invitation separate from a saved choice. Open 17 for an explicit link after verification, ahead of the normal choice route. Cancelling returns to that route. If verification lost the link, reopen it after signing in. Never redeem from launch, a preview, or a saved choice. A new account can continue setup without sending, joining or waiting.
- On return, resume missing setup steps. For an earlier partner or group intent with no membership, offer the matching path immediately in setup or on Today for a configured account. No automatic issuance. Returning members open Today and see their current relationships in 14. One daily goal serves every relationship.
- Ama shares a direct link with Jo. Jo reviews it, accepts once and finishes setup. When Ama refreshes 14, each can open the same direct room. They read and pray independently at 06:00 and 20:00. Neither sees the other’s reminder. Ama can also create Morning Prayer, invite friends and join Evening Prayer by code. Switching between these rows changes the roster, rooms and grace rule together.
- A solo choice leads to one in-app invitation on the first eligible visit at least seven days later. Verify solo intent, elapsed time, no previous display and no current group or direct partner. A group member waiting for a match belongs to a group. Defer if the check fails. Record only after display and reconcile a lost acknowledgement without prompting again during that visit.

## M3 · Stable partners and grace

14 → 18 group → 19 matching, 20 group grace or 21 friend. A direct partner starts at 21 → 20 direct agreement. Each person has the same routes for encouragement. [D035](../decisions/DECISIONS.md) preserves partners over time. Only assignments with changed participants get fresh rooms.

| Roster in one group | Walkthrough |
|---|---|
| Ama → Jo → Ben | Ama waits and can invite. Ama and Jo form a pair. Ben joins them as an equal third. Their private pair history stays closed to everyone, including the original two. All three start a fresh chat. |
| Dee → Eli → Fay | Ama and Jo stay together. Ben and Dee pair. Eli joins an existing pair as a third. When Fay joins, Eli can pair with Fay. Unaffected rooms and the group room continue throughout. A month later everyone stays together. |
| Manual matching | A member proposes an eligible match. Each affected participant sees their own proposal and confirms their own participation. Moving from a trio to two pairs requires all affected consents. Only a complete, still-valid set changes the live rooms. A draft grants no chat access. |
| Departure before confirmation | Invalidate the stale proposal. End access for the departing member immediately. Keep two who remain from a trio together. A remaining single is matched with available members under the group method or waits. Rejoining starts fresh history, including for the continuing group room. |

Ama and Jo agree on zero days directly. Morning Prayer sets one and Evening Prayer two. With all rules and memberships active before Monday, misses Monday through Thursday qualify once each at Tuesday, Wednesday and Thursday midnight respectively in Ama’s setup zone. Only Jo in the direct context and the assigned partner or both other trio members in each qualifying group can get that alert. Further misses produce no repeat. Friday completion resets each count. Replacing a group partner keeps the count and never forwards an old alert. A new rule effective Tuesday noon starts counting full days on Wednesday. With one day of grace, missing Wednesday and Thursday qualifies Friday at midnight. See [day boundaries](../architecture/STREAKS.md).

## M3 · Conversations and encouragement

- 14 → 22 Chats → 23 named room. 18 and 21 also open that room directly. Group chat includes current members. A partner room includes only its pair or trio. Every reader sees history from their latest join, even when a group room continues. Refresh after reconnect before restoring the conversation.
- 11 → 12 confirmed devotion → Skip returns to 06. With no eligible chat use 13 for a new private note. With one, show its name. With several, choose one. Confirm the named destination before posting → 23. A pending lookup is never an empty list. Earlier private notes stay in 13.
- Ama selects her Morning Prayer trio instead of the whole group, Evening Prayer or Jo directly. A participant leaves before posting. Keep her unsent text in 12 and require a new choice or cancellation. On an uncertain reply first reconcile the original request, even if the room changed. A confirmed post stays in its one room and can never be reposted by retry.
- 21 → 24 → one encouragement or reminder to one friend. The recipient can read it in the authorized context even without push permission. A social notification tap checks recipient and access before opening the relevant nudge or the friend after a qualifying miss. Invalid taps go to the current person’s own Today. Local reminders still open 06.
