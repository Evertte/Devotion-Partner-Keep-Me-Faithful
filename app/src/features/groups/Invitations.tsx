import { useState, useEffect, useRef } from 'react'
import { Share, Text } from 'react-native'
import { Action, Copy, Field, Group, ErrorText } from '../../ui/components'
import { usePalette, type } from '../../ui/theme'
import { client, requestId } from '../session/api'
import { Method, Days, daysError, useCommand, Submit } from './forms'
import { daysFrom, tokenFor } from './links'
import type { GroupRow } from './rooms'
type Open = (id: string, message: string) => void
export function Invite({ id, group, done }: { id: string; group?: GroupRow; done: () => void }) {
  const c = useCommand(id),
    palette = usePalette()
  const [item, ready] = useState<{ token: string; expires_at: string }>()
  const expiry = item ? new Date(item.expires_at).toLocaleString() : ''
  const intro = group
    ? 'Join ' +
      group.name +
      ' in Devotion Partner. We each make time for Scripture and prayer every day. We’re here to encourage one another. This invitation expires on '
    : 'Let’s each read the Bible and pray every day. We can encourage each other along the way. This invitation is for one friend and expires on '
  if (item)
    return (
      <Group>
        <Copy kind="reference">Invitation ready</Copy>
        <Copy>Expires {expiry}</Copy>
        {group && (
          <>
            <Copy kind="label">Group code</Copy>
            <Text selectable style={[type.body, { color: palette.ink }]}>
              {item.token}
            </Text>
          </>
        )}
        <ErrorText message={c.error} />
        <Action
          onPress={() => {
            c.fail('')
            void Share.share({
              message: intro + expiry + '.\ndevotionpartner://invite/' + item.token,
            }).catch(() => c.fail('We couldn’t open sharing.'))
          }}
        >
          Share link
        </Action>
        <Action link onPress={done}>
          Done
        </Action>
      </Group>
    )
  return (
    <Group>
      <Copy>
        {group
          ? 'Anyone with this invitation can join while it’s active. Share it with people you trust.'
          : 'You’ll each see the other’s streak and missed days. Your journals stay private.'}
      </Copy>
      {!group && <Copy>One friend can accept this link.</Copy>}
      <Copy>Valid for seven days.</Copy>
      {c.error === 'We couldn’t confirm that change.' && (
        <Copy>We can’t show that invitation again.</Copy>
      )}
      <Submit
        command={c}
        submit={() =>
          c.run(
            'Creating invitation…',
            async () =>
              (
                await client()
                  .rpc('issue_invite', { p_group_id: group?.id })
                  .single()
                  .throwOnError()
              ).data,
            ready,
            'We couldn’t create an invitation.',
          )
        }
      >
        Create invitation
      </Submit>
    </Group>
  )
}
export function Create({ id, join, open }: { id: string; join: () => void; open: Open }) {
  const [name, setName] = useState(''),
    [mode, select] = useState(''),
    [value, change] = useState('')
  const c = useCommand(id),
    nonce = useRef('')
  const locked = !!c.busy || c.error === 'We couldn’t confirm that change.'
  function submit() {
    const days = daysFrom(value)
    if (!name.trim()) return c.fail('Enter a group name.')
    if (!mode) return c.fail('Choose how partners are matched.')
    if (days === null) return c.fail(daysError)
    void c.run(
      'Creating group…',
      async () => {
        nonce.current ||= await requestId()
        return (
          await client()
            .rpc('create_group', {
              p_request_id: nonce.current,
              p_name: name.trim(),
              p_mode: mode,
              p_days: days,
            })
            .throwOnError()
        ).data
      },
      (group) => open(group, 'Group created.'),
      'We couldn’t create your group.',
    )
  }
  return (
    <>
      <Action link disabled={locked} onPress={join}>
        Join with a code
      </Action>
      <Copy kind="reference">Create a group</Copy>
      <Copy>You’ll be the admin. Members can see each other’s streaks and missed days.</Copy>
      <Field label="Group name" value={name} editable={!locked} onChangeText={setName} />
      <Copy kind="label">Partners</Copy>
      <Method mode={mode} change={(v) => !locked && select(v)} />
      <Days value={value} change={(v) => !locked && change(v)} />
      <Submit command={c} submit={submit}>
        Create group
      </Submit>
    </>
  )
}
const reasons: Record<string, string> = {
  expired: 'This invitation has expired.',
  used: 'This invitation has already been used.',
  revoked: 'This invitation was withdrawn.',
  self: 'You can’t accept your own partner invitation.',
  limited: 'Please wait before trying again.',
  invalid: 'This invitation isn’t available.',
}
export function Review({
  id,
  name,
  initial,
  open,
  back,
  offline,
}: {
  offline: boolean
  id: string
  name: string
  initial?: string
  open: Open
  back: () => void
}) {
  const [input, set] = useState(initial ?? ''),
    [result, show] = useState<{ kind: string; status: string; context_id: string }>()
  const c = useCommand(id),
    started = useRef(false)
  const group = result?.kind === 'group'
  function check(accept = false) {
    const token = tokenFor(input)
    if (!token)
      return c.fail(input.trim() ? reasons.invalid : 'Enter a group code or invitation link.')
    void c.run(
      accept ? 'Joining…' : 'Checking invitation…',
      async () =>
        (
          await client()
            .rpc('check_invite', { p_token: token, p_accept: accept })
            .single()
            .throwOnError()
        ).data,
      (r) => {
        if (r.status === 'joined')
          open(
            r.context_id,
            r.kind === 'group' ? 'You joined the group.' : 'You’re now partners.',
          )
        else show(r)
      },
      reasons.invalid,
    )
  }
  useEffect(() => {
    if (initial && !offline && !started.current) {
      started.current = true
      check()
    }
  })
  if (!result)
    return (
      <Group>
        <Field
          label="Group code or invitation link"
          autoCapitalize="none"
          autoCorrect={false}
          editable={!c.busy}
          value={input}
          onChangeText={(v) => {
            set(v)
            c.fail('')
          }}
        />
        <Submit command={c} submit={() => check()}>
          Review invitation
        </Submit>
      </Group>
    )
  if (result.status === 'existing')
    return (
      <Group>
        <Copy>{group ? 'You’re already in this group.' : 'You’re already partners.'}</Copy>
        <Action onPress={() => open(result.context_id, '')}>
          {group ? 'Open group' : 'View partner'}
        </Action>
      </Group>
    )
  if (result.status !== 'ready')
    return (
      <Group>
        <ErrorText message={reasons[result.status] ?? reasons.invalid} />
        {result.status !== 'self' && (
          <>
            <Copy>Ask for a new invitation.</Copy>
            <Action
              onPress={() => {
                set('')
                show(undefined)
              }}
            >
              Enter another invitation
            </Action>
          </>
        )}
      </Group>
    )
  return (
    <Group>
      <Copy kind="reference">{group ? 'Join this group?' : 'Become partners?'}</Copy>
      <Copy>Signed in as {name}</Copy>
      <Copy>
        {group
          ? 'Group members can see one another’s streaks and missed days.'
          : 'You can each see the other’s streak and missed days.'}
      </Copy>
      <Copy>Your journal stays private.</Copy>
      <Submit command={c} submit={() => check(c.error !== 'We couldn’t confirm that change.')}>
        {group ? 'Join group' : 'Accept invitation'}
      </Submit>
      <Action link disabled={!!c.busy} onPress={back}>
        Cancel
      </Action>
    </Group>
  )
}
