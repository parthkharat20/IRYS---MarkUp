import isTrace, {type EvidenceTrace} from '../generated/trace.js'
import {auditBoard, parseEntries} from './blackboard.js'
import {decide} from './rule.js'
import {decode, serialize, sha256} from './index.js'
import equality from 'ajv/dist/runtime/equal.js'

// The CommonJS module is wrapped by Node ESM but unwrapped by the browser build.
const equal = (equality as {default?: typeof equality}).default ?? equality

const scripted = 'scripted append control, recorded answer reused'
const supplied = 'user-supplied, unverified'
const provider = 'local @iqidis/blackboard-mcp 0.2.4'

function requireMatch(ok: boolean) {
  if (!ok) throw Error('Inconsistent trace evidence.')
}

// Consistency is checkable offline. An export is not an attestation of origin.
export function checkTrace(value: unknown): EvidenceTrace {
  if (!isTrace(value)) throw Error('Invalid MarkFlip trace schema.')
  if (value.kind === 'memory') {
    const {event, disk, key, answer, result, transition, model, answerModel, origin} = value
    if (origin === supplied) {
      requireMatch(!event && !!disk && !!value.sha256 && !model && !answerModel &&
        !!value.sha256.previous === !!transition && !transition?.changed.length &&
        value.provider === 'unverified' && value.retrieval === 'unobserved' &&
        !value.ingestion.length && !value.separateExtractionControls)
    } else {
      requireMatch(!!event && value.provider === provider && !!value.ingestion.length && !!answerModel &&
        (origin === scripted ? !model && value.retrieval === 'recorded answer reused'
          : model === answerModel && value.retrieval === 'rendered pages supplied directly'))
    }
    if (event) {
      requireMatch(event.tools.includes('bb_get_state') && !!event.write === event.tools.includes('bb_add_entries'))
      requireMatch(equal(auditBoard(key, answer, event.entries, transition), result))
    }
    if (disk) requireMatch(equal(auditBoard(key, answer, disk, transition), result))
    for (const {observation, result: field, mode} of value.separateExtractionControls?.fields ?? []) {
      requireMatch(mode === observation.format && field.status !== 'INVALID' &&
        field.fieldId === observation.fieldId && field.sourceSha256 === observation.sourceSha256 &&
        field.page === observation.page && value.ingestion.some(doc =>
          doc.sha256 === observation.sourceSha256 && doc.page === observation.page))
    }
  } else if (value.kind === 'field') {
    const {key, observation, result} = value
    if (result.status === 'INVALID') throw Error('A field trace requires a completed check.')
    const decision = decide(key, observation)
    requireMatch(key.sourceSha256 === result.sourceSha256 && observation.sourceSha256 === key.sourceSha256 &&
      key.fieldId === result.fieldId && observation.fieldId === key.fieldId &&
      key.page === result.page && observation.page === key.page &&
      equal(decision, {status: result.status, reason: result.reason, matches: result.matches}))
  } else {
    const {tasks, summary} = value.result
    requireMatch(summary.total === tasks.length && new Set(tasks.map(t => t.task)).size === tasks.length &&
      summary.answers_correct === tasks.filter(t => t.answer === t.expected).length &&
      summary.fully_correct === tasks.filter(t => t.findings.length === 0).length)
  }
  return value
}

export function traceBytes(kind: EvidenceTrace['kind'], data: Record<string, unknown>) {
  return serialize(checkTrace({ ...data, version:'markflip-trace/v1', kind }))
}

export function boardTrace(data: Record<string, unknown>, writer: string | null, reader: string | null) {
  return traceBytes('memory', {
    ...data, provider: reader ? provider : 'unverified', model: writer, answerModel: reader,
    origin: writer ? 'recorded model run' : reader ? scripted : supplied,
    retrieval: writer ? 'rendered pages supplied directly' : reader ? 'recorded answer reused' : 'unobserved',
    reasoning: 'unobserved',
  })
}

function dateMap(value: unknown): Record<string, string> {
  if (!value || typeof value !== 'object' || Array.isArray(value) ||
      Object.values(value).some(v => typeof v !== 'string')) throw Error('Use an object of task IDs and dates.')
  return value as Record<string, string>
}

function snapshot(bytes: Uint8Array) {
  const board = decode(bytes, 'state')
  if (!board || typeof board !== 'object' || !('entries' in board)) throw Error('Expected state.json with entries.')
  // Discard unrelated vendor metadata, local paths and source notes before exporting.
  return parseEntries(board.entries)
}

export async function checkSnapshot(keyFile: Uint8Array, answerFile: Uint8Array, state: Uint8Array,
  previous?: Uint8Array) {
  const key = dateMap(decode(keyFile, 'key'))
  const answer = dateMap(decode(answerFile, 'answer'))
  const disk = snapshot(state)
  const transition = previous ? {previous:snapshot(previous), changed:[]} : undefined
  const result = auditBoard(key, answer, disk, transition)
  const bytes = boardTrace({
    stage: previous ? 'Repeat delivery' : 'Local snapshot', ingestion:[], event:null,
    key, answer, disk, transition, result,
    sha256:{key:await sha256(keyFile), answer:await sha256(answerFile), state:await sha256(state),
      previous:previous ? await sha256(previous) : undefined},
  }, null, null)
  return {result, bytes}
}
