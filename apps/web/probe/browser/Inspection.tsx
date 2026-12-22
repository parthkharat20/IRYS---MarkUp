import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, Copy, FileCode2, FileSearch, ScanLine, TriangleAlert } from 'lucide-react'
import type { Source } from './files'
import type { DateCandidate } from './reader'
import { toIso } from '../core/index'

export function Preview({
  source,
  focus,
  select,
}: {
  source: Source
  focus: number
  select: (i: number) => void
}) {
  const { view } = source
  const [copied, setCopied] = useState(false)
  const [failed, setFailed] = useState(false)
  const area = useRef<HTMLDivElement>(null)
  const hit = view.dates.findIndex((d) => d.hint === 'strike')
  const target = focus >= 0 ? focus : hit
  useEffect(() => {
    const el = area.current
    const line = el?.querySelector<HTMLElement>('[data-hit="' + target + '"]')
    if (el && line) el.scrollTop = line.offsetTop - el.clientHeight * 0.43
  }, [target])
  const positions = new Map(view.dates.map((date, i) => [date.offset, i]))
  let cursor = 0
  const lines = view.text.split('\n').map((line) => {
    const parts = line.split(/(\d\d[.-]\d\d[.-]\d{4})/g).map((s) => {
      const n = positions.get(cursor)
      cursor += s.length
      return {s, n}
    })
    cursor += 1
    return parts
  })
  return (
    <section className="panel extract" aria-label="Text preview">
      <div className="panel-head">
        <FileCode2 className="primary-text" size={19} />
        <strong>Extracted text</strong>
        <span className="meta">PDF.js {view.version}</span>
        {view.text.trim() && (
          <button
            className="icon push"
            aria-label="Copy extracted text"
            title="Copy extracted text"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(view.text)
                setCopied(true)
                setTimeout(() => setCopied(false), 1700)
              } catch {
                setFailed(true)
              }
            }}
          >
            {copied ? <Check /> : <Copy />}
          </button>
        )}
      </div>
      {failed && <small role="alert">Clipboard unavailable. Select the preview to copy.</small>}
      {view.text.trim() ? (
        <>
          <div ref={area} className="code" tabIndex={0} aria-label="Plain text from PDF.js">
            {lines.map((line, index) => (
              <div className="line" key={index}>
                <span aria-hidden="true">{index + 1}</span>
                <code>
                  {line.map(({s,n}, i) => {
                    if (i % 2 !== 1 || n === undefined || s !== view.dates[n].lexeme) return s
                    return (
                      <button
                        key={i}
                        className={'token ' + view.dates[n].hint + (n === focus ? ' picked' : '')}
                        onClick={() => select(n)}
                        data-hit={n}
                      >
                        {s}
                      </button>
                    )
                  })}
                </code>
              </div>
            ))}
          </div>
          {hit !== -1 ? (
            <div className="notice">
              <TriangleAlert size={18} />
              <div>
                <strong>Possible lost strikethrough</strong>
                <p>
                  The page appears to cross out{' '}
                  <button className="link" onClick={() => select(hit)}>
                    {view.dates[hit].lexeme}
                  </button>
                  . The extracted text shows it as an ordinary date.
                </p>
              </div>
            </div>
          ) : (
            <div className="tip">
              <FileSearch size={17} />
              {view.dates.length
                ? 'Check the page for marks that plain text may have lost.'
                : 'No supported date located automatically. You can select a region manually.'}
            </div>
          )}
        </>
      ) : (
        <div className="empty">
          <ScanLine />
          <span className="tag">Review required</span>
          <h2>No text layer found</h2>
          <p>
            PDF.js returned no text on page {source.page}. Read the rendered page or try an OCR-capable
            pipeline. This page cannot pass automatically.
          </p>
        </div>
      )}
    </section>
  )
}

type Box = DateCandidate['box']
export function Region({
  box,
  onBox,
  save,
  cancel,
}: {
  box: Box
  onBox: (box: Box) => void
  save: (date: DateCandidate) => void
  cancel: () => void
}) {
  const [raw, setRaw] = useState('')
  const valid = toIso(raw) && box.w > 0 && box.h > 0 && box.x + box.w <= 1 && box.y + box.h <= 1
  return (
    <div className="region">
      <h2>Locate a date</h2>
      <p>
        Draw a box around one date on the page, or enter its position as a percentage from the top left.
      </p>
      <label>
        Printed date
        <input
          value={raw}
          placeholder="DD-MM-YYYY"
          maxLength={10}
          onChange={(e) => setRaw(e.target.value)}
        />
      </label>
      <div className="bounds">
        {(['x', 'y', 'w', 'h'] as const).map((key, i) => (
          <label key={key}>
            {['Left', 'Top', 'Width', 'Height'][i]} %
            <input
              type="number"
              min="0"
              max="100"
              step="0.1"
              value={Number((box[key] * 100).toFixed(2))}
              onChange={(e) =>
                onBox({ ...box, [key]: Math.max(0, Math.min(100, Number(e.target.value))) / 100 })
              }
            />
          </label>
        ))}
      </div>
      <div className="actions">
        <button className="secondary" onClick={cancel}>
          Cancel
        </button>
        <button
          className="primary"
          disabled={!valid}
          onClick={() => save({ lexeme: raw, box, hint: 'uncertain' })}
        >
          Add date
          <ArrowRight />
        </button>
      </div>
    </div>
  )
}
