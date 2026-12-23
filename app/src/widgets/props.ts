// Widget data. Keep this file free of imports: the widget build reads it on its own.
// Every value is plain text, already worded and dated by `widgetProps` in sync.ts.
export type WidgetProps = {
  /** `empty` is the no snapshot / signed out state: logo and message only. */
  state: 'empty' | 'ready' | 'word' | 'manual'
  /** The local date this entry belongs to, such as "Tue, Dec 22". Empty when `empty`. */
  date: string
  title: string
  reference: string
  verse: string
  message: string
  prayer: string
  /** The user's own count, such as "5 days". Empty when unknown, zero or `empty`. */
  count: string
}
export const copy = {
  ready: 'Your quiet time is ready',
  word: 'Today’s Word',
  pray: 'Pray',
  choose: 'Choose a passage in the app.',
  begin: 'Open Devotion Partner to begin.',
  prayer: 'Take a moment to talk with God about what’s on your heart.',
}
export const EMPTY: WidgetProps = {
  state: 'empty',
  date: '',
  title: '',
  reference: '',
  verse: '',
  message: copy.begin,
  prayer: '',
  count: '',
}
export const names = { pray: 'PrayWidget', word: 'WordWidget' }
export const link = 'devotionpartner://'
export type Entry = { date: Date; props: WidgetProps }
