# M1 verification · T11 and T12

The [M1 acceptance criteria](../architecture/TASKS-M1.md) cover accounts, settings, reading and local reminders. M2 streaks, grace periods and M3 social access are outside this release. See [flows](../design/FLOWS.md), [screen states](../design/SCREENS.md), [access rules](../architecture/SECURITY.md) and [reminder rules](../architecture/NOTIFICATIONS.md).

## Run on December 22, 2026

The baseline was `cc67b8a`. Retests include the [Developer corrections](../../work/handoffs/2026-12-22-T11-T12-developer-to-tester.md) made during verification. Host was macOS 15.3.1 on arm64, Node 24.19.0 and Python 3.14.7.

| ID | What and how | Expected | Result |
|---|---|---|---|
| A1 | Apply every migration to a fresh database. Query and write as anonymous, authenticated without a subject, then two distinct subjects. | Private rows are visible and editable only as allowed for their owner. Direct settings writes and protected columns are denied. | Pass · PostgreSQL |
| A2 | Insert an unpublished plan with a day. Compare the published catalog with the offline JSON. Try forbidden edits, invalid goals, times, zones and draft plans. Reconnect after valid edits. | Only published data is visible. Invalid writes preserve the last goal. A switch to Recommended retains the original zone. | Pass · PostgreSQL |
| A3 | Render registration with and without verification. Select partner, group and solo. Interrupt a write and retry. | Choice follows the correct account. No duplicate registration. Setup resumes at the first missing step. | Pass after M1-03 · simulated |
| A4 | Simulate restore, profile edits, manual minutes, a failed save, retry, restart, account switch and sign-out. | Prior settings and schedule survive failure. Each user sees only their own setup. | Pass after M1-02 · simulated |
| R1 | Resolve the plan offline just before and at midnight, skip dates and repeat a week. Read both editions and check inventory and sample text. | The saved zone controls the date. Both editions resolve all seven passages. | Pass · source files and offline simulation |
| R2 | Open a free chapter offline and try a missing verse in WEB. | No text substitution. The same verse remains available in KJV. | Pass · simulated layout |
| N1 | Exercise both platform branches with simulated notifications. Deny, grant, edit, revoke, retry and sign out. | Reading remains available. Pending reminders match one schedule and are cleared at sign-out. | Pass after M1-02 · simulated |
| N2 | Schedule through clock changes, compare the next reminder label and request instant. | Spring gaps move to the first valid minute. A repeated time occurs once. | Pass after M1-01 · simulated |
| B1 | Run app type-check, lint and existing tests. | All commands succeed. | Pass · 10 of 10 tests |
| B2 | Start with no backend configuration and a stale reminder. Try signed-out reading. | Account creation is disabled, stale reminder removed, WEB Genesis 1 and 2 available. | Pass · simulated |
| B3 | Fail session restore twice, then use Sign in. | Recovery offers retry, offline reading and a blank login form. Successful sign-in opens the saved setup. | Pass after M1-04 · simulated |

### How to reproduce

From the repository root with the [app dependencies installed](../../app/README.md), use a separate temporary directory for the test tools. The tests do not connect to a project or require credentials. The variables in this example live in the shell running the tests.

```sh
tools_dir="$(mktemp -d)"
npm install --prefix "$tools_dir" embedded-postgres@19.0.0-beta.20 react@19.3.0 react-test-renderer@19.3.0
export NODE_PATH="$tools_dir/node_modules"
export LC_ALL=en_US.UTF-8
node --test tests/m1/database.test.cjs
(
  cd app
  TZ=Asia/Tokyo node --import tsx --test ../tests/m1/screens.test.cjs ../tests/m1/unconfigured.test.cjs
  npm run typecheck && npm run lint && npm test
)
```

- [Database test](../../tests/m1/database.test.cjs) runs six scenarios inside one test, reported as seven passes by Node. PostgreSQL 19.0 ran in a fresh cluster on a private Unix socket with TCP disabled. The host must permit shared memory for initdb. Each case uses a separate connection with the effective role and subject asserted before testing. The migrations and policies are real. The Auth schema, users, roles and subject claims are local stand-ins. Ten rejected saves preserved the previous row. After reconnect, A had Recommended at 08:15 in New York while B had three minutes at 22:00 UTC.
- [Screen tests](../../tests/m1/screens.test.cjs) and the [unconfigured launch](../../tests/m1/unconfigured.test.cjs) exercise the application through a [React harness](../../tests/m1/render.cjs). It substitutes Auth, network, database responses, platform controls, storage hardware, route changes and notifications. The renderer emits a deprecation warning. The suite runs the actual application logic in Node and does not measure layout or prove OS delivery.
- The spring case in New York schedules 03:00 EDT on March 14, 2027 and shows that time alongside the usual 02:30. On November 7 the first 01:30 is followed by November 8. A refresh between the two possible instants repairs the queue without a second November 7 reminder. The iOS and Android branches each retained the prior schedule after a failed write, repaired scheduling without repeating a save and removed reminders on revocation and sign-out.
- [Source comparison](../../tests/m1/sources.py) is read-only. Run `python3 tests/m1/sources.py /path/to/source-files` with `kjv.zip` and `web.zip` from the [manifest](../../app/assets/bible/manifest.json) and `references.json` from the [HelloAO verse list](https://bible.helloao.org/api/d/verse-of-the-day/verses.json). The saved source snapshots were used locally. Both editions had 66 books and 1,189 chapters. All 31,102 KJV and 31,098 WEB verse texts matched. Five empty WEB source rows were omitted as recorded. The seven plan references, including both verses of Psalm 25:4–5, matched their source ranges. The bundled license matched the plan notice.

### Outstanding manual checks

No device or OS results are available for the following cases. This host has Apple command-line tools only. Xcode is unavailable and neither adb nor the Android emulator is on PATH. Live Supabase credentials were unavailable. Record the build, device, OS version, scenario and outcome for each future run without including credentials or personal data.

| ID | Environment | Actions and expected result | Result |
|---|---|---|---|
| D1 | Dedicated Supabase Auth and PostgREST | Repeat A1–A4 with two fresh identities, both verification policies and real email links. Cold restart, expire a session, retry and sign out. Check denial through the Data API and no prior account data after a switch. | Skipped |
| D2 | iOS and Android builds | Walk screens 01–09 on small and large displays, including 375-point width where available. Check light and dark mode, large text, screen readers, focus, 44-point targets, keyboard and native picker confirm/cancel. | Skipped |
| D3 | Both platforms in airplane mode | Cold-open the public reader and cached Recommended. Check seven passages in each edition, Acts 8:37 fallback, scrolling after reflow, midnight changes and return to the original draft. | Skipped |
| D4 | Both platforms with native notifications | Choose solo, save a morning time and manual minutes. Confirm one delivery and tap through cold and warm launches. Reopen both editions offline. Sign back in, change to Recommended, edit time and verify replacement. Test denial, revocation, clock and travel changes, long absence, sign-out and a second account. Confirm no stale deliveries. | Skipped |

The 28-date queue needs periodic app use. App visits refill it. Neither prolonged absence nor OS throttling was tested on hardware.
