import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react'
import { AppState } from 'react-native'
import { useFocusEffect } from 'expo-router'
import { client, requestId } from '../session/api'
import type { Room } from '../groups/rooms'
import { checkAccess, history, react, reactions, unavailable } from './api'
import { type Message, type Cursor, type Reaction, type Change } from './history'

type Feed = { rows: Message[]; more: boolean; reactions: Reaction[] }
type Pending = { request: string; body: string; reply?: string }
let subscription = 0

export function useConversation(id: string, room: Room, offline: boolean, lost: () => void) {
  const [feed, show] = useState<Feed>()
  const [failed, fail] = useState(false)
  const [earlier, paging] = useState<'busy' | 'retry'>()
  const [message, tell] = useState('')
  const [text, edit] = useState('')
  const [reply, target] = useState<string>()
  const [sendError, reject] = useState('')
  const [reactionError, restore] = useState<Change>()
  const [busy, working] = useState<'send' | 'reaction'>()
  const [active, activate] = useState(true)
  const [attempt, retry] = useState(0)
  const pending = useRef<Pending | undefined>(undefined)
  const oldest = useRef<Cursor | undefined>(undefined)
  const refresh = useRef<(earlier?: boolean) => void>(() => {})
  const current = useRef(0)
  const writing = useRef(false)
  const onLost = useRef(lost)
  useEffect(() => {
    onLost.current = lost
  }, [lost])
  useFocusEffect(
    useCallback(() => {
      activate(true)
      const sub = AppState.addEventListener('change', (state) => activate(state === 'active'))
      return () => {
        sub.remove()
        activate(false)
      }
    }, []),
  )

  // Membership and room are immutable within this keyed view. Social also
  // refreshes its list, which gives us a new object even for an identical room.
  const [opened] = useState(room)
  const unavailableNow = useCallback(() => {
    ++current.current
    pending.current = undefined
    oldest.current = undefined
    show(undefined)
    edit('')
    target(undefined)
    restore(undefined)
    onLost.current()
  }, [])

  const reconcile = useEffectEvent((rows: Message[]) => {
    if (writing.current) return
    const request = pending.current?.request
    if (request && rows.some((m) => m.author_id === id && m.request_id === request)) clear()
    else if (reply && !rows.some((m) => m.id === reply)) missing()
  })
  useEffect(() => {
    const epoch = ++current.current
    const live = () => epoch === current.current
    if (offline || !active) return
    let running = false,
      again = false,
      previous = false
    let snapshot: Feed | undefined
    // One reader per membership interval. Queue changes during an in-flight
    // page so late network responses never overwrite a newer snapshot.
    async function read(older = false) {
      if (!live()) return
      if (running) {
        again = true
        previous ||= older
        return
      }
      running = true
      const prefix = older ? snapshot : undefined
      if (prefix) paging('busy')
      try {
        const page = await history(
          opened.id,
          prefix ? undefined : oldest.current,
          prefix?.rows[0],
        )
        if (!live()) return
        const rows = prefix ? [...page.rows, ...prefix.rows] : page.rows
        const marks = await reactions(rows)
        await checkAccess(id, opened)
        if (!live()) return
        const first = rows[0]
        oldest.current = first && { created_at: first.created_at, id: first.id }
        snapshot = { rows, more: page.more, reactions: marks }
        reconcile(rows)
        show(snapshot)
        fail(false)
        if (prefix) paging(undefined)
      } catch (error) {
        if (!live()) return
        if (unavailable(error)) return unavailableNow()
        if (prefix) paging('retry')
        else {
          show(undefined)
          fail(true)
        }
      } finally {
        running = false
        if (again && live()) {
          const more = previous
          again = previous = false
          void read(more)
          if (more) again = true
        }
      }
    }
    refresh.current = read
    void read()
    // INSERT is only a wake-up signal. Never display a stream payload.
    // Poll for reaction changes, missed inserts and revoked access as well.
    const db = client()
    const channel = db
      .channel('room-' + opened.id + '-' + ++subscription)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: 'chat_id=eq.' + opened.id,
        },
        () => void read(),
      )
      .subscribe((state) => {
        if (state === 'SUBSCRIBED') void read()
      })
    const timer = setInterval(() => void read(), 15000)
    return () => {
      current.current = epoch + 1
      show(undefined)
      fail(false)
      paging(undefined)
      working(undefined)
      writing.current = false
      clearInterval(timer)
      refresh.current = () => {}
      void db.removeChannel(channel)
    }
  }, [active, offline, attempt, id, opened, unavailableNow])
  const ready = active && !offline && feed
  const parent = ready && reply ? ready.rows.find((m) => m.id === reply) : undefined
  function clear() {
    pending.current = undefined
    edit('')
    target(undefined)
    reject('')
    tell('Message sent.')
  }
  function missing() {
    pending.current = undefined
    target(undefined)
    reject('This reply is no longer available.')
  }
  async function send(change?: Change) {
    if (!ready || writing.current) return
    if (!change && !text.trim()) return reject('Write a message first.')
    if (!change && reply && !parent) return missing()
    const epoch = current.current
    writing.current = true
    working(change ? 'reaction' : 'send')
    tell('')
    if (change) restore(undefined)
    else reject('')
    try {
      if (!change && !pending.current) {
        const request = await requestId()
        if (epoch !== current.current) return
        pending.current = { request, body: text, reply }
      }
      await checkAccess(id, opened)
      if (epoch !== current.current) return
      if (change) {
        await react(id, change)
        if (epoch === current.current)
          tell(change.add ? 'Reaction added.' : 'Reaction removed.')
      } else {
        const draft = pending.current!
        await client()
          .rpc('send_message', {
            p_request_id: draft.request,
            p_chat_id: opened.id,
            p_body: draft.body,
            p_reply_to: draft.reply,
          })
          .throwOnError()
        if (epoch === current.current) clear()
      }
    } catch (error) {
      if (epoch !== current.current) return
      if (unavailable(error)) return unavailableNow()
      if (change) restore(change)
      else if (error instanceof Error && error.message === 'Reply unavailable') missing()
      else reject('We couldn’t send your message.')
    } finally {
      if (epoch === current.current) {
        writing.current = false
        working(undefined)
        refresh.current()
      }
    }
  }
  function compose(body: string, to?: string) {
    if (writing.current) return
    pending.current = undefined
    edit(body)
    target(to)
    tell('')
    reject('')
  }
  return {
    feed: ready || undefined,
    failed,
    earlier,
    message,
    busy,
    text,
    parent,
    sendError,
    reactionError,
    send,
    write: (value: string) => compose(value, reply),
    replyTo: (row?: Message) => compose(text, row?.id),
    older: () => refresh.current(true),
    retry: () => retry((x) => x + 1),
  }
}
