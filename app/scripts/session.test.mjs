import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SessionClock, duration } from '../src/features/session/clock.ts'
const settle = () => new Promise((r) => setImmediate(r))
function fixture(target = 300) {
  let now = 0
  const calls = []
  const host = { fail: false }
  const clock = new SessionClock(
    { active_s: 0, target_s: target, tick_seq: 0 },
    async (row, action, n) => {
      calls.push([action, n])
      if (host.fail) throw Error('lost response')
      return {
        ...row,
        active_s: row.active_s + n,
        tick_seq: row.tick_seq + 1,
        state: action === 'pause' ? 'paused' : 'running',
        finished_at: action === 'finish' ? 'confirmed' : null,
      }
    },
    (p) => {
      host.view = p
    },
    () => now,
  )
  return {
    clock,
    calls,
    host,
    async wait(n) {
      now += 1000 * n
      clock.pulse()
      await settle()
    },
  }
}
test('two minutes confirmed, ten away, three more active', async () => {
  const { clock, calls, host, wait } = fixture()
  clock.environment(true, true)
  await settle()
  for (let i = 0; i < 8; i++) await wait(15)
  clock.environment(false, true)
  await wait(600)
  assert.equal(duration(host.view.seconds), '3:00')
  clock.environment(true, true)
  await settle()
  for (let i = 0; i < 12; i++) await wait(15)
  assert.equal(host.view.phase, 'complete')
  assert.equal(calls.filter(([event]) => event === 'finish').length, 1)
  assert.equal(
    calls.reduce((n, c) => n + c[1], 0),
    300,
  )
})
test('offline rolls back the estimate, manual pause survives a foreground return', async () => {
  const { clock, host, wait } = fixture()
  clock.environment(true, true)
  await settle()
  await wait(11)
  assert.equal(host.view.seconds, 289)
  clock.environment(true, false)
  await wait(120)
  assert.equal(host.view.seconds, 300)
  clock.environment(true, true)
  await settle()
  await wait(9)
  clock.pause()
  await settle()
  clock.environment(false, true)
  clock.environment(true, true)
  await wait(20)
  assert.equal(host.view.phase, 'paused')
  assert.equal(host.view.seconds, 291)
})
test('an uncertain finish never celebrates or restarts without confirmation', async () => {
  const { clock, host, calls, wait } = fixture(15)
  clock.environment(true, true)
  await settle()
  host.fail = true
  await wait(15)
  await wait(30)
  assert.equal(host.view.phase, 'uncertain')
  host.fail = false
  clock.resume()
  await settle()
  assert.deepEqual(calls, [
    ['resume', 0],
    ['finish', 15],
    ['finish', 15],
  ])
  assert.equal(host.view.phase, 'complete')
})

test('an in-flight tick keeps the estimate steady and a pause credits only foreground time', async () => {
  let now = 0,
    release,
    view
  const sent = []
  const clock = new SessionClock(
    { active_s: 0, target_s: 60, tick_seq: 0 },
    async (row, action, n) => {
      sent.push([action, n])
      if (action === 'tick')
        await new Promise((resolve) => {
          release = resolve
        })
      return {
        ...row,
        tick_seq: row.tick_seq + 1,
        active_s: row.active_s + n,
        state: action === 'pause' ? 'paused' : 'running',
      }
    },
    (p) => {
      view = p
    },
    () => now,
  )
  clock.environment(true, true)
  await settle()
  now = 15000
  clock.pulse()
  assert.equal(view.seconds, 45)
  now = 17000
  clock.environment(false, true)
  now = 25000
  release()
  await settle()
  assert.deepEqual(sent, [
    ['resume', 0],
    ['tick', 15],
    ['pause', 2],
  ])
  assert.equal(view.seconds, 43)
  assert.equal(view.phase, 'paused')
})

test('recovered partial finish waits for explicit resume, finished row sends no commands', async () => {
  for (const finished of [false, true]) {
    let view
    const calls = []
    const clock = new SessionClock(
      {
        active_s: finished ? 60 : 45,
        target_s: 60,
        tick_seq: 4,
        finished_at: finished ? 'done' : null,
      },
      async (row, action) => {
        calls.push(action)
        return { ...row, state: 'running', tick_seq: 5 }
      },
      (v) => {
        view = v
      },
    )
    if (!finished) clock.pause()
    clock.environment(true, true)
    await settle()
    assert.deepEqual(calls, [])
    assert.equal(view.phase, finished ? 'complete' : 'paused')
    assert.equal(view.seconds, finished ? 0 : 15)
    if (!finished) {
      clock.resume()
      await settle()
      assert.deepEqual(calls, ['resume'])
    }
  }
})
