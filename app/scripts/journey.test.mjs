import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  greeting,
  partnerLine,
  pick,
  faithful,
  mornings,
  roadLine,
  signpost,
  signLabel,
  roadSteps,
  weekStart,
  weekCircles,
  quote,
  timeLeft,
} from '../src/features/journey/logic.ts'
import { steps, ratio } from '../src/features/journey/positions.ts'

test('The greeting follows the local hour and the profile name', () => {
  const part = (hour) => greeting(hour, 'Ama').split(',')[0]
  assert.deepEqual([4, 11].map(part), ['Good morning', 'Good morning'])
  assert.deepEqual([12, 16].map(part), ['Good afternoon', 'Good afternoon'])
  assert.deepEqual([17, 23, 0, 3].map(part), Array(4).fill('Good evening'))
  assert.equal(greeting(8, ' Ama '), 'Good morning, Ama.')
  for (const none of ['', '  ', null, undefined]) assert.equal(greeting(8, none), 'Good morning.')
  assert.equal(greeting(20), 'Good evening.')
})
test('The partner line counts the others with the right plural', () => {
  assert.equal(partnerLine('Kwame', 0), 'Kwame is with you today.')
  assert.equal(partnerLine('Kwame', 1), 'Kwame and 1 other are with you today.')
  assert.equal(partnerLine('Kwame', 3), 'Kwame and 3 others are with you today.')
})
test('The pair partner is named first and the group is counted second', () => {
  const group = { id: 'g', name: 'Morning Prayer' }
  const room = { id: 'group', group, users: ['me', 'jo', 'ben', 'esi', 'kwame'], names: [] }
  const trio = { id: 'trio', group, pairId: 't', users: ['me', 'ben', 'esi'], names: ['Ben', 'Esi'] }
  const direct = { id: 'direct', pairId: 'p', users: ['kwame', 'me'], names: ['Kwame'] }
  assert.equal(pick([], 'me'), null)
  assert.equal(pick([{ ...room, users: ['me'] }], 'me'), null)
  assert.deepEqual(pick([direct], 'me'), {
    room: 'direct',
    user: 'kwame',
    name: 'Kwame',
    others: 0,
    pair: true,
  })
  // A direct partner comes before a partner assigned inside a group.
  assert.deepEqual(pick([room, trio, direct], 'me'), {
    room: 'direct',
    user: 'kwame',
    name: 'Kwame',
    others: 3,
    pair: true,
  })
  assert.deepEqual(pick([room, trio], 'me'), {
    room: 'trio',
    user: 'ben',
    name: 'Ben',
    others: 3,
    pair: true,
  })
  // A group without a pair has nobody to cheer and reads the name later.
  assert.deepEqual(pick([room], 'me'), {
    room: 'group',
    user: 'jo',
    name: undefined,
    others: 3,
    pair: false,
  })
})
test('Counts read naturally for one and many', () => {
  assert.deepEqual([0, 1, 5].map(faithful), ['0 days faithful', '1 day faithful', '5 days faithful'])
  assert.deepEqual([1, 5].map(mornings), ['1 morning in a row', '5 mornings in a row'])
})
test('The road line never calls an open day missed', () => {
  assert.equal(roadLine(5, 0, true), 'Today’s step is done. See you tomorrow.')
  assert.equal(roadLine(1, 0, true), 'Today’s step is done. See you tomorrow.')
  assert.equal(roadLine(4, 0, false), 'Today’s step is waiting.')
  assert.equal(roadLine(0, 2, false), 'Start a new road today.')
  assert.equal(roadLine(0, 0, false), 'Your road starts with today.')
})
test('The next signpost is 7, 30, 100, then each 100', () => {
  assert.deepEqual(
    [0, 6, 7, 29, 30, 99, 100, 199, 200, 1234].map(signpost),
    [7, 7, 30, 30, 100, 100, 200, 200, 300, 1300],
  )
  assert.deepEqual([7, 30, 100, 300].map(signLabel), ['1 week', '30 days', '100 days', '300 days'])
})
test('The road shows up to the last seven days as numbered steps', () => {
  assert.deepEqual(roadSteps(0), {
    steps: [],
    friends: 0,
    sign: { at: 6, label: '1 week' },
    later: { at: 8, label: '30 days' },
  })
  assert.deepEqual(roadSteps(5).steps, [1, 2, 3, 4, 5])
  assert.equal(roadSteps(5).friends, 4)
  assert.deepEqual(roadSteps(7), {
    steps: [1, 2, 3, 4, 5, 6, 7],
    friends: 6,
    sign: { at: 7, label: '30 days' },
    later: { at: 8, label: '100 days' },
  })
  assert.deepEqual(roadSteps(123).steps, [117, 118, 119, 120, 121, 122, 123])
  assert.deepEqual(roadSteps(123).sign, { at: 7, label: '200 days' })
  assert.equal(steps.length, 9)
  assert.ok(steps.every(([x, y]) => x > 0 && x < 1 && y > 0 && y < 1))
  assert.ok(steps.every(([, y], i) => i === 0 || y < steps[i - 1][1]))
  assert.equal(ratio, 13 / 18)
})
test('Week circles run Monday to Sunday around the local date', () => {
  assert.equal(weekStart('2026-12-22'), '2026-12-21')
  assert.equal(weekStart('2026-12-21'), '2026-12-21')
  assert.equal(weekStart('2026-12-27'), '2026-12-21')
  assert.equal(weekStart('2027-01-01'), '2026-12-28')
  const week = weekCircles('2026-12-23', ['2026-12-21', '2026-12-23', '2026-12-20'])
  assert.deepEqual(
    week.map((d) => d.day),
    ['21', '22', '23', '24', '25', '26', '27'].map((d) => '2026-12-' + d),
  )
  assert.equal(week.map((d) => d.letter).join(''), 'MTWTFSS')
  assert.deepEqual(
    week.map((d) => d.done),
    [true, false, true, false, false, false, false],
  )
  assert.deepEqual(
    week.map((d) => d.today),
    [false, false, true, false, false, false, false],
  )
})
test('The meditation line is one sentence of the first verse', () => {
  assert.equal(quote('Show me your ways, Yahweh. Teach me your paths.'), 'Show me your ways, Yahweh.')
  assert.equal(quote(' The LORD is my shepherd; I shall not want. '), 'The LORD is my shepherd;')
  assert.equal(quote('Jesus wept.'), 'Jesus wept.')
})
test('The timer line keeps the reader’s wording', () => {
  assert.deepEqual(timeLeft(532, false), {
    label: '8 minutes 52 seconds left',
    text: '8:52 left',
  })
  assert.equal(timeLeft(61, true).text, '1 min 1 sec left')
  assert.equal(timeLeft(61, true).label, '1 minute 1 second left')
})
