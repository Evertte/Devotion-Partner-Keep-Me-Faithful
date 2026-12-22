import { timingSafeEqual } from 'node:crypto'

type Environment = (name: string) => string | undefined
type Transport = (url: string, init: RequestInit) => Promise<Response>
type Claim = {
  event_id: string
  lease_id: string
  token: string
  kind: 'nudge' | 'alert'
  ticket: string | null
}
type Outcome =
  | { p_result: 'submitted'; p_ticket: string }
  | { p_result: 'retry' | 'rejected_retry' | 'pending' | 'accepted' | 'failed' | 'unregistered' }

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function allowed(request: Request, env: Environment) {
  const expected = env('NOTIFICATION_SCHEDULER_SECRET')
  const received = request.headers.get('x-notification-schedule')
  if (!expected || expected.trim().length < 32 || !received) return false
  const encoder = new TextEncoder()
  const a = encoder.encode(expected)
  const b = encoder.encode(received)
  return a.length === b.length && timingSafeEqual(a, b)
}

function options(body: unknown, headers: Record<string, string>): RequestInit {
  return {
    method: 'POST',
    redirect: 'error',
    signal: AbortSignal.timeout(8000),
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...headers },
    body: JSON.stringify(body),
  }
}

function database(env: Environment, transport: Transport) {
  const url = new URL(env('SUPABASE_URL') ?? '')
  if (
    url.protocol !== 'https:' ||
    url.host !== url.hostname ||
    !/^[a-z0-9-]+\.supabase\.co$/.test(url.hostname) ||
    url.href !== url.origin + '/'
  ) {
    throw new Error('Invalid project origin')
  }
  const keys: unknown = JSON.parse(env('SUPABASE_SECRET_KEYS') ?? '{}')
  if (!record(keys) || typeof keys.default !== 'string' || !keys.default.trim()) {
    throw new Error('Missing service configuration')
  }
  const apikey = keys.default
  return async (name: 'claim_notification' | 'notification_outcome', body: unknown) => {
    const response = await transport(url.origin + '/rest/v1/rpc/' + name, options(body, { apikey }))
    if (!response.ok) throw new Error('Queue unavailable')
    return (await response.json()) as unknown
  }
}

const uuid = /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i

function claim(rows: unknown): Claim | undefined {
  if (!Array.isArray(rows) || rows.length > 1) throw new Error('Invalid claim result')
  if (rows.length === 0) return
  const row: unknown = rows[0]
  if (
    !record(row) ||
    typeof row.event_id !== 'string' ||
    !uuid.test(row.event_id) ||
    typeof row.lease_id !== 'string' ||
    !uuid.test(row.lease_id) ||
    typeof row.token !== 'string' ||
    !row.token.trim() ||
    (row.kind !== 'nudge' && row.kind !== 'alert') ||
    (row.ticket !== null && (typeof row.ticket !== 'string' || !row.ticket.trim()))
  ) {
    throw new Error('Invalid claim')
  }
  return row as Claim
}

// Only the routing token and opaque event ID come from the claim. Neither
// request contents nor any social data are copied into the notification.
async function deliver(job: Claim, transport: Transport, access?: string): Promise<Outcome> {
  const retry = { p_result: 'retry' } as const
  const failed = { p_result: 'failed' } as const
  const receipt = job.ticket !== null
  const payload = receipt
    ? { ids: [job.ticket] }
    : [
        {
          to: job.token,
          title: 'Devotion Partner',
          body:
            job.kind === 'alert'
              ? 'A little encouragement could mean a lot today.'
              : 'Someone is cheering you on today.',
          channelId: 'partners',
          data: { event_id: job.event_id },
        },
      ]
  try {
    const url = 'https://exp.host/--/api/v2/push/' + (receipt ? 'getReceipts' : 'send')
    const response = await transport(
      url,
      options(payload, access ? { Authorization: 'Bearer ' + access } : {}),
    )
    if (!response.ok) {
      return response.status === 408 || response.status === 429 || response.status >= 500
        ? retry
        : failed
    }
    const reply: unknown = await response.json()
    if (!record(reply)) return retry
    let item: unknown
    if (job.ticket !== null) {
      if (!record(reply.data)) return retry
      // A missing key means the receipt is delayed. Keep the original ticket.
      if (!Object.hasOwn(reply.data, job.ticket)) return { p_result: 'pending' }
      item = reply.data[job.ticket]
    } else {
      if (!Array.isArray(reply.data) || reply.data.length !== 1) return retry
      item = reply.data[0]
    }
    if (!record(item)) return retry
    if (item.status === 'ok') {
      if (receipt) return { p_result: 'accepted' }
      if (typeof item.id !== 'string' || !item.id.trim()) return retry
      return { p_result: 'submitted', p_ticket: item.id }
    }
    if (item.status !== 'error') return retry
    const error = record(item.details) ? item.details.error : undefined
    if (error === 'DeviceNotRegistered') return { p_result: 'unregistered' }
    if (error === 'MessageRateExceeded') return receipt ? { p_result: 'rejected_retry' } : retry
    return failed
  } catch {
    return retry
  }
}

// Each claim is fresh and acted on immediately. A failed acknowledgement
// leaves the job to the lease recovery path. Never re-send within the handler.
export async function run(
  request: Request,
  env: Environment,
  transport: Transport,
): Promise<Response> {
  if (request.method !== 'POST') return new Response(null, { status: 405 })
  try {
    if (!allowed(request, env)) return new Response(null, { status: 401 })
    const rpc = database(env, transport)
    const deadline = Date.now() + 30000
    for (let i = 0; i < 25 && Date.now() < deadline; i++) {
      const job = claim(await rpc('claim_notification', {}))
      if (!job) break
      const outcome = await deliver(job, transport, env('EXPO_ACCESS_TOKEN'))
      const applied = await rpc('notification_outcome', {
        p_event_id: job.event_id,
        p_lease_id: job.lease_id,
        ...outcome,
      })
      // False means the binding, authorization or lease has since expired.
      if (typeof applied !== 'boolean') throw new Error('Invalid acknowledgement')
    }
    return new Response(null, { status: 204 })
  } catch {
    // No provider or database details, tokens, payloads or exception logging.
    return new Response(null, { status: 503 })
  }
}
