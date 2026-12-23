import { Box, Column, Row, Spacer, Text } from '@expo/ui/jetpack-compose'
import {
  background,
  cornerRadius,
  fillMaxSize,
  height,
  openURL,
  paddingAll,
  size,
  width,
} from '@expo/ui/jetpack-compose/modifiers'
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
  const root = [
    fillMaxSize(),
    background(ground),
    cornerRadius(24),
    paddingAll(14),
    openURL('devotionpartner://'),
  ]
  if (props.state === 'empty')
    return (
      <Column modifiers={root} verticalArrangement="center" horizontalAlignment="center">
        <Column horizontalAlignment="center">
<Row verticalAlignment="bottom">
          <Column horizontalAlignment="center">
            <Box modifiers={[size(14, 14), background(leaf), cornerRadius(7)]} />
            <Spacer modifiers={[height(3)]} />
            <Box modifiers={[size(16, 26), background(leaf), cornerRadius(8)]} />
          </Column>
          <Spacer modifiers={[width(5)]} />
          <Column horizontalAlignment="center">
            <Box modifiers={[size(14, 14), background(gold), cornerRadius(7)]} />
            <Spacer modifiers={[height(3)]} />
            <Box modifiers={[size(16, 24), background(gold), cornerRadius(8)]} />
          </Column>
        </Row>
        <Spacer modifiers={[height(4)]} />
<Box modifiers={[size(48, 3), background(leaf), cornerRadius(2)]} />
</Column>
        <Spacer modifiers={[height(10)]} />
        <Text color={ink} style={{ fontSize: 13, fontWeight: '600', textAlign: 'center' }}>
          {props.message}
        </Text>
      </Column>
    )
  return (
    <Column modifiers={root}>
      <Text color={leaf} style={{ fontSize: 12, fontWeight: 'bold' }}>
        Pray
      </Text>
      <Text color={quiet} style={{ fontSize: 11 }}>
        {props.date}
      </Text>
      <Spacer modifiers={[height(4)]} />
      <Text
        color={ink}
        maxLines={4}
        overflow="ellipsis"
        style={{ fontSize: 15, fontFamily: 'serif' }}
      >
        {props.prayer}
      </Text>
      {props.count ? <Spacer modifiers={[height(6)]} /> : null}
      {props.count ? (
        <Row verticalAlignment="center">
          <Box modifiers={[size(8, 8), background(gold), cornerRadius(4)]} />
          <Spacer modifiers={[width(5)]} />
          <Text color={ink} style={{ fontSize: 12, fontWeight: '600' }}>
            {props.count}
          </Text>
        </Row>
      ) : null}
    </Column>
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
  const root = [
    fillMaxSize(),
    background(ground),
    cornerRadius(24),
    paddingAll(14),
    openURL('devotionpartner://'),
  ]
  if (props.state === 'empty')
    return (
      <Row modifiers={root} verticalAlignment="center" horizontalArrangement="center">
        <Column horizontalAlignment="center">
<Row verticalAlignment="bottom">
          <Column horizontalAlignment="center">
            <Box modifiers={[size(16, 16), background(leaf), cornerRadius(8)]} />
            <Spacer modifiers={[height(3)]} />
            <Box modifiers={[size(18, 30), background(leaf), cornerRadius(9)]} />
          </Column>
          <Spacer modifiers={[width(5)]} />
          <Column horizontalAlignment="center">
            <Box modifiers={[size(16, 16), background(gold), cornerRadius(8)]} />
            <Spacer modifiers={[height(3)]} />
            <Box modifiers={[size(18, 28), background(gold), cornerRadius(9)]} />
          </Column>
        </Row>
        <Spacer modifiers={[height(4)]} />
<Box modifiers={[size(48, 3), background(leaf), cornerRadius(2)]} />
</Column>
        <Spacer modifiers={[width(14)]} />
        <Text color={ink} style={{ fontSize: 15, fontWeight: '600' }}>
          {props.message}
        </Text>
      </Row>
    )
  const detail = props.state === 'word' ? props.verse : props.message
  return (
    <Column modifiers={root}>
      <Row verticalAlignment="center">
        <Text color={leaf} style={{ fontSize: 12, fontWeight: 'bold' }}>
          {props.title}
        </Text>
        <Spacer modifiers={[width(8)]} />
        <Text color={quiet} style={{ fontSize: 11 }}>
          {props.date}
        </Text>
      </Row>
      <Spacer modifiers={[height(4)]} />
      {props.reference ? (
        <Text
          color={ink}
          maxLines={1}
          overflow="ellipsis"
          style={{ fontSize: 17, fontWeight: '600', fontFamily: 'serif' }}
        >
          {props.reference}
        </Text>
      ) : null}
      {detail ? (
        <Text
          color={ink}
          maxLines={4}
          overflow="ellipsis"
          style={{ fontSize: 15, fontFamily: 'serif' }}
        >
          {detail}
        </Text>
      ) : null}
    </Column>
  )
}

const pray = createWidget(names.pray, Pray, EMPTY)
const word = createWidget(names.word, Word, EMPTY)

/** Android shows one dated entry and keeps it until the app next opens. */
export function apply(entries: Entry[]) {
  if (!entries[0]) return
  pray.updateSnapshot(entries[0].props)
  word.updateSnapshot(entries[0].props)
}
