import { useState } from 'react'
import { Platform, Linking } from 'react-native'
import { AndroidImportance } from 'expo-notifications'
import * as N from 'expo-notifications'
import { Action, Notice, Copy } from '../ui/components'
import { displayTime } from '../data/calendar'
import type { Settings } from '../data/client'
import { reconcile, type ReminderState, type Scheduler } from './schedule'
export type { ReminderState } from './schedule'

N.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
})
const channel = 'daily'
const device: Scheduler = {
  async permission(request) {
    if (Platform.OS === 'android')
      await N.setNotificationChannelAsync(channel, {
        name: 'Daily reminder',
        importance: AndroidImportance.DEFAULT,
      })
    let current = await N.getPermissionsAsync()
    if (request && !current.granted && current.canAskAgain)
      current = await N.requestPermissionsAsync()
    if (
      Platform.OS === 'android' &&
      (await N.getNotificationChannelAsync(channel))?.importance === AndroidImportance.NONE
    )
      return 'denied'
    return current.granted ? 'granted' : current.canAskAgain ? 'ask' : 'denied'
  },
  pending: async () => (await N.getAllScheduledNotificationsAsync()).map((n) => n.identifier),
  cancel: (id) => N.cancelScheduledNotificationAsync(id),
  async add(identifier, date) {
    await N.scheduleNotificationAsync({
      identifier,
      content: {
        title: 'Devotion Partner',
        body: 'Take a quiet moment for Scripture and prayer.',
      },
      trigger: {
        type: N.SchedulableTriggerInputTypes.DATE,
        date: new Date(date),
        channelId: channel,
      },
    })
  },
}
// Serialize saves, foreground events and sign-out so a stale task cannot win.
let queue: Promise<ReminderState> = Promise.resolve('loading')
export function syncReminder(settings: Settings | null, request = false) {
  queue = queue.then(() => reconcile(device, settings, request)).catch(() => 'error' as const)
  return queue
}
export function ReminderPanel({
  settings,
  state,
  retry,
  edit,
}: {
  settings: Settings
  state: ReminderState
  retry: () => void
  edit: () => void
}) {
  const [unavailable, setUnavailable] = useState(false)
  const zone = settings.zone
  const time = displayTime(settings.local_time)
  return (
    <Notice>
      <Copy kind="label">Daily reminder</Copy>
      <Copy tone="quiet">
        {time} · {zone}
      </Copy>
      {typeof state === 'number' ? (
        <>
          <Copy>
            Next reminder ·{' '}
            {new Date(state).toLocaleDateString(undefined, {
              dateStyle: 'medium',
              timeZone: zone,
            })}{' '}
            at{' '}
            {new Date(state).toLocaleTimeString(undefined, {
              hour: 'numeric',
              minute: '2-digit',
              timeZone: zone,
            })}
          </Copy>
          <Action link onPress={edit}>
            Edit time
          </Action>
        </>
      ) : state === 'ask' ? (
        <>
          <Copy>Allow notifications for a daily reminder on this device.</Copy>
          <Action link onPress={retry}>
            Allow notifications
          </Action>
        </>
      ) : state === 'denied' ? (
        <>
          <Copy>Notifications are off. Your reading is still here.</Copy>
          {unavailable ? (
            <Copy>Open your device settings and allow notifications for Devotion Partner.</Copy>
          ) : (
            <Action link onPress={() => Linking.openSettings().catch(() => setUnavailable(true))}>
              Open settings
            </Action>
          )}
        </>
      ) : state === 'error' ? (
        <>
          <Copy tone="clay">
            Your time is saved. We couldn’t set the reminder on this device.
          </Copy>
          <Action link onPress={retry}>
            Try again
          </Action>
        </>
      ) : (
        <Copy>Setting your reminder…</Copy>
      )}
    </Notice>
  )
}
