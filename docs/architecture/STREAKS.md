# Completing a day and alerting partners

T01 · [Data model](DATA_MODEL.md) · [Delivery](NOTIFICATIONS.md) · [Decisions](../decisions/DECISIONS.md)

**Approved baseline.** A streak counts consecutive completed days. Leaving the app pauses the in-app timer. Reflections are optional. Grace delays alerts only. D018 and D025 give each group or independent pair its own rule. D029–D032 define the MVP timing and sharing rules.

## From reading to credit

1. Before each timed session show the silent / Do Not Disturb suggestion unless suppressed. “Done” continues. “Don't remind me” saves suppression and continues. The app never changes system sound settings.
2. On authenticated start, resume any existing unfinished session. Otherwise snapshot the chosen minutes × 60 or 600 seconds for Recommended, translation and passage. Use the same request ID on retry. Server time governs every transition.
3. Count only foreground reading and prayer time in the session. Pause immediately on inactive, background or lock and resume on returning to the active session. Use a monotonic device timer for display. Send ordered foreground ticks every 15 seconds and on pause or finish. Each tick must advance tick_seq by one and reference the last acknowledged server tick, reports elapsed active seconds and can credit at most the smaller of that interval and elapsed server time. Ignore replayed or stale ticks. A gap over 30 seconds requires a fresh resume with no credit for the gap. Reset the tick baseline on resume. Never credit elapsed time spent away.
4. D030 requires online validation for timed credit. On connection loss freeze confirmed time and show that reconnection is needed. Resume from the last acknowledged value, with no automatic backfill. Ordinary KJV and WEB reading still works offline. A modified phone can misreport foreground state. Server checks bound the elapsed time but cannot prove attention.
5. On reaching target, lock the user's calendar, settle earlier due dates, stamp the server finish and attach the first qualifying session to its local date in the same transaction. Serialize the close worker with the same lock. Retrying a finish returns the original result. Another finish on that date earns no extra day. Recommended changes at local midnight regardless of completion. An open session keeps the passage it started with.
6. Offer reflection after confirmation. Skipping, cancelling or failing to post never reverses credit. For solo users save only in the journal. For one eligible chat show its name before posting. For several require a choice of one named group or pair chat, including any active trio. Recheck on send. If the audience expired, keep the draft on screen for a new choice or cancellation. Never redirect a failed send automatically (D032).

## Calendar and count

- D030 uses a fixed IANA zone captured at first settings save. Keep it stable during travel. Show the zone with the daily time. Use local calendar midnights, each included at the start and excluded at the end. Derive the next midnight from the next date, even on a 23- or 25-hour day. Never add a fixed 24 hours.
- For new accounts begin tracking on the first full local day after the first settings save. For pre-M2 test accounts use the later of that save and M2 activation so no days are missed before sessions exist. A completion on setup day counts immediately and starts the calendar early. No pre-setup or incomplete setup day becomes a miss. From then on create a row per date, including inactive stretches.
- A session spanning midnight belongs to the date it finishes. At exactly 00:00 credit the new date. Ignore device date edits. No partial minutes across separate sessions can be added for credit.
- A credited day extends the streak by one if yesterday was complete, otherwise starts at one. Reset consecutive misses to zero. An incomplete **open** day leaves yesterday's streak visible. At close without credit, record a miss, set streak to zero and increment consecutive misses. Never count an open date as missed.
- The worker processes due windows in order, once per date, including downtime catch-up. A finish must reconcile overdue dates before applying credit. Rebuild the summary from the ledger if needed. Closed dates stay fixed.

## Which missed day triggers an alert?

D031 uses a nonnegative integer grace value G. Count consecutive **closed** missed days whose full window falls within the current membership and effective rule. The trigger is exactly **G + 1**. Alert once in that run. A completion starts a new run. Changing an effective rule starts a fresh count on its first full day. A pending proposal never replaces an active rule.

| Context | Rule and start | Alert recipients |
|---|---|---|
| Solo | No rule and no count for alerts | Nobody |
| Independent pair | Other partner accepts the proposal. Before first agreement there are no alerts. | The other active partner |
| Group | Creator/admin sets the rule for everyone. Use the subject's current group membership. A change in partner alone never resets grace. | Only active assigned partner or both other trio members at the boundary |
| Several contexts | Evaluate each separately for the same date. | Each qualifying context has its own event. |

Look up the assignment in effect immediately before close, then recheck access at delivery. Skip if unassigned or access was lost. Never broadcast to the whole group or pass a missed alert to a replacement partner. Group members may still view permitted missed dates even during grace.

Each partner earns their own streak. A completion by one partner leaves the other’s streak, missed days and alerts unchanged. Both people can give and receive encouragement.

## Worked checks

| Situation | Expected result |
|---|---|
| Jo reads Monday’s Recommended passage twice, misses Tuesday and opens the app offline Wednesday. | Both Monday visits show the same passage. Wednesday shows Wednesday’s reading, prompt and prayer points. Timed credit waits for a connection. |
| Ama sets up Monday at 22:00, first finishes Tuesday at 07:10 and finishes again at noon. | No Monday miss. Tuesday counts once. Streak stays 1 throughout Wednesday until completion or close. |
| Five-minute target. Two active minutes, ten away, three active minutes. | Credit after 15 elapsed minutes if all active ticks were confirmed. No reflection required. |
| Tuesday begins with a streak of 4. Start Tuesday 23:57, finish Wednesday 00:02 without another Tuesday finish. | Tuesday closes missed and resets the streak. Wednesday starts at 1. |
| Ama in Accra misses Mon–Wed. Direct pair G=0, group A G=1, group B G=2, all active before Monday. | Monday closes at Tue 00:00 local and triggers the direct partner. Wed 00:00 triggers A. Thu 00:00 triggers B. Another miss adds no repeat. Friday completion resets all three runs. |
| B's leader changes G from 2 to 1 on Tuesday at noon. | First eligible full day is Wednesday. Missing Wed and Thu triggers at Fri 00:00. Old misses stay in history. |
| Solo user misses Sunday during a spring clock change. | One missed date regardless of its duration, streak 0, no alert. |
