import { AndroidImportance } from 'expo-notifications'
import { useCallback, useEffect, useRef, useState } from 'react'
import { AppState, Platform } from 'react-native'
import * as Notifications from 'expo-notifications'
import { storage } from '../data/storage'
import { identity, client } from '../features/session/api'

export type PartnerStatus = 'denied' | 'unavailable' | 'ready' | 'checking'
const key = (id: string) => 'push-binding.' + id
let queue = Promise.resolve()
function serialize<T>(operation: () => Promise<T>) {
  const task = queue.then(operation)
  queue = task.then(
    () => {},
    () => {},
  )
  return task
}

async function disable(id: string) {
  const device = await storage.getItem(key(id))
  if (!device) return
  await identity(id)
  await client().rpc('disable_device', { p_device_id: device }).throwOnError()
  await storage.removeItem(key(id))
}

async function register(id: string): Promise<PartnerStatus> {
  await identity(id)
  const permission = await Notifications.getPermissionsAsync()
  let allowed = permission.granted
  if (allowed && Platform.OS === 'android') {
    const channel = await Notifications.setNotificationChannelAsync('partners', {
      name: 'Partner encouragement',
      importance: AndroidImportance.DEFAULT,
    })
    if (channel?.importance === AndroidImportance.NONE) allowed = false
  }
  if (!allowed) {
    await disable(id)
    return 'denied'
  }
  const constants = (await import('expo-constants')).default
  const projectId = constants.easConfig?.projectId ?? constants.expoConfig?.extra?.eas?.projectId
  if (!projectId) return 'unavailable'
  const previous = await storage.getItem(key(id))
  const token = await Notifications.getExpoPushTokenAsync({ projectId })
  await identity(id)
  const { data } = await client()
    .rpc('register_device', { p_token: token.data, p_previous_id: previous ?? undefined })
    .throwOnError()
  await storage.setItem(key(id), data)
  return 'ready'
}

// Local reminder permission prompts stay in Settings. Social registration only
// observes existing permission and never stores the provider token in the app.
export function usePartnerDevice(id: string, offline: boolean, reminder: number | string) {
  const [status, show] = useState<PartnerStatus>('checking')
  const leaving = useRef(false)
  const refresh = useCallback(() => {
    if (offline || leaving.current) return
    void serialize(async () => {
      if (!leaving.current) show(await register(id))
    }).catch(() => show('unavailable'))
  }, [id, offline])
  const permission = typeof reminder === 'number' ? 'granted' : reminder
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') refresh()
    })
    const token = Notifications.addPushTokenListener?.(() => refresh())
    refresh()
    return () => {
      sub.remove()
      token?.remove()
    }
  }, [refresh, permission])
  async function beforeLogout() {
    leaving.current = true
    try {
      await serialize(() => disable(id))
    } catch (error) {
      leaving.current = false
      throw error
    }
  }
  return {
    status,
    refresh,
    beforeLogout,
    resume: () => {
      leaving.current = false
      refresh()
    },
  }
}

export async function destination(id: string, event: string) {
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(event)) return
  await identity(id)
  const { data } = await client()
    .rpc('resolve_notification', { p_event_id: event })
    .maybeSingle()
    .throwOnError()
  await identity(id)
  if (data && data.user_id !== id)
    return {
      screen: 'friend' as const,
      context: data.chat_id,
      user: data.user_id,
      alert: data.kind === 'alert',
    }
}
