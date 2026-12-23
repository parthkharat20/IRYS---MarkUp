import { useState } from 'react'
import initial from '../../../../benchmarks/tender-audit/barc-register.json'
import reviewed from '../../../../benchmarks/tender-audit/barc-register-reviewed.json'
import initialFile from '../../../../benchmarks/tender-audit/barc-register.json?url'
import reviewedFile from '../../../../benchmarks/tender-audit/barc-register-reviewed.json?url'
import sources from '../../../../benchmarks/tender-audit/sources.json'
import {traceBytes} from '../core/trace'
import {download} from './files'

const guide = './tender-guide.txt'
const labels: Record<string, string> = {
  online_bid: 'Submit online bid',
  physical_deposit: 'Deliver physical bid security (EMD)',
  cover_opening: 'Attend technical opening',
}

function timestamp(value: string) {
  return value.slice(0, 16).replace('T', ' · ')
}

export function TenderDemo({ openInspector }: { openInspector: () => void }) {
  const [after, setAfter] = useState(false)
  const report = after ? reviewed : initial
  return (
    <article className="tender-demo">
      <div className="tender-intro">
        <p className="tender-context">Bid operations · BARC corrigendum 3</p>
        <h1>Did the tender amendment reach the task list?</h1>
        <p>
          The public notice moved the online bid, physical bid security and technical opening.
          Check the dates extracted from the PDF against the dates your team would work from.
        </p>
        <a href={sources.barc.url + '#page=1'} target="_blank" rel="noreferrer">Open issuer PDF, page 1</a>
      </div>
      <section className="panel tender-audit" aria-labelledby="audit-heading">
        <div className="headline">
          <div>
            <h2 id="audit-heading">Deadline reconciliation</h2>
            <p>Real issuer dates · Simulated task register · All times IST</p>
          </div>
          <div className="row" role="group" aria-label="Task snapshot">
            <button className={after ? 'secondary' : 'primary'} aria-pressed={!after}
              onClick={() => setAfter(false)}>Original snapshot</button>
            <button className={after ? 'primary' : 'secondary'} aria-pressed={after}
              onClick={() => setAfter(true)}>Corrected snapshot</button>
          </div>
        </div>
        <p className="tender-summary" role="status">
          <strong>{report.summary.answers_correct}/{report.summary.total}</strong> extracted dates correct
          <span aria-hidden="true"> · </span>
          <strong>{report.summary.fully_correct}/{report.summary.total}</strong> tasks match the amendment
        </p>
        <div className="tender-scroll" tabIndex={0} role="region" aria-label="Deadline comparison table">
          <table>
            <thead><tr><th>Task</th><th>Extracted deadline</th><th>Register deadline</th><th>Finding</th></tr></thead>
            <tbody>
              {report.tasks.map((task) => (
                <tr key={task.task}>
                  <th scope="row">{labels[task.task]}</th>
                  <td>{timestamp(task.answer)}</td>
                  <td>{timestamp(task.active)}</td>
                  <td>{task.findings.length
                    ? <strong className="tender-stale">Stale task</strong>
                    : <span className="tender-match">Matches</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          {after
            ? 'The corrected snapshot changes only the physical deposit. The same PDF and extraction now agree with all three tasks.'
            : 'The physical deposit still says 20 February. The notice moved it to 27 February at 14:00. The online bid and technical opening already match.'}
        </p>
        <a href={after ? reviewedFile : initialFile} download>Download this audit report</a>
        <button className="secondary" onClick={() => download(
          traceBytes('register', {result:report}), 'register-trace.json')}>Save register trace</button>
      </section>
      <div className="tender-next">
        <section className="panel">
          <h2>Check the input</h2>
          <p>See what the PDF conversion kept before those dates enter a task system.</p>
          <button className="secondary" onClick={openInspector}>Open PDF inspector</button>
        </section>
        <section className="panel">
          <h2>Reproduce the audit</h2>
          <p>Use the issuer PDFs, exact file hashes and separate task CSVs to rerun the checks.</p>
          <a href={guide} target="_blank" rel="noreferrer">Open reproduction guide</a>
        </section>
      </div>
    </article>
  )
}
