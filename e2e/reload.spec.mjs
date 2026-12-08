// Reload keeps the reader's place.
//
// Known, accepted limitation (see e2e/README.md): when the reader was inside a
// lazily loaded section (for example /hobbies at 4200 px, down among the
// signal chains and the vinyl archive), a reload restores a clamped position,
// short of where they were by roughly 500 to 1000 px depending on the browser,
// because the browser restores before those sections have grown the page. It
// is not being fixed: the available fixes are fragile and Back/Forward
// reliability takes precedence. The exact cases below pin the behaviour that
// does work; the last test pins the limitation so that a change to it, better
// or worse, is noticed.
import { test, expect, scrollY, maxScroll, scrollThrough, waitForStableHeight, expectScrollNear } from './helpers.mjs'

const EXACT = [
  { path: '/hobbies', y: 1800 },
  { path: '/projects', y: 2400 },
  { path: '/hardware', y: 3000 },
]

test.describe('reload restores the position exactly where nothing lazy sits above it', () => {
  for (const { path, y } of EXACT) {
    test(`${path} at ${y}px`, async ({ page }) => {
      await page.goto(path)
      await waitForStableHeight(page)
      expect(await maxScroll(page), `${path} is too short`).toBeGreaterThanOrEqual(y)
      await page.evaluate((v) => window.scrollTo(0, v), y)
      await expectScrollNear(page, y, 1, 200)
      // Let the browser record the position before leaving.
      await page.waitForTimeout(300)
      await page.reload()
      await expect(page.locator('h1').first()).toBeVisible()
      await expectScrollNear(page, y, 2, 600)
    })
  }
})

test.describe('known limitation: reload from inside a lazily loaded section', () => {
  test('/hobbies at 4200px is restored at least partway, not to the top', async ({ page }) => {
    await page.goto('/hobbies')
    await scrollThrough(page, { back: false })
    await waitForStableHeight(page)
    expect(await maxScroll(page)).toBeGreaterThanOrEqual(4200)
    await page.evaluate(() => window.scrollTo(0, 4200))
    await expectScrollNear(page, 4200, 1, 200)
    await page.waitForTimeout(300)
    await page.reload()
    await expect(page.locator('h1').first()).toBeVisible()
    await waitForStableHeight(page, 800)
    const y = await scrollY(page)
    // Not the top: the reader keeps a place. Not necessarily exact: see above.
    expect(y, `restored to ${y}, expected a partial restore`).toBeGreaterThan(1000)
    expect(y).toBeLessThanOrEqual(4202)
    test.info().annotations.push({ type: 'observed', description: `scrollY after reload: ${y} (was 4200)` })
  })
})
