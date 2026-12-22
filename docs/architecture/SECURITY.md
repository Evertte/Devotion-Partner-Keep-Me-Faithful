# Privacy and access rules

T01 · [Table definitions](DATA_MODEL.md) · [Owner decisions](../decisions/DECISIONS.md)

## Who can see what

A person sees their own calendar, settings, sessions and journal. Active partners and group members see display names, current streaks and eligible missed dates. They cannot inspect another person's settings, timer, email, plan history or journal. A group admin manages that group and its grace rule. Admin status alone gives no access to a pair conversation. Only current participants can read a room. D032 limits history to the current membership interval.

The server owns calendars, streaks, pairing, invitations, push routing and alerts. Users ask it to perform these actions under their signed-in identity. No client can set a completion, claim the admin role or choose arbitrary recipients for missed-day alerts.

## Policy contract

Enable RLS in the creating migration on **every app table**, including internal tables. Revoke default grants and deny anonymous access. The matrix lists **direct authenticated** SELECT, INSERT, UPDATE and DELETE permissions. A dash means deny, even for the owner. The last column specifies the only additional write or restricted read paths. No implied delete grant. Supabase Auth manages its own schema. Bundled scripture has no remote policies.

- **Self** means a non-null authenticated ID equals the indicated user or author. Enforce SELECT and UPDATE via `USING`, INSERT via `WITH CHECK`, and repeat UPDATE checks on the resulting row. Grant only named editable columns. Derive IDs, timestamps and role changes on the server.
- **Group** requires a current membership interval. **Pair** requires a live direct pair or an active group assignment with both pair and group membership. Draft participation grants only the caller's invitation details through a checked command.
- **Room** follows the chat's group or pair. **Visible message** requires Room and creation at or after the reader's latest join. Apply that test to the parent before fetching replies, reactions or cards. Reject references that cross audiences. Do not include quoted text from an inaccessible parent.
- **Friends** requires a current shared group or direct pair. A limited read function returns only display name, current streak and missed dates since that relationship began. Check the requested context, clip dates to full days in that interval and return no private day rows. Display names on visible messages come from a separate room-scoped lookup.
- **Publisher** means trusted catalog import. **Worker** means a restricted scheduled or delivery operation. **Command** means an authenticated server transaction that validates the caller and locks affected rows before writing. These paths cannot accept a caller-supplied acting user.

| Relation | SELECT | INSERT | UPDATE | DELETE | Additional authorized operations |
|---|---|---|---|---|---|
| `auth.users` | — | — | — | — | Auth handles registration, sign-in and identity changes. No direct app access. |
| `profiles` | Self | Self | Self, name and intent only | — | Friends and room lookups expose names only. |
| `plans` | Published starter | — | — | — | Publisher creates and updates catalog. |
| `plan_days` | Published parent | — | — | — | Publisher inserts and revises content before publication. Preserve referenced versions. |
| `devotion_settings` | Self | — | — | — | Save command creates or edits own settings, validates plan, zone and minutes. In M2 the caller can suppress their own silent suggestion. Other settings edits preserve that choice. Only the M3 solo prompt command records its display. The first save fixes the zone. |
| `sessions` | Self | — | — | — | Start, tick, pause, resume and finish commands change only the caller's active session. |
| `devotion_days` | Self | — | — | — | Worker and finish transaction open, credit and close dates. Friends receive missed dates only. |
| `streaks` | Self | — | — | — | Same transactions insert and recalculate totals. Friends receive current count only. |
| `reflections` | Author for private, visible card for shared | — | — | — | Author submits once for own completed session. Server checks chosen audience and creates a matching card or private entry. No later audience change. |
| `groups` | Group | — | — | — | Creator command sets admin. Only that admin edits group settings and initial pairing mode. |
| `group_members` | Group, current rows only | — | — | — | Create or redeem command starts membership. Ending membership revokes access and closes only affected assignments. |
| `pairs` | Pair | — | — | — | Direct redemption or checked matching command creates pairs. Activate after required confirmations. No scheduled reassignment. |
| `pair_members` | Pair | — | — | — | Same operations assign members. Manual command confirms only caller's own participation. |
| `invites` | — | — | — | — | Active group inviter or direct inviter requests a token. Service records digest, validates expiry and redemption, marks use or revocation. Never list codes. |
| `grace_rules` | Corresponding Group or direct Pair | — | — | — | Group admin sets rule. Either direct partner proposes, only the other can accept that exact pending version. Server closes superseded rules. |
| `chats` | Room | — | — | — | Created with matching group or pair. Immutable parent. |
| `messages` | Visible message | — | — | — | Room participant posts as self. Check reply visibility and card invariants. No message edits or deletes. |
| `reactions` | Visible message | Self on visible message | — | Self on visible message | Limit insert to own ID, message and allowed emoji. |
| `nudges` | Sender or recipient within live room | — | — | — | Sender command validates both people and records the nudge and delivery jobs. |
| `devices` | — | — | — | — | Authenticated registration binds own installation. Sign-out or worker disables it. Delivery worker alone reads tokens. |
| `notification_jobs` | — | — | — | — | Authorized nudge and close transactions enqueue. Worker reads, claims and updates delivery status. |

## Enforcement and checks

1. Keep membership helpers in an unexposed schema to avoid recursive RLS. Default to invoker rights. Where a command needs privileged access, isolate the minimal function, fix an empty search path, qualify object names, restrict execution and explicitly recheck identity and membership. No unrestricted owner views. See [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security) and [function privileges](https://supabase.com/docs/guides/database/functions).
2. Publish only the chat tables needed for authorized inserts. Subscribe to inserts and refresh visible reactions on reconnect or change. Avoid streaming deletes or privileged tables. Filters aid performance. RLS enforces visibility. On access loss leave the room, remove cached content and reject stale reads, subscriptions and writes. See [Postgres Changes limitations](https://supabase.com/docs/guides/realtime/postgres-changes).
3. Keep server secrets in server configuration and local values in ignored environment files. Use platform-protected session storage. Never log tokens, invite links, personal dates, chat text, scripture notes or reminder payloads. Rate-limit redemption attempts and nudges server-side. Only public starter content and scripture ship in the offline bundle. Keep user reflections separate. No public Storage bucket.
4. Test as anonymous, owner, unrelated user, group member, admin, assigned partner and former member. Try direct table writes, forged identities, cross-chat replies, draft access and reuse of expired invites. Verify denial after membership loss or an audience change, including a queued push and an already-open chat. Check that adding a group never exposes an existing journal entry. Run tests through real user sessions, since a privileged connection could mask policy failures.
