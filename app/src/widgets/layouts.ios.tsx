import {
  Capsule,
  Circle,
  HStack,
  Image,
  Spacer,
  Text,
  UnevenRoundedRectangle,
  VStack,
} from '@expo/ui/swift-ui'
import {
  containerBackground,
  font,
  foregroundStyle,
  frame,
  lineLimit,
  multilineTextAlignment,
  widgetURL,
} from '@expo/ui/swift-ui/modifiers'
import { createWidget, type WidgetEnvironment } from 'expo-widgets'
import { EMPTY, names, type Entry, type WidgetProps } from './props'

// A widget function is sent to the Home Screen as text, so it can't use anything
// declared outside itself. Colors repeat ui/theme.ts (Canvas light, Surface dark)
// and the link repeats `link` in props.ts.
function Pray(props: WidgetProps, env: WidgetEnvironment) {
  'widget'
  const dark = env.colorScheme === 'dark'
  const ground = dark ? '#1B2B26' : '#FAF8F1'
  const ink = dark ? '#F3F6EB' : '#192F28'
  const quiet = dark ? '#C0CFC4' : '#486158'
  const leaf = dark ? '#9DE4BA' : '#17543F'
  const gold = '#E8A33D'
  const root = [containerBackground(ground, 'widget'), widgetURL('devotionpartner://')]
  if (props.state === 'empty')
    return (
      <VStack spacing={10} modifiers={root}>
        <VStack spacing={4}>
<HStack spacing={5} alignment="bottom">
          <VStack spacing={3}>
            <Circle modifiers={[foregroundStyle(leaf), frame({ width: 14, height: 14 })]} />
            <UnevenRoundedRectangle
              topLeadingRadius={8}
              topTrailingRadius={8}
              modifiers={[foregroundStyle(leaf), frame({ width: 16, height: 26 })]}
            />
          </VStack>
          <VStack spacing={3}>
            <Circle modifiers={[foregroundStyle(gold), frame({ width: 14, height: 14 })]} />
            <UnevenRoundedRectangle
              topLeadingRadius={8}
              topTrailingRadius={8}
              modifiers={[foregroundStyle(gold), frame({ width: 16, height: 24 })]}
            />
          </VStack>
        </HStack>
        <Capsule modifiers={[foregroundStyle(leaf), frame({ width: 52, height: 3 })]} />
</VStack>
        <Text
          modifiers={[
            font({ size: 13, weight: 'semibold' }),
            foregroundStyle(ink),
            multilineTextAlignment('center'),
          ]}
        >
          {props.message}
        </Text>
      </VStack>
    )
  return (
    <VStack alignment="leading" spacing={4} modifiers={root}>
      <HStack>
        <Text modifiers={[font({ size: 12, weight: 'bold' }), foregroundStyle(leaf)]}>Pray</Text>
        <Spacer />
        <Text modifiers={[font({ size: 11 }), foregroundStyle(quiet)]}>{props.date}</Text>
      </HStack>
      <Text modifiers={[font({ size: 15, design: 'serif' }), foregroundStyle(ink), lineLimit(4)]}>
        {props.prayer}
      </Text>
      <Spacer />
      {props.count ? (
        <HStack spacing={4}>
          <Image systemName="flame.fill" size={12} color={gold} />
          <Text modifiers={[font({ size: 12, weight: 'semibold' }), foregroundStyle(ink)]}>
            {props.count}
          </Text>
          <Spacer />
        </HStack>
      ) : null}
    </VStack>
  )
}

function Word(props: WidgetProps, env: WidgetEnvironment) {
  'widget'
  const dark = env.colorScheme === 'dark'
  const ground = dark ? '#1B2B26' : '#FAF8F1'
  const ink = dark ? '#F3F6EB' : '#192F28'
  const quiet = dark ? '#C0CFC4' : '#486158'
  const leaf = dark ? '#9DE4BA' : '#17543F'
  const gold = '#E8A33D'
  const root = [containerBackground(ground, 'widget'), widgetURL('devotionpartner://')]
  if (props.state === 'empty')
    return (
      <HStack spacing={14} modifiers={root}>
        <VStack spacing={4}>
<HStack spacing={5} alignment="bottom">
          <VStack spacing={3}>
            <Circle modifiers={[foregroundStyle(leaf), frame({ width: 16, height: 16 })]} />
            <UnevenRoundedRectangle
              topLeadingRadius={9}
              topTrailingRadius={9}
              modifiers={[foregroundStyle(leaf), frame({ width: 18, height: 30 })]}
            />
          </VStack>
          <VStack spacing={3}>
            <Circle modifiers={[foregroundStyle(gold), frame({ width: 16, height: 16 })]} />
            <UnevenRoundedRectangle
              topLeadingRadius={9}
              topTrailingRadius={9}
              modifiers={[foregroundStyle(gold), frame({ width: 18, height: 28 })]}
            />
          </VStack>
        </HStack>
        <Capsule modifiers={[foregroundStyle(leaf), frame({ width: 52, height: 3 })]} />
</VStack>
        <Text modifiers={[font({ size: 15, weight: 'semibold' }), foregroundStyle(ink)]}>
          {props.message}
        </Text>
      </HStack>
    )
  const detail = props.state === 'word' ? props.verse : props.message
  return (
    <VStack alignment="leading" spacing={4} modifiers={root}>
      <HStack>
        <Text modifiers={[font({ size: 12, weight: 'bold' }), foregroundStyle(leaf)]}>
          {props.title}
        </Text>
        <Spacer />
        <Text modifiers={[font({ size: 11 }), foregroundStyle(quiet)]}>{props.date}</Text>
      </HStack>
      {props.reference ? (
        <Text
          modifiers={[
            font({ size: 17, weight: 'semibold', design: 'serif' }),
            foregroundStyle(ink),
            lineLimit(1),
          ]}
        >
          {props.reference}
        </Text>
      ) : null}
      {detail ? (
        <Text modifiers={[font({ size: 15, design: 'serif' }), foregroundStyle(ink), lineLimit(4)]}>
          {detail}
        </Text>
      ) : null}
      <Spacer />
    </VStack>
  )
}

const pray = createWidget(names.pray, Pray, EMPTY)
const word = createWidget(names.word, Word, EMPTY)

/** The first entry shows now. Later entries wait on the Home Screen for their time. */
export function apply(entries: Entry[]) {
  pray.updateTimeline(entries)
  word.updateTimeline(entries)
}
