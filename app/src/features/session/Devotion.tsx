import { useCallback, useEffect, useRef, useState } from 'react'
import { BackHandler } from 'react-native'
import { useRouter } from 'expo-router'
import { Action, Copy, ErrorText, Group, Page } from '../../ui/components'
import { begin, client, forgetFinish, identity, prepare, requestId, type Setup } from './api'
import type { Session } from './clock'
import { TimedReading } from './TimedReading'
import { SessionSummary } from './SessionSummary'
import { Completion } from '../journal/Journal'
import { starter } from '../plans/daily'
import { storage } from '../../data/storage'
import { Welcome } from '../journey/Welcome'
import { showFinishedDevotionOnWidget } from '../../widgets/sync'
import { Celebration, celebratedKey } from '../journey/Celebration'

export type Entry = { setup: Setup; passage: string; edition: string }

export function StartBlock({
  eligible,
  guided,
  passage,
  edition,
  open,
}: {
  eligible: boolean
  guided: boolean
  passage: string
  edition: string
  open: (entry: Entry) => void
}) {
  const [setup, setSetup] = useState<Setup>()
  const [failed, fail] = useState(false)
  const [attempt, retry] = useState(0)
  useEffect(() => {
    let live = true
    if (eligible)
      prepare()
        .then((data) => {
          if (live) {
            fail(false)
            setSetup(data)
          }
        })
        .catch(() => {
          if (live) fail(true)
        })
    return () => {
      live = false
    }
  }, [eligible, attempt])
  const recommended = setup?.settings.plan_id
  const minutes = setup?.settings.minutes ?? 10
  const duration =
    minutes + (minutes === 1 ? ' minute' : ' minutes') + ' for Scripture and prayer'
  return (
    <Group>
      <Copy kind="detail" tone="quiet">
        Browsing · Timer off
      </Copy>
      {eligible &&
        (failed ? (
          <>
            <ErrorText message="We couldn’t check your devotion." />
            <Action
              link
              label="Try again, check devotion"
              onPress={() => {
                fail(false)
                retry((n) => n + 1)
              }}
            >
              Try again
            </Action>
          </>
        ) : !setup ? (
          <Copy>Checking your devotion…</Copy>
        ) : setup.row ? (
          <SessionSummary
            row={setup.row}
            pending={setup.pending}
            open={() => open({ setup, passage, edition })}
          />
        ) : recommended && (!guided || recommended !== starter.id) ? (
          <Copy>Open today’s passage from Today for your timed devotion.</Copy>
        ) : !recommended && guided ? (
          <Copy>Choose a passage for your timed devotion.</Copy>
        ) : (
          <>
            <Copy>{duration}</Copy>
            <Action
              label={'Start devotion, ' + duration}
              onPress={() => open({ setup, passage, edition })}
            >
              Start devotion
            </Action>
          </>
        ))}
    </Group>
  )
}

export function Devotion({
  entry,
  offline,
  cancel,
}: {
  entry?: Entry
  offline: boolean
  cancel: () => void
}) {
  const router = useRouter()
  const [settings, setSettings] = useState(entry?.setup.settings)
  const pending = entry?.setup.pending
  const [row, setRow] = useState<Session | null>(pending ? null : (entry?.setup.row ?? null))
  const [recovered, setRecovered] = useState(false)
  // A new devotion opens with the welcome. Resume and recovery go straight to the timer.
  const [welcome, greet] = useState(!!entry && !pending && !row)
  const [fresh, setFresh] = useState(false)
  const [party, celebrate] = useState<string>()
  const [prompt, showPrompt] = useState(!!entry && !pending && !row && !settings?.suppress_silent)
  const [attempt, retry] = useState(0)
  const [error, fail] = useState('')
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState('')
  const key = useRef<string | null>(null)
  const starting = !!entry && !pending && !row && !prompt && !welcome
  const user = settings?.user_id
  const finished = row?.finished_at
  useEffect(() => {
    if (welcome || prompt || row || offline) return
    let live = true
    async function load() {
      if (!entry || pending) {
        const data = await prepare()
        if (!live) return
        if (pending && data.row?.id !== entry?.setup.row?.id) throw Error('Attempt changed')
        if (!data.row) {
          router.dismissTo('/')
          return
        }
        setSettings(data.settings)
        if (data.pending && !data.row.finished_at) {
          await forgetFinish(data.settings.user_id)
          if (!live) return
          setRecovered(true)
        }
        // A finish confirmed while the reader was away is still celebrated, once.
        if (data.row.finished_at) {
          // If the marker can't be read, assume it was shown: never celebrate twice.
          const id = data.row.id
          const seen = await storage.getItem(celebratedKey(data.settings.user_id)).catch(() => id)
          if (!live) return
          if (seen !== data.row.id) celebrate(data.row.id)
        }
        setRow(data.row)
        return
      }
      key.current ??= await requestId()
      if (!live) return
      const result = await begin(
        entry.setup.settings.user_id,
        key.current,
        entry.edition,
        entry.passage,
      )
      if (!live) return
      if (result.request_id !== key.current) setNotice('Continuing your earlier devotion.')
      else if (result.passage !== entry.passage) setNotice('Today’s reading has changed.')
      setFresh(result.request_id === key.current)
      setRow(result)
    }
    load().catch(() => {
      if (live)
        fail(starting ? 'We couldn’t confirm the start.' : 'We couldn’t resume your devotion.')
    })
    return () => {
      live = false
    }
  }, [entry, welcome, prompt, offline, attempt, row, router, starting, pending])
  useEffect(() => {
    if (user && finished) void forgetFinish(user).catch(() => {})
    if (user && finished) showFinishedDevotionOnWidget(finished)
  }, [finished, user])
  const confirm = useCallback((next: Session) => {
    if (next.finished_at) celebrate(next.id)
    setRow(next)
  }, [])
  function home() {
    router.dismissTo('/')
  }
  function back() {
    if (saving) return
    if (!row && entry) cancel()
    else home()
  }
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      back()
      return true
    })
    return () => sub.remove()
  })
  async function suppress() {
    if (!user || saving) return
    setSaving(true)
    fail('')
    try {
      await identity(user)
      await client().rpc('suppress_silent_suggestion').throwOnError()
      showPrompt(false)
    } catch {
      fail('We couldn’t save your choice.')
    } finally {
      setSaving(false)
    }
  }
  if (row && settings)
    return row.finished_at ? (
      party === row.id ? (
        <Celebration
          row={row}
          zone={settings.zone}
          offline={offline}
          done={() => celebrate(undefined)}
        />
      ) : (
        <Completion row={row} zone={settings.zone} offline={offline} back={home} />
      )
    ) : (
      <TimedReading
        initial={row}
        initiallyPaused={recovered}
        offline={offline}
        back={home}
        complete={confirm}
        notice={notice}
        fresh={fresh}
      />
    )
  if (welcome && settings)
    return <Welcome id={settings.user_id} offline={offline} begin={() => greet(false)} back={back} />
  if (prompt)
    return (
      <Page title="Before you begin" back={back} backTo="Bible reader">
        <Copy>Would you like to silence your phone before you begin?</Copy>
        <Copy>You can turn on Do Not Disturb yourself.</Copy>
        <ErrorText message={error} />
        <Action
          disabled={saving}
          onPress={() => {
            fail('')
            showPrompt(false)
          }}
        >
          Done
        </Action>
        <Action link busy={saving} onPress={suppress}>
          {saving ? 'Saving your choice…' : error ? 'Try again' : 'Don’t remind me'}
        </Action>
      </Page>
    )
  return (
    <Page back={back} backTo={entry ? 'Bible reader' : 'Today'}>
      {offline ? (
        <Copy>Connect to start your timer.</Copy>
      ) : error ? (
        <>
          <ErrorText message={error} />
          <Action
            onPress={() => {
              fail('')
              retry((n) => n + 1)
            }}
          >
            Try again
          </Action>
        </>
      ) : (
        <Copy>{entry ? 'Starting devotion…' : 'Resuming devotion…'}</Copy>
      )}
    </Page>
  )
}
