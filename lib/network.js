/**
 * The small networks on /how-it-works/. Drawn when the site is built, and drawn
 * again in the browser when the reader changes a statement. The answer comes
 * from lib/walk.js, never from the text.
 */
import { ACCOUNT, BINDING, KEY, RATING, buildD } from './dtp.js'
import { ELLA, INFO, NEWS, PASS_ON, POST, T, X, key } from './examples.js'
import { ask } from './walk.js'

const TRUST = [['pass', 'Trust, and whom they trust'], ['trust', 'Trust, but not whom they trust'], ['neutral', 'Neutral'], ['distrust', 'Distrust'], ['none', 'Nothing']]
const OPINION = [['trust', 'Trust'], ['neutral', 'Neutral'], ['distrust', 'Distrust'], ['none', 'Nothing']]
const SCORES = [['100', '100'], ['80', '80'], ['40', '40'], ['0', '0'], ['none', 'Nothing']]
const BOUND = [['yes', 'Yes'], ['none', 'Says nothing']]

const NODES = {
  anna: { name: 'Anna', note: 'you' }, ben: { name: 'Ben' }, carla: { name: 'Carla' }, david: { name: 'David' }, ella: { name: 'Ella' },
  farid: { name: 'Farid' }, stranger: { name: 'A stranger' },
  news: { name: '@harbour_news', account: NEWS }, ellaX: { name: '@ella_writes', account: ELLA },
  post: { name: 'A post', post: POST },
  fake1: { name: 'Fake 1', mark: '1' }, fake2: { name: 'Fake 2', mark: '2' }, fake3: { name: 'Fake 3', mark: '3' },
}
const aboutNews = { account: { id: NEWS, scope: X }, context: INFO }

export const scenarios = {
  travel: {
    question: aboutNews, subject: 'news', height: 470,
    at: { anna: [200, 44], ben: [200, 164], carla: [200, 284], news: [200, 404] },
    links: [['anna', 'ben', 'pass', TRUST], ['ben', 'carla', 'pass', TRUST], ['carla', 'news', 'distrust', OPINION]],
  },
  nearest: {
    question: aboutNews, subject: 'news', height: 470,
    at: { anna: [200, 44], ben: [110, 164], carla: [290, 284], news: [110, 404] },
    links: [['anna', 'ben', 'pass', TRUST], ['ben', 'carla', 'pass', TRUST], ['ben', 'news', 'trust', OPINION], ['carla', 'news', 'distrust', OPINION], ['anna', 'news', 'none', OPINION, 90]],
  },
  disagree: {
    question: aboutNews, subject: 'news', height: 390,
    at: { anna: [185, 44], ben: [35, 184], carla: [135, 184], david: [235, 184], ella: [335, 184], news: [185, 324] },
    links: [...['ben', 'carla', 'david'].map((n) => ['anna', n, 'pass', null]), ['anna', 'ella', 'pass', TRUST], ...['ben', 'carla', 'david'].map((n) => [n, 'news', 'trust', OPINION]), ['ella', 'news', 'distrust', OPINION]],
  },
  fakes: {
    question: aboutNews, subject: 'news', height: 410,
    at: { anna: [70, 44], ben: [70, 184], fake1: [290, 74], fake2: [345, 194], fake3: [235, 194], news: [235, 344] },
    links: [['anna', 'ben', 'pass', TRUST], ['ben', 'fake3', 'none', TRUST],
      ['fake1', 'fake2', 'pass', null], ['fake2', 'fake3', 'pass', null], ['fake3', 'fake1', 'pass', null],
      ['fake2', 'news', 'trust', null], ['fake3', 'news', 'trust', null]],
  },
  binding: {
    question: aboutNews, subject: 'news', height: 410,
    at: { anna: [200, 44], ben: [70, 184], ellaX: [200, 184], ella: [330, 184], news: [330, 344] },
    links: [['anna', 'ben', 'pass', null], ['anna', 'ellaX', 'pass', TRUST], ['ben', 'ellaX', 'yes', BOUND], ['ella', 'news', 'distrust', OPINION]],
  },
  rating: {
    question: { rating: { id: POST, scope: X } }, subject: 'post', height: 390,
    at: { anna: [200, 44], ben: [90, 184], stranger: [310, 184], post: [200, 324] },
    links: [['anna', 'ben', 'pass', TRUST], ['anna', 'stranger', 'none', TRUST], ['ben', 'post', '80', SCORES], ['stranger', 'post', '0', SCORES]],
  },
}

const pub = (node) => (node.startsWith('fake') ? buildD(KEY, { subject: node }) : key(node))
const values = { pass: '1', trust: '1', neutral: '0', distrust: '-1' }

/** The statements that a network stands for. They are not signed: the walk reads them only. */
export function eventsOf(scenario, state) {
  return scenario.links.flatMap(([from, to], i) => {
    const said = state[i]
    if (said === 'none') return []
    const subject = NODES[to]
    let kind = KEY
    let fields = { subject: subject.account ?? subject.post ?? pub(to), scope: X, context: INFO }
    let tags = [['p', fields.subject], ['v', values[said]], ['c', INFO]]
    if (said === 'yes') [kind, tags] = [BINDING, [['i', subject.account], ['s', X], ['p', key('ella')], ['v', '1']]]
    else if (subject.post) [kind, fields, tags] = [RATING, { ...fields, context: '' }, [['i', subject.post], ['s', X], ['score', said]]]
    else if (subject.account) [kind, tags] = [ACCOUNT, [['i', subject.account], ['s', X], ['v', values[said]], ['c', INFO]]]
    if (said === 'pass') tags.push(PASS_ON)
    return [{ id: String(i).padStart(4, '0'), kind, pubkey: pub(from), created_at: T, tags: [['d', buildD(kind, fields)], ...tags], content: '', link: i }]
  })
}

export const start = (scenario) => scenario.links.map((link) => link[2])
export const answer = (scenario, state) =>
  ask({ events: eventsOf(scenario, state), asker: key('anna'), question: scenario.question, now: T + 60 })

const nameOf = (scenario, hex) => NODES[Object.keys(scenario.at).find((n) => !NODES[n].account && !NODES[n].post && pub(n) === hex)]?.name ?? 'someone'
const join = (names) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`)
const steps = (n) => (n === 1 ? '1 step' : `${n} steps`)

/** The answer in words: `[verdict, explanation]`. */
export function inWords(scenario, state) {
  const result = answer(scenario, state)
  const subject = NODES[scenario.subject].name
  const voices = result.votes.map((e) => nameOf(scenario, e.pubkey))
  const self = voices.length === 1 && voices[0] === 'Anna'
  if (scenario.question.rating) {
    if (result.answer === null) return ['Unknown', 'Nobody whose judgement counts for Anna has rated the post.', result]
    return [`${Math.round(result.answer)} of 100`, voices.length > 1 ? `The average of ${join(voices)}.` : `Only the rating by ${voices[0]} counts.`, result]
  }
  if (result.degree === 0) {
    return ['Unknown', result.votes.length ? `${join(voices)} ${voices.length > 1 ? 'are' : 'is'} neutral, and nobody else has answered.` : `Nobody whose judgement counts for Anna has said anything about ${subject}.`, result]
  }
  const verdict = { trust: 'Trusted', distrust: 'Distrusted', mixed: 'People disagree' }[result.answer]
  if (self) return [verdict, 'Anna’s own word. Nobody else is asked.', result]
  const share = voices.length > 1 ? ` ${result.percent}% of them trust it.` : ''
  return [verdict, `${steps(result.degree)} away, by ${join(voices)}.${share}`, result]
}

const R = 21
const round = (n) => Math.round(n * 10) / 10
const LABEL = { pass: 'trust', trust: 'trust', neutral: 'neutral', distrust: 'distrust' }

export function draw(scenario, state) {
  const [verdict, , result] = inWords(scenario, state)
  const followed = new Set([key('anna'), ...result.followed.map((f) => f.key)])
  const counted = new Set(result.votes.map((e) => e.link))
  const isIn = (node) => !NODES[node].account && !NODES[node].post && followed.has(pub(node))
  const lines = scenario.links.map(([from, to, , , bend = 0], i) => {
    const said = state[i]
    if (said === 'yes' || (said === 'none' && scenario.links[i][3] === BOUND)) return ''
    const [x1, y1] = scenario.at[from]
    const [x2, y2] = scenario.at[to]
    const length = Math.hypot(x2 - x1, y2 - y1)
    const [ux, uy] = [(x2 - x1) / length, (y2 - y1) / length]
    // A bent line leaves and arrives at an angle, so it passes beside the others.
    const control = [(x1 + x2) / 2 - uy * -bend, (y1 + y2) / 2 + ux * -bend * -1]
    const aim = (px, py, qx, qy) => { const l = Math.hypot(qx - px, qy - py); return [(qx - px) / l, (qy - py) / l] }
    const [ax, ay] = bend ? aim(x1, y1, ...control) : [ux, uy]
    const [bx, by] = bend ? aim(...control, x2, y2) : [ux, uy]
    const gap = NODES[to].account || NODES[to].post ? R + 7 : R + 5
    const s = [round(x1 + ax * (R + 3)), round(y1 + ay * (R + 3))]
    const e = [round(x2 - bx * gap), round(y2 - by * gap)]
    const mid = bend ? [round((s[0] + 2 * control[0] + e[0]) / 4), round((s[1] + 2 * control[1] + e[1]) / 4)] : [round(s[0] + (e[0] - s[0]) * 0.5), round(s[1] + (e[1] - s[1]) * 0.5)]
    const head = (back) => {
      const [hx, hy] = [e[0] - bx * back, e[1] - by * back]
      return `M${round(hx - bx * 8 - by * 5)} ${round(hy - by * 8 + bx * 5)}L${round(hx)} ${round(hy)}L${round(hx - bx * 8 + by * 5)} ${round(hy - by * 8 - bx * 5)}`
    }
    const marks = said === 'none' ? '' : `<path d="${head(0)}${said === 'pass' ? head(6) : ''}"/>`
    const label = said === 'none' ? '' : `<text x="${mid[0]}" y="${mid[1] + 4}">${LABEL[said] ?? said}</text>`
    const tone = said === 'none' ? 'none' : LABEL[said] ?? 'trust'
    const live = said !== 'none' && (counted.has(i) || (isIn(from) && isIn(to)) || (from === 'anna' && result.degree !== 0 && to === 'ellaX' && isIn('ella')))
    const path = bend ? `M${s}Q${round(control[0])} ${round(control[1])} ${e}` : `M${s}L${e}`
    return `<g class="line line-${tone}${live ? ' live' : ''}"><path d="${path}"/>${marks}${label}</g>`
  })
  if (scenario === scenarios.binding && state[2] === 'yes') {
    const [x1, y] = scenario.at.ellaX
    const [x2] = scenario.at.ella
    lines.push(`<g class="line line-same${isIn('ella') ? ' live' : ''}"><path d="M${x1 + R + 6} ${y - 3}H${x2 - R - 6}M${x1 + R + 6} ${y + 3}H${x2 - R - 6}"/><text x="${(x1 + x2) / 2}" y="${y - 12}">same person</text></g>`)
  }
  const tone = { Trusted: 'good', Distrusted: 'bad', 'People disagree': 'mixed', Unknown: 'open' }[verdict] ?? 'good'
  const nodes = Object.entries(scenario.at).map(([id, [x, y]]) => {
    const { name, note, account, post } = NODES[id]
    const shape = account || post ? `<rect x="${x - R}" y="${y - R}" width="${R * 2}" height="${R * 2}" rx="4"/>` : `<circle cx="${x}" cy="${y}" r="${R}"/>`
    const state = id === scenario.subject ? ` asked ${tone}` : isIn(id) ? ' in' : ''
    const mark = post ? '¶' : account ? '@' : NODES[id].mark ?? (id === 'stranger' ? '?' : name[0])
    // Lines leave a person downwards, so the name of a person stands beside, and that of a thing below.
    const at = account || post ? `x="${x}" y="${y + R + 17}"` : `class="name beside" x="${x + R + 7}" y="${y + 5}"`
    const label = NODES[id].mark ? '' : `<text ${at.startsWith('class') ? at : `class="name" ${at}`}>${name}${note ? ` (${note})` : ''}</text>`
    return `<g class="node${state}">${shape}<text class="mark" x="${x}" y="${y + 5.5}">${mark}</text>${label}</g>`
  })
  const caption = scenario === scenarios.fakes ? '<text class="caption" x="290" y="34">Fake accounts</text>' : ''
  return `<svg viewBox="0 0 400 ${scenario.height}" role="img" aria-label="${describe(scenario, state)}">${lines.join('')}${nodes.join('')}${caption}</svg>`
}

const phrase = ([from, to], said, scenario) => {
  const [a, b] = [NODES[from].name, NODES[to].name]
  if (said === 'yes') return `${a} says that @ella_writes and Ella are the same person`
  if (said === 'none') return `${a} says nothing about ${b}`
  if (scenario.question.rating && to === 'post') return `${a} rates the post ${said}`
  return `${a} ${{ pass: 'trusts', trust: 'trusts', neutral: 'is neutral about', distrust: 'distrusts' }[said]} ${b}${said === 'pass' ? ' and whom they trust' : ''}`
}
export const describe = (scenario, state) => `${scenario.links.map((l, i) => phrase(l, state[i], scenario)).join('. ')}.`

const rowName = ([from, to, said]) => (said === 'yes' ? 'Ben: @ella_writes is Ella' : `${NODES[from].name} → ${NODES[to].name}`)

export function networkHtml(id) {
  const scenario = scenarios[id]
  if (!scenario) throw new Error(`No network ${id}`)
  const state = start(scenario)
  const [verdict, words] = inWords(scenario, state)
  const rows = scenario.links.map((link, i) => !link[3] ? '' :
    `<label><span>${rowName(link)}</span><select data-link="${i}">${link[3].map(([v, t]) => `<option value="${v}"${v === link[2] ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`).join('')
  return `<div class="network" data-network="${id}"><div class="network-graph">${draw(scenario, state)}</div>
<div class="network-side"><p class="network-ask">${scenario.question.rating ? 'Is this post worth Anna’s time?' : 'Can Anna rely on @harbour_news?'}</p>
<p class="network-answer" aria-live="polite"><strong>${verdict}</strong> <span>${words}</span></p>
<form class="network-controls" aria-label="Change what people say" autocomplete="off">${rows}<button type="reset">Start again</button></form></div></div>`
}
