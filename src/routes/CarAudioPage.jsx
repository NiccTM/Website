import { usePageMeta } from '../hooks/usePageMeta'
import PageHeader from '../components/layout/PageHeader'
import DocSection from '../components/layout/DocSection'
import Evidence from '../components/ui/Evidence'
import { Body, Paras, Bullets, Note, HighlightStrip, Related, Breadcrumb } from '../components/audio/AudioParts'
import CarSignalChain from '../components/audio/CarSignalChain'
import FilterResponse from '../components/audio/FilterResponse'
import ImbalanceBars from '../components/audio/ImbalanceBars'
import { projects } from '../data/config'
import { CAR_AUDIO, HOME_THEATRE_PATH } from '../data/audioCaseStudies'

/* The car audio case study. Its words come from data/audioCaseStudies.js and
   the project entry in config.js, so the register and this page cannot
   disagree.

   The page follows the work in order: the problem, how it was measured, what
   the data showed, the two correction stages, why F1, what it is predicted to
   do, and the headroom that limits it. The signal chain under the header is
   this page's own element. Every figure says which kind of evidence it shows,
   and the prediction is stated once, where it is made. */

const PROJECT = projects.find((p) => p.id === 'car-audio-dsp')
const signed = (v, d = 0) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(d)
const hz = (v) => `${v} Hz`

/* One row per filter, plus one per channel for its pre-gain. */
function filterRows(filters) {
  return ['left', 'right'].flatMap((side) => {
    const ch = side === 'left' ? 'Left' : 'Right'
    const f = filters[side]
    return [
      { key: `${side}-pre`, ch, freq: 'Pre-gain', gain: `${signed(f.preGainDb)} dB`, q: '—' },
      ...f.bands.map((b) => ({ key: `${side}-${b.fHz}`, ch, freq: hz(b.fHz), gain: `${signed(b.gainDb, 1)} dB`, q: b.q.toFixed(1) })),
    ]
  })
}

export default function CarAudioPage() {
  usePageMeta(
    'Automotive Audio Optimisation',
    'Measuring and correcting the factory audio in a 2005 Toyota Echo: calibrated cabin measurements, Python analysis, a 127-point global EQ and an independent left/right correction, with the headroom worked out and the results predicted until the car is remeasured.'
  )
  const cs = CAR_AUDIO
  const rows = filterRows(cs.filters)

  return (
    <section className="px-5 pt-12 pb-20 sm:px-8 md:px-14 lg:px-20 max-w-[72rem] mx-auto w-full">
      <Breadcrumb to={`/projects#project-${PROJECT.id}`} />

      <PageHeader eyebrow={cs.eyebrow} title={cs.title} size="article" intro={cs.intro} />

      <HighlightStrip items={cs.highlights} />

      <CarSignalChain playbackChain={cs.playbackChain} measurementChain={cs.measurementChain} n={1} />

      <DocSection id="car-01" n="01" title="The problem" split>
        <Paras items={cs.problem} />
      </DocSection>

      <DocSection id="car-02" n="02" title="How I measured" split>
        <Paras items={cs.measurement} />
        <Note>{cs.sourceNote}</Note>
      </DocSection>

      <DocSection id="car-03" n="03" title="What the data showed" split>
        <Paras items={cs.findings} />
      </DocSection>

      <DocSection id="car-04" n="04" title="Two-stage DSP" split>
        <Body>{cs.stages.why}</Body>
        <div className="grid gap-4 my-6">
          {[cs.stages.global, cs.stages.channel].map((s) => (
            <div key={s.title} className="panel-recessed p-4">
              <h3 className="font-display font-bold" style={{ color: 'var(--text-primary)' }}>{s.title}</h3>
              <p className="legend mt-1 mb-3" style={{ color: 'var(--text-muted)' }}>{s.where}</p>
              <Bullets items={s.points} className="text-sm" />
            </div>
          ))}
        </div>
      </DocSection>

      <DocSection id="car-05" n="05" title="Choosing F1" split>
        <Paras items={cs.choosing} />

        <div className="panel-recessed overflow-x-auto my-6">
          <table className="register w-full text-sm [&_th]:px-1.5 [&_td]:px-1.5 sm:[&_th]:px-3.5 sm:[&_td]:px-3.5">
            <caption className="legend text-left px-3.5 py-2" style={{ color: 'var(--text-muted)' }}>
              F1, the Stage 2 filters in use (Qudelix-5K) <Evidence kind="impl" className="ml-1" />
            </caption>
            <thead>
              <tr>
                <th scope="col">Channel</th>
                <th scope="col">Frequency</th>
                <th scope="col">Gain</th>
                <th scope="col">Q</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => {
                const edge = i === rows.length - 1 ? { borderBottom: 0 } : undefined
                return (
                  <tr key={r.key}>
                    <th scope="row" className="font-semibold" style={edge}>{r.ch}</th>
                    <td className="font-readout" style={edge}>{r.freq}</td>
                    <td className="font-readout" style={edge}>{r.gain}</td>
                    <td className="font-readout" style={edge}>{r.q}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <FilterResponse filters={cs.filters} n={2} />
      </DocSection>

      <DocSection id="car-06" n="06" title="Predicted result" split>
        <Paras items={cs.prediction} />
        <ImbalanceBars imbalance={cs.imbalance} n={3} />
      </DocSection>

      <DocSection id="car-07" n="07" title="Gain staging" split>
        <Paras items={cs.gainStaging} />
      </DocSection>

      <DocSection id="car-08" n="08" title="Listening and setup" split>
        <Paras items={cs.listening} />
      </DocSection>

      <DocSection id="car-09" n="09" title="Reproducible record" split>
        <Body>{cs.record.intro}</Body>
        <dl className="spec-grid mb-4">
          {cs.record.items.map((it) => (
            <div key={it.label}>
              <dt>{it.label}</dt>
              <dd>
                <span className="font-readout">{it.value}</span> <Evidence kind="reported" className="ml-1" />
              </dd>
            </div>
          ))}
        </dl>
        <Note>{cs.record.caveat}</Note>
      </DocSection>

      <DocSection id="car-10" n="10" title="Still open" split>
        <Bullets items={cs.open} />
      </DocSection>

      <DocSection id="car-11" n="11" title="What I learned" split>
        <Paras items={cs.learned} />
      </DocSection>

      <Related
        links={[
          ['Project register', `/projects#project-${PROJECT.id}`],
          ['Home theatre acoustics', HOME_THEATRE_PATH],
        ]}
      />
    </section>
  )
}
