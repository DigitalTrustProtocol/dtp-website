/** The example claims of the protocol, each with the right answer. */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { check } from '../lib/dtp.js'
import { ask } from '../lib/walk.js'

const file = JSON.parse(readFileSync(new URL('./fixtures/dtp-examples.json', import.meta.url)))

for (const claim of file.claims) {
  test(`${claim.valid ? 'valid' : 'invalid'}: ${claim.name}`, () => {
    const result = check(claim.event, { now: claim.receivedAt })
    assert.equal(result.valid, claim.valid, JSON.stringify(result.rules.filter((r) => !r.ok)))
    if (claim.valid) assert.deepEqual(result.reads, claim.reads)
    else assert.equal(result.rules.filter((r) => r.ok === false).length, 1, 'one reason for each invalid claim')
  })
}

for (const { name, asker, now, question, claims, answer } of file.answers) {
  test(`answer: ${name}`, () => {
    for (const events of [claims, [...claims].reverse()]) {
      assert.equal(ask({ events, asker, now, question: { ...question } }).answer, answer)
    }
  })
}
