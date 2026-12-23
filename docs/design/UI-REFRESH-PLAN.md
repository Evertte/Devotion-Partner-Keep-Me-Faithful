# Devotion Partner · Screen designs

[Open the visual overview](refresh/screens/index.html) · [View the overview image](refresh/screens/screen-overview.png)

The overview has one tile per feature. Each opens a separate page. Light and dark appearance carry between the prototype pages. The shared **4 days** indicator opens the streak calendar from The Word, Prayer and Reflection. The widget stays in its own gallery.

| Screen | Preview | Design |
|---|---|---|
| The Word | [Open](refresh/screens/word.html) · [Light](refresh/screens/word-light.png) · [Dark](refresh/screens/word-dark.png) | Illustrated opening, a bordered scripture reading area and WEB/KJV selection. The lamb keeps the reading area clear. |
| Prayer | [Open](refresh/screens/prayer.html) · [Light](refresh/screens/prayer-light.png) · [Dark](refresh/screens/prayer-dark.png) | Sunrise backdrop with a solid layer behind headings. Individual bordered prayer points provide quiet pauses. |
| Reflection | [Open](refresh/screens/reflection.html) · [Light](refresh/screens/reflection-light.png) · [Dark](refresh/screens/reflection-dark.png) | A journal layout with one question, a bordered writing field, Save and Skip. The preview shows the private journal state after completion. |
| Streak | [Open](refresh/screens/streak.html) · [Light](refresh/screens/streak-light.png) · [Dark](refresh/screens/streak-dark.png) | Current count and dedicated week/month calendar. A filled marker means complete, a dashed outline means missed and a ring marks today. |
| Home Screen widget | [Open](refresh/screens/widget.html) · [Light](refresh/screens/widget-light.png) · [Dark](refresh/screens/widget-dark.png) | Small and medium layouts with morning Scripture, midday Prayer and evening Reflection prompts. |

## Decisions for the next design pass

- **Streak across screens.** Try a compact, tappable indicator across the signed-in experience, starting with these devotion pages. Use the same confirmed streak value in every location. Keep the full calendar in its own view. Check whether the indicator should tuck away during timed reading and prayer or when using large text. The Home Screen widget shows an app-written prompt in this proposal.
- **Appearance.** Provide a labeled light/dark switch across screens. Default to System on first use and store any override for this installation. Include the System option in Settings.
- **Session and history.** Keep the existing daily timer and completion credit rules. Entry from Today and transitions within a session need designs for the running, paused, offline and completed states. The reflection prototype assumes a completed solo devotion. A sharing state needs a named chat and explicit confirmation as in M3. The calendar needs distinct first-use, empty, unavailable, past and upcoming states, plus a readable date list at large text.
- **Widget.** Preview all three prompt types and sizes. The native designs should use app-written prompts or Scripture references and open the appropriate app flow. Keep names, private writing, missed dates and invitation details off the Home Screen. The operating system controls when the display changes. [Apple WidgetKit](https://developer.apple.com/documentation/widgetkit/keeping-a-widget-up-to-date/) · [Android Glance](https://developer.android.com/develop/ui/compose/glance/glance-app-widget)

## Handoff order

1. Review the five separate feature screens and shared streak placement.
2. Finish navigation, all screen states, accessibility and both themes as one design package. Include screenshots of each page for sign-off.
3. After sign-off, implement the in-app designs and validate the widget on iOS and Android as a follow-up. Keep the M3 Quality gate and its existing rollout checks visible.

Chrome verified all six pages at 320, 375 and 430 CSS pixels with normal and doubled root text size. Theme selection carried across page links. Translation switching, sample reflection feedback, calendar navigation, and widget size and prompt selectors responded as designed. The pages use fictional progress and sample devotion content. Native layout, assistive technologies, widget refresh and deep links need device checks. [Artwork prompts and assets](refresh/artwork.md)
