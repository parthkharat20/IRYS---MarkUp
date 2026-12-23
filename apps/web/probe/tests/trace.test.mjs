import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {auditBoard, gradeDeliveries} from '../build/core/blackboard.js'
import {checkTrace, boardTrace, traceBytes} from '../build/core/trace.js'

const read = path => JSON.parse(readFileSync(new URL('../../../../benchmarks/'+path+'.json',import.meta.url)))
const comparison = name => read('comparison/'+name)
const parse = bytes => JSON.parse(new TextDecoder().decode(bytes))

test('scripted writer stays separate from reader and memory scores are recomputed', () => {
  const key = comparison('results').revised
  const answer = comparison('sequence').repeat
  const {events, disk} = comparison('control-events')
  const result = auditBoard(key, answer, disk)
  const trace = parse(boardTrace({stage:'Repeat', key, answer, result, event:events[2], disk,
    ingestion:[comparison('manifest').addendum],
    separateExtractionControls:{fields:comparison('fields'),documentAudit:comparison('addendum-audit')},
  }, null, 'gpt-6.2-sol'))
  assert.equal(trace.model, null)
  assert.equal(trace.result.pass, false)
  assert.throws(() => checkTrace({...trace, model:trace.answerModel}))
  assert.throws(() => checkTrace({...trace, result:{...result, pass:true}}))
  assert.throws(() => checkTrace({...trace, disk:disk.slice(1)}))
  assert.throws(() => checkTrace({...trace, result:{...result, action:'updated'}}))
  trace.separateExtractionControls.fields[0].result.fieldId = 'other'
  assert.throws(() => checkTrace(trace))
})

test('two-matter checks require a complete run and agreement with the disk', () => {
  const {steps} = comparison('stream-plan')
  const keys = comparison('stream-keys')
  for (const name of ['stream-sol','stream-terra']) {
    const answers = comparison(name)
    const {events} = comparison(name+'-events')
    assert.ok(gradeDeliveries(steps, keys, answers, events).pass)
    assert.throws(() => gradeDeliveries(steps, keys, answers, events.slice(1)))
    events.at(-1).disk[0].content = '2000-03-04'
    assert.throws(() => gradeDeliveries(steps, keys, answers, events))
  }
})

test('field decisions and register counts remain separate and reject inconsistent exports', () => {
  const {observation, result} = comparison('fields')[0]
  const key = read('field/mhi-bid')
  const field = parse(traceBytes('field', {observation, key, result}))
  assert.equal(checkTrace(field).result.status,'FAIL')
  field.result.status = 'PASS'
  assert.throws(() => checkTrace(field))
  const report = read('tender-audit/barc-register')
  const register = parse(traceBytes('register',{result:report}))
  assert.equal(checkTrace(register).result.origin,'simulated')
  register.result.summary.fully_correct = 3
  assert.throws(() => checkTrace(register))
})
