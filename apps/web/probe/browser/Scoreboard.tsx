import {captures, groupRuns} from '../core/scoreboard'
import cases from '../../../../benchmarks/hosted-suite/cases.json'
import rows from '../../../../benchmarks/hosted-suite/scoreboard.json'

const root = 'https://github.com/parthkharat20/IRYS---MarkUp/blob/main/'
const {pdf, url, pages} = groupRuns(rows, captures)
const groups = [
  {
    title: 'Matched Matter PDFs',
    note: 'Same files and prompt per tender. One fresh private Matter per mode. Local hashes checked before upload. Provider copies unverified.',
    runs: pdf.filter(row => captures[row.artifact].matter),
  },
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
  return <section id="hosted-scoreboard" className="panel replay" aria-labelledby="scoreboard-heading">
    <h2 id="scoreboard-heading">Recorded cross-tool scoreboard</h2>
    <p><strong>Hosted coverage · {hostedCases.size} of {Object.keys(cases).length} case IDs.</strong> The original and amended Ministry cases share one tender. Attachments and URLs are separate
      conditions. The records do not establish a matched cross-tool PDF comparison or a vendor ranking.</p>
    <p><strong>Browser capture</strong> links the visible reply and screenshot from the owner’s trial.
      <strong> Owner-transcribed</strong> means the visible hosted reply was captured by the operator.
      <strong> Verified artifact</strong> means the local run has replayable artifacts. These grades
      cover answers. The availability of an independent task export is a separate question.</p>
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
              {captures[row.artifact].matter && <a href={root + 'benchmarks/comparison/' + row.artifact.replace('.json', '.jpg')}>Screenshot</a>}
              <a href={root + 'benchmarks/comparison/' + row.artifact}>View artifact</a>
            </div>
          </li>)}
        </ul>
      </section>)}
    </div>
    {unrun.length > 0 && <p><b>Not yet run</b> on hosted tools · {unrun.map(([, fixture]) => fixture.title).join(' · ')}.</p>}
    <p>Other tool and delivery combinations have no recorded grade.
      <a href={root + 'docs/HOSTED-COMPARISON-PLAN.md'}> Run a matched comparison</a></p>
  </section>
}
