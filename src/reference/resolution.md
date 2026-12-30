---
title: Reaching an answer
permalink: /reference/resolution/
section: { name: Reference, url: /reference/ }
description: How a reader of the Digital Trust Protocol gets from many statements to one answer. Degrees, whom to follow, evidence, accounts and keys, and limits.
lead: From many statements to one answer. This is how Attention does it today.
---

<p class="draft">Everything on the other reference pages is about the format, and is hard to change. This page is about reading, and is easy to change. Another app may choose other limits and still <a href="/reference/examples/">read the same statements</a>.</p>

{% rule "D-14", "D-41", "D-42" %}

## Degree

You are degree 0. The search opens one degree after the other:

- **Degree 1** is what you say yourself.
- **Degree 2** is what the people you trust say.
- **Degree 3** is what the people they trust say, and so on.

It stops at the first degree where somebody has trust or distrust about the subject. Neutral does not stop it. When nobody answers, the result is unknown and the degree is 0.

{% endrule %}

## One degree, step by step [#one-degree]

{% rule %}

### The order

1. Keep only the people [whose word counts](#follow).
2. Read their bindings, and find the keys of the accounts in this degree.
3. Add the people who are reached through those accounts, and read their bindings too.
4. Collect the statements about the subject.
5. Stop when there is trust or distrust. Otherwise open the next degree.

Finding the key of an account is not a step. Its key speaks in the same degree as the account.

{% endrule %}

{% rule "D-11", "D-44" %}

### Whom to follow [#follow]

You are always followed. Somebody else is followed when both are true:

- of the statements that led to them, at least 75% are trust. Only trust and distrust are counted;
- at least one of those trust statements has `delegate` = `1`.

Somebody who passes the first and not the second is *heard*: their own ratings count, and nothing else they say.

{% endrule %}

{% rule "D-32", "D-39" %}

### One author, one voice

For one author and one subject, only one statement is used: the most specific purpose, and then the newest. Between a statement about an account and one about its key, [the same rule](/reference/37910/#current) decides.

A key never counts as evidence about itself.

{% endrule %}

## The answer [#answer]

| Share of trust | Attention says |
| --- | --- |
| 75% or more | Trusted |
| Between 25% and 75% | People disagree |
| 25% or less | Distrusted |
| No trust and no distrust | Unknown |

Both limits are settings. For ratings, the answer is the average of the scores at the nearest degree. Only ratings with exactly the purpose asked for are used.

{% rule "D-43" %}

### Unknown

Show unknown as unknown. A missing answer from a relay, or an empty network, is neither trust nor distrust.

{% endrule %}

## Accounts and keys [#accounts]

{% rule "D-34", "D-35" %}

### Finding the key

[Which key an account has](/reference/37911/#which-key) is decided for each account on its own. That one key wins one account does not change the count for another.

An account whose key is not known yet waits. When a later degree names its key, it joins that degree.

An account without a key can be trusted and distrusted. It cannot give advice, and the search ends there.

{% endrule %}

## Limits [#limits]

{% rule "D-44" %}

### Depth and size

A search MUST be bounded in depth and in how many people it follows. Attention searches four degrees unless the user changes it, and never more than seven.

Keep where an answer came from, so the user can see who said what. Never present the result as an objective score.

{% endrule %}

## When your circle disagrees with you [#warnings]

Your own statement is the nearest answer, so you would be the last to hear that others have changed their mind. Attention compares your statement with those of the people you trust directly, and warns when at least two of them have said the opposite after you did, and more of them are against you than with you. It never changes your statement. This is a feature of the app and not part of the protocol.

## Run it yourself

The networks on [How it works](/how-it-works/) use this search, in fewer than 200 lines: [walk.js]({{ site.repo }}/blob/main/lib/walk.js). It gives the right answer to all 17 situations in the [example claims]({{ site.docs }}dtp-examples.md) of the protocol.

<p class="sources">Sources: <a href="{{ site.docs }}ResolverRules.md">ResolverRules.md</a>, <a href="{{ site.docs }}binding-resolution.md">binding-resolution.md</a>, <a href="{{ site.docs }}trust-warnings.md">trust-warnings.md</a></p>
