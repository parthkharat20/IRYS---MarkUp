import { useState } from 'react'
import cases from '../../../../benchmarks/hosted-suite/cases.json'
import ledger from '../../../../benchmarks/trials/ledger.json'
import { version } from '../../package.json'
import { defaultRun, issueUrl, ownPdfStatement, trialOptions, trialReceipt, type TrialResult, type TrialRun } from '../core/trial'
import { serialize } from '../core/index'
import { download } from './files'

export function CopyText({ text, label }: {text: string; label: string}) {
  const [message, setMessage] = useState('')
  return <div className="copy-action">
    <button className="secondary" onClick={async () => {
      try { await navigator.clipboard.writeText(text); setMessage('Copied.') }
      catch { setMessage('Clipboard unavailable. Select and copy the text manually.') }
    }}>{label}</button>
    <small aria-live="polite">{message}</small>
  </div>
}

export function RunFields({value, onChange, hosted = false}: {
  value: TrialRun; onChange: (value: TrialRun) => void; hosted?: boolean
}) {
  const deliveries = hosted ? trialOptions.deliveries.slice(0, 5) : trialOptions.deliveries
  return <div className="run-fields">
    <label>Tool / model<select value={value.tool} onChange={event => onChange({...value, tool:event.target.value})}>
      {trialOptions.tools.map(tool => <option key={tool}>{tool}</option>)}
    </select></label>
    <label>Delivery<select value={value.delivery} onChange={event => onChange({...value, delivery:event.target.value})}>
      {deliveries.map(delivery => <option key={delivery}>{delivery}</option>)}
    </select></label>
    <label>Run #<input type="number" min="1" max="999" step="1" required value={value.run || ''}
      onChange={event => onChange({...value, run:event.target.valueAsNumber || 0})} /></label>
    <label>Elapsed time (sec, optional)<input type="number" min="0" max="86400" step="any" value={value.elapsedSeconds ?? ''}
      onChange={event => onChange({...value, elapsedSeconds: Number.isFinite(event.target.valueAsNumber) ?
        event.target.valueAsNumber : null})} /></label>
  </div>
}

export function validRun(run: TrialRun) {
  return Number.isInteger(run.run) && run.run >= 1 && run.run <= 999 &&
    (run.elapsedSeconds === null || (Number.isFinite(run.elapsedSeconds) && run.elapsedSeconds >= 0 && run.elapsedSeconds <= 86400))
}

export function ShareTrial({result, run, simulated = false}: {result: TrialResult; run?: TrialRun; simulated?: boolean}) {
  const [consent, setConsent] = useState(false)
  const [ownPdf, setOwnPdf] = useState(false)
  const [metadata, setMetadata] = useState(defaultRun)
  const settings = run ?? metadata
  const receipt = trialReceipt(result, settings, version, Object.keys(cases), simulated)
  return <section className="trial-share">
    <h3>Share anonymized result</h3>
    <p>The receipt contains counts and run settings. Posting an issue makes your GitHub username public. Keep files and raw text private.</p>
    {simulated && <p>This receipt is labelled Simulated and is excluded from the external run count.</p>}
    {!run && <RunFields value={metadata} onChange={setMetadata} />}
    <label className="trial-consent"><input type="checkbox" checked={consent}
      onChange={event => {setConsent(event.target.checked); setOwnPdf(false)}} /> I consent to publishing this redacted result.</label>
    {consent && !validRun(settings) && <p role="alert">Enter a run number from 1 to 999 and an elapsed time from 0 to 86400 seconds, or leave time blank.</p>}
    {consent && validRun(settings) && <>
      {!simulated && result.boundary === 'field' && <label className="trial-consent">
        <input type="checkbox" checked={ownPdf} onChange={event => setOwnPdf(event.target.checked)} />
        {ownPdfStatement} (Optional, added only to the GitHub draft.)
      </label>}
      <details><summary>Preview public receipt</summary><pre>{JSON.stringify(receipt, null, 2)}</pre></details>
      <div className="row">
        <CopyText label="Copy summary" text={JSON.stringify(receipt, null, 2)} />
        <button className="secondary" onClick={() => download(serialize(receipt), 'markflip-trial-receipt.json')}>Download JSON receipt</button>
        <a href={issueUrl(receipt, ownPdf)} target="_blank" rel="noreferrer">Open pre-filled GitHub issue</a>
      </div>
      {!simulated && result.boundary === 'field' &&
        <small>Review the draft and submit it on GitHub to share. A saved receipt stays on your device.</small>}
    </>}
  </section>
}

export function TrialCounter({hosted = false}: {hosted?: boolean}) {
  const count = ledger.runs.length
  return <aside className="panel trial-counter">
    <strong>{count} verified external {count === 1 ? 'run' : 'runs'}{count ? '' : ' yet'}</strong>
    <a href={hosted ? '#hosted-runner' : './#hosted'} onClick={hosted ? event => {
      event.preventDefault()
      document.getElementById('hosted-runner')?.scrollIntoView()
      document.getElementById('suite-case')?.focus({preventScroll:true})
    } : undefined}>{count ? 'Run a case' : 'Submit the first'}</a>
    <small>Consented reports reviewed by the maintainer.</small>
  </aside>
}
