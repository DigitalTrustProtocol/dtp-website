import { examples } from '../lib/examples.js'

export default {
  data: { permalink: '/examples.json', eleventyExcludeFromCollections: true, layout: false },
  render: () => JSON.stringify({
    about: 'Signed example statements of the Digital Trust Protocol. The keys are public: never use them. See https://dtp.trust.dance/reference/examples/',
    examples: examples.map(({ id, name, valid, why, receivedAt, event }) => ({ id, name, valid, why: why?.replace(/`/g, ''), receivedAt, event })),
  }, null, 1),
}
