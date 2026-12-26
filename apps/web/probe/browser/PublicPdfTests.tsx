import nagapattinamImage from '../../../../assets/readme/nagapattinam-review.png'
import barcImage from '../../../../assets/readme/aic-barc-review.png'
import sources from '../../../../benchmarks/browser-evidence/sources.json'
import prose from '../../../../benchmarks/browser-evidence/aic-barc-prose.json'
import stale from '../../../../benchmarks/browser-evidence/aic-barc-stale.json'
import revised from '../../../../benchmarks/browser-evidence/aic-barc-revised.json'
import { serialize } from '../core/index'
import { download } from './files'

const report = 'https://github.com/parthkharat20/IRYS---MarkUp/blob/main/docs/TEST-EVIDENCE.md'
const observations = [
  { name: 'prose', label: 'Extracted sentence with the time', trace: prose },
  { name: 'stale', label: 'Old and revised dates together', trace: stale },
  { name: 'revised', label: 'Revised date only', trace: revised },
] as const

function SourceLinks({ file, page, image }: { file: keyof typeof sources; page: number; image: string }) {
  const source = sources[file]
  return <>
    <div className="row">
      <a href={source.url + '#page=' + page} target="_blank" rel="noreferrer">Issuer PDF · page {page}</a>
      <a href={image} target="_blank" rel="noreferrer">Full-size screenshot</a>
    </div>
    <details className="pdf-source-hash">
      <summary>Source SHA-256</summary>
      <code>{source.sha256}</code>
    </details>
  </>
}

export function PublicPdfTests() {
  return <article className="proof">
    <div className="proof-intro">
      <h1>Verified PDF tests</h1>
      <p>Two public tender amendments tested on the live inspector. Reproduce the scan review
        and all three date-check outcomes with the same issuer files.</p>
      <div className="row">
        <a href="#inspector">Open the PDF inspector</a>
        <a href={report + '#reproduce-the-two-new-cases'} target="_blank" rel="noreferrer">Automated rerun commands</a>
        <a href="#evidence">Back to evidence</a>
      </div>
    </div>
    <div className="pdf-test-grid">
      <section className="panel replay">
        <h2>Nagapattinam scanned corrigendum</h2>
        <img className="pdf-test-image" src={nagapattinamImage}
          alt="Nagapattinam page 2 in MarkFlip beside the No text layer found review message." />
        <p><strong>Review required · No text layer found.</strong> The page rendered and the
          inspector withheld automatic approval.</p>
        <SourceLinks file="nagapattinam.pdf" page={2} image={nagapattinamImage} />
        <h3>Rerun in your browser</h3>
        <ol>
          <li>Download the issuer PDF and open it in the <a href="#inspector">inspector</a>.</li>
          <li>Go to page 2. Verify the revised receipt and opening rows are visible and the inspector requests review.</li>
        </ol>
      </section>
      <section className="panel replay">
        <h2>AIC BARC deadline extension</h2>
        <img className="pdf-test-image" src={barcImage}
          alt="AIC BARC page 3 with both dates marked and MarkFlip’s REVIEW · UNSUPPORTED verdict." />
        <p>The issuer moved the deadline from 9 to 16 September 2025. The first check uses
          the extracted sentence. The other two are manually prepared calendar-date controls.</p>
        <SourceLinks file="aic-barc.pdf" page={3} image={barcImage} />
        <ul className="pdf-test-results">
          {observations.map(({ name, label, trace }) => <li key={name}>
            <span>{label}</span>
            <strong>{trace.result.status} · {trace.result.reason}</strong>
            <button type="button" className="secondary"
              onClick={() => download(serialize(trace.observation), 'aic-barc-' + name + '-observation.json')}>
              Save {name} observation
            </button>
          </li>)}
        </ul>
        <h3>Rerun in your browser</h3>
        <ol>
          <li>Save the reviewed test and all three observations above.</li>
          <li>Download the issuer PDF, open it in the <a href="#inspector">inspector</a> and go to page 3.</li>
          <li>Use <b>Load test</b> for the reviewed JSON, then <b>Import observation (.json)</b> for each input.</li>
        </ol>
        <button type="button" className="secondary"
          onClick={() => download(serialize(prose.key), 'aic-barc-reviewed-test.json')}>Save reviewed test</button>
      </section>
    </div>
    <a href={report} target="_blank" rel="noreferrer">Read the verification report and original traces</a>
  </article>
}
