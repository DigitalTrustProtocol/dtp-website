/**
 * Checks that every source named in decisions.js exists: the document, the
 * heading, and the commit. Needs a copy of the BrowserExtension repository:
 *   node scripts/check-sources.js ../AttentionX
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import decisions from '../src/_data/decisions.js'

const repo = process.argv[2]
if (!repo) throw new Error('Give the path of the BrowserExtension repository')
const slug = (text) => text.toLowerCase().replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[^\p{L}\p{N}\s_-]/gu, '').trim().replace(/\s/g, '-')
let bad = 0
for (const d of decisions.list) {
  for (const [doc, id, name] of d.src) {
    if (doc === 'commit') {
      try { execFileSync('git', ['-C', repo, 'cat-file', '-e', `${id}^{commit}`]) } catch { bad++; console.log(d.id, 'no commit', id) }
      continue
    }
    const file = `${repo}/docs/${doc}`
    const ids = existsSync(file) ? [...readFileSync(file, 'utf8').matchAll(/^#+\s+(.*)$/gm)].map((m) => slug(m[1])) : []
    if (!ids.includes(id)) { bad++; console.log(d.id, doc, id, name, '→', ids.filter((x) => x.startsWith(id.slice(0, 5)))) }
  }
}
console.log(bad ? `${bad} wrong sources` : 'All sources exist')
process.exitCode = bad ? 1 : 0
