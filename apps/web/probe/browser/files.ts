import { JSON_LIMIT, PDF_LIMIT } from '../core/index'
import { readPage, type PageView } from './reader'

export type DocumentFile = { name: string; bytes: Uint8Array; digest: string; demo: boolean }
export type Source = DocumentFile & { view: PageView; page: number }

export async function readFile(file: File, pdf = false) {
  if (file.size > (pdf ? PDF_LIMIT : JSON_LIMIT))
    throw Error(pdf ? 'Choose a PDF smaller than 8 MiB.' : 'Use a JSON file up to 64 KiB.')
  return new Uint8Array(await file.arrayBuffer())
}

export function download(bytes: Uint8Array, name: string) {
  const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
export async function example(file: string, signal: AbortSignal) {
  const response = await fetch('./' + file, {
    signal,
    mode: 'same-origin',
    redirect: 'error',
    credentials: 'omit',
  })
  if (!response.ok) throw Error('The bundled example is unavailable.')
  return new Uint8Array(await response.arrayBuffer())
}
export async function loadExample(file: string, signal: AbortSignal) {
  return readPage(await example(file, signal), 1, signal)
}
