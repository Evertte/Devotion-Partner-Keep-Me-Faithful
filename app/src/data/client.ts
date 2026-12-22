import 'react-native-url-polyfill/auto'
import { createClient } from '@supabase/supabase-js'
import { storage } from './storage'
import type { Database } from './database.types'

function configuredClient() {
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim()
  const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()
  if (!url || !key || !/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) return null
  try {
    const endpoint = new URL(url)
    if (
      endpoint.protocol !== 'https:' &&
      !(__DEV__ && ['localhost', '127.0.0.1', '10.0.2.2'].includes(endpoint.hostname))
    )
      return null
    if (
      endpoint.username ||
      endpoint.password ||
      endpoint.pathname !== '/' ||
      endpoint.search ||
      endpoint.hash
    )
      return null
    return createClient<Database>(url, key, {
      auth: { storage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
    })
  } catch {
    return null
  }
}
export const supabase = configuredClient()
export type Profile = Database['public']['Tables']['profiles']['Row']
export type Settings = Database['public']['Tables']['devotion_settings']['Row']
export type Intent = 'partner' | 'group' | 'solo'
