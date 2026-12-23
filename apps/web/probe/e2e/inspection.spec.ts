import { test, expect } from '@playwright/test'
import { fileURLToPath } from 'node:url'
const pdf = (name: string) =>
  fileURLToPath(new URL('../../../../benchmarks/field/' + name, import.meta.url))

test('a populated page without a text layer requires review', async ({ page }) => {
  await page.goto('/#inspector')
  await page.locator('#pdf-file').setInputFiles(pdf('scan.pdf'))
  await expect(page.getByText('No text layer found')).toBeVisible()
  await expect(page.locator('.paper canvas')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Confirm dates' })).toHaveCount(0)
})
