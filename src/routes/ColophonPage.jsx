import { Link } from 'react-router-dom'
import { usePageMeta } from '../hooks/usePageMeta'
import PageHeader from '../components/layout/PageHeader'
import DocSection from '../components/layout/DocSection'

/* A colophon is the note at the back of a book saying how it was made. It is
   also about the least automatable page a portfolio can have: it only works if
   the person writing it actually built the thing and remembers what went wrong.
   That is the point of it being here. */

/* How it is put together. The inventory (versions) is SYSTEM below; this
   list only carries what SYSTEM does not, so the two tables never repeat. */
const STACK = [
  { label: 'Styling',    value: 'Tailwind utilities + hand-written CSS variables' },
  { label: 'Motion',     value: 'CSS animations, no motion library' },
  { label: 'Type',       value: 'Archivo for headings and legends (condensed for legends), system sans for body, system monospace for readouts, Material Symbols for icons. Archivo and Material Symbols are self-hosted' },
  { label: 'Functions',  value: 'Vercel serverless functions in /api' },
  { label: 'Images',     value: 'PowerShell + System.Drawing for the JPEG and PNG tiers, ffmpeg for AVIF copies of the tiles; no npm dependency' },
  { label: 'Tests',      value: 'node:test, on the serverless code and the build output' },
]

/* The inventory, read from package.json. Versions are the major.minor the
   dependency ranges pin; update this when the ranges move. */
const SYSTEM = [
  { label: 'Runtime',  value: 'React 18.3' },
  { label: 'Router',   value: 'react-router-dom 7' },
  { label: 'Build',    value: 'Vite 8' },
  { label: 'Style',    value: 'Tailwind CSS 3.4' },
  { label: 'State',    value: 'Zustand 5' },
  { label: '3D',       value: 'three.js 0.166 / React Three Fiber 8' },
  { label: 'Diagrams', value: 'React Flow 11' },
  { label: 'Host',     value: 'Vercel' },
]

/* § 05 figures (R11 design review: ten sizes in one paragraph). "Earlier" is
   as recorded at the time and was not re-measured; "Now" was measured on this
   build in December 2026. tests/r11.test.mjs checks the font and video rows
   against the files. */
const WEIGHT = [
  { item: 'Icon font', before: '5.2 MB, the full variable font', now: '69 KB, only the icons used, served from this domain' },
  { item: 'Photographs', before: 'Originals served as they were', now: '110 MB of gallery, display and tile copies from 873 MB of originals: 105 MB JPEG and PNG, 5 MB AVIF. The project images are another 15 MB' },
  { item: 'Lightbox copies', before: '4000 px wide; the photography alone 176 MB', now: '2560 px wide, about half that' },
  { item: 'Videos (2)', before: '50 MB, one encoded at 1440p50', now: '26 MB, both 720p from the same frames' },
  { item: 'Deployed build', before: '639 MB', now: '155 MB' },
]

/* The imprint: which build of the site this is, set the way a book prints its
   edition line under the title. Values come from vite.config.js (buildInfo),
   so they describe this exact copy. The commit links only when it lives in the
   public repository; the redesign preview builds from a private one, and a
   link there would be a 404 for every visitor. The date is labelled
   "committed" because that is what it is -- not a content-review date. */
/* global __BUILD_INFO__ */
const BUILD = typeof __BUILD_INFO__ !== 'undefined' ? __BUILD_INFO__ : {}

function Imprint() {
  if (!BUILD.sha) return null
  const commit = BUILD.repo === 'NiccTM/Website'
    ? <a href={`https://github.com/NiccTM/Website/commit/${BUILD.sha}`} target="_blank" rel="noopener noreferrer" className="register-link font-readout">{BUILD.sha}</a>
    : <span className="font-readout">{BUILD.sha}</span>
  return (
    <p className="colophon-imprint -mt-2 mb-8">
      <span className="legend mr-2" style={{ color: 'var(--text-muted)' }}>This copy</span>
      <span>Commit {commit}</span>
      {BUILD.date && <><span aria-hidden="true" className="hidden sm:inline">·</span><span>committed <span className="font-readout">{BUILD.date}</span></span></>}
      <span aria-hidden="true" className="hidden sm:inline">·</span>
      <span>{BUILD.where}</span>
    </p>
  )
}

/* Side-column module legend: small, tracked, ruled. */
function Heading({ children }) {
  return (
    <h2
      className="legend legend-rule mb-3 legend-module"
    >
      {children}
    </h2>
  )
}

function Body({ children }) {
  return (
    <p className="font-sans mb-4" style={{ color: 'var(--text-secondary)', lineHeight: 1.75 }}>
      {children}
    </p>
  )
}

/* Swiss document section: a hairline rule, the section number in the legend
   face, then a bold grotesk title and the prose beneath it. */
function Section({ n, title, children }) {
  return <DocSection id={`colophon-${n}`} n={n} title={title} className="mb-10">{children}</DocSection>
}

export default function ColophonPage() {
  usePageMeta(
    'Colophon',
    'How this site is built: the stack, the image pipeline, the performance decisions, and the things I got wrong and had to fix.'
  )

  return (
    <section className="px-5 pt-12 pb-20 sm:px-8 md:px-14 lg:px-20 max-w-[72rem] mx-auto w-full">
      <PageHeader
        eyebrow="Colophon"
        title="How this site is built"
        size="article"
        intro="Every page here argues that a design should be judged by what it measures, so it would be strange not to say what this one is made of. This is the stack, the decisions behind it, and the parts I got wrong."
      >
        <Imprint />
      </PageHeader>

      {/* ── System inventory ──
          Unnumbered on purpose (R11 decision): it is front matter, an inventory
          read before the argument, like the imprint above it. The numbered
          sections are the argument. Numbering it § 00 would make a table look
          like a chapter. */}
      <section aria-labelledby="system-heading" className="grid gap-x-10 gap-y-3 md:grid-cols-[13rem_minmax(0,1fr)] pb-10">
        <h2 id="system-heading" className="font-display text-xl font-bold leading-snug" style={{ color: 'var(--text-primary)' }}>
          System
        </h2>
        <dl className="spec-grid max-w-[68ch]">
          {SYSTEM.map(({ label, value }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="grid gap-10 lg:gap-14 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] items-start">
        {/* min-w-0: below lg the grid has one auto track, and the § 05 table
            pushed it past the viewport, where the overflow was clipped. */}
        <div className="min-w-0">
          <Section n="01" title="Written by hand">
            <Body>
              There is no site builder or template under this. Every component is a file in
              a repository, and the layout is Tailwind utilities with a set of CSS custom
              properties on top for colour, surface and depth. The two themes are the same
              variables with different values, which is why the light mode is a
              different palette rather than an inverted dark one.
            </Body>
            <Body>
              I use language models heavily while building. What I have found is that the
              useful part is having a specification, a test, and enough understanding to tell
              whether what came back is right. Several of the fixes
              listed below were things that looked finished and were not.
            </Body>
          </Section>

          <Section n="02" title="Design">
            <Body>
              The first version of this design treated the whole site as a piece of bench
              equipment: a beige chassis, a raised panel around almost every block, and
              navigation set as a row of selector keys. It was distinctive, but every page
              ended up reading as equipment, and the Projects page put all eighteen entries in
              cards of the same shape, so a full case study and a one-week experiment looked
              equally important.
            </Body>
            <Body>
              In December 2026 I set the same content three ways (a technical publication, a
              dated field notebook, and the instrument version) and compared the renders. The
              publication won: the page is now paper, sections are numbered and ruled like a
              report, and panels, keys and display windows are kept for things that really are
              instruments or controls, such as the PCB viewer, the 3458A reading and the
              filters. Projects is now a list of case studies followed by one register of every
              entry. The faint noise texture that sat over every page is gone too. Paper does
              not need fake grain, and it cost a compositing layer on every scroll.
            </Body>
          </Section>

          <Section n="03" title="Images">
            <Body>
              The photographs come off the camera at up to 16320 by 12240 pixels. None of
              that reaches your browser. A script walks the originals folder, which is
              outside the deployed directory entirely, and writes two derivatives of each
              image: an 800 pixel tile for grids and a 2560 pixel version for the lightbox.
              A manifest of intrinsic dimensions is written alongside them so tiles can
              reserve the right box and the page does not jump while images load.
            </Body>
            <Body>
              It runs on System.Drawing through PowerShell rather than an image library from
              npm, because it is a build-time tool on a Windows machine and adding a
              dependency tree to crop photographs seemed like the wrong trade. It also
              applies EXIF orientation and then strips the tag, which I added after a batch
              of photos appeared rotated in the grid and upright in the lightbox.
            </Body>
          </Section>

          <Section n="04" title="Things that were wrong">
            <Body>
              A global rule capped every paragraph on the site at 72 characters. It was
              meant for prose and it applied to captions, spec values and button labels
              too, and because it targeted the text rather than the container, no layout
              class could see it. It cost three separate debugging sessions where the copy
              stopped short of its column and looked like a broken grid. It is opt-in now.
            </Body>
            <Body>
              Every missing file used to return a page instead of a 404. The single-page
              routing rule sent anything unmatched to the app shell, which is correct for
              routes and wrong for images, so a broken photograph returned a valid HTML
              document with a 200 and nothing appeared in any log. There is no catch-all
              now: each route is rewritten to its own prerendered page, and anything else
              gets a real 404.
            </Body>
            <Body>
              Social previews were wrong for a year without anyone noticing, because the
              tags are set after React mounts and the crawlers that read them do not run
              JavaScript. The same blind spot was hiding something larger: every route
              served an empty root element, so anything that did not execute JavaScript
              saw zero characters of text. Each route is now rendered to real HTML at
              build time — the page itself, not only its title — from the same component
              tree the browser uses, so the two cannot drift apart.
            </Body>
            <Body>
              On a slow connection, a reader who started scrolling before the page finished
              loading was thrown back to the top the moment it did, and Back did not return
              to where they had been. The router was scrolling to the top on every page
              load, including the first. It now leaves the first load alone, restores the
              position on Back and Forward, and holds a linked section in place while the
              sections above it are still loading.
            </Body>
          </Section>

          <Section n="05" title="Weight">
            <Body>
              Sizes are file sizes in decimal units (1 MB = 1,000,000 bytes), uncompressed
              on disk. The earlier column is as I recorded it at the time and was not
              re-measured; the current column was measured on this build in December 2026.
            </Body>
            <div className="overflow-x-auto mb-4">
              <table className="register w-full text-sm">
                <caption className="sr-only">Asset sizes, earlier and now</caption>
                {/* Each asset heads its own row group, as in the Projects register,
                    so the two figures get the full width: as three columns the
                    table needed 333 px and hid "Now" behind a scroll at 320 px. */}
                <thead>
                  <tr>
                    <th scope="col">Earlier, as recorded</th>
                    <th scope="col">Now, measured</th>
                  </tr>
                </thead>
                {WEIGHT.map(({ item, before, now }) => (
                  <tbody key={item}>
                    <tr>
                      <th scope="rowgroup" colSpan={2} className="register-group">{item}</th>
                    </tr>
                    <tr>
                      <td>{before}</td>
                      <td>{now}</td>
                    </tr>
                  </tbody>
                ))}
              </table>
            </div>
            <Body>
              The icon font shipped whole because the full variable font is what you get
              unless you ask for a subset. Serving derivatives rather than originals did
              most of the rest. 2560 pixels covers a full-screen lightbox on a 4K panel, and
              one of the videos had been encoded at 1440p50 for a player about 1280 pixels
              wide on a laptop.
            </Body>
            <Body>
              None of that is what a visit costs. The first load of the home page is
              335 KB of JavaScript and CSS on disk; compressed with Brotli, as the host
              sends it, that is about 94 KB, before any image.
            </Body>
            <Body>
              The 3D board and the signal-chain diagrams are the two heaviest things here,
              so neither loads until you visit the page that uses it, and the board waits
              for a click before it starts a WebGL context at all. A portfolio that takes
              ten seconds to load has already made its argument about engineering judgement.
            </Body>
          </Section>

          <Section n="06" title="Still on the list">
            <Body>
              Full-resolution originals used to be tracked in the public repository; they
              were taken out in November 2026, history included, and now live only in a
              private one. Rate limiting is written and deployed
              for the classifier endpoint but inert until I set the credentials.
            </Body>
          </Section>
        </div>

        {/* ── Side column ── */}
        <div className="flex flex-col gap-8">
          {/* Headed like Source and Elsewhere (R11 design review): without a
              heading this list read as the System table carried on. */}
          <div>
          <Heading>How it is made</Heading>
          <dl className="spec-grid text-sm">
            {STACK.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          </div>

          <div>
            <Heading>Source</Heading>
            <p className="font-sans text-sm mb-3" style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>
              The whole site is public, commit history and all.
            </p>
            <a
              href="https://github.com/NiccTM/Website"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block py-1 font-mono-data text-sm underline underline-offset-4"
              style={{ color: 'var(--text-primary)' }}
            >
              github.com/NiccTM/Website
            </a>
          </div>

          <div>
            <Heading>Elsewhere</Heading>
            <p className="font-sans text-sm" style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>
              The <Link to="/hardware/reference" style={{ color: 'var(--text-primary)' }}>voltage reference</Link>{' '}
              is the piece of work I would point at first.{' '}
              <Link to="/about" style={{ color: 'var(--text-primary)' }}>About</Link> covers the rest.
            </p>
          </div>
        </div>
      </div>

      {/* This was the one animated element on the page, on the grounds that a
          colophon which performed would undercut what it says. It is now the
          zero animated elements on the page, which makes the same point
          better. */}
      <p
        className="font-mono-data text-sm mt-4"
        style={{ color: 'var(--text-muted)' }}
      >
        Built in Kelowna, British Columbia.
      </p>
    </section>
  )
}
