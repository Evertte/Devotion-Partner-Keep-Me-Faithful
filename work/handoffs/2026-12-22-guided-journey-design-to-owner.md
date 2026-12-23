# Guided devotion journey · Designer → Owner

- **Status** AWAITING_APPROVAL
- **Date** 2026-12-22
- **Decision** [D038](../../docs/decisions/DECISIONS.md#d038--guided-devotion-journey) (Proposed)

The Owner asked for a modern landing page with one focus per section, rich visuals and a guided animation from start to finish. [Open the landing page](../../docs/design/refresh/journey/index.html). Each section plays its moment on a phone and has a Replay button.

| Section | What it shows |
|---|---|
| Welcome | The fluffy meadow sheep (green scarf, heart eyes) rises and types “Good morning, Ama.” and “Kwame is with you today.” The partner card shows Kwame’s streak. “Take a deep breath.” Then Begin with prayer. |
| Quiet prayer zone | The sunrise dims to a dark room. A warm light breathes in and out for four seconds each. “God is here with you.” “It’s time to talk to Him.” The prayer point rises from below. |
| Word and meditation | A “Before you read” message card unfolds into Psalm 25:4–5 (WEB). The timer ring starts. A meditation card holds one line and one question. |
| Celebration | The sheep jumps twice with a burst of hearts and petals. The lamp count rolls from 4 to 5, today’s circle fills, and a thank-you to the partner is offered. |
| Widget | The card flips from “Your quiet time is ready” to today’s verse. The prayer widget fills in. A tap opens the reading. |
| Faithfulness calendar | Six months of daily squares in a contribution-style grid with streak stats. “My view” shades by how much of the devotion was finished. “What Kwame sees” shows only showed up or missed. |

The streak mark is an original oil lamp (Psalm 119:105), not another app’s mark. Missed days are quiet outlines, never red. Under Reduced Motion every phone shows its final state.

## Open questions for the Owner (D038)
1. Pray first, then read? The current timed session shows the reading first.
2. Which partner does the greeting name when there are several, or a group? The name appears in the app only, never in notifications or widgets.
3. Shade the calendar by the parts finished? That needs per-part records. Friends see only showed up or missed, as the spec already allows.
4. Should the widget carry today’s verse, prayer point and the user’s own count? This extends D037 (in-app first, widget later).

## Checks
Checked in Chrome at 1280 px and 500 px in light and dark. No sideways scroll. Names, streaks and dates are sample content. Native motion, haptics and device performance remain for development.

## Round 2 · Owner feedback
The Owner liked everything except the character and asked for the other sheep. The fluffy meadow sheep from [Morning meadow](../../docs/design/refresh/word-motion/meadow/Morning%20meadow.png) now appears in the hero, the welcome and the celebration. On wide screens the hero places the sheep on the right over the dawn meadow, clear of the headline.

## Round 3 · Owner decisions
- Streak: the road (option B). The celebration's count and week circles stay.
- Logo: 2 · Joined hands. Mascot: two young friends walking down a road hand in hand, realistic 3D (render in progress), replacing the sheep.
- Accepted: prayer before the Word; the greeting names the pair partner (group count in groups), in the app only; the widget shows today's verse, the prayer point and the user's own count.
- The widget ships with the journey, not later.

D038 is Approved. Remaining design work: swap the 3D friends into the hero, welcome and celebration once the render passes review.
