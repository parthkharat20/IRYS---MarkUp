import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { gradeAnswers } from '../build/core/hosted-suite.js'

const load = async name => JSON.parse(await readFile(
  new URL('../../../../benchmarks/hosted-suite/' + name + '.json', import.meta.url),
))

test('every listed case has a complete frozen key and pinned public sources', async () => {
  const [cases, keys] = await Promise.all([load('cases'), load('keys')])
  assert.deepEqual(Object.keys(cases), Object.keys(keys))
  for (const [id, record] of Object.entries(cases)) {
    assert.deepEqual([...record.fields].sort(), Object.keys(keys[id]).sort())
    for (const source of record.sources) {
      assert.match(source.sha256, /^[a-f0-9]{64}$/)
      assert.equal(new URL(source.url).protocol, 'https:')
      assert.ok(source.page >= 1)
    }
    assert.ok(gradeAnswers(keys[id], keys[id]).pass)
  }
})

test('distinguishes correct review, false review and wrong values without partial passes', () => {
  const key = { current: '2026-11-10', clock: 'REVIEW', fixed: '2026-11-11' }
  const result = gradeAnswers(key, { current: 'REVIEW', clock: 'REVIEW', fixed: '2026-11-12' })
  assert.deepEqual(result.rows.map(row => row.finding), ['Unnecessary review', 'Correct review', 'Wrong value'])
  assert.equal(result.correct, 1)
  assert.ok(!result.pass)
  assert.throws(() => gradeAnswers(key, { current: 10, other: 'REVIEW', fixed: '2026-11-12' }))
  assert.throws(() => gradeAnswers(key, { current: '2026-11-10' }))
})
