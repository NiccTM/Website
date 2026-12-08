import { Link } from 'react-router-dom'
import { FEATURED } from '../../data/featured'
import { thumbSrc } from '../../utils/thumbs'
import Picture from './Picture'
import Evidence from './Evidence'

/* Selected engineering work, set as the front of a publication rather than an
   equipment index (December 2026). The October version gave the three entries
   the same ruled record, photograph and spec rows, which is one grammar three
   times. Now the weights differ because the evidence differs: the lead entry
   (the 10 V reference, the work with an instrument reading behind it) gets the
   large figure and the full text; the other two are set smaller beside each
   other. Every word still comes from featured.js. `result` is followed by its
   evidence mark so the mark qualifies that sentence alone; `resultNote` comes
   after it.

   Plain document, no scroll reveal and no hover lift: the prerender must match
   the first client render exactly. */
function ResultLine({ f, className = '' }) {
  return (
    <p className={`result-line ${className}`} data-evidence={f.evidence ?? undefined} style={{ color: 'var(--text-primary)' }}>
      {f.result}
      {f.evidence && <> <Evidence kind={f.evidence} /></>}
      {f.resultNote && <span style={{ color: 'var(--text-secondary)' }}> {f.resultNote}</span>}
    </p>
  )
}

function Photo({ media, ratio }) {
  return (
    <div className="figure-frame relative" style={{ aspectRatio: ratio }}>
      <Picture
        src={thumbSrc(media.src)}
        alt={media.alt}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover"
        style={media.position ? { objectPosition: media.position } : undefined}
      />
    </div>
  )
}

function ReadLink({ f }) {
  return (
    <Link to={f.to} className="text-link">
      {f.linkLabel}
      <span className="sr-only">: {f.title}</span>
      <span aria-hidden="true">→</span>
    </Link>
  )
}

export default function FeaturedWork() {
  const lead = FEATURED.find((f) => f.lead) ?? FEATURED[0]
  const rest = FEATURED.filter((f) => f !== lead)

  return (
    <section
      aria-labelledby="featured-heading"
      className="relative z-10 px-5 sm:px-8 md:px-14 lg:px-20 xl:px-28 tv:px-40 max-w-[1600px] tv:max-w-[2400px] mx-auto w-full mt-14"
    >
      <div className="section-rule section-split pt-6 pb-4">
        {/* From lg the heading stays beside the entries while they scroll
            (under the 56px masthead), instead of sitting alone at the top of
            a column that is otherwise empty for the section's full height.
            The second note explains the marks, which first appear here. */}
        <div className="lg:sticky lg:top-20 self-start">
          <p className="section-no" aria-hidden="true">§ 01</p>
          <h2 id="featured-heading" className="section-title mt-1">Selected engineering work</h2>
          <p className="section-note mt-3">The decision that mattered in each, and what was actually shown.</p>
          <p className="section-note mt-3">A mark after a result says how it is known: MEAS measured, OBS observed. No mark means there is no result to measure yet.</p>
        </div>

        <div className="min-w-0">
          <article aria-labelledby={`featured-${lead.id}`} className="grid gap-x-8 gap-y-5 md:grid-cols-[minmax(0,5fr)_minmax(0,4fr)] pb-8">
            {lead.media && <Photo media={lead.media} ratio="4 / 3" />}
            <div className="min-w-0 flex flex-col gap-3">
              <p className="legend" style={{ color: 'var(--text-muted)' }}>{lead.context}</p>
              <h3 id={`featured-${lead.id}`} className="font-display font-bold" style={{ color: 'var(--text-primary)', fontSize: 'clamp(1.5rem, 1.2rem + 1.1vw, 2.125rem)', lineHeight: 1.1 }}>
                {lead.title}
              </h3>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{lead.role}</p>
              <p style={{ color: 'var(--text-primary)' }}>{lead.decision}</p>
              <ResultLine f={lead} />
              {lead.notice && <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{lead.notice}</p>}
              <div><ReadLink f={lead} /></div>
            </div>
          </article>

          <div className="grid gap-x-10 gap-y-8 md:grid-cols-2 pt-7" style={{ borderTop: '1px solid var(--seam)' }}>
            {rest.map((f) => (
              <article key={f.id} aria-labelledby={`featured-${f.id}`} className="min-w-0 grid gap-4 grid-cols-[minmax(0,1fr)] sm:grid-cols-[9rem_minmax(0,1fr)] md:grid-cols-[minmax(0,1fr)] content-start">
                {f.media && <Photo media={f.media} ratio="2 / 1" />}
                <div className="min-w-0 flex flex-col gap-2.5">
                  <p className="legend" style={{ color: 'var(--text-muted)' }}>{f.context}</p>
                  <h3 id={`featured-${f.id}`} className="font-display font-bold" style={{ color: 'var(--text-primary)', fontSize: '1.3125rem', lineHeight: 1.2 }}>
                    {f.title}
                  </h3>
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{f.role}</p>
                  <p className="text-[0.9375rem]" style={{ color: 'var(--text-primary)' }}>{f.decision}</p>
                  <ResultLine f={f} className="text-[0.9375rem]" />
                  {f.notice && <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{f.notice}</p>}
                  <div><ReadLink f={f} /></div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
