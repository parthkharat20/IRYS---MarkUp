import {
  AnnotationMode,
  getDocument,
  PasswordException,
  PDFWorker,
  VerbosityLevel,
  version,
  type PDFDocumentLoadingTask,
  type RenderTask,
} from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url&no-inline'
import { dateCandidates, readText } from './reader-text'

export const maxPdfSize = 8 * 1024 * 1024
export const maxPages = 20
const documentLimit = 200
const maxPixels = 4_000_000
const timeoutMs = 10_000

type Box = { x: number; y: number; w: number; h: number }
export type DateCandidate = { lexeme: string; box: Box; hint: 'strike' | 'clear' | 'uncertain'; offset?: number }
export type PageView = {
  canvas: HTMLCanvasElement
  pageCount: number
  rotation: 0 | 90 | 180 | 270
  text: string
  dates: DateCandidate[]
  version: string
}

const resources = import.meta.glob<string>(
  [
    '../../node_modules/pdfjs-dist/cmaps/*.bcmap',
    '../../node_modules/pdfjs-dist/standard_fonts/*.{pfb,ttf}',
    '../../node_modules/pdfjs-dist/wasm/{jbig2,openjpeg}.wasm',
  ],
  { eager: true, import: 'default', query: '?url&no-inline' },
)

const resourceFolders = new Map([
  ['cMapUrl', 'cmaps'],
  ['standardFontDataUrl', 'standard_fonts'],
  ['wasmUrl', 'wasm'],
])

class ReaderError extends Error {}

let cancelActiveRead: (() => void) | undefined

export async function readPage(
  bytes: Uint8Array,
  page: number,
  signal: AbortSignal,
): Promise<PageView> {
  if (signal.aborted) throw new DOMException('PDF reading was cancelled.', 'AbortError')
  if (bytes.byteLength === 0 || bytes.byteLength > maxPdfSize) {
    throw new ReaderError('Choose a PDF between 1 byte and 8 MiB.')
  }
  if (!Number.isInteger(page) || page < 1 || page > maxPages) {
    throw new ReaderError('Choose a page number between 1 and 20.')
  }

  cancelActiveRead?.()
  const port = new Worker(workerUrl, { type: 'module', name: 'markflip-pdf' })
  const worker = PDFWorker.create({ port, verbosity: VerbosityLevel.ERRORS })
  const job = new AbortController()
  let loading: PDFDocumentLoadingTask | undefined
  let rendering: RenderTask | undefined
  let canvas: HTMLCanvasElement | undefined
  let view: PageView | undefined

  function stop(error: Error) {
    if (job.signal.aborted) return
    job.abort(error)
    rendering?.cancel()
    port.terminate()
  }

  const cancelled = () => stop(new DOMException('PDF reading was cancelled.', 'AbortError'))
  cancelActiveRead = cancelled
  const failure = new Promise<never>((_resolve, reject) => {
    job.signal.addEventListener('abort', () => reject(job.signal.reason), { once: true })
  })
  port.addEventListener('error', (event) => {
    event.preventDefault()
    stop(new ReaderError('The local PDF worker could not start or stopped responding.'))
  })
  signal.addEventListener('abort', cancelled, { once: true })
  const timeout = window.setTimeout(
    () => stop(new ReaderError('PDF reading exceeded 10 seconds.')),
    timeoutMs,
  )

  try {
    view = await Promise.race([inspect(), failure])
  } catch (error) {
    if (job.signal.aborted) throw job.signal.reason
    if (error instanceof ReaderError) throw error
    if (error instanceof PasswordException) throw new ReaderError('Encrypted PDFs are unsupported.')
    throw new ReaderError(
      'This PDF could not be read. It may be malformed or use unsupported features.',
    )
  } finally {
    const cleanup = loading?.destroy().catch(() => {})
    if (cleanup && !job.signal.aborted) await Promise.race([cleanup, failure]).catch(() => {})
    window.clearTimeout(timeout)
    signal.removeEventListener('abort', cancelled)
    port.terminate()
    worker.destroy()
    if (cancelActiveRead === cancelled) cancelActiveRead = undefined
    if ((!view || job.signal.aborted) && canvas) canvas.width = canvas.height = 0
  }
  job.signal.throwIfAborted()
  return view

  async function inspect(): Promise<PageView> {
    // PDF.js transfers ownership of the buffer to its worker.
    loading = getDocument({
      data: new Uint8Array(bytes),
      worker,
      verbosity: VerbosityLevel.ERRORS,
      useWorkerFetch: false,
      BinaryDataFactory: class {
        async fetch({ kind, filename }: { kind: string; filename: string }) {
          // A PDF may select a resource by name. Resolve it only through the bundled allowlist.
          const folder = resourceFolders.get(kind)
          const asset = resources[`../../node_modules/pdfjs-dist/${folder}/${filename}`]
          if (!asset) throw new ReaderError('The PDF requests an unsupported resource.')
          const response = await fetch(asset, {
            mode: 'same-origin',
            credentials: 'omit',
            redirect: 'error',
            signal: job.signal,
          })
          if (!response.ok) throw new ReaderError('A bundled PDF resource could not be loaded.')
          return new Uint8Array(await response.arrayBuffer())
        }
      },
      useSystemFonts: false,
      disableFontFace: true,
      disableWorkerRendering: true,
      enableXfa: false,
      stopAtErrors: true,
      maxImageSize: 16_000_000,
      canvasMaxAreaInBytes: maxPixels * 4,
    })
    const pdf = await loading.promise
    if (pdf.numPages > documentLimit) throw new ReaderError('This PDF exceeds the 200-page limit.')
    if (page > pdf.numPages) throw new ReaderError('The selected page is outside this PDF.')
    const { info } = await pdf.getMetadata()
    if ('EncryptFilterName' in info && info.EncryptFilterName) {
      throw new ReaderError('Encrypted PDFs are unsupported.')
    }

    const source = await pdf.getPage(page)
    const base = source.getViewport({ scale: 1 })
    if (!Number.isFinite(base.width * base.height) || base.width <= 0 || base.height <= 0) {
      throw new ReaderError('This PDF page has invalid dimensions.')
    }
    const scale = Math.min(2, Math.sqrt(maxPixels / (base.width * base.height)))
    const viewport = source.getViewport({ scale })
    const width = Math.floor(viewport.width)
    const height = Math.floor(viewport.height)
    if (width < 1 || height < 1 || width * height > maxPixels || Math.max(width, height) > 8192) {
      throw new ReaderError('This PDF page cannot be rendered within the canvas limits.')
    }

    const content = await readText(source, job.signal)
    if (!content) throw new ReaderError('The selected page exceeds the PDF text preview limits.')
    canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d', { alpha: false, willReadFrequently: true })
    if (!context) throw new ReaderError('The browser could not allocate a PDF canvas.')
    rendering = source.render({
      canvas,
      canvasContext: context,
      viewport,
      transform: [width / viewport.width, 0, 0, height / viewport.height, 0, 0],
      // Render annotation appearances, including strikeouts, without an interactive annotation layer.
      annotationMode: AnnotationMode.ENABLE,
      background: '#fff',
    })
    await rendering.promise
    const rotation = viewport.rotation
    if (rotation !== 0 && rotation !== 90 && rotation !== 180 && rotation !== 270) {
      throw new ReaderError('This PDF page has an unsupported rotation.')
    }
    return {
      canvas,
      pageCount: pdf.numPages,
      rotation,
      text: content.text,
      dates: dateCandidates(content, viewport, context),
      version,
    }
  }
}
