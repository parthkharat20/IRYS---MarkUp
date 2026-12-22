import { expect, test, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const fixture = (name: string) =>
  fileURLToPath(new URL('../../../../benchmarks/field/' + name, import.meta.url))
async function save(page: Page, name: string) {
  const event = page.waitForEvent('download')
  await page.getByRole('button', { name, exact: true }).click()
  return (await event).path()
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
  test('historical public notices, live conversion and scan review', async ({ page }) => {
    const dir = process.env.MARKFLIP_PUBLIC_PDFS!
    await page.goto('/')
    await page.locator('#pdf-file').setInputFiles(dir + '/addendum.pdf')
    await expect(page.locator('.paper .pin')).toHaveCount(8)
    await expect(page.locator('.paper .strike')).toHaveCount(2)
    await page.locator('#key-file').setInputFiles(fixture('mhi-bid.json'))
    for (const [file, status] of [
      ['plain', 'FAIL'],
      ['strike', 'PASS'],
    ]) {
      await page.locator('#obs-file').setInputFiles(dir + '/mhi-run/' + file + '.json')
      await expect(page.locator('.outcome')).toContainText(status)
    }
    await page.locator('#pdf-file').setInputFiles(dir + '/rsha.pdf')
    for (let n = 1; n < 4; n++) {
      await expect(page.locator('.tools')).toContainText('Page ' + n + ' of 4')
      await page.getByRole('button', { name: 'Next page' }).click()
    }
    await expect(page.getByText('No text layer found')).toBeVisible()
    await expect(page.locator('.paper canvas')).toBeVisible()
  })
}
