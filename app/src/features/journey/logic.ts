import type { Room } from '../groups/rooms'

export const copy = {
  solo: 'We’re glad you’re here.',
  breath: 'Take a deep breath.',
  begin: 'Begin with prayer',
  prayer: [
    'Let’s step into a quiet place.',
    'Breathe in…',
    'and breathe out.',
    'God is here with you.',
    'It’s time to talk to Him.',
  ],
  lock: 'Keep the app open while you pray. Locking your phone pauses your time.',
  manualPrayer: 'Take a moment to talk with God about what’s on your heart.',
  amen: 'Amen, open the Word',
  before: 'Before you read',
  slowly: 'Read it slowly, twice. Let one line find you.',
  open: 'Open the Word',
  manualMeditate: 'What is one line you want to carry today?',
  unpaired: 'You’re no longer paired. Your day still counts.',
  road: 'Your road',
}
// Seconds each prayer line stays before the next one (the last opens the prayer card).
export const prayerSeconds = [2.8, 4, 4, 3, 2.8]

export function greeting(hour: number, name?: string | null) {
  const part =
    hour >= 4 && hour < 12 ? 'Good morning' : hour >= 12 && hour < 17 ? 'Good afternoon' : 'Good evening'
  const who = name?.trim()
  return who ? part + ', ' + who + '.' : part + '.'
}
export function partnerLine(name: string, others: number) {
  return others < 1
    ? name + ' is with you today.'
    : name + ' and ' + (others === 1 ? '1 other' : others + ' others') + ' are with you today.'
}
// The pair partner is named first. Everyone else the reader shares a pair or
// group with is counted once. Group members carry no name until it is read.
export function pick(list: Room[], id: string) {
  const pair = list.find((r) => r.pairId && !r.group) ?? list.find((r) => r.pairId)
  const room = pair ?? list.find((r) => r.users.some((u) => u !== id))
  const user = room?.users.find((u) => u !== id)
  if (!room || !user) return null
  const everyone = new Set(list.flatMap((r) => r.users))
  everyone.delete(id)
  everyone.delete(user)
  return {
    room: room.id,
    user,
    name: pair ? pair.names[0] : undefined,
    others: everyone.size,
    pair: !!pair,
  }
}

export const faithful = (n: number) => (n === 1 ? '1 day faithful' : n + ' days faithful')
export const mornings = (n: number) =>
  n === 1 ? '1 morning in a row' : n + ' mornings in a row'
export function roadLine(current: number, misses: number, done: boolean) {
  return done
    ? 'Today’s step is done. See you tomorrow.'
    : current
      ? 'Today’s step is waiting.'
      : misses
        ? 'Start a new road today.'
        : 'Your road starts with today.'
}
export function signpost(count: number) {
  return [7, 30, 100].find((n) => n > count) ?? (Math.floor(count / 100) + 1) * 100
}
export const signLabel = (n: number) => (n === 7 ? '1 week' : n + ' days')
// Up to the last seven days as numbered steps on the first seven positions,
// the next signpost ahead of them and the one after it near the horizon.
export function roadSteps(count: number) {
  const shown = Math.max(0, Math.min(count, 7))
  const next = signpost(count)
  return {
    steps: Array.from({ length: shown }, (_, i) => count - shown + i + 1),
    friends: Math.max(0, shown - 1),
    sign: { at: next === 7 ? 6 : 7, label: signLabel(next) },
    later: { at: 8, label: signLabel(signpost(next)) },
  }
}

const dayMs = 86400000
export function weekStart(date: string) {
  const t = Date.parse(date + 'T00:00:00Z')
  return new Date(t - ((new Date(t).getUTCDay() + 6) % 7) * dayMs).toISOString().slice(0, 10)
}
// Monday to Sunday of the week holding the given local date.
export function weekCircles(date: string, complete: string[]) {
  const start = Date.parse(weekStart(date) + 'T00:00:00Z')
  return ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((letter, i) => {
    const day = new Date(start + i * dayMs).toISOString().slice(0, 10)
    return { day, letter, done: complete.includes(day), today: day === date }
  })
}
// One line from a verse: the first sentence or clause when the verse has several.
export function quote(text: string) {
  const clean = text.trim()
  const end = clean.slice(0, -1).search(/[.;!?]/)
  return end > 0 ? clean.slice(0, end + 1) : clean
}
export function timeLeft(seconds: number, large: boolean) {
  const m = Math.floor(seconds / 60),
    s = seconds % 60
  return {
    label:
      m + ' minute' + (m === 1 ? '' : 's') + ' ' + s + ' second' + (s === 1 ? '' : 's') + ' left',
    text:
      large || m > 99
        ? m + ' min ' + s + ' sec left'
        : m + ':' + String(s).padStart(2, '0') + ' left',
  }
}
