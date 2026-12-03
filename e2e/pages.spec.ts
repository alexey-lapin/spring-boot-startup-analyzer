import { expect, test } from '@playwright/test'

const site = 'https://alexey-lapin.github.io/spring-boot-startup-analyzer/'
const pages = [
  { path: '', heading: 'Analyze your Spring Boot startup' },
  { path: 'usage/', heading: 'Getting Started with Spring Boot Startup Analysis' },
]

const expectPage = async (
  page: import('@playwright/test').Page,
  { path, heading }: (typeof pages)[number],
) => {
  await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible()
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', site + path)
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1)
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
  test(`/${route.path} keeps its content after hydration`, async ({ page }) => {
    const errors: string[] = []
    page.on('console', (message) => message.type() === 'error' && errors.push(message.text()))
    await page.goto(route.path)
    await expectPage(page, route)
    expect(errors).toEqual([])
  })

  test(`/${route.path}index.html is the same page`, async ({ page }) => {
    await page.goto(`${route.path}index.html?ref=x#top`)
    await expectPage(page, route)
    expect(new URL(page.url()).pathname).toBe(`/spring-boot-startup-analyzer/${route.path}`)
    expect(new URL(page.url()).search).toBe('?ref=x')
  })
}

test.describe('old hash bookmarks', () => {
  for (const [from, to] of [
    ['#/usage', 'usage/'],
    ['#/usage/', 'usage/'],
    ['?source=old#/usage', 'usage/?source=old'],
    ['#/usage?source=inside', 'usage/?source=inside'],
    ['?a=1#/usage?b=2', 'usage/?a=1&b=2'],
    ['?source=old#/', '?source=old'],
    ['#/usage?value=a?b', 'usage/?value=a%3Fb'],
  ]) {
    test(`${from} opens ${to || 'the analyzer'}`, async ({ page }) => {
      await page.goto(from!)
      await expect(page).toHaveURL(`/spring-boot-startup-analyzer/${to}`)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    })
  }

  test('a malformed fragment leaves the app working', async ({ page }) => {
    await page.goto('#//[?%')
    await page.getByRole('button', { name: 'Load Sample' }).click()
    await expect(page.getByRole('button', { name: 'Clear' })).toBeVisible()
  })

  test('an ordinary anchor is left alone', async ({ page }) => {
    await page.goto('usage/#step-2')
    await expect(page).toHaveURL(/\/usage\/#step-2$/)
  })
})

test('sitemap lists both pages', async ({ request }) => {
  const sitemap = await (await request.get('sitemap.xml')).text()
  for (const { path } of pages) expect(sitemap).toContain(`<loc>${site}${path}</loc>`)
})
