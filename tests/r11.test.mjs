/**
 * Regression tests for the Release 11 defect fixes. Each test carries a short
 * comment naming the defect it guards.
 *
 * Source-level checks read files directly; prerender checks read dist/ and skip
 * when it is absent (run `npm run build` first).
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { scrollPlan, mayRecordScroll } from '../src/utils/scrollPlan.js'
import { canvasHeightFor } from '../src/utils/canvasHeight.js'
import { audioChain, waterSenseAerospace, hardwareDiagnostics } from '../src/data/config.js'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const DIST = join(ROOT, 'dist')
const built = existsSync(join(DIST, 'index.html'))
const opts = { skip: built ? false : 'dist/ not built -- run npm run build' }
const src = (f) => readFileSync(join(ROOT, f), 'utf8')
const dist = (f) => readFileSync(join(DIST, f), 'utf8')

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)])
}

// ── 1. Scroll plan ───────────────────────────────────────────────────────────
// A mount-time scrollTo(0, 0) threw readers who scrolled before hydration back
// to the top and broke Back/Forward restoration.
test('scrollPlan: first load with no hash leaves the scroll position alone', () => {
  assert.equal(scrollPlan({ first: true, hash: '', navType: 'POP', hasSaved: true, scrollY: 3528 }), 'none')
  assert.equal(scrollPlan({ first: true, hash: '', navType: 'POP', hasSaved: false, scrollY: 0 }), 'none')
})

test('scrollPlan: first load with a hash after the reader scrolled only pins', () => {
  assert.equal(scrollPlan({ first: true, hash: '#x', navType: 'POP', hasSaved: false, scrollY: 1 }), 'hash-pin-only')
})

test('scrollPlan: first load with a hash at the top goes to the target', () => {
  assert.equal(scrollPlan({ first: true, hash: '#x', navType: 'POP', hasSaved: false, scrollY: 0 }), 'hash')
})

test('scrollPlan: later navigation with a hash goes to the target, even if scrolled', () => {
  assert.equal(scrollPlan({ first: false, hash: '#x', navType: 'PUSH', hasSaved: false, scrollY: 900 }), 'hash')
  assert.equal(scrollPlan({ first: false, hash: '#x', navType: 'POP', hasSaved: true, scrollY: 900 }), 'hash')
})

test('scrollPlan: Back/Forward to a saved entry restores it', () => {
  assert.equal(scrollPlan({ first: false, hash: '', navType: 'POP', hasSaved: true, scrollY: 0 }), 'restore')
})

test('scrollPlan: Back/Forward with nothing saved, and PUSH/REPLACE, go to the top', () => {
  assert.equal(scrollPlan({ first: false, hash: '', navType: 'POP', hasSaved: false, scrollY: 400 }), 'top')
  assert.equal(scrollPlan({ first: false, hash: '', navType: 'PUSH', hasSaved: true, scrollY: 400 }), 'top')
  assert.equal(scrollPlan({ first: false, hash: '', navType: 'REPLACE', hasSaved: false, scrollY: 0 }), 'top')
})

test('ScrollToTop uses scrollPlan rather than scrolling unconditionally on mount', () => {
  const app = src('src/App.jsx')
  assert.match(app, /import \{ scrollPlan, mayRecordScroll, mayPinAnchor \} from '\.\/utils\/scrollPlan'/)
  assert.match(app, /scrollPlan\(\{/)
})

// ── 2. Hardware figures ──────────────────────────────────────────────────────
// WaterSenseDive kept its own panel copy: a div onClick (no keyboard access)
// and a failed photo faded to an empty dark well.
test('WaterSenseDive uses the shared DigitalTwinPanel and has no local copy', () => {
  const f = src('src/components/hardware/WaterSenseDive.jsx')
  assert.match(f, /import DigitalTwinPanel from '\.\/DigitalTwinPanel'/)
  assert.doesNotMatch(f, /function\s+\w*Panel\b/)
  assert.doesNotMatch(f, /const\s+\w*Panel\s*=/)
})

test('DigitalTwinPanel opens photos from a real button, reports load failure, passes alt', () => {
  const f = src('src/components/hardware/DigitalTwinPanel.jsx')
  assert.match(f, /<button\s+type="button"\s+onClick=\{\(\) => setOpen\(true\)\}/)
  assert.doesNotMatch(f, /<div[^>]*onClick=/)
  assert.match(f, /onError=\{\(\) => setFailed\(true\)\}/)
  assert.match(f, /the image did not load/)
  assert.match(f, /alt=\{alt \?\? label\}/)
})

// Photo figures need a text alternative that describes the photograph, not just
// repeats the caption label.
test('every waterSenseAerospace image has a descriptive alt', () => {
  for (const [key, img] of Object.entries(waterSenseAerospace.images)) {
    assert.ok(img.alt && img.alt.trim().length > 0, `${key} has no alt`)
    assert.notEqual(img.alt.trim(), img.label.trim(), `${key} alt is just its label`)
  }
})

// The photo panel must reach the prerender as a button (keyboard reachable).
test('hardware.html prerenders the photo panels as buttons', opts, () => {
  const html = dist('hardware.html')
  for (const { label } of Object.values(waterSenseAerospace.images)) {
    assert.ok(
      html.includes(`<button type="button" aria-label="Open ${label} full size"`),
      `no button for ${label}`,
    )
  }
})

// ── 3. Hobbies archive figures ───────────────────────────────────────────────
// Archive photos were 4:3 cover-cropped: the portrait hi-fi rack lost its
// cassette deck. Figures now keep the photograph's natural aspect.
test('ArchiveModules sets the figure aspect from photoDims', () => {
  const f = src('src/components/hardware/ArchiveModules.jsx')
  assert.match(f, /photoDims\(image\.src\)/)
  assert.match(f, /aspectRatio: `\$\{dims\.w\} \/ \$\{dims\.h\}`/)
})

test('hobbies.html gives the rack photo its natural aspect ratio', opts, () => {
  const dims = JSON.parse(src('src/data/photoDimensions.json'))['/RegaP2_CreekCD43MK2_LuxmanK202_v2.jpg']
  const html = dist('hobbies.html')
  const m = html.match(/aspect-ratio:\s*(\d+)\s*\/\s*(\d+)[^"]*"[^>]*><picture[^>]*><source[^>]*><img src="\/thumbs\/RegaP2_CreekCD43MK2_LuxmanK202_v2\.jpg/)
  assert.ok(m, 'rack figure aspect-ratio not found')
  assert.equal(Number(m[1]) / Number(m[2]), dims.w / dims.h)
})

// ── 4. DeLorean poster ───────────────────────────────────────────────────────
// The video poster was a 293 KB PNG of a different image; it is now a small
// JPEG frame so the player is not empty before play.
test('DeLorean poster is a small JPEG, not the display PNG', () => {
  const page = src('src/routes/ProjectsPage.jsx')
  const m = page.match(/poster="([^"]+)"/)
  assert.ok(m, 'no poster attribute')
  assert.equal(m[1], '/videos/delorean-poster.jpg')
  assert.notEqual(m[1], '/display/DeLorean.png')
  const file = join(ROOT, 'public', 'videos', 'delorean-poster.jpg')
  assert.ok(existsSync(file), 'poster file missing')
  assert.ok(statSync(file).size < 150 * 1024, 'poster is over 150 KB')
  const head = readFileSync(file).subarray(0, 3)
  assert.deepEqual([...head], [0xff, 0xd8, 0xff], 'poster is not a JPEG')
})

// ── 5. Award result split ────────────────────────────────────────────────────
// "1st Place · Project Impact" was one run-on label that wrapped mid-phrase;
// placing and category now render as separate non-wrapping lines.
test('projects.html renders award placing and category as separate lines', opts, () => {
  const html = dist('projects.html')
  assert.match(
    html,
    /<span class="block whitespace-nowrap">1st Place<\/span><span class="block whitespace-nowrap text-sm"[^>]*>Project Impact<\/span>/,
  )
})

// ── 6. Signal chains ─────────────────────────────────────────────────────────
// A fixed canvas height shrank the five- and seven-node rooms until their
// labels were about 7px; height now follows the diagram's extent.
test('canvasHeightFor leaves room below the lowest node in every chain', () => {
  assert.ok(audioChain.rooms.length > 0)
  for (const room of audioChain.rooms) {
    const extent = Math.max(...room.nodes.map((n) => n.position.y)) + 56
    const h = canvasHeightFor(room.nodes)
    assert.ok(h >= extent + 120, `${room.id}: ${h} < ${extent + 120}`)
    assert.ok(h >= 200, `${room.id}: ${h} < 200`)
  }
  assert.equal(canvasHeightFor([{ position: { y: 0 } }]), 200)
})

// Small rooms were blown up to fill the canvas, and edges animated forever
// while stating nothing.
test('AudioSignalChain caps fit zoom at 1 and does not animate edges', () => {
  const f = src('src/components/diagrams/AudioSignalChain.jsx')
  assert.match(f, /fitViewOptions=\{\{[^}]*maxZoom: 1/)
  assert.match(f, /animated: false/)
  assert.doesNotMatch(f, /animated: true/)
  assert.match(f, /canvasHeightFor\(chain\.nodes\)/)
})

// ── 7. Lazy Hobbies sections ─────────────────────────────────────────────────
// The placeholder must render the section head so the hash targets exist in
// the prerender.
test('hobbies.html prerenders the lazy section heads', opts, () => {
  const html = dist('hobbies.html')
  assert.match(html, /id="section-audio"[^>]*>(?:(?!<\/section>)[\s\S])*?<h2 class="section-title">Signal chains<\/h2>/)
  assert.match(html, /id="section-vinyl"[^>]*>(?:(?!<\/section>)[\s\S])*?<h2 class="section-title">Vinyl archive<\/h2>/)
})

// A slow chunk suspended the panel-level boundary and blanked the repair
// records above it: every WhenVisible must hold its own Suspense.
test('every WhenVisible wraps its child in its own Suspense', () => {
  let seen = 0
  for (const file of walk(join(ROOT, 'src')).filter((f) => /\.(jsx?|tsx?)$/.test(f))) {
    const text = readFileSync(file, 'utf8')
    for (const m of text.matchAll(/<WhenVisible\b[^>]*>([\s\S]*?)<\/WhenVisible>/g)) {
      seen++
      assert.match(m[1].trim(), /^<Suspense\b/, `${file}: WhenVisible child is not wrapped in <Suspense`)
    }
  }
  assert.ok(seen >= 4, `expected at least 4 WhenVisible uses, found ${seen}`)
})

// ── 8. Repair records ────────────────────────────────────────────────────────
// Outcomes were stated without their basis, and a suspected cause was written
// as confirmed ("caused by").
const repairImages = hardwareDiagnostics.categories.flatMap((c) => c.images)

test('every repair record has a fault and a result', () => {
  for (const img of repairImages) {
    assert.ok(img.fault?.trim(), `${img.src} has no fault`)
    assert.ok(img.result?.trim(), `${img.src} has no result`)
  }
})

test('every repair result states its basis', () => {
  for (const img of repairImages) {
    // Tightened after the final review: 'usable' alone is not a basis.
    assert.match(img.result, /\(observed\)|\(measured\)|not available in the project records|suspected/, `${img.src}: "${img.result}" has no basis`)
  }
})

// Final acceptance: a missing temperature record is not proof that nothing
// was measured, and no record may claim a thermal, reliability or service-life
// benefit, because none was measured.
test('thermal repair records say the measurements are not in the records, and claim no benefit', () => {
  const thermal = repairImages.filter((img) => /thermal/i.test(img.fault))
  assert.equal(thermal.length, 5)
  for (const img of thermal) {
    assert.equal(img.result, 'Quantitative before-and-after temperature measurements are not available in the project records', img.src)
  }
  for (const img of repairImages) {
    assert.doesNotMatch(img.result, /^Not measured/, img.src)
    const text = `${img.note ?? ''} ${img.result} ${img.caption ?? ''}`
    assert.doesNotMatch(text, /(lower|cooler|better|improved?) (temperatures?|thermals?)|runs? cooler|(improved?|longer|extends?) (reliability|lifespan|service life|longevity)|the right answer/i, img.src)
  }
})

test('repair records: no _sacd icon and no "caused by" in notes', () => {
  for (const c of hardwareDiagnostics.categories) assert.notEqual(c.icon, '_sacd')
  for (const img of repairImages) assert.doesNotMatch(img.note ?? '', /caused by|due to|because the (paste|compound)/i, img.src)
})

// ── 9. Colophon figures ──────────────────────────────────────────────────────
// The quoted asset sizes drifted from the files; parse both sides so either
// changing without the other fails.
test('Colophon icon-font size matches the woff2 file', () => {
  const text = src('src/routes/ColophonPage.jsx').replace(/\s+/g, ' ')
  const m = text.match(/item: 'Icon font', before: '[^']*', now: '(\d+) KB/)
  assert.ok(m, 'icon-font size not found in ColophonPage')
  const bytes = statSync(join(ROOT, 'public/fonts/material-symbols-rounded.woff2')).size
  assert.equal(Number(m[1]), Math.round(bytes / 1000))
})

test('Colophon video total matches the mp4 files', () => {
  const text = src('src/routes/ColophonPage.jsx').replace(/\s+/g, ' ')
  const m = text.match(/item: 'Videos \(2\)', before: '[^']*', now: '(\d+) MB/)
  assert.ok(m, 'video total not found in ColophonPage')
  const vids = readdirSync(join(ROOT, 'public/videos')).filter((f) => f.endsWith('.mp4')).map((f) => join(ROOT, 'public/videos', f))
  vids.push(join(ROOT, 'public/motor_cmp.mp4'))
  const total = vids.reduce((n, f) => n + statSync(f).size, 0)
  assert.equal(Number(m[1]), Math.round(total / 1e6))
})

// ── 10. Accessibility (R11 axe and keyboard pass) ───────────────────────────
// WCAG 2.5.3 Label in Name: accessible names must contain the visible text.
test('masthead link is named by its visible content, not a narrower aria-label', () => {
  const nav = src('src/components/layout/NavBar.jsx')
  assert.doesNotMatch(nav, /aria-label="Nic Piraino, home"/)
  assert.match(nav, /<span className="sr-only">, home<\/span>/)
})

test('home photo keys are named starting with their visible number', () => {
  const home = src('src/routes/HomePage.jsx')
  assert.match(home, /aria-label=\{`Photograph \$\{pad2\(i \+ 1\)\}/)
})

test('hardware viewer and render keys carry their visible text in their name', () => {
  const hw = src('src/routes/HardwarePage.jsx')
  assert.doesNotMatch(hw, /aria-label="Activate the interactive 3D PCB viewer"/)
  assert.doesNotMatch(hw, /aria-label=\{`Sync the 3D view to/)
  assert.match(hw, /<span className="sr-only">Sync the 3D view to <\/span>/)
})

test('hardware.html: render-key names include their labels', opts, () => {
  const html = dist('hardware.html')
  assert.match(html, /Sync the 3D view to <\/span>/)
})

// Every photography tile was named "Open photograph full size" (it read
// title/alt, which no photo has), and the viewer was not a dialog.
test('photo tiles are named by caption and the viewer is a modal dialog', () => {
  const g = src('src/components/photography/PhotoGallery.jsx')
  assert.doesNotMatch(g, /photo\.title \|\| photo\.alt/)
  assert.match(g, /aria-label=\{`Open \$\{photo\.caption\} full size`\}/)
  assert.match(g, /useDialog\(\)/)
  assert.match(g, /role="dialog"/)
  assert.match(g, /aria-modal="true"/)
})

test('hobbies-photography.html names each tile after its photograph', opts, () => {
  const html = dist('hobbies-photography.html')
  assert.doesNotMatch(html, /aria-label="Open photograph full size"/)
  assert.match(html, /aria-label="Open Northern Lights full size"/)
})

// The ReferenceGallery component was never rendered; only its data is used.
test('ReferenceGallery is data only', () => {
  const r = src('src/components/hardware/ReferenceGallery.jsx')
  assert.doesNotMatch(r, /export default/)
  assert.match(r, /export const REFERENCE_IMAGES/)
})

// WCAG 1.4.12: with text spacing at 320 px the 3D activation plate was clipped.
test('the 3D viewer frame has a minimum height on phones', () => {
  assert.match(src('src/routes/HardwarePage.jsx'), /aspect-video min-h-\[14rem\] sm:min-h-0/)
})

// R11: `npm test` listed its files by hand and left this file out, so the
// Release 11 guards never ran under the release command.
// Final acceptance: the hand-kept list is replaced by discovery, so a new file
// cannot be left out. Browser tests live in e2e/ and are not *.test.mjs, so
// the unit run never starts a browser.
test('npm test discovers every test file in tests/', () => {
  const script = JSON.parse(src('package.json')).scripts.test
  const files = readdirSync(join(ROOT, 'tests')).filter((f) => f.endsWith('.test.mjs'))
  assert.ok(files.length >= 10)
  assert.equal(script, 'node --test "tests/*.test.mjs"')
  // Every file the glob would find is a node:test file, not a browser spec.
  for (const f of files) assert.doesNotMatch(src(`tests/${f}`), /@playwright\/test/, f)
})

// R11 (Major, also in production): a prerendered gallery tile whose image
// loaded before hydration missed its load event and stayed at opacity 0.
test('gallery tiles check for an already-loaded image on mount', () => {
  const s = src('src/components/photography/PhotoGallery.jsx')
  const tile = s.slice(s.indexOf('function PhotoTile'), s.indexOf('// ─── Gallery'))
  // The guard must be conditional on the image having loaded (final review).
  assert.match(tile, /useEffect\(\(\) => \{[^}]*?if \(img\?\.complete\) setLoaded\(true\)/)
  assert.match(tile, /ref=\{tileRef\}/)
  assert.match(tile, /onError=\{\(\) => setLoaded\(true\)\}/)
})

// R11 (design review): when Discogs was unreachable a "Load sample records"
// key filled the Vinyl archive with six famous albums not taken from the
// collection. Invented content; the failure state now links to Discogs.
test('the vinyl archive has no invented sample records', () => {
  const s = src('src/components/audio/VinylArchive.jsx')
  assert.doesNotMatch(s, /MOCK_RELEASES|useMock|Load sample records|Dark Side of the Moon/)
  assert.match(s, /discogs\.com\/user\/NiccTM\/collection[\s\S]*discogs\.com\/user\/NiccTM\/collection/)
})

// R11 design review fixes.
test('About sections carry no section numbers; DocSection numbers are optional', () => {
  assert.doesNotMatch(src('src/routes/AboutPage.jsx'), /<Section n=/)
  assert.match(src('src/components/layout/DocSection.jsx'), /\{n && <p aria-hidden="true" className="section-no/)
})

test('repair entries share one text axis at every width', () => {
  const css = src('src/styles/index.css')
  assert.doesNotMatch(css, /service-entry-brief \{ grid-template-columns/)
  assert.doesNotMatch(css, /service-entry-shared \{\s*grid-template-columns: minmax\(0, 6fr\)/)
})

test('Colophon weight figures are a table with earlier and measured columns', () => {
  const s = src('src/routes/ColophonPage.jsx')
  assert.match(s, /<th scope="col">Earlier, as recorded<\/th>/)
  assert.match(s, /<th scope="col">Now, measured<\/th>/)
  assert.match(s, /<Heading>How it is made<\/Heading>/)
})

// R11: as three columns (Asset, Earlier, Now) the table's minimum width was
// 333 px, so at 320 px "Now, measured" sat behind a horizontal scroll that
// WebKit does not make keyboard-focusable. The asset now heads a row group.
test('Colophon weight table has two data columns, the asset heading each row group', () => {
  const s = src('src/routes/ColophonPage.jsx')
  assert.doesNotMatch(s, /<th scope="col">Asset<\/th>/)
  assert.match(s, /<th scope="rowgroup" colSpan=\{2\} className="register-group">\{item\}<\/th>/)
})

test('small-print fixes: CD summary measure, motor label, on-screen photo captions', () => {
  // Final acceptance: the summary is prose, out of the recessed panel, and
  // keeps the 68ch reading measure.
  const cd = src('src/routes/CDPlayerPage.jsx')
  assert.match(cd, /<div className="mb-12">\s*<p className="font-sans max-w-\[68ch\]"/)
  assert.doesNotMatch(cd, /panel-recessed mb-12/)
  assert.doesNotMatch(src('src/data/bldcMotor.js'), /label: 'Rₚₕ'/)
  const ws = Object.values(waterSenseAerospace.images)
  assert.equal(ws.length, 2)
  for (const img of ws) assert.match(img.caption, /photographed on screen/, img.src)
})

// R11: below lg the Colophon's main column is a grid item with min-width
// auto; the § 05 table pushed it to 364 px at a 320 px viewport, and the
// clipped root hid the overflow (scrollWidth stayed 320).
test('the Colophon main column can shrink below its content', () => {
  assert.match(src('src/routes/ColophonPage.jsx'), /items-start">[\s\S]{0,200}<div className="min-w-0">\s*<Section n="01"/)
})

// R11 final review: following a link to a shorter page clamps scrollY to 0
// and fires a scroll event while the old entry's listener is attached; that
// 0 overwrote the saved position, so Back always went to the top.
test('only the current history entry may record its scroll position', () => {
  assert.equal(mayRecordScroll({ key: 'abc', idx: 1 }, 'abc'), true)
  assert.equal(mayRecordScroll({ key: 'def', idx: 2 }, 'abc'), false, 'a scroll after pushing a new entry')
  assert.equal(mayRecordScroll(null, 'default'), true, 'the first entry has no state')
  assert.equal(mayRecordScroll(null, 'abc'), false)
  assert.equal(mayRecordScroll({ usr: null, key: 'abc', idx: 0 }, 'default'), false)
  assert.match(src('src/App.jsx'), /if \(mayRecordScroll\(window\.history\.state, key\)\) savedScroll\.set\(key, window\.scrollY\)/)
})

// R11 final review: without JavaScript the tiles never got a load event.
test('photography tiles are visible without JavaScript', () => {
  assert.match(src('index.html'), /<noscript><style>\.photo-tile-img\{opacity:1!important\}\.photo-tile-wait\{display:none\}<\/style><\/noscript>/)
  const s = src('src/components/photography/PhotoGallery.jsx')
  assert.match(s, /className="photo-tile-img /)
  assert.match(s, /className="photo-tile-wait /)
})

// R11 final review: the Photographs row must reconcile with the folders it
// describes (gallery, display and tile tiers; project images separate).
test('Colophon photographs row matches the image folders', () => {
  const sum = (dirs, re) => dirs.reduce((n, d) => {
    const walk = (p) => readdirSync(p).reduce((m, f) => { const q = join(p, f); return m + (statSync(q).isDirectory() ? walk(q) : re.test(f) ? statSync(q).size : 0) }, 0)
    return n + walk(join(ROOT, 'public', d))
  }, 0)
  const row = src('src/routes/ColophonPage.jsx').match(/item: 'Photographs', before: '[^']*', now: '(\d+) MB of gallery, display and tile copies from (\d+) MB of originals: (\d+) MB JPEG and PNG, (\d+) MB AVIF\. The project images are another (\d+) MB'/)
  assert.ok(row, 'Photographs row not in the expected form')
  const tiers = ['Remastered Photos', 'display', 'thumbs']
  const raster = sum(tiers, /\.(jpe?g|png)$/i), avif = sum(tiers, /\.avif$/i)
  assert.equal(Number(row[3]), Math.round(raster / 1e6))
  assert.equal(Number(row[4]), Math.round(avif / 1e6))
  assert.equal(Number(row[1]), Math.round((raster + avif) / 1e6))
  assert.equal(Number(row[5]), Math.round(sum(['project-shots', 'project-heroes'], /\.(jpe?g|png|avif)$/i) / 1e6))
})
