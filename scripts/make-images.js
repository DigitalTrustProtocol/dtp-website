/**
 * Makes public/favicon.svg, touch.png, and social.png. Run it only when the look
 * changes: node scripts/make-images.js "<path to Chrome>"
 */
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { sha256Hex } from '../lib/dtp.js'
import { seal } from '../lib/seal.js'

const chrome = process.argv[2]
const font = (name, file) => `@font-face{font-family:${name};font-weight:100 900;src:url(data:font/woff2;base64,${readFileSync(`node_modules/@fontsource-variable/${file}-latin-wght-normal.woff2`).toString('base64')})}`
const mark = (stroke) => seal(sha256Hex('Digital Trust Protocol')).replace('stroke-width=".55"', `stroke-width="${stroke}" xmlns="http://www.w3.org/2000/svg"`)

// At 16 pixels fine lines vanish, so the icon is three rings of the seal only.
writeFileSync('public/favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="5" fill="#0a1f44"/><g fill="none" stroke="#b9cdea" stroke-width="1.5"><circle cx="16" cy="16" r="12.4"/>${[0, 30, 60, 90, 120, 150].map((a) => `<ellipse cx="16" cy="16" rx="9.6" ry="4.4" transform="rotate(${a} 16 16)" stroke-width="1"/>`).join('')}</g></svg>\n`)

const shot = (file, width, height, body) => {
  const page = join(mkdtempSync(join(tmpdir(), 'dtp-')), 'page.html')
  writeFileSync(page, `<!doctype html><meta charset="utf-8"><style>${font('Reason', 'stix-two-text/files/stix-two-text')}${font('Rule', 'public-sans/files/public-sans')}*{margin:0;box-sizing:border-box}body{width:${width}px;height:${height}px;overflow:hidden;background:#0a1f44;color:#f3f7fd;position:relative}</style>${body}`)
  execFileSync(chrome, ['--headless', '--disable-gpu', '--hide-scrollbars', `--window-size=${width},${height}`, '--virtual-time-budget=2000', `--screenshot=${resolve('public', file)}`, pathToFileURL(page).href], { stdio: 'ignore' })
}
shot('touch.png', 180, 180, `<style>svg{position:absolute;inset:14px;width:152px;color:#b9cdea}</style>${mark(1.1)}`)
shot('social.png', 1200, 630, `<style>svg{position:absolute;width:820px;right:-250px;top:-95px;color:#5f86c0;opacity:.75}h1{position:absolute;left:72px;top:150px;width:800px;font:500 92px/1.02 Reason;letter-spacing:-.02em}p{position:absolute;left:76px;bottom:70px;font:600 30px Rule;color:#dbe6f6}p span{display:block;font-weight:400;color:#b9cdea;font-size:26px;margin-top:8px}</style>${seal(sha256Hex('/'))}<h1>Does anyone I trust stand behind this?</h1><p>Digital Trust Protocol<span>dtp.trust.dance</span></p>`)
