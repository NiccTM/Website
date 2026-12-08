// Photography tab: direct loads, the prerender/hydration race, no-JS, and the
// full-size viewer's keyboard and dialog behaviour.
import { test, expect, mockApi, tab, waitForStableHeight } from './helpers.mjs'

const GALLERY = '/hobbies?tab=photography'
const TILE = 'button[aria-label^="Open "][aria-label$=" full size"]'

test.describe('direct loads', () => {
  test('/hobbies?tab=photography opens the Photography tab with the grid', { tag: ['@smoke'] }, async ({ page }) => {
    await page.goto(GALLERY)
    await expect(page.getByRole('tab', { name: 'Photography' })).toHaveAttribute('aria-selected', 'true')
    await expect(page.getByRole('tab', { name: 'Audio & Workshop' })).toHaveAttribute('aria-selected', 'false')
    await expect(page.locator(TILE).first()).toBeVisible()
    expect(await page.locator(TILE).count()).toBeGreaterThan(50)
  })

  test('/photography redirects (308) and lands on the Photography tab', async ({ page }) => {
    await page.goto('/photography')
    await expect(page).toHaveURL(/\/hobbies\?tab=photography$/)
    await expect(page.getByRole('tab', { name: 'Photography' })).toHaveAttribute('aria-selected', 'true')
    await expect(page.locator(TILE).first()).toBeVisible()
  })

  test('an unknown ?tab= falls back to the first tab', async ({ page }) => {
    await page.goto('/hobbies?tab=nonsense')
    await expect(page.getByRole('tab', { name: 'Audio & Workshop' })).toHaveAttribute('aria-selected', 'true')
  })

  test('switching tabs by click and by arrow key updates the URL and the panel', async ({ page }) => {
    await page.goto('/hobbies')
    await page.getByRole('tab', { name: 'Photography' }).click()
    await expect(page).toHaveURL(/tab=photography/)
    await expect(page.locator(TILE).first()).toBeVisible()
    await waitForStableHeight(page, 500)
    await page.getByRole('tab', { name: 'Photography' }).focus()
    await page.keyboard.press('ArrowLeft')
    await expect(page.getByRole('tab', { name: 'Audio & Workshop' })).toHaveAttribute('aria-selected', 'true')
    await expect(page).not.toHaveURL(/tab=/)
  })
})

test.describe('prerender then hydrate', () => {
  test('tiles whose image loaded before hydration become visible', async ({ page }) => {
    // Hold the app's scripts back so the prerendered tiles load their images
    // with nobody listening, which is the real-world race on a slow script.
    let release
    const gate = new Promise((r) => { release = r })
    await page.route('**/assets/*.js', async (route) => { await gate; await route.continue() })
    await page.goto(GALLERY, { waitUntil: 'commit' })

    const hydrated = () => page.evaluate(() => {
      const root = document.getElementById('root')
      return !!root && Object.keys(root).some((k) => k.startsWith('__reactContainer'))
    })
    await page.waitForFunction(() => document.querySelectorAll('img.photo-tile-img').length > 0)
    // Wait for at least a few prerendered images to finish loading, un-hydrated.
    await page.waitForFunction(() => [...document.querySelectorAll('img.photo-tile-img')].filter((i) => i.complete && i.naturalWidth > 0).length >= 4, null, { timeout: 20_000 })
    expect(await hydrated(), 'the test must observe the page before hydration').toBe(false)
    // Mark the images that finished loading before hydration. Only those are
    // the race: images that finish later are covered by the normal load event.
    const early = await page.evaluate(() => {
      const done = [...document.querySelectorAll('img.photo-tile-img')].filter((i) => i.complete && i.naturalWidth > 0)
      done.forEach((i) => { i.dataset.early = '1' })
      return done.length
    })
    expect(early).toBeGreaterThanOrEqual(4)

    release()
    await expect.poll(hydrated, { timeout: 15_000 }).toBe(true)
    // Each of them must become opaque and lose its placeholder after hydration.
    await expect.poll(() => page.evaluate(() => {
      const imgs = [...document.querySelectorAll('img[data-early]')]
      return {
        count: imgs.length,
        transparent: imgs.filter((i) => parseFloat(getComputedStyle(i).opacity) < 1).length,
        placeholders: imgs.filter((i) => i.closest('button')?.querySelector('.photo-tile-wait')).length,
      }
    }), { timeout: 10_000 }).toEqual({ count: early, transparent: 0, placeholders: 0 })
  })
})

test.describe('without JavaScript', () => {
  test('the prerendered gallery shows its photographs, nothing stuck hidden', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, baseURL, viewport: { width: 1280, height: 800 } })
    try {
      const page = await context.newPage()
      await mockApi(page)
      const res = await page.goto(GALLERY)
      expect(res.status()).toBe(200)
      await expect(page.locator('h1').first()).toHaveText(/Hobbies/)
      const imgs = page.locator('img.photo-tile-img')
      expect(await imgs.count()).toBeGreaterThan(50)
      // Locator assertions only: with scripting off, page.evaluate-style
      // calls are not reliable in every engine.
      const tiles = page.locator('button[aria-label$=" full size"]')
      await tiles.nth(8).scrollIntoViewIfNeeded()
      for (let i = 0; i < 12; i++) {
        await expect(imgs.nth(i), `tile ${i} image`).toHaveCSS('opacity', '1')
        await expect(imgs.nth(i), `tile ${i} image`).toBeVisible()
      }
      await expect(page.locator('.photo-tile-wait:visible'), 'loading placeholders still displayed').toHaveCount(0)
      await expect(tiles.nth(0)).toBeVisible()
      await expect(tiles.last()).toBeAttached()
      // The page's own headings are readable.
      await expect(page.getByRole('heading', { level: 2, name: 'Photography' })).toBeAttached()
    } finally {
      await context.close()
    }
  })

  test('every prerendered route has content without JavaScript', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, baseURL })
    try {
      const page = await context.newPage()
      for (const path of ['/', '/projects', '/hardware', '/hobbies', '/about', '/colophon']) {
        await page.goto(path)
        await expect(page.locator('h1').first(), path).toBeVisible()
        expect((await page.locator('main').innerText()).length, path).toBeGreaterThan(200)
      }
    } finally {
      await context.close()
    }
  })
})

test.describe('full-size viewer (dialog)', () => {
  const openFirstTile = async (page) => {
    await page.goto(GALLERY)
    const tile = page.locator(TILE).first()
    await expect(tile).toBeVisible()
    await waitForStableHeight(page, 300)
    const label = await tile.getAttribute('aria-label')
    await tile.focus()
    await expect(tile).toBeFocused()
    await page.keyboard.press('Enter')
    return { tile, label }
  }
  const inside = (page) => page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'))

  test('opens from a tile with the keyboard, named dialog, focus moves in', { tag: ['@smoke'] }, async ({ page }) => {
    const { label } = await openFirstTile(page)
    const caption = label.replace(/^Open /, '').replace(/ full size$/, '')
    const dialog = page.getByRole('dialog', { name: new RegExp(`^${caption.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\. Image viewer`) })
    await expect(dialog).toBeVisible()
    await expect(dialog).toHaveAttribute('aria-modal', 'true')
    await expect(page.getByRole('button', { name: 'Close' })).toBeFocused()
    expect(await inside(page)).toBe(true)
  })

  test('Tab and Shift+Tab stay inside the dialog; Escape closes and focus returns to the tile', async ({ page }) => {
    const { tile, label } = await openFirstTile(page)
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    for (let i = 0; i < 12; i++) {
      await tab(page)
      expect(await inside(page), `Tab press ${i + 1} left the dialog`).toBe(true)
    }
    for (let i = 0; i < 12; i++) {
      await tab(page, { shift: true })
      expect(await inside(page), `Shift+Tab press ${i + 1} left the dialog`).toBe(true)
    }
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await expect(tile).toBeFocused()
    expect(await page.evaluate(() => document.activeElement?.getAttribute('aria-label'))).toBe(label)
  })

  test('arrow keys move between photographs and the name follows', async ({ page }) => {
    await openFirstTile(page)
    const dialog = page.getByRole('dialog')
    const first = await dialog.getAttribute('aria-label')
    await page.keyboard.press('ArrowRight')
    await expect.poll(() => dialog.getAttribute('aria-label')).not.toBe(first)
    await page.keyboard.press('ArrowLeft')
    await expect.poll(() => dialog.getAttribute('aria-label')).toBe(first)
  })
})
