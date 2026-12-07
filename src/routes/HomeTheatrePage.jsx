import { usePageMeta } from '../hooks/usePageMeta'
import PageHeader from '../components/layout/PageHeader'
import DocSection from '../components/layout/DocSection'
import Evidence from '../components/ui/Evidence'
import { Body, Paras, Bullets, Note, HighlightStrip, Related, Breadcrumb } from '../components/audio/AudioParts'
import MeasuredResponses from '../components/audio/MeasuredResponses'
import MidbandBars from '../components/audio/MidbandBars'
import BassAndModes from '../components/audio/BassAndModes'
import PlaybackArchitecture from '../components/audio/PlaybackArchitecture'
import { projects } from '../data/config'
import { HOME_THEATRE, SUB_PHASE_100HZ, sumDb, CAR_AUDIO_PATH } from '../data/audioCaseStudies'
import measurements from '../data/homeTheatreMeasurements.json'

/* The home theatre case study. Its words come from data/audioCaseStudies.js,
   the curves from data/homeTheatreMeasurements.json (generated from the REW
   exports) and the project entry in config.js.

   Where the car page opens on a chain, this one opens on the starting point
   and the measurements: what the earlier calibration left, how the
   measurement chain was made trustworthy, each speaker at the seat, the room,
   the subwoofer, timing, then the tests not yet run and the playback plan.
   Measured curves, calculated modes and the proposed architecture are never
   drawn alike, and each figure says which it is. */

const PROJECT = projects.find((p) => p.id === 'home-theatre-acoustics')
const AXIS = { length: 'Length', width: 'Width', height: 'Height' }
const ORDER = { 1: 'First', 2: 'Second', 3: 'Third' }
const signed = (v, d = 1) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(d)

/* f(nx, ny, nz) = (c / 2) * sqrt((nx/L)^2 + (ny/W)^2 + (nz/H)^2), set as
   readable math. The visual is aria-hidden; the sentence below is what a
   screen reader hears. */
function ModeEquation({ c }) {
  return (
    <div className="panel-recessed px-4 py-3 my-5 overflow-x-auto">
      <p aria-hidden="true" className="font-readout whitespace-nowrap" style={{ color: 'var(--text-primary)', fontSize: 'clamp(0.8rem, 2.8vw, 1.05rem)' }}>
        f = (c/2)·√[(n<sub>x</sub>/L)² + (n<sub>y</sub>/W)² + (n<sub>z</sub>/H)²]
      </p>
      <p className="sr-only">
        f equals c over 2, times the square root of the sum of n x over L squared, n y over W squared and n z over H squared.
      </p>
      <p className="text-xs mt-2" style={{ color: 'var(--text-muted)', lineHeight: 1.5 }}>
        c = {c} m/s; L, W, H = room length, width, height; n<sub>x</sub>, n<sub>y</sub>, n<sub>z</sub> = whole numbers, zero allowed. An axial mode has one non-zero n. <Evidence kind="calc" className="ml-1" />
      </p>
    </div>
  )
}

/* A worked calculation in a recessed panel: label, formula, then a note. */
function Calc({ label, formula, note }) {
  return (
    <div className="panel-recessed p-4 my-6">
      <p className="legend mb-2" style={{ color: 'var(--text-muted)' }}>
        {label} <Evidence kind="calc" className="ml-1" />
      </p>
      <p className="font-readout" style={{ color: 'var(--text-primary)', fontSize: 'clamp(0.85rem, 0.75rem + 0.6vw, 1.05rem)', lineHeight: 1.5 }}>
        {formula}
      </p>
      <p className="text-sm mt-2" style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>{note}</p>
    </div>
  )
}

/* Subwoofer contribution against each speaker at 100 Hz. The sums are
   recomputed here from level and phase; a test checks they match the
   project's recorded values. */
function PhaseTable() {
  const last = SUB_PHASE_100HZ.length - 1
  return (
    <div className="panel-recessed overflow-x-auto my-6">
      <table className="register w-full text-sm [&_th]:px-1.5 [&_td]:px-1.5 sm:[&_th]:px-3.5 sm:[&_td]:px-3.5">
        <caption className="legend text-left px-3.5 py-2" style={{ color: 'var(--text-muted)' }}>
          Subwoofer against each speaker at 100 Hz <Evidence kind="meas" className="ml-1" />
        </caption>
        <thead>
          <tr>
            <th scope="col">Speaker</th>
            <th scope="col">Sub level (dB)</th>
            <th scope="col">Phase</th>
            <th scope="col">Sum (dB)</th>
            <th scope="col">In phase (dB)</th>
          </tr>
        </thead>
        <tbody>
          {SUB_PHASE_100HZ.map((r, i) => {
            const edge = i === last ? { borderBottom: 0 } : undefined
            return (
              <tr key={r.ch}>
                <th scope="row" className="font-semibold" style={edge}>{r.ch}</th>
                <td className="font-readout" style={edge}>{signed(r.levelDb)}</td>
                <td className="font-readout" style={edge}>{signed(Math.round(r.phaseDeg), 0)}°</td>
                <td className="font-readout" style={edge}>{signed(sumDb(r.levelDb, r.phaseDeg))}</td>
                <td className="font-readout" style={edge}>{signed(sumDb(r.levelDb, 0))}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default function HomeTheatrePage() {
  usePageMeta(
    'Home Theatre Acoustics',
    'Measuring a 5.1.2 Dolby Atmos system before changing it: a trustworthy measurement chain, single-seat sweeps of every channel, room modes, subwoofer phase and timing, the tests that come next, and a proposed architecture for lossless multichannel playback. No receiver setting has been changed yet.'
  )
  const cs = HOME_THEATRE
  const modes = measurements.room.axialModes
  const m = cs.media

  return (
    <section className="px-5 pt-12 pb-20 sm:px-8 md:px-14 lg:px-20 max-w-[72rem] mx-auto w-full">
      <Breadcrumb to={`/projects#project-${PROJECT.id}`} />

      <PageHeader eyebrow={cs.eyebrow} title={cs.title} size="article" intro={cs.intro} />

      <HighlightStrip items={cs.highlights} />

      <DocSection id="ht-01" n="01" title="System" split>
        <dl className="spec-grid">
          {cs.system.map(({ label, value }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </DocSection>

      <DocSection id="ht-02" n="02" title="Starting point" split>
        <Paras items={cs.startingPoint} />
      </DocSection>

      <DocSection id="ht-03" n="03" title="Getting a measurement I could trust" split>
        <Paras items={cs.chainCheck} />
      </DocSection>

      <DocSection id="ht-04" n="04" title="Each speaker at the seat" split>
        <Paras items={cs.responses} />
        <MeasuredResponses n={1} />
        <MidbandBars n={2} />
      </DocSection>

      <DocSection id="ht-05" n="05" title="Room modes" split>
        <Paras items={cs.room.method} />
        <ModeEquation c={measurements.room.c} />

        <dl className="spec-grid">
          {cs.room.dims.map(({ label, value }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <Note>{cs.room.dimsNote}</Note>

        <div className="panel-recessed overflow-x-auto my-6">
          <table className="register w-full text-sm [&_th]:px-1.5 [&_td]:px-1.5 sm:[&_th]:px-3.5 sm:[&_td]:px-3.5">
            <caption className="legend text-left px-3.5 py-2" style={{ color: 'var(--text-muted)' }}>
              Axial modes from the room dimensions <Evidence kind="calc" className="ml-1" />
            </caption>
            <thead>
              <tr>
                <th scope="col">Axis</th>
                <th scope="col">Order</th>
                <th scope="col">Frequency</th>
              </tr>
            </thead>
            <tbody>
              {modes.map((md, i) => {
                const edge = i === modes.length - 1 ? { borderBottom: 0 } : undefined
                return (
                  <tr key={`${md.axis}-${md.n}`}>
                    <th scope="row" className="font-semibold" style={edge}>{AXIS[md.axis]}</th>
                    <td style={edge}>{ORDER[md.n]} ({md.n})</td>
                    <td className="font-readout" style={edge}>{md.hz.toFixed(1)} Hz</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <Calc label="Schroeder frequency" formula={cs.room.schroeder.formula} note={cs.room.schroeder.note} />

        <Paras items={cs.room.findings} />
        <BassAndModes n={3} />
      </DocSection>

      <DocSection id="ht-06" n="06" title="Why the dips are not boosted" split>
        <Paras items={cs.nulls} />
      </DocSection>

      <DocSection id="ht-07" n="07" title="Subwoofer integration" split>
        <Paras items={cs.integration} />
        <PhaseTable />
        <Note>{cs.phaseNote}</Note>
        <div className="mt-5">
          <Paras items={cs.phaseFindings} />
        </div>
      </DocSection>

      <DocSection id="ht-08" n="08" title="Timing and distances" split>
        <Paras items={cs.timing} />
      </DocSection>

      <DocSection id="ht-09" n="09" title="What I would test next" split>
        <Body>{cs.nextIntro}</Body>
        <Bullets items={cs.next} />
        <Body>{cs.nextAfter}</Body>
      </DocSection>

      <DocSection id="ht-10" n="10" title="Digital media architecture" split>
        <Body>{m.point}</Body>
        <Bullets items={m.requirements} />

        <Calc label="Bandwidth" formula={`${m.bandwidth.formula} = ${m.bandwidth.result}`} note={m.bandwidth.note} />

        <PlaybackArchitecture roles={m.roles} n={4} />

        <Body>{m.plan}</Body>
      </DocSection>

      <DocSection id="ht-11" n="11" title="Where it stands" split>
        <dl className="spec-grid mb-2">
          <div>
            <dt>Done</dt>
            <dd><Bullets items={cs.status.done} className="text-sm" /></dd>
          </div>
          <div>
            <dt>Open</dt>
            <dd><Bullets items={cs.status.open} className="text-sm" /></dd>
          </div>
        </dl>
      </DocSection>

      <DocSection id="ht-12" n="12" title="What I learned" split>
        <Paras items={cs.learned} />
      </DocSection>

      <Related
        links={[
          ['Project register', `/projects#project-${PROJECT.id}`],
          ['Automotive audio optimisation', CAR_AUDIO_PATH],
        ]}
      />
    </section>
  )
}
