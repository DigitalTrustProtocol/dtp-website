/** On every page: theme, menu, copy buttons, contents, search. */
const root = document.documentElement
const $ = (s, from = document) => from.querySelector(s)
const $$ = (s, from = document) => [...from.querySelectorAll(s)]

// Theme
const themeButton = $('.theme')
const dark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches)
const showTheme = () => { themeButton.textContent = dark() ? 'Light' : 'Dark'; themeButton.setAttribute('aria-label', `Switch to ${dark() ? 'light' : 'dark'} colours`) }
themeButton.addEventListener('click', () => {
  root.dataset.theme = dark() ? 'light' : 'dark'
  try { localStorage.setItem('theme', root.dataset.theme) } catch { /* private window */ }
  showTheme()
})
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', showTheme)
showTheme()

// Menu on a narrow screen
const menu = $('.menu')
const openMenu = (open) => { menu.setAttribute('aria-expanded', String(open)); $('.bar').classList.toggle('open', open) }
menu.addEventListener('click', () => openMenu(menu.getAttribute('aria-expanded') !== 'true'))

// Copy
const say = (button, text) => { const was = button.textContent; button.textContent = text; setTimeout(() => { button.textContent = was }, 1600) }
export const copyButton = (read) => {
  const button = Object.assign(document.createElement('button'), { type: 'button', className: 'copy', textContent: 'Copy' })
  button.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(read()); say(button, 'Copied') } catch { say(button, 'Not allowed') }
  })
  return button
}
for (const figure of $$('figure.code')) figure.append(copyButton(() => $('code', figure).textContent))
for (const a of $$('a.anchor')) a.addEventListener('click', () => navigator.clipboard?.writeText(a.href).catch(() => {}))

// Contents: closed on a narrow screen, and it marks where you are on a wide one
const toc = $('.toc')
if (toc) {
  const wide = matchMedia('(min-width: 68rem)')
  const set = () => { toc.open = wide.matches }
  wide.addEventListener('change', set)
  set()
  toc.addEventListener('click', (e) => { if (e.target.closest('a') && !wide.matches) toc.open = false })
  const links = new Map($$('a', toc).map((a) => [decodeURIComponent(a.hash.slice(1)), a]))
  const heads = [...links.keys()].map((id) => document.getElementById(id)).filter(Boolean)
  let queued = false
  const mark = () => {
    queued = false
    const at = heads.findLast((h) => h.getBoundingClientRect().top < 140) ?? heads[0]
    for (const [id, a] of links) {
      if (id === at?.id && !a.hasAttribute('aria-current')) {
        a.setAttribute('aria-current', 'true')
        if (wide.matches) { const box = toc.getBoundingClientRect(); const r = a.getBoundingClientRect(); if (r.top < box.top + 20 || r.bottom > box.bottom - 20) toc.scrollTop += r.top - box.top - box.height / 2 }
      } else if (id !== at?.id) a.removeAttribute('aria-current')
    }
  }
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(mark) } }, { passive: true })
  mark()
}

// Search. The index is loaded when somebody first asks for it.
const dialog = $('dialog.search')
const input = $('#q')
const hits = $('.hits')
const note = $('.hits-note')
let index
const openSearch = async () => {
  openMenu(false)
  dialog.showModal()
  input.select()
  if (index) return
  try { index = (await (await fetch('/search.json')).json()).map((s) => ({ ...s, low: `${s.page} ${s.title}`.toLowerCase(), body: s.text.toLowerCase() })); find() } catch { note.textContent = 'The index could not be loaded.' }
}
const find = () => {
  const words = input.value.toLowerCase().split(/\s+/).filter(Boolean)
  hits.replaceChildren()
  note.textContent = ''
  if (!words.length || !index) return
  const found = index.map((s) => {
    let score = 0
    for (const w of words) {
      const inTitle = s.title.toLowerCase().split(/[^\p{L}\p{N}-]+/u).includes(w) ? 12 : s.low.includes(w) ? 5 : 0
      const times = s.body.split(w).length - 1
      if (!inTitle && !times) return null
      score += inTitle + Math.min(times, 4)
    }
    return { s, score }
  }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 12)
  for (const { s } of found) {
    const at = Math.max(0, s.body.indexOf(words[0]) - 50)
    const a = Object.assign(document.createElement('a'), { href: s.url })
    const strong = Object.assign(document.createElement('strong'), { textContent: s.title })
    const where = Object.assign(document.createElement('span'), { className: 'where', textContent: s.page === s.title ? '' : s.page })
    const text = Object.assign(document.createElement('span'), { textContent: `${at ? '…' : ''}${s.text.slice(at, at + 150)}…` })
    a.append(strong, where, text)
    a.addEventListener('click', () => dialog.close())
    hits.append(Object.assign(document.createElement('li'), {}))
    hits.lastChild.append(a)
  }
  note.textContent = found.length ? '' : 'Nothing found.'
}
input.addEventListener('input', find)
input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); $('a', hits)?.click() } })
$('.search-open').addEventListener('click', openSearch)
dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close() })
addEventListener('keydown', (e) => {
  if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest?.('input, textarea, select')) { e.preventDefault(); openSearch() }
})
