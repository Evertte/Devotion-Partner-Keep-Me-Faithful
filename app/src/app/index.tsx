import { useEffect, useState } from 'react'
import { AppState, AccessibilityInfo } from 'react-native'
import { useRouter } from 'expo-router'
import { useNetInfo } from '@react-native-community/netinfo'
import type { User } from '@supabase/supabase-js'
import * as N from 'expo-notifications'
import { supabase } from '../data/client'
import { Page, Copy, Recovery } from '../ui/components'
import { Account } from '../features/account/Account'
import { Home } from '../navigation/Home'
import { syncReminder } from '../notifications/ReminderPanel'

export default function Launch() {
  const [user, setUser] = useState<User | null | undefined>(supabase ? undefined : null)
  const [failed, setFailed] = useState(false),
    [attempt, retry] = useState(0)
  const [signedOut, setSignedOut] = useState(false)
  const router = useRouter()
  const connection = useNetInfo()
  const offline = connection.isConnected === false || connection.isInternetReachable === false
  useEffect(() => {
    const db = supabase
    if (!db) return
    let alive = true
    const {
      data: { subscription },
    } = db.auth.onAuthStateChange((event, session) => {
      if (!alive) return
      if (event === 'SIGNED_OUT') {
        setSignedOut(true)
        AccessibilityInfo.announceForAccessibility('Signed out.')
        if (router.canGoBack()) router.dismissTo('/')
      }
      setUser(session?.user ?? null)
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
    const response = N.addNotificationResponseReceivedListener((res) => {
      if (res.notification.request.identifier.startsWith('devotion-daily-')) router.dismissTo('/')
    })
    return () => {
      alive = false
      subscription.unsubscribe()
      lifecycle.remove()
      response.remove()
      db.auth.stopAutoRefresh()
    }
  }, [attempt, router])
  useEffect(() => {
    if (user === null) void syncReminder(null)
  }, [user])
  if (failed)
    return (
      <Recovery
        text="We couldn’t open your account."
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
    <Home key={user.id} user={user} offline={offline} />
  ) : (
    <Account offline={offline} signedOut={signedOut} />
  )
}
