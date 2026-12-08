/**
 * Release 11 final acceptance: guards for the decisions applied after Nic's
 * review of the Release 11 report (deferred design items, video accessibility,
 * evidence wording). Each test names the decision it keeps in place.
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { audioChain, projects } from '../src/data/config.js'
import { CAR_AUDIO } from '../src/data/audioCaseStudies.js'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const src = (f) => readFileSync(join(ROOT, f), 'utf8')

// Project thumbnails: only material from the project itself. Consultation,
// Whistler and Feeble Presence showed Photography-gallery landscapes.
test('register images come from the project, not from the Photography gallery', () => {
  const s = src('src/components/ui/ProjectGallery.jsx')
  const block = s.slice(s.indexOf('export const PROJECT_IMAGES'), s.indexOf('// Crop anchors'))
  assert.doesNotMatch(block, /Remastered Photos|Water wavy/)
  for (const id of ['consultation', 'whistler', 'feeble-presence']) {
    assert.doesNotMatch(block, new RegExp(`['"]?${id}['"]?\\s*:`), id)
  }
  // Every key is a real project id.
  const ids = new Set(projects.map((p) => p.id))
  for (const [, key] of block.matchAll(/^\s+'?([a-z0-9-]+)'?:\s+'\//gm)) assert.ok(ids.has(key), key)
})

// Result column: kept, and the dash is spoken as a word, not "em dash".
test('empty Ref. and Result cells are a hidden dash plus words for screen readers', () => {
  const s = src('src/components/ui/ProjectGallery.jsx')
  assert.match(s, /<span aria-hidden="true"[^>]*>—<\/span>\s*<span className="sr-only">No \{what\}<\/span>/)
  assert.match(s, /<None what="placing" \/>/)
  assert.match(s, /<None what="course reference" \/>/)
  assert.doesNotMatch(s, /: '—'\}|\?\? '—'/)
  assert.match(s, /A dash means none/)
})

// Signal chain: the room is the section heading, so nodes no longer repeat it.
test('signal-chain nodes show the room only when it differs from the section', () => {
  const s = src('src/components/diagrams/AudioSignalChain.jsx')
  assert.doesNotMatch(s, /\{data\.room\} ·/)
  assert.match(s, /otherRoom: n\.room !== chain\.label \? n\.room : null/)
  for (const room of audioChain.rooms) for (const n of room.nodes) assert.ok(n.room, n.id)
})

// EcoSort: the real model parameters stay, as a labelled list, not a dark
// readout line of abbreviations.
test('EcoSort shows its real parameters as a labelled list', () => {
  const s = src('src/components/ml/EcoSortDemo.jsx')
  assert.match(s, /<dl className="spec-grid text-sm mb-6 max-w-\[68ch\]">/)
  for (const label of ['Model', 'Minimum confidence requested', 'Box overlap allowed', 'Boxes drawn at or above', 'Input']) {
    assert.match(s, new RegExp(`<dt>${label}</dt>`), label)
  }
  assert.match(s, /\{MODEL_ID\}, version \{MODEL_VERSION\}/)
  assert.match(s, /\{INFER_CONF\}%/)
  assert.match(s, /\{INFER_OVERLAP\}%/)
  assert.doesNotMatch(s, /className="display font-mono-data text-sm px-3 py-2 mb-6"/)
})

// Water-sensor figures: the uncropped originals, captioned as photographs of
// the screen; no reconstructed schematic is presented as the original.
test('water-sensor captions say they are the original on-screen photographs, uncropped', () => {
  const s = src('src/data/config.js')
  assert.equal((s.match(/photographed on screen at the time\. The original photograph, uncropped/g) ?? []).length, 2)
})

// Car page: the F1 rationale was inferred, so it is stated as not yet
// reconstructed; the method description is attributed to the summary.
test('car page does not present an inferred F1 rationale as documented', () => {
  const choosing = CAR_AUDIO.choosing.join(' ')
  assert.match(choosing, /has not yet been independently reconstructed from the original evidence package/)
  assert.match(choosing, /describes F1 as a compromise/)
  assert.doesNotMatch(choosing, /I held back for three reasons|useful amount/)
  assert.doesNotMatch(CAR_AUDIO.prediction.join(' '), /I accepted that because/)
  const method = CAR_AUDIO.measurement.join(' ')
  assert.match(method, /has not been rechecked against the analysis package/)
  // The speakers stay the factory ones, and that stays explicit.
  assert.match(CAR_AUDIO.intro, /factory head unit and speakers/)
  assert.ok(CAR_AUDIO.playbackChain.some((b) => b.name === 'Factory speakers' && b.sub === 'Unchanged'))
})

// Kinds stay distinct: measured, implemented, predicted, calculated.
test('car highlights keep their evidence kinds', () => {
  const kinds = Object.fromEntries(CAR_AUDIO.highlights.map((h) => [h.value, h.kind]))
  assert.equal(kinds['127'], 'impl')
  assert.equal(kinds['6.77'], 'meas')
  assert.equal(kinds['7.34 → 3.92'], 'pred')
  assert.equal(kinds['−1.9'], 'calc')
})

// CAD video: the conversion tool's comment is gone from the container.
test('motor-cad video carries no conversion-tool comment', () => {
  const bytes = readFileSync(join(ROOT, 'public/motor-cad_cmp.mp4')).toString('latin1')
  assert.doesNotMatch(bytes, /ezgif/i)
})

// ── Video accessibility (WCAG 1.2.1, 1.2.2, 1.2.3) ───────────────────────────
import { MEDIA, toVtt } from '../src/data/mediaTranscripts.js'

test('caption files are generated from the transcript data and have not drifted', () => {
  for (const [key, m] of Object.entries(MEDIA)) {
    if (!m.vtt) continue
    const file = readFileSync(join(ROOT, 'public', m.vtt), 'utf8').replace(/\r\n/g, '\n')
    assert.equal(file, toVtt(m.cues), `${key}: run node scripts/gen-captions.mjs`)
    // Cues are in order and do not overlap.
    for (let i = 1; i < m.cues.length; i++) assert.ok(m.cues[i][0] >= m.cues[i - 1][1], `${key} cue ${i + 1}`)
  }
})

test('every video with a soundtrack has a captions track and a transcript', () => {
  const players = {
    'src/components/media/ProjectVideo.jsx': /<track kind="captions" src=\{media\.vtt\} srcLang="en" label="English" \/>/,
    'src/components/hardware/MotorLab.jsx': /<track kind="captions" src=\{MEDIA\.motorDemo\.vtt\}/,
    'src/routes/BLDCMotorPage.jsx': /<track kind="captions" src=\{MEDIA\.motorDemo\.vtt\}/,
  }
  for (const [f, re] of Object.entries(players)) {
    const s = src(f)
    assert.match(s, re, f)
    assert.match(s, /<MediaTranscript media=/, f)
  }
  assert.match(src('src/routes/ProjectsPage.jsx'), /media=\{MEDIA\.delorean\}/)
})

test('the silent CAD animation has a text description', () => {
  const s = src('src/components/hardware/DigitalTwinPanel.jsx')
  assert.match(s, /aria-describedby=\{description \? descId : undefined\}/)
  assert.match(s, /\{video && description && <span id=\{descId\} className="sr-only">\{description\}<\/span>\}/)
  for (const f of ['src/components/hardware/MotorLab.jsx', 'src/routes/BLDCMotorPage.jsx']) {
    assert.match(src(f), /description=\{MEDIA\.motorCad\.description\}/, f)
  }
  assert.match(MEDIA.motorCad.description, /exploded view/)
})

test('the DeLorean player has native controls only, and is not muted', () => {
  const s = src('src/components/media/ProjectVideo.jsx')
  assert.doesNotMatch(s, /aria-label="Play"/)
  assert.doesNotMatch(s, /key-primary/)
  assert.doesNotMatch(s, /^\s*muted\s*$/m)
  assert.match(s, /^\s*controls\s*$/m)
})

test('uncertain speech is marked, not guessed', () => {
  const motor = MEDIA.motorDemo.cues.map((c) => c[2]).join(' ')
  assert.match(motor, /\[unclear\]/)
  assert.match(MEDIA.motorDemo.method, /partly unclear/)
  // The music after the narration is music; the machine "lyrics" were rejected.
  assert.doesNotMatch(MEDIA.delorean.cues.map((c) => c[2]).join(' '), /should be on by now|front side trunk.*front side trunk/i)
})

// The case study said no reading was recorded; the demo video shows the
// supply's readout and a spoken speed estimate. Say both, as not logged.
test('BLDC evidence says what the video shows without promoting it to a measurement', () => {
  const s = src('src/data/bldcCaseStudy.js')
  assert.match(s, /No speed, current or torque reading was logged for the run\. The bench supply’s display is visible in the demo video/)
  assert.match(s, /neither was recorded as a measurement/)
  assert.match(src('src/data/bldcMotor.js'), /label: 'CAD exploded view'/)
})

// ── Defects found by the browser suite (R11 final acceptance) ────────────────

test('vinyl cards are named by their visible text, not a reordered aria-label (WCAG 2.5.3)', () => {
  const s = src('src/components/audio/VinylArchive.jsx')
  const card = s.slice(s.indexOf('function AlbumCard'), s.indexOf('// ─── Skeleton grid'))
  assert.doesNotMatch(card, /aria-label=/)
  assert.match(card, /alt=""/)
})

test('a deep link to a section near the end of a page is held in place while lazy sections load', async () => {
  const { mayPinAnchor } = await import('../src/utils/scrollPlan.js')
  // The browser's jump put the target at the top.
  assert.equal(mayPinAnchor({ top: 0, viewport: 800, scrollY: 3000, scrollHeight: 9000 }), true)
  // Clamped at the bottom of the page with the target in view: the vinyl case.
  assert.equal(mayPinAnchor({ top: 420, viewport: 800, scrollY: 8200, scrollHeight: 9000 }), true)
  // The reader is elsewhere (not at the bottom, target far away): leave them.
  assert.equal(mayPinAnchor({ top: 420, viewport: 800, scrollY: 5000, scrollHeight: 9000 }), false)
  assert.equal(mayPinAnchor({ top: -900, viewport: 800, scrollY: 8200, scrollHeight: 9000 }), false)
  assert.equal(mayPinAnchor({ top: 1200, viewport: 800, scrollY: 8200, scrollHeight: 9000 }), false)
  assert.match(src('src/App.jsx'), /mayPinAnchor\(\{/)
})

test('a figure photo that failed before hydration shows its message', () => {
  const s = src('src/components/hardware/DigitalTwinPanel.jsx')
  assert.match(s, /img\?\.complete && img\.naturalWidth === 0\) setFailed\(true\)/)
  assert.match(s, /ref=\{imgBoxRef\}/)
})

test('the masthead does not claim to be sticky (it never was: body is a scroll container)', () => {
  assert.doesNotMatch(src('src/components/layout/NavBar.jsx'), /\bsticky\b.*top-0|top-0.*\bsticky\b/)
})

test('in forced colours the figure drawings keep their own colours', () => {
  const css = src('src/styles/index.css').replace(/\r\n/g, '\n')
  assert.match(css, /@media \(forced-colors: active\) \{\n\s*\.fig-box \{ forced-color-adjust: none; \}/)
})

test('the masthead home link has a real space between the name and the plate (NVDA read them run together)', () => {
  const nav = src('src/components/layout/NavBar.jsx')
  const wordmark = nav.slice(nav.indexOf('function Wordmark'))
  // One text node with the leading space, inside a single inline run:
  // separate flex items spaced by `gap` gave NVDA "Nic PirainoELECTRICAL ENGINEERING".
  assert.match(wordmark, /\{' Electrical engineering'\}/)
  assert.doesNotMatch(wordmark.slice(0, wordmark.indexOf('</NavLink>')), /gap-3/)
})
