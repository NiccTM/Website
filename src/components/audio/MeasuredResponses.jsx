import FigureFrame from './FigureFrame'
import LogPlot from './LogPlot'
import data from '../../data/homeTheatreMeasurements.json'

/* The measured, 1/6-octave-smoothed response of each of the five speakers at
   the one seat, 20 Hz to 20 kHz. Plotted exactly as exported (REW sweep
   spectrum, relative scale): no interpolation, no extension. Colour and dash
   both differ per channel, so neither carries the identity alone. */

export const CHANNEL_STYLE = {
  FL: { name: 'Front left',     color: 'var(--text-primary)',  dash: undefined },
  FR: { name: 'Front right',    color: 'var(--status-ok)',     dash: '8 4' },
  C:  { name: 'Centre',         color: 'var(--status-caution)', dash: '2 3' },
  SL: { name: 'Surround left',  color: 'var(--focus-ring)',    dash: '10 3 2 3' },
  SR: { name: 'Surround right', color: 'var(--status-fault)',  dash: '4 4' },
}
export const CHANNELS = ['FL', 'FR', 'C', 'SL', 'SR']

const WIDE = [[20, '20'], [50, '50'], [100, '100'], [200, '200'], [500, '500'], [1000, '1k'], [2000, '2k'], [5000, '5k'], [10000, '10k'], [20000, '20k']]
const NARROW = [[20, '20'], [100, '100'], [1000, '1k'], [10000, '10k']]
const TABLE_HZ = [31.5, 63, 125, 250, 500, 1000, 2000, 4000, 8000, 16000]

/** Index of the sample nearest a frequency (log distance). */
export function nearest(freqs, hz) {
  let best = 0
  for (let i = 1; i < freqs.length; i++)
    if (Math.abs(Math.log(freqs[i] / hz)) < Math.abs(Math.log(freqs[best] / hz))) best = i
  return best
}

export default function MeasuredResponses({ n, id = 'measured-responses' }) {
  const { freqHz, db } = data.full
  const series = CHANNELS.map((ch) => ({
    key: ch,
    pts: freqHz.map((f, i) => [f, db[ch][i]]),
    color: CHANNEL_STYLE[ch].color,
    dash: CHANNEL_STYLE[ch].dash,
    width: 1.75,
  }))

  const table = (
    <table className="register w-full text-sm">
      <caption className="sr-only">Measured level at the nearest exported point to each frequency</caption>
      <thead>
        <tr>
          <th scope="col">Nearest point (Hz)</th>
          {CHANNELS.map((ch) => <th key={ch} scope="col">{CHANNEL_STYLE[ch].name} (dB)</th>)}
        </tr>
      </thead>
      <tbody>
        {TABLE_HZ.map((hz) => {
          const i = nearest(freqHz, hz)
          return (
            <tr key={hz}>
              <th scope="row" className="font-readout">{Math.round(freqHz[i])}</th>
              {CHANNELS.map((ch) => <td key={ch} className="font-readout">{db[ch][i].toFixed(1)}</td>)}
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
      title="Measured response of each speaker"
      kind="meas"
      kindWord="Measured"
      caption="One seat, one sweep per speaker, 1/6-octave smoothing, 20 Hz to 20 kHz, on REW’s relative level scale."
      summary={`Measured, 1/6-octave-smoothed responses of the front left, front right, centre, surround left and surround right speakers from 20 Hz to 20 kHz at one seat, on a relative level scale. Levels run from ${Math.min(...CHANNELS.map((c) => Math.min(...db[c]))).toFixed(1)} to ${Math.max(...CHANNELS.map((c) => Math.max(...db[c]))).toFixed(1)} dB relative. A table of values follows the figure.`}
      legend={CHANNELS.map((ch) => ({ label: CHANNEL_STYLE[ch].name, swatch: { color: CHANNEL_STYLE[ch].color, dash: CHANNEL_STYLE[ch].dash } }))}
      table={table}
    >
      <LogPlot
        name={id}
        series={series}
        xDomain={[20, 20480]}
        ticks={{ narrow: NARROW, wide: WIDE }}
        yDomain={[40, 85]}
        yTicks={[40, 50, 60, 70, 80]}
        yLabel="Level (dB, relative)"
        xLabel="Frequency (Hz)"
      />
    </FigureFrame>
  )
}
