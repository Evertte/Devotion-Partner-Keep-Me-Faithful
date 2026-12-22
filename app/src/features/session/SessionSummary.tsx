import { Action, Copy, Group } from '../../ui/components'
import { duration, type Session } from './clock'

export function SessionSummary({
  row,
  pending,
  offline = false,
  open,
}: {
  row: Session
  pending: boolean
  offline?: boolean
  open: () => void
}) {
  return (
    <Group>
      <Copy kind="label">
        {pending
          ? 'We’re still waiting for confirmation.'
          : 'Paused · ' + duration(row.target_s - row.active_s) + ' left'}
      </Copy>
      <Copy>
        {row.passage} · {row.translation}
      </Copy>
      {offline ? (
        <Copy>Reconnect to resume your devotion.</Copy>
      ) : (
        <Action onPress={open}>{pending ? 'Try again' : 'Resume devotion'}</Action>
      )}
    </Group>
  )
}
