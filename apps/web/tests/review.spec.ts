import { expect, test } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import path from 'node:path'

const esic = path.resolve('../../benchmarks/public/esic')
const goldenPath = path.resolve('../../contracts/examples/esic-stale.json')

test('inspect the stale task and compare the corrected simulation', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('Simulated data')).toBeVisible()
  await expect(page.getByRole('row', {name: /physical deposit/i})).toContainText('Stale task')
  await page.getByRole('button', { name: 'Needs attention 1' }).click()
  await expect(page.locator('tbody tr')).toHaveCount(1)
  const row = page.getByRole('button', { name: 'Physical deposit' })
  await row.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toContainText('ESIC corrigendum')
  await expect(page.getByRole('dialog')).toContainText('06 Jan 2026 · 17:00 IST')
  await page.keyboard.press('Escape')
  await expect(row).toBeFocused()
  await page.getByRole('button', { name: 'Compare corrected snapshot' }).click()
  await expect(page.getByLabel('Snapshot comparison')).toContainText('2/3 → 3/3')
  await expect(page.getByRole('row', {name: /physical deposit/i})).toContainText('→ 06 Jan 2026')
  await page.getByRole('button', { name: 'MHI · Extension' }).click()
  await expect(page.getByText('All tasks match the reviewed key')).toBeVisible()
  await page.getByRole('button', { name: 'Needs attention 0' }).click()
  await expect(page.getByText('No tasks need attention in this report.')).toBeVisible()
})

test('validate imported reports, compare revisions and export JSON', async ({ page }) => {
  await page.goto('/')
  const file = page.locator('input[type=file]').first()
  const comparison = page.locator('input[type=file]').nth(1)
  await page.getByRole('button', { name: 'Clear report' }).click()
  await expect(page.getByRole('heading', { name: 'Open a replay report' })).toBeVisible()
  await file.setInputFiles({ name: 'invalid.json', mimeType: 'application/json', buffer: Buffer.from('{') })
  await expect(page.getByRole('alert')).toContainText('Invalid JSON')
  await file.setInputFiles({ name: 'later.json', mimeType: 'application/json', buffer: Buffer.from('{"schema_version":"2"}') })
  await expect(page.getByRole('alert')).toContainText('Unsupported report version')
  await file.setInputFiles(goldenPath)
  await expect(page.getByRole('row', {name: /physical deposit/i})).toContainText('Stale task')
  await comparison.setInputFiles(path.resolve('../../contracts/examples/mhi-clean.json'))
  await expect(page.getByRole('alert')).toContainText('same case and revision')
  const incoming = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export JSON' }).click()
  const download = await incoming
  expect(download.suggestedFilename()).toBe('esic-r1.json')
  expect(JSON.parse(await readFile((await download.path())!, 'utf8')))
    .toEqual(JSON.parse(await readFile(goldenPath, 'utf8')))
})

test('replay the four supplied files through the local evaluator', async ({ page }) => {
  // The navigation waits for the health result so the form can expose file inputs.
  const health = page.waitForResponse('**/api/v1/health')
  await page.goto('/')
  expect((await health).ok()).toBe(true)
  await page.getByRole('button', { name: 'Run replay' }).click()
  const form = page.getByRole('dialog')
  for (const [label, file] of [
    ['Case metadata', 'case.json'], ['Reviewed key', 'key.csv'],
    ['Assistant answers', 'answers.csv'], ['Task register', 'register.csv'],
  ]) {
    await form.getByLabel(label).setInputFiles(path.join(esic, file))
  }
  await form.getByLabel('Observation origin').selectOption('simulated')
  await form.getByLabel('Task register').setInputFiles({
    name: 'bad.csv', mimeType: 'text/csv', buffer: Buffer.from('task,unrecognised\n'),
  })
  await form.getByRole('button', { name: 'Evaluate files' }).click()
  await expect(form.getByRole('alert')).toContainText('register: expected header')
  await form.getByLabel('Task register').setInputFiles(path.join(esic, 'register.csv'))
  const response = page.waitForResponse('**/api/v1/evaluate')
  await form.getByRole('button', { name: 'Evaluate files' }).click()
  expect(await (await response).json()).toEqual(JSON.parse(await readFile(goldenPath, 'utf8')))
  await expect(form).toHaveCount(0)
  await expect(page.getByText('Simulated data')).toBeVisible()
})

test('keep long IDs, mobile labels and the timezone readable', async ({ page }) => {
  await page.setViewportSize({width: 375, height: 812})
  await page.goto('/')
  await page.evaluate(() => { document.documentElement.style.fontSize = '19px' })
  const modified = JSON.parse(await readFile(goldenPath, 'utf8'))
  modified.tasks[2].task = 'task_' + 'a'.repeat(59)
  await page.locator('input[type=file]').first().setInputFiles({
    name: 'long-id.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(modified)),
  })
  await expect(page.getByText(modified.tasks[2].task, {exact: true})).toBeVisible()
  await expect(page.getByRole('cell', { name: /07 Jan 2026 · 17:00 IST/ }).first()).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
})

test('standalone viewer loads from disk with the network blocked', async ({ page, context }) => {
  await context.route(/^https?:/, route => route.abort())
  await page.goto(new URL('../dist/markflip-review.html', import.meta.url).href)
  await expect(page.getByRole('heading', { name: 'Replay review' })).toBeVisible()
  await expect(page.getByText('Stale task', { exact: false })).toBeVisible()
  await page.locator('input[type=file]').first().setInputFiles(goldenPath)
  await expect(page.getByText('Simulated data')).toBeVisible()
})

test('a hosted copy keeps file replay disabled', async ({ page }) => {
  const attempted: string[] = []
  const html = await readFile(path.resolve('dist/markflip-review.html'), 'utf8')
  await page.route('https://review.example/**', async route => {
    const pathname = new URL(route.request().url()).pathname
    attempted.push(pathname)
    await route.fulfill(pathname === '/'
      ? { status: 200, contentType: 'text/html', body: html }
      : { status: 200, json: { ready: true } })
  })
  await page.goto('https://review.example/')
  await page.getByRole('button', { name: 'Run replay' }).click()
  await expect(page.getByRole('dialog')).toContainText('File replay requires the loopback server')
  expect(attempted).toEqual(['/'])
})
