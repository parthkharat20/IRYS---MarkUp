import cases from '../../../../benchmarks/hosted-suite/cases.json'
import rows from '../../../../benchmarks/hosted-suite/scoreboard.json'

const root = 'https://github.com/parthkharat20/IRYS---MarkUp/blob/main/'
const groups = [
  {
    title: 'Quick · PDF attachments',
    note: 'One original-only answer, one amendment, one repeat question and two fresh-pair answers. Uploaded bytes were not independently verified.',
    runs: rows.filter(row => row.provenance === 'Owner-transcribed' && row.delivery !== 'url'),
  },
  {
    title: 'Fresh chats · issuer URLs',
    note: 'Four tools received the same prompt and URLs. Provider-side bytes were unverified. Gemini displayed Neon at send and Helium High at completion.',
    runs: rows.filter(row => row.delivery === 'url'),
  },
  {
    title: 'Local agents · rendered pages',
    note: 'These verified artifacts grade two fields from a separate mixed-matter experiment.',
    runs: rows.filter(row => row.provenance === 'Verified artifact'),
  },
]

export function Scoreboard() {
  const unrun = Object.entries(cases).filter(([id]) => !rows.some(row => row.case === id))
  return <section id="hosted-scoreboard" className="panel replay" aria-labelledby="scoreboard-heading">
    <h2 id="scoreboard-heading">Recorded cross-tool scoreboard</h2>
    <p><strong>Hosted coverage is one tender.</strong> PDF attachments and issuer URLs are separate
      conditions. The records do not establish a matched cross-tool PDF comparison or a vendor ranking.</p>
    <p><strong>Owner-transcribed</strong> means the visible hosted reply was captured by the operator.
      <strong> Verified artifact</strong> means the local run has replayable artifacts. These grades
      cover answers. The availability of an independent task export is a separate question.</p>
    <div className="scoreboard-groups">
      {groups.map(group => <section key={group.title}>
        <h3>{group.title}</h3>
        <p>{group.note}</p>
        <ul>
          {group.runs.map(row => <li key={row.case + row.tool + row.artifact + row.delivery}>
            <div className="row">
              <strong>{row.tool}</strong>
              <strong>{row.correct}/{row.total} · {row.correct === row.total ? 'PASS' : 'FAIL'}</strong>
            </div>
            <span>{row.delivery} · {row.scope}</span>
            <div className="row">
              <span className="suite-badge">{row.provenance}</span>
              <a href={root + 'benchmarks/comparison/' + row.artifact}>View artifact</a>
            </div>
          </li>)}
        </ul>
      </section>)}
    </div>
    <p><b>Not yet run</b> · {unrun.map(([, fixture]) => fixture.title).join(' · ')}.</p>
    <p>Other tool and delivery combinations have no recorded grade.
      <a href={root + 'docs/HOSTED-COMPARISON-PLAN.md'}> Run a matched comparison</a></p>
  </section>
}
