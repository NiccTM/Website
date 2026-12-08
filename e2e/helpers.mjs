// Shared helpers for the browser suite. Test-only: nothing under src/ may
// import from e2e/ (tests/e2e-guard.test.mjs enforces it).
import { test as base, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { deflateSync } from 'node:zlib'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

export { expect }

const HERE = dirname(fileURLToPath(import.meta.url))
export const fixture = (name) => JSON.parse(readFileSync(join(HERE, 'fixtures', name), 'utf8'))

/** Every public route, with the <title> its prerendered shell carries
 *  (tests/prerender.test.mjs holds the same strings for the static files). */
export const ROUTES = [
  { path: '/', title: 'Nic Piraino | Hardware Engineering & System Design' },
  { path: '/projects', title: 'Nic Piraino | Projects' },
  { path: '/projects/bldc-motor', title: 'Nic Piraino | BLDC Motor Case Study' },
  { path: '/projects/nupower-p100', title: 'Nic Piraino | NuPower P100 Display Investigation' },
  { path: '/projects/car-audio-dsp', title: 'Nic Piraino | Automotive Audio Optimisation' },
  { path: '/projects/home-theatre-acoustics', title: 'Nic Piraino | Home Theatre Acoustics' },
  { path: '/hardware', title: 'Nic Piraino | Hardware Lab' },
  { path: '/hardware/reference', title: 'Nic Piraino | Voltage Reference' },
  { path: '/hobbies', title: 'Nic Piraino | Hobbies' },
  { path: '/hobbies?tab=photography', title: 'Nic Piraino | Hobbies' },
  { path: '/hobbies/cd-player', title: 'Nic Piraino | CD Player Repair' },
  { path: '/about', title: 'Nic Piraino | About' },
  { path: '/colophon', title: 'Nic Piraino | Colophon' },
]

// ── Synthetic PNG (no binary fixtures in the repo) ────────────────────────────
const CRC_TABLE = (() => {
  const t = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[n] = c >>> 0
  }
  return t
})()
const crc32 = (buf) => {
  let c = 0xffffffff
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
const chunk = (type, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length)
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data])
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body))
  return Buffer.concat([len, body, crc])
}
/** A solid-colour RGB PNG. Deterministic, a few hundred bytes. */
export function makePng(width = 64, height = 48, [r, g, b] = [90, 120, 150]) {
  const row = Buffer.alloc(1 + width * 3)
  for (let x = 0; x < width; x++) { row[1 + x * 3] = r; row[2 + x * 3] = g; row[3 + x * 3] = b }
  const raw = Buffer.concat(Array.from({ length: height }, () => row))
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0); ihdr.writeUInt32BE(height, 4); ihdr[8] = 8; ihdr[9] = 2
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0)),
  ])
}

// ── API mocks ─────────────────────────────────────────────────────────────────
/** The serverless functions do not exist on the static test server, so every
 *  test starts with benign defaults; a test overrides one by registering its
 *  own route afterwards (the last registered handler wins). */
export async function mockApi(page) {
  const png = makePng()
  // Vercel's analytics and speed-insights scripts exist only on the platform;
  // locally they 404 and put noise in the console-error checks.
  await page.route('**/_vercel/**', (route) => route.fulfill({ status: 200, contentType: 'text/javascript', body: '' }))
  await page.route('**/api/image-proxy**', (route) => route.fulfill({ status: 200, contentType: 'image/png', body: png }))
  await page.route('**/api/discogs', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(fixture('discogs.json')) }))
  await page.route('**/api/classify', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(fixture('classify.json')) }))
}

/** Resolves once React has hydrated the prerendered page: the h1 and the first
 *  element of the tab panel (when there is one) carry React's fiber keys.
 *  Interacting earlier hits markup with no handlers attached, which is a
 *  different thing from what these tests check. */
export async function waitHydrated(page, timeout = 20_000) {
  await page.waitForFunction(() => {
    const fiber = (el) => !!el && Object.keys(el).some((k) => k.startsWith('__reactFiber'))
    if (!fiber(document.querySelector('h1'))) return false
    const panel = document.querySelector('[role="tabpanel"]')
    return !(panel && panel.firstElementChild && !fiber(panel.firstElementChild))
  }, null, { timeout })
}

export const test = base.extend({
  page: async ({ page }, use) => {
    await mockApi(page)
    // page.goto resolves on the load event, which can precede hydration. Wait
    // for hydration too, unless the test asked for an earlier point
    // (waitUntil 'commit' or 'domcontentloaded'), as the race tests do.
    const goto = page.goto.bind(page)
    page.goto = async (url, options) => {
      const res = await goto(url, options)
      const until = options?.waitUntil
      if (res && (!until || until === 'load')) await waitHydrated(page)
      return res
    }
    await use(page)
  },
})

// ── Theme ─────────────────────────────────────────────────────────────────────
/** public/theme-init.js reads localStorage 'theme' before React mounts; the
 *  value 'dark' is the Night theme, anything else is Lab (light). */
export async function setTheme(pageOrContext, theme) {
  await pageOrContext.addInitScript((t) => { try { localStorage.setItem('theme', t) } catch { /* storage off */ } }, theme)
}

// ── Page behaviour ────────────────────────────────────────────────────────────
/** Collects console errors and uncaught page errors. Call before goto. */
export function watchErrors(page) {
  const errors = []
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()} (${m.location().url})`) })
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
  return errors
}

/** Scroll the way a reader does, so IntersectionObserver-gated sections mount
 *  on the way down, then return to the top. */
export async function scrollThrough(page, { back = true } = {}) {
  await page.evaluate(async (goBack) => {
    const step = Math.max(200, Math.floor(innerHeight * 0.6))
    for (let i = 0; i < 200; i++) {
      scrollBy(0, step)
      await new Promise((r) => setTimeout(r, 60))
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) {
        // Lazy sections grow the page after they mount: look once more.
        await new Promise((r) => setTimeout(r, 250))
        if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) break
      }
    }
    if (goBack) scrollTo(0, 0)
  }, back)
}

/** Resolves once the document stops growing (lazy content settled). */
export async function waitForStableHeight(page, quietMs = 500) {
  await page.evaluate(async (quiet) => {
    let last = -1, since = performance.now()
    const deadline = performance.now() + 8000
    while (performance.now() < deadline) {
      const h = document.documentElement.scrollHeight
      if (h !== last) { last = h; since = performance.now() }
      else if (performance.now() - since >= quiet) return
      await new Promise((r) => setTimeout(r, 50))
    }
  }, quietMs)
}

/** Follow a link the way a click does (the router's own click handler runs)
 *  without Playwright scrolling it into view first. locator.click() scrolls a
 *  link that is off screen to the top of the page, which would move the very
 *  position a navigation test is about to record. The masthead is not sticky
 *  in practice (html and body both set overflow-x: hidden), so after scrolling
 *  its links are above the viewport. */
export async function clickInPlace(locator) {
  await locator.evaluate((el) => el.click())
}

export const scrollY = (page) => page.evaluate(() => Math.round(window.scrollY))
export const maxScroll = (page) => page.evaluate(() => document.documentElement.scrollHeight - innerHeight)

/** Poll until scrollY is within tol of y, then confirm it holds. */
export async function expectScrollNear(page, y, tol = 2, hold = 400) {
  await expect.poll(() => scrollY(page), { timeout: 10_000, message: `scrollY should reach ${y} (+-${tol})` })
    .toBeGreaterThanOrEqual(y - tol)
  await expect.poll(() => scrollY(page)).toBeLessThanOrEqual(y + tol)
  await page.waitForTimeout(hold)
  const now = await scrollY(page)
  expect(Math.abs(now - y), `scrollY ${now} drifted from ${y}`).toBeLessThanOrEqual(tol)
}

/** Theme-independent check that something is visibly focused. */
export const focusIndicator = (page) => page.evaluate(() => {
  const el = document.activeElement
  if (!el || el === document.body) return { body: true }
  const cs = getComputedStyle(el)
  const outline = cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0
  const shadow = cs.boxShadow !== 'none' && /rgb/.test(cs.boxShadow)
  return { body: false, ok: outline || shadow, desc: `${el.tagName.toLowerCase()} "${(el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 40)}" outline=${cs.outlineStyle} ${cs.outlineWidth} shadow=${cs.boxShadow.slice(0, 40)}` }
})

// ── Keyboard Tab, including WebKit ───────────────────────────────────────────
// Playwright's WebKit build follows the macOS default: Tab reaches form
// controls and buttons but skips links, and no launch/context option or
// Alt+Tab chord changes that (all tried, see e2e/README.md). So the
// helper detects once per worker whether native Tab reaches a link, and where
// it does not, presses a real Tab key (so page keydown handlers, such as a
// dialog's focus trap, still run) and, if the page did not preventDefault it,
// moves focus to the next tabbable element in document order itself.
const nativeTabCache = new Map()

async function nativeTabReachesLinks(page) {
  const name = page.context().browser()?.browserType().name() ?? 'unknown'
  if (!nativeTabCache.has(name)) {
    const probe = await page.context().newPage()
    await probe.setContent('<a href="#x" id="l">link</a>')
    await probe.keyboard.press('Tab')
    nativeTabCache.set(name, await probe.evaluate(() => document.activeElement?.id === 'l'))
    await probe.close()
  }
  return nativeTabCache.get(name)
}

/** Move keyboard focus with Tab (or Shift+Tab) the way a keyboard user would. */
export async function tab(page, { shift = false } = {}) {
  if (await nativeTabReachesLinks(page)) { await page.keyboard.press(shift ? 'Shift+Tab' : 'Tab'); return }
  await page.evaluate(() => {
    window.__e2eTabPrevented = false
    window.__e2eTabFrom = document.activeElement
    // Not { once: true }: Shift+Tab sends a Shift keydown first, which would
    // consume a one-shot listener before the Tab key arrives.
    window.__e2eTabListener = (e) => { if (e.key === 'Tab') window.__e2eTabPrevented = e.defaultPrevented }
    window.addEventListener('keydown', window.__e2eTabListener)
  })
  await page.keyboard.press(shift ? 'Shift+Tab' : 'Tab')
  await page.evaluate((backwards) => {
    window.removeEventListener('keydown', window.__e2eTabListener)
    if (window.__e2eTabPrevented) return
    const SEL = 'a[href],button,input,select,textarea,summary,video[controls],[tabindex]'
    const ok = (el) => {
      if (el.disabled || el.closest('[inert]')) return false
      const ti = el.getAttribute('tabindex')
      if (ti !== null && Number(ti) < 0) return false
      if (el.type === 'hidden') return false
      return el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden'
    }
    const all = [...document.querySelectorAll(SEL)].filter(ok)
    const pos = all.filter((e) => Number(e.getAttribute('tabindex')) > 0).sort((a, b) => a.getAttribute('tabindex') - b.getAttribute('tabindex'))
    const order = [...pos, ...all.filter((e) => !(Number(e.getAttribute('tabindex')) > 0))]
    const cur = order.indexOf(window.__e2eTabFrom) // where focus was before the key; WebKit's own move is overridden
    let next
    if (cur === -1) next = backwards ? order.at(-1) : order[0]
    else next = order[cur + (backwards ? -1 : 1)]
    if (next) next.focus()
    else document.activeElement?.blur() // left the page, as the browser UI would take focus
  }, shift)
}
