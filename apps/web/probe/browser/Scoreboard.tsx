import { useState } from 'react'
import cases from '../../../../benchmarks/hosted-suite/cases.json'
import rows from '../../../../benchmarks/hosted-suite/scoreboard.json'
import { trialOptions } from '../core/trial'

const root = 'https://github.com/parthkharat20/IRYS---MarkUp/blob/main/benchmarks/comparison/'
const tools = [...trialOptions.tools, 'gpt-6.2-sol', 'gpt-6.1-terra']

export function Scoreboard() {
  const [delivery, setDelivery] = useState('same-chat-append')
  return <section className="panel replay" aria-labelledby="scoreboard-heading">
    <h2 id="scoreboard-heading">Recorded cross-tool scoreboard</h2>
    <p>Each cell reports its own denominator. Local page-image runs cover two Ministry fields and hosted runs cover three. They use different prompts and delivery workflows.</p>
    <label>Scoreboard delivery <select value={delivery} onChange={event => setDelivery(event.target.value)}>
      {trialOptions.deliveries.slice(0, 5).map(item => <option key={item}>{item}</option>)}
    </select></label>
    <div className="tender-scroll scoreboard" role="region" tabIndex={0} aria-label="Recorded runs by tool and case">
      <table>
        <thead><tr><th scope="col">Case</th>{tools.map(tool => <th scope="col" key={tool}>{tool}</th>)}</tr></thead>
        <tbody>{Object.entries(cases).map(([id, fixture]) => <tr key={id}>
          <th scope="row">{fixture.title}</th>
          {tools.map(tool => {
            const recorded = rows.filter(row => row.case === id && row.tool === tool && row.delivery === delivery)
            return <td key={tool}>{recorded.length ? recorded.map(row => <div key={row.artifact}>
              <strong>{row.correct}/{row.total} · {row.correct === row.total ? 'PASS' : 'FAIL'}</strong>
              <span className="suite-badge">{row.provenance}</span>
              <a href={root + row.artifact}>{row.scope}</a>
            </div>) : <span>Not yet run</span>}</td>
          })}
        </tr>)}</tbody>
      </table>
    </div>
  </section>
}
