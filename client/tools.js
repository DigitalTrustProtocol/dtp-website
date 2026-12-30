/** The networks the reader can change, the checker, and the address builder. */
import { ACCOUNT, BINDING, KEY, RATING, check, isContext, isPlatform, material, sha256Hex } from '../lib/dtp.js'
import { examples } from '../lib/examples.js'
import { explain } from '../lib/explain.js'
import { draw, inWords, scenarios, start } from '../lib/network.js'
import { seal } from '../lib/seal.js'

const $ = (s, from = document) => from.querySelector(s)
const el = (name, props = {}, ...children) => { const n = Object.assign(document.createElement(name), props); n.append(...children); return n }

for (const box of document.querySelectorAll('[data-network]')) {
  const scenario = scenarios[box.dataset.network]
  let state = start(scenario)
  const show = () => {
    const [verdict, words] = inWords(scenario, state)
    $('.network-graph', box).innerHTML = draw(scenario, state)
    $('.network-answer strong', box).textContent = verdict
    $('.network-answer span', box).textContent = words
  }
  box.addEventListener('change', (e) => { state[e.target.dataset.link] = e.target.value; show() })
  $('form', box).addEventListener('reset', () => { state = start(scenario); show() })
  $('form', box).addEventListener('submit', (e) => e.preventDefault())
}

// The checker
const checker = $('#checker')
if (checker) {
  const input = $('#event')
  const pick = $('#pick')
  const out = $('#result')
  let receivedAt
  const print = (event) => {
    const lines = Object.entries(event).map(([k, v]) => k === 'tags' ? `  "tags": [\n${v.map((t) => `    ${JSON.stringify(t)}`).join(',\n')}\n  ]` : `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`)
    return `{\n${lines.join(',\n')}\n}`
  }
  const show = () => {
    out.replaceChildren()
    const text = input.value.trim()
    if (!text) return
    let event
    try { event = JSON.parse(text) } catch (error) {
      out.append(el('p', { className: 'verdict bad' }, 'This is not JSON'), el('p', {}, String(error.message)))
      return
    }
    if (Array.isArray(event) && event[0] === 'EVENT') event = event.at(-1) // As a relay sends it
    const result = check(event, { now: receivedAt ?? Math.floor(Date.now() / 1000) })
    const words = result.valid ? explain(event) : ''
    out.append(el('p', { className: `verdict ${result.valid ? 'good' : 'bad'}` }, result.valid ? 'Valid' : 'Not valid'))
    if (words) out.append(el('p', { className: 'reads' }, words))
    out.append(el('ul', { className: 'rules' }, ...result.rules.map((r) =>
      el('li', { className: r.ok === undefined ? 'skip-rule' : r.ok ? 'ok' : 'no' }, el('span', {}, r.ok === undefined ? 'Not checked' : r.ok ? 'Yes' : 'No'), ` ${r.text}`))))
    if (result.material !== undefined) {
      out.append(el('dl', { className: 'hash' }, el('dt', {}, 'Text to hash'), el('dd', {}, el('code', {}, result.material)), el('dt', {}, 'd'), el('dd', {}, el('code', {}, result.d))))
    }
  }
  const load = (id) => {
    const hit = examples.find((e) => e.id === id)
    if (!hit) return false
    receivedAt = hit.receivedAt
    input.value = print(hit.event)
    pick.value = id
    show()
    return true
  }
  input.addEventListener('input', () => { receivedAt = undefined; pick.value = ''; show() })
  pick.addEventListener('change', () => { if (load(pick.value)) history.replaceState(null, '', `#${pick.value}`) })
  addEventListener('hashchange', () => load(location.hash.slice(1)))
  if (!load(location.hash.slice(1))) load('key-trust')
}

// The address builder
const builder = $('#builder')
if (builder) {
  const field = (name) => builder.elements[name]
  const HEX = /^[0-9a-f]{64}$/
  const show = () => {
    const kind = Number(field('kind').value)
    const hasScope = kind !== KEY
    const hasContext = kind !== BINDING
    field('scope').closest('label').hidden = !hasScope
    field('context').closest('label').hidden = !hasContext
    const values = { subject: field('subject').value.trim(), scope: hasScope ? field('scope').value.trim() : '', context: hasContext ? field('context').value.trim() : '' }
    const type = kind === RATING && HEX.test(values.subject) ? 'p' : 'i'
    const wrong = [
      kind === KEY && !HEX.test(values.subject) && 'A key is 64 characters, 0-9 and a-f.',
      kind !== KEY && !values.subject && 'The subject is missing.',
      (kind === ACCOUNT || kind === BINDING) && !isPlatform(values.scope) && 'The scope names one platform, in lower case. * is not a platform.',
      kind === RATING && !values.scope && 'The scope is missing.',
      hasContext && !isContext(values.context) && 'A purpose is lower case words joined by “:”.',
    ].filter(Boolean)
    $('#builder-wrong').textContent = wrong.join(' ')
    const text = material(kind, { type, ...values })
    $('#builder-text').textContent = text
    $('#builder-d').textContent = wrong.length ? '–' : sha256Hex(text)
    $('#builder-seal').innerHTML = wrong.length ? '' : seal(sha256Hex(text))
  }
  const presets = JSON.parse(builder.dataset.presets)
  field('kind').addEventListener('change', () => { for (const [k, v] of Object.entries(presets[field('kind').value])) field(k).value = v; show() })
  builder.addEventListener('input', show)
  builder.addEventListener('submit', (e) => e.preventDefault())
  show()
}
