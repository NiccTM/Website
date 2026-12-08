import { useState } from 'react'
import { Link } from 'react-router-dom'
import { projects } from '../../data/config'
import { SKILLS, ELSEWHERE, skillsFor } from '../../data/skills'
import { AUDIO_SECTION } from '../../data/audioCaseStudies'
import ProjectModal from './ProjectModal'
import { thumbSrc } from '../../utils/thumbs'
import Picture from './Picture'

// ─── Entry images keyed by project id ─────────────────────────────────────────
/* Only material from the project itself: a photograph of the hardware, a
   render or test frame it produced, a screen of the app, or the team. An entry
   with no such material has no image and reads as a text entry; it is not given
   a stand-in. (Final acceptance, Release 11: Consultation, Whistler and Feeble
   Presence had landscape photographs from the Photography gallery -- Parliament
   in Ottawa, the hills above Kelowna, water -- which looked like project
   material and were not. They were removed, not replaced.) */
export const PROJECT_IMAGES = {
  'bldc-motor':       '/motor-proto.jpg',
  'nupower-p100':     '/nupower-p100-opened.jpg',
  ecosort:            '/20260321_210541.jpg',
  'delorean-apsc171': '/DeLorean.png',
  unbox:              '/UnBox.jpg',
  firesense:          '/FireSense.jpg',
  // Software dashboards -- 16:10 hero crops of a real app screen.
  algotraderos:       '/project-heroes/algotraderos.png',
  tracesight:         '/project-heroes/tracesight.png',
  signalvault:        '/project-heroes/signalvault.png',
  rigpilot:           '/project-heroes/rigpilot.png',
  // Portrait team photo (photo: Okanagan Rover Craft).
  'rover-craft':      '/okanagan-rover-craft-circ-2026.jpg',
}

// Crop anchors for images whose subject is not centred in a wide tile.
const PROJECT_IMAGE_POSITION = {
  'rover-craft':      'center 75%',
}

export const SECTIONS = [
  { key: 'competitive', label: 'Competitive Design' },
  { key: 'practice',    label: 'Professional Practice' },
  { key: 'audio',       label: AUDIO_SECTION.label, short: AUDIO_SECTION.short, intro: AUDIO_SECTION.intro },
  { key: 'software',    label: 'Software & Personal' },
]

/* Entry numbers run across the whole register in section order, so No. 07 in
   the index is No. 07 on its card. They are ordinals, not part numbers. */
const pad2 = (n) => String(n).padStart(2, '0')
const ORDERED = SECTIONS.flatMap((s) => projects.filter((p) => p.category === s.key))
const entryNo = (id) => pad2(ORDERED.findIndex((p) => p.id === id) + 1)
/* A 'practice' award is the course tag on a coursework entry, not a placing,
   so it does not belong in a Result column. */
export const results = (p) => (p.awards ?? []).filter((a) => a.tier !== 'practice')

/* Skill filter. One selected skill narrows the register and the cards; the
   entry numbers do not change, because they are catalogue ordinals and not row
   counts (a gap in the sequence is the filter working, not a bug). The state
   lives in ProjectGallery and not in the URL: the prerendered shell and the
   first client render are always the unfiltered page, so nothing can mismatch.

   Single-select. Pressing the selected key again returns to All. The labels
   never change; aria-pressed carries the state, and .key[aria-pressed='true']
   draws the latched key. */
const matchesSkill = (skill, id) => skill === 'all' || skillsFor(id).includes(skill)

function SkillFilter({ skill, onSelect, shown }) {
  const elsewhere = skill === 'all' ? [] : ELSEWHERE.filter((e) => e.skills.includes(skill))
  return (
    <div className="mb-8">
      <div role="group" aria-labelledby="skill-filter-legend" className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span id="skill-filter-legend" className="legend" style={{ color: 'var(--text-muted)' }}>
          Filter by skill
        </span>
        <span className="key-bank flex-wrap gap-y-[3px] max-w-full">
          <button type="button" className="key key-sm" aria-pressed={skill === 'all'} onClick={() => onSelect('all')}>
            All
          </button>
          {SKILLS.map((s) => (
            <button
              key={s.id}
              type="button"
              className="key key-sm"
              aria-pressed={skill === s.id}
              onClick={() => onSelect(skill === s.id ? 'all' : s.id)}
            >
              {s.label}
            </button>
          ))}
        </span>
      </div>

      {/* Polite live region, rendered on the server too so it is a stable node
          that screen readers already know about when its text changes. */}
      <p aria-live="polite" className="font-mono-data text-sm mt-3" style={{ color: 'var(--text-secondary)' }}>
        Showing {shown} of {ORDERED.length} entries
        {elsewhere.length > 0 && ` · ${elsewhere.length} more on other pages`}
      </p>

      {elsewhere.length > 0 && (
        <div className="mt-3">
          <p className="legend" style={{ color: 'var(--text-muted)' }}>Also documented on other pages</p>
          <ul className="mt-1 flex flex-col gap-1">
            {elsewhere.map((e) => (
              <li key={e.id} className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                <Link to={e.to} className="underline underline-offset-[0.2em]" style={{ color: 'var(--text-primary)' }}>{e.title}</Link>
                {' '}<span style={{ color: 'var(--text-muted)' }}>{e.note}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

/* The catalogue (December 2026). The October page set all 18 entries as cards
   of the same shape, three to a row, under a register that only linked to
   them: a substantial case study and a one-week experiment got the same
   weight, and the page read as a portfolio template. Now:

   1. Case studies -- the entries with a full write-up -- are set as an
      editorial list with a figure, a few facts and a link to the report.
   2. Every entry, case studies included, is one row of the register: number,
      a small photograph where there is one, title, the one-paragraph
      description, reference and result. The title opens the existing details
      dialog. Row ids stay `project-<id>`, so links from Home and the audio
      pages still land on the entry.

   Entry numbers are catalogue ordinals (section order), so a filter leaves
   gaps rather than renumbering. */
function CaseStudies({ skill }) {
  const rows = ORDERED.filter((p) => p.caseStudy && matchesSkill(skill, p.id))
  if (!rows.length) return null
  return (
    <section aria-labelledby="case-studies-heading" className="section-rule section-split pt-6 pb-10">
      <div>
        <p className="section-no" aria-hidden="true">§ 01</p>
        <h2 id="case-studies-heading" className="section-title mt-1">Case studies</h2>
        <p className="section-note mt-3">Projects written up in full: method, figures, what was measured and what was not.</p>
      </div>
      <ol className="min-w-0">
        {rows.map((p, i) => {
          const img = PROJECT_IMAGES[p.id]
          const facts = p.expandedDetails?.technicalSpecs?.slice(0, 3) ?? []
          const section = SECTIONS.find((x) => x.key === p.category)
          return (
            <li
              key={p.id}
              className="grid gap-x-8 gap-y-4 py-6 md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]"
              style={i ? { borderTop: '1px solid var(--seam)' } : undefined}
            >
              {img ? (
                <div className="figure-frame relative self-start" style={{ aspectRatio: '4 / 3' }}>
                  <Picture
                    src={thumbSrc(img)}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 w-full h-full object-cover"
                    style={PROJECT_IMAGE_POSITION[p.id] ? { objectPosition: PROJECT_IMAGE_POSITION[p.id] } : undefined}
                  />
                </div>
              ) : null}
              {/* No photograph: a text entry across both columns, not an empty
                  frame waiting for one. */}
              <div className={`min-w-0${img ? '' : ' md:col-span-2'}`}>
                <p className="legend flex flex-wrap gap-x-2" style={{ color: 'var(--text-muted)' }}>
                  <span className="font-readout">No. {entryNo(p.id)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{section?.short ?? section?.label}</span>
                  {p.course && <><span aria-hidden="true">·</span><span>{p.course}</span></>}
                </p>
                <h3 className="font-display font-bold mt-2" style={{ color: 'var(--text-primary)', fontSize: 'clamp(1.25rem, 1.05rem + 0.7vw, 1.75rem)', lineHeight: 1.15 }}>
                  <Link to={p.caseStudy} className="hover:underline underline-offset-[0.15em] decoration-1">{p.title}</Link>
                </h3>
                <p className="mt-3 max-w-[68ch]" style={{ color: 'var(--text-secondary)' }}>{p.description}</p>
                {facts.length > 0 && (
                  <dl className="spec-grid text-sm mt-4 max-w-[68ch]">
                    {facts.map(({ label, value }) => (
                      <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
                    ))}
                  </dl>
                )}
                <p className="mt-4">
                  <Link to={p.caseStudy} className="text-link">
                    Read the case study<span className="sr-only">: {p.title}</span> <span aria-hidden="true">→</span>
                  </Link>
                </p>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

/* An empty Ref. or Result cell: a dash for sight, "No placing" for speech. */
function None({ what }) {
  return (
    <>
      <span aria-hidden="true" style={{ color: 'var(--text-muted)' }}>—</span>
      <span className="sr-only">No {what}</span>
    </>
  )
}

function Register({ skill, onOpen }) {
  const none = ORDERED.every((p) => !matchesSkill(skill, p.id))
  return (
    <section aria-labelledby="register-heading" className="section-rule pt-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 mb-4">
        <div>
          <p className="section-no" aria-hidden="true">§ 02</p>
          <h2 id="register-heading" className="section-title mt-1">Register</h2>
        </div>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Every entry, by section. A title opens its details. A dash means none: no course reference, or no placing.</p>
      </div>
      <table className="register register-entries w-full">
        <caption className="sr-only">All projects, by section</caption>
        <thead>
          <tr>
            <th scope="col" className="w-10 !pl-0">No.</th>
            <th scope="col" className="hidden md:table-cell w-[7.5rem]"><span className="sr-only">Photograph</span></th>
            <th scope="col">Entry</th>
            <th scope="col" className="hidden lg:table-cell w-[7rem]">Ref.</th>
            <th scope="col" className="hidden lg:table-cell w-[12rem]">Result</th>
          </tr>
        </thead>
        {none && (
          <tbody>
            <tr><td colSpan={5} className="!pl-0" style={{ color: 'var(--text-secondary)' }}>No register entries match this skill. See the pages listed above.</td></tr>
          </tbody>
        )}
        {SECTIONS.map((section) => {
          const rows = ORDERED.filter((p) => p.category === section.key && matchesSkill(skill, p.id))
          if (!rows.length) return null
          return (
            <tbody key={section.key}>
              <tr>
                <th scope="rowgroup" colSpan={5} id={`projects-${section.key}`} className="register-group !pl-0 scroll-mt-20" style={{ borderBottomColor: 'var(--rule-strong)' }}>
                  {section.label}
                  {section.intro && (
                    <span className="block normal-case tracking-normal font-sans font-normal text-sm mt-1 max-w-[80ch]" style={{ color: 'var(--text-secondary)', fontStretch: '100%', letterSpacing: 0 }}>{section.intro}</span>
                  )}
                </th>
              </tr>
              {rows.map((p) => {
                const img = PROJECT_IMAGES[p.id]
                const res = results(p)
                const details = !!p.expandedDetails
                return (
                  <tr key={p.id} id={`project-${p.id}`} className="scroll-mt-20 align-top">
                    <td className="font-readout !pl-0 pt-3" style={{ color: 'var(--text-muted)' }}>{entryNo(p.id)}</td>
                    <td className="hidden md:table-cell pt-3">
                      {img && (
                        <div className="figure-frame relative w-[6.5rem]" style={{ aspectRatio: '4 / 3' }}>
                          <Picture
                            src={thumbSrc(img)}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className="absolute inset-0 w-full h-full object-cover"
                            style={PROJECT_IMAGE_POSITION[p.id] ? { objectPosition: PROJECT_IMAGE_POSITION[p.id] } : undefined}
                          />
                        </div>
                      )}
                    </td>
                    <td className="pt-3 pb-4">
                      <h3 className="font-display font-bold text-[1.0625rem] leading-snug" style={{ color: 'var(--text-primary)' }}>
                        {details ? (
                          <button type="button" onClick={() => onOpen(p)} className="register-link text-left font-bold" aria-haspopup="dialog">
                            {p.title}
                          </button>
                        ) : p.title}
                      </h3>
                      <p className="text-[0.9375rem] mt-1 max-w-[72ch]" style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>{p.description}</p>
                      {/* Below lg the Ref. and Result columns fold into one line here. */}
                      {(p.course || res.length > 0) && (
                        <p className="lg:hidden text-sm mt-1.5" style={{ color: 'var(--text-muted)' }}>
                          {[p.course, ...res.map((x) => x.label)].filter(Boolean).join(' · ')}
                        </p>
                      )}
                      {p.caseStudy && (
                        <p className="mt-1.5">
                          <Link to={p.caseStudy} className="text-link text-sm">
                            Case study<span className="sr-only"> for {p.title}</span> <span aria-hidden="true">→</span>
                          </Link>
                        </p>
                      )}
                    </td>
                    {/* The dash is drawn for sight and spoken as a word: a
                        screen reader otherwise reads "em dash", or nothing. */}
                    <td className="hidden lg:table-cell whitespace-nowrap pt-3">{p.course ?? <None what="course reference" />}</td>
                    <td className="hidden lg:table-cell pt-3">
                      {/* "1st Place · Project Impact" as two lines, placing then
                          category, neither wrapping: one run-on label broke
                          mid-phrase across three or four lines in this column. */}
                      {res.length ? res.map((x) => {
                        const [placing, ...rest] = x.label.split(' · ')
                        return (
                          <span key={x.id} className="block mb-1.5 last:mb-0 leading-snug">
                            <span className="block whitespace-nowrap">{placing}</span>
                            {rest.length > 0 && <span className="block whitespace-nowrap text-sm" style={{ color: 'var(--text-secondary)' }}>{rest.join(' · ')}</span>}
                          </span>
                        )
                      }) : <None what="placing" />}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          )
        })}
      </table>
    </section>
  )
}

export default function ProjectGallery() {
  const [activeProject, setActiveProject] = useState(null)
  const [skill, setSkill] = useState('all')
  const shown = ORDERED.filter((p) => matchesSkill(skill, p.id)).length

  return (
    /* ProjectsPage renders the page header (eyebrow, h1, intro) directly
       above this; the page owns the heading, this owns the catalogue. */
    <section className="relative z-10 px-5 pt-0 pb-12 sm:px-8 md:px-14 lg:px-20 xl:px-28 tv:px-40 max-w-[1600px] tv:max-w-[2400px] mx-auto w-full">
      <SkillFilter skill={skill} onSelect={setSkill} shown={shown} />
      <CaseStudies skill={skill} />
      <Register skill={skill} onOpen={setActiveProject} />

      {activeProject && (
        <ProjectModal
          key={activeProject.id}
          project={activeProject}
          onClose={() => setActiveProject(null)}
        />
      )}
    </section>
  )
}
