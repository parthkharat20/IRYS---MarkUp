import { test } from 'node:test'
import assert from 'node:assert/strict'
import { auditBoard } from '../build/core/blackboard.js'

const key = { deposit: '2028-02-29 11:00', submit: '2028-02-29 11:00' }
const active = Object.keys(key).map((label, i) => ({
  id: 'e' + (i + 1), label, content: key[label], status: 'active',
}))
const stale = {...active[0], id: 'e3', content: '2028-02-26 11:00'}

test('date-only values have calendar validity and distinct precision', () => {
  const dates = {deposit:'2028-02-29'}
  const entry = {...active[0], content:dates.deposit}
  assert.ok(auditBoard(dates, dates, [entry]).pass)
  assert.equal(auditBoard(dates, dates, [{...entry, content:dates.deposit + ' 00:00'}]).pass, false)
  assert.throws(() => auditBoard({deposit:'2027-02-29'}, dates, [entry]))
})

test('history is append-only and a repeat cannot silently replace the active entry', () => {
  const transition = {previous: active, changed: []}
  assert.ok(auditBoard(key, key, [...active].reverse(), transition).pass)
  const replaced = [{...active[0], status:'superseded'},active[1],{...active[0],id:'e3'}]
  assert.equal(auditBoard(key, key, replaced, transition).pass, false)
  assert.equal(auditBoard(key, key, active, {previous:[...active, stale], changed:['deposit']}).pass, false)
  assert.equal(auditBoard(key, key, active, {
    previous:[{...active[0], content:stale.content}, active[1]], changed:['deposit'],
  }).pass, false)
})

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
