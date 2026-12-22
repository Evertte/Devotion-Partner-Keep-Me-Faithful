import { useEffect, useRef, useState, type ComponentRef } from 'react'
import {
  AccessibilityInfo,
  BackHandler,
  Pressable,
  ScrollView,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native'
import { Action, Copy, ErrorText, Field, Group, Notice, Page } from '../../ui/components'
import { space } from '../../ui/theme'
import { who, type Room } from '../groups/rooms'
import { emoji, tally, type Message } from './history'
import { useConversation } from './useConversation'

export function ChatList({
  list,
  open,
  back,
}: {
  list: Room[]
  open: (id: string) => void
  back: () => void
}) {
  if (!list.length)
    return (
      <Group>
        <Copy>Your chats will appear here when you join a group or become partners.</Copy>
        <Action link onPress={back}>
          Partners and groups
        </Action>
      </Group>
    )
  return (
    <Group>
      {list.map((r) => (
        <Action link key={r.id} onPress={() => open(r.id)}>
          {r.label}
        </Action>
      ))}
    </Group>
  )
}

type Props = {
  room: Room
  id: string
  offline: boolean
  back: () => void
  lost: () => void
  notice?: string
}
export function Conversation(props: Props) {
  return <Thread key={[props.id, props.room.id, props.room.membership].join('.')} {...props} />
}

function Thread({ room, id, offline, back, lost, notice }: Props) {
  const chat = useConversation(id, room, offline, lost)
  const { feed, earlier, busy, failed } = chat
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null)
  const field = useRef<ComponentRef<typeof TextInput>>(null)
  const buttons = useRef(new Map<string, ComponentRef<typeof Pressable>>())
  const positions = useRef(new Map<string, number>())
  const offset = useRef(0),
    atEnd = useRef(true)
  const anchor = useRef<{ id: string; y: number } | undefined>(undefined)
  const latest = useRef<string | undefined>(undefined)
  const [unread, mark] = useState(false)
  const { fontScale, width } = useWindowDimensions()
  useEffect(() => {
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      back()
      return true
    })
    return () => listener.remove()
  }, [back])
  useEffect(() => {
    if (!feed) return
    const last = feed.rows[feed.rows.length - 1]
    if (last && last.id !== latest.current) {
      if (!atEnd.current && latest.current && last.author_id !== id) mark(true)
      else if (feed.rows.length > 1 || latest.current) {
        requestAnimationFrame(() => scroll.current?.scrollToEnd({ animated: false }))
      }
    }
    latest.current = last?.id
  }, [feed, id])
  useEffect(() => {
    if (unread) AccessibilityInfo.announceForAccessibility('New messages')
  }, [unread])
  useEffect(() => {
    if (chat.message) AccessibilityInfo.announceForAccessibility(chat.message)
  }, [chat.message])
  useEffect(() => {
    if (notice) AccessibilityInfo.announceForAccessibility(notice)
  }, [notice])
  function older() {
    const first = feed?.rows[0]
    if (first)
      anchor.current = {
        id: first.id,
        y: (positions.current.get(first.id) ?? 0) - offset.current,
      }
    chat.older()
  }
  function choose(row?: Message) {
    const parent = chat.parent
    chat.replyTo(row)
    if (row) requestAnimationFrame(() => field.current?.focus())
    else if (parent) {
      field.current?.blur()
      const button = buttons.current.get(parent.id)
      if (button) AccessibilityInfo.sendAccessibilityEvent(button, 'focus')
    }
  }
  if (!feed)
    return (
      <Page back={back}>
        <Copy>
          {offline
            ? 'Reconnect to continue this chat.'
            : failed
              ? 'We couldn’t open this chat.'
              : 'Opening chat…'}
        </Copy>
        {(failed || offline) && <Action onPress={chat.retry}>Try again</Action>}
      </Page>
    )
  return (
    <Page
      title={room.label}
      back={back}
      backTo={notice ? 'Today' : undefined}
      scroll={scroll}
      onScroll={(y, max) => {
        offset.current = y
        atEnd.current = y >= max - space.lg
        if (atEnd.current && unread) mark(false)
      }}
    >
      <Copy tone="quiet">{who(room)}</Copy>
      {!!notice && (
        <Notice live={false}>
          <Copy>{notice}</Copy>
        </Notice>
      )}
      {!feed.rows.length ? (
        <Copy>You can start the conversation here.</Copy>
      ) : !feed.more ? (
        <Copy tone="quiet">Beginning of your chat</Copy>
      ) : (
        <Group>
          {earlier === 'retry' && <ErrorText message="We couldn’t load earlier messages." />}
          <Action link busy={earlier === 'busy'} onPress={older}>
            {earlier === 'busy'
              ? 'Loading earlier messages…'
              : earlier === 'retry'
                ? 'Try again'
                : 'Earlier messages'}
          </Action>
        </Group>
      )}
      {feed.rows.map((m, i) => {
        const text = (
          <>
            <Copy kind="label" heading>
              {m.display_name}
            </Copy>
            {m.reply_name && (
              <Copy kind="detail" tone="quiet">
                Reply to {m.reply_name}
              </Copy>
            )}
            {m.passage && <Copy kind="reference">{m.passage}</Copy>}
            <Copy>{m.body}</Copy>
          </>
        )
        const label = m.display_name + ', message ' + (i + 1)
        const marks = (Object.keys(emoji) as (keyof typeof emoji)[]).map((symbol) => ({
          symbol,
          ...tally(feed.reactions, id, m.id, symbol),
        }))
        const stack = fontScale > 1 || width < 375 || marks.some((r) => r.count >= 10)
        const retry = chat.reactionError?.message_id === m.id ? chat.reactionError : undefined
        return (
          <View
            key={m.id}
            style={{ gap: space.sm }}
            onLayout={({
              nativeEvent: {
                layout: { y },
              },
            }) => {
              positions.current.set(m.id, y)
              if (anchor.current?.id === m.id && !earlier) {
                scroll.current?.scrollTo({ y: y - anchor.current.y, animated: false })
                anchor.current = undefined
              }
            }}
          >
            {m.passage ? <Notice live={false}>{text}</Notice> : <Group>{text}</Group>}
            <Action
              link
              disabled={!!busy}
              label={'Reply to ' + label}
              onPress={() => choose(m)}
              buttonRef={(node) => {
                if (node) buttons.current.set(m.id, node)
                else buttons.current.delete(m.id)
              }}
            >
              Reply
            </Action>
            <View style={{ flexDirection: stack ? 'column' : 'row', gap: space.sm }}>
              {marks.map(({ symbol, count, selected }) => {
                const title = emoji[symbol] + ' ' + count
                const active = selected ? (stack ? ' · Selected' : '\nSelected') : ''
                return (
                  <View key={symbol} style={stack ? undefined : { flex: 1 }}>
                    <Action
                      link
                      disabled={!!busy}
                      label={title + (selected ? ' · Selected' : '') + ', ' + label}
                      onPress={() =>
                        chat.send({ message_id: m.id, emoji: symbol, add: !selected })
                      }
                    >
                      {symbol + ' ' + title + active}
                    </Action>
                  </View>
                )
              })}
            </View>
            {retry && (
              <Group>
                <ErrorText message="We couldn’t update your reaction." />
                <Action link disabled={!!busy} onPress={() => chat.send(retry)}>
                  Try again
                </Action>
              </Group>
            )}
          </View>
        )
      })}
      {unread && (
        <Group>
          <Copy>New messages</Copy>
          <Action
            link
            onPress={() => {
              mark(false)
              scroll.current?.scrollToEnd()
            }}
          >
            Go to latest
          </Action>
        </Group>
      )}
      <Group>
        {chat.parent && (
          <>
            <Copy kind="label">Replying to {chat.parent.display_name}</Copy>
            <Action link disabled={!!busy} onPress={() => choose()}>
              Cancel reply
            </Action>
          </>
        )}
        <Field
          inputRef={field}
          label="Message"
          multiline
          editable={!busy}
          numberOfLines={3}
          value={chat.text}
          onChangeText={chat.write}
          error={chat.sendError === 'Write a message first.' ? chat.sendError : undefined}
        />
        {chat.sendError !== 'Write a message first.' && <ErrorText message={chat.sendError} />}
        {busy === 'reaction' ? (
          <Copy>Updating…</Copy>
        ) : (
          !!chat.message && <Copy>{chat.message}</Copy>
        )}
        <Action busy={busy === 'send'} disabled={!!busy} onPress={() => chat.send()}>
          {busy === 'send'
            ? 'Sending…'
            : chat.sendError === 'We couldn’t send your message.'
              ? 'Try again'
              : 'Send'}
        </Action>
      </Group>
    </Page>
  )
}
