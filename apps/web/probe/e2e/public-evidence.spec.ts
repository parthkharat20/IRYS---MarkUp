import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type Page } from '@playwright/test'

const directory = process.env.MARKFLIP_EVIDENCE_PDFS
const sources = JSON.parse(readFileSync(
  new URL('../../../../benchmarks/browser-evidence/sources.json', import.meta.url), 'utf8',
)) as Record<string, { sha256: string }>

async function open(page: Page, name: string, target: number, total: number) {
  const path = join(directory!, name)
  const digest = sources[name].sha256
  expect(createHash('sha256').update(readFileSync(path)).digest('hex')).toBe(digest)
  const response = await page.goto('./#inspector')
  if (response) expect(response.ok()).toBe(true)
  await expect(page.getByRole('heading', { name: 'PDF inspector', exact: true })).toBeVisible()
  await page.locator('#pdf-file').setInputFiles(path)
  await expect(page.locator('.digest')).toContainText(digest.slice(0, 12))
  for (let current = 1; current < target; current++) {
    await expect(page.locator('.tools')).toContainText(`Page ${current} of ${total}`)
    await page.getByRole('button', { name: 'Next page' }).click()
  }
  await expect(page.locator('.tools')).toContainText(`Page ${target} of ${total}`)
  await expect(page.locator('.paper canvas')).toBeVisible()
}

async function markDate(page: Page, date: string, bounds: [string, string, string, string]) {
  await page.getByRole('button', { name: 'Mark a region' }).click()
  await page.getByLabel('Printed date').fill(date)
  for (const [index, label] of ['Left %', 'Top %', 'Width %', 'Height %'].entries()) {
    await page.getByLabel(label).fill(bounds[index])
  }
  await page.getByRole('button', { name: 'Add date' }).click()
}

test('verified PDF tests render screenshots and verdicts on a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await page.goto('./#evidence')
  await page.getByRole('link', { name: 'See verified PDF tests' }).click()
  await expect(page.getByRole('heading', { name: 'Verified PDF tests' })).toBeVisible()
  await expect(page.getByText('Review required · No text layer found.')).toBeVisible()
  for (const verdict of ['REVIEW · UNSUPPORTED', 'FAIL · OLD_UNMARKED', 'PASS · PRESERVED']) {
    await expect(page.getByText(verdict, { exact: true })).toBeVisible()
  }
  await expect.poll(() => page.locator('.pdf-test-image').evaluateAll(
    images => images.filter(image => (image as HTMLImageElement).naturalWidth > 0).length,
  )).toBe(2)
  await expect(page.getByRole('link', { name: 'Automated rerun commands' }))
    .toHaveAttribute('href', /TEST-EVIDENCE[.]md#reproduce-the-two-new-cases$/)
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
})

if (directory) {
  test('judges can download and regrade the published AIC BARC evidence', async ({ page }) => {
    await page.goto('./#pdf-tests')
    async function downloadButton(name: string) {
      const event = page.waitForEvent('download')
      await page.getByRole('button', { name, exact: true }).click()
      return (await (await event).path())!
    }
    const key = await downloadButton('Save reviewed test')
    const observations = []
    for (const [name, verdict] of [
      ['prose', 'REVIEW · UNSUPPORTED'],
      ['stale', 'FAIL · OLD_UNMARKED'],
      ['revised', 'PASS · PRESERVED'],
    ]) {
      observations.push({ path: await downloadButton('Save ' + name + ' observation'), verdict })
    }

    await open(page, 'aic-barc.pdf', 3, 3)
    await page.locator('#key-file').setInputFiles(key)
    await expect(page.getByRole('heading', { name: 'Reviewed test' })).toBeVisible()
    for (const { path, verdict } of observations) {
      await page.locator('#obs-file').setInputFiles(path)
      await expect(page.locator('.outcome')).toContainText(verdict)
    }
  })

  test('scanned Nagapattinam corrigendum renders but offers no automatic approval', async ({ page }, info) => {
    await open(page, 'nagapattinam.pdf', 2, 2)
    await expect(page.getByText('No text layer found')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Confirm dates' })).toHaveCount(0)
    await page.locator('.workspace').screenshot({ path: info.outputPath('nagapattinam-review.png') })
  })

  test('AIC BARC prose requires review and the date-only controls distinguish old and revised values', async ({ page }, info) => {
    await open(page, 'aic-barc.pdf', 3, 3)
    const preview = page.getByLabel('Plain text from PDF.js')
    await expect(preview).toContainText('16th September 2025, 5:00 PM')
    await expect(preview).toContainText('9th September 2025, 5:00 PM')
    await expect(page.getByText('No supported date located automatically.', { exact: false })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Confirm dates' })).toBeDisabled()
    const revisedLine = (await preview.locator('code').allTextContents())
      .find((line) => line.includes('The revised last date and time'))
    expect(revisedLine).toContain('16th September 2025, 5:00 PM')

    // The boxes are operator-reviewed positions on page 3. They do not come from the parser.
    await markDate(page, '16-09-2025', ['56.8', '40.7', '19.3', '1.8'])
    await markDate(page, '09-09-2025', ['65.0', '36.2', '18.3', '1.8'])
    await page.getByLabel('Field name').fill('Bid submission date')
    await page.getByLabel('Current date').selectOption({ value: '0' })
    await page.getByLabel('Cancelled date').selectOption({ value: '1' })
    await page.getByRole('button', { name: 'Confirm dates' }).click()
    await page.getByText('Paste a field manually').click()

    for (const [name, excerpt, status, reason] of [
      ['stale', '09-09-2025 16-09-2025', 'FAIL', 'OLD_UNMARKED'],
      ['revised', '16-09-2025', 'PASS', 'PRESERVED'],
      ['prose', revisedLine!, 'REVIEW', 'UNSUPPORTED'],
    ]) {
      await page.getByLabel('Observed date cell').fill(excerpt)
      await page.getByRole('button', { name: 'Check pasted field' }).click()
      await expect(page.locator('.outcome')).toContainText(`${status} · ${reason}`)
      await expect(page.locator('.outcome')).toContainText('Not CI eligible')
      const download = page.waitForEvent('download')
      await page.getByRole('button', { name: 'Save field trace' }).click()
      await (await download).saveAs(info.outputPath(name + '.json'))
    }
    await page.getByRole('heading', { name: 'Reviewed test' }).scrollIntoViewIfNeeded()
    await page.locator('.workspace').screenshot({ path: info.outputPath('aic-barc-review.png') })
  })
}
