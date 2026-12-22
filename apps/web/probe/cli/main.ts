import { open } from 'node:fs/promises'
import { constants } from 'node:fs'
import { Invalid, PDF_LIMIT, JSON_LIMIT, checkField, exitCode } from '../core/index.js'

async function read(path: string, field: string, limit: number) {
  try {
    const handle = await open(path, constants.O_RDONLY | constants.O_NONBLOCK)
    try {
      const stat = await handle.stat()
      if (!stat.isFile() || stat.size > limit) throw new Invalid('SIZE_OR_TYPE', field)
      const buffer = new Uint8Array(stat.size + 1)
      let size = 0
      while (size < buffer.length) {
        const { bytesRead } = await handle.read(buffer, size, buffer.length - size, null)
        if (!bytesRead) break
        size += bytesRead
      }
      if (size !== stat.size) throw new Invalid('FILE_CHANGED', field)
      return buffer.subarray(0, size)
    } finally {
      await handle.close()
    }
  } catch (e) {
    if (e instanceof Invalid) throw e
    throw new Invalid('UNREADABLE', field)
  }
}

async function run([command, ...args]: string[]) {
  const help = 'check --pdf source.pdf --assertion reviewed.json --observation observed.json [--ci]'
  if (command === '--help') return console.log(help)
  try {
    const values = new Map<string, string>()
    const flags = ['--pdf', '--assertion', '--observation']
    let ci = false
    const bad = new Invalid('BAD_ARGUMENTS', 'options')
    if (command !== 'check') throw bad
    while (args.length) {
      const flag = args.shift()!
      if (flag === '--ci' && !ci) {
        ci = true
        continue
      }
      if (!flags.includes(flag) || values.has(flag) || !args.length) throw bad
      values.set(flag, args.shift()!)
    }
    if (values.size !== flags.length) throw bad
    const result = await checkField(
      await read(values.get('--pdf')!, 'pdf', PDF_LIMIT),
      await read(values.get('--assertion')!, 'assertion', JSON_LIMIT),
      await read(values.get('--observation')!, 'observation', JSON_LIMIT),
    )
    process.exitCode = exitCode(result, ci)
    console.log(JSON.stringify(result))
    if (result.status === 'INVALID') console.error(result.reason, result.field)
    if (ci && result.status === 'PASS' && !result.ciEligible)
      console.error('Review required. CI needs an automatic capture and a non-synthetic review.')
  } catch (e) {
    if (!(e instanceof Invalid)) throw e
    process.exitCode = 2
    console.log(JSON.stringify(e.result()))
    console.error(e.reason === 'BAD_ARGUMENTS' ? help : e.message)
  }
}
run(process.argv.slice(2)).catch(() => {
  console.error('Internal checker error')
  process.exitCode = 4
})
