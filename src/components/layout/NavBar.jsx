import { useEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useAppStore } from '../../store/useAppStore'
import { useHydrated } from '../../hooks/useHydrated'

/* NO framer-motion in this file, deliberately: AppShell imports NavBar
 * statically, so anything imported here is on the critical path of every
 * route. Everything below is CSS. See the CSS REPLACEMENTS block in
 * styles/index.css.
 *
 * The masthead of a publication (December 2026): the name on the left, the
 * four sections as plain words with the current one underlined in ink, and
 * the Lab/Night switch, which stays a two-key control because it is one.
 * The October bar set the sections as a bank of selector keys; navigation is
 * not a control panel, so they are links again (docs/design/
 * DESIGN-FOUNDATIONS.md section 6). The pinstripe under the bar is kept as
 * the site's one period element.
 */

/* The voltage reference lives under Hardware as /hardware/reference, reached
   from the sub-nav there rather than from a top-level item of its own. */
const ROUTES = [
  { to: '/',         label: 'Home' },
  { to: '/projects', label: 'Projects' },
  { to: '/hardware', label: 'Hardware' },
  { to: '/hobbies',  label: 'Hobbies' },
  { to: '/about',    label: 'About' },
]

/* NavLink's own isActive treats /hardware/reference as inside /hardware, and
   sets aria-current="page" when it is -- the .key[aria-current] style keys
   off exactly that, so the latched look and the announced state agree. */
const isSection = (pathname, to) =>
  to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`)

/* LAB / NIGHT as a two-position switch: two real toggle buttons in a labelled
   group. The latched look is drawn from html[data-theme] in CSS (set before
   first paint by theme-init.js), and aria-pressed is only emitted once
   hydrated -- the server cannot know a stored preference, and a pressed state
   that disagreed with the prerendered markup would be a hydration mismatch. */
function ModeSwitch({ onChange, className = '' }) {
  const darkMode    = useAppStore((s) => s.darkMode)
  const setDarkMode = useAppStore((s) => s.setDarkMode)
  const hydrated    = useHydrated()

  const pick = (dark) => { setDarkMode(dark); onChange?.() }

  return (
    <div role="group" aria-label="Display mode" className={`mode-switch flex items-center gap-2 ${className}`}>
      <span aria-hidden="true" className="legend" style={{ color: 'var(--text-muted)' }}>Mode</span>
      <div className="key-bank">
        <button
          type="button"
          onClick={() => pick(false)}
          aria-pressed={hydrated ? !darkMode : undefined}
          className="key key-sm mode-lab"
        >
          <span aria-hidden="true" className="lamp" />
          Lab
        </button>
        <button
          type="button"
          onClick={() => pick(true)}
          aria-pressed={hydrated ? darkMode : undefined}
          className="key key-sm mode-night"
        >
          <span aria-hidden="true" className="lamp" />
          Night
        </button>
      </div>
    </div>
  )
}

function Wordmark({ onClick }) {
  return (
    <NavLink
      to="/"
      onClick={onClick}
      className="flex items-baseline shrink-0 select-none py-2"
      style={{ color: 'var(--text-primary)' }}
    >
      {/* Named by its content, not an aria-label (R11, WCAG 2.5.3 Label in
          Name): "Nic Piraino, home" left out the visible "Electrical
          engineering", so a speech-input user saying what they see did not
          match the name. The plate is in the name wherever it is shown; the
          sr-only suffix says where the link goes.
          The three parts are one run of inline text, with a real space at the
          start of the plate. As separate flex items spaced by `gap`, NVDA read
          "Nic PirainoELECTRICAL ENGINEERING, home" and Chrome's computed name
          had a stray space before ", home". The space lives inside the plate,
          so it goes away with the plate at widths that hide it. It must be
          one text node with the words: a separate whitespace-only node is
          left out of Chrome's name. The margin plus the space's own width
          (about 0.236em) equals the 0.75rem gap this replaced, and the
          plate's zero line height keeps the line 28px tall, as before.
          The sr-only suffix is absolutely positioned, so Chrome's name reads
          "engineering , home"; speech is the same, so it stays the standard
          utility rather than an inline hiding hack. */}
      <span className="font-display">
        <span className="font-display" style={{ fontSize: '1.0625rem', fontWeight: 700 }}>Nic Piraino</span>
        <span className="legend hidden sm:inline lg:hidden xl:inline" style={{ color: 'var(--text-muted)', fontSize: '0.6875rem', lineHeight: 0, marginLeft: 'calc(0.75rem - 0.236em)' }}>{' Electrical engineering'}</span>
        <span className="sr-only">, home</span>
      </span>
    </NavLink>
  )
}

export default function NavBar() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const toggleRef = useRef(null)

  /* Escape closes the drawer and hands focus back to the button that opened
     it, so a keyboard user is never left focused inside a menu that has just
     been hidden. */
  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      toggleRef.current?.focus()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  // A route change from anywhere (browser back, an in-page link) closes it too.
  useEffect(() => { setOpen(false) }, [pathname])

  return (
    <>
      <nav
        className="stripe-rail relative z-50 w-full"
        style={{
          backgroundColor: 'var(--nav-bg)',
          borderBottom: '1px solid var(--nav-border)',
          boxShadow: 'var(--nav-shadow)',
        }}
        aria-label="Main navigation"
      >
        <div className="flex items-center justify-between h-14 w-full max-w-[1600px] tv:max-w-[2400px] mx-auto px-5 sm:px-8 md:px-14 lg:px-20 xl:px-28 tv:px-40">
          <Wordmark onClick={() => setOpen(false)} />

          {/* Desktop (lg up): the key bank and mode switch need ~1000px, so below
              1024 the Menu key is used -- at md (768) the switch was clipped. */}
          <div className="hidden lg:flex items-center gap-6">
            <ul className="flex items-center gap-7">
              {ROUTES.filter((r) => r.to !== '/').map(({ to, label }) => (
                <li key={to}>
                  <NavLink to={to} className="masthead-link">{label}</NavLink>
                </li>
              ))}
            </ul>
            <span aria-hidden="true" className="w-px h-6" style={{ background: 'var(--seam)' }} />
            <ModeSwitch />
          </div>

          {/* Mobile menu key */}
          <button
            ref={toggleRef}
            type="button"
            className="key key-sm lg:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-nav"
          >
            <span aria-hidden="true" className="flex flex-col justify-center gap-[3px] w-4">
              <span className="burger-bar block h-[1.5px] w-4" style={{ background: 'currentColor', transform: open ? 'translateY(4.5px) rotate(45deg)' : 'none' }} />
              <span className="burger-bar block h-[1.5px] w-4" style={{ background: 'currentColor', opacity: open ? 0 : 1 }} />
              <span className="burger-bar block h-[1.5px] w-4" style={{ background: 'currentColor', transform: open ? 'translateY(-4.5px) rotate(-45deg)' : 'none' }} />
            </span>
            Menu
          </button>
        </div>
      </nav>

      {/* Mobile drawer. Always mounted, opened by data-open; the CSS handles the
          height tween and takes the contents out of the tab order while closed. */}
      <div
        data-open={open ? 'true' : 'false'}
        className="nav-drawer sticky top-14 z-40 grid lg:hidden overflow-hidden"
        style={{
          background: 'var(--nav-mobile-bg)',
          /* none, not a transparent 1px: the closed drawer collapses to exactly
             0 and a leftover border would leave a 1px band under the nav. */
          borderBottom: open ? '1px solid var(--nav-mobile-border)' : 'none',
        }}
      >
        {/* A <nav> landmark of its own: the drawer renders outside the main
            <nav> above, and without one the mobile links would belong to no
            navigation landmark at all. */}
        <nav id="mobile-nav" aria-label="Mobile navigation" className="flex flex-col px-5 py-3">
          {ROUTES.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setOpen(false)}
              aria-current={isSection(pathname, to) ? 'page' : undefined}
              className="flex items-center justify-between min-h-[2.75rem] font-display text-lg"
              style={{ color: 'var(--text-primary)', borderBottom: '1px solid var(--seam)', fontWeight: isSection(pathname, to) ? 700 : 500 }}
            >
              {label}
              {isSection(pathname, to) && <span className="legend" style={{ color: 'var(--text-muted)' }}>Current</span>}
            </NavLink>
          ))}
          <div aria-hidden="true" className="h-3" />
          <ModeSwitch onChange={() => setOpen(false)} />
        </nav>
      </div>
    </>
  )
}
