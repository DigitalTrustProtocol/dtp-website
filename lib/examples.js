/**
 * The people, accounts, and signed examples on this site. All of them are
 * invented. X numbers its accounts and posts by time, and will not reach these
 * numbers before the year 2078, so they belong to nobody.
 */
import { ACCOUNT, BINDING, KEY, RATING, buildD, exampleKey, sign } from './dtp.js'

export const NAMES = ['anna', 'ben', 'carla', 'david', 'ella', 'farid', 'stranger']
export const people = Object.fromEntries(NAMES.map((name) => [name, exampleKey(name)]))
export const key = (name) => people[name].pubkey

export const X = 'x.com'
export const NEWS = 'user:id:9000000000000000001' // @harbour_news
export const ELLA = 'user:id:9000000000000000002' // @ella_writes
export const POST = 'post:id:9100000000000000001' // A post by @harbour_news
export const PAGE = 'https://example.com/a'
export const BOOK = 'isbn:9780765382030'
export const FILE = 'hash:9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08'
export const INFO = 'rate:information'

export const T = 1798624800 // 2026-12-30 10:00 UTC
export const DAY = 86400

const c = (context) => (context ? [['c', context]] : [])
const build = (author, kind, fields, tags, { at = T, content = '', d } = {}) =>
  sign({ kind, created_at: at, tags: [['d', d ?? buildD(kind, fields)], ...tags], content }, people[author])

/** `extra` are tags that come last. `at` is the date. */
export const trustKey = (author, about, v, { context = INFO, extra = [], ...rest } = {}) =>
  build(author, KEY, { subject: key(about), context }, [['p', key(about)], ['v', v], ...c(context), ...extra], rest)
export const trustAccount = (author, id, v, { context = INFO, scope = X, extra = [], ...rest } = {}) =>
  build(author, ACCOUNT, { subject: id, scope, context }, [['i', id], ['s', scope], ['v', v], ...c(context), ...extra], rest)
export const bind = (author, id, about, { v = '1', scope = X, extra = [], ...rest } = {}) =>
  build(author, BINDING, { subject: id, scope }, [['i', id], ['s', scope], ...(about ? [['p', key(about)]] : []), ['v', v], ...extra], rest)
export const rate = (author, id, score, { context = '', scope = X, type = 'i', extra = [], ...rest } = {}) =>
  build(author, RATING, { type, subject: id, scope, context }, [[type, id], ['s', scope], ['score', score], ...c(context), ...extra], rest)
export const PASS_ON = ['delegate', '1']

const ok = (id, name, event) => ({ id, name, event, valid: true })
const no = (id, name, why, event, more = {}) => ({ id, name, event, valid: false, why, ...more })
const raw = (author, kind, fields, tags) => build(author, kind, fields, tags)

/** Shown on /reference/examples/ and offered on /check/. */
export const examples = [
  ok('key-trust', 'Anna trusts Ben to judge information, and the people he trusts', trustKey('anna', 'ben', '1', { extra: [PASS_ON] })),
  ok('key-seen', 'The same, with the account Anna was looking at', trustKey('anna', 'ella', '1', { extra: [PASS_ON, ['i', ELLA], ['s', X]] })),
  ok('key-general', 'Trust in a key, in everything. It does not spread', trustKey('anna', 'ben', '1', { context: '' })),
  ok('key-back', 'Anna takes her trust in Ben back', trustKey('anna', 'ben', '', { at: T + DAY })),
  ok('account-distrust', 'Ben distrusts an account, and says why', trustAccount('ben', NEWS, '-1', { content: 'Posts old photos as if they were new.' })),
  ok('account-neutral', 'Neutral on an account', trustAccount('anna', NEWS, '0')),
  ok('account-back', 'Taking back a statement about an account', trustAccount('anna', NEWS, '', { at: T + DAY })),
  ok('account-window', 'Trust that counts for thirty days', trustAccount('anna', NEWS, '1', { extra: [['x', String(T)], ['y', String(T + 30 * DAY)]] })),
  ok('account-other', 'An account on another platform. The id has letters, and capitals matter', trustAccount('anna', 'user:id:UCexample-Harbour_01', '1', { scope: 'youtube.com' })),
  ok('account-open', 'Unknown tags, extra values, and a label that cannot be read are ignored', trustAccount('anna', NEWS, '1', { context: '', extra: [['delegate', '1', 'extra'], ['l', 'NOT A LABEL'], ['future', 'something new']] })),
  ok('bind-own', 'Ella says that an account is hers', bind('ella', ELLA, 'ella')),
  ok('bind-other', 'Anna says that the account belongs to Ella’s key', bind('anna', ELLA, 'ella')),
  ok('bind-none', 'Anna says that an account has no key', bind('anna', NEWS, '', { v: '0' })),
  ok('bind-back', 'Anna takes back what she said about the key', bind('anna', ELLA, '', { v: '', at: T + DAY })),
  ok('rate-post', 'A rating of a post, with a label and the account that wrote it', rate('ben', POST, '80', { extra: [['k', 'post:id'], ['l', 'insightful'], ['i', NEWS]] })),
  ok('rate-zero', 'Zero is a rating: worth no time', rate('carla', POST, '0', { extra: [['l', 'spam']] })),
  ok('rate-back', 'Taking back a rating', rate('ben', POST, '', { at: T + DAY })),
  ok('rate-page', 'A rating of a web page', rate('anna', PAGE, '90', { scope: 'web', extra: [['k', 'web']] })),
  ok('rate-book', 'A rating of a book', rate('anna', BOOK, '100', { scope: '*', extra: [['k', 'isbn']] })),

  no('bad-d', 'The address does not match', '`d` is not the hash of the subject, the scope, and the purpose', trustAccount('anna', NEWS, '1', { d: buildD(ACCOUNT, { subject: ELLA, scope: X, context: INFO }) })),
  no('bad-sig', 'The signature is wrong', 'The signature belongs to another statement', { ...trustAccount('anna', NEWS, '1'), sig: trustAccount('anna', NEWS, '-1').sig }),
  no('bad-no-v', 'No value', '`v` is required', raw('anna', ACCOUNT, { subject: NEWS, scope: X, context: '' }, [['i', NEWS], ['s', X]])),
  no('bad-two-v', 'Both trust and distrust', 'Two `v` tags leave open which one counts', trustAccount('anna', NEWS, '1', { extra: [['v', '-1']] })),
  no('bad-v', 'An unknown value', '`v` is `1`, `0`, `-1`, or empty', trustAccount('anna', NEWS, '2')),
  no('bad-no-s', 'An account without a platform', '`s` is required, or the id means nothing', raw('anna', ACCOUNT, { subject: NEWS, scope: '', context: '' }, [['i', NEWS], ['v', '1']])),
  no('bad-star', 'An account on every platform', '`*` is not a platform', trustAccount('anna', NEWS, '1', { scope: '*' })),
  no('bad-c', 'A purpose with capitals', 'A purpose is written in lower case', trustAccount('anna', NEWS, '1', { context: 'Rate:Information' })),
  no('bad-window', 'It ends before it starts', '`x` is later than `y`', trustAccount('anna', NEWS, '1', { extra: [['x', String(T + DAY)], ['y', String(T)]] })),
  no('bad-two-p', 'Two keys for one account', '`d` does not cover `p`, so two leave open which one is meant', bind('anna', ELLA, 'ella', { extra: [['p', key('ben')]] })),
  no('bad-no-p', 'A binding that names no key', 'With `v` = `1`, `p` is required', bind('anna', ELLA, '')),
  no('bad-not', 'An account that is not a certain key', '`-1` is reserved on this kind', bind('anna', ELLA, 'ella', { v: '-1' })),
  no('bad-score', 'A rating above 100', 'A score is `0` to `100`', rate('ben', POST, '101')),
  no('bad-zero', 'A rating with a leading zero', 'A score has one way to be written', rate('ben', POST, '080')),
  no('bad-order', 'The author of the post before the post', 'The first `i` is the subject, and `d` does not match it', raw('ben', RATING, { type: 'i', subject: POST, scope: X, context: '' }, [['i', NEWS], ['i', POST], ['s', X], ['score', '80']])),
  no('bad-date', 'Dated too far ahead', '`created_at` is more than 600 seconds after the time it is received', trustAccount('anna', NEWS, '1', { at: T + 601 }), { receivedAt: T }),
]
export const example = (id) => {
  const hit = examples.find((e) => e.id === id)
  if (!hit) throw new Error(`No example ${id}`)
  return hit
}
