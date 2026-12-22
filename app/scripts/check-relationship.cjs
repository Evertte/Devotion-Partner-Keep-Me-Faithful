// Run with the simulated screen environment and NODE_PATH used by M1.
const { test } = require('node:test')
const assert = require('node:assert/strict')
const { act } = require('react-test-renderer')
const { setup } = require('../../tests/m1/render.cjs')
const { Relationship } = require('../src/features/pairs/Relationship.tsx')
const { supabase } = require('../src/data/client.ts')
test('Rejoining or ending a pair drops old nudges, progress and late replies', async (t) => {
  const ui = setup(t)
  const group = { id: 'g', name: 'Team', mode: 'manual' }
  const original = {
    id: 'g-room',
    membership: 'a-1',
    group,
    users: ['a', 'b'],
    audience: ['a-1', 'b-1'],
    label: 'Group · Team',
  }
  let room = original
  let pair
  const props = { route: { screen: 'friend', user: 'b' }, id: 'a', hidden: false }
  function Friend() {
    return globalThis.React.createElement(Relationship, {
      ...props,
      room,
      list: pair ? [room, pair] : [room],
    })
  }
  let missed = ['2026-12-13']
  let incoming = [{ id: 'old', chat_id: room.id, kind: 'reminder' }]
  const late = Promise.withResolvers()
  let deferred = false
  let reads = 0
  function query(get) {
    const q = new Proxy(
      {},
      {
        get(_, k) {
          if (k === 'throwOnError') return async () => ({ data: await get() })
          return () => q
        },
      },
    )
    return q
  }
  t.mock.method(supabase, 'rpc', (name) =>
    query(() =>
      name === 'friend_progress'
        ? { display_name: 'Jo', current_days: 2, missed_days: missed }
        : [],
    ),
  )
  t.mock.method(supabase, 'from', (name) =>
    query(() => {
      if (name !== 'nudges') return []
      reads++
      return deferred ? late.promise : incoming
    }),
  )
  await ui.mount(Friend)
  assert.match(ui.text(), /quiet moment/)
  assert.match(ui.text(), /December 13/)
  missed = []
  deferred = true
  const oldReads = reads
  await ui.foreground()
  assert.ok(reads > oldReads)
  room = { ...room, audience: ['a-1', 'b-2'] }
  deferred = false
  incoming = []
  await ui.redraw(Friend)
  assert.doesNotMatch(ui.text(), /quiet moment|December 13/)
  assert.match(ui.text(), /No missed days/)
  await act(async () => late.resolve([{ id: 'late', kind: 'reminder', chat_id: room.id }]))
  assert.doesNotMatch(ui.text(), /quiet moment/)
  pair = { ...room, id: 'pair-chat', pairId: 'pair', audience: ['pair'], label: 'Pair' }
  incoming = [{ id: 'recent', kind: 'encouragement', chat_id: pair.id }]
  await ui.redraw(Friend)
  assert.match(ui.text(), /cheering you on/)
  pair = undefined
  incoming = []
  await ui.redraw(Friend)
  assert.doesNotMatch(ui.text(), /cheering you on|Partner chat/)
  room = { ...room }
  incoming = [{ id: 'new', kind: 'reminder', chat_id: room.id }]
  await ui.redraw(Friend)
  assert.match(ui.text(), /quiet moment/)
})
