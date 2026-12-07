import FigureFrame from './FigureFrame'
import { CHANNELS, CHANNEL_STYLE } from './MeasuredResponses'
import data from '../../data/homeTheatreMeasurements.json'

/* Level of each speaker in the 500 Hz - 2 kHz band, relative to the mean of
   front left and front right. The band levels are the project's own band
   results (bands.db[channel][3]); the subtraction is done here. */

const BAND = 3
const V = {
  narrow: { W: 340, H: 232, ml: 100, mr: 40, mt: 8, mb: 50, fs: 11, cls: 'fig-narrow' },
  wide:   { W: 640, H: 252, ml: 130, mr: 56, mt: 10, mb: 50, fs: 12, cls: 'fig-wide' },
}
const TICKS = [-8, -6, -4, -2, 0, 2]
const sign = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1)

function Drawing({ variant, rel }) {
  const { W, H, ml, mr, mt, mb, fs, cls } = V[variant]
  const pw = W - ml - mr, ph = H - mt - mb
  const lo = -8, hi = 2
  const X = (v) => ml + ((v - lo) / (hi - lo)) * pw
  const rowH = ph / CHANNELS.length, barH = rowH * 0.56
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={`${cls} w-full h-auto`} aria-hidden="true" focusable="false">
      <rect x={ml} y={mt} width={pw} height={ph} fill="var(--panel-raised)" stroke="var(--chassis-border)" />
      {TICKS.map((t) => (
        <g key={t}>
          <line x1={X(t)} x2={X(t)} y1={mt} y2={mt + ph} stroke="var(--seam)" />
          <text x={X(t)} y={mt + ph + fs + 5} textAnchor="middle" fontSize={fs} fill="var(--text-muted)" className="font-readout">{t === 0 ? '0' : sign(t).replace('.0', '')}</text>
        </g>
      ))}
      <line x1={X(0)} x2={X(0)} y1={mt} y2={mt + ph} stroke="var(--text-secondary)" strokeWidth="1.25" />
      {CHANNELS.map((ch, i) => {
        const v = rel[ch]
        const y = mt + i * rowH + (rowH - barH) / 2
        const x0 = Math.min(X(0), X(v)), w = Math.abs(X(v) - X(0))
        const neg = v < 0
        return (
          <g key={ch}>
            <text x={ml - 7} y={y + barH / 2 + fs * 0.35} textAnchor="end" fontSize={fs} fill="var(--text-primary)" className="font-mono-data">{CHANNEL_STYLE[ch].name}</text>
            <rect x={x0} y={y} width={Math.max(w, 1.5)} height={barH} fill="var(--status-ok)" />
            <text
              x={neg ? x0 - 4 : x0 + w + 4} y={y + barH / 2 + fs * 0.35}
              textAnchor={neg ? 'end' : 'start'} fontSize={fs} fill="var(--text-primary)" className="font-readout"
            >{sign(v)}</text>
          </g>
        )
      })}
      <text x={ml + pw / 2} y={H - 5} textAnchor="middle" fontSize={fs} fill="var(--text-secondary)" className="font-mono-data">Level re mean of front pair, 500 Hz–2 kHz (dB)</text>
    </svg>
  )
}

export default function MidbandBars({ n, id = 'midband-bars' }) {
  const db = data.bands.db
  const ref = (db.FL[BAND] + db.FR[BAND]) / 2
  const rel = Object.fromEntries(CHANNELS.map((ch) => [ch, db[ch][BAND] - ref]))

  const table = (
    <table className="register w-full text-sm">
      <caption className="sr-only">Band level, 500 Hz to 2 kHz, relative to the mean of front left and front right</caption>
      <thead>
        <tr>
          <th scope="col">Speaker</th>
          <th scope="col">Band level (dB, relative scale)</th>
          <th scope="col">Re front-pair mean (dB)</th>
        </tr>
      </thead>
      <tbody>
        {CHANNELS.map((ch) => (
          <tr key={ch}>
            <th scope="row">{CHANNEL_STYLE[ch].name}</th>
            <td className="font-readout">{db[ch][BAND].toFixed(2)}</td>
            <td className="font-readout">{sign(rel[ch])}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )

  return (
    <FigureFrame
      id={id}
      n={n}
      title="Midband level of each speaker"
      kind="meas"
      kindWord="Measured"
      caption="Each speaker’s band level from 500 Hz to 2 kHz at the seat, relative to the mean of front left and front right."
      summary={`Measured 500 Hz to 2 kHz band level relative to the mean of front left and front right: ${CHANNELS.map((ch) => `${CHANNEL_STYLE[ch].name} ${sign(rel[ch])} dB`).join(', ')}.`}
      table={table}
    >
      <Drawing variant="narrow" rel={rel} />
      <Drawing variant="wide" rel={rel} />
    </FigureFrame>
  )
}
