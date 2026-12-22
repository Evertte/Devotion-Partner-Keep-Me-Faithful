import { useEffect, useState, useRef, useCallback } from 'react'
import { AppState, AccessibilityInfo, BackHandler, View } from 'react-native'
import { useFocusEffect } from 'expo-router'
import type { User } from '@supabase/supabase-js'
import { supabase, type Settings, type Intent } from '../data/client'
import { loadData, cachedData, saveProfile, type AccountData } from '../data/repository'
import { storage } from '../data/storage'
import { Page, Copy, Recovery } from '../ui/components'
import { ProfileScreen } from '../features/account/Profile'
import { ChoiceScreen } from '../features/onboarding/ChoiceScreen'
import { SettingsScreen } from '../features/settings/SettingsScreen'
import { Today } from '../features/settings/Today'
import { syncReminder, type ReminderState } from '../notifications/ReminderPanel'
import type { Edition } from '../features/bible/scripture'

export function Home({ user, offline }: { user: User; offline: boolean }) {
  const [data, setData] = useState<AccountData | null>(null)
  const [failure, setFailure] = useState(false),
    [attempt, retry] = useState(0)
  const [draft, setDraft] = useState<Intent>()
  const [editing, setEditing] = useState(false),
    [profileOpen, showProfile] = useState(false)
  const [edition, choose] = useState<Edition>()
  const [reminder, setReminder] = useState<ReminderState>('loading')
  const firstRequest = useRef(false)
  const id = user.id
  const name =
    typeof user.user_metadata?.display_name === 'string'
      ? user.user_metadata.display_name.trim()
      : ''
  const settings = data?.settings
  const profile = data?.profile
  const missingName = !!data && !profile && !name
  const needsProfile = profileOpen || missingName
  const refresh = useCallback(
    (request = false) => {
      if (!settings) return
      if (request) setReminder('loading')
      void syncReminder(settings, request).then(setReminder)
    },
    [settings],
  )
  const loaded = !!data
  useEffect(() => {
    if (settings) {
      refresh(firstRequest.current)
      firstRequest.current = false
    } else if (loaded) void syncReminder(null)
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh()
    })
    return () => listener.remove()
  }, [refresh, settings, loaded])
  useEffect(() => {
    if (typeof reminder !== 'number') return
    const timer = setTimeout(() => refresh(), Math.max(1000, reminder - Date.now() + 1000))
    return () => clearTimeout(timer)
  }, [refresh, reminder])
  useEffect(() => {
    let alive = true
    async function restore() {
      const pending = await storage.getItem('intent.' + id)
      if (!alive) return
      if (pending === 'solo' || pending === 'group' || pending === 'partner') setDraft(pending)
      const cached = await cachedData(id).catch(() => null)
      if (!alive) return
      if (cached) setData((old) => old ?? cached)
      if (offline && cached) return
      const result = await loadData(id)
      if (!alive) return
      // A new verified account can finish its saved invitation choice once.
      if (
        !result.profile &&
        name &&
        (pending === 'solo' || pending === 'group' || pending === 'partner')
      ) {
        try {
          result.profile = await saveProfile(id, false, name, pending)
        } catch {
          // A concurrent device may have already created the profile. Never overwrite it.
          if (!alive) return
          result.profile = (await loadData(id)).profile
        }
      }
      if (!alive) return
      if (result.profile?.intent) void storage.removeItem('intent.' + id).catch(() => {})
      setData(result)
    }
    restore().catch(() => {
      if (alive) setFailure(true)
    })
    return () => {
      alive = false
    }
  }, [id, attempt, offline, name])
  useEffect(() => {
    if (data?.settings && data.profile)
      void storage.setItem('setup.' + id, JSON.stringify(data)).catch(() => {})
  }, [data, id])
  const goBack = useCallback(() => {
    if (profileOpen) {
      showProfile(false)
      return true
    }
    if (editing && settings) {
      setEditing(false)
      return true
    }
    return false
  }, [editing, profileOpen, settings])
  useFocusEffect(
    useCallback(() => {
      const s = BackHandler.addEventListener('hardwareBackPress', goBack)
      return () => s.remove()
    }, [goBack]),
  )
  async function signOut() {
    if (!supabase) return
    const { error } = await supabase.auth.signOut({ scope: 'local' })
    if (error) throw error
    await Promise.allSettled([
      storage.removeItem('setup.' + id),
      storage.removeItem('intent.' + id),
      syncReminder(null),
    ])
  }
  if (!data)
    return failure ? (
      <Recovery
        text="We couldn’t load your profile."
        retry={() => {
          setFailure(false)
          retry((x) => x + 1)
        }}
        logout={() => signOut().catch(() => setFailure(true))}
      />
    ) : (
      <Page>
        <Copy>Loading profile…</Copy>
      </Page>
    )
  if (!needsProfile && !profile?.intent)
    return (
      <ChoiceScreen
        verified
        initial={draft}
        submit={async (intent) => {
          const saved = await saveProfile(id, !!profile, profile?.display_name ?? name, intent)
          setData({ ...data, profile: saved })
          void storage.removeItem('intent.' + id).catch(() => {})
        }}
      />
    )
  function saveSettings(saved: Settings) {
    firstRequest.current = true
    setData((old) => (old ? { ...old, settings: saved } : old))
    setEditing(false)
    AccessibilityInfo.announceForAccessibility('Settings saved.')
  }
  return (
    <>
      {!missingName && (
        <View style={{ flex: 1, display: needsProfile ? 'none' : 'flex' }}>
          {!settings || editing ? (
            <SettingsScreen
              existing={settings ?? null}
              profile={() => showProfile(true)}
              back={settings ? goBack : undefined}
              done={saveSettings}
              edition={edition}
              choose={choose}
              offline={offline}
            />
          ) : (
            <Today
              settings={settings}
              reminder={reminder}
              retry={() => refresh(true)}
              offline={offline}
              edition={edition}
              edit={() => setEditing(true)}
            />
          )}
        </View>
      )}
      {needsProfile && (
        <ProfileScreen
          initial={profile?.display_name ?? name}
          back={missingName ? undefined : goBack}
          signOut={signOut}
          save={async (displayName) => {
            const saved = await saveProfile(id, !!profile, displayName)
            setData({ ...data, profile: saved })
            showProfile(false)
          }}
        />
      )}
    </>
  )
}
