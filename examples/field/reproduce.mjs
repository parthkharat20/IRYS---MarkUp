// Run from the repository root. An optional directory contains the two issuer
// files named in docs/strategy/EVIDENCE.md. No download or overwrite is needed.
import { strict as assert } from 'node:assert'
import { spawnSync } from 'node:child_process'
import { readFileSync, mkdtempSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { sha256, checkField } from '../../apps/web/probe/build/core/index.js'

const folder = process.argv[2]
const jsonOutput = process.argv[3] === '--json'
const work = mkdtempSync(join(tmpdir(), 'markflip-check-'))
const owned = 'benchmarks/field/'
const cli = 'apps/web/probe/build/cli/main.js'
const source = folder ? join(folder, 'addendum.pdf') : owned + 'amendment.pdf'
const rows = folder
  ? [
      ['mhi-bid', 'Bid Due Date', '7', 'bid-due', 1],
      ['mhi-opening', 'Opening of Technical Bid', '7', 'opening', 1],
      ['mhi-fixed', 'Release of RFP', '7', 'release', 0],
    ]
  : [
      ['amendment', 'Bid Due Date', '2', 'bid-due', 1],
      ['site', 'Site Visit', '2', 'site-visit', 0],
    ]
const read = readFileSync
const pdf = read(source)
for (const [name, row, column, id, expected] of rows) {
  const key = owned + name + '.json'
  const frozen = read(key)
  assert.equal(await sha256(pdf), JSON.parse(frozen).sourceSha256, 'Unexpected PDF revision')
  const directory = join(work, name)
  const capture = spawnSync('sh', [
    'examples/field/compare.sh',
    source,
    '1',
    row,
    column,
    id,
    directory,
  ])
  assert.equal(capture.status, 0, capture.stderr.toString())
  for (const mode of ['plain', 'strike']) {
    const observation = join(directory, mode + '.json')
    const bytes = read(observation)
    if (name === 'amendment')
      assert.deepEqual(JSON.parse(bytes), JSON.parse(read(owned + mode + '.json')))
    const args = [cli, 'check', '--pdf', source, '--assertion', key, '--observation', observation]
    if (folder) args.push('--ci')
    const run = spawnSync(process.execPath, args)
    const result = await checkField(pdf, frozen, bytes)
    assert.deepEqual(JSON.parse(run.stdout), result)
    assert.equal(run.status, mode === 'plain' ? expected : 0, JSON.stringify(result))
    if (!jsonOutput) console.log(name, mode, result.status, result.reason, 'exit', run.status)
  }
}
const scan = folder ? join(folder, 'rsha.pdf') : owned + 'scan.pdf'
if (folder)
  assert.equal(
    await sha256(read(scan)),
    '00834e47ddb959549976e415cee63ac17f1fbe33c58b283abf28bd4f06d07f6a',
  )
const control = spawnSync('.venv/bin/python', [
  'examples/field/capture.py',
  '--pdf',
  scan,
  '--page',
  folder ? '4' : '1',
  '--row',
  'Bid Due Date',
  '--column',
  '2',
  '--field-id',
  'bid-due',
])
assert.equal(control.status, 0, control.stderr.toString())
assert.equal(JSON.parse(control.stdout).mapping, 'no-text')
if (jsonOutput) console.log(JSON.stringify({ directory: work }))
else console.log('Image-only page requires review. Local captures in', work)
