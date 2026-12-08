// Accessibility: axe-core on every route in both themes, plus keyboard checks.
// Violations fail the test and are never filtered out here; see e2e/README.md.
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { test, expect, ROUTES, setTheme, scrollThrough, waitForStableHeight, tab, focusIndicator } from './helpers.mjs'

const require = createRequire(import.meta.url)
const AXE_SOURCE = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8')
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

const describeViolations = (violations) =>
  violations.map((v) => `${v.id} (${v.impact}): ${v.help}\n` + v.nodes.slice(0, 5).map((n) => `    ${n.target.join(' ')}\n      ${n.failureSummary?.split('\n').slice(0, 2).join(' | ')}`).join('\n')).join('\n')

// The site's CSP is script-src 'self', which blocks an inline script, so axe
// is served from the page's own origin by a route (the CSP stays on).
const AXE_PATH = '/__e2e/axe.min.js'

async function runAxe(page) {
  await page.route('**' + AXE_PATH, (route) => route.fulfill({ status: 200, contentType: 'text/javascript', body: AXE_SOURCE }))
  await page.addScriptTag({ url: AXE_PATH })
  return page.evaluate(async (tags) => {
    const res = await window.axe.run(document, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations'] })
    return res.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.map((n) => ({ target: n.target, failureSummary: n.failureSummary })) }))
  }, TAGS)
}

test.describe('axe: WCAG 2.0/2.1/2.2 A and AA', () => {
  for (const theme of ['light', 'dark']) {
    for (const { path } of ROUTES) {
      test(`${path} (${theme})`, { tag: path === '/' && theme === 'light' ? ['@smoke'] : [] }, async ({ page }) => {
        if (theme === 'dark') await setTheme(page, 'dark')
        await page.goto(path)
        await expect(page.locator('h1').first()).toBeVisible()
        if (theme === 'dark') expect(await page.evaluate(() => document.documentElement.getAttribute('data-theme'))).toBe('dark')
        // Mount every lazy section, let them settle, then audit the whole page.
        await scrollThrough(page)
        await waitForStableHeight(page, 700)
        const violations = await runAxe(page)
        expect(violations, `axe violations on ${path} (${theme}):\n${describeViolations(violations)}`).toEqual([])
      })
    }
  }

  test('the 404 page', async ({ page }) => {
    await page.goto('/no-such-page')
    await expect(page.getByRole('heading', { level: 1, name: '404' })).toBeVisible()
    const violations = await runAxe(page)
    expect(violations, describeViolations(violations)).toEqual([])
  })

  test('the open photograph viewer', async ({ page }) => {
    await page.goto('/hobbies?tab=photography')
    await page.locator('button[aria-label$=" full size"]').first().click()
    await expect(page.getByRole('dialog')).toBeVisible()
    const violations = await runAxe(page)
    expect(violations, describeViolations(violations)).toEqual([])
  })
})

test.describe('keyboard', () => {
  test('the skip link is the first stop, becomes visible and moves focus to main content', { tag: ['@smoke'] }, async ({ page }) => {
    await page.goto('/about')
    await tab(page)
    const skip = page.getByRole('link', { name: 'Skip to main content' })
    await expect(skip).toBeFocused()
    // It slides into view, so wait for it to settle on screen.
    await expect.poll(async () => {
      const box = await skip.boundingBox()
      return box ? box.y >= 0 && box.y + box.height <= 800 && box.height > 0 : false
    }, { message: 'skip link is not on screen when focused' }).toBe(true)
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/#main$/)
    await expect.poll(() => page.evaluate(() => document.activeElement?.id)).toBe('main')
  })

  for (const theme of ['light', 'dark']) {
    test(`every Tab stop on the first screens of / shows a focus indicator (${theme})`, async ({ page }) => {
      if (theme === 'dark') await setTheme(page, 'dark')
      await page.goto('/')
      await expect(page.locator('h1').first()).toBeVisible()
      const seen = new Set()
      for (let i = 0; i < 14; i++) {
        await tab(page)
        const f = await focusIndicator(page)
        if (f.body) break
        expect(f.ok, `no visible focus indicator on ${f.desc}`).toBe(true)
        seen.add(f.desc)
      }
      expect(seen.size, 'Tab did not reach interactive elements').toBeGreaterThan(5)
    })
  }

  test('the Hobbies tabs are one Tab stop and arrow keys move between them', async ({ page }) => {
    await page.goto('/hobbies')
    const first = page.getByRole('tab', { name: 'Audio & Workshop' })
    await first.focus()
    await page.keyboard.press('ArrowRight')
    await expect(page.getByRole('tab', { name: 'Photography' })).toBeFocused()
    await expect(page.getByRole('tab', { name: 'Photography' })).toHaveAttribute('aria-selected', 'true')
    const tabIndexes = await page.getByRole('tab').evaluateAll((els) => els.map((e) => e.tabIndex))
    expect(tabIndexes.filter((t) => t === 0)).toHaveLength(1)
  })
})

// R11 screen-reader journeys: NVDA's browse mode read the masthead home link
// as "Nic PirainoELECTRICAL ENGINEERING, home". The name and the plate were
// separate flex items spaced by CSS `gap`, with no space character between
// them, and NVDA joins a link's text pieces as they are. (Chrome's computed
// name did have a space, so a name-only check passed on the broken markup.)
// The plate shows only at some widths (sm to lg, and xl up), so check both
// states. The sr-only ", home" is absolutely positioned, so computed names may
// put a space before its comma; speech is unaffected, and the checks allow it.
test.describe('accessible names', () => {
  const homeLink = (page) => page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link').first()

  test('the masthead home link text has a space between the name and the plate', async ({ page }) => {
    await page.goto('/about')
    await expect(homeLink(page)).toHaveAttribute('href', '/')
    const text = await homeLink(page).evaluate((a) => a.textContent)
    expect(text).toBe('Nic Piraino Electrical engineering, home')
  })

  const WITH_PLATE = /^Nic Piraino Electrical engineering ?, home$/i
  const WITHOUT_PLATE = /^Nic Piraino ?, home$/
  for (const [width, expected] of [[1440, WITH_PLATE], [700, WITH_PLATE], [1100, WITHOUT_PLATE], [400, WITHOUT_PLATE]]) {
    test(`the masthead home link reads with spaces at ${width} px`, async ({ page, browserName }) => {
      await page.setViewportSize({ width, height: 800 })
      await page.goto('/about')
      const home = homeLink(page)
      await expect(home).toHaveAttribute('href', '/')
      await expect(home).toHaveAccessibleName(expected)
      if (browserName !== 'chromium') return
      // What NVDA reads in browse mode: the link's text pieces in Chrome's
      // accessibility tree, joined with nothing added between them.
      const cdp = await page.context().newCDPSession(page)
      await cdp.send('Accessibility.enable')
      const { result } = await cdp.send('Runtime.evaluate', {
        expression: `document.querySelector('nav[aria-label="Main navigation"] a[href="/"]')`,
      })
      const { nodes: link } = await cdp.send('Accessibility.getPartialAXTree', { objectId: result.objectId, fetchRelatives: false })
      expect(link.find((n) => n.role?.value === 'link')?.name?.value, 'name Chrome exposes').toMatch(expected)
      const { nodes } = await cdp.send('Accessibility.queryAXTree', { objectId: result.objectId, role: 'StaticText' })
      const joined = nodes.map((n) => n.name?.value ?? '').join('')
      expect(joined, 'text pieces as NVDA joins them').toMatch(expected)
    })
  }
})

// Forced colours (Windows contrast themes). R11 final acceptance: a Lab chart
// under a dark contrast theme kept its dark axis text on a panel the system
// had turned black (1.2-2.7:1). The figure drawing now keeps its own colours.
test.describe('forced colours', () => {
  for (const [theme, scheme] of [['light', 'dark'], ['dark', 'light']]) {
    test(`audio figure text keeps its contrast: ${theme} theme, ${scheme} contrast theme`, async ({ page, browserName }) => {
      test.skip(browserName !== 'chromium', 'forced-colors emulation is Chromium only')
      await page.emulateMedia({ forcedColors: 'active', colorScheme: scheme })
      await setTheme(page, theme)
      await page.goto('/projects/home-theatre-acoustics')
      await scrollThrough(page)
      await waitForStableHeight(page)
      const worst = await page.evaluate(() => {
        const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 } }
        const lum = ({ r, g, b }) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4 }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b) }
        let min = 99
        for (const box of document.querySelectorAll('.fig-box')) {
          const bg = parse(getComputedStyle(box).backgroundColor)
          if (bg.a < 1) continue
          // Axis and label text that sits on the panel, outside any plot rectangle.
          for (const t of box.querySelectorAll('svg text')) {
            const fg = parse(getComputedStyle(t).fill)
            const [a, b] = [lum(fg), lum(bg)]
            min = Math.min(min, (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05))
          }
        }
        return Math.round(min * 100) / 100
      })
      expect(worst, 'lowest figure-text contrast against the figure panel').toBeGreaterThanOrEqual(4.5)
    })
  }
})
