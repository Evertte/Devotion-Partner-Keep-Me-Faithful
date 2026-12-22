import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { run } from '../functions/deliver-notifications/worker.ts'

// Ephemeral opaque markers live only in memory. No environment reads, no
// external fetch and no Supabase or Expo account required.
function fixture() {
  const schedule = randomUUID()
  const service = randomUUID()
  const expo = randomUUID()
  const origin = 'https://simulation.supabase.co'
  const config = {
    SUPABASE_URL: origin,
    SUPABASE_SECRET_KEYS: JSON.stringify({ default: service }),
    NOTIFICATION_SCHEDULER_SECRET: schedule,
    EXPO_ACCESS_TOKEN: expo,
  }
  const request = (key = schedule, method = 'POST') =>
    new Request('https://scheduler.invalid', {
      method,
      headers: { 'x-notification-schedule': key },
      ...(method === 'POST'
        ? { body: JSON.stringify({ recipient: randomUUID(), url: 'https://ignored.invalid' }) }
        : {}),
    })
  const jobs = []
  const calls = []
  const replies = []
  const outcomes = []
  const queue = (kind = 'nudge', ticket = null) => {
    const job = {
      event_id: randomUUID(),
      lease_id: randomUUID(),
      kind,
      ticket,
      token: randomUUID(),
      private: 'should never be forwarded',
    }
    jobs.push(job)
    return job
  }
  const transport = async (url, init) => {
    const body = JSON.parse(init.body)
    const headers = new Headers(init.headers)
    if (
      init.redirect !== 'error' ||
      init.method !== 'POST' ||
      !init.signal ||
      headers.has('x-notification-schedule')
    )
      throw new Error('Invalid request')
    if (url.startsWith(origin + '/rest/v1/rpc/')) {
      if (headers.get('apikey') !== service || headers.has('authorization'))
        throw new Error('Database headers')
      if (url.endsWith('/claim_notification') && Object.keys(body).length === 0) {
        return Response.json(jobs.splice(0, 1))
      }
      if (url.endsWith('/notification_outcome')) {
        outcomes.push(body)
        return Response.json(true)
      }
    }
    if (headers.has('apikey') || headers.get('authorization') !== 'Bearer ' + expo)
      throw new Error('Provider headers')
    calls.push({ url, body })
    const reply = replies.shift()
    if (reply instanceof Error) throw reply
    return reply instanceof Response ? reply : Response.json(reply)
  }
  const invoke = (req = request(), send = transport) => run(req, (key) => config[key], send)
  return { config, jobs, calls, outcomes, replies, queue, invoke, request, transport }
}

test('only scheduled POST requests reach the queue and only a configured project receives authorization', async () => {
  const f = fixture()
  let hits = 0
  async function deny() {
    hits++
    throw new Error()
  }
  assert.equal((await f.invoke(f.request(undefined, 'GET'), deny)).status, 405)
  assert.equal((await f.invoke(f.request(''), deny)).status, 401)
  assert.equal((await f.invoke(f.request(randomUUID()), deny)).status, 401)
  for (const url of [
    'https://simulation.supabase.co.invalid',
    'https://simulation.supabase.co/rpc',
    'http://simulation.supabase.co',
  ]) {
    f.config.SUPABASE_URL = url
    assert.equal((await f.invoke(undefined, deny)).status, 503)
  }
  delete f.config.NOTIFICATION_SCHEDULER_SECRET
  assert.equal((await f.invoke(undefined, deny)).status, 401)
  assert.equal(hits, 0)
})

test('send exactly the approved generic text and opaque ID, bind acknowledgement to each lease', async () => {
  const f = fixture()
  const jobs = [f.queue('nudge'), f.queue('alert')]
  const tickets = jobs.map(() => randomUUID())
  f.replies.push(...tickets.map((id) => ({ data: [{ status: 'ok', id }] })))
  const result = await f.invoke()
  assert.equal(result.status, 204)
  assert.equal(await result.text(), '')
  assert.equal(f.calls.length, 2)
  for (const [i, job] of jobs.entries()) {
    assert.deepEqual(f.calls[i], {
      url: 'https://exp.host/--/api/v2/push/send',
      body: [
        {
          to: job.token,
          title: 'Devotion Partner',
          channelId: 'partners',
          data: { event_id: job.event_id },
          body: i
            ? 'A little encouragement could mean a lot today.'
            : 'Someone is cheering you on today.',
        },
      ],
    })
    assert.deepEqual(f.outcomes[i], {
      p_event_id: job.event_id,
      p_lease_id: job.lease_id,
      p_result: 'submitted',
      p_ticket: tickets[i],
    })
  }
})

test('provider failures and malformed tickets never become successes', async () => {
  const f = fixture()
  const error = (code) => ({ data: [{ status: 'error', details: { error: code } }] })
  for (const reply of [
    error('DeviceNotRegistered'),
    error('MessageRateExceeded'),
    error('MessageTooBig'),
    new Response(null, { status: 429 }),
    new Response(null, { status: 500 }),
    new Response(null, { status: 400 }),
    new Error('timeout'),
    { data: [{ status: 'ok' }] },
    new Response('invalid JSON'),
  ]) {
    f.queue()
    f.replies.push(reply)
  }
  assert.equal((await f.invoke()).status, 204)
  assert.deepEqual(
    f.outcomes.map((x) => x.p_result),
    ['unregistered', 'retry', 'failed', 'retry', 'retry', 'failed', 'retry', 'retry', 'retry'],
  )
})

test('missing and delayed receipts never trigger a send', async () => {
  const f = fixture()
  const ticket = randomUUID()
  for (const item of [
    null,
    { status: 'ok' },
    { status: 'error', details: { error: 'DeviceNotRegistered' } },
    { status: 'error', details: { error: 'InvalidCredentials' } },
    new Error('timeout'),
  ]) {
    f.queue('alert', ticket)
    f.replies.push(item instanceof Error ? item : { data: item ? { [ticket]: item } : {} })
  }
  assert.equal((await f.invoke()).status, 204)
  assert.equal(f.calls.length, 5)
  assert.deepEqual(
    f.outcomes.map((x) => x.p_result),
    ['pending', 'accepted', 'unregistered', 'failed', 'retry'],
  )
  for (const call of f.calls)
    assert.deepEqual(call, {
      url: 'https://exp.host/--/api/v2/push/getReceipts',
      body: { ids: [ticket] },
    })
})

test('malformed claim stops before transport, failed acknowledgement stops before reclaim', async () => {
  const f = fixture()
  f.queue().event_id = 'invalid'
  assert.equal((await f.invoke()).status, 503)
  assert.equal(f.calls.length, 0)
  f.queue()
  f.queue()
  f.replies.push({ data: [{ status: 'ok', id: randomUUID() }] })
  const result = await f.invoke(undefined, (url, init) => {
    if (url.endsWith('/notification_outcome')) throw new Error('private error')
    return f.transport(url, init)
  })
  assert.equal(result.status, 503)
  assert.equal(await result.text(), '')
  assert.equal(f.calls.length, 1)
  assert.equal(f.jobs.length, 1)
})

test('one invocation has bounded work', async () => {
  const f = fixture()
  for (let i = 0; i < 26; i++) {
    f.queue()
    f.replies.push({ data: [{ status: 'ok', id: randomUUID() }] })
  }
  assert.equal((await f.invoke()).status, 204)
  assert.equal(f.calls.length, 25)
  assert.equal(f.jobs.length, 1)
})
