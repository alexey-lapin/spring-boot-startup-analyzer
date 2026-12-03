import { defineConfig, devices } from '@playwright/test'

// Set PLAYWRIGHT_BASE_URL / PLAYWRIGHT_PAGES_URL to test an already running server instead.
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:4317'
const pagesURL =
  process.env.PLAYWRIGHT_PAGES_URL ?? 'http://127.0.0.1:4319/spring-boot-startup-analyzer/'

export default defineConfig({
  testDir: './e2e',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  use: {
    colorScheme: 'light',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      testIgnore: 'pages.spec.ts',
      use: { ...devices['Desktop Chrome'], baseURL },
    },
    {
      // The prerendered GitHub Pages build, served without a single-page-app fallback.
      name: 'pages',
      testMatch: 'pages.spec.ts',
      use: { ...devices['Desktop Chrome'], baseURL: pagesURL },
    },
  ],
  webServer: [
    process.env.PLAYWRIGHT_BASE_URL
      ? []
      : [
          {
            command: 'npm run build-only && npx vite preview --port 4317 --strictPort',
            url: baseURL,
          },
        ],
    process.env.PLAYWRIGHT_PAGES_URL
      ? []
      : [{ command: 'npm run build:pages && node scripts/serve-pages.mjs', url: pagesURL }],
  ].flat(),
})
