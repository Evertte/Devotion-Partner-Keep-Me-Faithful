import { useCallback, useRef, useState } from 'react'
import { Linking, View } from 'react-native'
import { Action, Copy, Choice, Group, Notice, ErrorText } from '../../ui/components'
import type { PartnerStatus } from '../../notifications/partners'
import { client, requestId } from '../session/api'
import { useQuery, allPages } from '../session/useQuery'
import { progress, type Room } from '../groups/rooms'
import { useCommand } from '../groups/forms'
const lines = {
  encouragement: 'I’m cheering you on today.',
  reminder: 'A quiet moment for Scripture and prayer when you’re ready.',
}
export function PartnerPermission({
  status,
  refresh,
}: {
  status: PartnerStatus
  refresh: () => void
}) {
  return status === 'denied' ? (
    <Notice>
      <Copy>Notifications are off. You can still see encouragement here in the app.</Copy>
      <Action link onPress={() => Linking.openSettings().catch(refresh)}>
        Open settings
      </Action>
    </Notice>
  ) : status === 'unavailable' ? (
    <Notice>
      <Copy>Partner notifications aren’t ready on this phone.</Copy>
      <Action link onPress={refresh}>
        Try again
      </Action>
    </Notice>
  ) : null
}
type Props = { id: string; user: string; room: Room; hidden: boolean }
export function Nudge({
  id,
  user,
  room,
  hidden,
  done,
  back,
  lost,
}: Props & { done: () => void; back: () => void; lost: () => void }) {
  const c = useCommand(id)
  const [kind, select] = useState<keyof typeof lines>()
  const request = useRef('')
  const { data, failed, retry } = useQuery(
    useCallback(() => progress(room.id, user), [room.id, user]),
    hidden,
  )
  if (failed)
    return (
      <Group>
        <Copy>We couldn’t load progress.</Copy>
        <Action onPress={retry}>Try again</Action>
      </Group>
    )
  if (!data) return <Copy>Checking progress…</Copy>
  const locked = !!c.busy || c.error === 'We couldn’t confirm that change.'
  function choose(value: keyof typeof lines) {
    if (!locked) {
      request.current = ''
      c.fail('')
      select(value)
    }
  }
  function send() {
    if (!kind) return c.fail('Choose encouragement or a reminder.')
    void c.run(
      'Sending…',
      async () => {
        request.current ||= await requestId()
        const { error } = await client().rpc('send_nudge', {
          p_chat_id: room.id,
          p_request_id: request.current,
          p_kind: kind,
          p_recipient_id: user,
        })
        if (error?.message === 'Room unavailable') return 'ended'
        if (error?.message === 'Rate limited') return 'limit'
        if (error) throw error
        return 'sent'
      },
      (result) => {
        if (result === 'ended') lost()
        else if (result === 'limit') c.fail('Please wait before trying again.')
        else done()
      },
      'We couldn’t send your nudge.',
    )
  }
  return (
    <>
      <Group>
        <Copy kind="reference">To {data.display_name}</Copy>
        <Copy>{room.label}</Copy>
        <Copy>Only {data.display_name} receives this nudge.</Copy>
      </Group>
      <View accessibilityRole="radiogroup" accessibilityLabel="Send a nudge">
        <Group>
          <Choice
            title="Encouragement"
            selected={kind === 'encouragement'}
            detail={lines.encouragement}
            onPress={() => choose('encouragement')}
          />
          <Choice
            title="Reminder"
            selected={kind === 'reminder'}
            detail={lines.reminder}
            onPress={() => choose('reminder')}
          />
        </Group>
      </View>
      <ErrorText message={c.error} />
      <Action busy={!!c.busy} onPress={send}>
        {c.busy || (c.error ? 'Try again' : 'Send to ' + data.display_name)}
      </Action>
      <Action link disabled={!!c.busy} onPress={back}>
        Cancel
      </Action>
    </>
  )
}
export function Incoming({
  id,
  user,
  room,
  hidden,
  name,
  match,
}: Props & { name: string; match?: Room }) {
  const other = match?.users.includes(user) ? match.id : undefined
  const { data, failed, retry } = useQuery(
    useCallback(
      () =>
        allPages(
          async (a, b) =>
            (
              await client()
                .from('nudges')
                .select('id,kind,chat_id')
                .eq('recipient_id', id)
                .eq('sender_id', user)
                .in('chat_id', other ? [room.id, other] : [room.id])
                .order('created_at', { ascending: false })
                .order('id')
                .range(a, b)
                .throwOnError()
            ).data,
        ),
      [room, user, id, other],
    ),
    hidden,
  )
  if (failed)
    return (
      <Group>
        <Copy>We couldn’t load encouragement.</Copy>
        <Action onPress={retry}>Try again</Action>
      </Group>
    )
  if (!data) return <Copy>Checking encouragement…</Copy>
  if (!data.length) return null
  return (
    <Group>
      <Copy kind="reference">Encouragement</Copy>
      {data.map((row) => (
        <Notice key={row.id} live={false}>
          <Copy kind="label">
            From {name} · {row.chat_id === room.id ? room.label : match?.label}
          </Copy>
          <Copy>{row.kind === 'encouragement' ? lines.encouragement : lines.reminder}</Copy>
        </Notice>
      ))}
    </Group>
  )
}
