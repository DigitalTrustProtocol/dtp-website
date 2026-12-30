/**
 * How a reader reaches an answer, as described on /reference/resolution/.
 * It follows docs/ResolverRules.md in the BrowserExtension repository, for the
 * small networks on this site. It leaves out what those networks do not have:
 * keys named in a profile, and limits on size and time.
 */
import { ACCOUNT, BINDING, KEY, RATING } from './dtp.js'

export const FOLLOW_AT = 75
export const DISTRUST_AT = 25
export const MAX_DEGREE = 4

const tag = (e, name) => e.tags.find((t) => t[0] === name)?.[1]
const accountOf = (e) => `${tag(e, 's')}|${tag(e, 'i')}`
const newer = (a, b) => a.created_at > b.created_at || (a.created_at === b.created_at && a.id < b.id)

/** `rate:information` → `rate:information`, `rate`, and the empty context. */
export function contextPath(context) {
  const path = []
  for (let parts = context ? context.split(':') : []; parts.length; parts = parts.slice(0, -1)) path.push(parts.join(':'))
  return [...path, '']
}

/** One statement for each author, kind, and address: the newest. Then only what counts now. */
export function current(events, now) {
  const slots = new Map()
  for (const e of events) {
    const slot = `${e.kind}:${e.pubkey}:${tag(e, 'd')}`
    if (!slots.has(slot) || newer(e, slots.get(slot))) slots.set(slot, e)
  }
  return [...slots.values()].filter((e) => {
    if ((e.kind === RATING ? tag(e, 'score') : tag(e, 'v')) === '') return false
    const [from, until] = [tag(e, 'x'), tag(e, 'y')]
    return (from === undefined || now >= Number(from)) && (until === undefined || now <= Number(until))
  })
}

/** Of a statement about the account and one about its key: the most specific, then the newest, then the key. */
function ofOnePerson(account, key) {
  if (!account || !key) return account ?? key
  const [a, k] = [tag(account, 'c') ?? '', tag(key, 'c') ?? '']
  if (a.length !== k.length) return a.length > k.length ? account : key
  return account.created_at > key.created_at ? account : key
}

const share = (votes) => {
  const trust = votes.filter((e) => tag(e, 'v') === '1').length
  const distrust = votes.filter((e) => tag(e, 'v') === '-1').length
  return { trust, distrust, percent: trust + distrust ? Math.round((trust * 100) / (trust + distrust)) : undefined }
}

/**
 * `question` is `{ key }`, `{ account: { id, scope } }`, or `{ rating: { id, scope } }`,
 * with an optional `context`. The result has `degree` 0 when nobody has answered.
 */
export function ask({ events, asker, question, now, followAt = FOLLOW_AT, maxDegree = MAX_DEGREE }) {
  const live = current(events, now)
  const trustPath = contextPath(question.rating ? 'rate:information' : question.context ?? '')
  const by = new Map()
  for (const e of live) {
    if (!by.has(e.pubkey)) by.set(e.pubkey, [])
    by.get(e.pubkey).push(e)
  }
  const said = (author, match) => (by.get(author) ?? []).filter(match)
  /** The most specific statement of one author about one key or account. */
  const about = (author, kind, name) => {
    const all = said(author, (e) => e.kind === kind && (kind === KEY ? tag(e, 'p') : accountOf(e)) === name)
    for (const c of trustPath) {
      const hit = all.find((e) => (tag(e, 'c') ?? '') === c)
      if (hit) return hit
    }
    return undefined
  }

  // Which key an account has. The first degree with a claim decides, and a tie decides nothing.
  const claims = new Map()
  const record = (author, degree) => {
    for (const e of said(author, (x) => x.kind === BINDING)) {
      const name = accountOf(e)
      const known = claims.get(name)
      if (known && known.degree < degree) continue
      if (tag(e, 'v') === '0') {
        if (degree === 0) claims.set(name, { degree, votes: new Map() }) // Only the asker can say "no key"
        continue
      }
      if (known && known.degree > degree) claims.delete(name)
      if (!claims.has(name)) claims.set(name, { degree, votes: new Map() })
      const { votes } = claims.get(name)
      votes.set(tag(e, 'p'), (votes.get(tag(e, 'p')) ?? 0) + 1)
    }
  }
  const keyOf = (name) => {
    const ranked = [...(claims.get(name)?.votes ?? [])].sort((a, b) => b[1] - a[1])
    return ranked.length && ranked[0][1] !== ranked[1]?.[1] ? ranked[0][0] : undefined
  }
  const personVotes = (authors, name, key) =>
    authors.map((a) => ofOnePerson(about(a, ACCOUNT, name), key && about(a, KEY, key))).filter(Boolean)

  const reached = new Set([asker])
  const followed = [] // { key, degree } in the order they were reached
  let speakers = [asker] // Followed: their trust, bindings, and ratings count
  let heard = [] // Trusted without delegate: only their own ratings count
  const waiting = new Map() // Accounts without a known key, and the statements about them
  let neutral

  for (let degree = 1; degree <= maxDegree && speakers.length + heard.length > 0; degree += 1) {
    if (question.rating) {
      const name = `${question.rating.scope}|${question.rating.id}`
      const votes = [...speakers, ...heard].flatMap((s) =>
        said(s, (e) => e.kind === RATING && accountOf(e) === name && (tag(e, 'c') ?? '') === (question.context ?? '')))
      if (votes.length) {
        return { answer: votes.reduce((sum, e) => sum + Number(tag(e, 'score')), 0) / votes.length, degree, votes, followed }
      }
    } else {
      const name = question.account && `${question.account.scope}|${question.account.id}`
      if (degree === 1) record(asker, 0)
      const votes = question.key
        ? speakers.map((s) => about(s, KEY, question.key)).filter(Boolean)
        : personVotes(speakers, name, keyOf(name))
      const result = share(votes)
      if (result.percent !== undefined) {
        const answer = result.percent >= followAt ? 'trust' : result.percent <= DISTRUST_AT ? 'distrust' : 'mixed'
        return { answer, degree, votes, ...result, followed }
      }
      if (votes.length) neutral ??= votes
    }
    if (degree === 1 && question.rating) record(asker, 0)

    // Open the next layer: the keys and accounts that the speakers have a statement about.
    const next = []
    const onlyHeard = new Set()
    const consider = (key, votes) => {
      if (reached.has(key)) return false
      const { trust, percent } = share(votes)
      if (trust === 0 || percent < followAt) return false
      if (!votes.some((e) => tag(e, 'v') === '1' && tag(e, 'delegate') === '1')) return void onlyHeard.add(key)
      reached.add(key)
      next.push(key)
      record(key, degree)
      return true
    }
    for (const key of new Set(speakers.flatMap((s) => said(s, (e) => e.kind === KEY).map((e) => tag(e, 'p'))))) {
      consider(key, speakers.map((s) => about(s, KEY, key)).filter(Boolean))
    }
    for (const name of new Set(speakers.flatMap((s) => said(s, (e) => e.kind === ACCOUNT).map(accountOf)))) {
      waiting.set(name, [...(waiting.get(name) ?? []), ...speakers])
    }
    // Whoever is reached through an account may name the key of another account, so look again.
    for (let found = true; found;) {
      found = false
      for (const [name, authors] of waiting) {
        const key = keyOf(name)
        if (!key || reached.has(key)) continue
        const votes = personVotes(authors, name, key).map((e) => {
          // Trust in an account never reopens a key that the same author distrusts.
          const onKey = about(e.pubkey, KEY, key)
          return onKey && tag(onKey, 'v') === '-1' ? onKey : e
        })
        found = consider(key, votes) || found
      }
    }
    followed.push(...next.map((key) => ({ key, degree })))
    speakers = next
    heard = [...onlyHeard].filter((key) => !reached.has(key))
    for (const key of heard) reached.add(key)
  }
  return { answer: question.rating ? null : 'nothing', degree: 0, votes: neutral ?? [], followed }
}
