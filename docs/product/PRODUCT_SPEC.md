# Product Spec: Devotion Partner: Keep Me Faithful

> Source of truth for **what** we build. Changes require the Owner's approval (see [DECISIONS.md](../decisions/DECISIONS.md)).

## 1. Vision
Help Christians **read the Bible and pray every day**. The **streak** is the main motivation, and **friends are the source of accountability**: you hold your friend accountable, and your friend holds you. It is **not** a meeting scheduler.

Individuals can use the app alone, but it is built mainly for **pairs and groups**.

**Name:** Devotion Partner: Keep Me Faithful
**Platforms:** iOS and Android

## 2. Daily devotion settings
- The user sets a **daily time** (used for their reminder).
- The user chooses **how many minutes** to spend, **or** chooses **Recommended**, and the app gives a plan to follow (scripture reading, reflection, prayer points).
- Settings can be changed at any time.

## 3. Bible
- Everything happens **inside the app**, so the app can measure the time spent.
- Launch translations: **KJV** and **WEB** (World English Bible), both public domain, bundled for offline reading.
- **"Own Bible" option:** the user reads from their own Bible while the in-app timer runs; the day still counts.
- Later: licensed translations (NIV, NKJV, ESV, NLT) through publisher licensing or API.Bible.

## 4. Devotion session
- Reading screen (plan passage or free reading) + **timer** for the chosen minutes.
- When the session is finished, the day is marked **complete**.
- **Optional reflection** at the end. Where it goes:
  - In a **group** → the **group chat**
  - In a **pair** → the **pair chat**
  - **Alone** → their **personal journal**

## 5. Streaks and accountability
- A **streak** counts consecutive days with a completed devotion.
- Friends (partners and group members) can see a user's **streak and missed days**.
- **Each user sets their own grace period:** the number of missed days before their friends are alerted.
- Friends can **nudge**: send an encouragement or a reminder.
- Tone is always **loving, never shaming**.

## 6. Groups and accountability pairs
- Any user can **create a group** and invite people (code / link). **The creator is the admin.**
- A user **can be in several groups**.
- Members are paired as **accountability partners**:
  - **Automatically** by the app, or **manually** by the members
  - **Rotation:** weekly by default, or an interval the group sets (e.g. 2 weeks, monthly, never)
  - Odd number of members → one **trio**
- A partner receives missed-day alerts after the grace period; the whole group sees everyone's streak.

## 7. Chat
- **Group chats** and **pair chats**.
- Reflections appear as **reflection cards** (name, passage, reflection), with replies and reactions (🙏 ❤️ 🔥).

## 8. Churches (Phase 2)
- A **church account** (name, logo, leaders).
- Church leaders **create their own devotions/plans** (passages, reflection, prayer points, schedule).
- The church **invites members** by code, link or QR.
- Members follow church devotions, and form groups and pairs inside the church (cells, youth, choir…).
- Roles: **church admin**, **leaders**, **members**.
- Admin dashboard: active members, average streaks, plan progress. Individual missed days stay private to partners and groups.
- **Billing for churches comes later**; church features are free at launch.

## 9. Later features
- **App locking during devotion time** (iOS Screen Time API with the Family Controls entitlement; Android Accessibility / usage access). Users can always override. Possibly premium.
- Licensed Bible translations
- Premium subscription and church billing

## 10. Business model (not in the MVP)
- **Freemium.** Accountability features are **never paywalled**: streaks, reminders, friends, groups, missed days, nudges, chat, reflections, KJV + WEB, starter plans.
- **Premium** (~$2.99/month or ~$24.99/year): full plan library, streak freeze, extra translations, insights and history, app locking.
- **Church plans:** the church pays, members use the app free.
- Optional **"Support the mission"** donation.
- Payments through RevenueCat.

## 11. Tech stack (approved)
React Native (Expo, development builds) · Supabase (Auth, Postgres + RLS, Realtime, Storage, Edge Functions) · push notifications.
