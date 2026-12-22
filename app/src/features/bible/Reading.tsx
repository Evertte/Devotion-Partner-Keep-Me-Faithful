import { View } from 'react-native'
import { Copy, Notice, Choice, Group } from '../../ui/components'
import { space as s } from '../../ui/theme'
import { editions, read, type Edition, type Passage } from './scripture'
import type { Daily } from '../plans/daily'

export function Editions({
  selected,
  select,
}: {
  selected?: Edition
  select: (e: Edition) => void
}) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Translation">
      <Group>
        <Copy kind="label">Translation</Copy>
        {(['KJV', 'WEB'] as const).map((ed) => (
          <Choice
            key={ed}
            title={editions[ed]}
            selected={selected === ed}
            onPress={() => select(ed)}
          />
        ))}
      </Group>
    </View>
  )
}
export function Reading({
  edition,
  passage,
  rows = read(edition, passage),
  plan,
  measure,
}: {
  edition: Edition
  passage: Passage
  rows?: ReturnType<typeof read>
  plan?: Daily
  measure?: (verse: number, y: number) => void
}) {
  if (!rows) return <Copy tone="clay">We couldn’t find this passage on this device.</Copy>
  return (
    <Group gap={s.xl}>
      <View style={{ gap: s.md }}>
        {rows.map(({ number, text }) => (
          <View key={number} onLayout={(e) => measure?.(number, e.nativeEvent.layout.y)}>
            <Copy kind="reading" label={number + '. ' + text}>
              <Copy kind="detail" tone="quiet">
                {number}{' '}
              </Copy>
              {text}
            </Copy>
          </View>
        ))}
      </View>
      {plan && (
        <>
          <Group>
            <Copy kind="reference">Reflect</Copy>
            <Copy>{plan.prompt}</Copy>
          </Group>
          <Notice>
            <Copy kind="reference">Pray</Copy>
            {plan.prayer_points.map((point) => (
              <Copy key={point}>• {point}</Copy>
            ))}
          </Notice>
        </>
      )}
    </Group>
  )
}
