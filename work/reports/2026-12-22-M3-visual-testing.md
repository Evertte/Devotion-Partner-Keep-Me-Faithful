# M3 visual testing

The released React Native components rendered in Chrome at four settings. All 64 screen and layout combinations passed checks for horizontal overflow, reachable controls and at least 48 CSS pixels per control dimension. Identical group names with different join times displayed separate labels. Selecting a chat on completion showed the destination on the confirmation button and kept Skip available.

| Width in CSS pixels | Theme | Text size | Screen checks |
|---:|---|---:|---:|
| 320 | Light | 100% | 16 |
| 375 | Dark | 200% | 16 |
| 430 | Light | 200% | 16 |
| 430 | Dark | 100% | 16 |

The web previews use fictional data and simulated text scaling. The images include content below the first scroll position. VoiceOver, TalkBack, native font settings, native sharing and real keyboard behavior remain open.

| 320 px · Conversation | 375 px · Two groups with the same name and 200% text |
|---|---|
| ![Conversation with vertically stacked reaction controls](screens/m3-testing/320-light-1-conversation.png) | ![Same-named group links differentiated by join times](screens/m3-testing/375-dark-2-duplicates.png) |

| 375 px · Grace proposal and 200% text | 430 px · Selected reflection destination and 200% text |
|---|---|
| ![Direct partner’s pending two-day grace proposal in dark mode](screens/m3-testing/375-dark-2-grace.png) | ![Named group on reflection confirmation with Skip visible](screens/m3-testing/430-light-2-selected.png) |

[Development screenshots](2026-12-22-M3-frontend.md)
