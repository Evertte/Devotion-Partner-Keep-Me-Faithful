import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  clearLink,
  listen,
  receiveLink,
  tokenFor,
  daysFrom,
} from '../src/features/groups/links.ts'
test('A link is consumed once after account resolution and cleared on account changes', () => {
  const code = 'a'.repeat(32),
    link = 'devotionpartner://invite/' + code
  const seen = []
  for (const raw of [link + '?extra', link + '#x', 'https://invite/' + code, '', code.slice(1)])
    assert.equal(tokenFor(raw), '')
  assert.equal(tokenFor(' ' + code.toUpperCase() + ' '), code)
  assert.equal(receiveLink(code), false)
  receiveLink(link)
  listen((token) => seen.push(token))()
  listen((token) => seen.push(token))()
  receiveLink(link)
  clearLink()
  listen((token) => seen.push(token))()
  assert.deepEqual(seen, [code])
})
test('Grace accepts zero or whole days within database bounds', () => {
  assert.deepEqual(['0', ' 2 ', '', '-1', '1.1', '3e4', '2147483648'].map(daysFrom), [
    0,
    2,
    null,
    null,
    null,
    null,
    null,
  ])
})
