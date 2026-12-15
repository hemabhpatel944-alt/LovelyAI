import { test, expect } from '@playwright/test'
import { chapters } from '../src/data/course'
import { lessons } from '../src/data/lessons'

test('all routes fit a small phone and honor reduced motion', async ({ page }) => {
  test.setTimeout(60000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.setViewportSize({ width: 320, height: 780 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Switch to dark mode' }).click()
  const routes = [
    'roadmap',
    'planner',
    'notebook',
    'progress',
    'review/7',
    'settings',
    'capstone',
    'roadmap/month/4',
    ...chapters.map((c) => 'roadmap/chapter/' + c.id),
  ]
  for (const route of routes) {
    await page.goto('/#/' + route)
    await expect(page.locator('#content .card').first()).toBeVisible()
    if (route.includes('chapter/')) {
      const id = Number(route.split('/').at(-1))
      await expect(
        page.getByRole('heading', { name: chapters[id - 1].title, exact: true }),
      ).toBeVisible()
      await expect(page.locator('a[href*="youtube.com/results?search_query="]')).toHaveCount(
        lessons[id].topics.length * 2,
      )
    }
    expect.soft(await page.locator('body').evaluate((b) => b.scrollWidth), route).toBe(320)
    expect.soft(await page.evaluate(() => document.getAnimations().length), route).toBe(0)
  }
  expect(errors).toEqual([])
  for (const route of ['roadmap', 'roadmap/chapter/1', 'progress', 'planner', '']) {
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto('/#/' + route)
    await page.waitForTimeout(150)
    await page.screenshot({
      path: 'screenshots/dark-' + (route.replaceAll('/', '-') || 'home') + '.png',
    })
  }
})

test('finish a full chapter, pass its quiz and revisit without duplicate rewards', async ({
  page,
}) => {
  await page.goto('/#/roadmap/chapter/1')
  for (const detail of await page.locator('details.lesson[id]').all()) {
    await detail.evaluate((element) => element.setAttribute('open', ''))
    await detail.getByRole('button', { name: 'Mark as done' }).click()
  }
  await page.getByRole('button', { name: 'Mark as done' }).first().click()
  await page.getByRole('button', { name: 'Mark as done' }).first().click()
  async function pass() {
    for (const [i, q] of lessons[1].quiz.entries()) {
      await page
        .locator('fieldset')
        .nth(i)
        .getByRole('button', { name: q[1] ? 'True' : 'False' })
        .click()
    }
    await page.getByText('Check answers').click()
    await expect(page.getByText(/5\/5 · Passed/)).toBeVisible()
  }
  await pass()
  await expect(page.getByText('100% complete')).toBeVisible()
  await expect(page.locator('.stats')).toContainText('390 XP')
  await page.getByText('Retry', { exact: true }).click()
  await pass()
  await expect(page.locator('.stats')).toContainText('390 XP')
  await page.getByRole('link', { name: 'Dashboard', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Practical Python' })).toBeVisible()
})
