import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { casePrompt, gradeHostedReply } from '../build/core/hosted-suite.js'
import { encode } from '../build/core/index.js'

const read = name => readFileSync(new URL('../../../../benchmarks/' + name, import.meta.url))
const json = name => JSON.parse(read(name))
const digest = bytes => createHash('sha256').update(bytes).digest('hex')

test('every Irys PDF control binds the unchanged prompt and checked derivative to its screenshot and grade', () => {
  const variants = json('lab/pdf.json').arms
  const reference = json('comparison/hosted-matter-mhi-amended-quick.json')
  const fixture = json('hosted-suite/cases.json')['mhi-amended']
  const key = json('hosted-suite/keys.json')['mhi-amended']
  const runs = json('irys-controls/runs.json')
  const report = read('irys-controls/README.md').toString()
  const seen = new Set()
  const sessions = new Set()
  for (const run of runs) {
    assert(['Quick', 'Thorough'].includes(run.mode))
    assert.equal(run.mode_at_completion, run.mode)
    assert.equal(run.prompt, casePrompt(fixture))
    assert.equal(digest(run.prompt), run.prompt_sha256)
    assert.equal(digest(run.raw_response), run.response_sha256)
    assert.deepEqual(run.source_sha256, [reference.source_sha256[0], variants[run.arm].sha256])
    assert.deepEqual(run.file_names_shown, reference.file_names_shown)
    assert.equal(digest(read('irys-controls/' + run.screenshot)), run.screenshot_sha256)
    assert(Date.parse(run.send_click_utc) <= Date.parse(run.capture_utc))
    const runId = `${run.mode}/${run.arm}`
    assert(!seen.has(runId))
    assert(!sessions.has(run.session_alias))
    seen.add(runId)
    sessions.add(run.session_alias)
    const result = gradeHostedReply(key, encode(run.raw_response), fixture.instruction)
    const pass = run.mode === 'Thorough' || run.arm === 'without-old'
    assert.equal(result.correct, pass ? 3 : 0)
    assert(report.includes(`[${result.correct}/3 ${pass ? 'PASS' : 'FAIL'}](${run.screenshot})`))
  }
  assert.equal(seen.size, 8)
})
