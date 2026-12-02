import {
  button,
  darkClass,
  documentRoot,
  errorHeading,
  homeHeading,
  loadSample,
  openUsage,
  pasteJson,
  showView,
  summaryHeading,
  themeToggle,
} from './flows'
import { expect, test } from '@playwright/test'
import { join } from 'node:path'
import { mkdir } from 'node:fs/promises'

const shotsDir = process.env.SHOTS_DIR
test.skip(!shotsDir, 'Set SHOTS_DIR to capture screenshots')
test.use({ viewport: { width: 1440, height: 900 } })

for (const theme of ['light', 'dark'] as const) {
  test(`captures the ${theme} analyzer and usage pages`, async ({ page }) => {
    const directory = shotsDir!
    await mkdir(directory, { recursive: true })

    async function capture(name: string, fullPage = true) {
      await page.evaluate(() => window.scrollTo(0, 0))
      await page.screenshot({
        path: join(directory, `${name}-${theme}.png`),
        fullPage,
        animations: 'disabled',
      })
    }

    await page.goto('/')
    if (theme === 'dark') {
      await themeToggle(page).click()
      await expect(documentRoot(page)).toHaveClass(darkClass)
    } else {
      await expect(documentRoot(page)).not.toHaveClass(darkClass)
    }

    await expect(homeHeading(page)).toBeVisible()
    await capture('home')

    await loadSample(page)
    await expect(summaryHeading(page)).toBeVisible()
    await capture('summary')

    await showView(page, 'Tree')
    await expect(button(page, 'Expand All')).toBeVisible()
    await capture('tree-collapsed')
    await button(page, 'Expand All').click()
    await expect(page.getByRole('row').last()).toBeVisible()
    await capture('tree-expanded', false)

    await showView(page, 'Table')
    await expect(page.getByText(/^Filtered: \d+$/)).toBeVisible()
    await capture('table')

    await openUsage(page)
    await capture('usage')

    await page.goto('/')
    await pasteJson(page, '{malformed')
    await expect(errorHeading(page)).toBeVisible()
    await capture('error')
  })
}
