import { resolve } from '../src/features/chat/destination.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readWindow, tally, emoji } from '../src/features/chat/history.ts'

test('Reconnect walks through missed pages including identical timestamps and discards duplicates', async () => {
  const rows = Array.from({ length: 76 }, (_, i) => ({
    id: String(100 - i),
    created_at: '2026-12-22T00:00:00.000117Z',
  }))
  const calls = []
  async function load(cursor) {
    calls.push(cursor)
    const start = cursor ? rows.findIndex((r) => r.id === cursor.id) + 1 : 0
    return rows.slice(start, start + 30)
  }
  const initial = await readWindow(load)
  assert.equal(initial.more, true)
  assert.deepEqual(initial.rows, [...rows.slice(0, 30)].reverse())
  const earlier = await readWindow(load, undefined, initial.rows[0])
  assert.deepEqual(earlier.rows, [...rows.slice(30, 60)].reverse())
  rows[31] = rows[29]
  const refreshed = await readWindow(load, rows[60])
  assert.deepEqual(calls, [undefined, rows[29], undefined, rows[29], rows[59]])
  assert.equal(refreshed.more, false)
  assert.deepEqual(refreshed.rows, [...new Set(rows)].reverse())
  assert.deepEqual(await readWindow(async () => [], rows[60]), { rows: [], more: false })
})

test('Each approved reaction counts only its own visible message and marks the current user', () => {
  assert.deepEqual(Object.keys(emoji), ['🙏', '❤️', '🔥'])
  const rows = [
    { user_id: 'A', message_id: '1', emoji: '🙏' },
    { user_id: 'B', message_id: '1', emoji: '🙏' },
    { user_id: 'C', message_id: '2', emoji: '🙏' },
    { user_id: 'A', message_id: '1', emoji: '🔥' },
  ]
  assert.deepEqual(tally(rows, 'A', '1', '🙏'), { count: 2, selected: true })
  assert.deepEqual(tally(rows, 'C', '1', '🙏'), { count: 2, selected: false })
  assert.deepEqual(tally(rows, 'B', '1', '🔥'), { count: 1, selected: false })
})

test('A selected room or membership change cannot silently redirect a reflection', () => {
  const one = resolve(['group-v1'])
  assert.equal(one.selected, 'group-v1')
  const lost = resolve(['group-v2'], one)
  assert.deepEqual(lost, { changed: true, selected: undefined })
  assert.equal(resolve(['group-v2'], lost).selected, undefined)
  assert.equal(resolve(['different'], one).selected, undefined)
  assert.equal(resolve(['group-v1'], resolve([])).selected, undefined)
  assert.equal(resolve(['a', 'b']).selected, undefined)
  assert.equal(resolve(['a'], resolve(['a', 'b'])).selected, undefined)
  assert.deepEqual(resolve([], one), { selected: '', changed: true })
  assert.deepEqual(resolve(['group-v1', 'direct'], one), one)
})
