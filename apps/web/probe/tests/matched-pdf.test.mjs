import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { casePrompt, gradeHostedReply } from '../build/core/hosted-suite.js'
import { encode } from '../build/core/index.js'

const root = new URL('../../../../', import.meta.url)
const read = name => readFileSync(new URL(name, root))
const json = name => JSON.parse(read(name))
const sha = bytes => createHash('sha256').update(bytes).digest('hex')

test('matched PDF captures use the Irys inputs and replay the published scores', () => {
  const suite = json('benchmarks/hosted-suite/cases.json')
  const keys = json('benchmarks/hosted-suite/keys.json')
  const records = json('benchmarks/matched-pdf/runs.json')
  const index = new Set()
  let passes = 0
  let invalid = 0
  let errors = 0
  const report = read('benchmarks/matched-pdf/README.md').toString()
  for (const run of records) {
    const id = run.case_id
    const ref = json(`benchmarks/comparison/hosted-matter-${id}-quick.json`)
    const label = `${id}/${run.provider}/${run.attempt}`
    assert(!index.has(label), label)
    index.add(label)
    assert.equal(run.prompt, casePrompt(suite[id]))
    assert.equal(run.prompt, ref.prompt)
    assert.equal(sha(run.prompt), run.prompt_sha256)
    assert.deepEqual(run.source_sha256, ref.source_sha256)
    assert.deepEqual(run.file_names_shown, ref.file_names_shown)
    assert.equal(sha(read(`benchmarks/matched-pdf/${run.screenshot}`)), run.screenshot_sha256)
    assert(Date.parse(run.send_click_utc) <= Date.parse(run.capture_utc))
    let score
    if (run.outcome === 'provider-error') {
      errors++
      assert.equal(label, 'mhi-amended/gemini/1')
      score = 'Provider error'
    } else {
      let grade
      try {
        grade = gradeHostedReply(keys[id], encode(run.raw_response), suite[id].instruction)
      } catch {
        invalid++
        assert.equal(label, 'fcc/claude/1')
      }
      if (grade?.pass) passes++
      score = grade ? `${grade.correct}/${grade.total} ${grade.pass ? 'PASS' : 'FAIL'}` : 'INVALID'
    }
    assert(report.includes(`[${score}](${run.screenshot})`), label)
  }
  for (const id of ['mhi-amended', 'barc', 'bmc', 'wb', 'fcc', 'embassy']) {
    for (const provider of ['chatgpt', 'claude', 'gemini']) assert(index.has(`${id}/${provider}/1`))
  }
  assert.equal(index.size, 19)
  assert.deepEqual([passes, invalid, errors], [11, 1, 1])
})
