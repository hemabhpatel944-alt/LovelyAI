import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { diagram } from './visual-fixture'

const fakeKey = 'local-playwright-test'
async function mockProvider(page: Page, invalid = 0) {
  const calls: { url: string; authorization: string; context: Record<string, string> }[] = []
  await page.context().route('**/chat/completions', async (route) => {
    const request = route.request()
    calls.push({
      url: request.url(),
      authorization: request.headers().authorization,
      context: JSON.parse(request.postDataJSON().messages[1].content),
    })
    const content = calls.length <= invalid ? 'bad JSON' : JSON.stringify(diagram)
    await route.fulfill({ json: { choices: [{ message: { content } }] } })
  })
  return calls
}

async function firstDiagram(page: Page) {
  await page.goto('/#/roadmap/chapter/1')
  await page.getByRole('link', { name: 'Visual Explanation for Python setup' }).click()
  await page.getByLabel('API key', { exact: true }).fill(fakeKey)
  await page.getByRole('button', { name: 'Generate', exact: true }).click()
  await expect(page.getByText('Step 1 of 2', { exact: true })).toBeVisible()
}

test('retries once, plays a responsive SVG, resumes offline and preserves course rewards', async ({
  page,
  context,
}) => {
  const calls = await mockProvider(page, 1)
  await firstDiagram(page)
  expect(calls).toHaveLength(2)
  expect(calls[0].authorization).toBe('Bearer ' + fakeKey)
  expect(calls[0].context).toMatchObject({
    chapter: 'Python Fundamentals',
    topic: 'Python setup',
    difficulty: 'Beginner',
  })
  await page.getByRole('button', { name: 'Next', exact: true }).click()
  await expect(page.locator('.visual-node')).toHaveCount(3)
  await page.getByText('Back', { exact: true }).click()
  await page.getByText('Autoplay').click()
  await expect(page.getByText('Step 2 of 2')).toBeVisible({ timeout: 9000 })
  await page.getByText('Replay').click()
  await expect(page.getByText('Step 1 of 2')).toBeVisible()
  await page.getByRole('button', { name: 'Next', exact: true }).click()
  for (const width of [1280, 390, 320]) {
    await page.setViewportSize({ width, height: 900 })
    await page.evaluate(() => document.fonts.ready)
    expect(await page.locator('body').evaluate((b) => b.scrollWidth)).toBe(width)
    await page.screenshot({ path: 'screenshots/diagram-' + width + '.png', fullPage: true })
  }
  const zoom = page.getByRole('button', { name: 'Enlarge diagram' })
  await zoom.click()
  await expect(zoom).toHaveAttribute('aria-pressed', 'true')
  expect(await page.locator('body').evaluate((b) => b.scrollWidth)).toBe(320)
  await zoom.click()
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(fakeKey)
  await page.waitForFunction(() => !!navigator.serviceWorker.controller)
  await context.setOffline(true)
  await page.reload()
  await expect(page.getByText('Step 2 of 2')).toBeVisible()
  await page.locator('#content').getByRole('link', { name: 'My Sessions' }).click()
  await expect(page.getByText('1 saved session')).toBeVisible()
  expect(await page.locator('body').evaluate((b) => b.scrollWidth)).toBe(320)
  await page.screenshot({ path: 'screenshots/sessions-320.png', fullPage: true })
  await page.getByText('Open', { exact: true }).click()
  await expect(page.getByText('Step 2 of 2')).toBeVisible()
  await page
    .locator('#content')
    .getByRole('link', { name: /Chapter 1/ })
    .click()
  await expect(page.getByText('Viewed', { exact: true })).toBeVisible()
  await expect(page.getByText('0% complete', { exact: true })).toBeVisible()
  await expect(page.locator('.stats')).toContainText('0 XP')
  await page.getByRole('link', { name: 'Visual Explanation for Python setup' }).click()
  await expect(page.getByText('Step 2 of 2')).toBeVisible()
  expect(calls).toHaveLength(2)
})

test('keeps versions independent, manages sessions and restores backups without keys', async ({
  page,
}) => {
  const calls = await mockProvider(page)
  await firstDiagram(page)
  await page.getByRole('button', { name: 'Next', exact: true }).click()
  await page.getByLabel('Difficulty for new diagrams').selectOption('Advanced')
  await page.getByText('Regenerate').click()
  await expect(page.getByText('Step 1 of 2')).toBeVisible()
  await page.getByLabel('Version', { exact: true }).selectOption({ label: 'Version 1 · Beginner' })
  await expect(page.getByText('Step 2 of 2')).toBeVisible()
  await page.goto('/#/sessions')
  await expect(page.getByText('2 saved sessions')).toBeVisible()
  await page.getByRole('button', { name: 'Rename' }).first().click()
  await page.getByLabel('Session name').fill('Script tour')
  await page.getByText('Save', { exact: true }).click()
  await page.getByLabel('Search sessions').fill('tour')
  await expect(page.locator('article')).toHaveCount(1)
  await page.getByRole('button', { name: 'Favorite', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Favorite', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await page.getByLabel('Search sessions').clear()
  await page.getByText('Favorites', { exact: true }).click()
  await expect(page.locator('article')).toHaveCount(1)
  for (const [action, count] of [
    ['Export session', 1],
    ['Export all', 2],
  ] as const) {
    const download = page.waitForEvent('download')
    await page.getByRole('button', { name: action }).click()
    const path = await (await download).path()
    const json = await readFile(path, 'utf8')
    expect(json).not.toContain(fakeKey)
    expect(JSON.parse(json).sessions).toHaveLength(count)
    if (count === 1) {
      await page.getByLabel('Import sessions').setInputFiles(path)
      await expect(page.getByText(/Skipped 1/)).toBeVisible()
    } else {
      page.once('dialog', (d) => d.dismiss())
      await page.getByText('Clear all').click()
      await expect(page.getByText('2 saved sessions')).toBeVisible()
      page.once('dialog', (d) => d.accept())
      await page.getByText('Clear all').click()
      await expect(page.getByText('0 saved sessions')).toBeVisible()
      await page.getByLabel('Import sessions').setInputFiles(path)
      await expect(page.getByText('2 saved sessions')).toBeVisible()
      await expect(page.locator('article').getByText('Script tour')).toBeVisible()
      page.once('dialog', (d) => d.accept())
      await page.getByRole('button', { name: 'Delete' }).first().click()
      await expect(page.getByText('1 saved session')).toBeVisible()
    }
  }
  expect(calls).toHaveLength(2)
  expect(calls[1].context.difficulty).toBe('Advanced')
})

test('uses a tab key from settings, stops after a second invalid response, and recovers', async ({
  page,
}) => {
  const calls = await mockProvider(page, 2)
  await page.goto('/#/settings')
  await page.getByRole('combobox', { name: 'Provider' }).selectOption('Google Gemini')
  await page.getByLabel('API key', { exact: true }).fill(fakeKey)
  await page.getByText('Use key in this tab').click()
  await page.goto('/#/visual/1.0.sub')
  await expect(page.getByText(/after two attempts/)).toBeVisible()
  expect(calls).toHaveLength(2)
  expect(calls[0].url).toContain('generativelanguage.googleapis.com')
  expect(calls[0].context.topic).toBe('Interpreter and scripts')
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(page.getByText('Step 1 of 2')).toBeVisible()
  await page.goto('/#/visual/1')
  await expect(page.locator('.visual-kicker')).toHaveText('Chapter · Python Fundamentals')
  await expect(page.getByText('Step 1 of 2')).toBeVisible()
  expect(calls).toHaveLength(4)
  expect(calls[3].context.scope).toBe('Chapter')
  await page.reload()
  await page.goto('/#/visual/2')
  await expect(page.getByLabel('API key', { exact: true })).toHaveValue('')
})

test('OpenRouter uses its own key, a selectable model and JSON-capable routing', async ({
  page,
}) => {
  const calls = await mockProvider(page)
  await page.goto('/#/visual/1.0')
  const key = page.getByLabel('API key', { exact: true })
  await key.fill('different-provider-key')
  await page.getByRole('combobox', { name: 'Provider' }).selectOption('OpenRouter')
  await expect(key).toHaveValue('')
  const model = page.getByRole('textbox', { name: 'Model' })
  await expect(model).toHaveValue('openai/gpt-5.4-mini')
  await model.fill('example/custom-model')
  await key.fill(fakeKey)
  const request = page.waitForRequest('**/chat/completions')
  await page.getByRole('button', { name: 'Generate', exact: true }).click()
  await expect(page.getByText('Step 1 of 2')).toBeVisible()
  expect(calls).toHaveLength(1)
  expect(calls[0]).toMatchObject({
    url: 'https://openrouter.ai/api/v1/chat/completions',
    authorization: 'Bearer ' + fakeKey,
  })
  expect((await request).postDataJSON()).toMatchObject({
    model: 'example/custom-model',
    response_format: { type: 'json_object' },
    provider: { require_parameters: true },
  })
  await page.reload()
  await expect(page.getByText('Step 1 of 2')).toBeVisible()
  expect(calls).toHaveLength(1)
})

test('blocked storage allows playback and download with an explicit warning', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'indexedDB', {
      get() {
        throw new DOMException('Blocked', 'SecurityError')
      },
    })
  })
  await mockProvider(page)
  await firstDiagram(page)
  await expect(page.getByRole('alert')).toContainText('temporary')
  await expect(page.getByRole('button', { name: 'Export session' })).toBeEnabled()
})

test('shows quota errors, animates in dark mode and keeps the draft exportable', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => {
    localStorage.setItem('lovelyai.theme', 'dark')
    IDBObjectStore.prototype.add = () => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError')
    }
  })
  await mockProvider(page)
  await firstDiagram(page)
  await expect(page.getByRole('alert')).toContainText('storage is full')
  await page.getByRole('button', { name: 'Next', exact: true }).click()
  await expect(page.locator('.visual-scene path[stroke="var(--pink)"]')).toHaveCount(1)
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export session' }).click()
  const json = await readFile(await (await download).path(), 'utf8')
  expect(JSON.parse(json).sessions[0].lastStep).toBe(1)
})
