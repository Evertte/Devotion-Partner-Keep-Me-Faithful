// Real migrations with a controlled clock in a disposable socket-only cluster.
// Role and subject replace Auth. No app keys, external service or live clock edits.
const { test } = require('node:test')
const assert = require('node:assert/strict')
const { randomUUID } = require('node:crypto')
const { mkdtempSync, readdirSync, readFileSync } = require('node:fs')
const { tmpdir } = require('node:os')
const { join } = require('node:path')
const { default: EmbeddedPostgres } = require('embedded-postgres')

test('M3 relationship boundaries and notification delivery', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'm3-test-'))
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
    create role anon; create role service_role;
    create role authenticated;
    create schema auth;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth to authenticated, anon, service_role;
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
  const worker = await connect('service_role')
  const anonymous = await connect('anon')
  const first = async (q, ...args) => (await q(...args))[0]
  const value = async (q, ...args) => Object.values(await first(q, ...args))[0]
  async function people(...names) {
    const users = []
    for (const name of names) {
      const id = randomUUID()
      await admin('insert into auth.users values ($1)', id)
      const q = await connect('authenticated', id)
      await q('insert into profiles(display_name) values ($1)', name)
      users.push({
        id,
        q,
        get: (...args) => value(q, ...args),
        create: (mode = 'auto', days = 1) =>
          value(q, "select create_group(gen_random_uuid(),'Morning',$1,$2)", mode, days),
        invite: (group = null) => value(q, 'select token from issue_invite($1)', group),
        join: (code) => first(q, 'select * from check_invite($1,true)', code),
        leave: (group) =>
          q(
            `select leave_group($1,
          (select id from group_members where group_id=$1 and user_id=auth.uid()))`,
            group,
          ),
        confirm: (pair) => value(q, 'select confirm_match($1)', pair),
        propose: (group, ...others) =>
          value(
            q,
            'select propose_match($1,$2)',
            group,
            others.map((u) => u.id),
          ),
        assignment: (group) =>
          first(
            q,
            `select pair_id,c.id as room from chats c
          join pairs p on p.id=c.pair_id where p.group_id=$1`,
            group,
          ),
        groupRoom: (group) => value(q, 'select id from chats where group_id=$1', group),
        send: (room, body, parent = null) =>
          value(q, 'select send_message($1,gen_random_uuid(),$2,$3)', room, body, parent),
      })
    }
    return users
  }
  async function clock(instant) {
    await Promise.all(
      clients.map((db) => db.query("select set_config('test.instant',$1,false)", [instant + 'Z'])),
    )
  }
  // Observe PostgreSQL's actual wait graph before releasing the exit transaction.
  async function behindExit(user, group, other, attempt, expected) {
    const blocker = await user.get('select pg_backend_pid()')
    const waiter = await other.get('select pg_backend_pid()')
    await user.q('begin')
    let pending
    try {
      await user.leave(group)
      pending = assert.rejects(attempt(), expected)
      const limit = Date.now() + 3000
      while (!(await value(admin, 'select $1=any(pg_blocking_pids($2))', blocker, waiter))) {
        assert(Date.now() < limit, 'Operation did not wait for exit')
        await new Promise((resolve) => setTimeout(resolve, 5))
      }
    } finally {
      await user.q('commit')
      await pending
    }
  }
  await t.test('R1 · cross-invitations, duplicate joins and exact seven-day expiry', async () => {
    const [a, b, c, d] = await people('Ama', 'Jo', 'Ben', 'Dee')
    const second = await connect('authenticated', b.id)
    await clock('2027-01-01 06:00')
    const [ab, ba, expired] = await Promise.all([a.invite(), b.invite(), c.invite()])
    const direct = await Promise.all([a.join(ba), b.join(ab)])
    assert.deepEqual(direct.map((r) => r.status).sort(), ['existing', 'joined'])
    assert.equal(direct[0].context_id, direct[1].context_id)
    assert.equal((await a.q('select * from chats')).length, 1)
    const group = await a.create()
    const code = await a.invite(group)
    const joined = await Promise.all([
      b.join(code),
      first(second, 'select * from check_invite($1,true)', code),
      c.join(code),
    ])
    assert.deepEqual(joined.map((r) => r.status).sort(), ['existing', 'joined', 'joined'])
    assert.equal((await a.q('select id from group_members')).length, 3)
    await clock('2027-01-08 05:59:59')
    assert.equal(await d.get('select status from check_invite($1,false)', expired), 'ready')
    await clock('2027-01-08 06:00')
    for (const token of [expired, code]) assert.equal((await d.join(token)).status, 'expired')
    assert.deepEqual(await d.q('select * from chats'), [])
  })

  await t.test(
    'R2 · concurrent consent, exit ahead of last vote and two fresh approvals',
    async () => {
      const [a, b, c, d] = await people('Ama', 'Jo', 'Ben', 'Dee')
      await clock('2027-01-10 08:00')
      const group = await a.create('manual')
      const code = await a.invite(group)
      await Promise.all([b.join(code), c.join(code), d.join(code)])
      const pair = await b.propose(group, a)
      assert.deepEqual(await c.q('select * from pending_match($1)', group), [])
      await assert.rejects(c.confirm(pair), /Match unavailable/)
      assert.equal(await a.assignment(group), undefined)
      assert.deepEqual((await Promise.all([b.confirm(pair), a.confirm(pair)])).sort(), [
        false,
        true,
      ])
      const intact = await a.assignment(group)
      const draft = await c.propose(group, d)
      assert.equal(await c.confirm(draft), false)
      await clock('2027-01-10 08:01')
      await behindExit(c, group, d, () => d.confirm(draft), /Match unavailable/)
      assert.equal(await d.assignment(group), undefined)
      await clock('2027-01-10 08:02')
      await c.join(code)
      await assert.rejects(d.confirm(draft), /Match unavailable/)
      const fresh = await d.propose(group, c)
      assert.notEqual(fresh, draft)
      assert.equal(await d.confirm(fresh), false)
      assert.equal(await c.assignment(group), undefined)
      assert.equal(await c.confirm(fresh), true)
      assert.deepEqual(await a.assignment(group), intact)
      assert.equal((await c.assignment(group)).pair_id, fresh)
      assert.deepEqual(await admin('select id from chats where pair_id=$1', draft), [])
    },
  )

  await t.test('R3/R5 · changed pair history closes, admin isolation and no rotation', async () => {
    const [a, b, c, d, e, f, outside] = await people('A', 'B', 'C', 'D', 'E', 'F', 'G')
    await clock('2027-02-01 10:00')
    const group = await a.create()
    const code = await a.invite(group)
    await b.join(code)
    const original = await a.assignment(group)
    await a.send(original.room, 'For two')
    await c.join(code)
    const trio = await c.assignment(group)
    for (const user of [a, b, c]) {
      assert.deepEqual(await user.assignment(group), trio)
      await assert.rejects(user.send(original.room, 'Closed'), /Room unavailable/)
      assert.deepEqual(await user.q('select * from messages'), [])
    }
    await c.send(trio.room, 'For three')
    await d.join(code)
    const cd = await d.assignment(group)
    assert.deepEqual(await c.assignment(group), cd)
    assert.notEqual(cd.room, trio.room)
    const msg = await c.send(cd.room, 'For pair CD')
    await d.q("insert into reactions(message_id,emoji) values($1,'🙏')", msg)
    for (const user of [a, b, outside]) {
      assert.deepEqual(await user.q('select * from messages'), [])
      assert.deepEqual(await user.q('select * from reactions'), [])
      await assert.rejects(user.q('select * from chat_history($1)', cd.room), /Room unavailable/)
      await assert.rejects(user.send(cd.room, 'Wrong room'), /Room unavailable/)
      await assert.rejects(
        user.q("insert into reactions(message_id,emoji) values($1,'🔥')", msg),
        /Room unavailable/,
      )
    }
    await assert.rejects(a.send(await a.groupRoom(group), 'Wrong parent', msg), /Reply unavailable/)
    await assert.rejects(
      c.q("insert into reactions(message_id,user_id,emoji) values($1,$2,'🔥')", msg, d.id),
      /row-level security/,
    )
    assert.deepEqual(await c.q('delete from reactions returning *'), [])
    await assert.rejects(anonymous('select * from messages'), /permission denied/)
    await assert.rejects(anonymous('select * from chat_history($1)', cd.room), /permission denied/)
    await e.join(code)
    const extra = await e.assignment(group)
    const unchanged = (await a.assignment(group)).room === extra.room ? c : a
    const before = await unchanged.assignment(group)
    await f.join(code)
    assert.deepEqual(await unchanged.assignment(group), before)
    const users = [a, b, c, d, e, f]
    const rooms = () => Promise.all(users.map((user) => user.assignment(group)))
    const active = await rooms()
    assert.equal(new Set(active.map((r) => r.room)).size, 3)
    for (const i of [0, 2, 4]) assert.deepEqual(active[i], active[i + 1])
    await clock('2027-03-01 10:00')
    await admin('select devotion_private.close_due_days()')
    assert.deepEqual(await rooms(), active)
  })

  await t.test('R4 · card vs exit, private journal, nested replies, ties and rejoin', async () => {
    const [a, b, c] = await people('Ama', 'Jo', 'Cai')
    await clock('2027-03-02 06:00')
    const session = () =>
      value(
        admin,
        `insert into sessions
      (user_id,request_id,target_s,active_s,state,translation,passage,finished_at)
      values ($1,gen_random_uuid(),60,60,'finished','KJV','John 1',devotion_private.server_time())
      returning id`,
        a.id,
      )
    const note = await session()
    await a.q("select save_reflection($1,'Private')", note)
    const group = await b.create()
    const code = await b.invite(group)
    await a.join(code)
    await c.join(code)
    const room = await b.groupRoom(group)
    const audience = () => a.get('select array_agg(id) from group_members where group_id=$1', group)
    const request = randomUUID()
    const publicSession = await session()
    const post = (who, id = publicSession) =>
      a.get("select post_reflection($1,$2,$3,'For the group',$4)", room, request, id, who)
    const previous = await audience()
    await assert.rejects(post(previous, note), /Reflection already saved/)
    await clock('2027-03-02 06:30')
    await behindExit(c, group, a, () => post(previous), /Audience changed/)
    assert.deepEqual(await b.q('select * from reflections'), [])
    assert.deepEqual(await a.q('select body from reflections'), [{ body: 'Private' }])
    await clock('2027-03-02 06:31')
    await c.join(code)
    await assert.rejects(post(previous), /Audience changed/)
    const current = await audience()
    const card = await post(current)
    assert.equal(await post(current), card)
    assert.deepEqual(await c.q('select body,passage from chat_history($1)', room), [
      { body: 'For the group', passage: 'John 1' },
    ])
    assert.deepEqual(await c.q('select body from reflections'), [{ body: 'For the group' }])
    assert.deepEqual(await c.q('select * from sessions'), [])
    await c.q("insert into reactions(message_id,emoji) values($1,'❤️')", card)
    await clock('2027-03-02 06:32')
    await c.leave(group)
    await clock('2027-03-02 06:33')
    await c.join(code)
    const reply = await b.send(room, 'After rejoin', card)
    const child = await a.send(room, 'Nested', reply)
    await a.q("insert into reactions(message_id,emoji) values($1,'🙏')", child)
    for (const table of ['messages', 'reactions', 'reflections']) {
      assert.deepEqual(await c.q('select * from ' + table), [])
    }
    assert.deepEqual(await c.q('select * from chat_history($1)', room), [])
    await assert.rejects(c.send(room, 'No', child), /Reply unavailable/)
    await assert.rejects(
      c.q("insert into reactions(message_id,emoji) values($1,'🔥')", child),
      /Room unavailable/,
    )
    await a.q(
      'select send_message($1,gen_random_uuid(),i::text) from generate_series(1,61) i',
      room,
    )
    const expected = await c.q('select id from messages order by created_at desc,id desc')
    assert.equal(expected.length, 61)
    const seen = []
    let cursor
    for (const size of [30, 30, 1, 0]) {
      const page = await c.q(
        'select * from chat_history($1,$2,$3)',
        room,
        cursor?.created_at,
        cursor?.id,
      )
      assert.equal(page.length, size)
      seen.push(...page.map(({ id }) => ({ id })))
      cursor = page.at(-1)
    }
    assert.deepEqual(seen, expected)
  })
  const register = (user, device) => user.get('select register_device($1)', device)
  const claim = () => worker('select * from claim_notification()')
  const resolve = (user, job) => user.q('select * from resolve_notification($1)', job.event_id)
  async function complete(user, start) {
    await clock(start)
    let row = await user.get("select to_jsonb(start_devotion(gen_random_uuid(),'KJV','John 1'))")
    for (const [i, action] of ['resume', 'tick', 'tick', 'tick', 'finish'].entries()) {
      await clock(new Date(Date.parse(start + 'Z') + 15000 * i).toISOString().slice(0, -1))
      row = await user.get(
        'select to_jsonb(advance_devotion($1,$2,$3,$4,$5))',
        row.id,
        action,
        row.tick_seq + 1,
        i === 0 ? 0 : 15,
        row.last_tick,
      )
    }
    assert.equal(row.state, 'finished')
  }
  await t.test('N1 · catch-up, noon rule change, independent credit and reset', async () => {
    const [a, b, c, d, e, f] = await people('Ama', 'Jo', 'Cai', 'Dee', 'Eli', 'Fay')
    await clock('2027-04-04 05:00')
    await admin(
      `insert into devotion_settings(user_id,local_time,zone,minutes,created_at)
      values ($1,'06:00','Africa/Accra',1,'2027-04-04 04:00Z'),
             ($2,'20:00','Africa/Accra',1,'2027-04-04 04:00Z')`,
      a.id,
      b.id,
    )
    for (const user of [b, c, d, e, f]) await register(user, 'test-' + user.id)
    const pair = (await b.join(await a.invite())).context_id
    const agreement = await a.get('select propose_grace($1,0)', pair)
    await b.q('select accept_grace($1)', agreement)
    await a.q('select propose_grace($1,4)', pair)
    const trio = await a.create('auto', 1)
    const token = await a.invite(trio)
    await c.join(token)
    await d.join(token)
    const late = await a.create('auto', 2)
    await e.join(await a.invite(late))
    const edited = await a.create('auto', 2)
    await f.join(await a.invite(edited))
    await complete(b, '2027-04-04 20:00')
    assert.equal(await b.get('select current_days from streaks'), 1)
    assert.equal(await a.get('select current_days from streaks'), 0)
    await clock('2027-04-06 12:00')
    await a.q('select set_group_grace($1,1)', edited)
    // No closes until Friday. The finish itself must close Monday through Thursday.
    await complete(a, '2027-04-09 06:00')
    await admin('select devotion_private.close_due_days()')
    await admin('select devotion_private.close_due_days()')
    const jobs = () =>
      admin(
        `select missed_day::text as day, recipient_id as person
      from notification_jobs where subject_id=$1 order by missed_day,recipient_id`,
        a.id,
      )
    const expected = [
      { day: '2027-04-05', person: b.id },
      ...[c.id, d.id].sort().map((person) => ({ day: '2027-04-06', person })),
      { day: '2027-04-07', person: e.id },
      { day: '2027-04-08', person: f.id },
    ]
    assert.deepEqual(await jobs(), expected)
    assert.deepEqual(await claim(), [])
    assert.equal(
      await value(
        admin,
        "select count(*)::int from notification_jobs where state='cancelled' and subject_id=$1",
        a.id,
      ),
      5,
    )
    assert.equal(await a.get('select current_days from streaks'), 1)
    assert.equal(await b.get('select current_days from streaks'), 0)
    const room = await c.groupRoom(trio)
    const dates = () => c.get('select missed_days::text from friend_progress($1,$2)', room, a.id)
    assert.equal(await dates(), '{2027-04-08,2027-04-07,2027-04-06,2027-04-05}')
    await c.leave(trio)
    await assert.rejects(dates(), /Room unavailable/)
    await c.join(token)
    assert.equal(await dates(), '{}')
    await clock('2027-04-11 00:00')
    await admin('select devotion_private.close_due_days()')
    assert.deepEqual(await jobs(), [...expected, { day: '2027-04-10', person: b.id }])
    const [job] = await claim()
    assert.equal(job.token, 'test-' + b.id)
    assert.equal((await resolve(b, job))[0].user_id, a.id)
    assert.deepEqual(await resolve(c, job), [])
    await complete(a, '2027-04-11 06:00')
    assert.deepEqual(await resolve(b, job), [])
    assert.deepEqual(await claim(), [])
  })
  await t.test(
    'N2 · reciprocal nudges, concurrent replay, token transfer and tap after exit',
    async () => {
      const [a, b, c] = await people('Ama', 'Jo', 'Cai')
      const copy = await connect('authenticated', a.id)
      await clock('2027-05-01 06:00')
      const group = await a.create()
      const token = await a.invite(group)
      await b.join(token)
      const room = await a.groupRoom(group)
      await register(b, 'phone')
      await register(b, 'tablet')
      const request = randomUUID()
      const send = (q) => value(q, "select send_nudge($1,$2,'reminder',$3)", room, b.id, request)
      const [id, replayed] = await Promise.all([send(a.q), send(copy)])
      assert.equal(id, replayed)
      assert.equal(
        await value(admin, 'select count(*)::int from notification_jobs where nudge_id=$1', id),
        2,
      )
      await register(c, 'phone')
      const [job] = await claim()
      assert.equal(job.token, 'tablet')
      assert.deepEqual(await claim(), [])
      assert.deepEqual(await resolve(b, job), [{ kind: 'nudge', user_id: a.id, chat_id: room }])
      assert.deepEqual(await resolve(c, job), [])
      await b.q("select send_nudge($1,$2,'encouragement',gen_random_uuid())", room, a.id)
      assert.equal((await a.q('select * from nudges')).length, 2)
      assert.deepEqual(await claim(), [])
      await clock('2027-05-01 06:01')
      await b.leave(group)
      assert.deepEqual(await resolve(b, job), [])
      await b.join(token)
      assert.deepEqual(await b.q('select * from nudges'), [])
      assert.deepEqual(await a.q('select * from nudges'), [])
      await assert.rejects(send(a.q), /Request conflict/)
      assert.deepEqual(await resolve(b, job), [])
      assert.deepEqual(await claim(), [])
    },
  )
})
