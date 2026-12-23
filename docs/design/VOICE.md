# Writing for Devotion Partner

[M1–M3 screens](SCREENS.md) · [Daily selection](../architecture/DATA_MODEL.md) · [Notification rules](../architecture/NOTIFICATIONS.md)

Speak like someone making room for a friend. Give a concrete invitation, allow a pause and leave the response to the reader. Avoid urgency, guilt, comparisons and promises about what God will do in exchange for completing a task. Keep app-written words visibly separate from Scripture. Never paraphrase a verse inside the reading itself.

## Recommended · A week of prayer in the Psalms

For Owner review at this gate. These seven ordered readings form a suggested starter plan under D029. Each lasts **10 minutes**. Each day includes one original reflection question and two prayer points. Neither the reflection nor the prayer calls for a typed response. Use the calendar rule in the data model and return to row 1 after row 7. The numbers give catalog order, independent of weekdays, personal progress and partner assignments.

Use the listed reference from [HelloAO’s Verse of the Day dataset](https://bible.helloao.org/docs/reference/datasets/) and the user's selected bundled edition for exact verse text. Keep the dataset MIT notice with the bundled materials. T08 must verify that the full ranges resolve in both editions and preserve the order, prompt and prayer strings offline and on the server.

| Order | Reference | Reflect | Pray · first point | Pray · second point |
|---|---|---|---|---|
| 1 | Psalm 5:3 | What would you like to bring to God before the day gets busy? | Tell God one thing you’re carrying into today. | Ask for patience as you wait for an answer. |
| 2 | Psalm 25:4–5 | Where could you use some direction today? | Name one decision you’re facing. | Ask God to teach you his ways as you decide. |
| 3 | Psalm 19:14 | Think of a conversation ahead of you. What do you hope your words will convey? | Bring the thoughts behind your words to God. | Ask for help to speak with care. |
| 4 | Psalm 23:4 | What part of your path feels lonely right now? | Tell God what frightens you, in your own words. | Pray for someone who could use company today. |
| 5 | Psalm 9:1 | What small kindness have you noticed lately? | Thank God for that moment in detail. | Ask for a chance to share that gratitude with someone. |
| 6 | Psalm 27:14 | What does courage look like while you’re waiting? | Tell God what feels hard about the wait. | Ask for courage for one small step today. |
| 7 | Psalm 4:8 | What thought follows you when you lie down to rest? | Name the worry you’d like to lay aside. | Ask God for peace as you rest. |

### Example reading order

```text
Today’s reading
Psalm 25:4–5
{translation}
{unaltered verses in the selected edition}

Reflect
Where could you use some direction today?

Pray
• Name one decision you’re facing.
• Ask God to teach you his ways as you decide.
```

Use the verse heading once. The preview and reading view use the same passage, prompt and prayer points. A prayer point is a suggestion, without a checkbox or required answer.

## Encouragement goes both ways

Give both people an active role. Each reads Scripture and prays daily, and each can reach out with encouragement. Use the same language for the person who invites a friend and the one who accepts. In a group, every member takes part. Leave each person free to choose their own time.

For an invitation, “Let’s each read the Bible and pray every day. We can encourage each other along the way.” For a group, “We each make time for Scripture and prayer every day. We’re here to encourage one another.” See the M3 share text below. M1 saves only the choice.

## Copy by moment

| Moment | Wording | Where it appears |
|---|---|---|
| Reminder | “Take a quiet moment for Scripture and prayer.” | M1 local notification with “Devotion Partner” as title |
| Empty time | “Choose a time for your daily reminder.” | M1 settings recovery |
| Unavailable plan | “Recommended is unavailable. You can choose your own minutes.” | M1 settings |
| Permission denied | “Notifications are off. Your reading is still here.” | M1 Today |
| Offline reading | “You’re offline. You can still read and pray.” | M1 Today and reader |
| Quiet before prayer | “Would you like to silence your phone before you begin?” | M2 suggestion only |
| First devotion | “Begin with a moment of Scripture and prayer.” | M2 Today |
| Interrupted time | “Reconnect to continue from your last confirmed time.” | M2 paused timer |
| Optional writing | “My journal · Only you can read this.” | M2 before Save |
| Empty journal | “After a devotion, you can save a reflection here.” | M2 private journal |
| Streak celebration | “Seven days of Scripture and prayer. Take a moment to give thanks.” | M2 confirmed seven-day streak |
| Return after a miss | “Welcome back. There’s time to begin again today.” | M2 signed-in view |
| Nudge | “Someone is cheering you on today.” | M3 generic push |
| Missed-day alert | “A little encouragement could mean a lot today.” | M3 generic push |
| Partner context | “{name} could use some encouragement. Send a nudge?” | M3 after permission and membership checks |
| Solo invitation | “Faith grows better together. Invite a partner?” | M3 in-app prompt after seven days if still alone |

Use these M3 lines for the corresponding events. Keep names, missed dates, counts, private text and replies off the lock screen. Use simple verbs, offer a next step when something fails and avoid guilt, rankings or pressure to share.

## M3 · Invitations

Use the following text only in the share sheet the inviter opens, followed by the issued link. Keep codes and links out of notifications.

- Direct · “Let’s each read the Bible and pray every day. We can encourage each other along the way. This invitation is for one friend and expires on {date}.”
- Group · “Join {group} in Devotion Partner. We each make time for Scripture and prayer every day. We’re here to encourage one another. This invitation expires on {date}.”

## M3 · Grace and belonging

- For someone waiting, “You’re the first member. Invite a friend when you’re ready.”
- For a trio, “You’re partners. Each of you can reach out to either friend.”
- For a proposed rule, “Waiting for {partner}.” Keep the current agreement visible. Avoid any suggestion that a friend is late.
- For a missed day, use the ordinary date and an invitation to encourage. Never label someone by their streak or ask them to explain.

## M3 · Encouragement and sharing

Use “Devotion Partner” as the push title. For either nudge use “Someone is cheering you on today.” For the qualifying missed-day alert use “A little encouragement could mean a lot today.” Send only generic copy and an opaque event reference. No names, group labels, dates, counts, card text, message previews or invitation details. No push for chat, reflections or reactions.

In the signed-in app after access checks, encouragement reads “I’m cheering you on today.” A reminder reads “A quiet moment for Scripture and prayer when you’re ready.” Keep the recipient’s options open. Never suggest that they owe someone a reply.

Before sharing, name the room in “Your name, passage and reflection will appear in {room}.” Use “Post to {room}” for a chat and “Save to journal” for a private entry. A failure always leaves the confirmed day intact.

## M4 · Guided journey

| Moment | Wording |
|---|---|
| Welcome greeting | “Good morning, {name}.” / “Good afternoon, {name}.” / “Good evening, {name}.” |
| Partner, pair | “{partner} is with you today.” |
| Partner, group | “{partner} and {n} others are with you today.” · one other: “{partner} and 1 other are with you today.” |
| Solo | “We’re glad you’re here.” |
| Breath | “Take a deep breath.” · action “Begin with prayer” |
| Prayer zone | “Let’s step into a quiet place.” · “Breathe in…” · “and breathe out.” · “God is here with you.” · “It’s time to talk to Him.” |
| Lock note | “Keep the app open while you pray. Locking your phone pauses your time.” |
| Prayer, Manual | “Take a moment to talk with God about what’s on your heart.” · action “Amen, open the Word” |
| Before reading | “Before you read” · “Read it slowly, twice. Let one line find you.” · action “Open the Word” |
| Meditate, Manual | “What is one line you want to carry today?” |
| Celebration | “1 day faithful” / “{n} days faithful” · pair ended: “You’re no longer paired. Your day still counts.” · “{partner} can see you showed up today.” · action “Cheer {partner} on” (sends the existing encouragement, “I’m cheering you on today.”) · sent “Sent to {partner}.” · offline “Reconnect to send encouragement.” |
| Road | “Your road” · “{n} mornings in a row” (“1 morning”) · “Today’s step is waiting.” · “Today’s step is done. See you tomorrow.” · “Start a new road today.” · “Your road starts with today.” · signposts “1 week”, “30 days”, “100 days” |
| Widget | “Your quiet time is ready” · “Today’s Word” · “Pray” · “Choose a passage in the app.” · no data or signed out: “Open Devotion Partner to begin.” |
