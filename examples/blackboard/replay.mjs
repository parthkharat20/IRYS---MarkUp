// Replay fixed tool inputs in new local sandboxes. No provider calls or task connector.
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { call, sandbox } from './board.mjs'

const base = new URL('../../benchmarks/comparison/', import.meta.url)
const load = async name => JSON.parse(await readFile(new URL(name + '-events.json', base), 'utf8'))
const fresh = await load('fresh')
const sequence = await load('sequence')

function verifyDisk(entries, disk) {
  assert.equal(entries.length, disk.length)
  for (const [i, entry] of entries.entries()) {
    for (const key of Object.keys(entry)) assert.deepEqual(disk[i][key], entry[key])
  }
}

async function replay(name, batches, reference) {
  const root = await sandbox()
  let disk
  const events = []
  for (const [i, write] of batches.entries()) {
    const start = performance.now()
    const { tools, entries, id } = await call(root, write)
    const ms = Math.round(performance.now() - start)
    disk = JSON.parse(await readFile(join(root, '.blackboard', id, 'state.json'), 'utf8'))
    verifyDisk(entries, disk.entries)
    const event = { write, tools, entries }
    if (reference) {
      const expected = reference.events[i]
      assert.deepStrictEqual(event, {write: expected.write, tools: expected.tools, entries: expected.entries})
      if (expected.disk) assert.deepStrictEqual(disk.entries, expected.disk)
    }
    events.push({...event, at: new Date().toISOString()})
    console.log(name, i + 1, entries.filter(e => e.status === 'active').length, 'active,', ms, 'ms')
  }
  if (reference) {
    assert.equal(events.length, reference.events.length)
    assert.deepStrictEqual(disk.entries, reference.disk)
  }
  return { events, disk: disk.entries, updated: disk.updated_at }
}

await replay('fresh', fresh.events.map(e => e.write), fresh)
await replay('sequence', sequence.events.map(e => e.write), sequence)
for (const name of ['stream-sol', 'stream-terra']) {
  const reference = await load(name)
  await replay(name, reference.events.map(e => e.write), reference)
}

// A deliberately unsafe client. Append without invalidation, even on redelivery.
// Only writes to an isolated board created by sandbox() above.
const [original, update] = sequence.events
const append = update.write.map(({ supersedes_entries, ...entry }) => entry)
const capture = process.argv[2] === '--capture-control'
const control = await replay('scripted append', [original.write, append, append],
  capture ? null : await load('control'))
if (capture) {
  await writeFile(new URL('control-events.json', base), JSON.stringify(control, null, 2) + '\n', {flag: 'wx'})
}
