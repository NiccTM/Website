import { Link } from 'react-router-dom'
import { thumbSrc, avifThumbSrc } from '../../utils/thumbs'
import Evidence from '../ui/Evidence'
import DigitalTwinPanel from './DigitalTwinPanel'
import { MOTOR_SPECS, MOTOR_REVISIONS, MOTOR_MEDIA, MOTOR_CASE_STUDY_PATH } from '../../data/bldcMotor'
import { MEDIA } from '../../data/mediaTranscripts'
import MediaTranscript from '../media/MediaTranscript'

// The data plate, the three revisions and the media captions live in
// data/bldcMotor.js: this section and the /projects/bldc-motor case study read
// the same record, so a figure cannot be corrected on one and left wrong on the
// other.

// ─── Revision row ─────────────────────────────────────────────────────────────
/* One ruled row per revision: what changed, and the one figure that moved.
   These were three boxed cards with a display strip and red/amber/green lamps,
   which repeated the case study's diagnosis in instrument dress. The full
   symptom / diagnosis / correction now lives only on /projects/bldc-motor;
   this page keeps the change itself and points there. */
function RevisionRow({ item, index }) {
  return (
    <li className="grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]" style={{ borderTop: '1px solid var(--seam)' }}>
      <div>
        <p className="section-no">{String(index + 1).padStart(2, '0')} · {item.kind === 'risk' ? 'Risk' : 'Fault'}</p>
        <h3 className="font-display text-base font-bold leading-snug mt-0.5" style={{ color: 'var(--text-primary)' }}>
          {item.title}
        </h3>
        <p className="font-mono-data text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>{item.metric}</p>
      </div>
      <p className="text-sm leading-relaxed max-w-[68ch]" style={{ color: 'var(--text-secondary)' }}>
        {item.solution}
      </p>
    </li>
  )
}

// ─── Main export ──────────────────────────────────────────────────────────────
export default function MotorLab() {
  return (
    <div id="motor" className="section-rule mt-12 pt-6 scroll-mt-20">
      {/* Section header: the site-wide numbered section head, with the
          budget and the case-study link set as its note. */}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 mb-5">
        <div>
          <p className="section-no mb-1">§ 02 · ENGR 320</p>
          <h2 className="section-title">BLDC motor</h2>
        </div>
        <span className="legend flex flex-wrap items-baseline gap-x-5 gap-y-1" style={{ color: 'var(--text-muted)' }}>
          <span>
            Budget <span className="font-readout" style={{ color: 'var(--text-primary)', letterSpacing: 0 }}>$94.92 / $100 CAD</span>
          </span>
          <Link
            to={MOTOR_CASE_STUDY_PATH}
            className="plate-link inline-flex items-center gap-1 underline underline-offset-[0.2em] py-1"
            style={{ color: 'var(--text-secondary)' }}
          >
            Full case study
            <span aria-hidden="true" className="material-symbols-rounded text-base">chevron_right</span>
          </Link>
        </span>
      </div>

      {/* The machine first: topology, winding and the one calculated figure,
          read as a data plate before any of the story. */}
      {/* gap-px over a seam-coloured ground draws the cell dividers at every
          column count without per-index border logic. */}
      <dl className="grid grid-cols-2 lg:grid-cols-4 gap-px mb-4 overflow-hidden" style={{ background: 'var(--seam)', border: '1px solid var(--seam)', borderRadius: 'var(--radius-panel)' }}>
        {MOTOR_SPECS.map(({ label, value, evidence }) => (
          <div key={label} className="px-4 py-3" style={{ background: 'var(--panel-raised)' }}>
            <dt className="legend" style={{ color: 'var(--text-muted)' }}>{label}</dt>
            <dd className="font-readout text-base mt-1" style={{ color: 'var(--text-primary)' }}>
              {value}
              {evidence && <Evidence kind={evidence} className="ml-2" />}
            </dd>
          </div>
        ))}
      </dl>

      {/* Digital Twin: CAD exploded view + physical prototype */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <DigitalTwinPanel
          /* _cmp suffix is load-bearing, not decoration: .gitignore ignores
             *.mp4 wholesale and re-includes only !*_cmp.mp4, so a video named
             anything else is silently never committed. */
          src={MOTOR_MEDIA.cad.src}
          poster={MOTOR_MEDIA.cad.poster}
          label={MOTOR_MEDIA.cad.label}
          caption={MOTOR_MEDIA.cad.caption}
          description={MEDIA.motorCad.description}
          icon="view_in_ar"
        />
        <DigitalTwinPanel
          src={MOTOR_MEDIA.photo.src}
          label={MOTOR_MEDIA.photo.label}
          caption={MOTOR_MEDIA.photo.caption}
          alt={MOTOR_MEDIA.photo.alt}
          icon="precision_manufacturing"
        />
      </div>

      {/* Full-width motor demo video.
          The panel takes the same theme-following surface as the two
          DigitalTwinPanels above it. It used to be rgba(2,13,26,0.6) -- a dark
          navy in BOTH themes -- which is right for a media well but wrong for
          the caption strip underneath, where light-mode text tokens then sat
          near-black on a dark panel and failed contrast. */}
      <div
        className="panel overflow-hidden mb-6"
      >
        <video
          src={MOTOR_MEDIA.demo.src}
          aria-label="Motor prototype demonstration video"
          /* Was unset, which defaults to preload="metadata" and pulls real
             video bytes for an 11.3 MB file on page load. The poster stands in
             until the viewer actually presses play. */
          preload="none"
          /* Not the display tier: a poster is fetched eagerly -- the loading
             attribute does not apply to it -- so display/ put 1,309 KB on the
             wire before anyone pressed play, and this element is at most 420px
             tall.

             The AVIF rather than the 800px JPEG, and specifically the SAME
             AVIF the DigitalTwinPanel above already renders for this photo, so
             the browser serves it from cache and the poster costs nothing.
             Measured before this: motor-proto.jpg (99 KB) and
             motor-proto.avif (42 KB) both went over the wire, the same
             photograph twice, because <video poster> takes one URL and cannot
             negotiate a format the way <picture> does. A browser with no AVIF
             support now shows no poster frame, which is the whole cost. */
          poster={avifThumbSrc(MOTOR_MEDIA.photo.src) ?? thumbSrc(MOTOR_MEDIA.photo.src)}
          loading="lazy"
          controls
          loop
          playsInline
          className="w-full block"
          style={{ maxHeight: '420px', objectFit: 'cover' }}
        >
          {/* Captions (WCAG 1.2.2): the soundtrack has speech. */}
          <track kind="captions" src={MEDIA.motorDemo.vtt} srcLang="en" label="English" />
        </video>
        <div className="px-3 py-2" style={{ borderTop: '1px solid var(--seam)' }}>
          <p className="legend" style={{ color: 'var(--text-primary)' }}>{MOTOR_MEDIA.demo.label}</p>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>{MOTOR_MEDIA.demo.caption}</p>
          <MediaTranscript media={MEDIA.motorDemo} title={MOTOR_MEDIA.demo.label} />
        </div>
      </div>

      {/* What changed between the first build and the one that ran. */}
      <h3 className="section-title mt-8 mb-2" style={{ fontSize: '1.125rem' }}>What changed</h3>
      <ol className="mb-3" style={{ borderBottom: '1px solid var(--seam)' }}>
        {MOTOR_REVISIONS.map((item, i) => (
          <RevisionRow key={item.id} item={item} index={i} />
        ))}
      </ol>
      <Link to={MOTOR_CASE_STUDY_PATH} className="text-link">
        Symptoms and diagnosis in the case study
        <span aria-hidden="true">→</span>
      </Link>

    </div>
  )
}
