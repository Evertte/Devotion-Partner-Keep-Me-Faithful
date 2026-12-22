import plan from '../../../assets/plan.json'
import { dayIndex } from '../../data/calendar'
import { psalm } from '../bible/scripture'
export const starter = plan
export function daily(date: string) {
  const item = plan.days[dayIndex(date, plan.starts_on, plan.days.length)]
  return item ? planReading(item) : null
}
export function planReading(item: (typeof starter.days)[number]) {
  const [chapter, first, last = first] = item.passage.match(/\d+/g)!.map(Number)
  return { ...item, range: psalm(chapter, first, last) }
}
export type Daily = NonNullable<ReturnType<typeof daily>>
