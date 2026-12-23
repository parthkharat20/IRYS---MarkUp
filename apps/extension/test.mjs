// Run with MARKFLIP_EXTENSION_DIR and MARKFLIP_PUBLIC_PDFS set.
import { chromium } from '../web/node_modules/playwright/index.mjs'
import { mkdtemp, readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import { strict as assert } from 'node:assert'

const extension = process.env.MARKFLIP_EXTENSION_DIR
const pdfs = process.env.MARKFLIP_PUBLIC_PDFS
const captures = process.env.MARKFLIP_TEST_CAPTURES
if (!extension || !pdfs) throw Error('Set MARKFLIP_EXTENSION_DIR and MARKFLIP_PUBLIC_PDFS')
const userData = await mkdtemp(join(tmpdir(), 'markflip-extension-test-'))
const context = await chromium.launchPersistentContext(userData, {
  headless: true,
  channel: 'chromium',
  args: [`--disable-extensions-except=${extension}`, `--load-extension=${extension}`],
})
try {
  const worker = context.serviceWorkers()[0] ?? await context.waitForEvent('serviceworker')
  const id = new URL(worker.url()).host
  assert.match(id, /^[a-p]{32}$/)
  const popup = await context.newPage()
  await popup.goto(`chrome-extension://${id}/popup.html`)
  const inspectorPromise = context.waitForEvent('page')
  await popup.getByRole('button', {name: 'Open PDF inspector'}).click()
  const inspector = await inspectorPromise
  await inspector.waitForLoadState()
  await inspector.getByRole('heading', {name: 'PDF inspector', exact: true}).waitFor()
  const cases = process.env.MARKFLIP_EXTENSION_SYNTHETIC ? [
    ['amendment.pdf', '5b0494c0f58642de1c8ccb500220f47e990d8369d2c9cd2debfff77b4ee34123', 'Bid Due Date'],
  ] : [
    ['notice.pdf', 'eb243d3d952945f160a3b4b42da2ddc52b42ad69e3430e7f26a790887721c04d', 'Bid Due Date'],
    ['addendum.pdf', 'e29fb4fe87a88c4d40388181312d7bd4d891ab8f6178aa5e75e594504267b521', 'Bid Due Date'],
  ]
  for (const [name, expected, text] of cases) {
    const path = join(pdfs, name)
    const digest = createHash('sha256').update(await readFile(path)).digest('hex')
    assert.equal(digest, expected)
    await inspector.locator('#pdf-file').setInputFiles(path)
    await inspector.locator('.digest').getByText(new RegExp(expected.slice(0, 12))).waitFor()
    await inspector.getByLabel('Plain text from PDF.js').getByText(new RegExp(text)).waitFor()
    console.log(name, 'rendered and matched SHA-256')
  }
  if (process.env.MARKFLIP_EXTENSION_SYNTHETIC) {
    await inspector.locator('#key-file').setInputFiles(
      new URL('../../benchmarks/field/amendment.json', import.meta.url).pathname,
    )
    for (const [mode, verdict] of [['plain', 'FAIL · OLD_UNMARKED'], ['strike', 'PASS · PRESERVED']]) {
      await inspector.locator('#obs-file').setInputFiles(join(pdfs, mode + '.json'))
      await inspector.locator('.outcome').getByText(verdict).waitFor()
    }
    console.log('fictional extension checks passed')
  }
  if (captures) {
    await inspector.locator('#key-file').setInputFiles(
      new URL('../../benchmarks/field/mhi-bid.json', import.meta.url).pathname,
    )
    for (const [mode, verdict] of [['plain', 'FAIL · OLD_UNMARKED'], ['strike', 'PASS · PRESERVED']]) {
      await inspector.locator('#obs-file').setInputFiles(join(captures, 'mhi-bid', mode + '.json'))
      await inspector.locator('.outcome').getByText(verdict).waitFor()
      console.log('public bid', mode, verdict)
    }
  }
  console.log('Chrome extension popup opened its packaged inspector')
} finally {
  await context.close()
}
