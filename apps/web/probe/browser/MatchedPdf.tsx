import cases from '../../../../benchmarks/hosted-suite/cases.json'
import keys from '../../../../benchmarks/hosted-suite/keys.json'
import captures from '../../../../benchmarks/matched-pdf/runs.json'
import { encode } from '../core/index'
import { gradeHostedReply } from '../core/hosted-suite'
import { matterCases } from '../core/scoreboard'

const evidence = 'https://github.com/parthkharat20/IRYS---MarkUp/blob/main/benchmarks/matched-pdf/'
const providers = { chatgpt: 'ChatGPT', claude: 'Claude', gemini: 'Gemini' }

export function MatchedPdf() {
  return <section aria-labelledby="matched-pdf-heading">
    <h3 id="matched-pdf-heading">ChatGPT, Claude and Gemini · Matched PDFs</h3>
    <p>These fresh chats used the same files in the same order and the exact Irys Matter prompts.
      Scores count fields in one reply against the frozen key. The West Bengal cutoff and IIT clock labels are disputed.
      <a href={evidence + 'README.md'}> Methods and side-by-side Irys results</a></p>
    <div className="tender-scroll" role="region" aria-label="Matched PDF scores" tabIndex={0}>
      <table>
        <thead><tr><th scope="col">Case</th>
          {Object.values(providers).map(name => <th scope="col" key={name}>{name}</th>)}
        </tr></thead>
        <tbody>{matterCases.map(id => <tr key={id}><th scope="row">{cases[id].title}</th>
          {Object.keys(providers).map(provider => <td key={provider}>
            {captures.filter(run => run.case_id === id && run.provider === provider)
              .sort((a, b) => a.attempt - b.attempt).map(run => {
                let score = 'Provider error'
                if (run.outcome === 'reply') {
                  try {
                    const grade = gradeHostedReply(keys[id], encode(run.raw_response), cases[id].instruction)
                    score = `${grade.correct}/${grade.total} ${grade.pass ? 'PASS' : 'FAIL'}`
                  } catch {
                    score = 'INVALID · response format'
                  }
                }
                return <div key={run.screenshot}>
                  <a href={evidence + run.screenshot}>{score}</a>
                  <small> · {run.model_at_send === run.model_at_completion
                    ? run.model_at_send : `${run.model_at_send} → ${run.model_at_completion}`}</small>
                </div>
              })}
          </td>)}
        </tr>)}</tbody>
      </table>
    </div>
    <p><a href={evidence + 'runs.json'}>Verbatim replies and input hashes</a></p>
  </section>
}
