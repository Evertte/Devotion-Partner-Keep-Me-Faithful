import { useCallback, useState, useEffect, useRef } from 'react'
import { AccessibilityInfo, BackHandler } from 'react-native'
import { Action, Copy, Page, Group, Notice } from '../../ui/components'
import { localDate } from '../../data/calendar'
import { client } from '../session/api'
import { Reflection } from '../chat/Reflection'
import { Conversation } from '../chat/Chat'
import type { Room } from '../groups/rooms'
import type { Session } from '../session/clock'
import { allPages, useQuery } from '../session/useQuery'
import { calendarDate, dayCount, streak } from '../streaks/Progress'

type Shared = { zone: string; offline: boolean; back: () => void }
export function Journal({
  id,
  zone,
  offline,
  back,
  saved,
}: Shared & { id: string; saved?: string }) {
  const announced = useRef<string | undefined>(undefined)
  useEffect(() => {
    if (saved && announced.current !== saved) {
      announced.current = saved
      AccessibilityInfo.announceForAccessibility(saved)
    }
  }, [saved])
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      back()
      return true
    })
    return () => sub.remove()
  }, [back])
  const load = useCallback(
    () =>
      allPages(
        async (first, last) =>
          (
            await client()
              .from('reflections')
              .select('id,body,created_at,sessions(passage,translation)')
              .eq('author_id', id)
              .is('chat_id', null)
              .order('created_at', { ascending: false })
              .order('id')
              .range(first, last)
              .throwOnError()
          ).data,
      ),
    [id],
  )
  const { data, failed, retry } = useQuery(load, offline)
  return (
    <Page title="My journal" back={back} backTo="Today">
      <Copy>Only you can read this.</Copy>
      {saved && (
        <Notice live={false}>
          <Copy>{saved}</Copy>
        </Notice>
      )}
      {offline || failed ? (
        <Group>
          <Copy>
            {offline ? 'Reconnect to open your journal.' : 'We couldn’t open your journal.'}
          </Copy>
          <Action onPress={retry}>Try again</Action>
        </Group>
      ) : !data ? (
        <Copy>Opening your journal…</Copy>
      ) : data.length === 0 ? (
        <Copy>After a devotion, you can save a reflection here.</Copy>
      ) : (
        data.map((entry) => (
          <Group key={entry.id}>
            <Copy kind="detail" heading>
              {calendarDate(localDate(zone, Date.parse(entry.created_at)))}
            </Copy>
            <Copy kind="label" heading>
              {entry.sessions.passage} · {entry.sessions.translation}
            </Copy>
            <Copy>{entry.body}</Copy>
          </Group>
        ))
      )}
    </Page>
  )
}

export function Completion({ row, zone, offline, back }: Shared & { row: Session }) {
  const id = row.user_id
  const date = localDate(zone, Date.parse(row.finished_at!))
  const [saved, open] = useState('')
  const [chat, enter] = useState<{ room: Room; notice?: string }>()
  const [ended, lost] = useState(false)
  const status = useQuery(
    useCallback(async () => {
      const [summary, day] = await Promise.all([
        streak(id),
        client()
          .from('devotion_days')
          .select('session_id')
          .eq('user_id', id)
          .eq('local_day', date)
          .single()
          .throwOnError(),
      ])
      return { count: summary.current_days, repeat: day.data.session_id !== row.id }
    }, [id, date, row.id]),
    offline,
  )
  const { data } = status
  if (chat)
    return (
      <Conversation
        room={chat.room}
        id={id}
        notice={chat.notice}
        offline={offline}
        back={back}
        lost={() => {
          enter(undefined)
          lost(true)
        }}
      />
    )
  if (saved) return <Journal {...{ id, zone, offline, back, saved }} />
  return (
    <Page title="Devotion complete" back={back} backTo="Today">
      <Group>
        <Copy>
          {calendarDate(date)} · {zone}
        </Copy>
        <Copy kind="reference">
          {row.passage} · {row.translation}
        </Copy>
      </Group>
      <Notice>
        <Copy kind="label">Your streak</Copy>
        {data ? (
          <>
            <Copy kind="reference">{dayCount(data.count)}</Copy>
            {data.repeat ? (
              <Copy>This day already counts toward your streak.</Copy>
            ) : (
              data.count === 7 && (
                <Copy>Seven days of Scripture and prayer. Take a moment to give thanks.</Copy>
              )
            )}
          </>
        ) : offline ? (
          <Copy>Reconnect to check your streak.</Copy>
        ) : status.failed ? (
          <>
            <Copy>We couldn’t load your streak.</Copy>
            <Action link label="Try again, check streak" onPress={status.retry}>
              Try again
            </Action>
          </>
        ) : (
          <Copy>Checking your streak…</Copy>
        )}
      </Notice>
      {ended ? (
        <Group>
          <Copy>Already posted.</Copy>
          <Notice>
            <Copy>This space is no longer available.</Copy>
          </Notice>
          <Action link onPress={back}>
            Back to Today
          </Action>
        </Group>
      ) : (
        <Reflection
          key={id + row.id}
          id={id}
          session={row.id}
          offline={offline}
          back={back}
          journal={open}
          conversation={(room, notice) => enter({ room, notice })}
        />
      )}
    </Page>
  )
}
