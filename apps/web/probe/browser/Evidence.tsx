import { useState, type FormEvent } from 'react'
import { Download, ExternalLink } from 'lucide-react'
import fresh from '../../../../benchmarks/comparison/fresh.json'
import sequence from '../../../../benchmarks/comparison/sequence.json'
import freshRun from '../../../../benchmarks/comparison/fresh-events.json'
import sequenceRun from '../../../../benchmarks/comparison/sequence-events.json'
import control from '../../../../benchmarks/comparison/control-events.json'
import scores from '../../../../benchmarks/comparison/results.json'
import manifest from '../../../../benchmarks/comparison/manifest.json'
import observations from '../../../../benchmarks/comparison/observations.json'
import fields from '../../../../benchmarks/comparison/fields.json'
import documentAudit from '../../../../benchmarks/comparison/addendum-audit.json'
import roadAudit from '../../../../benchmarks/comparison/rsha-audit.json'
import { boardTrace, checkSnapshot } from '../core/trace'
import { ShareTrial, TrialCounter } from './Trial'
import { Stream } from './Stream'
import { auditBoard } from '../core/blackboard'
import { serialize } from '../core/index'
import { readFile, download } from './files'

const guide = './methods.txt'
const repo = 'https://github.com/parthkharat20/IRYS---MarkUp'
const stages = ['Fresh', 'Original', 'Amendment', 'Repeat'] as const
const labels: Record<string, string> = {
  bid_due: 'Bid submission', internal_check: 'Team review', technical_open: 'Technical opening',
}
type Result = ReturnType<typeof auditBoard>

function Findings({ result, demo = false }: { result: Result; demo?: boolean }) {
  return <>
    <div className={'verdict ' + (result.pass ? 'good' : 'bad')} role="status">
      <strong>{result.pass ? 'PASS' : 'FAIL'}</strong>
      {result.answersCorrect}/{result.tasks.length} answers correct · {result.activeCount} active entries
    </div>
    <div className="tender-scroll" role="region" tabIndex={0} aria-label="Memory comparison">
      <table>
        <thead><tr><th>{demo ? 'Deadline · IST' : 'Deadline'}</th><th>Reviewed</th><th>Answer</th><th>Active in memory</th><th>Finding</th></tr></thead>
        <tbody>{result.tasks.map(row => <tr key={row.id}>
          <th scope="row">{demo ? labels[row.id] : row.id}</th>
          <td>{row.expected}</td><td>{row.answer}</td>
          <td>{row.active.map((value, i) => <div key={i} className={value !== row.expected ? 'obsolete' : ''}>{value}</div>)}</td>
          <td>{row.findings.length ? row.findings.join(' · ') : 'Matches'}</td>
        </tr>)}</tbody>
      </table>
    </div>
  </>
}

function LocalBoard() {
  const [result, setResult] = useState<Result>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [trace, setTrace] = useState<Uint8Array>()
  function clear() { setResult(undefined); setTrace(undefined); setError('') }
  async function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    clear()
    const data = new FormData(event.currentTarget)
    setBusy(true)
    try {
      const files = await Promise.all(['reviewed', 'answer', 'board'].map(async key => {
        const file = data.get(key)
        if (!(file instanceof File) || !file.size) throw Error('Select three JSON files.')
        return readFile(file)
      }))
      const previous = data.get('previous')
      const audit = await checkSnapshot(files[0], files[1], files[2],
        previous instanceof File && previous.size ? await readFile(previous) : undefined)
      setTrace(audit.bytes)
      setResult(audit.result)
    } catch (e) {
      setError((e as Error).message)
    } finally { setBusy(false) }
  }
  return <details className="panel bring">
    <summary>Check your own Blackboard export</summary>
    <p>Use a public test case and a deadline-only board. All files stay in this tab.
      Use YYYY-MM-DD for a date or YYYY-MM-DD HH:MM for a time in IST. Up to 64 KiB each.{' '}
      <a href={guide} target="_blank" rel="noreferrer">File examples</a></p>
    <form onSubmit={verify} onChange={clear} onReset={clear}>
      <fieldset disabled={busy}>
        <label>Reviewed deadlines<input required type="file" name="reviewed" accept=".json" /></label>
        <label>Separate answers<input required type="file" name="answer" accept=".json" /></label>
        <label>Blackboard state.json<input required type="file" name="board" accept=".json" /></label>
        <label>Before repeat (optional)<input type="file" name="previous" accept=".json" /></label>
        <p>For a repeated delivery, add the prior state.json. Every entry ID, label, value and status must stay the same.</p>
        <div className="row"><button className="primary">Check files</button>
          <button type="reset" className="secondary">Clear</button></div>
      </fieldset>
    </form>
    {error && <p role="alert">{error}</p>}
    {result && trace && <><Findings result={result} />
      <button className="secondary" onClick={() => download(trace, 'board-audit.json')}>
        Save local audit with dates</button>
      <ShareTrial result={{boundary:'state', caseId:'own-public-pdf', status:result.pass?'PASS':'FAIL',
        correct:result.tasks.filter(task => !task.findings.length).length,
        total:result.tasks.length, reviewCount:result.tasks.filter(task => task.answer === 'REVIEW').length}} />
    </>}
  </details>
}

export function Evidence() {
  const [index, setIndex] = useState(2)
  const [fault, setFault] = useState(false)
  const stage = stages[index]
  const scripted = fault && index > 1
  const run = index === 0 ? freshRun : scripted ? control : sequenceRun
  const event = run.events[Math.max(0, index - 1)]
  const answer = [fresh.fresh, sequence.original, sequence.update, sequence.repeat][index]
  const key = index === 1 ? scores.original : scores.revised
  const final = index === 0 || index === 3
  const result = auditBoard(key, answer, final ? run.disk : event.entries)
  const trace = {
    stage, key,
    ingestion: index === 1 ? [manifest.notice] : [manifest.notice, manifest.addendum],
    separateExtractionControls: index === 1 ? undefined : {fields, documentAudit},
    answer, event, disk: final ? run.disk : undefined, result,
  }
  return <article className="proof">
    <div className="proof-intro">
      <span>IRYS STATEFUL SWARMS · LOCAL BLACKBOARD MCP</span>
      <h1>Did the old deadline stay active?</h1>
      <p>The bid moved from 13 October to 10 November. Follow three dates from a Ministry of Heavy Industries
        amendment into an AI agent’s saved memory.</p>
      <div className="row">
        <a href="https://www.heavyindustries.gov.in/sites/default/files/2026-10/addendum_1_extension_of_bid_submission_date.pdf#page=1"
          target="_blank" rel="noreferrer">Read the amendment · rows 5–6 <ExternalLink size={14}/></a>
        <a href="#pdf-tests">See verified PDF tests</a>
      </div>
    </div>
    <section className="panel replay">
      <div className="row">
        <h2>Replay the recorded run</h2>
        <div className="row steps" role="group" aria-label="Delivery stage">
          {stages.map((name, i) => <button key={name} aria-pressed={index === i}
            className={index === i ? 'primary' : 'secondary'} onClick={() => {
              setIndex(i)
              if (i < 2) setFault(false)
            }}>{name}</button>)}
        </div>
      </div>
      <p>{[
        'A separate agent read both pages together in an empty workspace.',
        'The second agent saved the original notice before seeing the amendment.',
        'The same workspace received the amendment. Team review falls seven days before submission.',
        'The same workspace received the identical amendment again.',
      ][index]}</p>
      {index > 1 && <div className="row modes" role="group" aria-label="Write policy">
        <button aria-pressed={!scripted} onClick={() => setFault(false)}>Recorded agent</button>
        <button aria-pressed={scripted} onClick={() => setFault(true)}>Scripted append control</button>
      </div>}
      <p className="note">{scripted
        ? 'Deliberate fault · A script reused the agent’s dates and appended without retiring old entries. The agent did not make this error.'
        : index > 1 ? 'The agent replaced three entries, then skipped the duplicate write. The previous values remain in history.'
        : 'Three deadlines were saved on a new local board.'}</p>
      <Findings result={result} demo />
      <div className="row">
        <button className="secondary" onClick={() => download(boardTrace(trace,
          scripted ? null : 'gpt-6.2-sol', 'gpt-6.2-sol'), 'markflip-' + stage + '.json')}>
          <Download size={16} /> Save trace
        </button>
        <a href="./markflip-replay.zip" download>Download replay kit</a>
        <a href={guide} target="_blank" rel="noreferrer">Read the method</a>
        <a href={repo + '/tree/main/benchmarks/comparison'} target="_blank" rel="noreferrer">Raw runs on GitHub</a>
      </div>
      <p>Unzip the kit. Run <code>make blackboard</code> in the MarkFlip folder with Node 24,
        npm, Python 3.12 and Make. No API key required. The two FAIL lines are expected for the scripted control.</p>
      <p>This replay checks local memory. It cannot verify an external task update.
        {final ? ' Scored from the final file on disk.' : ' Scored from the MCP read-back.'}</p>
    </section>
    <LocalBoard />
    <Stream />
    <section className="panel replay">
      <h2>What survived extraction?</h2>
      <p>On the same Ministry amendment, pdfmux gave the full plain-text extraction a
        <strong> {documentAudit.verdict}</strong>. Its page-one record flags <code>{documentAudit.pages[0].flags[0]}</code> and
        reports {documentAudit.pages[0].extracted_chars} extracted characters for that page. MarkFlip checked three specific table cells.
        Two kept the cancelled date without a strike. Both checks used pdfplumber, with different outputs and rules.</p>
      <div className="tender-scroll" role="region" tabIndex={0} aria-label="Field comparison">
        <table>
          <thead><tr><th>Field</th><th>Plain cell</th><th>Plain check</th><th>With strikes</th><th>Marked check</th></tr></thead>
          <tbody>{fields.filter(f => f.mode === 'plain').map(({observation, result}) => {
            const marked = fields.find(f => f.mode === 'strike' && f.result.fieldId === result.fieldId)
            return <tr key={result.fieldId}><th scope="row">{result.fieldId}</th>
              <td>{observation.text.replace('\n',' · ')}</td><td>{result.status}</td>
              <td>{marked?.observation.text.split('\n').map(v =>
                <div key={v}>{v.startsWith('~~') ? <del>{v.slice(2,-2)}</del> : v}</div>)}</td>
              <td>{marked?.result.status}</td></tr>
          })}</tbody>
        </table>
      </div>
      <p>The agent above saw page images. These separate parser checks show what a text pipeline might lose.</p>
      <p>The roads scan received an overall <b>{roadAudit.verdict}</b>. Page 4 alone received
        a {roadAudit.pages[3].verdict} with <code>{roadAudit.pages[3].flags[0]}</code>. Its image contains
        deadlines, so the absence of text needs human review.</p>
      <a href="#inspector">Inspect your own PDF</a>
    </section>
    <section className="panel replay">
      <h2>What the model could read</h2>
      <p>One GPT-6.2-sol session per input format. Both sides must pass each fictional pair.
        An ambiguous mark requires review.</p>
      <div className="tender-scroll" role="region" tabIndex={0} aria-label="Reader comparison">
        <table>
          <thead><tr><th>Input</th><th>Changed</th><th>Cosmetic</th><th>Ambiguous</th><th>Ministry</th><th>Roads scan</th></tr></thead>
          <tbody>{Object.entries(scores.readers).map(([name, reader]) =>
            <tr key={name}><th scope="row">{name === 'pages' ? 'Page images' : 'Retrieved text'}</th>
              {(['change','cosmetic','ambiguous'] as const).map(k =>
                <td key={k}>{reader.counts[k].passed}/{reader.counts[k].total}</td>)}
              <td>{reader.public.ministry.pass ? 'PASS' : 'FAIL'}</td>
              <td>{reader.public.roads.pass ? 'PASS' : 'FAIL · review'}</td></tr>)}</tbody>
        </table>
      </div>
      <p>The text reader abstained on all 42 fictional files, including the clear ones.
        Both readers got the Ministry case right. The scanned roads page returned {observations.rsha.characters} characters
        and {observations.rsha.retrieved.length} text chunks. These are development examples.</p>
      <p>In a separate US Federal Register test, both readers found four comment dates and asked
        for review of two unspecified times. The notices stated the change in prose.</p>
      <div className="row">
        <button className="primary" onClick={() => location.hash = 'challenge'}>Try the blind challenge</button>
        <button className="secondary" onClick={() => download(serialize({manifest, observations, scores}), 'readers.json')}>Save reader results</button>
        <a href="./walkthrough.mp4">Watch the walkthrough</a>
      </div>
    </section>
    <TrialCounter />
    <section className="panel replay">
      <h2>Try this with your team</h2>
      <p>Test a public amendment, then try it again after changing your workflow. Share only the outcome
        and what you would change. Nothing is sent automatically.</p>
      <div className="row">
        <a href={repo + '/issues/new?template=trial.md'} target="_blank" rel="noreferrer">Report a trial on GitHub</a>
        <a href={repo + '/issues/new?template=case.md'} target="_blank" rel="noreferrer">Suggest a public case</a>
        <a href="./trial.txt" download>Download trial form</a>
        <a href="./case.txt" download>Download case template</a>
        <a href="#tender-audit">See the simulated task register</a>
      </div>
    </section>
  </article>
}
