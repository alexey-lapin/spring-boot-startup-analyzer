import { type Request, expect, test } from '@playwright/test'
import { homeHeading, loadSample, summaryHeading } from './flows'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const shotsDir = process.env.SHOTS_DIR
test.skip(!shotsDir, 'Set SHOTS_DIR to capture performance data')
test.use({ viewport: { width: 1440, height: 900 } })

const resourceTypes = ['script', 'stylesheet', 'font'] as const
type ResourceType = (typeof resourceTypes)[number]

function isMeasured(type: string): type is ResourceType {
  return resourceTypes.some((resourceType) => resourceType === type)
}

async function summarizeTransfers(requests: Request[]) {
  const resources = await Promise.all(
    requests.map(async (request) => {
      const { responseHeadersSize, responseBodySize } = await request.sizes()
      return {
        url: request.url(),
        type: request.resourceType(),
        responseHeadersBytes: responseHeadersSize,
        encodedBodyBytes: responseBodySize,
        transferredBytes: responseHeadersSize + responseBodySize,
      }
    }),
  )
  const transferredBytes = { script: 0, stylesheet: 0, font: 0 }
  for (const resource of resources) {
    if (isMeasured(resource.type)) {
      transferredBytes[resource.type] += resource.transferredBytes
    }
  }

  return { transferredBytes, resources }
}

test('records cold navigation and incremental sample summary transfers', async ({ page }) => {
  const requests: Request[] = []
  page.on('requestfinished', (request) => {
    if (isMeasured(request.resourceType())) requests.push(request)
  })

  await page.addInitScript(() => {
    const lcp: { startTime: number | null } = { startTime: null }
    Object.assign(window, { baselineLcp: lcp })
    if (PerformanceObserver.supportedEntryTypes.includes('largest-contentful-paint')) {
      new PerformanceObserver((entries) => {
        lcp.startTime = entries.getEntries().at(-1)?.startTime ?? lcp.startTime
      }).observe({ type: 'largest-contentful-paint', buffered: true })
    }

    document.addEventListener('click', () => performance.mark('sample-click'), {
      capture: true,
      once: true,
    })
  })

  await page.goto('/')
  await expect(homeHeading(page)).toBeVisible()
  // For measurements only, let outstanding transfers finish before taking each reading.
  await page.waitForLoadState('networkidle')
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
  const homeRequests = requests.length
  const navigation = await page.evaluate(() => {
    const entry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
    const { baselineLcp } = window as Window & { baselineLcp?: { startTime: number | null } }
    return {
      domContentLoadedMs: entry.domContentLoadedEventEnd,
      loadMs: entry.loadEventEnd,
      lcpMs: baselineLcp?.startTime ?? null,
    }
  })

  await loadSample(page)
  await expect(summaryHeading(page)).toBeVisible()
  const clickToSummaryVisibleMs = await page.evaluate(
    () => performance.measure('sample-summary-visible', 'sample-click').duration,
  )
  await page.waitForLoadState('networkidle')
  await page.evaluate(() => document.fonts.ready.then(() => undefined))

  const directory = shotsDir!
  const result = {
    url: page.url(),
    browser: 'chromium',
    viewport: page.viewportSize(),
    measuredAt: new Date().toISOString(),
    home: {
      navigation,
      ...(await summarizeTransfers(requests.slice(0, homeRequests))),
    },
    sampleSummary: {
      clickToSummaryVisibleMs,
      navigationTiming: 'Same document as home',
      ...(await summarizeTransfers(requests.slice(homeRequests))),
    },
  }
  await mkdir(directory, { recursive: true })
  await writeFile(join(directory, 'perf.json'), JSON.stringify(result, null, 2) + '\n')
})
