import { useLocalSearchParams, useRouter } from 'expo-router'
import { useState, useRef, useEffect, type ComponentRef } from 'react'
import {
  View,
  ScrollView,
  BackHandler,
  AccessibilityInfo,
  useWindowDimensions,
} from 'react-native'
import { useNetInfo } from '@react-native-community/netinfo'
import { Action, Copy, Page, ErrorText, Group } from '../ui/components'
import {
  catalog,
  editions,
  adjacent,
  read,
  reference,
  type Edition,
  type Passage,
} from '../features/bible/scripture'
import { Editions, Reading } from '../features/bible/Reading'
import { daily } from '../features/plans/daily'

import { Devotion, StartBlock, type Entry } from '../features/session/Devotion'

type Selection = { edition: Edition; passage: Passage; guided: boolean }
type OpenReading = Selection & { rows: ReturnType<typeof read> }
type Mode = 'read' | 'choose' | 'book' | 'chapter' | 'edition'
export default function Reader() {
  const router = useRouter()
  const [entry, enter] = useState<Entry>()
  const { date, edition, from, resume } = useLocalSearchParams<{
    date?: string
    edition?: string
    from?: string
    resume?: string
  }>()
  const plan = date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? daily(date) : null
  const original = edition === 'KJV' || edition === 'WEB' ? edition : undefined
  // Keep the displayed verses until the next selection has loaded successfully.
  const [current, setCurrent] = useState<OpenReading | null>(() =>
    plan && original
      ? { edition: original, passage: plan.range, guided: true, rows: read(original, plan.range) }
      : null,
  )
  const [failed, setFailed] = useState<Selection | null>(null)
  const [mode, setMode] = useState<Mode>(current ? 'read' : plan ? 'edition' : 'choose')
  const [ed, setEd] = useState<Edition | undefined>(original),
    [book, setBook] = useState(''),
    [chapter, setChapter] = useState(0)
  const [error, setError] = useState(''),
    [version, setVersion] = useState(0)
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null)
  const offsets = useRef<Record<number, number>>({}),
    top = useRef(0),
    anchor = useRef(current?.passage.first ?? 1),
    restore = useRef<number | null>(null)
  const { fontScale, width } = useWindowDimensions()
  const info = useNetInfo()
  const offline = info.isConnected === false || info.isInternetReachable === false
  const timed = !!entry || (from === 'Today' && resume === 'yes')
  const selected = catalog.find((b) => b.id === book)
  function change(next: Mode) {
    setError('')
    setFailed(null)
    setMode(next)
  }
  function back() {
    if (mode === 'book' || mode === 'chapter') change('choose')
    else if (mode !== 'read' && current) {
      restore.current = anchor.current
      change('read')
    } else if (router.canGoBack()) router.back()
    else router.replace('/')
  }
  useEffect(() => {
    if (timed) return
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      back()
      return true
    })
    return () => sub.remove()
  })
  useEffect(() => {
    const verse = anchor.current
    const timer = setTimeout(() => {
      if (verse > 1 && offsets.current[verse] != null)
        scroll.current?.scrollTo({ y: top.current + offsets.current[verse], animated: false })
    }, 100)
    return () => clearTimeout(timer)
  }, [fontScale, width])
  function open(p: Passage, guided: boolean, edition?: Edition, keep = false) {
    if (!edition) return setError('Choose a translation.')
    if (!p.book) return setError('Choose a book.')
    if (!p.chapter) return setError('Choose a chapter.')
    const rows = read(edition, p)
    if (!rows || (keep && !guided && !rows.some((v) => v.number === anchor.current))) {
      setFailed(rows ? null : { edition, passage: p, guided })
      const ref = keep && !guided ? reference({ ...p, first: anchor.current }) : reference(p)
      return setError(
        mode === 'read'
          ? 'We couldn’t open ' + reference(p) + '.'
          : current?.rows
            ? ref + ' isn’t available in ' + edition + '. Your passage hasn’t changed.'
            : 'We couldn’t open ' + edition + ' on this device.',
      )
    }
    restore.current = keep ? anchor.current : null
    if (!keep) anchor.current = p.first ?? 1
    offsets.current = {}
    setCurrent({ passage: p, edition, guided, rows })
    setVersion((x) => x + 1)
    change('read')
    AccessibilityInfo.announceForAccessibility(reference(p) + ', ' + editions[edition])
  }
  if (timed) return <Devotion entry={entry} offline={offline} cancel={() => enter(undefined)} />
  if (mode === 'book' || mode === 'chapter') {
    const items =
      mode === 'book'
        ? catalog.map((b) => ({ value: b.id, label: b.name }))
        : Array.from({ length: selected?.chapters ?? 0 }, (_, i) => ({
            value: String(i + 1),
            label: String(i + 1),
          }))
    return (
      <Page
        key={mode}
        title={mode === 'book' ? 'Choose a book' : 'Choose a chapter'}
        back={back}
        backTo="Choose a passage"
      >
        <Group>
          {items.map(({ value, label }, i) => (
            <Action
              link
              key={value}
              label={
                label +
                ', ' +
                (i + 1) +
                ' of ' +
                items.length +
                ((mode === 'book' ? book === value : String(chapter) === value)
                  ? ', selected'
                  : '')
              }
              onPress={() => {
                if (mode === 'book') {
                  if (book !== value) setChapter(0)
                  setBook(value)
                } else setChapter(Number(value))
                change('choose')
              }}
            >
              {label}
            </Action>
          ))}
        </Group>
      </Page>
    )
  }
  if (mode === 'read' && current) {
    const { edition: active, passage: p, guided } = current
    const retry = failed ?? (!current.rows ? current : null)
    const prev = adjacent(p, -1),
      next = adjacent(p, 1)
    const controls = current.rows && !guided && (
      <Group>
        {prev && (
          <Action link onPress={() => open(prev, false, active)}>
            Previous chapter
          </Action>
        )}
        {next && (
          <Action link onPress={() => open(next, false, active)}>
            Next chapter
          </Action>
        )}
      </Group>
    )
    return (
      <Page
        key={'read' + version}
        back={back}
        backTo={from ?? 'Account'}
        scroll={scroll}
        onScroll={(offset) => {
          if (restore.current !== null) return
          let v = p.first ?? 1
          for (const [num, y] of Object.entries(offsets.current))
            if (y + top.current <= offset + 1) v = Number(num)
          anchor.current = v
        }}
        extra={
          <Action
            link
            label={'Change translation, ' + editions[active]}
            onPress={() => {
              setEd(active)
              change('edition')
            }}
          >
            {active}
          </Action>
        }
      >
        <Group>
          <Copy kind="title">{reference(p)}</Copy>
          <Action
            link
            onPress={() => {
              setEd(active)
              setBook(p.book)
              setChapter(p.chapter)
              change('choose')
            }}
          >
            Choose a passage
          </Action>
        </Group>
        {current.rows && (
          <StartBlock
            eligible={from === 'Today' && !offline}
            guided={guided}
            edition={active}
            passage={reference(p)}
            open={enter}
          />
        )}
        {offline && <Copy tone="quiet">You’re offline. You can still read and pray.</Copy>}
        {offline && (from === 'Today' || from === 'Daily devotion') && (
          <Copy tone="quiet">Connect to the internet to count time toward your streak.</Copy>
        )}
        {controls}
        <ErrorText
          message={error || (!current.rows ? 'We couldn’t open ' + reference(p) + '.' : '')}
        />
        {retry && (
          <Action link onPress={() => open(retry.passage, retry.guided, retry.edition)}>
            Try again
          </Action>
        )}
        {current.rows && (
          <View
            onLayout={(e) => {
              top.current = e.nativeEvent.layout.y
            }}
          >
            <Reading
              edition={active}
              passage={p}
              rows={current.rows}
              plan={guided && plan ? plan : undefined}
              measure={(v, y) => {
                offsets.current[v] = y
                if (v === restore.current) {
                  requestAnimationFrame(() => {
                    scroll.current?.scrollTo({ y: y + top.current, animated: false })
                    restore.current = null
                  })
                }
              }}
            />
          </View>
        )}
        {controls}
        <Copy kind="detail" tone="quiet">
          Text size follows your device settings.
        </Copy>
      </Page>
    )
  }
  const fixed = mode === 'edition' ? (current?.passage ?? plan?.range) : undefined
  return (
    <Page
      key={mode}
      title={fixed ? 'Choose a translation' : 'Choose a passage'}
      back={back}
      backTo={current ? 'Bible reader' : (from ?? 'Account')}
    >
      <Editions
        selected={ed}
        select={(v) => {
          setEd(v)
          setFailed(null)
          setError('')
        }}
      />
      {fixed ? (
        <Copy kind="reference">{reference(fixed)}</Copy>
      ) : (
        <>
          <Group>
            <Copy kind="label">Book</Copy>
            <Action link onPress={() => change('book')}>
              {selected?.name ?? 'Choose a book'}
            </Action>
          </Group>
          <Group>
            <Copy kind="label">Chapter</Copy>
            <Action link onPress={() => (book ? change('chapter') : setError('Choose a book.'))}>
              {chapter ? String(chapter) : 'Choose a chapter'}
            </Action>
          </Group>
        </>
      )}
      <ErrorText message={error} />
      <Action
        onPress={() =>
          open(
            fixed ?? { book, chapter },
            fixed ? (current?.guided ?? true) : false,
            ed,
            !!(current && fixed),
          )
        }
      >
        {failed
          ? 'Try again'
          : fixed
            ? current
              ? 'Apply translation'
              : 'Open passage'
            : 'Open chapter'}
      </Action>
    </Page>
  )
}
