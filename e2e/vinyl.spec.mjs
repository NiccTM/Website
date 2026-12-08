// Vinyl archive (Discogs): loading, failure and success, with /api/discogs
// answered by page.route. The real endpoint is never called.
import { test, expect, fixture } from './helpers.mjs'

// A card is named by the text it shows, in order (R11 final acceptance, WCAG 2.5.3).
const CARD_1 = /^Fixture Record 1\s*Test Artist\s*·\s*1991$/

const SECTION = '#section-vinyl'
const records = fixture('discogs.json')

// Opens /hobbies and scrolls the vinyl section into view. A deep link
// (/hobbies#section-vinyl) is tested separately in navigation.spec.mjs.
async function openVinyl(page) {
  await page.goto('/hobbies')
  await page.locator(SECTION).scrollIntoViewIfNeeded()
}

test.describe('vinyl archive', () => {
  test('loading state shows while the collection is in flight, then the grid', async ({ page }) => {
    let release
    const gate = new Promise((r) => { release = r })
    await page.route('**/api/discogs', async (route) => {
      await gate
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(records) })
    })
    await openVinyl(page)
    const section = page.locator(SECTION)
    await expect(section.getByText('Fetching collection…')).toBeVisible({ timeout: 15_000 })
    expect(await section.getByRole('button').count()).toBe(0)
    release()
    await expect(section.getByText(`${records.length} records`, { exact: false })).toBeVisible()
    await expect(section.getByText('Fetching collection…')).toHaveCount(0)
  })

  test('success state: one card per record, named by its visible title, artist and year (WCAG 2.5.3)', { tag: ['@smoke'] }, async ({ page }) => {
    await openVinyl(page)
    const section = page.locator(SECTION)
    await expect(section.getByRole('button', { name: CARD_1 })).toBeVisible()
    await expect(section.locator('.grid button')).toHaveCount(records.length)
    // Sleeves load (through the mocked image proxy). Lazy images only load when
    // near the viewport, so bring the grid to it first.
    await section.locator('.grid button').first().scrollIntoViewIfNeeded()
    await expect.poll(() => section.locator('img').evaluateAll((imgs) => imgs.filter((i) => i.complete && i.naturalWidth > 0).length)).toBeGreaterThan(0)
  })

  test('failure state (HTTP 500): says so, offers Retry and the Discogs link, no invented records', async ({ page }) => {
    await page.route('**/api/discogs', (route) => route.fulfill({ status: 500, contentType: 'application/json', body: '{}' }))
    await openVinyl(page)
    const section = page.locator(SECTION)
    await expect(section.getByText('The Discogs collection is temporarily unavailable.')).toBeVisible()
    await expect(section.getByText('Collection unavailable')).toBeVisible()
    await expect(section.getByRole('button', { name: 'Retry' })).toBeVisible()
    await expect(section.getByRole('link', { name: 'The collection on Discogs' })).toHaveAttribute('href', /discogs\.com/)
    await expect(section.locator('.grid button')).toHaveCount(0)
  })

  test('failure state (network abort): same recovery controls', async ({ page }) => {
    await page.route('**/api/discogs', (route) => route.abort('failed'))
    await openVinyl(page)
    const section = page.locator(SECTION)
    await expect(section.getByText('Collection unavailable')).toBeVisible()
    await expect(section.getByRole('button', { name: 'Retry' })).toBeVisible()
    await expect(section.getByRole('link', { name: 'The collection on Discogs' })).toBeVisible()
  })

  test('failure state (HTML instead of JSON, as with no serverless runtime)', async ({ page }) => {
    await page.route('**/api/discogs', (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>x</title>' }))
    await openVinyl(page)
    await expect(page.locator(SECTION).getByText('The Discogs collection is temporarily unavailable.')).toBeVisible()
  })

  test('Retry after a failure loads the grid', async ({ page }) => {
    let calls = 0
    await page.route('**/api/discogs', (route) => {
      calls += 1
      if (calls === 1) return route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ error: 'try later' }) })
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(records) })
    })
    await openVinyl(page)
    const section = page.locator(SECTION)
    await section.getByRole('button', { name: 'Retry' }).click()
    await expect(section.locator('.grid button')).toHaveCount(records.length)
    expect(calls).toBe(2)
  })

  test('a sleeve that fails to load falls back to the album glyph, not a broken image', async ({ page }) => {
    await page.route('**/api/image-proxy**', (route) => route.fulfill({ status: 502, body: 'bad gateway' }))
    await openVinyl(page)
    const card = page.locator(SECTION).getByRole('button', { name: CARD_1 })
    await expect(card).toBeVisible()
    await card.scrollIntoViewIfNeeded()
    await expect(card.locator('img')).toHaveCount(0, { timeout: 10_000 })
    await expect(card.locator('.material-symbols-rounded').first()).toBeAttached()
  })
})
