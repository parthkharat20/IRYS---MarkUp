import validate from './generated/validate'
import type { Report } from './generated/report'

export type { Report }
export type Task = Report['tasks'][number]
export type Finding = Task['findings'][number]

const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export function displayTime(value: string | null) {
  if (value === null) return 'Review requested'
  return `${value.slice(8, 10)} ${monthNames[Number(value.slice(5, 7)) - 1]} ${value.slice(0, 4)} · ${value.slice(11, 16)} IST`
}

export const findingText: Record<Finding, string> = {
  ANSWER_REVIEW: 'Answer needs review',
  WRONG_ANSWER: 'Incorrect answer',
  REGISTER_REVIEW: 'Register needs review',
  UNRELATED_CHANGE: 'Unrelated change',
  STALE_TASK: 'Stale task',
  WRONG_TASK: 'Incorrect stored time',
}

function validDate(stamp: string | null) {
  if (stamp === null) return true
  const date = stamp.slice(0, 10)
  const time = new Date(`${date}T00:00:00Z`)
  return Number.isFinite(+time) && time.toISOString().slice(0, 10) === date && !date.startsWith('0000')
}

export function readReport(value: unknown): Report {
  if (typeof value === 'object' && value !== null && 'schema_version' in value && value.schema_version !== '1.0') {
    throw new Error('Unsupported report version. Open a MarkFlip v1.0 report.')
  }
  if (!validate(value)) {
    const failure = validate.errors?.[0]
    throw new Error(`Invalid report at ${failure?.instancePath || '/'}: ${failure?.message || 'expected schema v1.0'}.`)
  }
  const { tasks, summary } = value
  const resolved = tasks.filter(task => task.findings.length === 0).length
  const answered = tasks.filter(task => !task.findings.some(
    finding => finding === 'ANSWER_REVIEW' || finding === 'WRONG_ANSWER',
  )).length
  if (summary.total !== tasks.length || summary.fully_correct !== resolved ||
      summary.answers_correct !== answered) {
    throw new Error('Invalid report at /summary: inconsistent task counts.')
  }
  if (new Set(tasks.map(task => task.task)).size !== tasks.length) {
    throw new Error('Invalid report at /tasks: duplicate task identifiers.')
  }
  for (const [index, {before, expected, answer, active}] of tasks.entries()) {
    if (![before, expected, answer, active].every(validDate)) {
      throw new Error(`Invalid report at /tasks/${index}: invalid calendar date.`)
    }
  }
  return value
}

export function matchingCase(first: Report, second: Report) {
  if (first.case_id !== second.case_id || first.revision !== second.revision ||
      first.tasks.length !== second.tasks.length) return false
  const key = new Map(first.tasks.map(task => [task.task, task]))
  return second.tasks.every(({ task, before, expected, source_id }) => {
    const original = key.get(task)
    return original?.before === before && original.expected === expected && original.source_id === source_id
  })
}

export function titleFor(id: string) {
  const text = id.replace(/[-_]/g, ' ')
  return text.charAt(0).toUpperCase() + text.slice(1)
}
