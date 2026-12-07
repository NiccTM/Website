import FigureFrame from './FigureFrame'
import LogPlot from './LogPlot'
import { channelResponseDb, logSpace } from '../../utils/biquad'

/* Calculated response of the Qudelix-5K left and right filter settings in
   use: pre-gain plus the sum of two RBJ peaking biquads per channel at
   48 kHz, evaluated at 200 log-spaced points from 20 Hz to 2 kHz. Arithmetic
   on the settings, not a measurement of the device or the car. */

const FREQS = logSpace(20, 2000, 200)
const KEY_HZ = [20, 50, 90, 150, 240, 500, 1000, 2000]
const TICKS = [[20, '20'], [50, '50'], [100, '100'], [200, '200'], [500, '500'], [1000, '1k'], [2000, '2k']]

const fmt = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1)

export default function FilterResponse({ filters, n, id = 'filter-response' }) {
  const L = FREQS.map((f) => channelResponseDb(filters.left, f))
  const R = FREQS.map((f) => channelResponseDb(filters.right, f))
  const D = L.map((v, i) => v - R[i])
  const pts = (arr) => FREQS.map((f, i) => [f, arr[i]])

  const series = [
    { key: 'left', pts: pts(L), color: 'var(--text-primary)', width: 2 },
    { key: 'right', pts: pts(R), color: 'var(--focus-ring)', width: 2 },
    { key: 'diff', pts: pts(D), color: 'var(--text-muted)', dash: '6 4', width: 1.75 },
  ]
  const at = (f) => ({ l: channelResponseDb(filters.left, f), r: channelResponseDb(filters.right, f) })
  const maxD = Math.max(...D), minD = Math.min(...D)

  // The left channel's highest net gain, on a fine grid: the headroom figure the text quotes.
  const fine = logSpace(150, 400, 2000)
  const peak = fine.reduce((best, f) => { const v = channelResponseDb(filters.left, f); return v > best.v ? { f, v } : best }, { f: 0, v: -Infinity })
  const marks = [{ x: peak.f, y: peak.v, label: `${fmt(peak.v)} dB, ${Math.round(peak.f)} Hz`, dx: 10, dy: 26, anchor: 'start' }]

  const table = (
    <table className="register w-full text-sm">
      <caption className="sr-only">Calculated total response at selected frequencies</caption>
      <thead>
        <tr>
          <th scope="col">Frequency</th>
          <th scope="col">Left (dB)</th>
          <th scope="col">Right (dB)</th>
          <th scope="col">Left − Right (dB)</th>
        </tr>
      </thead>
      <tbody>
        {KEY_HZ.map((f) => {
          const { l, r } = at(f)
          return (
            <tr key={f}>
              <th scope="row">{f >= 1000 ? `${f / 1000} kHz` : `${f} Hz`}</th>
              <td className="font-readout">{fmt(l)}</td>
              <td className="font-readout">{fmt(r)}</td>
              <td className="font-readout">{fmt(l - r)}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )

  return (
    <FigureFrame
      id={id}
      n={n}
      title="Calculated response of the channel filters"
      kind="calc"
      kindWord="Calculated"
      caption={`Pre-gain plus two peaking biquads per channel (RBJ Audio EQ Cookbook, 48 kHz), calculated from the F1 settings above. The circle marks the left channel’s highest net gain, ${fmt(peak.v)} dB at ${Math.round(peak.f)} Hz; the right channel never rises above its pre-gain.`}
      summary={`Calculated total response of the left and right filters from 20 Hz to 2 kHz. Left ranges from ${fmt(Math.min(...L))} to ${fmt(Math.max(...L))} dB and right from ${fmt(Math.min(...R))} to ${fmt(Math.max(...R))} dB. The left minus right difference ranges from ${fmt(minD)} to ${fmt(maxD)} dB.`}
      legend={[
        { label: 'Left, total', swatch: { color: 'var(--text-primary)', width: 2 } },
        { label: 'Right, total', swatch: { color: 'var(--focus-ring)', width: 2 } },
        { label: 'Left − Right', swatch: { color: 'var(--text-muted)', dash: '6 4' } },
      ]}
      table={table}
    >
      <LogPlot
        name={id}
        series={series}
        marks={marks}
        xDomain={[20, 2000]}
        ticks={{ narrow: TICKS, wide: TICKS }}
        yDomain={[-8, 8]}
        yTicks={[-8, -4, 0, 4, 8]}
        yLabel="Response (dB)"
        xLabel="Frequency (Hz)"
        zeroLine
      />
    </FigureFrame>
  )
}
