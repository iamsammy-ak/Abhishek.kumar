import { test, expect } from '@playwright/test'

test('readable profile, project search, calculator and CV work under a subdirectory', async ({ page, request }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message))
  await page.goto('./')
  await expect(page.getByRole('heading', { name: 'Technical depth. Human impact.' })).toBeVisible()
  await expect(page.locator('.featured-project')).toHaveCount(6)
  await page.getByRole('searchbox').fill('semantic-cache')
  await expect(page.locator('.project-directory > a')).toHaveCount(1)
  await expect(page.locator('.project-directory > a')).toHaveAttribute('href', 'https://github.com/iamsammy-ak/semantic-cache-gateway')
  await page.getByRole('searchbox').fill('nothing-matches-this')
  await expect(page.locator('.empty-state')).toBeVisible()
  await expect(page.locator('.lab-result')).toContainText('5.0')
  await page.getByRole('slider', { name: 'Human review time' }).press('End')
  await expect(page.locator('.lab-result')).toContainText('Additional time required')
  expect((await request.get('./Abhishek_Kumar_CV.pdf')).headers()['content-type']).toBe('application/pdf')
  expect(errors).toEqual([])
  await expect(page.locator('iframe')).toHaveCount(0)
  expect(await page.locator('body').innerText()).not.toMatch(/scenic route|3D world|World credits|Explore in 3D/i)
  await page.screenshot({ path: 'public/social-preview.png' })
  await page.screenshot({ path: 'artifacts/profile-desktop.png', fullPage: true })
})

test('mobile and reduced-motion provide the full profile without loading the world', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./')
  await expect(page.locator('iframe')).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Technical depth. Human impact.' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy()
  await page.screenshot({ path: 'artifacts/profile-mobile.png', fullPage: true })
})

