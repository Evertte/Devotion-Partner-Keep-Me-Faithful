# M2 · Daily devotion and streaks

T14 · [Board](../../work/BOARD.md) · [Roadmap](../product/ROADMAP.md) · [Product spec §§2–5 and 10](../product/PRODUCT_SPEC.md) · [Owner decisions](../decisions/DECISIONS.md)

A person can read Scripture and pray for their chosen time, see the confirmed day on their own streak and choose whether to write privately. A missed day calls for an invitation to begin again. Each person earns their own credit, including people who chose a partner or group in M1.

## Work order

T13 closed M1 with notes. T14 prepares this plan for Owner approval. Each row below is estimated at half a day or less, and each role hands its tasks over together. Dependencies describe build order. At every role change the Reporter summarizes the work, the Owner decides and Release pushes approved work before the next role starts.

| ID | Role | Task | Depends on | Done when |
|---|---|---|---|---|
| T15 | Designer | Map Today and the timed devotion | T14 | Extend the M1 flows and wireframes for manual and Recommended starts, the silent suggestion and opt-out, active reading and prayer, pause, resume, offline browsing, interrupted confirmation and recovery. Distinguish browsing from earning credit. |
| T16 | Designer | Design streaks, missed days and the private journal | T15 | Specify Today before and after credit, a first day, a return after a miss, optional reflection, skip, failed save, retry and journal states. Name the private destination before saving. Check large text, both themes, focus and kind copy. Hand off both design tasks. |
| T17 | Developer | Add the M2 tables and access rules | T16 | Migrate sessions, devotion_days, streaks, reflections and the silent preference with the model’s keys, checks, indexes and owner-only policies. Preserve existing settings and plan rows. Regenerate the client types. Confirm a second account cannot read or write the first account’s data. |
| T18 | Developer | Open and close each person’s calendar | T17 | Use first settings save and M2 activation to initialize dates. Implement the scheduled close and catch-up in order under a per-user lock. Rebuild streaks from the ledger. An open date cannot count as missed. |
| T19 | Developer | Validate active time and award completion | T18 | Start or recover one unfinished session per person. Snapshot the goal and reading, validate ordered time updates and handle pause and resume. Serialize finish with date closure. Return the confirmed result on retry without a second credit. |
| T20 | Developer | Connect the foreground timer to session commands | T19 | Implement the signed-in session controller and confirmed progress recovery. Handle inactive, background, lock, reconnect, restart, lost replies and account changes. Discard stale callbacks. A display countdown alone cannot claim credit. |
| T21 | Developer | Connect Today, the silent suggestion and the reader | T20 | Offer both suggestion actions and persist suppression for the signed-in user. Use the existing in-app Bible for free and guided sessions. Preserve the started reading across midnight and retain untimed offline access. Show recoverable pause and pending states. |
| T22 | Developer | Show the personal streak and missed dates | T21 | Use the confirmed summary and the owner’s closed dates. Reflect the first completion, repeat finish, missed date and return correctly. Refresh on confirmation and return to Today. Keep unconfirmed or unavailable data distinct from zero. |
| T23 | Developer | Save optional reflections to the private journal | T22 | Allow skip after completion. Save at most one private entry per owned finished session and handle a lost reply without duplicating the entry. Preserve the draft on failed save, clear personal state on account change and show only the author’s entries. |
| T24 | Developer | Calculate grace separately for each context | T18 | Implement the grace calculation against sample membership, rule and miss intervals. Return eligible results for tests only. Cover agreed pairs, admin rules, trios, solo and concurrent contexts. No live membership, messages or delivery in M2. |
| T25 | Tester | Verify timing, credit, date closure and grace | T19–T24 | Exercise the command and calendar cases below with controlled server times, including concurrent finish and worker runs, stale updates and catch-up. Verify grace per context independently of the streak. Record actual outcomes and send defects for rework. |
| T26 | Tester | Verify the full user flow and journal isolation | T25 | Run manual and guided paths, interrupted saves, sign-out and two-account checks. Exercise both translations and offline browsing. Record which checks used simulated services, real sessions and native devices. Retest fixes and hand off the evidence. |
| T27 | Quality | Review the M2 habit loop | T26 | Walk through a first devotion and a return after a miss. Review timer clarity, prayer, optional reflection, private audience, accessibility, tone and free access. Check open risks, repeat failed paths after rework and give the Owner a verdict. |

## What changes on the phone

Start from [Today and the M1 reader](../design/SCREENS.md). Extend the [visual system](../design/TOKENS.md) and [voice](../design/VOICE.md). Use the session, streaks and journal modules in the [app layout](OVERVIEW.md).

1. **Today.** Show the personal streak and make the next action clear. Keep ordinary Bible browsing available without signing in. A timed start needs an authenticated connection. On a missing connection explain how to count time and keep Scripture available.
2. **Start or resume.** Before a new session offer Done and Don’t remind me under D020. Either continues. The latter saves the user’s preference. Never change the device’s sound settings. Restore an unfinished session using its existing goal and reading.
3. **Read and pray.** Use manual minutes with the chosen passage or the dated 10-minute reading with its reflection prompt and prayer points. Show when time counts and when it pauses. A settings edit or new daily reading affects a future start. Avoid repeated screen-reader announcements on every tick.
4. **Finish.** Distinguish waiting for confirmation from a credited day. Offer reflection only after confirmation. A skip or failed save leaves credit intact. An onboarding choice creates no membership. In M2 the private journal is the sole destination. M3 adds explicit chat audiences under D032.

## Server contract

Use the [M2 tables](DATA_MODEL.md), [access matrix](SECURITY.md), [calendar and timing rules](STREAKS.md) and [notification boundaries](NOTIFICATIONS.md). Keep the existing settings save compatible with the new preference. The caller’s identity comes from authentication. Only authorized commands or the scheduled worker change session time, credit, dates or journal entries.

- **Start.** Reuse the request ID on retry. Resolve the plan day on the server in the saved zone. For Recommended, freeze its plan day, translation, passage and 600 seconds. For manual reading use the chosen reference, translation and saved minutes × 60. Reload the existing session on a racing second start.
- **Time.** Use a monotonic timer for display. Send the next sequence number, previous acknowledgement and elapsed foreground seconds every 15 seconds and on pause or finish. Count at most the reported interval, elapsed server time and remaining target. Ignore duplicate or stale updates. After a gap over 30 seconds require a fresh baseline. Freeze at confirmed time during disconnection. Resume without crediting time away.
- **Credit.** The finish command and close worker share the same user lock. Settle overdue dates in order, then record the server finish and the first qualifying session for that local date atomically. Keep the original result for retries. Use successive local midnights in the fixed setup zone. A calendar date can last 23 or 25 hours.
- **Privacy.** Allow direct reads only for the owner. Deny anonymous and cross-user requests and direct writes. A reflection belongs to its author’s finished session. Never copy a journal entry to a later relationship. Keep private text out of logs, public assets and notifications.
- **Grace.** Grace delays potential alerts only. M2 calculates eligibility with fixtures. M3 supplies real memberships, group rules, partner agreements and delivery. Preserve intact pairs and defer scheduled rotation under D035.

## Acceptance examples

| Exercise | Expected evidence |
|---|---|
| Set up Monday evening. Also try an M1 account whose first settings predate M2 activation. | Use the later of setup and activation. A finish that day counts immediately. Otherwise the next full local day is the first possible miss. No retroactive misses. |
| Start five minutes, confirm two, leave for ten and return for three. Test a lost acknowledgement, a replay and a 31-second gap. | Only five confirmed active minutes can complete the session. A replay adds nothing. The gap forces resume without backfill. Restart restores the server value. |
| Start Tuesday at 23:57 and finish Wednesday at 00:02 with no earlier Tuesday credit. Run the date worker concurrently and retry finish. | Tuesday closes missed once. Wednesday starts at one. The open passage stays the same. Another Wednesday finish leaves one credited day. Exactly 00:00 also belongs to Wednesday. |
| Change device zone, cross both clock changes and run the close job twice after downtime. | Saved-zone dates stay contiguous. Each due day closes once. An open day preserves yesterday’s streak. A rebuild matches the live summary. |
| Confirm a devotion, skip reflection, then test a save with a lost reply on another session. Sign in as a second person. | Both completions stand. Only one journal entry exists. The second person cannot read it, post against the first session or inherit its timer. |
| Use the same missed Monday through Thursday for a direct pair with zero grace and groups with grace one and two. | The calculation qualifies the pair at Monday close, then the groups at Tuesday and Wednesday close respectively. Thursday adds no repeat. A solo user or unagreed pair produces none. No pushes are sent. |
| Change a group rule Tuesday at noon to one day of grace. Also try a partner reassignment alone and a subsequent completion. | Wednesday is the first full day under the new rule. Missing Wednesday and Thursday qualifies at Thursday close. Reassignment alone preserves the run. Completion resets it. |

## Verification still open

The Owner deferred live Supabase setup. Use the existing empty [template](../../app/.env.example) and controlled tests while it is unavailable. Never award offline credit to stand in for a server response. Keep the [M1 manual checks D1–D4](../testing/TEST_PLAN-M1.md#outstanding-manual-checks) open before rollout. Add real session timing, lock and resume, accessibility and journal isolation to the M2 device and service runs. Report skipped cases separately. The roadmap prioritizes M1 and M2 if the three-day target slips.
