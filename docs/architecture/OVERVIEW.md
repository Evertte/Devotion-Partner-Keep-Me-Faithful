# MVP architecture

T01 · For Owner review · [Spec](../product/PRODUCT_SPEC.md) · [Roadmap](../product/ROADMAP.md) · [Decisions](../decisions/DECISIONS.md)

One Expo development build per platform uses a shared React Native and TypeScript app. Each person has one devotion calendar. Groups and pairs use that same calendar to decide who needs encouragement. Joining a second group never creates another daily goal.

## System boundary

```text
iOS / Android
  Expo app ─── bundled KJV + WEB chapters and daily plan (offline)
      │    └── device scheduler (daily reminder)
      │
      ├── sign in / refresh ─────────────── Supabase Auth
      ├── signed reads / commands ────────► Postgres + RLS
      ◄── authorized chat inserts ───────── Realtime    ▲
      │                                                │
      │                       scheduled jobs ──────────┤
      │                      close days / queue alerts
      │                                                │
      │                             Edge Function ◄────┘
      ◄── APNs / FCM ◄── Expo Push Service ◄── delivery worker
```

D014 fixes the stack. D034 specifies local reminders and Expo push for social alerts. Supabase Storage has no MVP upload path. No server credential ships in the binary.

## Build order and contracts

| Milestone | User path | Boundary and failure behavior |
|---|---|---|
| M1 · Foundation | Sign up, choose who will help, set a time and minutes or Recommended, read KJV or WEB | Auth restores a session. Save the profile and settings under that identity. Bundle the published starter plan and scripture for offline reading. Postgres validates the matching plan on save and session start. Scheduling failure leaves settings saved and the reader usable. |
| M2 · Habit | Suggest silent mode, start, pause on leaving, resume, complete, optionally reflect | The server fixes the target at start, validates active time and awards the date once. Show pending confirmation separately. A solo entry stays private. Compute misses and test grace rules with fixtures before social screens exist. |
| M3 · Accountability | Invite, join, agree on grace, match partners, chat, react, nudge and receive alerts | Membership controls reads and commands. A committed message appears through Realtime or a paged refresh. The worker rechecks each recipient before delivery. |

**Onboarding (D021 and D028 approved).** Immediately after sign-up ask “Who will keep you faithful?” Recommend a partner, offer group creation or code entry, and allow “Just me for now”. Build and review the choice and saved intent in M1. Until M3, explain the pending step in development builds and let people continue setup. In the complete MVP open the real invite or join flow immediately. Resume an unfinished choice after sign-in. Never infer membership from a selection. For solo users see [later invitation](NOTIFICATIONS.md).

**Settings (D029).** Save local time, zone and exactly one of positive whole minutes or Recommended. For Recommended show today’s reading, reflection prompt, prayer points and 10-minute target before saving. Resolve the selected plan day at session start. A missing plan must be visible as unavailable, with manual minutes still usable. Preserve the last saved choice on failed edits. A settings edit changes future sessions only.

**Daily passage.** During content preparation, import [HelloAO’s curated references](https://bible.helloao.org/docs/reference/datasets/) and retain the MIT notice. Pair each selected passage with an app-written reflection prompt and prayer points. Bundle the same ordered plan that seeds Postgres. Use the calendar date in the saved zone to choose a reading, even after a missed day. No live HelloAO request or personal data transfer is needed. Offline users can read the full devotion. Timed credit requires a connection under D030.

**Reading.** Bundle separate chapter assets for each translation with a reference index. Select book and chapter, or open a plan passage. Switching translation preserves the reference where present. If a verse is absent, explain and keep the current passage. Never silently substitute text. Bible browsing requires neither a network request nor a timed session. Confirm the actual editions, redistribution terms and completeness before bundling. No translation API or external browser in the MVP.

**Groups and pairs (D009, D010, D018, D025, D033, D035).**

Both partners read Scripture and pray every day at their own times. Each has a separate streak, and each can send and receive encouragement. The same applies to all group members. D035 defers automatic partner rotation until after the MVP. There is no rotation setting, periodic assignment job or expiration date on an active pair.

1. Create the group, creator membership, admin reference, initial grace rule and group chat atomically. Return a redeemable code or link only to the inviter. Redeem an active invite under lock, once per joining user. A direct invite creates an independent two-person pair and chat on acceptance.
2. A group assignment links two members, or three for an odd roster of at least three. It inherits group grace. A standalone pair uses a separate proposal accepted by the other person. A person can belong to several contexts.
3. Lock the group when matching members. Preserve each intact pair. Match unassigned members automatically or by mutual confirmation in manual mode. One member waits for a partner. For odd groups of at least three, add the one remaining member to a pair as a third participant. Keep track of the original two. In manual mode, all affected participants confirm before a new assignment becomes active.
4. On a member leaving, revoke access immediately. Keep every unaffected assignment and chat intact. If a trio loses one person the other two stay together. If a pair loses a member, match the remaining person with another available member. Whenever the roster becomes even again, the third participant can pair with the available person while the original two stay together. Change only rooms whose participants changed, always using a fresh chat for a different audience. Apply updates atomically and make retries return the existing result.
5. A reflection post has one confirmed audience. A card shows the author's display name, passage and text. Replies must stay in the same chat. Reactions are 🙏, ❤️ or 🔥. Refresh by message cursor on reconnect and deduplicate by ID. See [visibility rules](SECURITY.md) and [routing](STREAKS.md).

**Example.** Ama and Jo are partners, as are Ben and Dee. A week later both pairs are unchanged. When Eli joins, Eli can join Ama and Jo as a trio. When Fay joins, Eli and Fay can pair, Ama and Jo stay together and Ben and Dee keep their original room throughout. Nobody joining a new room gains access to earlier conversations.

## Proposed folders

```text
app/
  assets/bible/             manifest, edition notices, chapters
  src/
    navigation/             auth, setup and signed-in routes
    features/
      account/ onboarding/ settings/ plans/ bible/     M1
      session/ journal/ streaks/                       M2
      groups/ pairs/ chat/ nudges/                     M3
    notifications/          local scheduling, registration, tap routing
    data/                   typed reads, commands, auth session handling
    ui/                     components and design tokens
supabase/
  migrations/               constraints, RLS, transactions, scheduled jobs
  functions/                push worker and authenticated command adapters
```

Keep screen state local. Use persisted server records for shared state. Clear account-specific caches and subscriptions on sign-out. Keep Bible assets independent of the active account.

## Review map

- [M1 tasks](TASKS-M1.md), [M2 tasks](TASKS-M2.md) and [M3 tasks](TASKS-M3.md) map to the [board](../../work/BOARD.md). Follow the [current gate rules](../../AGENTS.md#4-workflow-and-gates) under D036.
- [Data model](DATA_MODEL.md) maps fields, indexes and future ownership. [Security](SECURITY.md) defines access per table.
- [Streaks](STREAKS.md) defines completion, day boundaries, grace and examples. [Notifications](NOTIFICATIONS.md) defines timing and retries.
- D028–D035 are **Approved** for the MVP. Revisit them with the Owner if the experience falls short of the product vision. No church functionality, own-Bible flow, app locking, licensed translations or payments ship in M1–M3.
