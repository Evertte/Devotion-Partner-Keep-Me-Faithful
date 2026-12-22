import { useCallback, useState, useEffect, useRef } from 'react'
import { AccessibilityInfo, BackHandler } from 'react-native'
import { Action, Copy, Page, Group, Field, ErrorText, Notice } from '../../ui/components'
import { localDate } from '../../data/calendar'
import { client, identity } from '../session/api'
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
  const [text, change] = useState('')
  const [busy, saving] = useState(false)
  const [error, fail] = useState('')
  const [saved, open] = useState('')
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])
  const already = useCallback(
    async () =>
      !!(
        await client()
          .from('reflections')
          .select('id')
          .eq('author_id', id)
          .eq('session_id', row.id)
          .maybeSingle()
          .throwOnError()
      ).data,
    [id, row.id],
  )
  const status = useQuery(
    useCallback(async () => {
      const [summary, day, existing] = await Promise.all([
        streak(id),
        client()
          .from('devotion_days')
          .select('session_id')
          .eq('user_id', id)
          .eq('local_day', date)
          .single()
          .throwOnError(),
        already(),
      ])
      return { count: summary.current_days, repeat: day.data.session_id !== row.id, existing }
    }, [id, date, row.id, already]),
    offline,
  )
  const invalid = 'Write a reflection or choose Skip.'
  const duplicate = 'Already in your journal.'
  const unknown = 'We couldn’t confirm the save. Your devotion still counts.'
  const rejected = 'We couldn’t save your reflection. Your devotion still counts.'
  async function save() {
    if (busy) return
    if (!text.trim()) return fail(invalid)
    if (offline) return fail(rejected)
    saving(true)
    try {
      if (await already()) {
        open(duplicate)
        return
      }
      await identity(id)
      if (!alive.current) return
      const { data, error } = await client().rpc('save_reflection', {
        p_body: text,
        p_session_id: row.id,
      })
      if (error) fail(error.code ? rejected : unknown)
      else open(data ? 'Saved to your journal.' : duplicate)
    } catch {
      fail(unknown)
    } finally {
      saving(false)
    }
  }
  const { data } = status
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
      {data?.existing ? (
        <Group>
          <Copy>{duplicate}</Copy>
          <Action onPress={() => open(duplicate)}>My journal</Action>
        </Group>
      ) : (
        <Group>
          <Copy>My journal · Only you can read this.</Copy>
          <Field
            label="Reflection (optional)"
            accessibilityHint={error || 'My journal · Only you can read this.'}
            multiline
            numberOfLines={4}
            editable={!busy}
            value={text}
            error={error === invalid ? error : undefined}
            onChangeText={(value) => {
              change(value)
              if (error === invalid) fail('')
            }}
          />
          {error !== invalid && <ErrorText message={error} />}
          <Action busy={busy} onPress={save}>
            {busy
              ? 'Saving to your journal…'
              : error && error !== invalid
                ? 'Try again'
                : 'Save to journal'}
          </Action>
          <Action link disabled={busy} onPress={back}>
            {error === unknown ? 'Back to Today' : 'Skip'}
          </Action>
        </Group>
      )}
    </Page>
  )
}
