// Run after npm --prefix apps/web run probe:compile.
import { open, readFile } from 'node:fs/promises'
import { constants } from 'node:fs'
import { gradeHostedReply } from '../apps/web/probe/build/core/hosted-suite.js'
import { JSON_LIMIT } from '../apps/web/probe/build/core/index.js'

const [caseId, path] = process.argv.slice(2)
try {
  const cases = JSON.parse(await readFile(new URL('../benchmarks/hosted-suite/cases.json', import.meta.url)))
  const keys = JSON.parse(await readFile(new URL('../benchmarks/hosted-suite/keys.json', import.meta.url)))
  if (!caseId || !path || !Object.hasOwn(keys, caseId))
    throw Error('Usage: node scripts/grade-hosted.mjs <case ID> <answer.json>')
  const file = await open(path, constants.O_RDONLY | constants.O_NONBLOCK)
  let bytes
  try {
    const stat = await file.stat()
    if (!stat.isFile() || stat.size > JSON_LIMIT) throw Error('Use a regular JSON file up to 64 KiB.')
    const buffer = Buffer.alloc(JSON_LIMIT + 1)
    const {bytesRead} = await file.read(buffer, 0, buffer.length, 0)
    if (bytesRead !== stat.size) throw Error('The answer file changed during reading.')
    bytes = buffer.subarray(0, bytesRead)
  } finally {
    await file.close()
  }
  const grade = gradeHostedReply(keys[caseId], bytes, cases[caseId].instruction)
  console.log(JSON.stringify({case: caseId, boundary: 'answer', task_state_observation: null, ...grade}, null, 2))
  process.exitCode = grade.pass ? 0 : 1
} catch (error) {
  console.error(error.message)
  process.exitCode = 2
}
