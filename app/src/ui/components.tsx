import { useRouter } from 'expo-router'
import {
  type ComponentRef,
  type ReactNode,
  type Ref,
  useImperativeHandle,
  useEffect,
  useRef,
} from 'react'
import {
  AccessibilityInfo,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  type TextInputProps,
  View,
  useWindowDimensions,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { usePalette, space as s, size, type } from './theme'

type Props = { children: ReactNode }
export function Copy({
  children,
  kind = 'body',
  tone = 'ink',
  label,
  heading = false,
}: Props & {
  heading?: boolean
  kind?: keyof typeof type
  tone?: keyof ReturnType<typeof usePalette>
  label?: string
}) {
  const c = usePalette()
  return (
    <Text
      accessibilityLabel={label}
      accessibilityRole={
        heading || kind === 'title' || kind === 'reference' ? 'header' : undefined
      }
      style={[type[kind], { color: c[tone] }]}
    >
      {children}
    </Text>
  )
}
export function Group({ children, gap = s.sm }: { children: ReactNode; gap?: number }) {
  return <View style={{ gap }}>{children}</View>
}
export function Page({
  children,
  title,
  back,
  backTo,
  extra,
  scroll,
  onScroll,
}: Props & {
  title?: string
  back?: () => void
  backTo?: string
  extra?: ReactNode
  scroll?: Ref<ComponentRef<typeof ScrollView>>
  onScroll?: (offset: number, maxOffset: number) => void
}) {
  const c = usePalette(),
    { fontScale } = useWindowDimensions()
  useEffect(() => {
    if (title) AccessibilityInfo.announceForAccessibility(title)
  }, [title])
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.canvas }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          ref={scroll}
          onScroll={
            onScroll
              ? (e) =>
                  onScroll(
                    e.nativeEvent.contentOffset.y,
                    Math.max(
                      0,
                      e.nativeEvent.contentSize.height - e.nativeEvent.layoutMeasurement.height,
                    ),
                  )
              : undefined
          }
          scrollEventThrottle={32}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: fontScale > 1.2 ? s.lg : s.edge,
            paddingVertical: s.lg,
            gap: s.xl,
            width: '100%',
            maxWidth: size.max,
            alignSelf: 'center',
          }}
        >
          {(back || extra) && (
            <View
              style={{
                flexDirection: fontScale > 1.2 ? 'column' : 'row',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: s.sm,
              }}
            >
              {back ? (
                <Action link label={backTo ? 'Back to ' + backTo : 'Back'} onPress={back}>
                  Back
                </Action>
              ) : (
                <View />
              )}
              {extra}
            </View>
          )}
          {title && <Copy kind="title">{title}</Copy>}
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}
export function Action({
  children,
  buttonRef,
  onPress,
  link = false,
  disabled = false,
  label,
  busy = false,
  gold = false,
}: {
  children: string
  buttonRef?: Ref<ComponentRef<typeof Pressable>>
  onPress: () => void
  link?: boolean
  gold?: boolean
  disabled?: boolean
  label?: string
  busy?: boolean
}) {
  const c = usePalette()
  return (
    <Pressable
      ref={buttonRef}
      accessibilityRole="button"
      accessibilityLabel={label ?? children}
      accessibilityState={{ disabled: disabled || busy, busy }}
      disabled={disabled || busy}
      onPress={onPress}
      style={({ pressed }) => ({
        backgroundColor: link ? (pressed ? c.wash : 'transparent') : gold ? c.gold : c.leaf,
        minHeight: link ? size.target : size.control,
        minWidth: size.target,
        paddingHorizontal: link ? 0 : s.lg,
        paddingVertical: s.md,
        justifyContent: 'center',
        alignItems: link ? 'flex-start' : 'center',
        borderRadius: size.radius,
      })}
    >
      {({ pressed }) => (
        <Text
          style={[
            type.label,
            {
              color: link ? c.leaf : gold ? c.onGold : c.onLeaf,
              textDecorationLine: pressed || link ? 'underline' : 'none',
              textAlign: link ? 'left' : 'center',
            },
          ]}
        >
          {children}
        </Text>
      )}
    </Pressable>
  )
}
export function Field({
  label,
  error,
  inputRef,
  ...props
}: TextInputProps & {
  label: string
  error?: string
  inputRef?: Ref<ComponentRef<typeof TextInput>>
}) {
  const c = usePalette()
  const ref = useRef<ComponentRef<typeof TextInput>>(null)
  useImperativeHandle(inputRef, () => ref.current!)
  useEffect(() => {
    if (error) ref.current?.focus()
  }, [error])
  return (
    <Group gap={s.xs}>
      <Copy kind="label">{label}</Copy>
      <TextInput
        ref={ref}
        accessibilityLabel={label}
        accessibilityHint={error}
        style={[
          type.body,
          {
            minHeight: size.control,
            backgroundColor: c.surface,
            borderRadius: size.radius,
            borderWidth: size.stroke,
            borderColor: error ? c.clay : c.line,
            padding: s.md,
            color: c.ink,
          },
        ]}
        {...props}
      />
      {error && <ErrorText message={error} />}
    </Group>
  )
}
export function ErrorText({ message }: { message?: string }) {
  useEffect(() => {
    if (message) AccessibilityInfo.announceForAccessibility(message)
  }, [message])
  return message ? (
    <Text accessibilityRole="alert">
      <Copy tone="clay">{message}</Copy>
    </Text>
  ) : null
}
export function Notice({ children, live = true }: Props & { live?: boolean }) {
  const c = usePalette()
  return (
    <View
      accessibilityLiveRegion={live ? 'polite' : 'none'}
      style={{ backgroundColor: c.wash, borderRadius: size.panel, padding: s.lg, gap: s.sm }}
    >
      {children}
    </View>
  )
}
export function Choice({
  title,
  detail,
  selected,
  onPress,
}: {
  title: string
  detail?: string
  selected: boolean
  onPress: () => void
}) {
  const c = usePalette(),
    { fontScale } = useWindowDimensions()
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={{
        minHeight: size.choice,
        padding: s.lg,
        borderWidth: selected ? size.selected : size.stroke,
        borderColor: selected ? c.leaf : c.line,
        borderRadius: size.radius,
        backgroundColor: selected ? c.wash : c.surface,
        flexDirection: fontScale > 1.6 ? 'column' : 'row',
        gap: s.md,
      }}
    >
      <View
        style={{
          marginTop: s.xs,
          width: size.icon,
          height: size.icon,
          borderRadius: size.icon / 2,
          borderWidth: size.selected,
          borderColor: selected ? c.leaf : c.line,
          padding: size.selected,
        }}
      >
        {selected && (
          <View style={{ flex: 1, borderRadius: size.icon, backgroundColor: c.leaf }} />
        )}
      </View>
      <View style={{ flexShrink: 1, gap: s.xs }}>
        <Copy kind="label">{title}</Copy>
        {detail && <Copy tone="quiet">{detail}</Copy>}
      </View>
    </Pressable>
  )
}
export function Mark() {
  const c = usePalette()
  return (
    <View
      accessible={false}
      style={{ alignSelf: 'center', alignItems: 'center', marginTop: s.xl }}
    >
      <View
        style={{
          width: s.xxl,
          height: s.lg,
          borderTopLeftRadius: s.lg,
          borderTopRightRadius: s.lg,
          backgroundColor: c.leaf,
        }}
      />
      <View style={{ flexDirection: 'row' }}>
        {[-1, 1].map((n) => (
          <View
            key={n}
            style={{
              width: s.xxl,
              height: s.md,
              backgroundColor: c.canvas,
              borderTopWidth: size.selected,
              borderBottomWidth: size.selected,
              borderColor: c.leaf,
              transform: [{ rotate: n * -10 + 'deg' }],
            }}
          />
        ))}
      </View>
    </View>
  )
}
export function Recovery({
  text,
  retry,
  signIn,
  logout,
}: {
  text: string
  retry: () => void
  signIn?: () => void
  logout?: () => void
}) {
  const router = useRouter()
  return (
    <Page>
      <Copy tone="clay">{text}</Copy>
      <Action onPress={retry}>Try again</Action>
      {signIn && (
        <Action link onPress={signIn}>
          Sign in
        </Action>
      )}
      {logout && (
        <Action link onPress={logout}>
          Sign out
        </Action>
      )}
      <Action link onPress={() => router.push('/reader')}>
        Read the Bible offline
      </Action>
    </Page>
  )
}
