import { defineConfig, devices } from '@playwright/test'

// Set PLAYWRIGHT_BASE_URL / PLAYWRIGHT_PAGES_URL to test an already running server instead.
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? 'http://127.0.0.1:4317/'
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
  // Both builds are prerendered and served without a single-page-app fallback.
  projects: [
    // The Docker build (npm run build-only) at the root path: every spec.
    { name: 'chromium', use: { ...devices['Desktop Chrome'], baseURL } },
    {
      // The GitHub Pages build (npm run build:pages) under its project path.
      name: 'pages',
      testMatch: 'prerender.spec.ts',
      use: { ...devices['Desktop Chrome'], baseURL: pagesURL },
    },
  ],
  webServer: [
    process.env.PLAYWRIGHT_BASE_URL
      ? []
      : [
          {
            command: 'npm run build-only && node scripts/serve-static.mjs dist / 4317',
            url: baseURL,
          },
        ],
    process.env.PLAYWRIGHT_PAGES_URL
      ? []
      : [
          {
            command:
              'npm run build:pages && ' +
              'node scripts/serve-static.mjs dist-pages /spring-boot-startup-analyzer/ 4319',
            url: pagesURL,
          },
        ],
  ].flat(),
})
