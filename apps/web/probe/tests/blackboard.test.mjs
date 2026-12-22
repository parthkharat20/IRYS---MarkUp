import { test } from 'node:test'
import assert from 'node:assert/strict'
import { auditBoard } from '../build/core/blackboard.js'

const key = { deposit: '2028-02-29 11:00', submit: '2028-02-29 11:00' }
const active = Object.keys(key).map((label, i) => ({
  id: 'e' + (i + 1), label, content: key[label], status: 'active',
}))
const stale = {...active[0], id: 'e3', content: '2028-02-26 11:00'}

test('separate answers, same-time tasks and superseded entries', () => {
  assert.equal(auditBoard(key, key, [...active, {...stale, status: 'superseded'}]).pass, true)
  assert.equal(auditBoard(key, {...key, submit: 'REVIEW'}, active).pass, false)
  assert.equal(auditBoard(key, key, [active[0]]).pass, false)
  assert.equal(auditBoard(key, key, [stale, active[1]]).pass, false)
  assert.equal(auditBoard(key, key, []).action, 'unobserved')
})

test('duplicate, disputed and conflicting entries fail even with correct answers', () => {
  for (const [entry, reason] of [[stale, 'CONFLICT'], [{...stale, status:'disputed'}, 'DISPUTED'],
    [{...stale, content:key.deposit}, 'DUPLICATE']]) {
    const result = auditBoard(key, key, [entry, ...active])
    assert.equal(result.answersCorrect, 2)
    assert.equal(result.pass, false)
    assert.ok(result.tasks[0].findings.includes(reason))
  }
})

test('reject malformed times, unexpected labels, duplicate IDs and incomplete answers', () => {
  for (const entry of [null, active[0], {...stale, content:'2028-02-30 01:00'},
    {...stale, label:'new'}, {...stale, status:'unknown'}]) {
    assert.throws(() => auditBoard(key, key, [...active, entry]))
  }
  assert.throws(() => auditBoard(key, {deposit:key.deposit}, active))
})
