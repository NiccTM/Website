import { waterSenseAerospace as data } from '../../data/config'
/* The figure panel is the shared one the motor uses. This file had its own
   copy, which drew the photos on the dark display well and hid a failed load
   by fading it to nothing. */
import DigitalTwinPanel from './DigitalTwinPanel'

export default function WaterSenseDive() {
  return (
    <div id="water-sensor" className="section-rule mt-12 pt-6 scroll-mt-20">
      {/* Section header: the site-wide numbered section head. The team sits
          in the note on the right, so the title can be the thing itself. */}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 mb-3">
        <div>
          <p className="section-no mb-1">§ 03</p>
          <h2 className="section-title">Water-contact sensor</h2>
        </div>
        <span className="legend" style={{ color: 'var(--text-muted)' }}>{data.team}</span>
      </div>

      <p
        className="mb-5 max-w-[68ch]"
        style={{ color: 'var(--text-secondary)' }}
      >
        {data.application}
      </p>

      {/* Side by side from sm up. Two columns at 390px made each figure about
          170px wide, too small to read a schematic photographed off a screen;
          the lightbox is still there for full size. */}
      <div className="grid gap-4 sm:grid-cols-2 mb-5">
        <DigitalTwinPanel
          src={data.images.schematic.src}
          label={data.images.schematic.label}
          caption={data.images.schematic.caption}
          alt={data.images.schematic.alt}
          icon="schema"
        />
        <DigitalTwinPanel
          src={data.images.pcb.src}
          label={data.images.pcb.label}
          caption={data.images.pcb.caption}
          alt={data.images.pcb.alt}
          icon="developer_board"
        />
      </div>

      {/* Specs */}
      <dl className="spec-grid">
        {data.technicalSpecs.map(({ label, value }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
