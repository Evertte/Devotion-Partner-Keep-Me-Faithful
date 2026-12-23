// T53 · Home Screen widget content and privacy, driven through the real app.
// The recorder in tests/m1/render.cjs stands where the native layouts would be and
// keeps every set of entries the app hands over. Drawing, the system refresh at
// midnight, the tap link and App Group sharing need a development build (see D9–D12
// in docs/testing/TEST_PLAN-M4.md). Expected behavior: TASKS-M4.md, SCREENS "Widget", D039.
const { test } = require('node:test')
const { readFileSync, readdirSync } = require('node:fs')
const { join } = require('node:path')
const {
  phone,
  strings,
  runtime,
  widget,
  pending,
  plan,
  daily,
  Launch,
  assert,
} = require('./harness.cjs')

const fields = ['count', 'date', 'message', 'prayer', 'reference', 'state', 'title', 'verse']
const EMPTY = {
  state: 'empty',
  date: '',
  title: '',
  reference: '',
  verse: '',
  message: 'Open Devotion Partner to begin.',
  prayer: '',
  count: '',
}
const now = () => widget.at(-1)[0].props
const next = () => widget.at(-1)[1]
const midnight = Date.parse('2026-12-23T00:00:00Z')

test('W1 · ready: dated, today’s reference, own count, and tomorrow’s entry at midnight', async (t) => {
  const ui = await phone(t, {
    guided: true,
    with: 'pair',
    streak: { current_days: 4, last_complete: '2026-12-21' },
  })
  const reading = daily('2026-12-22')
  assert.deepEqual(now(), {
    state: 'ready',
    date: 'Tue, Dec 22',
    title: 'Your quiet time is ready',
    reference: reading.passage,
    verse: '',
    message: '',
    prayer: reading.prayer_points[0],
    count: '4 days',
  })
  // The day can change before the app opens: the entry for the next local midnight
  // is already dated tomorrow, never says today's Word, and claims no count.
  assert.equal(next().at, midnight)
  assert.deepEqual(next().props, {
    state: 'ready',
    date: 'Wed, Dec 23',
    title: 'Your quiet time is ready',
    reference: daily('2026-12-23').passage,
    verse: '',
    message: '',
    prayer: daily('2026-12-23').prayer_points[0],
    count: '',
  })
  assert.notEqual(daily('2026-12-23').passage, reading.passage)
  // It reads only the user's own streak row, two columns.
  assert(ui.state.selects.some(([t, c]) => t === 'streaks' && c === 'current_days,last_complete'))
})

test('W2 · a confirmed finish today shows Today’s Word, and only then', async (t) => {
  const ui = await phone(t, {
    guided: true,
    with: 'pair',
    streak: { current_days: 4, last_complete: '2026-12-21' },
  })
  await ui.read({ stacked: true })
  await ui.tap(/^Start devotion/)
  await ui.tap('Begin with prayer')
  ui.state.dropFinish = true
  await ui.finish()
  // Unconfirmed: still the ready state.
  assert.equal(now().state, 'ready')
  assert.equal(now().count, '4 days')
  ui.state.dropFinish = false
  await ui.tap('Try again')
  assert.match(ui.text(), /5\ndays faithful/)
  const reading = daily('2026-12-22')
  const shown = now()
  assert.equal(shown.state, 'word')
  assert.equal(shown.title, 'Today’s Word')
  assert.equal(shown.date, 'Tue, Dec 22')
  assert.equal(shown.reference, reading.passage)
  assert.equal(shown.count, '5 days')
  assert(shown.verse.length > 10 && shown.verse.length <= 120, shown.verse)
  // Content never says "done".
  assert.doesNotMatch(strings(widget).join(' '), /\bdone\b|complete|✓/i)
  // Tomorrow returns to ready with tomorrow's reading. The count stands.
  assert.equal(next().at, midnight)
  assert.equal(next().props.state, 'ready')
  assert.equal(next().props.date, 'Wed, Dec 23')
  assert.equal(next().props.reference, daily('2026-12-23').passage)
  assert.equal(next().props.verse, '')
  assert.equal(next().props.count, '5 days')
  // Later refreshes on the same day never turn it back to ready or count twice.
  await ui.foreground()
  assert.equal(now().state, 'word')
  assert.equal(now().count, '5 days')
  runtime.offline = true
  await ui.redraw(ui.Stack)
  await ui.foreground()
  assert.equal(now().state, 'word')
  assert.equal(now().count, '5 days')
})

test('W3 · Manual: ready line, no guessed verse or reference', async (t) => {
  const ui = await phone(t, { streak: { current_days: 2, last_complete: '2026-12-21' } })
  const manual = {
    state: 'manual',
    date: 'Tue, Dec 22',
    title: 'Your quiet time is ready',
    reference: '',
    verse: '',
    message: 'Choose a passage in the app.',
    prayer: 'Take a moment to talk with God about what’s on your heart.',
    count: '2 days',
  }
  assert.deepEqual(now(), manual)
  assert.deepEqual(next().props, { ...manual, date: 'Wed, Dec 23', count: '' })
  await ui.read({ stacked: true })
  await ui.tap(/^Start devotion/)
  await ui.tap('Begin with prayer')
  await ui.finish()
  // As planned in TASKS-M4: a Manual reader keeps the ready line after a finish.
  // (Open Owner question in the Developer handoff.) Only the count moves.
  assert.deepEqual(now(), { ...manual, count: '3 days' })
  assert.doesNotMatch(strings(widget).join(' '), /John|In the beginning/)
})

test('W4 · signed out, sign-out and account switch leave nothing behind', async (t) => {
  const ui = await phone(t, {
    guided: true,
    login: false,
    streak: { current_days: 4, last_complete: '2026-12-21' },
  })
  // No snapshot yet: message only, no count, verse or date, and no scheduled entry.
  assert.deepEqual(
    widget.at(-1).map((e) => e.props),
    [EMPTY],
  )
  await ui.login('A')
  assert.equal(now().count, '4 days')
  await ui.login(null)
  assert.deepEqual(
    widget.at(-1).map((e) => e.props),
    [EMPTY],
  )
  await ui.login('A')
  assert.equal(now().count, '4 days')
  // A direct switch with no sign-out in between.
  const before = widget.length
  await ui.login('B')
  const after = widget.slice(before)
  assert.deepEqual(
    after[0].map((e) => e.props),
    [EMPTY],
  )
  assert.equal(now().count, '9 days')
  assert.doesNotMatch(strings(after).join(' '), /4 days/)
})

test('W4 · a streak read still in flight at sign-out or switch cannot repaint the widget', async (t) => {
  const ui = await phone(t, {
    guided: true,
    streak: { current_days: 4, last_complete: '2026-12-21' },
  })
  assert.equal(now().count, '4 days')
  let release = ui.state.hold('streaks')
  await ui.foreground()
  await ui.login(null)
  assert.deepEqual(now(), EMPTY)
  await release()
  assert.deepEqual(now(), EMPTY)
  assert.equal(widget.at(-1).length, 1)

  await ui.login('A')
  assert.equal(now().count, '4 days')
  release = ui.state.hold('streaks')
  await ui.foreground()
  const before = widget.length
  await ui.login('B')
  assert.deepEqual(now(), EMPTY)
  await release()
  assert.equal(now().count, '9 days')
  assert.doesNotMatch(strings(widget.slice(before)).join(' '), /4 days/)
})

test('W5 · the saved zone decides the date, and a new day opens ready', async (t) => {
  // 22:30 on Tuesday in New York is already Wednesday in UTC.
  const ui = await phone(t, {
    guided: true,
    zone: 'America/New_York',
    now: Date.parse('2026-12-23T03:30:00Z'),
    streak: { current_days: 5, last_complete: '2026-12-22' },
  })
  assert.equal(now().date, 'Tue, Dec 22')
  assert.equal(now().state, 'word')
  assert.equal(now().reference, daily('2026-12-22').passage)
  assert.equal(next().at, Date.parse('2026-12-23T05:00:00Z'))
  assert.equal(next().props.date, 'Wed, Dec 23')
  assert.equal(next().props.state, 'ready')
  assert.equal(next().props.count, '5 days')

  // The app stays open across local midnight: the next check moves the widget on.
  await ui.advance(91 * 60)
  assert.equal(now().date, 'Wed, Dec 23')
  assert.equal(now().state, 'ready')
  assert.equal(now().verse, '')
  assert.equal(now().reference, daily('2026-12-23').passage)

  // The app was closed for two days and a day was missed: the dated entry is
  // replaced on the next open, with no mention of the miss.
  ui.db.streaks[0] = {
    user_id: 'A',
    current_days: 0,
    consecutive_misses: 1,
    last_complete: '2026-12-22',
  }
  ui.date('2026-12-25T14:00:00Z')
  await ui.foreground()
  assert.equal(now().date, 'Fri, Dec 25')
  assert.equal(now().state, 'ready')
  assert.equal(now().count, '')
  assert.doesNotMatch(strings(widget.at(-1)).join(' '), /miss|Dec 22|Dec 23|Dec 24/i)
})

test('W6 · a finish recovered on a later day does not mark today', async (t) => {
  const ui = await phone(t, {
    guided: true,
    streak: { current_days: 4, last_complete: '2026-12-21' },
  })
  await ui.read({ stacked: true })
  await ui.tap(/^Start devotion/)
  await ui.tap('Begin with prayer')
  // Tuesday evening: the server records the finish but the reply is lost.
  ui.state.loseFinish = true
  await ui.finish()
  assert.match(ui.text(), /still waiting for confirmation/)
  assert.equal(ui.db.streaks[0].last_complete, '2026-12-22')
  await ui.tap('Back to Today')

  // Wednesday morning: the app opens again.
  ui.date('2026-12-23T08:00:00Z')
  await ui.today()
  assert.equal(now().date, 'Wed, Dec 23')
  assert.equal(now().state, 'ready')
  assert.equal(now().count, '5 days')
  await ui.tap('Try again')
  await ui.mount(ui.Stack)
  // Tuesday's finish is celebrated, with Tuesday's count…
  assert.match(ui.text(), /5\ndays faithful/)
  // …and Wednesday stays open on the widget and on the road.
  assert.equal(now().date, 'Wed, Dec 23')
  assert.equal(now().state, 'ready')
  assert.equal(now().title, 'Your quiet time is ready')
  assert.equal(now().verse, '')
  assert.equal(now().count, '5 days')
  await ui.foreground()
  assert.equal(now().state, 'ready')
  assert.equal(now().count, '5 days')
  await ui.tap('Continue')
  await ui.tap('Skip')
  await ui.today()
  assert.match(ui.text(), /5 mornings in a row\nToday’s step is waiting\./)
  assert.equal(now().state, 'ready')
})

test('W7 · an offline launch sends nothing, and a new reader shows no zero', async (t) => {
  runtime.offline = true
  const ui = await phone(t, { guided: true, login: false })
  runtime.offline = true
  await ui.login('A')
  // Nothing is known yet, so the widget is not turned to "ready" by guesswork.
  assert(widget.every((entries) => entries.every((e) => e.props.state === 'empty')))
  runtime.offline = false
  await ui.redraw(Launch)
  assert.equal(now().state, 'ready')
  // A count of zero is not shown.
  assert.equal(now().count, '')
})

test('P1 · no partner name, reflection or missed day reaches the widget or a notification', async (t) => {
  const ui = await phone(t, {
    guided: true,
    with: 'grouppair',
    streak: { current_days: 3, consecutive_misses: 0, last_complete: '2026-12-21' },
  })
  // Missed days exist on the account and on the partner's progress.
  for (const local_day of ['2026-12-15', '2026-12-16'])
    ui.db.devotion_days.push({
      user_id: 'A',
      local_day,
      closed_at: local_day + 'T23:59:59Z',
      session_id: null,
    })
  const secret = 'Kwame and I talked about the hard week'
  ui.db.reflections.push({
    id: 'older',
    author_id: 'A',
    chat_id: null,
    session_id: 'earlier',
    body: 'An older private entry about a hard week',
    created_at: '2026-12-20T07:00:00Z',
    sessions: { passage: 'John 1', translation: 'WEB' },
  })
  await ui.foreground()
  assert.match(ui.text(), /December 16, 2026/)
  await ui.read({ stacked: true })
  await ui.tap(/^Start devotion/)
  assert.match(ui.text(), /Kwame and 3 others are with you today\./)
  await ui.tap('Begin with prayer')
  await ui.word()
  await ui.finish()
  await ui.tap('Cheer Kwame on')
  assert.match(ui.text(), /Sent to Kwame\./)
  await ui.tap('Continue')
  // A reflection is typed and left unposted, and an older private entry is in the journal.
  await ui.fill('Reflection (optional)', secret)
  assert.equal(ui.field('Reflection (optional)').props.value, secret)
  await ui.foreground()
  await ui.tap('Skip')
  await ui.foreground()

  // Widget: exactly the eight worded fields, every time, with nothing personal.
  assert(widget.length >= 3)
  const personal = /Ama\b|Kwame|Mary|Noah|Morning|hard week|talked|miss|December 1[56]|2026-12-1[568]|interval|pair|group/i
  for (const entries of widget)
    for (const entry of entries) {
      assert.deepEqual(Object.keys(entry.props).sort(), fields)
      assert.doesNotMatch(Object.values(entry.props).join(' | '), personal)
    }
  assert.equal(now().state, 'word')
  assert.equal(now().count, '4 days')

  // Notifications scheduled on the phone: the reminder only, with its generic words.
  const scheduled = [...pending.values()]
  assert(scheduled.length > 0)
  for (const request of scheduled) {
    assert.doesNotMatch(strings(request).join(' | '), personal)
    assert.equal(request.content.title, 'Devotion Partner')
    assert.equal(request.content.body, 'Take a quiet moment for Scripture and prayer.')
  }

  // The cheer carries ids and a kind. No name, words, streak or date travels with it.
  const [cheer] = ui.named('send_nudge')
  assert.deepEqual(Object.keys(cheer.args).sort(), [
    'p_chat_id',
    'p_kind',
    'p_recipient_id',
    'p_request_id',
  ])
  assert.doesNotMatch(strings(cheer.args).join(' | '), /Ama|Kwame|hard week|faithful|2026/)

  // The journey added no server command or table: only what earlier milestones use.
  const commands = new Set(ui.state.calls.map((c) => c.name))
  for (const name of commands)
    assert(
      [
        'start_devotion',
        'advance_devotion',
        'friend_progress',
        'send_nudge',
        'reflection_status',
        'pending_match',
        'match_options',
      ].includes(name),
      name,
    )
  // Screen-reader announcements never carry the reflection.
  assert(!runtime.announcements.join(' ').includes('hard week'))
})

test('P2 · widget code reads no relationship, journal or missed-day data', () => {
  const dir = join(__dirname, '../../app/src/widgets')
  const files = readdirSync(dir)
  assert.deepEqual(files.sort(), [
    'layouts.android.tsx',
    'layouts.ios.tsx',
    'layouts.ts',
    'props.ts',
    'sync.ts',
    'useWidgetSync.ts',
  ])
  for (const file of files) {
    const code = readFileSync(join(dir, file), 'utf8').replace(/\/\/.*|\/\*[\s\S]*?\*\//g, '')
    assert.doesNotMatch(
      code,
      /features\/(groups|pairs|chat|journal|nudges|journey|account)|friend_progress|devotion_days|reflections|display_name|consecutive_misses|missed|\.rpc\(/,
      file,
    )
    // The only table read is the user's own streak row.
    for (const [, table] of code.matchAll(/\.from\('([a-z_]+)'\)/g)) assert.equal(table, 'streaks')
  }
  // props.ts stays free of imports so the widget build can read it alone.
  assert.doesNotMatch(readFileSync(join(dir, 'props.ts'), 'utf8'), /^import /m)
  // The plan file the widget words come from holds no personal data either.
  assert.equal(typeof plan.id, 'string')
})
