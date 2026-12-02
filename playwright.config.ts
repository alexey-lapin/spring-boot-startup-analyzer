import { defineConfig, devices } from '@playwright/test'

// Set PLAYWRIGHT_BASE_URL to test an already running preview instead of building one.
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:4317'

export default defineConfig({
  testDir: './e2e',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  use: {
    baseURL,
    colorScheme: 'light',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : {
        command: 'npm run build-only && npx vite preview --port 4317 --strictPort',
        url: baseURL,
      },
})
