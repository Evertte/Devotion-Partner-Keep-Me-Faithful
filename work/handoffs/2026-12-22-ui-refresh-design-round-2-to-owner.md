# UI refresh · Separate feature designs

- **Status** AWAITING_APPROVAL
- **Date** 2026-12-22

The Owner requested a visual overview with one designed page per feature. The revised prototype gives The Word, Prayer, Reflection, Streak and the Home Screen widget separate locations. A compact personal streak indicator appears across the three devotion pages and opens the full calendar.

- [Visual overview with five links](../../docs/design/refresh/screens/index.html)
- [Presentation image](../../docs/design/refresh/screens/screen-overview.png)
- [Screen links, states and handoff order](../../docs/design/UI-REFRESH-PLAN.md)
- [Proposed decision D037](../../docs/decisions/DECISIONS.md#d037--ui-refresh-and-home-screen-widgets)

Review the separate layouts and streak placement. Confirm the design direction before a Developer handoff. The earlier one-page concept remains available as the first design pass. Screens use sample content and progress. Native state coverage and device verification remain open.

### Word welcome motion study

[Watch the 12-second Word welcome](../../docs/design/refresh/word-motion/word-welcome.mp4). The sheep waves and moves its mouth as the Owner’s greeting types out. The button brightens when the greeting finishes. A simulated tap then opens Psalm 25 and starts a sample five-minute countdown.

For daily variety, the design recommendation is to select a reviewed greeting by local date and keep it consistent throughout that day. For reduced motion, show the full greeting and enable Ready immediately. Both are proposals for Owner review. This silent film animates the existing sheep artwork in 2D. Native interactions and an animated 3D character remain outside this study.

### Blender revision of the Word welcome

**AWAITING_APPROVAL** for the Owner’s visual review. [Watch the silent walkthrough](../../docs/design/refresh/word-motion/blender/Word%20welcome.mp4), [try the Start button](../../docs/design/refresh/word-motion/blender/index.html), or [open the editable Blender scene](../../docs/design/refresh/word-motion/blender/Word%20welcome.blend).

The sheep rises from a crouch, smiles and moves its mouth while the greeting types. Its forelegs cross over its chest, then small pink hearts float from both eyes. “Take a deep breath.” types out after the greeting. Start opens Psalm 25 and begins the countdown. The walkthrough demonstrates five minutes. The local prototype accepts a whole number of minutes via the minutes query parameter to represent a reader’s configured duration. Reduced Motion presents a still pose and makes Start available immediately.

The Blender scene contains the character geometry, materials, camera, lights and keyframes. The greeting, breath cue and Start control are live interface elements in the browser prototype. A native integration will need the approved session-start flow and the reader’s saved duration. This revision is for visual review before that work.

### Word welcome in the morning meadow

**AWAITING_APPROVAL** for the Owner’s review of the character, background and mobile layout.

- [Character and scenery](../../docs/design/refresh/word-motion/meadow/Morning%20meadow.png) and [editable Blender scene](../../docs/design/refresh/word-motion/meadow/Morning%20meadow.blend)
- [Mobile walkthrough](../../docs/design/refresh/word-motion/meadow/Word%20welcome.mp4) and [interactive welcome](../../docs/design/refresh/word-motion/meadow/index.html)
- [Greeting picture](../../docs/design/refresh/word-motion/meadow/Welcome.png) and [Start picture](../../docs/design/refresh/word-motion/meadow/Start.png)
- [Environment photograph and license](../../docs/design/refresh/word-motion/meadow/credits.md)

The close-up adds looped fleece, stitched fabric, a shaped mouth for the silent greeting and dimensional eyes. The sheep crosses its arms in a field of grass and wildflowers. A photographed sunrise lights the character and supplies the background. The greeting appears in a bordered speech card below the artwork. “Take a deep breath.” precedes Start, which opens Psalm 25 and begins the chosen countdown.

The full scene has an editable camera, materials, geometry and animation. The mobile preview uses a silent movie and live interface text. Reduced Motion shows the still and enables Start immediately. Review the result on a phone before authorizing native integration. On-device performance and connection to the app’s saved session duration remain development work.

### Current character review · open-arm welcome

**AWAITING_APPROVAL.** The Owner liked the layout, meadow and typewriting and requested a new upright sheep. This revision replaces the earlier hug. Both forelegs open outward toward the reader and stay open while the sheep nods and smiles.

- [New character portrait](../../docs/design/refresh/word-motion/meadow/Welcome%20sheep.png) and [editable character scene](../../docs/design/refresh/word-motion/meadow/Welcome%20sheep.blend)
- [Silent walkthrough](../../docs/design/refresh/word-motion/meadow/Welcome%20walkthrough.mp4) and [interactive Word screen](../../docs/design/refresh/word-motion/meadow/index.html)
- [Greeting picture](../../docs/design/refresh/word-motion/meadow/Greeting%20screen.png) and [Start picture](../../docs/design/refresh/word-motion/meadow/Start%20screen.png)

The new model has a tapered muzzle, a sculpted fleece crown, long cupped ears, articulated brows and eyelids, an upright torso, split hooves and independently animated forelegs. The forest-green waistcoat and ochre neckerchief distinguish the chest and shoulders so the outward gesture reads at phone size. The foreground and packed sunrise environment are the same meadow. This is a character and motion proposal for Owner review before development.
