import { useState } from 'react'
import { useRouter } from 'expo-router'
import { View } from 'react-native'
import { Action, Page, Copy, Notice, Field, ErrorText, Group, Mark } from '../../ui/components'
import { supabase } from '../../data/client'
import { pendingChoice } from '../../data/storage'
import { ChoiceScreen } from '../onboarding/ChoiceScreen'
import { space } from '../../ui/theme'

export function Account({ offline, initialLogin }: { offline: boolean; initialLogin: boolean }) {
  const router = useRouter()
  const [login, setLogin] = useState(initialLogin)
  const [name, setName] = useState(''),
    [email, setEmail] = useState(''),
    [password, setPassword] = useState('')
  const [pending, setPending] = useState(''),
    [verify, setVerify] = useState(false)
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [info, setInfo] = useState('')
  const [invalid, setInvalid] = useState('')
  function switchMode(next: boolean) {
    setName('')
    setLogin(next)
    setPassword('')
    setError('')
    setInvalid('')
    setInfo('')
    setVerify(false)
    setPending('')
  }
  async function submit() {
    if (busy) return
    setInfo('')
    setError('')
    const mail = email.trim()
    const missing =
      !login && !name.trim()
        ? 'name'
        : !/^\S+@\S+\.\S+$/.test(mail)
          ? 'email'
          : !password
            ? 'password'
            : ''
    setInvalid(missing)
    if (missing) return
    if (offline || !supabase)
      return setError('Connect to create an account or sign in. You can still read the Bible.')
    setBusy(true)
    try {
      const credentials = { email: mail, password }
      const { data, error: failure } = login
        ? await supabase.auth.signInWithPassword(credentials)
        : await supabase.auth.signUp({
            ...credentials,
            options: { data: { display_name: name.trim() } },
          })
      if (failure) {
        if (failure.code === 'email_not_confirmed') {
          setPassword('')
          setVerify(true)
          return
        }
        if (failure.code === 'weak_password') {
          setError('Choose a stronger password. ' + failure.message)
          return
        }
        throw failure
      }
      if (!data.session && data.user) {
        setPassword('')
        setPending(data.user.id)
      }
    } catch {
      setError(
        login
          ? 'Check your email and password and try again.'
          : 'We couldn’t create your account. Try again or sign in.',
      )
    } finally {
      setBusy(false)
    }
  }
  async function check() {
    if (!supabase) return
    setBusy(true)
    setError('')
    try {
      const { data, error: failure } = await supabase.auth.getSession()
      if (failure) throw failure
      if (!data.session) {
        switchMode(true)
        setInfo('Sign in to finish setting up.')
      } else if (!data.session.user.email_confirmed_at)
        setInfo('We’re still waiting for confirmation. Check your inbox and spam folder.')
    } catch {
      setError('We couldn’t check your account.')
    } finally {
      setBusy(false)
    }
  }
  if (verify)
    return (
      <Page title="Check your email">
        <Copy>
          {email
            ? 'Open the confirmation link we sent to ' + email.trim() + '. Then return here.'
            : 'Open your confirmation email, then return here.'}
        </Copy>
        {info && <Copy>{info}</Copy>}
        <ErrorText message={error} />
        <Action busy={busy} onPress={check}>
          {busy ? 'Checking your account…' : error ? 'Try again' : 'I’ve confirmed my email'}
        </Action>
        <Action disabled={busy} link onPress={() => switchMode(true)}>
          Back to sign in
        </Action>
      </Page>
    )
  if (pending)
    return (
      <ChoiceScreen
        verified={false}
        submit={async (intent) => {
          await pendingChoice.save(pending, intent)
          setVerify(true)
        }}
      />
    )
  return (
    <Page>
      <Mark />
      <View accessible accessibilityLabel="Devotion Partner: Keep Me Faithful">
        <Copy kind="title">Devotion Partner</Copy>
        <Copy kind="reference" tone="leaf">
          Keep Me Faithful
        </Copy>
      </View>
      <Copy>{login ? 'Welcome back' : 'Make time for Scripture and prayer.'}</Copy>
      {!supabase && (
        <Notice>
          <Copy>We couldn’t open your account.</Copy>
        </Notice>
      )}
      {info && <Copy>{info}</Copy>}
      <Group gap={space.lg}>
        {!login && (
          <Field
            label="Display name"
            value={name}
            onChangeText={setName}
            autoComplete="name"
            error={invalid === 'name' ? 'Enter a display name.' : undefined}
          />
        )}
        <Field
          label="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          error={invalid === 'email' ? 'Enter a valid email address.' : undefined}
        />
        <Field
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
          autoComplete={login ? 'current-password' : 'new-password'}
          onSubmitEditing={submit}
          error={invalid === 'password' ? 'Enter your password.' : undefined}
        />
        <ErrorText message={error} />
      </Group>
      <Group>
        <Action busy={busy} disabled={!supabase} onPress={submit}>
          {busy
            ? login
              ? 'Signing in…'
              : 'Creating account…'
            : login
              ? 'Sign in'
              : 'Create account'}
        </Action>
        <Action link disabled={busy} onPress={() => switchMode(!login)}>
          {login ? 'Create an account' : 'I already have an account'}
        </Action>
        <Action link onPress={() => router.push('/reader')}>
          Read the Bible offline
        </Action>
      </Group>
    </Page>
  )
}
