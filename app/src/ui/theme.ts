import { createContext, useContext } from 'react'
import { Platform, useColorScheme } from 'react-native'

const light = {
  canvas: '#FAF8F1',
  surface: '#FFFFFF',
  wash: '#E0EFE8',
  ink: '#192F28',
  quiet: '#486158',
  leaf: '#17543F',
  onLeaf: '#FFFFFF',
  line: '#677D70',
  clay: '#8A3F20',
  gold: '#E8A33D',
  onGold: '#2A1C04',
  goldInk: '#8A5A0B',
  night: '#0E1C18',
  onNight: '#F3F6EB',
}
const dark = {
  canvas: '#121D1A',
  surface: '#1B2B26',
  wash: '#233B32',
  ink: '#F3F6EB',
  quiet: '#C0CFC4',
  leaf: '#9DE4BA',
  onLeaf: '#102B20',
  line: '#92AB9C',
  clay: '#FFC09B',
  gold: '#E8A33D',
  onGold: '#2A1C04',
  goldInk: '#F3C67A',
  night: '#0E1C18',
  onNight: '#F3F6EB',
}
// The prayer zone is Night in both themes. It reads the dark palette through this context.
export const Scheme = createContext<'dark' | null>(null)
export function usePalette() {
  const forced = useContext(Scheme)
  const system = useColorScheme()
  return (forced ?? system) === 'dark' ? dark : light
}
export const space = { xs: 4, sm: 8, md: 12, lg: 16, edge: 20, xl: 24, xxl: 32 }
export const size = {
  radius: 12,
  panel: 16,
  target: 48,
  control: 52,
  choice: 56,
  icon: 20,
  stroke: 1.5,
  selected: 2,
  max: 560,
}
const serif = Platform.OS === 'ios' ? 'Georgia' : 'serif'
export const type = {
  count: { fontFamily: serif, fontSize: 56, lineHeight: 64 },
  title: { fontFamily: serif, fontSize: 30, lineHeight: 38 },
  reference: { fontFamily: serif, fontSize: 24, lineHeight: 32 },
  reading: { fontFamily: serif, fontSize: 20, lineHeight: 32 },
  body: { fontSize: 17, lineHeight: 25 },
  label: { fontSize: 17, lineHeight: 24, fontWeight: '600' },
  detail: { fontSize: 15, lineHeight: 22 },
} as const
