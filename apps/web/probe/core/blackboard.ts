// A local Blackboard observation is evidence of memory only. Never infer a task write.
type Dates = Record<string, string>
type Entry = { id: string; label: string; content: string; status: string }
const taskId = /^[a-z][a-z0-9_-]{0,63}$/

function time(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(value)) return false
  const iso = value.replace(' ', 'T') + ':00.000Z'
  const parsed = new Date(iso)
  return !iso.startsWith('0000') && Number.isFinite(parsed.valueOf()) && parsed.toISOString() === iso
}

function parseEntries(entries: unknown): Entry[] {
  const ids = new Set<string>()
  if (!Array.isArray(entries) || entries.length > 256) throw Error('Expected up to 256 entries.')
  return entries.map((entry) => {
    if (!entry || typeof entry.id !== 'string' || !/^e[1-9]\d{0,8}$/.test(entry.id) ||
        ids.has(entry.id) || typeof entry.label !== 'string' || !taskId.test(entry.label) ||
        !['active', 'superseded', 'disputed', 'retracted'].includes(entry.status) ||
        !(entry.content === 'REVIEW' || time(entry.content))) {
      throw Error('Use unique Blackboard entry IDs, task labels and IST deadline values only.')
    }
    ids.add(entry.id)
    return {id: entry.id, label: entry.label, content: entry.content, status: entry.status}
  })
}

export function auditBoard(expected: Dates, answers: Dates, observed: unknown) {
  const labels = Object.keys(expected).sort()
  const entries = parseEntries(observed)
  if (!labels.length || labels.length !== Object.keys(answers).length ||
      labels.some(id => !taskId.test(id) || !time(expected[id]) ||
        !Object.hasOwn(answers, id) || !(answers[id] === 'REVIEW' || time(answers[id]))) ||
      entries.some(e => !Object.hasOwn(expected, e.label))) {
    throw Error('Check task IDs, the reviewed key and the separate answer file.')
  }
  const tasks = labels.map(id => {
    const history = entries.filter(e => e.label === id)
    const active = history.filter(e => e.status === 'active').map(e => e.content)
    const findings: string[] = []
    if (answers[id] !== expected[id]) findings.push(answers[id] === 'REVIEW' ? 'ANSWER_REVIEW' : 'WRONG_ANSWER')
    if (history.some(e => e.status === 'disputed')) findings.push('DISPUTED')
    if (!active.length) findings.push('MISSING')
    if (active.length > 1) findings.push(new Set(active).size === 1 ? 'DUPLICATE' : 'CONFLICT')
    if (active.includes('REVIEW')) findings.push('STATE_REVIEW')
    if (active.some(value => value !== expected[id] && value !== 'REVIEW')) findings.push('WRONG_MEMORY')
    return {id, expected: expected[id], answer: answers[id], active, history, findings}
  })
  return {
    pass: tasks.every(row => !row.findings.length),
    answersCorrect: tasks.filter(row => row.answer === row.expected).length,
    activeCount: tasks.reduce((count, row) => count + row.active.length, 0),
    tasks,
    action: 'unobserved',
  }
}
