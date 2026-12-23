# T48 · Designer → Developer (T49–T52)

- **Status** AWAITING_APPROVAL
- **Plan** [TASKS-M4.md](../../docs/architecture/TASKS-M4.md) · [Architect handoff](2026-12-22-T47-architect-to-designer.md)

## What's ready
- Screen specs with every state: [SCREENS.md · M4 Guided journey](../../docs/design/SCREENS.md#m4--guided-journey) (Welcome, Prayer zone, Word and meditation, Celebration, Road streak, Widget).
- Final copy: [VOICE.md · M4](../../docs/design/VOICE.md#m4--guided-journey).
- Motion reference: [landing page](../../docs/design/refresh/journey/index.html).
- Assets in `docs/design/refresh/journey/assets/` for the Developer to copy into the app: `logo.png` (Joined hands, 1024 px, also the app icon), `road.png` and `road-dark.png` (780×1080), `road.json` (step positions as fractions; use the first 7 for the last 7 days), `dawn.jpg` (prayer zone backdrop, CC0 sunrise), plus the SVG sources.

## Pending (no code impact)
`docs/design/refresh/journey/assets/friends.jpg` is a **placeholder** (sunrise without people). The 3D render of the two friends is still in progress. When it passes review, the Designer hands over the final picture with its own review, at the same file name and size class (portrait, at least 1100 px wide, subject in the upper middle). Code should use `resizeMode="cover"` and treat the image as decorative.

## Corrections made during design
- The celebration action is **“Cheer {partner} on”**. It sends the existing `encouragement` nudge. The server only accepts `encouragement` and `reminder`, and M4 makes no server changes, so there is no thank-you message kind.

## Checks
Copy follows VOICE (loving, never shaming). Gold and Night contrast pairs are listed in SCREENS. Reduce Motion, large text, dark mode and 375 pt width are specified for each screen.

## Round 2 · after the Authority's CHANGES ([verdict](../verdicts/2026-12-22-T48-verdict.md))
1. Assets moved out of `app/` into the design folder; `road.ts` deleted (the Developer turns `road.json` into code).
2. Contrast corrected: 7.69:1 and 16.02:1. Gold is a fill only; gold-toned text colors are specified for light and dark.
3. Widget "no snapshot yet / signed out" state added; sign-out clears the snapshot.
4. Celebration: pair-ended state, "1 day faithful" and "1 other" added.
5. Dark mode and 375 pt behavior added for Welcome, Celebration and Road, with `road-dark.png`.
6. The pair-first greeting rule and the circle crop focus point are stated.

The Owner approved T48 on 2026-12-22.

## Open items
- **Friends render:** gets its own review and hand-off before it replaces the placeholder (tracked on the board under T48).
- **Landing page** still shows the sheep; swap in the friends after that review.
- **Owner setup:** App Group `group.com.evertte.devotionpartner` and development-build signing.
- "Mornings in a row" follows the approved landing page; the Authority suggests "days in a row" for evening readers. Left for the Owner.
