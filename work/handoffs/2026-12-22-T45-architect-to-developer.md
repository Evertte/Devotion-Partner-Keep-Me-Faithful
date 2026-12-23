# T45 · Word welcome and Bible reading

**AWAITING_APPROVAL** · To Development for T46, by the Owner’s request.

Use the earlier [meadow sheep](../../docs/design/refresh/word-motion/meadow/Morning%20meadow.png), the meadow layout and silent typewriting. The Owner deferred further character work. This handoff covers the Word flow only.

## Route through the existing reader

1. Today already opens `/reader` with a dated Recommended passage or a Manual passage picker. Keep local KJV and WEB, chapter browsing, passage and translation selection, offline reading, and preserved scroll position. Recommended resolves the calendar day in the saved zone. [Reader](../../app/src/app/reader.tsx) · [Today](../../app/src/features/settings/Today.tsx)
2. For a **new eligible timed devotion** after passage data and session setup resolve, show the Word welcome as a distinct presentation. Keep ordinary browsing available. Display “I am excited you are about to start your devotion with the Lord today. Thank you for the leap of faith” one character at a time, then “Take a deep breath.” and Start. With reduced motion present the text and action immediately. Screen readers should receive whole phrases. Opening the screen, waiting and leaving earn no reading time. [Owner design](../../docs/design/refresh/word-motion/meadow/index.html)
3. Route Start through the existing Entry with the selected passage, edition and setup. Preserve the approved optional phone-silencing suggestion and its suppression setting. Once confirmed, use the existing idempotent session start and open the reader with the server’s passage, translation and target. Recommended remains 10 minutes under D029. Five minutes is an example of a Manual setting. [StartBlock and Devotion](../../app/src/features/session/Devotion.tsx) · [TimedReading](../../app/src/features/session/TimedReading.tsx)
4. Resume and pending-finish recovery bypass the greeting. Keep foreground-only counting, pause/return, online confirmation and existing streak/journal rules. Preserve browse and reconnect messages when offline. Reuse existing session data, access controls and bundled scripture. [Approved D008, D019, D029 and D030](../../docs/decisions/DECISIONS.md)

## Development and verification

T46 implements the welcome through the normal mobile entry points. Use the earlier sheep asset with existing app capabilities. Any additional major dependency remains an Owner decision. Character refinement, widgets and unrelated MVP tasks stay separate.

Exercise a fresh Recommended start; Manual with a different target and edition; back before Start; repeated taps; resume; offline browsing; and reduced motion. Run applicable app checks and include pictures of the actual frontend in the developer report. State how the pictures were captured and what still requires native or connected verification.

The next role should trace an eligible Today request through StartBlock and the existing optional suggestion before choosing the welcome state’s placement.
