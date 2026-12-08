// Lazy sections mount when the reader scrolls to them, and not before.
import { test, expect, scrollThrough, waitForStableHeight } from './helpers.mjs'

// A card is named by the text it shows, in order (R11 final acceptance, WCAG 2.5.3).
const CARD_1 = /^Fixture Record 1\s*Test Artist\s*·\s*1991$/

test.describe('lazy sections', () => {
  test('/hobbies: signal chains and vinyl archive show a stub, then mount on scroll', { tag: ['@smoke'] }, async ({ page }) => {
    await page.goto('/hobbies')
    // Prerendered heads exist from the start, with their loading notes.
    await expect(page.locator('#section-audio')).toBeAttached()
    await expect(page.locator('#section-vinyl')).toBeAttached()
    await expect(page.locator('#section-vinyl').getByText('Loading the collection…')).toBeAttached()
    await expect(page.locator('#section-audio').getByText('Loading the diagrams…')).toBeAttached()
    // Nothing from the lazy sections has been fetched at the top of the page.
    expect(await page.locator('#section-vinyl button').count()).toBe(0)

    await page.locator('#section-vinyl').scrollIntoViewIfNeeded()
    await expect(page.locator('#section-vinyl').getByText('Loading the collection…')).toHaveCount(0, { timeout: 15_000 })
    await expect(page.locator('#section-vinyl').getByRole('button', { name: CARD_1 })).toBeVisible()
    await expect(page.locator('#section-audio').getByText('Loading the diagrams…')).toHaveCount(0, { timeout: 15_000 })
  })

  test('/projects: the EcoSort demo mounts on scroll', async ({ page }) => {
    await page.goto('/projects')
    expect(await page.getByRole('heading', { name: 'EcoSort: waste classifier' }).count()).toBe(0)
    await scrollThrough(page, { back: false })
    await expect(page.getByRole('heading', { name: 'EcoSort: waste classifier' })).toBeVisible({ timeout: 15_000 })
  })

  test('/hobbies: the Photography tab replaces the audio panel and the audio sections do not linger', async ({ page }) => {
    await page.goto('/hobbies')
    await page.getByRole('tab', { name: 'Photography' }).click()
    await expect(page.locator('#section-vinyl')).toHaveCount(0)
    await expect(page.locator('img.photo-tile-img').first()).toBeAttached()
  })

  test('every route still settles to a stable height after scrolling through', async ({ page }) => {
    for (const path of ['/projects', '/hardware', '/hobbies', '/colophon']) {
      await page.goto(path)
      await scrollThrough(page)
      await waitForStableHeight(page)
      const h1 = await page.evaluate(() => document.documentElement.scrollHeight)
      await page.waitForTimeout(500)
      const h2 = await page.evaluate(() => document.documentElement.scrollHeight)
      expect(h2, `${path} kept growing`).toBe(h1)
    }
  })
})

test.describe('?tab= and hash deep links', () => {
  test('/hobbies?tab=photography with a hash that has no target keeps the tab', async ({ page }) => {
    await page.goto('/hobbies?tab=photography#missing-anchor')
    await expect(page.getByRole('tab', { name: 'Photography' })).toHaveAttribute('aria-selected', 'true')
    await expect(page.locator('h1').first()).toBeVisible()
  })
})
