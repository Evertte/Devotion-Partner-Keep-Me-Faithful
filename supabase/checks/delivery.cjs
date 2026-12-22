const assert = require('node:assert/strict')
const { randomUUID } = require('node:crypto')

// Every identity, token and provider response is synthetic. Only this
// disposable database uses a clock override. No network transport.
module.exports = async (t, admin, connect) => {
  await admin.query(`create or replace function devotion_private.server_time() returns timestamptz
    language sql volatile set search_path = '' as $$
    select current_setting('test.delivery_at')::timestamptz $$`)
  const connections = [admin]
  async function client(role) {
    const db = await connect()
    connections.push(db)
    await db.query('set role ' + role)
    return async (sql, ...params) => (await db.query(sql, params)).rows
  }
  const work = await client('service_role')
  const work2 = await client('service_role')
  const users = []
  for (const name of ['Helen', 'John', 'Sue', 'Martin']) {
    const id = randomUUID()
    await admin.query('insert into auth.users values($1)', [id])
    const q = await client('authenticated')
    await q("select set_config('request.jwt.claim.sub',$1,false)", id)
    await q('insert into profiles(display_name) values ($1)', name)
    users.push({ id, q })
  }
  const [a, b, c, d] = users
  async function clock(at) {
    for (const db of connections)
      await db.query("select set_config('test.delivery_at',$1,false)", [at + 'Z'])
  }
  const claim = async () => (await work('select * from claim_notification()'))[0]
  const result = async (job, status, ticket = null) =>
    (
      await work(
        'select notification_outcome($1,$2,$3,$4) ok',
        job.event_id,
        job.lease_id,
        status,
        ticket,
      )
    )[0].ok
  const resolve = (u, j) => u.q('select * from resolve_notification($1)', j.event_id)
  const register = async (u, token, prev = null) =>
    (await u.q('select register_device($1,$2) id', token, prev))[0].id
  const join = async (u, token) =>
    (await u.q('select * from check_invite($1,true)', token))[0].context_id
  const invite = async (group = null) =>
    (await a.q('select * from issue_invite($1)', group))[0].token
  const create = async (days) =>
    (await a.q("select create_group(gen_random_uuid(),'Group','auto',$1) id", days))[0].id
  await clock('2027-01-01 08:00')
  const group = await create(1)
  const token = await invite(group)
  await join(b, token)
  const room = (await a.q('select id from chats where group_id=$1', group))[0].id
  const send = async (request = randomUUID(), who = b) =>
    (await a.q("select send_nudge($1,$2,'encouragement',$3) id", room, who.id, request))[0].id
  let device
  await t.test(
    'nudge authorization and restricted worker, atomic deduplication on two devices',
    async () => {
      for (const sql of [
        'select * from devices',
        'select * from notification_jobs',
        'select * from claim_notification()',
        "select notification_outcome(gen_random_uuid(),gen_random_uuid(),'accepted')",
      ]) {
        await assert.rejects(a.q(sql), /permission denied/)
      }
      await assert.rejects(work('select * from devices'), /permission denied/)
      await assert.rejects(send(randomUUID(), d), /Room unavailable/)
      await assert.rejects(send(randomUUID(), a), /Room unavailable/)
      device = await register(b, 'device-1')
      assert.equal(await register(b, 'device-1'), device)
      const old = await register(b, 'device-2')
      const request = randomUUID()
      assert.equal(await send(request), await send(request))
      assert.equal((await b.q('select * from nudges')).length, 1)
      assert.deepEqual(await c.q('select * from nudges'), [])
      assert.equal((await admin.query('select * from notification_jobs')).rowCount, 2)
      await b.q('select disable_device($1)', old)
      const claimed = await Promise.all([
        work('select * from claim_notification()'),
        work2('select * from claim_notification()'),
      ])
      const jobs = claimed.flat()
      assert.equal(jobs.length, 1)
      const [job] = jobs
      assert.equal(job.token, 'device-1')
      assert.equal(job.kind, 'nudge')
      assert.equal(await result(job, 'submitted', 'ticket1'), true)
      assert.equal(await result(job, 'submitted', 'ticket1'), false)
      assert.deepEqual(await resolve(a, job), [])
      assert.deepEqual(await resolve(b, job), [{ kind: 'nudge', chat_id: room, user_id: a.id }])
      await clock('2027-01-01 08:15')
      const receipt = await claim()
      assert.equal(receipt.ticket, 'ticket1')
      assert.equal(await result(receipt, 'pending'), true)
      await clock('2027-01-01 08:30')
      const delayed = await claim()
      assert.equal(delayed.ticket, 'ticket1')
      assert.equal(await result(delayed, 'accepted'), true)
      assert.equal(await claim(), undefined)
    },
  )

  await t.test(
    'lease recovery, stale acknowledgement and token reassignment before receipt',
    async () => {
      await send()
      const job = await claim()
      await clock('2027-01-01 08:31')
      const repeat = await claim()
      assert.equal(job.event_id, repeat.event_id)
      assert.notEqual(job.lease_id, repeat.lease_id)
      assert.equal(await result(job, 'failed'), false)
      assert.equal(await result(repeat, 'submitted', 'ticket2'), true)
      await register(d, 'device-1')
      await clock('2027-01-01 08:46')
      assert.equal(await claim(), undefined)
      assert.deepEqual(await resolve(b, job), [])
      assert.deepEqual(await resolve(d, job), [])
      assert.notEqual(await register(b, 'device-1'), device)
      assert.deepEqual(await resolve(b, job), [])
    },
  )
  await t.test(
    'provider retries back off, final failure ends retries, unregistered token retires',
    async () => {
      await send()
      for (const at of ['08:47', '08:52', '09:22', '10:00']) {
        assert.equal(await result(await claim(), 'retry'), true)
        assert.equal(await claim(), undefined)
        await clock('2027-01-01 ' + at)
      }
      assert.equal(await claim(), undefined)
      await send()
      assert.equal(await result(await claim(), 'unregistered'), true)
      await send()
      assert.equal(await claim(), undefined)
      assert.equal((await b.q('select * from nudges')).length, 5)
    },
  )

  const settle = () =>
    admin.query('select devotion_private.settle_days($1,devotion_private.server_time())', [a.id])
  const setUp = (user, created) =>
    admin.query(
      "insert into devotion_settings(user_id,local_time,zone,minutes,created_at) values($1,'07:00','UTC',1,$2)",
      [user.id, created],
    )
  const leave = (u, g) =>
    u.q(
      'select leave_group($1,(select id from group_members where user_id=auth.uid() and group_id=$1))',
      g,
    )
  await t.test(
    'G+1 on 0, 1 and 2 across direct, group and trio using calendar closes',
    async () => {
      await setUp(a, '2027-01-01 07:00Z')
      const daily = await join(b, await invite())
      const proposal = (await a.q('select propose_grace($1,0) id', daily))[0].id
      await b.q('select accept_grace($1)', proposal)
      const late = await create(2)
      await join(c, await invite(late))
      await register(b, 'device-B')
      await register(c, 'device-C')
      await clock('2027-01-03 00:01')
      await settle()
      await settle()
      const directJob = await claim()
      assert.equal(directJob.kind, 'alert')
      assert.equal(directJob.token, 'device-B')
      assert.equal(await claim(), undefined)
      assert.equal(await result(directJob, 'submitted', 'ticket3'), true)
      assert.equal((await resolve(b, directJob))[0].user_id, a.id)
      assert.deepEqual(await resolve(c, directJob), [])
      await clock('2027-01-03 12:00')
      await join(c, token)
      await clock('2027-01-04 00:01')
      await settle()
      const jobs = await admin.query(
        "select * from notification_jobs where subject_id=$1 and missed_day='2027-01-03'",
        [a.id],
      )
      assert.deepEqual(jobs.rows.map((j) => j.recipient_id).sort(), [b.id, c.id].sort())
      await clock('2027-01-04 00:02')
      await leave(c, group)
      const surviving = await claim()
      assert.equal(surviving.token, 'device-B')
      assert.equal(await result(surviving, 'submitted', 'ticket4'), true)
      assert.equal(await claim(), undefined)
      assert.deepEqual(await resolve(b, directJob), [])
      await clock('2027-01-05 00:02')
      await settle()
      const last = await claim()
      assert.equal(last.token, 'device-C')
      assert.equal(await result(last, 'submitted', 'ticket5'), true)
      assert.equal((await resolve(c, last))[0].kind, 'alert')
      await a.q('select set_group_grace($1,0)', late)
      assert.deepEqual(await resolve(c, last), [])
      assert.equal(await claim(), undefined)
      await clock('2027-01-06 00:02')
      await settle()
      assert.equal(await claim(), undefined)
    },
  )
  await t.test(
    'finish catches up overdue closes and suppresses the now-resolved alert',
    async () => {
      const p = await join(d, await invite())
      const rule = (await d.q('select propose_grace($1,0) id', p))[0].id
      await a.q('select accept_grace($1)', rule)
      await register(a, 'device-A')
      await setUp(d, '2027-01-06 00:02Z')
      await clock('2027-01-08 00:00')
      const start = (await d.q("select * from start_devotion(gen_random_uuid(),'WEB','John 1')"))[0]
      async function advance(row, seq, action, seconds) {
        return (
          await d.q(
            'select * from advance_devotion($1,$2,$3,$4,$5)',
            row.id,
            action,
            seq,
            seconds,
            row.last_tick,
          )
        )[0]
      }
      let row = await advance(start, 1, 'resume', 0)
      await clock('2027-01-08 00:00:30')
      row = await advance(row, 2, 'tick', 30)
      await clock('2027-01-08 00:01')
      row = await advance(row, 3, 'finish', 30)
      assert.equal(row.state, 'finished')
      const state = async () =>
        (await admin.query('select state from notification_jobs where rule_id=$1', [rule])).rows
      assert.deepEqual(await state(), [{ state: 'queued' }])
      assert.equal(await claim(), undefined)
      assert.deepEqual(await state(), [{ state: 'cancelled' }])
    },
  )

  await t.test(
    'token refresh, permission loss during claim, rate limit and stale membership',
    async () => {
      const old = await register(b, 'device-B')
      const next = await register(b, 'device-B-new', old)
      assert.notEqual(old, next)
      await send()
      const job = await claim()
      assert.equal(job.token, 'device-B-new')
      assert.equal(await claim(), undefined)
      await b.q('select disable_device($1)', next)
      assert.equal(await result(job, 'submitted', 'ticket6'), false)
      await register(b, 'device-B-new')
      const request = randomUUID()
      const id = await send(request)
      for (let k = 0; k < 8; k++) await send()
      await assert.rejects(send(), /Rate limited/)
      assert.equal(await send(request), id)
      await clock('2027-01-08 00:02')
      await leave(b, group)
      await join(b, token)
      assert.deepEqual(await b.q('select * from nudges'), [])
      assert.equal(await claim(), undefined)
    },
  )

  await t.test(
    'worker with local service RPCs only resends after a definitive receipt rejection',
    async () => {
      const { run } = await import('../functions/deliver-notifications/worker.ts')
      const schedule = randomUUID()
      const env = {
        NOTIFICATION_SCHEDULER_SECRET: schedule,
        SUPABASE_URL: 'https://fixture.supabase.co',
        SUPABASE_SECRET_KEYS: JSON.stringify({ default: randomUUID() }),
      }
      const request = new Request('https://scheduler.invalid', {
        method: 'POST',
        headers: { 'x-notification-schedule': schedule },
      })
      const sends = []
      let ticket, reply
      const transport = async (url, init) => {
        const body = JSON.parse(init.body)
        if (url.endsWith('/rpc/claim_notification'))
          return Response.json(await work('select * from claim_notification()'))
        if (url.endsWith('/rpc/notification_outcome')) {
          const rows = await work(
            'select notification_outcome($1,$2,$3,$4) ok',
            body.p_event_id,
            body.p_lease_id,
            body.p_result,
            body.p_ticket ?? null,
          )
          return Response.json(rows[0].ok)
        }
        if (url.endsWith('/push/send')) {
          sends.push(body[0].data.event_id)
          ticket = randomUUID()
          return Response.json({ data: [{ status: 'ok', id: ticket }] })
        }
        if (url.endsWith('/push/getReceipts')) {
          assert.deepEqual(body, { ids: [ticket] })
          if (reply === 'timeout') throw new Error('timeout')
          return Response.json({
            data:
              reply === 'pending'
                ? {}
                : { [ticket]: { status: 'error', details: { error: 'MessageRateExceeded' } } },
          })
        }
        throw new Error('Unexpected transport')
      }
      const invoke = async (at, expected, mode = 'rejected') => {
        await clock('2027-01-08 ' + at)
        reply = mode
        assert.equal((await run(request, (key) => env[key], transport)).status, 204)
        assert.equal(sends.length, expected)
      }
      await send()
      await invoke('00:03', 1)
      await invoke('00:18', 1, 'pending')
      await invoke('00:33', 1, 'timeout')
      await invoke('00:34', 1)
      await invoke('00:38', 1)
      await invoke('00:39', 2)
      await invoke('00:54', 2)
      await invoke('01:23', 2)
      await invoke('01:24', 3)
      await invoke('01:39', 3)
      await invoke('02:09', 3)
      assert.equal(new Set(sends).size, 1)
      assert.equal(
        (await admin.query('select state from notification_jobs where id=$1', [sends[0]])).rows[0]
          .state,
        'failed',
      )
      await send()
      await invoke('02:10', 4)
      await invoke('02:25', 4)
      await leave(b, group)
      await invoke('02:26', 4)
      assert.equal(
        (await admin.query('select state from notification_jobs where id=$1', [sends[3]])).rows[0]
          .state,
        'cancelled',
      )
    },
  )
}
