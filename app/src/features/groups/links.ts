// Invitation material stays out of router state and durable storage.
const link = /^devotionpartner:\/\/invite\/([a-f0-9]{32})$/i
export function tokenFor(value: string) {
  const input = value.trim()
  return (link.exec(input)?.[1] ?? (/^[a-f0-9]{32}$/i.test(input) ? input : '')).toLowerCase()
}
export function daysFrom(value: string) {
  return /^\d+$/.test(value.trim()) && Number(value) <= 2147483647 ? Number(value) : null
}
let pending = ''
const listeners = new Set<() => void>()
export function receiveLink(path: string) {
  const token = link.exec(path)?.[1]
  if (!token) return false
  pending = token
  listeners.forEach((fn) => fn())
  return true
}
export function clearLink() {
  pending = ''
}
export function listen(fn: (token: string) => void) {
  function take() {
    if (pending) {
      const value = pending
      clearLink()
      fn(value)
    }
  }
  listeners.add(take)
  take()
  return () => {
    listeners.delete(take)
  }
}
