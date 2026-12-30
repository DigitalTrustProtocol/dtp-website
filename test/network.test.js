/** What the text on /how-it-works/ says about each network is what the walk answers. */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { inWords, scenarios, start } from '../lib/network.js'

const expectAnswer = (id, changes, verdict, words) =>
  test(`${id} ${JSON.stringify(changes)} → ${verdict}`, () => {
    const state = start(scenarios[id])
    for (const [i, said] of Object.entries(changes)) state[i] = said
    const [got, why] = inWords(scenarios[id], state)
    assert.equal(got, verdict, why)
    if (words) assert.match(why, words)
  })

expectAnswer('travel', {}, 'Distrusted', /3 steps away, by Carla/)
expectAnswer('travel', { 0: 'trust' }, 'Unknown')
expectAnswer('travel', { 1: 'trust' }, 'Unknown')
expectAnswer('travel', { 1: 'distrust' }, 'Unknown')
expectAnswer('nearest', {}, 'Trusted', /2 steps away, by Ben/)
expectAnswer('nearest', { 2: 'none' }, 'Distrusted', /3 steps away, by Carla/)
expectAnswer('nearest', { 2: 'neutral' }, 'Distrusted', /Carla/)
expectAnswer('nearest', { 4: 'distrust' }, 'Distrusted', /own word/)
expectAnswer('disagree', {}, 'Trusted', /75%/)
expectAnswer('disagree', { 6: 'distrust' }, 'People disagree', /50%/)
expectAnswer('disagree', { 3: 'distrust' }, 'Trusted', /100%/)
expectAnswer('disagree', { 4: 'distrust', 5: 'distrust' }, 'Distrusted', /25%/)
expectAnswer('fakes', {}, 'Unknown')
expectAnswer('fakes', { 1: 'pass' }, 'Trusted', /Fake 3/)
expectAnswer('binding', {}, 'Distrusted', /2 steps away, by Ella/)
expectAnswer('binding', { 2: 'none' }, 'Unknown')
expectAnswer('binding', { 1: 'trust' }, 'Unknown')
expectAnswer('rating', {}, '80 of 100', /Only the rating by Ben/)
expectAnswer('rating', { 1: 'pass' }, '40 of 100', /average of Ben and A stranger/)
expectAnswer('rating', { 1: 'trust' }, '40 of 100')
expectAnswer('rating', { 0: 'distrust' }, 'Unknown')
