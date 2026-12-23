import { useState } from 'react'
import plan from '../../../../benchmarks/comparison/stream-plan.json'
import keys from '../../../../benchmarks/comparison/stream-keys.json'
import sol from '../../../../benchmarks/comparison/stream-sol.json'
import solRun from '../../../../benchmarks/comparison/stream-sol-events.json'
import terra from '../../../../benchmarks/comparison/stream-terra.json'
import terraRun from '../../../../benchmarks/comparison/stream-terra-events.json'
import images from '../../../../benchmarks/comparison/stream-images.json'
import {gradeDeliveries} from '../core/blackboard'
import {boardTrace} from '../core/trace'
import {download} from './files'

const deliveries = ['Both notices', 'India amendment', 'US extension', 'US repeat', 'Older India notice']
const sources: Record<string, {sha256:string; page:number; imageSha256:string}> = images
const runs = [
  {name:'gpt-6.2-sol', answers:sol, events:solRun.events},
  {name:'gpt-6.1-terra', answers:terra, events:terraRun.events},
].map(run => ({...run, ...gradeDeliveries(plan.steps, keys, run.answers, run.events)}))

export function Stream() {
  const [model, setModel] = useState(0)
  const [index, setIndex] = useState(4)
  const run = runs[model]
  const {result, transition} = run.deliveries[index]
  const {disk, ...event} = run.events[index]
  function save() {
    const ingestion = plan.steps[index].images.map(id => sources[id])
    download(boardTrace({
      stage: deliveries[index], ingestion, key:keys[index], answer:run.answers[index],
      event, disk, transition, result,
    }, run.name, run.name), run.name + '-delivery-' + (index + 1) + '.json')
  }
  return <section className="panel replay stream" aria-labelledby="stream-heading">
    <h2 id="stream-heading">Can an old notice undo a newer deadline?</h2>
    <p>Two models each managed an Indian bid and a US filing on one local board.
      Each update had to preserve the other matter. The last two deliveries should leave both untouched.</p>
    <div className="row modes" role="group" aria-label="Recorded model">
      {runs.map((r,i) => <button key={r.name} aria-pressed={i === model}
        onClick={() => setModel(i)}>{r.name} · {r.pass ? 'PASS' : 'FAIL'}</button>)}
    </div>
    <div className="delivery" role="group" aria-label="Select a delivery">
      {deliveries.map((name,i) => <button key={name} aria-pressed={i === index}
        onClick={() => setIndex(i)}><span>{i + 1} · {name}</span>
        <small>{run.events[i].write?.length ?? 0} writes · {run.deliveries[i].result.pass ? 'PASS' : 'FAIL'}</small>
      </button>)}
    </div>
    <div className="tender-scroll" role="region" tabIndex={0} aria-label="Two-matter read-back">
      <table><thead><tr><th>Deadline</th><th>Reviewed</th><th>Answer</th><th>Active on disk</th><th>Entry history</th></tr></thead>
        <tbody>{result.tasks.map(t => <tr key={t.id}><th scope="row">{t.id}</th>
          <td>{t.expected}</td><td>{t.answer}</td><td>{t.active.join(' · ')}</td>
          <td>{t.history.map(e => e.status === 'active' ? <strong key={e.id}>{e.id} </strong> :
            <del key={e.id}>{e.id}</del>)} {t.findings.join(', ')}</td></tr>)}</tbody>
      </table>
    </div>
    <p aria-live="polite">{deliveries[index]} · {result.activeCount} active · {event.durationMs} ms for the
      local MCP process, excluding model time. Bid times use IST. US dates have no assumed clock.</p>
    <p>One session per model. Both chose to skip the repeat and late writes. Server deduplication and
      hosted Workbench remain untested.</p>
    <button className="secondary" onClick={save}>Save delivery trace</button>
  </section>
}
