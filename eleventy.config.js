import { createHash } from 'node:crypto'
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { buildSync } from 'esbuild'
import markdownIt from 'markdown-it'
import decisions from './src/_data/decisions.js'
import { check, sha256Hex } from './lib/dtp.js'
import * as ex from './lib/examples.js'
import { explain } from './lib/explain.js'
import { networkHtml, scenarios } from './lib/network.js'
import { seal } from './lib/seal.js'

const DOCS = 'https://github.com/DigitalTrustProtocol/BrowserExtension/blob/main/docs/'
const COMMITS = 'https://github.com/DigitalTrustProtocol/BrowserExtension/commit/'

const md = markdownIt({ html: true, typographer: false })
const inline = (text) => md.renderInline(text ?? '').replace(/\d{4}-\d\d-\d\d/g, '<span class="date">$&</span>')
const escape = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const slug = (text) => text.toLowerCase().replace(/<[^>]*>/g, '').replace(/&[a-z]+;/g, '').replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s+/g, '-')

/** JSON with one tag on each line, the way the documents print it. */
function printJson(value) {
  if (!value || typeof value !== 'object' || !Array.isArray(value.tags)) return JSON.stringify(value, null, 2)
  const lines = Object.entries(value).map(([k, v]) =>
    k === 'tags' ? `  "tags": [\n${v.map((t) => `    ${JSON.stringify(t).replace(/","/g, '", "')}`).join(',\n')}\n  ]` : `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`)
  return `{\n${lines.join(',\n')}\n}`
}
const colour = (text) => escape(text)
  .replace(/&quot;((?:[^&]|&(?!quot;))*)&quot;(:?)/g, (all, _t, colon) => `<span class="${colon ? 'j-key' : 'j-text'}">${colon ? all.slice(0, -1) : all}</span>${colon}`)
const code = (text, { json = false, label = '' } = {}) =>
  `<figure class="code">${label ? `<figcaption>${inline(label)}</figcaption>` : ''}<pre tabindex="0"><code>${json ? colour(text) : escape(text)}</code></pre></figure>`

export default function (config) {
  config.addPassthroughCopy({ public: '/' })
  config.addWatchTarget('./lib/')
  config.addWatchTarget('./client/')
  config.setLibrary('md', md)
  md.renderer.rules.fence = (tokens, i) => code(tokens[i].content.replace(/\n$/, ''), { json: tokens[i].info.trim() === 'json' })
  md.renderer.rules.table_open = () => '<div class="table" tabindex="0" role="region" aria-label="Table"><table>'
  md.renderer.rules.table_close = () => '</table></div>'

  // Scripts, styles, and fonts. The address carries a hash, so a browser never keeps an old one.
  let assets = {}
  config.on('eleventy.before', () => {
    const out = '_site/assets'
    mkdirSync(out, { recursive: true })
    const put = (name, text) => {
      const file = name.replace('.', `.${createHash('sha256').update(text).digest('hex').slice(0, 8)}.`)
      writeFileSync(`${out}/${file}`, text)
      return `/assets/${file}`
    }
    const bundle = (entry) => buildSync({ entryPoints: [entry], bundle: true, minify: true, write: false, format: 'esm', target: 'es2022', external: ['*.woff2'] }).outputFiles[0].text
    for (const [font, name] of [['stix-two-text', 'reason'], ['stix-two-text', 'reason-italic'], ['public-sans', 'rule'], ['source-code-pro', 'code']]) {
      copyFileSync(`node_modules/@fontsource-variable/${font}/files/${font}-latin-wght-${name.endsWith('italic') ? 'italic' : 'normal'}.woff2`, `${out}/${name}.woff2`)
    }
    assets = { css: put('site.css', bundle('client/site.css')), js: put('site.js', bundle('client/site.js')), tools: put('tools.js', bundle('client/tools.js')) }
  })
  config.addShortcode('asset', (name) => assets[name])

  config.addGlobalData('site', { url: 'https://dtp.trust.dance', repo: 'https://github.com/DigitalTrustProtocol/dtp-website', source: 'https://github.com/DigitalTrustProtocol/BrowserExtension', attention: 'https://attention.trust.dance', docs: DOCS })
  config.addGlobalData('layout', 'page.njk')
  config.addGlobalData('ex', ex)
  config.addGlobalData('scenarios', scenarios)

  config.addFilter('inline', inline)
  config.addFilter('list', (value) => (Array.isArray(value) ? value : [value]))
  config.addFilter('explain', explain)
  config.addFilter('short', (hex) => `${hex.slice(0, 8)}…${hex.slice(-6)}`)
  config.addFilter('sha', sha256Hex)
  config.addFilter('seal', (text, className) => seal(sha256Hex(text), { className }))
  config.addFilter('sourceUrl', ([doc, id]) => (doc === 'commit' ? COMMITS + id : `${DOCS}${doc}#${id}`))
  config.addFilter('json', (value) => code(printJson(value), { json: true }))
  config.addFilter('rawJson', printJson)
  config.addFilter('escapeHtml', escape)
  config.addFilter('material', (event) => check(event).material)
  config.addFilter('date', (seconds) => new Date(seconds * 1000).toISOString().slice(0, 10))

  /** On a phone a row of a wide table becomes a block, so each cell carries the name of its column. */
  config.addFilter('stack', (html) => html.replace(/<table>([\s\S]*?)<\/table>/g, (all, inner) => {
    const names = [...inner.matchAll(/<th>([\s\S]*?)<\/th>/g)].map((m) => m[1].replace(/<[^>]*>/g, ''))
    if (names.length < 3) return all
    const rows = inner.replace(/<tr>([\s\S]*?)<\/tr>/g, (_, row) => {
      let i = 0
      return `<tr role="row">${row.replace(/<th>/g, '<th role="columnheader">').replace(/<td>([\s\S]*?)<\/td>/g, (_all, cell) => `<td role="cell" data-name="${names[i++]}"><div>${cell}</div></td>`)}</tr>`
    })
    return `<table class="stack" role="table">${rows}</table>`
  }))

  /** Gives every heading an address and a link to it. */
  config.addFilter('anchors', (html) => {
    const seen = new Set()
    return html.replace(/<h([23])([^>]*)>([\s\S]*?)<\/h\1>/g, (all, level, attrs, text) => {
      if (/data-plain/.test(attrs)) return all
      const named = / ?\[#([a-z-]+)\]$/.exec(text) // ## Title [#address]
      if (named) text = text.slice(0, named.index)
      const id = /id="([^"]*)"/.exec(attrs)?.[1] ?? named?.[1] ?? slug(text)
      if (seen.has(id)) throw new Error(`Two headings with the address #${id}`)
      seen.add(id)
      const rest = attrs.replace(/\s*id="[^"]*"/, '')
      const name = text.replace(/<[^>]*>/g, '').trim()
      return `<h${level} id="${id}"${rest}>${text}<a class="anchor" href="#${id}" aria-label="Link to ${escape(name.replace(/&\w+;/g, ''))}">#</a></h${level}>`
    })
  })
  config.addFilter('contents', (html) =>
    [...html.matchAll(/<h([23]) id="([^"]*)"([^>]*)>([\s\S]*?)<a class="anchor"/g)]
      .filter((m) => !/data-skip/.test(m[3]))
      .map((m) => ({ level: Number(m[1]), id: m[2], text: m[4].replace(/<span class="need[\s\S]*?<\/span>/g, '').replace(/<(?!\/?code)[^>]*>/g, '').trim() })))

  /** A rule with its reasons beside it: {% rule "D-01", "D-02" %} … {% endrule %} */
  config.addPairedShortcode('rule', (content, ...ids) => {
    const reasons = ids.map((id) => {
      const d = decisions.byId[id]
      if (!d) throw new Error(`No decision ${id}`)
      return `<div class="why"><p class="why-title"><a href="/decisions/#${id.toLowerCase()}">${id}</a> ${inline(d.title)}</p><p>${inline(d.short)}</p></div>`
    }).join('')
    return `<div class="clause"><div class="law">\n\n${content}\n\n</div>${ids.length ? `<aside class="margin" aria-label="Why">${reasons}</aside>` : ''}</div>`
  })
  /** The heading of a tag: {% tag "v", "required", "tag-v" %} */
  config.addShortcode('tag', (name, need, note = '') =>
    `<h3 id="tag-${name}" class="tag-head"><code>${name}</code> <span class="need need-${need.split(' ')[0]}">${need}</span>${note ? ` <span class="tag-note">${note}</span>` : ''}</h3>`)
  config.addShortcode('example', (id) => {
    const { event, name } = ex.example(id)
    return code(printJson(event), { json: true, label: `${name}. [Check it](/check/#${id})` })
  })
  config.addShortcode('network', (id) => networkHtml(id))

  return { dir: { input: 'src', output: '_site', includes: '_includes', data: '_data' }, markdownTemplateEngine: 'njk', htmlTemplateEngine: 'njk' }
}
