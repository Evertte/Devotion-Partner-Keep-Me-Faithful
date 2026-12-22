// Separate process so the application initializes with missing configuration.
process.env.M1_NO_BACKEND = '1'
const { test } = require('node:test')
const assert = require('node:assert/strict')
const { setup, pending, runtime, Reader } = require('./render.cjs')

test('missing configuration disables account creation and leaves public reading available', async (t) => {
  const ui = setup(t)
  runtime.offline = true
  pending.set('devotion-daily-1', { identifier: 'devotion-daily-1' })
  await ui.mount()
  const create = ui.all('button').find((x) => x.props.accessibilityLabel === 'Create account')
  assert(create.props.disabled)
  assert.match(ui.text(), /couldn’t open your account/)
  await ui.tap('Read the Bible offline')
  assert.equal(runtime.route, '/reader')
  await ui.mount(Reader)
  await ui.radio(1)
  await ui.tap('Choose a book')
  await ui.tap(/^Genesis,/)
  await ui.tap('Choose a chapter')
  await ui.tap(/^1,/)
  await ui.tap('Open chapter')
  assert.match(ui.text(), /In the beginning/)
  await ui.tap('Next chapter')
  assert.match(ui.text(), /Genesis 2/)
  assert.equal(pending.size, 0)
})
