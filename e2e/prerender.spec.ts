// Runs against both builds (the `chromium` project serves the Docker build, `pages` the GitHub
// Pages build). Only the Pages build has canonical URLs and a sitemap.
import { type Page, expect, test } from '@playwright/test'

const site = 'https://alexey-lapin.github.io/spring-boot-startup-analyzer/'
const isPages = () => test.info().project.name === 'pages'
const basePath = () => new URL(test.info().project.use.baseURL!).pathname
const pages = [
  { path: '', heading: 'Analyze your Spring Boot startup' },
  { path: 'usage/', heading: 'Getting Started with Spring Boot Startup Analysis' },
]

const expectPage = async (page: Page, { path, heading }: (typeof pages)[number]) => {
  await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible()
  const canonical = page.locator('link[rel="canonical"]')
  if (isPages()) {
    await expect(canonical).toHaveAttribute('href', site + path)
    await expect(canonical).toHaveCount(1)
  } else {
    await expect(canonical).toHaveCount(0)
  }
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  for (const route of pages) {
    test(`/${route.path} is a complete document`, async ({ page }) => {
      await page.goto(route.path)
      await expectPage(page, route)
    })
  }
})

for (const route of pages) {
  test(`/${route.path} hydrates the prerendered page in place`, async ({ page }) => {
    const problems: string[] = []
    page.on('console', (message) => {
      if (['error', 'warning'].includes(message.type())) problems.push(message.text())
    })
    // Keep the prerendered h1 as the parser inserts it, before the app's module runs.
    await page.addInitScript(() => {
      new MutationObserver((_, observer) => {
        const h1 = document.querySelector('h1')
        if (!h1) return
        Object.assign(window, { prerenderedH1: h1 })
        observer.disconnect()
      }).observe(document, { childList: true, subtree: true })
    })
    await page.goto(route.path)
    await page.waitForFunction(() => '__vue_app__' in document.querySelector('#app')!)
    await expectPage(page, route)
    // Hydration adopts the existing nodes; a client-side render would replace them.
    expect(
      await page.evaluate(() => {
        const { prerenderedH1 } = window as unknown as { prerenderedH1?: Element }
        return !!prerenderedH1 && prerenderedH1 === document.querySelector('h1')
      }),
    ).toBe(true)
    expect(problems).toEqual([])
  })

  test(`/${route.path}index.html is the same page`, async ({ page }) => {
    await page.goto(`${route.path}index.html?ref=x#top`)
    await expectPage(page, route)
    expect(new URL(page.url()).pathname).toBe(`${basePath()}${route.path}`)
    expect(new URL(page.url()).search).toBe('?ref=x')
  })
}

test('sitemap lists both pages', async ({ request }) => {
  test.skip(!isPages(), 'only the GitHub Pages build has a sitemap')
  const sitemap = await (await request.get('sitemap.xml')).text()
  for (const { path } of pages) expect(sitemap).toContain(`<loc>${site}${path}</loc>`)
})
