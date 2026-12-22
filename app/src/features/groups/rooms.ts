import { client, identity } from '../session/api'
import { allPages } from '../session/useQuery'
import type { Database } from '../../data/database.types'
export type GroupRow = Database['public']['Tables']['groups']['Row']
export type Progress = Database['public']['Functions']['friend_progress']['Returns'][number]
export type Room = {
  id: string
  label: string
  group?: GroupRow
  pairId?: string
  users: string[]
  names: string[]
  audience: string[]
  joined: string
  membership: string
}
export const who = (room: Room) =>
  room.pairId
    ? 'Only you and ' + room.names.join(' and ') + ' can see new messages.'
    : 'Everyone currently in this group can see new messages.'
export const version = (room: Room) => JSON.stringify([room.id, room.audience])
export async function progress(chat: string, user: string) {
  return (
    await client()
      .rpc('friend_progress', { p_chat_id: chat, p_user_id: user })
      .single()
      .throwOnError()
  ).data
}
export async function rooms(id: string): Promise<Room[]> {
  await identity(id)
  const db = client()
  const [chats, groups, members, pairs, people] = await Promise.all([
    allPages(
      async (a, b) =>
        (await db.from('chats').select('*').order('id').range(a, b).throwOnError()).data,
    ),
    allPages(
      async (a, b) =>
        (await db.from('groups').select('*').order('id').range(a, b).throwOnError()).data,
    ),
    allPages(
      async (a, b) =>
        (await db.from('group_members').select('*').order('id').range(a, b).throwOnError()).data,
    ),
    allPages(
      async (a, b) =>
        (await db.from('pairs').select('*').order('id').range(a, b).throwOnError()).data,
    ),
    allPages(
      async (a, b) =>
        (
          await db
            .from('pair_members')
            .select('*')
            .order('pair_id')
            .order('user_id')
            .range(a, b)
            .throwOnError()
        ).data,
    ),
  ])
  const result = await Promise.all(
    chats.map(async (c): Promise<Room> => {
      const pair = pairs.find((p) => p.id === c.pair_id)
      const g = groups.find((g) => g.id === (c.group_id ?? pair?.group_id))
      const roster = members.filter((m) => m.group_id === g?.id)
      const own = roster.find((m) => m.user_id === id)
      const users = pair
        ? people.filter((p) => p.pair_id === pair.id).map((p) => p.user_id)
        : roster.map((m) => m.user_id)
      if (
        !users.includes(id) ||
        (!pair && !g) ||
        (g && !own) ||
        (pair?.group_id && !g) ||
        !!c.pair_id !== !!pair
      )
        throw Error('Changed roster')
      const names = pair
        ? await Promise.all(
            users
              .filter((u) => u !== id)
              .map(async (u) => (await progress(c.id, u)).display_name),
          )
        : []
      const label = pair
        ? (g
            ? (users.length === 3 ? 'Trio' : 'Pair') + ' · ' + g.name + ' · '
            : 'Direct partner · ') + names.join(' and ')
        : 'Group · ' + g!.name
      return {
        id: c.id,
        group: g,
        pairId: pair?.id,
        users,
        names,
        label,
        joined: pair?.started_at ?? own!.joined_at,
        membership: own?.id ?? pair!.id,
        audience: pair ? [pair.id] : roster.map((m) => m.id).sort(),
      }
    }),
  )
  await identity(id)
  return result.map((r) =>
    result.some((s) => s.id !== r.id && s.label === r.label)
      ? { ...r, label: r.label + ' · ' + new Date(r.joined).toLocaleString() }
      : r,
  )
}
