import { useState } from 'react'
import { View } from 'react-native'
import { Action, Choice, Notice, Page, Copy, ErrorText, Group } from '../../ui/components'
import type { Intent } from '../../data/client'
const choices = [
  [
    'partner',
    'A partner',
    'Recommended\nYou and a friend each read the Bible and pray every day. You encourage each other to keep going.',
    'Invitations aren’t available in this build. You can still set up your devotion.',
  ],
  [
    'group',
    'A group',
    'Each member reads the Bible and prays daily. You encourage one another. Create a group or join with a code.',
    'Groups aren’t available in this build. You can still set up your devotion.',
  ],
  ['solo', 'Just me for now', 'Begin reading and praying daily at your own pace.', null],
] as const
export function ChoiceScreen({
  submit,
  verified,
  initial,
}: {
  submit: (v: Intent) => Promise<void>
  verified: boolean
  initial?: Intent
}) {
  const [intent, select] = useState(initial)
  const [busy, setBusy] = useState(false),
    [error, setError] = useState('')
  async function save() {
    if (!intent) return setError('Choose how you’d like to begin.')
    setBusy(true)
    try {
      await submit(intent)
    } catch {
      setError('We couldn’t save your choice.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <Page title="Who will keep you faithful?">
      <View accessibilityRole="radiogroup" accessibilityLabel="Who will keep you faithful?">
        <Group>
          {choices.map(([id, title, detail, hint]) => (
            <Group key={id}>
              <Choice
                title={title}
                detail={detail}
                selected={intent === id}
                onPress={() => {
                  if (!busy) {
                    select(id)
                    setError('')
                  }
                }}
              />
              {intent === id && hint && (
                <Notice>
                  <Copy>{hint}</Copy>
                </Notice>
              )}
            </Group>
          ))}
        </Group>
      </View>
      <ErrorText message={error} />
      <Action onPress={save} busy={busy}>
        {busy && verified ? 'Saving your choice…' : error && intent ? 'Try again' : 'Continue'}
      </Action>
    </Page>
  )
}
