import { test, expect } from '@playwright/test'

test('export reflections, reject invalid data and confirm restore', async ({ page }) => {
  await page.goto('/#/review/2')
  await page.getByRole('textbox').first().fill('I learned how to organize files.')
  await page.getByRole('link', { name: 'Settings' }).click()
  const download = page.waitForEvent('download')
  await page.getByText('Export JSON').click()
  const path = await (await download).path()
  const input = page.locator('input[type=file]')
  await input.setInputFiles({
    name: 'bad.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{}'),
  })
  await expect(page.getByText(/Could not read/)).toBeVisible()
  await page.goto('/#/review/2')
  await expect(page.getByRole('textbox').first()).toHaveValue('I learned how to organize files.')
  await page.getByRole('textbox').first().fill('Changed')
  await page.getByRole('link', { name: 'Settings' }).click()
  await input.setInputFiles(path)
  await page.getByText('Cancel').click()
  await input.setInputFiles(path)
  await page.getByText('Replace progress').click()
  await expect(page.getByText('Progress restored.')).toBeVisible()
  await page.goto('/#/review/2')
  await expect(page.getByRole('textbox').first()).toHaveValue('I learned how to organize files.')
})
