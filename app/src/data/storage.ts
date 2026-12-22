import * as Store from 'expo-secure-store'
import type { Intent } from './client'

// Commit the part count last. Incomplete sessions are discarded on restore.
// URI encoding makes the chunk limit independent of the language of a name.
const partSize = 1600
const chunks = {
  async getItem(key: string) {
    const count = Number(await Store.getItemAsync(key))
    if (!count) return null
    const parts = await Promise.all(
      Array.from({ length: count }, (_, i) => Store.getItemAsync(key + '.' + i)),
    )
    if (parts.some((part) => part === null)) return null
    return decodeURIComponent(parts.join(''))
  },
  async setItem(key: string, value: string) {
    const encoded = encodeURIComponent(value)
    const n = Math.ceil(encoded.length / partSize)
    await chunks.removeItem(key)
    for (let i = 0; i < n; i++)
      await Store.setItemAsync(key + '.' + i, encoded.slice(i * partSize, (i + 1) * partSize))
    await Store.setItemAsync(key, String(n))
  },
  async removeItem(key: string) {
    const n = Number(await Store.getItemAsync(key))
    await Store.deleteItemAsync(key)
    for (let i = 0; i < n; i++) await Store.deleteItemAsync(key + '.' + i)
  },
}

// Session refresh, profile caching and sign-out can overlap. Keep multi-part
// reads and writes in order, including deletion of an account's cached setup.
let tail: Promise<void> = Promise.resolve()
function serial<T>(operation: () => Promise<T>) {
  const result = tail.then(operation)
  tail = result.then(
    () => undefined,
    () => undefined,
  )
  return result
}
export const storage = {
  getItem: (key: string) => serial(() => chunks.getItem(key)),
  setItem: (key: string, value: string) => serial(() => chunks.setItem(key, value)),
  removeItem: (key: string) => serial(() => chunks.removeItem(key)),
}

// Only one unverified signup may resume on this device. Check the owner and
// remove stale choices in one operation so a later signup can't be erased.
const choiceKey = 'pending-choice'
export const pendingChoice = {
  save: (id: string, intent: Intent) =>
    storage.setItem(choiceKey, JSON.stringify({ id, intent })),
  restore: (id: string) =>
    serial(async (): Promise<Intent | null> => {
      const raw = await chunks.getItem(choiceKey)
      if (!raw) return null
      const draft = JSON.parse(raw)
      if (draft?.id === id && ['solo', 'group', 'partner'].includes(draft.intent))
        return draft.intent
      await chunks.removeItem(choiceKey)
      return null
    }),
  clear: (id: string) =>
    serial(async () => {
      const raw = await chunks.getItem(choiceKey)
      if (raw && JSON.parse(raw)?.id === id) await chunks.removeItem(choiceKey)
    }),
}
