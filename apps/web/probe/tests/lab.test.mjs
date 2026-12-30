import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {parseAssertion, serialize, sha256} from '../build/core/index.js'
import {decide} from '../build/core/rule.js'

const read = name => JSON.parse(readFileSync(new URL('../../../../benchmarks/'+name+'.json',import.meta.url)))
const keys = {'bid-due':'mhi-bid', opening:'mhi-opening',release:'mhi-fixed'}

test('replay each captured Ministry cell with the shipping rule and frozen references', async () => {
  const {arms} = read('lab/pdf')
  assert.deepEqual(Object.keys(arms), ['issuer','reexport','without-lines','without-old'])
  assert.equal(new Set(Object.values(arms).map(row => row.sha256)).size, 4)
  for (const [name, arm] of Object.entries(arms)) {
    assert.equal(arm.checks.length,6)
    assert.equal(arm.changed_bounds_144dpi.length, name.startsWith('without') ? 2 : 0)
    for (const [field, file] of Object.entries(keys)) {
      const key = read('field/'+file)
      assert.equal(key.sourceSha256, arms.issuer.sha256)
      const bytes = serialize({...key,sourceSha256:arm.sha256})
      for (const marks of [false,true]) {
        const check = arm.checks.find(row => row.field===field && row.marks===marks)
        assert.equal(await sha256(bytes),check.assertionSha256)
        const result = decide(parseAssertion(bytes),{text:check.cell, mapping:'unique',format:marks?'strike':'plain'})
        assert.equal(result.status,check.status)
        assert.equal(result.reason,check.reason)
        const preserved = field==='release' || name==='without-old' || (marks && name!=='without-lines')
        assert.equal(result.status,preserved?'PASS':'FAIL')
      }
    }
  }
})
