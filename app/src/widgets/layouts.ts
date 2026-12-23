import type { Entry } from './props'
// Web, tests and any platform without Home Screen widgets: nothing to draw.
export function apply(entries: Entry[]) {
  void entries
}
