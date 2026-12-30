# Plan

The website of the Digital Trust Protocol, at https://dtp.trust.dance.

## The idea

**A specification with its commentary in the margin.** The rule stands on the
left. Beside it stands the reason, what was considered and refused, and a
decision number that never changes. Rules are set in a sans serif, reasons in a
serif, so a reader can always tell the two apart.

The look is that of an institution: dark blue, white paper, fine line work. The
line work is not decoration only. Each seal is drawn from a SHA-256 hash, so a
reader sees what a hash does: change one letter and the seal is another one.
Red has one meaning: distrust, or refused.

## Pages

| Page | Job |
| --- | --- |
| `/` | What problem, what a trust statement is, one example |
| `/how-it-works/` | How trust travels. A network the reader can change |
| `/reference/` | Rules shared by all four kinds, index of tags, limits |
| `/reference/37909/` `37910` `37911` `37914` | One page for each kind |
| `/reference/context/` | How a purpose is named |
| `/reference/resolution/` | How a reader reaches an answer |
| `/reference/examples/` | Signed examples, valid and invalid |
| `/decisions/` | All decisions with reasons, each with its own link |
| `/check/` | Paste a statement and see what a reader makes of it |
| `/glossary/` | Words, and what the source documents call them |
| `/status/` | What is draft, built, planned, and open |

## How it is made

- Eleventy writes plain HTML. All text is readable without scripts.
- `lib/` holds the rules as code: check a statement, build `d`, walk a network.
  The pages, the tools in the browser, and the tests use the same code.
- Every example on the site is made and signed when the site is built, then
  checked by `lib/`. `lib/` is tested against the example claims of the
  protocol (`test/fixtures/dtp-examples.json`).
- Reasons live in one file, `src/_data/decisions.js`. The reference pages take
  the margin text from there.
- No trackers, no cookies, nothing loaded from other servers.
- GitHub Actions tests, builds, checks links, and deploys to GitHub Pages.

## Rules for the text

- A reason is published only when it is written down in the source documents or
  their history. Missing reasons are left out.
- What runs is described as running. What is planned is called planned.
- People and accounts in examples are invented.

## Steps

1. Core library and tests
2. Decisions, reference pages, explanation, tools
3. Design, phone, keyboard, contrast
4. Deploy, domain, HTTPS
5. Read every page as a critic, and fix
