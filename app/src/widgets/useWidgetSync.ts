import { useEffect, useRef } from 'react'
import { AppState } from 'react-native'
import { supabase, type Settings } from '../data/client'
import type { Edition } from '../features/bible/scripture'
import { useLocalDay } from '../features/settings/SettingsScreen'
import { syncWidget, type WidgetSource } from './sync'

type Row = NonNullable<WidgetSource['streak']>
/**
 * Keeps the Home Screen widget current for the signed-in user: on launch, on every
 * return to the foreground, on a new local day and when settings change. It reads only
 * the user's own streak row. Until that row is known nothing is sent, so a finished
 * day is never turned back to "ready" by a launch without a connection.
 */
export function useWidgetSync(
  settings: Settings | null | undefined,
  offline: boolean,
  edition?: Edition,
) {
  const date = useLocalDay(settings?.zone ?? '')
  const row = useRef<Row | null>(null)
  const id = settings?.user_id
  const plan = settings?.plan_id ?? null
  const zone = settings?.zone
  useEffect(() => {
    row.current = null
  }, [id])
  useEffect(() => {
    if (!id || !zone) return
    let alive = true
    async function run() {
      if (supabase && !offline) {
        try {
          const { data } = await supabase
            .from('streaks')
            .select('current_days,last_complete')
            .eq('user_id', id!)
            .maybeSingle()
            .throwOnError()
          if (!alive) return
          // A new account has no row yet: that is a known count of zero.
          row.current = data ?? { current_days: 0, last_complete: null }
        } catch {
          // Keep the last row seen in this session.
        }
      }
      if (!alive || !row.current) return
      syncWidget({ settings: { plan_id: plan, zone: zone! }, streak: row.current, edition })
    }
    void run()
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') void run()
    })
    return () => {
      alive = false
      listener.remove()
    }
  }, [id, plan, zone, date, offline, edition])
}
