import { useEffect, useState } from 'react'
import { Animated, ScrollView, Text, View, useColorScheme, useWindowDimensions } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Action, Copy } from '../../ui/components'
import { usePalette, space as s, size, type } from '../../ui/theme'
import { dayCount } from '../streaks/Progress'
import { art } from './art'
import { copy, greeting, partnerLine } from './logic'
import { companion, displayName, type Companion } from './partner'
import { Card, Decorative, Focus, Typed, useAnnounce, useFade, useReduceMotion } from './parts'

export function Lamp({ days }: { days: number }) {
  const c = usePalette()
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: s.xs,
        backgroundColor: c.gold,
        borderRadius: size.panel,
        paddingHorizontal: s.md,
        paddingVertical: s.xs,
      }}
    >
      <View
        style={{
          width: s.md,
          height: s.md,
          borderRadius: s.md / 2,
          borderTopLeftRadius: 0,
          backgroundColor: c.onGold,
          transform: [{ rotate: '45deg' }],
        }}
      />
      <Text style={[type.label, { color: c.onGold }]}>{days}</Text>
    </View>
  )
}
function Partner({ who, still }: { who: Companion; still: boolean }) {
  const c = usePalette(),
    { fontScale } = useWindowDimensions()
  const opacity = useFade(true, still)
  // A long display name uses its first word, so the line stays within two lines at 375 pt.
  const full = who.name.trim()
  const line = partnerLine(full.length > 14 ? full.split(/\s+/)[0] : full, who.others)
  // A group line is longer: keep it to two lines at 375 pt by moving the lamp below.
  const stacked = fontScale > 1.6
  const below = !stacked && who.others > 0
  return (
    <Animated.View
      accessible
      accessibilityLabel={line + ' Current streak · ' + dayCount(who.days)}
      style={{
        opacity,
        flexDirection: stacked ? 'column' : 'row',
        alignItems: stacked ? 'flex-start' : 'center',
        gap: s.md,
        backgroundColor: c.wash,
        borderRadius: size.radius,
        padding: s.md,
      }}
    >
      <View
        style={{
          width: size.target - s.sm,
          height: size.target - s.sm,
          borderRadius: size.target,
          backgroundColor: c.leaf,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text style={[type.label, { color: c.onLeaf }]} maxFontSizeMultiplier={1.3}>
          {who.name.trim().slice(0, 1).toUpperCase()}
        </Text>
      </View>
      <View style={{ flex: stacked ? undefined : 1, gap: s.sm, alignItems: 'flex-start' }}>
        <Copy>{line}</Copy>
        {below && <Lamp days={who.days} />}
      </View>
      {!below && <Lamp days={who.days} />}
    </Animated.View>
  )
}

export function Welcome({
  id,
  offline,
  begin,
  back,
}: {
  id: string
  offline: boolean
  begin: () => void
  back: () => void
}) {
  const c = usePalette(),
    dark = useColorScheme() === 'dark'
  const { width, height, fontScale } = useWindowDimensions()
  const reduce = useReduceMotion()
  const [name, setName] = useState<string>()
  const [who, setWho] = useState<Companion | null | 'failed'>()
  const [typed, finish] = useState(false)
  useEffect(() => {
    let live = true
    displayName(id)
      .catch(() => '')
      .then((value) => {
        if (live) setName(value)
      })
    return () => {
      live = false
    }
  }, [id])
  useEffect(() => {
    if (offline) return
    let live = true
    companion(id)
      .then((value) => {
        if (live) setWho(value)
      })
      .catch(() => {
        if (live) setWho('failed')
      })
    return () => {
      live = false
    }
  }, [id, offline])
  const ready = name !== undefined && reduce !== undefined
  const hello = greeting(new Date().getHours(), name)
  useAnnounce(ready && hello)
  const still = !!reduce
  const rest = useFade(ready && (typed || still), still)
  const column = Math.min(width, size.max)
  const picture = Math.round(height * (fontScale >= 1.8 ? 0.3 : width <= 375 ? 0.5 : 0.55))
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.canvas }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, alignItems: 'center' }}>
        <View style={{ width: column, paddingHorizontal: s.edge, paddingTop: s.sm }}>
          <Action link label="Back to Bible reader" onPress={back}>
            Back
          </Action>
        </View>
        <Decorative style={{ width: column, height: picture }}>
          <Focus source={art.friends} width={column} height={picture} y={0.3} />
          {dark && (
            <View
              style={{
                position: 'absolute',
                width: column,
                height: picture,
                backgroundColor: c.night,
                opacity: 0.2,
              }}
            />
          )}
        </Decorative>
        <View
          style={{
            width: column,
            paddingHorizontal: s.edge,
            paddingBottom: s.xl,
            marginTop: -s.lg,
          }}
        >
          <Card>
            {ready ? (
              <Typed text={hello} still={still} done={() => finish(true)} />
            ) : (
              <View style={{ minHeight: type.title.lineHeight }} />
            )}
            {offline || who === 'failed' ? null : who === undefined ? (
              <View style={{ minHeight: size.target + s.md }} />
            ) : who ? (
              <Partner who={who} still={still} />
            ) : (
              <Copy>{copy.solo}</Copy>
            )}
            <Animated.View style={{ opacity: rest, gap: s.md }}>
              <Copy tone="quiet">{copy.breath}</Copy>
              <Action onPress={begin}>{copy.begin}</Action>
            </Animated.View>
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}
