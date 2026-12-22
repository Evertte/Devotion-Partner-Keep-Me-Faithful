import { Incoming } from '../nudges/Encouragement'
import { useState, useCallback } from 'react'
import { Action, Choice, Copy, Group, Notice, ErrorText } from '../../ui/components'
import { client } from '../session/api'
import { useQuery } from '../session/useQuery'
import { dayCount, calendarDate } from '../streaks/Progress'
import type { Go, Route } from '../groups/Social'
import { progress, version, type Room, type Progress } from '../groups/rooms'
import { Days, daysError, Method, Preview, Submit, useCommand } from '../groups/forms'
import { daysFrom } from '../groups/links'

type Props = {
  id: string
  room: Room
  list: Room[]
  go: Go
  route: Route
  refresh: (s?: string) => void
  reset: (s: string) => void
  back: () => void
  hidden: boolean
}
async function details(room: Room) {
  const group = room.group?.id
  const db = client()
  const [people, rules, pending, options] = await Promise.all([
    Promise.all(room.users.map(async (u) => [u, await progress(room.id, u)] as const)),
    db
      .from('grace_rules')
      .select('*')
      .is('ends_at', null)
      .eq(group ? 'group_id' : 'pair_id', group ?? room.pairId!)
      .throwOnError(),
    group ? db.rpc('pending_match', { p_group_id: group }).throwOnError() : { data: [] },
    group ? db.rpc('match_options', { p_group_id: group }).throwOnError() : { data: [] },
  ])
  return {
    people: new Map<string, Progress>(people),
    active: rules.data.find((r) => r.effective_at),
    pending: rules.data.find((r) => !r.effective_at),
    draft: pending.data,
    options: options.data,
  }
}
type Data = Awaited<ReturnType<typeof details>>
type Details = Props & Data & { match?: Room; reload: (info?: string) => void }
// A group and its chat survive a leave and rejoin. A new membership ID
// or partner assignment must discard every result from the previous interval,
// even when the same person appears again between two refreshes.
export function Relationship(props: Props) {
  const { id, room, route, list } = props
  const related = room.group
    ? list
        .filter((r) => r.group?.id === room.group!.id)
        .map(version)
        .sort()
    : []
  const interval = JSON.stringify([id, route.user, room.membership, version(room), related])
  return <CurrentRelationship key={interval} {...props} />
}

function CurrentRelationship(props: Props) {
  const { room, id, list, hidden, route, refresh } = props
  const load = useCallback(() => details(room), [room])
  const { data: result, failed, retry } = useQuery(load, hidden)
  const data =
    result &&
    room.users.every((u) => result.people.has(u)) &&
    result.people.size === room.users.length
      ? result
      : undefined
  if (failed)
    return (
      <Group>
        <Copy>We couldn’t load progress.</Copy>
        <Action onPress={retry}>Try again</Action>
      </Group>
    )
  if (!data) return <Copy>Checking progress…</Copy>
  const match = room.group
    ? list.find((m) => m.pairId && m.group?.id === room.group!.id)
    : undefined
  const args = {
    ...props,
    ...data,
    match,
    reload: (message = '') => {
      retry()
      refresh(message)
    },
  }
  if (route.screen === 'grace') return <Grace {...args} key={data.active?.id} />
  if (route.screen === 'matching')
    return <Matching {...args} key={room.group!.mode + room.audience.join()} />
  if (room.group && !route.user) return <Roster {...args} />
  const user = route.user ?? room.users.find((u) => u !== id)
  const person = user && data.people.get(user)
  if (!user || !person) return <Copy>This space is no longer available.</Copy>
  return <Friend {...args} person={person} user={user} />
}
function Roster({ id, room, people, go, match, active, draft, reset }: Details) {
  const [leaving, confirm] = useState(false)
  const g = room.group!,
    c = useCommand(id)
  const admin = id === g.admin_id
  if (leaving)
    return (
      <Group>
        <Copy kind="reference">Leave {g.name}?</Copy>
        <Copy>You’ll lose access to the group, its chats and your match here.</Copy>
        <Submit
          command={c}
          submit={() =>
            c.run(
              'Leaving…',
              async () => {
                await client()
                  .rpc('leave_group', { p_group_id: g.id, p_membership_id: room.membership })
                  .throwOnError()
              },
              () => reset('You left the group.'),
              'We couldn’t confirm that you left.',
            )
          }
        >
          Leave group
        </Submit>
        <Action link disabled={!!c.busy} onPress={() => confirm(false)}>
          Cancel
        </Action>
      </Group>
    )
  return (
    <>
      <Action link onPress={() => go('conversation', room.id)}>
        Group chat
      </Action>
      <Group>
        <Copy kind="reference">Your partners</Copy>
        {match ? (
          <>
            <Copy>{match.names.join(' and ')}</Copy>
            {match.users.length === 3 && (
              <Copy>You’re partners. Each of you can reach out to either friend.</Copy>
            )}
            <Action link onPress={() => go('conversation', match.id)}>
              Partner chat
            </Action>
          </>
        ) : (
          <Copy>
            {people.size === 1
              ? 'You’re the first member. Invite a friend when you’re ready.'
              : 'Waiting for a partner.'}
          </Copy>
        )}
        <Action link onPress={() => go('matching', room.id)}>
          {'Matching · ' + (g.mode === 'auto' ? 'Automatic' : 'Manual')}
        </Action>
        {!!draft.length && <Action onPress={() => go('matching', room.id)}>Review match</Action>}
        <Action link onPress={() => go('grace', room.id)}>
          {'Grace period · ' + (active ? dayCount(active.days) : 'Checking…')}
        </Action>
        <Action onPress={() => go('invite', room.id)}>{'Invite to ' + g.name}</Action>
      </Group>
      <Copy kind="reference">Members</Copy>
      {[...people].map(([u, p]) => (
        <Group key={u}>
          <Copy kind="label">
            {p.display_name}
            {u === id ? ' · You' : ''}
            {g.admin_id === u ? ' · Admin' : ''}
          </Copy>
          <Copy>
            {u === id ? 'Your streak · ' : ''}
            {dayCount(p.current_days)}
          </Copy>
          {u !== id && (
            <Action link onPress={() => go('friend', room.id, u)}>
              {'View ' + p.display_name}
            </Action>
          )}
        </Group>
      ))}
      {!admin && (
        <Action link onPress={() => confirm(true)}>
          Leave group
        </Action>
      )}
    </>
  )
}
function Friend({
  room,
  go,
  person,
  user,
  match,
  id,
  route,
  hidden,
  list,
}: Details & { user: string; person: Progress }) {
  return (
    <>
      {room.group && <Copy kind="reference">{person.display_name}</Copy>}
      <Copy>{room.group?.name ?? room.label}</Copy>
      <Notice>
        <Copy>Current streak · {dayCount(person.current_days)}</Copy>
      </Notice>
      {route.alert && (
        <Notice>
          <Copy>{person.display_name} could use some encouragement. Send a nudge?</Copy>
        </Notice>
      )}
      <Action onPress={() => go('nudge', room.id, user)}>Send a nudge</Action>
      <Incoming {...{ id, user, room, hidden, match }} name={person.display_name} />
      {(!room.group || !room.pairId) && (
        <Action link onPress={() => go('conversation', room.id)}>
          {room.group ? 'Group chat' : 'Open chat'}
        </Action>
      )}
      {room.group &&
        room.pairId &&
        list
          .filter((r) => !r.pairId && r.group?.id === room.group?.id)
          .map((r) => (
            <Action key={r.id} link onPress={() => go('conversation', r.id)}>
              Group chat
            </Action>
          ))}
      {match?.users.includes(user) && (
        <Action link onPress={() => go('conversation', match.id)}>
          Partner chat
        </Action>
      )}
      <Action link onPress={() => go('grace', room.id)}>
        Grace period
      </Action>
      <Group>
        <Copy kind="reference">Missed days</Copy>
        <Copy>Dates shown are from your time together here.</Copy>
        {person.missed_days.length ? (
          person.missed_days.map((day) => <Copy key={day}>{calendarDate(day)}</Copy>)
        ) : (
          <Copy>No missed days here.</Copy>
        )}
      </Group>
    </>
  )
}
function Matching({ id, room, people, draft, options, match, reload, back }: Details) {
  const g = room.group!,
    c = useCommand(id)
  const [mode, set] = useState(g.mode),
    [proposed, select] = useState<string[]>([])
  const names = (ids: string[]) =>
    ids
      .filter((u) => u !== id)
      .map((u) => people.get(u)?.display_name)
      .join(' and ')
  const proposal = draft[0]
  const stale = c.error.includes('changed')
  return (
    <>
      <Copy kind="reference">{g.mode === 'auto' ? 'Automatic' : 'Manual'}</Copy>
      <Copy>
        {match ? 'Current partners · ' + match.names.join(' and ') : 'Waiting for a partner.'}
      </Copy>
      <Copy>Existing partners stay together.</Copy>
      <Copy>
        With an odd number of three or more, three people support each other as equal partners.
      </Copy>
      <ErrorText message={c.error} />
      {stale ? (
        <Action
          onPress={() => {
            c.fail('')
            select([])
            reload()
          }}
        >
          Refresh
        </Action>
      ) : (
        <>
          {id === g.admin_id && (
            <Group>
              <Copy kind="reference">Pairing method</Copy>
              <Method mode={mode} explain={false} change={set} />
              <Action
                busy={!!c.busy}
                onPress={() =>
                  c.run(
                    'Saving…',
                    async () => {
                      await client()
                        .rpc('set_matching', { p_group_id: g.id, p_mode: mode })
                        .throwOnError()
                    },
                    () => reload('Method saved.'),
                  )
                }
              >
                {c.busy === 'Saving…' ? c.busy : 'Save method'}
              </Action>
            </Group>
          )}
          {g.mode === 'auto' ? (
            g.admin_id !== id && <Copy>The app matches available members.</Copy>
          ) : proposal ? (
            <Notice>
              <Copy kind="label">Proposed partners · {names(draft.map((d) => d.user_id))}</Copy>
              <Copy>
                Everyone involved needs to agree. If your partners change, you’ll start a new
                chat.
              </Copy>
              {proposal.confirmed ? (
                <Copy>You confirmed. Waiting for everyone to agree.</Copy>
              ) : (
                <Action
                  busy={!!c.busy}
                  onPress={() =>
                    c.run(
                      'Confirming…',
                      async () =>
                        (
                          await client()
                            .rpc('confirm_match', { p_pair_id: proposal.pair_id })
                            .throwOnError()
                        ).data,
                      (active) => {
                        if (active) {
                          back()
                          reload('Your match is ready.')
                        } else reload()
                      },
                    )
                  }
                >
                  {c.busy || 'Confirm match'}
                </Action>
              )}
            </Notice>
          ) : (
            <Group>
              <Copy kind="reference">Suggest a match</Copy>
              {options.length ? (
                <>
                  {options.map(({ user_id: u }) => (
                    <Choice
                      key={u}
                      title={names([u])}
                      selected={proposed.includes(u)}
                      onPress={() =>
                        select((old) =>
                          old.includes(u) ? old.filter((v) => v !== u) : [...old.slice(-1), u],
                        )
                      }
                    />
                  ))}
                  <Action
                    busy={!!c.busy}
                    onPress={() =>
                      proposed.length
                        ? c.run(
                            'Proposing…',
                            async () => {
                              await client()
                                .rpc('propose_match', { p_group_id: g.id, p_partners: proposed })
                                .throwOnError()
                            },
                            () => reload('Match proposed.'),
                          )
                        : c.fail('Choose a match to suggest.')
                    }
                  >
                    {c.busy || 'Propose match'}
                  </Action>
                </>
              ) : (
                <Copy>No matches to suggest right now.</Copy>
              )}
            </Group>
          )}
        </>
      )}
    </>
  )
}
function Grace({ id, room, active, pending, people, reload }: Details) {
  const g = room.group,
    c = useCommand(id)
  const [text, change] = useState(g && active ? String(active.days) : '')
  const stale = c.error.includes('proposal changed')
  function save() {
    const days = daysFrom(text)
    if (days === null) return c.fail(daysError)
    void c.run(
      g ? 'Saving…' : 'Proposing…',
      async () => {
        if (g)
          await client().rpc('set_group_grace', { p_group_id: g.id, p_days: days }).throwOnError()
        else
          await client()
            .rpc('propose_grace', {
              p_pair_id: room.pairId!,
              p_days: days,
              p_previous_id: pending?.id,
            })
            .throwOnError()
      },
      () => {
        if (!g) change('')
        reload(g ? 'Grace period saved.' : '')
      },
    )
  }
  return (
    <>
      {active ? (
        <Notice>
          <Copy kind="label" heading>
            Active · {dayCount(active.days)}
          </Copy>
          <Preview days={active.days} />
        </Notice>
      ) : (
        <Copy>No agreement yet. Alerts wait until you both agree.</Copy>
      )}
      <Copy>
        Grace changes when alerts go out. Your streak and missed dates still follow your daily
        devotion.
      </Copy>
      {g && (
        <Copy>
          The admin sets this for everyone in {g.name}. Only assigned partners get alerts.
        </Copy>
      )}
      {stale ? (
        <Group>
          <ErrorText message={c.error} />
          <Action
            onPress={() => {
              c.fail('')
              reload()
            }}
          >
            Refresh
          </Action>
        </Group>
      ) : (
        <>
          {pending && (
            <Notice>
              <Copy kind="label" heading>
                Proposed by {people.get(pending.proposer_id)?.display_name} ·{' '}
                {dayCount(pending.days)}
              </Copy>
              <Preview days={pending.days} />
              {pending.proposer_id === id ? (
                <Copy>Waiting for {room.names[0]}.</Copy>
              ) : (
                <Action
                  busy={!!c.busy}
                  onPress={() =>
                    c.run(
                      'Accepting…',
                      async () => {
                        await client()
                          .rpc('accept_grace', { p_rule_id: pending.id })
                          .throwOnError()
                      },
                      () => reload('You both agreed to ' + dayCount(pending.days) + '.'),
                    )
                  }
                >
                  {c.busy === 'Accepting…' ? c.busy : 'Accept ' + dayCount(pending.days)}
                </Action>
              )}
            </Notice>
          )}
          {(!g || g.admin_id === id) && (
            <>
              <Days value={text} change={change} />
              <Submit command={c} submit={save}>
                {g ? 'Save grace period' : pending ? 'Replace proposal' : 'Propose change'}
              </Submit>
            </>
          )}
        </>
      )}
    </>
  )
}
