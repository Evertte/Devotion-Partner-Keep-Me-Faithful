import { useState } from 'react'
import { AccessibilityInfo } from 'react-native'
import { Action, Page, Copy, Field, ErrorText } from '../../ui/components'
export function ProfileScreen({
  initial,
  back,
  save,
  signOut,
}: {
  initial: string
  back?: () => void
  save: (name: string) => Promise<void>
  signOut: () => Promise<void>
}) {
  const [name, setName] = useState(initial),
    [busy, setBusy] = useState(''),
    [error, setError] = useState('')
  async function act(out: boolean) {
    if (!out && !name.trim()) return setError('Enter a display name.')
    setBusy(out ? 'out' : 'save')
    setError('')
    try {
      if (out) {
        await signOut()
      } else {
        await save(name.trim())
        AccessibilityInfo.announceForAccessibility('Name saved.')
      }
    } catch {
      setError(out ? 'We couldn’t sign you out. Try again.' : 'We couldn’t save your name.')
    } finally {
      setBusy('')
    }
  }
  return (
    <Page title="Profile" back={back} backTo="Daily devotion">
      <Field
        label="Display name"
        value={name}
        onChangeText={setName}
        error={error.startsWith('Enter') ? error : undefined}
      />
      <Copy tone="quiet">Partners and group members will see this name.</Copy>
      {!error.startsWith('Enter') && <ErrorText message={error} />}
      <Action disabled={!!busy} onPress={() => act(false)}>
        {busy === 'save' ? 'Saving name…' : error.includes('save') ? 'Try again' : 'Save name'}
      </Action>
      <Action link disabled={!!busy} onPress={() => act(true)}>
        {busy === 'out' ? 'Signing out…' : 'Sign out'}
      </Action>
    </Page>
  )
}
