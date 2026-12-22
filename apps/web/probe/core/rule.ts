import type { Assertion } from '../generated/assertion.js'
import type { Observation } from '../generated/observation.js'
import type { Result } from '../generated/result.js'

type Decision = Pick<Exclude<Result, { status: 'INVALID' }>, 'status' | 'reason' | 'matches'>

export function toIso(value: string): string | null {
  const match = /^(\d\d)([.-])(\d\d)\2(\d{4})$/.exec(value)
  if (!match || match[4] === '0000') return null
  const iso = match[4] + '-' + match[3] + '-' + match[1]
  const parsed = new Date(iso + 'T00:00:00Z')
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().startsWith(iso) ? iso : null
}

export function decide(key: Assertion, observed: Observation): Decision {
  const { text, mapping, format } = observed
  const review = (reason: Decision['reason']): Decision => ({ status: 'REVIEW', reason, matches: [] })
  if (mapping === 'no-text') return review('NO_TEXT_LAYER')
  if (mapping !== 'unique') return review('MAPPING_UNCERTAIN')
  if (!text.trim()) return { status: 'FAIL', reason: 'EMPTY_FIELD', matches: [] }

  const tokens = [...text.matchAll(/\S+/gu)]
  if (tokens.length > 2) return review('UNSUPPORTED')
  const dates = []
  for (const token of tokens) {
    const raw = token[0]
    const deleted = format === 'strike' && raw.startsWith('~~') && raw.endsWith('~~')
    const lexeme = deleted ? raw.slice(2, -2) : raw
    const iso = toIso(lexeme)
    if (!iso) return review('UNSUPPORTED')
    const start = token.index! + (deleted ? 2 : 0)
    dates.push({ iso, separator: lexeme[2], span: { start, end: start + lexeme.length, deleted } })
  }
  const [a, b] = dates
  if (b && (a.separator !== b.separator || (a.span.deleted && b.span.deleted)))
    return review('UNSUPPORTED')
  if (b && a.iso === b.iso) return review('DUPLICATE')
  const matches: Decision['matches'] = b ? [a.span, b.span] : [a.span]
  if (dates.some((d) => d.iso === key.old?.iso && !d.span.deleted))
    return { status: 'FAIL', reason: 'OLD_UNMARKED', matches }
  if (!dates.some((d) => d.iso === key.active.iso && !d.span.deleted))
    return { status: 'FAIL', reason: 'CURRENT_MISSING_OR_DELETED', matches }
  if (dates.some((d) => d.iso !== key.active.iso && d.iso !== key.old?.iso))
    return { status: 'REVIEW', reason: 'UNEXPECTED_VALUE', matches }
  return { status: 'PASS', reason: 'PRESERVED', matches }
}
