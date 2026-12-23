const { test } = require('node:test')
const assert = require('node:assert/strict')
const { act } = require('react-test-renderer')
const {
  setup,
  runtime,
  profiles,
  settings,
  plan,
  Launch,
  Reader,
  storage,
} = require('../m1/render.cjs')
const { supabase } = require('../../app/src/data/client.ts')
const { daily } = require('../../app/src/features/plans/daily.ts')
const { localDate } = require('../../app/src/data/calendar.ts')

// Script network outcomes at the same boundary used by the app. SQL permissions,
// concurrency, calendar and elapsed-time limits run separately in database.test.cjs.
// Since M4 a new devotion opens with the welcome and the prayer zone, a confirmed
// finish is celebrated before the reflection offer, and Today shows the road.
// The app remembers per session id which stage was reached, so each test has its own id.
let serial = 0
async function phone(t, { os = 'android', guided = false, suppressed = false } = {}) {
  const ui = setup(t, os)
  for (const id of ['A', 'B']) {
    profiles.set(id, { user_id: id, display_name: id, intent: 'partner' })
    settings.set(id, {
      user_id: id,
      zone: 'UTC',
      local_time: '06:00',
      minutes: guided ? null : 1,
      plan_id: guided ? plan.id : null,
      suppress_silent: suppressed && id === 'A',
    })
  }
  const date = localDate('UTC')
  const state = {
    id: 'session-' + ++serial,
    sessions: [],
    entries: [],
    days: [],
    statusReads: [],
    calls: [],
    failures: new Set(),
    summary: { user_id: 'A', current_days: 0, consecutive_misses: 0, last_complete: null },
  }
  const source = supabase.from.bind(supabase)
  t.mock.method(supabase, 'from', (table) => {
    const rows = {
      sessions: state.sessions,
      devotion_days: state.days,
      reflections: state.entries,
      chats: [],
      groups: [],
      group_members: [],
      pairs: [],
      pair_members: [],
      streaks: [state.summary, { user_id: 'B', current_days: 0, consecutive_misses: 0 }],
    }[table]
    if (!rows) return source(table)
    let result = rows
    const ordering = []
    let single = false
    return {
      select() {
        return this
      },
      eq(k, v) {
        result = result.filter((r) => r[k] === v)
        return this
      },
      is(k, v) {
        return this.eq(k, v)
      },
      not(k, _, v) {
        result = result.filter((r) => r[k] !== v)
        return this
      },
      gte(k, v) {
        result = result.filter((r) => r[k] >= v)
        return this
      },
      lte(k, v) {
        result = result.filter((r) => r[k] <= v)
        return this
      },
      order(k, { ascending = true } = {}) {
        // Later PostgREST order columns break ties in earlier columns.
        ordering.push([k, ascending])
        result = [...result].sort((a, b) => {
          for (const [key, asc] of ordering) {
            const delta = String(a[key]).localeCompare(String(b[key]))
            if (delta) return asc ? delta : -delta
          }
          return 0
        })
        return this
      },
      range(first, last) {
        result = result.slice(first, last + 1)
        return this
      },
      limit(count) {
        result = result.slice(0, count)
        return this
      },
      single() {
        single = true
        return this
      },
      maybeSingle() {
        single = true
        return this
      },
      async throwOnError() {
        if (state.failures.has(table)) throw Error('read failed')
        return { data: structuredClone(single ? (result[0] ?? null) : result) }
      },
    }
  })
  t.mock.method(supabase, 'rpc', (name, args) => {
    const id = runtime.session.user.id
    // The completion screen may check a saved result without repeating a command.
    if (name === 'reflection_status') {
      state.statusReads.push({ id, session: args.p_session_id })
      return {
        maybeSingle() {
          return this
        },
        async throwOnError() {
          if (state.failures.has(name)) throw Error('status unavailable')
          const entry = state.entries.find(
            (e) => e.author_id === id && e.session_id === args.p_session_id,
          )
          // This fixture has no current room memberships.
          return {
            data: entry ? { status: entry.chat_id ? 'posted' : 'private', chat_id: null } : null,
          }
        },
      }
    }
    state.calls.push({ name, args, id })
    if (name === 'save_reflection') {
      if (state.rejectSave) return Promise.resolve({ error: { code: 'rejected' } })
      state.entries.push({
        author_id: id,
        chat_id: null,
        id: 'entry',
        body: args.p_body,
        session_id: args.p_session_id,
        created_at: date + 'T12:00:00Z',
        sessions: state.sessions.find((s) => s.id === args.p_session_id),
      })
      if (state.loseSave) return Promise.reject(Error('lost save reply'))
      return Promise.resolve({ data: true })
    }
    return {
      single() {
        return this
      },
      async throwOnError() {
        if (name === 'suppress_silent_suggestion') {
          if (state.failChoice) throw Error('choice failed')
          settings.get(id).suppress_silent = true
          return {}
        }
        if (name === 'start_devotion') {
          const reading = guided ? daily(runtime.route.params.date) : null
          if (!state.sessions.length)
            state.sessions.push({
              id: state.id,
              user_id: id,
              request_id: args.p_request_id,
              translation: args.p_translation,
              passage: reading?.passage ?? args.p_passage,
              plan_day_id: reading?.id ?? null,
              state: 'paused',
              target_s: guided ? 600 : 60,
              active_s: 0,
              tick_seq: 0,
              finished_at: null,
              last_tick: null,
            })
          if (state.loseStart) throw Error('lost start reply')
          return { data: structuredClone(state.sessions[0]) }
        }
        if (name !== 'advance_devotion') throw Error(name)
        const row = state.sessions.find((s) => s.id === args.p_session_id && s.user_id === id)
        if (!row) throw Error('session unavailable')
        if (args.p_action === 'finish' && state.dropFinish) throw Error('not received')
        if (!row.finished_at && args.p_tick_seq === row.tick_seq + 1) {
          row.tick_seq++
          row.active_s += args.p_elapsed_s
          row.state = args.p_action === 'pause' ? 'paused' : 'running'
          row.last_tick = row.state === 'running' ? new Date(now).toISOString() : null
          if (row.active_s === row.target_s) {
            row.finished_at = date + 'T12:00:00Z'
            row.state = 'finished'
            state.summary = {
              user_id: id,
              current_days: 1,
              last_complete: date,
              consecutive_misses: 0,
            }
            state.days.push({ user_id: id, session_id: row.id, local_day: date, closed_at: null })
            if (state.loseFinish) throw Error('lost finish reply')
          }
        }
        return { data: structuredClone(row) }
      },
    }
  })

  let now = 0,
    pulse
  const interval = globalThis.setInterval
  t.mock.method(performance, 'now', () => now)
  t.mock.method(globalThis, 'setInterval', (fn, ms, ...args) => {
    if (ms !== 250) return interval(fn, ms, ...args)
    pulse = fn
    return null
  })
  async function elapse(seconds) {
    now += seconds * 1000
    await act(async () => pulse())
  }
  async function read() {
    await ui.tap(guided ? 'Read today’s passage' : 'Choose a passage')
    await ui.mount(Reader)
    await ui.radio(guided ? 0 : 1)
    if (guided) await ui.tap('Open passage')
    else {
      await ui.tap('Choose a book')
      await ui.tap(/^John,/)
      await ui.tap('Choose a chapter')
      await ui.tap(/^1,/)
      await ui.tap('Open chapter')
    }
  }
  const connection = async (online) => {
    runtime.offline = !online
    await ui.redraw(Reader)
  }
  const finish = async () => {
    for (let n = 0; n < (guided ? 40 : 4); n++) await elapse(15)
  }
  // Welcome → (silent suggestion, when not suppressed) → start.
  const begin = async () => {
    assert.match(ui.text(), /Take a deep breath\./)
    assert(!state.calls.some((c) => c.name === 'start_devotion'))
    await ui.tap('Begin with prayer')
  }
  // Prayer card → "Before you read" → the reader. The timer keeps its one session.
  const word = async () => {
    await ui.tap('Amen, open the Word')
    assert.match(ui.text(), /Before you read/)
    await ui.tap('Open the Word')
  }
  const enter = async () => {
    await begin()
    await word()
  }
  // The celebration comes once, before the reflection offer.
  const celebrated = async () => {
    assert.match(ui.text(), /1\nday faithful/)
    assert.doesNotMatch(ui.text(), /Devotion complete/)
    await ui.tap('Continue')
  }
  await ui.mount()
  await ui.login('A')
  return { ...ui, state, date, read, elapse, connection, finish, begin, word, enter, celebrated }
}

test('U1 · manual WEB, offline browsing, start retry, deliberate pause and return', async (t) => {
  const ui = await phone(t)
  assert.match(ui.text(), /Your road\nYour road starts with today\./)
  assert.doesNotMatch(ui.text(), /mornings? in a row/)
  assert.match(ui.text(), /No missed days/)
  assert(ui.labels().includes('Invite a partner'))
  runtime.offline = true
  await ui.read()
  assert.match(ui.text(), /In the beginning/)
  assert.match(ui.text(), /Connect to the internet to count time/)
  assert.doesNotMatch(ui.text(), /Start devotion/)
  assert.equal(ui.state.calls.length, 0)
  await ui.connection(true)
  await ui.tap(/^Start devotion, 1 minute /)
  await ui.begin()
  assert.equal(ui.state.calls.length, 0)
  ui.state.loseStart = true
  await ui.tap('Done')
  assert.match(ui.text(), /couldn’t confirm the start/)
  ui.state.loseStart = false
  await ui.tap('Try again')
  const requests = ui.state.calls.filter((c) => c.name === 'start_devotion')
  assert.equal(requests.length, 2)
  assert.equal(requests[0].args.p_request_id, requests[1].args.p_request_id)
  assert.match(ui.text(), /Take a moment to talk with God/)
  assert.match(ui.text(), /1:00 left · Counting/)
  await ui.word()
  assert.match(ui.text(), /John 1 · WEB/)
  assert.match(ui.text(), /What is one line you want to carry today\?/)
  await ui.elapse(10)
  await ui.tap('Pause')
  await ui.activity('background')
  await ui.elapse(600)
  await ui.foreground()
  assert.match(ui.text(), /Paused\n0:50 left/)
  await ui.tap('Resume devotion')
  await ui.elapse(5)
  assert.match(ui.text(), /0:45 left/)
  await ui.connection(false)
  assert.match(ui.text(), /0:50 left/)
  await ui.elapse(60)
  await ui.connection(true)
  assert.match(ui.text(), /Counting\n0:50 left/)
  await ui.elapse(5)
  await ui.activity('inactive')
  await ui.elapse(300)
  await ui.foreground()
  assert.match(ui.text(), /Counting\n0:45 left/)
  await ui.tap(/Back to Today/)
  await ui.mount()
  assert.match(ui.text(), /Paused · 0:45 left/)
  settings.get('A').minutes = 5
  await ui.tap('Resume devotion')
  await ui.mount(Reader)
  assert.match(ui.text(), /Counting\n0:45 left/)
  assert.match(ui.text(), /1 minute for Scripture/)
  for (let i = 0; i < 3; i++) await ui.elapse(15)
  await ui.celebrated()
  assert.match(ui.text(), /Devotion complete/)
  await ui.tap('Skip')
  await ui.mount()
  assert.match(ui.text(), /1 morning in a row/)
  assert.match(ui.text(), /Today’s step is done\. See you tomorrow\./)
  assert.equal(ui.state.entries.length, 0)
  assert.equal(settings.get('A').suppress_silent, false)
})

test('U1 · guided KJV, failed preference retry, plan prompts and 600 seconds', async (t) => {
  const ui = await phone(t, { guided: true, os: 'ios' })
  await ui.read()
  const reading = daily(runtime.route.params.date)
  await ui.tap(/^Start devotion, 10 minutes/)
  await ui.begin()
  ui.state.failChoice = true
  await ui.tap('Don’t remind me')
  assert.match(ui.text(), /couldn’t save your choice/)
  ui.state.failChoice = false
  await ui.tap('Try again')
  assert.equal(settings.get('A').suppress_silent, true)
  assert.equal(settings.get('B').suppress_silent, false)
  // The day's prayer points lead the prayer zone. Its question follows the passage.
  for (const text of reading.prayer_points) assert(ui.text().includes(text))
  assert.match(ui.text(), /10:00 left · Counting/)
  await ui.word()
  for (const text of [reading.passage + ' · KJV', reading.prompt])
    assert(ui.text().includes(text))
  assert.match(ui.text(), /Counting\n10:00 left/)
  await ui.finish()
  await ui.celebrated()
  assert.match(ui.text(), /Devotion complete/)
  assert.equal(ui.state.sessions[0].active_s, 600)
  assert.equal(runtime.announcements.filter((s) => s === 'Counting').length, 1)
})

for (const route of ['Today', 'reader']) {
  for (const committed of [false, true]) {
    test(
      'U2 · ' + route + ' resolves a lost ' + (committed ? 'reply' : 'finish request'),
      async (t) => {
        const ui = await phone(t, { suppressed: true })
        await ui.read()
        await ui.tap(/^Start devotion/)
        await ui.enter()
        ui.state.dropFinish = !committed
        ui.state.loseFinish = committed
        await ui.finish()
        assert.match(ui.text(), /still waiting for confirmation/)
        assert.doesNotMatch(ui.text(), /Reflection \(optional\)/)
        assert.equal(await storage.getItem('finish.A'), ui.state.id)
        await ui.tap('Back to Today')
        await ui.mount()
        assert.match(ui.text(), /still waiting for confirmation/)
        if (route === 'reader') await ui.read()
        const count = ui.state.calls.length
        await ui.tap('Try again')
        if (route === 'Today') await ui.mount(Reader)
        assert.equal(ui.state.calls.length, count)
        assert.equal(await storage.getItem('finish.A'), null)
        if (!committed) {
          assert.match(ui.text(), /Paused\n0:15 left/)
          await ui.elapse(60)
          assert.equal(ui.state.calls.length, count)
          ui.state.dropFinish = false
          await ui.tap('Resume devotion')
          await ui.elapse(15)
        }
        await ui.celebrated()
        assert.match(ui.text(), /Devotion complete/)
        assert.equal(ui.state.days.length, 1)
      },
    )
  }
}

test('U2 · Today refresh failures hide old status and retain the reader', async (t) => {
  const ui = await phone(t)
  Object.assign(ui.state.summary, { current_days: 4 })
  await ui.foreground()
  assert.match(ui.text(), /4 mornings in a row\nToday’s step is waiting\./)
  ui.state.failures = new Set(['streaks', 'sessions', 'devotion_days'])
  await ui.foreground()
  assert.match(ui.text(), /couldn’t load your streak/)
  assert.match(ui.text(), /couldn’t check your devotion/)
  assert.match(ui.text(), /couldn’t load missed days/)
  assert.match(ui.text(), /Choose a passage/)
  assert.doesNotMatch(ui.text(), /4 days|0 days|mornings? in a row|step is|road starts|No missed days|Open a passage to start/)
  ui.state.failures.clear()
  Object.assign(ui.state.summary, { current_days: 0, consecutive_misses: 2 })
  for (const d of ['2026-10-12', '2026-10-13'])
    ui.state.days.push({ user_id: 'A', local_day: d, closed_at: d, session_id: null })
  for (const section of ['streak', 'devotion', 'missed days'])
    await ui.tap('Try again, check ' + section)
  assert.match(ui.text(), /Your road\nStart a new road today\./)
  assert.doesNotMatch(ui.text(), /mornings? in a row|missed your|behind/)
  assert.match(ui.text(), /October 13, 2026\nOctober 12, 2026/)
})

test('U3 · a failed chat lookup keeps credit and Skip until retry confirms a private destination', async (t) => {
  const ui = await phone(t, { suppressed: true })
  await ui.read()
  await ui.tap(/^Start devotion/)
  await ui.enter()
  ui.state.failures.add('chats')
  await ui.finish()
  await ui.celebrated()
  assert.match(ui.text(), /Devotion complete/)
  assert.match(ui.text(), /couldn’t check your chats. Your devotion still counts/)
  assert(ui.labels().includes('Skip'))
  assert(!ui.labels().includes('Save to journal'))
  assert.doesNotMatch(ui.text(), /Only you can read this/)
  ui.state.failures.clear()
  await ui.tap('Try again')
  assert.match(ui.text(), /My journal · Only you can read this/)
  assert(ui.labels().includes('Save to journal'))
  assert(!ui.labels().some((s) => s.startsWith('Post')))
  await ui.tap('Skip')
  assert.equal(ui.state.days.length, 1)
  assert.equal(ui.state.entries.length, 0)
  assert(!ui.state.calls.some((c) => c.name.endsWith('_reflection')))
})

test('U3 · recovering a finish with a private entry opens only the journal', async (t) => {
  const ui = await phone(t, { suppressed: true })
  await ui.read()
  await ui.tap(/^Start devotion/)
  await ui.enter()
  ui.state.loseFinish = true
  await ui.finish()
  // A second device saved the reflection after this phone lost the finish reply.
  const [session] = ui.state.sessions
  ui.state.entries.push({
    id: 'old',
    session_id: session.id,
    author_id: 'A',
    chat_id: null,
    body: 'Already saved privately',
    created_at: session.finished_at,
    sessions: session,
  })
  ui.state.failures.add('chats')
  await ui.tap('Try again')
  await ui.celebrated()
  assert.match(ui.text(), /Already in your journal/)
  assert(!ui.field('Reflection (optional)'))
  await ui.tap('My journal')
  assert.match(ui.text(), /Already saved privately/)
  assert(!ui.labels().some((s) => /Post|Share/.test(s)))
  assert(!ui.state.calls.some((c) => c.name.endsWith('_reflection')))
})

test('U3 · blank, rejected, then lost save reply, journal retry and sign-out', async (t) => {
  const ui = await phone(t, { suppressed: true })
  await ui.read()
  await ui.tap(/^Start devotion/)
  await ui.enter()
  await ui.finish()
  await ui.celebrated()
  const field = 'Reflection (optional)'
  assert.match(ui.text(), /My journal · Only you can read this/)
  await ui.fill(field, '  \n')
  await ui.tap('Save to journal')
  assert.match(ui.text(), /Write a reflection or choose Skip/)
  const draft = 'First line\nSecond line'
  await ui.fill(field, draft)
  ui.state.rejectSave = true
  await ui.tap('Save to journal')
  assert.match(ui.text(), /couldn’t save your reflection. Your devotion still counts/)
  assert.equal(ui.field(field).props.value, draft)
  ui.state.rejectSave = false
  ui.state.loseSave = true
  await ui.tap('Try again')
  assert.match(ui.text(), /couldn’t confirm the save/)
  assert.equal(ui.field(field).props.value, draft)
  await ui.tap('Try again')
  assert.match(ui.text(), /Already in your journal/)
  assert(ui.text().includes(draft))
  assert.equal(ui.state.calls.filter((c) => c.name === 'save_reflection').length, 2)
  assert.equal(ui.state.entries.length, 1)
  assert.deepEqual(ui.state.statusReads.at(-1), { id: 'A', session: ui.state.id })
  assert(!ui.state.calls.some((c) => c.name === 'post_reflection'))
  await ui.foreground()
  assert.equal(
    runtime.announcements.filter((s) => s.includes('Already in your journal.')).length,
    1,
  )
  assert(!runtime.announcements.join(' ').includes('First line'))
  await ui.tap('Back to Today')
  await ui.mount()
  ui.state.failures.add('reflections')
  await ui.tap('My journal')
  assert.match(ui.text(), /couldn’t open your journal/)
  ui.state.failures.clear()
  await ui.tap('Try again')
  assert(ui.text().includes(draft))
  await ui.login(null)
  assert.doesNotMatch(ui.text(), /First line|My journal/)
  await ui.login('B')
  await ui.tap('My journal')
  assert.match(ui.text(), /After a devotion/)
  assert.doesNotMatch(ui.text(), /First line/)
})

test('U3 · account switch dismisses a timed route and clears pending state', async (t) => {
  const ui = await phone(t, { suppressed: true })
  await ui.read()
  await ui.tap(/^Start devotion/)
  await ui.enter()
  await ui.elapse(15)
  await ui.tap('Back to Today, pause devotion')
  await ui.mount()
  await ui.tap('Resume devotion')
  // Keep the auth listener mounted behind the reader as the router would.
  function Stack() {
    return React.createElement(
      React.Fragment,
      null,
      React.createElement(Launch),
      runtime.route ? React.createElement(Reader) : null,
    )
  }
  await ui.mount(Stack)
  assert.match(ui.text(), /Counting\n0:45 left/)
  await storage.setItem('finish.A', ui.state.id)
  await ui.login('B')
  assert.equal(runtime.route, null)
  await ui.redraw(Stack)
  assert.equal(await storage.getItem('finish.A'), null)
  assert.doesNotMatch(ui.text(), /John 1|Counting|Resume devotion|still waiting/)
  assert.match(ui.text(), /Your road\nYour road starts with today\./)
  assert.doesNotMatch(ui.text(), /mornings? in a row/)
  assert(!ui.state.calls.some((c) => c.id === 'B'))
})

test('U3 · successful private save survives a failed journal refresh', async (t) => {
  const ui = await phone(t, { os: 'ios', suppressed: true })
  await ui.read()
  await ui.tap(/^Start devotion/)
  await ui.enter()
  await ui.finish()
  await ui.celebrated()
  await ui.fill('Reflection (optional)', 'Private entry')
  await ui.tap('Save to journal')
  assert.match(ui.text(), /Saved to your journal/)
  assert.match(ui.text(), /Private entry/)
  ui.state.failures.add('reflections')
  await ui.foreground()
  assert.match(ui.text(), /Saved to your journal/)
  assert.match(ui.text(), /couldn’t open your journal/)
  ui.state.failures.clear()
  await ui.tap('Try again')
  assert.match(ui.text(), /Private entry/)
  assert.equal(runtime.announcements.filter((s) => s.includes('Saved to your journal.')).length, 1)
  assert(!runtime.announcements.join(' ').includes('Private entry'))
  assert.equal(ui.state.entries.length, 1)
})

for (const pending of [false, true]) {
  test(
    'M2-Q1 · browsing John 2 identifies the ' + (pending ? 'pending' : 'paused') + ' reader',
    async (t) => {
      const ui = await phone(t, { suppressed: true })
      await ui.read()
      await ui.tap(/^Start devotion/)
      await ui.enter()
      if (pending) {
        ui.state.loseFinish = true
        await ui.finish()
      } else await ui.elapse(15)
      await ui.tap(/^Back to Today/)
      await ui.mount()
      const count = ui.state.calls.length
      await ui.read()
      await ui.tap('Next chapter')
      assert.match(ui.text(), /John 2/)
      assert.match(ui.text(), /Browsing · Timer off/)
      assert(ui.text().includes('John 1 · WEB'))
      assert.doesNotMatch(ui.text(), /Start devotion/)
      assert.equal(ui.state.calls.length, count)
      if (pending) {
        assert.match(ui.text(), /We’re still waiting for confirmation/)
        await ui.tap('Try again')
        await ui.celebrated()
        assert.match(ui.text(), /Devotion complete/)
        assert.equal(ui.state.calls.length, count)
      } else {
        assert.match(ui.text(), /Paused · 0:45 left/)
        await ui.tap('Resume devotion')
        assert.match(ui.text(), /Counting\n0:45 left/)
      }
      assert.match(ui.text(), /John 1 · WEB/)
      assert.doesNotMatch(ui.text(), /John 2/)
    },
  )
}

test('M2-Q2 · journal date and passage headings and return focus request', async (t) => {
  const ui = await phone(t)
  for (const [day, passage, translation] of [
    ['21', 'John 1', 'WEB'],
    ['22', 'Psalm 25:4–5', 'KJV'],
  ]) {
    ui.state.entries.push({
      id: day,
      author_id: 'A',
      chat_id: null,
      session_id: 'session-' + day,
      created_at: '2026-12-' + day + 'T12:00:00Z',
      sessions: { passage, translation },
      body: 'Private draft ' + day,
    })
  }
  // Supply mixed rows to exercise both query filters independent of server RLS.
  for (const [author_id, chat_id] of [
    ['A', 'room'],
    ['B', 'room'],
    ['B', null],
  ]) {
    const id = author_id + '-' + chat_id
    ui.state.entries.push({
      id,
      author_id,
      chat_id,
      session_id: 'session-' + id,
      created_at: '2026-12-23T12:00:00Z',
      sessions: { passage: 'John 2', translation: 'WEB' },
      body: 'Excluded entry ' + id,
    })
  }
  await ui.tap('My journal')
  assert.doesNotMatch(ui.text(), /Excluded entry/)
  assert.match(ui.text(), /Private draft 22[\s\S]*Private draft 21/)
  const headings = ui
    .all('text')
    .filter((node) => node.props.accessibilityRole === 'header')
    .map((node) => node.props.accessibilityLabel ?? node.children.join(''))
  assert.deepEqual(headings, [
    'My journal',
    'December 22, 2026',
    'Psalm 25:4–5 · KJV',
    'December 21, 2026',
    'John 1 · WEB',
  ])
  assert.deepEqual(runtime.accessibilityEvents, [])
  await ui.tap('Back to Today')
  assert.deepEqual(runtime.accessibilityEvents, [['My journal', 'focus']])
  await ui.foreground()
  assert.equal(runtime.accessibilityEvents.length, 1)
  // The host renderer cannot verify where VoiceOver or TalkBack lands. See D5.
})
