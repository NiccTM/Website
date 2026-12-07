import { Link } from 'react-router-dom'
import Evidence from '../ui/Evidence'

/* Small pieces both audio case studies use. Each page still composes its own
   sections; these are the paragraph, the list and the highlights strip. */

export function Body({ children, className = '' }) {
  return (
    <p className={`mb-4 last:mb-0 ${className}`} style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>
      {children}
    </p>
  )
}

export const Paras = ({ items }) => items.map((t) => <Body key={t}>{t}</Body>)

export function Bullets({ items, className = '' }) {
  return (
    <ul className={`list-disc pl-5 mb-4 last:mb-0 ${className}`} style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>
      {items.map((t) => <li key={t} className="mb-1.5 last:mb-0">{t}</li>)}
    </ul>
  )
}

export function Note({ children }) {
  return <p className="text-sm mt-3" style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>{children}</p>
}

/* The page's headline numbers: a ruled band, two cells across on a phone and
   four from lg up. Every cell carries the evidence mark of its figure. */
export function HighlightStrip({ items, label = 'Headline figures' }) {
  return (
    <ul
      aria-label={label}
      className="grid grid-cols-2 lg:grid-cols-4 list-none mb-10"
      style={{ borderTop: '1px solid var(--seam)', borderBottom: '1px solid var(--seam)' }}
    >
      {items.map((h, i) => (
        <li
          key={h.label}
          className={`px-3 py-3 min-w-0 border-[color:var(--seam)] lg:border-t-0${i % 2 ? ' border-l' : ''}${i > 1 ? ' border-t' : ''}${i > 0 ? ' lg:border-l' : ''}`}
        >
          <Evidence kind={h.kind} />
          <p className="font-readout mt-1.5 leading-tight" style={{ color: 'var(--text-primary)', fontSize: 'clamp(1.15rem, 1rem + 0.9vw, 1.75rem)' }}>
            {h.value}
            {h.unit && <span className="text-xs ml-1.5" style={{ color: 'var(--text-muted)' }}>{h.unit}</span>}
          </p>
          <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)', lineHeight: 1.5 }}>{h.label}</p>
        </li>
      ))}
    </ul>
  )
}

export function Related({ links }) {
  return (
    <nav aria-label="Related pages" className="pt-5" style={{ borderTop: '1px solid var(--seam)' }}>
      <h2 className="legend mb-2" style={{ color: 'var(--text-muted)' }}>Related</h2>
      <ul className="flex flex-wrap gap-x-6 gap-y-1 list-none">
        {links.map(([label, to]) => (
          <li key={to}>
            <Link to={to} className="inline-block py-1 underline underline-offset-[0.2em]" style={{ color: 'var(--text-primary)' }}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export function Breadcrumb({ to }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4">
      <Link to={to} className="legend inline-block py-1.5 underline underline-offset-[0.2em]" style={{ color: 'var(--text-secondary)' }}>
        Projects
      </Link>
    </nav>
  )
}
