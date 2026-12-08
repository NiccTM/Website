// Scroll behaviour across real navigations: Back/Forward restoration, new
// pages starting at the top, and deep links that survive lazy content above.
import { test, expect, clickInPlace, scrollThrough, scrollY, maxScroll, expectScrollNear, waitForStableHeight } from './helpers.mjs'

const NAV = 'nav[aria-label="Main navigation"]'

// A reader's journey: scroll down a long page, follow a nav link to another
// page (usually a shorter one), then Back and Forward. Cases from the
// Release 11 final reviewer's scenario.
const CASES = [
  { from: '/hobbies', y: 2500, link: '/about', smoke: true },
  { from: '/projects', y: 1500, link: '/about' },
  { from: '/colophon', y: 1500, link: '/about' },
  { from: '/about', y: 900, link: '/hobbies' },
]

test.describe('Back and Forward after a real link click', () => {
  for (const c of CASES) {
    test(`${c.from} at ${c.y}px -> ${c.link} -> Back -> Forward`, { tag: c.smoke ? ['@smoke'] : [] }, async ({ page }) => {
      await page.goto(c.from)
      await scrollThrough(page, { back: false })
      await waitForStableHeight(page)
      expect(await maxScroll(page), `${c.from} is too short for this case`).toBeGreaterThanOrEqual(c.y)
      await page.evaluate((y) => window.scrollTo(0, y), c.y)
      await expectScrollNear(page, c.y, 1, 200)
      const before = await scrollY(page)

      // Follow the link without scrolling to it first (see clickInPlace).
      await clickInPlace(page.locator(`${NAV} a[href="${c.link}"]:visible`).first())
      await page.waitForURL('**' + c.link)
      await expect(page.locator('h1').first()).toBeVisible()
      await expectScrollNear(page, 0, 0, 300)

      await page.goBack()
      await expect(page).toHaveURL(new RegExp(c.from.replace('/', '\\/') + '$'))
      await expectScrollNear(page, before, 2)

      await page.goForward()
      await page.waitForURL('**' + c.link)
      // Forward returns to the position the link's page was left at: the top.
      await expectScrollNear(page, 0, 2)
    })
  }

  test('Forward restores the scroll of the page it returns to', async ({ page }) => {
    // /projects scrolled -> /about scrolled -> Back -> Back -> Forward.
    await page.goto('/about')
    await scrollThrough(page, { back: false })
    const y = Math.min(500, await maxScroll(page))
    await page.evaluate((v) => window.scrollTo(0, v), y)
    await expectScrollNear(page, y, 1, 200)
    await clickInPlace(page.locator(`${NAV} a[href="/projects"]:visible`).first())
    await page.waitForURL('**/projects')
    await page.goBack()
    await page.waitForURL('**/about')
    await expectScrollNear(page, y, 2)
    await page.goForward()
    await page.waitForURL('**/projects')
    await expectScrollNear(page, 0, 2)
  })
})

test.describe('a new page starts at the top', () => {
  for (const [from, y, link] of [['/hobbies', 2500, '/about'], ['/projects', 1500, '/hardware'], ['/colophon', 1500, '/projects']]) {
    test(`${from} (scrolled) -> ${link}`, async ({ page }) => {
      await page.goto(from)
      await scrollThrough(page, { back: false })
      await page.evaluate((v) => window.scrollTo(0, v), y)
      await expectScrollNear(page, y, 1, 100)
      await clickInPlace(page.locator(`${NAV} a[href="${link}"]:visible`).first())
      await page.waitForURL('**' + link)
      await expectScrollNear(page, 0, 0, 300)
    })
  }
})

test.describe('deep links stay put while lazy content above them loads', () => {
  const LINKS = [
    ['/projects#project-ecosort', '#project-ecosort'],
    ['/hardware#motor', '#motor'],
    ['/hardware#water-sensor', '#water-sensor'],
    ['/hobbies#section-vinyl', '#section-vinyl'],
    ['/hobbies#section-audio', '#section-audio'],
  ]
  for (const [url, sel] of LINKS) {
    test(`${url}`, { tag: url === '/hardware#motor' ? ['@smoke'] : [] }, async ({ page }) => {
      await page.goto(url)
      const target = page.locator(sel)
      await expect(target).toBeAttached()
      const top = () => target.evaluate((el) => Math.round(el.getBoundingClientRect().top))
      // "Top region": under the 56px masthead and its scroll margin, well
      // above the middle of an 800px viewport.
      await expect.poll(top, { timeout: 10_000 }).toBeGreaterThanOrEqual(-4)
      await expect.poll(top).toBeLessThanOrEqual(200)
      await page.waitForTimeout(2000) // lazy sections above finish loading
      const later = await top()
      expect(later, `${sel} moved after lazy content loaded`).toBeGreaterThanOrEqual(-4)
      expect(later).toBeLessThanOrEqual(200)
      await expect(target).toBeInViewport()
    })
  }
})
