// T53 · every line in VOICE "M4 · Guided journey" is shown by the app, word for word.
// One scripted reader walks the journey over two days; everything drawn, labelled,
// announced or handed to the widget is collected and compared with the VOICE table.
const { test } = require('node:test')
const { readFileSync } = require('node:fs')
const { join } = require('node:path')
const { act } = require('react-test-renderer')
const { phone, strings, runtime, widget, assert } = require('./harness.cjs')

const voice = readFileSync(join(__dirname, '../../docs/design/VOICE.md'), 'utf8')
const section = voice.slice(voice.indexOf('## M4 · Guided journey'))
const rows = section
  .split('\n')
  .filter((line) => line.startsWith('|') && !/^\|\s*(Moment|-+)/.test(line))
  .map((line) => line.split('|').map((cell) => cell.trim()))
  .map(([, moment, wording]) => ({ moment, lines: [...wording.matchAll(/[“"]([^”"]+)[”"]/g)].map((m) => m[1]) }))

test('C1 · the VOICE table is read in full', () => {
  assert.equal(rows.length, 13)
  assert.equal(rows.flatMap((r) => r.lines).length, 44)
  assert.deepEqual(rows.find((r) => r.moment === 'Road').lines.slice(-3), ['1 week', '30 days', '100 days'])
})

test('C1 · the journey shows every VOICE line exactly', async (t) => {
  const seen = new Set()
  const ui = await phone(t, { motion: true, with: 'pair' })
  const look = () => {
    for (const line of ui.text().split('\n')) seen.add(line)
    for (const label of ui.labels()) seen.add(label)
    for (const node of [...ui.all('view'), ...ui.all('text')])
      if (node.props.accessibilityLabel) seen.add(node.props.accessibilityLabel)
    for (const line of runtime.announcements) seen.add(line)
    for (const line of strings(widget)) seen.add(line)
  }
  const layout = () =>
    act(async () => {
      for (const v of ui.all('view').filter((v) => v.props.onLayout))
        v.props.onLayout({ nativeEvent: { layout: { width: 335 } } })
    })
  const pair = {
    chats: [...ui.db.chats],
    pairs: [...ui.db.pairs],
    pair_members: [...ui.db.pair_members],
  }
  const group = (people) => {
    Object.assign(ui.db, {
      chats: [{ id: 'group-chat', pair_id: null, group_id: 'group' }],
      pairs: [],
      pair_members: [],
      groups: [{ id: 'group', name: 'Morning', mode: 'manual', admin_id: 'K' }],
      group_members: people.map((user_id) => ({
        id: 'interval-' + user_id,
        user_id,
        group_id: 'group',
        joined_at: '2026-12-01T06:00:00Z',
      })),
    })
  }
  // Road: new reader, then Today's other lines.
  await layout()
  look()
  await ui.read()
  // Welcome through the day, with a pair partner.
  // Every three hours, so each greeting comes up whatever zone the host is in.
  for (let hour = 0; hour < 24; hour += 3) {
    ui.date(Date.parse('2026-12-22T00:30:00Z') + hour * 3600000)
    await ui.tap(/^Start devotion/)
    await ui.advance(2)
    look()
    await ui.tap('Back to Bible reader')
  }
  // Group of five, group of three, and alone.
  for (const people of [['A', 'K', 'M', 'N', 'O'], ['A', 'K', 'M'], null]) {
    if (people) group(people)
    else Object.assign(ui.db, { chats: [], groups: [], group_members: [] })
    await ui.tap(/^Start devotion/)
    look()
    await ui.tap('Back to Bible reader')
  }
  Object.assign(ui.db, pair)

  // Day one: the opening, the prayer card, the message, the Word, the celebration, a cheer.
  await ui.tap(/^Start devotion/)
  await ui.tap('Begin with prayer')
  for (const seconds of [0, 2.8, 4, 4, 3, 2.8]) {
    await ui.advance(seconds)
    look()
  }
  await ui.amen()
  look()
  await ui.tap('Open the Word')
  look()
  await ui.finish()
  await ui.advance(3)
  look()
  await ui.tap('Cheer Kwame on')
  look()
  await ui.tap('Continue')
  await ui.tap('Skip')
  await ui.today()
  await layout()
  look()

  // Day two, offline on the celebration first, on the Recommended plan for the widget: finish again, and the pair has ended.
  ui.date('2026-12-23T08:00:00Z')
  ui.state.id += '-day-two'
  await ui.today()
  await layout()
  look()
  await ui.read()
  await ui.tap(/^Start devotion/)
  await ui.tap('Begin with prayer')
  await ui.finish()
  await ui.advance(3)
  look()
  await ui.connection(false)
  look()
  await ui.connection(true)
  ui.state.nudge = 'Room unavailable'
  await ui.tap('Cheer Kwame on')
  look()
  await ui.tap('Continue')
  await ui.tap('Skip')
  await ui.today()
  await layout()
  look()

  // Road after a miss, a long road, and signed out for the widget.
  Object.assign(ui.db.streaks[0], {
    current_days: 0,
    consecutive_misses: 2,
    last_complete: '2026-12-20',
  })
  await ui.foreground()
  look()
  Object.assign(ui.db.streaks[0], { current_days: 12, consecutive_misses: 0 })
  await ui.foreground()
  await layout()
  look()
  await ui.login(null)
  look()

  const fill = (line) =>
    line.replace('{name}', 'Ama').replaceAll('{partner}', 'Kwame').replace('{n} others', '3 others')
  const counted = (line) => (line.includes('{n}') ? [2, 12].map((n) => line.replace('{n}', n)) : [line])
  const missing = []
  for (const row of rows)
    for (const line of row.lines) {
      // The cheer text is the existing encouragement, shown to the partner, not here.
      if (line === 'I’m cheering you on today.') continue
      // This reader is on Manual. "Today’s Word" is checked on the plan in C2.
      if (line === 'Today’s Word') continue
      // "1 morning" in the table abbreviates "1 morning in a row".
      const wanted = line === '1 morning' ? ['1 morning in a row'] : counted(fill(line))
      if (!wanted.some((w) => seen.has(w))) missing.push(row.moment + ' · ' + line)
    }
  assert.deepEqual(missing, [])
  // The existing encouragement wording is unchanged.
  assert(
    readFileSync(join(__dirname, '../../app/src/features/nudges/Encouragement.tsx'), 'utf8').includes(
      'I’m cheering you on today.',
    ),
  )
})

test('C2 · widget wording on the Recommended plan', async (t) => {
  const ui = await phone(t, { guided: true, streak: { current_days: 1, last_complete: '2026-12-21' } })
  const seen = () => new Set(strings(widget))
  assert(seen().has('Your quiet time is ready'))
  await ui.read({ stacked: true })
  await ui.tap(/^Start devotion/)
  await ui.tap('Begin with prayer')
  await ui.finish()
  assert(seen().has('Today’s Word'))
  assert(seen().has('2 days'))
  await ui.login(null)
  assert(seen().has('Open Devotion Partner to begin.'))
  const layouts = ['ios', 'android'].map((os) =>
    readFileSync(join(__dirname, '../../app/src/widgets/layouts.' + os + '.tsx'), 'utf8'),
  )
  // "Pray" heads the small widget in both native layouts (drawn there, not in the entry).
  for (const code of layouts) assert.match(code, />\s*Pray\s*</)
})

// M4-B3, fixed in the rework loop: the Designer listed the offline line in VOICE.
test('C3 · every new line the journey shows is listed in VOICE', () => {
  const dir = join(__dirname, '../../app/src/features/journey')
  for (const line of ['Reconnect to send encouragement.']) assert(section.includes('“' + line + '”'), line)
  // Every quoted sentence in the journey screens is in VOICE (the M4 table or earlier ones).
  const shown = new Set()
  for (const file of ['Celebration.tsx', 'Prayer.tsx', 'Welcome.tsx', 'Road.tsx', 'logic.ts'])
    for (const [, text] of readFileSync(join(dir, file), 'utf8').matchAll(/'([A-Z][^'\n]*[.?…])'/g))
      shown.add(text)
  assert(shown.size >= 15, String(shown.size))
  const plain = voice.replace(/\{[a-z]+\}/g, '')
  // Lines the celebration reuses from the M3 nudge screen are existing copy, not new.
  const existing = readFileSync(join(dir, '../nudges/Encouragement.tsx'), 'utf8')
  const missing = [...shown].filter(
    (text) => !voice.includes(text) && !plain.includes(text) && !existing.includes("'" + text + "'"),
  )
  assert.deepEqual(missing, [])
})
