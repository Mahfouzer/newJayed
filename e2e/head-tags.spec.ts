import { test, expect } from '@playwright/test'

test('no client-side hreflang until real /ar/ pages exist', async ({ page }) => {
  await page.goto('/about')
  // ponytail: the dev server never goes network-idle; 3s is ample for hydration and DocumentMetaSync's effect
  await page.waitForTimeout(3000)
  await expect(page.locator('link[hreflang]')).toHaveCount(0)
})
