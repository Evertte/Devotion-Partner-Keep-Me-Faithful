# Decision Log

Only the **Owner** can mark a decision `Approved`. Agents add new items as `Proposed` using [templates/decision.md](../../templates/decision.md).

Statuses: `Proposed` · `Approved` · `Rejected` · `Superseded`

| ID | Date | Decision | Status | Decided by |
|---|---|---|---|---|
| D001 | 2026-12-21 | The app is a **daily Bible + prayer habit app** built on mutual accountability, **not** a meeting scheduler | Approved | Owner |
| D002 | 2026-12-21 | Name: **Devotion Partner: Keep Me Faithful** | Approved | Owner |
| D003 | 2026-12-21 | The **streak** is the main motivator | Approved | Owner |
| D004 | 2026-12-21 | Friends see a user's **streak and missed days** | Approved | Owner |
| D005 | 2026-12-21 | ~~Each user sets their own grace period before friends are alerted~~ (replaced by D018) | Superseded | Owner |
| D006 | 2026-12-21 | Friends can **nudge** (encouragement / reminder) | Approved | Owner |
| D007 | 2026-12-21 | Reflections are **optional**; they go to the **group chat** (group), **pair chat** (pair), or **personal journal** (alone) | Approved | Owner |
| D008 | 2026-12-21 | Scripture lives **in the app** so time can be measured; launch with **KJV + WEB** (public domain) (the "own Bible" option moved to after the MVP: see D019, D022) | Approved | Owner |
| D009 | 2026-12-21 | Users can **create groups**; the **creator is the admin**; a user can be in **several groups** | Approved | Owner |
| D010 | 2026-12-21 | Accountability **pairs**: automatic or manual; rotation deferred for the MVP by D035; trio for odd numbers | Approved | Owner |
| D011 | 2026-12-21 | **Churches** can create devotions and invite members (Phase 2); **church billing later** | Approved | Owner |
| D012 | 2026-12-21 | **App locking** during devotion is a future expansion | Approved | Owner |
| D013 | 2026-12-21 | Business model: **freemium**; accountability features never paywalled; **no billing in the MVP** | Approved | Owner |
| D014 | 2026-12-21 | Stack: **React Native (Expo, development builds) + Supabase** | Approved | Owner |
| D015 | 2026-12-21 | AI agent team run by **AGENTS.md**: Architect, Designer, Developer, Tester, Quality, Reporter; **model-agnostic** | Approved | Owner |
| D016 | 2026-12-21 | **Owner is the final authority**; work stops for approval at **every phase handoff** | Approved | Owner |
| D017 | 2026-12-21 | Version control: git + **private GitHub repo** | Approved | Owner |
| D018 | 2026-12-21 | **Grace period is set by the accountability unit, not the individual:** in a **group**, the **group leader (admin)** sets it for the group; in a **pair**, the **two partners agree** on it together | Approved | Owner |
| D019 | 2026-12-21 | **MVP reading = in-app Bible only** (KJV + WEB). The timer runs while the app is open and **pauses if the user leaves the app** | Approved | Owner |
| D020 | 2026-12-21 | Before each session, the app **suggests putting the phone on silent / Do Not Disturb** (a reminder only: apps can't switch it on themselves) | Approved | Owner |
| D021 | 2026-12-21 | **Onboarding recommends a partner or group first**, with "just me for now" as an option | Approved | Owner |
| D022 | 2026-12-21 | **After the MVP:** physical Bible (recommended) with a face-down focus timer, passage logging, a **typed verse check-in** (the user types the verse they studied; **no photo**); online Bible in an in-app browser; a "How will you read?" onboarding step | Approved | Owner |
| D023 | 2026-12-21 | GitHub repo: **https://github.com/Evertte/Devotion-Partner-Keep-Me-Faithful**, branch `main` (replaces the plan in D017 to create a new private repo) | Approved | Owner |
| D024 | 2026-12-21 | A **Release agent** commits and pushes to GitHub **only after the Owner approves** each gate; no force-pushes | Approved | Owner |
| D025 | 2026-12-21 | Grace-period edge cases: a user in **several groups/pairs** is judged by **each one's own grace period**; **solo users have no grace period** (no one to alert, they just see their own streak and missed days) | Approved | Owner |
| D026 | 2026-12-21 | **Progress and status are recorded** in `work/PROGRESS.md`: every agent logs start/finish/blocked/approved/pushed; the Reporter keeps the status box current; every gate gets a handoff and a report | Approved | Owner |
| D027 | 2026-12-21 | Several AI tools will be used: **all rules live only in AGENTS.md**; CLAUDE.md, GEMINI.md, `.github/copilot-instructions.md` and `.cursor/rules/agents.mdc` are **pointers only** | Approved | Owner |
| D028 | 2026-12-21 | Email/password, display name and saved onboarding choice in M1, live invitations in M3 | Approved | Owner |
| D029 | 2026-12-21 | Provide a fresh passage each calendar day from HelloAO, read offline in KJV or WEB, with an app-supplied reflection prompt, prayer points and a 10-minute target. | Approved | Owner |
| D030 | 2026-12-21 | Use the fixed setup zone, online validation and server finish date as recommended. | Approved | Owner |
| D031 | 2026-12-21 | Allow zero grace and alert once per context on missed day G + 1. Reset on completion or a new effective rule. | Approved | Owner |
| D032 | 2026-12-21 | Use one confirmed audience and limit shared history to the current membership interval. | Approved | Owner |
| D033 | 2026-12-21 | Use seven-day invitations and mutually confirmed manual assignments. D035 limits automatic matching to preserve existing pairs. | Approved | Owner |
| D034 | 2026-12-21 | Use local reminders, generic Expo social pushes and a one-time solo invitation after seven days. | Approved | Owner |
| D035 | 2026-12-21 | Both partners read and pray daily and encourage each other. Keep existing group pairs together and defer automatic rotation until after the MVP. | Approved | Owner |
| D036 | 2026-12-22 | **Automated Authority** decides gates in autonomous mode (APPROVE / CHANGES / REJECT / ESCALATE), checking work against the spec, approved decisions and Done checklists. **Always escalated to the Owner:** scope and new decisions, money and accounts, privacy and security rules, publishing. Release **auto-pushes** each approved gate. Owner controls via `work/CONTROL.md` and can override any verdict. Updates D016 and D024 | Approved | Owner |

| D037 | 2026-12-22 | Review a visual overview and distinct pages for The Word, Prayer, Reflection, Streak and the widget. Explore a shared compact streak indicator, appearance control and a dedicated week/month calendar. Evaluate native widgets as a second release. | Proposed | — |
| D038 | 2026-12-22 | Guided devotion journey: partner welcome, quiet prayer zone, Word and meditation, celebration, widget and road streak. Prayer before the Word; the greeting names the pair partner (group count in groups), in the app only; the widget shows today's verse, prayer point and the user's own count and ships with the journey. Logo: Joined hands. Mascot: two young friends walking hand in hand. | Approved | Owner |
| D039 | 2026-12-22 | Add Expo’s official expo-widgets (v58) for the Home Screen widget on iOS and Android, with an App Group on the Apple developer account. | Approved | Owner |
| D040 | 2026-12-22 | Friends art: keep only the 3D back view “Down the road”; drop the other 3D pictures; use the drawn Joined hands art everywhere else. | Approved | Owner |

## Details
Add longer write-ups below, one heading per decision ID, when a decision needs more than one line.

### D028 · Accounts and onboarding

- **Date:** 2026-12-21
- **Status:** Approved
- **Proposed by:** Architect
- **Decided by:** Owner

#### Question
Use email and password, a display name and a saved onboarding choice in M1, with immediate invitations connected in M3?

#### Options
1. Email and password with a display name keeps account setup small. It requires password handling through Auth.
2. An email sign-in link avoids passwords but depends on inbox access and app link routing.

#### Recommendation
Use Supabase email/password and only a display name for the profile. Ask D021 immediately after registration. Keep the choice pending until any required email verification succeeds, then persist it. M1 saves intent and M3 opens real invitations immediately in the finished flow.

#### Owner's decision
Approved on 2026-12-21. Use the recommended email/password, display name and onboarding flow.

### D029 · Recommended plan

- **Date:** 2026-12-21
- **Status:** Approved
- **Proposed by:** Architect
- **Decided by:** Owner

#### Question
Should a new passage appear every calendar day or after a completed reading? How many minutes should the app recommend?

#### Options
1. Advance one step per completed plan day. A missed day keeps the same passage and the last step wraps to the first.
2. A dated schedule keeps everyone aligned but skips material on missed days.

#### Recommendation
Bundle [HelloAO's curated references](https://bible.helloao.org/docs/reference/datasets/) with the MIT notice. Select by calendar date in the saved zone and resolve the passage using local KJV or WEB text. Include a reflection prompt and prayer points prepared for the app. This keeps the 10-minute Recommended reading available offline. D030 governs timed credit.

#### Owner's decision
Approved for the MVP on 2026-12-21. Provide a fresh passage each calendar day from HelloAO, read offline in KJV or WEB, with an app-supplied reflection prompt, prayer points and a 10-minute target.

### D030 · Daily credit and time zone

- **Date:** 2026-12-21
- **Status:** Approved
- **Proposed by:** Architect
- **Decided by:** Owner

#### Question
Use a fixed setup zone, first full day and online server confirmation on the finish date?

#### Options
1. Keep the setup zone and count confirmed foreground time only. This gives stable dates across travel but needs a connection for credit.
2. Follow travel and accept delayed offline finishes. This needs explicit rules for clock changes, conflicting devices and reversing alerts.

#### Recommendation
Use the setup zone for reminders and credit. Count setup day only if completed. Start misses the next day. Require online start and finish, pause credit during disconnection and award the server finish date. Keep Bible browsing offline.

#### Owner's decision
Approved for the MVP on 2026-12-21. Use the fixed setup zone, online validation and server finish date as recommended.

### D031 · Grace and alert frequency

- **Date:** 2026-12-21
- **Status:** Approved
- **Proposed by:** Architect
- **Decided by:** Owner

#### Question
Allow zero grace and send one alert on consecutive miss G + 1, restarting after completion or a new rule?

#### Options
1. One alert per run limits pressure. No reminder repeats during a long absence.
2. Repeat daily beyond grace. This gives more chances to reach out but can feel shaming.

#### Recommendation
Use one alert per context and run after G full missed days have passed. Start fresh on a rule change. Group assignments use group grace even when membership changes. Direct pairs wait for agreement. Send only to eligible partners at close, including both other trio members.

#### Owner's decision
Approved for the MVP on 2026-12-21. Allow zero grace and alert once per context on missed day G + 1. Reset on completion or a new effective rule.

### D032 · Reflection audience and history

- **Date:** 2026-12-21
- **Status:** Approved
- **Proposed by:** Architect
- **Decided by:** Owner

#### Question
Confirm one chat per reflection and restrict shared history to the current membership interval?

#### Options
1. Show the destination and require one choice among multiple rooms. New participants see content from their current join onward.
2. Sharing across all rooms or showing earlier history gives more context but exposes personal material more widely.

#### Recommendation
Use one named audience, private journal when alone and no automatic repost. Show friends the current streak and only missed dates from full days in that relationship. End room access when membership or assignment ends.

#### Owner's decision
Approved for the MVP on 2026-12-21. Use one confirmed audience and limit shared history to the current membership interval.

### D033 · Invites and pairing

**MVP update** — D035 supersedes the schedule and regrouping parts of the original recommendation below.

- **Date:** 2026-12-21
- **Status:** Approved
- **Proposed by:** Architect
- **Decided by:** Owner

#### Question
Allow member invites, automatic regrouping on roster changes and mutually confirmed manual rounds?

#### Options
1. Allow current members to invite and rebuild automatic assignments when the roster changes. This reduces waiting but can shorten a round.
2. Restrict invites to admins and wait for scheduled rotation. This is more controlled but can leave new members waiting.

#### Recommendation
Use reusable group invites and single-use direct links, expiring after seven days. Let admins choose automatic or manual pairing and rotation in the group zone. Use whole weeks (default one), monthly or never. Confirm complete manual rounds before replacing valid assignments. Leave a lone member unassigned.

#### Owner's decision
Approved for the MVP on 2026-12-21. Use seven-day invitations, automatic regrouping and mutually confirmed manual assignments as recommended.

### D034 · Reminder and push delivery

- **Date:** 2026-12-21
- **Status:** Approved
- **Proposed by:** Architect
- **Decided by:** Owner

#### Question
Use local daily reminders, Expo push for social alerts and one in-app solo invitation after seven days?

#### Options
1. Local reminders work without an active connection. Each installation must keep its schedule current.
2. Server push for all reminders centralizes scheduling but depends on connectivity and registered devices.

#### Recommendation
Schedule locally on each configured device. Queue generic social pushes through Expo after server checks. Show the solo invitation once on the first eligible visit after seven days.

#### Owner's decision
Approved for the MVP on 2026-12-21. Use local reminders, generic Expo social pushes and a one-time solo invitation after seven days.

### D035 · Mutual accountability and stable partners

- **Date:** 2026-12-21
- **Status:** Approved
- **Proposed by:** Owner
- **Decided by:** Owner

#### Question
How should partners support each other, and should groups automatically switch partners during the MVP?

#### Options
1. Keep partners together to build a consistent relationship.
2. Periodically change partners to introduce members to more people.

#### Recommendation
Keep the original pair together. Both partners read Scripture and pray daily, each on their own schedule. Either person can encourage the other. Each keeps an individual streak.

#### Owner's decision
Approved on 2026-12-21. Postpone automatic rotation within groups until after the MVP. Preserve initial automatic or manual matching and the single trio for odd group sizes. Membership changes affect only the assignments that need to change. Direct pairs, grace periods and the daily reading schedule are unchanged.

For MVP scope this overrides the rotation portions of D010 and D033, [product spec §6](../product/PRODUCT_SPEC.md) and the [M3 roadmap row](../product/ROADMAP.md). The proposed seven-day Psalms readings are a separate design choice.


### D037 · UI refresh and Home Screen widgets

#### Question

Which release should carry the refreshed interface and which content can appear on the Home Screen?

#### Options

1. Ship the in-app refresh first and add small and medium native widgets in a follow-up.
2. Develop and release the in-app changes and widgets together.

#### Recommendation

Finish the M3 Quality gate while the design is in review. Ship the in-app work first and validate native widgets separately. Give each feature a separate screen. Use a compact streak indicator across the devotion screens. Show Scripture references and app-written prompts on the opt-in widget. Keep personal content in the app. [Preview and design plan](../design/UI-REFRESH-PLAN.md)

#### Owner’s decision

Pending.

### D038 · Guided devotion journey

#### Question

Should the daily devotion become one guided journey (partner welcome → quiet prayer → Word and meditation → celebration → widget update), with a contribution-style calendar?

#### Options

1. Adopt the journey as designed in the [landing page](../design/refresh/journey/index.html).
2. Adopt the visuals but keep the current order (Word, then prayer) and today’s calendar.

#### Recommendation

Option 1. Pray first, then read. The greeting names the pair partner, or the group count, in the app only. The calendar shades by parts finished in the user’s own view. Friends see only showed up or missed. Ship the in-app journey before the widget, per D037.

#### Owner’s decision

Partly decided on 2026-12-22. The Owner chose: the **road** (option B) for the streak view, the celebration screen's count and week circles kept as the quick daily view, logo **2 · Joined hands**, and a new mascot of **two young friends walking down a road hand in hand**, rendered in 3D, replacing the sheep. On review of the first renders the Owner refined this to **one young woman and one young man, one white and one Black**. On the same day the Owner accepted the remaining three recommendations: **prayer before the Word**; the greeting names the **pair partner**, or “Kwame and 3 others” in a group, in the app only and never in notifications or widgets; the **widget** shows today’s verse, the prayer point and the user’s own count. The Owner asked that the widget **ships with the journey**, not in a later release. This settles the widget timing raised in D037.

### D039 · Home Screen widget package

#### Question

Which package builds the Home Screen widget approved in D038?

#### Options

1. Expo’s official `expo-widgets` (SDK 58, iOS and Android, layouts in `@expo/ui`, data pushed with `updateSnapshot`).
2. `@bacons/apple-targets` with Swift, plus `react-native-android-widget`.

#### Recommendation

Option 1. It matches the Expo version, reuses `@expo/ui` and needs no Swift. It requires a development build and the App Group `group.com.evertte.devotionpartner` on the Apple developer account when signing.

#### Owner’s decision

Approved on 2026-12-22: add expo-widgets.

### D040 · Friends art: one 3D picture, drawn art elsewhere

#### Question

Which of the 3D pictures of the two friends (D038) goes into the app?

#### Options

1. Another round of 3D work on the back view.
2. Use the back view as it is.
3. Drop the 3D pictures and keep the drawn Joined hands art.

#### Recommendation

Option 1 (another round, back view only).

#### Owner’s decision

Decided on 2026-12-22, in the Owner’s words: “use only the down the road 3d drop the rest and lets use the drawn”.

How the team applied it (the team’s reading, for the Owner to correct):

- `Down the road.png` is the only 3D picture kept. `Square.png`, `Walking together.png` and the early test renders were deleted.
- The welcome screen shows a square crop of “Down the road”.
- The celebration circle and the road marker, where the 3D picture would be too small to read, show the drawn Joined hands logo.
- The widget keeps its drawn mark.

