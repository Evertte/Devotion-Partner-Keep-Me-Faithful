import { useState, useRef, useEffect, type ComponentRef } from 'react'
import { AccessibilityInfo, type Pressable } from 'react-native'
import { Progress, MissedDays } from '../streaks/Progress'
import { Journal } from '../journal/Journal'
import { useRouter } from 'expo-router'
import { Page, Copy, Action, Group, Notice } from '../../ui/components'
import type { Settings } from '../../data/client'
import type { Edition } from '../bible/scripture'
import { daily, starter } from '../plans/daily'
import { useLocalDay } from './SettingsScreen'
import { ReminderPanel, type ReminderState } from '../../notifications/ReminderPanel'
export function Today({
  settings,
  offline,
  edit,
  edition,
  reminder,
  retry,
  reloadReading,
  social,
}: {
  social?: React.ReactNode
  settings: Settings
  offline: boolean
  edit: () => void
  edition?: Edition
  reminder: ReminderState
  retry: () => void
  reloadReading: () => void
}) {
  const router = useRouter(),
    date = useLocalDay(settings.zone)
  const plan = settings.plan_id === starter.id ? daily(date) : null
  const n = settings.minutes
  const [journal, showJournal] = useState(false)
  const journalLink = useRef<ComponentRef<typeof Pressable>>(null)
  const returning = useRef(false)
  useEffect(() => {
    if (journal || !returning.current) return
    returning.current = false
    requestAnimationFrame(() => {
      if (journalLink.current)
        AccessibilityInfo.sendAccessibilityEvent(journalLink.current, 'focus')
    })
  }, [journal])
  const id = settings.user_id
  if (journal)
    return (
      <Journal id={id} zone={settings.zone} offline={offline} back={() => showJournal(false)} />
    )
  return (
    <Page
      title="Today"
      extra={
        <Action link onPress={edit}>
          Settings
        </Action>
      }
    >
      <Copy tone="quiet">
        {new Date(date + 'T12:00:00Z').toLocaleDateString(undefined, {
          timeZone: 'UTC',
          dateStyle: 'full',
        })}
      </Copy>
      <Progress id={id} offline={offline} date={date} />
      <Group>
        {plan ? (
          <>
            <Copy kind="reference">{plan.passage}</Copy>
            <Copy>Recommended · 10 minutes</Copy>
            <Action
              onPress={() =>
                router.push({ pathname: '/reader', params: { date, edition, from: 'Today' } })
              }
            >
              Read today’s passage
            </Action>
          </>
        ) : n ? (
          <>
            <Copy kind="reference">Free reading</Copy>
            <Copy>{n === 1 ? '1 minute' : n + ' minutes'}</Copy>
          </>
        ) : (
          <Notice>
            <Copy>Today’s reading is unavailable.</Copy>
            <Action link onPress={reloadReading}>
              Try again
            </Action>
          </Notice>
        )}
        <Action
          link={!!plan}
          onPress={() => router.push({ pathname: '/reader', params: { from: 'Today', edition } })}
        >
          Choose a passage
        </Action>
      </Group>
      {offline && <Copy tone="quiet">You’re offline. You can still read and pray.</Copy>}
      {offline && (
        <Copy tone="quiet">Connect to the internet to count time toward your streak.</Copy>
      )}
      {social}
      <Action
        buttonRef={journalLink}
        link
        onPress={() => {
          returning.current = true
          showJournal(true)
        }}
      >
        My journal
      </Action>
      <ReminderPanel state={reminder} settings={settings} edit={edit} retry={retry} />
      <MissedDays id={id} offline={offline} date={date} />
    </Page>
  )
}
