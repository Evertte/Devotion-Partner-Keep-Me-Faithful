---
name: design-screen
description: How the Designer specifies user flows, screens, design tokens and voice so the Developer can build the interface exactly, with every state covered.
---

# Skill: Design a Screen

## Design principles for Devotion Partner
1. **Calm, not busy.** This is time with God. Lots of space, soft color, one clear action per screen.
2. **Loving accountability.** Missed days are shown with care ("Kwame could use some encouragement 🙏"), never with red alarms or shame.
3. **Celebrate faithfulness.** Streak milestones feel joyful.
4. **Scripture first.** Bible text is easy to read: a comfortable size, good line height, adjustable font size.
5. **Original look.** Don't copy another app's brand or layout.

## For each screen, write
```
### <Screen name>
**Purpose:** one sentence
**Reached from:** …   **Leads to:** …
**Wireframe:**
  ┌──────────────────────┐
  │  …ASCII layout…      │
  └──────────────────────┘
**Components:** list (reuse names from TOKENS.md / earlier screens)
**States:** empty · loading · error · success (and any others)
**Copy:** every visible string, in final wording
**Accessibility:** labels for icons, focus order, large-text behavior
```

## Steps
1. Write or update **FLOWS.md** for the journeys in this milestone.
2. Write or update **TOKENS.md** (colors with hex values and contrast checked, type scale, spacing, radius, light/dark).
3. Write each screen in **SCREENS.md** using the format above.
4. Write or update **VOICE.md** with real sample messages (reminder, nudge, missed-day alert, streak celebration, empty states).
5. Check against: small screens (375pt wide), large text, dark mode, one-handed use.
6. Finish with the [handoff](../handoff/SKILL.md) skill.
