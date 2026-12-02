import { defineConfig, devices } from '@playwright/test'

const baseURL = 'http://localhost:4317'

export default defineConfig({
  testDir: './e2e',
  use: {
    baseURL,
    colorScheme: 'light',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run build-only && npx vite preview --port 4317 --strictPort',
    url: baseURL,
  },
})
