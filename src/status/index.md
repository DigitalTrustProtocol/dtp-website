---
title: Status
description: What of the Digital Trust Protocol is draft, built, planned, and open. The old kind numbers, the first app, the source documents, and how to report an error.
lead: What is settled, what runs today, and what is still open.
---

## Draft [#draft]

The four kinds are **experimental drafts**. They are not in Nostr’s [registry of kinds](https://github.com/nostr-protocol/registry-of-kinds), and they are not official NIPs. Nostr asks for at least two apps that use something before it becomes a standard. So far there is one.

The format was decided on 28 and 29 December 2026, before the first community publishes statements. After that, a change would lose what people have signed. Limits, warnings, and the way an answer is reached can still change.

## What runs today [#built]

[Attention]({{ site.attention }}) is a browser extension that uses the protocol on X. It is the first app.

| | State |
| --- | --- |
| Trust and distrust of accounts on X, through your own network | Built |
| Ratings of posts on X, kept apart from trust | Built |
| Joining an X account to a key | Built |
| Hiding posts by trust or rating, off until you turn it on | Built |
| A warning when people you trust disagree with you | Partly built |
| Ratings of web pages, books, and files | In the format. No app writes them yet |
| Accounts on other platforms than X | In the format. No app reads them yet |

## Planned and open [#open]

| | State |
| --- | --- |
| Registering the four kinds | Planned. A second app would help |
| One identity and reputation across several sites | Idea |
| “This AI acts for me”: a statement that joins an AI’s key to a person | Open. It can be a new kind |
| A shared list of [purposes](/reference/context/) | Open. It starts when a second purpose is needed |
| Private subjects, such as an email address | Open. A hash of an address can be guessed, so this needs a design of its own |
| Relay hints on a [binding](/reference/37911/) | Planned. Readers already ignore the extra values |

## Old numbers [#history]

Earlier drafts used other kind numbers. Statements with them are not read any more. The change was made on 2026-12-29, [for these reasons](/decisions/#d-07).

| Now | Before |
| --- | --- |
| `37909` | `32009` |
| `37910` | `32010` |
| `37911` | `32011` |
| `37914` | `32014` |

If you find a page or a library that uses the old numbers, it describes an earlier draft.

## Source documents [#sources]

The protocol is written down in the [documents of the Attention repository]({{ site.source }}/tree/main/docs), and this site explains them. Where the two differ, the documents are right and this site has an error.

The documents are published under the MIT licence, and so is this site.

## Report an error [#contact]

An error on this site, a rule that is unclear, or a second app: open an [issue on GitHub]({{ site.repo }}/issues), or write to [attention@trust.dance](mailto:attention@trust.dance).
