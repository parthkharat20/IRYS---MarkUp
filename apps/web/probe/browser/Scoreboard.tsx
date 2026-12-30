import { ControlRuns } from './ControlRuns'
import { MatchedPdf } from './MatchedPdf'
import {captures, groupRuns, matterCases, reviewNotes} from '../core/scoreboard'
import cases from '../../../../benchmarks/hosted-suite/cases.json'
import rows from '../../../../benchmarks/hosted-suite/scoreboard.json'

const root = 'https://github.com/parthkharat20/IRYS---MarkUp/blob/main/'
const {pdf, url, pages} = groupRuns(rows, captures)
const matched = pdf.filter(row => captures[row.artifact].matter)
const passes = matched.filter(row => row.correct === row.total).length
const flagged = matched.filter(row => reviewNotes[row.case] && row.correct !== row.total).length
const groups = [
  {
    title: 'Earlier PDF chats',
    note: 'Each score counts fields in one reply. Repeated questions used the same chat. Uploaded bytes were not independently verified.',
    runs: pdf.filter(row => !captures[row.artifact].matter),
  },
  {
    title: 'Issuer URLs',
    note: 'Provider-side bytes were unverified. Gemini displayed Neon at send and Helium High at completion.',
    runs: url,
  },
  {
    title: 'Local agents · rendered pages',
    note: 'Separate mixed-matter experiment. Only submission and opening were graded here.',
    runs: pages,
  },
]
const hostedCases = new Set([...pdf, ...url].map(row => row.case))
const unrun = Object.entries(cases).filter(([id]) => !hostedCases.has(id))

export function Scoreboard() {
  return <section tabIndex={-1} id="hosted-scoreboard" className="panel replay" aria-labelledby="scoreboard-heading">
    <h2 id="scoreboard-heading">Recorded cross-tool scoreboard</h2>
    <p><strong>Hosted coverage · {hostedCases.size} of {Object.keys(cases).length} case IDs.</strong> The original and amended Ministry cases share one tender. Attachments and URLs are separate
      conditions. The matched PDF tests cover six development cases and one account per tool.</p>
    <p><strong>Browser capture</strong> links the visible reply and screenshot from the owner’s trial.
      <strong> Owner-transcribed</strong> means the visible hosted reply was captured by the operator.
      <strong> Verified artifact</strong> means the local run has replayable artifacts. These grades
      cover answers. The availability of an independent task export is a separate question.</p>
    <MatchedPdf />
    <ControlRuns />
    <h3>Matched Matter PDFs · 29 Dec 2026</h3>
    <p>One private Matter per mode and case. Same prompt and files within each pair.
      Local hashes checked before upload. Provider copies unverified.</p>
    <p><strong>{passes} of {matched.length} replies matched every field.</strong> Of the {matched.length - passes} misses,
      {' '}{flagged} involve disputed labels. Scores below count fields in one reply against the frozen key.</p>
    <div className="matter-grid">
      {matterCases.map(id => <section key={id}>
        <h4>{cases[id].title}</h4>
        {reviewNotes[id] && <p className="key-note">{reviewNotes[id]}{' '}
          <a href={root + 'docs/HOSTED-IRYS.md#label-review'}>Inspect source rows</a></p>}
        <ul>
          {matched.filter(row => row.case === id).map(row => {
            const url = root + 'benchmarks/comparison/' + row.artifact
            const pass = row.correct === row.total
            return <li key={row.artifact}>
              <strong>{row.tool}</strong>
              <b className={pass ? 'key-pass' : 'key-miss'}>{row.correct}/{row.total} fields · {pass ? 'PASS' : 'FAIL'}</b>
              <span>{row.scope.replace(/^.*Private Matter /, '')} · {row.provenance}</span>
              <div className="row"><a href={url.replace('.json', '.jpg')}>Screenshot</a>
                <a href={url}>Reply JSON</a></div>
            </li>
          })}
        </ul>
      </section>)}
    </div>
    {unrun.map(([id, fixture]) => <p key={id}><b>Not yet run</b> on hosted tools · {fixture.title}.
      {id === 'rajasthan' && ' The issuer timed out before upload. Neither mode received a grade.'}</p>)}
    <div className="scoreboard-groups">
      {groups.map(group => <section key={group.title}>
        <h3>{group.title} · {group.runs.length} observations</h3>
        <p>{group.note}</p>
        <ul>
          {group.runs.map(row => <li key={row.case + row.tool + row.artifact + row.delivery}>
            <div className="row">
              <strong>{captures[row.artifact].display ?? row.tool}</strong>
              <strong>{row.correct}/{row.total} fields · {row.correct === row.total ? 'PASS' : 'FAIL'}</strong>
            </div>
            <span>{cases[row.case as keyof typeof cases].title} · {captures[row.artifact].context}</span>
            <span>{row.delivery} · {row.scope}</span>
            <div className="row">
              <span className="suite-badge">{row.provenance}</span>
              <a href={root + 'benchmarks/comparison/' + row.artifact}>View artifact</a>
            </div>
          </li>)}
        </ul>
      </section>)}
    </div>
    <p>Other tool and delivery combinations have no recorded grade.
      <a href={root + 'docs/HOSTED-COMPARISON-PLAN.md'}> Run a matched comparison</a></p>
  </section>
}
