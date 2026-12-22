// Runs only against a disposable local cluster. Never reads app configuration.
const { test } = require('node:test')
const assert = require('node:assert/strict')
const { randomUUID } = require('node:crypto')
const { mkdtempSync, readdirSync, readFileSync } = require('node:fs')
const { tmpdir } = require('node:os')
const { join } = require('node:path')
const { default: EmbeddedPostgres } = require('embedded-postgres')
const plan = require('../../app/assets/plan.json')

test('M1 database policies and durable settings', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'm1-'))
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
  t.after(() => pg.stop())

  const a = randomUUID(),
    b = randomUUID(),
    draft = randomUUID()
  async function connect(role, subject) {
    const db = pg.getPgClient('postgres', dir)
    await db.connect()
    if (role) {
      await db.query('set role ' + role)
      if (subject) await db.query("select set_config('request.jwt.claim.sub',$1,false)", [subject])
      const identity = await db.query('select current_user, auth.uid() as id')
      assert.deepEqual(identity.rows, [{ current_user: role, id: subject ?? null }])
    }
    return db
  }
  const admin = await connect()
  try {
    t.diagnostic((await admin.query('show server_version')).rows[0].server_version)
    await admin.query(`
      create role anon;
      create role authenticated;
      create schema auth;
      create table auth.users(id uuid primary key);
      create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
      grant usage on schema auth to authenticated, anon;
    `)
    const migrations = join(__dirname, '../../supabase/migrations')
    for (const file of readdirSync(migrations)
      .filter((f) => f.endsWith('.sql'))
      .sort())
      await admin.query(readFileSync(join(migrations, file), 'utf8'))
    await admin.query('insert into auth.users values ($1), ($2)', [a, b])
    await admin.query("insert into plans(id,title,starts_on) values($1,'draft',current_date)", [
      draft,
    ])
    await admin.query(
      "insert into plan_days(plan_id,ordinal,passage,prompt,prayer_points,minutes) values($1,1,'test','test',array['test'],10)",
      [draft],
    )
    const policies = await admin.query(
      "select relname from pg_class where relnamespace='public'::regnamespace and relkind='r' and not relrowsecurity",
    )
    assert.deepEqual(policies.rows, [])
  } finally {
    await admin.end()
  }

  async function check(label, role, subject, run) {
    await t.test(label, async () => {
      const db = await connect(role, subject)
      const query = async (sql, ...values) => (await db.query(sql, values)).rows
      const denied = (sql, ...args) => assert.rejects(query(sql, ...args), { code: '42501' })
      try {
        await run(query, denied)
      } finally {
        await db.end()
      }
    })
  }
  const save = 'select * from save_devotion_settings($1,$2,$3,$4)'
  const valid = ['07:00', 'America/New_York', 10, null]
  const settings = 'select user_id,local_time::text,zone,minutes,plan_id from devotion_settings'
  await check('anonymous access denied', 'anon', null, async (_, denied) => {
    for (const name of ['profiles', 'devotion_settings', 'plans', 'plan_days'])
      await denied('select * from ' + name)
    await denied(save, ...valid)
  })
  await check(
    'authenticated role with missing subject cannot save',
    'authenticated',
    null,
    async (q) => {
      assert.deepEqual(await q(settings), [])
      await assert.rejects(q(save, ...valid), /Authentication required/)
    },
  )
  await check(
    'published catalog matches bundle, drafts invisible',
    'authenticated',
    a,
    async (q, denied) => {
      assert.deepEqual(await q('select id,title,starts_on::text from plans'), [
        { id: plan.id, title: plan.title, starts_on: plan.starts_on },
      ])
      assert.deepEqual(
        await q(
          'select id,ordinal,passage,prompt,prayer_points,minutes from plan_days order by ordinal',
        ),
        plan.days,
      )
      await denied('update plans set published=true')
      await denied('delete from plan_days')
      await denied('select * from auth.users')
    },
  )
  await check(
    'profile and settings writes, invalid edits are atomic',
    'authenticated',
    a,
    async (q, denied) => {
      await assert.rejects(q("insert into profiles(display_name) values('   ')"), { code: '23514' })
      await assert.rejects(q("insert into profiles(display_name,intent) values('A','other')"), {
        code: '23514',
      })
      await q("insert into profiles(display_name,intent) values('A','solo')")
      await q("update profiles set display_name='Ama',intent='partner'")
      await denied('update profiles set created_at=now()')
      await denied('delete from profiles')
      await denied(
        "insert into devotion_settings(user_id,local_time,zone,minutes) values($1,'12:00','UTC',1)",
        a,
      )
      await q(save, ...valid)
      await denied('update devotion_settings set minutes=9')
      await denied('delete from devotion_settings')
      const baseline = await q('select * from devotion_settings')
      for (const [values, reason] of [
        [['07:00', 'Bad/Zone', 1, null], /Invalid time zone/],
        [['07:00', 'UTC', null, draft], /Plan unavailable/],
        [['07:00', 'UTC', null, randomUUID()], /Plan unavailable/],
        [['07:00', 'UTC', 1, plan.id], { code: '23514' }],
        [['07:00', 'UTC', null, null], { code: '23514' }],
        [['07:00', 'UTC', 0, null], { code: '23514' }],
        [['07:00', 'UTC', -2, null], { code: '23514' }],
        [['07:00', 'UTC', 1.1, null], { code: '22P02' }],
        [['07:00:01', 'UTC', 1, null], { code: '23514' }],
        [['24:00', 'UTC', 1, null], { code: '23514' }],
      ]) {
        await assert.rejects(q(save, ...values), reason)
        assert.deepEqual(await q('select * from devotion_settings'), baseline)
      }
      await q(save, '08:15', 'Asia/Tokyo', null, plan.id)
    },
  )
  await check(
    'unrelated account cannot see, spoof or edit A',
    'authenticated',
    b,
    async (q, denied) => {
      assert.deepEqual(await q('select * from profiles'), [])
      assert.deepEqual(await q(settings), [])
      await denied("insert into profiles(user_id,display_name) values($1,'B')", a)
      assert.deepEqual(await q("update profiles set display_name='B' returning user_id"), [])
      await q("insert into profiles(display_name,intent) values('B','group')")
      await q(save, '22:00', 'UTC', 3, null)
      assert.deepEqual(await q(settings), [
        { user_id: b, local_time: '22:00:00', zone: 'UTC', minutes: 3, plan_id: null },
      ])
    },
  )
  await check(
    'reconnect A, first zone fixed and one goal retained',
    'authenticated',
    a,
    async (q) => {
      assert.deepEqual(
        await q(
          'select user_id,display_name,intent,intent_at is not null as stamped from profiles',
        ),
        [{ user_id: a, display_name: 'Ama', intent: 'partner', stamped: true }],
      )
      assert.deepEqual(await q(settings), [
        {
          user_id: a,
          local_time: '08:15:00',
          zone: 'America/New_York',
          minutes: null,
          plan_id: plan.id,
        },
      ])
    },
  )
})
