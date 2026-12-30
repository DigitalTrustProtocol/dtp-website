---
title: How it works
description: How trust travels through a network, what a key and an account are, why ratings are not trust, and how a statement is taken back. With small networks you can change yourself.
lead: Trust travels from person to person, and the nearest people answer first. Each figure on this page is a small network that you can change.
tools: true
wide: true
---

## A statement

Everything in DTP is a statement: one person says one thing about one subject, for one purpose, and signs it. “Anna trusts Ben to judge information” is a statement. So is “Carla distrusts @harbour_news”.

Signing is done with a **key**, a long number that only its owner can use to sign. Anyone can check the signature, so nobody can put words in Anna’s mouth, and the statement keeps its worth wherever it is copied.

Statements are public. They are sent to **relays**, simple servers that store and pass on signed messages. Relays belong to Nostr, an open network. Nobody has to trust a relay: it cannot change a statement without breaking the signature.

## Trust travels

Anna trusts Ben. Ben trusts Carla. Carla has an opinion about an account that Anna has never seen. Anna’s app follows the arrows and brings the opinion back to her.

{% network "travel" %}

<ul class="key-list" aria-label="What the lines mean">
<li><svg viewBox="0 0 52 18"><g class="line line-trust live"><path d="M2 9H48M40 4L48 9L40 14M33 4L41 9L33 14"/></g></svg>Trust that goes on to whom they trust</li>
<li><svg viewBox="0 0 52 18"><g class="line line-trust live"><path d="M2 9H48M40 4L48 9L40 14"/></g></svg>Trust that stops here</li>
<li><svg viewBox="0 0 52 18"><g class="line line-distrust live"><path d="M2 9H48M40 4L48 9L40 14"/></g></svg>Distrust</li>
<li><svg viewBox="0 0 52 18"><g class="line line-neutral live"><path d="M2 9H48M40 4L48 9L40 14"/></g></svg>Neutral</li>
</ul>

Change Anna’s trust in Ben to “Trust, but not whom they trust”. The answer becomes unknown. Ben’s own judgement still counts, and the people he picks do not. Trusting somebody and trusting whom they trust are [two different things](/decisions/#d-11), so a statement says both.

Only trust carries further. Distrust and neutral are opinions about a person, and nobody follows a person they distrust.

## The nearest people answer first

Ben and Carla disagree. Ben is nearer to Anna, so his word counts and Carla is not asked. The number of steps is called the **degree**: what you say yourself is degree 1, what the people you trust say is degree 2.

{% network "nearest" %}

Take Ben’s opinion away, and the search goes one step further, to Carla. Then let Anna say something herself. [Her own word decides](/decisions/#d-42), and nobody else is asked.

## When people disagree

At the same distance, opinions are counted. Attention treats a subject as trusted when at least 75% of those who have an opinion trust it, and as distrusted at 25% or less. In between it says that people disagree. Neutral is not counted.

{% network "disagree" %}

The same limit decides whom the search follows. Let Ella be distrusted by Anna, and her opinion disappears. The limit is a setting of the reader and [not part of the protocol](/decisions/#d-44).

## Fake crowds

The three fakes on the right trust each other and praise @harbour_news. There could be a million of them. The answer is still unknown, because no arrow leads from Anna to any of them.

{% network "fakes" %}

Now let Ben trust one of them. The whole crowd is in reach at once. This is why your network is your responsibility, and why distrust matters: Anna can take Ben out, or distrust the fake herself.

Unknown is [not the same as bad](/decisions/#d-43). Most people and most things are unknown, above all while a network is small.

## Person, account, and key

An account on X cannot sign anything outside X. A key can. So most people have both, and DTP has to know that they belong together.

| Word | What it is | Can it sign? |
| --- | --- | --- |
| Person | Somebody you may trust. An organisation or an AI counts too | With a key |
| Account | Who the person is on a platform, such as X | No |
| Key | What the person signs with | Yes |

A **binding** joins an account to a key. Anna trusts the account @ella_writes. Ben says which key it has. That makes Ella’s signed opinions count for Anna.

{% network "binding" %}

Remove what Ben says, and the trail ends at the account. Anna still trusts it, but nothing can be learned from it.

A wrong binding puts one person’s judgement on another person’s face, so the evidence matters. From strong to weak:

1. **Your own statement.** It overrules the rest when it is newer than what the key itself says.
2. **Both sides confirm.** The profile of the account names the key, and the key has signed that the account is its own.
3. **People you trust say so.** The nearest count first. A tie names no key.
4. **Only the profile names a key.** [Anyone can write any key there](/decisions/#d-34), so it is not followed unless you choose it.

Once joined, account and key are [one person with one trust](/decisions/#d-32). Of what somebody said about the two, the newest counts. When the person gets a new key, trust in the old key [stays with the old key](/decisions/#d-33).

## Trust and rating

Trust is about people. A rating is about one thing: a post, a page, a product. It answers “is this worth my time?” with a number from 0 to 100.

{% network "rating" %}

Ben’s rating counts because Anna trusts Ben. Farid is a stranger to her, so his does not. Let Anna trust Farid, and the two are averaged. It never works the other way round: no rating, however good, [makes anybody trusted](/decisions/#d-02).

## Trust for a purpose

You may trust a friend to pick films and not to hold your house key. A statement therefore names its purpose, from wide to narrow:

```text
rate
rate:information
rate:information:mail
```

A reader looks for the exact purpose, then for each wider one. Trust to `rate` covers `rate:information`. It does not cover `access:door`, because that is another word at the start. When there are several, [the most specific counts](/decisions/#d-39): “I trust Ben to rate information, but not mail” is two statements, and both are kept. [How a purpose is named](/reference/context/)

## Changing your mind

There is one current statement for each author, subject, and purpose. A new one takes the place of the old one.

| Anna publishes | Her statement about Ben |
| --- | --- |
| In January: trust | Trust |
| In March: distrust | Distrust |
| In May: an empty value | None. The older ones do not come back |

Nothing is erased. An old statement may still lie on some relay, and a reader sees by the date that it no longer counts. To take a statement back, publish an empty one in the same place. Dates come from the author, so a reader [refuses a date in the future](/decisions/#d-31), and a date in the past is only the author’s word.

## What it does not do

- **It does not say what is true.** It says who stands behind something. If you only trust people who agree with you, you get an echo chamber.
- **It does not prevent abuse.** An account can be sold or hacked, and no rule can stop that. People notice, they distrust it, and [that reaches everyone who relies on them](/decisions/#d-45).
- **It is not private.** A statement is public, and distrust has consequences for a person. Say no more than you need to.
- **It takes people.** Without a network, nearly everything is unknown.
