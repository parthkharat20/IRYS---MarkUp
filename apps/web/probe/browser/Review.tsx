import { useRef, useState, useEffect } from 'react'
import {
  ArrowRight,
  Check,
  ClipboardCheck,
  Download,
  FileInput,
  Focus,
  ShieldAlert,
  Terminal,
  TriangleAlert,
  Undo2,
} from 'lucide-react'
import {
  checkField,
  encode,
  parseAssertion,
  parseObservation,
  serialize,
  sha256,
  toIso,
  type Assertion,
  type Observation,
  type Result,
} from '../core/index'
import { download, example, readFile, type Source } from './files'
import { ShareTrial } from './Trial'

import { traceBytes } from '../core/trace'
import type { DateCandidate } from './reader'
import { DocumentPane } from './DocumentPane'
import { Preview, Region } from './Inspection'

declare const __FICTIONAL_PDFS__: readonly string[]
const fictionalPdfs = new Set(__FICTIONAL_PDFS__)

type Saved = { key: Assertion; bytes: Uint8Array; sample: boolean }
type History = {
  result: Exclude<Result, { status: 'INVALID' }>
  bytes: Uint8Array
  observed: Observation
}
type Props = { source: Source; navigate: (n: number) => void; clear: () => void }

function DateCrop({ source, date }: { source: Source; date: Assertion['active'] }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const { canvas } = source.view
    const { x, y, w, h } = date.box
    const target = ref.current!
    const width = canvas.width * w,
      height = canvas.height * h
    target.width = Math.ceil(width + 12)
    target.height = Math.ceil(height + 12)
    target
      .getContext('2d')!
      .drawImage(
        canvas,
        x * canvas.width - 6,
        y * canvas.height - 6,
        width + 12,
        height + 12,
        0,
        0,
        width + 12,
        height + 12,
      )
  }, [source, date])
  return <canvas ref={ref} aria-label={'Source crop ' + date.lexeme} className="crop" />
}

function fileInput(
  name: string,
  handler: (data: Uint8Array) => Promise<void>,
  fail: (msg: string) => void,
) {
  return (
    <input
      hidden
      type="file"
      accept=".json,application/json"
      id={name}
      onChange={(e) => {
        const file = e.currentTarget.files?.[0]
        e.currentTarget.value = ''
        if (file)
          readFile(file)
            .then(handler)
            .catch((e) => fail(e.message))
      }}
    />
  )
}

export function Review({ source, navigate, clear }: Props) {
  const [dates, setDates] = useState(source.view.dates)
  const [focus, setFocus] = useState(-1)
  const [active, setActive] = useState('')
  const [old, setOld] = useState('')
  const [fixed, setFixed] = useState(false)
  const [locator, setLocator] = useState('')
  const [id, setId] = useState('')
  const [drawing, setDrawing] = useState(false)
  const [draft, setDraft] = useState({ x: 0.2, y: 0.4, w: 0.2, h: 0.04 })
  const [unclear, setUnclear] = useState(false)
  const [saved, setSaved] = useState<Saved>()
  const [error, setError] = useState('')
  const [revision, setRevision] = useState(1)
  const [previousId, setPreviousId] = useState('')
  const selected = active !== '' ? dates[Number(active)] : null
  const superseded = old !== '' && !fixed ? dates[Number(old)] : null
  const date = (d: DateCandidate) => ({ lexeme: d.lexeme, iso: toIso(d.lexeme)!, box: d.box })
  const valid =
    selected &&
    toIso(selected.lexeme) &&
    (fixed ||
      (superseded && toIso(superseded.lexeme) && toIso(superseded.lexeme) !== toIso(selected.lexeme)))
  const fieldId =
    id.trim() ||
    locator
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 64)
  const ready = valid && locator.trim() && /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/.test(fieldId)

  function choose(index: number) {
    setFocus(index)
    if (saved || unclear) return
    if (dates[index].hint === 'strike' && !fixed) setOld(String(index))
    else setActive(String(index))
  }
  function accept(bytes: Uint8Array, sample = false) {
    const key = parseAssertion(bytes)
    if (
      key.sourceSha256 !== source.digest ||
      key.page !== source.page ||
      key.rotation !== source.view.rotation
    )
      throw Error('This assertion belongs to a different document or page.')
    setError('')
    setSaved({ key, bytes, sample })
  }
  function freeze() {
    if (!ready || !selected) return
    const key: Assertion = {
      version: 'field-assertion/v1',
      sourceSha256: source.digest,
      review: source.demo || fictionalPdfs.has(source.digest) ? 'synthetic' : 'author',
      page: source.page,
      rotation: source.view.rotation,
      fieldId,
      mode: fixed ? 'fixed' : 'revised',
      testId: fieldId,
      revision: fieldId === previousId ? revision : 1,
      locator: locator.trim(),
      active: date(selected),
      old: superseded ? date(superseded) : null,
      policy: 'one-active-dmy/v1',
    }
    try {
      accept(serialize(key))
    } catch (e) {
      setError((e as Error).message)
    }
  }
  function select(label: string, value: string, update: (s: string) => void) {
    return (
      <label>
        {label}
        <select
          value={value}
          onChange={(e) => {
            const n = e.target.value
            update(n)
            setFocus(n === '' ? -1 : Number(n))
          }}
        >
          <option value="">Select a date</option>
          {dates.map((d, i) => (
            <option key={i} value={i}>
              {d.lexeme} · #{i + 1}
              {d.hint === 'strike' ? ' · possible strike' : ''}
            </option>
          ))}
        </select>
      </label>
    )
  }
  return (
    <div className="workspace">
      <DocumentPane
        {...{ source, navigate, clear, dates, focus, drawing, draft }}
        select={choose}
        onBox={setDraft}
      />
      <div className="inspector">
        {!saved && <Preview source={source} focus={focus} select={setFocus} />}
        {saved ? (
          <Results
            source={source}
            saved={saved}
            edit={() => {
              setPreviousId(saved.key.fieldId)
              setRevision(saved.key.revision + 1)
              setSaved(undefined)
            }}
          />
        ) : (
          source.view.text.trim() && (
            <section className="panel review">
              {drawing ? (
                <Region
                  box={draft}
                  onBox={setDraft}
                  cancel={() => setDrawing(false)}
                  save={(d) => {
                    setDates([...dates, d])
                    setFocus(dates.length)
                    setDrawing(false)
                  }}
                />
              ) : unclear ? (
                <div aria-live="polite">
                  <h2>Review required</h2>
                  <p>Check the original notice with a reviewer. No assertion was saved.</p>
                  <button className="secondary" onClick={() => setUnclear(false)}>
                    Return to review
                  </button>
                </div>
              ) : (
                <>
                  <div className="section-title">
                    <ClipboardCheck size={19} className="primary-text" />
                    <h2>Review a deadline</h2>
                    <button
                      className="link push"
                      onClick={() => document.getElementById('key-file')?.click()}
                    >
                      Load test
                    </button>
                    {fileInput('key-file', async (bytes) => accept(bytes), setError)}
                  </div>
                  <p>Confirm the dates against the original, then test an extraction.</p>
                  {!source.demo && <p>If a printed date is missing from the list, choose <strong>Mark a region</strong>.
                    Draw a box around the date, type it as printed and choose <strong>Add date</strong>.
                    Repeat for the old date if needed.</p>}
                  {source.demo && (
                    <button
                      className="sample"
                      onClick={() =>
                        example('sample-test.json', new AbortController().signal)
                          .then((bytes) => accept(bytes, true))
                          .catch((e) => setError(e.message))
                      }
                    >
                      Use the sample’s reviewed test <ArrowRight />
                    </button>
                  )}
                  <div className="grid">
                    <label>
                      Field name
                      <input
                        value={locator}
                        maxLength={160}
                        placeholder="e.g. Bid Due Date"
                        onChange={(e) => setLocator(e.target.value)}
                      />
                    </label>
                    <label>
                      Field ID
                      <input
                        value={id}
                        maxLength={64}
                        placeholder={fieldId || 'e.g. bid-due'}
                        onChange={(e) => setId(e.target.value)}
                      />
                    </label>
                    {select('Current date', active, setActive)}
                    {!fixed && select('Cancelled date', old, setOld)}
                  </div>
                  <div className="row">
                    <label className="checkbox">
                      <input
                        type="checkbox"
                        checked={fixed}
                        onChange={(e) => setFixed(e.target.checked)}
                      />
                      Unchanged field
                    </label>
                    <button className="link push" onClick={() => setDrawing(true)}>
                      <Focus />
                      Mark a region
                    </button>
                  </div>
                  {id && !/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/.test(fieldId) && (
                    <p role="alert">
                      Start the ID with a letter or number. Use only letters, digits, underscores and
                      hyphens.
                    </p>
                  )}
                  {selected && superseded && !valid && (
                    <p role="alert">Select two different, valid dates.</p>
                  )}
                  {error && <p role="alert">{error}</p>}
                  <div className="actions">
                    <button className="link muted" onClick={() => setUnclear(true)}>
                      I’m unsure
                    </button>
                    <button disabled={!ready} className="primary" onClick={freeze}>
                      Confirm dates
                      <ArrowRight />
                    </button>
                  </div>
                </>
              )}
            </section>
          )
        )}
      </div>
    </div>
  )
}

const reasons: Record<History['result']['reason'], string> = {
  OLD_UNMARKED: 'The cancelled date still appears without a deletion mark.',
  CURRENT_MISSING_OR_DELETED: 'The current date is missing or marked as deleted.',
  EMPTY_FIELD: 'The mapped field is empty.',
  PRESERVED: 'The current date survived without a competing active date.',
  UNSUPPORTED: 'Use an isolated numeric date cell. Prose, times and unsupported markup need review.',
  DUPLICATE: 'A date occurs more than once. Check the row mapping.',
  UNEXPECTED_VALUE: 'Another date is present. Confirm the field boundary.',
  NO_TEXT_LAYER: 'No text was captured on this page.',
  MAPPING_UNCERTAIN: 'A unique field could not be located.',
}

function Results({ source, saved, edit }: { source: Source; saved: Saved; edit: () => void }) {
  const { key, bytes } = saved
  const [text, setText] = useState('')
  const [history, setHistory] = useState<History[]>([])
  const [error, setError] = useState('')
  const [format, setFormat] = useState<Observation['format']>('plain')
  const [showText, setShowText] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const latest = error ? undefined : history[0]
  useEffect(() => heading.current?.focus({ preventScroll: true }), [])
  async function run(data: Uint8Array) {
    const result = await checkField(source.bytes, bytes, data)
    if (result.status === 'INVALID')
      throw Error('Invalid observation · ' + result.reason + ' · ' + result.field)
    const observed = await parseObservation(data)
    setError('')
    setHistory((prev) => [{ result, observed, bytes: data }, ...prev.slice(0, 4)])
  }
  async function manual() {
    const observed: Observation = {
      version: 'field-observation/v1',
      page: key.page,
      fieldId: key.fieldId,
      sourceSha256: source.digest,
      selection: 'manual',
      origin: 'manual',
      stage: 'preview',
      mapping: 'unique',
      format,
      text,
      extractor: 'Pasted excerpt',
      extractorVersion: '1',
      configSha256: await sha256(encode(format)),
      textSha256: await sha256(encode(text)),
    }
    await run(serialize(observed))
  }
  return (
    <>
      <section className="panel review">
        <div className="section-title">
          <Check size={19} className="success" />
          <h2 ref={heading} tabIndex={-1}>
            Reviewed test
          </h2>
          <button className="link push" onClick={edit}>
            <Undo2 />
            New review
          </button>
        </div>
        <p>
          {key.locator} · {key.fieldId} · v{key.revision} ·{' '}
          {key.review === 'synthetic' ? 'Fictional sample' : key.review + ' review'}
        </p>
        <div className="grid crops">
          {[key.active, key.old].map(
            (d, i) =>
              d && (
                <div key={i}>
                  <b>
                    {i ? 'Cancelled' : 'Current'} · {d.lexeme}
                  </b>
                  <DateCrop source={source} date={d} />
                </div>
              ),
          )}
        </div>
        <button className="primary full" onClick={() => download(bytes, 'reviewed.json')}>
          <Download />
          Save test
        </button>
        <details>
          <summary>
            <Terminal />
            Run in your build
          </summary>
          <p>
            Use the original PDF and a separately captured observation. The test file contains the
            reviewed dates. Keep it out of parser inputs.
          </p>
          <pre>
            node apps/web/probe/build/cli/main.js check --pdf source.pdf --assertion reviewed.json
            --observation observed.json --ci
          </pre>
        </details>
      </section>
      <section className="panel review">
        <div className="section-title">
          <FileInput size={18} className="primary-text" />
          <h2>Check an extraction</h2>
        </div>
        <p>Use the same field from your pipeline. The saved test stays fixed between runs.</p>
        {saved.sample && (
          <div className="sample-options">
            <b>Recorded local extractions · Fictional PDF</b>
            <div className="row">
              {['plain', 'strike'].map((kind, i) => (
                <button
                  key={kind}
                  className="secondary"
                  onClick={() =>
                    example('sample-' + kind + '.json', new AbortController().signal)
                      .then(run)
                      .catch((e) => setError(e.message))
                  }
                >
                  {i ? '2 · Preserve marks' : '1 · Plain text'}
                </button>
              ))}
            </div>
          </div>
        )}
        <button className="secondary full" onClick={() => document.getElementById('obs-file')?.click()}>
          Import observation (.json)
        </button>
        {fileInput('obs-file', run, setError)}
        <details>
          <summary>Paste a field manually</summary>
          <button className="link" onClick={() => setShowText(!showText)}>
            {showText ? 'Hide' : 'Show'} PDF.js text
          </button>
          {showText && <pre tabIndex={0}>{source.view.text}</pre>}
          <label>
            Observed date cell
            <textarea
              rows={3}
              maxLength={16384}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste the entire date cell, including old values."
            />
          </label>
          <label className="checkbox">
            <input
              type="checkbox"
              checked={format === 'strike'}
              onChange={(e) => setFormat(e.target.checked ? 'strike' : 'plain')}
            />
            Read ~~date~~ as deleted
          </label>
          <button className="secondary full" onClick={() => manual().catch((e) => setError(e.message))}>
            Check pasted field
          </button>
        </details>
        {error && <p role="alert">{error}</p>}
        <div aria-live="polite">
          {latest && (
            <div className={'outcome ' + latest.result.status}>
              <h3>
                {latest.result.status === 'PASS' ? (
                  <Check />
                ) : latest.result.status === 'REVIEW' ? (
                  <ShieldAlert />
                ) : (
                  <TriangleAlert />
                )}
                {latest.result.status} · {latest.result.reason}
              </h3>
              <p>{reasons[latest.result.reason]}</p>
              <small>
                {latest.observed.extractor} {latest.observed.extractorVersion} · {latest.result.origin}{' '}
                · {latest.result.stage} · {latest.result.ciEligible ? 'CI eligible' : 'Not CI eligible'}
              </small>
              <pre>{latest.observed.text || '(empty)'}</pre>
              <div className="row">
                <button
                  className="link"
                  onClick={() => download(serialize(latest.result), 'result.json')}
                >
                  Save result
                </button>
                <button
                  className="link push"
                  title="Includes raw field text"
                  onClick={() => download(latest.bytes, 'observed.json')}
                >
                  Save raw observation
                </button>
                <button className="secondary" onClick={() => download(traceBytes('field', {
                  key: saved.key, observation: latest.observed, result: latest.result,
                }), 'field-trace.json')}>Save field trace</button>
              </div>
              <ShareTrial key={latest.result.observationSha256 + ':' + history.length}
                simulated={source.demo || fictionalPdfs.has(source.digest) || saved.key.review === 'synthetic'}
                result={{boundary:'field',caseId:'own-public-pdf',status:latest.result.status,
                  correct:latest.result.status === 'PASS' ? 1 : 0,total:1,reviewCount:latest.result.status === 'REVIEW' ? 1 : 0}} />
            </div>
          )}
        </div>
        {history.length > (latest ? 1 : 0) && (
          <>
            <h3>Previous checks</h3>
            {history.slice(latest ? 1 : 0).map(({ observed: o, result: r }, i) => (
              <details key={i}>
                <summary>
                  {r.status} · {o.extractor} {o.extractorVersion} · {o.origin} · {o.stage}
                </summary>
                <p>{reasons[r.reason]}</p>
                <pre>{o.text || '(empty)'}</pre>
              </details>
            ))}
          </>
        )}
      </section>
    </>
  )
}
