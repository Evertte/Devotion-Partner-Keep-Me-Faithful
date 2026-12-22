// Run with the same NODE_PATH and LC_ALL as tests/m1/database.test.cjs.
// Creates an isolated Unix-socket cluster. No app configuration or live keys.
const { test } = require('node:test')
const assert = require('node:assert/strict')
const { randomUUID } = require('node:crypto')
const { mkdtempSync, readdirSync, readFileSync } = require('node:fs')
const { tmpdir } = require('node:os')
const { join } = require('node:path')
const { default: EmbeddedPostgres } = require('embedded-postgres')

test('M2 and M3 database and concurrent commands', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'm2-'))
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
  const connections = []
  t.after(async () => {
    await Promise.all(connections.map((c) => c.end()))
    await pg.stop()
  })
  async function connect() {
    const c = pg.getPgClient('postgres', dir)
    await c.connect()
    connections.push(c)
    await c.query("set timezone='UTC'; set statement_timeout='10s'; set plpgsql.check_asserts=on")
    return c
  }
  const admin = await connect()
  const id = randomUUID()
  await admin.query(`
    create role anon;
    create role authenticated;
    create role service_role;
    create schema auth;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth to authenticated, anon;
  `)
  const migrations = join(__dirname, '../migrations')
  for (const name of readdirSync(migrations)
    .filter((n) => n.endsWith('.sql'))
    .sort()) {
    await admin.query(readFileSync(join(migrations, name), 'utf8'))
    if (name === '20261221000400_settings.sql') {
      await admin.query('insert into auth.users values ($1)', [id])
      await admin.query(
        "insert into devotion_settings(user_id,local_time,zone,minutes,created_at) values($1,'08:10','UTC',1,'2020-01-01')",
        [id],
      )
    }
  }
  await t.test('M1 settings preserved and no pre-activation misses', async () => {
    const { rows } = await admin.query(`
      select d.local_day=current_date+1 as starts_tomorrow, d.closed_at,
        s.suppress_silent, s.minutes, s.local_time::text from devotion_days d
        join devotion_settings s using(user_id)
    `)
    assert.deepEqual(rows, [
      {
        starts_tomorrow: true,
        closed_at: null,
        suppress_silent: false,
        minutes: 1,
        local_time: '08:10:00',
      },
    ])
  })
  for (const name of ['habit.sql', 'grace.sql']) {
    await t.test(name, async () => {
      await admin.query(readFileSync(join(__dirname, name), 'utf8'))
    })
  }

  await require('./relationships.cjs')(t, admin, connect)
  await require('./delivery.cjs')(t, admin, connect)

  // From here the private clock is fixed per connection on this disposable
  // database. Run from yesterday's open day into midnight on the third day.
  await admin.query(`
    create or replace function devotion_private.server_time() returns timestamptz
    language sql volatile set search_path = '' as $$
      select (current_date+2)::timestamp + current_setting('test.clock_shift')::interval
    $$;
    set test.clock_shift='0 seconds';
  `)
  const phone = await connect()
  const retry = await connect()
  for (const c of [phone, retry]) {
    await c.query("set role authenticated; set test.clock_shift='-60 seconds'")
    await c.query("select set_config('request.jwt.claim.sub',$1,false)", [id])
  }
  async function start(c) {
    const { rows } = await c.query("select * from start_devotion(gen_random_uuid(),'KJV','John 1')")
    return rows[0]
  }
  let session
  await t.test('concurrent starts share a single snapshot', async () => {
    const [a, b] = await Promise.all([start(phone), start(retry)])
    assert.deepEqual(a, b)
    session = a
  })
  await t.test('two simultaneous finishes and the scheduled worker at midnight', async () => {
    async function advance(c, action, seq, offset) {
      await c.query("select set_config('test.clock_shift',$1,false)", [offset + ' seconds'])
      const { rows } = await c.query('select * from advance_devotion($1,$2,$3,$4,$5)', [
        session.id,
        action,
        seq,
        action === 'resume' ? 0 : 15,
        session.last_tick,
      ])
      return rows[0]
    }
    session = await advance(phone, 'resume', 1, -60)
    for (let n = 1; n <= 3; n++) {
      session = await advance(phone, 'tick', n + 1, -60 + n * 15)
    }
    assert.equal(Number(session.active_s), 45)
    const [a, b] = await Promise.all([
      advance(phone, 'finish', 5, 0),
      advance(retry, 'finish', 5, 0),
      admin.query('select devotion_private.close_due_days()'),
    ])
    assert.deepEqual(a, b)
    assert.equal(a.state, 'finished')
    const { rows } = await phone.query(`
      select local_day-current_date as offset_days, closed_at is not null as closed, session_id
      from devotion_days order by local_day
    `)
    assert.deepEqual(rows, [
      { offset_days: 1, closed: true, session_id: null },
      { offset_days: 2, closed: false, session_id: a.id },
    ])
    const summary = await phone.query('select current_days, consecutive_misses from streaks')
    assert.deepEqual(summary.rows, [{ current_days: 1, consecutive_misses: 0 }])
  })
})
