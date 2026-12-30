/** Says in plain words what a statement means. Used on the pages and by the checker. */
import { ACCOUNT, BINDING, KEY, check } from './dtp.js'
import { BOOK, ELLA, NEWS, PAGE, POST, people } from './examples.js'

const known = new Map([
  ...Object.entries(people).map(([name, { pubkey }]) => [pubkey, name === 'stranger' ? 'a stranger' : name[0].toUpperCase() + name.slice(1)]),
  [NEWS, 'the account @harbour_news'], [ELLA, 'the account @ella_writes'],
  [POST, 'a post by @harbour_news'], [PAGE, 'the page example.com/a'], [BOOK, 'a book'],
])
const short = (text) => (text.length > 26 ? `${text.slice(0, 10)}…${text.slice(-6)}` : text)
const who = (hex) => known.get(hex) ?? `the key ${short(hex)}`
const thing = (id, scope) => known.get(id) ?? `${id}${['*', 'web', 'hash'].includes(scope) ? '' : ` on ${scope}`}`
const start = (text) => text[0].toUpperCase() + text.slice(1)
const purpose = (context) => (context ? ` for “${context}”` : ' in everything')

export function explain(event) {
  const { reads } = check(event)
  if (!reads) return ''
  const author = start(who(event.pubkey))
  if (event.kind === KEY || event.kind === ACCOUNT) {
    const subject = event.kind === KEY ? who(reads.key) : thing(reads.id, reads.scope)
    const verb = { 1: 'trusts', 0: 'is neutral about', '-1': 'distrusts', '': 'takes back what they said about' }[reads.value]
    if (!verb) return ''
    const passes = reads.value !== '1' ? '' : reads.delegate ? ', and also the people they trust' : ', but not the people they trust'
    const until = reads.until ? `, until ${new Date(reads.until * 1000).toISOString().slice(0, 10)}` : ''
    return `${author} ${verb} ${subject}${purpose(reads.context)}${passes}${until}.`
  }
  if (event.kind === BINDING) {
    const account = thing(reads.id, reads.scope)
    if (reads.saysNoKey) return `${author} says that ${account} has no key.`
    if (!reads.key) return `${author} says nothing any more about the key of ${account}.`
    return reads.byOwner ? `${author} says: ${account} is mine.` : `${author} says that ${account} belongs to ${who(reads.key)}.`
  }
  if (reads.score === '') return `${author} takes back the rating of ${thing(reads.id, reads.scope)}.`
  const as = reads.context ? ` as “${reads.context}”` : ''
  return `${author} rates ${thing(reads.id, reads.scope)}${as}: ${reads.score} of 100${reads.labels?.length ? `, “${reads.labels.join('”, “')}”` : ''}.`
}
