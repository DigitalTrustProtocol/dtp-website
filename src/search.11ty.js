/** The text of every section, for the search in the browser. */
const plain = (html) => html
  .replace(/<figure class="code">(?:(?!<\/figure>)[\s\S])*?&quot;sig&quot;[\s\S]*?<\/figure>/g, ' ') // Signed events are only noise here
  .replace(/<span class="need[^>]*>[^<]*<\/span> ?/g, '· ')
  .replace(/<(script|style|svg|select|button|textarea|noscript)[\s\S]*?<\/\1>/g, ' ')
  .replace(/<a class="anchor"[\s\S]*?<\/a>/g, '')
  .replace(/<[^>]*>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')
  .replace(/\s+/g, ' ').replace(/ ([.,:;)])/g, '$1').trim()

export default {
  data: { permalink: '/search.json', eleventyExcludeFromCollections: true, layout: false },
  render({ collections }) {
    const out = []
    for (const page of collections.all) {
      if (page.url === '/') continue
      const main = this.anchors(page.templateContent) // The text without the page around it
      const name = page.data.title
      const parts = main.split(/(?=<h[23][^>]* id="|<article class="decision")/)
      out.push({ url: page.url, page: name, title: name, text: `${page.data.lead.replace(/`/g, '')} ${plain(parts[0])}`.trim() })
      let decision
      for (const part of parts.slice(1)) {
        if (part.startsWith('<article')) { decision = /id="([^"]*)"/.exec(part)[1]; continue }
        const [, id, title] = /<h[23][^>]* id="([^"]*)"[^>]*>([\s\S]*?)<\/h[23]>/.exec(part)
        const own = id.startsWith('d-') && id.endsWith('-t')
        out.push({ url: `${page.url}#${own ? decision : id}`, page: name, title: own ? `${decision.toUpperCase()} ${plain(title)}` : plain(title), text: plain(part.replace(/<h[23][\s\S]*?<\/h[23]>/, '')) })
      }
    }
    return JSON.stringify(out.filter((section) => section.text))
  },
}
