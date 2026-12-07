import { NavLink } from 'react-router-dom'

/* Sub-navigation shared by /hardware and /hardware/reference.
   These are real routes rather than tab state on one route, deliberately: each
   keeps its own <title>, description, canonical and prerendered shell, so a
   link to the voltage reference still previews as the voltage reference on
   LinkedIn instead of as "Hardware Lab".
   Text links since the December 2026 redesign: these go to another page, and
   destinations are links, not keys (DESIGN-FOUNDATIONS). NavLink's
   aria-current="page" draws the rule under the current one, as in the
   masthead. */
const TABS = [
  { to: '/hardware',           end: true,  label: 'Hardware Lab' },
  { to: '/hardware/reference', end: false, label: 'Voltage reference' },
]

export default function HardwareTabs({ className = 'mb-10' }) {
  return (
    <nav aria-label="Hardware sections" className={`flex flex-wrap items-center gap-x-6 gap-y-2 ${className}`}>
      {TABS.map(({ to, end, label }) => (
        <NavLink key={to} to={to} end={end} className="masthead-link whitespace-nowrap">
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
