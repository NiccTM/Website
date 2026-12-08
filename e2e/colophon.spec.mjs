// The Colophon's tables stay usable on a 320 px screen.
import { test, expect, scrollThrough, waitForStableHeight } from './helpers.mjs'

test.describe('Colophon at 320px', () => {
  test.use({ viewport: { width: 320, height: 700 } })

  test('no horizontal page overflow', { tag: ['@smoke'] }, async ({ page }) => {
    await page.goto('/colophon')
    await scrollThrough(page)
    await waitForStableHeight(page)
    const w = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth, body: document.body.scrollWidth }))
    expect(w.sw, 'document wider than the viewport').toBeLessThanOrEqual(w.iw)
    expect(w.body).toBeLessThanOrEqual(w.iw)
  })

  test('every table is named, has headers, is readable and stays inside the viewport', async ({ page }) => {
    await page.goto('/colophon')
    await scrollThrough(page)
    const tables = await page.evaluate(() => [...document.querySelectorAll('main table')].map((t) => {
      const r = t.getBoundingClientRect()
      const wrap = t.parentElement
      const cs = getComputedStyle(wrap)
      // Body cells: the column headers are 11px uppercase legends by design.
      const cell = t.querySelector('td') ?? t.querySelector('th')
      return {
        name: (t.querySelector('caption')?.textContent || t.getAttribute('aria-label') || '').trim(),
        headers: t.querySelectorAll('th').length,
        fontPx: parseFloat(getComputedStyle(cell).fontSize),
        wrapperWidth: Math.round(wrap.getBoundingClientRect().width),
        wrapperScrolls: ['auto', 'scroll'].includes(cs.overflowX),
        tableWidth: Math.round(r.width),
        wrapperLeft: Math.round(wrap.getBoundingClientRect().left),
        wrapperRight: Math.round(wrap.getBoundingClientRect().right),
        iw: innerWidth,
      }
    }))
    expect(tables.length).toBeGreaterThan(0)
    for (const t of tables) {
      expect(t.name, 'a table without a caption or label').not.toBe('')
      expect(t.headers, `${t.name}: no header cells`).toBeGreaterThan(0)
      expect(t.fontPx, `${t.name}: text too small`).toBeGreaterThanOrEqual(12)
      expect(t.wrapperRight, `${t.name}: its container leaves the viewport`).toBeLessThanOrEqual(t.iw)
      expect(t.wrapperLeft).toBeGreaterThanOrEqual(0)
      // Either the table fits, or it scrolls inside its own container.
      if (t.tableWidth > t.wrapperWidth) expect(t.wrapperScrolls, `${t.name}: wider than its container and not scrollable`).toBe(true)
    }
  })

  test('long tokens (hashes, paths, URLs) do not push the page wide at 200% text spacing', async ({ page }) => {
    await page.goto('/colophon')
    await page.addStyleTag({ content: '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }' })
    await scrollThrough(page)
    await waitForStableHeight(page)
    const w = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth }))
    expect(w.sw).toBeLessThanOrEqual(w.iw)
  })
})
