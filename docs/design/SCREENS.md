# M1 screen specifications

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
