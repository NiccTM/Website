import FigureFrame from './FigureFrame'

/* The left/right level imbalance in one band, before correction (measured,
   solid bar) and as the model predicts it after both stages (outlined and
   hatched, labelled Predicted). The reduction is the difference of the two
   numbers it is given. */

const V = {
  narrow: { W: 340, H: 214, ml: 12, mr: 14, fs: 11, cls: 'fig-narrow', bar: 26 },
  wide:   { W: 640, H: 224, ml: 14, mr: 18, fs: 12, cls: 'fig-wide', bar: 30 },
}
const TICKS = [0, 2, 4, 6, 8]

function Drawing({ variant, id, band, beforeDb, predictedDb }) {
  const { W, H, ml, mr, fs, cls, bar } = V[variant]
  const pw = W - ml - mr, top = 8
  const X = (v) => ml + (v / 8) * pw
  const hatch = `${id}-${variant}-hatch`
  const row1 = top + fs + 6, row2 = row1 + bar + fs + 16
  const dim = row2 + bar + 18
  const axisY = dim + 12
  const red = beforeDb - predictedDb
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={`${cls} w-full h-auto`} aria-hidden="true" focusable="false">
      <rect width={W} height={H} fill="var(--panel-raised)" />
      <defs>
        <pattern id={hatch} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="7" stroke="var(--status-caution)" strokeWidth="2" />
        </pattern>
      </defs>
      {TICKS.map((t) => (
        <g key={t}>
          <line x1={X(t)} x2={X(t)} y1={top} y2={axisY} stroke="var(--seam)" />
          <text x={X(t)} y={axisY + fs + 4} textAnchor={t === 0 ? 'start' : t === 8 ? 'end' : 'middle'} fontSize={fs} fill="var(--text-muted)" className="font-readout">{t}</text>
        </g>
      ))}
      <text x={X(4)} y={H - 4} textAnchor="middle" fontSize={fs} fill="var(--text-secondary)" className="font-mono-data">Left/right level difference, {band} (dB)</text>

      <text x={ml} y={row1 - 6} fontSize={fs} fill="var(--text-primary)" className="font-mono-data">Before correction · measured</text>
      <rect x={X(0)} y={row1} width={X(beforeDb) - X(0)} height={bar} fill="var(--status-ok)" />
      <text x={X(beforeDb) - 6} y={row1 + bar / 2 + fs * 0.35} textAnchor="end" fontSize={fs + 1} fontWeight="700" fill="var(--panel-raised)" className="font-readout">{beforeDb.toFixed(2)}</text>

      <text x={ml} y={row2 - 6} fontSize={fs} fill="var(--text-primary)" className="font-mono-data">With F1 · predicted</text>
      <rect x={X(0)} y={row2} width={X(predictedDb) - X(0)} height={bar} fill={`url(#${hatch})`} stroke="var(--status-caution)" strokeWidth="1.75" strokeDasharray="5 3" />
      <rect x={X(predictedDb) - 54} y={row2 + bar / 2 - fs * 0.95} width="48" height={fs * 1.9} fill="var(--panel-raised)" />
      <text x={X(predictedDb) - 8} y={row2 + bar / 2 + fs * 0.35} textAnchor="end" fontSize={fs + 1} fontWeight="700" fill="var(--text-primary)" className="font-readout">{predictedDb.toFixed(2)}</text>

      {/* Reduction: a dimension line between the two bar ends. */}
      <line x1={X(predictedDb)} x2={X(beforeDb)} y1={dim} y2={dim} stroke="var(--text-primary)" strokeWidth="1.5" />
      <line x1={X(predictedDb)} x2={X(predictedDb)} y1={dim - 5} y2={dim + 5} stroke="var(--text-primary)" strokeWidth="1.5" />
      <line x1={X(beforeDb)} x2={X(beforeDb)} y1={dim - 5} y2={dim + 5} stroke="var(--text-primary)" strokeWidth="1.5" />
      <line x1={X(beforeDb)} x2={X(beforeDb)} y1={row1 + bar} y2={dim - 5} stroke="var(--text-muted)" strokeWidth="1" strokeDasharray="2 3" />
      <text x={(X(predictedDb) + X(beforeDb)) / 2} y={dim - 7} textAnchor="middle" fontSize={fs} fill="var(--text-primary)" className="font-mono-data">{red.toFixed(2)} dB reduction (predicted)</text>
    </svg>
  )
}

export default function ImbalanceBars({ imbalance, n, id = 'imbalance-bars' }) {
  const { band, beforeDb, predictedDb } = imbalance
  const red = (beforeDb - predictedDb).toFixed(2)
  return (
    <FigureFrame
      id={id}
      n={n}
      title={`Left/right imbalance, ${band}`}
      kind="pred"
      kindWord="Predicted"
      caption={`Left/right imbalance over 200–300 Hz: measured before correction (solid) and predicted with F1 in place (hatched). The ${red} dB reduction is the difference between the two.`}
      summary={`Left/right level difference in the ${band} band: ${beforeDb.toFixed(2)} dB measured before correction, ${predictedDb.toFixed(2)} dB predicted with the F1 filters, a predicted reduction of ${red} dB.`}
      legend={[
        { label: 'Before correction, measured', swatch: { color: 'var(--status-ok)', fill: 'var(--status-ok)' } },
        { label: 'With F1, predicted', swatch: { color: 'var(--status-caution)', dash: '4 2', fill: 'none' } },
      ]}
    >
      <Drawing variant="narrow" id={id} band={band} beforeDb={beforeDb} predictedDb={predictedDb} />
      <Drawing variant="wide" id={id} band={band} beforeDb={beforeDb} predictedDb={predictedDb} />
    </FigureFrame>
  )
}
