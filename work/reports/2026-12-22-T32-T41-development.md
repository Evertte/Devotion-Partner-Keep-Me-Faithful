# M3 development · Owner review

**Owner approved M3 development on 2026-12-22.** The [second independent review](../verdicts/2026-12-22-T32-T41-verdict-round-2.md) passed. The approved M3 design is on main at `aa2e02a`.

[Review all 18 screenshots](2026-12-22-M3-frontend.md) · [Compare the four earlier screens](2026-12-22-frontend-baseline.md) · [Developer handoff](../handoffs/2026-12-22-T32-T41-developer-to-tester.md)

## What changed

Both partners can read and pray independently, see each other’s streaks and eligible missed dates, and send encouragement. Invitations support direct partners and groups. Existing partners stay together without scheduled rotation. The group admin sets group grace, and direct partners agree together. Only a confirmed chat receives a new shared reflection. Earlier journals stay private.

The screenshots below use app components rendered through React Native Web in Chrome at 375 pixels with fictional data.

| 18 · Three people in one group | 24 · Encouragement for one friend |
| --- | --- |
| ![Group roster, partner chat and grace period](screens/m3/group.png) | ![Selecting a private nudge before sending](screens/m3/nudge.png) |

## Tests and rework

- The Reviewer and Developer verified 20 app tests, 33 simulated screen checks and 43 database and worker results including parent tests. Type-checking, lint and iOS and Android bundle exports passed. Expo started locally.
- The [Tester](../handoffs/2026-12-22-T36-tester-to-developer.md) updated earlier setup and journal tests to follow the approved M3 flow. Visual review caught repeated matching instructions and uneven reaction wrapping. Both were corrected.
- The [first review](2026-12-22-T32-T41-development-round-1.md) found a nudge from an earlier membership could remain on screen after a friend rejoined. The fix clears old relationship data and ignores late replies. The reviewer reproduced the failure before the change and confirmed the fix afterward.

## Before rollout

M3’s independent testing and Quality gates remain ahead. Keep live Supabase permissions, Realtime, native layout and accessibility, invitation links, worker scheduling, push receipt and taps open. The delivery handler used Node and a substitute transport. No deployment or real messages were sent. A crash between provider acceptance and recording the ticket can still cause a duplicate generic push.

## Owner decision

The Owner authorized Release to push T32–T41 to GitHub. The Tester then starts T42–T43.
