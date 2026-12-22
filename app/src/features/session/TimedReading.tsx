import { useEffect, useRef, useState } from 'react'
import { AppState, AccessibilityInfo, useWindowDimensions } from 'react-native'
import { Page, Copy, Action, Group, ErrorText } from '../../ui/components'
import { Reading } from '../bible/Reading'
import { read, catalog, editions } from '../bible/scripture'
import { planReading, starter } from '../plans/daily'
import { SessionClock, duration, type Session, type Progress } from './clock'
import { advance } from './api'

function contents(row: Session) {
  const edition = row.translation
  if (edition !== 'WEB' && edition !== 'KJV') return null
  const plan = row.plan_day_id ? starter.days.find((d) => d.id === row.plan_day_id) : undefined
  if (row.plan_day_id && (!plan || plan.passage !== row.passage)) return null
  const guided = plan ? planReading(plan) : null
  const split = row.passage.lastIndexOf(' ')
  const book = catalog.find(
    (item) =>
      item.name === row.passage.slice(0, split) ||
      (item.id === 'PSA' && row.passage.slice(0, split) === 'Psalm'),
  )
  const passage = guided?.range ?? {
    book: book?.id ?? '',
    chapter: Number(row.passage.slice(split + 1)),
  }
  const rows = read(edition, passage)
  return rows ? (
    <Reading edition={edition} passage={passage} rows={rows} plan={guided ?? undefined} />
  ) : null
}

export function Remaining({ seconds }: { seconds: number }) {
  const { fontScale } = useWindowDimensions()
  const m = Math.floor(seconds / 60),
    s = seconds % 60
  return (
    <Copy
      kind="reference"
      label={
        m +
        ' minute' +
        (m === 1 ? '' : 's') +
        ' ' +
        s +
        ' second' +
        (s === 1 ? '' : 's') +
        ' left'
      }
    >
      {fontScale > 1.2 || m > 99 ? m + ' min ' + s + ' sec left' : duration(seconds) + ' left'}
    </Copy>
  )
}

export function TimedReading({
  initial,
  initiallyPaused,
  offline,
  back,
  complete,
  notice,
}: {
  initial: Session
  initiallyPaused: boolean
  offline: boolean
  back: () => void
  complete: (row: Session) => void
  notice: string
}) {
  const [reading, retry] = useState(() => contents(initial))
  const [view, update] = useState<Progress>({
    row: initial,
    seconds: initial.target_s - initial.active_s,
    phase: 'resuming',
  })
  const clock = useRef<SessionClock | null>(null)
  const connected = useRef(!offline)
  useEffect(() => {
    connected.current = !offline
    clock.current?.environment(
      !AppState.currentState || AppState.currentState === 'active',
      !offline,
    )
  }, [offline])
  useEffect(() => {
    if (!reading) return
    let live = true
    const timer = new SessionClock(initial, advance, (next) => {
      if (!live) return
      if (next.phase === 'complete') {
        complete(next.row)
        return
      }
      update((old) =>
        old.phase === next.phase && old.seconds === next.seconds && old.row === next.row
          ? old
          : next,
      )
    })
    clock.current = timer
    if (initiallyPaused) timer.pause()
    function activity(state: string) {
      timer.environment(state === 'active', connected.current)
    }
    const sub = AppState.addEventListener('change', activity)
    activity(AppState.currentState ?? 'active')
    const interval = setInterval(() => timer.pulse(), 250)
    return () => {
      live = false
      clearInterval(interval)
      sub.remove()
      timer.environment(false, connected.current)
      clock.current = null
    }
  }, [initial, reading, complete, initiallyPaused])
  const { phase, seconds } = view
  const counting = phase === 'counting'
  const status =
    phase === 'confirming'
      ? 'Confirming your devotion…'
      : phase === 'uncertain'
        ? 'We’re still waiting for confirmation.'
        : phase === 'resuming'
          ? 'Resuming devotion…'
          : counting
            ? 'Counting'
            : 'Paused'
  useEffect(() => {
    if (reading) AccessibilityInfo.announceForAccessibility(status)
  }, [status, reading])
  const minutes = initial.target_s / 60
  return (
    <Page back={back} backTo={counting ? 'Today, pause devotion' : 'Today'}>
      <Copy
        kind="title"
        label={initial.passage + ', ' + editions[initial.translation as keyof typeof editions]}
      >
        {initial.passage} · {initial.translation}
      </Copy>
      {notice && <Copy>{notice}</Copy>}
      {!reading ? (
        <Group>
          <ErrorText message={'We couldn’t open ' + initial.passage + '.'} />
          <Action onPress={() => retry(contents(initial))}>Try again</Action>
        </Group>
      ) : (
        <>
          <Group>
            <Copy kind="label">{status}</Copy>
            {phase !== 'confirming' && phase !== 'uncertain' && <Remaining seconds={seconds} />}
            <Copy>
              {minutes + (minutes === 1 ? ' minute' : ' minutes') + ' for Scripture and prayer'}
            </Copy>
            {phase === 'offline' && (
              <Copy>Reconnect to continue from your last confirmed time.</Copy>
            )}
            {phase === 'retry' && (
              <ErrorText message="We couldn’t resume your devotion. We’ll continue from your last confirmed time." />
            )}
            {counting && (
              <Action link onPress={() => clock.current?.pause()}>
                Pause
              </Action>
            )}
            {!offline && (phase === 'paused' || phase === 'retry' || phase === 'uncertain') && (
              <Action onPress={() => clock.current?.resume()}>
                {phase === 'paused' ? 'Resume devotion' : 'Try again'}
              </Action>
            )}
          </Group>
          {reading}
          {!initial.plan_day_id && (
            <Group>
              <Copy kind="reference">Pray</Copy>
              <Copy>Take a moment to talk with God about what you’ve read.</Copy>
            </Group>
          )}
        </>
      )}
    </Page>
  )
}
