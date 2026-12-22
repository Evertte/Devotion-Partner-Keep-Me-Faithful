// The empty string represents a previously confirmed solo lookup.
// A missing selection after revalidation cannot select a different chat.
export type Consent = { selected?: string; changed: boolean }
export function resolve(eligible: string[], previous?: Consent): Consent {
  if (!previous)
    return { selected: eligible.length > 1 ? undefined : (eligible[0] ?? ''), changed: false }
  const retained =
    previous.selected === '' ? !eligible.length : eligible.includes(previous.selected ?? '')
  if (retained) return previous
  return {
    selected: eligible.length ? undefined : '',
    changed: previous.changed || previous.selected !== undefined || !eligible.length,
  }
}
