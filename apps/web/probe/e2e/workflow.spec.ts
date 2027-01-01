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
  await page.goto('./#tender-audit')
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
  const trace = JSON.parse(readFileSync(await save(page, 'Save register trace'), 'utf8'))
  expect(trace.kind).toBe('register')
  expect(trace.result).toEqual(JSON.parse(readFileSync(fixturePath, 'utf8')))
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
  await page.getByRole('button', { name: 'Open PDF inspector' }).click()
  await expect(page.getByRole('heading', { name: 'PDF inspector', exact: true })).toBeVisible()
})

if (process.env.MARKFLIP_TENDER_PDFS) {
  test('inspects four issuer notices including the first page of a long PDF', async ({ page }) => {
    await page.goto('./#inspector')
    const deadlines = { barc: '27-02-2026', bmc: '01.01.2026', wb: '16/11/2018' }
    for (const [name, source] of Object.entries(tenderSources)) {
      const path = process.env.MARKFLIP_TENDER_PDFS + '/' + name + '.pdf'
      expect(createHash('sha256').update(readFileSync(path)).digest('hex')).toBe(source.sha256)
      await page.locator('#pdf-file').setInputFiles(path)
      if (name === 'embassy') {
        await expect(page.locator('.digest')).toContainText(source.sha256.slice(0, 12))
        await expect(page.locator('.paper canvas')).toBeVisible()
        await expect(page.locator('.tools')).toContainText('Page 1 of 31')
        await expect(page.getByText('Preview limited to pages 1–20')).toBeVisible()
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
  await page.goto('./#inspector')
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
  const field = JSON.parse(readFileSync(await save(page, 'Save field trace'), 'utf8'))
  expect(field.kind).toBe('field')
  expect(field.result).toEqual(JSON.parse(readFileSync(report, 'utf8')))
  await page.getByRole('checkbox',{name:/I consent/}).check()
  const receipt = JSON.parse(readFileSync(await save(page,'Download JSON receipt'),'utf8'))
  expect(receipt).toMatchObject({boundary:'field', status:'PASS', origin:'Simulated'})
  expect(JSON.stringify(receipt)).not.toMatch(/extractor|sha256/)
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
  await page.goto('./#inspector')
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
  await page.goto('./#challenge')
  await expect(page.getByText('Which number is still in effect?')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
  await expect(page.locator('.trio')).toHaveCount(0)
  await page.getByText('Can’t tell').click()
  await expect(page.locator('.trio canvas')).toHaveCount(3)
  await expect(page.getByText('Identical text, different answers')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
  await page.getByText('Follow a real amendment', { exact: false }).click()
  await expect(page.getByRole('heading', { name: 'Did the old deadline stay active?' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
  await page.goBack()
  await expect(page.getByText('Which number is still in effect?')).toBeVisible()
})

test('hosted result opens first and exposes actual answers and rerun inputs', async ({page}) => {
  await page.setViewportSize({width:375,height:810})
  await page.goto('./')
  await expect(page.getByRole('heading', {name:/bid was due 10 November/})).toBeVisible()
  await expect(page.getByRole('link', {name:'Download Chrome extension'})).toHaveAttribute('href', './markflip-extension.zip')
  await expect(page.getByRole('link', {name:'Download Python SDK'})).toHaveAttribute('href', './markflip-0.1.0-py3-none-any.whl')
  await expect(page.getByRole('link', {name:'Watch the 92-second submission video'})).toHaveAttribute('href','https://youtu.be/PGDrySKGW6E')
  await expect(page.getByRole('status')).toContainText('0/3')
  const earlier = page.getByRole('region',{name:'Hosted answer comparison'})
  const bid = earlier.getByRole('row').filter({hasText:'Bid submission'})
  await expect(bid).toContainText('2026-11-10 16:00')
  await expect(bid).toContainText('2026-11-11 16:00')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
  await page.getByRole('button',{name:'Original · 3/3'}).click()
  await expect(page.getByRole('status')).toContainText('PASS')
  await page.getByRole('button',{name:'Repeat question · 0/3'}).click()
  await expect(earlier.getByRole('row').filter({hasText:'Technical opening'})).toContainText('REVIEW')
  await page.getByText('Show exact prompt').click()
  await expect(page.getByText(/Use only the PDF attachments/)).toBeVisible()
  expect(JSON.parse(readFileSync(await save(page,'Download recorded answers'),'utf8')).sequence.stages).toHaveLength(3)
})

test('grades an assistant response against the public case locally', async ({page}) => {
  await page.goto('./#hosted')
  await page.getByLabel('Case', {exact:true}).selectOption('embassy')
  await page.getByLabel('Paste the answer JSON').fill('{"online_bid":"REVIEW"}')
  await page.getByRole('button', {name:'Grade answers'}).click()
  await expect(page.getByText('Correct review', {exact:true})).toBeVisible()
  await page.getByLabel('Paste the answer JSON').fill('{"online_bid":"REVIEW","online_bid":"REVIEW"}')
  await page.getByRole('button', {name:'Grade answers'}).click()
  await expect(page.getByRole('alert')).toBeVisible()
})

test('replays real MCP read-backs separately from scripted append and exports trace', async ({page}) => {
  await page.goto('./#evidence')
  await expect(page.getByText('IRYS STATEFUL SWARMS · LOCAL BLACKBOARD MCP')).toBeVisible()
  await expect(page.getByText(/two FAIL lines are expected/)).toBeVisible()
  const status = page.getByRole('status')
  await expect(status).toContainText('PASS')
  await page.getByRole('button', {name:'Fresh', exact:true}).click()
  await expect(status).toContainText('3 active')
  await page.getByRole('button', {name:'Original', exact:true}).click()
  await expect(page.getByRole('row').filter({hasText:'Bid submission'})).toContainText('2026-10-13')
  await page.getByRole('button', {name:'Amendment', exact:true}).click()
  await page.getByRole('button', {name:'Scripted append control'}).click()
  await expect(status).toContainText('FAIL')
  await expect(status).toContainText('3/3 answers correct · 6 active')
  await page.getByRole('button', {name:'Repeat', exact:true}).click()
  await expect(status).toContainText('9 active')
  const trace = JSON.parse(readFileSync(await save(page, 'Save trace'), 'utf8'))
  expect(trace.result.action).toBe('unobserved')
  expect(trace.disk).toHaveLength(9)
  expect(trace.origin).toContain('scripted')
  expect(trace.model).toBeNull()
  expect(trace.answerModel).toBe('gpt-6.2-sol')
  expect(trace.separateExtractionControls.fields).toHaveLength(6)
  await page.getByRole('button', {name:'Recorded agent'}).click()
  await expect(status).toContainText('PASS')
  await expect(status).toContainText('3 active')
  const record = JSON.parse(readFileSync(await save(page, 'Save trace'), 'utf8'))
  expect(record.event.write).toBeNull()
  expect(record.model).toBe('gpt-6.2-sol')
  expect(record.disk.filter((e: {status: string}) => e.status === 'superseded')).toHaveLength(3)
  const results = JSON.parse(readFileSync(await save(page, 'Save reader results'), 'utf8'))
  expect(results.observations.rsha.retrieved).toEqual([])
  expect(results.scores.readers.pages.counts.change.passed).toBe(12)
  const zipDownload = page.waitForEvent('download')
  await page.getByRole('link', {name:'Download replay kit'}).click()
  const archive = readFileSync(await (await zipDownload).path())
  const bundled = readFileSync(new URL('../dist/markflip-replay.zip', import.meta.url))
  expect(archive.equals(bundled)).toBe(true)
  expect(archive.includes(Buffer.from('MarkFlip/examples/blackboard/replay.mjs'))).toBe(true)
})

test('two matters retain distinct date precision on both boards and preserve prior history', async ({page}) => {
  await page.goto('./#evidence')
  await expect(page.getByText(/unsegmented_extraction/).first()).toBeVisible()
  await expect(page.getByText(/blank_page/).first()).toBeVisible()
  await expect(page.getByText('Report a trial on GitHub')).toHaveAttribute('href', /issues\/new\?template=trial.md$/)
  for (const model of ['gpt-6.2-sol','gpt-6.1-terra']) {
    await page.getByRole('button', {name:model+' · PASS'}).click()
    await page.getByRole('button', {name:/Both notices/}).click()
    await expect(page.locator('.stream table')).toContainText('2025-07-21')
    await page.getByRole('button', {name:/Older India notice/}).click()
    const trace = JSON.parse(readFileSync(await save(page, 'Save delivery trace'), 'utf8'))
    expect(trace.version).toBe('markflip-trace/v1')
    expect(trace.model).toBe(model)
    expect(trace.key.comment).toBe('2025-08-04')
    expect(trace.key.bid_due).toBe('2026-11-10 16:00')
    expect(trace.event.write).toBeNull()
    expect(trace.disk).toEqual(trace.transition.previous)
    expect(trace.result.pass).toBe(true)
  }
})

if (process.env.MARKFLIP_FILING_PDFS) {
  test('US Federal Register notices render on the public inspector', async ({page}) => {
    await page.goto('./#inspector')
    for (const [name, hash, pages] of [
      ['1', 'bf146680d176d029138cb749da8095c306c48a152097be76c0bf4a910b8d775e', '44'],
      ['2', 'd0c8f22801d3de7ff2ab1a9ba0881a9cc2f225d6d335eafa146ea91fc882b4ad', '1'],
    ]) {
      const path = process.env.MARKFLIP_FILING_PDFS + '/' + name + '.pdf'
      expect(createHash('sha256').update(readFileSync(path)).digest('hex')).toBe(hash)
      await page.locator('#pdf-file').setInputFiles(path)
      await expect(page.locator('.digest')).toContainText(hash.slice(0,12))
      await expect(page.locator('.tools')).toContainText('Page 1 of ' + pages)
      await expect(page.getByLabel('Plain text from PDF.js')).toContainText('NG911')
    }
  })
}

test('checks local files, clears old verdict and rejects duplicate keys without upload', async ({page, context}) => {
  await page.goto('./#evidence')
  await page.getByText('Check your own Blackboard export').click()
  const calls: string[] = []
  await context.route('**/*', async route => {
    calls.push(route.request().method())
    await route.abort()
  })
  const form = page.locator('.bring')
  const file = (name:string, data:string) => form.locator('input[name="' + name + '"]').setInputFiles({
    name:name + '.json', mimeType:'application/json', buffer:Buffer.from(data),
  })
  const value = '{"hearing":"2030-08-02 10:00"}'
  await file('reviewed', value)
  await file('answer', value)
  await file('board', '{"entries":[{"id":"e1","label":"hearing","content":"2030-08-01 10:00","status":"active"}]}')
  await form.getByText('Check files').click()
  await expect(form.getByRole('status')).toContainText('FAIL')
  await expect(form.getByText('WRONG_MEMORY')).toBeVisible()
  const trace = JSON.parse(readFileSync(await save(page, 'Save local audit with dates'), 'utf8'))
  expect(trace.disk[0].content).toBe('2030-08-01 10:00')
  expect(trace.result.pass).toBe(false)
  expect(trace.model).toBeNull()
  await form.getByRole('checkbox',{name:/I consent/}).check()
  const receipt = JSON.parse(readFileSync(await save(page,'Download JSON receipt'),'utf8'))
  expect(receipt).toMatchObject({boundary:'state', correct:0, total:1, caseId:'own-public-pdf'})
  expect(JSON.stringify(receipt)).not.toMatch(/hearing|2030-08/)
  await file('board','{"entries":[{"id":"e2","label":"hearing","content":"2030-08-02 10:00","status":"active"}]}')
  await file('previous','{"entries":[{"id":"e1","label":"hearing","content":"2030-08-02 10:00","status":"active"}]}')
  await form.getByText('Check files').click()
  await expect(form.getByText(/UNEXPECTED_WRITE/)).toBeVisible()
  await file('answer','{"hearing":"REVIEW","hearing":"2030-08-02 10:00"}')
  await expect(form.getByRole('status')).toHaveCount(0)
  await form.getByText('Check files').click()
  await expect(form.getByRole('alert')).toContainText('DUPLICATE_KEY')
  expect(calls).toEqual([])
})

test('an uncertain region never approves itself', async ({ page }) => {
  await page.goto('./#inspector')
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
    const response = await page.goto('./#inspector')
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

for (const width of [1320, 375]) {
  test(`trial runner compares and shares only allowlisted fields at ${width}px`, async ({ page, context }) => {
    const outbound: string[] = []
    page.on('request', request => {
      if (request.method() !== 'GET') outbound.push(request.url())
    })
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.setViewportSize({width,height:850})
    await page.goto('./#hosted')
    const runner = page.getByRole('region', {name:'Grade your own assistant run'})
    const selector = runner.getByLabel('Case', {exact:true})
    await expect(selector.locator('option')).toHaveCount(8)
    await expect(page.getByText(/^\d+ verified external runs?( yet)?$/)).toBeVisible()
    await expect(page.getByText('Verified artifact', {exact:true}).first()).toBeVisible()
    await expect(page.getByText('Owner-transcribed', {exact:true}).first()).toBeVisible()
    await expect(page.getByText('Not yet run', {exact:true}).first()).toBeVisible()
    const scoreboard = page.getByRole('region', { name: 'Recorded cross-tool scoreboard' })
    await expect(scoreboard.getByText('same-chat-append · Hosted PDF', { exact: false })).toBeVisible()
    await expect(scoreboard.getByText('repeat · Hosted PDF', { exact: false })).toBeVisible()
    await expect(scoreboard.getByText('Neon at send and Helium High at completion', { exact: false })).toBeVisible()
    await expect(scoreboard.getByRole('listitem')).toHaveCount(25)
    const pdfScores = scoreboard.getByRole('region', { name: 'Matched PDF scores' })
    await expect(pdfScores.getByRole('link', { name: 'Provider error' })).toHaveCount(1)
    await expect(pdfScores.getByRole('link', { name: /INVALID/ })).toHaveCount(1)
    await expect(pdfScores.getByRole('link')).toHaveCount(19)
    const controls = scoreboard.getByRole('region', { name: 'Controlled Irys PDF scores' })
    await expect(controls.getByRole('link')).toHaveCount(8)
    await expect(controls.getByRole('link', { name: '0/3 FAIL' })).toHaveCount(3)

    await expect(scoreboard.getByText('Irys Thorough', {exact:true})).toHaveCount(7)
    await expect(scoreboard.getByText(/Hosted coverage · 7 of 8/)).toBeVisible()
    const matched = scoreboard.getByRole('listitem').filter({hasText: 'Browser capture'})
    await expect(matched).toHaveCount(12)
    await expect(matched.getByRole('link', {name:'Screenshot'})).toHaveCount(12)
    await expect(scoreboard.getByText(/7 of 12 replies matched/)).toBeVisible()
    await expect(scoreboard.getByText(/issuer timed out before upload/)).toBeVisible()
    await expect(scoreboard.getByRole('link', {name:'Inspect source rows'})).toHaveCount(2)
    await expect(matched.filter({hasText:'6/6 fields · PASS'})).toHaveCount(2)
    await expect(matched.filter({hasText:'3/4 fields · FAIL'})).toHaveCount(2)
    await expect(matched.filter({hasText:'0/3 fields · FAIL'})).toContainText('MF29-A')
    await expect(matched.filter({hasText:'3/3 fields · PASS'})).toHaveCount(3)
    await expect(runner.getByText('All fields determinate')).toHaveCount(0)
    const clipboardReply = '{“bid_due”:“2026-11-11 16:00 IST”,“technical_open”:“REVIEW”,“internal_check”:“2026-11-04 16:00 IST”}'
    await runner.getByLabel('Paste the answer JSON').evaluate((field, reply) => {
      const clipboardData = new DataTransfer()
      clipboardData.setData('text/plain', reply)
      field.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData }))
    }, clipboardReply)
    await expect(runner.getByLabel('Paste the answer JSON')).toHaveValue(clipboardReply)
    await expect(runner.getByText('0/3 fields', { exact:false })).toBeVisible()
    await expect(runner.getByRole('status')).toContainText('Removed the explicit IST suffix')
    await expect(runner.getByText('All fields determinate')).toBeVisible()
    await selector.selectOption('embassy')
    await expect(runner.getByText(/expect REVIEW/)).toHaveCount(0)
    await expect(runner.getByText(/Disputed clock/)).toHaveCount(0)
    await runner.getByRole('button',{name:'Copy exact prompt'}).click()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('exactly these keys: online_bid')
    await runner.getByLabel('Compare two runs').check()
    const privateValue = 'https://private.example/secret'
    await runner.getByLabel('Paste the answer JSON').fill(JSON.stringify({online_bid: privateValue}))
    await runner.getByRole('button',{name:'Grade answers'}).click()
    await expect(runner.getByText('Wrong value', {exact:true})).toBeVisible()
    await expect(runner.getByText(/Disputed clock/)).toBeVisible()
    await runner.getByRole('button',{name:'Pin as Run A'}).click()
    await runner.getByLabel('Tool / model').selectOption('Claude')
    await runner.getByLabel('Or import JSON').setInputFiles({
      name:'private-name.json', mimeType:'application/json', buffer:Buffer.from('{"online_bid":"REVIEW"}'),
    })
    await expect(runner.getByText('Correct review', {exact:true})).toBeVisible()
    await expect(runner.getByText(/Run A:/)).toBeVisible()
    await expect(runner.getByText('Run B · PASS', {exact:true})).toBeVisible()
    const github = runner.getByRole('link',{name:'Open pre-filled GitHub issue'})
    await expect(github).toHaveCount(0)
    await runner.getByRole('checkbox',{name:/I consent/}).check()
    const target = new URL((await github.getAttribute('href'))!)
    const body = target.searchParams.get('body')!
    expect(target.origin).toBe('https://github.com')
    expect(target.searchParams.get('template')).toBe('trial.md')
    expect(body).toContain('"tool": "Claude"')
    expect(body).toContain('"reviewCount": 1')
    expect(body).not.toMatch(/private|secret|online_bid|REVIEW/)
    const receipt = JSON.parse(readFileSync(await save(page,'Download JSON receipt'),'utf8'))
    expect(receipt).toEqual(JSON.parse(body.split('\n```')[1].slice(5)))
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    expect(outbound).toEqual([])
    await page.goto('./#evidence')
    await expect(page.getByText(/^\d+ verified external runs?( yet)?$/)).toBeVisible()
  })
}

if (process.env.MARKFLIP_PUBLIC_PDFS) {
  test('verifies exact issuer bytes and rejects a different PDF locally', async ({page}) => {
    await page.goto('./#hosted')
    const file = page.getByLabel('Verify PDF 2 locally')
    const dir = process.env.MARKFLIP_PUBLIC_PDFS
    await file.setInputFiles(dir + '/addendum.pdf')
    await expect(page.getByText('SHA-256 verified', {exact:true})).toBeVisible()
    await file.setInputFiles(dir + '/notice.pdf')
    await expect(page.getByText('SHA-256 mismatch', {exact:true})).toBeVisible()
  })
}

test('a renamed copy of the demo cannot claim an independent PDF trial', async ({ page }) => {
  await page.goto('./#inspector')
  await page.locator('#pdf-file').setInputFiles({
    name: 'renamed.pdf', mimeType: 'application/pdf', buffer: readFileSync(fixture('amendment.pdf')),
  })
  await expect(page.getByText('renamed.pdf', {exact:true})).toBeVisible()
  await page.getByLabel('Field name').fill('Bid deadline')
  await page.getByLabel('Current date').selectOption({index:2})
  await page.getByLabel('Cancelled date').selectOption({index:1})
  await page.getByRole('button',{name:'Confirm dates'}).click()
  await page.getByText('Paste a field manually').click()
  await page.locator('textarea').fill('21-04-2027')
  await page.getByText('Check pasted field').click()
  await page.getByRole('checkbox',{name:/I consent/}).check()
  await expect(page.getByLabel(/I chose my own/)).toHaveCount(0)
  const receipt = JSON.parse(readFileSync(await save(page,'Download JSON receipt'),'utf8'))
  expect(receipt.origin).toBe('Simulated')
})

if (process.env.MARKFLIP_TENDER_PDFS) {
  test('mobile trial on an issuer PDF needs deliberate consent and keeps its filename private', async ({page}) => {
    await page.setViewportSize({width:375,height:810})
    await page.goto('./#inspector')
    const pdf = readFileSync(process.env.MARKFLIP_TENDER_PDFS + '/bmc.pdf')
    expect(createHash('sha256').update(pdf).digest('hex')).toBe(tenderSources.bmc.sha256)
    await page.locator('#pdf-file').setInputFiles({
      name:'sensitive-filename.pdf', mimeType:'application/pdf', buffer:pdf,
    })
    await expect(page.locator('.digest')).toContainText(tenderSources.bmc.sha256.slice(0,12))
    await page.getByLabel('Field name').fill('Opening of Packet A')
    // Both Packet A dates share PDF text runs with prose. Use the printed row's
    // coordinates on page 1 of this hash-pinned notice, as a reviewer would.
    await expect(page.getByText(/If a printed date is missing/)).toBeVisible()
    for (const [date, left] of [['01.01.2026','70.6'], ['24.12.2025','51.0']]) {
      await page.getByRole('button',{name:'Mark a region'}).click()
      await page.getByLabel('Printed date').fill(date)
      for (const [name,value] of [['Left',left],['Top','59.1'],['Width','9.8'],['Height','1.8']]) {
        await page.getByLabel(name+' %',{exact:true}).fill(value)
      }
      await page.getByRole('button',{name:'Add date'}).click()
    }
    for (const [label,date] of [['Current date','01.01.2026'], ['Cancelled date','24.12.2025']]) {
      const select = page.getByLabel(label)
      const option = select.locator('option').filter({hasText:date}).last()
      await expect(option).toBeAttached()
      await select.selectOption((await option.getAttribute('value'))!)
    }
    await page.getByRole('button',{name:'Confirm dates'}).click()
    await page.getByText('Paste a field manually').click()
    await page.locator('textarea').fill('01.01.2026')
    await page.getByText('Check pasted field').click()
    const draft = page.getByRole('link',{name:'Open pre-filled GitHub issue'})
    await expect(draft).toHaveCount(0)
    const consent = page.getByRole('checkbox',{name:/I consent/})
    await consent.check()
    const own = page.getByLabel(/I chose my own/)
    await expect(own).not.toBeChecked()
    const body = async () => new URL((await draft.getAttribute('href'))!).searchParams.get('body')!
    expect(await body()).not.toContain('I chose')
    await own.check()
    expect(await body()).toContain('I chose my own public PDF')
    expect(await body()).not.toMatch(/sensitive-filename|Packet A|01.01.2026/)
    await consent.uncheck()
    await expect(draft).toHaveCount(0)
    await consent.check()
    await expect(own).not.toBeChecked()
  })
}


for (const width of [375, 1320]) {
  test(`Ministry source, matched replies and local exports at ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height:850})
    await page.goto('./#hosted')
    const paired = page.getByRole('region',{name:'Same two PDFs, same question'})
    await expect.poll(() => paired.locator('img').evaluate((img:HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
    await expect(paired.getByRole('link',{name:'Quick'})).toHaveAttribute('href', /amended-quick.jpg$/)
    await expect(paired.getByRole('link',{name:'Thorough'})).toHaveAttribute('href', /amended-thorough.jpg$/)
    const clocks = paired.getByRole('row').filter({hasText:'Technical opening'}).locator('time')
    await expect(clocks).toHaveText(width === 375
      ? ['11 Nov 16:30','10 Nov 16:30','11 Nov 16:30']
      : ['2026-11-11 16:30','2026-11-10 16:30','2026-11-11 16:30'], {useInnerText:true})
    await paired.getByText('What happened in the task list?').click()
    await expect(paired.getByText('3 of 3 files')).toBeVisible()
    await expect(paired.getByText('0 of 3 files')).toBeVisible()
    await expect(page.getByRole('button',{name:'Check my PDF'})).toBeVisible()
    await page.getByRole('link',{name:'Grade an AI answer'}).click()
    await expect(page.locator('#hosted-runner')).toBeFocused()
    await page.getByRole('link',{name:'See all results'}).click()
    await expect(page.locator('#hosted-scoreboard')).toBeFocused()
    await page.reload()
    await expect(page.locator('#hosted-scoreboard')).toBeInViewport()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  })
}

test('check my PDF opens a local file directly without loading the fictional sample', async ({page}) => {
  const loaded: string[] = []
  page.on('request', req => {if (req.url().endsWith('.pdf')) loaded.push(req.url())})
  await page.goto('./#hosted')
  const picker = page.waitForEvent('filechooser')
  await page.getByRole('button',{name:'Check my PDF'}).click()
  const input = process.env.MARKFLIP_TENDER_PDFS
    ? process.env.MARKFLIP_TENDER_PDFS + '/bmc.pdf' : fixture('scan.pdf')
  await (await picker).setFiles(input)
  await expect(page).toHaveURL(/#inspector$/)
  const hash = createHash('sha256').update(readFileSync(input)).digest('hex')
  await expect(page.locator('.digest')).toContainText(hash.slice(0, 12))
  expect(loaded).toEqual([])
})
