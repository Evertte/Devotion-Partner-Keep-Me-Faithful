// M4 fixture: the real app components on the M1 host doubles, with a scripted server
// for sessions, streaks, rooms, friend progress and nudges, one virtual clock for the
// session timer and every timed motion, and a controlled calendar date.
// SQL rules, locks and delivery are exercised by the database suites, not here.
const assert = require('node:assert/strict')
const React = require('react')
const { act } = require('react-test-renderer')
const render = require('../m1/render.cjs')
const { setup, runtime, profiles, settings, plan, Launch, Reader, storage, widget, pending } =
  render
const { supabase } = require('../../app/src/data/client.ts')
const { daily } = require('../../app/src/features/plans/daily.ts')
const { localDate } = require('../../app/src/data/calendar.ts')
const { clearWidget } = require('../../app/src/widgets/sync.ts')

let serial = 0
const names = { A: 'Ama', K: 'Kwame', M: 'Mary', N: 'Noah', O: 'Osei', B: 'Ben' }
// 22 December 2026, 09:15 UTC: a Tuesday.
const morning = Date.parse('2026-12-22T09:15:00Z')

/**
 * with: 'pair' (direct partner K) · 'group' (group of A, K and `others` more, no pair) ·
 * 'both' (direct pair with K and a group with M, N…) · 'grouppair' (pair inside a group) ·
 * null (solo).
 */
async function phone(
  t,
  {
    os = 'ios',
    guided = false,
    suppressed = true,
    zone = 'UTC',
    now = morning,
    streak = {},
    others = 3,
    name = names.A,
    motion = false,
    login = true,
    ...options
  } = {},
) {
  const relation = options.with ?? null
  const ui = setup(t, os)
  runtime.reduceMotion = !motion
  // The widget module remembers the last source and a finish for the app run.
  // Each test starts as a fresh launch.
  clearWidget()
  widget.length = 0
  t.mock.timers.enable({ apis: ['Date'], now })
  for (const id of ['A', 'B']) {
    profiles.set(id, {
      user_id: id,
      display_name: id === 'A' ? name : names.B,
      intent: 'partner',
    })
    settings.set(id, {
      user_id: id,
      zone,
      local_time: '06:00',
      minutes: guided ? null : 1,
      plan_id: guided ? plan.id : null,
      suppress_silent: suppressed,
    })
  }
  const crowd = ['M', 'N', 'O', 'P', 'Q'].slice(0, others)
  const member = (user_id) => ({
    id: 'interval-' + user_id,
    user_id,
    group_id: 'group',
    joined_at: '2026-12-01T06:00:00Z',
    left_at: null,
  })
  const db = {
    sessions: [],
    devotion_days: [],
    reflections: [],
    streaks: [
      { user_id: 'A', current_days: 0, consecutive_misses: 0, last_complete: null, ...streak },
      { user_id: 'B', current_days: 9, consecutive_misses: 0, last_complete: null },
    ],
    chats: [],
    groups: [],
    group_members: [],
    pairs: [],
    pair_members: [],
  }
  const direct = () => {
    db.chats.push({ id: 'pair-chat', pair_id: 'pair', group_id: null })
    db.pairs.push({ id: 'pair', group_id: null, started_at: '2026-12-01T06:00:00Z' })
    db.pair_members.push({ pair_id: 'pair', user_id: 'A' }, { pair_id: 'pair', user_id: 'K' })
  }
  const group = (people) => {
    db.chats.push({ id: 'group-chat', pair_id: null, group_id: 'group' })
    db.groups.push({ id: 'group', name: 'Morning', mode: 'manual', admin_id: people[1] })
    db.group_members.push(...people.map(member))
  }
  if (relation === 'pair') direct()
  if (relation === 'group') group(['A', 'K', ...crowd])
  if (relation === 'both') {
    // Listed first, so a reader that took the first room would name the wrong person.
    group(['A', ...crowd])
    direct()
  }
  if (relation === 'grouppair') {
    group(['A', 'K', ...crowd])
    db.chats.push({ id: 'pair-chat', pair_id: 'pair', group_id: null })
    db.pairs.push({ id: 'pair', group_id: 'group', started_at: '2026-12-02T06:00:00Z' })
    db.pair_members.push({ pair_id: 'pair', user_id: 'A' }, { pair_id: 'pair', user_id: 'K' })
  }
  const state = {
    id: 'm4-session-' + ++serial,
    db,
    calls: [],
    reads: [],
    selects: [],
    failures: new Set(),
    gates: new Map(),
    partnerDays: 12,
    nudge: null,
    hold(table) {
      let open
      state.gates.set(table, new Promise((resolve) => (open = resolve)))
      return () => {
        state.gates.delete(table)
        return act(async () => open())
      }
    },
  }
  const source = supabase.from.bind(supabase)
  t.mock.method(supabase, 'from', (table) => {
    if (!Object.hasOwn(db, table)) return source(table)
    state.reads.push(table)
    let result = db[table]
    const ordering = []
    let single = false
    const filter = (test) => {
      result = result.filter(test)
      return query
    }
    const query = {
      select(columns) {
        state.selects.push([table, columns])
        return query
      },
      eq: (k, v) => filter((r) => r[k] === v),
      is: (k, v) => filter((r) => (r[k] ?? null) === v),
      not: (k, _, v) => filter((r) => (r[k] ?? null) !== v),
      gte: (k, v) => filter((r) => r[k] >= v),
      lte: (k, v) => filter((r) => r[k] <= v),
      in: (k, values) => filter((r) => values.includes(r[k])),
      order(k, { ascending = true } = {}) {
        ordering.push([k, ascending])
        result = [...result].sort((a, b) => {
          for (const [key, asc] of ordering) {
            const delta = String(a[key]).localeCompare(String(b[key]))
            if (delta) return asc ? delta : -delta
          }
          return 0
        })
        return query
      },
      range(first, last) {
        result = result.slice(first, last + 1)
        return query
      },
      limit: (count) => query.range(0, count - 1),
      single() {
        single = true
        return query
      },
      maybeSingle: () => query.single(),
      async throwOnError() {
        const data = structuredClone(single ? (result[0] ?? null) : result)
        if (state.gates.has(table)) await state.gates.get(table)
        if (state.failures.has(table)) throw Error('read failed')
        if (single === true && !data && state.strict) throw Error('no row')
        return { data }
      },
    }
    return query
  })
  const rpc = supabase.rpc.bind(supabase)
  t.mock.method(supabase, 'rpc', (name, args) => {
    const id = runtime.session.user.id
    const reply = (work) => ({
      single() {
        return this
      },
      maybeSingle() {
        return this
      },
      async throwOnError() {
        if (state.failures.has(name)) throw Error(name + ' failed')
        return { data: structuredClone(await work()) }
      },
    })
    if (name === 'solo_prompt' || name === 'save_devotion_settings') return rpc(name, args)
    state.calls.push({ name, args, id })
    if (name === 'reflection_status')
      return reply(() => {
        const entry = db.reflections.find(
          (e) => e.author_id === id && e.session_id === args.p_session_id,
        )
        return entry ? { status: 'private', chat_id: null } : null
      })
    if (name === 'save_reflection') {
      db.reflections.push({
        author_id: id,
        chat_id: null,
        id: 'entry',
        body: args.p_body,
        session_id: args.p_session_id,
        created_at: new Date().toISOString(),
        sessions: db.sessions.find((s) => s.id === args.p_session_id),
      })
      return Promise.resolve({ data: true })
    }
    if (name === 'friend_progress')
      return reply(() => ({
        display_name: names[args.p_user_id],
        current_days: state.partnerDays,
        missed_days: ['2026-12-18'],
      }))
    if (name === 'send_nudge') {
      // The app awaits this command directly and reads `error` from the reply.
      if (state.nudge === 'throw') return Promise.reject(Error('network'))
      return Promise.resolve(state.nudge ? { error: { message: state.nudge } } : { data: 'nudge' })
    }
    if (name === 'suppress_silent_suggestion')
      return reply(() => {
        settings.get(id).suppress_silent = true
      })
    if (name === 'start_devotion')
      return reply(() => {
        const reading = guided ? daily(runtime.route.params.date) : null
        if (!db.sessions.some((s) => !s.finished_at))
          db.sessions.push({
            id: state.id,
            user_id: id,
            request_id: args.p_request_id,
            translation: args.p_translation,
            passage: reading?.passage ?? args.p_passage,
            plan_day_id: reading?.id ?? null,
            state: 'paused',
            target_s: guided ? 600 : 60,
            active_s: 0,
            tick_seq: 0,
            finished_at: null,
            last_tick: null,
          })
        if (state.loseStart) throw Error('lost start reply')
        return db.sessions.find((s) => !s.finished_at)
      })
    if (name === 'advance_devotion')
      return reply(() => {
        const row = db.sessions.find((s) => s.id === args.p_session_id && s.user_id === id)
        if (!row) throw Error('session unavailable')
        if (args.p_action === 'finish' && state.dropFinish) throw Error('not received')
        if (!row.finished_at && args.p_tick_seq === row.tick_seq + 1) {
          row.tick_seq++
          row.active_s += args.p_elapsed_s
          row.state = args.p_action === 'pause' ? 'paused' : 'running'
          row.last_tick = row.state === 'running' ? new Date().toISOString() : null
          if (row.active_s >= row.target_s) {
            const day = localDate(zone, Date.now())
            row.finished_at = new Date().toISOString()
            row.state = 'finished'
            const mine = db.streaks.find((s) => s.user_id === id)
            if (mine.last_complete !== day)
              Object.assign(mine, {
                current_days: mine.current_days + 1,
                last_complete: day,
                consecutive_misses: 0,
              })
            db.devotion_days.push({
              user_id: id,
              session_id: row.id,
              local_day: day,
              closed_at: null,
            })
            if (state.loseFinish) throw Error('lost finish reply')
          }
        }
        return row
      })
    throw Error('Unexpected command ' + name)
  })

  // One virtual clock. Timeouts and intervals of 100 ms or more wait for `advance`.
  const clock = { t: 0, wall: now, queue: [], pulses: new Set() }
  const host = {
    setTimeout: globalThis.setTimeout,
    clearTimeout: globalThis.clearTimeout,
    setInterval: globalThis.setInterval,
    clearInterval: globalThis.clearInterval,
  }
  const later = (fn, ms, every) => {
    const item = { fake: true, at: clock.t + ms, every, fn }
    clock.queue.push(item)
    return item
  }
  const drop = (item) => {
    clock.pulses.delete(item)
    const i = clock.queue.indexOf(item)
    if (i >= 0) clock.queue.splice(i, 1)
  }
  t.mock.method(performance, 'now', () => clock.t)
  t.mock.method(globalThis, 'setTimeout', (fn, ms = 0, ...args) =>
    ms >= 100 ? later(() => fn(...args), ms) : host.setTimeout(fn, ms, ...args),
  )
  t.mock.method(globalThis, 'clearTimeout', (item) =>
    item?.fake ? drop(item) : host.clearTimeout(item),
  )
  t.mock.method(globalThis, 'setInterval', (fn, ms, ...args) => {
    if (ms === 250) {
      // The session clock's pulse runs once after every step of virtual time.
      const item = { fake: true, fn }
      clock.pulses.add(item)
      return item
    }
    return ms >= 100 ? later(() => fn(...args), ms, ms) : host.setInterval(fn, ms, ...args)
  })
  t.mock.method(globalThis, 'clearInterval', (item) =>
    item?.fake ? drop(item) : host.clearInterval(item),
  )
  async function advance(seconds) {
    const target = clock.t + Math.round(seconds * 1000)
    for (;;) {
      const next = clock.queue.filter((x) => x.at <= target).sort((a, b) => a.at - b.at)[0]
      if (!next) break
      clock.wall += next.at - clock.t
      clock.t = next.at
      t.mock.timers.setTime(clock.wall)
      if (next.every) next.at += next.every
      else drop(next)
      await act(async () => next.fn())
    }
    clock.wall += target - clock.t
    clock.t = target
    t.mock.timers.setTime(clock.wall)
    await act(async () => clock.pulses.forEach((x) => x.fn()))
  }
  /** Jump the calendar without running the session timer, as when the app was closed. */
  function date(instant) {
    clock.wall = typeof instant === 'number' ? instant : Date.parse(instant)
    t.mock.timers.setTime(clock.wall)
  }

  // Today stays mounted under the reader, as the router keeps it: the widget hook,
  // the reminder and the sign-out listener go on working during a devotion.
  function Stack() {
    return React.createElement(
      React.Fragment,
      null,
      React.createElement(Launch),
      runtime.route ? React.createElement(Reader) : null,
    )
  }
  async function read({ stacked = false } = {}) {
    await ui.tap(guided ? 'Read today’s passage' : 'Choose a passage')
    await ui.mount(stacked ? Stack : Reader)
    await ui.radio(guided ? 0 : 1)
    if (guided) await ui.tap('Open passage')
    else {
      await ui.tap('Choose a book')
      await ui.tap(/^John,/)
      await ui.tap('Choose a chapter')
      await ui.tap(/^1,/)
      await ui.tap('Open chapter')
    }
  }
  const connection = async (online, Component = Reader) => {
    runtime.offline = !online
    await ui.redraw(Component)
  }
  const named = (name) => state.calls.filter((c) => c.name === name)
  /** Today → reader → Start devotion: stops on the welcome. */
  async function welcome() {
    await read()
    await ui.tap(/^Start devotion/)
  }
  const amen = () => ui.tap('Amen, open the Word')
  async function word() {
    await amen()
    await ui.tap('Open the Word')
  }
  /** Welcome → Begin → prayer card (Reduce Motion) or the opening sequence (motion). */
  async function start() {
    await welcome()
    await ui.tap('Begin with prayer')
  }
  async function finish() {
    for (let n = 0; n < (guided ? 40 : 4) && !db.sessions.at(-1)?.finished_at; n++)
      await advance(15)
  }
  const today = () => ui.mount(Launch)
  const headers = () =>
    ui
      .all('text')
      .filter((node) => node.props.accessibilityRole === 'header')
      .map((node) => node.props.accessibilityLabel ?? node.children.join(''))
  await ui.mount()
  if (login) await ui.login('A')
  return {
    ...ui,
    state,
    db,
    clock,
    advance,
    date,
    read,
    connection,
    named,
    welcome,
    start,
    amen,
    word,
    finish,
    today,
    headers,
    Stack,
  }
}

/** Every string anywhere inside a recorded value, for "this must never appear" checks. */
function strings(value, out = []) {
  if (typeof value === 'string') out.push(value)
  else if (value && typeof value === 'object') for (const v of Object.values(value)) strings(v, out)
  return out
}

module.exports = {
  phone,
  strings,
  names,
  morning,
  runtime,
  profiles,
  settings,
  plan,
  Launch,
  Reader,
  storage,
  widget,
  pending,
  daily,
  localDate,
  assert,
}
