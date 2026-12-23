import { clearLink } from '../features/groups/links'
import { useEffect, useRef, useState } from 'react'
import { AppState, AccessibilityInfo } from 'react-native'
import { useRouter } from 'expo-router'
import { useNetInfo } from '@react-native-community/netinfo'
import type { User } from '@supabase/supabase-js'
import * as N from 'expo-notifications'
import { supabase } from '../data/client'
import { forgetFinish } from '../features/session/api'
import { pendingChoice, storage } from '../data/storage'
import { Page, Copy, Recovery } from '../ui/components'
import { Account } from '../features/account/Account'
import { Home } from '../navigation/Home'
import { syncReminder } from '../notifications/ReminderPanel'
import { clearWidget } from '../widgets/sync'

export default function Launch() {
  const [user, setUser] = useState<User | null | undefined>(supabase ? undefined : null)
  const [failed, setFailed] = useState(false),
    [attempt, retry] = useState(0)
  const [initialLogin, setInitialLogin] = useState(false)
  const [tap, setTap] = useState<{ sequence: number; event?: string }>({ sequence: 0 })
  const activeId = useRef<string | null>(null)
  const router = useRouter()
  const connection = useNetInfo()
  const offline = connection.isConnected === false || connection.isInternetReachable === false
  useEffect(() => {
    const db = supabase
    if (!db) {
      void syncReminder(null)
      return
    }
    let alive = true
    const {
      data: { subscription },
    } = db.auth.onAuthStateChange((event, session) => {
      if (!alive) return
      const next = session?.user ?? null
      const previous = activeId.current
      activeId.current = next?.id ?? null
      // A session can change directly without an intervening SIGNED_OUT.
      // Signed out, or another account: the widget returns to its empty state.
      if (!next || (previous && previous !== next.id)) clearWidget()
      if (previous && previous !== next?.id) {
        clearLink()
        setTap({ sequence: 0 })
        void syncReminder(null)
        void storage.removeItem('setup.' + previous).catch(() => {})
        void forgetFinish(previous).catch(() => {})
        void pendingChoice.clear(previous).catch(() => {})
        if (router.canGoBack()) router.dismissTo('/')
      } else if (!next) void syncReminder(null)
      if (event === 'SIGNED_OUT') {
        setInitialLogin(true)
        AccessibilityInfo.announceForAccessibility('Signed out.')
      }
      setUser(next)
    })
    db.auth
      .getSession()
      .then(({ error }) => {
        if (alive && error) setFailed(true)
      })
      .catch(() => {
        if (alive) setFailed(true)
      })
    const lifecycle = AppState.addEventListener('change', (state) => {
      if (state === 'active') db.auth.startAutoRefresh()
      else db.auth.stopAutoRefresh()
    })
    db.auth.startAutoRefresh()
    function handle(res: N.NotificationResponse) {
      if (!alive) return
      const request = res.notification.request
      const event = request.content?.data?.event_id
      const daily = request.identifier.startsWith('devotion-daily-')
      if (!daily && typeof event !== 'string') return
      N.clearLastNotificationResponse?.()
      setTap((old) => ({ sequence: old.sequence + 1, event: daily ? undefined : String(event) }))
      if (router.canGoBack()) router.dismissTo('/')
    }
    const response = N.addNotificationResponseReceivedListener(handle)
    const last = N.getLastNotificationResponse?.()
    if (last) handle(last)
    return () => {
      alive = false
      subscription.unsubscribe()
      lifecycle.remove()
      response.remove()
      db.auth.stopAutoRefresh()
    }
  }, [attempt, router])
  if (failed)
    return (
      <Recovery
        text="We couldn’t open your account."
        signIn={() => {
          setUser(null)
          setInitialLogin(true)
          setFailed(false)
        }}
        retry={() => {
          setFailed(false)
          retry((x) => x + 1)
        }}
      />
    )
  if (user === undefined)
    return (
      <Page>
        <Copy>Opening Devotion Partner…</Copy>
      </Page>
    )
  return user ? (
    <Home key={user.id + tap.sequence} event={tap.event} user={user} offline={offline} />
  ) : (
    <Account offline={offline} initialLogin={initialLogin} />
  )
}
