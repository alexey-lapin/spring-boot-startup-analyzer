import {
  appHeading,
  button,
  darkClass,
  documentRoot,
  errorHeading,
  homeHeading,
  loadSample,
  openUsage,
  pasteJson,
  sampleJson,
  samplePath,
  sampleStepCount,
  showView,
  summaryHeading,
  themeToggle,
} from './flows'
import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('home exposes four input cards and header navigation', async ({ page }) => {
  await expect(homeHeading(page)).toBeVisible()
  for (const name of ['Endpoint', 'File', 'Paste', 'Sample']) {
    await expect(page.getByText(name, { exact: true })).toBeVisible()
  }

  const header = page.getByRole('banner')
  await expect(header.getByText('Analyzer', { exact: true })).toBeVisible()
  await expect(header.getByText('Usage', { exact: true })).toBeVisible()
  await expect(header.getByRole('link', { name: /github/i })).toHaveAttribute(
    'href',
    'https://github.com/alexey-lapin/spring-boot-startup-analyzer',
  )
  await expect(themeToggle(page)).toBeVisible()
})

test('sample shows the result and summary, and Clear returns home', async ({ page }) => {
  await loadSample(page)

  await expect(appHeading(page)).toBeVisible()
  await expect(page.getByText(new RegExp(`${sampleStepCount} steps.*total duration`))).toBeVisible()
  for (const name of ['Total Duration', 'Startup Steps', 'Bean Instantiations']) {
    await expect(page.getByText(name, { exact: true })).toBeVisible()
  }
  await expect(summaryHeading(page)).toBeVisible()

  await button(page, 'Clear').click()
  await expect(homeHeading(page)).toBeVisible()
})

test('Tree expands and collapses rows and can hide the Tags column', async ({ page }) => {
  await loadSample(page)
  await showView(page, 'Tree')

  const rows = page.getByRole('row').filter({
    has: page.getByRole('gridcell').or(page.getByRole('cell')),
  })
  await expect(rows.first()).toBeVisible()
  const rootCount = await rows.count()
  expect(rootCount).toBeGreaterThan(0)
  expect(rootCount).toBeLessThan(sampleStepCount)

  await button(page, 'Expand All').click()
  await expect(rows).toHaveCount(sampleStepCount)
  await button(page, 'Collapse All').click()
  await expect(rows).toHaveCount(rootCount)

  const tagsHeader = page.getByRole('columnheader', { name: 'Tags', exact: true })
  await expect(tagsHeader).toBeVisible()
  await button(page, 'Columns').click()
  await page.getByRole('menuitemcheckbox', { name: 'Tags', exact: true }).click()
  await page.keyboard.press('Escape')
  await expect(tagsHeader).toHaveCount(0)

  await showView(page, 'Summary')
  await expect(summaryHeading(page)).toBeVisible()
})

test('Table sorts, filters by step, and clears the filter', async ({ page }) => {
  await loadSample(page)
  await showView(page, 'Table')

  const total = page.getByText(`Total: ${sampleStepCount}`, { exact: true })
  const filtered = (count: number) => page.getByText(`Filtered: ${count}`, { exact: true })
  await expect(total).toBeVisible()
  await expect(filtered(sampleStepCount)).toBeVisible()

  const id = page.getByRole('columnheader', { name: /^Sort by Id$/ })
  const sortById = id.getByRole('button', { name: 'Sort by Id' })
  await sortById.click()
  await expect(id).toHaveAttribute('aria-sort', 'ascending')
  await sortById.click()
  await expect(id).toHaveAttribute('aria-sort', 'descending')
  const dataRows = page.getByRole('row').filter({ has: page.getByRole('cell') })
  await expect(dataRows.first().getByRole('cell').first()).toHaveText(String(sampleStepCount - 1))

  await sortById.click()
  await expect(id).toHaveAttribute('aria-sort', 'none')
  await expect(dataRows.first().getByRole('cell').first()).toHaveText('0')

  await page
    .getByRole('textbox', { name: 'Filter by step name' })
    .fill('SPRING.BOOT.application.starting')
  await expect(filtered(1)).toBeVisible()
  await expect(total).toBeVisible()
  await expect(dataRows).toHaveCount(1)

  await button(page, 'Clear filters').click()
  await expect(filtered(sampleStepCount)).toBeVisible()
  await expect(dataRows).toHaveCount(sampleStepCount)
})

test('pasted sample JSON can be analyzed', async ({ page }) => {
  test.slow()
  await pasteJson(page, sampleJson)
  await expect(appHeading(page)).toBeVisible()
  await expect(summaryHeading(page)).toBeVisible()
})

test('a saved JSON file can be analyzed', async ({ page }) => {
  const fileChooser = page.waitForEvent('filechooser')
  await button(page, 'Analyze File').click()
  await (await fileChooser).element().setInputFiles(samplePath)
  await expect(appHeading(page)).toBeVisible()
  await expect(summaryHeading(page)).toBeVisible()
})

test('invalid JSON shows an error and Try Again returns home', async ({ page }) => {
  await pasteJson(page, '{malformed')
  await expect(page.getByRole('alert')).toContainText('Something went wrong')
  await expect(errorHeading(page)).toBeVisible()
  await button(page, 'Try Again').click()
  await expect(errorHeading(page)).toHaveCount(0)
  await expect(homeHeading(page)).toBeVisible()
  await expect(button(page, 'Analyze JSON')).toBeEnabled()
})

test('actuator URL analysis requests a GET and renders the response', async ({ page }) => {
  const endpoint = 'http://localhost:8080/actuator/startup'
  await page.route(endpoint, (route) =>
    route.fulfill({
      contentType: 'application/json',
      headers: { 'access-control-allow-origin': '*' },
      body: sampleJson,
    }),
  )
  await page.getByPlaceholder('actuator endpoint url').fill(endpoint)

  const request = page.waitForRequest(endpoint)
  await button(page, 'Analyze URL').click()
  expect((await request).method()).toBe('GET')
  await expect(appHeading(page)).toBeVisible()
  await expect(summaryHeading(page)).toBeVisible()
})

test('a same-origin relative actuator URL can be analyzed', async ({ page }) => {
  await page.route('**/actuator/startup', (route) =>
    route.fulfill({ contentType: 'application/json', body: sampleJson }),
  )
  await page.getByPlaceholder('actuator endpoint url').fill('/actuator/startup')

  const request = page.waitForRequest('**/actuator/startup')
  await button(page, 'Analyze URL').click()
  expect(new URL((await request).url()).pathname).toBe('/actuator/startup')
  await expect(appHeading(page)).toBeVisible()
})

test('Table keeps fractional millisecond thresholds and ignores blank text', async ({ page }) => {
  await loadSample(page)
  await showView(page, 'Table')

  const minSelf = page.getByRole('spinbutton', { name: 'Minimum self time in ms' })
  await minSelf.fill('0.125')
  await minSelf.press('Tab')
  await expect(minSelf).toHaveValue('0.125')
  const expected = JSON.parse(sampleJson).timeline.events.length
  await expect(page.getByText(/^Filtered: \d+$/)).not.toHaveText(`Filtered: ${expected}`)
  await expect(page.getByText(/^Filtered: \d+$/)).not.toHaveText('Filtered: 0')

  await button(page, 'Clear filters').click()
  await page.getByRole('textbox', { name: 'Filter by tag' }).fill('   ')
  await expect(page.getByText(`Filtered: ${expected}`, { exact: true })).toBeVisible()
})

test('Tree rows expand and collapse from the keyboard', async ({ page }) => {
  await loadSample(page)
  await showView(page, 'Tree')

  const expand = page.getByRole('button', { name: 'Expand step 4 spring.context.refresh' })
  await expand.focus()
  await page.keyboard.press('Enter')
  const collapse = page.getByRole('button', { name: 'Collapse step 4 spring.context.refresh' })
  await expect(collapse).toHaveAttribute('aria-expanded', 'true')
  const child = page.getByRole('row').filter({ hasText: 'spring.context.beans.post-process' })
  await expect(child).toContainText('level 2')

  await collapse.focus()
  await page.keyboard.press('Space')
  await expect(expand).toHaveAttribute('aria-expanded', 'false')
  await expect(child).toHaveCount(0)
})

test('Usage explains startup collection and copies a code example', async ({ context, page }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await openUsage(page)
  await expect(page.getByRole('heading', { name: 'Enable Startup Event Collection' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Analyze from File' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Analyze from Text' })).toBeVisible()

  await button(page, 'Copy').first().click()
  await expect(button(page, 'Copied')).toBeVisible()
  const copiedText = await page.evaluate(() => navigator.clipboard.readText())
  expect(copiedText.trim()).not.toBe('')
})

test('dark mode adds a document class and persists after reload', async ({ page }) => {
  await expect(documentRoot(page)).not.toHaveClass(darkClass)
  await themeToggle(page).click()
  await expect(documentRoot(page)).toHaveClass(darkClass)
  await page.reload()
  await expect(documentRoot(page)).toHaveClass(darkClass)
})

test('no request reaches an icon CDN', async ({ page }) => {
  const iconRequests: string[] = []
  page.on('request', (request) => {
    if (/iconify|simplesvg|unisvg/.test(new URL(request.url()).hostname)) {
      iconRequests.push(request.url())
    }
  })
  await page.goto('/')
  await loadSample(page)
  await showView(page, 'Tree')
  await button(page, 'Columns').click()
  await page.keyboard.press('Escape')
  await showView(page, 'Table')
  await openUsage(page)
  await themeToggle(page).click()
  await expect(page.locator('svg').first()).toBeVisible()
  expect(iconRequests).toEqual([])
})
