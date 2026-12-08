// Smoke test against a real deployment. Runs only when E2E_BASE_URL is set
// (the 'deployed' project in playwright.config.mjs). Nothing is mocked: this
// is the one place the real serverless functions are exercised.
//
//   E2E_BASE_URL            https://example.invalid          (required)
//   E2E_STORAGE_STATE       path to a Playwright storage-state JSON for a
//                           deployment behind a login or preview protection
//                           (optional; keep it in a gitignored place)
import { test, expect } from '@playwright/test'

const ROUTES = ['/', '/projects', '/projects/bldc-motor', '/projects/nupower-p100', '/projects/car-audio-dsp', '/projects/home-theatre-acoustics', '/hardware', '/hardware/reference', '/hobbies', '/hobbies/cd-player', '/about', '/colophon']

test.describe('deployment smoke (no mocks)', () => {
  for (const path of ROUTES) {
    test(`${path} answers 200 with a heading`, async ({ page }) => {
      const res = await page.goto(path)
      expect(res.status()).toBe(200)
      await expect(page.locator('h1').first()).toBeVisible()
    })
  }

  for (const [from, to] of [['/photography', '/hobbies?tab=photography'], ['/archive', '/hobbies'], ['/systems', '/projects'], ['/reference', '/hardware/reference']]) {
    test(`${from} redirects with 308 to ${to}`, async ({ request }) => {
      const res = await request.get(from, { maxRedirects: 0 })
      expect(res.status()).toBe(308)
      expect(res.headers()['location']).toBe(to)
    })
  }

  test('an unknown route answers 404 with the 404 page', async ({ page }) => {
    const res = await page.goto('/no-such-page')
    expect(res.status()).toBe(404)
    await expect(page.getByRole('heading', { level: 1, name: '404' })).toBeVisible()
  })

  test('/api/discogs returns a collection and the Vinyl archive renders it', async ({ page, request }) => {
    const res = await request.get('/api/discogs')
    expect(res.status()).toBe(200)
    expect(res.headers()['content-type']).toContain('application/json')
    const body = await res.json()
    expect(Array.isArray(body)).toBe(true)
    expect(body.length).toBeGreaterThan(0)
    await page.goto('/hobbies#section-vinyl')
    const cards = page.locator('#section-vinyl .grid button')
    await expect(cards.first()).toBeVisible({ timeout: 30_000 })
    expect(await cards.count()).toBe(body.length)
  })

  test('the Colophon carries the build stamp', async ({ page }) => {
    await page.goto('/colophon')
    const imprint = page.locator('.colophon-imprint')
    await expect(imprint).toBeVisible()
    await expect(imprint).toContainText('This copy')
    await expect(imprint).toContainText(/Commit\s+[0-9a-f]{7,}/)
  })
})
