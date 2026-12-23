import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  AccessibilityInfo,
  Animated,
  Image,
  Platform,
  Text,
  View,
  type ImageSourcePropType,
} from 'react-native'
import { usePalette, space as s, size, type } from '../../ui/theme'

export const native = Platform.OS !== 'web'

// Undefined until the setting is known, so nothing starts moving before then.
export function useReduceMotion() {
  const [reduce, set] = useState<boolean>()
  useEffect(() => {
    let live = true
    AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => {
        if (live) set(value)
      })
      .catch(() => {
        if (live) set(false)
      })
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', set)
    return () => {
      live = false
      sub.remove()
    }
  }, [])
  return reduce
}
export function useAnnounce(phrase: string | false | undefined) {
  useEffect(() => {
    if (phrase) AccessibilityInfo.announceForAccessibility(phrase)
  }, [phrase])
}

// Art never reaches a screen reader. The words beside it carry the meaning.
export function Decorative({
  children,
  style,
}: {
  children?: ReactNode
  style?: React.ComponentProps<typeof View>['style']
}) {
  return (
    <View
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      style={style}
    >
      {children}
    </View>
  )
}
export function Card({ children }: { children: ReactNode }) {
  const c = usePalette()
  return (
    <View
      style={{
        backgroundColor: c.surface,
        borderRadius: size.panel,
        borderWidth: size.stroke,
        borderColor: c.wash,
        padding: s.lg,
        gap: s.md,
      }}
    >
      {children}
    </View>
  )
}
// Fills a box the way "cover" does, but keeps a chosen point of the picture in view.
export function Focus({
  source,
  width,
  height,
  x = 0.5,
  y = 0.5,
}: {
  source: ImageSourcePropType
  width: number
  height: number
  x?: number
  y?: number
}) {
  const found = Image.resolveAssetSource?.(source)
  const w = found?.width || width,
    h = found?.height || height
  const scale = Math.max(width / w, height / h)
  const sw = w * scale,
    sh = h * scale
  const shift = (full: number, box: number, at: number) =>
    -Math.min(Math.max(full * at - box / 2, 0), full - box)
  return (
    <View style={{ width, height, overflow: 'hidden' }}>
      <Image
        source={source}
        accessible={false}
        resizeMode="cover"
        style={{
          position: 'absolute',
          width: sw,
          height: sh,
          left: shift(sw, width, x),
          top: shift(sh, height, y),
        }}
      />
    </View>
  )
}
// Words appear one at a time. Layout and the spoken phrase are whole from the start.
export function Typed({
  text,
  kind = 'title',
  still,
  done,
}: {
  text: string
  kind?: keyof typeof type
  still: boolean
  done?: () => void
}) {
  const c = usePalette()
  const words = text.split(' ')
  const [ticks, show] = useState(0)
  const finished = useRef(done)
  useEffect(() => {
    finished.current = done
  })
  const total = words.length
  useEffect(() => {
    if (still) {
      finished.current?.()
      return
    }
    let n = 0
    const timer = setInterval(() => {
      n++
      show(n)
      if (n >= total) {
        clearInterval(timer)
        finished.current?.()
      }
    }, 260)
    return () => clearInterval(timer)
  }, [text, still, total])
  const shown = still ? total : ticks
  return (
    <Text
      accessibilityRole={kind === 'title' ? 'header' : undefined}
      accessibilityLabel={text}
      style={[type[kind], { color: c.ink }]}
    >
      {words.slice(0, shown).join(' ')}
      {shown < total && (
        <Text style={{ color: 'transparent' }}>
          {(shown ? ' ' : '') + words.slice(shown).join(' ')}
        </Text>
      )}
    </Text>
  )
}
export function useFade(visible: boolean, still: boolean, duration = 400) {
  const value = useState(() => new Animated.Value(visible && still ? 1 : 0))[0]
  useEffect(() => {
    if (!visible) return
    if (still) {
      value.setValue(1)
      return
    }
    const run = Animated.timing(value, { toValue: 1, duration, useNativeDriver: native })
    run.start()
    return () => run.stop()
  }, [visible, still, duration, value])
  return value
}
