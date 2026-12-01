import { test, expect } from '@playwright/test'

const unbuilt = page => page.locator('[data-build]:not([data-built])')
const noSidewaysScroll = page => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)

test('with agents off the whole portfolio is readable straight away', async ({ page, request }) => {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('./?agents=off')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('AbhishekKumar')
  await expect(page.getByRole('heading', { name: 'Work that ships' })).toBeVisible()
  await expect(page.locator('.card')).toHaveCount(13)
  await expect(page.locator('.more-row')).toHaveCount(12)
  await expect(page.locator('.t-item')).toHaveCount(15)
  await expect(page.locator('.cert')).toHaveCount(10)
  await expect(page.locator('.folio')).toHaveCount(3)
  await expect(page.locator('.folio').first()).toHaveAttribute('href', 'https://iamsammy-ak.github.io/ai-portfolio/')
  await expect(page.locator('.tool-group')).toHaveCount(6)
  await expect(page.locator('.step')).toHaveCount(6)
  expect((await request.get('./portfolios/street.webp')).ok()).toBeTruthy()
  await expect(page.getByRole('heading', { name: 'University projects' })).toBeVisible()
  await expect(page.locator('.t-item').first()).toContainText('Chief Technology Officer')
  await expect(page.locator('.word-flow canvas')).toBeVisible()
  await expect(page.locator('.agent-layer')).toHaveCount(0)
  await expect(page.locator('#boot')).toHaveCount(0)
  await expect(page.locator('.card-link').first()).toHaveAttribute('href', 'https://github.com/iamsammy-ak/typed-multi-agent-swarm')
  expect((await request.get('./Abhishek_Kumar_CV.pdf')).headers()['content-type']).toBe('application/pdf')
  expect((await request.get('./headshot.webp')).ok()).toBeTruthy()
  expect(await page.locator('body').innerText()).not.toMatch(/coach/i)
  expect(await noSidewaysScroll(page)).toBeTruthy()
  expect(errors).toEqual([])
  await page.screenshot({ path: 'artifacts/desktop-full.png', fullPage: true })
})

test('agents build the page from empty, then leave', async ({ page }) => {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('./?agents=on')
  await expect(page.locator('html')).toHaveClass(/build-mode/)
  await expect(page.locator('.hero h1')).toBeHidden()
  await expect(page.locator('.agent-cursor')).toHaveCount(12)
  await expect(page.locator('.wire').first()).toBeAttached()
  await page.screenshot({ path: 'artifacts/desktop-building.png' })
  await expect(page.locator('#top [data-build]:not([data-built])')).toHaveCount(0, { timeout: 20000 })
  await expect(page.locator('.hero h1')).toHaveText('AbhishekKumar')
  await expect(page.locator('.hero h1 .tw-rest')).toHaveCount(0)

  // Walk down the page: each section builds as it comes into view.
  const height = await page.evaluate(() => document.documentElement.scrollHeight)
  for (let top = 0; top <= height; top += 500) {
    await page.evaluate(y => window.scrollTo({ top: y, behavior: 'instant' }), top)
    await page.waitForTimeout(250)
  }
  await expect(unbuilt(page)).toHaveCount(0, { timeout: 30000 })
  await expect(page.locator('.agent-layer')).toHaveCount(0, { timeout: 5000 })
  await expect(page.locator('html')).not.toHaveClass(/build-mode/)
  await expect(page.locator('.tw-rest')).toHaveCount(0)
  expect(errors).toEqual([])
})

test('the dock pauses, switches agents off and remembers the choice', async ({ page }) => {
  await page.goto('./?agents=on')
  await expect(page.locator('.agent-cursor')).toHaveCount(12)
  await page.keyboard.press('p')
  await expect(page.locator('html')).toHaveClass(/agents-paused/)
  await expect(page.getByRole('button', { name: /Resume/ })).toBeVisible()
  await page.keyboard.press('p')
  await expect(page.locator('html')).not.toHaveClass(/agents-paused/)

  await page.getByRole('button', { name: /Agents on/ }).click()
  await expect(unbuilt(page)).toHaveCount(0)
  await expect(page.locator('.agent-layer')).toHaveCount(0)
  await expect(page.getByRole('button', { name: /Pause/ })).toBeDisabled()
  expect(await page.evaluate(() => localStorage.getItem('agents'))).toBe('off')

  await page.goto('./')
  await expect(page.locator('html')).not.toHaveClass(/build-mode/)
  await expect(page.getByRole('button', { name: /Agents off/ })).toBeVisible()
})

test('the tour rebuilds the page and scrolls it on its own until stopped', async ({ page }) => {
  await page.goto('./?agents=off')
  await page.getByRole('button', { name: /Tour/ }).click()
  await expect(page.getByRole('button', { name: /Stop tour/ })).toBeVisible({ timeout: 15000 })
  await expect(page.locator('.agent-cursor')).toHaveCount(12)
  await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 30000 }).toBeGreaterThan(150)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Tour T' })).toBeVisible()
  const stoppedAt = await page.evaluate(() => window.scrollY)
  await page.waitForTimeout(600)
  expect(await page.evaluate(() => window.scrollY)).toBe(stoppedAt)
})

test('phones get six cursors and no sideways scroll', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./?agents=on')
  await expect(page.locator('.agent-cursor')).toHaveCount(6)
  await expect(page.locator('.hero h1')).toBeVisible({ timeout: 25000 })
  await page.screenshot({ path: 'artifacts/mobile-building.png' })

  // The links are hidden behind the menu here; the build must still finish.
  const height = await page.evaluate(() => document.documentElement.scrollHeight)
  for (let top = 0; top <= height; top += 700) {
    await page.evaluate(y => window.scrollTo({ top: y, behavior: 'instant' }), top)
    await page.waitForTimeout(120)
  }
  await expect(unbuilt(page)).toHaveCount(0, { timeout: 30000 })
  await expect(page.locator('.agent-layer')).toHaveCount(0, { timeout: 5000 })
  expect(await noSidewaysScroll(page)).toBeTruthy()
  await page.goto('./?agents=off')
  expect(await noSidewaysScroll(page)).toBeTruthy()
  await page.screenshot({ path: 'artifacts/mobile-full.png', fullPage: true })
})

test('reduced motion loads the finished page unless agents are asked for', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./')
  await expect(page.locator('html')).not.toHaveClass(/build-mode/)
  await expect(page.locator('.agent-layer')).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Work that ships' })).toBeVisible()
  await page.goto('./?agents=on')
  await expect(page.locator('html')).toHaveClass(/build-mode/)
  await expect(page.locator('.agent-cursor')).toHaveCount(12)
})

test('social preview image', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 630 })
  await page.goto('./?agents=off')
  await page.evaluate(() => document.fonts.ready)
  await page.addStyleTag({ content: '.dock{display:none}.hero-word{animation:none}' })
  await page.screenshot({ path: 'public/social-preview.png' })
})

test('phones and small tablets get a menu that opens and jumps to a section', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./?agents=off')
  const nav = page.getByRole('navigation', { name: 'Main navigation' })
  await expect(nav).toBeHidden()
  await page.getByRole('button', { name: 'Open menu' }).click()
  await expect(nav).toBeVisible()
  await nav.getByRole('link', { name: 'Record' }).click()
  await expect(nav).toBeHidden()
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(2000)
  await page.getByRole('button', { name: 'Open menu' }).click()
  await page.keyboard.press('Escape')
  await expect(nav).toBeHidden()
})

for (const [name, width, height] of [['small phone', 360, 740], ['tablet upright', 768, 1024], ['tablet sideways', 1024, 768]]) {
  test(`no sideways scroll on a ${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('./?agents=off')
    await expect(page.getByRole('heading', { name: 'Work that ships' })).toBeAttached()
    expect(await noSidewaysScroll(page)).toBeTruthy()
  })
}
