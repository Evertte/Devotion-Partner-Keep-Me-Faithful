// T53 · the guided journey: welcome, prayer zone, Word, celebration and road.
// Expected behavior: docs/architecture/TASKS-M4.md, docs/design/SCREENS.md and
// docs/design/VOICE.md ("M4 · Guided journey"), D038.
const { test } = require('node:test')
const { phone, runtime, storage, Reader, assert, daily } = require('./harness.cjs')

const starts = (ui) => ui.named('start_devotion').length

test('J1 · the welcome comes before a new start and starts nothing by itself', async (t) => {
  const ui = await phone(t, { with: 'pair', suppressed: false })
  await ui.welcome()
  assert.match(ui.text(), /Good (morning|afternoon|evening), Ama\./)
  assert.match(ui.text(), /Kwame is with you today\./)
  assert.match(ui.text(), /Take a deep breath\./)
  assert(ui.labels().includes('Begin with prayer'))
  // Only the partner reads the partner screens already make. No session command.
  assert.deepEqual([...new Set(ui.state.calls.map((c) => c.name))], ['friend_progress'])
  assert.equal(ui.db.sessions.length, 0)
  await ui.advance(120)
  assert.equal(starts(ui), 0)

  // Back returns to the reader with no session started.
  await ui.tap('Back to Bible reader')
  assert.match(ui.text(), /Browsing · Timer off/)
  assert.match(ui.text(), /In the beginning/)
  assert.equal(starts(ui), 0)
  assert.equal(ui.db.sessions.length, 0)

  // Begin leads to the silent suggestion, still without a start.
  await ui.tap(/^Start devotion/)
  await ui.tap('Begin with prayer')
  assert.match(ui.text(), /Would you like to silence your phone before you begin\?/)
  assert.equal(starts(ui), 0)
  // Back from the suggestion also starts nothing.
  await ui.tap('Back to Bible reader')
  assert.equal(starts(ui), 0)
  await ui.tap(/^Start devotion/)
  await ui.tap('Begin with prayer')
  await ui.tap('Done')
  assert.equal(starts(ui), 1)
  assert.equal(ui.db.sessions.length, 1)
  assert.match(ui.text(), /It’s time to talk to Him\./)
})

test('J1 · a suppressed suggestion starts on Begin, once', async (t) => {
  const ui = await phone(t, { suppressed: true })
  await ui.welcome()
  assert.equal(starts(ui), 0)
  await ui.tap('Begin with prayer')
  assert.equal(starts(ui), 1)
  assert.doesNotMatch(ui.text(), /silence your phone/)
  assert.match(ui.text(), /1:00 left · Counting/)
})

for (const [label, options, line] of [
  ['pair', { with: 'pair' }, 'Kwame is with you today.'],
  ['group of five', { with: 'group', others: 3 }, 'Kwame and 3 others are with you today.'],
  ['group of three', { with: 'group', others: 1 }, 'Kwame and 1 other are with you today.'],
  [
    'pair and a separate group',
    { with: 'both', others: 3 },
    'Kwame and 3 others are with you today.',
  ],
  [
    'pair inside a group',
    { with: 'grouppair', others: 2 },
    'Kwame and 2 others are with you today.',
  ],
]) {
  test('J2 · welcome names the partner · ' + label, async (t) => {
    const ui = await phone(t, options)
    await ui.welcome()
    assert(ui.text().includes(line), ui.text())
    assert.doesNotMatch(ui.text(), /We’re glad you’re here/)
    // The lamp carries the partner's own streak from friend_progress.
    assert.match(ui.text(), /\n12\n/)
    const card = ui.all('view').find((v) => v.props.accessibilityLabel?.startsWith('Kwame'))
    assert.equal(card.props.accessibilityLabel, line + ' Current streak · 12 days')
    // Missed days are part of the reply and must not be shown here.
    assert.doesNotMatch(ui.text(), /2026-12-18|missed/i)
    assert(ui.labels().includes('Begin with prayer'))
  })
}

test('J2 · welcome alone, without a name, loading, failed and offline', async (t) => {
  const ui = await phone(t, { name: '' })
  await ui.welcome()
  assert.match(ui.text(), /^Back\nGood (morning|afternoon|evening)\.\nWe’re glad you’re here\./)
  await ui.tap('Back to Bible reader')

  // Partner data still loading: the greeting and Begin are there, with no partner line.
  ui.db.chats.push({ id: 'pair-chat', pair_id: 'pair', group_id: null })
  ui.db.pairs.push({ id: 'pair', group_id: null, started_at: '2026-12-01T06:00:00Z' })
  ui.db.pair_members.push({ pair_id: 'pair', user_id: 'A' }, { pair_id: 'pair', user_id: 'K' })
  const release = ui.state.hold('chats')
  await ui.tap(/^Start devotion/)
  assert.doesNotMatch(ui.text(), /with you today|glad you’re here/)
  assert(ui.labels().includes('Begin with prayer'))
  await release()
  assert.match(ui.text(), /Kwame is with you today\./)
  await ui.tap('Back to Bible reader')

  // A failed partner read leaves the card out silently and never blocks Begin.
  ui.state.failures.add('pairs')
  await ui.tap(/^Start devotion/)
  assert.doesNotMatch(ui.text(), /with you today|glad you’re here|couldn’t/)
  assert(ui.labels().includes('Begin with prayer'))
  await ui.tap('Back to Bible reader')
  ui.state.failures.clear()

  // Offline: greeting and Begin, no partner card, and the existing line at start.
  await ui.tap(/^Start devotion/)
  await ui.connection(false)
  await ui.tap('Back to Bible reader')
  await ui.connection(true)
  await ui.tap(/^Start devotion/)
  runtime.offline = true
  await ui.redraw(Reader)
  const reads = ui.state.reads.length
  assert.match(ui.text(), /Good (morning|afternoon|evening)\./)
  assert.match(ui.text(), /Take a deep breath\./)
  await ui.tap('Begin with prayer')
  assert.match(ui.text(), /Connect to start your timer\./)
  assert.equal(starts(ui), 0)
  assert.equal(ui.state.reads.length, reads)
  await ui.connection(true)
  assert.equal(starts(ui), 1)
})

test('J2 · greeting follows the local hour', async (t) => {
  // The host reads the device hour (handoff item 5), so the expectation does too.
  const expected = (hour) =>
    hour >= 4 && hour <= 11
      ? 'Good morning, Ama.'
      : hour >= 12 && hour <= 16
        ? 'Good afternoon, Ama.'
        : 'Good evening, Ama.'
  const seen = new Set()
  const ui = await phone(t)
  await ui.read()
  // Every three hours, so all three greetings come up whatever zone the host is in.
  for (let step = 0; step < 8; step++) {
    const instant = Date.parse('2026-12-22T00:30:00Z') + step * 3 * 3600000
    ui.date(instant)
    await ui.tap(/^Start devotion/)
    const line = expected(new Date().getHours())
    assert(ui.text().includes(line), line + ' in ' + ui.text())
    seen.add(line)
    await ui.tap('Back to Bible reader')
  }
  assert.equal(seen.size, 3)
  assert.equal(starts(ui), 0)
})

test('J3 · resume skips the welcome and lands on the prayer card, then on the Word', async (t) => {
  const ui = await phone(t, { with: 'pair', motion: true })
  await ui.start()
  // A new start plays the opening.
  assert.match(ui.text(), /Let’s step into a quiet place\./)
  assert(!ui.labels().includes('Amen, open the Word'))
  await ui.advance(10)
  await ui.tap('Back to Today, pause devotion')
  await ui.today()
  assert.match(ui.text(), /Paused · 0:50 left/)
  const before = ui.state.calls.length

  await ui.tap('Resume devotion')
  await ui.mount(Reader)
  assert.doesNotMatch(ui.text(), /Take a deep breath|is with you today|Good (morning|evening)/)
  assert.equal(starts(ui), 1)
  // Straight to the prayer card: no opening sequence a second time.
  assert.match(ui.text(), /It’s time to talk to Him\./)
  assert.doesNotMatch(ui.text(), /quiet place|Breathe in/)
  assert(ui.labels().includes('Amen, open the Word'))
  assert.match(ui.text(), /0:50 left · Counting/)
  assert(!ui.state.calls.slice(before).some((c) => c.name === 'friend_progress'))

  // Once the Word was opened in this app run, a resume returns to it.
  await ui.amen()
  assert.match(ui.text(), /Before you read/)
  await ui.advance(3.6)
  assert.match(ui.text(), /In the beginning/)
  await ui.advance(5)
  await ui.tap('Back to Today, pause devotion')
  await ui.today()
  await ui.tap('Resume devotion')
  await ui.mount(Reader)
  assert.match(ui.text(), /Counting\n0:4\d left/)
  assert.match(ui.text(), /In the beginning/)
  assert.doesNotMatch(ui.text(), /Take a deep breath|Before you read/)
  assert.equal(starts(ui), 1)
  assert.equal(ui.db.sessions.length, 1)
})

test('J3 · pending-finish recovery skips the welcome', async (t) => {
  const ui = await phone(t, { with: 'pair' })
  await ui.start()
  ui.state.dropFinish = true
  await ui.finish()
  assert.match(ui.text(), /We’re still waiting for confirmation\./)
  assert.doesNotMatch(ui.text(), /faithful/)
  await ui.tap('Back to Today')
  await ui.today()
  assert.match(ui.text(), /still waiting for confirmation/)
  await ui.tap('Try again')
  await ui.mount(Reader)
  assert.doesNotMatch(ui.text(), /Take a deep breath|is with you today/)
  assert.match(ui.text(), /0:15 left · Paused/)
  assert.equal(starts(ui), 1)
  // Paused time is not counted while waiting.
  await ui.advance(60)
  assert.equal(ui.db.sessions[0].active_s, 45)
})

test('J4 · prayer and the Word share one session and one timer', async (t) => {
  const ui = await phone(t, { guided: true, with: 'pair' })
  const commands = () => ui.state.calls.filter((c) => /devotion/.test(c.name)).length
  await ui.start()
  const reading = daily(runtime.route.params.date)
  // Prayer card: the day's prayer points, the timer line and Pause.
  assert.match(ui.text(), /10:00 left · Counting/)
  for (const point of reading.prayer_points) assert(ui.text().includes('• ' + point))
  assert(ui.labels().includes('Pause'))
  assert.match(ui.text(), /Keep the app open while you pray\. Locking your phone pauses your time\./)
  await ui.advance(20)
  assert.match(ui.text(), /9:40 left · Counting/)

  // Amen only changes the view.
  let sent = commands()
  await ui.amen()
  assert.equal(commands(), sent)
  assert.match(ui.text(), /Before you read\nRead it slowly, twice\. Let one line find you\./)
  assert.match(ui.text(), /9:40 left · Counting/)
  assert(ui.text().includes(reading.passage + ' · KJV'))
  await ui.advance(10)
  assert.match(ui.text(), /9:30 left · Counting/)
  sent = commands()
  await ui.tap('Open the Word')
  assert.equal(commands(), sent)

  // The reader keeps its own timer block, the passage and the Meditate card.
  assert.match(ui.text(), /Counting\n9:30 left\n10 minutes for Scripture and prayer/)
  assert.match(ui.text(), /Meditate\n“[^”]+”\n/)
  assert(ui.text().includes(reading.prompt))
  await ui.advance(30)
  assert.match(ui.text(), /Counting\n9:00 left/)

  // Back to prayer returns to the card, still counting, and Amen returns to the Word.
  sent = commands()
  await ui.tap('Back to prayer')
  assert.equal(commands(), sent)
  assert.match(ui.text(), /It’s time to talk to Him\./)
  assert.match(ui.text(), /9:00 left · Counting/)
  // The lock note is shown once per reader.
  assert.doesNotMatch(ui.text(), /Keep the app open/)
  await ui.advance(15)
  assert.match(ui.text(), /8:45 left · Counting/)
  await ui.amen()
  assert.doesNotMatch(ui.text(), /Before you read/)
  assert.match(ui.text(), /Counting\n8:45 left/)

  await ui.finish()
  assert.equal(ui.db.sessions.length, 1)
  assert.equal(ui.db.sessions[0].active_s, 600)
  assert.equal(ui.db.sessions[0].id, ui.state.id)
  assert.equal(starts(ui), 1)
  assert.equal(ui.db.devotion_days.length, 1)
  assert.equal(runtime.announcements.filter((s) => s === 'Counting').length, 1)
})

test('J4 · credit does not need Amen: the whole time can pass in the prayer zone', async (t) => {
  const ui = await phone(t)
  await ui.start()
  await ui.finish()
  assert.equal(ui.db.sessions[0].active_s, 60)
  assert.match(ui.text(), /1\nday faithful/)
})

test('J4 · Manual uses the general prayer point and meditation question', async (t) => {
  const ui = await phone(t)
  await ui.start()
  assert.match(
    ui.text(),
    /Pray\nTake a moment to talk with God about what’s on your heart\.\nAmen, open the Word/,
  )
  await ui.word()
  assert.match(ui.text(), /John 1 · WEB/)
  assert.match(ui.text(), /What is one line you want to carry today\?/)
  assert.match(ui.text(), /Meditate\n“In the beginning was the Word[^”]*”/)
})

test('J5 · the opening sequence keeps its timing and holds while paused or offline', async (t) => {
  const ui = await phone(t, { motion: true })
  await ui.start()
  const phrase = () => ui.headers().at(-1)
  assert.equal(phrase(), 'Let’s step into a quiet place.')
  assert.match(ui.text(), /1:00 left · Counting/)
  await ui.advance(2.7)
  assert.equal(phrase(), 'Let’s step into a quiet place.')
  await ui.advance(0.1)
  assert.equal(phrase(), 'Breathe in…')

  // Paused: the phrase holds however long the pause lasts, with Resume offered.
  await ui.advance(1)
  await ui.tap('Pause')
  assert.match(ui.text(), /left · Paused/)
  await ui.advance(60)
  assert.equal(phrase(), 'Breathe in…')
  assert(ui.labels().includes('Resume devotion'))
  await ui.tap('Resume devotion')
  // The held phrase plays its full time again after the pause.
  await ui.advance(3.9)
  assert.equal(phrase(), 'Breathe in…')
  await ui.advance(0.1)
  assert.equal(phrase(), 'and breathe out.')

  // Offline: the same, with the existing reconnect line.
  await ui.connection(false)
  assert.match(ui.text(), /Reconnect to continue from your last confirmed time\./)
  await ui.advance(60)
  assert.equal(phrase(), 'and breathe out.')
  await ui.connection(true)
  await ui.advance(4)
  assert.equal(phrase(), 'God is here with you.')

  // Backgrounded: the timer pauses and the sequence holds.
  await ui.activity('background')
  await ui.advance(60)
  await ui.foreground()
  assert.equal(phrase(), 'God is here with you.')
  await ui.advance(3)
  assert.equal(phrase(), 'It’s time to talk to Him.')
  assert(!ui.labels().includes('Amen, open the Word'))
  await ui.advance(2.8)
  assert(ui.labels().includes('Amen, open the Word'))
  // Each phrase was announced whole, once.
  for (const line of [
    'Let’s step into a quiet place.',
    'Breathe in…',
    'and breathe out.',
    'God is here with you.',
    'It’s time to talk to Him.',
  ])
    assert.equal(runtime.announcements.filter((s) => s === line).length, 1, line)
  // No time was credited for the pause, the outage or the background.
  assert(ui.db.sessions[0].active_s <= 20, String(ui.db.sessions[0].active_s))
})

test('J5 · "Before you read" opens by itself after 3.6 s only while counting', async (t) => {
  const ui = await phone(t, { motion: true })
  await ui.start()
  await ui.advance(16.6)
  await ui.amen()
  assert.match(ui.text(), /Before you read/)
  await ui.tap('Pause')
  await ui.advance(30)
  assert.match(ui.text(), /Before you read/)
  await ui.tap('Resume devotion')
  await ui.advance(3.5)
  assert.match(ui.text(), /Before you read/)
  await ui.advance(0.1)
  assert.doesNotMatch(ui.text(), /Before you read/)
  assert.match(ui.text(), /In the beginning/)
})

test('J6 · Reduce Motion shows each final state at once and starts no motion', async (t) => {
  const ui = await phone(t, { with: 'pair', streak: { current_days: 4 } })
  runtime.animations = 0
  await ui.welcome()
  // The greeting is whole (no hidden remainder) and Begin is usable immediately.
  const title = ui.headers().find((h) => /^Good/.test(h))
  assert.match(title, /^Good (morning|afternoon|evening), Ama\.$/)
  assert(ui.text().includes(title + '\nK\nKwame is with you today.\n12\nTake a deep breath.'))
  await ui.tap('Begin with prayer')
  // Prayer card at once: no orb sequence.
  assert.doesNotMatch(ui.text(), /quiet place|Breathe in|breathe out/)
  assert(ui.labels().includes('Amen, open the Word'))
  assert.equal(runtime.announcements.filter((s) => s === 'It’s time to talk to Him.').length, 1)
  await ui.amen()
  // The message waits for the reader instead of moving on by itself.
  await ui.advance(20)
  assert.match(ui.text(), /Before you read/)
  await ui.tap('Open the Word')
  await ui.finish()
  // Celebration: the final count and today's circle are there immediately.
  assert.match(ui.text(), /5\ndays faithful/)
  assert.equal(ui.text().split('✓').length - 1, 1)
  assert(ui.labels().includes('Cheer Kwame on'))
  assert(ui.labels().includes('Continue'))
  assert.equal(runtime.animations, 0)
})

test('J6 · with motion the greeting types word by word and the count rolls up', async (t) => {
  const ui = await phone(t, { with: 'pair', motion: true, streak: { current_days: 4 } })
  await ui.welcome()
  const title = () => ui.all('text').find((n) => /^Good/.test(n.props.accessibilityLabel ?? ''))
  const visible = () => title().children.filter((c) => typeof c === 'string').join('')
  // Layout and the spoken phrase are whole from the start.
  assert.match(title().props.accessibilityLabel, /^Good (morning|afternoon|evening), Ama\.$/)
  assert.equal(visible(), '')
  await ui.advance(0.26)
  assert.equal(visible(), 'Good')
  await ui.advance(0.52)
  assert.equal(visible(), title().props.accessibilityLabel)
  assert.equal(runtime.announcements.filter((s) => /^Good .*Ama\.$/.test(s)).length, 1)
  await ui.tap('Begin with prayer')
  await ui.advance(16.6)
  await ui.finish()
  // The count starts at yesterday's value, then rolls to the confirmed one.
  assert.match(ui.text(), /4\ndays faithful/)
  assert.equal(ui.text().split('✓').length - 1, 0)
  await ui.advance(1.2)
  assert.equal(ui.text().split('✓').length - 1, 1)
  await ui.advance(0.9)
  assert.match(ui.text(), /5\ndays faithful/)
  // Spoken once, as the final value.
  assert.deepEqual(
    runtime.announcements.filter((s) => /faithful/.test(s)),
    ['5 days faithful'],
  )
  assert(runtime.animations > 0)
})

test('J6 · turning Reduce Motion on mid-sequence shows the prayer card', async (t) => {
  const ui = await phone(t, { motion: true })
  await ui.start()
  await ui.advance(3)
  assert.equal(ui.headers().at(-1), 'Breathe in…')
  await ui.reduce(true)
  assert(ui.labels().includes('Amen, open the Word'))
  assert(ui.headers().includes('It’s time to talk to Him.'))
  assert.doesNotMatch(ui.text(), /Breathe in/)
})

test('J7 · the celebration waits for the server and comes once per session', async (t) => {
  const ui = await phone(t, { with: 'pair', streak: { current_days: 2 } })
  await ui.start()
  await ui.word()
  // The finish request never arrives: no celebration, no count, no credit.
  ui.state.dropFinish = true
  await ui.finish()
  assert.match(ui.text(), /still waiting for confirmation/)
  assert.doesNotMatch(ui.text(), /faithful|Cheer/)
  assert.equal(await storage.getItem('celebrated.A'), null)
  assert.equal(ui.db.devotion_days.length, 0)
  // Offline while uncertain: still nothing.
  await ui.connection(false)
  assert.doesNotMatch(ui.text(), /faithful|Cheer/)
  await ui.connection(true)
  ui.state.dropFinish = false
  await ui.tap('Try again')
  assert.match(ui.text(), /3\ndays faithful/)
  assert.equal(await storage.getItem('celebrated.A'), ui.state.id)
  assert.equal(ui.db.devotion_days.length, 1)
  assert.doesNotMatch(ui.text(), /Devotion complete/)
  await ui.tap('Continue')
  // The existing reflection offer follows, unchanged.
  assert.match(ui.text(), /Devotion complete/)
  assert(ui.labels().includes('Skip'))
  assert.doesNotMatch(ui.text(), /Cheer Kwame on/)

  // The same finished session met again through recovery is not celebrated twice.
  await storage.setItem('finish.A', ui.state.id)
  await ui.tap('Back to Today')
  await ui.today()
  assert.match(ui.text(), /still waiting for confirmation/)
  await ui.tap('Try again')
  await ui.mount(Reader)
  assert.match(ui.text(), /Devotion complete/)
  assert.doesNotMatch(ui.text(), /days faithful|Cheer/)
  assert.equal(ui.named('send_nudge').length, 0)
})

test('J7 · a finish confirmed while away is celebrated once on return', async (t) => {
  const ui = await phone(t, { streak: { current_days: 1 } })
  await ui.start()
  ui.state.loseFinish = true
  await ui.finish()
  assert.match(ui.text(), /still waiting for confirmation/)
  assert.doesNotMatch(ui.text(), /faithful/)
  await ui.tap('Back to Today')
  await ui.today()
  await ui.tap('Try again')
  await ui.mount(Reader)
  assert.match(ui.text(), /2\ndays faithful/)
  await ui.tap('Continue')
  assert.match(ui.text(), /Devotion complete/)
  assert.equal(ui.db.devotion_days.length, 1)
  assert.equal(ui.db.streaks[0].current_days, 2)
})

// M4-B2, fixed in the rework loop.
test(
  'J7 · a failed storage read in recovery must not celebrate a second time',
  async (t) => {
    const ui = await phone(t)
    await ui.start()
    await ui.finish()
    assert.match(ui.text(), /1\nday faithful/)
    await ui.tap('Continue')
    assert.equal(await storage.getItem('celebrated.A'), ui.state.id)
    // The pending marker survived (its removal failed), and the next read of the
    // celebrated marker fails too.
    await storage.setItem('finish.A', ui.state.id)
    await ui.tap('Back to Today')
    await ui.today()
    await ui.tap('Try again')
    const get = storage.getItem
    t.mock.method(storage, 'getItem', (key) =>
      key === 'celebrated.A' ? Promise.reject(Error('storage')) : get(key),
    )
    await ui.mount(Reader)
    assert.doesNotMatch(ui.text(), /day faithful/)
    assert.match(ui.text(), /Devotion complete/)
  },
)

test('J8 · Cheer sends one encouragement to the pair partner only', async (t) => {
  const ui = await phone(t, { with: 'both', others: 3 })
  await ui.start()
  await ui.finish()
  assert.match(ui.text(), /Kwame can see you showed up today\./)
  assert.equal(ui.named('send_nudge').length, 0)
  await ui.tap('Cheer Kwame on')
  const [sent] = ui.named('send_nudge')
  assert.deepEqual(Object.keys(sent.args).sort(), [
    'p_chat_id',
    'p_kind',
    'p_recipient_id',
    'p_request_id',
  ])
  assert.equal(sent.args.p_kind, 'encouragement')
  assert.equal(sent.args.p_recipient_id, 'K')
  // The pair room, never the group room.
  assert.equal(sent.args.p_chat_id, 'pair-chat')
  assert.match(sent.args.p_request_id, /^[0-9a-f-]{36}$/)
  assert.equal(sent.id, 'A')
  assert.match(ui.text(), /Sent to Kwame\./)
  assert(!ui.labels().some((l) => /Cheer/.test(l)))
  assert.equal(runtime.announcements.filter((s) => s === 'Sent to Kwame.').length, 1)
  assert.equal(ui.named('send_nudge').length, 1)
  assert(ui.labels().includes('Continue'))
})

test('J8 · rate limited, failed with retry, then sent', async (t) => {
  const ui = await phone(t, { with: 'pair' })
  await ui.start()
  await ui.finish()
  ui.state.nudge = 'Rate limited'
  await ui.tap('Cheer Kwame on')
  assert.match(ui.text(), /Please wait before trying again\./)
  assert.doesNotMatch(ui.text(), /Sent to Kwame/)
  assert(ui.labels().includes('Cheer Kwame on'))
  ui.state.nudge = 'throw'
  await ui.tap('Cheer Kwame on')
  assert.match(ui.text(), /We couldn’t send your nudge\./)
  assert.doesNotMatch(ui.text(), /Sent to Kwame|Please wait/)
  ui.state.nudge = 'Database unavailable'
  await ui.tap('Try again, cheer Kwame on')
  assert.match(ui.text(), /We couldn’t send your nudge\./)
  ui.state.nudge = null
  await ui.tap('Try again, cheer Kwame on')
  assert.match(ui.text(), /Sent to Kwame\./)
  const sends = ui.named('send_nudge')
  assert.equal(sends.length, 4)
  // Every retry repeats one request id, so the server can never send twice.
  assert.equal(new Set(sends.map((c) => c.args.p_request_id)).size, 1)
  assert(sends.every((c) => c.args.p_kind === 'encouragement' && c.args.p_recipient_id === 'K'))
  // The day's credit never depended on the cheer.
  assert.equal(ui.db.devotion_days.length, 1)
})

test('J8 · pair ended while the celebration is open', async (t) => {
  const ui = await phone(t, { with: 'pair' })
  await ui.start()
  await ui.finish()
  ui.state.nudge = 'Room unavailable'
  await ui.tap('Cheer Kwame on')
  assert.match(ui.text(), /You’re no longer paired\. Your day still counts\./)
  assert.doesNotMatch(ui.text(), /Kwame|couldn’t send/)
  assert(!ui.labels().some((l) => /Cheer|Try again/.test(l)))
  assert.equal(
    runtime.announcements.filter((s) => s === 'You’re no longer paired. Your day still counts.')
      .length,
    1,
  )
  await ui.tap('Continue')
  assert.match(ui.text(), /Devotion complete/)
})

for (const relation of [null, 'group']) {
  test('J8 · no Cheer ' + (relation ? 'for a group without a pair' : 'when solo'), async (t) => {
    const ui = await phone(t, { with: relation })
    await ui.start()
    await ui.finish()
    assert.match(ui.text(), /1\nday faithful/)
    assert.doesNotMatch(ui.text(), /Cheer|can see you showed up|Kwame/)
    assert.deepEqual(
      ui.labels().filter((l) => !/^Back/.test(l)),
      ['Continue'],
    )
    assert.equal(ui.named('send_nudge').length, 0)
  })
}

test('J8 · an offline celebration offers no send', async (t) => {
  const ui = await phone(t, { with: 'pair' })
  await ui.start()
  await ui.finish()
  assert(ui.labels().includes('Cheer Kwame on'))
  await ui.connection(false)
  assert(!ui.labels().some((l) => /Cheer/.test(l)))
  assert.match(ui.text(), /Reconnect to send encouragement\./)
  assert(ui.labels().includes('Continue'))
  assert.equal(ui.named('send_nudge').length, 0)
})

const yesterday = '2026-12-21'
for (const [label, streak, lines, absent] of [
  [
    'open day',
    { current_days: 5, last_complete: yesterday },
    'Your road\n5 mornings in a row\n',
    /step is done|new road|starts with today/,
  ],
  [
    'complete',
    { current_days: 6, last_complete: '2026-12-22' },
    'Your road\n6 mornings in a row\n',
    /step is waiting|new road|starts with today/,
  ],
  [
    'one morning',
    { current_days: 1, last_complete: '2026-12-22' },
    'Your road\n1 morning in a row\n',
    /mornings in a row/,
  ],
  [
    'after a miss',
    { current_days: 0, consecutive_misses: 3, last_complete: '2026-12-18' },
    'Your road\n',
    /in a row|step is|starts with today|miss|behind|lost|broke/i,
  ],
  ['new reader', {}, 'Your road\n', /in a row|step is|new road/],
]) {
  test('J9 · road on Today · ' + label, async (t) => {
    const ui = await phone(t, { streak })
    const road = ui.text().slice(ui.text().indexOf('Your road'), ui.text().indexOf('Missed days'))
    assert(road.startsWith(lines), road)
    const line = {
      'open day': 'Today’s step is waiting.',
      complete: 'Today’s step is done. See you tomorrow.',
      'one morning': 'Today’s step is done. See you tomorrow.',
      'after a miss': 'Start a new road today.',
      'new reader': 'Your road starts with today.',
    }[label]
    assert(road.includes(line), road)
    assert.doesNotMatch(road, absent)
    // The old streak notice is gone.
    assert.doesNotMatch(
      ui.text(),
      /Your streak|Today’s devotion is (open|complete)|Welcome back|Begin with a moment/,
    )
  })
}

test('J9 · road steps, friends and signposts follow the count', async (t) => {
  const ui = await phone(t, { streak: { current_days: 5, last_complete: yesterday } })
  // The road is measured before it is drawn.
  const { act } = require('react-test-renderer')
  const layout = () =>
    act(async () => {
      for (const v of ui.all('view').filter((v) => v.props.onLayout))
        v.props.onLayout({ nativeEvent: { layout: { width: 335 } } })
    })
  await layout()
  const art = () => {
    const text = ui.text()
    return text.slice(text.indexOf('in a row') + 9, text.indexOf('Today’s step'))
  }
  assert.equal(art(), '30 days\n1 week\n1\n2\n3\n4\n5\n')
  ui.db.streaks[0].current_days = 12
  await ui.foreground()
  await layout()
  assert.equal(art(), '100 days\n30 days\n6\n7\n8\n9\n10\n11\n12\n')
  ui.db.streaks[0].current_days = 100
  await ui.foreground()
  await layout()
  assert.equal(art(), '300 days\n200 days\n94\n95\n96\n97\n98\n99\n100\n')
  // The picture is hidden from screen readers. The count and line carry the meaning.
  const picture = ui.all('view').find((v) => v.props.importantForAccessibility)
  assert.equal(picture.props.accessibilityElementsHidden, true)
})

test('J9 · the road keeps the existing offline and failed lines', async (t) => {
  const ui = await phone(t, { streak: { current_days: 3, last_complete: yesterday } })
  ui.state.failures.add('streaks')
  await ui.foreground()
  assert.match(ui.text(), /Your road\nWe couldn’t load your streak\./)
  assert.doesNotMatch(ui.text(), /3 mornings|step is/)
  ui.state.failures.clear()
  await ui.tap('Try again, check streak')
  assert.match(ui.text(), /3 mornings in a row/)
})

test('J9 · after a finish Today shows the confirmed step', async (t) => {
  const ui = await phone(t, { streak: { current_days: 6, last_complete: yesterday } })
  assert.match(ui.text(), /6 mornings in a row\nToday’s step is waiting\./)
  await ui.start()
  await ui.finish()
  assert.match(ui.text(), /7\ndays faithful/)
  await ui.tap('Continue')
  await ui.tap('Skip')
  await ui.today()
  assert.match(ui.text(), /7 mornings in a row\nToday’s step is done\. See you tomorrow\./)
})

test('J10 · large text: the road loses its numerals and the timer uses words', async (t) => {
  const { act } = require('react-test-renderer')
  const ui = await phone(t, { streak: { current_days: 5, last_complete: yesterday } })
  runtime.fontScale = 2
  await ui.today()
  await act(async () => {
    for (const v of ui.all('view').filter((v) => v.props.onLayout))
      v.props.onLayout({ nativeEvent: { layout: { width: 335 } } })
  })
  const text = ui.text()
  // Count, signposts and the line stay. The five step numerals are not drawn.
  assert.match(text, /5 mornings in a row\n30 days\n1 week\nToday’s step is waiting\./)
  const picture = ui.all('image').find((i) => /^road/.test(i.props.source.picture))
  assert.equal(picture.props.style.height, 240)
  await ui.start()
  assert.match(ui.text(), /1 min 0 sec left · Counting/)
  const line = ui.all('text').find((n) => /left, Counting$/.test(n.props.accessibilityLabel ?? ''))
  assert.equal(line.props.accessibilityLabel, '1 minute 0 seconds left, Counting')
})

test('J10 · dark mode uses the dark road and keeps the prayer zone on Night', async (t) => {
  const ui = await phone(t, { streak: { current_days: 5, last_complete: yesterday } })
  const { act } = require('react-test-renderer')
  const road = async () => {
    await act(async () => {
      for (const v of ui.all('view').filter((v) => v.props.onLayout))
        v.props.onLayout({ nativeEvent: { layout: { width: 335 } } })
    })
    return ui.all('image').find((i) => /^road/.test(i.props.source.picture)).props
  }
  const light = await road()
  assert.equal(light.source.picture, 'road.png')
  // 335 pt wide at 13:18.
  assert.equal(Math.round(light.style.height), 464)
  runtime.scheme = 'dark'
  await ui.today()
  assert.equal((await road()).source.picture, 'road-dark.png')
  runtime.scheme = null
  await ui.start()
  // Night background and light text in the light theme too.
  const zone = ui.all('safe').find((s) => s.props.style?.backgroundColor)
  assert.equal(zone.props.style.backgroundColor, '#0E1C18')
  const phrase = ui.all('text').find((n) => n.children.includes('It’s time to talk to Him.'))
  assert.equal(phrase.props.style.find((s) => s.color).color, '#F3F6EB')
})

// M4-B5, fixed in the rework loop: a zero is never presented as an achievement.
test('J7 · a finish recovered after missed days shows no zero count', async (t) => {
  const ui = await phone(t, { with: 'pair', streak: { current_days: 4, last_complete: yesterday } })
  await ui.start()
  ui.state.loseFinish = true
  await ui.finish()
  await ui.tap('Back to Today')
  // Three days later, after two closed misses, the count on the server is 0.
  ui.date('2026-12-25T08:00:00Z')
  Object.assign(ui.db.streaks[0], { current_days: 0, consecutive_misses: 2 })
  await ui.today()
  assert.match(ui.text(), /Your road\nStart a new road today\./)
  await ui.tap('Try again')
  await ui.mount(Reader)
  // Still the celebration, once, before the reflection offer: no number, no label.
  assert.doesNotMatch(ui.text(), /Devotion complete/)
  assert.doesNotMatch(ui.text(), /faithful|^0$/m)
  assert(!ui.all('view').some((v) => /faithful/.test(v.props.accessibilityLabel ?? '')))
  // The rest of the screen is unchanged: week circles, the partner card and Continue.
  assert.match(ui.text(), /M\n/)
  assert.equal(ui.text().split('✓').length - 1, 1)
  assert.match(ui.text(), /Kwame can see you showed up today\./)
  assert(ui.labels().includes('Cheer Kwame on'))
  assert.equal(await storage.getItem('celebrated.A'), ui.state.id)
  await ui.tap('Continue')
  assert.match(ui.text(), /Devotion complete/)
})

test(
  'J7 · a zero count is not announced to screen readers either',
  async (t) => {
  const ui = await phone(t, { streak: { current_days: 4, last_complete: yesterday } })
  await ui.start()
  ui.state.loseFinish = true
  await ui.finish()
  await ui.tap('Back to Today')
  ui.date('2026-12-25T08:00:00Z')
  Object.assign(ui.db.streaks[0], { current_days: 0, consecutive_misses: 2 })
  await ui.today()
  await ui.tap('Try again')
  await ui.mount(Reader)
  assert.doesNotMatch(ui.text(), /faithful/)
  assert.deepEqual(
    runtime.announcements.filter((s) => /faithful/.test(s)),
    [],
  )
  },
)

// M4-B1, fixed in the rework loop.
for (const [name, shown] of [
  ['Oluwaseun Adebayo-Williams', 'Oluwaseun'],
  ['Kwame Nkrumah Jr', 'Kwame'],
  ['Mary-Anne Smith', 'Mary-Anne'],
  ['Kwame Mensah', 'Kwame Mensah'],
  ['  Abena  ', 'Abena'],
]) {
  test('J2 · a long partner name is shortened to its first word · ' + name.trim(), async (t) => {
    const { names } = require('./harness.cjs')
    const saved = names.K
    names.K = name
    t.after(() => (names.K = saved))
    const ui = await phone(t, { with: 'group', others: 3 })
    await ui.welcome()
    const line = shown + ' and 3 others are with you today.'
    assert(ui.text().includes('\n' + line + '\n'), ui.text())
    const card = ui.all('view').find((v) => /Current streak/.test(v.props.accessibilityLabel ?? ''))
    assert.equal(card.props.accessibilityLabel, line + ' Current streak · 12 days')
    // The shown line stays short enough for two lines at 375 pt (measured in the preview).
    assert(line.length <= 46, line)
  })
}

// M4-B4, fixed in the rework loop.
test('J9 · Today stops inviting a start once the day is complete', async (t) => {
  const ui = await phone(t, { streak: { current_days: 2, last_complete: yesterday } })
  assert.match(ui.text(), /Today’s step is waiting\.\nOpen a passage to start your timer\./)
  await ui.start()
  await ui.finish()
  await ui.tap('Continue')
  await ui.tap('Skip')
  await ui.today()
  assert.match(ui.text(), /Today’s step is done\. See you tomorrow\./)
  assert.doesNotMatch(ui.text(), /Open a passage to start your timer|Checking your devotion/)
  // Reading stays available.
  assert(ui.labels().includes('Choose a passage'))
  // A new day invites again.
  ui.date('2026-12-23T08:00:00Z')
  await ui.foreground()
  assert.match(ui.text(), /Today’s step is waiting\.\nOpen a passage to start your timer\./)
})
