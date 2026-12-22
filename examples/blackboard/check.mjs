// This command reads recorded files only. Use replay.mjs for the local MCP run.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { auditBoard } from '../../apps/web/probe/core/blackboard.ts'

const read = name => JSON.parse(readFileSync(new URL('../../benchmarks/comparison/' + name + '.json', import.meta.url)))
const { original, revised } = read('results')
for (const mode of ['fresh', 'sequence', 'control']) {
  const { events, disk } = read(mode + '-events')
  // Use the same independently recorded answer to isolate the scripted write policy.
  const answers = read(mode === 'control' ? 'sequence' : mode)
  const stages = mode === 'fresh' ? ['fresh'] : ['original', 'update', 'repeat']
  assert.equal(events.length, stages.length)
  for (const [index, stage] of stages.entries()) {
    const key = stage === 'original' ? original : revised
    const result = auditBoard(key, answers[stage], events[index].entries)
    if (index === events.length - 1) assert.deepEqual(auditBoard(key, answers[stage], disk), result)
    if (stage === 'repeat' && mode === 'sequence') assert.deepEqual(events[1].entries, events[2].entries)
    console.log(mode, stage, result.pass ? 'PASS' : 'FAIL', result.activeCount, 'active')
    assert.equal(result.pass, mode !== 'control' || stage === 'original')
  }
}
