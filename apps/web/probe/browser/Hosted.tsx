import { useState } from 'react'
import fresh from '../../../../benchmarks/comparison/hosted-attachments-mhi.json'
import sequence from '../../../../benchmarks/comparison/hosted-sequence-mhi.json'
import keys from '../../../../benchmarks/hosted-suite/keys.json'
import {gradeAnswers} from '../core/hosted-suite'
import {serialize} from '../core/index'
import {download} from './files'
import { TrialCounter } from './Trial'
import { Ministry } from './Ministry'
import { Scoreboard } from './Scoreboard'
import {SuiteGrader} from './SuiteGrader'

const root = 'https://github.com/parthkharat20/IRYS---MarkUp/blob/main/'
const original = keys['mhi-original']
const revised = keys['mhi-amended']
const labels = {bid_due:'Bid submission', technical_open:'Technical opening', internal_check:'Internal review'}
type Task = keyof typeof labels
const stages = [
  {name:'Original', key:original, answer:sequence.stages[0].answers_ist, files:'Original notice uploaded'},
  {name:'Amendment', key:revised, answer:sequence.stages[1].answers_ist, files:'Addendum uploaded in the same chat'},
  {name:'Repeat question', key:revised, answer:sequence.stages[2].answers_ist, files:'Same question and chat attachments'},
  {name:'Fresh pair', key:revised,
    answer:Object.fromEntries(fresh.answer_rows.map(row => [row.task,row.answer_ist])),
    files:'Both PDFs uploaded in a separate fresh chat'},
]
const tasks = Object.keys(labels) as Task[]
const correct = (stage: typeof stages[number]) => gradeAnswers(stage.key, stage.answer).correct

export function Hosted({ pickPdf }: { pickPdf: () => void }) {
  const [step, setStep] = useState(1)
  const stage = stages[step]
  const count = correct(stage)
  return <article className="proof">
    <div className="proof-intro">
      <span>MARKFLIP · TENDER DEADLINE CHECK</span>
      <h1>The bid was due 10 November. Irys Quick answered 11 November.</h1>
      <p>That was the day bids would open. Compare the reply with the Ministry’s own table, then check a deadline yourself.</p>
      <div className="row">
        <button className="start-link" onClick={pickPdf}>Check my PDF</button>
        <a href="#hosted-runner">Grade an AI answer</a>
        <a href="#hosted-scoreboard">See all results</a>
      </div>
    </div>
    <Ministry />
    <SuiteGrader />
    <section className="panel replay" aria-label="Hosted answer comparison">
      <h2>Earlier Quick chats</h2>
      <p>These runs used a different prompt. The first three steps share a chat. Fresh pair used another chat. Uploaded file hashes were unverified.</p>
      <div className="row steps" role="group" aria-label="Hosted trial stage">
        {stages.map((item,i) => <button key={item.name} aria-pressed={i === step}
          className={i === step ? 'primary' : 'secondary'} onClick={() => setStep(i)}>
          {item.name} · {correct(item)}/{tasks.length}
        </button>)}
      </div>
      <p>{stage.files} · Quick mode · IST</p>
      <div className={'verdict ' + (count === tasks.length ? 'good' : 'bad')} role="status">
        <strong>{count === tasks.length ? 'PASS' : 'FAIL'}</strong> {count}/{tasks.length} reviewed deadlines matched
      </div>
      <div className="tender-scroll" role="region" tabIndex={0} aria-label="Reviewed and observed deadlines">
        <table>
          <thead><tr><th>Deadline</th><th>Reviewed</th><th>Workbench answer</th></tr></thead>
          <tbody>{tasks.map(task => <tr key={task}>
            <th scope="row">{labels[task]}</th><td>{stage.key[task]}</td>
            <td className={stage.key[task] === stage.answer[task] ? '' : 'obsolete'}>{stage.answer[task]}</td>
          </tr>)}</tbody>
        </table>
      </div>
      <p>Page 1 of the addendum puts 10 November on the bid row and 11 November on technical opening.
        The internal review is calculated seven days before submission. This is one development case.
        The result measures answer accuracy. Internal causes and external task state were unobserved.</p>
    </section>
    <section className="panel replay" id="hosted-reproduce">
      <h2>Repeat the earlier chat in Workbench</h2>
      <ol>
        <li>Verify the issuer PDFs with the hash checks in the grader below. Start a new private Quick chat. Upload the <a href="https://www.heavyindustries.gov.in/sites/default/files/2026-07/nit.pdf">original notice</a> and send the prompt below.</li>
        <li>In the same chat, attach only the <a href="https://www.heavyindustries.gov.in/sites/default/files/2026-10/addendum_1_extension_of_bid_submission_date.pdf">addendum</a> and send the exact prompt again.</li>
        <li>Send the same question once more with the existing attachments. Grade all three values against the reviewed table above.</li>
      </ol>
      <details><summary>Show exact prompt</summary><p>{fresh.prompt}</p></details>
      <div className="row">
        <button className="secondary" onClick={() => download(serialize({fresh,sequence}), 'hosted-answers.json')}>Download recorded answers</button>
        <a href={root + 'docs/HOSTED-DEMO.md#rerun-in-workbench'}>Full judge instructions</a>
        <a href="#evidence">Run the separate memory replay</a>
      </div>
    </section>
    <TrialCounter hosted />
    <Scoreboard />
    <section className="panel replay" aria-labelledby="downloads-heading">
      <h2 id="downloads-heading">Use MarkFlip in your workflow</h2>
      <p>The Chrome extension opens the on-device PDF inspector. The Python SDK checks separate reviewed deadlines, assistant answers and task snapshots.</p>
      <div className="row">
        <a href="./markflip-extension.zip" download>Download Chrome extension</a>
        <a href="./markflip-0.1.0-py3-none-any.whl" download>Download Python SDK</a>
        <a href="https://youtu.be/PGDrySKGW6E">Watch the 92-second submission video</a>
        <a href="#pdf-tests">See verified PDF tests</a>
        <a href={root + 'docs/INSTALL.md'}>Installation and examples</a>
      </div>
    </section>
  </article>
}
