import { expect, test } from '@playwright/test'

function pdf(pages: { content: string; rotation?: number }[], link = false) {
  const action = '<< /S /URI /URI (https://markflip-reader-test.invalid/path) >>'
  const objects = [
    `<< /Type /Catalog /Pages 2 0 R ${link ? `/OpenAction ${action}` : ''} >>`,
    `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, index) => `${4 + index * 2} 0 R`).join(' ')}] >>`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ]
  for (const [index, { content, rotation = 0 }] of pages.entries()) {
    const annotation =
      link && index === 0
        ? `/Annots [<< /Type /Annot /Subtype /Link /Rect [46 171 152 208] /A ${action} >>]`
        : ''
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 400 250] /Rotate ${rotation} /Resources << /Font << /F1 3 0 R >> >> /Contents ${5 + index * 2} 0 R ${annotation} >>`,
      `<< /Length ${Buffer.byteLength(content)} >>\nstream\n${content}\nendstream`,
    )
  }
  let body = '%PDF-1.4\n'
  const offsets: number[] = []
  for (const [index, object] of objects.entries()) {
    offsets.push(Buffer.byteLength(body))
    body += `${index + 1} 0 obj\n${object}\nendobj\n`
  }
  const xref = Buffer.byteLength(body)
  body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
  body += offsets.map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`).join('')
  body += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`
  return { name: 'reader-control.pdf', mimeType: 'application/pdf', buffer: Buffer.from(body) }
}

const plain = pdf([{ content: 'BT /F1 20 Tf 48 180 Td (06-07-2041) Tj ET' }])

test('strike hints exclude underlines and long borders, and page rotation stays reviewable', async ({
  page,
  context,
  baseURL,
}) => {
  const external: string[] = []
  await context.route('**/*', async (route) => {
    const url = new URL(route.request().url())
    if (url.origin === new URL(baseURL!).origin) await route.continue()
    else {
      external.push(url.origin)
      await route.abort()
    }
  })
  await page.goto('/#inspector')
  await page
    .locator('#pdf-file')
    .setInputFiles(
      pdf(
        [
          {
            content: [
              'BT /F1 20 Tf 48 180 Td (06-07-2041) Tj ET',
              'BT /F1 20 Tf 48 140 Td (29-06-2041) Tj ET',
              'BT /F1 20 Tf 48 100 Td (17-08-2041) Tj ET',
              'BT /F1 12 Tf 48 50 Td (This text says to open the link.) Tj ET',
              '1 w 48 186 m 152 186 l S',
              '1 w 48 137 m 152 137 l S',
              '1 w 18 107 m 340 107 l S',
            ].join('\n'),
          },
          { rotation: 90, content: 'BT /F1 20 Tf 48 180 Td (03-09-2041) Tj ET' },
        ],
        true,
      ),
    )

  await expect(page.locator('.paper canvas')).toBeVisible()
  await expect(page.locator('.paper button.pin')).toHaveCount(3)
  await expect(page.locator('.paper button.pin.strike')).toHaveAttribute('data-index', '0')
  await page.getByRole('button', { name: 'Next page' }).click()
  await expect(page.locator('.paper button.pin')).toHaveCount(1)
  await expect(page.locator('.paper button.pin.strike')).toHaveCount(0)
  expect(
    await page
      .locator('.paper canvas')
      .evaluate((canvas: HTMLCanvasElement) => canvas.height > canvas.width),
  ).toBe(true)
  expect(external).toEqual([])
})

test('malformed and oversized PDFs show recoverable errors', async ({ page }) => {
  await page.goto('/#inspector')
  const file = page.locator('#pdf-file')
  await file.setInputFiles({
    name: 'malformed.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('%PDF-1.4\ninvalid'),
  })
  await expect(page.getByRole('alert')).toContainText(/could not be read/i)
  await file.setInputFiles({
    name: 'oversize.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.alloc(8 * 1024 * 1024 + 1),
  })
  await expect(page.getByRole('alert')).toContainText('8 MiB')
  await file.setInputFiles(pdf(Array.from({length: 201}, () => ({content:'q Q'}))))
  await expect(page.getByRole('alert')).toContainText('200-page limit')
  await file.setInputFiles(plain)
  await expect(page.locator('.paper canvas')).toBeVisible()
})

test('cancel and timeout stop a pending worker and permit another read', async ({ page, context }) => {
  await page.goto('/#inspector')
  await expect(page.locator('.paper canvas')).toBeVisible()
  let pending = 0
  const releases: (() => void)[] = []
  await context.route('**/pdf.worker.min-*.mjs', async (route) => {
    pending++
    await new Promise<void>((resolve) => releases.push(resolve))
    await route.abort().catch(() => {})
  })
  const file = page.locator('#pdf-file')
  try {
    await file.setInputFiles(plain)
    await expect.poll(() => pending).toBe(1)
    await page.getByRole('button', { name: /^cancel/i }).click()
    await expect(page.locator('.paper canvas')).toHaveCount(0)

    await file.setInputFiles({ ...plain, name: 'reader-timeout.pdf' })
    await expect.poll(() => pending).toBe(2)
    await expect(page.getByRole('alert')).toContainText('exceeded 10 seconds', { timeout: 15000 })
  } finally {
    for (const release of releases) release()
    await context.unroute('**/pdf.worker.min-*.mjs')
  }
  await file.setInputFiles({ ...plain, name: 'reader-recovery.pdf' })
  await expect(page.locator('.paper canvas')).toBeVisible()
})
