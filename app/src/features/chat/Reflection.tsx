import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react'
import { AppState, AccessibilityInfo, View } from 'react-native'
import { Action, Choice, Copy, ErrorText, Field, Group, Notice } from '../../ui/components'
import { rooms, version, who, type Room } from '../groups/rooms'
import { client, identity, requestId } from '../session/api'
import { resolve, type Consent } from './destination'

type Props = {
  id: string
  session: string
  offline: boolean
  back: () => void
  journal: (notice: string) => void
  conversation: (room: Room, notice?: string) => void
}

const privateLabel = 'My journal · Only you can read this.'
const duplicate = 'Already in your journal.'
const invalid = 'Write a reflection or choose Skip.'
const unknownPost = 'We couldn’t confirm the post. Your devotion still counts.'
const unknownSave = 'We couldn’t confirm the save. Your devotion still counts.'
const changed = 'Your audience changed. Your words are still here.'
const failedPost = 'We couldn’t post your reflection. Your devotion still counts.'
const failedSave = 'We couldn’t save your reflection. Your devotion still counts.'
const lookupError = 'We couldn’t check your chats. Your devotion still counts.'

type Existing = { status: string; chat_id: string | null }
async function existing(id: string, session: string): Promise<Existing | null> {
  await identity(id)
  const { data } = await client()
    .rpc('reflection_status', { p_session_id: session })
    .maybeSingle()
    .throwOnError()
  await identity(id)
  return data
}

export function Reflection({ id, session, offline, back, journal, conversation }: Props) {
  const [text, edit] = useState('')
  const [error, fail] = useState('')
  const [busy, saving] = useState(false)
  const [lookup, show] = useState<{ rooms: Room[]; existing: Existing | null }>()
  const [attempt, retry] = useState(0)
  const [failed, reject] = useState(false)
  const [active, activate] = useState(true)
  const [choice, choose] = useState<Consent>()
  const [lostReply, lock] = useState(false)
  const submitting = useRef(false)
  const alive = useRef(true)
  const request = useRef<string | undefined>(undefined)
  const warning = useRef<ComponentRef<typeof View>>(null)
  const refresh = useCallback(() => {
    show(undefined)
    reject(false)
    retry((x) => x + 1)
  }, [])
  useEffect(() => {
    alive.current = true
    const listener = AppState.addEventListener('change', (s) => {
      activate(s === 'active')
      if (s === 'active') refresh()
    })
    return () => {
      alive.current = false
      listener.remove()
    }
  }, [refresh])

  // A missing or failed lookup is never permission to show the private form.
  useEffect(() => {
    if (offline || !active) return
    let live = true
    async function check() {
      const saved = await existing(id, session)
      const list = saved && !saved.chat_id ? [] : await rooms(id)
      if (!live) return
      choose((previous) => resolve(list.map(version), previous))
      show({ rooms: list, existing: saved })
      reject(false)
      lock(false)
    }
    void check().catch(() => {
      if (live) reject(true)
    })
    return () => {
      live = false
      show(undefined)
    }
  }, [active, offline, id, session, attempt])

  const list = lookup?.rooms ?? []
  const selected = list.find((r) => version(r) === choice?.selected)
  const visibleWarning = !!choice?.changed && !selected && !!lookup && !lookup.existing
  useEffect(() => {
    if (visibleWarning && warning.current)
      AccessibilityInfo.sendAccessibilityEvent(warning.current, 'focus')
  }, [visibleWarning])

  function resetAudience() {
    choose({ changed: true })
    request.current = undefined
    fail('')
    refresh()
  }
  async function save() {
    if (submitting.current || offline || !lookup || lostReply || (!selected && list.length))
      return
    if (!text.trim()) return fail(invalid)
    submitting.current = true
    saving(true)
    fail('')
    try {
      const prior = await existing(id, session)
      if (!alive.current) return
      if (prior?.status === 'private') return journal(duplicate)
      if (prior) return refresh()
      if (selected) request.current ??= await requestId()
      await identity(id)
      if (!alive.current) return
      const args = { p_session_id: session, p_body: text }
      const { data, error: problem } = selected
        ? await client().rpc('post_reflection', {
            ...args,
            p_chat_id: selected.id,
            p_audience: selected.audience,
            p_request_id: request.current!,
          })
        : await client().rpc('save_reflection', args)
      await identity(id)
      if (!alive.current) return
      if (problem) {
        if (problem.message === 'Room unavailable' || problem.message === 'Audience changed')
          return resetAudience()
        if (problem.message === 'Reflection already saved') return refresh()
        if (!problem.code) throw problem
        fail(selected ? failedPost : failedSave)
      } else if (selected) conversation(selected, 'Reflection posted.')
      else journal(data ? 'Saved to your journal.' : duplicate)
    } catch {
      if (!alive.current) return
      if (selected) lock(true)
      fail(selected ? unknownPost : unknownSave)
    } finally {
      submitting.current = false
      if (alive.current) saving(false)
    }
  }
  if (lostReply)
    return (
      <Group>
        <Field label="Reflection (optional)" multiline editable={false} value={text} />
        <ErrorText message={unknownPost} />
        <Action
          disabled={offline || (!lookup && !failed)}
          onPress={() => {
            fail('')
            refresh()
          }}
        >
          Check again
        </Action>
        <Action link onPress={back}>
          Back to Today
        </Action>
      </Group>
    )
  if (offline || failed || !active || !lookup)
    return (
      <Group>
        {failed || offline ? (
          <>
            <ErrorText message={lookupError} />
            <Action onPress={refresh}>Try again</Action>
          </>
        ) : (
          <Copy>Checking where you can save…</Copy>
        )}
        <Action link onPress={back}>
          Skip
        </Action>
      </Group>
    )
  if (lookup.existing?.status === 'private')
    return (
      <Group>
        <Copy>{duplicate}</Copy>
        <Action onPress={() => journal(duplicate)}>My journal</Action>
      </Group>
    )
  if (lookup.existing) {
    const room = list.find((r) => r.id === lookup.existing?.chat_id)
    return (
      <Group>
        <Copy>Already posted.</Copy>
        {room && <Action onPress={() => conversation(room)}>Open chat</Action>}
        <Action link onPress={back}>
          Back to Today
        </Action>
      </Group>
    )
  }
  const description = selected
    ? 'Your name, passage and reflection will appear in ' + selected.label + '.'
    : list.length
      ? 'Choose one chat before posting.'
      : privateLabel
  const multiple = list.length > 1 || (list.length > 0 && (!!choice?.changed || !selected))
  const named = selected
    ? 'Post to ' + selected.label
    : list.length
      ? 'Post'
      : 'Save to journal'
  return (
    <Group>
      {visibleWarning && (
        <View accessible ref={warning} accessibilityLabel={changed}>
          <Notice live={false}>
            <Copy>{changed}</Copy>
          </Notice>
        </View>
      )}
      {multiple ? (
        <Group>
          <Copy kind="label">{choice?.changed ? 'Choose a chat' : 'Choose one chat'}</Copy>
          {list.map((r) => (
            <Choice
              key={r.id}
              title={r.label}
              selected={r === selected}
              onPress={() => {
                if (submitting.current) return
                choose({ selected: version(r), changed: !!choice?.changed })
                request.current = undefined
                fail('')
              }}
            />
          ))}
        </Group>
      ) : (
        selected && <Copy kind="label">{selected.label}</Copy>
      )}
      <Copy>{description}</Copy>
      {selected && <Copy tone="quiet">{who(selected)}</Copy>}
      <Field
        label="Reflection (optional)"
        accessibilityHint={error || description + (selected ? ' ' + who(selected) : '')}
        multiline
        numberOfLines={4}
        editable={!busy}
        value={text}
        error={error === invalid ? error : undefined}
        onChangeText={(value) => {
          edit(value)
          request.current = undefined
          if (error === invalid) fail('')
        }}
      />
      {error !== invalid && <ErrorText message={error} />}
      <Action busy={busy} disabled={!!list.length && !selected} onPress={save}>
        {busy
          ? selected
            ? 'Posting…'
            : 'Saving to your journal…'
          : error && error !== invalid
            ? 'Try again'
            : named}
      </Action>
      <Action link disabled={busy} onPress={back}>
        {error === unknownSave ? 'Back to Today' : choice?.changed ? 'Cancel' : 'Skip'}
      </Action>
    </Group>
  )
}
