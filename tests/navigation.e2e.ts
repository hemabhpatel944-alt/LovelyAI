import { test, expect } from '@playwright/test'

test('navigate with the sidebar and phone menu, remember theme', async ({ page }) => {
  await page.setViewportSize({ width: 1320, height: 870 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Collapse sidebar' }).click()
  await page.getByRole('link', { name: 'Settings' }).click()
  await page.getByRole('button', { name: 'Dark', exact: true }).click()
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.setViewportSize({ width: 390, height: 820 })
  await page.getByRole('button', { name: 'More', exact: true }).click()
  await page.getByRole('dialog').getByText('Roadmap').click()
  await expect(page.getByRole('heading', { name: 'Roadmap', exact: true })).toBeVisible()
  await expect(page.getByRole('dialog')).not.toBeVisible()
  expect(await page.locator('body').evaluate((b) => b.scrollWidth)).toBe(390)
})

test('dashboard fits desktop and phone', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('Start learning')).toBeVisible()
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 980 })
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: 'screenshots/home-' + width + '.png', fullPage: true })
    expect(await page.locator('body').evaluate((b) => b.scrollWidth)).toBe(width)
  }
})
