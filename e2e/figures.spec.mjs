// Figure loading and error states, using the prototype photograph panel on
// /hardware (DigitalTwinPanel) and the prerendered gallery tiles.
import { test, expect, makePng, scrollThrough, waitHydrated } from './helpers.mjs'

const FIG = (page) => page.locator('figure').filter({ has: page.getByRole('button', { name: /Open Physical prototype full size/ }) }).first()
const hydrated = (page) => page.evaluate(() => {
  const root = document.getElementById('root')
  return !!root && Object.keys(root).some((k) => k.startsWith('__reactContainer'))
})

test.describe('figure image states', () => {
  test('loading: the well keeps its 4:3 box while the image is slow, then shows the image', async ({ page }) => {
    let release
    const gate = new Promise((r) => { release = r })
    await page.route(/motor-proto/, async (route) => {
      await gate
      await route.fulfill({ status: 200, contentType: 'image/png', body: makePng(800, 600) })
    })
    // 'load' would wait for the held image in some engines.
    await page.goto('/hardware', { waitUntil: 'domcontentloaded' })
    await waitHydrated(page)
    const fig = FIG(page)
    await fig.scrollIntoViewIfNeeded()
    const well = fig.getByRole('button', { name: /Open Physical prototype full size/ })
    await expect(well).toBeVisible()
    const before = await well.boundingBox()
    expect(before.width).toBeGreaterThan(100)
    expect(before.height).toBeGreaterThan(100)
    release()
    await expect.poll(() => fig.locator('img').evaluate((i) => i.complete && i.naturalWidth > 0)).toBe(true)
    const after = await well.boundingBox()
    expect(Math.abs(after.height - before.height), 'the well changed height when the image arrived').toBeLessThanOrEqual(1)
    expect(Math.abs(after.width - before.width)).toBeLessThanOrEqual(1)
  })

  test('error after hydration: the figure says so in text, no broken-image icon, no layout collapse', async ({ page }) => {
    // Fail the photograph only once React is running, so this tests the state
    // itself; the next test covers a failure that beats hydration.
    await page.route(/motor-proto/, async (route) => {
      await expect.poll(() => hydrated(page)).toBe(true)
      await page.waitForTimeout(500)
      await route.abort('failed')
    })
    await page.goto('/hardware', { waitUntil: 'domcontentloaded' })
    await waitHydrated(page)
    const fig = FIG(page)
    await fig.scrollIntoViewIfNeeded()
    const well = fig.getByRole('button', { name: /Open Physical prototype full size/ })
    await expect(fig.getByText('Physical prototype: the image did not load.')).toBeVisible({ timeout: 15_000 })
    await expect(fig.locator('img')).toHaveCount(0)
    const box = await well.boundingBox()
    expect(box.height, 'the failed figure collapsed').toBeGreaterThan(100)
    await expect(fig.locator('figcaption')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })

  // DEFECT (found by this suite): DigitalTwinPanel only learns of a failed
  // image through its onError prop. The panel is prerendered, so an image that
  // fails before React hydrates fires `error` with nobody listening and the
  // figure is left as an empty well with no message. PhotoTile in the gallery
  // had the same race and now checks `img.complete` on mount (R11); this panel
  // has no such check. Expected to fail until the panel does the same.
  test('error before hydration: the figure still says the image did not load', async ({ page }) => {
    let release
    const gate = new Promise((r) => { release = r })
    await page.route('**/assets/*.js', async (route) => { await gate; await route.continue() })
    await page.route(/motor-proto/, (route) => route.abort('failed'))
    await page.goto('/hardware', { waitUntil: 'commit' })
    const img = page.locator('figure img[src*="motor-proto"]').first()
    await img.scrollIntoViewIfNeeded()
    // Failed, unhydrated.
    await expect.poll(() => img.evaluate((i) => i.complete && i.naturalWidth === 0), { timeout: 15_000 }).toBe(true)
    expect(await hydrated(page)).toBe(false)
    release()
    await expect.poll(() => hydrated(page), { timeout: 15_000 }).toBe(true)
    await expect(FIG(page).getByText('Physical prototype: the image did not load.')).toBeVisible({ timeout: 10_000 })
  })

  test('a gallery photograph that fails to load stops showing the loading placeholder', async ({ page }) => {
    await page.route(/Remastered(%20| )Photos\/thumbs\/Northern(%20| )Lights/, (route) => route.abort('failed'))
    await page.goto('/hobbies?tab=photography')
    const tile = page.getByRole('button', { name: 'Open Northern Lights full size' })
    await expect(tile).toBeVisible()
    await expect(tile.locator('.photo-tile-wait')).toHaveCount(0, { timeout: 15_000 })
    const box = await tile.boundingBox()
    expect(box.height).toBeGreaterThan(50)
  })

  test('every image on /hardware has an alt attribute', async ({ page }) => {
    await page.goto('/hardware')
    await scrollThrough(page)
    const bad = await page.evaluate(() => [...document.querySelectorAll('main img')].filter((i) => !i.hasAttribute('alt')).map((i) => i.currentSrc || i.src))
    expect(bad, 'images with no alt attribute').toEqual([])
  })
})
