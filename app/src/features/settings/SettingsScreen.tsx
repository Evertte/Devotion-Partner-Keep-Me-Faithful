import { useState, useEffect } from 'react'
import { AccessibilityInfo, Platform, View, AppState } from 'react-native'
import DateTimePicker from '@react-native-community/datetimepicker'
import { useRouter } from 'expo-router'
import * as Notifications from 'expo-notifications'
import { Copy, Action, Page, Group, Field, Choice, ErrorText, Notice } from '../../ui/components'
import { daily, starter } from '../plans/daily'
import { Editions, Reading } from '../bible/Reading'
import { read, type Edition } from '../bible/scripture'
import { displayTime, localDate, minutesFromInput } from '../../data/calendar'
import { saveSettings } from '../../data/repository'
import type { Settings } from '../../data/client'
import { space as s } from '../../ui/theme'

export function useLocalDay(zone: string) {
  const get = () => (zone ? localDate(zone) : '')
  const [date, setDate] = useState(get)
  useEffect(() => {
    const update = () => setDate(zone ? localDate(zone) : '')
    update()
    const id = setInterval(update, 15000)
    const sub = AppState.addEventListener('change', update)
    return () => {
      clearInterval(id)
      sub.remove()
    }
  }, [zone])
  return date
}
function wallClock(time: string) {
  const date = new Date(2000, 0, 1)
  const [h, m] = time.split(':').map(Number)
  date.setHours(h, m)
  return date
}
export function SettingsScreen({
  existing,
  back,
  profile,
  done,
  edition,
  choose,
  offline,
}: {
  existing: Settings | null
  back?: () => void
  profile: () => void
  done: (saved: Settings) => void
  edition?: Edition
  choose: (value: Edition) => void
  offline: boolean
}) {
  const router = useRouter()
  const [zone, setZone] = useState(
    () => existing?.zone ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
  )
  const date = useLocalDay(zone)
  const [time, setTime] = useState(existing?.local_time.slice(0, 5) ?? '')
  const [picking, setPicking] = useState(false)
  const [clockDraft, setClockDraft] = useState(() => new Date())
  const [recommended, setRecommended] = useState<boolean | undefined>(
    existing ? !!existing.plan_id : undefined,
  )
  const [text, setText] = useState(existing?.minutes?.toString() ?? '')
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [ask, setAsk] = useState(false)
  const plan = daily(date)
  const unavailable = 'Recommended is unavailable. You can choose your own minutes.'
  const invalid = 'Enter a whole number of minutes greater than zero.'
  const missing = 'Choose a translation to preview the passage.'
  const available =
    plan &&
    (!existing?.plan_id || existing.plan_id === starter.id) &&
    read('KJV', plan.range) &&
    read('WEB', plan.range)
  useEffect(() => {
    Notifications.getPermissionsAsync()
      .then((p) => setAsk(!p.granted && p.canAskAgain))
      .catch(() => setAsk(false))
  }, [])
  function chooseGoal(value: boolean) {
    if (!busy) {
      if (value !== recommended && (!value || available))
        AccessibilityInfo.announceForAccessibility(
          value ? 'Today’s reading available.' : 'Minutes field available.',
        )
      setRecommended(value)
      setError('')
    }
  }
  async function save() {
    if (!zone) return
    if (!time) return setError('Choose a reminder time.')
    if (recommended === undefined) return setError('Choose how you’d like to read.')
    const minutes = recommended ? null : minutesFromInput(text)
    if (!recommended && !minutes) return setError(invalid)
    if (recommended) {
      if (!available) return setError(unavailable)
      if (!edition) return setError(missing)
      if (date !== localDate(zone))
        return setError('Today’s reading has changed. Review it before saving.')
    }
    if (offline) return setError('You’re offline. Reconnect to save your changes.')
    setBusy(true)
    setError('')
    try {
      done(await saveSettings(zone, time, minutes))
    } catch (e) {
      setError(
        e instanceof Error && e.message === 'Unavailable'
          ? unavailable
          : 'We couldn’t save these settings. Please try again.',
      )
    } finally {
      setBusy(false)
    }
  }
  function confirmTime(value: Date) {
    setTime(
      [value.getHours(), value.getMinutes()].map((v) => String(v).padStart(2, '0')).join(':'),
    )
    setPicking(false)
    setError('')
  }
  const clock = (
    <DateTimePicker
      mode="time"
      display={Platform.OS === 'ios' ? 'spinner' : 'default'}
      value={clockDraft}
      onValueChange={(_, value) =>
        Platform.OS === 'ios' ? setClockDraft(value) : confirmTime(value)
      }
      onDismiss={() => setPicking(false)}
    />
  )
  return (
    <Page
      title="Daily devotion"
      back={back}
      backTo="Today"
      extra={
        <Action link disabled={busy} onPress={profile}>
          Profile
        </Action>
      }
    >
      <Group>
        <Copy kind="label">Daily reminder</Copy>
        <Action
          link
          onPress={() => {
            setClockDraft(time ? wallClock(time) : new Date())
            setPicking(true)
          }}
        >
          {time ? displayTime(time) : 'Choose a time'}
        </Action>
        {picking &&
          (Platform.OS === 'ios' ? (
            <Group>
              {clock}
              <Action onPress={() => confirmTime(clockDraft)}>Done</Action>
              <Action link onPress={() => setPicking(false)}>
                Back
              </Action>
            </Group>
          ) : (
            clock
          ))}
        {zone ? (
          <>
            <Copy>{zone}</Copy>
            <Copy kind="detail" tone="quiet">
              Your reminder and daily reading stay on this time zone when you travel.
            </Copy>
          </>
        ) : (
          <>
            <ErrorText message="We couldn’t find your time zone. Check your device settings." />
            <Action
              link
              onPress={() => setZone(Intl.DateTimeFormat().resolvedOptions().timeZone)}
            >
              Try again
            </Action>
          </>
        )}
      </Group>
      <View accessibilityRole="radiogroup" accessibilityLabel="How would you like to read?">
        <Group>
          <Copy kind="reference">How would you like to read?</Copy>
          <Choice
            title="Choose my minutes"
            selected={recommended === false}
            onPress={() => chooseGoal(false)}
          />
          <Choice
            title="Recommended"
            detail="10 minutes for Scripture and prayer"
            selected={recommended === true}
            onPress={() => chooseGoal(true)}
          />
        </Group>
      </View>
      {recommended === false && (
        <Field
          label="Minutes"
          keyboardType="number-pad"
          value={text}
          onChangeText={setText}
          error={error === invalid ? error : undefined}
        />
      )}
      {recommended &&
        (available && plan ? (
          <Group gap={s.lg}>
            <Copy kind="reference">Today’s reading</Copy>
            <Copy kind="label">{plan.passage}</Copy>
            <Editions
              selected={edition}
              select={(e) => {
                choose(e)
                setError('')
              }}
            />
            {edition ? (
              <Reading passage={plan.range} edition={edition} plan={plan} />
            ) : (
              <Copy tone="quiet">{missing}</Copy>
            )}
            <Action
              link
              onPress={() =>
                router.push({
                  pathname: '/reader',
                  params: { date, edition, from: 'Daily devotion' },
                })
              }
            >
              Open passage
            </Action>
          </Group>
        ) : (
          <Notice>
            <Copy>{unavailable}</Copy>
            <Action link onPress={() => chooseGoal(true)}>
              Try again
            </Action>
          </Notice>
        ))}
      {error !== invalid && <ErrorText message={error} />}
      <Group>
        {ask && <Copy tone="quiet">We’ll ask to send a daily reminder.</Copy>}
        <Action busy={busy} onPress={save}>
          {busy ? 'Saving settings…' : error.includes('save') ? 'Try again' : 'Save settings'}
        </Action>
      </Group>
    </Page>
  )
}
