import { test, expect } from '@playwright/test'
test('finish a goal and a focus session across screens', async ({ page }) => {
  await page.clock.install()
  await page.goto('/#/planner')
  for (const text of ['Set up Python', 'Read the lesson', 'Run a script']) {
    await page.getByLabel('New goal').fill(text)
    await page.getByRole('button', { name: 'Add', exact: true }).click()
  }
  await expect(page.getByLabel('New goal')).toHaveCount(0)
  await page.getByRole('button', { name: 'Complete goal Set up Python' }).click()
  await expect(page.getByText('1 / 3 done')).toBeVisible()
  await page.getByLabel('Timer minutes').fill('1')
  await page.getByLabel('Timer minutes').press('Enter')
  await page.getByRole('button', { name: 'Start', exact: true }).click()
  await page.clock.fastForward(10000)
  await page.getByRole('button', { name: 'Pause' }).click()
  await page.clock.fastForward(65000)
  await page.getByRole('button', { name: 'Resume' }).click()
  await page.getByRole('link', { name: 'Dashboard', exact: true }).click()
  await page.clock.fastForward(65000)
  await expect(page.getByText('1m', { exact: true })).toBeVisible()
  await page.reload()
  await expect(page.getByText('1m', { exact: true })).toBeVisible()
})
