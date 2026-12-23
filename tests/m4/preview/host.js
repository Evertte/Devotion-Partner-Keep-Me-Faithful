// Substitute data services for a web preview of the welcome screen. Fictional people.
import { View } from 'react-native'
export const SafeAreaView = View
export const useRouter = () => ({ push() {}, back() {}, canGoBack: () => true, dismissTo() {} })
export const useFocusEffect = () => {}
export const useLocalSearchParams = () => ({})
export const storage = { getItem: async () => null, setItem: async () => {}, removeItem: async () => {} }
export const pendingChoice = {}
export const useNetInfo = () => ({ isConnected: true })
const partner = new URLSearchParams(location.hash.slice(1)).get('partner') || 'Kwame'
const people = ['ama', 'kwame', 'mary', 'noah', 'osei']
const tables = {
  profiles: [{ user_id: 'ama', display_name: 'Ama', intent: 'group' }],
  devotion_settings: [{ user_id: 'ama', zone: 'UTC' }],
  chats: [{ id: 'group-chat', pair_id: null, group_id: 'group' }],
  groups: [{ id: 'group', name: 'Morning Prayer' }],
  group_members: people.map((user_id) => ({ id: 'm-' + user_id, user_id, group_id: 'group', joined_at: '2026-12-01T06:00:00Z' })),
  pairs: [],
  pair_members: [],
}
function query(rows) {
  let one = false
  const q = {
    select: () => q, order: () => q, range: () => q,
    eq(k, v) { rows = rows.filter((r) => r[k] === v); return q },
    single() { one = true; return q }, maybeSingle() { one = true; return q },
    throwOnError: async () => ({ data: one ? (rows[0] ?? null) : rows }),
  }
  return q
}
export const supabase = {
  auth: { getSession: async () => ({ data: { session: { user: { id: 'ama' } } } }) },
  from: (name) => query(tables[name] ?? []),
  rpc: () => query([{ display_name: partner, current_days: 12, missed_days: [] }]),
}
export default {}
