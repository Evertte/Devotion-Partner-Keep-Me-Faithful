import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const sync = require('../src/widgets/sync.ts')
const { EMPTY, copy } = require('../src/widgets/props.ts')
const { starter } = require('../src/features/plans/daily.ts')
const { widgetProps, shorten, dateLabel, syncWidget, clearWidget, showFinishedDevotionOnWidget } =
  sync
const zone = 'America/New_York'
const plan = { plan_id: starter.id, zone }
// 22 December 2026, 09:15 in New York.
const morning = Date.parse('2026-12-22T14:15:00Z')
const streak = { current_days: 4, last_complete: '2026-12-21' }

test('ready: before a finish the widget offers today’s reading, dated', () => {
  const { today } = widgetProps({ settings: plan, streak }, morning)
  assert.deepEqual(today, {
    state: 'ready',
    date: 'Tue, Dec 22',
    title: 'Your quiet time is ready',
    reference: 'Psalm 25:4–5',
    verse: '',
    message: '',
    prayer: 'Name one decision you’re facing.',
    count: '4 days',
  })
})
test('complete: Today’s Word with the first verse and the user’s own count', () => {
  const done = { current_days: 5, last_complete: '2026-12-22' }
  const { today } = widgetProps({ settings: plan, streak: done }, morning)
  assert.equal(today.state, 'word')
  assert.equal(today.title, 'Today’s Word')
  assert.equal(today.reference, 'Psalm 25:4–5')
  assert.match(today.verse, /^Show me your ways/)
  assert.equal(today.count, '5 days')
  assert.equal(today.date, 'Tue, Dec 22')
  // A confirmed finish the row has not caught up with counts once, never twice.
  const early = widgetProps({ settings: plan, streak, complete: true }, morning).today
  assert.equal(early.count, '5 days')
  assert.equal(
    widgetProps({ settings: plan, streak: done, complete: true }, morning).today.count,
    '5 days',
  )
  assert.match(
    widgetProps({ settings: plan, streak: done, edition: 'KJV' }, morning).today.verse,
    /^Shew me thy ways/,
  )
  assert.equal(
    widgetProps(
      { settings: plan, streak: { current_days: 1, last_complete: '2026-12-22' } },
      morning,
    ).today.count,
    '1 day',
  )
})
test('Manual: no guessed verse, the general prayer point', () => {
  for (const complete of [false, true]) {
    const { today, next } = widgetProps(
      { settings: { plan_id: null, zone }, streak, complete },
      morning,
    )
    assert.equal(today.state, 'manual')
    assert.equal(
      today.title + ' · ' + today.message,
      'Your quiet time is ready · Choose a passage in the app.',
    )
    assert.equal(today.reference + today.verse, '')
    assert.equal(today.prayer, copy.prayer)
    assert.equal(today.date, 'Tue, Dec 22')
    assert.equal(next.props.state, 'manual')
  }
})
test('signed out or no settings: logo and message only', () => {
  for (const settings of [null, { plan_id: starter.id, zone: '' }]) {
    const { today, next } = widgetProps({ settings, streak }, morning)
    assert.deepEqual(today, EMPTY)
    assert.equal(next, null)
  }
  assert.equal(EMPTY.message, 'Open Devotion Partner to begin.')
  assert.equal(EMPTY.count + EMPTY.verse + EMPTY.date + EMPTY.reference + EMPTY.prayer, '')
})
test('day rollover follows the saved zone, not UTC', () => {
  // 23:30 on the 22nd in New York is already the 23rd in UTC.
  const late = Date.parse('2026-12-23T04:30:00Z')
  const { today, next } = widgetProps({ settings: plan, streak }, late)
  assert.equal(today.date, 'Tue, Dec 22')
  assert.equal(today.reference, 'Psalm 25:4–5')
  assert.equal(new Date(next.at).toISOString(), '2026-12-23T05:00:00.000Z')
  assert.equal(next.props.state, 'ready')
  assert.equal(next.props.date, 'Wed, Dec 23')
  assert.notEqual(next.props.reference, today.reference)
  assert.equal(next.props.verse, '')
  // An unfinished day may end the streak, so tomorrow shows no count.
  assert.equal(next.props.count, '')
  const kept = widgetProps({ settings: plan, streak, complete: true }, late).next.props
  assert.equal(kept.count, '5 days')
  assert.equal(kept.title, 'Your quiet time is ready')
  // Tokyo is a day ahead at the same instant.
  const tokyo = widgetProps({ settings: { plan_id: starter.id, zone: 'Asia/Tokyo' }, streak }, late)
  assert.equal(tokyo.today.date, 'Wed, Dec 23')
  assert.equal(new Date(tokyo.next.at).toISOString(), '2026-12-23T15:00:00.000Z')
})
test('the verse is at most 120 characters and ends at a word', () => {
  const long = Array.from({ length: 40 }, (_, i) => 'word' + i).join(' ')
  const cut = shorten(long)
  assert.ok(cut.length <= 120)
  assert.ok(cut.endsWith('…'))
  assert.ok(long.startsWith(cut.slice(0, -1)))
  assert.match(cut, /word\d+…$/)
  assert.equal(shorten('a'.repeat(120)), 'a'.repeat(120))
  assert.equal(shorten('a'.repeat(121)).length, 120)
  assert.equal(shorten('  Short   verse. '), 'Short verse.')
  assert.equal(dateLabel('2026-12-22'), 'Tue, Dec 22')
  // Every day of the plan, in both editions, fits.
  for (let d = 21; d < 28; d++)
    for (const edition of ['WEB', 'KJV']) {
      const now = Date.parse('2026-12-' + d + 'T17:00:00Z')
      const { today } = widgetProps({ settings: plan, complete: true, edition }, now)
      assert.ok(today.verse.length > 0 && today.verse.length <= 120)
    }
})
test('no names, partner data or "done" in any output', () => {
  // Fields a careless caller might pass along are never copied.
  const source = {
    settings: { ...plan, user_id: 'u1', display_name: 'Abena Mensah' },
    streak: { ...streak, consecutive_misses: 3, user_id: 'u1' },
    partner: 'Kwame',
    name: 'Abena Mensah',
    reflection: 'A private thought',
  }
  const outputs = []
  for (const complete of [false, true])
    for (const settings of [source.settings, { ...source.settings, plan_id: null }, null]) {
      const { today, next } = widgetProps({ ...source, settings, complete }, morning)
      outputs.push(today, ...(next ? [next.props] : []))
    }
  const keys = Object.keys(EMPTY).sort()
  for (const props of outputs) {
    assert.deepEqual(Object.keys(props).sort(), keys)
    const text = Object.values(props).join(' ')
    assert.doesNotMatch(text, /Abena|Mensah|Kwame|private|u1|miss|\bdone\b|complete|✓/i)
  }
})
test('without the native module, sync and clear do nothing and never throw', () => {
  assert.equal(showFinishedDevotionOnWidget(morning, morning), false)
  assert.doesNotThrow(() => syncWidget({ settings: plan, streak }, morning))
  assert.doesNotThrow(() => showFinishedDevotionOnWidget(morning, morning))
  assert.doesNotThrow(() => clearWidget())
  assert.equal(showFinishedDevotionOnWidget(morning, morning), false)
})
test('a finish counts for the widget only on its own local day', () => {
  const { finishedToday } = sync
  // Finished 23:50 New York on the 21st, recovered 09:15 on the 22nd: not today's.
  assert.equal(finishedToday(zone, '2026-12-22T04:50:00Z', morning), false)
  // Finished 00:10 New York on the 22nd (05:10 UTC): today's, although UTC and local dates differ at 23:50.
  assert.equal(finishedToday(zone, '2026-12-22T05:10:00Z', morning), true)
  assert.equal(finishedToday(zone, morning - 60000, morning), true)
  assert.equal(finishedToday(zone, 'not a date', morning), false)
})
