/**
 * Checks every link and address in _site. With --web it also asks other sites.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const files = (dir) => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? files(join(dir, f)) : [join(dir, f)]))
const pages = files('_site').filter((f) => f.endsWith('.html'))
const ids = new Map()
const idsOf = (file) => {
  if (!ids.has(file)) {
    const all = [...readFileSync(file, 'utf8').matchAll(/\sid="([^"]*)"/g)].map((m) => m[1])
    ids.set(file, new Set(all))
  }
  return ids.get(file)
}
const wrong = []
const web = new Map()
for (const page of pages) {
  const html = readFileSync(page, 'utf8')
  const own = [...html.matchAll(/<(?!path|use)[a-z0-9]+[^>]*?\sid="([^"]*)"/g)].map((m) => m[1])
  for (const id of new Set(own.filter((x, i) => own.indexOf(x) !== i))) wrong.push(`${page}: id "${id}" occurs twice`)
  for (const [, link] of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
    if (/^https?:/.test(link)) { if (!link.startsWith('https://dtp.trust.dance')) web.set(link, page); continue }
    if (link.startsWith('mailto:')) continue
    const [path, hash] = link.split('#')
    const target = path === '' ? page : join('_site', path, path.endsWith('/') ? 'index.html' : '')
    if (!existsSync(target)) wrong.push(`${page}: ${link}`)
    else if (hash && target.endsWith('.html') && path === '' && link.length < 20 && /^s[0-9a-f]{10}\d$/.test(hash)) continue
    else if (hash && target.endsWith('.html') && !idsOf(target).has(hash) && !(path === '/check/')) wrong.push(`${page}: ${link}`)
  }
}
if (process.argv.includes('--web')) {
  for (const [link, page] of new Map([...web].map(([l, p]) => [l.split('#')[0], p]))) {
    try {
      const { status } = await fetch(link, { signal: AbortSignal.timeout(20000) })
      if (status >= 400) wrong.push(`${page}: ${link} → ${status}`)
    } catch (error) { wrong.push(`${page}: ${link} → ${error.message}`) }
  }
}
const found = JSON.parse(readFileSync('_site/search.json', 'utf8'))
if (found.length < 100 || found.some((s) => !s.text || !s.title)) wrong.push('search.json: sections are missing, or have no text')
for (const line of wrong) console.log(line)
console.log(`${pages.length} pages, ${web.size} links to other sites${process.argv.includes('--web') ? '' : ' (not asked)'}, ${wrong.length} wrong`)
process.exitCode = wrong.length ? 1 : 0
