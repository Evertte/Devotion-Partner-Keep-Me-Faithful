import { useState, type ReactNode } from 'react'
import { Image, Text, View, useColorScheme, useWindowDimensions } from 'react-native'
import { Copy } from '../../ui/components'
import { usePalette, space as s, size, type } from '../../ui/theme'
import type { Database } from '../../data/database.types'
import { art } from './art'
import { copy, mornings, roadLine, roadSteps } from './logic'
import { ratio, steps as places } from './positions'
import { Decorative } from './parts'

const marker = 28
const friends = 44
const sign = 96

function Sign({ label, faint }: { label: string; faint?: boolean }) {
  const c = usePalette()
  return (
    <View style={{ width: sign, alignItems: 'center', opacity: faint ? 0.7 : 1 }}>
      <View
        style={{
          backgroundColor: c.gold,
          borderRadius: s.xs,
          paddingHorizontal: s.sm,
          paddingVertical: 2,
        }}
      >
        <Text
          style={[type.detail, { color: c.onGold, fontWeight: '700' }]}
          maxFontSizeMultiplier={1.2}
        >
          {label}
        </Text>
      </View>
      <View style={{ width: 3, height: s.lg, backgroundColor: c.onGold }} />
    </View>
  )
}

type Streak = Database['public']['Tables']['streaks']['Row']
// The road is decorative. The count and the line under it carry the meaning.
export function Road({
  streak,
  date,
  children,
}: {
  streak?: Streak
  date: string
  children?: ReactNode
}) {
  const c = usePalette(),
    dark = useColorScheme() === 'dark'
  const { fontScale } = useWindowDimensions()
  const [column, measure] = useState(0)
  const large = fontScale >= 1.8
  const height = large ? 240 : column / ratio
  const width = large ? 240 * ratio : column
  const road = streak ? roadSteps(streak.current_days) : null
  const at = (i: number, box: number, dx = 0, dy = 0) => ({
    position: 'absolute' as const,
    left: Math.min(Math.max(places[i][0] * width - box / 2 + dx, 0), width - box),
    top: Math.min(Math.max(places[i][1] * height - dy, 0), height - box - 2),
  })
  return (
    <View
      accessibilityLiveRegion="polite"
      style={{ gap: s.sm }}
      onLayout={(e) => measure(e.nativeEvent.layout.width)}
    >
      <Copy kind="label">{copy.road}</Copy>
      {streak && streak.current_days > 0 && (
        <Copy kind="reference">{mornings(streak.current_days)}</Copy>
      )}
      {road && width > 0 && (
        <Decorative
          style={{
            width,
            height,
            alignSelf: 'center',
            borderRadius: size.panel,
            overflow: 'hidden',
          }}
        >
          <Image
            source={dark ? art.roadDark : art.road}
            resizeMode="cover"
            style={{ width, height }}
          />
          <View style={at(road.later.at, sign, 0, 44)}>
            <Sign label={road.later.label} faint />
          </View>
          <View style={at(road.sign.at, sign, 0, 44)}>
            <Sign label={road.sign.label} />
          </View>
          {road.steps.map((n, i) => (
            <View
              key={n}
              style={[
                at(i, marker, 0, marker / 2),
                {
                  width: marker,
                  height: marker,
                  borderRadius: marker / 2,
                  backgroundColor: c.leaf,
                  alignItems: 'center',
                  justifyContent: 'center',
                },
              ]}
            >
              {!large && (
                <Text
                  allowFontScaling={false}
                  style={{ color: c.onLeaf, fontWeight: '700', fontSize: n > 99 ? 11 : 13 }}
                >
                  {n}
                </Text>
              )}
            </View>
          ))}
          <View
            style={[
              at(road.friends, friends, places[road.friends][0] > 0.5 ? -40 : 40, friends + 4),
              {
                width: friends,
                height: friends,
                borderRadius: friends / 2,
                borderWidth: 2,
                borderColor: c.surface,
                overflow: 'hidden',
              },
            ]}
          >
            <Image
              source={art.friends}
              resizeMode="cover"
              style={{ width: friends - 4, height: friends - 4 }}
            />
          </View>
        </Decorative>
      )}
      {streak && (
        <Copy tone="quiet">
          {roadLine(streak.current_days, streak.consecutive_misses, streak.last_complete === date)}
        </Copy>
      )}
      {children}
    </View>
  )
}
