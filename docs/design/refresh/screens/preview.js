const root = document.documentElement
const switchTheme = document.querySelector('#theme-switch')
function setTheme(theme) {
  root.dataset.theme = theme
  switchTheme.textContent = theme === 'dark' ? '☀' : '☾'
  switchTheme.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode')
  for (const image of document.querySelectorAll('[data-thumbnail]')) {
    image.src = image.dataset.thumbnail + '-' + theme + '.png'
  }
  for (const link of document.querySelectorAll('a[data-screen]')) {
    const url = new URL(link.getAttribute('href'), location.href)
    url.searchParams.set('theme', theme)
    link.href = url.href
  }
}
setTheme(new URLSearchParams(location.search).get('theme') === 'dark' ? 'dark' : 'light')
switchTheme.onclick = () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark')

function select(buttons, chosen) {
  for (const button of buttons) button.setAttribute('aria-pressed', String(button === chosen))
}
const editions = [...document.querySelectorAll('[data-edition]')]
for (const button of editions) button.onclick = () => {
  select(editions, button)
  const passages = {
    WEB: [
      'Show me your ways, LORD. Teach me your paths.',
      'Guide me in your truth, and teach me, for you are the God of my salvation. I wait for you all day long.',
    ],
    KJV: [
      'Shew me thy ways, O LORD; teach me thy paths.',
      'Lead me in thy truth, and teach me: for thou art the God of my salvation; on thee do I wait all the day.',
    ],
  }
  const text = passages[button.dataset.edition]
  document.querySelector('#verse-4').textContent = text[0]
  document.querySelector('#verse-5').textContent = text[1]
}

const reflectionForm = document.querySelector('.reflection-form')
if (reflectionForm) reflectionForm.onsubmit = (event) => {
  event.preventDefault()
  document.querySelector('#reflection-feedback').hidden = false
}

const calendar = document.querySelector('#calendar-dates')
if (calendar) {
  const day = 86400000
  const today = Date.UTC(2026, 11, 22)
  const monday = today - day
  const history = new Set([4, 5, 8, 14, 15, 18, 19, 20, 21])
  const format = options => new Intl.DateTimeFormat('en-US', { timeZone:'UTC', ...options })
  const short = format({month:'short',day:'numeric'})
  const full = format({dateStyle:'full'})
  const monthLabel = format({month:'long',year:'numeric'})
  const options = [...document.querySelectorAll('[data-calendar]')]
  const previous = document.querySelector('#previous')
  const next = document.querySelector('#next')
  let view = 'month'
  let offset = 0
  function renderCalendar() {
    const first = view === 'month' ? Date.UTC(2026, 11 + offset, 1) : monday + offset * 7 * day
    const blanks = view === 'month' ? (new Date(first).getUTCDay() + 6) % 7 : 0
    const count = view === 'month' ? new Date(Date.UTC(2026, 12 + offset, 0)).getUTCDate() : 7
    document.querySelector('#period-name').textContent = view === 'month'
      ? monthLabel.format(first)
      : short.format(first) + ' – ' + short.format(first + 6 * day)
    calendar.replaceChildren()
    for (let i=0; i<blanks; i++) {
      const blank = document.createElement('li')
      blank.setAttribute('aria-hidden','true')
      calendar.append(blank)
    }
    for (let i=0; i<count; i++) {
      const time = first + i * day
      const date = new Date(time)
      const currentMonth = date.getUTCMonth() === 11 && date.getUTCFullYear() === 2026
      const completed = currentMonth && history.has(date.getUTCDate())
      const state = time === today ? ['today', 'Today, open'] : time > today ? ['future','Upcoming'] : completed ? ['done','Complete'] : currentMonth ? ['missed','Missed'] : ['', 'No history']
      const cell = document.createElement('li')
      cell.className = 'date ' + state[0]
      cell.textContent = date.getUTCDate()
      cell.setAttribute('aria-label', full.format(time) + '. ' + state[1])
      calendar.append(cell)
    }
    previous.disabled = offset <= -2
    next.disabled = offset >= 0
  }
  for (const button of options) button.onclick = () => {
    view = button.dataset.calendar
    offset = 0
    select(options,button)
    renderCalendar()
  }
  previous.onclick = () => { offset--; renderCalendar() }
  next.onclick = () => { offset++; renderCalendar() }
  renderCalendar()
}

const widget = document.querySelector('#widget-display')
if (widget) {
  const prompts = {
    word:['Morning · The Word','Make time for the Word','Read Psalm 25:4–5.','Open reading →'],
    prayer:['Midday · Prayer','Pause to pray','Ask God for wisdom for one decision today.','Open prayer →'],
    reflection:['Evening · Reflection','Take a moment to reflect','Where did you notice God’s guidance today?','Open devotion →']
  }
  const dayparts = [...document.querySelectorAll('[data-widget]')]
  const sizes = [...document.querySelectorAll('[data-widget-size]')]
  for (const button of dayparts) button.onclick = () => {
    select(dayparts,button)
    const keys = ['period','title','text','action']
    for (const [index,key] of keys.entries()) document.querySelector('#widget-' + key).textContent = prompts[button.dataset.widget][index]
  }
  for (const button of sizes) button.onclick = () => {
    select(sizes,button)
    widget.dataset.size = button.dataset.widgetSize
  }
}
