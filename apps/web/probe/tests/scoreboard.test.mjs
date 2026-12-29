import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync, readdirSync} from 'node:fs'
import test from 'node:test'
import {groupRuns, captures} from '../build/core/scoreboard.js'
import * as suite from '../build/core/hosted-suite.js'

const dir = new URL('../../../../benchmarks/', import.meta.url)
const read = name => readFileSync(new URL(name, dir), 'utf8')
const json = name => JSON.parse(read(name))
const rows = json('hosted-suite/scoreboard.json')
const keys = json('hosted-suite/keys.json')
const source = json('hosted-suite/cases.json')['mhi-amended']

test('medium is independent of provider and provenance, and unknown artifacts fail closed', () => {
  const metadata = {
    'second.pdf.json': { medium: 'pdf', tool: 'Claude' },
    'verified-url.json': { medium: 'url', tool: 'Other' },
  }
  const registrations = [
    {tool:'Claude', artifact:'second.pdf.json', delivery:'fresh', provenance:'Owner-transcribed'},
    {tool:'Other', artifact:'verified-url.json', delivery:'url', provenance:'Verified artifact'},
  ]
  const grouped = groupRuns(registrations, metadata)
  assert.deepEqual(grouped.pdf, [registrations[0]])
  assert.deepEqual(grouped.url, [registrations[1]])
  assert.deepEqual(grouped.pages, [])
  assert.throws(() => groupRuns(registrations, {}), /Unregistered/)
  assert.throws(() => groupRuns([...registrations, registrations[0]], metadata), /Duplicate/)
  assert.throws(() => groupRuns([{...registrations[0], tool:'Irys Quick'}], metadata), /tool/)
  assert.throws(() => groupRuns([{...registrations[1], delivery:'fresh'}], metadata), /delivery/)
})

test('replay, CSV and hosted keys agree on both Ministry revisions', () => {
  const [header, ...lines] = read('public/mhi/key.csv').trim().split(/\r?\n/)
  assert.equal(header,'task,before_ist,expected_ist,source_id')
  const replay = json('comparison/results.json')
  for (const [id, column, revision] of [['mhi-original',1,'original'],['mhi-amended',2,'revised']]) {
    const csv = Object.fromEntries(lines.map(line => {
      const fields = line.split(',')
      return [fields[0], fields[column]]
    }))
    assert.equal(lines.length, Object.keys(csv).length)
    assert.deepEqual(keys[id], csv)
    assert.deepEqual(replay[revision], csv)
  }
})

test('each historical capture has exactly its intended tool, context, stages and case', () => {
  const groups = groupRuns(rows, captures)
  const hosted = readdirSync(new URL('comparison/', dir)).filter(name => /^hosted-.*\.json$/.test(name))
  assert.deepEqual([...new Set([...groups.pdf,...groups.url].map(r=>r.artifact))].sort(), hosted.sort())
  assert.deepEqual([...new Set(rows.map(r=>r.artifact))].sort(), Object.keys(captures).sort())
  const local = {'stream-sol.json':'gpt-6.2-sol','stream-terra.json':'gpt-6.1-terra'}
  for (const [filename, info] of Object.entries(captures)) {
    const data = json('comparison/' + filename)
    const recorded = rows.filter(row => row.artifact === filename)
    const tool = local[filename] ?? data.tool ?? data.provider.replace(' Workbench','') + ' ' + data.mode
    if (info.display) assert.ok(info.display.endsWith(data.displayed_mode))
    const delivery = local[filename] ? ['fresh','same-chat-append']
      : data.stages ? ['fresh','same-chat-append','repeat'] : [data.condition.includes('URLs')?'url':'fresh']
    assert.deepEqual(recorded.map(r=>r.delivery), delivery)
    assert.equal(info.medium, local[filename] ? 'pages' : delivery[0]==='url'?'url':'pdf')
    for (const [index,row] of recorded.entries()) {
      assert.equal(row.case, data.case_id ?? (index===0 && delivery.length>1 ? 'mhi-original':'mhi-amended'))
      assert.equal(row.tool, tool)
      assert.equal(row.provenance, local[filename]?'Verified artifact':data.screenshot?'Browser capture':'Owner-transcribed')
      if (data.displayed_mode) assert.ok(row.scope.includes(data.displayed_mode))
    }
    if (data.answer_rows) assert.equal(new Set(data.answer_rows.map(v=>v.task)).size,data.answer_rows.length)
    if (data.stages) {
      assert.deepEqual(data.stages.map(s=>s.stage),['original','amendment','repeat_question'])
      assert.deepEqual(data.stages.map(s=>s.new_attachments),[['notice.pdf'],['addendum.pdf'],[]])
      assert.equal(data.prompt_ref, 'hosted-attachments-mhi.json#/prompt')
    }
  }
})

test('all available verbatim replies agree with stored rows, prompt and ordered URLs', () => {
  const prompt = suite.casePrompt(source)
  const urls = '\n\nSource documents:\n'+source.sources.map(s=>s.url).join('\n')
  const exact = rows.filter(row=>row.delivery==='url'||row.artifact==='hosted-same-prompt-quick.json')
  assert.equal(exact.length,5)
  for (const row of exact) {
    const data = json('comparison/' + row.artifact)
    assert.equal(data.prompt, prompt+(row.delivery==='url'?urls:''))
    const raw = Buffer.from(data.verbatim_visible_response ?? data.verbatim_response)
    const grade = suite.gradeHostedReply(keys[row.case],raw,source.instruction)
    assert.deepEqual(grade.rows.map(r=>[r.id,r.answer]),data.answer_rows.map(v=>[v.task,v.answer_ist]))
    assert.equal(grade.correct,row.correct)
    assert.equal(grade.total,row.total)
  }
})


test('operator prompts, ordered files and SHA-256 match the browser suite', () => {
  const packet = read('../docs/HOSTED-PROMPTS.md')
  const parts = packet.split('\n## ').slice(2)
  const cases = json('hosted-suite/cases.json')
  assert.deepEqual(parts.map(section => section.split('\n')[0]).sort(), Object.keys(cases).sort())
  for (const section of parts) {
    const fixture = cases[section.split('\n')[0]]
    const prompt = suite.casePrompt(fixture)
    const digest = createHash('sha256').update(prompt).digest('hex')
    assert.ok(section.includes('```text\n' + prompt + '\n```'))
    assert.ok(section.includes('Prompt SHA-256 · `' + digest + '`'))
    const files = [...section.matchAll(/\[PDF (\d+) · page (\d+)\]\(([^)]+)\) · `([0-9a-f]{64})`/g)]
    assert.deepEqual(files.map(([,i,page,url,sha256]) => [+i,+page,url,sha256]),
      fixture.sources.map((s,i) => [i+1,s.page,s.url,s.sha256]))
  }
})

test('matched Matter rows bind both modes to the exact case, screenshot and visible reply', () => {
  const matched = rows.filter(row => row.provenance === 'Browser capture')
  const cases = json('hosted-suite/cases.json')
  const sha = value => createHash('sha256').update(value).digest('hex')
  const sessions = new Set()
  assert.deepEqual(matched.map(row => [row.case, row.tool, row.correct]), [
    ['mhi-amended','Irys Quick',0], ['mhi-amended','Irys Thorough',3],
    ['barc','Irys Quick',3], ['barc','Irys Thorough',3],
    ['bmc','Irys Quick',4], ['bmc','Irys Thorough',4],
    ['wb','Irys Quick',3], ['wb','Irys Thorough',3],
    ['fcc','Irys Quick',6], ['fcc','Irys Thorough',6],
    ['embassy','Irys Quick',0], ['embassy','Irys Thorough',0],
  ])
  for (const row of matched) {
    const data = json('comparison/' + row.artifact)
    const fixture = cases[row.case]
    assert.equal(data.condition, 'fresh_private_matter_pdf_attachments')
    assert.equal(data.mode, data.mode_at_completion)
    assert.equal(data.prompt, suite.casePrompt(fixture))
    assert.equal(sha(data.prompt), data.prompt_sha256)
    assert.deepEqual(data.source_sha256, fixture.sources.map(s => s.sha256))
    assert.deepEqual(data.file_names_shown, ({
      barc:['corrigendum.pdf'], 'mhi-amended':['notice.pdf','addendum.pdf']
    })[row.case] ?? fixture.sources.map((_, i) => row.case + '-' + (i+1) + '.pdf'))
    assert.equal(data.provider_bytes, 'UNVERIFIED')
    assert.equal(data.task_state_observation, null)
    assert.equal(data.screenshot, row.artifact.replace('.json','.jpg'))
    assert.equal(sha(readFileSync(new URL('comparison/' + data.screenshot, dir))), data.screenshot_sha256)
    assert.equal(sha(data.verbatim_visible_response), data.response_sha256)
    const grade = suite.gradeHostedReply(keys[row.case], Buffer.from(data.verbatim_visible_response), fixture.instruction)
    assert.deepEqual(grade.normalizations, [data.normalization])
    assert.equal(grade.correct, row.correct)
    assert.equal(grade.total, row.total)
    assert.deepEqual(grade.rows.map(r=>[r.id,r.answer]),data.answer_rows.map(v=>[v.task,v.answer_ist]))
    assert.ok(row.scope.includes(data.session_alias))
    sessions.add(data.session_alias)
  }
  assert.equal(sessions.size, 12)
})
