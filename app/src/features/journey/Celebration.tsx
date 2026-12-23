import { useCallback, useEffect, useRef, useState } from 'react'
import { Animated, Easing, Text, View, useColorScheme } from 'react-native'
import { Action, Copy, ErrorText, Group, Page } from '../../ui/components'
import { usePalette, space as s, size, type } from '../../ui/theme'
import { localDate } from '../../data/calendar'
import { storage } from '../../data/storage'
import { client, identity, requestId } from '../session/api'
import type { Session } from '../session/clock'
import { useQuery } from '../session/useQuery'
import { streak } from '../streaks/Progress'
import { art } from './art'
import { copy, faithful, weekCircles, weekStart } from './logic'
import { companion, type Companion } from './partner'
import { Card, Decorative, Focus, native, useAnnounce, useFade, useReduceMotion } from './parts'

export const celebratedKey = (id: string) => 'celebrated.' + id
const circle = 200
const day = 36
const bits = Array.from({ length: 22 }, (_, i) => {
  const angle = (i / 22) * Math.PI * 2,
    reach = 90 + (i % 4) * 28
  return { x: Math.cos(angle) * reach, y: Math.sin(angle) * reach - 20, heart: i % 3 === 0, i }
})

function Burst({ run }: { run: boolean }) {
  const c = usePalette()
  const t = useState(() => new Animated.Value(0))[0]
  useEffect(() => {
    if (!run) return
    const move = Animated.timing(t, {
      toValue: 1,
      duration: 1600,
      delay: 250,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: native,
    })
    move.start()
    return () => move.stop()
  }, [run, t])
  if (!run) return null
  const tints = [c.clay, c.surface, c.leaf, c.gold, c.goldInk]
  return (
    <>
      {bits.map((bit) => (
        <Animated.View
          key={bit.i}
          style={{
            position: 'absolute',
            opacity: t.interpolate({ inputRange: [0, 0.05, 0.7, 1], outputRange: [0, 1, 1, 0] }),
            transform: [
              { translateX: t.interpolate({ inputRange: [0, 1], outputRange: [0, bit.x] }) },
              { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, bit.y] }) },
              { scale: t.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) },
            ],
          }}
        >
          {bit.heart ? (
            <Text style={[type.reference, { color: tints[bit.i % 5] }]} allowFontScaling={false}>
              ♥
            </Text>
          ) : (
            <View
              style={{
                width: s.sm + 2,
                height: s.sm + 2,
                borderRadius: s.sm,
                backgroundColor: tints[bit.i % 5],
              }}
            />
          )}
        </Animated.View>
      ))}
    </>
  )
}

type Sent = 'idle' | 'sending' | 'sent' | 'limit' | 'failed' | 'ended'
function Cheer({ id, who, offline }: { id: string; who: Companion; offline: boolean }) {
  const [state, set] = useState<Sent>('idle')
  const request = useRef('')
  const live = useRef(true)
  useEffect(() => {
    live.current = true
    return () => {
      live.current = false
    }
  }, [])
  useAnnounce(state === 'sent' && 'Sent to ' + who.name + '.')
  useAnnounce(state === 'ended' && copy.unpaired)
  async function send() {
    if (state === 'sending') return
    set('sending')
    let next: Sent = 'failed'
    try {
      await identity(id)
      request.current ||= await requestId()
      const { error } = await client().rpc('send_nudge', {
        p_chat_id: who.room,
        p_request_id: request.current,
        p_kind: 'encouragement',
        p_recipient_id: who.user,
      })
      next =
        error?.message === 'Room unavailable'
          ? 'ended'
          : error?.message === 'Rate limited'
            ? 'limit'
            : error
              ? 'failed'
              : 'sent'
    } catch {
      next = 'failed'
    }
    if (live.current) set(next)
  }
  if (state === 'ended')
    return (
      <Card>
        <Copy>{copy.unpaired}</Copy>
      </Card>
    )
  return (
    <Card>
      <Copy>{who.name + ' can see you showed up today.'}</Copy>
      {state === 'sent' ? (
        <Copy kind="label">{'Sent to ' + who.name + '.'}</Copy>
      ) : (
        <>
          <ErrorText
            message={
              state === 'limit'
                ? 'Please wait before trying again.'
                : state === 'failed'
                  ? 'We couldn’t send your nudge.'
                  : ''
            }
          />
          {offline ? (
            <Copy tone="quiet">Reconnect to send encouragement.</Copy>
          ) : (
            <Action
              gold
              busy={state === 'sending'}
              label={state === 'failed' ? 'Try again, cheer ' + who.name + ' on' : undefined}
              onPress={send}
            >
              {state === 'sending'
                ? 'Sending…'
                : state === 'failed'
                  ? 'Try again'
                  : 'Cheer ' + who.name + ' on'}
            </Action>
          )}
        </>
      )}
    </Card>
  )
}

export function Celebration({
  row,
  zone,
  offline,
  done,
}: {
  row: Session
  zone: string
  offline: boolean
  done: () => void
}) {
  const c = usePalette(),
    dark = useColorScheme() === 'dark'
  const id = row.user_id
  const date = localDate(zone, Date.parse(row.finished_at!))
  const reduce = useReduceMotion()
  const moving = reduce === false
  useEffect(() => {
    void storage.setItem(celebratedKey(id), row.id).catch(() => {})
  }, [id, row.id])
  const status = useQuery(
    useCallback(async () => {
      const monday = weekStart(date)
      const sunday = weekCircles(date, [])[6].day
      const [summary, days] = await Promise.all([
        streak(id),
        client()
          .from('devotion_days')
          .select('local_day,session_id')
          .eq('user_id', id)
          .gte('local_day', monday)
          .lte('local_day', sunday)
          .throwOnError(),
      ])
      const complete = days.data.filter((d) => d.session_id).map((d) => d.local_day)
      const credited = days.data.some((d) => d.local_day === date && d.session_id === row.id)
      const count = summary.current_days
      return { count, from: credited ? Math.max(0, count - 1) : count, complete }
    }, [id, date, row.id]),
    offline,
  )
  const [who, setWho] = useState<Companion | null>(null)
  useEffect(() => {
    if (offline) return
    let live = true
    companion(id)
      .then((value) => {
        if (live) setWho(value?.pair ? value : null)
      })
      .catch(() => {})
    return () => {
      live = false
    }
  }, [id, offline])

  // The friends hop twice, then the count rolls up and today's circle fills.
  const hop = useState(() => new Animated.Value(0))[0]
  const bump = useState(() => new Animated.Value(1))[0]
  const roll = useState(() => new Animated.Value(0))[0]
  const [rolling, show] = useState<number>()
  const [bumped, fill] = useState(false)
  const rolled = useRef(false)
  useEffect(() => {
    if (!moving) return
    const jump = Animated.sequence([
      Animated.timing(hop, { toValue: 1, duration: 400, useNativeDriver: native }),
      Animated.timing(hop, { toValue: 0, duration: 500, useNativeDriver: native }),
    ])
    const run = Animated.loop(jump, { iterations: 2 })
    run.start()
    return () => run.stop()
  }, [moving, hop])
  const data = status.data
  const count = data?.count,
    from = data?.from
  const rolls = moving && count !== undefined && from !== count
  useEffect(() => {
    if (!rolls || from === undefined || rolled.current) return
    rolled.current = true
    roll.setValue(from)
    const watch = roll.addListener(({ value }) => show(Math.round(value)))
    const timer = setTimeout(() => fill(true), 1200)
    Animated.sequence([
      Animated.timing(roll, { toValue: count, duration: 900, delay: 1200, useNativeDriver: false }),
      Animated.sequence([
        Animated.timing(bump, { toValue: 1.35, duration: 300, useNativeDriver: native }),
        Animated.timing(bump, { toValue: 1, duration: 300, useNativeDriver: native }),
      ]),
    ]).start()
    return () => {
      clearTimeout(timer)
      roll.removeListener(watch)
    }
  }, [rolls, count, from, roll, bump])
  const shown = reduce === undefined ? undefined : rolls ? (rolling ?? from) : count
  const filled = bumped || !rolls
  // A zero is never shown or announced.
  useAnnounce(!!count && faithful(count))
  const week = weekCircles(date, data ? [...data.complete, date] : [date])
  const cards = useFade(reduce !== undefined, !!reduce, 600)
  return (
    <Page>
      <Decorative
        style={{ alignItems: 'center', justifyContent: 'center', height: circle + s.xxl * 2 }}
      >
        {dark &&
          [1.5, 1.25].map((part) => (
            <View
              key={part}
              style={{
                position: 'absolute',
                width: circle * part,
                height: circle * part,
                borderRadius: circle,
                backgroundColor: c.gold,
                opacity: 0.12,
              }}
            />
          ))}
        <Animated.View
          style={{
            width: circle,
            height: circle,
            borderRadius: circle / 2,
            overflow: 'hidden',
            borderWidth: s.xs,
            borderColor: c.gold,
            transform: [
              { translateY: hop.interpolate({ inputRange: [0, 1], outputRange: [0, -38] }) },
            ],
          }}
        >
          <Focus source={art.friends} width={circle - s.sm} height={circle - s.sm} y={0.3} />
          {dark && (
            <View
              style={{
                position: 'absolute',
                width: circle,
                height: circle,
                backgroundColor: c.night,
                opacity: 0.2,
              }}
            />
          )}
        </Animated.View>
        <Burst run={moving} />
      </Decorative>
      <View
        accessible
        accessibilityRole="header"
        accessibilityLabel={count ? faithful(count) : undefined}
        style={{ alignItems: 'center', minHeight: type.count.lineHeight + type.label.lineHeight }}
      >
        {count === 0 ? null : shown !== undefined && count !== undefined ? (
          <>
            <Animated.Text
              style={[type.count, { color: c.goldInk, transform: [{ scale: bump }] }]}
              maxFontSizeMultiplier={1.5}
            >
              {shown}
            </Animated.Text>
            <Copy kind="label">{faithful(shown).replace(/^\d+ /, '')}</Copy>
          </>
        ) : offline ? (
          <Copy>Reconnect to check your streak.</Copy>
        ) : status.failed ? (
          <Group>
            <Copy>We couldn’t load your streak.</Copy>
            <Action link label="Try again, check streak" onPress={status.retry}>
              Try again
            </Action>
          </Group>
        ) : null}
      </View>
      <Decorative
        style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 }}
      >
        {week.map((item) => {
          const on = item.done && (!item.today || filled || shown === undefined)
          return (
            <View key={item.day} style={{ alignItems: 'center', gap: s.xs }}>
              <View
                style={{
                  width: day,
                  height: day,
                  borderRadius: day / 2,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: on ? c.leaf : c.surface,
                  borderWidth: size.stroke,
                  borderColor: on ? c.leaf : c.line,
                }}
              >
                {on && (
                  <Text style={[type.label, { color: c.onLeaf }]} allowFontScaling={false}>
                    ✓
                  </Text>
                )}
              </View>
              <Copy kind="detail" tone="quiet">
                {item.letter}
              </Copy>
            </View>
          )
        })}
      </Decorative>
      <Animated.View style={{ opacity: cards, gap: s.lg }}>
        {who && <Cheer id={id} who={who} offline={offline} />}
        <Action link={!!who} onPress={done}>
          Continue
        </Action>
      </Animated.View>
    </Page>
  )
}
