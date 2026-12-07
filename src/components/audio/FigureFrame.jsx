import Evidence from '../ui/Evidence'

/* The frame every audio figure shares: a recessed well holding the drawing,
   an optional legend under it, then a caption that names the kind of evidence
   the figure shows (the Evidence mark, plus the word in the caption itself),
   a plain-text summary for assistive tech, and an optional data table inside
   <details> for readers who want the numbers behind the curves.

   The drawings are aria-hidden; the summary, the legend and the table carry
   the content. `at` is the width at which the wide drawing takes over
   (see .fig-box in index.css). */

export function Swatch({ color, dash, width = 2, fill, opacity = 1 }) {
  return (
    <svg width="30" height="12" viewBox="0 0 30 12" aria-hidden="true" focusable="false" className="shrink-0">
      {fill ? (
        <rect x="3" y="1" width="24" height="10" fill={fill} stroke={color} strokeWidth="1.5" strokeDasharray={dash} opacity={opacity} />
      ) : (
        <line x1="1" y1="6" x2="29" y2="6" stroke={color} strokeWidth={width} strokeDasharray={dash} opacity={opacity} />
      )}
    </svg>
  )
}

export default function FigureFrame({
  id, n, title, kind, kindWord, caption, summary, legend, table, at = 'md', className = 'mt-6 mb-8', children,
}) {
  return (
    <figure aria-labelledby={`${id}-title`} className={className}>
      <div className={`panel-recessed p-1 fig-box fig-at-${at}`}>{children}</div>
      {legend && legend.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 list-none">
          {legend.map((l) => (
            <li key={l.label} className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
              <Swatch {...l.swatch} />
              <span>{l.label}</span>
            </li>
          ))}
        </ul>
      )}
      <p className="sr-only">{summary}</p>
      <figcaption className="mt-3 max-w-[68ch]">
        <p id={`${id}-title`} className="legend" style={{ color: 'var(--text-primary)' }}>
          Figure {n} · {title} <Evidence kind={kind} className="ml-1" />
        </p>
        <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>
          <span className="font-semibold">{kindWord}.</span> {caption}
        </p>
      </figcaption>
      {table && (
        <details className="mt-2 text-sm">
          <summary className="cursor-pointer py-1" style={{ color: 'var(--accent)' }}>Data table for figure {n}</summary>
          <div className="panel-recessed overflow-x-auto mt-1">{table}</div>
        </details>
      )}
    </figure>
  )
}
