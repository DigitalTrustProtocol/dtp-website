---
title: Words
description: The words of the Digital Trust Protocol in plain language, and what the source documents and the code call the same things.
lead: What the words on this site mean, and what the source documents call the same things.
---

## On this site [#words]

| Word | Meaning | In the source documents |
| --- | --- | --- |
| Statement | One author says one thing about one subject, and signs it | Statement, claim, event |
| Author | The person whose key signed a statement | Author, issuer |
| Subject | What the statement is about | Subject |
| Person | Somebody you may trust. An organisation or an AI counts too | Person |
| Key | What somebody signs with. It has a secret half and a public half. Statements name the public half | Signer, npub, pubkey |
| Account | Who somebody is on a platform, such as X | Avatar, X user |
| Binding | A statement that joins an account to a key | Bind, bound |
| Confirmed | The profile names the key, and the key claims the account | Verified, Signed |
| Trust | This person’s judgement counts for the author | Trust, `v` = `1` |
| Neutral | An active “no opinion”. It overrides a wider statement | Neutral, `v` = `0` |
| Distrust | This person’s judgement does not count, and others are warned | Distrust, `v` = `-1` |
| Taking back | Saying nothing any more, with an empty value | Delete, cancel, retract, tombstone |
| Goes on | Trust that also reaches the people this person trusts | Delegate, hop |
| Rating | A number from 0 to 100 for one thing | Rating, score |
| Purpose | What the trust is for | Context, `c` |
| Scope | Where a name belongs, such as `x.com` | Scope, namespace, `s` |
| Address | The part of a statement that a newer one must match to replace it | `d`, slot |
| Degree | How many steps away the answer is. You are 0 | Degree |
| Reader | The app that reads statements for somebody | Client, asker, observer |
| Network | The people your search can reach | Web of trust, WoT, graph |

## From Nostr [#nostr]

| Word | Meaning |
| --- | --- |
| [Nostr](https://github.com/nostr-protocol/nostr) | An open network of signed messages. DTP uses it to publish and to find statements |
| Event | A signed message: author, date, kind, tags, content, signature |
| Kind | The number that says what sort of event it is |
| Tag | A named field in an event, such as `["v", "1"]` |
| Relay | A server that stores events and passes them on. Anyone can run one |
| NIP | A document that describes one part of Nostr. The documents of DTP have the same form, and are drafts |
| Addressable event | An event that a newer one with the same kind, author, and `d` replaces |
| `npub` | A public key written for people. In events it is always the 64 hex characters |
