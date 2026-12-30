import records from '../../../../benchmarks/irys-controls/runs.json'
import cases from '../../../../benchmarks/hosted-suite/cases.json'
import keys from '../../../../benchmarks/hosted-suite/keys.json'
import { gradeHostedReply } from '../core/hosted-suite'
import { encode } from '../core/index'

const evidence = 'https://github.com/parthkharat20/IRYS---MarkUp/blob/main/benchmarks/irys-controls/'
const variants = [
  ['issuer', 'Issuer PDF'],
  ['reexport', 'Re-export, page unchanged'],
  ['without-lines', 'Strike lines removed'],
  ['without-old', 'Old dates and strike lines removed'],
] as const
const modes = ['Quick', 'Thorough'] as const
const id = 'mhi-amended'

const scores = new Map(records.map(run => {
  const grade = gradeHostedReply(keys[id], encode(run.raw_response), cases[id].instruction)
  return [`${run.mode}/${run.arm}`, { screenshot: run.screenshot, grade }]
}))

export function ControlRuns() {
  return <section aria-labelledby="control-heading">
    <h3 id="control-heading">What changed when we edited the addendum?</h3>
    <p>One new private Irys Matter per version and mode, with the same original notice and prompt.
      Removing the old dates and strike lines together changed the Quick result.
      <a href={evidence + 'README.md'}> Read the method and limits</a>.</p>
    <div className="tender-scroll" role="region" aria-label="Controlled Irys PDF scores" tabIndex={0}>
      <table>
        <thead><tr><th scope="col">Addendum</th>{modes.map(mode => <th scope="col" key={mode}>{mode}</th>)}</tr></thead>
        <tbody>{variants.map(([arm, label]) => <tr key={arm}>
          <th scope="row">{label}</th>
          {modes.map(mode => {
            const score = scores.get(`${mode}/${arm}`)
            return <td key={mode}>{score
              ? <a href={evidence + score.screenshot}>{score.grade.correct}/{score.grade.total} {score.grade.pass ? 'PASS' : 'FAIL'}</a>
              : 'Not run'}</td>
          })}
        </tr>)}</tbody>
      </table>
    </div>
  </section>
}
