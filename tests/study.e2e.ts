import { test, expect } from '@playwright/test'

test('the first topic and its note survive a full reload', async ({ page }) => {
  await page.goto('/')
  await page.getByText('Start learning').click()
  await page.getByRole('textbox').first().fill('Compare the shell with a script.')
  await page.getByText('Mark as done').first().click()
  await expect(page.getByText('11% complete')).toBeVisible()
  await page.reload()
  await expect(page.getByText('11% complete')).toBeVisible()
  await page.getByRole('link', { name: 'Notebook', exact: true }).click()
  await expect(page.getByText('Compare the shell with a script.')).toBeVisible()
  await page.getByText('Edit in chapter').click()
  await expect(page.getByRole('textbox').first()).toHaveValue('Compare the shell with a script.')
})
