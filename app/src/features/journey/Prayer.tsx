import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Animated, Easing, Image, ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Action, Copy, Group, Notice, Page } from '../../ui/components'
import { Scheme, usePalette, space as s, size, type } from '../../ui/theme'
import { storage } from '../../data/storage'
import { art } from './art'
import { copy, prayerSeconds } from './logic'
import { Card, Decorative, native, useAnnounce, useFade, useReduceMotion } from './parts'

const last = copy.prayer.length
const orb = 168

function Zone({
  user,
  points,
  timer,
  sequence,
  counting,
  amen,
  back,
  backTo,
}: {
  user: string
  points: string[]
  timer: ReactNode
  sequence: boolean
  counting: boolean
  amen: () => void
  back: () => void
  backTo: string
}) {
  const c = usePalette()
  const reduce = useReduceMotion()
  const [step, setStep] = useState(sequence ? 0 : last)
  const [note, setNote] = useState(false)
  const light = useState(() => new Animated.Value(0.6))[0]
  const dawn = useState(() => new Animated.Value(sequence ? 0.6 : 0.2))[0]
  const card = step >= last || !!reduce
  // The sequence holds while the timer is paused, offline or waiting.
  useEffect(() => {
    if (card || reduce === undefined || !counting) return
    const ms = prayerSeconds[step] * 1000
    const moves = [
      step === 0 &&
        Animated.timing(dawn, { toValue: 0.2, duration: ms, useNativeDriver: native }),
      step === 1 &&
        Animated.timing(light, {
          toValue: 1.25,
          duration: ms,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: native,
        }),
      step === 2 &&
        Animated.timing(light, {
          toValue: 0.6,
          duration: ms,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: native,
        }),
    ].filter((x) => !!x)
    moves.forEach((m) => m.start())
    const timer = setTimeout(() => setStep((n) => n + 1), ms)
    return () => {
      clearTimeout(timer)
      moves.forEach((m) => m.stop())
    }
  }, [step, card, counting, reduce, light, dawn])
  useEffect(() => {
    if (!card) return
    dawn.setValue(0.2)
    light.setValue(0.6)
    let live = true
    const key = 'journey.lock.' + user
    storage
      .getItem(key)
      .then((seen) => {
        if (!live || seen) return
        setNote(true)
        void storage.setItem(key, '1').catch(() => {})
      })
      .catch(() => {})
    return () => {
      live = false
    }
  }, [card, user, dawn, light])
  const phrase = copy.prayer[Math.min(step, last - 1)]
  useAnnounce(reduce !== undefined && (card ? copy.prayer[last - 1] : phrase))
  const reveal = useFade(card, !!reduce || !sequence)
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.night }}>
      <Decorative style={StyleSheet.absoluteFill}>
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: dawn }]}>
          <Image source={art.dawn} resizeMode="cover" style={{ width: '100%', height: '100%' }} />
        </Animated.View>
      </Decorative>
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          paddingHorizontal: s.edge,
          paddingVertical: s.lg,
          gap: s.xl,
          width: '100%',
          maxWidth: size.max,
          alignSelf: 'center',
        }}
      >
        <Action link label={'Back to ' + backTo} onPress={back}>
          Back
        </Action>
        {timer}
        <View style={{ flexGrow: 1, justifyContent: 'center', gap: s.xl }}>
          {!card && (
            <Decorative style={{ alignItems: 'center', justifyContent: 'center', height: orb * 1.3 }}>
              <Animated.View
                style={{
                  width: orb,
                  height: orb,
                  alignItems: 'center',
                  justifyContent: 'center',
                  transform: [{ scale: light }],
                }}
              >
                {[1, 0.72, 0.44].map((part, i) => (
                  <View
                    key={part}
                    style={{
                      position: 'absolute',
                      width: orb * part,
                      height: orb * part,
                      borderRadius: orb,
                      backgroundColor: i === 2 ? c.goldInk : c.gold,
                      opacity: [0.16, 0.3, 0.95][i],
                    }}
                  />
                ))}
              </Animated.View>
            </Decorative>
          )}
          <Text
            accessibilityRole="header"
            style={[type.title, { color: c.onNight, textAlign: card ? 'left' : 'center' }]}
          >
            {card ? copy.prayer[last - 1] : phrase}
          </Text>
          {card && (
            <Animated.View style={{ opacity: reveal, gap: s.lg }}>
              <Card>
                <Copy kind="reference">Pray</Copy>
                {points.map((point) => (
                  <Copy key={point}>{points.length > 1 ? '• ' + point : point}</Copy>
                ))}
              </Card>
              <Action gold onPress={amen}>
                {copy.amen}
              </Action>
              {note && (
                <Copy kind="detail" tone="quiet">
                  {copy.lock}
                </Copy>
              )}
            </Animated.View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}
// Night with light text in both themes: everything inside reads the dark palette.
export function PrayerZone(props: React.ComponentProps<typeof Zone>) {
  return (
    <Scheme.Provider value="dark">
      <Zone {...props} />
    </Scheme.Provider>
  )
}

export function WordMessage({
  title,
  label,
  timer,
  counting,
  open,
  back,
  backTo,
}: {
  title: string
  label: string
  timer: ReactNode
  counting: boolean
  open: () => void
  back: () => void
  backTo: string
}) {
  const reduce = useReduceMotion()
  const opened = useRef(open)
  useEffect(() => {
    opened.current = open
  })
  // With Reduce Motion the card waits for the reader instead of moving on by itself.
  useEffect(() => {
    if (reduce !== false || !counting) return
    const timer = setTimeout(() => opened.current(), 3600)
    return () => clearTimeout(timer)
  }, [reduce, counting])
  useAnnounce(copy.before + '. ' + copy.slowly)
  const opacity = useFade(reduce !== undefined, !!reduce)
  return (
    <Page back={back} backTo={backTo}>
      <Copy kind="title" label={label}>
        {title}
      </Copy>
      {timer}
      <Animated.View style={{ opacity }}>
        <Card>
          <Copy kind="label" tone="goldInk">
            {copy.before}
          </Copy>
          <Copy kind="reference">{copy.slowly}</Copy>
          <Action onPress={open}>{copy.open}</Action>
        </Card>
      </Animated.View>
    </Page>
  )
}

export function Meditate({
  line,
  question,
  pray,
}: {
  line?: string
  question: string
  pray: () => void
}) {
  return (
    <Group>
      <Notice live={false}>
        <Copy kind="reference">Meditate</Copy>
        {line && <Copy kind="reading">{'“' + line + '”'}</Copy>}
        <Copy>{question}</Copy>
      </Notice>
      <Action link onPress={pray}>
        Back to prayer
      </Action>
    </Group>
  )
}
