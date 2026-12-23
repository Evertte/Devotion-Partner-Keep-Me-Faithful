import { futureDates, localDate } from '../data/calendar'
import { read, type Edition } from '../features/bible/scripture'
import { daily, starter } from '../features/plans/daily'
import { EMPTY, copy, type Entry, type WidgetProps } from './props'

/** Only what the widget needs. No name, partner, reflection or missed-day field is accepted. */
export type WidgetSource = {
  settings: { plan_id: string | null; zone: string } | null
  /** The user's own streak row, when it has loaded. */
  streak?: { current_days: number; last_complete: string | null } | null
  /** True when today's devotion was confirmed finished and the row above may be older. */
  complete?: boolean
  edition?: Edition
}
const limit = 120
/** The widget shows the first verse in at most 120 characters, cut at a word. */
export function shorten(text: string, max = limit) {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  const cut = clean.slice(0, max - 1)
  const space = cut.lastIndexOf(' ')
  return (space > max / 2 ? cut.slice(0, space) : cut).replace(/[\s,;:.—–-]+$/, '') + '…'
}
/** "Tue, Dec 22" for a saved-zone date such as 2026-12-22. */
export function dateLabel(date: string) {
  return new Date(date + 'T12:00:00Z').toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
}
function entry(
  { settings, edition = 'WEB' }: WidgetSource,
  date: string,
  complete: boolean,
  days: number,
): WidgetProps {
  if (!settings) return EMPTY
  const count = days > 0 ? (days === 1 ? '1 day' : days + ' days') : ''
  const shared = { date: dateLabel(date), count }
  const plan = settings.plan_id === starter.id ? daily(date) : null
  if (!plan)
    return {
      ...shared,
      state: 'manual',
      title: copy.ready,
      reference: '',
      verse: '',
      message: copy.choose,
      prayer: copy.prayer,
    }
  const first = complete ? read(edition, { ...plan.range, last: plan.range.first }) : null
  const verse = first?.[0] ? shorten(first[0].text) : ''
  return {
    ...shared,
    state: complete ? 'word' : 'ready',
    title: complete ? copy.word : copy.ready,
    reference: plan.passage,
    verse,
    message: '',
    prayer: plan.prayer_points[0] ?? copy.prayer,
  }
}
/**
 * What the widget shows now, and what it turns to at the next local midnight in the
 * saved zone. Pure: the same input always gives the same entries.
 */
export function widgetProps(source: WidgetSource, now = Date.now()) {
  const zone = source.settings?.zone
  if (!zone) return { today: EMPTY, next: null }
  const date = localDate(zone, now)
  const row = source.streak
  const recorded = row?.last_complete === date
  const complete = !!source.complete || recorded
  // A confirmed finish the row has not caught up with yet counts as one more day.
  const days = row ? row.current_days + (complete && !recorded ? 1 : 0) : 0
  const at = futureDates(zone, '00:00', now, 1)[0]
  const tomorrow = localDate(zone, at)
  return {
    today: entry(source, date, complete, days),
    // Tomorrow's count is only known to stand when today is finished.
    next: { at, props: entry(source, tomorrow, false, complete ? days : 0) },
  }
}

type Layouts = { apply(entries: Entry[]): void }
let layouts: Layouts | null | undefined
// Expo Go, web and tests have no widget module. Loading or calling it must never throw.
function send(entries: Entry[]) {
  try {
    if (layouts === undefined) {
      layouts = null
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      layouts = require('./layouts') as Layouts
    }
    layouts?.apply(entries)
    return !!layouts
  } catch {
    layouts = null
    return false
  }
}
let last: WidgetSource | null = null
let finished = ''
/** Call on launch, on return to the foreground, on a new local day and after settings change. */
export function syncWidget(source: WidgetSource, now = Date.now()) {
  last = source
  const zone = source.settings?.zone
  // A finish confirmed in this session stands for the rest of that local day.
  const complete = source.complete || (!!zone && finished === localDate(zone, now))
  const { today, next } = widgetProps({ ...source, complete }, now)
  const entries = [{ date: new Date(now), props: today }]
  if (next) entries.push({ date: new Date(next.at), props: next.props })
  return send(entries)
}
/**
 * Call when a devotion is confirmed finished, with the server's finish time.
 * The widget turns to "Today’s Word" only when that finish falls on today's
 * local date in the saved zone. A finish recovered on a later day changes nothing.
 */
export function showFinishedDevotionOnWidget(finishedAt: string | number, now = Date.now()) {
  const zone = last?.settings?.zone
  if (!last || !zone || !finishedToday(zone, finishedAt, now)) return false
  finished = localDate(zone, now)
  return syncWidget(last, now)
}
/** True only when the finish time falls on the current local date in the saved zone. */
export function finishedToday(zone: string, finishedAt: string | number, now = Date.now()) {
  const at = typeof finishedAt === 'number' ? finishedAt : Date.parse(finishedAt)
  return Number.isFinite(at) && localDate(zone, at) === localDate(zone, now)
}
/** Call on sign-out, so one person's count or verse never remains for the next. */
export function clearWidget() {
  last = null
  finished = ''
  return send([{ date: new Date(), props: EMPTY }])
}
