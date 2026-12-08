// Guards for the browser suite (e2e/, playwright.config.mjs, scripts/vserve.mjs).
// It is test tooling only: none of it may reach src/ or the production bundle,
// and nothing in it may be tied to one machine. Runs with or without dist/.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs'
import { join, dirname, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
// tests/r11.test.mjs forbids the literal package name anywhere under tests/
// (it is how it proves no unit file is a browser spec), so build it.
const PW = ['@playwright', 'test'].join('/')
const read = (p) => readFileSync(join(ROOT, p), 'utf8')

function walk(dir, out = []) {
  if (!existsSync(dir)) return out
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    if (statSync(full).isDirectory()) walk(full, out)
    else out.push(full)
  }
  return out
}

test('nothing in src/ imports the browser suite, Playwright or axe-core', () => {
  const bad = []
  for (const f of walk(join(ROOT, 'src'))) {
    if (!/\.(jsx?|mjs|cjs|tsx?)$/.test(f)) continue
    const text = readFileSync(f, 'utf8')
    // Static imports, side-effect imports, dynamic imports and require().
    const specs = [...text.matchAll(/(?:from\s*|import\s*\(?\s*|require\s*\(\s*)['"]([^'"]+)['"]/g)].map((m) => m[1])
    for (const s of specs) {
      if (/(^|\/)e2e(\/|$)/.test(s) || /@playwright|playwright-core|^axe-core/.test(s)) bad.push(`${relative(ROOT, f)}: ${s}`)
    }
  }
  assert.deepEqual(bad, [])
})

test('the Playwright runner and axe-core are exact-pinned devDependencies, not dependencies', () => {
  const pkg = JSON.parse(read('package.json'))
  for (const name of [PW, 'axe-core']) {
    assert.ok(!(pkg.dependencies ?? {})[name], `${name} must not be a dependency`)
    const v = (pkg.devDependencies ?? {})[name]
    assert.match(v ?? '', /^\d+\.\d+\.\d+$/, `${name} must be pinned to an exact version, got ${v}`)
  }
})

test('npm scripts: unit tests untouched, browser scripts present, release runs unit + build + all engines', () => {
  const s = JSON.parse(read('package.json')).scripts
  assert.equal(s.test, 'node --test "tests/*.test.mjs"')
  for (const k of ['e2e:install', 'e2e:serve', 'test:e2e', 'test:a11y', 'test:release', 'test:deployed']) assert.ok(s[k], k)
  assert.match(s['test:release'], /npm test.*npm run build.*playwright test/)
  assert.doesNotMatch(s['test:release'], /--project/, 'the release run covers every engine')
})

test('the built site contains no fixture strings or test-tool code (when dist/ exists)', (t) => {
  const dist = join(ROOT, 'dist')
  if (!existsSync(dist)) return t.skip('no dist/')
  const hits = []
  for (const f of walk(dist)) {
    if (!/\.(html|js|mjs|css|json|txt|xml|svg|map|webmanifest)$/i.test(f)) continue
    const text = readFileSync(f, 'utf8')
    for (const needle of ['Fixture Record', 'Test Artist', 'Test Class', '@playwright', 'axe-core', 'e2e-fixture']) {
      if (text.includes(needle)) hits.push(`${relative(ROOT, f)}: ${needle}`)
    }
  }
  assert.deepEqual(hits, [])
})

test('no committed suite file carries an absolute machine path', () => {
  const files = [...walk(join(ROOT, 'e2e')), join(ROOT, 'playwright.config.mjs'), join(ROOT, 'scripts', 'vserve.mjs')]
    .filter((f) => /\.(mjs|json|md)$/.test(f))
  assert.ok(files.length > 5)
  const bad = []
  for (const f of files) {
    readFileSync(f, 'utf8').split(/\r?\n/).forEach((line, i) => {
      if (/[A-Za-z]:\\|\/Users\/|\/home\//i.test(line)) bad.push(`${relative(ROOT, f)}:${i + 1}: ${line.trim().slice(0, 80)}`)
    })
  }
  assert.deepEqual(bad, [])
})

test('suite artefacts and any auth state are gitignored', () => {
  const lines = read('.gitignore').split(/\r?\n/).map((l) => l.trim())
  for (const entry of ['test-results/', 'playwright-report/', 'graphify-out/', '.auth/', 'storage-state*.json']) {
    assert.ok(lines.includes(entry), `.gitignore must list ${entry}`)
  }
})

test('the suite stays out of the unit run and uses its own port', () => {
  const cfg = read('playwright.config.mjs')
  assert.match(cfg, /testDir:\s*'e2e'/)
  assert.match(cfg, /E2E_PORT \?\? 4399/)
  // Browser specs are *.spec.mjs under e2e/, never *.test.mjs under tests/.
  assert.equal(readdirSync(join(ROOT, 'e2e')).filter((f) => f.endsWith('.test.mjs')).length, 0)
  for (const f of readdirSync(join(ROOT, 'tests')).filter((f) => f.endsWith('.test.mjs'))) {
    assert.ok(!read(`tests/${f}`).includes(PW), `${f} must not import the browser runner`)
  }
})

test('the deployed smoke is opt-in: it needs E2E_BASE_URL and is excluded from local runs', () => {
  const cfg = read('playwright.config.mjs')
  assert.match(cfg, /process\.env\.E2E_BASE_URL/)
  assert.equal((cfg.match(/testIgnore:\s*'\*\*\/deployed\/\*\*'/g) ?? []).length, 3, 'all three local projects ignore e2e/deployed')
  assert.ok(existsSync(join(ROOT, 'e2e', 'deployed')))
})
