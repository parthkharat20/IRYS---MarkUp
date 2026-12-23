// This command reads recorded files only. Use replay.mjs for the local MCP run.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { auditBoard, gradeDeliveries } from '../../apps/web/probe/core/blackboard.ts'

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

const { steps } = read('stream-plan')
const filings = read('fcc-key')
const keys = read('stream-keys')
assert.deepEqual(keys, steps.map(({ministry, filing}) => {
  const {bid_due, technical_open} = {original, revised}[ministry]
  return {bid_due, technical_open, comment: filings[filing+'_comment'], reply: filings[filing+'_reply']}
}))
for (const name of ['stream-sol', 'stream-terra']) {
  const { events, disk } = read(name + '-events')
  assert.deepEqual(events.at(-1).disk, disk)
  const stream = gradeDeliveries(steps, keys, read(name), events)
  for (const [i, {result}] of stream.deliveries.entries()) {
    const event = events[i]
    assert.equal(event.entries.length, event.disk.length)
    for (const [index, entry] of event.entries.entries()) {
      for (const key of Object.keys(entry)) assert.deepEqual(event.disk[index][key], entry[key])
    }
    console.log(name, i + 1, result.pass ? 'PASS' : 'FAIL', result.activeCount,
      'active,', event.write?.length ?? 0, 'writes,', event.durationMs, 'ms recorded')
  }
  assert.ok(stream.pass)
}
