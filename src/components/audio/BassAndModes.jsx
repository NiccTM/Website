import FigureFrame from './FigureFrame'
import LogPlot from './LogPlot'
import { CHANNEL_STYLE, nearest } from './MeasuredResponses'
import data from '../../data/homeTheatreMeasurements.json'

/* Measured bass response of the front left, front right and centre speakers
   (1/12-octave smoothed, 20-200 Hz) under the room's CALCULATED axial mode
   frequencies. The two are different kinds of evidence and are drawn
   differently: measured curves are solid, coloured lines; the calculated modes
   are thin dashed grey verticals. First-order modes are labelled with their
   frequency; higher orders are drawn lighter and left to the legend. */

const SHOWN = ['FL', 'FR', 'C']
const AXIS = { length: 'L', width: 'W', height: 'H' }
const WIDE = [[20, '20'], [30, '30'], [40, '40'], [50, '50'], [60, '60'], [80, '80'], [100, '100'], [150, '150'], [200, '200']]
const NARROW = [[20, '20'], [50, '50'], [100, '100'], [200, '200']]
const TABLE_HZ = [30, 45, 53, 70, 90, 118, 150, 190]

export default function BassAndModes({ n, id = 'bass-and-modes' }) {
  const { freqHz, db } = data.bass
  const modes = data.room.axialModes

  const series = SHOWN.map((ch) => ({
    key: ch,
    pts: freqHz.map((f, i) => [f, db[ch][i]]),
    color: CHANNEL_STYLE[ch].color,
    width: 2,
  }))

  const vlines = modes.map((m, i) => (
    m.n === 1
      ? { x: m.hz, label: `${AXIS[m.axis]} ${m.hz.toFixed(1)}`, row: i, color: 'var(--text-secondary)', dash: '5 4', width: 1.25 }
      : { x: m.hz, color: 'var(--text-muted)', dash: '2 4', width: 1, opacity: 0.8 }
  ))

  // The front-left dip the text refers to: lowest FL point between 104 and 127 Hz.
  let di = -1
  freqHz.forEach((f, i) => { if (f >= 104 && f <= 127 && (di < 0 || db.FL[i] < db.FL[di])) di = i })
  const dip = { x: freqHz[di], y: db.FL[di] }
  const dipHz = Math.round(dip.x)
  const marks = [{ x: dip.x, y: dip.y, label: `FL dip ${dipHz} Hz`, dx: -8, dy: 17, anchor: 'end' }]

  const table = (
    <table className="register w-full text-sm">
      <caption className="sr-only">Measured level at the nearest exported point to each frequency</caption>
      <thead>
        <tr>
          <th scope="col">Nearest point (Hz)</th>
          {SHOWN.map((ch) => <th key={ch} scope="col">{CHANNEL_STYLE[ch].name} (dB)</th>)}
        </tr>
      </thead>
      <tbody>
        {TABLE_HZ.map((hz) => {
          const i = nearest(freqHz, hz)
          return (
            <tr key={hz}>
              <th scope="row" className="font-readout">{freqHz[i].toFixed(1)}</th>
              {SHOWN.map((ch) => <td key={ch} className="font-readout">{db[ch][i].toFixed(1)}</td>)}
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
      title="Bass response against calculated room modes"
      kind="meas"
      kindWord="Measured curves, calculated mode lines"
      caption={`Solid curves are measured at one seat with 1/12-octave smoothing. Dashed lines are the calculated axial modes: first order labelled (L length, W width, H height), second and third order dotted. Front left’s lowest point between 104 and 127 Hz is at ${dipHz} Hz.`}
      summary={`Measured 20 to 200 Hz responses of the front left, front right and centre speakers, with calculated axial room modes at ${modes.map((m) => m.hz.toFixed(1)).join(', ')} Hz. The front-left response has a dip at ${dipHz} Hz.`}
      legend={[
        ...SHOWN.map((ch) => ({ label: `${CHANNEL_STYLE[ch].name}, measured`, swatch: { color: CHANNEL_STYLE[ch].color, width: 2 } })),
        { label: 'Axial mode, first order, calculated', swatch: { color: 'var(--text-secondary)', dash: '5 4', width: 1.5 } },
        { label: 'Axial modes, second and third order, calculated', swatch: { color: 'var(--text-muted)', dash: '2 4', width: 1.5 } },
      ]}
      table={table}
    >
      <LogPlot
        name={id}
        series={series}
        vlines={vlines}
        marks={marks}
        xDomain={[20, 200]}
        ticks={{ narrow: NARROW, wide: WIDE }}
        yDomain={[40, 90]}
        yTicks={[40, 50, 60, 70, 80, 90]}
        yLabel="Level (dB, relative)"
        xLabel="Frequency (Hz)"
      />
    </FigureFrame>
  )
}
