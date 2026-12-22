// Calendar arithmetic is always in the saved zone. Use UTC only to step through
// Gregorian dates, independent of the phone's clock and time zone.
const day = 86400000
function formatter(zone: string) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
}
function wallMillis(fmt: Intl.DateTimeFormat, instant: number) {
  const parts = Object.fromEntries(
    fmt.formatToParts(instant).map((p) => [p.type, Number(p.value)]),
  )
  return Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour % 24, parts.minute)
}
export function localDate(zone: string, now = Date.now()) {
  return new Date(wallMillis(formatter(zone), now)).toISOString().slice(0, 10)
}
export function dayIndex(date: string, anchor: string, count: number) {
  const n = (Date.parse(date) - Date.parse(anchor)) / day
  return ((n % count) + count) % count
}
export function futureDates(zone: string, time: string, now: number, count: number) {
  const fmt = formatter(zone)
  const [hour, minute] = time.split(':').map(Number)
  const start = Math.floor(wallMillis(fmt, now) / day) * day
  const dates: number[] = []
  for (let date = start; dates.length < count; date += day) {
    const wanted = date + (hour * 60 + minute) * 60000
    // Offsets on both sides of a clock change. Earliest match wins on a fold.
    const offsets = [wanted - day, wanted + day].map((t) => wallMillis(fmt, t) - t)
    const possible = [...new Set(offsets)].map((offset) => wanted - offset).sort((a, b) => a - b)
    let instant = possible.find((t) => wallMillis(fmt, t) === wanted)
    if (instant === undefined) {
      // In a gap use the first representable minute on that date.
      for (let t = possible[0]; t <= possible[possible.length - 1]; t += 60000) {
        const local = wallMillis(fmt, t)
        if (local >= wanted && local < date + day) {
          instant = t
          break
        }
      }
    }
    if (instant !== undefined && instant > now) dates.push(instant)
  }
  return dates
}
export function displayTime(time: string) {
  const [h, m] = time.split(':').map(Number)
  return new Date(Date.UTC(2000, 0, 1, h, m)).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'UTC',
  })
}
export function minutesFromInput(text: string) {
  const n = Number(text.trim())
  return /^\d+$/.test(text.trim()) && n > 0 && n <= 2147483647 ? n : null
}
