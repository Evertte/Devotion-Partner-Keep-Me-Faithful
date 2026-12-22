import { useEffect, useState, useCallback } from 'react'
import { AppState } from 'react-native'
import { useFocusEffect } from 'expo-router'

// Bind a response to the view that requested it. Recheck after returning from
// the reader, a new local day or a foreground transition.
export function useQuery<T>(load: () => Promise<T>, offline: boolean, refreshKey = '') {
  const [attempt, setAttempt] = useState(0)
  const retry = useCallback(() => setAttempt((x) => x + 1), [])
  const [data, setData] = useState<T>()
  const [failed, fail] = useState(false)
  useFocusEffect(
    useCallback(() => {
      retry()
    }, [retry]),
  )
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') retry()
    })
    return () => sub.remove()
  }, [retry])
  useEffect(() => {
    let live = true
    if (!offline)
      load()
        .then((value) => {
          if (live) {
            fail(false)
            setData(value)
          }
        })
        .catch(() => {
          if (live) {
            setData(undefined)
            fail(true)
          }
        })
    return () => {
      live = false
    }
  }, [offline, attempt, load, refreshKey])
  return { data, failed, retry }
}
export async function allPages<T>(get: (first: number, last: number) => Promise<T[]>) {
  const rows: T[] = []
  for (;;) {
    const page = await get(rows.length, rows.length + 99)
    rows.push(...page)
    if (page.length < 100) return rows
  }
}
