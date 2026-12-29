import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const examples = {
  'sample-test.json': 'field/amendment.json',
  'sample-plain.json': 'field/plain.json',
  'sample-strike.json': 'field/strike.json',
  'amendment.pdf': 'field/amendment.pdf',
  'pair-a.pdf': 'visual/cases/07/3b8faa18.pdf',
  'pair-b.pdf': 'visual/cases/07/815ef6d1.pdf',
  'pair-c.pdf': 'visual/cases/07/9a1de644.pdf',
}
// Recognize our fictional PDFs even if a tester renames and reopens one.
const benchmarkRoot = new URL('../../../benchmarks/', import.meta.url)
const sampleDigests = ['field/amendment.pdf', 'field/scan.pdf'].map(name =>
  createHash('sha256').update(readFileSync(new URL(name, benchmarkRoot))).digest('hex'))
const visualDigests = readFileSync(new URL('visual/SHA256SUMS', benchmarkRoot), 'utf8')
  .split(/\r?\n/).filter(line => line.endsWith('.pdf')).map(line => line.split(' ')[0])
const headers = {
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
}
export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  base: './',
  publicDir: false,
  define: {__FICTIONAL_PDFS__: JSON.stringify([...sampleDigests, ...visualDigests])},
  preview: { headers },
  build: {
    target: 'es2022', assetsInlineLimit: 0,
    rollupOptions: { output: { manualChunks: { pdf: ['pdfjs-dist'] } } },
  },
  plugins: [
    react(),
    {
      name: 'owned-pdfs',
      // Keep a document policy on static hosts that don't apply preview server
      // headers. frame-ancestors is permitted only in an HTTP response header.
      transformIndexHtml() {
        const content = headers['Content-Security-Policy'].replace("; frame-ancestors 'none'", '')
        return [{
          tag: 'meta',
          attrs: { 'http-equiv': 'Content-Security-Policy', content },
          injectTo: 'head-prepend',
        }]
      },
      generateBundle() {
        const kit = fileURLToPath(new URL('../../../scripts/judge_kit.py', import.meta.url))
        this.emitFile({type:'asset', fileName:'markflip-replay.zip',
          source:execFileSync('python3', ['-I', kit], {maxBuffer: 8 * 1024 * 1024})})
        for (const [fileName, path] of Object.entries({
          'methods.txt':'docs/COMPARISON.md', 'tender-guide.txt':'docs/TENDER-AUDIT.md',
          'trial.txt':'.github/ISSUE_TEMPLATE/trial.md', 'case.txt':'.github/ISSUE_TEMPLATE/case.md',
        })) {
          this.emitFile({type:'asset', fileName, source:readFileSync(new URL('../../../'+path, import.meta.url))})
        }
        this.emitFile({type:'asset', fileName:'walkthrough.mp4',
          source:readFileSync(new URL('../../../docs/walkthrough.mp4', import.meta.url))})
        this.emitFile({type:'asset', fileName:'hosted-walkthrough.webm',
          source:readFileSync(new URL('../../../docs/hosted-walkthrough.webm', import.meta.url))})
        this.emitFile({type:'asset', fileName:'markflip-demo.mp4',
          source:readFileSync(new URL('../../../docs/markflip-demo.mp4', import.meta.url))})
        const licenses = ['react', 'react-dom', 'scheduler', 'ajv', 'lucide-react',
          '@fontsource-variable/inter', '@fontsource-variable/space-grotesk',
          'pdfjs-dist', 'pdfjs-dist/cmaps'].map(name => name + '/LICENSE')
        for (const suffix of ['standard_fonts/LICENSE_FOXIT', 'standard_fonts/LICENSE_LIBERATION',
          'wasm/LICENSE_JBIG2', 'wasm/LICENSE_OPENJPEG', 'wasm/LICENSE_PDFJS_JBIG2',
          'wasm/LICENSE_PDFJS_OPENJPEG']) licenses.push('pdfjs-dist/' + suffix)
        const notices = licenses.map(path=>path+'\n'+readFileSync(new URL('../node_modules/'+path,import.meta.url),'utf8'))
        this.emitFile({type:'asset',fileName:'THIRD-PARTY.txt',source:notices.join('\n\n')})
        for (const [fileName, path] of Object.entries(examples)) {
          const source = readFileSync(new URL('../../../benchmarks/' + path, import.meta.url))
          this.emitFile({ type: 'asset', fileName, source })
        }
      },
    },
  ],
})
