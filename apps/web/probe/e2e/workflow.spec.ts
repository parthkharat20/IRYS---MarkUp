import { expect, test, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'

const tenderSources = JSON.parse(readFileSync(
  new URL('../../../../benchmarks/tender-audit/sources.json', import.meta.url), 'utf8',
)) as Record<string, { sha256: string }>

const fixture = (name: string) =>
  fileURLToPath(new URL('../../../../benchmarks/field/' + name, import.meta.url))
async function save(page: Page, name: string) {
  const event = page.waitForEvent('download')
  await page.getByRole('button', { name, exact: true }).click()
  return (await event).path()
}

test('tender demo compares and exports reports from separate simulated registers', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 810 })
  await page.goto('/#tender-audit')
  await expect(page.getByRole('heading', { name: 'Deadline reconciliation' })).toBeVisible()
  await expect(page.getByText(/Simulated task register/)).toBeVisible()
  await expect(page.getByRole('status')).toContainText('2/3 tasks match')
  const deposit = page.getByRole('row').filter({ hasText: 'Deliver physical bid security' })
  await expect(deposit).toContainText('Stale task')
  await expect(deposit).toContainText('2026-02-20')
  await page.getByRole('button', { name: 'Corrected snapshot' }).click()
  await expect(page.getByRole('status')).toContainText('3/3 tasks match')
  await expect(deposit).toContainText('2026-02-27')
  await expect(deposit).not.toContainText('2026-02-20')
  const download = page.waitForEvent('download')
  await page.getByRole('link', { name: 'Download this audit report' }).click()
  const reportPath = await (await download).path()
  const fixturePath = fileURLToPath(
    new URL('../../../../benchmarks/tender-audit/barc-register-reviewed.json', import.meta.url),
  )
  expect(readFileSync(reportPath!)).toEqual(readFileSync(fixturePath))
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
  await page.getByRole('button', { name: 'Open PDF inspector' }).click()
  await expect(page.getByRole('heading', { name: 'PDF inspector', exact: true })).toBeVisible()
})

if (process.env.MARKFLIP_TENDER_PDFS) {
  test('inspects three new issuer notices and refuses the oversized page count', async ({ page }) => {
    await page.goto('/')
    const deadlines = { barc: '27-02-2026', bmc: '01.01.2026', wb: '16/11/2018' }
    for (const [name, source] of Object.entries(tenderSources)) {
      const path = process.env.MARKFLIP_TENDER_PDFS + '/' + name + '.pdf'
      expect(createHash('sha256').update(readFileSync(path)).digest('hex')).toBe(source.sha256)
      await page.locator('#pdf-file').setInputFiles(path)
      if (name === 'embassy') {
        await expect(page.getByRole('alert')).toContainText('20-page limit')
      } else {
        await expect(page.locator('.digest')).toContainText(source.sha256.slice(0, 12))
        await expect(page.locator('.paper canvas')).toBeVisible()
        await expect(page.getByLabel('Plain text from PDF.js')).toContainText(
          deadlines[name as keyof typeof deadlines],
        )
      }
    }
  })
}

test('recorded extractions fail then pass on one frozen sample test', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.paper .strike')).toHaveCount(1)
  await page.getByText(/Use the sample/).click()
  await page.getByRole('button', { name: /Plain text/ }).click()
  await expect(page.locator('.outcome')).toContainText('OLD_UNMARKED')
  await page.getByRole('button', { name: /Preserve marks/ }).click()
  await expect(page.locator('.outcome')).toContainText('PASS')
  await expect(page.locator('.outcome')).toContainText('Not CI eligible')
  await expect(page.getByText('Previous checks')).toBeVisible()
  const saved = await save(page, 'Save test')
  expect(readFileSync(saved)).toEqual(readFileSync(fixture('amendment.json')))
  const report = await save(page, 'Save result')
  const cli = fileURLToPath(new URL('../build/cli/main.js', import.meta.url))
  const result = spawnSync(process.execPath, [
    cli,
    'check',
    '--pdf',
    fixture('amendment.pdf'),
    '--assertion',
    saved,
    '--observation',
    fixture('strike.json'),
  ])
  expect(result.status).toBe(0)
  expect(JSON.parse(result.stdout.toString())).toEqual(JSON.parse(readFileSync(report, 'utf8')))
})

test('keyboard review, download, reload, paste, mismatch and clear', async ({ page }) => {
  await page.goto('/')
  const label = page.getByLabel('Field name')
  await label.focus()
  await page.keyboard.type('Delivery date')
  await page.keyboard.press('Tab')
  await page.keyboard.type('delivery-5')
  await page.keyboard.press('Tab')
  await expect(page.getByLabel('Current date')).toBeFocused()
  await page.keyboard.type('21')
  await page.keyboard.press('Tab')
  await expect(page.getByLabel('Cancelled date')).toBeFocused()
  await page.keyboard.type('14')
  await expect(page.getByRole('button', { name: 'Confirm dates' })).toBeEnabled()
  await page.getByRole('button', { name: 'Confirm dates' }).press('Enter')
  const key = await save(page, 'Save test')
  await page.reload()
  await page.locator('#key-file').setInputFiles(key)
  await page.locator('#obs-file').setInputFiles(fixture('plain.json'))
  await expect(page.getByRole('alert')).toContainText('FIELD_MISMATCH')
  await page.getByText('Paste a field manually').click()
  await page.locator('textarea').fill('21-04-2027')
  await page.getByText('Check pasted field').click()
  await expect(page.locator('.outcome')).toContainText('Not CI eligible')
  await page.locator('textarea').fill('<img src=x onerror=alert(42)>')
  await page.getByText('Check pasted field').click()
  await expect(page.locator('.outcome')).toContainText('REVIEW')
  await expect(page.locator('.outcome img')).toHaveCount(0)
  await page.getByLabel('Clear document').click()
  await expect(page.locator('.outcome')).toHaveCount(0)
})

test('mobile layout and computed blind challenge', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 810 })
  await page.goto('/')
  await expect(page.locator('.paper canvas')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
  await page.getByText('Blind challenge').click()
  await expect(page.locator('.trio')).toHaveCount(0)
  await page.getByText('Can’t tell').click()
  await expect(page.locator('.trio canvas')).toHaveCount(3)
  await expect(page.getByText('Identical text, different answers')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
})

test('an uncertain region never approves itself', async ({ page }) => {
  await page.goto('/')
  await page.getByText('Mark a region').click()
  await page.getByPlaceholder('DD-MM-YYYY').fill('39-04-2027')
  await expect(page.getByText('Add date')).toBeDisabled()
  await page.getByPlaceholder('DD-MM-YYYY').fill('09-04-2027')
  await page.getByText('Add date').click()
  await expect(page.getByText('Confirm dates')).toBeDisabled()
  await page.getByText('I’m unsure').click()
  await expect(page.getByText('Review required')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Save test' })).toHaveCount(0)
})

if (process.env.MARKFLIP_PUBLIC_PDFS) {
  test('historical public notices, live conversion and scan review', async ({
    page,
    context,
    baseURL,
  }) => {
    const dir = process.env.MARKFLIP_PUBLIC_PDFS!
    // Only the two reviewed, public revisions may be selected by a hosted test.
    for (const [name, digest] of Object.entries({
      'addendum.pdf': 'e29fb4fe87a88c4d40388181312d7bd4d891ab8f6178aa5e75e594504267b521',
      'rsha.pdf': '00834e47ddb959549976e415cee63ac17f1fbe33c58b283abf28bd4f06d07f6a',
    })) {
      expect(
        createHash('sha256')
          .update(readFileSync(dir + '/' + name))
          .digest('hex'),
      ).toBe(digest)
    }
    const captures = spawnSync(process.execPath, ['examples/field/reproduce.mjs', dir, '--json'], {
      cwd: fileURLToPath(new URL('../../../../', import.meta.url)),
      encoding: 'utf8',
    })
    expect(captures.status, captures.stderr).toBe(0)
    const { directory } = JSON.parse(captures.stdout)
    const response = await page.goto('./')
    expect(response?.ok()).toBe(true)
    await expect(page.locator('.paper canvas')).toBeVisible()
    expect(new URL(page.url()).origin).toBe(new URL(baseURL!).origin)
    // Any request during inspection must be a read of a known bundled asset.
    const unexpected: string[] = []
    await context.route('**/*', async (route) => {
      const req = route.request()
      const url = new URL(req.url())
      const assets = new URL('./assets/', baseURL)
      if (
        req.method() !== 'GET' ||
        req.postDataBuffer() ||
        url.search ||
        url.origin !== assets.origin ||
        !url.pathname.startsWith(assets.pathname) ||
        !/^[A-Za-z0-9_.-]+$/.test(url.pathname.slice(assets.pathname.length))
      ) {
        unexpected.push(req.method() + ' ' + req.resourceType())
        await route.abort()
      } else await route.continue()
    })
    await page.locator('#pdf-file').setInputFiles(dir + '/addendum.pdf')
    await expect(page.locator('.paper .pin')).toHaveCount(8)
    await expect(page.locator('.paper .strike')).toHaveCount(2)
    for (const field of ['mhi-bid', 'mhi-opening', 'mhi-fixed']) {
      await page.locator('#key-file').setInputFiles(fixture(field + '.json'))
      for (const mode of ['plain', 'strike']) {
        const observation = directory + '/' + field + '/' + mode + '.json'
        await page.locator('#obs-file').setInputFiles(observation)
        const changed = field !== 'mhi-fixed' && mode === 'plain'
        // Both captures pass on the fixed row. Check the extractor identity and
        // exact bytes too, so a stale success cannot satisfy this assertion.
        const result = page.locator('.outcome')
        await expect(result).toContainText(changed ? 'FAIL · OLD_UNMARKED' : 'PASS · PRESERVED')
        await expect(result.locator('small')).toContainText(
          mode === 'strike' ? 'pdfplumber-table-strikes' : 'pdfplumber-table ',
        )
        const saved = JSON.parse(readFileSync(await save(page, 'Save result'), 'utf8'))
        expect(saved.observationSha256).toBe(
          createHash('sha256').update(readFileSync(observation)).digest('hex'),
        )
        expect(saved.ciEligible).toBe(true)
      }
      await page.getByRole('button', { name: 'New review' }).click()
    }
    await page.locator('#pdf-file').setInputFiles(dir + '/rsha.pdf')
    for (let n = 1; n < 4; n++) {
      await expect(page.locator('.tools')).toContainText('Page ' + n + ' of 4')
      await page.getByRole('button', { name: 'Next page' }).click()
    }
    await expect(page.getByText('No text layer found')).toBeVisible()
    await expect(page.locator('.paper canvas')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Confirm dates' })).toHaveCount(0)
    expect(unexpected).toEqual([])
  })
}
