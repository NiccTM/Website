import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigationType } from 'react-router-dom'
import { useEffect, useRef, Suspense } from 'react'
import { lazyWithReload } from './utils/lazyWithReload'
import { scrollPlan, mayRecordScroll, mayPinAnchor } from './utils/scrollPlan'
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/react'

/* Scroll position across navigations.

   New navigation (PUSH/REPLACE): to the top, or to the URL's hash. Every route
   is a lazy chunk, so on a cross-page link such as /projects#project-rover-craft
   the target does not exist yet when this runs: poll once per frame for up to
   ~2 s. scrollIntoView() honours scroll-mt-20, so the target clears the header.

   Back/Forward (POP): back to where this history entry was left, once the page
   is tall enough to scroll there (the route's chunk may still be loading).

   First mount: nothing, unless there is a hash and the reader has not moved.
   The decision itself lives in utils/scrollPlan.js, where it is unit-tested.
   R11 fix: this used to scrollTo(0, 0) on mount as well. The pages are
   prerendered, so on a slow connection they are readable and scrollable before
   React hydrates; measured on slow 4G, a reader who had scrolled 3,528 px down
   /hobbies was thrown back to the top 130 ms later, when hydration finished. It
   also overrode the browser's own restoration on reload. */
const savedScroll = new Map()

function ScrollToTop() {
  const location = useLocation()
  const navType = useNavigationType()
  const { pathname, hash, key } = location
  const mounted = useRef(false)

  // Remember this entry's position as the reader scrolls.
  useEffect(() => {
    const save = () => { if (mayRecordScroll(window.history.state, key)) savedScroll.set(key, window.scrollY) }
    window.addEventListener('scroll', save, { passive: true })
    // No save() on cleanup: by then the next page may already have clamped the
    // position, and that clamped value would overwrite the real one.
    return () => window.removeEventListener('scroll', save)
  }, [key])

  useEffect(() => {
    const first = !mounted.current
    mounted.current = true
    let frame
    let cancelled = false
    const deadline = performance.now() + 2000
    const poll = (step) => {
      const run = () => {
        if (cancelled) return
        if (step()) return
        if (performance.now() < deadline) frame = requestAnimationFrame(run)
      }
      run()
    }

    let unpin = () => {}
    const plan = scrollPlan({ first, hash, navType, hasSaved: savedScroll.has(key), scrollY: window.scrollY })
    if (plan === 'hash' || plan === 'hash-pin-only') {
      let target = hash.slice(1)
      try { target = decodeURIComponent(target) } catch { /* use it as written */ }
      const find = () => document.getElementById(target)
      // Lazy sections above the target (signal chains, vinyl) render after the
      // jump and push it down the page; Safari has no scroll anchoring and
      // Chrome's loses its anchor when a placeholder is swapped out. Hold the
      // target in place until the page stops growing or the reader takes over.
      const pin = () => {
        const inputs = ['wheel', 'touchstart', 'keydown', 'pointerdown']
        const ro = new ResizeObserver(() => find()?.scrollIntoView({ behavior: 'instant' }))
        const stop = () => { ro.disconnect(); clearTimeout(timer); inputs.forEach((t) => window.removeEventListener(t, stop)) }
        const timer = setTimeout(stop, 4000)
        inputs.forEach((t) => window.addEventListener(t, stop, { passive: true }))
        ro.observe(document.body)
        unpin = stop
      }
      // On a first load the browser may already have jumped to the prerendered
      // anchor, or the reader may have scrolled: do not move them again.
      if (plan === 'hash-pin-only') {
        const el = find()
        if (el && mayPinAnchor({
          top: el.getBoundingClientRect().top,
          viewport: window.innerHeight,
          scrollY: window.scrollY,
          scrollHeight: document.documentElement.scrollHeight,
        })) pin()
        return () => unpin()
      }
      if (!first) window.scrollTo(0, 0)
      poll(() => {
        const el = find()
        if (el) { el.scrollIntoView(); pin(); return true }
        return false
      })
    } else if (plan === 'none') {
      return undefined
    } else if (plan === 'restore') {
      const y = savedScroll.get(key)
      poll(() => {
        if (document.documentElement.scrollHeight - window.innerHeight >= y) { window.scrollTo(0, y); return true }
        return false
      })
    } else {
      window.scrollTo(0, 0)
    }
    return () => { cancelled = true; cancelAnimationFrame(frame); unpin() }
  }, [pathname, hash, key, navType])
  return null
}

/* Speed Insights, told which route it is measuring.
   <SpeedInsights /> used to render OUTSIDE <BrowserRouter>, where it cannot
   call useLocation() and therefore has no idea what page it is on. Every
   measurement was filed under the route "Unknown" in the dashboard, so the data
   was arriving but was useless for telling /projects from /colophon -- which is
   the only thing it is there to do.
   The prop wants the route PATTERN rather than the URL, so that /thing/1 and
   /thing/2 aggregate instead of becoming separate rows. Every route on this
   site is static, so the pathname IS the pattern.
   <Analytics /> takes no route prop and reads the URL from the history API
   itself, so it stays where it is. */
function RoutedSpeedInsights() {
  const { pathname } = useLocation()
  return <SpeedInsights route={pathname} />
}
import { UIProvider }    from './context/UIContext'
import ErrorBoundary     from './components/ui/ErrorBoundary'
import AppShell          from './components/layout/AppShell'

/* lazyWithReload, not lazy: chunk filenames are content-hashed, so a deploy
   while someone is browsing turns every not-yet-loaded route into a 404 and
   drops the app into its ErrorBoundary -- whose Retry cannot recover it,
   because React.lazy memoises the rejected promise and re-requests the same
   dead URL. See the note in utils/lazyWithReload.js. */
const HomePage        = lazyWithReload(() => import('./routes/HomePage'))
const ProjectsPage    = lazyWithReload(() => import('./routes/ProjectsPage'))
const HardwarePage    = lazyWithReload(() => import('./routes/HardwarePage'))
const BLDCMotorPage   = lazyWithReload(() => import('./routes/BLDCMotorPage'))
const NuPowerPage     = lazyWithReload(() => import('./routes/NuPowerPage'))
const CarAudioPage    = lazyWithReload(() => import('./routes/CarAudioPage'))
const HomeTheatrePage = lazyWithReload(() => import('./routes/HomeTheatrePage'))
const HobbiesPage     = lazyWithReload(() => import('./routes/HobbiesPage'))
const ReferencePage   = lazyWithReload(() => import('./routes/ReferencePage'))
const CDPlayerPage    = lazyWithReload(() => import('./routes/CDPlayerPage'))
const AboutPage       = lazyWithReload(() => import('./routes/AboutPage'))
const ColophonPage    = lazyWithReload(() => import('./routes/ColophonPage'))
const NotFound        = lazyWithReload(() => import('./routes/NotFound'))

/* The whole app MINUS the router.
   Split out so the build-time prerender can wrap the identical tree in a
   StaticRouter -- BrowserRouter reads window.history and cannot run in Node.
   Everything else, including the route table, stays in one place so the
   prerendered markup cannot drift from what the browser renders. */
export function AppRoutes() {
  return (
    <ErrorBoundary label="Application">
      <UIProvider>
        <>
          <ScrollToTop />
          <RoutedSpeedInsights />
          <Suspense fallback={null}>
            <Routes>
              <Route element={<AppShell />}>
                <Route index                element={<HomePage />}        />
                <Route path="projects"      element={<ProjectsPage />}    />
                <Route path="projects/bldc-motor" element={<BLDCMotorPage />} />
                <Route path="projects/nupower-p100" element={<NuPowerPage />} />
                <Route path="projects/car-audio-dsp" element={<CarAudioPage />} />
                <Route path="projects/home-theatre-acoustics" element={<HomeTheatrePage />} />
                <Route path="hardware"           element={<HardwarePage />}  />
                <Route path="hardware/reference" element={<ReferencePage />} />
                <Route path="hobbies"            element={<HobbiesPage />}   />
                <Route path="hobbies/cd-player"  element={<CDPlayerPage />}  />
                <Route path="about"              element={<AboutPage />}     />
                <Route path="colophon"           element={<ColophonPage />}  />

                {/* Retired routes. /photography and /archive merged into
                    /hobbies; /reference moved under /hardware; /systems was
                    only ever the EcoSort demo, which already had a section on
                    /projects. vercel.json serves 308s for these so crawlers and
                    external links land correctly on a cold load -- these
                    client-side redirects only catch in-app navigation that
                    still points at an old path. */}
                <Route path="photography"   element={<Navigate to="/hobbies?tab=photography" replace />} />
                <Route path="archive"       element={<Navigate to="/hobbies" replace />} />
                <Route path="reference"     element={<Navigate to="/hardware/reference" replace />} />
                <Route path="systems"       element={<Navigate to="/projects" replace />} />

                <Route path="*"             element={<NotFound />}        />
              </Route>
            </Routes>
          </Suspense>
        </>
      </UIProvider>
      <Analytics />
    </ErrorBoundary>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}
