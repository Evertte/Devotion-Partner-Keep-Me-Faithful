const assert = require('node:assert/strict')
const { randomUUID } = require('node:crypto')

module.exports = async (t, admin, connect) => {
  const users = []
  for (const name of ['A', 'B', 'C', 'D', 'E', 'F']) {
    const id = randomUUID()
    await admin.query('insert into auth.users values ($1)', [id])
    const db = await connect()
    await db.query('set role authenticated')
    await db.query("select set_config('request.jwt.claim.sub',$1,false)", [id])
    const query = async (sql, ...params) => (await db.query(sql, params)).rows
    await query("insert into profiles(display_name,intent) values ($1,'solo')", name)
    await query("select save_devotion_settings('12:00','UTC',5)")
    users.push({
      id,
      query,
      one: async (...args) => (await query(...args))[0],
      invite: async (group = null) =>
        (await query('select * from issue_invite($1)', group))[0].token,
      redeem: async (token, accept = true) =>
        (await query('select * from check_invite($1,$2)', token, accept))[0],
    })
  }
  const [a, b, c, d, e, f] = users
  let partner, direct, group, code
  await t.test('one direct winner under race, isolated preview and retry', async () => {
    const token = await a.invite()
    assert.match(token, /^[a-f0-9]{32}$/)
    assert.equal((await a.redeem(token)).status, 'self')
    assert.deepEqual(await b.redeem(token, false), {
      status: 'ready',
      kind: 'direct',
      context_id: null,
    })
    assert.deepEqual(await b.query('select * from pairs'), [])
    const results = await Promise.all([b.redeem(token), c.redeem(token)])
    assert.deepEqual(results.map((row) => row.status).sort(), ['joined', 'used'])
    const winner = results.findIndex((row) => row.status === 'joined')
    partner = [b, c][winner]
    direct = results[winner].context_id
    assert.deepEqual(await partner.redeem(token), {
      status: 'existing',
      kind: 'direct',
      context_id: direct,
    })
    assert.equal((await partner.redeem(await a.invite())).status, 'existing')
    assert.equal((await a.query('select * from chats')).length, 1)
    await assert.rejects(a.query('select * from invites'), /permission denied/)
    await admin.query(
      "update invites set created_at=created_at-interval '8 days', expires_at=expires_at-interval '8 days'",
    )
    assert.equal((await f.redeem(token)).status, 'used')
    assert.equal((await f.redeem('missing')).status, 'invalid')
    assert.deepEqual(await f.query('select * from chats'), [])
  })

  await t.test('atomic creation, repeat join and group isolation', async () => {
    const request = randomUUID()
    const create = (days) =>
      a.one("select create_group($1,'Morning','auto',$2) as id", request, days)
    await assert.rejects(create(-1))
    assert.deepEqual(await a.query('select * from groups'), [])
    group = (await create(0)).id
    assert.equal((await create(0)).id, group)
    code = await a.invite(group)
    assert.deepEqual(await b.query('select * from groups'), [])
    await assert.rejects(b.invite(group))
    assert.equal((await b.redeem(code)).status, 'joined')
    assert.equal((await b.redeem(code)).status, 'existing')
    assert.equal((await a.query('select * from group_members')).length, 2)
    assert.equal((await b.one('select days from grace_rules where group_id=$1', group)).days, 0)
    assert.equal((await b.query('select * from chats where group_id=$1', group)).length, 1)
  })

  const members = async (user, g = group) =>
    user.query(
      'select user_id,pair_id,is_third from pair_members m join pairs p on p.id=m.pair_id where p.group_id=$1',
      g,
    )
  const leave = async (user, g) =>
    user.query(
      'select leave_group($1,(select id from group_members where group_id=$1 and user_id=auth.uid()))',
      g,
    )
  await t.test('stable pairs across 2–6, exit and fresh rejoin', async () => {
    const pair = (await members(a))[0].pair_id
    await c.redeem(code)
    const trio = await members(a)
    assert.equal(trio.length, 3)
    assert.equal(trio.find((x) => x.is_third).user_id, c.id)
    assert.notEqual(trio[0].pair_id, pair)
    await d.redeem(code)
    assert.deepEqual((await members(a)).map((x) => x.user_id).sort(), [a.id, b.id].sort())
    assert.deepEqual((await members(c)).map((x) => x.user_id).sort(), [c.id, d.id].sort())
    await e.redeem(code)
    const unaffected = (await members(a)).length === 2 ? a : c
    const before = await members(unaffected)
    await f.redeem(code)
    assert.deepEqual(await members(unaffected), before)
    assert.equal((await members(e))[0].pair_id, (await members(f))[0].pair_id)
    const revoked = await f.invite(group)
    await leave(f, group)
    assert.equal((await f.redeem(revoked)).status, 'revoked')
    assert.deepEqual(await members(f), [])
    await f.redeem(code)
    assert.equal((await f.redeem(revoked)).status, 'revoked')
    await assert.rejects(leave(a, group))
  })
  await t.test('manual split needs four confirmations across two private drafts', async () => {
    const g = (await a.one("select create_group(gen_random_uuid(),'Evening','manual',1) as id")).id
    const token = await a.invite(g)
    for (const user of [b, c]) await user.redeem(token)
    const propose = async (user, ...others) =>
      (
        await user.one(
          'select propose_match($1,$2) as id',
          g,
          others.map((p) => p.id),
        )
      ).id
    const confirm = async (user, id) => (await user.one('select confirm_match($1) ok', id)).ok
    const first = await propose(a, b)
    assert.equal(await confirm(a, first), false)
    assert.equal(await confirm(a, first), false)
    await assert.rejects(confirm(c, first))
    assert.equal(await confirm(b, first), true)
    const trio = await propose(b, a, c)
    for (const user of [c, b]) assert.equal(await confirm(user, trio), false)
    assert.equal((await members(a, g))[0].pair_id, first)
    assert.equal(await confirm(a, trio), true)
    await d.redeem(token)
    const split = await propose(d, c)
    const original = (await a.one('select * from pending_match($1)', g)).pair_id
    assert.notEqual(split, original)
    assert.equal(await confirm(a, original), false)
    assert.equal(await confirm(d, split), false)
    assert.equal(await confirm(b, original), false)
    assert.equal((await members(a, g))[0].pair_id, trio)
    assert.equal(await confirm(c, split), true)
    assert.equal((await members(a, g))[0].pair_id, original)
    assert.equal((await members(d, g))[0].pair_id, split)
    await e.redeem(token)
    const stale = await propose(e, a, b)
    await leave(e, g)
    await assert.rejects(confirm(a, stale))
    assert.equal((await members(a, g))[0].pair_id, original)
  })

  const room = (await a.one('select id from chats where group_id=$1', group)).id
  await t.test('admin-only group grace and independent versioned direct agreements', async () => {
    await assert.rejects(b.query('select set_group_grace($1,1)', group))
    await a.query('select set_group_grace($1,2)', group)
    const first = (await a.one('select propose_grace($1,1) id', direct)).id
    await assert.rejects(a.query('select accept_grace($1)', first))
    const next = (await partner.one('select propose_grace($1,0,$2) id', direct, first)).id
    await assert.rejects(partner.query('select accept_grace($1)', first))
    await a.query('select accept_grace($1)', next)
    await a.query('select propose_grace($1,3)', direct)
    assert.deepEqual(
      await a.query(
        'select days from grace_rules where pair_id=$1 and ends_at is null order by days',
        direct,
      ),
      [{ days: 0 }, { days: 3 }],
    )
    assert.deepEqual(await f.query('select days from grace_rules where ends_at is null'), [
      { days: 2 },
    ])
    await assert.rejects(a.query('select propose_grace($1,0)', (await members(a))[0].pair_id))
  })
  await t.test('missed dates require full overlapping days and disappear on rejoin', async () => {
    const get = () =>
      f.one(
        'select display_name,current_days,missed_days::text from friend_progress($1,$2)',
        room,
        a.id,
      )
    await admin.query(
      'update group_members set joined_at=current_date-4 where group_id=$1 and left_at is null and user_id in ($2,$3)',
      [group, a.id, f.id],
    )
    await admin.query(
      "insert into devotion_days(user_id,local_day,zone,opens_at,closes_at,closed_at) select $1,current_date-n,'UTC',current_date-n,current_date-n+1,now() from generate_series(1,5) n",
      [a.id],
    )
    const progress = await get()
    assert.equal(progress.display_name, 'A')
    assert.equal(progress.current_days, 0)
    assert.equal(progress.missed_days.split(',').length, 4)
    await leave(f, group)
    await assert.rejects(get())
    await f.redeem(code)
    assert.equal((await get()).missed_days, '{}')
  })

  await t.test(
    'only authorized, visible parents can be read, replied to and reacted to',
    async () => {
      const request = randomUUID()
      const send = () => a.one("select send_message($1,$2,'Hello') id", room, request)
      const parent = await send()
      assert.deepEqual(await send(), parent)
      const directRoom = (await a.one('select id from chats where pair_id=$1', direct)).id
      await assert.rejects(
        a.query("select send_message($1,gen_random_uuid(),'No',$2)", directRoom, parent.id),
      )
      await f.query("insert into reactions(message_id,emoji) values($1,'❤️')", parent.id)
      await assert.rejects(
        f.query(
          "insert into reactions(message_id,user_id,emoji) values($1,$2,'🙏')",
          parent.id,
          a.id,
        ),
      )
      await assert.rejects(
        f.query("insert into reactions(message_id,emoji) values($1,'!')", parent.id),
      )
      assert.deepEqual(await a.query('delete from reactions returning *'), [])
      await leave(f, group)
      assert.deepEqual(await f.query('select * from messages'), [])
      await f.redeem(code)
      await a.query("select send_message($1,gen_random_uuid(),'Reply',$2)", room, parent.id)
      assert.deepEqual(await f.query('select * from chat_history($1)', room), [])
      assert.deepEqual(await f.query('select * from messages'), [])
      assert.deepEqual(await f.query('select * from reactions'), [])
      await assert.rejects(
        f.query("insert into reactions(message_id,emoji) values($1,'🙏')", parent.id),
      )
      await assert.rejects(
        f.query("select send_message($1,gen_random_uuid(),'No',$2)", room, parent.id),
      )
      assert.equal((await b.one('select * from chat_history($1)', room)).reply_name, 'A')
    },
  )
  await t.test(
    'one confirmed audience, changed membership, fresh retry and prior privacy',
    async () => {
      const session = async () =>
        (
          await admin.query(
            "insert into sessions(user_id,request_id,target_s,active_s,state,translation,passage,finished_at) values($1,gen_random_uuid(),1,1,'finished','WEB','John 1',now()) returning id",
            [f.id],
          )
        ).rows[0].id
      const privateId = await session()
      const sharedId = await session()
      const audience = async () =>
        (await f.query('select id from group_members where group_id=$1', group)).map((x) => x.id)
      const previous = await audience()
      const request = randomUUID()
      const post = (who, id = sharedId) =>
        f.one("select post_reflection($1,$2,$3,'Card',$4) id", room, request, id, who)
      await leave(f, group)
      await f.query("select save_reflection($1,'Journal')", privateId)
      await f.redeem(code)
      await assert.rejects(post(previous), /Audience changed/)
      const current = await audience()
      await assert.rejects(post(current, privateId), /Reflection already saved/)
      const card = await post(current)
      assert.deepEqual(await post(current), card)
      assert.deepEqual(await a.query('select body from reflections'), [{ body: 'Card' }])
      assert.deepEqual(
        await a.query('select passage,body from chat_history($1) where id=$2', room, card.id),
        [{ passage: 'John 1', body: 'Card' }],
      )
      await leave(f, group)
      assert.deepEqual(await f.query('select * from reflection_status($1)', sharedId), [
        { status: 'posted', chat_id: null },
      ])
      assert.deepEqual(await f.query('select body from reflections'), [{ body: 'Journal' }])
      await f.redeem(code)
      assert.deepEqual(await f.query('select body from reflections'), [{ body: 'Journal' }])
    },
  )

  await t.test('expired invitation, solo eligibility and failed redemption throttle', async () => {
    const token = await a.invite(group)
    await admin.query(
      "update invites set created_at=created_at-interval '8 days', expires_at=expires_at-interval '8 days' where group_id=$1",
      [group],
    )
    await leave(f, group)
    assert.equal((await f.redeem(token)).status, 'expired')
    assert.equal((await f.one('select solo_prompt(false) ok')).ok, false)
    await admin.query("update profiles set intent_at=now()-interval '8 days'")
    assert.equal((await a.one('select solo_prompt(false) ok')).ok, false)
    assert.equal((await f.one('select solo_prompt(false) ok')).ok, true)
    assert.equal((await f.one('select solo_prompt(true) ok')).ok, true)
    assert.equal((await f.one('select solo_prompt(false) ok')).ok, false)
    for (let n = 0; n < 30; n++) await f.redeem('invalid')
    assert.equal((await f.redeem(token)).status, 'limited')
  })
}
