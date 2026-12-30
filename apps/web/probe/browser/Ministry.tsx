import quick from '../../../../benchmarks/comparison/hosted-matter-mhi-amended-quick.json'
import thorough from '../../../../benchmarks/comparison/hosted-matter-mhi-amended-thorough.json'
import cases from '../../../../benchmarks/hosted-suite/cases.json'
import keys from '../../../../benchmarks/hosted-suite/keys.json'
import source from '../../../../benchmarks/lab/issuer.png'
import edits from '../../../../benchmarks/lab/always-edit.json'
import guarded from '../../../../benchmarks/lab/skip-unchanged.json'
import { gradeHostedReply } from '../core/hosted-suite'
import { encode } from '../core/index'

const repo = 'https://github.com/parthkharat20/IRYS---MarkUp/blob/main/'
const fixture = cases['mhi-amended']
const modes = [quick, thorough].map(run => ({
  ...run,
  ...gradeHostedReply(keys['mhi-amended'], encode(run.verbatim_visible_response), fixture.instruction),
}))
const labels: Record<string, string> = {
  bid_due: 'Bid submission', technical_open: 'Technical opening', internal_check: 'Internal review',
}

function timestamp(value: string) {
  const [date, time] = value.split(' ')
  if (!time || !Number.isFinite(Date.parse(date))) return value
  const short = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'UTC', day: 'numeric', month: 'short',
  }).format(new Date(date))
  return <time dateTime={value.replace(' ', 'T') + '+05:30'}>
    <span className="full-date">{date}</span><span className="short-date">{short}</span> {time}
  </time>
}

function repeatResult(run: typeof edits) {
  const { update, repeat } = run.stages
  const before = new Map(update.native.map(task => [task.uid_sha256, task.file_sha256]))
  return repeat.native.filter(task => before.get(task.uid_sha256) !== task.file_sha256).length
}

export function Ministry() {
  return <section className="panel replay ministry" aria-labelledby="matched-heading">
    <h2 id="matched-heading">Same two PDFs, same question</h2>
    <p>One fresh Irys Matter per mode, 29 December. Each score counts fields in one answer.</p>
    <figure>
      <img src={source} alt="Row 5 replaces 13 October with 10 November. Row 6 replaces 14 October with 11 November." />
      <figcaption>
        <a href={fixture.sources[1].url + '#page=1'}>Ministry addendum, page 1</a> · The
        <a href={fixture.sources[0].url + '#page=1'}> original notice</a> supplies the times. All dates in 2026, IST.
      </figcaption>
    </figure>
    <table>
      <thead><tr><th>Deadline</th><th>Reviewed</th>
        {modes.map(run => <th key={run.mode}>
          <a href={repo + 'benchmarks/comparison/' + run.screenshot}>{run.mode}</a>
          <span className={run.pass ? 'key-pass' : 'key-miss'}>{run.correct}/{run.total} {run.pass ? 'pass' : 'fail'}</span>
        </th>)}
      </tr></thead>
      <tbody>{modes[0].rows.map(({id,expected}, i) => <tr key={id}>
        <th scope="row">{labels[id]}</th><td>{timestamp(expected)}</td>
        {modes.map(run => <td key={run.mode} className={run.rows[i].pass ? 'key-pass' : 'obsolete'}>
          {timestamp(run.rows[i].answer)}
        </td>)}
      </tr>)}</tbody>
    </table>
    <p>Quick swapped the two dates. That also moved the internal review, which the prompt puts seven days before submission. Open either mode above for the screenshot.</p>
    <details>
      <summary>What happened in the task list?</summary>
      <p>These Irys chats only returned answers. To check saved deadlines, a separate local importer
        read the same documents and updated three tasks in Todoman. All three dates matched after the amendment.</p>
      <p>Sending it again changed <b>{repeatResult(edits)} of {edits.stages.repeat.native.length} files</b> with
        unconditional edits. Checking the due time before writing changed <b>{repeatResult(guarded)} of {guarded.stages.repeat.native.length} files</b>.
        Both runs kept the original task IDs. This was a maintainer test.</p>
      <a href={repo + 'benchmarks/lab/README.md'}>Inspect both task exports and the PDF controls</a>
    </details>
    <div className="row">
      <a href={repo + 'docs/HOSTED-IRYS.md#matched-pdf-runs'}>All replies and screenshots</a>
      <a href="./markflip-replay.zip" download>Download offline evidence</a>
    </div>
  </section>
}
