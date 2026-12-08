import { useState } from 'react'
import MediaTranscript from './MediaTranscript'

/**
 * ProjectVideo -- local .mp4 player with poster, captions, a transcript and
 * an aspect-ratio lock to prevent layout shift.
 *
 * Props:
 *   src    -- video path under /public, e.g. "/videos/APSC 171-2024-T1C4-16-SW_cmp.mp4"
 *            (only the compressed _cmp.mp4 files are committed; see .gitignore)
 *   poster -- poster image path (shown before first play)
 *   title  -- section heading + aria-label
 *   media  -- captions, transcript and description (src/data/mediaTranscripts.js)
 *   ratio  -- 'wide' (16/9) | 'cinema' (2.39:1) -- default 'wide'
 *
 * Release 11 final acceptance: the native controls are the only controls.
 * There used to be a PLAY key over the poster as well, which did what the
 * native play button does, hid the poster's centre, and announced a second
 * "Play" to screen readers. The video is also no longer muted: it is
 * narrated, nothing autoplays, so muting only made the first play silent.
 */

const RATIOS = {
  wide:   'pb-[56.25%]',
  cinema: 'pb-[41.84%]',
}

export default function ProjectVideo({
  src,
  poster,
  title = 'Project Video',
  media,
  ratio = 'wide',
}) {
  const [error, setError] = useState(false)

  return (
    <section
      className="relative z-10 px-5 py-8 sm:px-8 md:px-14 lg:px-20 xl:px-28 tv:px-40 max-w-[1600px] tv:max-w-[2400px] mx-auto w-full"
    >
      <h3 className="font-display font-bold text-xl mb-1" style={{ color: 'var(--text-primary)' }}>
        {title}
      </h3>
      <p className="font-mono-data mb-5" style={{ color: 'var(--text-muted)' }}>
        APSC 171 · Mechanical Team · SolidWorks assembly showcase
      </p>

      {error ? (
        <div className="panel-recessed p-6 text-center">
          <span aria-hidden="true" className="material-symbols-rounded text-3xl block mb-2" style={{ color: 'var(--text-muted)' }}>
            videocam_off
          </span>
          <p className="font-mono-data text-xs" style={{ color: 'var(--text-muted)' }}>
            The video could not be loaded.
          </p>
        </div>
      ) : (
        /* A raised frame around a recessed window. The window is the display
           colour, so letterbox bars read as the screen's own black. */
        /* Capped at 60rem: full width at 1440 made a 16:9 frame nearly 700px
           tall before anyone had chosen to play it. */
        <div className="panel p-2 sm:p-3 max-w-[60rem]">
        <div
          className={`relative w-full ${RATIOS[ratio]} overflow-hidden`}
          style={{ background: 'var(--display-bg)', border: '1px solid #000', borderRadius: 'var(--radius-control)' }}
        >
          <video
            src={src}
            poster={poster}
            controls
            playsInline
            /* preload="none", not "metadata": browsers cannot know where a
               file's metadata lives, so preload="metadata" fetches a real slice
               of video bytes via Content-Range on page load. For a 38 MB clip
               nobody may play, that is pure waste. The poster carries the
               visual and is itself an LCP candidate in Chromium since Chrome
               116. loading="lazy" defers poster+media too but is Chromium-only,
               so preload="none" does the real work. */
            preload="none"
            loading="lazy"
            onError={() => setError(true)}
            aria-label={title}
            className="absolute inset-0 w-full h-full object-contain"
          >
            {/* Captions (WCAG 1.2.2): off until the viewer turns them on with
                the native CC button. */}
            {media?.vtt && <track kind="captions" src={media.vtt} srcLang="en" label="English" />}
          </video>
        </div>
        </div>
      )}

      {/* What the video covers, as a caption line. These were three bordered
         chips with icons: tags, not controls, so they were drawn as text. */}
      <p className="figcap mt-3">V6 engine assembly · component research · rendered in SolidWorks Visualize</p>
      {media && <MediaTranscript media={media} title={title} />}
    </section>
  )
}
