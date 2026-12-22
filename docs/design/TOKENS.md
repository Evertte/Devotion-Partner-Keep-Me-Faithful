# M1–M3 visual system

[Screen specifications](SCREENS.md) · [Voice](VOICE.md)

Use a warm page, dark green ink, short lines and a generous left margin. A fine sunrise above two open pages is the only decorative mark on the entry screen. Inside the reader, let the reference, verse text and quiet margins carry the page. Avoid illustrations behind words.

## Color roles

Follow the device's current appearance, including a change while a screen is open. Use opaque fills at the stated values.

| Token | Light | Dark | Role |
|---|---|---|---|
| Canvas | `#FAF8F1` | `#121D1A` | Page and reader background |
| Surface | `#FFFFFF` | `#1B2B26` | Fields and unselected choices |
| Wash | `#E0EFE8` | `#233B32` | Chosen rows, prayer area and notices |
| Ink | `#192F28` | `#F3F6EB` | Titles, body, entered values and scripture |
| Quiet | `#486158` | `#C0CFC4` | Hints, verse numbers, labels and supporting copy |
| Leaf | `#17543F` | `#9DE4BA` | Actions, links, selection marks and focus outlines |
| On leaf | `#FFFFFF` | `#102B20` | Action text and icon on Leaf only |
| Line | `#677D70` | `#92AB9C` | Field outlines and unselected radio controls only |
| Clay | `#8A3F20` | `#FFC09B` | Validation messages and warning icons |

### Contrast checks

Ratios calculated from linearized sRGB relative luminance with (lighter + 0.05) / (darker + 0.05), rounded to two decimals. Each triplet is measured on Canvas / Surface / Wash. The single value on the last row uses Leaf as background.

| Foreground | Light | Dark |
|---|---|---|
| Ink | 13.37 / 14.20 / 11.96 | 15.78 / 13.51 / 11.01 |
| Quiet | 6.32 / 6.72 / 5.66 | 10.66 / 9.13 / 7.44 |
| Leaf | 8.32 / 8.84 / 7.44 | 11.71 / 10.03 / 8.17 |
| Line | 4.17 / 4.43 / 3.73 | 7.01 / 6.00 / 4.89 |
| Clay | 7.03 / 7.47 / 6.29 | 10.91 / 9.34 / 7.61 |
| On leaf | 8.84 | 10.26 |

All specified text pairs exceed 4.5:1. Line is for non-text boundaries, with a minimum of 3.73:1. Never reduce label opacity or rely on the difference between two background fills to convey state. Show the checkmark, radio dot, border or text message too.

## Type, grid and interaction

Use native platform fonts. Sizes below are logical points at normal scale, with Android text in scalable units. Scale type and line height together with the system setting and respect bold text. Allow additional leading if required by the font.

| Style | Face and weight | Size / line height | Typical use |
|---|---|---|---|
| Title | System serif regular | 30 / 38 | Page question or title |
| Reference | System serif regular | 24 / 32 | Passage heading |
| Reading | System serif regular | 20 / 32 | Scripture, adjustable with device text size |
| Body | System sans regular | 17 / 25 | Instructions and prayer points |
| Label | System sans semibold | 17 / 24 | Buttons, headings and radio labels |
| Detail | System sans regular | 15 / 22 | Hints, date and verse numbers |

- Spacing steps are 4, 8, 12, 16, 20, 24 and 32. Use 4 between a label and its hint, 8 between neighboring controls, 16 inside grouped content, 24 between sections and 32 before a closing action. Keep forms in one column, maximum width 560. Use 20 horizontal insets on phones, 16 at large text. Respect system safe areas.
- Corners are 12 for controls, 16 for a grouped surface, circular for the 20-point radio indicator. Stroke is 1.5 points, selected stroke 2. Keyboard focus adds a 3-point Leaf ring with 3 points of surrounding Canvas clearance. On a filled action the clearance separates ring and fill.
- Use simple 20-point line icons. Back uses a direction-aware chevron, selected uses a check, reminder uses a bell and caution uses an exclamation in a circle. Pair with visible text. Decorative icons are hidden from screen readers. Controls have a minimum 48 × 48 target, including any text link. Place adjacent targets at least 8 apart.
- No essential gesture, animation or timed notice. Use native navigation transitions, honor reduced motion and announce status changes once. Keep errors visible until resolved.

## Components

| Name | Build and behavior |
|---|---|
| Page | Safe scrolling column. Put the heading above its content, with at most two navigation actions. Use a bottom-aligned primary action where space permits. Keep it in the scroll flow when the keyboard or large text reduces height. |
| Field | Persistent label, Surface, Line edge, 12 padding, 52 minimum height. Show hint below and an inline Clay message on error. A password stays concealed. |
| Choice | Entire row is one radio target with title and description, 16 padding and 56 minimum height. Selected rows use Wash, a filled Leaf dot and Leaf edge. |
| Action | Full width, Leaf fill, On leaf label, 52 minimum height and 16 horizontal padding. On press add a short inset On leaf underline. Busy uses a progress label and blocks repeat taps. |
| Link | Leaf underlined text with a full target. Press adds Wash. When unavailable leave a readable explanation and expose disabled state. |
| Notice | Inline Wash panel, 16 padding, Ink text, Clay icon for warning. Actions follow below. Keep the reader reachable. |
| Reading | Flush left, ragged right. Keep each verse number inline with its text. Give each verse a separate accessibility stop. Separate the app-written prompt from the passage with 24 space and a heading. Put prayer points in Wash. |

## Layout checks for implementation

At 375 points wide, the standard column is 335. A padded Choice retains 271 for text after 32 padding, a 20 indicator and a 12 gap. Two equal chapter actions with an 8 gap each get 163.5 points before padding. Use a vertical stack if either label would wrap. There is no horizontal page scrolling.

At double text scale the 343-point column uses a 40/64 scripture style. Stack header actions, chapter links and labels. Place each radio indicator above its description if needed. A 60/76 title must wrap and push the body down. Never clip a button or cover the last prayer point. Keep the reference or first visible verse anchored on resizing. For one-handed use, keep reading actions near the bottom, give long chapters controls at both ends and provide Back through a labeled control as well as native navigation.

These are dimensional and contrast checks. Verify 375-point width, 200% text, the largest supported accessibility setting, screen-reader order, dark mode and keyboard clearance on development builds in T11–T12.

## M2 · Time and progress

Reuse both palettes unchanged. **Timer** uses Reference in Ink for time remaining, Label for “Counting” or “Paused” and Detail for the goal. Use tabular digits where supported. Group these as one readable value on Canvas. Place interruption and recovery text in a Notice below. No ticking live region, flashing digits or motion. Keep the status in flow when large text or a short screen would obscure the passage. Use a full-width Action for starting or resuming and a Link for pausing.

Use minutes and two-digit seconds, then “left”. For long values or increased type, wrap at unit boundaries as “{minutes} min” and “{seconds} sec left”. Announce full units, with singulars for one. Fit by growing vertically, never shrinking the text.

**Streak** uses Label above a Reference count on Wash with 16 padding. Pair a decorative Leaf check with text for completion. Use ordinary Ink text for missed dates and Quiet for the welcome. No warning color for a missed day. A **journal entry** uses Detail for the date, Label for the reference and Body for the full text. Place 24 between entries. Keep the privacy line visible above the multiline Field.

At 375 points, Action labels and Streak content have 303 points (335 − 32) or 311 at double scale (343 − 32). A full-column Field has 311 or 319 before borders. Give each component its own row. At 200% the 34/48 button label can use several lines. Stack Save, Skip and retry controls with 8 between targets and scroll them above the keyboard. Keep Date, goal, privacy line and long journal words wrappable. Preserve the 48-point Link and 52-point Action minimums in both themes. Verify actual wrapping and focus on both platforms in T26.

## M3 · Partners and shared spaces

Use the same light and dark roles and [app components](../../app/src/ui/components.tsx). Page contains Group sections. Copy in Label marks section headings, Body carries names and text, Quiet Detail carries context and dates. Action links stay underlined. Use plain text for “Admin”, “Waiting” and “Active”. A missed date uses Ink. A Notice can introduce a pending change. Reserve live announcements for short results, keeping personal content out of automatic speech.

At 375 points the Page leaves 335 for a single column, 343 at 200%. With the existing 2-point selected borders, Choice leaves 267 for text beside its dot (335 − 32 − 4 − 20 − 12) or 307 below it (343 − 32 − 4). A Field with 1.5-point edges leaves 308 or 316. Group names, codes and translated labels break within the column. Never shrink type or insert spaces into a copied code. Let the 34/48 large button label wrap. Keep primary actions after the fields and stack alternate routes beneath. Use the same 48 minimum target, 52 minimum filled action and 8 gap throughout.

For the roster use a vertical Group per person. Keep the display name in Label, the streak in Body and the link below. Use the same weight and spacing for each participant, including all three in a trio. In a grace editor, place the effective rule on Canvas before a pending Notice. Keep the new Field and action outside both blocks. Never use fill alone to distinguish a proposal from an agreement.

For chat, place the full room name above the stream. Keep messages left-aligned and put a reflection on a non-live Wash Notice with Label for name, Reference for passage and Body for text. It leaves 303 points at 375 width and 311 at 200%. Keep controls outside the card. At normal size three equal reaction targets with two 8 gaps get (335 − 16) ÷ 3 ≈ 106 points each. Use vertical rows whenever words or counts wrap and at large text. Use Leaf text, an underline and the word “Selected” for an active reaction. Emoji are decorative beside their text alternatives. Preserve the visible message on resize. Keep the reply label, multiline Field and full-width Send reachable above the keyboard, with no floating overlay.

### M3 walkthrough on each platform

1. At 375 points in light and dark mode, use two long matching group names and a long unbroken code. Read each full label and the exact code. Open an invitation, cancel native sharing and return to the same result. Confirm that Back and the primary action are reachable with one hand.
2. Set text to 200%, then the largest supported setting. Confirm a trio proposal, compare active and pending grace and post a multiline reflection with the keyboard open. Require a visible destination, no horizontal scrolling and a reachable Skip. Resize with a reply in progress and check the cursor and reading position.
3. With VoiceOver or TalkBack, follow the active rule before the proposed one. Navigate duplicate room labels, read a card, toggle each reaction and receive an insert while reading history. Check that focus stays put, status is spoken once and personal text is spoken only on request. Revoke access during a reply and check that Back cannot reveal the old room.
