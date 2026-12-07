import { test, expect } from '@playwright/test'

const STEPS = [
  'What are we building?',
  'Where are you right now?',
  "What's your budget range?",
  'When do you need it?',
  'Last step — who are we talking to?',
]

test('quote form steps are labelled groups and contact fields have names and autofill hints', async ({ page }) => {
  await page.goto('/quote')
  for (let i = 0; i < STEPS.length - 1; i++) {
    // retried because a click that lands before hydration does nothing
    await expect(async () => {
      await page.getByRole('group', { name: STEPS[i] }).getByRole('button').first().click({ timeout: 2000 })
      await expect(page.getByRole('group', { name: STEPS[i + 1] })).toBeVisible({ timeout: 2000 })
    }).toPass({ timeout: 20_000 })
  }
  const contact = page.getByRole('group', { name: STEPS[4] })
  await expect(contact.getByLabel('Your name')).toHaveAttribute('autocomplete', 'name')
  await expect(contact.getByLabel('Company')).toHaveAttribute('autocomplete', 'organization')
  await expect(contact.getByLabel('Work email')).toHaveAttribute('autocomplete', 'email')
  await expect(contact.getByLabel('Phone / WhatsApp')).toHaveAttribute('autocomplete', 'tel')
  await expect(contact.getByLabel('Anything else?')).toHaveAttribute('name', 'notes')
})
