import { Link } from 'react-router-dom'
import { usePageMeta } from '../hooks/usePageMeta'

export default function NotFound() {
  // Without this the 404 inherited the home page's title and description, so a
  // missing page reported itself to browsers, history and crawlers as the site
  // landing page.
  usePageMeta('Page not found', 'That page does not exist. Return to the home page to browse projects, hardware and hobbies.')

  return (
    <section
      className="flex flex-col items-start justify-center min-h-[70vh] px-5 sm:px-8 md:px-14 lg:px-20 xl:px-28 tv:px-40 max-w-[1600px] tv:max-w-[2400px] mx-auto w-full"
    >
      <p className="legend legend-rule w-full max-w-xl mb-5" style={{ color: 'var(--text-muted)' }}>
        Error 404
      </p>

      <h1
        className="font-display"
        style={{
          fontSize: 'clamp(4rem, 2.5rem + 8vw, 9rem)',
          fontWeight: 700,
          lineHeight: 1,
          color: 'var(--text-primary)',
        }}
      >
        404
      </h1>

      <p
        className="standfirst mt-4 mb-8 max-w-xl"
      >
        There is no page at this address. It may have moved when the site was
        reorganised, or the link may have a typo.
      </p>

      {/* Destinations, so text links (DESIGN-FOUNDATIONS): the home page and
          the two routes most old links pointed into. */}
      <nav aria-label="Where to go instead" className="flex flex-wrap gap-x-6 gap-y-2">
        <Link to="/" className="text-link">Home page <span aria-hidden="true">→</span></Link>
        <Link to="/projects" className="text-link">Projects <span aria-hidden="true">→</span></Link>
        <Link to="/hardware" className="text-link">Hardware <span aria-hidden="true">→</span></Link>
      </nav>
    </section>
  )
}
