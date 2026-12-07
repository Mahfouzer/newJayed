import { test, expect } from '@playwright/test'

test('Arabic city headline uses the Arabic city name', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('lang', 'ar'))
  await page.goto('/cities/dubai')
  await expect(page.locator('h1')).toHaveText('نبني مواقع وتطبيقات للشركات في دبي.', { timeout: 15_000 })
})
