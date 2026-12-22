import { client, identity } from '../session/api'
import { allPages } from '../session/useQuery'
import type { Room } from '../groups/rooms'
import { readWindow, type Change, type Cursor, type Reaction } from './history'

export function unavailable(error: unknown) {
  return error instanceof Error && error.message === 'Room unavailable'
}

// A group chat ID survives a leave and rejoin. The membership ID does not.
export async function checkAccess(id: string, room: Room) {
  await identity(id)
  const result =
    room.group && !room.pairId
      ? await client()
          .from('group_members')
          .select('id')
          .eq('id', room.membership)
          .eq('user_id', id)
          .is('left_at', null)
          .maybeSingle()
          .throwOnError()
      : await client().from('chats').select('id').eq('id', room.id).maybeSingle().throwOnError()
  if (!result.data) throw Error('Room unavailable')
  await identity(id)
}

export async function history(chat: string, oldest?: Cursor, before?: Cursor) {
  return readWindow(
    async (cursor) =>
      (
        await client()
          .rpc('chat_history', {
            p_chat_id: chat,
            p_before_id: cursor?.id,
            p_before_time: cursor?.created_at,
          })
          .throwOnError()
      ).data,
    oldest,
    before,
  )
}

export async function reactions(messages: Cursor[]) {
  const result: Reaction[] = []
  for (let start = 0; start < messages.length; start += 30) {
    const ids = messages.slice(start, start + 30).map((m) => m.id)
    const rows = await allPages(
      async (a, b) =>
        (
          await client()
            .from('reactions')
            .select('message_id,user_id,emoji')
            .in('message_id', ids)
            .order('message_id')
            .order('user_id')
            .order('emoji')
            .range(a, b)
            .throwOnError()
        ).data,
    )
    result.push(...rows)
  }
  return result
}

export async function react(id: string, { message_id, emoji, add }: Change) {
  const key = { user_id: id, message_id, emoji }
  const table = client().from('reactions')
  if (add) {
    const { error } = await table.insert(key)
    // A retry can find this user's exact reaction already present.
    if (error && error.code !== '23505') throw error
  } else await table.delete().match(key).throwOnError()
}
