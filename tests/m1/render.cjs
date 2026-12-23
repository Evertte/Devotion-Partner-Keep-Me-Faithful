// Host doubles for the React integration checks. Real components, account repository,
// calendar, SecureStore chunking and scheduling run in an isolated test process.
const assert = require('node:assert/strict')
const React = require('react')
const { create, act } = require('react-test-renderer')
const Module = require('node:module')
const plan = require('../../app/assets/plan.json')
globalThis.IS_REACT_ACT_ENVIRONMENT = true
globalThis.React = React
globalThis.requestAnimationFrame = (cb) => cb()
const noop = () => {}
const listener = { remove: noop }
const platform = {}
const events = new Set()
const responses = new Set()
const pending = new Map(),
  store = new Map()
const profiles = new Map(),
  settings = new Map()
const runtime = {}
const router = {
  push: (route) => {
    runtime.route = route
  },
  canGoBack: () => true,
  dismissTo: () => {
    runtime.route = null
  },
  back: noop,
}
const notification = {
  AndroidImportance: { DEFAULT: 1, NONE: 0 },
  SchedulableTriggerInputTypes: { DATE: 'date' },
  addNotificationResponseReceivedListener(callback) {
    responses.add(callback)
    return { remove: () => responses.delete(callback) }
  },
  setNotificationHandler: noop,
  getPermissionsAsync: async () => runtime.permission,
  requestPermissionsAsync: async () => {
    runtime.asks++
    return (runtime.permission = { granted: true })
  },
  setNotificationChannelAsync: async () => {},
  getNotificationChannelAsync: async () => ({ importance: runtime.channel }),
  getAllScheduledNotificationsAsync: async () => [...pending.values()],
  cancelScheduledNotificationAsync: async (id) => pending.delete(id),
  scheduleNotificationAsync: async (request) => {
    if (runtime.scheduleFailure) throw Error('schedule')
    pending.set(request.identifier, request)
  },
}
function user(id) {
  return { id, user_metadata: { display_name: id } }
}
function authenticate(id) {
  runtime.session = id ? { user: user(id) } : null
  runtime.authChange(id ? 'SIGNED_IN' : 'SIGNED_OUT', runtime.session)
}
const auth = {
  startAutoRefresh: noop,
  stopAutoRefresh: noop,
  onAuthStateChange(callback) {
    runtime.authChange = callback
    callback('INITIAL_SESSION', runtime.session)
    return { data: { subscription: { unsubscribe: noop } } }
  },
  getSession: async () => ({
    data: { session: runtime.session },
    error: runtime.failRestore ? Error('restore') : null,
  }),
  async signUp({ options }) {
    runtime.registrations++
    const id = options.data.display_name
    if (!runtime.verify) authenticate(id)
    return { data: { user: user(id), session: runtime.session } }
  },
  async signInWithPassword({ email }) {
    authenticate(email.split('@')[0])
    return { data: { session: runtime.session } }
  },
  async signOut() {
    authenticate(null)
    return {}
  },
}
const backend = {
  auth,
  from(table) {
    const data = table === 'profiles' ? profiles : settings
    let payload,
      id = runtime.session.user.id
    return {
      eq(_, value) {
        id = value
        return this
      },
      select() {
        return this
      },
      insert(row) {
        payload = row
        return this
      },
      update(row) {
        payload = row
        return this
      },
      single() {
        return this
      },
      maybeSingle() {
        return this
      },
      async throwOnError() {
        if (runtime.failRead) throw Error('read')
        if (table === 'plans') return { data: plan }
        if (payload) {
          if (runtime.failWrite) throw Error('write')
          data.set(id, { ...data.get(id), ...payload, user_id: id })
        }
        return { data: data.get(id) ?? null }
      },
    }
  },
  rpc(name, args) {
    runtime.rpcNames.push(name)
    if (name === 'solo_prompt') return { throwOnError: async () => ({ data: false }) }
    assert.equal(name, 'save_devotion_settings')
    runtime.saves++
    const id = runtime.session.user.id
    return {
      single() {
        return this
      },
      async throwOnError() {
        if (runtime.failWrite) throw Error('write')
        const row = {
          user_id: id,
          zone: args.p_zone,
          local_time: args.p_local_time,
          minutes: args.p_minutes ?? null,
          plan_id: args.p_plan_id ?? null,
        }
        settings.set(id, row)
        return { data: row }
      },
    }
  },
}
// M4 motion doubles. A timed animation reaches its end value after its delay and
// duration on the host timers, so a test that controls setTimeout controls motion.
let listeners = 0
class Value {
  constructor(value) {
    this.value = value
    this.watchers = new Map()
  }
  setValue(value) {
    this.value = value
    for (const watch of [...this.watchers.values()]) watch({ value })
  }
  interpolate() {
    return this
  }
  addListener(watch) {
    this.watchers.set(++listeners, watch)
    return listeners
  }
  removeListener(id) {
    this.watchers.delete(id)
  }
}
function timing(value, config) {
  let handle
  return {
    start(done) {
      runtime.animations = (runtime.animations ?? 0) + 1
      handle = setTimeout(
        () => {
          value.setValue(config.toValue)
          done?.({ finished: true })
        },
        (config.delay ?? 0) + (config.duration ?? 0),
      )
    },
    stop() {
      clearTimeout(handle)
    },
  }
}
function sequence(list) {
  let current,
    stopped = false
  return {
    start(done) {
      let i = 0
      stopped = false
      const next = () => {
        if (stopped) return
        if (i >= list.length) return done?.({ finished: true })
        current = list[i++]
        current.start(next)
      }
      next()
    },
    stop() {
      stopped = true
      current?.stop()
    },
  }
}
const same = (x) => x
const motion = new Set()
// Bundled pictures load as a small record instead of being parsed as code.
for (const kind of ['.jpg', '.png'])
  Module._extensions[kind] = (module, file) => {
    module.exports = { picture: file.split('/').pop() }
  }
// Every set of entries the app hands to the Home Screen widget, in order.
const widget = []
const layouts = {
  apply(entries) {
    widget.push(entries.map((e) => ({ at: e.date.getTime(), props: { ...e.props } })))
  },
}
const modules = {
  react: React,
  'react/jsx-runtime': require('react/jsx-runtime'),
  'react-native': {
    Text: 'text',
    View: 'view',
    TextInput: 'input',
    ScrollView: 'scroll',
    KeyboardAvoidingView: 'keyboard',
    Pressable: (props) =>
      React.createElement(
        'button',
        props,
        typeof props.children === 'function' ? props.children({ pressed: false }) : props.children,
      ),
    Platform: platform,
    Image: Object.assign((props) => React.createElement('image', props), {
      resolveAssetSource: () => ({ width: 1300, height: 1800 }),
    }),
    StyleSheet: { absoluteFill: {}, create: same },
    Easing: { out: same, inOut: same, cubic: same, ease: same },
    Animated: {
      Value,
      View: 'view',
      Text: 'text',
      timing,
      sequence,
      loop: (animation, { iterations = 1 } = {}) => sequence(Array(iterations).fill(animation)),
    },
    useColorScheme: () => runtime.scheme ?? null,
    useWindowDimensions: () => ({ width: 375, height: 667, fontScale: runtime.fontScale ?? 1 }),
    AccessibilityInfo: {
      announceForAccessibility: (message) => runtime.announcements.push(message),
      sendAccessibilityEvent: (target, event) =>
        runtime.accessibilityEvents.push([target.label, event]),
      isReduceMotionEnabled: async () => {
        if (runtime.failMotion) throw Error('motion')
        return runtime.reduceMotion
      },
      addEventListener(_, callback) {
        motion.add(callback)
        return { remove: () => motion.delete(callback) }
      },
    },
    AppState: {
      addEventListener(_, cb) {
        events.add(cb)
        return { remove: () => events.delete(cb) }
      },
    },
    BackHandler: { addEventListener: () => listener },
  },
  'react-native-safe-area-context': { SafeAreaView: 'safe' },
  'expo-router': {
    useRouter: () => router,
    useFocusEffect: noop,
    useLocalSearchParams: () => runtime.route?.params ?? {},
  },
  'expo-secure-store': {
    getItemAsync: async (key) => store.get(key) ?? null,
    setItemAsync: async (key, value) => store.set(key, value),
    deleteItemAsync: async (key) => store.delete(key),
  },
  'expo-notifications': notification,
  '@react-native-community/datetimepicker': 'picker',
  '@react-native-community/netinfo': { useNetInfo: () => ({ isConnected: !runtime.offline }) },
  'react-native-url-polyfill/auto': {},
  '@supabase/supabase-js': { createClient: () => backend },
}
const original = Module._load
Module._load = function (name, ...args) {
  return Object.hasOwn(modules, name) ? modules[name] : original.call(this, name, ...args)
}
// The widget module is loaded on first use, after the doubles above are removed.
// Only that one request, from widgets/sync.ts, is answered with the recorder.
function withWidget(name, parent, ...args) {
  if (name === './layouts' && parent?.filename?.endsWith('/widgets/sync.ts')) return layouts
  return original.call(this, name, parent, ...args)
}
process.env.EXPO_PUBLIC_SUPABASE_URL = process.env.M1_NO_BACKEND ? '' : 'https://example.invalid'
process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_fixture'
const Launch = require('../../app/src/app/index.tsx').default
const Reader = require('../../app/src/app/reader.tsx').default
const { storage } = require('../../app/src/data/storage.ts')
Module._load = withWidget

function setup(t, os = 'android') {
  for (const m of [settings, profiles, store, pending]) m.clear()
  widget.length = 0
  for (const key in runtime) delete runtime[key]
  Object.assign(runtime, {
    session: null,
    permission: { granted: true },
    asks: 0,
    saves: 0,
    rpcNames: [],
    registrations: 0,
    announcements: [],
    accessibilityEvents: [],
    channel: 1,
    // Reduce Motion is on unless a test turns it off: each journey screen shows its
    // final state at once. tests/m4 covers the moving sequence with controlled timers.
    reduceMotion: true,
  })
  platform.OS = os
  let tree
  async function close() {
    if (tree) await act(async () => tree.unmount())
    tree = null
  }
  t.after(close)
  async function mount(Component = Launch, props = {}) {
    await close()
    await act(async () => {
      tree = create(React.createElement(Component, props), {
        createNodeMock: (node) =>
          node.type === 'button' ? { label: node.props.accessibilityLabel } : null,
      })
    })
  }
  const all = (type) => tree.root.findAllByType(type)
  const text = () =>
    all('text')
      .map((x) => x.children.filter((c) => typeof c === 'string').join(''))
      .join('\n')
  const labels = () =>
    all('button')
      .map((x) => x.props.accessibilityLabel)
      .filter(Boolean)
  const field = (label) => all('input').find((x) => x.props.accessibilityLabel === label)
  const fill = (label, value) => act(async () => field(label).props.onChangeText(value))
  async function tap(label) {
    const el = all('button').find((x) =>
      label instanceof RegExp
        ? label.test(x.props.accessibilityLabel)
        : x.props.accessibilityLabel === label,
    )
    assert(el, 'Missing ' + label + ' among ' + labels())
    assert(!el.props.disabled)
    await act(async () => {
      await el.props.onPress()
    })
  }
  const radio = (index) =>
    act(async () =>
      all('button')
        .filter((x) => x.props.accessibilityRole === 'radio')
        [index].props.onPress(),
    )
  const foreground = () => act(async () => events.forEach((fn) => fn('active')))
  const tapNotification = (request) =>
    act(async () => {
      assert(responses.size > 0)
      const response = { notification: { request } }
      for (const callback of responses) await callback(response)
    })
  const login = (id) => act(async () => authenticate(id))
  const activity = (state) => act(async () => events.forEach((fn) => fn(state)))
  const redraw = (Component) => act(async () => tree.update(React.createElement(Component)))
  const reduce = (value) =>
    act(async () => {
      runtime.reduceMotion = value
      motion.forEach((fn) => fn(value))
    })
  return {
    mount,
    activity,
    redraw,
    close,
    all,
    text,
    labels,
    field,
    fill,
    tap,
    radio,
    foreground,
    login,
    tapNotification,
    reduce,
  }
}
module.exports = {
  setup,
  runtime,
  pending,
  profiles,
  settings,
  plan,
  Launch,
  Reader,
  storage,
  store,
  widget,
}
