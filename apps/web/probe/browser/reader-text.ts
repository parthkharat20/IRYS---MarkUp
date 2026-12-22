import type { PDFPageProxy } from 'pdfjs-dist'
import type { TextContent, TextItem, TextStyle } from 'pdfjs-dist/types/src/display/api'
import type { DateCandidate } from './reader'

type Viewport = ReturnType<PDFPageProxy['getViewport']>
type PageText = { text: string; items: TextItem[]; styles: Map<string, TextStyle> }

const maxTextItems = 4_000
const maxTextBytes = 64 * 1024

export async function readText(page: PDFPageProxy, signal: AbortSignal): Promise<PageText | null> {
  const reader = page.streamTextContent().getReader() as ReadableStreamDefaultReader<TextContent>
  let complete = false
  const encoder = new TextEncoder()
  const items: TextItem[] = []
  const styles = new Map<string, TextStyle>()
  const parts: string[] = []
  let size = 0
  let itemCount = 0
  try {
    while (true) {
      signal.throwIfAborted()
      const chunk = await reader.read()
      if (chunk.done) {
        complete = true
        return { text: parts.join(''), items, styles }
      }
      itemCount += chunk.value.items.length
      if (itemCount > maxTextItems) return null
      for (const [name, style] of Object.entries(chunk.value.styles)) styles.set(name, style)
      for (const item of chunk.value.items) {
        if (!('str' in item)) continue
        if (item.str.length > maxTextBytes - size) return null
        const part = item.str + (item.hasEOL ? '\n' : '')
        size += encoder.encode(part).byteLength
        if (size > maxTextBytes) return null
        parts.push(part)
        items.push(item)
      }
    }
  } finally {
    if (!complete) void reader.cancel().catch(() => {})
    reader.releaseLock()
  }
}

// Whole runs have source coordinates. Guessing character advances within a long run
// can place a highlight over a neighboring date, so those cases use manual selection.
const dateRun = /^\d{2}([-\.])\d{2}\1\d{4}$/

export function dateCandidates(
  content: PageText,
  viewport: Viewport,
  context: CanvasRenderingContext2D,
): DateCandidate[] {
  const result: DateCandidate[] = []
  let nextOffset = 0
  for (const item of content.items) {
    const offset = nextOffset
    nextOffset += item.str.length + (item.hasEOL ? 1 : 0)
    if (!dateRun.test(item.str) || item.dir !== 'ltr') continue
    const style = content.styles.get(item.fontName)
    if (!style || style.vertical) continue
    const [a, b, c, d, tx, ty] = item.transform as number[]
    const horizontal = Math.hypot(a, b)
    const vertical = Math.hypot(c, d)
    if (
      !Number.isFinite(tx + ty + horizontal + vertical + item.width) ||
      horizontal <= 0 ||
      vertical <= 0 ||
      item.width <= 0
    )
      continue

    const ascent = style.ascent > 0 && style.ascent < 1.5 ? style.ascent : 0.9
    const descent = style.descent < 0 && style.descent > -0.6 ? -style.descent : 0.22
    const points = [ascent, -descent].flatMap((offset) =>
      [0, item.width].map((distance) =>
        viewport.convertToViewportPoint(
          tx + (a * distance) / horizontal + c * offset,
          ty + (b * distance) / horizontal + d * offset,
        ),
      ),
    )
    const xs = points.map(([x]) => x / viewport.width)
    const ys = points.map(([, y]) => y / viewport.height)
    const x = Math.min(...xs)
    const y = Math.min(...ys)
    const w = Math.max(...xs) - x
    const h = Math.max(...ys) - y
    if (x < 0 || y < 0 || w <= 0 || h <= 0 || x + w > 1 || y + h > 1) continue
    // Horizontal continuity is meaningful only for upright, unsheared text.
    const hint =
      viewport.rotation === 0 && a > 0 && d > 0 && Math.abs(b) + Math.abs(c) < 0.01
        ? strokeHint(
            context,
            x,
            w,
            viewport.convertToViewportPoint(tx, ty)[1] / viewport.height,
            (vertical * viewport.scale * viewport.userUnit) / viewport.height,
          )
        : 'uncertain'
    result.push({ lexeme: item.str, box: { x, y, w, h }, hint, offset })
  }
  return result
}

function strokeHint(
  context: CanvasRenderingContext2D,
  x: number,
  w: number,
  baseline: number,
  em: number,
): DateCandidate['hint'] {
  const { width, height } = context.canvas
  const left = Math.ceil(x * width)
  const right = Math.floor((x + w) * width)
  const span = right - left
  const size = em * height
  if (span < 24 || span > 24 * size || size < 10 || size > 100) return 'uncertain'

  const margin = Math.ceil(span * 0.22)
  const x0 = left - margin
  const y0 = Math.floor(baseline * height - 0.65 * size)
  const x1 = right + margin
  const y1 = Math.ceil(baseline * height - 0.22 * size)
  if (x0 < 0 || y0 < 0 || x1 > width || y1 > height) return 'uncertain'
  const crop = context.getImageData(x0, y0, x1 - x0, y1 - y0)
  let weakLine = false

  for (let row = 0; row < crop.height; row++) {
    let darkCount = 0
    let longest = 0
    let streak = 0
    let outsideCount = 0
    for (let column = 0; column < crop.width; column++) {
      const index = 4 * (row * crop.width + column)
      const dark = (crop.data[index] + crop.data[index + 1] + crop.data[index + 2]) / 3 < 180
      if (column < margin || column >= margin + span) {
        if (dark) outsideCount++
        continue
      }
      streak = dark ? streak + 1 : 0
      if (dark) darkCount++
      longest = Math.max(longest, streak)
    }
    if (darkCount >= span * 0.83 && longest >= span * 0.74) {
      // A line continuing far beyond the text may be a table border.
      if (outsideCount <= margin) return 'strike'
      weakLine = true
    } else if (darkCount >= span * 0.68) {
      weakLine = true
    }
  }
  return weakLine ? 'uncertain' : 'clear'
}
