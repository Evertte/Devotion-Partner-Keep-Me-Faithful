import { supabase } from '../../data/client'
import { storage } from '../../data/storage'
import type { Session, Command } from './clock'

export function client() {
  if (!supabase) throw Error('No connection')
  return supabase
}
export async function identity(expected?: string) {
  const { data, error } = await client().auth.getSession()
  const id = data?.session?.user.id
  if (error || !id || (expected && expected !== id)) throw Error('Account unavailable')
  return id
}

const pendingKey = (id: string) => 'finish.' + id
export const forgetFinish = (id: string) => storage.removeItem(pendingKey(id))

// Persist only the attempt ID, never a draft. A lost final response can be
// resolved on Today or after a restart without issuing a new start.
export async function outstanding(id: string) {
  const pending = await storage.getItem(pendingKey(id))
  if (pending) {
    const { data } = await client()
      .from('sessions')
      .select('*')
      .eq('user_id', id)
      .eq('id', pending)
      .maybeSingle()
      .throwOnError()
    if (data) return { row: data, pending: true }
    await forgetFinish(id)
  }
  const { data } = await client()
    .from('sessions')
    .select('*')
    .eq('user_id', id)
    .is('finished_at', null)
    .maybeSingle()
    .throwOnError()
  return { row: data, pending: false }
}
export async function prepare() {
  const id = await identity()
  const [settings, attempt] = await Promise.all([
    client().from('devotion_settings').select('*').eq('user_id', id).single().throwOnError(),
    outstanding(id),
  ])
  await identity(id)
  return { settings: settings.data, ...attempt }
}
export type Setup = Awaited<ReturnType<typeof prepare>>
export async function requestId() {
  return globalThis.crypto?.randomUUID?.() ?? (await import('expo')).uuid.v4()
}
export async function begin(id: string, request: string, edition: string, passage: string) {
  await identity(id)

  const { data } = await client()
    .rpc('start_devotion', { p_request_id: request, p_translation: edition, p_passage: passage })
    .single<Session>()
    .throwOnError()
  if (data.user_id !== id) throw Error('Account changed')
  return data
}
export async function advance(row: Session, action: Command, seconds: number) {
  const id = row.user_id
  if (action === 'finish') await storage.setItem(pendingKey(id), row.id)
  await identity(id)
  // A previous tick may have committed even though the response was lost.
  // Get the authoritative sequence before requesting a new time baseline.
  if (action === 'resume') {
    const result = await client()
      .from('sessions')
      .select('*')
      .eq('user_id', id)
      .eq('id', row.id)
      .single()
      .throwOnError()
    if (result.data.finished_at) return result.data
    row = result.data
  }
  const { data } = await client()
    .rpc('advance_devotion', {
      p_session_id: row.id,
      p_action: action,
      p_tick_seq: row.tick_seq + 1,
      p_elapsed_s: seconds,
      p_last_tick: row.last_tick ?? undefined,
    })
    .single<Session>()
    .throwOnError()
  if (action === 'resume' && !data.finished_at && data.tick_seq !== row.tick_seq + 1)
    throw Error('Session changed during resume')
  if (action === 'finish' && !data.finished_at) await forgetFinish(id)
  return data
}
