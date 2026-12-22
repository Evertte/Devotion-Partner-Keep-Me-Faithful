import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const { localDate, futureDates, minutesFromInput } = require('../src/data/calendar.ts')
const { reconcile } = require('../src/notifications/schedule.ts')
const { catalog, reference, adjacent, read } = require('../src/features/bible/scripture.ts')
const { daily, starter } = require('../src/features/plans/daily.ts')
const zone = 'America/New_York'
const now = Date.parse('2026-12-21T11:50:00Z')
const first = (time, at) => new Date(futureDates(zone, time, Date.parse(at), 1)[0]).toISOString()
test('positive whole minutes only', () => {
  for (const n of ['', '0', '-3', '1.2', '1e2', '999999999999', '  '])
    assert.equal(minutesFromInput(n), null)
  assert.equal(minutesFromInput(' 10 '), 10)
})
test('saved zone controls the day, including before the anchor', () => {
  assert.equal(localDate(zone, now - 7 * 3600000), '2026-12-20')
  assert.equal(localDate('Asia/Tokyo', now - 7 * 3600000), '2026-12-21')
  assert.equal(daily('2026-12-20').ordinal, 7)
  assert.equal(daily('2026-12-21').ordinal, 1)
  assert.equal(daily('2026-12-23').ordinal, 3)
  assert.equal(daily('2026-12-28').ordinal, 1)
})
test('spring gap resolves to the next valid minute', () => {
  assert.equal(first('02:30', '2026-03-08T05:30Z'), '2026-03-08T07:00:00.000Z')
})
test('fall fold fires once, even when opened between occurrences', () => {
  assert.equal(first('01:30', '2026-11-01T04:00Z'), '2026-11-01T05:30:00.000Z')
  assert.equal(first('01:30', '2026-11-01T05:45Z'), '2026-11-02T06:30:00.000Z')
})
test('skip past and exact reminder times', () => {
  assert.equal(first('07:00', '2026-12-21T12:00Z'), '2026-12-22T12:00:00.000Z')
  assert.equal(first('08:00', '2026-12-21T14:00Z'), '2026-12-22T13:00:00.000Z')
})
function fake() {
  const ids = new Set(['unrelated'])
  let permission = 'ask',
    writes = 0
  return {
    ids,
    writes: () => writes,
    deny: () => (permission = 'denied'),
    pending: async () => [...ids],
    permission: async (request) => {
      if (request && permission === 'ask') permission = 'granted'
      return permission
    },
    add: async (id) => {
      ids.add(id)
      writes++
    },
    cancel: async (id) => ids.delete(id),
  }
}
const goal = { local_time: '07:00:00', zone }
test('permission, retry, edit, revocation and sign-out', async () => {
  const s = fake()
  assert.equal(await reconcile(s, goal, false, now), 'ask')
  assert.equal(s.writes(), 0)
  assert.equal(await reconcile(s, goal, true, now), now + 600000)
  await reconcile(s, goal, false, now)
  assert.equal(s.writes(), 28)
  assert.equal(await reconcile(s, { ...goal, local_time: '08:15' }, false, now), now + 85 * 60000)
  assert.equal(s.ids.size, 29)
  s.deny()
  assert.equal(await reconcile(s, goal, true, now), 'denied')
  assert.deepEqual([...s.ids], ['unrelated'])
  const other = fake()
  await reconcile(other, goal, true, now)
  await reconcile(other, null, false, now)
  assert.deepEqual([...other.ids], ['unrelated'])
})
test('failure during scheduling can be repaired without duplicate entries', async () => {
  const s = fake()
  await assert.rejects(
    reconcile(
      {
        ...s,
        add: async (id) => {
          if (s.writes() === 2) throw new Error('unavailable')
          await s.add(id)
        },
      },
      goal,
      true,
      now,
    ),
  )
  await reconcile(s, goal, false, now)
  assert.equal(s.writes(), 28)
})
test('both offline editions include the expected books, chapters and text rows', () => {
  assert.equal(catalog.length, 66)
  assert.equal(
    catalog.reduce((n, b) => n + b.chapters, 0),
    1189,
  )
  for (const [ed, expected] of [
    ['KJV', 31102],
    ['WEB', 31098],
  ]) {
    let count = 0
    for (const { id: book, chapters } of catalog)
      for (let chapter = 1; chapter <= chapters; chapter++) {
        const rows = read(ed, { book, chapter })
        assert(rows?.length)
        assert(rows.every((r, i) => r.text.length && (!i || rows[i - 1].number < r.number)))
        count += rows.length
      }
    assert.equal(count, expected)
  }
})
test('chapter boundaries, translation differences and missing verses', () => {
  assert.equal(adjacent({ book: 'GEN', chapter: 1 }, -1), null)
  assert.equal(adjacent({ book: 'REV', chapter: 22 }, 1), null)
  assert.deepEqual(adjacent({ book: 'GEN', chapter: 50 }, 1), { book: 'EXO', chapter: 1 })
  assert.deepEqual(adjacent({ book: 'EXO', chapter: 1 }, -1), { book: 'GEN', chapter: 50 })
  const verse = { book: 'ACT', chapter: 8, first: 37 }
  assert(read('KJV', verse))
  assert.equal(read('WEB', verse), null)
  assert.equal(read('WEB', { book: 'GEN', chapter: 51 }), null)
})
test('starter plan matches all approved copy, both editions and SQL seed', () => {
  const voice = readFileSync(new URL('../../docs/design/VOICE.md', import.meta.url), 'utf8')
  const seed = readFileSync(
    new URL('../../supabase/migrations/20261221000300_starter.sql', import.meta.url),
    'utf8',
  )
  assert(seed.includes(JSON.stringify(starter.days, null, 2).replaceAll("'", "''")))
  assert.equal(new Set(starter.days.map((d) => d.passage)).size, 7)
  for (const row of starter.days) {
    const plan = daily('2026-12-' + (20 + row.ordinal))
    assert.equal(reference(plan.range), row.passage)
    assert.equal(plan.minutes, 10)
    for (const copy of [row.prompt, ...row.prayer_points]) assert(voice.includes(copy))
    for (const ed of ['WEB', 'KJV'])
      assert.equal(read(ed, plan.range).length, plan.range.last - plan.range.first + 1)
  }
})
