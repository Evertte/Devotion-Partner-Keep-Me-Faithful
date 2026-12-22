# Reminders, nudges and partner alerts

T01 · [Timing rules](STREAKS.md) · [Access checks](SECURITY.md) · [D031 and D034](../decisions/DECISIONS.md)

## What happens when

| Event | Trigger and timing | Audience and delivery | Example copy |
|---|---|---|---|
| Daily reminder · M1 | First saved time strictly after scheduling, then once each local date at that time | Signed-in user's configured device, local OS schedule | “Take a quiet moment for Scripture and prayer.” |
| Silent suggestion · M2 | Before starting, unless previously suppressed | In-app only, with Done and Don't remind me | “Would you like to silence your phone before you begin?” |
| Solo invitation · M3 | First app open at least seven days after a solo choice, once, only if still alone | In-app only. Mark shown after display. | “Faith grows better together. Invite a partner?” |
| Nudge · M3 | Participant sends an encouragement or reminder. Commit and queue immediately. | Named friend only, after checking shared membership | “Someone is cheering you on today.” |
| Partner alert · M3 | The subject's local day closes on qualifying miss G + 1. Scan due closes each minute. | Only eligible partners in that context via push | “A little encouragement could mean a lot today.” |

Copy illustrates tone for the Designer. Show personal details only after authentication and a fresh access check. No missed-day count, names, reflection text, chat previews or invite codes on the lock screen. Chat messages and reactions do not generate an extra push under this plan.

## Local reminders

Ask permission in context when saving the time. Denial leaves settings and reading usable. Explain how to enable notifications in system settings and reconcile permission on foreground. Keep one logical schedule per installation and account. Replace the old schedule on a saved edit and cancel on sign-out or account switch. On login, foreground or a device time change, compare the saved schedule to the device and repair stale or missing entries. See [Expo scheduling and permissions](https://docs.expo.dev/versions/latest/sdk/notifications/).

D030 uses the saved account zone. Resolve wall time to an instant for each date. For a skipped clock time choose the first valid minute afterwards. For a repeated time use the first occurrence only. Use a rolling set of dated local triggers where recurrence cannot represent those rules. Refill on app open and flag scheduling errors. A finite schedule can expire after a long absence. Device delivery is best effort.

**Example.** At 06:50 Jo changes 07:00 to 08:15. Cancel 07:00 and schedule 08:15 today. At 09:00 changing to 08:00 makes tomorrow the next reminder. In spring, a saved 02:30 in a zone jumping directly to 03:00 fires at 03:00 for that date.

## Delivery lifecycle

1. Register an authorized device on sign-in and token change. Disable the old binding on sign-out, account change or permission loss. A denied device gets no push. Keep the underlying nudge or missed date accessible under normal policies.
2. Insert jobs in the same transaction as the nudge or qualifying close. Nudge event key = nudge ID. Alert key = rule ID, subject, missed date and recipient. Enforce uniqueness per device. Retry of a request or worker scan cannot enqueue it twice.
3. A scheduled worker claims due queued jobs under row locks, sets state to sending and uses due_at as a short lease. Before each send recheck device ownership, enabled token, live relationship and recipient assignment. Suppress resolved misses, ended rules, stale assignments and jobs at least 24 hours old. A nudge must still have a valid shared room.
4. Send generic text and an opaque event reference. Save the ticket, set state to submitted and check receipts after 15 minutes. Mark accepted receipts as accepted. Retire unregistered tokens. Back off transient failures at 1, 5 and 30 minutes, then mark failed. Suppressed jobs become cancelled. Reclaim expired sending leases. A worker crash after provider acceptance can still duplicate a push. Do not resend merely because a receipt is delayed. See [Expo tickets and receipts](https://docs.expo.dev/push-notifications/sending-notifications/).
5. On tap require the correct signed-in recipient and fetch current authorized information. If access expired, show the user's own home. Never infer permission from the delivered event.

**Examples.** Two repeated sends with the same nudge request ID produce one nudge and at most one job per enabled device. If a trio member loses access between midnight and dispatch, skip their job and deliver only to the remaining eligible partner. A late worker that finds the subject already completed today suppresses the stale alert.
