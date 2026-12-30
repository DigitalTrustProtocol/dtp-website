---
title: Reference
description: The rules shared by all four statement kinds of the Digital Trust Protocol. Event format, the address d, replacement, dates, taking back, limits, and an index of every tag.
lead: What all four kinds have in common. Beside each rule stands the reason for it, with the number of the decision.
---

<p class="draft"><strong>Draft.</strong> These kinds are not registered and are not official NIPs. The words MUST, MUST NOT, SHOULD, SHOULD NOT, and MAY have the meaning they have in Nostr’s own documents. “Reader” means the app that reads a statement, and “author” the person whose key signed it.</p>

## The four kinds

| Kind | Name | Question | About | Value |
| --- | --- | --- | --- | --- |
{% for k in kinds.list -%}
| [`{{ k.no }}`](/reference/{{ k.no }}/) | {{ k.name }} | {{ k.question }} | {{ k.about }} | {{ k.values }} |
{% endfor %}

{% rule "D-01", "D-05", "D-07" %}

### The event

A statement is a signed [Nostr event](https://github.com/nostr-protocol/nips/blob/master/01.md) of one of the four kinds. It is *addressable*: its address is

```text
<kind>:<author’s public key>:<d>
```

The kind is part of the address. Trust in a key and trust in an account can never replace each other.

Relays filter on the kind. An app reads only the kinds it knows.

{% endrule %}

{% rule "D-06" %}

### One subject

An event is about exactly one subject. To say something about ten people, publish ten events.

{% endrule %}

## What makes a statement valid [#valid]

{% rule "D-25", "D-26", "D-08" %}

### The open rule

A statement is valid when the tags that its kind requires are present and correct, and `d` matches. A reader MUST ignore, and MUST NOT reject:

- a tag that the kind does not define;
- further values on a tag that it does define;
- a label that it cannot read;
- a further subject tag. The first one is the subject, and `d` proves it.

A tag that decides the meaning occurs at most once: `d`, `v`, `score`, `c`, `s`, `delegate`, `x`, `y`, and on kind `37911` with `v` = `1` also `p`.

An app may add information of its own. It does not change the statement, and no other app has to read it. A change that an earlier reader would misunderstand needs a new kind.

{% endrule %}

### Limits

| What | Limit |
| --- | --- |
| Keys and event ids | 64 characters, `0-9a-f` |
| `c` and each `l` | 128 bytes in UTF-8 |
| `s` | 128 bytes in UTF-8 |
| `content` | 1,024 characters (Unicode code points) |
| `created_at` | At most 600 seconds ahead of the reader’s clock |
| `x`, `y` | Whole Unix seconds, `x` ≤ `y` |

## The address: d [#address]

{% rule "D-16", "D-15" %}

### How it is built

```text
d = lowercase_hex( SHA-256( UTF-8( text ) ) )
```

The text is made from the tags of the event. Every kind has its own:

| Kind | Text |
| --- | --- |
| `37909` | `p:<key>:<c>` |
| `37910` | `<i>:<s>:<c>` |
| `37911` | `<i>:<s>` |
| `37914` with `i` | `<i>:<s>:<c>` |
| `37914` with `p` or `e` | `p:<key>:<s>:<c>` or `e:<event id>:<s>:<c>` |

A reader MUST build `d` again from the tags and reject the event when it differs. `d` is always the hash, never the text itself.

`v`, `score`, `delegate`, `l`, `k`, `x`, `y`, and `content` are not in the text.

{% endrule %}

{% rule "D-17" %}

### Joining the fields

The fields are joined with `:` and every field is there. When `c` is left out, its field is empty and the text ends with `:`. An empty tag, `["c", ""]`, means the same as no tag.

Hash the bytes of the text as it is. Do not change upper or lower case, and do not use a JSON library.

{% endrule %}

{% set b = ex.trustKey("anna", "ben", "1", { context: "" }) %}

Worked example, Anna’s general trust in Ben:

| Step | Result |
| --- | --- |
| Tags | `["p", "{{ b.tags[1][1] | short }}"]`, no `c` |
| Text | `{{ b | material | replace(b.tags[1][1], b.tags[1][1] | short) }}` |
| `d` | `{{ b.tags[0][1] | short }}` |

The keys are shortened here. [Build an address yourself](/check/#build) to see all of it.

## Newer replaces older [#replacement]

{% rule "D-30" %}

### One current statement

With the same author, kind, and `d`, the event with the later `created_at` counts. When both have the same date, the one with the lower id counts, as in NIP-01.

A reader decides this first, and looks at the value and the time window afterwards. When the newest statement is empty or outside its window, the slot gives nothing. An older one MUST NOT come back.

{% endrule %}

{% rule %}

### Taking a statement back [#forward-only]

Statements are not deleted. They only move forward. To take one back, publish an event with the same `d` and an empty value: `["v", ""]`, or `["score", ""]` on kind `37914`.

A deletion request (kind `5`, NIP-09) has no meaning for these kinds. A reader MUST NOT remove a statement because of one, and an app SHOULD NOT publish one. A relay may still drop the event. Readers who hold it keep it until a later statement cancels it.

{% endrule %}

{% rule "D-31" %}

### Dates

A reader MUST NOT accept an event dated more than 600 seconds ahead of its own clock, and MUST NOT move a sync position past it. The event may be accepted later, when its date is no longer that far ahead.

{% endrule %}

{% rule "D-27" %}

### Time window: x and y [#window]

Optional on kinds `37909`, `37910`, and `37914`. Before `x` and after `y` the statement counts for nothing. It is still the newest in its slot, so it also keeps an older one away.

A statement that begins in the future therefore switches off the current one at once.

{% endrule %}

## Words for people [#words]

{% rule "D-29" %}

### Labels and note

`l` is a label, with an optional explanation after it: `["l", "insightful", "Explains the source"]`. It follows the same grammar as [`c`](/reference/context/). When a label occurs twice, readers count it once and keep the first explanation that is not empty.

`content` is an optional note. It is not data. An event without one is complete.

Both are text by strangers. Show them as plain text.

{% endrule %}

## Finding statements [#finding]

{% rule "D-47" %}

### Relays

Authors publish to their own write relays, and SHOULD publish a kind `10002` that lists them ([NIP-65](https://github.com/nostr-protocol/nips/blob/master/65.md)).

Readers SHOULD ask for the kind `10002` of the authors they follow. When an author writes to none of the reader’s relays, the reader asks relays from the author’s list. Readers MUST bound how many relays they contact this way, and MUST NOT contact local or private addresses from somebody else’s list.

A missing answer from a relay says nothing. It is not distrust.

{% endrule %}

## Index of tags [#tags]

| Tag | Meaning | `37909` | `37910` | `37911` | `37914` |
| --- | --- | --- | --- | --- | --- |
| `d` | Address | [required](/reference/37909/#tag-d) | [required](/reference/37910/#tag-d) | [required](/reference/37911/#tag-d) | [required](/reference/37914/#tag-d) |
| `p` | A key | [subject](/reference/37909/#tag-p) | – | [the key, with `v` = `1`](/reference/37911/#tag-p) | [subject](/reference/37914/#tag-i) |
| `i` | A name for a thing | [information](/reference/37909/#tag-i) | [subject](/reference/37910/#tag-i) | [subject](/reference/37911/#tag-i) | [subject](/reference/37914/#tag-i) |
| `e` | A Nostr event | – | – | – | [subject](/reference/37914/#tag-i) |
| `s` | Scope: where `i` belongs | [information](/reference/37909/#tag-i) | [required](/reference/37910/#tag-s) | [required](/reference/37911/#tag-s) | [required](/reference/37914/#tag-s) |
| `v` | Value | [required](/reference/37909/#tag-v) | [required](/reference/37910/#tag-v) | [required](/reference/37911/#tag-v) | – |
| `score` | Rating | – | – | – | [required](/reference/37914/#tag-score) |
| `c` | Purpose | [optional](/reference/37909/#tag-c) | [optional](/reference/37910/#tag-c) | – | [optional](/reference/37914/#tag-c) |
| `delegate` | Goes on to whom they trust | [optional](/reference/37909/#tag-delegate) | [optional](/reference/37910/#tag-delegate) | – | – |
| `l` | Label | [optional](/reference/#words) | [optional](/reference/#words) | – | [optional](/reference/37914/#tag-l) |
| `k` | Hint for relay filters | – | [optional](/reference/37910/#tag-k) | – | [optional](/reference/37914/#tag-k) |
| `x`, `y` | Active from, active until | [optional](/reference/#window) | [optional](/reference/#window) | – | [optional](/reference/#window) |

“–” means that the kind does not define the tag. If it is there, it is ignored.

## More

- [Purpose](/reference/context/): how `c` is written and read
- [Reaching an answer](/reference/resolution/): from many statements to one answer
- [Signed examples](/reference/examples/): test your own app
- [Check a statement](/check/): paste an event and see what a reader makes of it
- [Words](/glossary/): and what the source documents call them
