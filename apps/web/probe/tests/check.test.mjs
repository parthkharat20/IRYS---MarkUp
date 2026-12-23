import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { checkField, encode, serialize, exitCode, toIso } from '../build/core/index.js'

const pdf = encode('%PDF-1.4 synthetic test bytes')
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex')
const box = { x: 0.1, y: 0.2, w: 0.3, h: 0.1 }
const date = (lexeme, iso) => ({ lexeme, iso, box: { ...box } })
function fixture(text = '21-04-2027', overrides = {}) {
  const assertion = {
    version: 'field-assertion/v1',
    testId: 'test-42',
    revision: 1,
    sourceSha256: hash(pdf),
    page: 1,
    fieldId: 'delivery-42',
    rotation: 0,
    locator: 'Delivery deadline',
    mode: 'revised',
    active: date('21-04-2027', '2027-04-21'),
    old: date('14-04-2027', '2027-04-14'),
    review: 'author',
    policy: 'one-active-dmy/v1',
  }
  const observation = {
    version: 'field-observation/v1',
    sourceSha256: hash(pdf),
    page: 1,
    fieldId: 'delivery-42',
    stage: 'extraction',
    extractor: 'test-reader',
    extractorVersion: '1.2',
    origin: 'local-reader',
    selection: 'automatic',
    configSha256: hash(encode('settings')),
    format: 'plain',
    text,
    textSha256: hash(encode(text)),
    mapping: 'unique',
    ...overrides,
  }
  return { assertion, observation }
}
async function check(f) {
  return checkField(pdf, serialize(f.assertion), serialize(f.observation))
}

test('rule vectors preserve dates and reject ambiguous evidence', async () => {
  const vectors = [
    ['21-04-2027', {}, 'PASS', 'PRESERVED'],
    ['14-04-2027\n21-04-2027', {}, 'FAIL', 'OLD_UNMARKED'],
    ['~~14-04-2027~~\n21-04-2027', { format: 'strike' }, 'PASS', 'PRESERVED'],
    ['21-04-2027\n~~14-04-2027~~', { format: 'strike' }, 'PASS', 'PRESERVED'],
    ['~~21-04-2027~~', { format: 'strike' }, 'FAIL', 'CURRENT_MISSING_OR_DELETED'],
    ['22-04-2027', {}, 'FAIL', 'CURRENT_MISSING_OR_DELETED'],
    ['21-04-2027 22-04-2027', {}, 'REVIEW', 'UNEXPECTED_VALUE'],
    ['21-04-2027 21-04-2027', {}, 'REVIEW', 'DUPLICATE'],
    ['21-04-2027 14.04.2027', {}, 'REVIEW', 'UNSUPPORTED'],
    ['~~21-04-2027~~ ~~14-04-2027~~', { format: 'strike' }, 'REVIEW', 'UNSUPPORTED'],
    ['21-04-2027 extra', {}, 'REVIEW', 'UNSUPPORTED'],
    ['21-04-2027 14-04-2027 22-04-2027', {}, 'REVIEW', 'UNSUPPORTED'],
    ['31-02-2027', {}, 'REVIEW', 'UNSUPPORTED'],
    ['', {}, 'FAIL', 'EMPTY_FIELD'],
    ['21-04-2027', { mapping: 'ambiguous' }, 'REVIEW', 'MAPPING_UNCERTAIN'],
    ['', { mapping: 'missing' }, 'REVIEW', 'MAPPING_UNCERTAIN'],
    ['', { mapping: 'no-text' }, 'REVIEW', 'NO_TEXT_LAYER'],
  ]
  for (const [text, options, status, reason] of vectors) {
    const result = await check(fixture(text, options))
    assert.equal(result.status, status, text)
    assert.equal(result.reason, reason, text)
  }
})

test('fixed field and match spans', async () => {
  const f = fixture('  09.04.2027')
  f.assertion.mode = 'fixed'
  f.assertion.old = null
  f.assertion.active = date('09.04.2027', '2027-04-09')
  const result = await check(f)
  assert.equal(result.status, 'PASS')
  assert.deepEqual(result.matches, [{ start: 2, end: 12, deleted: false }])
  assert.equal(toIso('29-02-2024'), '2024-02-29')
  assert.equal(toIso('29-02-2025'), null)
  assert.equal(toIso('01-02.2027'), null)
})

test('eligibility requires appropriate evidence and review', async () => {
  for (const [options, review, eligible] of [
    [{}, 'author', true],
    [{}, 'independent', true],
    [{}, 'synthetic', false],
    [{ selection: 'manual' }, 'author', false],
    [{ stage: 'preview' }, 'author', false],
    [{ origin: 'manual' }, 'author', false],
    [{ origin: 'synthetic' }, 'author', false],
    [{ stage: 'model-context' }, 'author', false],
    [{ origin: 'pipeline-capture', stage: 'model-context' }, 'author', true],
  ]) {
    const f = fixture(undefined, options)
    f.assertion.review = review
    const result = await check(f)
    assert.equal(result.ciEligible, eligible)
    assert.equal(exitCode(result), 0)
    assert.equal(exitCode(result, true), eligible ? 0 : 3)
  }
})

test('scope, digest, schema and revision validation', async () => {
  const cases = [
    [
      (f) => {
        f.assertion.sourceSha256 = '0'.repeat(64)
      },
      'DIGEST_MISMATCH',
    ],
    [
      (f) => {
        f.observation.sourceSha256 = '0'.repeat(64)
      },
      'DIGEST_MISMATCH',
    ],
    [
      (f) => {
        f.observation.textSha256 = '0'.repeat(64)
      },
      'DIGEST_MISMATCH',
    ],
    [
      (f) => {
        f.observation.fieldId = 'other-43'
      },
      'FIELD_MISMATCH',
    ],
    [
      (f) => {
        f.observation.page = 2
      },
      'FIELD_MISMATCH',
    ],
    [
      (f) => {
        f.assertion.extra = true
      },
      'INVALID_SCHEMA',
    ],
    [
      (f) => {
        f.observation.extra = true
      },
      'INVALID_SCHEMA',
    ],
    [
      (f) => {
        f.assertion.old = null
      },
      'INVALID_REVISION',
    ],
    [
      (f) => {
        f.assertion.active.iso = '2027-04-22'
      },
      'INVALID_DATE',
    ],
    [
      (f) => {
        f.assertion.active.box.x = 0.9
      },
      'INVALID_BOX',
    ],
  ]
  for (const [mutate, reason] of cases) {
    const f = fixture()
    mutate(f)
    const result = await check(f)
    assert.equal(result.status, 'INVALID')
    assert.equal(result.reason, reason)
    assert.equal(exitCode(result), 2)
  }
  const f = fixture()
  const raw = JSON.stringify(f.assertion).replace('"testId":', '"testId":"duplicate","test\\u0049d":')
  assert.equal((await checkField(pdf, encode(raw), serialize(f.observation))).reason, 'DUPLICATE_KEY')
  assert.equal((await checkField(pdf, encode('{'), serialize(f.observation))).reason, 'INVALID_JSON')
  assert.equal(
    (await checkField(pdf, encode(' '.repeat(65537)), serialize(f.observation))).reason,
    'SIZE_LIMIT',
  )
})

test('CLI reports real process exit codes and JSON', () => {
  const dir = mkdtempSync(join(tmpdir(), 'field-check-'))
  const cli = fileURLToPath(new URL('../build/cli/main.js', import.meta.url))
  const paths = ['source.pdf', 'key.json', 'actual.json'].map((p) => join(dir, p))
  try {
    writeFileSync(paths[0], pdf)
    const run = (...args) => spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8' })
    const args = ['check', '--pdf', paths[0], '--assertion', paths[1], '--observation', paths[2]]
    for (const [text, options, ci, code, status] of [
      ['21-04-2027', {}, false, 0, 'PASS'],
      ['14-04-2027', {}, false, 1, 'FAIL'],
      ['?', {}, false, 3, 'REVIEW'],
      ['21-04-2027', { selection: 'manual' }, true, 3, 'PASS'],
      ['21-04-2027', { fieldId: 'other-43' }, false, 2, 'INVALID'],
    ]) {
      const f = fixture(text, options)
      writeFileSync(paths[1], serialize(f.assertion))
      writeFileSync(paths[2], serialize(f.observation))
      const p = run(...args, ...(ci ? ['--ci'] : []))
      assert.equal(p.status, code, p.stderr)
      assert.equal(JSON.parse(p.stdout).status, status)
    }
    const bad = run(...args, '--pdf', paths[0])
    assert.equal(bad.status, 2)
    assert.equal(JSON.parse(bad.stdout).reason, 'BAD_ARGUMENTS')
    rmSync(paths[2])
    const missing = run(...args)
    assert.equal(missing.status, 2)
    assert.equal(JSON.parse(missing.stdout).reason, 'UNREADABLE')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('board CLI checks an independent export and detects a rewrite after repeat delivery', () => {
  const dir = mkdtempSync(join(tmpdir(), 'board-check-'))
  try {
    const cli = fileURLToPath(new URL('../build/cli/main.js', import.meta.url))
    const run = (...options) => spawnSync(process.execPath, [cli, 'board', '--key', 'key.json',
      '--answer', 'answer.json', '--state', 'state.json', ...options], {cwd:dir, encoding:'utf8'})
    const date = '2027-03-15'
    for (const name of ['key.json','answer.json']) writeFileSync(join(dir,name),serialize({reply:date}))
    const board = id => serialize({entries:[{id, label:'reply', status:'active', content:date,
      source:{evidence:'do not export this note'}}]})
    writeFileSync(join(dir,'state.json'),board('e2'))
    writeFileSync(join(dir,'prior.json'),board('e1'))
    const single = run()
    assert.equal(single.status,0,single.stderr)
    assert.equal(single.stdout.includes('do not export'),false)
    const repeat = run('--repeat-of','prior.json')
    assert.equal(repeat.status,1,repeat.stderr)
    assert.ok(JSON.parse(repeat.stdout).result.tasks[0].findings.includes('UNEXPECTED_WRITE'))
    writeFileSync(join(dir,'answer.json'),'{"reply":"REVIEW","reply":"2027-03-15"}')
    assert.equal(run().status,2)
  } finally {
    rmSync(dir, {recursive:true, force:true})
  }
})
