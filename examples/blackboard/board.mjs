// Use only in a new, disposable MarkFlip directory. Each operation starts a new MCP process.
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { mkdtemp, readFile, realpath, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, dirname, basename } from 'node:path'
import { fileURLToPath } from 'node:url'

const server = fileURLToPath(new URL('./node_modules/@iqidis/blackboard-mcp/dist/index.js', import.meta.url))

export async function sandbox() {
  const root = await mkdtemp(join(await realpath(tmpdir()), 'markflip-board-'))
  await writeFile(join(root, '.trial'), 'markflip-mcp/v1', {flag: 'wx'})
  return root
}

export async function call(root, entries) {
  const directory = await realpath(root)
  if (dirname(directory) !== await realpath(tmpdir()) || !basename(directory).startsWith('markflip-board-') ||
      await readFile(join(directory, '.trial'), 'utf8') !== 'markflip-mcp/v1') {
    throw Error('Use a new trial directory')
  }
  const client = new Client({name: 'markflip-trial', version: '1.0.0'})
  const transport = new StdioClientTransport({
    command: process.execPath, args: [server], cwd: directory,
    env: {CLAUDE_PROJECT_DIR: directory, BLACKBOARD_MCP_OUTPUT: 'json'},
  })
  const tools = []
  async function run(name, args) {
    const result = await client.callTool({name, arguments: args})
    if (result.isError || result.content[0]?.type !== 'text') throw Error(name + ' failed')
    const record = JSON.parse(result.content[0].text)
    if (record.error) throw Error(name + ' rejected the request')
    tools.push(name)
    return record
  }
  try {
    await client.connect(transport)
    const boards = (await run('bb_list', {})).blackboards
    if (boards.length > 1) throw Error('Expected one board')
    const board = boards[0] ?? await run('bb_create', {task: 'Track deadlines by stable ID in IST.'})
    const id = board.blackboard_id
    if (!/^[a-f0-9]{8}$/.test(id)) throw Error('Invalid board ID')
    if (entries) {
      if (!Array.isArray(entries) || !entries.length || entries.length > 20) throw Error('Invalid batch')
      await run('bb_add_entries', {blackboard_id: id, entries})
    }
    const result = await run('bb_get_state', {blackboard_id: id, entry_status: 'active,disputed,superseded,retracted'})
    return {id, tools, entries: result.entries}
  } finally {
    await client.close()
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [, , root, batch] = process.argv
  if (process.argv[2] === 'new') {
    console.log(await sandbox())
  } else {
    const start = performance.now()
    const result = await call(root, batch && JSON.parse(batch))
    const durationMs = Math.round(performance.now() - start)
    const state = JSON.parse(await readFile(join(root, '.blackboard', result.id, 'state.json'), 'utf8'))
    const log = {write: batch ? JSON.parse(batch) : null, ...result, durationMs,
      disk: state.entries, updated: state.updated_at}
    await writeFile(join(root, Date.now() + '.json'), JSON.stringify(log) + '\n', {flag: 'wx'})
    console.log(JSON.stringify(result))
  }
}
