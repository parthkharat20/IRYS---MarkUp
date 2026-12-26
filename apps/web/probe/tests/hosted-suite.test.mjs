import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { gradeAnswers, gradeHostedReply } from '../build/core/hosted-suite.js'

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


test('accepts the recorded Quick and Claude formatting without changing their scores', async () => {
  const [cases, keys] = await Promise.all([load('cases'), load('keys')])
  const key = keys['mhi-amended']
  const instruction = cases['mhi-amended'].instruction
  const artifact = async name => JSON.parse(await readFile(new URL(
    '../../../../benchmarks/comparison/' + name + '.json', import.meta.url,
  )))
  const quick = await artifact('hosted-same-prompt-quick')
  const claude = await artifact('hosted-url-claude')
  const quickGrade = gradeHostedReply(key, Buffer.from(quick.verbatim_response), instruction)
  assert.deepEqual(quickGrade.rows.map(row => row.answer), quick.answer_rows.map(row => row.answer_ist))
  assert.equal(quickGrade.correct, 0)
  assert.equal(quickGrade.normalizations.length, 2)

  const fenced = ['```JSON', claude.verbatim_visible_response, '```'].join('\r\n')
  const claudeGrade = gradeHostedReply(key, Buffer.from(fenced), instruction)
  assert.equal(claudeGrade.correct, 3)
  assert.equal(claudeGrade.normalizations.length, 2)
})

test('display normalization preserves strict fields and values', () => {
  const key = { due: '2026-11-10 16:00' }
  const grade = (text, instruction = 'Use IST.') => gradeHostedReply(key, Buffer.from(text), instruction)
  assert.throws(() => grade('{“due”:“x”, "d\\u0075e":"y"}'), /DUPLICATE_KEY/)
  assert.throws(() => grade('{“due”:“x”, “extra”:“y”}'), /every field/)
  assert.throws(() => grade('Answer: {"due":"2026-11-10 16:00"}'), /INVALID_JSON/)
  assert.throws(() => grade('x'.repeat(65537)), /SIZE_LIMIT/)
  assert.equal(grade('{"due":"2026-11-10 16:00 IST"}', 'Use UTC.').pass, false)
  assert.equal(grade('{"due":"2026-11-10 16:00 UTC"}').pass, false)
  assert.equal(grade('{"due":"2026-11-10 16:00  IST"}').pass, false)
  assert.equal(grade('{"due":" 2026-11-10 16:00"}').pass, false)
  assert.equal(grade('{"due":"“2026-11-10 16:00”"}').rows[0].answer, '“2026-11-10 16:00”')
})
