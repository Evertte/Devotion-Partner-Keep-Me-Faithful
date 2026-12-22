// Real migrations with a controlled clock in a disposable socket-only cluster.
// Role and subject replace Auth. No app keys, external service or live clock edits.
const { test } = require('node:test')
const assert = require('node:assert/strict')
const { randomUUID } = require('node:crypto')
const { mkdtempSync, readdirSync, readFileSync } = require('node:fs')
const { tmpdir } = require('node:os')
const { join } = require('node:path')
const { default: EmbeddedPostgres } = require('embedded-postgres')
const plan = require('../../app/assets/plan.json')

test('M2 calendar, commands and journal', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'm2-test-'))
  const pg = new EmbeddedPostgres({
    databaseDir: dir,
    user: 'postgres',
    password: randomUUID(),
    autoRehydrateSymlinks: true,
    persistent: false,
    postgresFlags: ['-h', '', '-k', dir],
    onLog() {},
  })
  await pg.initialise()
  await pg.start()
  const clients = []
  t.after(async () => {
    await Promise.all(clients.map((c) => c.end()))
    await pg.stop()
  })
  async function connect(role, id) {
    const db = pg.getPgClient('postgres', dir)
    await db.connect()
    clients.push(db)
    await db.query("set timezone='UTC'; set statement_timeout='10s'")
    const q = async (sql, ...args) => (await db.query(sql, args)).rows
    if (role) {
      await q('set role ' + role)
      if (id) await q("select set_config('request.jwt.claim.sub',$1,false)", id)
      assert.deepEqual(await q('select current_user, auth.uid() as id'), [
        { current_user: role, id: id ?? null },
      ])
    }
    return q
  }
  const admin = await connect()
  await admin(`
    create role anon;
    create role authenticated;
    create schema auth;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth to authenticated, anon;
  `)
  const path = join(__dirname, '../../supabase/migrations')
  for (const file of readdirSync(path)
    .filter((name) => name.endsWith('.sql'))
    .sort())
    await admin(readFileSync(join(path, file), 'utf8'))

  await admin(`
    create or replace function devotion_private.server_time() returns timestamptz
    language sql volatile set search_path='' as $$
      select current_setting('test.instant')::timestamptz
    $$
  `)
  async function account(created, minutes = 1, zone = 'UTC') {
    const id = randomUUID()
    await admin('insert into auth.users values($1)', id)
    await admin(
      `insert into devotion_settings(user_id,local_time,zone,minutes,created_at)
      values($1,'08:00',$2,$3,$4)`,
      id,
      zone,
      minutes,
      new Date(created),
    )
    return { id, q: await connect('authenticated', id) }
  }
  const at = async (q, ms) =>
    q("select set_config('test.instant',$1,false)", new Date(ms).toISOString())
  async function start(q, ms, request = randomUUID(), translation = 'WEB') {
    await at(q, ms)
    return (
      await q("select to_jsonb(start_devotion($1,$2,'John 1')) as row", request, translation)
    )[0].row
  }
  async function send(q, row, ms, action, n = 15) {
    await at(q, ms)
    return (
      await q(
        'select to_jsonb(advance_devotion($1,$2,$3,$4,$5)) as row',
        row.id,
        action,
        row.tick_seq + 1,
        n,
        row.last_tick,
      )
    )[0].row
  }
  async function ticks(q, row, ms, count) {
    for (let i = 1; i <= count; i++) row = await send(q, row, ms + 15000 * i, 'tick')
    return row
  }
  async function close(ms) {
    await at(admin, ms)
    await admin('select devotion_private.close_due_days()')
  }
  const summary = 'select current_days, consecutive_misses, last_complete::text from streaks'
  const monday = Date.parse('2026-12-21T18:00:00Z')

  await t.test('C1 · 120 active, 600 away, 180 active on setup day', async () => {
    const { q } = await account(monday - 1000, 5, 'America/New_York')
    const first = await start(q, monday)
    await q('select suppress_silent_suggestion()')
    await q("select save_devotion_settings('11:30','Asia/Tokyo',1)")
    assert.deepEqual(await q('select zone, minutes, suppress_silent from devotion_settings'), [
      { zone: 'America/New_York', minutes: 1, suppress_silent: true },
    ])
    let row = await send(q, first, monday, 'resume', 0)
    row = await ticks(q, row, monday, 7)
    row = await send(q, row, monday + 120000, 'pause')
    assert.equal(row.active_s, 120)
    assert.deepEqual(await send(q, row, monday + 719000, 'finish', 180), row)
    assert.deepEqual(await start(q, monday + 720000, randomUUID(), 'KJV'), row)
    row = await send(q, row, monday + 720000, 'resume', 0)
    row = await ticks(q, row, monday + 720000, 11)
    assert.equal(row.active_s, 285)
    assert.equal(row.finished_at, null)
    row = await send(q, row, monday + 900000, 'finish')
    assert.equal(row.active_s, 300)
    assert.equal(row.state, 'finished')
    assert.equal(row.translation, 'WEB')
    assert.equal(row.passage, 'John 1')
    assert.deepEqual(await q(summary), [
      { current_days: 1, consecutive_misses: 0, last_complete: '2026-12-21' },
    ])
  })

  await t.test(
    'C2 · competing start, dropped response, stale baseline and gap limits',
    async () => {
      const { q, id } = await account(monday)
      const other = await connect('authenticated', id)
      const [a, b] = await Promise.all([start(q, monday), start(other, monday)])
      assert.deepEqual(a, b)
      const baseline = await send(q, a, monday, 'resume', 0)
      const ack = await send(q, baseline, monday + 9000, 'tick', 50)
      assert.equal(ack.active_s, 9)
      assert.deepEqual(await send(other, baseline, monday + 12000, 'tick', 50), ack)
      const stale = { ...ack, last_tick: baseline.last_tick }
      assert.deepEqual(await send(q, stale, monday + 20000, 'finish', 60), ack)
      const limit = await send(q, ack, monday + 39000, 'tick', 21)
      assert.equal(limit.active_s, 30)
      const gap = await send(q, limit, monday + 70000, 'finish', 31)
      assert.equal(gap.active_s, 30)
      assert.equal(gap.state, 'paused')
      const resumed = await send(other, gap, monday + 80000, 'resume', 0)
      assert.equal((await send(q, resumed, monday + 90000, 'finish', 30)).active_s, 40)
      assert.deepEqual(await q('select * from devotion_days where session_id is not null'), [])
    },
  )

  await t.test(
    'C3 · guided rollover, concurrent finishes, duplicate date, next open day',
    async () => {
      const { id, q } = await account(monday, 1, 'America/New_York')
      const retry = await connect('authenticated', id)
      await q("select save_devotion_settings('09:00','Asia/Tokyo',null,$1)", plan.id)
      const begin = Date.parse('2026-12-22T23:57:00-05:00')
      let row = await start(q, begin, randomUUID(), 'KJV')
      assert.equal(row.target_s, 600)
      assert.equal(row.plan_day_id, plan.days[1].id)
      row = await send(q, row, begin, 'resume', 0)
      row = await ticks(q, row, begin, 39)
      const end = begin + 600000
      const [a, b] = await Promise.all([
        send(q, row, end, 'finish'),
        send(retry, row, end, 'finish'),
        close(end),
      ])
      assert.deepEqual(a, b)
      assert.equal(a.passage, plan.days[1].passage)
      assert.equal(a.state, 'finished')
      assert.deepEqual(await start(retry, end, a.request_id), a)
      const next = await start(q, end)
      assert.equal(next.plan_day_id, plan.days[2].id)
      const repeat = await ticks(q, await send(q, next, end, 'resume', 0), end, 40)
      assert.equal(repeat.state, 'finished')
      await close(Date.parse('2026-12-24T00:00:00-05:00'))
      assert.deepEqual(
        await q(
          'select local_day::text as day, closed_at is not null as closed, session_id from devotion_days order by local_day',
        ),
        [
          { day: '2026-12-22', closed: true, session_id: null },
          { day: '2026-12-23', closed: true, session_id: a.id },
          { day: '2026-12-24', closed: false, session_id: null },
        ],
      )
      assert.deepEqual(await q(summary), [
        { current_days: 1, consecutive_misses: 0, last_complete: '2026-12-23' },
      ])
    },
  )

  await t.test('C4 · worker catch-up, both New York clock changes and rebuild', async () => {
    const { id, q } = await account('2027-03-13T23:58:00-05:00', 1, 'America/New_York')
    const end = Date.parse('2027-11-08T00:00:00-05:00')
    await close(end)
    const before = await q(summary)
    assert.deepEqual(before, [{ current_days: 0, consecutive_misses: 239, last_complete: null }])
    await close(end + 5000)
    await admin('select devotion_private.rebuild_streak($1)', id)
    assert.deepEqual(await q(summary), before)
    const days = await q(
      'select local_day::text, opens_at, closes_at, closed_at from devotion_days order by local_day',
    )
    assert.equal(days.length, 240)
    for (const [i, day] of days.entries()) {
      if (i) assert.deepEqual(day.opens_at, days[i - 1].closes_at)
      const hours = day.local_day === '2027-03-14' ? 23 : day.local_day === '2027-11-07' ? 25 : 24
      assert.equal(day.closes_at - day.opens_at, hours * 3600000)
      assert.equal(day.closed_at?.getTime() ?? null, i < 239 ? end : null)
    }
  })

  await t.test(
    'G1 · threshold, rule and assignment intervals, completed and open dates',
    async () => {
      const day = (n) => '2026-12-' + (21 + n)
      const time = (n) => day(n) + 'T00:00:00Z'
      const ledger = Array.from({ length: 7 }, (_, i) => ({
        local_day: day(i),
        opens_at: time(i),
        closes_at: time(i + 1),
        closed_at: i === 6 ? null : time(i + 1),
        session_id: i === 4 ? 'complete' : null,
      }))
      const memberships = [],
        rules = [],
        assignments = []
      function add(context_id, days, kind = 'group') {
        for (const user_id of ['A', 'B', 'C', 'D'])
          memberships.push({ context_id, user_id, joined_at: time(0) })
        rules.push({
          context_id,
          kind,
          days,
          effective_at: time(0),
          proposer_id: 'A',
          accepted_by: 'B',
          admin_id: 'A',
        })
        assignments.push({ context_id, participants: ['A', 'B'], started_at: time(0) })
      }
      async function eligible() {
        return admin(
          `select context_id || ':' || missed_day::text || ':' || recipient as hit
        from devotion_private.grace_eligibility('A',$1,$2,$3,$4) order by hit`,
          ...[ledger, memberships, rules, assignments].map((x) => JSON.stringify(x)),
        )
      }
      assert.deepEqual(await eligible(), [])
      add('pair', 0, 'pair')
      add('pending', 0, 'pair')
      rules.at(-1).accepted_by = null
      add('one', 1)
      assignments.at(-1).ended_at = time(1)
      assignments.push({ context_id: 'one', started_at: time(1), participants: ['A', 'C', 'D'] })
      add('two', 2)
      add('change', 2)
      const change = '2026-12-22T12:00:00Z'
      rules.push({ ...rules.at(-1), effective_at: change, days: 1 })
      rules.at(-2).ends_at = change
      add('wrong-admin', 0)
      rules.at(-1).admin_id = 'D'
      assert.deepEqual(
        await eligible(),
        [
          'change:2026-12-24:B',
          'one:2026-12-22:C',
          'one:2026-12-22:D',
          'pair:2026-12-21:B',
          'pair:2026-12-26:B',
          'two:2026-12-23:B',
        ].map((hit) => ({ hit })),
      )
    },
  )

  await t.test(
    'J1 · two authenticated subjects, sign-out, replay and concurrent save',
    async () => {
      const { id, q } = await account(monday)
      const other = (await account(monday)).q
      const retry = await connect('authenticated', id)
      const anon = await connect('anon')
      const missing = await connect('authenticated')
      const session = await start(q, monday)
      const save = (db, body) => db('select save_reflection($1,$2) as saved', session.id, body)
      await assert.rejects(save(q, 'early'), /Completed session required/)
      const initial = await send(q, session, monday, 'resume', 0)
      await assert.rejects(send(other, initial, monday + 15000, 'tick'), /Session unavailable/)
      const result = await ticks(q, initial, monday, 4)
      assert.equal(result.state, 'finished')
      await assert.rejects(save(q, ' \n\t'), /Reflection required/)
      const bodies = ['first\nentry', 'second']
      const results = await Promise.all([save(q, bodies[0]), save(retry, bodies[1])])
      const flags = results.map(([row]) => row.saved)
      assert.deepEqual([...flags].sort(), [false, true])
      assert.deepEqual(await save(q, 'replacement'), [{ saved: false }])
      assert.deepEqual(await retry('select body from reflections'), [
        { body: bodies[flags.indexOf(true)] },
      ])
      for (const db of [other, missing])
        await assert.rejects(save(db, 'foreign'), /Completed session required/)
      await assert.rejects(save(anon, 'foreign'), { code: '42501' })
      for (const table of ['sessions', 'devotion_days', 'streaks', 'reflections']) {
        const owner = table === 'reflections' ? 'author_id' : 'user_id'
        const rows = 'select * from ' + table + ' where ' + owner + '=$1'
        assert((await q(rows, id)).length > 0)
        await assert.rejects(anon(rows, id), { code: '42501' })
        for (const db of [other, missing]) assert.deepEqual(await db(rows, id), [])
        for (const db of [q, other]) {
          await assert.rejects(db('delete from ' + table), { code: '42501' })
          await assert.rejects(db('insert into ' + table + ' default values'), { code: '42501' })
          await assert.rejects(db('update ' + table + ' set ' + owner + '=$1', id), {
            code: '42501',
          })
        }
      }
      assert.equal((await other(summary))[0].current_days, 0)
      assert.equal((await q(summary))[0].current_days, 1)
    },
  )

  await t.test('C5 · seven consecutive dates, exact midnight miss and fresh start', async () => {
    const { q } = await account(monday)
    async function complete(begin) {
      const row = await start(q, begin)
      const baseline = await send(q, row, begin, 'resume', 0)
      const last = await ticks(q, baseline, begin, 3)
      return send(q, last, begin + 60000, 'finish')
    }
    for (let i = 0; i < 7; i++) {
      await complete(monday + i * 86400000)
      assert.equal((await q(summary))[0].current_days, i + 1)
    }
    const result = await complete(Date.parse('2026-12-28T23:59:00Z'))
    assert.deepEqual(await q(summary), [
      { current_days: 1, consecutive_misses: 0, last_complete: '2026-12-29' },
    ])
    const days = await q(`select local_day::text, session_id, closed_at is not null as closed
      from devotion_days where local_day >= '2026-12-28' order by local_day`)
    assert.deepEqual(days, [
      { local_day: '2026-12-28', session_id: null, closed: true },
      { local_day: '2026-12-29', session_id: result.id, closed: false },
    ])
  })
})
