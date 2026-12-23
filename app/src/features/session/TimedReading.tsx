import { useEffect, useRef, useState } from 'react'
import { AppState, AccessibilityInfo, View, useWindowDimensions } from 'react-native'
import { Page, Copy, Action, Group, ErrorText } from '../../ui/components'
import { Reading } from '../bible/Reading'
import { read, catalog, editions } from '../bible/scripture'
import { planReading, starter } from '../plans/daily'
import { SessionClock, type Session, type Progress } from './clock'
import { advance } from './api'
import { space } from '../../ui/theme'
import { copy, quote, timeLeft } from '../journey/logic'
import { Meditate, PrayerZone, WordMessage } from '../journey/Prayer'

// Kept for this app run only: which sessions have played the prayer opening and
// which have reached the Word, so a resume returns to the right place.
const introduced = new Set<string>()
const opened = new Set<string>()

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
  // The day's prayer points lead the prayer zone and its question follows the passage.
  return rows
    ? {
        text: <Reading edition={edition} passage={passage} rows={rows} />,
        points: guided?.prayer_points ?? [copy.manualPrayer],
        question: guided?.prompt ?? copy.manualMeditate,
        line: rows[0] ? quote(rows[0].text) : undefined,
      }
    : null
}

export function Remaining({ seconds }: { seconds: number }) {
  const { fontScale } = useWindowDimensions()
  const left = timeLeft(seconds, fontScale > 1.2)
  return (
    <Copy kind="reference" label={left.label}>
      {left.text}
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
  fresh = false,
}: {
  initial: Session
  initiallyPaused: boolean
  fresh?: boolean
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
  const [stage, setStage] = useState<'prayer' | 'message' | 'word'>(() =>
    opened.has(initial.id) ? 'word' : 'prayer',
  )
  const [sequence, play] = useState(() => fresh && !introduced.has(initial.id))
  useEffect(() => {
    introduced.add(initial.id)
  }, [initial.id])
  const { fontScale } = useWindowDimensions()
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
  const backTo = counting ? 'Today, pause devotion' : 'Today'
  const title = initial.passage + ' · ' + initial.translation
  const titleLabel =
    initial.passage + ', ' + editions[initial.translation as keyof typeof editions]
  const waiting = phase === 'confirming' || phase === 'uncertain'
  const left = timeLeft(seconds, fontScale > 1.2)
  const pause = counting && (
    <Action link onPress={() => clock.current?.pause()}>
      Pause
    </Action>
  )
  const recover = (
    <>
      {phase === 'offline' && <Copy>Reconnect to continue from your last confirmed time.</Copy>}
      {phase === 'retry' && (
        <ErrorText message="We couldn’t resume your devotion. We’ll continue from your last confirmed time." />
      )}
      {!offline && (phase === 'paused' || phase === 'retry' || phase === 'uncertain') && (
        <Action onPress={() => clock.current?.resume()}>
          {phase === 'paused' ? 'Resume devotion' : 'Try again'}
        </Action>
      )}
    </>
  )
  // The same timer facts as the reader, on one line, for the prayer zone and the message.
  const timer = (
    <Group>
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          columnGap: space.md,
        }}
      >
        <Copy kind="label" label={waiting ? status : left.label + ', ' + status}>
          {waiting ? status : left.text + ' · ' + status}
        </Copy>
        {pause}
      </View>
      {notice && stage === 'prayer' && <Copy>{notice}</Copy>}
      {recover}
    </Group>
  )
  if (reading && stage === 'prayer')
    return (
      <PrayerZone
        user={initial.user_id}
        points={reading.points}
        timer={timer}
        sequence={sequence}
        counting={counting}
        back={back}
        backTo={backTo}
        amen={() => {
          play(false)
          setStage(opened.has(initial.id) ? 'word' : 'message')
        }}
      />
    )
  if (reading && stage === 'message')
    return (
      <WordMessage
        title={title}
        label={titleLabel}
        timer={timer}
        counting={counting}
        back={back}
        backTo={backTo}
        open={() => {
          opened.add(initial.id)
          setStage('word')
        }}
      />
    )
  return (
    <Page back={back} backTo={backTo}>
      <Copy kind="title" label={titleLabel}>
        {title}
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
            {pause}
            {!offline && (phase === 'paused' || phase === 'retry' || phase === 'uncertain') && (
              <Action onPress={() => clock.current?.resume()}>
                {phase === 'paused' ? 'Resume devotion' : 'Try again'}
              </Action>
            )}
          </Group>
          {reading.text}
          <Meditate
            line={reading.line}
            question={reading.question}
            pray={() => setStage('prayer')}
          />
        </>
      )}
    </Page>
  )
}
