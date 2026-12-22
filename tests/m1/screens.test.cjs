const { test } = require('node:test')
const { act } = require('react-test-renderer')
const assert = require('node:assert/strict')
const {
  setup,
  runtime,
  pending,
  profiles,
  settings,
  plan,
  Reader,
  storage,
} = require('./render.cjs')

function returning(id, time = '07:00') {
  profiles.set(id, { user_id: id, display_name: id, intent: 'solo' })
  settings.set(id, {
    user_id: id,
    zone: 'America/New_York',
    local_time: time,
    minutes: 10,
    plan_id: null,
  })
}
async function register(ui, id) {
  await ui.mount()
  await ui.fill('Display name', id)
  await ui.fill('Email', id + '@example.invalid')
  await ui.fill('Password', 'fixture')
  await ui.tap('Create account')
  assert.match(ui.text(), /Who will keep you faithful/)
}
function assertNoInvitationChanges() {
  const commands = ['check_invite', 'issue_invite', 'create_group']
  assert.deepEqual(
    runtime.rpcNames.filter((name) => commands.includes(name)),
    [],
  )
}
test('switching accounts clears reminders even if the new profile fails to load', async (t) => {
  const ui = setup(t)
  returning('A')
  await ui.mount()
  await ui.login('A')
  assert.equal(pending.size, 28)
  runtime.failRead = true
  await ui.login('B')
  assert.match(ui.text(), /couldn’t load your profile/)
  assert.doesNotMatch(ui.text(), /Free reading|America\/New_York/)
  assert.equal(pending.size, 0)
  runtime.failRead = false
  await ui.tap('Try again')
  assert.match(ui.text(), /Who will keep you faithful/)
})
test('verification draft is discarded when a different account signs in', async (t) => {
  const ui = setup(t)
  runtime.verify = true
  await register(ui, 'A')
  await ui.radio(1)
  await ui.tap('Continue')
  await ui.tap('Back to sign in')
  await ui.fill('Email', 'B@example.invalid')
  await ui.fill('Password', 'fixture')
  await ui.tap('Sign in')
  assert.match(ui.text(), /Who will keep you faithful/)
  await ui.login('A')
  assert.match(ui.text(), /Who will keep you faithful/)
  assert.equal(profiles.size, 0)
})

test('same-account verification resumes choice without overwriting existing setup', async (t) => {
  const ui = setup(t)
  runtime.verify = true
  await register(ui, 'Ama')
  await ui.radio(1)
  assert.doesNotMatch(ui.text(), /Groups aren’t available/)
  await ui.tap('Continue')
  assert.equal(profiles.size, 0)
  assert(!ui.labels().includes('Create group'))
  await ui.tap('I’ve confirmed my email')
  assert.match(ui.text(), /Sign in to finish setting up/)
  await ui.fill('Password', 'fixture')
  await ui.tap('Sign in')
  assert.equal(profiles.get('Ama').intent, 'group')
  assert.match(ui.text(), /Create or join a group/)
  assert(ui.labels().includes('Create group'))
  await ui.tap('Join with a code')
  assert(ui.field('Group code or invitation link'))
  await ui.tap('Continue to daily devotion')
  assertNoInvitationChanges()
  assert.match(ui.text(), /Daily devotion/)
  returning('Ama')
  await ui.login(null)
  await ui.login('Ama')
  assert.equal(profiles.get('Ama').intent, 'solo')
  assert.match(ui.text(), /Free reading/)
})

test('failed choice and profile edit preserve drafts and retry without registering twice', async (t) => {
  const ui = setup(t)
  await register(ui, 'Jo')
  await ui.tap('Continue')
  assert.match(ui.text(), /Choose how you’d like to begin/)
  await ui.radio(0)
  assert.doesNotMatch(ui.text(), /Invitations aren’t available/)
  runtime.failWrite = true
  await ui.tap('Continue')
  assert.match(ui.text(), /couldn’t save your choice/)
  runtime.failWrite = false
  await ui.tap('Try again')
  assert.equal(runtime.registrations, 1)
  assert.equal(profiles.get('Jo').intent, 'partner')
  assert.match(ui.text(), /Invite a partner/)
  assert(ui.labels().includes('Create invitation'))
  assert(!ui.labels().includes('Share link'))
  await ui.tap('Continue to daily devotion')
  assertNoInvitationChanges()
  assert.match(ui.text(), /Daily devotion/)
  await ui.tap('Profile')
  await ui.fill('Display name', 'Joanne')
  runtime.failWrite = true
  await ui.tap('Save name')
  assert.equal(ui.field('Display name').props.value, 'Joanne')
  assert.equal(profiles.get('Jo').display_name, 'Jo')
  runtime.failWrite = false
  await ui.tap('Try again')
  assert.equal(profiles.get('Jo').display_name, 'Joanne')
  assert.equal(profiles.get('Jo').intent, 'partner')
})

for (const os of ['android', 'ios']) {
  test(
    os + ' • solo setup, restore, failed edit, retry, permission changes and sign-out',
    async (t) => {
      const ui = setup(t, os)
      runtime.permission = { granted: false, canAskAgain: true }
      await register(ui, 'Sam')
      await ui.radio(2)
      await ui.tap('Continue')
      assert.equal(profiles.get('Sam').intent, 'solo')
      assert.match(ui.text(), /Daily devotion/)
      assert(!ui.labels().includes('Continue to daily devotion'))
      async function pick(label, h, m) {
        await ui.tap(label)
        await act(async () =>
          ui.all('picker')[0].props.onValueChange({}, new Date(2000, 0, 1, h, m)),
        )
        if (os === 'ios') await ui.tap('Done')
      }
      await pick('Choose a time', 7, 0)
      await ui.radio(0)
      await ui.fill('Minutes', '1.5')
      await ui.tap('Save settings')
      assert.match(ui.text(), /whole number of minutes/)
      assert.equal(runtime.saves, 0)
      assert.equal(runtime.asks, 0)
      await ui.fill('Minutes', '10')
      await ui.tap('Save settings')
      assert.equal(runtime.asks, 1)
      assert.match(ui.text(), /Free reading/)
      assert(ui.labels().includes('Partners and groups'))
      assert(!ui.labels().includes('Invite a partner'))
      assert.equal(settings.get('Sam').minutes, 10)
      assert.equal(pending.size, 28)
      const prior = [...pending.keys()]
      await ui.mount()
      assert.match(ui.text(), /Free reading/)
      await ui.tap('Settings')
      await pick(/7:00/, 8, 15)
      await ui.radio(1)
      await ui.radio(2)
      assert.match(ui.text(), /Reflect/)
      runtime.failWrite = true
      await ui.tap('Save settings')
      assert.match(ui.text(), /couldn’t save these settings/)
      assert.deepEqual([...pending.keys()], prior)
      assert.equal(settings.get('Sam').local_time, '07:00')
      runtime.failWrite = false
      runtime.scheduleFailure = true
      await ui.tap('Try again')
      assert.equal(settings.get('Sam').plan_id, plan.id)
      assert.equal(settings.get('Sam').local_time, '08:15')
      assert.match(ui.text(), /couldn’t set the reminder/)
      assert(ui.labels().includes('Choose a passage'))
      runtime.scheduleFailure = false
      const saves = runtime.saves
      await ui.tap('Try again')
      assert.equal(runtime.saves, saves)
      assert.equal(pending.size, 28)
      assert(!prior.some((key) => pending.has(key)))
      await ui.foreground()
      assert.equal(pending.size, 28)
      if (os === 'android') runtime.channel = 0
      else runtime.permission = { granted: false, canAskAgain: false }
      await ui.foreground()
      assert.equal(pending.size, 0)
      assert.match(ui.text(), /Notifications are off/)
      await ui.tap('Read today’s passage')
      assert.equal(runtime.route.params.edition, 'KJV')
      runtime.permission = { granted: true }
      runtime.channel = 1
      runtime.offline = true
      runtime.failRead = true
      await ui.mount()
      assert.match(ui.text(), /You’re offline/)
      assert.match(ui.text(), /Recommended/)
      assert.equal(pending.size, 28)
      await ui.tap('Settings')
      await ui.tap('Profile')
      await ui.tap('Sign out')
      assert.equal(pending.size, 0)
      assert.equal(ui.field('Email').props.value, '')
      assert.equal(await storage.getItem('setup.Sam'), null)
    },
  )
}

test('DST reminder matches its announcement in the saved zone and opens Today', async (t) => {
  const ui = setup(t)
  t.mock.method(Date, 'now', () => Date.parse('2027-03-14T05:00:00Z'))
  returning('Jo', '02:30')
  await ui.mount()
  await ui.login('Jo')
  const first = [...pending.values()][0]
  assert.equal(first.trigger.date.toISOString(), '2027-03-14T07:00:00.000Z')
  assert.equal(first.content.body, 'Take a quiet moment for Scripture and prayer.')
  assert.match(ui.text(), /2:30.*America\/New_York/)
  assert.match(ui.text(), /Next reminder .* at 0?3:00/)
  await ui.tap('Choose a passage')
  assert.equal(runtime.route.pathname, '/reader')
  await ui.tapNotification(first)
  assert.equal(runtime.route, null)
  assert.match(ui.text(), /Free reading/)
})

test('offline reader protects the visible missing verse when changing editions', async (t) => {
  const ui = setup(t)
  runtime.offline = true
  await ui.mount()
  await ui.tap('Read the Bible offline')
  await ui.mount(Reader)
  await ui.radio(0)
  await ui.tap('Choose a book')
  await ui.tap(/^Acts,/)
  await ui.tap('Choose a chapter')
  await ui.tap(/^8,/)
  await ui.tap('Open chapter')
  assert.match(ui.text(), /Acts 8/)
  // Feed the layout and scroll events for verse 37. No native geometry is inferred.
  const verse = ui.all('text').find((el) => el.props.accessibilityLabel?.startsWith('37. '))
  await act(async () => {
    let block = verse.parent
    while (block.type !== 'view') block = block.parent
    block.props.onLayout({ nativeEvent: { layout: { y: 1234 } } })
    ui.all('scroll')[0].props.onScroll({
      nativeEvent: {
        contentOffset: { y: 1234 },
        contentSize: { height: 2400 },
        layoutMeasurement: { height: 600 },
      },
    })
  })
  await ui.tap(/^Change translation, King James/)
  await ui.radio(1)
  await ui.tap('Apply translation')
  assert.match(ui.text(), /Acts 8:37 isn’t available in WEB/)
  await ui.tap('Back to Bible reader')
  assert(ui.labels().some((s) => s.startsWith('Change translation, King James')))
  assert.match(ui.text(), /If thou believest/)
})

test('offline Today follows the saved midnight and skips missed dates, keeping the opened reading', async (t) => {
  const ui = setup(t)
  let instant = '2026-12-22T04:59:59Z'
  t.mock.method(Date, 'now', () => Date.parse(instant))
  returning('Jo')
  Object.assign(settings.get('Jo'), { plan_id: plan.id, minutes: null })
  await ui.mount()
  await ui.login('Jo')
  runtime.offline = true
  runtime.failRead = true
  await ui.mount()
  assert.match(ui.text(), /Psalm 5:3/)
  await ui.tap('Read today’s passage')
  assert.equal(runtime.route.params.date, '2026-12-21')
  for (const [now, passage] of [
    ['2026-12-22T05:00:00Z', 'Psalm 25:4–5'],
    ['2026-12-27T05:00:00Z', 'Psalm 4:8'],
    ['2026-12-28T05:00:00Z', 'Psalm 5:3'],
    ['2026-12-29T05:00:00Z', 'Psalm 25:4–5'],
  ]) {
    instant = now
    await ui.foreground()
    assert(ui.text().includes(passage))
  }
  await ui.mount(Reader)
  await ui.radio(1)
  await ui.tap('Open passage')
  assert.match(ui.text(), /Psalm 5:3/)
  assert(ui.text().includes(plan.days[0].prompt))
  await ui.tap(/^Change translation, World English/)
  await ui.radio(0)
  await ui.tap('Apply translation')
  assert.match(ui.text(), /Psalm 5:3/)
  assert(ui.text().includes(plan.days[0].prompt))
})

test('repeated hour schedules only the first instant and repairs a missing entry', async (t) => {
  const ui = setup(t)
  let now = '2027-11-07T04:00:00Z'
  t.mock.method(Date, 'now', () => Date.parse(now))
  returning('Jo', '01:30')
  await ui.mount()
  await ui.login('Jo')
  function dates() {
    return [...pending.values()].map((n) => n.trigger.date.toISOString()).sort()
  }
  assert.deepEqual(dates().slice(0, 2), ['2027-11-07T05:30:00.000Z', '2027-11-08T06:30:00.000Z'])
  pending.delete([...pending.keys()][1])
  now = '2027-11-07T05:45:00Z'
  await ui.foreground()
  assert.equal(pending.size, 28)
  assert.equal(dates()[0], '2027-11-08T06:30:00.000Z')
})

test('session restore failure offers retry, sign-in and offline reading', async (t) => {
  const ui = setup(t)
  runtime.failRestore = true
  await ui.mount()
  assert.match(ui.text(), /couldn’t open your account/)
  assert(ui.labels().includes('Read the Bible offline'))
  await ui.tap('Try again')
  assert.match(ui.text(), /couldn’t open your account/)
  runtime.failRestore = false
  await ui.tap('Sign in')
  assert.equal(ui.field('Email').props.value, '')
  assert.equal(ui.field('Password').props.value, '')
  assert(!ui.field('Display name'))
  returning('Jo')
  await ui.fill('Email', 'Jo@example.invalid')
  await ui.fill('Password', 'fixture')
  await ui.tap('Sign in')
  assert.match(ui.text(), /Free reading/)
})

test('Q1 • retry refreshes an unavailable saved plan on Today without writing settings', async (t) => {
  const ui = setup(t)
  returning('A')
  settings.set('A', { ...settings.get('A'), minutes: null, plan_id: 'unavailable' })
  await ui.mount()
  await ui.login('A')
  assert.match(ui.text(), /Today’s reading is unavailable/)
  assert(ui.labels().includes('Choose a passage'))
  settings.set('A', { ...settings.get('A'), plan_id: plan.id })
  await ui.tap('Try again')
  assert(ui.labels().includes('Read today’s passage'))
  assert(ui.labels().includes('Settings'))
  assert(!ui.labels().includes('Save settings'))
  assert.equal(runtime.saves, 0)
})

for (const preselected of [false, true]) {
  const source = preselected ? 'preselected WEB' : 'WEB chosen in the picker'
  test('Q2 • retry a temporarily unreadable Psalm with ' + source, async (t) => {
    const ui = setup(t)
    const { books } = require('../../app/assets/bible/books.ts')
    const unavailable = t.mock.method(books, 'WEB.PSA', () => {
      throw Error('unavailable')
    })
    runtime.offline = true
    runtime.route = {
      params: { date: '2026-12-22', from: 'Today', ...(preselected ? { edition: 'WEB' } : {}) },
    }
    await ui.mount(Reader)
    if (!preselected) {
      await ui.radio(1)
      await ui.tap('Open passage')
    }
    assert(unavailable.mock.callCount() > 0)
    assert(!ui.text().includes('Show me your ways, LORD.'))
    unavailable.mock.restore()
    await ui.tap('Try again')
    assert.match(ui.text(), /Psalm 25:4–5/)
    assert(ui.text().includes('Show me your ways, LORD.'))
    assert(ui.text().includes(plan.days[1].prompt))
    assert(!ui.labels().includes('Try again'))
    assert(ui.labels().some((label) => label.startsWith('Change translation, World English')))
  })
}

test('Q3 • announce each newly selected goal once, even after repeated taps', async (t) => {
  const ui = setup(t)
  profiles.set('A', { user_id: 'A', display_name: 'A', intent: 'solo' })
  await ui.mount()
  await ui.login('A')
  const manual = 'Minutes field available.'
  const guided = 'Today’s reading available.'
  const messages = () => runtime.announcements.filter((x) => x === manual || x === guided)
  assert.deepEqual(messages(), [])
  await ui.radio(0)
  assert(ui.field('Minutes'))
  await ui.radio(0)
  assert.deepEqual(messages(), [manual])
  await ui.radio(1)
  assert.match(ui.text(), /Choose a translation to preview/)
  await ui.radio(1)
  await ui.radio(2)
  assert.deepEqual(messages(), [manual, guided])
  await ui.radio(0)
  assert.deepEqual(messages(), [manual, guided, manual])
})

test('Q2 • a failed next chapter keeps the existing passage until retry succeeds', async (t) => {
  const ui = setup(t)
  runtime.offline = true
  await ui.mount(Reader)
  await ui.radio(1)
  await ui.tap('Choose a book')
  await ui.tap(/^Genesis,/)
  await ui.tap('Choose a chapter')
  await ui.tap(/^1,/)
  await ui.tap('Open chapter')
  assert.match(ui.text(), /In the beginning/)
  const { books } = require('../../app/assets/bible/books.ts')
  const unavailable = t.mock.method(books, 'WEB.GEN', () => {
    throw Error('unavailable')
  })
  await ui.tap('Next chapter')
  assert.match(ui.text(), /Genesis 1/)
  assert.match(ui.text(), /In the beginning/)
  assert(ui.labels().includes('Choose a passage'))
  unavailable.mock.restore()
  await ui.tap('Try again')
  assert.match(ui.text(), /Genesis 2/)
  assert(!ui.labels().includes('Try again'))
})
