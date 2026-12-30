/**
 * Every decision with its reason. The reference pages print `short` in the
 * margin, /decisions/ prints the rest.
 *
 * A number is a public address (/decisions/#d-12). Never change or reuse one.
 * New decisions take the next free number, in whatever group they belong.
 *
 * Only write down a reason that is recorded in the source documents or their
 * history, and name the source. Text may use inline Markdown.
 *
 * src: ['<document in the BrowserExtension repository>', '<heading id>', '<name>']
 *      or ['commit', '<hash>', '<name>']
 */
const Q = 'protocol-open-questions.md'
const NIP = { 9: 'NIP-37909.md', 10: 'NIP-37910.md', 11: 'NIP-37911.md', 14: 'NIP-37914.md' }
const REVIEW = 'Issues/nip32009.md'

const groups = [
  { id: 'kinds', title: 'Four kinds of statement' },
  { id: 'values', title: 'The values' },
  { id: 'address', title: 'The address, d' },
  { id: 'names', title: 'Naming people and things' },
  { id: 'open', title: 'An open format' },
  { id: 'time', title: 'Time' },
  { id: 'person', title: 'Person, account, and key' },
  { id: 'context', title: 'Purpose' },
  { id: 'network', title: 'Reaching an answer' },
]

const list = [
  // ─── Four kinds ───────────────────────────────────────────────
  {
    id: 'D-01', group: 'kinds', title: 'Each kind answers one question',
    decision: 'Is this key worth my trust? Is this account worth my trust? Is this post worth my time? Each question has its own kind. The fourth kind asks no question. It joins an account to a key.',
    why: 'Mixing the questions produces likes that pretend to be trust, or trust that pretends to score a post.',
    refused: [['One kind for everything', 'The first draft (2026-07) had one kind for keys, accounts, posts, web pages, and files, with a tag that told them apart. It was split into separate kinds on 2026-10-13.']],
    short: 'Mixing the questions produces likes that pretend to be trust, or trust that pretends to score a post.',
    src: [['wot-questions.md', 'asking-the-right-questions', 'Asking the right questions'], ['commit', '9bfd814', 'The split into kinds']],
  },
  {
    id: 'D-02', group: 'kinds', title: 'A rating never affects trust',
    decision: 'Trust decides whose judgement counts for you. A rating is what those people say about a post or a product. A rating never makes its author, or anybody else, trusted.',
    why: [
      'Trust is worked out first, because it finds the people whose word counts. Ratings are then read from those people only. Without that order, a rating is a crowd score like any other.',
      'A named purpose can open a door, or widen whose judgement you read. A four-star review must never do either.',
      'Trust in an author covers everything they publish. Ratings handle the exceptions, such as a bad post from a good person.',
    ],
    refused: [
      ['Use likes as ratings', 'A public like has no dislike, it is not filtered by your own network, and it does not answer whether something is worth your time.'],
      ['A finer scale on trust itself', 'Many uses need a graded score without saying “follow this person”. Two kinds keep both simple, and they can be combined.'],
    ],
    short: 'Trust finds the people whose word counts. Ratings are then read from those people only. A four-star review must never open a door.',
    src: [['principles.md', '2-trust-people-rate-content', 'Principle 2'], ['wot-questions.md', 'hard-vs-soft', 'Hard vs soft'], ['trust-rules-plan.md', 'decisions', 'Trust rules, decision 1'], [NIP[14], 'motivation', 'NIP-37914, Motivation']],
  },
  {
    id: 'D-03', group: 'kinds', title: 'A key and an account are separate kinds',
    decision: 'Trust in a key is kind `37909`. Trust in an account on a platform is kind `37910`.',
    why: [
      'They need different tags. A key is one `p` and is valid everywhere. An account is one `i` and means nothing without its platform, `s`. The rule is: the same tags with another value stay one kind, and another set of required tags is a new kind.',
      'Both facts must be kept. You can trust a key and say something else about one account of the same person. An event with one subject would lose one of the two.',
      'Relays filter by kind. An app that only knows keys never has to read an event about an account.',
    ],
    refused: [['One kind with either `p` or `i`', 'One replaceable event with a single subject drops one of the two facts, and deleting one could not bring the other back.']],
    short: 'The required tags differ: a key is valid everywhere, an account means nothing without its platform. And both facts must be kept, because you can say one thing about a key and another about one of its accounts.',
    src: [[NIP[9], 'why-a-separate-kind', 'NIP-37909, Why a separate kind'], [NIP[10], 'why-a-separate-kind', 'NIP-37910, Why a separate kind']],
  },
  {
    id: 'D-04', group: 'kinds', title: 'Joining an account to a key is a statement of its own',
    decision: 'Kind `37911` says which key an account has. It carries no trust, no purpose, and no labels, and it is not a step in the network.',
    why: [
      'Somebody who trusted an account did not say which key it has. The reader finds that out separately, with their own evidence, and uses the same answer for every author.',
      'A claim about identity is one more question, so it deserves an event of its own.',
    ],
    refused: [
      ['A key as a hint inside a trust statement', 'Drafts from 2026-08 placed an `npub` or a link to a proof next to the subject. A hint proves nothing, and an `npub` is meant for people to read, not for events.'],
      ['More detail on the binding, such as how sure the author is', 'That belongs on a kind of its own.'],
    ],
    short: 'Whoever trusts an account has not said which key it has. That is one more question, so it has an event of its own.',
    src: [[NIP[11], 'how-it-is-used', 'NIP-37911, How it is used'], [NIP[11], 'pubkey-p', 'NIP-37911, Pubkey'], [REVIEW, '5-it-reuses-tag-positions-and-letters-that-other-nips-already-own', 'Review of the first draft, point 5']],
  },
  {
    id: 'D-05', group: 'kinds', title: 'Statements are addressable events',
    decision: 'All four kinds lie between `30000` and `39999`. In Nostr such an event has an address: its kind, its author, and its `d` tag. A newer event at the same address replaces the older one.',
    why: 'Only the newest statement about a subject counts, so there is one current statement for each author, subject, and purpose. Replacement is then exact, and easy to reason about.',
    short: 'Only the newest statement about a subject counts. An addressable event gives exactly that: one current statement for each author, subject, and purpose.',
    src: [['nostr-protocol.md', 'attention-nostr-protocol', 'New kinds'], [Q, 'settled-and-not-reopened-here', 'Settled questions'], [REVIEW, 'whats-solid-keep-it', 'Review of the first draft, What is solid']],
  },
  {
    id: 'D-06', group: 'kinds', title: 'One subject in each event',
    decision: 'A statement is about exactly one key, account, post, page, or product.',
    why: 'Separate slots are easier to reason about than a batch. More events is an acceptable price for exact replacement, cancelling, indexing, and synchronising.',
    refused: [['A list of subjects in one event', 'An older draft, on the number `32010`, listed many subjects in one event. That use was dropped.']],
    short: 'Separate slots are easier to reason about than a batch. More events is an acceptable price for exact replacement and cancelling. An older draft with many subjects in one event was dropped.',
    src: [['commit', '21e9de4', 'First draft, Implementation rationale'], [NIP[14], 'implementation-rationale', 'NIP-37914, Implementation rationale'], [NIP[10], 'status', 'NIP-37910, Status']],
  },
  {
    id: 'D-07', group: 'kinds', title: 'The numbers are 37909 to 37999', date: '2026-12-29',
    decision: 'The four kinds are `37909`, `37910`, `37911`, and `37914`. New kinds take the next free number up to `37999`.',
    why: [
      'A scan of public relays on 2026-12-28 found more than 1,500 kinds in use between `30000` and `39999`, two other apps on `32010`, and nothing from `37903` to `37999`. The new range is free and has room for more.',
      'The last two digits of the old numbers stayed the same.',
    ],
    refused: [['Keep `32009`, `32010`, `32011`, and `32014`', 'Two other apps already used `32010`.']],
    cost: 'A range cannot be reserved, and nothing stops somebody else from taking a number. Statements with the old numbers are not read any more.',
    short: 'A scan of public relays found two other apps on the old number `32010`, and nothing from `37903` to `37999`. There is room for more kinds, and the last two digits stayed the same.',
    src: [[Q, 'c-next', 'Open questions, C.3'], ['commit', '0847b44', 'The change of numbers']],
  },
  {
    id: 'D-08', group: 'kinds', title: 'The kind number is the version', date: '2026-12-28',
    decision: 'There is no version field. A change that an earlier reader would misunderstand gets a new kind number.',
    why: 'Readers ignore what they do not know, so harmless additions need no version. Everything else would be misread by old apps, and a new number keeps it away from them.',
    short: 'Harmless additions are ignored by old readers. A change they would misunderstand gets a new number, so they never see it. No version field is needed.',
    src: [[Q, '5-room-to-grow', 'Open questions, 5'], [NIP[9], 'open-statement', 'NIP-37909, Open statement']],
  },

  // ─── Values ───────────────────────────────────────────────────
  {
    id: 'D-09', group: 'values', title: 'Trust has three values, and empty',
    decision: '`1` is trust, `0` is neutral, `-1` is distrust, and empty takes the statement back.',
    why: 'The value is small on purpose. It decides where the network leads, and nothing should blur that. Labels, evidence, confidence, and scores belong beside it or in other events, and must not change what the step means.',
    refused: [['A graded trust value', 'Grades live on a kind of their own, [the rating](#d-02).']],
    short: 'The value is small on purpose. It decides where the network leads. Labels, evidence, and grades belong beside it, and must not change what the step means.',
    src: [['commit', '21e9de4', 'First draft, Implementation rationale'], ['trust-rules-plan.md', 'decisions', 'Trust rules, decision 1']],
  },
  {
    id: 'D-10', group: 'values', title: 'Zero is an opinion. Empty is none',
    decision: 'On trust, `0` is neutral and empty takes the statement back. On a rating, `0` means “worth no time” and empty takes the rating back.',
    why: [
      'Neutral does work that silence cannot. It overrides a wider statement: trust in general, but neutral for one purpose. A statement that is taken back leaves the slot open, and the wider statement counts again.',
      'On a rating, `0` is a point on the scale from 0 to 100. An empty value keeps that scale purely numeric.',
    ],
    refused: [['Zero as “cancel”', 'The first draft did this on trust. It left no way to be neutral.']],
    short: 'Neutral does what silence cannot: it overrides a wider statement for one purpose. Taking back leaves the slot open. The first draft used `0` for cancel, which left no way to be neutral.',
    src: [[NIP[9], 'context', 'NIP-37909, Context'], [NIP[14], 'implementation-rationale', 'NIP-37914, Implementation rationale'], [REVIEW, 'whats-solid-keep-it', 'Review of the first draft, What is solid'], ['commit', '21e9de4', 'First draft']],
  },
  {
    id: 'D-11', group: 'values', title: 'Trusting a person and trusting whom they trust are two things',
    decision: 'Trust means that somebody’s judgement counts for you. It reaches the people they trust only when the statement also says `delegate` = `1`.',
    why: [
      '“I trust Ben to judge this” and “I trust Ben to choose others who judge this” are different statements. Only the second one can safely be passed from person to person.',
      'If an app forgets the tag, trust reaches too few people. The other way round it would reach too many.',
    ],
    refused: [['Every trust statement spreads', 'The first draft let any positive trust be a step in the network and never said what that meant. A review named it the biggest problem of the draft.']],
    cost: 'Apps must set the tag on purpose. An app that forgets it makes trust that stops at the first person.',
    short: '“I trust Ben to judge this” and “I trust Ben to choose others who judge this” are two statements. Only the second can safely be passed on. If an app forgets the tag, trust reaches too few people and not too many.',
    src: [[Q, '8-trust-that-spreads', 'Open questions, 8'], [REVIEW, '1-the-spec-never-says-what-v1-means-and-the-product-contradicts-the-spec-on-identity', 'Review of the first draft, point 1']],
  },
  {
    id: 'D-12', group: 'values', title: 'A rating is a number from 0 to 100, with one fixed scale',
    decision: 'There is no tag for the scale. Whole stars are steps of twenty: `20`, `40`, `60`, `80`, `100`. Up to six decimals are allowed.',
    why: [
      'Steps of twenty fit five stars exactly. Decimals leave room for finer values and averages.',
      'A score has one way to be written, so `80` is valid and `080` is not.',
    ],
    short: 'Steps of twenty fit five stars exactly, and decimals leave room for averages. A score has one way to be written, so `080` is invalid.',
    src: [[NIP[14], 'score-score', 'NIP-37914, Score'], [NIP[14], 'implementation-rationale', 'NIP-37914, Implementation rationale'], ['dtp-examples.md', 'claims', 'Example claims']],
  },
  {
    id: 'D-13', group: 'values', title: 'A binding says “this key”, “no key”, or nothing', date: '2026-12-28',
    decision: 'On kind `37911`, `1` names a key, `0` says that the account has none, and empty takes the statement back. `-1` is reserved.',
    why: [
      '“No key” and “I say nothing any more” are different. Somebody who never named a key has nothing to take back, and still needs a way to refuse the key that others name. That is `0`.',
      '`-1` is kept for an author who does not know the right key, but knows that this one is wrong. Whoever knows the right one says so with `1`, so the two never need the same slot at once.',
    ],
    refused: [['An empty `p` tag for “no key”', 'It was used until 2026-12-28. Many relays refuse an event whose `p` is not 64 hex characters.']],
    short: 'Somebody who never named a key has nothing to take back, and still needs a way to refuse the key that others name. Before, an empty `p` meant “no key”, but many relays refuse such an event.',
    src: [[NIP[11], 'value-v', 'NIP-37911, Value'], ['commit', '5a37d37', 'v decides']],
  },
  {
    id: 'D-14', group: 'values', title: 'Statements are input. Scores are output',
    decision: 'A statement is what one person says. It is never presented as an objective score, and the protocol has no global score.',
    why: [
      'Trust is personal. Two people can get different answers about the same account, and both are right.',
      'Check marks, follower counts, and algorithms can be bought or gamed, they give everyone the same answer, and the platform decides.',
      'Nostr already has a place for calculated scores: [NIP-85](https://github.com/nostr-protocol/nips/blob/master/85.md).',
    ],
    short: 'Trust is personal. Two people can get different answers about the same account, and both are right. Calculated scores already have a place in Nostr, NIP-85.',
    src: [['principles.md', '1-trust-is-personal', 'Principle 1'], ['principles.md', 'the-problem', 'The problem'], [REVIEW, 'whats-solid-keep-it', 'Review of the first draft, What is solid']],
  },

  // ─── Address ──────────────────────────────────────────────────
  {
    id: 'D-15', group: 'address', title: 'Only what identifies the slot goes into `d`',
    decision: 'The subject, its scope, and the purpose are hashed. The value, `delegate`, labels, dates, and the note are not.',
    why: 'You can then change your mind, add a label, or correct the note, and it is still the same statement. Otherwise every change would leave the old one standing beside the new one.',
    short: 'Changing the value, a label, or the note must replace the same statement. If they were part of `d`, every change would leave the old one standing beside the new one.',
    src: [[NIP[14], 'implementation-rationale', 'NIP-37914, Implementation rationale'], [NIP[9], 'building-d', 'NIP-37909, Building d']],
  },
  {
    id: 'D-16', group: 'address', title: 'Every reader calculates `d` again',
    decision: 'A reader builds `d` from the tags. When it does not match, the event is invalid.',
    why: 'An address can then never claim one slot while the tags describe another. It also proves which tag is the subject when an event carries more than one.',
    short: 'An address can then never claim one slot while the tags describe another. It also proves which tag is the subject when there is more than one.',
    src: [[REVIEW, 'whats-solid-keep-it', 'Review of the first draft, What is solid'], [NIP[9], 'open-statement', 'NIP-37909, Open statement']],
  },
  {
    id: 'D-17', group: 'address', title: 'Fields are joined by a colon, and an empty field is still there', date: '2026-12-28',
    decision: 'The text is the fields joined by `:`. An omitted purpose is an empty field, so the text then ends with `:`.',
    why: 'A fixed number of colons marks an empty scope or purpose, so leaving one out cannot be confused with another statement.',
    refused: [
      ['Join with a line break, and forbid line breaks in every field', 'It would remove the last overlap (see the price), but every address would change and all earlier statements become invalid.'],
      ['Hash a JSON list', 'It was proposed in a review for the same reason. The colon was kept.'],
      ['`subject|purpose` as plain text', 'That was the form in the first draft of the rating. It is ruled out: `d` is always a hash.'],
    ],
    cost: 'Fields can contain colons themselves. In rare cases two different subjects and purposes join to the same text, for example with web addresses. It can only replace the author’s own statement, and that is accepted.',
    short: 'A fixed number of colons marks an empty field. A line break was considered, because fields can contain colons themselves. The overlap is rare and can only replace the author’s own statement, so the colon stayed.',
    src: [[Q, '1-two-different-things-can-get-the-same-address', 'Open questions, 1'], [REVIEW, '4-the-d-material-is-ambiguous-and-has-no-test-vectors', 'Review of the first draft, point 4'], [NIP[14], 'building-d-always-sha-256', 'NIP-37914, Building d']],
  },
  {
    id: 'D-18', group: 'address', title: 'The key is left out of the address of a binding',
    decision: 'On kind `37911`, `d` is built from the account and its platform only. Naming another key, saying “no key”, and taking it back all replace the same statement.',
    why: 'An account has one key or none, and a key can have many accounts. The slot follows that rule. One author can then never have two keys standing for one account.',
    short: 'An account has one key or none. With the key left out of `d`, naming another key replaces the first, and one author can never have two keys standing for one account.',
    src: [[NIP[11], 'abstract', 'NIP-37911, Abstract'], [NIP[11], 'building-d', 'NIP-37911, Building d']],
  },

  // ─── Names ────────────────────────────────────────────────────
  {
    id: 'D-19', group: 'names', title: 'An account always names one platform',
    decision: 'An account needs exactly one `s` tag. `*` is not allowed, and two platforms are two events. Trust in a key has no platform.',
    why: 'The id alone is not an identity: it could belong to anybody on any platform. A key is already the same everywhere.',
    refused: [['An optional platform, or several at once', 'Drafts allowed both. One author could then have three live statements about the same account: with no platform, with `x.com`, and with `twitter.com,x.com`.']],
    short: 'The id alone could belong to anybody on any platform. When the platform was optional, one author could have three live statements about the same account. A key is the same everywhere, so it needs none.',
    src: [[NIP[10], 'avatar-i-and-scope-s', 'NIP-37910, Avatar and scope'], ['dtp-examples.md', 'claims', 'Example claims'], [REVIEW, '3-s-is-half-part-of-the-subject-and-half-a-search-tag', 'Review of the first draft, point 3']],
  },
  {
    id: 'D-20', group: 'names', title: 'Use the permanent id, never the handle',
    decision: 'An account is `user:id:` and the permanent id that the platform gives it, written as the platform writes it.',
    why: 'A handle can move to another person. Your trust would move with it.',
    short: 'A handle can move to another person, and your trust would move with it.',
    src: [[NIP[10], 'avatar-i-and-scope-s', 'NIP-37910, Avatar and scope'], [Q, '4-accounts-on-other-platforms', 'Open questions, 4']],
  },
  {
    id: 'D-21', group: 'names', title: 'An id can be any text. The platform decides how it is read', date: '2026-12-28',
    decision: 'A reader that does not know the platform still sees a valid statement, and does not guess what the id means.',
    why: 'Platforms write ids in different ways. A YouTube channel id has letters, and upper and lower case matter.',
    refused: [['Digits only', 'It fits X, and it rejected every YouTube channel.']],
    short: 'Platforms write ids in different ways. “Digits only” fits X, and it rejected every YouTube channel.',
    src: [[Q, '4-accounts-on-other-platforms', 'Open questions, 4']],
  },
  {
    id: 'D-22', group: 'names', title: 'The name of a platform is chosen once',
    decision: 'The value of `s` stays the same, even when the platform moves to another web address. `x.com` stays `x.com`.',
    why: 'Platforms do change address, as Twitter did. The name is part of `d`, so a new name would be a new statement and the old one would be left behind.',
    short: 'Platforms do change address, as Twitter did. The name is part of `d`, so a new name would leave the old statements behind.',
    src: [[Q, '4-accounts-on-other-platforms', 'Open questions, 4']],
  },
  {
    id: 'D-23', group: 'names', title: 'Use the Nostr name when there is one', date: '2026-12-28',
    decision: 'A web page is `https://…` and a book is `isbn:…`, as in [NIP-73](https://github.com/nostr-protocol/nips/blob/master/73.md). DTP has names of its own only for accounts, posts, and file hashes.',
    why: 'Otherwise two apps talk about the same page under two names and never see each other’s ratings. The three exceptions have no name in NIP-73.',
    refused: [['A form of its own for a page', 'DTP used `web:https://…` before.']],
    short: 'Two apps that name the same page in two ways never see each other’s ratings. DTP’s own form for a page, `web:https://…`, was dropped. Accounts, posts, and file hashes have no name in NIP-73.',
    src: [[Q, '3-how-things-are-named', 'Open questions, 3'], [NIP[14], 'subject-tags-hints-k-and-s', 'NIP-37914, Subject tags']],
  },
  {
    id: 'D-24', group: 'names', title: 'The protocol does not settle how content is named',
    decision: 'A file hash, an id from a platform, and a web address can all be the subject of a rating.',
    why: 'Each has a weakness. Any change gives a new hash, an id depends on its platform, and one article can have several addresses. How to name content will be standardised through use, and DTP should not try to settle it in advance.',
    short: 'Any change gives a new hash, an id depends on its platform, and one article can have several addresses. Use will show which name fits where.',
    src: [['principles.md', '4-name-content-as-exactly-as-you-can', 'Principle 4']],
  },

  // ─── Open format ──────────────────────────────────────────────
  {
    id: 'D-25', group: 'open', title: 'What a reader does not know, it ignores', date: '2026-12-28',
    decision: 'A statement is valid when the required tags are present and correct. An unknown tag, an extra value on a known tag, or a label that cannot be read never makes it invalid.',
    why: 'A published statement is signed by its author, and only the author can replace it. If readers rejected what they do not know, nothing could ever be added: older apps would drop the whole statement.',
    refused: [['Reject an extra value, or a tag that belongs to another kind', 'Drafts and code did this until the decision. One extra value on a known tag was enough to lose the statement.']],
    short: 'If readers rejected what they do not know, nothing could ever be added. Until this decision, one extra value on a known tag was enough to lose the whole statement.',
    src: [[Q, 'open-protocol-questions', 'Open questions, The main rule'], [Q, '5-room-to-grow', 'Open questions, 5'], [NIP[9], 'open-statement', 'NIP-37909, Open statement']],
  },
  {
    id: 'D-26', group: 'open', title: 'A tag that decides the meaning occurs once',
    decision: '`d`, `v`, `score`, `c`, `s`, `delegate`, `x`, and `y` occur at most once, and so does `p` on a binding that names a key. The open rule does not cover a second one.',
    why: 'Two values would leave open which one counts. On a binding, `d` does not cover the key, so nothing would prove which one is meant.',
    short: 'Two values would leave open which one counts.',
    src: [[NIP[9], 'open-statement', 'NIP-37909, Open statement'], [NIP[11], 'pubkey-p', 'NIP-37911, Pubkey']],
  },
  {
    id: 'D-27', group: 'open', title: 'The short tag names `l`, `x`, and `y` were kept', date: '2026-12-28',
    decision: '`l` is a label, `x` is “active from”, and `y` is “active until”. Elsewhere in Nostr, `l` carries the name of a vocabulary and `x` is the hash of a file.',
    why: 'The kind number defines what the tags mean, and an app only reads the kinds it knows. Only the tags of the base protocol, such as `d`, are fixed. One letter also lets a relay search by label.',
    refused: [['Nostr’s own `expiration` tag', 'Relays delete those events.']],
    cost: 'Relays index tags of one letter, so a search elsewhere can return these statements with the wrong meaning.',
    short: 'The kind number defines what a tag means. Nostr’s own `expiration` tag was refused because relays delete those events.',
    src: [[Q, '6-borrowed-tag-names', 'Open questions, 6']],
  },
  {
    id: 'D-28', group: 'open', title: 'A statement may record what its author was looking at', date: '2026-12-28',
    decision: 'Trust in a key may name the account the author was looking at. A rating of a post may name the account that wrote it. Both are optional, and neither changes what the statement means.',
    why: [
      'It cannot be added later to statements that are already published.',
      'If a person changes key, nobody can otherwise see that the old trust was about the same account. And “how do people I trust rate this author’s posts?” cannot be answered from ratings that do not name the author.',
    ],
    refused: [['New tags named `seen` and `author`', 'The ordinary `i` and `s` are used, because the kind defines what they mean and a relay can search them.']],
    cost: 'On trust in a key it is a public hint that the key and the account belong together, even if the owner has not said so.',
    short: 'It cannot be added later. Beside a key, it shows whom the trust was about if the person changes key. Beside a post, it tells who wrote it, so an author’s ratings can be found.',
    src: [[Q, '2-the-statement-does-not-record-what-the-person-saw', 'Open questions, 2']],
  },
  {
    id: 'D-29', group: 'open', title: 'Labels and notes are for people',
    decision: 'Labels say why. The note is free text. Neither is part of `d`, neither is a step in the network, and a statement without them is complete.',
    why: 'They are the reason for one statement, and changing them must replace that statement. A label is a shortcut for a person, not a second protocol.',
    short: 'They say why, to a person. A label is a shortcut, not a second protocol, so a statement without one is complete.',
    src: [['wot-questions.md', 'labels-are-shortcuts-not-a-second-protocol', 'Labels are shortcuts'], [NIP[14], 'labels-l', 'NIP-37914, Labels']],
  },

  // ─── Time ─────────────────────────────────────────────────────
  {
    id: 'D-30', group: 'time', title: 'The newest statement counts, and an old one never returns',
    decision: 'A later statement in the same slot replaces the one before it. Taking a statement back, or letting it end, does not bring the older one back.',
    why: 'A mistake must not follow someone forever, so a new statement replaces the old one.',
    short: 'A mistake must not follow someone forever, so a new statement replaces the old one, for good.',
    src: [['principles.md', 'how-trust-is-earned', 'How trust is earned'], [NIP[9], 'replacement', 'NIP-37909, Replacement'], [NIP[9], 'forward-only', 'NIP-37909, Forward only']],
  },
  {
    id: 'D-31', group: 'time', title: 'A statement from the future is refused',
    decision: 'A reader does not accept an event dated more than 600 seconds ahead of its own clock. It may be accepted later, when its date has come near.',
    why: 'The later date wins the slot, so an event dated far ahead would lock it. A date in the past is only the author’s word and cannot be checked.',
    short: 'The later date wins the slot, so an event dated far ahead would lock it.',
    src: [[NIP[9], 'dates', 'NIP-37909, Dates']],
  },

  // ─── Person ───────────────────────────────────────────────────
  {
    id: 'D-32', group: 'person', title: 'An account and its key are one person', date: '2026-12-26',
    decision: 'When one author has a statement about an account and one about its key, one of the two is used: the most specific purpose first, then the newest, and in the same second the one about the key. The author counts once.',
    why: [
      'The latest thing somebody said is what they mean, whatever its value. A later “neutral” about the key overrides an older trust of the account.',
      'The key wins a tie so that every reader gets the same answer.',
    ],
    refused: [
      ['The statement about the account always wins', 'That was the rule before. An old statement about an account could then stand in the way of a newer one about the person.'],
      ['Add both together', 'One author would count twice.'],
      ['Ask whether trust is for the person or only for this account', 'Two trusts for one person confuse people.'],
    ],
    cost: 'The join is the reader’s own. A wrong binding applies a judgement to the wrong account, until the reader corrects it.',
    short: 'The latest thing somebody said is what they mean. Before, the statement about the account always won. Adding both was refused, because one author would count twice.',
    src: [['trust-rules-plan.md', 'decisions', 'Trust rules, decisions 3 and 8'], [NIP[10], 'the-current-statement', 'NIP-37910, The current statement'], ['binding-design.md', 'rejected', 'Binding design, Rejected']],
  },
  {
    id: 'D-33', group: 'person', title: 'Trust is written about the key, and stays with it',
    decision: 'When a person has a key, trust is a statement about the key. It covers every account of that key. When the person changes key, the trust does not move.',
    why: [
      'An account and its key are one person with one trust, so one click is one statement.',
      'Moving it automatically would make people’s keys sign something they never decided, and one stolen key could move a whole network.',
    ],
    refused: [
      ['Update other people’s statements when a key changes', 'Their key would sign something they never decided.'],
      ['Pause trust when a key changes', 'It puts a fixed rule where your network should judge.'],
      ['Publish a second statement automatically', 'One click is one statement.'],
    ],
    cost: 'Whoever changes key starts again with the people who trusted the old one.',
    short: 'Moving trust automatically would make people’s keys sign something they never decided, and one stolen key could move a whole network. The price: whoever changes key starts again.',
    src: [[Q, 'settled-and-not-reopened-here', 'Settled questions'], ['trust-warnings.md', 'rejected', 'Trust warnings, Rejected'], ['binding-design.md', 'rejected', 'Binding design, Rejected'], ['binding-design.md', 'open-questions', 'Binding design, question 3']],
  },
  {
    id: 'D-34', group: 'person', title: 'A key in a profile is not proof',
    decision: 'An account and a key are confirmed when both sides say so: the profile names the key, and the key has signed a binding to the account. A key that only the profile names is not followed unless the reader chooses it.',
    why: 'Each side alone is easy to abuse. Anyone can write somebody else’s key in a profile, and any key can claim any account. Together they show that whoever controls the account and whoever controls the key agree.',
    refused: [['Treat a key in the profile as proof', 'A fake account puts a respected person’s key in its profile.']],
    short: 'Each side alone is easy to abuse. Anyone can write somebody else’s key in a profile, and any key can claim any account.',
    src: [['binding-design.md', 'why-both-sides', 'Binding design, Why both sides'], ['binding-design.md', 'rejected', 'Binding design, Rejected']],
  },
  {
    id: 'D-35', group: 'person', title: 'The nearest people decide which key an account has',
    decision: 'Claims are counted at the first distance where there is one. The key with the most claims wins, and a tie names no key. Your own claim is nearest of all, and it overrules a confirmed pair when it is newer than the key’s own claim.',
    why: 'The closer a person is to you, the more their opinion counts. The app cannot know the right answer, so your network decides, even when it is wrong, and you can correct it.',
    short: 'The closer a person is to you, the more their opinion counts. The app cannot know the right answer, so your network decides, and you can overrule it.',
    src: [['binding-design.md', 'how-strong-a-binding-is', 'Binding design, How strong a binding is'], ['trust-rules-plan.md', 'decisions', 'Trust rules, decision 4'], ['binding-resolution.md', 'the-askers-own-statement', 'Binding resolution, The asker’s own statement']],
  },
  {
    id: 'D-36', group: 'person', title: 'A binding covers every purpose',
    decision: 'Kind `37911` has no `c` tag.',
    why: 'A purpose names a duty, and belonging together is not a duty. The same pair holds whatever you ask about.',
    short: 'A purpose names a duty, and belonging together is not a duty.',
    src: [['context.md', 'context', 'Context'], ['wot-bindings.md', 'context', 'WoT bindings, Context']],
  },

  // ─── Context ──────────────────────────────────────────────────
  {
    id: 'D-37', group: 'context', title: 'Trust is for a purpose',
    decision: 'The `c` tag says what the trust is about. Leave it out only for “I trust this person in everything”.',
    why: 'Trust means to let somebody else judge, or not to. What it is about, such as money, software, or information, belongs in the purpose. An app about money would otherwise read a click on X as trust in that area too.',
    short: 'Without a purpose, an app about money would read a click on X as trust in that area too.',
    src: [[Q, '7-what-plain-trust-means-to-other-apps', 'Open questions, 7']],
  },
  {
    id: 'D-38', group: 'context', title: 'A purpose is one verb, then nouns, from wide to narrow',
    decision: '`verb:realm:object:part`, for example `rate:information`. A reader looks for the exact purpose, then for each shorter one, then for the statement without a purpose. It never moves sideways.',
    why: 'The first word is the widest form of a duty, so a shorter path always covers a longer one, and trust to `rate` never becomes trust to `access`.',
    refused: [['A second verb, such as `grant:access:door`', '`grant` would put doors, licences, and spending into one inheritance.']],
    cost: 'A wider right that is not a shorter path needs a statement of its own. A truck licence includes cars, and the path cannot say so.',
    short: 'A shorter path always covers a longer one, and trust to `rate` never becomes trust to `access`. A second verb was refused: `grant` would put doors, licences, and spending into one inheritance.',
    src: [['context.md', 'scheme', 'Context, Scheme'], ['context.md', 'what-the-path-cannot-say', 'Context, What the path cannot say']],
  },
  {
    id: 'D-39', group: 'context', title: 'The most specific purpose wins',
    decision: 'Of one author’s statements about one subject, the one with the longest matching purpose is used, both for the answer and for the way through the network.',
    why: 'Trusting a person in general and distrusting them to drive a car are two statements. The second answers only the question about driving.',
    short: 'Trusting a person in general and distrusting them to drive a car are two statements. The second answers only the question about driving.',
    src: [['trust-rules-plan.md', 'decisions', 'Trust rules, decision 6']],
  },
  {
    id: 'D-40', group: 'context', title: 'A rating answers only for its own purpose',
    decision: 'A reader asks for a rating with exactly one purpose and never falls back to a wider one.',
    why: 'A rating as a product must not stand in for a rating of the post.',
    short: 'A rating as a product must not stand in for a rating of the post.',
    src: [[NIP[14], 'context-c', 'NIP-37914, Context']],
  },

  // ─── Network ──────────────────────────────────────────────────
  {
    id: 'D-41', group: 'network', title: 'The nearest people answer first',
    decision: 'The search stops at the first distance where somebody has trust or distrust about the subject. People further away are not asked.',
    why: 'Trust is personal: when you meet a stranger, the people nearest to you answer first. Opinions from far away do not dilute those from close by.',
    cost: 'Your own statement is the nearest answer, so you would be the last to hear that others have changed their mind. Attention therefore shows a warning when people you trust directly come to disagree with you.',
    short: 'When you meet a stranger, the people nearest to you answer first. Opinions from far away do not dilute those from close by.',
    src: [['principles.md', '1-trust-is-personal', 'Principle 1'], ['wot-questions.md', 'one-scroll-indicator', 'One scroll indicator'], ['trust-warnings.md', 'why-it-is-needed', 'Trust warnings, Why it is needed']],
  },
  {
    id: 'D-42', group: 'network', title: 'Your own word decides',
    decision: 'What you have said yourself stands, whatever the network says.',
    why: 'The network advises, and the people close to you can be wrong together. When they disagree with you, that is a reason to look again and not a verdict.',
    refused: [['Let enough distrust override your own statement', 'Your own word decides.']],
    short: 'The network advises. The people close to you can be wrong together, so their disagreement is a reason to look again and not a verdict.',
    src: [['trust-warnings.md', 'rejected', 'Trust warnings, Rejected'], ['trust-warnings.md', 'limits', 'Trust warnings, Limits']],
  },
  {
    id: 'D-43', group: 'network', title: 'Unknown is not bad',
    decision: 'When nobody has said anything, the answer is “unknown”. It is never shown as distrust.',
    why: 'New people and new content need time. Silence tells you something only when your network is large, and how much it tells you depends on that network.',
    short: 'New people and new content need time. How much silence tells you depends on the size of your network.',
    src: [['principles.md', '3-no-rating-is-also-information', 'Principle 3']],
  },
  {
    id: 'D-44', group: 'network', title: 'Limits belong to the reader, not to the format',
    decision: 'How much agreement is needed, how far to search, and how strict to be about keys are settings. Attention starts at 75% agreement and four steps.',
    why: 'A published statement cannot be changed by anybody but its author, but a screen, a limit, or the search can change in any release. When it is unclear how much trust something needs, it becomes a setting.',
    short: 'A published format is hard to change, a limit is not. When it is unclear how much trust something needs, it becomes a setting.',
    src: [[Q, 'open-protocol-questions', 'Open questions, Why now'], [Q, 'd-easy-to-change-later', 'Open questions, D'], ['principles.md', '6-the-protocol-is-neutral-and-your-network-is-your-responsibility', 'Principle 6']],
  },
  {
    id: 'D-45', group: 'network', title: 'Correct instead of prevent',
    decision: 'The protocol blocks nothing. People notice abuse, they distrust it, and that reaches everyone who relies on them.',
    why: 'An account can be sold, hacked, or simply change, and no rule can stop it. DTP does not make abuse impossible. It makes abuse lose its value quickly.',
    short: 'An account can be sold, hacked, or simply change, and no rule can stop it. Abuse should lose its value quickly.',
    src: [['principles.md', '7-correct-instead-of-prevent', 'Principle 7']],
  },
  {
    id: 'D-46', group: 'network', title: 'People and AI follow the same rules',
    decision: 'A key can belong to a person, an organisation, or an AI, and the protocol treats them the same. A person answers for what their AI says.',
    why: 'Time is the stake for people, but not for an AI, which can write a thousand good ratings in a minute. Its weight has to come from somebody who loses reputation when it behaves badly.',
    short: 'An AI can write a thousand good ratings in a minute. Its weight has to come from somebody who loses reputation when it behaves badly.',
    src: [['principles.md', '9-people-and-ai-follow-the-same-rules', 'Principle 9']],
  },
  {
    id: 'D-47', group: 'network', title: 'Authors say where they publish',
    decision: 'Authors publish to their own relays and list them in a kind `10002`. Readers look there when an author uses none of the reader’s relays, within limits, and never at a private address.',
    why: 'A reader only sees what is on the relays it asks. Two people without a relay in common would never see each other’s statements. A list decides where to look, and it is not trust.',
    cost: 'A relay from somebody else’s list sees the reader’s IP address and whom the reader asks about.',
    short: 'Two people without a relay in common would never see each other’s statements. The price: a relay from somebody else’s list sees your IP address and whom you ask about.',
    src: [[NIP[9], 'finding-statements', 'NIP-37909, Finding statements'], [NIP[9], 'security-considerations', 'NIP-37909, Security considerations']],
  },
]

export default { groups, list, byId: Object.fromEntries(list.map((d) => [d.id, d])) }
