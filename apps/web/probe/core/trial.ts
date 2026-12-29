import options from '../../../../benchmarks/trials/options.json' with {type:'json'}

export const trialOptions = options
export type TrialRun = { tool: string; delivery: string; run: number; elapsedSeconds: number | null }
export type TrialResult = {
  boundary: 'answer' | 'field' | 'state'
  caseId: string
  status: 'PASS' | 'FAIL' | 'REVIEW'
  correct: number
  total: number
  reviewCount: number
}
export const defaultRun: TrialRun = {tool: 'Other', delivery: 'unspecified', run: 1, elapsedSeconds: null}

export function trialReceipt(result: TrialResult, run: TrialRun, version: string, caseIds: readonly string[], simulated = false) {
  // Build the public object field by field. It never carries an observation or a filename.
  return {
    schema: options.schema,
    publicationConsent: true,
    origin: simulated ? 'Simulated' : 'Community self-reported',
    appVersion: version,
    boundary: result.boundary,
    caseId: caseIds.includes(result.caseId) ? result.caseId : options.caseFallback,
    status: result.status,
    correct: result.correct,
    total: result.total,
    reviewCount: result.reviewCount,
    tool: options.tools.includes(run.tool) ? run.tool : defaultRun.tool,
    delivery: options.deliveries.includes(run.delivery) ? run.delivery : defaultRun.delivery,
    run: run.run,
    elapsedSeconds: run.elapsedSeconds,
  }
}

export type TrialReceipt = ReturnType<typeof trialReceipt>

export const ownPdfStatement = 'I chose my own public PDF and checked a field in MarkFlip.'

// Keep the optional self-report outside the v1 receipt. It cannot prove independence.
export function issueUrl(receipt: TrialReceipt, ownPdf = false) {
  const title = `[Trial] ${receipt.caseId} · ${receipt.boundary}`
  const statement = ownPdf && receipt.boundary === 'field' && receipt.origin === 'Community self-reported'
    ? ownPdfStatement + '\n\n' : ''
  const body = statement + 'I consent to publication of this redacted result.\n\n```json\n' +
    JSON.stringify(receipt, null, 2) + '\n```\n'
  const params = new URLSearchParams({template: 'trial.md', title, body})
  return 'https://github.com/parthkharat20/IRYS---MarkUp/issues/new?' + params
}
