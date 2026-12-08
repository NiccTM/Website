import { useState } from 'react'
import { usePageMeta } from '../hooks/usePageMeta'
import { Link } from 'react-router-dom'
import { profile, bio, contact } from '../data/config'
import SocialLinks from '../components/ui/SocialLinks'
import FeaturedWork from '../components/ui/FeaturedWork'
import { thumbSrc, displaySrc } from '../utils/thumbs'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

// ─── Hero photographs ─────────────────────────────────────────────────────────
// Titles are the photographs' own names (one filename carries a typo, the
// title does not). Nothing here is invented camera metadata.
const HERO_PHOTOS = [
  { src: '/Remastered Photos/Northern Lights.jpg',            title: 'Northern Lights' },
  { src: '/Remastered Photos/Kelowna Night Sky.jpg',          title: 'Kelowna Night Sky' },
  { src: '/Remastered Photos/Yellow Rolling Clouds.jpg',      title: 'Yellow Rolling Clouds' },
  { src: '/Remastered Photos/Kelwona Blue & Orange Sky.jpg',  title: 'Kelowna Blue & Orange Sky' },
  { src: '/Remastered Photos/Kelowna Mountains.jpg',          title: 'Kelowna Mountains' },
  { src: '/Remastered Photos/Ottawa Night.jpg',               title: 'Ottawa Night' },
  { src: '/Remastered Photos/Clouds from Above.jpg',          title: 'Clouds from Above' },
]

const pad2 = (n) => String(n).padStart(2, '0')

/* The photograph. Nic's photographs stay the hero (Nic, October 2026): one at
   a time, on the page with a hairline frame rather than in a bezel, its title
   underneath, and a row of numbered keys to choose another. The keys are a
   real control, so they keep the key styling.

   Two rules carried over from the previous hero, both measured, both about
   Largest Contentful Paint:
   - It does not advance on its own. Every slide that painted became a fresh
     LCP candidate, so the metric measured the slideshow (6832ms) instead of
     the load. The keys are the only way to change photo, which also means
     WCAG 2.2.2 does not apply and there is no pause control to provide.
   - The first slide paints at opacity 1 with no animation. Chrome will not
     accept an element as an LCP candidate if its first paint is at opacity 0,
     which once produced NO_LCP and a Performance score of 0.
   Only visited slides are mounted, so a visitor who never presses a key
   downloads exactly one photograph. */
function Photograph() {
  const [current, setCurrent] = useState(0)
  const [shown, setShown] = useState(() => [0])
  const reducedMotion = usePrefersReducedMotion()

  function show(i) {
    setCurrent(i)
    setShown((s) => (s.includes(i) ? s : [...s, i]))
  }

  return (
    <figure className="min-w-0" aria-label="Photographs by Nic Piraino">
      <div className="figure-frame relative" style={{ aspectRatio: '4 / 3', background: '#0b0c0b' }}>
        {shown.map((i) => (
          <img
            key={i}
            /* src is the 800px THUMB, not the display tier: this element is
               built by JS, the fetch starts the moment src is set, and srcset
               cannot recall a request already in flight -- measured, the
               display tier (1,614 KB) went over the wire when it was src.
               srcset can still upgrade on a display that needs it. */
            srcSet={`${thumbSrc(HERO_PHOTOS[i].src)} 800w, ${displaySrc(HERO_PHOTOS[i].src)} 4000w`}
            sizes="(max-width: 1023px) 100vw, 42vw"
            fetchpriority={i === 0 ? 'high' : 'auto'}
            src={thumbSrc(HERO_PHOTOS[i].src)}
            alt={i === current ? HERO_PHOTOS[i].title : ''}
            aria-hidden={i === current ? undefined : 'true'}
            className="hero-slide absolute inset-0 w-full h-full object-cover"
            style={{
              opacity: i === current ? 1 : 0,
              transitionDuration: reducedMotion ? '0ms' : '900ms',
            }}
          />
        ))}
      </div>

      <figcaption className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 mt-3">
        <span className="figcap">
          {HERO_PHOTOS[current].title}
          <span style={{ color: 'var(--text-muted)' }}> · photograph by me</span>
        </span>
        {/* Selector keys. Each is a real button with a 32px face, above the
            24x24 floor of WCAG 2.2 AA 2.5.8. aria-current marks the one on
            screen, and the latched style keys off the same attribute. */}
        <span className="key-bank" role="group" aria-label="Choose photograph">
          {HERO_PHOTOS.map((p, i) => (
            <button
              key={p.src}
              type="button"
              onClick={() => show(i)}
              /* Starts with the visible number (WCAG 2.5.3): "01", not "1". */
              aria-label={`Photograph ${pad2(i + 1)} of ${pad2(HERO_PHOTOS.length)}: ${p.title}`}
              aria-current={i === current ? 'true' : undefined}
              className="key key-sm font-readout"
              style={{ minWidth: '2rem', padding: '0.25rem 0.4rem', letterSpacing: 0 }}
            >
              {pad2(i + 1)}
            </button>
          ))}
        </span>
      </figcaption>
    </figure>
  )
}

/* The opening: who this is, what Nic works on, and where to go next, set as
   the first page of a publication. The standfirst is Nic's own sentence; it
   used to sit at the bottom of the page under "About", where the first screen
   never reached it. The facts are config.js's (nothing invented), and the
   October status strip is folded into them so the status is stated once. */
const FACTS = [
  { label: 'Studying',   value: `${bio.program}, ${bio.school}` },
  /* Only the employer is the link: the role and years are not a destination,
     and a link that wrapped inside "(2024, / 2025, 2026)" read badly. */
  { label: 'Previously', before: `${bio.role}, `, value: bio.employer, after: ` (${bio.employerYears})`, to: '/hardware/reference' },
  { label: 'Status',     value: bio.seeking, lamp: true },
]

/* The facts are their own block so the grid can place them. Beside the
   photograph they made the text column about 240px taller than the photo and
   caption at 1440, which left a hole under the caption. On lg they now run as
   one ruled strip under both columns; below lg they follow the links, before
   the photograph, which is also their place in the DOM and the reading order. */
function Facts({ className = '' }) {
  return (
    <dl className={`spec-grid spec-row ${className}`}>
      {FACTS.map(({ label, value, to, lamp, before, after }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>
            {lamp && <span aria-hidden="true" className="lamp lamp-ok mr-2 align-middle" />}
            {before}
            {to ? <Link to={to} className="register-link py-0">{value}</Link> : value}
            {after}
          </dd>
        </div>
      ))}
    </dl>
  )
}

function Opening() {
  return (
    <div className="min-w-0 flex flex-col">
      <p className="legend" style={{ color: 'var(--text-muted)' }}>
        {profile.location} · {bio.school}
      </p>

      <h1
        className="font-display mt-4"
        style={{
          fontSize: 'clamp(2.75rem, 1.9rem + 3.8vw, 6rem)',
          fontWeight: 700,
          lineHeight: 0.95,
          color: 'var(--text-primary)',
        }}
      >
        Nic Piraino
      </h1>

      <p className="standfirst mt-6 max-w-[32ch]">
        I build hardware that has to answer to an instrument: precision analog,
        PCB design, embedded systems and electrical metrology.
      </p>

      <p className="flex flex-wrap gap-x-6 gap-y-2 mt-6">
        <Link to="/projects" className="text-link">Projects <span aria-hidden="true">→</span></Link>
        <Link to="/hardware" className="text-link">Hardware <span aria-hidden="true">→</span></Link>
        <a href="/resume.pdf" target="_blank" rel="noopener noreferrer" className="text-link">
          Résumé
          <span aria-hidden="true">↗</span>
          <span className="sr-only">(PDF, opens in a new tab)</span>
        </a>
      </p>

      {/* Email sits beside the social links and matches them. SocialLinks.jsx
          is shared, so the address is added here rather than inside it. */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 mt-4">
        <a href={`mailto:${contact.email}`} className="social-link flex items-center gap-1.5 py-1 font-mono-data text-sm">
          <span aria-hidden="true" className="material-symbols-rounded text-base">mail</span>
          Email
          <span className="sr-only">: {contact.email}</span>
        </a>
        <SocialLinks />
      </div>
    </div>
  )
}

/* A short essay after the work: how Nic approaches it. The opening sentence
   moved up to the standfirst; these two paragraphs are the rest of what was
   here, unchanged. */
function HowIWork() {
  return (
    <section
      aria-labelledby="approach-heading"
      className="relative z-10 px-5 sm:px-8 md:px-14 lg:px-20 xl:px-28 tv:px-40 max-w-[1600px] tv:max-w-[2400px] mx-auto w-full mt-10 mb-4"
    >
      <div className="section-rule section-split pt-6">
        <div>
          <p className="section-no" aria-hidden="true">§ 02</p>
          <h2 id="approach-heading" className="section-title mt-1">How I work</h2>
        </div>
        <div className="max-w-[64ch]">
          <p className="mb-4" style={{ color: 'var(--text-primary)', lineHeight: 1.7 }}>
            A schematic predicts what a circuit should do and a simulation models it. The part I
            care about starts once the board exists and has to prove it. A three-phase motor wound
            by hand, which needed rewinding before it would spin up. A waste classifier pointed
            at real rubbish instead of a tidy sample set. A 10&nbsp;V reference whose entire job is
            to sit still.
          </p>
          <p style={{ color: 'var(--text-primary)', lineHeight: 1.7 }}>
            Where a number here was <em>calculated</em> rather than <em>measured</em>, the write-up
            says so. Those are not the same thing, and blurring them is the easiest way
            to make work look better than it was.
          </p>
          <p className="flex flex-wrap gap-x-6 gap-y-2 mt-6">
            <Link to="/about" className="text-link">More about me <span aria-hidden="true">→</span></Link>
            <Link to="/colophon" className="text-link">How this site was built <span aria-hidden="true">→</span></Link>
          </p>
        </div>
      </div>
    </section>
  )
}

export default function HomePage() {
  usePageMeta(null, 'Precision analog, PCB design, and embedded systems. Electrical Engineering at UBC Okanagan.')
  return (
    <>
      {/* The opening, asymmetric 7/5 from lg: text first in the DOM (who this
          is should be read, and tabbed to, before the photo keys, and on a
          phone the LCP element is text rather than a photograph), the
          photograph on the right. No enclosing panel: the page is paper. */}
      <section className="relative z-10 px-5 pt-8 md:pt-14 sm:px-8 md:px-14 lg:px-20 xl:px-28 tv:px-40 max-w-[1600px] tv:max-w-[2400px] mx-auto w-full">
        {/* DOM order is text, facts, photograph (what a phone and a screen
            reader get); from lg the grid puts the photograph beside the text
            and the facts across both columns under them. */}
        <div className="grid gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
          <div className="min-w-0 lg:col-start-1 lg:row-start-1 self-start"><Opening /></div>
          <Facts className="lg:col-span-2 lg:row-start-2" />
          <div className="min-w-0 lg:col-start-2 lg:row-start-1"><Photograph /></div>
        </div>
      </section>

      <FeaturedWork />
      <HowIWork />
    </>
  )
}
