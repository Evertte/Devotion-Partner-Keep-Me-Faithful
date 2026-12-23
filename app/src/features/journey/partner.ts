import { cachedData, loadData } from '../../data/repository'
import { progress, rooms } from '../groups/rooms'
import { pick } from './logic'

// Uses only the reads the partner and group screens already make.
export async function companion(id: string) {
  const chosen = pick(await rooms(id), id)
  if (!chosen) return null
  const shared = await progress(chosen.room, chosen.user)
  return { ...chosen, name: chosen.name ?? shared.display_name, days: shared.current_days }
}
export type Companion = NonNullable<Awaited<ReturnType<typeof companion>>>

export async function displayName(id: string) {
  const cached = await cachedData(id).catch(() => null)
  const profile = cached?.profile ?? (await loadData(id)).profile
  return profile?.display_name ?? ''
}
