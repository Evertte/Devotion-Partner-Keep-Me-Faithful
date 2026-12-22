import { receiveLink } from '../features/groups/links'
export function redirectSystemPath({ path }: { path: string; initial: boolean }) {
  if (receiveLink(path) || /^devotionpartner:\/\/invite/i.test(path)) return '/'
  return path
}
