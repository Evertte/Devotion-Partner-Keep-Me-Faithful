# M3 · Mutual accountability

T28 · [Board](../../work/BOARD.md) · [Product spec §§4–7 and 10](../product/PRODUCT_SPEC.md) · [Roadmap](../product/ROADMAP.md) · [Decisions](../decisions/DECISIONS.md)

A friend takes part in the same daily habit. Ama can pray at 06:00 and Jo can read at 20:00. Each sees their own goal, earns their own streak and can encourage the other. Their reminder times, settings, timer and journal stay private. D035 supersedes the rotation wording in the spec and roadmap. Keep existing pairs together.

## Work order

T28 follows T27. Each row targets at most half a day. One role hands its tasks over together. Under [D036](../../AGENTS.md#4-workflow-and-gates) the Authority decides routine gates in autonomous mode. Release pushes approved work before the next role starts. The [Owner’s switch](../../work/CONTROL.md) and all reserved decisions still apply.

| ID | Role | Task | Depends on | Done when |
|---|---|---|---|---|
| T29 | Designer | Map invitations and the accountability home | T28 | Extend onboarding 02–03 and Today for direct invite, group creation, joining by code or link, multiple groups, a returning account and the one-time solo invitation. Include offline, expired, used, revoked and retry states. A saved intent alone grants no access. |
| T30 | Designer | Design rosters, stable matching and grace | T29 | Specify creator and member views, a waiting member, manual proposals and confirmations, automatic pairs, an equal trio, membership changes, admin grace and direct proposals. Show which rule is effective and how both partners encourage one another. |
| T31 | Designer | Specify chat, reflection sharing and encouragement | T30 | Cover chat list, group and partner rooms, replies, reactions, private versus named reflection destination, changed audience, reconnect, nudges and alert taps. Include final copy, 375-point and large type states, both themes, focus and privacy checks. |
| T32 | Developer | Create groups and redeem invitations | T31 | Migrate groups, membership intervals, pairs, participants, invites, rules and rooms with keys, indexes and default-deny access. Atomically create the creator membership, rule and room. Issue and redeem group or direct invites with expiry, digest-only storage and concurrency checks. |
| T33 | Developer | Maintain stable pairs and consent | T32 | Serialize changes per roster. Keep intact assignments, designate a third in an odd group and require all affected members for manual activation. End access at exit and open a fresh room whenever participants change. Preserve unaffected rooms and skip scheduled rotation. |
| T34 | Developer | Connect grace rules and limited progress reads | T33 | Implement admin changes and versioned direct proposals with other-partner acceptance. Use the existing ledger. Return only the approved display name, count and eligible missed dates per live relationship. Verify isolation across contexts and rejoin. |
| T35 | Developer | Implement membership-scoped chat and cards | T34 | Apply the matrix to messages, replies, reactions and reflections. Enforce one confirmed destination and retry-safe card creation. Restrict replies and cards to the same authorized room. Preserve every private entry and prevent direct changes of audience. |
| T36 | Developer | Connect onboarding, links and membership screens | T35 | Open the requested path after verified signup and preserve setup and browsing. Handle existing intents, invitation code/link entry, acceptance, group creation, sharing an invite and switching contexts. Show the eligible solo invitation once. |
| T37 | Developer | Build the roster, assignments and grace controls | T36 | Connect the approved matching and consent flows. Show only permitted progress and distinguish the pending proposal from the active rule. Recheck access on return, handle roster changes and clear personal state at sign-out. |
| T38 | Developer | Connect room history, replies and reactions | T37 | Page by creation time and ID. Subscribe to authorized inserts, deduplicate, refresh missed changes and reactions on reconnect, and clear data on access loss. Include both chats and the allowed emoji set. |
| T39 | Developer | Route optional reflections from completion | T38 | Keep Skip and existing solo behavior. Name a single eligible room before posting. Require a choice among several. On access loss keep the draft for reselection or cancellation. Never convert a journal entry into a card. |
| T40 | Developer | Queue nudges and missed-day alerts | T39 | Migrate nudges, devices and notification jobs. Bind a device to its current owner. Record the nudge and jobs together. Derive grace eligibility from real intervals on every close including catch-up. Deduplicate per recipient, event and device. |
| T41 | Developer | Deliver encouragement and handle notification taps | T40 | Connect the two nudge choices, permissions, token changes, logout, generic Expo delivery, retry and receipt handling. Recheck the active audience before sending and after tapping. Keep local reminders independent. Verify locally with a substitute transport. Regenerate client types. |
| T42 | Tester | Verify relationships, history and private data | T41 | Test issuer, admin, direct pair, assigned pair, trio, unrelated and former users. Race joins, manual confirmations and exits. Attempt cross-room reads, writes, replies and reactions. Check shared cards, prior journal isolation, rejoin and sign-out. |
| T43 | Tester | Verify accountability and delivery end to end | T42 | Exercise all journeys below, concurrent contexts, rule changes, duplicate requests, catch-up, suppressed deliveries and reconnect. Repeat M1 and M2 regressions. Report actual live, simulated and skipped checks separately. Retest fixes. |
| T44 | Quality | Review the complete MVP accountability experience | T43 | Walk onboarding through two independent devotions, sharing, a missed day and encouragement. Check the admin, member, direct, trio and solo journeys against free access, privacy, kind copy, accessibility and stable matching. Record the MVP verdict and remaining rollout risks. |

## Implementation boundaries

Use [the system map](OVERVIEW.md), [table contracts](DATA_MODEL.md), [access matrix](SECURITY.md), [timing examples](STREAKS.md) and [delivery lifecycle](NOTIFICATIONS.md). Keep the first two milestones working for people without a partner. The current solo profile and settings are real data. Migrate additively and preserve existing session and journal IDs.

### Entry and trust

- Resolve the account before using an invitation. A link, code, open screen or locally stored choice grants no membership. New partner and group choices lead straight to the matching invitation or create/join path after verification. A person who continues alone can finish setup. On the first eligible visit at least seven days after a solo choice, check that they are still alone and mark the prompt shown after display.
- Use the existing app scheme for the link handler. Keep invite material out of logs, notification payloads, analytics and public lists. Return the original token only at issuance. Recheck the issuer, invite and current user under lock. A current member can invite. A reusable group code creates at most one active interval per person. Direct acceptance consumes the link once, creates a pair and its room together and prevents self-pairing or duplicate active pairs. Expiry is seven days for both.
- The creator is the active group admin under D009. Only the admin changes group settings or group grace. Keep that invariant on every membership transition. Membership in one group confers no rights in another. Only the affected participants see and confirm their own manual proposal through checked commands.

### Stable assignments and access

- Serialize matching and roster edits under the group lock. Check the roster again at confirmation. A stale draft cannot replace a live assignment. One member waits. Two form a pair. An odd roster of at least three has one trio once matching is complete. The third designation preserves the original two and grants the same participant rights.
- A changed audience starts a fresh room. Revoke the old room even for the two people who remain together. Preserve every unchanged assignment and room. The group room continues across roster edits. On rejoin, the new membership interval sets the history boundary. Discard expired subscriptions, queued results and open room content. A group admin cannot inspect another pair’s conversation.
- Use signed commands for membership, messages, reflections, nudges and progress. Derive the actor from authentication. Follow the matrix for direct reaction writes. Resolve visible display names through the room or relationship. Never grant group access to raw profile, calendar, settings or session rows. Limit friend dates to full missed days within the relevant active relationship.
- Preserve the M2 private journal route for someone with no eligible room. With eligible rooms, show exactly one named destination and confirm it before sending. Recheck it inside the write transaction. A changed audience cannot redirect an in-flight reflection. Store the card and its reflection together. Expose only name, passage and reflection to eligible readers. A retry after a lost reply cannot duplicate or move the card. Replies and 🙏, ❤️ or 🔥 reactions require a currently visible parent.

### Grace and delivery

The group admin sets the group rule. An independent pair uses a separate proposal accepted by the other partner. A pending rule leaves any existing rule in effect. Count only consecutive full, closed missed dates in the current membership and effective rule interval. An eligible completion resets the run. Grace never restores a broken streak. Solo users have no alert rule.

Use the M2 [grace calculation](../../supabase/migrations/20261222000500_grace.sql) as the behavior reference. Feed it authoritative calendar and relationship intervals. Both finish-time catch-up and the [scheduled close](../../supabase/migrations/20261222000200_calendar.sql) must enqueue the same unique event for the qualifying date. Select recipients assigned immediately before close, then confirm eligibility again before dispatch. A reassignment alone preserves group grace. Never send an old event to a replacement.

A nudge goes only to the chosen active participant. Deliver generic text with an opaque reference. No chat, name, streak or missed date belongs on the lock screen. On a tap, recheck the account and current access before showing a destination. Simulate provider tickets, failures and receipts locally. Do not deploy or configure external accounts during this run.

## Worked acceptance cases

| Exercise | Expected outcome |
|---|---|
| Ama invites Jo directly. Two accounts race to redeem the link. Retry the winning request and separately test an expired link. | One pair and room, no second membership. Neither a failed nor an expired redemption grants access. Each person can encourage the other. |
| A and B are partners. C joins, followed by D. E and F then join. Advance a month. | A and B stay together through the trio. At four, C and D pair. At six, E and F pair. Only changed audiences get new rooms. Time passing changes nothing. |
| Repeat in manual mode and let a participant leave before confirming. Rejoin later. | No partial activation or access through a stale proposal. Unaffected pairs keep their rooms. The returning member cannot fetch earlier group messages, cards, reactions or missed dates. |
| Ama has an agreed direct rule of zero and two groups with rules one and two. She misses Monday through Thursday. All intervals began before Monday. | Direct qualification at Tuesday 00:00, first group at Wednesday 00:00 and second group at Thursday 00:00 in Ama’s zone. A trio reaches both other members. No repeat on Thursday close. A Friday completion resets all runs. |
| Change grace from two to one at noon Tuesday. Separately replace a partner without changing the rule. | The new rule counts from Wednesday. Two full misses qualify at Friday 00:00. A partner change alone preserves the count. A delayed job for a departed person is cancelled. |
| Finish with two groups and a direct partner. Lose the chosen room mid-send. Retry a successful save after a lost reply. | No automatic fallback or broadcast. The draft survives the failed authorization check. The confirmed retry yields one card in one room. A pre-existing private journal entry stays private. |
| Replay a nudge, turn off notifications, switch accounts and tap an old notification. | No duplicate work for the same device and event. The new user sees no prior account content. Denial leaves the Bible, journal and ordinary in-app experience usable. |

## Evidence and rollout

Keep [M1 device checks](../testing/TEST_PLAN-M1.md#outstanding-manual-checks) and [M2 integration checks](../testing/TEST_PLAN-M2.md#outstanding-manual-checks) open. Add live two-account authorization, link opening, Realtime reconnect and actual push receipt and tap checks before rollout. The Owner deferred Supabase. Continue with isolated test identities and local services. Record any credentials, account setup or deployment needed later as an Owner action without storing values. Keep church tools, scheduled rotation, own-Bible modes and billing outside M3.
