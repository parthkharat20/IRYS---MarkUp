import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { trialReceipt, issueUrl } from '../core/trial.ts'
import { gradeAnswers } from '../build/core/hosted-suite.js'

const read = name => JSON.parse(readFileSync(new URL('../../../../benchmarks/' + name, import.meta.url), 'utf8'))

test('redacted trial receipts use a strict allowlist and a public draft issue', () => {
  const secret = 'https://private.example/secret-token'
  const result = { boundary:'answer', status:'FAIL', correct:0, total:3, reviewCount:1, caseId:secret, text:secret, bytes:[1] }
  const run = { tool:secret, delivery:secret, run:1, elapsedSeconds:8, rawAnswer:secret }
  const receipt = trialReceipt(result, run, '0.1.0', ['mhi-amended'])
  const url = new URL(issueUrl(receipt))
  assert.equal(receipt.caseId, 'own-public-pdf')
  assert.equal(receipt.tool, 'Other')
  assert.equal(url.origin, 'https://github.com')
  assert.equal(url.searchParams.get('template'), 'trial.md')
  assert.ok(url.searchParams.get('body').includes('"publicationConsent": true'))
  assert.doesNotMatch(JSON.stringify(receipt), /private|secret|bytes|rawAnswer/)
  assert.doesNotMatch(decodeURIComponent(url.href), /private|secret|bytes|rawAnswer/)
})

test('every public scoreboard row regrades from its declared artifact', () => {
  const scoreboard = read('hosted-suite/scoreboard.json')
  const keys = read('hosted-suite/keys.json')
  const stage = { fresh:0, 'same-chat-append':1, repeat:2 }
  assert.ok(scoreboard.length >= 8)
  for (const row of scoreboard) {
    const artifact = read('comparison/' + row.artifact)
    const fullKey = keys[row.case]
    let key = fullKey
    let answers
    if (['Owner-transcribed', 'Browser capture'].includes(row.provenance)) {
      answers = artifact.stages ? artifact.stages[stage[row.delivery]].answers_ist :
        Object.fromEntries(artifact.answer_rows.map(item => [item.task, item.answer_ist]))
    } else {
      assert.equal(row.provenance, 'Verified artifact')
      const fields = ['bid_due', 'technical_open']
      key = Object.fromEntries(fields.map(field => [field, fullKey[field]]))
      answers = Object.fromEntries(fields.map(field => [field, artifact[stage[row.delivery]][field]]))
    }
    const grade = gradeAnswers(key, answers)
    assert.equal(grade.correct, row.correct)
    assert.equal(grade.total, row.total)
  }
})

test('the optional own-PDF statement is limited to a field trial and never changes receipt JSON', () => {
  const result = {boundary:'field', status:'PASS', correct:1, total:1, reviewCount:0, caseId:'own-public-pdf'}
  const run = {tool:'Other', delivery:'manual', run:1, elapsedSeconds:null}
  const make = (boundary, simulated=false) => trialReceipt({...result,boundary},run,'0.1.0',[],simulated)
  const body = (receipt, checked) => new URL(issueUrl(receipt, checked)).searchParams.get('body')
  const receipt = make('field')
  assert.doesNotMatch(body(receipt), /I chose/)
  assert.match(body(receipt,true), /^I chose my own public PDF/)
  assert.ok(body(receipt,true).endsWith(body(receipt,false)))
  for (const other of [make('field',true),make('state'),make('answer')]) {
    assert.equal(body(other,true),body(other,false))
  }
})
