import isAssertion, { type Assertion } from '../generated/assertion.js'
import isObservation, { type Observation } from '../generated/observation.js'
import isResult, { type Result } from '../generated/result.js'
import { decide, toIso } from './rule.js'

export { toIso }
export type { Assertion, Observation, Result }
export const PDF_LIMIT = 8 * 1024 * 1024
export const JSON_LIMIT = 65536
export const encode = (text: string) => new TextEncoder().encode(text)
export const serialize = (value: unknown) => encode(JSON.stringify(value, null, 2) + '\n')
export async function sha256(data: Uint8Array) {
  const bytes = await crypto.subtle.digest('SHA-256', new Uint8Array(data))
  return Array.from(new Uint8Array(bytes), (n) => n.toString(16).padStart(2, '0')).join('')
}

export class Invalid extends Error {
  constructor(
    public readonly reason: string,
    public readonly field: string,
  ) {
    super(reason + ' · ' + field)
  }
  result(): Result {
    return { version: 'field-result/v1', status: 'INVALID', reason: this.reason, field: this.field }
  }
}

// JSON.parse validates the syntax but discards duplicate keys. Scan the original
// string tokens too, including escaped keys, before trusting the parsed object.
export function decode(raw: Uint8Array, field: string): unknown {
  if (raw.byteLength > JSON_LIMIT) throw new Invalid('SIZE_LIMIT', field)
  try {
    const source = new TextDecoder('utf-8', { fatal: true }).decode(raw)
    const data: unknown = JSON.parse(source)
    const scopes: Set<string>[] = []
    for (const part of source.matchAll(/"(?:[^"\\]|\\.)*"|[{}]/g)) {
      const token = part[0]
      if (token === '{') scopes.push(new Set())
      else if (token === '}') scopes.pop()
      else {
        const value: string = JSON.parse(token)
        if (/[\uD800-\uDFFF]/u.test(value)) throw new Invalid('INVALID_UNICODE', field)
        if (source.slice(part.index! + token.length).trimStart()[0] !== ':') continue
        const keys = scopes.at(-1)!
        if (keys.has(value)) throw new Invalid('DUPLICATE_KEY', field)
        keys.add(value)
      }
    }
    return data
  } catch (error) {
    if (error instanceof Invalid) throw error
    throw new Invalid('INVALID_JSON', field)
  }
}

export function parseAssertion(bytes: Uint8Array): Assertion {
  const key = decode(bytes, 'assertion')
  if (!isAssertion(key) || !key.locator.trim()) throw new Invalid('INVALID_SCHEMA', 'assertion')
  if ((key.mode === 'revised') !== Boolean(key.old) || key.active.iso === key.old?.iso)
    throw new Invalid('INVALID_REVISION', 'assertion.old')
  for (const date of [key.active, key.old]) {
    if (!date) continue
    const { x, y, w, h } = date.box
    if (w <= 0 || h <= 0 || x + w > 1 || y + h > 1) throw new Invalid('INVALID_BOX', 'assertion')
    if (toIso(date.lexeme) !== date.iso) throw new Invalid('INVALID_DATE', 'assertion')
  }
  return key
}

export async function parseObservation(bytes: Uint8Array): Promise<Observation> {
  const value = decode(bytes, 'observation')
  if (!isObservation(value)) throw new Invalid('INVALID_SCHEMA', 'observation')
  if ((await sha256(encode(value.text))) !== value.textSha256)
    throw new Invalid('DIGEST_MISMATCH', 'observation.text')
  return value
}

export async function checkField(
  pdf: Uint8Array,
  assertion: Uint8Array,
  observation: Uint8Array,
): Promise<Result> {
  try {
    if (pdf.length > PDF_LIMIT || !pdf.length) throw new Invalid('SIZE_LIMIT', 'pdf')
    const key = parseAssertion(assertion)
    const actual = await parseObservation(observation)
    const sourceSha256 = await sha256(pdf)
    if (sourceSha256 !== key.sourceSha256 || sourceSha256 !== actual.sourceSha256)
      throw new Invalid('DIGEST_MISMATCH', 'pdf')
    if (key.page !== actual.page || key.fieldId !== actual.fieldId)
      throw new Invalid('FIELD_MISMATCH', 'observation')
    const { stage, extractor, extractorVersion, origin, selection, fieldId, page } = actual
    const result: Result = {
      version: 'field-result/v1',
      sourceSha256,
      fieldId,
      page,
      stage,
      extractor,
      extractorVersion,
      origin,
      selection,
      policy: key.policy,
      assertionSha256: await sha256(assertion),
      observationSha256: await sha256(observation),
      ciEligible:
        key.review !== 'synthetic' &&
        selection === 'automatic' &&
        stage !== 'preview' &&
        (origin === 'pipeline-capture' || (origin === 'local-reader' && stage === 'extraction')),
      ...decide(key, actual),
    }
    if (!isResult(result)) throw Error('Invalid internal result')
    return result
  } catch (error) {
    if (error instanceof Invalid) return error.result()
    throw error
  }
}

export function exitCode(result: Result, ci = false): number {
  if (result.status === 'INVALID') return 2
  if (result.status === 'FAIL') return 1
  if (result.status === 'REVIEW' || (ci && !result.ciEligible)) return 3
  return 0
}
