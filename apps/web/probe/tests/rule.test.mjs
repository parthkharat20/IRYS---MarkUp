import test from 'node:test'
import assert from 'node:assert/strict'
import { decide } from '../build/core/rule.js'

test('presence of the current date is insufficient when the old date is unmarked', () => {
  const key = { mode: 'revised', old: { iso: '2026-10-13' }, active: { iso: '2026-11-10' } }
  const actual = decide(key, { format: 'plain', mapping: 'unique', text: '10-11-2026\n13-10-2026' })
  assert.equal(actual.reason, 'OLD_UNMARKED')
  assert.equal(actual.status, 'FAIL')
})
