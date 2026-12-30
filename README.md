# dtp.trust.dance

The website and reference of the Digital Trust Protocol (DTP): what it is, how
it works, and why it is made this way. Static pages, no cookies, no tracking,
nothing loaded from other servers.

Live: https://dtp.trust.dance

## Run it

Node 22 or newer.

```sh
npm ci
npm run dev      # http://localhost:8080, builds again when a file changes
npm run check    # tests, build, and links: what GitHub runs before a deploy
```

`node scripts/check-links.js --web` also asks the other sites that are linked.

## Where things are

| Path | Contents |
| --- | --- |
| `src/` | The pages. Mostly Markdown |
| `src/_data/decisions.js` | Every decision with its reason, once. The margins and `/decisions/` are made from it |
| `lib/dtp.js` | Check a statement, build `d`, sign an example |
| `lib/walk.js` | From many statements to one answer |
| `lib/examples.js` | The invented people and all signed examples |
| `lib/network.js` | The networks a reader can change |
| `lib/seal.js` | Draws a seal from a hash |
| `client/` | Styles and scripts for the browser |
| `test/` | `lib/` against the example claims of the protocol, and the site’s own examples |

## Change it

- **A rule or a page:** edit the file in `src/`. Put a rule in
  `{% rule "D-12" %} … {% endrule %}` to print the reason of D-12 beside it.
- **An address for a heading:** end it with `[#my-address]`. Without it, the
  address is made from the text, so a new text breaks old links.
- **A decision:** give it the next free number. Never change or reuse a number,
  because people link to it. Write down only a reason that is recorded in the
  source documents, and name the source.
- **An example:** add it to `lib/examples.js`. It is signed when the site is
  built, and a test checks that it is valid, or invalid for one reason only.
- **When the protocol changes:** copy the new `docs/examples/dtp-examples.json`
  from the [BrowserExtension](https://github.com/DigitalTrustProtocol/BrowserExtension)
  repository to `test/fixtures/` without the secret keys. The tests then say
  what no longer agrees. `node scripts/check-sources.js <path to that repository>`
  tells which sources have moved.
- **Icon and social picture:** `node scripts/make-images.js "<path to Chrome>"`.

A push to `main` tests, builds, and deploys to GitHub Pages.

## Licence

MIT. The fonts (STIX Two Text, Public Sans, Source Code Pro) are under the SIL
Open Font License and come from the `@fontsource-variable` packages.
