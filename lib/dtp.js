/**
 * The rules of the four statement kinds as code: build `d`, sign an example,
 * check a statement. Used by the pages, by the tools in the browser, and by the
 * tests. The rules are those of docs/NIP-379xx.md in the BrowserExtension
 * repository. test/dtp.test.js runs the example claims of the protocol.
 */
import { schnorr } from '@noble/curves/secp256k1.js'
import { sha256 } from '@noble/hashes/sha2.js'

export const KEY = 37909
export const ACCOUNT = 37910
export const BINDING = 37911
export const RATING = 37914
export const KINDS = [KEY, ACCOUNT, BINDING, RATING]

export const MAX_AHEAD = 600
export const MAX_CONTENT = 1024
export const MAX_NAME_BYTES = 128

const HEX_64 = /^[0-9a-f]{64}$/
const CONTEXT = /^[a-z0-9][a-z0-9._-]*(?::[a-z0-9][a-z0-9._-]*)*$/
const PLATFORM = /^[a-z0-9][a-z0-9._-]*$/
const SCORE = /^(?:0|[1-9]\d*)(?:\.\d{0,5}[1-9])?$/
const SECONDS = /^\d+$/

const utf8 = (text) => new TextEncoder().encode(text)
export const toHex = (bytes) => [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('')
const fromHex = (hex) => Uint8Array.from(hex.match(/../g) ?? [], (pair) => parseInt(pair, 16))
export const sha256Hex = (text) => toHex(sha256(utf8(text)))

export const isContext = (c) => c === '' || (CONTEXT.test(c) && utf8(c).length <= MAX_NAME_BYTES)
export const isPlatform = (s) => PLATFORM.test(s) && utf8(s).length <= MAX_NAME_BYTES
const isScope = (s) => s !== '' && s === s.toLowerCase() && utf8(s).length <= MAX_NAME_BYTES
export const isScore = (v) => v === '' || (SCORE.test(v) && Number(v) <= 100)

const named = (tags, name) => tags.filter((tag) => tag[0] === name)
const value = (tags, name) => named(tags, name)[0]?.[1]

/** The subject tag of an event: the first `p`, or the first `i`, or on a rating the first of `p`, `e`, `i`. */
export function subjectTag(kind, tags) {
  if (kind === KEY) return named(tags, 'p')[0]
  if (kind === RATING) return tags.find((tag) => ['p', 'e', 'i'].includes(tag[0]))
  return named(tags, 'i')[0]
}

/** The text that is hashed to make `d`. */
export function material(kind, { type = 'i', subject, scope = '', context = '' }) {
  if (kind === KEY) return `p:${subject}:${context}`
  if (kind === ACCOUNT) return `${subject}:${scope}:${context}`
  if (kind === BINDING) return `${subject}:${scope}`
  return `${type === 'i' ? '' : `${type}:`}${subject}:${scope}:${context}`
}
export const buildD = (kind, fields) => sha256Hex(material(kind, fields))

export const eventId = (e) =>
  sha256Hex(JSON.stringify([0, e.pubkey, e.created_at, e.kind, e.tags, e.content]))

/** Example keys only. The secret follows from a public text, so it is not secret. */
export function exampleKey(name) {
  const secret = sha256(utf8(`dtp.trust.dance example, never use it: ${name}`))
  return { secret, pubkey: toHex(schnorr.getPublicKey(secret)) }
}

export function sign({ kind, created_at, tags, content = '' }, { secret, pubkey }) {
  const event = { pubkey, created_at, kind, tags, content }
  const id = eventId(event)
  const sig = toHex(schnorr.sign(fromHex(id), secret, new Uint8Array(32)))
  return { id, pubkey, created_at, kind, tags, content, sig }
}

/**
 * Checks one event. `rules` lists every rule in the order of the checklist, with
 * `ok` true, false, or undefined when it could not be checked. `reads` is what a reader takes from a valid statement.
 */
export function check(event, { now } = {}) {
  const rules = []
  const rule = (ok, text) => (rules.push({ ok: Boolean(ok), text }), Boolean(ok))
  const done = (reads) => ({ valid: rules.every((r) => r.ok !== false), rules, reads })

  const shape =
    event !== null && typeof event === 'object' &&
    typeof event.id === 'string' && typeof event.pubkey === 'string' && typeof event.sig === 'string' &&
    typeof event.content === 'string' && Number.isSafeInteger(event.created_at) && event.created_at >= 0 &&
    Array.isArray(event.tags) && event.tags.every((t) => Array.isArray(t) && t.every((x) => typeof x === 'string'))
  if (!rule(shape, 'It is a complete Nostr event: id, pubkey, created_at, kind, tags, content, sig')) return done()
  const { kind, tags } = event
  if (!rule(KINDS.includes(kind), `The kind is ${KINDS.join(', ')}`)) return done()

  const idOk = HEX_64.test(event.id) && eventId(event) === event.id
  rule(idOk, 'The id is the hash of the event')
  let signed = false
  try {
    signed = idOk && schnorr.verify(fromHex(event.sig), fromHex(event.id), fromHex(event.pubkey))
  } catch { /* a malformed key or signature is a wrong signature */ }
  rule(signed, 'The signature belongs to the id and the key')

  const once = (name, required) => {
    const count = named(tags, name).length
    return required ? count === 1 : count <= 1
  }
  const hasV = kind !== RATING
  const hasContext = kind !== BINDING

  const subject = subjectTag(kind, tags)
  let id = subject?.[1] ?? ''
  if (kind === KEY) id = id.toLowerCase()
  const isKey = subject?.[0] !== 'i'
  const subjectOk = rule(
    subject && (isKey ? HEX_64.test(id) : id !== ''),
    kind === KEY ? 'There is a p tag, and the first one is a key of 64 hex characters'
      : kind === RATING ? 'There is a subject: the first p, e, or i tag, with a value'
        : 'There is an i tag, and the first one is not empty',
  )

  let scope = ''
  let scopeOk = true
  if (kind !== KEY) {
    scope = value(tags, 's') ?? ''
    scopeOk = rule(
      once('s', true) && (kind === RATING ? isScope(scope) : isPlatform(scope)),
      kind === RATING ? 'There is exactly one s tag, in lower case' : 'There is exactly one s tag, and it names one platform',
    )
  }

  const v = value(tags, 'v')
  const score = value(tags, 'score')
  if (hasV) {
    const allowed = kind === BINDING ? ['1', '0', ''] : ['1', '0', '-1', '']
    rule(once('v', true) && allowed.includes(v),
      `There is exactly one v tag, and it is ${allowed.map((x) => x || 'empty').join(', ').replace(/, ([^,]*)$/, ', or $1')}`)
  } else {
    rule(once('score', true) && score !== undefined && isScore(score),
      'There is exactly one score tag: empty, or a number from 0 to 100 in its shortest form')
  }

  let boundKey = ''
  if (kind === BINDING && v === '1') {
    const p = named(tags, 'p')
    if (rule(p.length === 1 && HEX_64.test(p[0][1] ?? ''), 'With v = 1 there is exactly one p tag, a key of 64 lower-case hex characters')) boundKey = p[0][1]
  }

  let context = ''
  let contextOk = true
  let from
  let until
  if (hasContext) {
    context = value(tags, 'c') ?? ''
    contextOk = rule(once('c') && named(tags, 'c').every((t) => t.length > 1) && isContext(context), 'There is at most one c tag, and it follows the grammar')
    if (kind !== RATING) rule(once('delegate'), 'There is at most one delegate tag')
    const times = ['x', 'y'].map((name) => value(tags, name))
    const timesOk = ['x', 'y'].every((name) => once(name) && named(tags, name).every((t) => SECONDS.test(t[1] ?? '') && Number.isSafeInteger(Number(t[1]))))
    ;[from, until] = times.map((t) => (t === undefined ? undefined : Number(t)))
    rule(timesOk && (from === undefined || until === undefined || from <= until), 'x and y occur at most once, are Unix seconds, and x is not later than y')
  }

  const fields = { type: subject?.[0], subject: id, scope, context }
  const text = subjectOk && scopeOk && contextOk ? material(kind, fields) : undefined
  const dText = 'There is exactly one d tag, and it is the hash of the fields'
  if (text === undefined) rules.push({ ok: undefined, text: dText }) // Cannot be known while a field is wrong
  else rule(once('d', true) && value(tags, 'd') === sha256Hex(text), dText)
  rule([...event.content].length <= MAX_CONTENT, `The content has at most ${MAX_CONTENT} characters`)
  if (now !== undefined) rule(event.created_at <= now + MAX_AHEAD, `It is not dated more than ${MAX_AHEAD} seconds ahead`)

  const labels = [...new Set(named(tags, 'l').map((t) => t[1] ?? '').filter((l) => l !== '' && isContext(l)))]
  const reads = kind === KEY
    ? { key: id, value: v, context, delegate: v === '1' && value(tags, 'delegate') === '1' }
    : kind === ACCOUNT
      ? { id, scope, value: v, context, delegate: v === '1' && value(tags, 'delegate') === '1' }
      : kind === BINDING
        ? { id, scope, key: boundKey, byOwner: boundKey !== '' && boundKey === event.pubkey, saysNoKey: v === '0' }
        : { id, scope, score, context, labels }
  if (from !== undefined) reads.from = from
  if (until !== undefined) reads.until = until
  return { ...done(reads), material: text, d: text === undefined ? undefined : sha256Hex(text) }
}
