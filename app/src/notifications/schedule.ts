import { futureDates } from '../data/calendar.ts'

export type ReminderState = 'loading' | 'ask' | 'denied' | 'error' | number
export type Permission = 'granted' | 'ask' | 'denied'
export type Scheduler = {
  permission: (request: boolean) => Promise<Permission>
  pending: () => Promise<string[]>
  cancel: (id: string) => Promise<void>
  add: (id: string, when: number) => Promise<void>
}
const prefix = 'devotion-daily-'
export async function reconcile(
  device: Scheduler,
  setting: { local_time: string; zone: string } | null,
  request: boolean,
  now?: number,
): Promise<ReminderState> {
  const permission = setting ? await device.permission(request) : 'denied'
  const targets =
    setting && permission === 'granted'
      ? futureDates(setting.zone, setting.local_time, now ?? Date.now(), 28)
      : []
  const existing = new Set((await device.pending()).filter((id) => id.startsWith(prefix)))
  const wanted = new Set(targets.map((t) => prefix + t))
  for (const id of existing) if (!wanted.has(id)) await device.cancel(id)
  for (const when of targets)
    if (!existing.has(prefix + when)) await device.add(prefix + when, when)
  return targets[0] ?? (permission === 'ask' ? 'ask' : 'denied')
}
