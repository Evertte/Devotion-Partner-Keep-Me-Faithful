// Real application components with the existing M1 host doubles. The database
// suite exercises the same command contracts with actual policies and locks.
const { test } = require('node:test')
const assert = require('node:assert/strict')
const { act } = require('react-test-renderer')
const { randomUUID } = require('node:crypto')
const { setup, runtime, profiles, settings, Launch } = require('../m1/render.cjs')
const { supabase } = require('../../app/src/data/client.ts')
const { receiveLink } = require('../../app/src/features/groups/links.ts')
const { Reflection } = require('../../app/src/features/chat/Reflection.tsx')

const pair = { id: 'pair', group_id: 'group', started_at: '2027-01-01T06:00Z' }
const group = { id: 'group', name: 'Morning', mode: 'manual', admin_id: 'b' }
const groupRoom = { id: 'chat', group_id: 'group', pair_id: null }
const pairRoom = { id: 'private', pair_id: 'pair', group_id: null }
const members = ['a', 'b'].map((user_id) => ({
  id: 'interval-' + user_id,
  user_id,
  group_id: 'group',
  left_at: null,
}))
const people = ['a', 'b'].map((user_id) => ({ pair_id: 'pair', user_id }))
const incoming = {
  id: 'first',
  author_id: 'b',
  display_name: 'Jo',
  body: 'Praying together',
  passage: 'John 1',
}
function phone(t, os = 'ios') {
  const ui = setup(t, os)
  runtime.session = { user: { id: 'a' } }
  runtime.permission = { granted: false, canAskAgain: false }
  for (const id of ['a', 'c']) {
    profiles.set(id, { user_id: id, display_name: id === 'a' ? 'Ama' : 'Cai', intent: 'solo' })
    settings.set(id, { user_id: id, zone: 'UTC', local_time: '06:00', minutes: 1, plan_id: null })
  }
  const db = {
    chats: [groupRoom],
    groups: [group],
    group_members: members,
    pairs: [],
    pair_members: [],
    grace_rules: [
      { id: 'rule', group_id: 'group', effective_at: '2027-01-01', days: 1, ends_at: null },
    ],
    nudges: [],
    reactions: [],
    sessions: [],
    devotion_days: [],
    streaks: ['a', 'c'].map((user_id) => ({ user_id, current_days: 0, consecutive_misses: 0 })),
  }
  const state = {
    db,
    calls: [],
    history: [incoming],
    active: new Set(),
    pair() {
      db.chats = [groupRoom, pairRoom]
      db.pairs = [pair]
      db.pair_members = people
    },
    onlyGroup() {
      db.chats = [groupRoom]
      db.pairs = []
      db.pair_members = []
    },
    emit() {
      return act(async () => {
        for (const channel of state.active)
          channel.callback({ new: { body: 'Unverified stream data' } })
      })
    },
  }
  const source = supabase.from.bind(supabase)
  t.mock.method(supabase, 'from', (table) => {
    if (!Object.hasOwn(db, table)) return source(table)
    let rows = db[table],
      one = false,
      remove = false
    return {
      order() {
        return this
      },
      select() {
        return this
      },
      range(a, b) {
        rows = rows.slice(a, b + 1)
        return this
      },
      limit(n) {
        return this.range(0, n - 1)
      },
      eq(k, v) {
        rows = rows.filter((row) => row[k] === v)
        return this
      },
      is(k, v) {
        return this.eq(k, v)
      },
      not(k, _, v) {
        rows = rows.filter((row) => row[k] !== v)
        return this
      },
      in(k, values) {
        rows = rows.filter((row) => values.includes(row[k]))
        return this
      },
      single() {
        one = true
        return this
      },
      maybeSingle() {
        return this.single()
      },
      async insert(item) {
        db[table].push(item)
        return {}
      },
      delete() {
        remove = true
        return this
      },
      match(item) {
        for (const [k, v] of Object.entries(item)) this.eq(k, v)
        return this
      },
      async throwOnError() {
        if (remove) db[table] = db[table].filter((r) => !rows.includes(r))
        return { data: structuredClone(one ? (rows[0] ?? null) : rows) }
      },
    }
  })
  // Stand in for Realtime. Only the RPC result may enter the rendered feed.
  supabase.channel = () => ({
    on(_, filter, callback) {
      this.filter = filter
      this.callback = callback
      return this
    },
    subscribe() {
      state.active.add(this)
      return this
    },
  })
  supabase.removeChannel = (channel) => state.active.delete(channel)
  t.after(() => {
    delete supabase.channel
    delete supabase.removeChannel
  })
  const respond = {
    solo_prompt: ({ p_shown }) => {
      if (p_shown) state.solo = false
      return !!state.solo
    },
    issue_invite: () => ({ token: 'b'.repeat(32), expires_at: '2027-01-01T06:00Z' }),
    accept_grace: ({ p_rule_id }) => {
      const pending = db.grace_rules.find((r) => r.id === p_rule_id)
      if (!pending) throw Error('Proposal changed')
      db.grace_rules = [{ ...pending, effective_at: '2027-02-01' }]
    },
    friend_progress: ({ p_user_id }) => ({
      display_name: p_user_id === 'a' ? 'Ama' : 'Jo',
      current_days: 1,
      missed_days: [],
    }),
    check_invite: ({ p_accept }) => {
      if (p_accept) {
        db.chats = [groupRoom]
        db.groups = [group]
        db.group_members = members
      }
      return {
        kind: 'group',
        status: p_accept ? 'joined' : 'ready',
        context_id: p_accept ? 'group' : null,
      }
    },
    pending_match: () => (db.pairs.length ? [] : people.map((p) => ({ ...p, confirmed: false }))),
    match_options: () => [],
    confirm_match: () => {
      state.pair()
      return true
    },
    chat_history: () => state.history,
    reflection_status: () => state.saved ?? null,
    resolve_notification: () => state.event ?? null,
    send_message: (args) => {
      state.history.unshift({
        id: 'second',
        display_name: 'Ama',
        author_id: 'a',
        request_id: args.p_request_id,
        reply_to: args.p_reply_to,
        reply_name: 'Jo',
        body: args.p_body,
      })
      throw Error('Lost reply')
    },
  }
  t.mock.method(supabase, 'rpc', (name, args) => {
    state.calls.push({ name, args })
    if (name === 'send_nudge') return Promise.resolve({ data: 'nudge' })
    if (name === 'post_reflection') return state.post(args)
    return {
      single() {
        return this
      },
      maybeSingle() {
        return this
      },
      async throwOnError() {
        return { data: structuredClone(await respond[name](args)) }
      },
    }
  })
  const calls = (name) => state.calls.filter((r) => r.name === name).map((r) => r.args)
  return { ui, state, calls }
}

test('U1 · explicit invitation, member consent, grace and encouragement with push off', async (t) => {
  const { ui, state, calls } = phone(t)
  state.db.chats = []
  state.db.groups = []
  state.db.group_members = []
  await ui.mount()
  await ui.tap('Partners and groups')
  assert.match(ui.text(), /No groups yet/)
  assert.match(ui.text(), /Notifications are off/)
  const link = 'devotionpartner://invite/' + 'a'.repeat(32)
  await act(async () => {
    receiveLink(link)
  })
  assert.match(ui.text(), /Join this group\?/)
  assert.doesNotMatch(ui.text(), /Morning|Jo\b|aaaa/)
  assert.deepEqual(
    calls('check_invite').map((c) => c.p_accept),
    [false],
  )
  await ui.tap('Join group')
  assert.deepEqual(
    calls('check_invite').map((c) => c.p_accept),
    [false, true],
  )
  assert.match(ui.text(), /Waiting for a partner/)
  assert(!ui.labels().includes('Partner chat'))
  await ui.tap('Review match')
  assert(!ui.labels().includes('Save method'))
  await ui.tap('Confirm match')
  assert.deepEqual(calls('confirm_match'), [{ p_pair_id: 'pair' }])
  assert(ui.labels().includes('Partner chat'))
  await ui.tap('Grace period · 1 day')
  assert(!ui.labels().includes('Save grace period'))
  assert.match(ui.text(), /Active · 1 day/)
  await ui.tap(/^Back/)
  await ui.tap('View Jo')
  await ui.tap('Send a nudge')
  await ui.tap('Send to Jo')
  assert.equal(calls('send_nudge').length, 0)
  await ui.radio(0)
  await ui.tap('Send to Jo')
  assert.match(ui.text(), /Nudge sent/)
  const [send] = calls('send_nudge')
  assert.equal(send.p_kind, 'encouragement')
  assert.equal(send.p_chat_id, 'chat')
  assert.equal(send.p_recipient_id, 'b')
  assert.equal(state.active.size, 0)
})

test('U2 · chat reply, reactions, reconnect, access loss and account change', async (t) => {
  const { ui, state, calls } = phone(t, 'android')
  await ui.mount()
  async function open() {
    await ui.tap('Chats')
    await ui.tap('Group · Morning')
    assert.equal(state.active.size, 1)
    assert.match(ui.text(), /Praying together/)
  }
  await ui.tap('Partners and groups')
  await open()
  await ui.tap(/^Prayer 0/)
  assert.deepEqual(state.db.reactions, [{ message_id: 'first', user_id: 'a', emoji: '🙏' }])
  await ui.tap(/^Prayer 1 · Selected/)
  assert.deepEqual(state.db.reactions, [])
  await ui.tap(/^Reply to Jo/)
  await ui.fill('Message', 'Thank you')
  await ui.tap('Send')
  assert.equal(calls('send_message')[0].p_reply_to, 'first')
  assert.equal(ui.field('Message').props.value, '')
  await state.emit()
  assert.equal(ui.text().split('Thank you').length, 2)
  assert.doesNotMatch(ui.text(), /Unverified/)
  await ui.fill('Message', 'Still writing')
  runtime.offline = true
  await ui.redraw(Launch)
  assert.match(ui.text(), /Reconnect to continue/)
  assert.doesNotMatch(ui.text(), /Thank you|Praying together/)
  assert.equal(state.active.size, 0)
  state.history.unshift({ ...incoming, id: 'third', body: 'After reconnect' })
  runtime.offline = false
  await ui.redraw(Launch)
  assert.match(ui.text(), /After reconnect/)
  assert.equal(ui.field('Message').props.value, 'Still writing')
  state.db.group_members = []
  state.db.chats = []
  await state.emit()
  assert.match(ui.text(), /no longer available/)
  assert.equal(state.active.size, 0)
  state.db.group_members = members.map((m) => ({ ...m, id: m.id + '2' }))
  state.db.chats = [groupRoom]
  state.history = [incoming]
  await ui.foreground()
  await open()
  assert.equal(ui.field('Message').props.value, '')
  await ui.fill('Message', 'Draft for Ama')
  await ui.login('c')
  assert.equal(state.active.size, 0)
  assert.equal(ui.field('Message'), undefined)
  assert.doesNotMatch(ui.text(), /Praying together|Morning|Draft for Ama/)
})

test('U2 · expired selection retains draft and lost confirmation cannot move the card', async (t) => {
  const { ui, state, calls } = phone(t)
  state.pair()
  let opened
  await ui.mount(Reflection, {
    id: 'a',
    session: 'session',
    offline: false,
    conversation: (room) => {
      opened = room.id
    },
  })
  assert.match(ui.text(), /Choose one chat before posting/)
  await ui.fill('Reflection (optional)', 'Kept words')
  await ui.radio(1)
  state.post = async () => {
    state.onlyGroup()
    return { error: { message: 'Room unavailable' } }
  }
  await ui.tap('Post to Pair · Morning · Jo')
  assert.match(ui.text(), /Your audience changed/)
  assert.equal(ui.field('Reflection (optional)').props.value, 'Kept words')
  assert.equal(opened, undefined)
  assert.equal(calls('post_reflection').length, 1)
  assert(!ui.labels().includes('Post to Group · Morning'))
  await ui.radio(0)
  state.post = async () => {
    state.saved = { status: 'posted', chat_id: 'chat' }
    throw Error('Lost acknowledgement')
  }
  await ui.tap('Post to Group · Morning')
  assert.equal(ui.field('Reflection (optional)').props.editable, false)
  await ui.tap('Check again')
  assert.match(ui.text(), /Already posted/)
  await ui.tap('Open chat')
  assert.equal(opened, 'chat')
  assert.deepEqual(
    calls('post_reflection').map((a) => a.p_audience),
    [['pair'], ['interval-a', 'interval-b']],
  )
  assert.equal(calls('save_reflection').length, 0)
})

test('N2 · authorized and expired taps, sign-out and a different account', async (t) => {
  const { ui, state, calls } = phone(t)
  await ui.mount()
  const tap = () =>
    ui.tapNotification({ identifier: 'partner', content: { data: { event_id: randomUUID() } } })
  state.event = { kind: 'alert', chat_id: 'chat', user_id: 'b' }
  await tap()
  assert.match(ui.text(), /Jo could use some encouragement/)
  assert.equal(calls('send_nudge').length, 0)
  state.event = null
  await tap()
  assert.doesNotMatch(ui.text(), /Jo\b|Morning/)
  assert(ui.labels().includes('Partners and groups'))
  await ui.login(null)
  await tap()
  assert.equal(calls('resolve_notification').length, 2)
  await ui.login('c')
  assert.equal(calls('resolve_notification').length, 3)
  assert.doesNotMatch(ui.text(), /Jo\b|Morning/)
})

test('U1 · solo prompt is marked once and never issues a link on its own', async (t) => {
  const { ui, state, calls } = phone(t)
  state.solo = true
  state.db.chats = []
  state.db.groups = []
  state.db.group_members = []
  await ui.mount()
  assert.match(ui.text(), /Faith grows better together/)
  assert.deepEqual(
    calls('solo_prompt').map((c) => c.p_shown),
    [false, true],
  )
  await ui.tap('Not now')
  await ui.foreground()
  assert.doesNotMatch(ui.text(), /Faith grows better together/)
  await ui.tap('Partners and groups')
  await ui.tap('Invite a partner')
  assert.equal(calls('issue_invite').length, 0)
  await ui.tap('Create invitation')
  assert.equal(calls('issue_invite').length, 1)
  assert.match(ui.text(), /Invitation ready/)
  assert.doesNotMatch(ui.text(), /bbbb/)
  await ui.tap('Done')
  assert(!ui.labels().includes('Share link'))
})

test('U1 · stale direct grace version requires review before fresh acceptance', async (t) => {
  const { ui, state, calls } = phone(t)
  state.pair()
  state.db.pairs = [{ ...pair, group_id: null }]
  const rule = { id: 'active', days: 0, effective_at: '2027-01-01', ends_at: null, pair_id: 'pair' }
  const pending = { ...rule, id: 'pending', effective_at: null, days: 1, proposer_id: 'b' }
  state.db.grace_rules = [rule, pending]
  await ui.mount()
  await ui.tap('Partners and groups')
  await ui.tap('Direct partner · Jo')
  await ui.tap('Grace period')
  assert.match(ui.text(), /Active · 0 days[\s\S]*Proposed by Jo · 1 day/)
  state.db.grace_rules = [rule, { ...pending, id: 'next', days: 2 }]
  await ui.tap('Accept 1 day')
  assert.match(ui.text(), /proposal changed/)
  await ui.tap('Refresh')
  assert(!ui.labels().includes('Accept 1 day'))
  await ui.tap('Accept 2 days')
  assert.deepEqual(
    calls('accept_grace').map((arg) => arg.p_rule_id),
    ['pending', 'next'],
  )
  assert.match(ui.text(), /Active · 2 days/)
  assert.doesNotMatch(ui.text(), /Proposed by/)
})
