---
title: Purpose
heading: "Purpose: the c tag"
permalink: /reference/context/
section: { name: Reference, url: /reference/ }
description: How the c tag names what trust is about. The path verb:realm:object:part, how a reader searches it, issuing a right, and worked examples.
lead: The same person can be trusted for one duty and not for another. `c` names the duty.
---

{% rule "D-38" %}

## The path

One verb, then nouns, from wide to narrow:

```text
verb
verb:realm
verb:realm:object
verb:realm:object:part
```

| Part | What it is | Rule |
| --- | --- | --- |
| `verb` | The duty | Exactly one. A second duty is a second statement |
| `realm` | Everything the duty covers in one area | Needed as soon as an object follows |
| `object` | One thing you might hold back | A noun. No platform and no id |
| `part` | A piece of that object | Only when you want to hold it back from the object |

The platform is not part of the purpose. It has its own tag, `s`.

{% endrule %}

{% rule %}

### Grammar

```text
[a-z0-9][a-z0-9._-]*(:[a-z0-9][a-z0-9._-]*)*
```

Lower case, at most 128 bytes. Empty and missing mean the same: the general statement. An event with `Rate:Information` is invalid.

{% endrule %}

{% rule "D-37" %}

### When to leave it out

Without `c` the statement is for everything. Leave it out only when that is what the author means. Attention writes `rate:information` on every trust statement: “I trust this person to judge information”.

{% endrule %}

## How a reader searches

{% rule "D-39", "D-10" %}

### From exact to wide

A reader asks for one path. The first place with an active statement wins:

1. The exact path.
2. Each shorter path, down to the verb.
3. The statement without `c`.

Neutral fills a place, so the search stops there. A statement that was taken back does not, and the search goes on. The search never moves to a longer path, and never sideways.

{% endrule %}

| Statements by Anna about Ben | Asked: `rate:information` | Asked: `rate:information:mail` | Asked: `access:door` |
| --- | --- | --- | --- |
| Trust, no `c` | Trust | Trust | Trust |
| Trust for `rate` | Trust | Trust | Nothing |
| Trust for `rate:information`, distrust for `rate:information:mail` | Trust | Distrust | Nothing |
| Trust, no `c`. Neutral for `rate` | Neutral | Neutral | Trust |

The first row is why the general statement is only for trust in everything.

The rule also decides the way through the network. General trust with `delegate` = `1` and a neutral for one duty is no step when the question is about that duty.

[Ratings](/reference/37914/#tag-c) do not search like this. They answer for exactly one purpose. [Bindings](/reference/37911/) have no purpose.

## What the path cannot say

A longer path is always a stricter right. When a wider right is not a shorter path, publish one statement for each right.

A licence for trucks includes cars, but `license:vehicle:c` is not a wider form of `license:vehicle:b`. Whoever issues it publishes both. A check of a car asks only for `b`, and taking away the truck leaves the car.

## The right to issue

There is one exception to the single verb. `issue:` followed by a whole purpose means “may issue that right”: `issue:license:vehicle:b` lets an officer issue car licences. It does not make the officer a driver.

## Examples

Only `rate:information` is in use today, by Attention. The others show how the grammar is meant to be used.

| Purpose | Meaning |
| --- | --- |
| `rate` | Rate anything |
| `rate:information` | Rate information, in a timeline or somewhere else |
| `curate:information:email` | Decide which mail is kept |
| `curate:information:email:sender` | Judge the sender of a mail, without reading it |
| `curate:collection:stamps` | Decide what belongs in the stamp collection |
| `access:door:front` | Open the front door |
| `license:vehicle:b` | Drive a car |
| `license:vehicle:b:automatic` | Drive a car with automatic gears only |

There is no shared list of purposes yet. If one app writes `install:package` and another `run:software`, they never meet, and old statements cannot be renamed because the purpose is part of `d`. A list [is planned](/status/#open) for when a second purpose is needed.

<p class="sources">Source: <a href="{{ site.docs }}context.md">context.md</a></p>
