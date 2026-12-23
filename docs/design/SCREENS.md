# M1–M3 screen specifications

[Routes](FLOWS.md) · [Components and spacing](TOKENS.md) · [Content](VOICE.md)

Use the words in the wireframes and quoted states verbatim. Brackets mark actions, parentheses mark single choices and braces mark live values. The examples use English. Format date, time, number and zone names locally. A line break in a sketch is a wrapping opportunity. Each section scrolls vertically and keeps its primary action reachable above the keyboard. Native dialogs use system wording.

**Shared behavior.** Place Back first where drawn. Label it “Back to {previous screen}”. On entry announce the title, then follow the displayed order. A progress label replaces its action during a request. Keep focus, prevent repeat submissions and announce the outcome. On failure preserve drafts and associate each inline message with the relevant control. Move focus to the first invalid field. For network failures use “You’re offline. Reconnect to save your changes.” with “Try again” on writes. Never hide an existing passage during recovery.

## 01 · Account

**Purpose.** Register, sign in or open Scripture on this phone.

**Reached from** Launch without a session, 03 or sign-out. **Leads to** 02 on registration, first incomplete step or 06 on sign-in, 08 for offline reading.

```text
   Devotion Partner
   Keep Me Faithful

Make time for Scripture and prayer.

Display name
[                           ]
Email
[                           ]
Password
[                           ]
[ Create account             ]
[ I already have an account  ]
[ Read the Bible offline     ]
```

**Components.** Page, nameplate with a small sunrise over an open book, Field, Action and Link. The sunrise is decorative.

**Copy and states.** Empty fields have visible labels. In sign-in mode replace the invitation with “Welcome back”, omit the name, use “Sign in” and “Create an account” as the mode switch. Keep the offline link available in either mode.

- Restore with “Opening Devotion Partner…” and no previous personal data. On restore failure show “We couldn’t open your account.” with “Try again”, “Sign in” and “Read the Bible offline”.
- Validation messages are “Enter a display name.”, “Enter a valid email address.” and “Enter your password.” For a rejected new password show “Choose a stronger password.” and the configured, localized password requirements. Never invent a length.
- Loading uses “Creating account…” or “Signing in…”. Success replaces this screen. For invalid credentials use “Check your email and password and try again.” For unconfirmed email go to 03. Registration failure uses “We couldn’t create your account. Try again or sign in.” Offline uses “Connect to create an account or sign in. You can still read the Bible.”
- On switching modes retain only email. After sign-out announce “Signed out.” and clear every field.

**Accessibility.** Read the nameplate as the full product name once. Use name, email and secure password input roles with appropriate autofill. Stack links, allow multiline labels and scroll the focused field into view.

## 02 · Accountability choice

**Purpose.** Show that both partners build the same daily habit and encourage one another. Leave room to begin alone.

**Reached from** Registration or incomplete setup. **Leads to** 03 if needed, then 05 after the choice is saved.

```text
Who will keep you faithful?

( ) A partner
    Recommended
    You and a friend each read the
    Bible and pray every day. You
    encourage each other to keep going.

( ) A group
    Each member reads the Bible and
    prays daily. You encourage one
    another. Create a group or join
    with a code.

( ) Just me for now
    Begin reading and praying daily
    at your own pace.

[ Continue ]
```

**Components.** Page, Choice group, Notice and Action.

**Copy and states.** No initial selection. If Continue is tapped without one, show “Choose how you’d like to begin.” In M1 show a Notice immediately below the chosen row. For partner use “Invitations aren’t available in this build. You can still set up your devotion.” For group use “Groups aren’t available in this build. You can still set up your devotion.” Solo needs no notice. Replace these development messages with real routes in M3.

On Continue, use “Saving your choice…” only for an authenticated write. If verification is required retain the choice for 03. If saving fails, keep the choice visible with “We couldn’t save your choice.” and “Try again”. Success opens 05 without implying anyone has been contacted.

**Accessibility.** One radio group with question as label. Read each row's name, recommendation if present, description and selected state together. Announce a new notice once. Wrap descriptions below the name. Allow the last row and Continue to scroll into reach.

## 03 · Email confirmation

**Purpose.** Help a person finish registration when email confirmation is required.

**Reached from** 02 or an unconfirmed sign-in. **Leads to** Authenticated setup or 01.

```text
Check your email

Open the confirmation link we sent
to {email}. Then return here.

[ I’ve confirmed my email ]
[ Back to sign in         ]
```

**Components.** Page, Notice, Action and Link.

**Copy and states.** If email is missing replace the body with “Open your confirmation email, then return here.” On return or a check, show “Checking your account…”. With a verified session resume setup. If there is no session, open 01 with “Sign in to finish setting up.” For a still-unconfirmed session use “We’re still waiting for confirmation. Check your inbox and spam folder.” If checking fails, use “We couldn’t check your account.” and “Try again”. Changing accounts clears the pending choice.

**Accessibility.** Read the email separately, wrap it anywhere and avoid truncation. Focus the title, body, confirmation action and return link in order. Announce the check result without rereading the address.

## 04 · Profile

**Purpose.** Set or edit the name shown to partners and sign out.

**Reached from** 05 or a signed-in account missing its profile. **Leads to** 05, 02 for missing intent, or 01.

```text
[ Back ]
Profile

Display name
[ {name}                    ]
Partners and group members will
see this name.

[ Save name ]
[ Sign out  ]
```

**Components.** Page, Field, Action and Link.

**Copy and states.** Show “Loading profile…” until the existing profile is known. On load failure use “We couldn’t load your profile.” and “Try again”. If missing, show an empty field, omit Back on first setup and require “Enter a display name.” for blank or whitespace-only input. On save use “Saving name…” then announce “Name saved.” at the destination. On failure use “We couldn’t save your name.” with “Try again”. Sign out uses “Signing out…” and clears the account view. If local sign-out fails show “We couldn’t sign you out. Try again.” Never report success while personal data remains visible.

**Accessibility.** The name field owns its explanatory text. Let the field scroll horizontally for editing. Keep action labels multiline and separate Sign out from Save name by 24 points.

## 05 · Daily devotion

**Purpose.** Set or edit one time, one fixed zone and one reading goal.

**Reached from** 02–04 or 06. **Leads to** 04, 06 and its 07 status, or 09 for a preview.

```text
[ Back ]                  [ Profile ]
Daily devotion

Daily reminder
[ Choose a time ]
{zone}
Your reminder and daily reading
follow this time zone when you travel.

How would you like to read?
( ) Choose my minutes
( ) Recommended
    10 minutes for Scripture and prayer

{selected option details}

We’ll ask to send a daily reminder.
[ Save settings ]
```

**Components.** Page, Link, native time picker, Choice group, Field, Reading, Notice and Action.

**Copy and states.**

- First setup omits Back. Existing settings show the saved time and selected option. The native picker confirms or cancels a draft. Replace “Choose a time” with “{time}” on selection. At first save show the detected setup zone, then always the saved zone. On time-zone failure use “We couldn’t find your time zone. Check your device settings.” with “Try again”.
- For manual reading insert “Minutes” and a numeric field. For Recommended insert the [daily preview](VOICE.md) with “Today’s reading”, “{reference}”, the translation choices from 08, “{passage text}”, “Reflect”, “{prompt}”, “Pray”, two prayer points and “Open passage”. If neither edition has been chosen, show “Choose a translation to preview the passage.” in place of the text. Present the full preview before allowing Save. Open passage uses 09. Back returns to the draft. Never display both option panels at once.
- Loading states are “Loading settings…” and “Opening today’s reading…”. Use “We couldn’t load your settings.” and “Try again” on a failed read. For missing content use “Recommended is unavailable. You can choose your own minutes.” with “Try again”. Preserve a previously saved plan until explicitly replaced. Prevent saving an unavailable option.
- Validate with “Choose a reminder time.”, “Choose how you’d like to read.” and “Enter a whole number of minutes greater than zero.” Show the permission sentence only when the system can ask. On save use “Saving settings…” then “Settings saved.” at 06. For a failed save use “We couldn’t save these settings. Please try again.” Keep the old schedule. For a changed catalog use “Today’s reading has changed. Review it before saving.” Refresh and require a new Save tap.

**Accessibility.** Announce the time with zone and the radio state with each label. After selection insert details immediately below the group. Announce “Minutes field available.” or “Today’s reading available.” Move through the panel in order and leave the keyboard dismissible. Wrap the zone and stack Profile below Back if needed.

## 06 · Today

**Purpose.** Open the chosen daily practice or browse the Bible.

**Reached from** Login, reminder, setup or saved edits. **Leads to** 05, 08, 09 and reminder recovery in 07.

```text
Today                   [ Settings ]
{date}

{reference}
Recommended · 10 minutes
[ Read today’s passage ]
[ Choose a passage     ]

{reminder status}
```

**Components.** Page, Link, Reading, Action and Notice.

**Copy and states.** For manual minutes replace the reference and duration with “Free reading” and “{n} minutes” (“1 minute” for one). Use “Choose a passage” as the only reading action. If a plan cannot resolve, show “Today’s reading is unavailable.” with “Try again” and “Choose a passage”. If settings are absent, go to 05. While loading use “Opening today’s reading…”. Show “You’re offline. You can still read and pray.” when appropriate, with the same local actions. M1 never claims credit or displays a timer. Once M2 introduces timed sessions add “Connect to the internet to count time toward your streak.” on offline views. Successful open leads to the chosen reading. A changed day updates the heading, date and reference together.

**Accessibility.** Announce Today, date, Settings, reading summary, actions and reminder status. Use semantic dates and full book names, with Settings on its own line at larger sizes.

## 07 · Reminder status

**Purpose.** Confirm what this device can deliver without blocking access to Scripture.

**Reached from** A settings save or reconciliation on 06. **Leads to** 05, system settings or the reading actions still present on 06. This is an inline section, never a second permission dialog.

```text
Daily reminder
{time} · {zone}
{status}
[ {recovery action if needed} ]
```

**Components.** Notice, Link and the native notification permission prompt. Use the [reminder copy](VOICE.md) for local delivery.

| State | Copy | Response |
|---|---|---|
| No saved time | “Choose a time for your daily reminder.” | “Choose a time” opens 05 |
| Permission undetermined after save | “Allow notifications for a daily reminder on this device.” | Request the system prompt once in context. If dismissed without a decision, offer “Allow notifications” for another user-initiated attempt. |
| Scheduling | “Setting your reminder…” | Keep the reading actions available. |
| Scheduled | “Next reminder · {date} at {time}” | “Edit time” opens 05 with the current time in view. |
| Denied or revoked | “Notifications are off. Your reading is still here.” | “Open settings” opens device settings. |
| Device settings unavailable | “Open your device settings and allow notifications for Devotion Partner.” | Keep the explanation visible until foreground checks succeed. |
| Schedule or replacement failed | “Your time is saved. We couldn’t set the reminder on this device.” | “Try again” reconciles the schedule without duplicating a save. |

**Accessibility.** Use one polite announcement per changed outcome. Move focus to the status heading on return from a permission dialog. Announce the complete next occurrence, including the zone. Keep the recovery action on its own line.

## 08 · Choose a passage

**Purpose.** Find a local chapter in either bundled translation or choose an edition for a known reference.

**Reached from** 01, 06 or 09. **Leads to** 09 or prior screen on Back.

```text
[ Back ]
Choose a passage

Translation
( ) King James Version (KJV)
( ) World English Bible (WEB)

Book
[ {book}             ]

Chapter
[ {chapter}          ]

[ Open chapter ]
```

**Components.** Page, Choice, Link, Action and Notice. Book and chapter are single-choice scrolling lists. Label the lists “Choose a book” and “Choose a chapter”. A tap commits that field and returns focus to its button. Back dismisses the list without changing the selection.

**Copy and states.**

- Start with “Choose a book” and “Choose a chapter” in empty fields. Show books in the selected edition's manifest order and chapters in numerical order. Selecting a different book clears the chapter. If the edition changes, keep a valid reference. Block opening until all fields are filled, with “Choose a translation.”, “Choose a book.” or “Choose a chapter.” at the missing step.
- For a plan reference without a selected edition, use “Choose a translation”, show “{reference}” instead of the book and chapter controls and use “Open passage”. For a translation change from 09 retain the reference and use “Apply translation”. Preselect the active edition when known. Changing a choice in the inline preview in 05 checks the same reference without leaving 05.
- Load with “Opening {translation}…”. For empty or unreadable data use “We couldn’t open {translation} on this device.”, “Try again” and the other edition choice. If a range or verse is missing use “{reference} isn’t available in {translation}. Your passage hasn’t changed.” Keep the previous edition and position. Do not fill gaps with another translation. On success open the requested reading, even in airplane mode.

**Accessibility.** Focus translation, book, chapter and opening action after the heading. Pronounce full edition names. Announce the selected row and list position. Use a single column of full-height chapter buttons at large text. Avoid horizontal swipes as the only way to change books.

## 09 · Bible reader

**Purpose.** Read the selected Scripture comfortably. For a daily passage, continue into the reflection and prayer points in the same view.

**Reached from** 05, 06 or 08. **Leads to** 08 for a selection or Back to the original caller.

```text
[ Back ]            [ {edition code} ]
{reference}
[ Choose a passage ]

{verse number} {exact text}
{verse number} {exact text}

Reflect
{prompt}

Pray
• {point one}
• {point two}
```

**Components.** Page, Reading, Link and Notice.

**Copy and states.** A plan shows the passage range and the [matching prompt and prayer points](VOICE.md). Free reading shows the whole chapter and omits Reflect and Pray. Only free chapters have “Previous chapter” and “Next chapter” controls above and below the text. Move in manifest order, including across book boundaries, without wrapping. Omit a direction with no destination. Opening a free chapter from a plan removes all plan-specific commentary. Back returns to the caller's saved form or Today.

- The edition button opens 08 with the visible verse or full plan range fixed. Return to that verse on success. “Choose a passage” reopens 08 with the current selection and allows a new chapter. Never attach a prompt to a different passage.
- Use “Opening {reference}…” while reading locally. For empty data use “We couldn’t find this passage on this device.” For a load error use “We couldn’t open {reference}.” Offer “Try again” and “Choose a passage”. Keep any existing passage and reading position until replacement succeeds. On translation mismatch use the 08 message. Successful reading needs no banner.
- “You’re offline. You can still read and pray.” is informational. All chapter, translation and text controls remain local. Place “Text size follows your device settings.” below the reading. Respect the device text size immediately on return. M1 offers no session controls.

**Accessibility.** Label the edition button “Change translation, {translation}”. Focus the heading on load, then chapter navigation, verse blocks and app-written material. Pronounce each verse number once before the text. Announce “{reference}, {translation}” on a change. Use scalable text, stack paired controls when needed and keep the reading position on reflow.

## M2 additions to 06, 08 and 09

Keep 07 and the M1 reading routes above. The following states take precedence for timed sessions.

**09 · Before starting.** Below the reference and edition, above the first verse, insert this block for an eligible chapter or plan opened from Today. Keep the picker, local text and reading controls available.

```text
Browsing · Timer off
{n} minutes for Scripture and prayer
[ Start devotion ]
```

- Use Detail and Action. Announce duration with the action, including “1 minute” when applicable. The passage must load successfully first. Start opens 10 or goes straight to the same start request if the suggestion is suppressed.
- On 01 and 05 reading paths, or a free chapter with Recommended selected, show only “Browsing · Timer off”. For the latter add “Open today’s passage from Today for your timed devotion.” A missing plan still offers 08. When signed in but offline, keep the offline messages in 06 and 09 and omit Start. After reconnecting, recheck eligibility. Never count browsing time.
- While checking for an unfinished devotion use “Checking your devotion…”. If unavailable, show “We couldn’t check your devotion.” and “Try again”. An existing session replaces Start with the 06 resume action. A pending finish takes priority over resume. Offer no competing timer.

## 10 · Before you begin

**Purpose.** Let the reader quiet their phone if they wish. **Reached from** 09 for a new start. **Leads to** 11 or Back to 09.

```text
[ Back ]
Before you begin
Would you like to silence your phone
before you begin?
You can turn on Do Not Disturb yourself.
[ Done ]
[ Don’t remind me ]
```

**Components and states.** Page, Action, Link and Notice. No input required. Done continues once. Don’t remind me saves suppression for this account and continues. Neither changes sound settings or daily reminders. Back before submitting changes nothing. Show “Saving your choice…” during suppression. On failure keep the choice with “We couldn’t save your choice.” and “Try again” or “Done” to continue once. Preserve suppression on future settings edits.

For either path, including a suppressed prompt on 09, show “Starting devotion…” then open 11. If disconnected use “Connect to start your timer.” For an uncertain outcome use “We couldn’t confirm the start.” Offer “Try again” for the same request and Back to browse. Resolve any unfinished session before a later start.

**Accessibility.** Focus the heading, then explanation and stacked actions. Announce progress once and prevent duplicate taps. Restore focus to Start on cancellation.

## 11 · Timed Bible reader

**Purpose.** Make space for reading and prayer under one timer. **Reached from** 09, 10 or Resume devotion on 06. **Leads to** 06 on Back or 12 on confirmation.

```text
[ Back ]
{reference} · {edition code}
Counting
3:00 left
5 minutes for Scripture and prayer
[ Pause ]

{verse number} {exact text}
Pray
Take a moment to talk with God
about what you’ve read.
```

**Components.** Page, Timer, Reading, Notice, Action and Link. Use 09’s text and scaling behavior. The edition and reference are the session’s saved values. For Recommended, replace the manual prayer invitation with the matching Reflect question and both Pray points from 09. No separate prayer timer or written response. Back pauses before returning to Today, where ordinary browsing and settings remain available.

| State | Copy and action |
|---|---|
| Opening or restoring | “Opening {reference}…” then “Resuming devotion…” on a return. If the server returns a different saved session, show “Continuing your earlier devotion.” If the dated reading changed before start, use “Today’s reading has changed.” Render the server reading before counting. |
| Missing or unreadable local text | Show the 09 failure and “Try again” for this edition and passage. Remain paused. Back opens 06 for separate browsing. |
| Active | Use the remaining time and original goal above. Time runs only in the active reader, including prayer. Show a single estimate between 15-second updates. |
| Pause or leave | Stop immediately on Pause, inactivity, lock or leaving the reader. Send elapsed time. Show “Paused” and “Resume devotion” on deliberate pause. Returning to the active reader after an interruption resumes automatically unless deliberately paused. |
| Lost connection or acknowledgement | “Paused” and “Reconnect to continue from your last confirmed time.” For a connected interruption use “We’ll continue from your last confirmed time.” Keep the passage readable and freeze at acknowledged progress. Recover server time and resume with a fresh baseline when active. On failure use “We couldn’t resume your devotion.” and “Try again”. |
| Target reached | Replace timer controls with “Confirming your devotion…”. Keep Scripture visible. A lost reply shows “We’re still waiting for confirmation.” and “Try again”. Back carries this state to 06. Retry checks the same session. If more time is needed show “{time} left” with “Resume devotion”. Only a confirmed finish opens 12. |

**Accessibility.** Label Back “Back to Today, pause devotion” while running. Read reference and full translation, Timer, action, verses and prayer in order. Announce pause, resume and confirmation once each. Leave the reading position and focus intact on timer updates. Stack time, goal and controls when space is tight.

## 06 · Today in M2

**Purpose.** Show personal progress and the next reading action. **Reached from** 01–05, a reminder or a return from 08–13. **Leads to** 05, 07–09, 11–13.

```text
Today                   [ Settings ]
{date}
Your streak
{n} days
{status}

{current devotion if any}
{M1 reading summary and actions}

[ My journal ]
{07 reminder status}

Missed days
{closed dates, newest first}
```

**Components.** Page, Streak, Notice, Action, Link and the 06 reading block above. Add “Open a passage to start your timer.” when a new start is available. Use the fixed zone shown in 07. Only show confirmed information for this account.

| State | Wording and behavior |
|---|---|
| Checking or unavailable | “Checking your streak…” then “We couldn’t load your streak.” and “Try again” on failure. For a separate date lookup use “Checking missed days…” or “We couldn’t load missed days.” and “Try again”. No inferred zero, empty list or missed day. Keep local reading available. |
| First day | Confirmed “0 days” and “Begin with a moment of Scripture and prayer.” Under Missed days use “No missed days.” only for a confirmed empty list. |
| Open day | Keep the current count (“1 day” for one). “Today’s devotion is open.” Show only closed missed dates with full year, one per line. |
| Return after a miss | “0 days” and “Welcome back. There’s time to begin again today.” Keep earlier missed dates below the actions. The next completion starts at one. |
| Unfinished | Insert “Paused · {time} left”, “{reference} · {edition code}” and “Resume devotion” above the ordinary reading links. Restore 11 without 10. Offline, offer “Reconnect to resume your devotion.” Keep 08 and 09 available. |
| Finish pending | Carry the 11 confirmation or retry notice above the reading links. Keep the last confirmed count distinct from this attempt. No reflection until confirmed. |
| Confirmed today | “Today’s devotion is complete.” Show the updated count and retain the reading routes. Another session today earns no extra day. A delayed reply for an earlier date never marks today complete. |

**Accessibility.** Read Today, date, Settings, streak with unit and status, current devotion, reading actions, My journal, reminder and missed dates. Name each retry for its section. Use text alongside any check. Stack settings and dates at large sizes. A refresh must preserve focus.

## 12 · Devotion complete

**Purpose.** Acknowledge the confirmed day and offer an optional private reflection. **Reached from** 11 or a recovered finish on 06. **Leads to** 06 or 13.

```text
Devotion complete
{finish date} · {zone}
{reference} · {edition code}
Your streak
1 day

Reflection (optional)
My journal · Only you can read this.
[                              ]
[                              ]
[ Save to journal ]
[ Skip ]
```

**Components and states.** Page, Streak, multiline Field, Action, Link and Notice. Show the current confirmed count using 06’s plural and loading rules. At a new seven-day streak add “Seven days of Scripture and prayer. Take a moment to give thanks.” For a separate finish on an already credited date use “This day already counts toward your streak.” No new celebration on retry.

- Start blank without keyboard focus. Skip or Back leaves for 06 without submitting a draft. For blank or whitespace-only Save use “Write a reflection or choose Skip.” Keep Skip available. Never require an entry for credit.
- On Save show “Saving to your journal…” and prevent repeat submissions. On confirmed failure show “We couldn’t save your reflection. Your devotion still counts.” Keep the text editable with “Try again” and “Skip”.
- After a lost reply show “We couldn’t confirm the save. Your devotion still counts.” Retry checks for an existing entry before sending again for that session. Keep the draft visible. Leaving with “Back to Today” makes no further request and cannot undo a received save.
- On success open 13 with “Saved to your journal.” If an entry already exists for this session use “Already in your journal.” and “My journal” in place of the form. Never duplicate or overwrite a saved entry.

**Accessibility.** Focus the title, then date, passage, count, label and audience. Associate the privacy line and any error with the field. Keep the text cursor visible, allow multiline input and place Save and Skip in scroll order above the keyboard. Announce save status without reading the draft aloud.

## 13 · My journal

**Purpose.** Read personal reflections. **Reached from** 06 or 12. **Leads to** 06.

```text
[ Back ]
My journal
Only you can read this.

{saved date}
{reference} · {edition code}
{reflection}
```

**Components and states.** Page, Link, Notice and journal entries. Show “Opening your journal…” while fetching. On failure show “We couldn’t open your journal.” and “Try again”. Offline use “Reconnect to open your journal.” with the same retry. Back stays available. On a confirmed empty result show “After a devotion, you can save a reflection here.” Otherwise render only this author’s entries, newest saved first, with original line breaks and no truncation. Show the 12 save result independently of a list refresh failure.

**Accessibility.** Label Back “Back to Today”. Follow the heading with the privacy line, save result if present and entries in display order. Give each entry a date and passage heading. Allow the entire body to wrap at large text. On return to 06 restore focus to My journal.

## M3 · Shared behavior and changes to 02, 03 and 06

The following sections replace M1 availability notices and the M2 assumption of a private destination for everyone. All new pages use Page, Group, Copy, Action, Link and Notice. Use the common states below unless a screen specifies its own wording. “Back” always names the opener for assistive technology. Return focus there, or to the nearest surviving heading. Stack all controls at large sizes. Keep Back and recovery available without needing a gesture.

| Event | Response |
|---|---|
| Initial load, return or reconnect | “Checking access…” before showing any protected content. Use “We couldn’t check access.” and “Try again” on error. Show empty wording only after a successful read. |
| Offline | “Reconnect to see your partners and groups.” and “Try again”. Hide unverified content and disable social writes. Preserve same-account form input in memory pending recheck. Leave Today and local reading usable. |
| Write | Block repeat taps. On a definite failure use “We couldn’t save that change.” and “Try again”. On a lost reply use “Checking what was saved…” then “We couldn’t confirm that change.” and “Check again”. Reconcile the original operation before another submission. Never claim failure, success or delivery on timeout. |
| Access ends | Clear the old roster, room, messages, composer, reply references and subscription immediately. Discard late responses. Return to refreshed 14 with “This space is no longer available.” An unsent **completion** draft follows 12 below. On sign-out or account switch clear everything personal, including drafts and links, before opening 01 or the next account. |

**02 and 03.** Keep the three choices and Continue. Remove both build notices. After verification use the [M3 routes](FLOWS.md). During first setup include “Continue to daily devotion” on 15–17 to reach 05 without requiring a connection to a friend. Keep “Read the Bible offline” during account recovery.

**06.** Add “Partners and groups” directly after the reading actions, before “My journal”. For an unfulfilled saved intent add “Invite a partner” or “Create or join a group” there. The eligible solo Notice reads “Faith grows better together. Invite a partner?” with “Invite a partner” and “Not now”. Announce once without moving focus away from reading. Either action ends the prompt. The permanent 14 link stays available.

## 14 · Partners and groups

**Purpose and routes.** From 06 switch between independent relationships, start an invitation or open 22. Group links open 18 and direct partner links open 21.

```text
[ Back ]
Partners and groups
[ Chats ]
Partners
[ Direct partner · Jo ]
Groups
[ Morning Prayer ]
[ Evening Prayer ]
[ Invite a partner ]
[ Create or join a group ]
[ Open an invitation ]
```

**Components and states.** Use section headings and one Link per confirmed relationship. During refresh use “Loading partners and groups…”. On failure show “We couldn’t load partners and groups.” and “Try again”. Empty sections read “No direct partners yet.” or “No groups yet.” If both are empty, lead with “Invite a friend to read and pray each day. You can encourage each other along the way.” Invitation actions open 15, 16 or 17 respectively. New memberships appear on a successful refresh.

**Accessibility.** Read each section and full link in order. Keep names on their own wrapping lines. Distinguish matching labels with the relevant context and, if still identical, the current join date and time. Bind actions to the actual relationship throughout.

## 15 · Invite a partner or group member

**Purpose and routes.** From 02–03, 06, 14 or 18 prepare an invitation. Open native sharing only on request. Return to the opener or continue setup.

```text
[ Back ]
Invite a partner
You’ll each see the other’s streak
and missed days. Your journals stay private.
[ Create invitation ]
```

**Components and states.** Use one Action. In a group use “Invite to {group}” and “Anyone with this invitation can join while it’s active. Share it with people you trust.” A current member can invite. For direct add “One friend can accept this link.” Both read “Valid for seven days.”

- “Creating invitation…” → “Invitation ready” with “Expires {date and time}”. Show the selectable “Group code” for a group. Both offer “Share link” and “Done”. Use [invitation copy](VOICE.md). Cancelling the share sheet leaves the same invitation available. Sharing never implies acceptance.
- “We couldn’t create an invitation.” → “Try again”. On share failure use “We couldn’t open sharing.” → “Share link”. If the original secret was lost, “We can’t show that invitation again.” → “Create invitation”. Never show an invite history or log a link. Clear the token when leaving.
- **Accessibility.** Focus the result heading before expiry and actions. Keep the entire code readable on demand, wrapping within its own row. Never announce it automatically.

## 16 · Create or join a group

**Purpose and routes.** From setup, 06 or 14 choose 17 or create a group. Success opens 18 with access to 15 and a way to continue setup.

```text
[ Back ]
Create or join a group
[ Join with a code ]
Create a group
Group name
[                         ]
Partners
( ) Automatic
( ) Manual
Grace period in days
[                         ]
[ Create group ]
```

**Components and states.** Blank Fields and a Choice group. Explain “You’ll be the admin. Members can see each other’s streaks and missed days.” Use “The app matches available members.” and “Members suggest matches and everyone involved confirms.” Both keep existing pairs. Repeat 20’s grace preview. Validate “Enter a group name.”, “Choose how partners are matched.” and 20’s number rule. “Creating group…” → “Group created.” on confirmed membership, group room and rule. On rejection, “We couldn’t create your group.” and “Try again”. Keep all inputs.

**Accessibility.** Read both options with descriptions and selection. Put the preview after the number without speaking every keystroke. Scroll the error and corrected field into view.

## 17 · Review an invitation

**Purpose and routes.** From a link, 14 or 16 explicitly join as the verified account. Return to setup, 18 for a group or 21 for a direct partner.

```text
[ Back ]
Open an invitation
Group code or invitation link
[                           ]
[ Review invitation ]
```

**Components and states.** Field with paste and no autocorrection. Empty uses “Enter a group code or invitation link.” Link entry skips typing. “Checking invitation…” → “Join this group?” or “Become partners?” with “Signed in as {own display name}”. For a group show “Group members can see one another’s streaks and missed days.” For a pair show “You can each see the other’s streak and missed days.” Both add “Your journal stays private.” Show “Join group” or “Accept invitation” and “Cancel”. Never preview a roster, chat or private profile. “Joining…” → “You joined the group.” or “You’re now partners.” only after acceptance.

- Use the returned outcome where available. “This invitation has expired.”, “This invitation has already been used.” or “This invitation was withdrawn.” Otherwise “This invitation isn’t available.” Add “Ask for a new invitation.” and “Enter another invitation”. No access on failure. A group code stays reusable until expiry or revocation.
- “You can’t accept your own partner invitation.” → “Back”. For confirmed existing membership show “You’re already in this group.” or “You’re already partners.” with “Open group” or “View partner”. A lost reply checks for the successful join before showing a used-link error. For temporary limits use “Please wait before trying again.” No automatic resubmission.
- **Accessibility.** Move focus from the field to the question or error, never straight to Accept. Stack Cancel below the action. Read neither raw link nor code in the result.

## 18 · Group

**Purpose and routes.** From 14, 16 or 17 see current members, progress and the assignment. Open 15, 19–21 or 23 in this group only.

```text
[ Back ]
{group}
[ Group chat ]
Your partners
{assigned names}
[ Partner chat ]
[ Matching · Automatic ]
[ Grace period · 1 day ]
[ Invite to {group} ]
Members
{own name} · You · Admin
Your streak · 2 days
{friend} · 1 day
[ View {friend} ]
```

**Components and states.** Group rows and Links. Apply “Admin” only to the creator and “You” only to self. Everyone sees current members’ counts, even during grace. Preserve 06 singulars. No sorting by performance. Only participants see their partner room. Direct relationships remain separate.

- “Loading group…” → confirmed roster. A lone creator sees “You’re the first member. Invite a friend when you’re ready.” For a trio use “You’re partners. Each of you can reach out to either friend.” While unassigned show “Waiting for a partner.” without a partner room. Replace the matching link with “Matching · Manual” as appropriate. Add “Review match” only for a participant with a live proposal. On failure use “We couldn’t load this group.” and “Try again”. A failed progress read uses “Streak unavailable.” with “Try again” for that person.
- Member exit uses “Leave group” → “Leave {group}? You’ll lose access to the group, its chats and your match here.” → “Leave group” or “Cancel”. “Leaving…” → 14, “You left the group.” On failure “We couldn’t confirm that you left.” and “Check again”. Keep the creator as active admin. Do not offer an exit that would leave the group without that admin. Recheck changes on return.
- **Accessibility.** Associate each count and View action with its name. Focus the exit question before either action. Stack partner names and room links. If a row disappears restore focus to “Members”.

## 19 · Matching

**Purpose and routes.** From 18 understand the group method, suggest a match or confirm one. Back returns to 18.

```text
[ Back ]
Matching · {group}
Automatic
Your partners
{names}
Existing partners stay together.
```

**Components and states.** Group, Choice, Notice. “Checking matches…” → current assignment or “Waiting for a partner.” On failure show “We couldn’t load matches.” and “Try again”. Explain “With an odd number of three or more, three people support each other as equal partners.” Automatic shows “The app matches available members.” No countdown, reshuffle or rotation.

- Only the admin sees “Pairing method” with the two 16 choices and “Save method” → “Saving…” → “Method saved.” Existing pairs persist. Other members see the effective method as text.
- Manual shows “Suggest a match” with eligible members for the caller’s match only. Select a member to propose a pair. For a trio, choose both other members in turn using the same roster controls. Use full names in each Choice, followed by “Propose match”. Check eligibility without displaying other members’ private assignments. An intact pair can only add a third. Without a choice use “Choose a match to suggest.” No choices → “No matches to suggest right now.” Submitting uses “Proposing…” → “Match proposed.” No general list of private assignments or proposals.
- For each affected participant, including the proposer, distinguish “Current partners” from “Proposed partners · {names}”. Explain “Everyone involved needs to agree. If your partners change, you’ll start a new chat.” Show “Confirm match” and “Back” until that person confirms. “Confirming…” → “You confirmed. Waiting for everyone to agree.” If already confirmed, omit Confirm. Never require a second confirmation from a person already recorded. Keep any valid current room until activation.
- Final confirmation → 18 with “Your match is ready.” A roster change invalidating a draft shows “The group changed. Check the current matches.” and “Refresh”. Clear the stale controls. Never infer consent from silence.
- **Accessibility.** Read method, active names, proposed names and consequence before confirmation. Allow every name to wrap. Announce the caller’s status once and move focus to the group heading on activation.

## 20 · Grace period

**Purpose and routes.** From 18 or 21 distinguish the effective rule from a proposed change. Back returns to the same relationship.

```text
[ Back ]
Grace period · {context}
Active · 1 day
After 2 missed days in a row,
partners can get one alert.
Grace period in days
[                        ]
[ Propose change ]
```

**Components and states.** Field, Notice and preview. “Checking grace period…” → “Active · {n} days” or for a direct pair “No agreement yet. Alerts wait until you both agree.” Failure uses “We couldn’t load the grace period.” and “Try again”. No solo screen. Explain “Grace changes when alerts go out. Your streak and missed dates still follow your daily devotion.”

- 16 and 20 use “Enter zero or a whole number of days above zero.” Reject blank, negative and fractional input. For zero preview “After 1 missed day, partners can get one alert.” Otherwise show the wireframe with the entered number plus one. Add “Only full days count. The count starts fresh after a devotion or a new rule.” No effect from editing alone.
- **Group.** “The admin sets this for everyone in {group}. Only assigned partners get alerts.” Include both other members for a trio. Members see the current rule only. The admin edits the active value with “Save grace period” → “Saving…” → “Grace period saved.” Refresh the effective rule. A group match links here and never proposes separate terms.
- **Direct.** Either partner can enter days → “Propose change” → “Proposing…” → “Proposed by {name} · {n} days” with its own preview. Before agreement, show the active rule or no-agreement line **above** any pending change. Proposer sees “Waiting for {partner}.” Only the other partner sees “Accept {n} days” → “Accepting…” → “You both agreed to {n} days.” Use “1 day” throughout for one. Label a replacement “Replace proposal”. Supersession or a stale acceptance → “The proposal changed. Review it again.” and “Refresh”. Require a fresh action on the exact current version.
- **Accessibility.** Give active and proposed rules separate headings. Announce the effective value after success. On conflicts focus the new summary. Keep previews and buttons in vertical order at larger sizes.

## 21 · Friend

**Purpose and routes.** From 14, 17, 18 or an authorized alert see one friend in the chosen relationship. Open 20, 23 or 24. Back returns to the opener or 06 after a tap.

```text
[ Back ]
{friend}
{context}
Current streak · {n} days
[ Send a nudge ]
[ Open chat ]
[ Grace period ]
Missed days
{full dates}
```

**Components and states.** Action, Links and date rows. “Checking progress…” → only current count and full closed missed dates in this relationship, newest first. Empty reads “No missed days here.” Error uses “We couldn’t load progress.” with “Try again”. Never show a guessed zero, open date, private calendar, reminder, reading activity or timer. Explain “Dates shown are from your time together here.” Group grace does not hide dates.

Use “Direct partner · {name}” for an independent relationship. In a group use the group name and “Group chat” for the group room. Only actual partners get an additional “Partner chat” for their assignment. Name the exact shared context before nudging. No self-nudge. Either person can initiate, including with no missed dates.

**Accessibility.** Read the friend and relationship together, then streak, actions and date heading. Speak full dates with year. Wrap every date and action. Restore focus to the originating action after returning.

## 22 · Chats

**Purpose and routes.** From 14 choose one live room → 23. Back returns to 14.

```text
[ Back ]
Chats
[ Group · Morning Prayer ]
[ Trio · Morning Prayer · Jo and Ben ]
[ Pair · Evening Prayer · Dee ]
[ Direct partner · Jo ]
```

**Components and states.** One Link per authorized room. Use these same labels throughout 12 and 21–24. Include the other participants’ names in partner labels. Keep 14’s disambiguation for matching names. Omit previews. “Loading chats…” → current list or “Your chats will appear here when you join a group or become partners.” and “Partners and groups”. On failure “We couldn’t load chats.” and “Try again”. Never list a draft, ended room or another pair’s chat, even for the admin.

**Accessibility.** Each link reads type, group if any and names as one complete label. Allow several lines and return to the selected row after Back.

## 23 · Conversation

**Purpose and routes.** From 12, 18, 21 or 22 read messages and reflection cards, reply or react. Return to opener, or Today after posting from 12.

```text
[ Back ]
{room}
[ Earlier messages ]
{author}
{message}
[ Reply ]
[ 🙏 Prayer ] [ ❤️ Heart ] [ 🔥 Fire ]

{author}
{passage}
{reflection}
[ Reply ]
[ 🙏 Prayer ] [ ❤️ Heart ] [ 🔥 Fire ]

Message
[                           ]
[ Send ]
```

**Components and states.** Chronological rows, non-live card Notice, reaction Links and multiline Field. Group room subtitle “Everyone currently in this group can see new messages.” Partner room “Only you and {other participants} can see new messages.” Only the name, passage and text belong on a reflection card. No private notes, timer details or other audiences.

- “Opening chat…” → “You can start the conversation here.” or most recent visible messages in time and ID order. On failure “We couldn’t open this chat.” and “Try again”. Page older content with “Loading earlier messages…” and retain position. On failure “We couldn’t load earlier messages.” with “Try again”. Replace the link with “Beginning of your chat” at the boundary. Never render a reply, quote, card or reaction from an inaccessible parent, including on rejoin.
- Reply to either row → “Replying to {author}” above the field with “Cancel reply”. Mark sent replies “Reply to {author}” by the referenced message or card. Recheck parent and room on send. If only the parent is unavailable remove its reference, show “This reply is no longer available.” and never silently send the draft as a new message.
- Empty or whitespace → “Write a message first.” Otherwise “Sending…” → clear on server confirmation and announce “Message sent.” On failure “We couldn’t send your message.”, “Try again” and retain the draft. Reconcile lost replies using the same request. Merge live inserts and paged refresh by ID. A retry never adds a second copy.
- Each reaction shows its count and “Selected” for the viewer’s own choice. Tap to add or remove only one’s own reaction. “Updating…” → “Reaction added.” or “Reaction removed.” Failure restores the confirmed state with “We couldn’t update your reaction.” and “Try again”. Refresh visible reactions after reconnect.
- On losing connection show “Reconnect to continue this chat.” with “Try again”. Revalidate identity, room and parent, then catch up and deduplicate before enabling writes. An ended assignment removes even an already open conversation. A new room opens only by fresh navigation. No chat or reaction push.
- **Accessibility.** Read room, audience and each author before their text. Announce “New messages” once with a “Go to latest” link while reading earlier history. Do not read incoming text aloud automatically or steal focus. Name controls by action, author and row position. Each reaction speaks its word, count and selected state once. Focus the reply field after Reply, restore the initiating control on cancellation. Stack reactions and composer at larger sizes.

## 12 · Reflection destination in M3

**Purpose and routes.** Extend 12 after a confirmed devotion. Keep the date, streak, success and Skip behavior. Route a new reflection to 13 when alone or one confirmed chat in 23.

```text
Reflection (optional)
Choose one chat
( ) Group · Morning Prayer
( ) Trio · Morning Prayer · Jo and Ben
( ) Direct partner · Jo
{audience explanation}
[                           ]
[ Post to {room} ]
[ Skip ]
```

**Components and states.** Choice group, multiline Field, Notice and Action. No automatic keyboard, room selection among several, sharing or reposting.

- “Checking where you can save…” → only a confirmed empty set uses the private 12 form. One room → show its full name in place of choices. Multiple → no preselection. Before selection use “Choose one chat before posting.” and disable Post. Show “Your name, passage and reflection will appear in {room}.” and the audience wording from 23. The named Post action is the confirmation. Changing selection updates both labels together.
- On lookup error show “We couldn’t check your chats. Your devotion still counts.” with “Try again” and “Skip”. A saved private reflection always retains 12’s “Already in your journal.” path. No share action in 13.
- Blank uses 12’s validation. “Posting…” → “Reflection posted.” in 23 on confirmation. Keep one card per session. On definite failure “We couldn’t post your reflection. Your devotion still counts.” with “Try again” and “Skip”.
- If the selected audience or membership changed before commit, remove the old selection, refresh and show “Your audience changed. Your words are still here.” Offer “Choose a chat” and “Cancel”. Even for one remaining room, require a fresh choice and named confirmation. If now alone, offer only an explicit private “Save to journal” or “Cancel”. No automatic fallback. Cancel discards the unsent draft and returns to Today.
- Lost reply → “We couldn’t confirm the post. Your devotion still counts.” with “Check again” and “Back to Today”. Keep the draft visible to the same author. Lock selection and resubmission until reconciled. If already posted show “Already posted.”, with “Open chat” only on fresh authorization. No reference to an inaccessible room. Leaving never undoes a received write.
- **Accessibility.** Read each complete room label and selection state. Associate the audience line with the field. After a change focus the warning, then the refreshed choices. Allow the full Post label to wrap above Skip. Announce only the result, never the reflection.

## 24 · Send a nudge and open an alert

**Purpose and routes.** From 21 encourage one current friend. Return to 21 after sending or cancelling. Notification entry resolves identity before displaying anything personal.

```text
[ Back ]
Send a nudge
To {friend}
{room}
( ) Encouragement
    I’m cheering you on today.
( ) Reminder
    A quiet moment for Scripture
    and prayer when you’re ready.
[ Send to {friend} ]
[ Cancel ]
```

**Components and states.** Choice group, Action and Link. Use the originating shared room. If more than one room applies and none is specified, show “Choose a chat” and only authorized choices containing that friend. Add “Only {friend} receives this nudge.” No custom text. Empty submission uses “Choose encouragement or a reminder.” Cancel writes nothing. “Sending…” → “Nudge sent.” on confirmed recording, without claiming device delivery. A rate limit shows “Please wait before trying again.” Failure shows “We couldn’t send your nudge.” and “Try again”. Reuse the same request after a lost reply. Access loss follows the common rule.

- In 21 show authorized incoming nudges under “Encouragement” with “From {name} · {room}” and the matching sentence above. Hide the section if empty. “Checking encouragement…” → “We couldn’t load encouragement.” and “Try again” on failure. A partner alert opens 21 with “{name} could use some encouragement. Send a nudge?” A tap never sends automatically.
- Use [generic lock-screen copy](VOICE.md). Resolve a tap with “Checking access…” and no cached identity. If signed out, go through 01. For a recipient mismatch, an expired assignment, a resolved alert or an unreadable event open the current account’s own home without any personal preview. Never redirect to a replacement partner.
- Keep the permission prompt in 05/07. In 14 when denied, “Notifications are off. You can still see encouragement here in the app.” and “Open settings”. For a registration failure, “Partner notifications aren’t ready on this phone.” and “Try again”. On success remove the warning. Recheck on return. Device changes, permission loss or sign-out must stop the old routing. Preserve independent local reminder status.
- **Accessibility.** Read recipient and context before the choices, then both choice descriptions and the named action. Wrap all text. On a valid tap focus the relevant heading. Speak one status update without automatically announcing the sender or dates.

## M4 · Guided journey

[Plan](../architecture/TASKS-M4.md) · [Approved design](refresh/journey/index.html) · Copy in [VOICE.md](VOICE.md#m4--guided-journey)

Shared rules: Canvas and type tokens unchanged. Accent **Gold** `#E8A33D` is a **fill only** (lamp badge, signposts, the prayer action) with `#2A1C04` text on it (7.69:1). Gold is never text or a thin stroke on the light Canvas (2.03:1). Gold-toned text uses `#8A5A0B` on light (5.57:1 on Canvas) and `#F3C67A` on dark (10.83:1 on Canvas, 10.99:1 on Night). The prayer zone uses **Night** `#0E1C18` with `#F3F6EB` text (16.02:1) in both themes. **Dark mode:** cards use Surface `#1B2B26` with Ink; art keeps its own colors under a 20 % Night scrim. **375 pt:** one column with 20 pt insets (335 pt content); art is full width; cards and actions span the column; nothing scrolls sideways. Every timed motion has a Reduce Motion final state. Text animations announce the whole phrase once. Actions are ≥ 52 pt tall. At 200 % text the art shrinks to ≤ 35 % of the height and text wraps; nothing is clipped.

### Welcome
**Purpose:** greet the reader and name who is with them before a new timed devotion. **Reached from:** Read today's passage / Start devotion (new eligible session only). **Leads to:** silent suggestion → Prayer zone.
```
┌───────────────────────────┐
│ ‹ Today                   │
│  [ friends walking art ]  │  top 55 %
│ ┌───────────────────────┐ │
│ │ Good morning, Ama.     │ │  title, typed word by word
│ │ (K) Kwame is with you  │ │  partner card + lamp 12
│ │     today.             │ │
│ │ Take a deep breath.    │ │
│ │ [ Begin with prayer ]  │ │
│ └───────────────────────┘ │
└───────────────────────────┘
```
**States:** pair · group ("Kwame and 3 others are with you today.", or "Kwame and 1 other are with you today.") · both a pair and a group (name the pair partner first; the count is the other group members) · group · solo ("We’re glad you’re here.") · partner data loading (card space reserved, then fades in; never blocks Begin) · partner read failed (card omitted silently) · offline (card omitted) · Reduce Motion (all text and Begin at once). Greeting by local hour: Good morning (04–11), Good afternoon (12–16), Good evening (17–03). Uses the profile display name; no name → "Good morning." **Dark mode:** the card is Surface with Ink text, the partner chip is Wash and Begin is Leaf with On leaf text. **375 pt:** art takes the top 50 %; the card overlaps its lower edge by 16 pt; the partner line wraps to two lines before the lamp count moves below it.
**Accessibility:** focus order greeting → partner → breath → Begin. Art is decorative. Back returns to the reader with no session started.

### Prayer zone (timed)
**Purpose:** quiet the heart and pray first. **Reached from:** session start/resume. **Leads to:** Word.
Sequence: "Let’s step into a quiet place." (2.8 s, sunrise dims) → light grows "Breathe in…" (4 s) → "and breathe out." (4 s) → "God is here with you." (3 s) → "It’s time to talk to Him." → prayer card. The timer line ("8:52 left · Counting", Pause) stays at the top throughout. One-time note under the card: lock pauses time.
**States:** counting · paused (sequence holds; Resume) · offline/retry/uncertain (existing copy, sequence holds) · resume into prayer (skip straight to prayer card) · Reduce Motion (prayer card shown, no orb motion) · Manual (general prayer point).
**Actions:** "Amen, open the Word" (Gold). It changes the view only; the timer keeps counting.

### Word and meditation (timed)
Message card "Before you read · Read it slowly, twice. Let one line find you." (3.6 s or tap "Open the Word"), card expands into the existing reader with timer line, verses and edition. Below the passage, a Meditate card: one line quoted from the passage's first verse plus the plan's Reflect question (Manual: "What is one line you want to carry today?"). "Back to prayer" link returns to the prayer card. **States:** as the existing TimedReading, plus resume lands on Word if the user had opened it in this app run, else Prayer.

### Celebration
Shown once per confirmed finish (keyed by session id), before the existing reflection offer. Friends art in a circle hops twice; hearts burst; count rolls from the previous value to `current_days`; this week's 7 circles (Mon–Sun) fill today's. Pair partner exists → card "Kwame can see you showed up today." with "Cheer Kwame on" (sends the existing `encouragement` nudge, “I’m cheering you on today.”, to the pair partner in the pair chat) and "Continue". No pair partner → only Continue. Pair ended while the screen is open (`Room unavailable`) → remove Cheer and show "You’re no longer paired. Your day still counts." Count label: "1 day faithful" / "{n} days faithful". The circle crop centers on the friends' heads (focus point 50 % across, 30 % down the still). **Dark mode:** background Canvas dark with a Gold-to-transparent glow at 25 % behind the circle; count in `#F3C67A`; filled circles Leaf with On leaf checks; empty circles Surface with a Line edge. **375 pt:** circle 200 pt; week circles 36 pt with 6 pt gaps (294 pt, fits in 335). **States:** sending / sent ("Sent to Kwame.") / rate limited ("Please wait before trying again.") / failed (inline Clay, Try again) · Reduce Motion · large text (circles wrap to two rows).

### Road streak (Today)
Replaces the streak Notice. Header "Your road" + count "5 mornings in a row". Road art with the last ≤ 7 days as numbered steps, the friends beside today's step (or beside the last step if today is open), and the next signpost (7, 30, 100, then each 100). Line under: open day "Today’s step is waiting." · complete "Today’s step is done. See you tomorrow." · 0 after a miss "Start a new road today." · new user "Your road starts with today." The road is decorative; the count and line carry the meaning for screen readers. **Dark mode:** use `road-dark.png` (same geometry and step positions); step markers are `#9DE4BA` with `#102B20` numerals (light: Leaf with white); signposts stay Gold fill with `#2A1C04` text. **375 pt:** the road is 335 pt wide at its 13:18 ratio (464 pt tall); markers are 28 pt; at 200 % text the road shrinks to 240 pt tall and markers show without numerals. Offline/failed: existing copy.

### Widget
Small: "Pray" + prayer point + lamp count + date. Medium: date, "Today’s Word" + reference + first verse (≤ 120 characters, ellipsis), or before a finish "Your quiet time is ready" + reference. Manual: "Your quiet time is ready · Choose a passage in the app." Light/dark backgrounds Canvas/Surface. Tap → Today. Never names, reflections, missed days or partner data. **No snapshot yet / signed out:** both sizes show the logo and "Open Devotion Partner to begin." with no count, verse or date. **Signing out clears the snapshot** to this state, so one person's count never remains for the next.

### Friends art (D040)

Replaces the placeholder and the earlier crop notes above.

| Where | Art | Notes |
|---|---|---|
| Welcome, top picture | `friends.jpg`: a 1000 × 1000 crop of the 3D back view [Down the road.png](refresh/friends/Down%20the%20road.png) | Cover fit. Focus point 50 % across, 70 % down, so the two friends stay in view when the picture is short (large text). The dark-mode tint stays. |
| Celebration circle | Drawn Joined hands logo (`logo.png`) | Centered, cover fit. Gold ring, hop and dark-mode tint unchanged. |
| Road marker (44 pt) | Drawn Joined hands logo (`logo.png`) | Same circle and Surface edge as before. |
| Widget, signed out | Drawn mark (unchanged) | |

The source file is [refresh/journey/assets/friends.jpg](refresh/journey/assets/friends.jpg). Five clothing items in the 3D picture are CC-BY: the credit line in [refresh/friends/credits.md](refresh/friends/credits.md) must appear wherever the picture is published (for example the store listing or an About screen). The app has no place for it yet.

