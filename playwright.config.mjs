// Browser regression suite. Needs a prior `npm run build`: the suite tests the
// built, prerendered site (dist/) through scripts/vserve.mjs, which applies
// vercel.json's redirects, rewrites and headers. See e2e/README.md.
import { defineConfig, devices } from '@playwright/test'
import { existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = dirname(fileURLToPath(import.meta.url))
const PORT = Number(process.env.E2E_PORT ?? 4399)
const BASE = `http://127.0.0.1:${PORT}`

// A deployment smoke run (E2E_BASE_URL set) tests a live site: no local server,
// no dist/, no mocks, and only e2e/deployed/. Otherwise the deployed specs are
// never part of a run.
const DEPLOYED = process.env.E2E_BASE_URL

if (!DEPLOYED && !existsSync(join(ROOT, 'dist', 'index.html'))) {
  throw new Error('E2E: dist/index.html is missing. Run "npm run build" before the browser tests.')
}

// One variable moves both artefact folders (CI upload, a scratch disk).
const artifacts = process.env.E2E_ARTIFACTS_DIR ? resolve(process.env.E2E_ARTIFACTS_DIR) : ROOT

export default defineConfig({
  testDir: 'e2e',
  testMatch: '**/*.spec.mjs',
  outputDir: join(artifacts, 'test-results'),
  reporter: [['list'], ['html', { outputFolder: join(artifacts, 'playwright-report'), open: 'never' }]],
  fullyParallel: true,
  workers: process.env.E2E_WORKERS ? Number(process.env.E2E_WORKERS) : process.env.CI ? 2 : 4,
  retries: process.env.CI ? 1 : 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  forbidOnly: !!process.env.CI,
  use: {
    baseURL: DEPLOYED ?? BASE,
    viewport: { width: 1280, height: 800 },
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: DEPLOYED ? undefined : {
    command: `node scripts/vserve.mjs dist vercel.json ${PORT}`,
    url: `${BASE}/`,
    cwd: ROOT,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
  projects: DEPLOYED
    ? [{
        name: 'deployed',
        testMatch: 'deployed/**/*.spec.mjs',
        use: {
          ...devices['Desktop Chrome'],
          baseURL: DEPLOYED,
          // Optional login or preview-protection state; keep the file outside
          // version control (see .gitignore).
          storageState: storageState(),
        },
      }]
    : [
        { name: 'chromium', testIgnore: '**/deployed/**', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
        { name: 'firefox', testIgnore: '**/deployed/**', use: { ...devices['Desktop Firefox'], viewport: { width: 1280, height: 800 } } },
        { name: 'webkit', testIgnore: '**/deployed/**', use: { ...devices['Desktop Safari'], viewport: { width: 1280, height: 800 } } },
      ],
})

function storageState() {
  const p = process.env.E2E_STORAGE_STATE
  if (!p) return undefined
  const full = resolve(p)
  if (!existsSync(full)) throw new Error(`E2E_STORAGE_STATE points at a file that does not exist: ${p}`)
  return full
}
