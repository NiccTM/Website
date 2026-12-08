import { useEffect, useId, useState, useRef } from 'react'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import ImageLightbox from '../ui/ImageLightbox'
import { thumbSrc } from '../../utils/thumbs'
import Picture from '../ui/Picture'

// ─── Digital Twin image pair ──────────────────────────────────────────────────
/* Shared by the /hardware motor section and the /projects/bldc-motor case study.

   The CAD cross-section used to be motor-cad.gif: 800x499, 10 seconds at
   12.5fps, 608 KB, rendered into a panel 165 CSS px wide. It was the largest
   asset on /hardware by a wide margin and, on a throttled link, most of what
   was delaying the route's LCP -- which is a paragraph of TEXT, held up behind
   images saturating the connection rather than by anything about itself.

   Re-encoded to H.264 at 480px it is 37 KB, six percent of the GIF. An
   animation of that length is video, and a video codec compresses it about
   sixteen times better than an image format can: animated WebP at the same
   width only reached 62% of the GIF, which is why this is an <video> rather
   than a format swap.

   It also fixes something the GIF got wrong. A GIF loops forever with no way
   to stop it, which fails WCAG 2.2.2 Pause, Stop, Hide for anything moving
   longer than five seconds. This has a pause control, and does not autoplay at
   all under prefers-reduced-motion. */
const isVideo = (s) => typeof s === 'string' && s.endsWith('.mp4')

/* description: for a video, what it shows, as text (WCAG 1.2.1: a silent
   animation needs a text alternative). Read by screen readers through
   aria-describedby; sighted readers have the picture and the caption. */
export default function DigitalTwinPanel({ src, label, caption, icon, poster, alt, description }) {
  const descId = useId()
  const [open, setOpen] = useState(false)
  /* A photo that fails to load says so. It used to set its own opacity to 0,
     which left an empty dark well that looked like a deliberate black figure. */
  const [failed, setFailed] = useState(false)
  /* An image that failed before hydration fired its error event before React
     attached onError, so check once on mount (the same race PhotoTile
     handles for load). complete with no natural size means it is broken. */
  const imgBoxRef = useRef(null)
  useEffect(() => {
    const img = imgBoxRef.current?.querySelector('img')
    if (img?.complete && img.naturalWidth === 0) setFailed(true)
  }, [])
  const reducedMotion = usePrefersReducedMotion()
  const [playing, setPlaying] = useState(!reducedMotion)
  const videoRef = useRef(null)
  const video = isVideo(src)

  /* The prerendered shell cannot know the visitor's motion setting, so it
     ships with autoplay; once the setting is known, stop the clip. */
  useEffect(() => {
    if (!reducedMotion) return
    videoRef.current?.pause()
    setPlaying(false)
  }, [reducedMotion])

  function togglePlay(e) {
    e.stopPropagation()
    const el = videoRef.current
    if (!el) return
    if (el.paused) { el.play(); setPlaying(true) } else { el.pause(); setPlaying(false) }
  }

  return (
    <>
      <figure className="panel flex flex-col overflow-hidden">
        {/* Video panels do not open the lightbox -- it renders an <img>, and the
            clip is already playing at the size it is worth seeing. Photos open
            it from a real <button>: this was a <div onClick>, so the full-size
            view could not be reached from the keyboard at all. */}
        {/* The media well is 4:3, which is exactly the photo's aspect (800x600)
            and NOT the CAD clip's (480x300, so 1.6). object-cover therefore
            cropped 17% of the video's width, 8% off each side -- and that is
            precisely where the model goes: it is not a turntable, it tracks
            left to right across the ten seconds and starts and ends near the
            frame edges. The extremes were being cut off.

            So the video gets object-contain instead, and the well behind it
            takes the render's OWN backdrop rather than the dark navy. Sampled
            off the four corners of the clip: #fbfbfc, #ebedf3, #f5f7f9,
            #f4f5f9. At #f4f5f8 the letterbox bars are invisible against the
            render's own background, so the whole frame shows with no crop and
            no visible bars, and the panel keeps the same height as the photo
            beside it. */}
        <div
          className="relative flex items-center justify-center overflow-hidden"
          style={{
            /* Photos sit in a recessed paper well, not the dark display
               window: these are figures, not instrument readings, and a dark
               well made a still-loading lazy image look like a black figure. */
            background: video ? '#f4f5f8' : 'var(--panel-recessed)',
            aspectRatio: '4/3',
            minHeight: '160px',
          }}
        >
          {video ? (
            <>
              <video
                ref={videoRef}
                src={src}
                poster={poster}
                autoPlay={!reducedMotion}
                loop
                muted
                playsInline
                aria-label={`${label}. ${caption}`}
                aria-describedby={description ? descId : undefined}
                className="w-full h-full object-contain"
              />
              <button
                onClick={togglePlay}
                aria-label={playing ? `Pause ${label} animation` : `Play ${label} animation`}
                className="absolute bottom-2 right-2 grid place-items-center w-8 h-8 rounded-full focus:outline-none focus-visible:ring-2"
                /* --accent-on-dark, not --accent. This pill is a near-black
                   plate in BOTH themes, and the light-mode accent is a dark
                   blue that would sit on it at roughly 2:1. That is the exact
                   case --accent-on-dark exists for, and it matters more now
                   that the well behind is light. */
                style={{
                  background: 'rgba(3,7,18,0.72)',
                  color: 'var(--accent-on-dark)',
                  border: '1px solid rgb(var(--accent-on-dark-rgb) / 0.35)',
                  '--tw-ring-color': 'var(--accent-on-dark)',
                }}
              >
                <span aria-hidden="true" className="material-symbols-rounded text-base">
                  {playing ? 'pause' : 'play_arrow'}
                </span>
              </button>
            </>
          ) : src ? (
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label={`Open ${label} full size`}
              ref={imgBoxRef}
              className="group relative block w-full h-full cursor-zoom-in"
              style={{ outlineOffset: '-4px' }}
            >
              {failed ? (
                <span className="flex h-full items-center justify-center px-4 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
                  {label}: the image did not load.
                </span>
              ) : (
                <Picture
                  src={thumbSrc(src)}
                  alt={alt ?? label}
                  loading="lazy"
                  decoding="async"
                  onError={() => setFailed(true)}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              )}
              <span
                aria-hidden="true"
                className="material-symbols-rounded absolute bottom-2 right-2 grid place-items-center w-7 h-7 text-base"
                style={{ background: 'rgba(3,7,18,0.72)', color: 'var(--accent-on-dark)', borderRadius: '4px' }}
              >
                open_in_full
              </span>
            </button>
          ) : (
            <div className="flex flex-col items-center gap-2 opacity-30">
              <span aria-hidden="true" className="material-symbols-rounded text-3xl" style={{ color: 'var(--accent)' }}>{icon}</span>
              <span className="font-mono-data text-sm" style={{ color: 'rgba(255,255,255,0.75)' }}>{label}</span>
            </div>
          )}
        </div>
        {/* Theme tokens, not white. This caption block sits on the PANEL, whose
            background is rgba(255,255,255,0.04) -- effectively the page colour.
            White works in dark mode and is invisible in light: measured 1.44:1
            and 1.32:1 against the light palette, where AA wants 4.5. The
            captions over photographs elsewhere on the site keep their white,
            because those have a dark scrim under them. */}
        <figcaption className="px-3 py-2" style={{ borderTop: '1px solid var(--seam)' }}>
          <span className="legend block" style={{ color: 'var(--text-primary)' }}>{label}</span>
          <span className="text-sm mt-0.5 block" style={{ color: 'var(--text-secondary)' }}>{caption}</span>
          {video && description && <span id={descId} className="sr-only">{description}</span>}
        </figcaption>
      </figure>

        {open && <ImageLightbox src={src} label={label} caption={caption} onClose={() => setOpen(false)} />}

    </>
  )
}
