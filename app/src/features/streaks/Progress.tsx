import { useCallback } from 'react'
import { useRouter } from 'expo-router'
import { Action, Copy, Group, Notice } from '../../ui/components'
import { client, outstanding } from '../session/api'
import { allPages, useQuery } from '../session/useQuery'
import { duration } from '../session/clock'

export function calendarDate(day: string) {
  return new Date(day + 'T12:00:00Z').toLocaleDateString(undefined, {
    dateStyle: 'long',
    timeZone: 'UTC',
  })
}
export function dayCount(n: number) {
  return n === 1 ? '1 day' : n + ' days'
}
export async function streak(id: string) {
  return (await client().from('streaks').select('*').eq('user_id', id).single().throwOnError())
    .data
}
type Props = { id: string; date: string; offline: boolean }
export function Progress({ id, date, offline }: Props) {
  const router = useRouter()
  const status = useQuery(
    useCallback(() => streak(id), [id]),
    offline,
    date,
  )
  const attempt = useQuery(
    useCallback(() => outstanding(id), [id]),
    offline,
    date,
  )
  const data = status.data
  const active = attempt.data?.row
  const pending = attempt.data?.pending
  return (
    <>
      <Notice>
        <Copy kind="label">Your streak</Copy>
        {data && (
          <>
            <Copy kind="reference">{dayCount(data.current_days)}</Copy>
            <Copy tone="quiet">
              {data.last_complete === date
                ? '✓ Today’s devotion is complete.'
                : data.consecutive_misses
                  ? 'Welcome back. There’s time to begin again today.'
                  : data.current_days
                    ? 'Today’s devotion is open.'
                    : 'Begin with a moment of Scripture and prayer.'}
            </Copy>
          </>
        )}
        {offline ? (
          <Copy>Reconnect to check your streak.</Copy>
        ) : status.failed ? (
          <>
            <Copy>We couldn’t load your streak.</Copy>
            <Action link label="Try again, check streak" onPress={status.retry}>
              Try again
            </Action>
          </>
        ) : (
          !data && <Copy>Checking your streak…</Copy>
        )}
      </Notice>
      {active ? (
        <Group>
          <Copy kind="label">
            {pending
              ? 'We’re still waiting for confirmation.'
              : 'Paused · ' + duration(active.target_s - active.active_s) + ' left'}
          </Copy>
          <Copy>
            {active.passage} · {active.translation}
          </Copy>
          {offline ? (
            <Copy>Reconnect to resume your devotion.</Copy>
          ) : (
            <Action
              onPress={() =>
                router.push({ pathname: '/reader', params: { from: 'Today', resume: 'yes' } })
              }
            >
              {pending ? 'Try again' : 'Resume devotion'}
            </Action>
          )}
        </Group>
      ) : (
        !offline &&
        (attempt.failed ? (
          <Group>
            <Copy>We couldn’t check your devotion.</Copy>
            <Action link label="Try again, check devotion" onPress={attempt.retry}>
              Try again
            </Action>
          </Group>
        ) : (
          <Copy>
            {attempt.data ? 'Open a passage to start your timer.' : 'Checking your devotion…'}
          </Copy>
        ))
      )}
    </>
  )
}
export function MissedDays({ id, date, offline }: Props) {
  const load = useCallback(
    () =>
      allPages(
        async (first, last) =>
          (
            await client()
              .from('devotion_days')
              .select('local_day')
              .eq('user_id', id)
              .is('session_id', null)
              .not('closed_at', 'is', null)
              .order('local_day', { ascending: false })
              .range(first, last)
              .throwOnError()
          ).data,
      ),
    [id],
  )
  const { data, failed, retry } = useQuery(load, offline, date)
  return (
    <Group>
      <Copy kind="reference">Missed days</Copy>
      {offline ? (
        <Copy>Reconnect to check missed days.</Copy>
      ) : failed ? (
        <>
          <Copy>We couldn’t load missed days.</Copy>
          <Action link label="Try again, check missed days" onPress={retry}>
            Try again
          </Action>
        </>
      ) : !data ? (
        <Copy>Checking missed days…</Copy>
      ) : data.length === 0 ? (
        <Copy>No missed days.</Copy>
      ) : (
        data.map((day) => <Copy key={day.local_day}>{calendarDate(day.local_day)}</Copy>)
      )}
    </Group>
  )
}
