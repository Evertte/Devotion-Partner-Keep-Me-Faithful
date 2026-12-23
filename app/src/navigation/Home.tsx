import { destination, usePartnerDevice } from '../notifications/partners'
import { Social, SocialLinks, firstRoute, type Route } from '../features/groups/Social'
import { listen } from '../features/groups/links'
import { useEffect, useState, useRef, useCallback } from 'react'
import { AppState, AccessibilityInfo, BackHandler, View } from 'react-native'
import { useFocusEffect } from 'expo-router'
import type { User } from '@supabase/supabase-js'
import { supabase, type Settings, type Intent } from '../data/client'
import { loadData, cachedData, saveProfile, type AccountData } from '../data/repository'
import { pendingChoice, storage } from '../data/storage'
import { Page, Copy, Recovery } from '../ui/components'
import { ProfileScreen } from '../features/account/Profile'
import { ChoiceScreen } from '../features/onboarding/ChoiceScreen'
import { SettingsScreen } from '../features/settings/SettingsScreen'
import { Today } from '../features/settings/Today'
import { syncReminder, type ReminderState } from '../notifications/ReminderPanel'
import type { Edition } from '../features/bible/scripture'
import { useWidgetSync } from '../widgets/useWidgetSync'

export function Home({ user, offline, event }: { user: User; offline: boolean; event?: string }) {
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
  const device = usePartnerDevice(id, offline, reminder)
  const [checking, check] = useState(!!event)
  const [social, open] = useState<Route>()
  useEffect(() => {
    if (!event) return
    let live = true
    void destination(id, event)
      .then((route) => {
        if (live) open(route)
      })
      .catch(() => {})
      .finally(() => {
        if (live) check(false)
      })
    return () => {
      live = false
    }
  }, [id, event])
  const [continued, proceed] = useState(false)
  const [invitation, received] = useState(0)
  useEffect(
    () =>
      listen((token) => {
        received((n) => n + 1)
        open({ screen: 'review', token })
      }),
    [],
  )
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
  useWidgetSync(settings, offline, edition)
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
      const pending = await pendingChoice.restore(id)
      if (!alive) return
      if (pending) setDraft(pending)
      const cached = await cachedData(id).catch(() => null)
      if (!alive) return
      if (cached) setData((old) => old ?? cached)
      if (offline && cached) return
      const result = await loadData(id)
      if (!alive) return
      // A new verified account can finish its saved invitation choice once.
      if (!result.profile && name && pending) {
        try {
          result.profile = await saveProfile(id, false, name, pending)
        } catch {
          // A concurrent device may have already created the profile. Never overwrite it.
          if (!alive) return
          result.profile = (await loadData(id)).profile
        }
      }
      if (!alive) return
      if (result.profile?.intent && pending) void pendingChoice.clear(id).catch(() => {})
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
    await device.beforeLogout()
    try {
      const { error } = await supabase.auth.signOut({ scope: 'local' })
      if (error) throw error
    } catch (error) {
      device.resume()
      throw error
    }
  }
  if (checking)
    return (
      <Page>
        <Copy>Checking access…</Copy>
      </Page>
    )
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
          void pendingChoice.clear(id).catch(() => {})
        }}
      />
    )
  const intent = profile?.intent
  const suggested =
    !continued && !settings && (intent === 'partner' || intent === 'group')
      ? firstRoute(intent)
      : undefined
  const route = social ?? suggested
  if (route && profile && intent && !needsProfile) {
    const finish = () => {
      open(undefined)
      proceed(true)
    }
    return (
      <Social
        key={route.screen + invitation}
        id={id}
        name={profile.display_name}
        initial={route}
        device={device}
        offline={offline}
        setup={!settings}
        finish={finish}
        close={social ? () => open(undefined) : finish}
      />
    )
  }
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
              social={
                <SocialLinks id={id} offline={offline} intent={intent ?? 'solo'} open={open} />
              }
              reminder={reminder}
              retry={() => refresh(true)}
              reloadReading={() => retry((x) => x + 1)}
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
