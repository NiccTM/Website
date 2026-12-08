import { useState } from 'react'
import { archiveData } from '../../data/config'
import ImageLightbox from '../ui/ImageLightbox'
import { thumbSrc, photoDims } from '../../utils/thumbs'
import Picture from '../ui/Picture'

/* One photograph at its own proportions, in a hairline frame, with its label
   and caption beneath. A real <button> opens the full-size view.

   R11: these were 4:3 cover-cropped tiles in panels. The hi-fi rack is a
   portrait photograph (3000x4000), so a 4:3 crop anchored at the top cut the
   Luxman cassette deck -- one of the three machines its own label names --
   out of the picture. Now nothing is cropped. In a row, each figure's flex
   weight is its aspect ratio, so every photo in the row comes out the same
   height and the row fills its width without stretching anything. */
function ArchiveImage({ image }) {
  const [lightbox, setLightbox] = useState(false)
  const dims = photoDims(image.src) ?? { w: 4, h: 3 }
  const ratio = dims.w / dims.h

  return (
    <figure className="min-w-0 m-0 sm:[flex:var(--ratio)_1_0%]" style={{ '--ratio': ratio }}>
      <button
        type="button"
        aria-label={`Open ${image.label} full size`}
        onClick={() => setLightbox(true)}
        className="figure-frame block w-full cursor-zoom-in"
        style={{ aspectRatio: `${dims.w} / ${dims.h}`, background: 'var(--panel-recessed)' }}
      >
        <Picture
          src={thumbSrc(image.src)}
          width={dims.w}
          height={dims.h}
          loading="lazy"
          decoding="async"
          alt={image.alt ?? image.label}
          className="block w-full h-full object-cover"
        />
      </button>
      <figcaption className="mt-2">
        <span className="block text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{image.label}</span>
        <span className="block text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>{image.caption}</span>
      </figcaption>

      {lightbox && <ImageLightbox src={image.src} label={image.label} caption={image.caption} onClose={() => setLightbox(false)} />}
    </figure>
  )
}

// ─── Module ───────────────────────────────────────────────────────────────────
/* Text on the left (what this is, and the equipment), photographs on the
   right, from lg. A single landscape photo is capped so one workbench does
   not become a 600px-tall banner. Below sm the photos stack. */
function ArchiveModule({ mod, no }) {
  const single = mod.images.length === 1
  return (
    <div className="section-rule section-split pt-6 mb-12">
      <div>
        <p className="section-no mb-1">§ {String(no).padStart(2, '0')}</p>
        <h2 className="section-title">{mod.title.charAt(0) + mod.title.slice(1).toLowerCase()}</h2>
        <p className="mt-3 max-w-[40ch]" style={{ color: 'var(--text-secondary)' }}>{mod.descriptor}</p>
        <p className="section-note mt-2">{mod.spec}</p>
      </div>
      <div className={`flex flex-col sm:flex-row gap-5 ${single ? 'max-w-[40rem]' : ''}`}>
        {mod.images.map((img) => (
          <ArchiveImage key={img.src} image={img} />
        ))}
      </div>
    </div>
  )
}

// ─── Main export ──────────────────────────────────────────────────────────────
export default function ArchiveModules() {
  return (
    <section className="relative z-10 px-5 py-10 sm:px-8 md:px-14 lg:px-20 xl:px-28 tv:px-40 max-w-[1600px] tv:max-w-[2400px] mx-auto w-full">
      {/* Numbered after Diagnostics and repair (§ 01) on the same tab. */}
      {archiveData.map((mod, i) => (
        <ArchiveModule key={mod.id} mod={mod} no={i + 2} />
      ))}
    </section>
  )
}
