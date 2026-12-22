// Inline the trusted Vite build for a reviewer who only has a browser.
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const dist = fileURLToPath(new URL('../dist/', import.meta.url))
let html = await fs.readFile(path.join(dist, 'index.html'), 'utf8')
const script = html.match(/<script type="module" crossorigin src="\.\/(assets\/[\w-]+\.js)"><\/script>/)
const styles = html.match(/<link rel="stylesheet" crossorigin href="\.\/(assets\/[\w-]+\.css)">/)
if (!script || !styles) throw new Error('Expected one local script and stylesheet in the Vite build.')
const js = await fs.readFile(path.join(dist, script[1]), 'utf8')
const css = await fs.readFile(path.join(dist, styles[1]), 'utf8')
if (/<\/(script|style)/i.test(js) || /<\/style/i.test(css)) {
  throw new Error('Build contains a closing tag unsafe for HTML inlining.')
}
html = html.replace(script[0], () => `<script type="module">${js}</script>`)
  .replace(styles[0], () => `<style>${css}</style>`)
await fs.writeFile(path.join(dist, 'markflip-review.html'), html)
