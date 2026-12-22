# Partner notification worker

The [delivery function](deliver-notifications/index.ts) handles only nudges and missed-day alerts. Local reminders remain on the phone. The [notification migration](../migrations/20261222001000_notifications.sql) owns job selection, eligibility, leases, retries and tap resolution.

## Server configuration for an approved rollout

No deployment, schedule or provider configuration is included. The Owner must authorize account setup, secrets and deployment before rollout.

| Server setting | Purpose |
|---|---|
| `SUPABASE_URL` | Hosted project's HTTPS origin under `supabase.co`. Only the two worker RPC paths use this destination. |
| `SUPABASE_SECRET_KEYS` | Supabase's server-provided JSON dictionary. Its `default` secret key authenticates the service role for the two worker RPCs. |
| `NOTIFICATION_SCHEDULER_SECRET` | Dedicated random value of at least 32 characters shared only by the scheduler and worker. Use separate values per environment. |
| `EXPO_ACCESS_TOKEN` | Server-side Expo access token when Expo push security is enabled. Sent only to the Expo push service. |

Keep secrets in the server secret store and scheduler vault. Never put values in app configuration, source, migration text or logs. See [Supabase environment variables](https://supabase.com/docs/guides/functions/secrets) and [Edge Function authorization](https://supabase.com/docs/guides/functions/auth).

After approval, keep gateway JWT verification enabled. Schedule an HTTPS POST every minute to the same project's `/functions/v1/deliver-notifications` with a gateway-valid JWT in the Authorization bearer header and the separate scheduler secret in `x-notification-schedule`. Restrict access to the scheduler's secret and redact its headers. A gateway JWT alone cannot start work. The function ignores request bodies. It returns 204 after a pass, 401 on failed scheduler authorization, 405 for other methods and 503 on configuration or queue failure. Responses are empty.

## Delivery behavior

- A pass checks up to 25 jobs and starts no further claims after 30 seconds. Each outbound call has an eight-second timeout. Claims have 60-second leases. Jobs are claimed one at a time to check eligibility immediately before sending or fetching a receipt.
- Expo sends use the [approved generic copy](../../docs/design/VOICE.md), the `partners` Android channel and one opaque event ID. Receipts are checked after 15 minutes. Delayed receipts retain their tickets. A definite rate rejection permits a fresh send after backoff and a new eligibility check. Lookup failures retry the original ticket. The shared retry budget allows delays of one, five and 30 minutes.
- Provider acceptance cannot prove that a device displayed the notification. Losing an acknowledgement after a send can cause a duplicate generic push. See [Expo tickets and receipts](https://docs.expo.dev/push-notifications/sending-notifications/). Verify the deployed gateway, real devices, account changes, channel, taps and provider responses before rollout.

## Local checks

From the repository root, use Node 24 with the existing app dependencies. The tests inject a simulated transport and use ephemeral test identities. They require no secrets or external requests.

```sh
app/node_modules/.bin/tsc --project supabase/checks/worker.tsconfig.json
node --test supabase/checks/worker.test.mjs
```

For the combined check, use the temporary `embedded-postgres` module setup in the [M2 test plan](../../docs/testing/TEST_PLAN-M2.md) and an environment allowing PostgreSQL shared memory. It runs the worker against actual local queue RPCs with simulated provider responses.

```sh
LC_ALL=C node --test supabase/checks/run.cjs supabase/checks/worker.test.mjs tests/m1/database.test.cjs tests/m2/database.test.cjs
```
