/** The examples on the site say what the pages say about them. */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { check } from '../lib/dtp.js'
import { examples } from '../lib/examples.js'

for (const { id, event, valid, receivedAt } of examples) {
  test(`${id} is ${valid ? 'valid' : 'invalid'}`, () => {
    const result = check(event, { now: receivedAt })
    const wrong = result.rules.filter((r) => r.ok === false)
    assert.equal(result.valid, valid, JSON.stringify(wrong))
    if (!valid) assert.equal(wrong.length, 1, `one reason: ${JSON.stringify(wrong)}`)
  })
}
