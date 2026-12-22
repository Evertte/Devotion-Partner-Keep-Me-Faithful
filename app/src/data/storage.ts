import * as Store from 'expo-secure-store'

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
