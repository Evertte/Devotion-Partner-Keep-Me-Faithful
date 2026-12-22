import type { Database } from '../../data/database.types'

type Row = Database['public']['Functions']['chat_history']['Returns'][number]
type Optional = 'passage' | 'reply_to' | 'reply_name'
export type Message = Omit<Row, Optional> & { [K in Optional]: string | null }
export type Cursor = Pick<Message, 'created_at' | 'id'>
export type Reaction = Pick<
  Database['public']['Tables']['reactions']['Row'],
  'message_id' | 'user_id' | 'emoji'
>
export const emoji = { '🙏': 'Prayer', '❤️': 'Heart', '🔥': 'Fire' }
export type Change = { message_id: string; emoji: keyof typeof emoji; add: boolean }

export function tally(
  rows: Reaction[],
  user: string,
  message: string,
  symbol: keyof typeof emoji,
) {
  const matching = rows.filter((r) => r.message_id === message && r.emoji === symbol)
  return { count: matching.length, selected: matching.some((r) => r.user_id === user) }
}

// The RPC orders by PostgreSQL timestamp (microsecond precision) and ID.
// Keep its order, including timestamp ties, and never merge in unverified rows.
export async function readWindow(
  load: (before?: Cursor) => Promise<Message[]>,
  oldest?: Cursor,
  before?: Cursor,
) {
  const unique = new Map<string, Message>()
  for (;;) {
    const page = await load(before)
    for (const row of page) unique.set(row.id, row)
    const more = page.length === 30
    if (!more || !oldest || unique.has(oldest.id)) {
      return { rows: [...unique.values()].reverse(), more }
    }
    const last = page[page.length - 1]
    if (last.id === before?.id) throw Error('Invalid history cursor')
    before = { id: last.id, created_at: last.created_at }
  }
}
