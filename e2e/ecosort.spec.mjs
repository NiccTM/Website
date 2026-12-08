// EcoSort classifier UI with /api/classify answered by page.route.
import { test, expect, makePng, scrollThrough } from './helpers.mjs'

const png = () => ({ name: 'sample.png', mimeType: 'image/png', buffer: makePng(320, 240, [40, 160, 90]) })

async function open(page) {
  await page.goto('/projects')
  // The demo mounts when the reader scrolls near it, so scroll down to it.
  await scrollThrough(page, { back: false })
  const section = page.locator('#section-ecosort')
  await expect(section.getByRole('heading', { name: 'EcoSort: waste classifier' })).toBeAttached({ timeout: 15_000 })
  await section.scrollIntoViewIfNeeded()
  return section
}

test.describe('EcoSort classify', () => {
  test('success: a result with the class above the threshold in the table', { tag: ['@smoke'] }, async ({ page }) => {
    let body
    await page.route('**/api/classify', async (route) => {
      body = route.request().postDataJSON()
      await route.fallback()
    })
    const section = await open(page)
    await section.locator('input[type="file"]').setInputFiles(png())
    await expect(section.getByRole('cell', { name: 'Test Class A' })).toBeVisible({ timeout: 15_000 })
    await expect(section.getByRole('cell', { name: '91.0%' })).toBeVisible()
    // 0.72 is above the 0.65 display threshold too; the preview image is shown.
    await expect(section.getByRole('cell', { name: 'Test Class B' })).toBeVisible()
    await expect(section.getByRole('img', { name: 'Classification input' })).toBeVisible()
    expect(typeof body.image).toBe('string')
    expect(body.image.length).toBeGreaterThan(100)
  })

  test('loading state is shown while the request is in flight', async ({ page }) => {
    let release
    const gate = new Promise((r) => { release = r })
    await page.route('**/api/classify', async (route) => { await gate; await route.fallback() })
    const section = await open(page)
    await section.locator('input[type="file"]').setInputFiles(png())
    await expect(section.getByRole('button', { name: /Drop image or click to browse/ })).toHaveCount(0)
    await expect(section.getByRole('cell', { name: 'Test Class A' })).toHaveCount(0)
    release()
    await expect(section.getByRole('cell', { name: 'Test Class A' })).toBeVisible({ timeout: 15_000 })
  })

  test('failure (server error): message and Retry back to the drop zone', async ({ page }) => {
    await page.route('**/api/classify', (route) => route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ error: 'Model unavailable' }) }))
    const section = await open(page)
    await section.locator('input[type="file"]').setInputFiles(png())
    await expect(section.getByText('Model unavailable')).toBeVisible({ timeout: 15_000 })
    await section.getByRole('button', { name: 'Retry' }).click()
    await expect(section.getByRole('button', { name: /Drop image or click to browse/ })).toBeVisible()
  })

  test('failure (429): the rate-limit message', async ({ page }) => {
    await page.route('**/api/classify', (route) => route.fulfill({ status: 429, contentType: 'application/json', body: '{}' }))
    const section = await open(page)
    await section.locator('input[type="file"]').setInputFiles(png())
    await expect(section.getByText('Rate limit reached. Try again later.')).toBeVisible({ timeout: 15_000 })
  })

  test('failure (network abort): an error with Retry, no result', async ({ page }) => {
    await page.route('**/api/classify', (route) => route.abort('failed'))
    const section = await open(page)
    await section.locator('input[type="file"]').setInputFiles(png())
    await expect(section.getByRole('button', { name: 'Retry' })).toBeVisible({ timeout: 15_000 })
    await expect(section.getByRole('cell', { name: 'Test Class A' })).toHaveCount(0)
  })

  test('an unsupported file type is refused without calling the API', async ({ page }) => {
    let calls = 0
    await page.route('**/api/classify', (route) => { calls += 1; return route.fallback() })
    const section = await open(page)
    await section.locator('input[type="file"]').setInputFiles({ name: 'x.gif', mimeType: 'image/gif', buffer: Buffer.from('GIF89a') })
    await expect(section.getByText('Unsupported format. Use JPG, PNG, or WebP.')).toBeVisible()
    expect(calls).toBe(0)
  })

  test('the drop zone is a real button reachable by keyboard', async ({ page }) => {
    const section = await open(page)
    const zone = section.getByRole('button', { name: /Drop image or click to browse/ })
    await zone.focus()
    await expect(zone).toBeFocused()
  })
})
