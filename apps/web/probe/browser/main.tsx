import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { CircleHelp, FileUp, Fingerprint, LockKeyhole, ShieldCheck, Upload, X } from 'lucide-react'
import '@fontsource-variable/inter'
import '@fontsource-variable/space-grotesk'
import './style.css'
import logo from './logo.svg'
import { readPage, type PageView } from './reader'
import { example, loadExample, readFile, type DocumentFile, type Source } from './files'
import { sha256 } from '../core/index'
import { Review } from './Review'
import { PageCanvas } from './DocumentPane'
import { TenderDemo } from './TenderDemo'
import { Hosted } from './Hosted'
import './evidence.css'

const PublicPdfTests = lazy(async () => ({default: (await import('./PublicPdfTests')).PublicPdfTests}))
const Evidence = lazy(async () => ({default: (await import('./Evidence')).Evidence}))

function route() {
  switch (location.hash) {
    case '#challenge': return 'challenge'
    case '#evidence': return 'evidence'
    case '#pdf-tests': return 'pdf-tests'
    case '#tender-audit': return 'tender'
    case '#inspector': return 'inspector'
    default: return 'hosted'
  }
}

function Challenge() {
  const [pages, setPages] = useState<PageView[]>([])
  const [choice, setChoice] = useState('')
  const [error, setError] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      const docs = []
      for (const n of ['a', 'b', 'c'])
        docs.push(await loadExample('pair-' + n + '.pdf', controller.signal))
      setPages(docs)
    }
    load().catch(() => {
      if (!controller.signal.aborted) setError(true)
    })
    return () => controller.abort()
  }, [])
  if (error) return <p role="alert">Could not open the challenge files.</p>
  if (!pages.length) return <p role="status">Reading three fictional pages…</p>
  const same = pages.every((page) => page.text === pages[0].text)
  return (
    <article className="proof landing">
    <div className="proof-intro">
      <span>MARKFLIP · DOCUMENT AGENT TESTING</span>
      <h1>Did your agent retire the old deadline?</h1>
      <p>Try a 15-second reading test. Then check what an agent saved after a real amendment.</p>
      <div className="row">
        <a href="#evidence">See the recorded runs</a>
        <a href="#inspector">Check a PDF</a>
        <a href="./walkthrough.mp4">Watch demo</a>
      </div>
    </div>
    <section className="challenge panel">
      <span className="tag">Fictional control · Case 07</span>
      <h2>Which number is still in effect?</h2>
      <p>
        Choose from the extracted text, then see the original pages.
      </p>
      <pre>{pages[0].text}</pre>
      <div className="row">
        {['72', '24', 'Can’t tell'].map((answer) => (
          <button
            key={answer}
            className={choice === answer ? 'primary' : 'secondary'}
            onClick={() => setChoice(answer)}
          >
            {answer}
          </button>
        ))}
      </div>
      {choice && (
        <div aria-live="polite">
          <h3>{same ? 'Identical text, different answers' : 'These extractions differ'}</h3>
          <p>
            {same && (choice === 'Can’t tell' ? 'Right. The text alone cannot tell you. ' :
              'The text alone cannot establish that. ')}
            The first document keeps 72. Moving the strike changes the second answer to 24. A cosmetic
            edit on the third page leaves 72 in effect.
          </p>
          <div className="trio">
            {pages.map((page, i) => (
              <figure key={i}>
                <PageCanvas canvas={page.canvas} />
                <figcaption>
                  {['Original · 72', 'Strike moved · 24', 'Cosmetic edit · 72'][i]}
                </figcaption>
              </figure>
            ))}
          </div>
          <p>
            Exact text equality across all three documents · <b>{same ? 'Yes' : 'No'}</b>. Use a
            rendered page or an extraction that preserves the marks.
          </p>
          <button className="primary" onClick={() => location.hash = 'evidence'}>
            Follow a real amendment into AI memory
          </button>
        </div>
      )}
    </section>
    </article>
  )
}

function App() {
  const [source, setSource] = useState<Source>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [workspace, setWorkspace] = useState(route)
  useEffect(() => {
    function navigate() {
      setWorkspace(route())
      const target = document.getElementById(location.hash.slice(1))
      if (target && location.hash.startsWith('#hosted-')) {
        target.focus({ preventScroll: true })
        target.scrollIntoView()
      } else window.scrollTo(0, 0)
    }
    navigate()
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  const [drag, setDrag] = useState(false)
  const upload = useRef<HTMLInputElement>(null)
  const help = useRef<HTMLDialogElement>(null)
  const job = useRef<AbortController | null>(null)
  function clear() {
    job.current?.abort()
    setBusy(false)
    setSource(undefined)
    setError('')
  }
  async function open(input: File | DocumentFile | null = null, page = 1) {
    clear()
    const controller = new AbortController()
    job.current = controller
    const { signal } = controller
    setBusy(true)
    try {
      const bytes =
        input instanceof File
          ? await readFile(input, true)
          : (input?.bytes ?? (await example('amendment.pdf', signal)))
      signal.throwIfAborted()
      const digest = await sha256(bytes)
      const view = await readPage(bytes, page, signal)
      if (!signal.aborted)
        setSource({
          bytes,
          view,
          digest,
          page,
          name: input?.name ?? 'Amendment notice.pdf',
          demo: input instanceof File ? false : (input?.demo ?? true),
        })
    } catch (e) {
      if (!signal.aborted) setError((e as Error).message)
    } finally {
      if (!signal.aborted) setBusy(false)
    }
  }
  useEffect(() => {
    if (workspace === 'inspector' && !source && !busy) void open()
    if (workspace !== 'inspector' && busy) clear()
  }, [workspace])
  useEffect(() => () => job.current?.abort(), [])
  function inspector() {
    location.hash = 'inspector'
  }
  const select = (file?: File) => {
    if (file) void open(file)
  }
  return (
    <>
      <header>
        <div className="wrap bar">
          <div className="brand">
            <img src={logo} alt="" width="34" height="34" />
            MarkFlip
          </div>
          <nav aria-label="Workspace">
            <button className={workspace === 'hosted' ? 'on' : ''} onClick={() => location.hash = 'hosted'}>
              Hosted result
            </button>
            <button className={workspace === 'inspector' ? 'on' : ''} onClick={inspector}>
              Inspector
            </button>
            <button
              className={workspace === 'challenge' ? 'on' : ''}
              disabled={busy}
              onClick={() => location.hash = 'challenge'}
            >
              Blind challenge
            </button>
            <button className={workspace === 'evidence' || workspace === 'pdf-tests' ? 'on' : ''} onClick={() => location.hash = 'evidence'}>
              Evidence
            </button>
            <button className={workspace === 'tender' ? 'on' : ''} onClick={() => location.hash = 'tender-audit'}>
              Tender demo
            </button>
          </nav>
          <span className="safe push">
            <LockKeyhole />
            PDFs stay on device
          </span>
          <button
            className="icon"
            aria-label="How it works"
            title="How it works"
            onClick={() => help.current?.showModal()}
          >
            <CircleHelp />
          </button>
        </div>
      </header>
      <main className="wrap">
        <div
          hidden={workspace !== 'inspector'}
          onDragOver={(e) => {
            e.preventDefault()
            setDrag(true)
          }}
          onDragLeave={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node)) setDrag(false)
          }}
          onDrop={(e) => {
            e.preventDefault()
            setDrag(false)
            select(e.dataTransfer.files[0])
          }}
        >
          <ol className="inspector-steps" aria-label="PDF review steps">
            <li>Pick PDF &amp; review field</li>
            <li>Compare extraction or paste the date field</li>
            <li>Export &amp; report result</li>
          </ol>
          <div className="headline">
            <div>
              <h1>PDF inspector</h1>
              <p>Choose <strong>Open PDF</strong> to inspect a public notice of your choice.
                Check one revised date. Your document stays in this tab.{' '}
                <a href="https://github.com/parthkharat20/IRYS---MarkUp/blob/main/docs/PILOT.md" target="_blank" rel="noreferrer">Pilot instructions</a></p>
              <p><a href="#challenge">Try the blind test</a> or <a href="./walkthrough.mp4">watch the walkthrough</a>.</p>
              <p>For clocks or date formats outside the numeric day-month-year field check,{' '}
                <a href="https://github.com/parthkharat20/IRYS---MarkUp/issues/new?template=breaking-doc.yml"
                  target="_blank" rel="noreferrer">report a public document format</a>.</p>
            </div>
            <div className="row">
              {!source?.demo && (
                <button className="secondary" onClick={() => open()}>
                  Try sample
                </button>
              )}
              <input
                hidden
                type="file"
                id="pdf-file"
                ref={upload}
                accept=".pdf,application/pdf"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file && workspace !== 'inspector') {
                    setWorkspace('inspector')
                    inspector()
                  }
                  select(file)
                  e.target.value = ''
                }}
              />
              <button className="primary" onClick={() => upload.current?.click()}>
                <Upload />
                Open PDF
              </button>
            </div>
          </div>
          {drag && <div className="drop">Drop your PDF to inspect it locally</div>}
          {busy ? (
            <div className="empty panel" role="status">
              <ScanSpinner />
              Reading this page…
              <button className="secondary" onClick={clear}>
                Cancel
              </button>
            </div>
          ) : source ? (
            <Review source={source} clear={clear} navigate={(n) => open(source, n)} />
          ) : (
            <div className="empty panel">
              <FileUp />
              <h2>Choose a PDF or drop it here</h2>
              {error && <p role="alert">{error}</p>}
              <p>Public documents up to 8 MiB and 200 pages. Inspect pages 1–20 in this tab.</p>
              <button className="secondary" onClick={() => upload.current?.click()}>
                Choose file
              </button>
            </div>
          )}
          <footer>
            <ShieldCheck />
            On-device processing · 8 MiB / first 20 pages
            {source && (
              <span className="push digest" title={source.digest}>
                <Fingerprint />
                SHA-256 {source.digest.slice(0, 12)}…
              </span>
            )}
          </footer>
        </div>
        {workspace === 'challenge' && <Challenge />}
        {workspace === 'hosted' && <Hosted pickPdf={() => upload.current?.click()} />}
        {workspace === 'evidence' && <Suspense fallback={<p>Loading recorded runs…</p>}><Evidence /></Suspense>}
        {workspace === 'pdf-tests' && <Suspense fallback={<p>Loading PDF tests…</p>}><PublicPdfTests /></Suspense>}
        {workspace === 'tender' && <TenderDemo openInspector={inspector} />}
      </main>
      <dialog ref={help}>
        <div className="section-title">
          <h2>How it works</h2>
          <button aria-label="Close" className="icon push" onClick={() => help.current?.close()}>
            <X />
          </button>
        </div>
        <ol>
          <li>
            <b>Inspect.</b> Compare the page with local PDF.js text. Coloured boxes are suggestions.
            Only isolated numeric dates are highlighted.
          </li>
          <li>
            <b>Review.</b> Use the notice legend to select the current and cancelled dates. Save the
            test separately from the parser output.
          </li>
          <li>
            <b>Check.</b> Import a capture or paste an entire date cell. A visible old date without a
            deletion marker fails this policy. Recheck the same test after a pipeline change.
          </li>
        </ol>
        <p>
          Use public documents. Files remain in memory until cleared or closed. Exports include
          information from the document. This tool does not check legal deadlines or update calendars.
        </p>
        <a href="./methods.txt" target="_blank" rel="noreferrer">
          Agent replay and evaluation guide
        </a>
      </dialog>
    </>
  )
}
function ScanSpinner() {
  return <span className="spinner" />
}
createRoot(document.getElementById('root')!).render(<App />)
