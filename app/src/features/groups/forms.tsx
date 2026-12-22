import { useEffect, useState, useRef } from 'react'
import { View } from 'react-native'
import { Choice, Field, Group, Copy, Action, ErrorText } from '../../ui/components'
import { identity } from '../session/api'
import { daysFrom } from './links'
export function useCommand(id: string) {
  const [busy, setBusy] = useState(''),
    [error, fail] = useState('')
  const live = useRef(true),
    running = useRef(false)
  useEffect(() => {
    live.current = true
    return () => {
      live.current = false
    }
  }, [])
  async function run<T>(
    label: string,
    operation: () => Promise<T>,
    done: (value: T) => void,
    message = 'We couldn’t save that change.',
  ) {
    if (running.current) return
    running.current = true
    setBusy(label)
    fail('')
    try {
      await identity(id)
      if (!live.current) return
      const value = await operation()
      await identity(id)
      if (live.current) done(value)
    } catch (e) {
      const err = e as { message?: string; code?: string }
      if (live.current)
        fail(
          err.message === 'Proposal changed'
            ? 'The proposal changed. Review it again.'
            : err.message === 'Match unavailable'
              ? 'The group changed. Check the current matches.'
              : err.code
                ? message
                : 'We couldn’t confirm that change.',
        )
    } finally {
      running.current = false
      if (live.current) setBusy('')
    }
  }
  return { busy, error, run, fail }
}
export function Submit({
  command,
  children,
  submit,
}: {
  command: ReturnType<typeof useCommand>
  children: string
  submit: () => void
}) {
  return (
    <Group>
      <ErrorText message={command.error} />
      <Action busy={!!command.busy} onPress={submit}>
        {command.busy ||
          (command.error === 'We couldn’t confirm that change.'
            ? children === 'Create invitation'
              ? children
              : 'Check again'
            : command.error
              ? 'Try again'
              : children)}
      </Action>
    </Group>
  )
}
export function Method({
  mode,
  change,
  explain = true,
}: {
  explain?: boolean
  mode: string
  change: (v: string) => void
}) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Pairing method">
      <Group>
        <Choice
          title="Automatic"
          detail="The app matches available members."
          selected={mode === 'auto'}
          onPress={() => change('auto')}
        />
        <Choice
          title="Manual"
          detail="Members suggest matches and everyone involved confirms."
          selected={mode === 'manual'}
          onPress={() => change('manual')}
        />
        {explain && <Copy>Existing partners stay together.</Copy>}
      </Group>
    </View>
  )
}
export const daysError = 'Enter zero or a whole number of days above zero.'
export function Preview({ days }: { days: number }) {
  return (
    <Group>
      <Copy>
        {days === 0
          ? 'After 1 missed day, partners can get one alert.'
          : 'After ' + (days + 1) + ' missed days in a row, partners can get one alert.'}
      </Copy>
      <Copy tone="quiet">
        Only full days count. The count starts fresh after a devotion or a new rule.
      </Copy>
    </Group>
  )
}
export function Days({ value, change }: { value: string; change: (v: string) => void }) {
  const days = daysFrom(value)
  return (
    <Group>
      <Field
        label="Grace period in days"
        value={value}
        onChangeText={change}
        keyboardType="number-pad"
      />
      {days !== null && <Preview days={days} />}
    </Group>
  )
}
