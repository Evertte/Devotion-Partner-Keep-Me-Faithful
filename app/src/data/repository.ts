import { supabase, type Settings, type Intent, type Profile } from './client'
import { storage } from './storage'
import { starter } from '../features/plans/daily'

export type AccountData = { profile: Profile | null; settings: Settings | null }
function db() {
  if (!supabase) throw new Error('Supabase is not configured')
  return supabase
}
export async function loadData(userId: string) {
  const [profile, settings] = await Promise.all([
    db().from('profiles').select('*').eq('user_id', userId).maybeSingle().throwOnError(),
    db().from('devotion_settings').select('*').eq('user_id', userId).maybeSingle().throwOnError(),
  ])
  return { profile: profile.data, settings: settings.data }
}
export async function saveProfile(
  userId: string,
  exists: boolean,
  name: string,
  intent?: Intent,
) {
  const table = db().from('profiles')
  const payload = { display_name: name, ...(intent ? { intent } : {}) }
  const query = exists ? table.update(payload).eq('user_id', userId) : table.insert(payload)
  return (await query.select().single().throwOnError()).data
}
export async function saveSettings(zone: string, time: string, minutes: number | null) {
  const client = db()
  if (minutes === null) {
    const result = await client
      .from('plans')
      .select('id,starts_on')
      .eq('id', starter.id)
      .maybeSingle()
      .throwOnError()
    if (!result.data || result.data.starts_on !== starter.starts_on)
      throw new Error('Unavailable')
  }
  return (
    await client
      .rpc('save_devotion_settings', {
        p_zone: zone,
        p_local_time: time,
        ...(minutes === null ? { p_plan_id: starter.id } : { p_minutes: minutes }),
      })
      .single()
      .throwOnError()
  ).data
}
export async function cachedData(id: string): Promise<AccountData | null> {
  const raw = await storage.getItem('setup.' + id)
  if (!raw) return null
  const data = JSON.parse(raw)
  return data.profile?.user_id === id && data.settings?.user_id === id ? data : null
}
