import { open } from 'node:fs/promises'
import { constants } from 'node:fs'
import { Invalid, PDF_LIMIT, JSON_LIMIT, checkField, exitCode } from '../core/index.js'
import { checkSnapshot } from '../core/trace.js'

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
  const help = 'check --pdf source.pdf --assertion reviewed.json --observation observed.json [--ci]\n' +
    'board --key reviewed.json --answer answer.json --state state.json [--repeat-of previous.json]'
  if (command === '--help') return console.log(help)
  try {
    const values = new Map<string, string>()
    const board = command === 'board'
    const flags = board ? ['--key','--answer','--state'] : ['--pdf', '--assertion', '--observation']
    let ci = false
    const bad = new Invalid('BAD_ARGUMENTS', 'options')
    if (command !== 'check' && !board) throw bad
    while (args.length) {
      const flag = args.shift()!
      if (flag === '--ci' && !ci && !board) {
        ci = true
        continue
      }
      if ((!flags.includes(flag) && !(board && flag === '--repeat-of')) || values.has(flag) || !args.length) throw bad
      values.set(flag, args.shift()!)
    }
    if (!flags.every(flag => values.has(flag))) throw bad
    if (board) {
      const input = (flag: string) => read(values.get(flag)!, flag.slice(2), JSON_LIMIT)
      const [key, answer, state] = await Promise.all(flags.map(input))
      const previous = values.has('--repeat-of') ? await input('--repeat-of') : undefined
      const audit = await checkSnapshot(key, answer, state, previous).catch((error: unknown) => {
        if (error instanceof Invalid) throw error
        throw new Invalid('INVALID_BOARD', 'state or deadlines')
      })
      process.stdout.write(audit.bytes)
      process.exitCode = audit.result.pass ? 0 : 1
      return
    }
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
    console.log(JSON.stringify(command === 'board' ? {status:'INVALID', reason:e.reason, field:e.field} : e.result()))
    console.error(e.reason === 'BAD_ARGUMENTS' ? help : e.message)
  }
}
run(process.argv.slice(2)).catch(() => {
  console.error('Internal checker error')
  process.exitCode = 4
})
