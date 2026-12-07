/* The evidence mark: how a figure was obtained. Only ever placed where the
   surrounding copy already says so -- it restates provenance, never invents
   it. The glyph fills with the strength of the evidence (a reading taken,
   a figure derived, a behaviour seen); the word is what a
   screen reader hears. */
export const EVIDENCE_KINDS = {
  meas: { glyph: '●', short: 'Meas', full: 'Measured' },
  calc: { glyph: '◐', short: 'Calc', full: 'Calculated' },
  obs:  { glyph: '○', short: 'Obs',  full: 'Observed, not measured' },
  nom:  { glyph: '◇', short: 'Nom',  full: 'Nominal, from material data' },
  // The audio case studies: results that come from a model, a configuration,
  // someone else's report, or a plan.
  pred:     { glyph: '◌', short: 'Pred',     full: 'Predicted by a model, not measured' },
  impl:     { glyph: '■', short: 'Impl',     full: 'Implemented configuration' },
  reported: { glyph: '▣', short: 'Reported', full: 'Reported by the analysis package, not rerun' },
  prop:     { glyph: '△', short: 'Prop',     full: 'Proposed, not built' },
}

export default function Evidence({ kind, className = '' }) {
  const k = EVIDENCE_KINDS[kind]
  if (!k) return null
  return (
    <span className={`evidence evidence-${kind} ${className}`} title={k.full}>
      <span aria-hidden="true">{k.glyph}</span>
      <span aria-hidden="true">{k.short}</span>
      <span className="sr-only">({k.full})</span>
    </span>
  )
}
