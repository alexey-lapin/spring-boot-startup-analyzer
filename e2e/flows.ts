import { type Page, expect } from '@playwright/test'
import { fileURLToPath } from 'node:url'
import { readFileSync } from 'node:fs'

export const samplePath = fileURLToPath(new URL('../src/assets/sample.json', import.meta.url))
export const sampleJson = readFileSync(samplePath, 'utf8')
export const sampleStepCount = JSON.parse(sampleJson).timeline.events.length as number

export const homeHeading = (page: Page) =>
  page.getByRole('heading', { name: 'Analyze your Spring Boot startup' })
export const summaryHeading = (page: Page) =>
  page.getByRole('heading', { name: 'Top 10 slowest startup steps' })
export const errorHeading = (page: Page) =>
  page.getByRole('heading', { name: 'Something went wrong' })
export const usageHeading = (page: Page) =>
  page.getByRole('heading', { name: 'Getting Started with Spring Boot Startup Analysis' })
export const appHeading = (page: Page) => page.getByRole('heading', { name: /SpringStartupDemo$/ })
export const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
export const loadSample = (page: Page) => button(page, 'Load Sample').click()

export async function openUsage(page: Page) {
  await page.getByRole('banner').getByText('Usage', { exact: true }).click()
  await expect(usageHeading(page)).toBeVisible()
}

export async function showView(page: Page, view: 'Summary' | 'Tree' | 'Table') {
  await page.getByText(view, { exact: true }).click()
}

export async function pasteJson(page: Page, json: string) {
  await page.getByPlaceholder('Paste /actuator/startup JSON payload').fill(json)
  await button(page, 'Analyze JSON').click()
}

export function themeToggle(page: Page) {
  const header = page.getByRole('banner')
  const named = header.getByRole('button', { name: /theme|color mode|dark mode|light mode/i })
  // The baseline control exposes only an icon glyph as its accessible name.
  const iconOnly = header.getByRole('button', { name: /^[\s\uE000-\uF8FF]*$/u })
  return named.or(iconOnly)
}

// Assert the requested document theme contract.
export const documentRoot = (page: Page) => page.locator('html')
export const darkClass = /(?:^|\s)dark(?:\s|$)/
