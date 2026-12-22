import { PartnerPermission, Nudge } from '../nudges/Encouragement'
import type { PartnerStatus } from '../../notifications/partners'
import { Conversation, ChatList } from '../chat/Chat'
import { Relationship } from '../pairs/Relationship'
import { useState, useCallback, useEffect, useRef } from 'react'
import { AppState, BackHandler, View } from 'react-native'
import { useFocusEffect } from 'expo-router'
import { Action, Copy, Page, Notice, Group } from '../../ui/components'
import { Create, Review, Invite } from './Invitations'
import { rooms, version, type Room } from './rooms'
import { client, identity } from '../session/api'

type Screen =
  | 'home'
  | 'invite'
  | 'create'
  | 'review'
  | 'space'
  | 'matching'
  | 'grace'
  | 'friend'
  | 'chats'
  | 'conversation'
  | 'nudge'
export type Route = {
  screen: Screen
  context?: string
  user?: string
  alert?: boolean
  token?: string
  membership?: string
}
export type Go = (screen: Screen, context?: string, user?: string) => void
export const firstRoute = (intent: string): Route => ({
  screen: intent === 'partner' ? 'invite' : 'create',
})
export function SocialLinks({
  id,
  offline,
  intent,
  open,
}: {
  id: string
  offline: boolean
  intent: string
  open: (to: Route) => void
}) {
  const [visit, recheck] = useState(0)
  const [prompt, ask] = useState(false),
    [empty, setEmpty] = useState(false)
  const shown = useRef(false)
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') {
        ask(false)
        recheck((v) => v + 1)
      }
    })
    return () => sub.remove()
  }, [])
  useEffect(() => {
    let live = true
    async function check() {
      await identity(id)
      if (intent === 'solo') {
        if (shown.current) return
        const result = await client().rpc('solo_prompt', { p_shown: false }).throwOnError()
        if (live && result.data) ask(true)
      } else {
        const { data } = await client().from('chats').select('id').limit(1).throwOnError()
        if (live) setEmpty(!data.length)
      }
    }
    if (!offline) void check().catch(() => {})
    return () => {
      live = false
    }
  }, [id, intent, offline, visit])
  useEffect(() => {
    if (!prompt || offline || shown.current) return
    shown.current = true
    const mark = async () => {
      await identity(id)
      await client().rpc('solo_prompt', { p_shown: true }).throwOnError()
    }
    void mark().catch(() => mark().catch(() => {}))
  }, [prompt, id, offline])
  const invite = () => {
    ask(false)
    open(firstRoute(intent === 'solo' ? 'partner' : intent))
  }
  return (
    <Group>
      <Action link onPress={() => open({ screen: 'home' })}>
        Partners and groups
      </Action>
      {empty && (
        <Action link onPress={invite}>
          {intent === 'partner' ? 'Invite a partner' : 'Create or join a group'}
        </Action>
      )}
      {prompt && !offline && (
        <Notice>
          <Copy>Faith grows better together. Invite a partner?</Copy>
          <Action onPress={invite}>Invite a partner</Action>
          <Action link onPress={() => ask(false)}>
            Not now
          </Action>
        </Notice>
      )}
    </Group>
  )
}
function List({ list, go }: { list: Room[]; go: Go }) {
  const direct = list.filter((r) => !r.group),
    groups = list.filter((r) => !r.pairId)
  return (
    <>
      {!list.length && (
        <Copy>
          Invite a friend to read and pray each day. You can encourage each other along the way.
        </Copy>
      )}
      <Action link onPress={() => go('chats')}>
        Chats
      </Action>
      <Group>
        <Copy kind="reference">Partners</Copy>
        {!direct.length && <Copy>No direct partners yet.</Copy>}
        {direct.map((r) => (
          <Action link key={r.id} onPress={() => go('space', r.id)}>
            {r.label}
          </Action>
        ))}
      </Group>
      <Group>
        <Copy kind="reference">Groups</Copy>
        {!groups.length && <Copy>No groups yet.</Copy>}
        {groups.map((r) => (
          <Action link key={r.id} onPress={() => go('space', r.id)}>
            {r.label.replace(/^Group · /, '')}
          </Action>
        ))}
      </Group>
      <Action onPress={() => go('invite')}>Invite a partner</Action>
      <Action link onPress={() => go('create')}>
        Create or join a group
      </Action>
      <Action link onPress={() => go('review')}>
        Open an invitation
      </Action>
    </>
  )
}
type Props = {
  id: string
  name: string
  offline: boolean
  device?: { status: PartnerStatus; refresh: () => void }
  initial: Route
  setup: boolean
  close: () => void
  finish: () => void
}
export function Social({ id, name, initial, offline, setup, close, finish, device }: Props) {
  const [path, set] = useState<Route[]>([initial]),
    [list, update] = useState<Room[]>([])
  const [checked, status] = useState<{ route: Route; attempt: number; failed: boolean }>()
  const [info, say] = useState(''),
    [attempt, retry] = useState(0)
  const [active, activate] = useState(true)
  const [focused, focus] = useState(true)

  const route = path[path.length - 1],
    { screen, context } = route
  const find = (rs: Room[]) =>
    rs.find((r) => r.id === context || (r.pairId ?? r.group?.id) === context)
  const room = context ? find(list) : undefined
  const group = room?.group
  const go: Go = (screen, context, user) => {
    say('')
    set([
      ...path,
      { screen, context, user, membership: list.find((r) => r.id === context)?.membership },
    ])
  }
  const reset = useCallback((message: string) => {
    say(message)
    set([{ screen: 'home' }])
    retry((n) => n + 1)
  }, [])
  const lost = useCallback(() => reset('This space is no longer available.'), [reset])
  const back = useCallback(() => {
    if (path.length === 1) close()
    else {
      say('')
      set(path.slice(0, -1))
      retry((n) => n + 1)
    }
  }, [path, close])
  const refresh = useCallback((message = '') => {
    say(message)
    retry((n) => n + 1)
  }, [])
  const currentBack = useRef(back)
  useEffect(() => {
    currentBack.current = back
  }, [back])
  useFocusEffect(
    useCallback(() => {
      focus(true)
      const listener = BackHandler.addEventListener('hardwareBackPress', () => {
        currentBack.current()
        return true
      })
      return () => {
        listener.remove()
        focus(false)
        status(undefined)
      }
    }, []),
  )
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      activate(s === 'active')
      status(undefined)
    })
    return () => sub.remove()
  }, [])
  const requiresAccess = !!context || screen === 'home' || screen === 'chats'
  useEffect(() => {
    let live = true,
      loading = false
    if (offline || !active || !focused) return
    if (!requiresAccess) return
    async function check() {
      if (loading) return
      loading = true
      try {
        const next = await rooms(id)
        if (!live) return
        const match = next.find((r) => r.id === context || (r.pairId ?? r.group?.id) === context)
        if (
          context &&
          (!match ||
            (route.membership && match.membership !== route.membership) ||
            (route.user && !match.users.includes(route.user)))
        ) {
          update([])
          reset('This space is no longer available.')
          return
        }
        update(next)
        status({ route, attempt, failed: false })
      } catch {
        if (live) status({ route, attempt, failed: true })
      } finally {
        loading = false
      }
    }
    void check()
    const timer = setInterval(check, 15000)
    return () => {
      live = false
      clearInterval(timer)
      status(undefined)
    }
  }, [id, attempt, route, context, offline, active, focused, requiresAccess, reset])
  function open(context: string, message: string) {
    say(message)
    // Drop the form and its invitation material once redemption has succeeded.
    set([...path.filter((r) => r.screen === 'home'), { screen: 'space', context }])
  }
  const state = !requiresAccess
    ? 'ready'
    : checked?.route !== route || checked.attempt !== attempt
      ? 'checking'
      : checked.failed
        ? 'failed'
        : 'ready'
  const hidden = offline || !active || !focused || state !== 'ready' || (!!context && !room)
  const titles = {
    home: 'Partners and groups',
    invite: group ? 'Invite to ' + group.name : 'Invite a partner',
    create: 'Create or join a group',
    review: 'Open an invitation',
    space: group?.name ?? room?.names[0],
    matching: 'Matching · ' + group?.name,
    grace: 'Grace period · ' + (group?.name ?? room?.names[0]),
    friend: group?.name ?? room?.names[0],
    chats: 'Chats',
    conversation: room?.label,
    nudge: 'Send a nudge',
  }
  if (screen === 'conversation' && room)
    return <Conversation id={id} room={room} offline={hidden} back={back} lost={lost} />
  const setupLink = setup ? (
    <Action link onPress={finish}>
      Continue to daily devotion
    </Action>
  ) : null
  return (
    <>
      {hidden && (
        <Page back={back} backTo={setup ? 'Daily devotion' : 'Today'}>
          <Copy>
            {offline
              ? 'Reconnect to see your partners and groups.'
              : state === 'failed'
                ? screen === 'chats'
                  ? 'We couldn’t load chats.'
                  : screen === 'home'
                    ? 'We couldn’t load partners and groups.'
                    : 'We couldn’t check access.'
                : screen === 'chats'
                  ? 'Loading chats…'
                  : screen === 'home'
                    ? 'Loading partners and groups…'
                    : 'Checking access…'}
          </Copy>
          {(offline || state === 'failed') && (
            <Action onPress={() => refresh()}>Try again</Action>
          )}
          {setupLink}
        </Page>
      )}
      <View
        style={{ flex: 1, display: hidden ? 'none' : 'flex' }}
        pointerEvents={hidden ? 'none' : 'auto'}
        accessibilityElementsHidden={hidden}
        importantForAccessibility={hidden ? 'no-hide-descendants' : 'auto'}
      >
        <Page
          key={screen + context}
          title={titles[screen]}
          back={back}
          backTo={
            path.length > 1
              ? titles[path[path.length - 2].screen]
              : setup
                ? 'Daily devotion'
                : 'Today'
          }
        >
          {!!info && (
            <Notice>
              <Copy>{info}</Copy>
            </Notice>
          )}
          {screen === 'chats' && (
            <ChatList list={list} open={(id) => go('conversation', id)} back={back} />
          )}
          {screen === 'home' && device && <PartnerPermission {...device} />}
          {screen === 'nudge' && room && route.user && (
            <Nudge
              key={version(room) + route.user}
              {...{ id, hidden, room, back, lost }}
              user={route.user}
              done={() => {
                back()
                say('Nudge sent.')
              }}
            />
          )}
          {screen === 'home' && <List list={list} go={go} />}
          {room && ['space', 'matching', 'grace', 'friend'].includes(screen) && (
            <Relationship
              key={room.id + room.membership}
              {...{ id, room, list, go, route, refresh, reset, back, hidden }}
            />
          )}
          {screen === 'invite' && (!context || group) && (
            <Invite id={id} group={group} done={back} />
          )}
          {screen === 'create' && <Create id={id} join={() => go('review')} open={open} />}
          {screen === 'review' && (
            <Review
              offline={hidden}
              id={id}
              name={name}
              initial={route.token}
              open={open}
              back={back}
            />
          )}
          {setupLink}
        </Page>
      </View>
    </>
  )
}
