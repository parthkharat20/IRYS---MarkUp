import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { ChevronLeft, ChevronRight, FileText, Minus, Plus, Scan, X } from 'lucide-react'
import type { Source } from './files'
import { maxPages, type DateCandidate } from './reader'

export function PageCanvas({ canvas }: { canvas: HTMLCanvasElement }) {
  const holder = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const host = holder.current!
    host.replaceChildren(canvas)
    return () => host.replaceChildren()
  }, [canvas])
  return <div ref={holder} className="sheet" />
}

type Box = DateCandidate['box']
export const styleBox = (b: Box) => ({
  left: b.x * 100 + '%',
  top: b.y * 100 + '%',
  width: b.w * 100 + '%',
  height: b.h * 100 + '%',
})
type Props = {
  source: Source
  navigate: (page: number) => void
  clear: () => void
  dates: DateCandidate[]
  focus: number
  select: (i: number) => void
  drawing: boolean
  onBox: (box: Box) => void
  draft?: Box
}
export function DocumentPane({
  source,
  navigate,
  clear,
  dates,
  focus,
  select,
  drawing,
  onBox,
  draft,
}: Props) {
  const { page, view } = source
  const [zoom, setZoom] = useState(100)
  const start = useRef<{ x: number; y: number } | null>(null)
  const paper = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const pane = scroller.current
    const target = paper.current?.querySelector<HTMLElement>('[data-index="' + focus + '"]')
    if (target && pane) {
      const pos = target.getBoundingClientRect(),
        frame = pane.getBoundingClientRect()
      pane.scrollTop += pos.top - frame.top - frame.height / 2
      pane.scrollLeft += pos.left - frame.left - frame.width / 2 + pos.width / 2
    }
  }, [focus, zoom])
  function point(e: PointerEvent) {
    const b = paper.current!.getBoundingClientRect()
    const bound = (n: number) => Math.max(0, Math.min(1, n))
    return { x: bound((e.clientX - b.left) / b.width), y: bound((e.clientY - b.top) / b.height) }
  }
  function drag(e: PointerEvent<HTMLDivElement>) {
    if (!start.current) return
    const a = start.current,
      b = point(e)
    onBox({
      x: Math.min(a.x, b.x),
      y: Math.min(a.y, b.y),
      w: Math.abs(a.x - b.x),
      h: Math.abs(a.y - b.y),
    })
  }
  return (
    <section className="panel document" aria-label="Source document">
      <div className="panel-head">
        <FileText className="primary-text" size={19} />
        <strong className="filename" title={source.name}>
          {source.name}
        </strong>
        {source.demo && <span className="tag">Fictional sample</span>}
        <button
          className="icon push"
          aria-label="Clear document"
          title="Clear document"
          onClick={clear}
        >
          <X />
        </button>
      </div>
      <div className="tools">
        <button
          className="icon"
          aria-label="Previous page"
          disabled={page === 1}
          onClick={() => navigate(page - 1)}
        >
          <ChevronLeft />
        </button>
        <span>
          Page <b>{page}</b> of {view.pageCount}
        </span>
        <button
          className="icon"
          aria-label="Next page"
          disabled={page === Math.min(view.pageCount, maxPages)}
          onClick={() => navigate(page + 1)}
        >
          <ChevronRight />
        </button>
        <button
          className="icon push"
          aria-label="Zoom out"
          disabled={zoom <= 60}
          onClick={() => setZoom(zoom - 20)}
        >
          <Minus />
        </button>
        <span>{zoom}%</span>
        <button
          className="icon"
          aria-label="Zoom in"
          disabled={zoom >= 240}
          onClick={() => setZoom(zoom + 20)}
        >
          <Plus />
        </button>
        <button className="icon" aria-label="Fit width" title="Fit width" onClick={() => setZoom(100)}>
          <Scan />
        </button>
      </div>
      {view.pageCount > maxPages && <span className="tag">Preview limited to pages 1–{maxPages}</span>}
      <div className="stage" ref={scroller} tabIndex={0} aria-label="Rendered PDF page">
        <div
          className={'paper' + (drawing ? ' draw' : '')}
          ref={paper}
          style={{ width: zoom + '%', aspectRatio: view.canvas.width + '/' + view.canvas.height }}
          onPointerDown={(e) => {
            if (drawing) {
              start.current = point(e)
              e.currentTarget.setPointerCapture(e.pointerId)
            }
          }}
          onPointerMove={drag}
          onPointerCancel={() => (start.current = null)}
          onPointerUp={(e) => {
            drag(e)
            start.current = null
          }}
        >
          <PageCanvas canvas={view.canvas} />
          {dates.map((d, i) => (
            <button
              key={i}
              disabled={drawing}
              data-index={i}
              className={'pin ' + d.hint + (focus === i ? ' picked' : '')}
              style={styleBox(d.box)}
              aria-label={'Locate ' + d.lexeme + ' on page, item ' + (i + 1)}
              onClick={() => select(i)}
            />
          ))}
          {drawing && draft && <span className="pin picked" style={styleBox(draft)} />}
        </div>
      </div>
      <div className="legend">
        <i />
        Date candidate
        <i className="amber" />
        Possible strike <span className="push">Select a date to inspect</span>
      </div>
    </section>
  )
}
