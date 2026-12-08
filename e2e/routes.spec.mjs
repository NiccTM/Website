// Every public route loads cleanly; redirects and the 404 behave as vercel.json says.
import { test, expect, ROUTES, watchErrors, scrollThrough, waitForStableHeight } from './helpers.mjs'

for (const { path, title } of ROUTES) {
  for (const width of [390, 1440]) {
    const tag = path === '/' && width === 390 ? ['@smoke'] : path === '/hobbies?tab=photography' && width === 1440 ? ['@smoke'] : []
    test(`${path} loads at ${width}px: 200, h1, title, no errors, no horizontal overflow`, { tag }, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      const errors = watchErrors(page)
      const res = await page.goto(path)
      expect(res.status()).toBe(200)
      await expect(page.locator('h1').first()).toBeVisible()
      await expect(page).toHaveTitle(title)
      await scrollThrough(page)
      await waitForStableHeight(page)
      const overflow = await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, innerWidth }))
      expect(overflow.scrollWidth, 'document is wider than the viewport').toBeLessThanOrEqual(overflow.innerWidth)
      expect(errors, 'console or page errors').toEqual([])
    })
  }
}

test.describe('redirects', () => {
  const REDIRECTS = [
    ['/photography', '/hobbies?tab=photography'],
    ['/archive', '/hobbies'],
    ['/systems', '/projects'],
    ['/reference', '/hardware/reference'],
  ]
  for (const [from, to] of REDIRECTS) {
    test(`${from} answers 308 to ${to}`, { tag: from === '/photography' ? ['@smoke'] : [] }, async ({ request }) => {
      const res = await request.get(from, { maxRedirects: 0 })
      expect(res.status()).toBe(308)
      expect(res.headers()['location']).toBe(to)
    })
  }
})

test.describe('404', () => {
  test('/no-such-page answers 404 and shows the 404 page with its links', { tag: ['@smoke'] }, async ({ page }) => {
    const res = await page.goto('/no-such-page')
    expect(res.status()).toBe(404)
    await expect(page.getByRole('heading', { level: 1, name: '404' })).toBeVisible()
    await expect(page).toHaveTitle('Nic Piraino | Page not found')
    const nav = page.getByRole('navigation', { name: 'Where to go instead' })
    for (const [name, href] of [['Home page', '/'], ['Projects', '/projects'], ['Hardware', '/hardware']]) {
      await expect(nav.getByRole('link', { name })).toHaveAttribute('href', href)
    }
  })

  test('a 404 link leads to a real page', async ({ page }) => {
    await page.goto('/no-such-page')
    await page.getByRole('navigation', { name: 'Where to go instead' }).getByRole('link', { name: /Projects/ }).click()
    await expect(page).toHaveURL(/\/projects$/)
    await expect(page.locator('h1').first()).toHaveText(/Projects/)
  })
})
